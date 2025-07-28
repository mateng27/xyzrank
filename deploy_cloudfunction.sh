#!/bin/bash
# 一键部署云函数 crawler

FUNC_NAME="crawler"
ENV_ID="cloud1-3gornfylb461f68d"
REGION="ap-shanghai"
FUNC_DIR="cloudfunctions/crawler"

echo "🚀 开始部署云函数 $FUNC_NAME ..."

# 自动同步依赖
bash sync_crawler_deps.sh

# 部署云函数
cloudbase fn deploy $FUNC_NAME \
  -e $ENV_ID \
  --dir $FUNC_DIR \
  --force

if [ $? -eq 0 ]; then
    echo "✅ 云函数 $FUNC_NAME 部署成功！"
    echo "👉 请在 CloudBase 控制台为该函数添加定时触发器（如每周一凌晨2点）"
else
    echo "❌ 云函数部署失败，请检查日志"
fi 