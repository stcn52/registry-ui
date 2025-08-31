package version

import (
	"encoding/json"
	"runtime"
	"time"
)

// BuildInfo contains extended build information
type BuildInfo struct {
	Version     string `json:"version"`
	Revision    string `json:"revision"`
	BuildTime   string `json:"buildTime"`
	BuildUser   string `json:"buildUser"`
	BuildHost   string `json:"buildHost"`
	GoVersion   string `json:"goVersion"`
	Platform    string `json:"platform"`
	DockerImage string `json:"dockerImage,omitempty"`
}

// Variables that will be set at build time via ldflags
var (
	buildTime   = ""
	buildUser   = ""
	buildHost   = ""
	dockerImage = ""
)

// GetBuildInfo returns complete build information
func GetBuildInfo() BuildInfo {
	info := BuildInfo{
		Version:     Version(),
		Revision:    revision,
		GoVersion:   runtime.Version(),
		Platform:    runtime.GOOS + "/" + runtime.GOARCH,
		DockerImage: dockerImage,
	}

	// Set build time - use build-time value or current time as fallback
	if buildTime != "" {
		info.BuildTime = buildTime
	} else {
		info.BuildTime = time.Now().UTC().Format(time.RFC3339)
	}

	// Set build user - use build-time value or runtime info
	if buildUser != "" {
		info.BuildUser = buildUser
	} else {
		info.BuildUser = "unknown"
	}

	// Set build host
	if buildHost != "" {
		info.BuildHost = buildHost
	} else {
		info.BuildHost = "unknown"
	}

	return info
}

// GetBuildInfoJSON returns build information as JSON string
func GetBuildInfoJSON() string {
	info := GetBuildInfo()
	data, _ := json.MarshalIndent(info, "", "  ")
	return string(data)
}

// IsDockerBuild returns true if this binary was built for Docker
func IsDockerBuild() bool {
	return dockerImage != ""
}

// GetDockerImage returns the Docker image tag if available
func GetDockerImage() string {
	return dockerImage
}