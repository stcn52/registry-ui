#!/bin/bash

# Local development build script
# Builds the registry binary with build-time information for local testing

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Build information
BUILD_TIME=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
BUILD_USER=$(whoami)
BUILD_HOST=$(hostname)
GIT_REVISION=$(git rev-parse HEAD 2>/dev/null || echo "unknown")
GIT_VERSION=$(git describe --match 'v[0-9]*' --dirty='.m' --always --tags 2>/dev/null || echo "v3.0.0+unknown")

PKG="github.com/distribution/distribution/v3"

echo -e "${BLUE}🏗️  Building Distribution Registry locally...${NC}"
echo "Build Time: $BUILD_TIME"
echo "Build User: $BUILD_USER" 
echo "Build Host: $BUILD_HOST"
echo "Git Version: $GIT_VERSION"
echo "Git Revision: $GIT_REVISION"
echo ""

# Prepare ldflags
LDFLAGS="-s -w"
LDFLAGS="$LDFLAGS -X ${PKG}/version.version=${GIT_VERSION#v}"
LDFLAGS="$LDFLAGS -X ${PKG}/version.revision=${GIT_REVISION}"
LDFLAGS="$LDFLAGS -X ${PKG}/version.mainpkg=${PKG}"
LDFLAGS="$LDFLAGS -X ${PKG}/version.buildTime=${BUILD_TIME}"
LDFLAGS="$LDFLAGS -X ${PKG}/version.buildUser=${BUILD_USER}"
LDFLAGS="$LDFLAGS -X ${PKG}/version.buildHost=${BUILD_HOST}"

echo -e "${BLUE}🔨 Building registry binary...${NC}"

# Build for current platform
go build \
    -trimpath \
    -ldflags "$LDFLAGS" \
    -o ./bin/registry \
    ./cmd/registry

echo -e "${GREEN}✅ Registry binary built successfully!${NC}"
echo "Binary location: ./bin/registry"
echo ""

# Build for Linux (useful for Docker)
echo -e "${BLUE}🐧 Building Linux binary...${NC}"
GOOS=linux GOARCH=amd64 go build \
    -trimpath \
    -ldflags "$LDFLAGS" \
    -o ./bin/registry-linux \
    ./cmd/registry

echo -e "${GREEN}✅ Linux binary built successfully!${NC}"
echo "Linux binary location: ./bin/registry-linux"
echo ""

# Show build information
echo -e "${BLUE}📋 Build information embedded in binary:${NC}"
if command -v ./bin/registry > /dev/null 2>&1; then
    echo "Version: $(./bin/registry --version 2>/dev/null || echo 'Version command not available')"
fi

echo ""
echo -e "${YELLOW}💡 To test the registry locally:${NC}"
echo "1. Run: ./bin/registry serve config-local.yml"
echo "2. Open: http://localhost:5000/ui"
echo "3. Check the build information in the Overview tab"
echo ""
echo -e "${BLUE}🐳 To use with Docker:${NC}"
echo "1. The Linux binary is ready at ./bin/registry-linux"
echo "2. Use it in your custom Dockerfile or copy to container"
echo ""

# Make binaries executable
chmod +x ./bin/registry* 2>/dev/null || true

echo -e "${GREEN}🎉 Local build completed successfully!${NC}"