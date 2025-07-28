#!/bin/bash
# 云托管爬虫服务一键部署脚本

# 配置
SERVICE_NAME=podcast-crawler
ENV_ID=cloud1-3gornfylb461f68d
REGION=ap-shanghai
IMAGE_NAME=$SERVICE_NAME:latest

# 1. 构建镜像
echo "[1/4] 构建Docker镜像..."
docker build -t $IMAGE_NAME .

# 2. 登录CloudBase容器仓库（需首次手动登录）
echo "[2/4] 登录CloudBase容器仓库..."
tcb login

echo "[3/4] 推送镜像到CloudBase..."
tcb scf docker push --image $IMAGE_NAME --envId $ENV_ID --region $REGION

# 4. 创建/更新云托管服务
# 你可以在CloudBase控制台手动创建服务，或用CLI命令
# 这里只输出提示，实际部署建议在控制台完成服务配置

echo "[4/4] 请在CloudBase控制台创建/更新云托管服务，选择刚刚推送的镜像：$IMAGE_NAME"
echo "控制台地址：https://console.cloud.tencent.com/tcb/env/index?envId=$ENV_ID#/service"
echo "部署完成后，可在服务设置定时触发任务，实现自动化爬虫运行。" 