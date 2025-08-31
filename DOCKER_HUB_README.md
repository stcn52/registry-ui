# Enhanced Docker Registry with Management UI

An enhanced version of the Docker Registry with a comprehensive web-based management interface for easier repository and image management.

## 🌟 Key Features

### 📊 Management Dashboard
- **Real-time Storage Statistics** - View actual storage usage, not placeholders
- **Repository Overview** - Browse and manage all repositories 
- **Tag Management** - View, inspect, and delete image tags
- **Activity Tracking** - Monitor push, pull, and delete operations

### 🧹 Advanced Cleanup Tools
- **Complete Repository Deletion** - Truly delete repositories (not just tags)
- **Garbage Collection Integration** - Automatic cleanup of unreferenced data
- **Untagged Manifest Cleanup** - Remove orphaned manifests
- **Storage Optimization** - Real-time storage analysis

### 🌐 User Interface
- **Web Management UI** - Accessible at `http://localhost:5000/ui`
- **Responsive Design** - Works on desktop and mobile
- **Multi-language Support** - English and Chinese interface
- **Dark/Light Theme** - Modern, clean design

## 🚀 Quick Start

### Basic Usage
```bash
# Pull the image
docker pull <username>/registry-ui:latest

# Run with default settings
docker run -d -p 5000:5000 --name registry <username>/registry-ui:latest

# Access the management interface
open http://localhost:5000/ui
```

### Production Setup
```bash
# Create data volume
docker volume create registry-data

# Run with persistence
docker run -d \
  -p 5000:5000 \
  -v registry-data:/var/lib/registry \
  --name registry-ui \
  <username>/registry-ui:latest

# Access registry API
curl http://localhost:5000/v2/_catalog

# Access management UI  
open http://localhost:5000/ui
```

### With Custom Configuration
```bash
# Create config file (config.yml)
cat > config.yml << EOF
version: 0.1
log:
  level: info
storage:
  filesystem:
    rootdirectory: /var/lib/registry
  delete:
    enabled: true
http:
  addr: :5000
EOF

# Run with custom config
docker run -d \
  -p 5000:5000 \
  -v $(pwd)/config.yml:/etc/distribution/config.yml \
  -v registry-data:/var/lib/registry \
  <username>/registry-ui:latest
```

## 🛠️ Configuration

### Environment Variables
- `REGISTRY_STORAGE_DELETE_ENABLED=true` - Enable deletion
- `REGISTRY_HTTP_DEBUG_ADDR=:5001` - Debug endpoint
- `REGISTRY_HTTP_DEBUG_PROMETHEUS_ENABLED=true` - Metrics

### Volume Mounts
- `/var/lib/registry` - Registry data storage
- `/etc/distribution/config.yml` - Configuration file

## 📋 API Endpoints

### Standard Registry API
- `GET /v2/_catalog` - Repository list
- `GET /v2/{name}/tags/list` - Image tags  
- `DELETE /v2/{name}/manifests/{reference}` - Delete manifest

### Enhanced Management API
- `GET /api/v1/status` - Registry health status
- `GET /api/v1/cleanup/stats` - Storage statistics
- `POST /api/v1/cleanup/untagged` - Cleanup untagged manifests
- `DELETE /api/v1/repository/{name}` - Delete entire repository

## 🔧 Management Features

### Repository Management
- View all repositories with metadata
- Sort by name, size, tags, creation date
- Search and filter repositories
- Complete repository deletion

### Tag Operations
- List all tags for a repository
- View manifest details and layers
- Delete individual tags
- Inspect image metadata

### Storage Cleanup
- View real storage statistics
- Remove untagged manifests
- Delete empty repositories  
- Integrated garbage collection
- Cleanup history tracking

### Activity Monitoring
- Real-time activity feed
- Push/pull/delete tracking
- User agent and IP logging
- Activity history

## 🏗️ Build Information

This image includes:
- **Base**: Official Docker Registry v3.0.0+
- **UI Framework**: Vanilla JavaScript with modern CSS
- **Storage**: Supports filesystem, S3, Azure, GCS
- **Build Time**: Embedded build metadata
- **Platform**: Multi-architecture support

## 📚 Documentation

- **Registry Docs**: https://docs.docker.com/registry/
- **API Reference**: https://docs.docker.com/registry/spec/api/
- **Configuration**: https://docs.docker.com/registry/configuration/

## 🤝 Contributing

This enhanced registry is built on top of the official Docker Registry project with additional management features.

## 📄 License

This project is licensed under the Apache License 2.0 - same as the official Docker Registry.

## 🆘 Support

- **Issues**: Report bugs and feature requests
- **Documentation**: Comprehensive setup guides
- **Community**: Active development and support

---

**Tags**: `docker`, `registry`, `container`, `management`, `ui`, `storage`, `cleanup`, `devops`