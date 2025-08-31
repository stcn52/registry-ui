#!/bin/bash

# Build and Test Script for Docker Registry
# This script builds the registry with build-time information and runs tests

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
DOCKER_TAG="distribution-test:$(date +%s)"

echo -e "${BLUE}🏗️  Building Docker Registry with build information...${NC}"
echo "Build Time: $BUILD_TIME"
echo "Build User: $BUILD_USER"
echo "Build Host: $BUILD_HOST"
echo "Git Revision: $GIT_REVISION"
echo "Docker Tag: $DOCKER_TAG"
echo ""

# Export environment variables for docker-compose
export BUILD_TIME
export BUILD_USER
export BUILD_HOST
export DOCKER_TAG

# Function to cleanup on exit
cleanup() {
    echo -e "\n${YELLOW}🧹 Cleaning up...${NC}"
    docker-compose -f docker-compose.test.yml down --volumes --remove-orphans 2>/dev/null || true
}

# Trap cleanup on script exit
trap cleanup EXIT

# Build the Docker image with build-time information
echo -e "${BLUE}🔨 Building Docker image...${NC}"
docker build \
    --file Dockerfile.test \
    --build-arg BUILD_USER="$BUILD_USER" \
    --build-arg BUILD_HOST="$BUILD_HOST" \
    --build-arg DOCKER_TAG="$DOCKER_TAG" \
    --tag "$DOCKER_TAG" \
    .

echo -e "${GREEN}✅ Docker image built successfully!${NC}\n"

# Start the registry
echo -e "${BLUE}🚀 Starting registry for testing...${NC}"
docker-compose -f docker-compose.test.yml up -d

# Wait for registry to be healthy
echo -e "${YELLOW}⏳ Waiting for registry to be ready...${NC}"
timeout=60
counter=0
while [ $counter -lt $timeout ]; do
    if curl -s http://localhost:5000/v2/ > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Registry is ready!${NC}\n"
        break
    fi
    echo -n "."
    sleep 1
    counter=$((counter + 1))
done

if [ $counter -eq $timeout ]; then
    echo -e "${RED}❌ Registry failed to start within $timeout seconds${NC}"
    docker-compose -f docker-compose.test.yml logs registry
    exit 1
fi

# Show build information from the running registry
echo -e "${BLUE}📋 Registry build information:${NC}"
curl -s http://localhost:5000/api/v1/status | jq '.' || echo "Failed to get status (jq might not be available)"

echo ""
echo -e "${BLUE}🌐 Registry URLs:${NC}"
echo "Registry API: http://localhost:5000"
echo "Management UI: http://localhost:5000/ui"
echo "Metrics: http://localhost:5001/metrics"
echo ""

# Run basic tests
echo -e "${BLUE}🧪 Running basic tests...${NC}"

# Test 1: Check if registry API is responding
echo -n "Test 1: Registry API health check... "
if curl -s http://localhost:5000/v2/ | grep -q "{}"; then
    echo -e "${GREEN}✅ PASSED${NC}"
else
    echo -e "${RED}❌ FAILED${NC}"
    exit 1
fi

# Test 2: Check if UI is accessible
echo -n "Test 2: Management UI accessibility... "
if curl -s -o /dev/null -w "%{http_code}" http://localhost:5000/ui | grep -q "200"; then
    echo -e "${GREEN}✅ PASSED${NC}"
else
    echo -e "${RED}❌ FAILED${NC}"
    exit 1
fi

# Test 3: Check if status API returns build info
echo -n "Test 3: Build information in status API... "
if curl -s http://localhost:5000/api/v1/status | grep -q "buildInfo"; then
    echo -e "${GREEN}✅ PASSED${NC}"
else
    echo -e "${RED}❌ FAILED${NC}"
    exit 1
fi

# Test 4: Push a test image
echo -n "Test 4: Push test image... "
if docker pull alpine:latest > /dev/null 2>&1 && \
   docker tag alpine:latest localhost:5000/test/alpine:latest > /dev/null 2>&1 && \
   docker push localhost:5000/test/alpine:latest > /dev/null 2>&1; then
    echo -e "${GREEN}✅ PASSED${NC}"
else
    echo -e "${RED}❌ FAILED${NC}"
    echo "Note: This test might fail due to Docker daemon configuration"
fi

# Test 5: Check catalog API
echo -n "Test 5: Repository catalog API... "
if curl -s http://localhost:5000/api/v1/catalog | grep -q "repositories"; then
    echo -e "${GREEN}✅ PASSED${NC}"
else
    echo -e "${RED}❌ FAILED${NC}"
fi

echo ""
echo -e "${GREEN}🎉 All tests completed!${NC}"
echo ""
echo -e "${YELLOW}💡 To manually test the registry:${NC}"
echo "1. Open http://localhost:5000/ui in your browser"
echo "2. Check the Overview tab for build information"
echo "3. Try pushing/pulling images:"
echo "   docker tag alpine:latest localhost:5000/test/alpine:latest"
echo "   docker push localhost:5000/test/alpine:latest"
echo "   docker pull localhost:5000/test/alpine:latest"
echo ""
echo -e "${BLUE}🛑 To stop the registry:${NC}"
echo "   docker-compose -f docker-compose.test.yml down --volumes"
echo ""

# Keep the registry running if requested
if [ "$1" = "--keep-running" ]; then
    echo -e "${YELLOW}🔄 Registry is still running. Press Ctrl+C to stop.${NC}"
    # Disable cleanup trap
    trap - EXIT
    # Wait for user to stop
    tail -f /dev/null
fi