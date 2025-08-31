# Docker Registry 项目结构说明

## 🗂️ 整理后的目录结构

### `/docker/` - Docker 相关文件
- `Dockerfile.test` - 测试环境的完整Dockerfile，包含管理UI
- `Dockerfile.local` - 本地开发环境Dockerfile
- `Dockerfile.minimal` - 最小化生产环境Dockerfile  
- `Dockerfile.simple` - 简化版Dockerfile

### `/configs/` - 配置文件
- `config-docker.yml` - Docker容器配置
- `config-local.yml` - 本地开发配置
- `config-test.yml` - 测试环境配置
- `docker-compose.test.yml` - Docker Compose测试环境配置

### `/scripts/` - 脚本文件
- `build-local.sh` - 本地构建脚本
- `build-test.sh` - 测试构建脚本  
- `test-push.sh` - 基础镜像推送测试脚本
- `test-push-host.sh` - 主机端完整测试脚本

## 🚀 快速开始

### 测试环境
```bash
# 构建并启动测试环境
docker-compose -f configs/docker-compose.test.yml up -d

# 推送测试镜像
./scripts/test-push-host.sh

# 访问管理界面
open http://localhost:5000/ui
```

### 本地开发
```bash
# 本地构建
./scripts/build-local.sh

# 使用本地配置运行
./registry serve configs/config-local.yml
```

## ✨ 管理界面功能

- **📊 概览** - 注册表状态和构建信息
- **📦 仓库管理** - 浏览和管理仓库  
- **🏷️ 标签管理** - 查看和删除标签
- **🧹 清理工具** - 存储清理和垃圾回收
  - 真实存储统计显示
  - 删除未标记清单
  - 仓库完全删除
  - 垃圾回收集成

## 📝 最近更新

- ✅ 实现了完整的仓库删除功能
- ✅ 集成了垃圾回收机制
- ✅ 添加了真实的存储统计
- ✅ 修复了管理界面显示问题
- ✅ 优化了项目目录结构