# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## About the Project

This is the Distribution project - an open-source registry implementation for storing and distributing container images and other OCI content. It provides the core registry functionality used by Docker Hub, GitHub Container Registry, GitLab Container Registry, and many others.

## Development Commands

The project uses a Makefile for all common operations:

### Build Commands
- `make` - Build all binaries (registry, digest, registry-api-descriptor-template)
- `make build` - Build Go packages
- `make binaries` - Build just the binaries
- `make clean` - Remove built binaries

### Testing Commands  
- `make test` - Run unit tests (excludes integration tests, uses test.short)
- `make test-race` - Run unit tests with race detection
- `make test-full` - Run all unit tests (no integration tests)
- `make integration` - Run integration tests only
- `make test-coverage` - Generate test coverage reports

### Storage Driver Testing
- `make test-s3-storage` - Test S3 storage driver with local minio
- `make start-s3-storage` / `make stop-s3-storage` - Control local S3 test environment
- `make test-azure-storage` - Test Azure storage driver with local Azurite

### Validation Commands
- `make validate` - Run all validators (requires Docker with buildx)
- `make lint` - Run linting
- `make validate-git` - Validate git state
- `make validate-vendor` - Validate vendor directory

### Docker Commands
- `make image` - Build Docker image (set IMAGE_NAME to customize)

### Running the Registry
After building, run the registry with:
```bash
./bin/registry serve cmd/registry/config-dev.yml
```

## Architecture Overview

### Core Components

**Registry Layer (registry/)**
- `api/` - HTTP API implementation and error codes
- `handlers/` - HTTP request handlers for registry endpoints  
- `auth/` - Authentication and authorization
- `middleware/` - HTTP middleware (logging, metrics, etc.)
- `proxy/` - Pull-through cache proxy functionality
- `storage/` - Storage backend abstraction and implementations

**Storage Drivers (registry/storage/driver/)**
Multiple storage backend implementations:
- Filesystem driver
- S3-compatible storage (AWS, GCS, etc.)  
- Azure Blob Storage
- In-memory (for testing)

**Configuration (configuration/)**
YAML-based configuration system with validation

**Command Line Tools (cmd/)**
- `registry` - Main registry server
- `digest` - Digest calculation utilities
- `registry-api-descriptor-template` - API documentation generation

### Key Interfaces

The codebase uses Go interfaces extensively:

**distribution.Namespace** - Top-level registry interface
**distribution.Repository** - Individual repository operations
**distribution.ManifestService** - Manifest storage and retrieval
**distribution.BlobStore** - Blob storage operations
**distribution.TagService** - Tag management

**Storage Layer**
- `storagedriver.StorageDriver` - Abstract storage backend
- `storage.Registry` - Registry implementation using storage drivers

### Package Structure

- Root level contains the main distribution interfaces (`registry.go`, `blobs.go`, `manifests.go`, etc.)
- `registry/` contains the HTTP registry implementation
- `registry/storage/` contains storage layer and drivers
- `configuration/` handles config parsing and validation
- `health/` provides health checking
- `metrics/` contains Prometheus metrics
- `notifications/` handles webhook notifications

## Configuration

The registry uses YAML configuration files. See `cmd/registry/config-dev.yml` for development settings.

Storage driver configuration varies by backend - check `registry/storage/driver/` for driver-specific documentation.

## Management UI

The registry includes a built-in web management UI for easier administration:

### Accessing the UI
- URL: `http://localhost:5000/ui` (adjust hostname/port as needed)
- **Note**: UI is automatically disabled in read-only mode and proxy cache configurations

### Features
- **Overview Dashboard**: Registry status, statistics, and recent activity
- **Repository Management**: Browse repositories, view tags and metadata
- **Tag Operations**: View tag details, inspect manifests, delete tags
- **Cleanup Tools**: Remove untagged manifests and old images

### UI Architecture
Located in `registry/ui/`:
- `static/` - Web frontend (HTML, CSS, JavaScript)
- `api/` - REST API handlers for UI functionality  
- `ui.go` - Route registration and integration

### API Endpoints
The UI provides REST API endpoints at `/api/v1/`:
- `GET /api/v1/status` - Registry health status
- `GET /api/v1/catalog` - Repository list
- `GET /api/v1/repository/{name}/tags` - Tags for repository
- `GET /api/v1/repository/{name}/manifests/{ref}` - Manifest details
- `DELETE /api/v1/repository/{name}/tags/{tag}` - Delete tag
- `POST /api/v1/cleanup/untagged` - Remove untagged manifests
- `POST /api/v1/cleanup/old` - Remove old images

## Testing Notes

- Unit tests use Go's standard testing framework
- Integration tests require storage backends (use make commands for setup)
- Storage driver tests can use local Docker containers (minio, Azurite)
- Some tests require specific environment variables for cloud storage testing

## Project Structure (Updated)

### Organization
- `docker/` - Docker files (Dockerfiles for different environments)
- `configs/` - Configuration files (YAML configs, docker-compose)  
- `scripts/` - Build and test scripts
- `registry/ui/` - Management web interface

### Quick Start with Test Environment
```bash
# Build and start test environment
docker-compose -f configs/docker-compose.test.yml up -d

# Run comprehensive tests
./scripts/test-push-host.sh

# Access management UI
http://localhost:5000/ui
```

### Enhanced Management UI Features

**Complete Repository Management:**
- Real-time storage statistics
- Repository deletion with garbage collection
- Untagged manifest cleanup
- Activity tracking and history

**Storage Cleanup Tools:**
- True repository deletion (not just tag removal)
- Integrated garbage collection
- Real storage size calculation
- Cleanup history tracking

**API Enhancements:**
- `DELETE /api/v1/repository/{name}` - Complete repository deletion
- `POST /api/v1/cleanup/untagged` - Delete empty repositories + GC
- `POST /api/v1/cleanup/repository` - Delete specific repository  
- `GET /api/v1/cleanup/stats` - Real storage statistics
- `GET /api/v1/cleanup/history` - Cleanup operation history