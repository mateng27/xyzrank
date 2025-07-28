#!/bin/bash

echo "开始初始化 podcast_stats 表..."

# 设置环境ID
ENV_ID="podcast-tool-4gp3wuuv7c2e4074"

echo "📊 创建 podcast_stats 集合..."

# 使用 tcb db 命令创建集合并插入示例数据
tcb db createCollection podcast_stats --envId $ENV_ID

echo "✅ podcast_stats 集合创建完成"

echo "📝 插入示例统计数据..."

# 创建一些示例统计记录
cat > temp_stats.json << 'EOF'
[
  {
    "album_id": "65cef9e3cace72dff8d98de3",
    "link_url": "https://www.xiaoyuzhoufm.com/podcast/65cef9e3cace72dff8d98de3",
    "first_crawled": "2025-07-26T02:43:00.000Z",
    "last_crawled": "2025-07-26T02:43:00.000Z",
    "crawl_count": 1,
    "query_count": 85
  },
  {
    "album_id": "5e2839ca418a84a0462431b7",
    "link_url": "https://www.xiaoyuzhoufm.com/podcast/5e2839ca418a84a0462431b7",
    "first_crawled": "2025-07-26T02:43:00.000Z",
    "last_crawled": "2025-07-26T02:43:00.000Z",
    "crawl_count": 2,
    "query_count": 156
  },
  {
    "album_id": "67ca983e3ce523e58d800a5b",
    "link_url": "https://www.xiaoyuzhoufm.com/podcast/67ca983e3ce523e58d800a5b",
    "first_crawled": "2025-07-26T02:43:00.000Z",
    "last_crawled": "2025-07-26T02:43:00.000Z",
    "crawl_count": 1,
    "query_count": 23
  },
  {
    "album_id": "681670d2f94e3398ac6a2841",
    "link_url": "https://www.xiaoyuzhoufm.com/podcast/681670d2f94e3398ac6a2841",
    "first_crawled": "2025-07-26T02:43:00.000Z",
    "last_crawled": "2025-07-26T02:43:00.000Z",
    "crawl_count": 1,
    "query_count": 42
  },
  {
    "album_id": "6854eb7973016f3aea8a6f8f",
    "link_url": "https://www.xiaoyuzhoufm.com/podcast/6854eb7973016f3aea8a6f8f",
    "first_crawled": "2025-07-26T02:43:00.000Z",
    "last_crawled": "2025-07-26T02:43:00.000Z",
    "crawl_count": 1,
    "query_count": 67
  }
]
EOF

# 插入数据到集合
tcb db add podcast_stats --data temp_stats.json --envId $ENV_ID

echo "✅ 示例数据插入完成"

# 清理临时文件
rm temp_stats.json

echo "🔍 验证创建结果..."
tcb db query podcast_stats --envId $ENV_ID --limit 5

echo "🎉 podcast_stats 表初始化完成！"