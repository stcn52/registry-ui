package ui

import (
	"net/http"
	"path/filepath"

	"github.com/gorilla/mux"
	"github.com/distribution/distribution/v3"
	"github.com/distribution/distribution/v3/registry/storage/driver"
	"github.com/distribution/distribution/v3/registry/ui/api"
	"github.com/distribution/distribution/v3/registry/ui/middleware"
)

// UIComponents holds UI handlers and middleware
type UIComponents struct {
	Handlers           *api.UIHandlers
	ActivityMiddleware *middleware.ActivityMiddleware
}

// RegisterUIRoutes adds the management UI routes to the given router and returns UI components
func RegisterUIRoutes(router *mux.Router, registry distribution.Namespace, storageDriver driver.StorageDriver) *UIComponents {
	// Create UI handlers
	uiHandlers := api.NewUIHandlers(registry, storageDriver)

	// Create activity middleware
	activityMiddleware := middleware.NewActivityMiddleware(uiHandlers.GetActivityTracker())

	// Serve static files
	staticDir := filepath.Join("registry", "ui", "static")
	router.PathPrefix("/ui/static/").Handler(
		http.StripPrefix("/ui/static/", http.FileServer(http.Dir(staticDir))),
	)

	// UI root - serve index.html
	router.HandleFunc("/ui", func(w http.ResponseWriter, r *http.Request) {
		http.ServeFile(w, r, filepath.Join(staticDir, "index.html"))
	}).Methods("GET")

	router.HandleFunc("/ui/", func(w http.ResponseWriter, r *http.Request) {
		http.ServeFile(w, r, filepath.Join(staticDir, "index.html"))
	}).Methods("GET")

	// API routes
	apiRouter := router.PathPrefix("/api/v1").Subrouter()
	
	// Registry status and catalog
	apiRouter.HandleFunc("/status", uiHandlers.HandleStatus).Methods("GET")
	apiRouter.HandleFunc("/catalog", uiHandlers.HandleCatalog).Methods("GET")
	apiRouter.HandleFunc("/stats", uiHandlers.HandleStats).Methods("GET")
	apiRouter.HandleFunc("/activity", uiHandlers.HandleActivity).Methods("GET")

	// Repository and tag management (more specific routes first)
	apiRouter.HandleFunc("/repository/{repository:.+}/tags/{tag}", uiHandlers.HandleDeleteTag).Methods("DELETE")
	apiRouter.HandleFunc("/repository/{repository:.+}/tags", uiHandlers.HandleRepositoryTags).Methods("GET")
	apiRouter.HandleFunc("/repository/{repository:.+}/manifests/{reference}", uiHandlers.HandleManifest).Methods("GET")
	apiRouter.HandleFunc("/repository/{repository:.+}/metrics", uiHandlers.HandleRepositoryMetrics).Methods("GET")
	apiRouter.HandleFunc("/repository/{repository:.+}", uiHandlers.HandleRepositoryDetails).Methods("GET")
	apiRouter.HandleFunc("/repository/{repository:.+}", uiHandlers.HandleDeleteRepository).Methods("DELETE")
	
	// Advanced repository management
	apiRouter.HandleFunc("/repositories/search", uiHandlers.HandleSearchRepositories).Methods("POST")

	// Cleanup operations
	apiRouter.HandleFunc("/cleanup/untagged", uiHandlers.HandleCleanupUntagged).Methods("POST")
	apiRouter.HandleFunc("/cleanup/old", uiHandlers.HandleCleanupOld).Methods("POST")
	apiRouter.HandleFunc("/cleanup/gc", uiHandlers.HandleGarbageCollection).Methods("POST")
	apiRouter.HandleFunc("/cleanup/repository", uiHandlers.HandleCleanupDeleteRepository).Methods("POST")
	apiRouter.HandleFunc("/cleanup/stats", uiHandlers.HandleCleanupStats).Methods("GET")
	apiRouter.HandleFunc("/cleanup/history", uiHandlers.HandleCleanupHistory).Methods("GET")

	return &UIComponents{
		Handlers:           uiHandlers,
		ActivityMiddleware: activityMiddleware,
	}
}