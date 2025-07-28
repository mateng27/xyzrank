#!/bin/bash
# 一键同步云端播客链接记录到本地
# 需先登录 cloudbase CLI 并选择正确环境

set -e

# 云存储路径
CLOUD_PATH_URLS=record/urls.txt
CLOUD_PATH_ALL=record/urls_all.txt

# 本地目标文件
LOCAL_URLS=urls.txt
LOCAL_ALL=urls_all.txt

# 下载 urls.txt
cloudbase storage:download -f $CLOUD_PATH_URLS -d $LOCAL_URLS
# 下载 urls_all.txt
cloudbase storage:download -f $CLOUD_PATH_ALL -d $LOCAL_ALL

echo "✅ 已同步云端 urls.txt 和 urls_all.txt 到本地！" 