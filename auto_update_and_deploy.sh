#!/bin/bash
# 一键爬虫+前端构建+部署 CloudBase 脚本
set -e

# 默认参数
RUN_CRAWLER=true
CONVERT_DATA=true
UPLOAD_DIST=true

# 解析命令行参数
while [[ $# -gt 0 ]]; do
  case $1 in
    --no-crawler)
      RUN_CRAWLER=false
      shift
      ;;
    --no-convert)
      CONVERT_DATA=false
      shift
      ;;
    --no-upload)
      UPLOAD_DIST=false
      shift
      ;;
    *)
      shift
      ;;
  esac
done

# 1. 运行爬虫，生成最新数据
if $RUN_CRAWLER; then
  echo "[步骤1] 正在运行爬虫..."
  python3 run_crawler.py
else
  echo "[步骤1] 跳过爬虫执行。"
fi

# 2. 转换数据文件
if $CONVERT_DATA; then
  echo "[步骤2] 正在转换 public 下所有 csv 为 json..."
  for csv in public/*.csv; do
    if [ -f "$csv" ]; then
      json="${csv%.csv}.json"
      python3 -c "import pandas as pd; df = pd.read_csv('$csv', encoding='utf-8'); df.to_json('$json', orient='records', force_ascii=False, indent=2)"
      echo "已生成 JSON: $json"
    fi
  done
else
  echo "[步骤2] 跳过数据转换。"
fi

# 3. 同步数据文件到 dist 目录
mkdir -p dist
cp public/*.csv dist/ 2>/dev/null || true
cp public/*.json dist/ 2>/dev/null || true

# 4. 上传 dist 目录到云开发静态托管根目录
if $UPLOAD_DIST; then
  echo "[步骤3] 正在上传 dist 目录到云开发..."
  cloudbase hosting:deploy ./dist -e cloud1-3gornfylb461f68d
  echo "已自动部署，访问：https://cloud1-3gornfylb461f68d-1251562219.tcloudbaseapp.com/"
else
  echo "[步骤3] 跳过 dist 上传。"
fi 