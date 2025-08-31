# Build Information & Testing Guide

This document describes the enhanced build system that includes build-time information display in the Docker Registry UI.

## 🏗️ Build Information Features

The registry now captures and displays detailed build information:

- **Build Time**: When the binary was compiled
- **Build User**: Who built the binary
- **Build Host**: Where the binary was built  
- **Git Revision**: Git commit hash
- **Environment**: Runtime environment (production/docker/test)
- **Docker Image**: Docker image tag (if running in container)

## 🎯 Where Build Info is Displayed

### Management UI (http://localhost:5000/ui)
- **Overview Tab**: Shows build information in a dedicated section
- **Visual Indicators**: Environment badges with different colors
- **Hover Details**: Full revision hash on hover

### API Endpoints
- `GET /api/v1/status`: Returns build information in JSON format

## 📋 Quick Start

### Option 1: Local Development Build
```bash
# Build with build information
./build-local.sh

# Run locally
./bin/registry serve config-local.yml

# Visit: http://localhost:5000/ui
```

### Option 2: Docker Test Build
```bash
# Build, test, and run with Docker
./build-test.sh

# Keep running for manual testing
./build-test.sh --keep-running

# Visit: http://localhost:5000/ui
```

### Option 3: Using Make
```bash
# Show build info
make -f Makefile.dev info

# Build locally
make -f Makefile.dev build

# Build and run with Docker
make -f Makefile.dev docker-test

# Run locally
make -f Makefile.dev run
```

### Option 4: Docker Compose
```bash
# Start registry with build info
export BUILD_TIME=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
export BUILD_USER=$(whoami)
export BUILD_HOST=$(hostname)

docker-compose -f docker-compose.test.yml up -d

# Visit: http://localhost:5000/ui

# Stop
docker-compose -f docker-compose.test.yml down --volumes
```

## 🐳 Docker Images

### Available Dockerfiles

1. **Dockerfile.test** - Enhanced with build information
   - Captures build-time variables
   - Sets environment variables
   - Includes build info file

2. **Dockerfile** - Original production Dockerfile
   - Minimal build information
   - Production optimized

3. **Dockerfile.local/minimal/simple** - Variants for different use cases

### Building Docker Images

```bash
# Test image with build info
docker build -f Dockerfile.test \
  --build-arg BUILD_USER="$(whoami)" \
  --build-arg BUILD_HOST="$(hostname)" \
  --build-arg DOCKER_TAG="test-registry:v1.0" \
  -t test-registry:v1.0 .

# Set environment variables when running
docker run -d \
  -p 5000:5000 \
  -e BUILD_TIME="$(date -u +"%Y-%m-%dT%H:%M:%SZ")" \
  -e BUILD_USER="$(whoami)" \
  -e BUILD_HOST="$(hostname)" \
  -e DOCKER_IMAGE="test-registry:v1.0" \
  test-registry:v1.0
```

## 🧪 Testing

### Automated Tests
The `build-test.sh` script runs comprehensive tests:

1. **Registry API Health Check**
2. **Management UI Accessibility**  
3. **Build Information Presence**
4. **Image Push/Pull** (if Docker daemon available)
5. **Catalog API Functionality**

### Manual Testing Checklist

1. ✅ Open http://localhost:5000/ui
2. ✅ Check Overview tab for build information
3. ✅ Verify environment badge color:
   - 🟢 Production (green)
   - 🔵 Docker (blue) 
   - 🟠 Test (orange)
   - 🔴 Development (red)
4. ✅ Hover over revision to see full hash
5. ✅ Test push/pull operations
6. ✅ Check API: `curl http://localhost:5000/api/v1/status`

### Test Images

Push test images to verify functionality:

```bash
# Tag and push Alpine
docker pull alpine:latest
docker tag alpine:latest localhost:5000/test/alpine:latest
docker push localhost:5000/test/alpine:latest

# Tag and push Nginx  
docker pull nginx:alpine
docker tag nginx:alpine localhost:5000/test/nginx:alpine
docker push localhost:5000/test/nginx:alpine
```

## 🔧 Configuration Files

### config-test.yml
Enhanced test configuration with:
- Deletion enabled
- Debug endpoints
- Build info display
- Cleanup automation
- Health checks

### docker-compose.test.yml
Complete testing stack with:
- Registry service with build args
- Test client container
- Optional UI service
- Health checks
- Volume persistence

## 📊 Environment Variables

### Build-time Variables (set via build args)
- `BUILD_USER`: Who built the binary
- `BUILD_HOST`: Where it was built
- `DOCKER_TAG`: Docker image tag

### Runtime Variables (set via environment)
- `BUILD_TIME`: When it was built
- `BUILD_USER`: Builder username
- `BUILD_HOST`: Builder hostname  
- `DOCKER_IMAGE`: Docker image identifier

## 🎨 UI Styling

The build information uses custom CSS classes:

```css
.env-badge.production { /* Green */ }
.env-badge.docker { /* Blue */ }
.env-badge.test { /* Orange */ }
.env-badge.development { /* Red */ }
```

Revision display:
```css
#build-revision {
  font-family: 'Courier New', monospace;
  background: #f5f5f5;
  cursor: pointer; /* Shows full hash on hover */
}
```

## 🚀 Production Deployment

For production, minimal build information is recommended:

```bash
# Production build
docker build -f Dockerfile \
  --build-arg BUILD_TIME="$(date -u +"%Y-%m-%dT%H:%M:%SZ")" \
  -t registry:prod .

# Run with minimal environment
docker run -d \
  -p 5000:5000 \
  -e BUILD_TIME="$(date -u +"%Y-%m-%dT%H:%M:%SZ")" \
  -e DOCKER_IMAGE="registry:prod" \
  registry:prod
```

## 🐛 Troubleshooting

### Build Information Not Showing
1. Check environment variables are set
2. Verify API endpoint: `curl localhost:5000/api/v1/status`
3. Check browser console for JavaScript errors

### Docker Build Fails  
1. Ensure Docker daemon is running
2. Check build args are properly set
3. Verify Dockerfile.test exists

### Registry Not Starting
1. Check port 5000 is available
2. Verify config file exists
3. Check Docker logs: `docker logs <container>`

### UI Not Loading
1. Verify registry is running on port 5000
2. Check static files are accessible
3. Try direct API: `curl localhost:5000/api/v1/status`

## 📁 File Structure

```
distribution/
├── build-test.sh           # Docker test build script
├── build-local.sh          # Local development build
├── Makefile.dev           # Development Makefile
├── docker-compose.test.yml # Test Docker Compose
├── Dockerfile.test        # Enhanced test Dockerfile
├── config-test.yml        # Test configuration
├── test-scripts/          # Test automation
│   └── test-push.sh
├── registry/ui/           # Enhanced UI with build info
│   ├── api/handlers.go    # Updated status API
│   └── static/
│       ├── index.html     # Build info section
│       ├── app.js         # Build info display logic
│       └── style.css      # Build info styles
└── version/
    └── buildinfo.go       # Build info utilities
```

## 🎉 Success!

You now have a Docker Registry with comprehensive build information display! The UI shows exactly when, where, and how the registry was built, making debugging and deployment tracking much easier.

Visit http://localhost:5000/ui to see your build information in action! 🚀