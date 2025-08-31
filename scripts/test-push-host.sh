#!/bin/bash

# Independent test script to push test images to registry
# Runs on host machine to test registry functionality
# Usage: ./test-push-host.sh [registry-url]

set -e

# Configuration
REGISTRY_URL=${1:-"localhost:5000"}
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Print functions
print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_header() {
    echo -e "${BLUE}"
    echo "🐳 Docker Registry Test Script"
    echo "=============================="
    echo -e "${NC}"
}

# Check prerequisites
check_prerequisites() {
    print_info "Checking prerequisites..."
    
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed or not in PATH"
        exit 1
    fi
    
    if ! docker info &> /dev/null; then
        print_error "Docker daemon is not running"
        exit 1
    fi
    
    print_success "Prerequisites check passed"
}

# Wait for registry to be available
wait_for_registry() {
    print_info "Waiting for registry at $REGISTRY_URL to be available..."
    
    local max_attempts=30
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if curl -f -s "http://$REGISTRY_URL/v2/" > /dev/null 2>&1; then
            print_success "Registry is available!"
            return 0
        fi
        
        print_info "Attempt $attempt/$max_attempts - Registry not ready, waiting 5 seconds..."
        sleep 5
        ((attempt++))
    done
    
    print_error "Registry is not available after $max_attempts attempts"
    exit 1
}

# Test basic registry API
test_registry_api() {
    print_info "Testing registry API endpoints..."
    
    # Test catalog endpoint
    if curl -f -s "http://$REGISTRY_URL/v2/_catalog" > /dev/null; then
        print_success "Catalog endpoint is working"
    else
        print_warning "Catalog endpoint failed"
    fi
    
    # Test management API if available
    if curl -f -s "http://$REGISTRY_URL/api/v1/status" > /dev/null; then
        print_success "Management API is working"
    else
        print_warning "Management API not available (this is normal for basic registry)"
    fi
    
    # Test UI if available
    if curl -f -s "http://$REGISTRY_URL/ui" > /dev/null; then
        print_success "Web UI is available at http://$REGISTRY_URL/ui"
    else
        print_warning "Web UI not available"
    fi
}

# Pull and tag test images
prepare_test_images() {
    print_info "Preparing test images..."
    
    local images=(
        "alpine:latest"
        "alpine:3.18"
        "busybox:latest"
        "nginx:alpine"
        "hello-world:latest"
    )
    
    for image in "${images[@]}"; do
        print_info "Pulling $image..."
        if docker pull "$image"; then
            print_success "Pulled $image"
        else
            print_warning "Failed to pull $image, continuing..."
        fi
    done
}

# Push test images to registry
push_test_images() {
    print_info "Pushing test images to registry..."
    
    # Define test repositories and tags
    local test_images=(
        "alpine:latest->test-alpine:latest"
        "alpine:latest->test-alpine:v1.0"
        "alpine:3.18->test-alpine:3.18"
        "busybox:latest->test-busybox:latest"
        "busybox:latest->test-busybox:stable"
        "nginx:alpine->test-nginx:alpine"
        "nginx:alpine->webapp:latest"
        "hello-world:latest->hello-world:latest"
        "hello-world:latest->sample-app:v1.0"
        "alpine:latest->my-app:dev"
    )
    
    for mapping in "${test_images[@]}"; do
        local source_image="${mapping%->*}"
        local target_image="${mapping#*->}"
        local registry_image="$REGISTRY_URL/$target_image"
        
        print_info "Tagging $source_image as $registry_image..."
        if docker tag "$source_image" "$registry_image"; then
            print_info "Pushing $registry_image..."
            if docker push "$registry_image"; then
                print_success "Pushed $registry_image"
            else
                print_warning "Failed to push $registry_image"
            fi
        else
            print_warning "Failed to tag $source_image as $registry_image"
        fi
    done
}

# Create some untagged manifests for cleanup testing
create_untagged_manifests() {
    print_info "Creating untagged manifests for cleanup testing..."
    
    # Push some images and then delete their tags to create untagged manifests
    local temp_images=(
        "alpine:latest->temp-cleanup-test:v1"
        "alpine:latest->temp-cleanup-test:v2"
        "busybox:latest->temp-cleanup-test:old"
    )
    
    for mapping in "${temp_images[@]}"; do
        local source_image="${mapping%->*}"
        local target_image="${mapping#*->}"
        local registry_image="$REGISTRY_URL/$target_image"
        
        print_info "Creating temporary image $registry_image..."
        docker tag "$source_image" "$registry_image"
        docker push "$registry_image" || print_warning "Failed to push $registry_image"
    done
    
    print_info "Created temporary images for cleanup testing"
    print_warning "Note: Use the registry UI or API to delete these tags to create untagged manifests"
}

# Verify pushed images
verify_images() {
    print_info "Verifying pushed images..."
    
    print_info "Listing repositories in registry..."
    if curl -s "http://$REGISTRY_URL/v2/_catalog" | grep -q "repositories"; then
        curl -s "http://$REGISTRY_URL/v2/_catalog" | jq -r '.repositories[]?' 2>/dev/null || print_warning "jq not available for JSON parsing"
    else
        print_warning "Could not retrieve repository catalog"
    fi
    
    # Try to pull back one of our pushed images
    local test_pull_image="$REGISTRY_URL/test-alpine:latest"
    print_info "Testing pull of $test_pull_image..."
    if docker pull "$test_pull_image" 2>/dev/null; then
        print_success "Successfully pulled back $test_pull_image"
        docker rmi "$test_pull_image" 2>/dev/null || true
    else
        print_warning "Could not pull back test image (this might be normal)"
    fi
}

# Generate test report
generate_report() {
    print_info "Generating test report..."
    
    local report_file="$SCRIPT_DIR/test-report-$(date +%Y%m%d-%H%M%S).txt"
    
    {
        echo "Docker Registry Test Report"
        echo "=========================="
        echo "Date: $(date)"
        echo "Registry URL: $REGISTRY_URL"
        echo "Test Script: $0"
        echo ""
        echo "Registry Catalog:"
        curl -s "http://$REGISTRY_URL/v2/_catalog" 2>/dev/null || echo "Could not retrieve catalog"
        echo ""
        echo "Docker Images (local):"
        docker images | grep "$REGISTRY_URL" || echo "No registry images found locally"
    } > "$report_file"
    
    print_success "Test report saved to: $report_file"
}

# Cleanup local images
cleanup_local_images() {
    print_info "Cleaning up local test images..."
    
    # Remove locally tagged registry images
    docker images --format "table {{.Repository}}:{{.Tag}}" | grep "$REGISTRY_URL" | while read image; do
        print_info "Removing local image: $image"
        docker rmi "$image" 2>/dev/null || print_warning "Could not remove $image"
    done
    
    print_success "Local cleanup completed"
}

# Display usage information
show_usage() {
    echo "Usage: $0 [options] [registry-url]"
    echo ""
    echo "Options:"
    echo "  -h, --help     Show this help message"
    echo "  --no-cleanup   Don't cleanup local images after test"
    echo "  --cleanup-only Only cleanup local registry images"
    echo ""
    echo "Examples:"
    echo "  $0                          # Test with localhost:5000"
    echo "  $0 registry.example.com     # Test with custom registry"
    echo "  $0 localhost:5001           # Test with different port"
    echo ""
    echo "Environment Variables:"
    echo "  REGISTRY_URL               # Default registry URL"
}

# Parse command line arguments
parse_args() {
    while [[ $# -gt 0 ]]; do
        case $1 in
            -h|--help)
                show_usage
                exit 0
                ;;
            --no-cleanup)
                NO_CLEANUP=1
                shift
                ;;
            --cleanup-only)
                CLEANUP_ONLY=1
                shift
                ;;
            *)
                REGISTRY_URL="$1"
                shift
                ;;
        esac
    done
}

# Main execution
main() {
    parse_args "$@"
    
    print_header
    
    if [[ ${CLEANUP_ONLY:-0} -eq 1 ]]; then
        cleanup_local_images
        exit 0
    fi
    
    check_prerequisites
    wait_for_registry
    test_registry_api
    prepare_test_images
    push_test_images
    create_untagged_manifests
    verify_images
    generate_report
    
    if [[ ${NO_CLEANUP:-0} -eq 0 ]]; then
        cleanup_local_images
    fi
    
    print_success "Test completed successfully!"
    print_info "Registry UI available at: http://$REGISTRY_URL/ui"
    print_info "You can now test the cleanup tools in the web interface"
}

# Run main function with all arguments
main "$@"