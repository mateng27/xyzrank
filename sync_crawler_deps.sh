#!/bin/bash
# 自动同步爬虫依赖到云函数目录

SRC_DIR="src"
DEST_DIR="cloudfunctions/crawler"

for file in podcast_scraper_requests.py data_manager.py progress_manager.py; do
    cp "$SRC_DIR/$file" "$DEST_DIR/"
    echo "已复制 $file 到 $DEST_DIR/"
done 