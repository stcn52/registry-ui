package middleware

import (
	"log"
	"net/http"
	"regexp"
	"strings"

	"github.com/distribution/distribution/v3/registry/ui/activity"
)

// ActivityMiddleware intercepts registry API calls to log activities
type ActivityMiddleware struct {
	tracker *activity.ActivityTracker
}

// NewActivityMiddleware creates a new activity middleware
func NewActivityMiddleware(tracker *activity.ActivityTracker) *ActivityMiddleware {
	return &ActivityMiddleware{
		tracker: tracker,
	}
}

// Middleware returns the HTTP middleware function
func (m *ActivityMiddleware) Middleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// Create a response writer wrapper to capture status code
		wrapper := &responseWriter{
			ResponseWriter: w,
			statusCode:     http.StatusOK,
		}

		// Process the request
		next.ServeHTTP(wrapper, r)

		// Log activity after request is processed
		m.logActivity(r, wrapper.statusCode)
	})
}

// responseWriter wraps http.ResponseWriter to capture status code
type responseWriter struct {
	http.ResponseWriter
	statusCode int
}

func (rw *responseWriter) WriteHeader(code int) {
	rw.statusCode = code
	rw.ResponseWriter.WriteHeader(code)
}

// logActivity analyzes the request and logs appropriate activity
func (m *ActivityMiddleware) logActivity(r *http.Request, statusCode int) {
	path := r.URL.Path
	method := r.Method
	userAgent := r.Header.Get("User-Agent")
	remoteAddr := r.RemoteAddr

	// Log all Docker client requests for debugging
	if userAgent == "docker/28.3.2 go/go1.24.5 kernel/6.6.32-linuxkit os/linux arch/amd64 UpstreamClient(Docker-Client/28.3.2 \\(windows\\))" || 
	   strings.Contains(userAgent, "docker") {
		log.Printf("DOCKER REQUEST: %s %s (status: %d, UA: %s)", method, path, statusCode, userAgent)
	}

	// Parse repository and tag from path
	repo, tag, activityType := m.parseRegistryPath(path, method)
	
	// Only log successful requests and valid registry operations
	if repo != "" && activityType != "" {
		switch activityType {
		case "push":
			// For push operations, log all attempts (successful or not)
			// as they indicate usage even if they fail validation
			m.tracker.LogPush(r.Context(), repo, tag, userAgent, remoteAddr)
		case "pull":
			// For pull operations, only log successful requests  
			if statusCode >= 200 && statusCode < 400 {
				m.tracker.LogPull(r.Context(), repo, tag, userAgent, remoteAddr)
			}
		}
	}
}

// parseRegistryPath parses the registry API path to extract repository, tag, and activity type
func (m *ActivityMiddleware) parseRegistryPath(path, method string) (repo, tag, activityType string) {
	// Docker Registry v2 API patterns:
	// PUT /v2/{name}/manifests/{reference} - Push manifest
	// GET /v2/{name}/manifests/{reference} - Pull manifest
	// GET /v2/{name}/blobs/{digest} - Pull blob
	// PUT /v2/{name}/blobs/uploads/{uuid} - Push blob

	// Skip non-v2 API paths
	if !strings.HasPrefix(path, "/v2/") {
		return "", "", ""
	}

	// Manifest operations
	manifestPushPattern := regexp.MustCompile(`^/v2/([^/]+(?:/[^/]+)*)/manifests/([^/]+)$`)
	manifestPullPattern := regexp.MustCompile(`^/v2/([^/]+(?:/[^/]+)*)/manifests/([^/]+)$`)

	// Blob operations
	blobPullPattern := regexp.MustCompile(`^/v2/([^/]+(?:/[^/]+)*)/blobs/([^/]+)$`)
	blobPushPattern := regexp.MustCompile(`^/v2/([^/]+(?:/[^/]+)*)/blobs/uploads/`)

	switch method {
	case "PUT":
		// Push manifest
		if matches := manifestPushPattern.FindStringSubmatch(path); matches != nil {
			return matches[1], matches[2], "push"
		}
		// Push blob (upload)
		if matches := blobPushPattern.FindStringSubmatch(path); matches != nil {
			return matches[1], "blob", "push"
		}
	case "GET":
		// Pull manifest
		if matches := manifestPullPattern.FindStringSubmatch(path); matches != nil {
			return matches[1], matches[2], "pull"
		}
		// Pull blob
		if matches := blobPullPattern.FindStringSubmatch(path); matches != nil {
			return matches[1], "blob", "pull"
		}
	case "POST":
		// Push blob (start upload)
		if matches := blobPushPattern.FindStringSubmatch(path); matches != nil {
			return matches[1], "blob", "push"
		}
	case "PATCH":
		// Push blob (chunk upload)
		if matches := blobPushPattern.FindStringSubmatch(path); matches != nil {
			return matches[1], "blob", "push"
		}
	}

	return "", "", ""
}