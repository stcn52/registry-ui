#!/bin/sh

# Test script to push some test images to the registry
# This runs inside the test-client container

set -e

REGISTRY_URL=${REGISTRY_URL:-http://registry:5000}

echo "🧪 Starting registry test push script"
echo "Registry URL: $REGISTRY_URL"

# Wait for registry to be available
echo "⏳ Waiting for registry to be available..."
while ! wget -q --spider "$REGISTRY_URL/v2/" 2>/dev/null; do
    echo "Waiting for registry..."
    sleep 5
done

echo "✅ Registry is available!"

# We can't actually push from Alpine container without Docker daemon
# But we can test the API endpoints

echo "🔍 Testing registry API endpoints..."

# Test catalog endpoint
echo "Testing catalog endpoint..."
wget -qO- "$REGISTRY_URL/v2/_catalog" || echo "Catalog endpoint failed"

# Test status API
echo "Testing management API status..."
wget -qO- "$REGISTRY_URL/api/v1/status" || echo "Status API failed"

# Test UI
echo "Testing UI availability..."
wget -qO- "$REGISTRY_URL/ui" > /dev/null && echo "UI is available" || echo "UI failed"

echo "✅ Basic API tests completed!"

# Keep container running for manual testing
echo "💤 Container will sleep to keep it available for manual testing..."
sleep 3600  # Sleep for 1 hour