#!/bin/bash

# Docker Hub推送脚本
# 使用方法: ./scripts/push-to-dockerhub.sh <your-dockerhub-username>

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查参数
if [ $# -eq 0 ]; then
    echo -e "${RED}❌ 错误: 请提供Docker Hub用户名${NC}"
    echo -e "${BLUE}💡 使用方法: $0 <your-dockerhub-username>${NC}"
    echo -e "${BLUE}💡 示例: $0 myusername${NC}"
    exit 1
fi

DOCKER_USER=$1
SOURCE_IMAGE="distribution-registry:latest"
TARGET_REPO="$DOCKER_USER/registry-ui"
VERSION="v3.0.0-enhanced"

echo -e "${BLUE}🐳 Docker Registry UI 推送到 Docker Hub${NC}"
echo -e "${BLUE}======================================${NC}"

# 检查源镜像是否存在
if ! docker images --format "table {{.Repository}}:{{.Tag}}" | grep -q "$SOURCE_IMAGE"; then
    echo -e "${RED}❌ 错误: 源镜像 $SOURCE_IMAGE 不存在${NC}"
    echo -e "${YELLOW}💡 请先构建镜像: docker-compose -f configs/docker-compose.test.yml build${NC}"
    exit 1
fi

# 检查Docker登录状态
echo -e "${BLUE}🔐 检查Docker Hub登录状态...${NC}"
if ! docker info | grep -q "Username"; then
    echo -e "${YELLOW}⚠️  未登录Docker Hub，请先登录:${NC}"
    echo -e "${BLUE}💡 运行: docker login${NC}"
    exit 1
fi

LOGGED_USER=$(docker info | grep "Username:" | awk '{print $2}')
if [ "$LOGGED_USER" != "$DOCKER_USER" ]; then
    echo -e "${YELLOW}⚠️  当前登录用户 ($LOGGED_USER) 与指定用户 ($DOCKER_USER) 不匹配${NC}"
    echo -e "${BLUE}💡 请确认用户名或重新登录${NC}"
    exit 1
fi

echo -e "${GREEN}✅ 已登录为用户: $LOGGED_USER${NC}"

# 标记镜像
echo -e "${BLUE}🏷️  标记镜像...${NC}"
docker tag "$SOURCE_IMAGE" "$TARGET_REPO:latest"
docker tag "$SOURCE_IMAGE" "$TARGET_REPO:$VERSION"
echo -e "${GREEN}✅ 镜像标记完成${NC}"

# 显示镜像信息
echo -e "${BLUE}📋 镜像信息:${NC}"
docker images "$TARGET_REPO"

# 推送镜像
echo -e "${BLUE}📤 推送镜像到 Docker Hub...${NC}"
echo -e "${BLUE}推送 $TARGET_REPO:latest${NC}"
docker push "$TARGET_REPO:latest"

echo -e "${BLUE}推送 $TARGET_REPO:$VERSION${NC}"
docker push "$TARGET_REPO:$VERSION"

echo -e "${GREEN}🎉 推送完成！${NC}"
echo -e "${BLUE}======================================${NC}"
echo -e "${GREEN}✅ 镜像已成功推送到 Docker Hub${NC}"
echo -e "${BLUE}📦 仓库地址: https://hub.docker.com/r/$TARGET_REPO${NC}"
echo -e "${BLUE}🚀 使用命令: docker pull $TARGET_REPO:latest${NC}"
echo -e "${BLUE}🌐 管理界面: http://localhost:5000/ui${NC}"

echo ""
echo -e "${BLUE}📝 下一步:${NC}"
echo -e "${YELLOW}1. 访问 https://hub.docker.com/r/$TARGET_REPO${NC}"
echo -e "${YELLOW}2. 添加仓库描述和README${NC}" 
echo -e "${YELLOW}3. 设置仓库标签和关键词${NC}"

# 清理本地标记的镜像（可选）
read -p "是否删除本地标记的镜像? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${BLUE}🧹 清理本地标记镜像...${NC}"
    docker rmi "$TARGET_REPO:latest" "$TARGET_REPO:$VERSION"
    echo -e "${GREEN}✅ 清理完成${NC}"
fi

echo -e "${GREEN}🎊 所有操作完成！${NC}"