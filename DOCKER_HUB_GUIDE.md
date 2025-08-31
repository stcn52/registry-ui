# 🐳 推送Docker Registry到Docker Hub指南

## 📋 前置要求

1. **Docker Hub账户** - 确保您有Docker Hub账户
2. **登录状态** - 在命令行中登录Docker Hub
3. **仓库权限** - 推送到您自己的命名空间

## 🔐 第一步：登录Docker Hub

```bash
# 登录Docker Hub (需要输入用户名和密码)
docker login

# 验证登录状态
docker info | grep -i username
```

## 🏷️ 第二步：标记镜像

```bash
# 方案1：推送到您的个人仓库
docker tag distribution-registry:latest <your-dockerhub-username>/registry-ui:latest
docker tag distribution-registry:latest <your-dockerhub-username>/registry-ui:v3.0.0

# 方案2：使用特殊名称避免与官方冲突
docker tag distribution-registry:latest <your-dockerhub-username>/docker-registry-ui:latest
docker tag distribution-registry:latest <your-dockerhub-username>/docker-registry-ui:v3.0.0-enhanced
```

## 📤 第三步：推送镜像

```bash
# 推送latest标签
docker push <your-dockerhub-username>/registry-ui:latest

# 推送版本标签
docker push <your-dockerhub-username>/registry-ui:v3.0.0
```

## 🌟 镜像特色说明

这个增强版Registry包含：

### ✨ 管理界面功能
- 📊 **实时存储统计** - 真实的存储使用量显示
- 📦 **完整仓库管理** - 浏览、查看、删除仓库
- 🏷️ **标签管理** - 查看和删除镜像标签
- 🧹 **清理工具** - 未标记清单清理、垃圾回收
- 📈 **活动追踪** - 推送、拉取、删除活动记录

### 🔧 技术增强
- ✅ **真正的仓库删除** - 不只是删除标签，而是完全删除
- ✅ **垃圾回收集成** - 自动清理未引用的数据
- ✅ **存储统计** - 实时计算存储使用情况
- ✅ **多语言支持** - 中英文界面

## 📝 使用示例

### 基础使用
```bash
# 拉取镜像
docker pull <your-dockerhub-username>/registry-ui:latest

# 运行增强版Registry
docker run -d -p 5000:5000 --name registry-ui <your-dockerhub-username>/registry-ui:latest

# 访问管理界面
open http://localhost:5000/ui
```

### 生产环境使用
```bash
# 使用配置文件运行
docker run -d -p 5000:5000 \
  -v /path/to/config.yml:/etc/distribution/config.yml \
  -v /path/to/data:/var/lib/registry \
  <your-dockerhub-username>/registry-ui:latest
```

## 📋 推送清单

- [ ] 登录Docker Hub
- [ ] 标记镜像（使用您的用户名）
- [ ] 推送latest标签
- [ ] 推送版本标签
- [ ] 在Docker Hub上添加README
- [ ] 设置仓库描述和标签

## ⚡ 快速命令模板

将 `<your-username>` 替换为您的Docker Hub用户名：

```bash
# 一键标记和推送
DOCKER_USER="<your-username>"
docker tag distribution-registry:latest $DOCKER_USER/registry-ui:latest
docker tag distribution-registry:latest $DOCKER_USER/registry-ui:v3.0.0-enhanced
docker push $DOCKER_USER/registry-ui:latest  
docker push $DOCKER_USER/registry-ui:v3.0.0-enhanced
```