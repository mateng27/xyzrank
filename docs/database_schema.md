# 数据库结构设计

本文档描述了小宇宙播客查询工具使用的数据库集合和字段结构。

## 集合列表

项目使用以下主要集合：

1. `podcast_data` - 存储播客节目信息
2. `podcast_urls` - 管理待爬取的URL
3. `audio_data` - 存储单集音频信息
4. `podcast_stats` - 记录播客统计信息

## 集合结构详情

### podcast_data 集合

存储播客节目的主要信息。

| 字段名 | 类型 | 描述 |
|-------|------|------|
| _id | string | 文档ID（自动生成） |
| album_id | string | 播客ID（小宇宙平台ID） |
| album_name | string | 播客名称 |
| author_name | string | 主播/作者名称 |
| summary | string | 播客简介 |
| category | string | 播客分类 |
| subscribe_count | number/string | 订阅数量 |
| track_count | number | 节目集数 |
| link_url | string | 播客链接 |
| get_time | string | 数据获取时间（格式：YYYY-MM-DD HH:MM:SS） |
| update_time | string | 数据更新时间（格式：YYYY-MM-DD HH:MM:SS） |

示例：
```json
{
  "_id": "28f7a9c65f3df2c7009be9e95d8a8bfb",
  "album_id": "5e280faf418a84a0461fc874",
  "album_name": "故事FM",
  "author_name": "故事FM",
  "summary": "在这里，我们用声音记录真实的生活",
  "category": "故事",
  "subscribe_count": 246000,
  "track_count": 387,
  "link_url": "https://www.xiaoyuzhoufm.com/podcast/5e280faf418a84a0461fc874",
  "get_time": "2023-12-01 10:15:23",
  "update_time": "2023-12-01 10:15:23"
}
```

### podcast_urls 集合

管理待爬取的URL和爬取状态。

| 字段名 | 类型 | 描述 |
|-------|------|------|
| _id | string | 文档ID（自动生成） |
| url | string | 播客链接 |
| desc | string | 链接描述 |
| created_at | string | 创建时间 |
| status | string | 状态（new/crawled/error） |
| source | string | 来源（user_submit/system/weekly_update等） |
| last_crawled | string | 最后爬取时间（可选） |
| error | string | 错误信息（可选） |

示例：
```json
{
  "_id": "28f7a9c65f3df2c7009be9e95d8a8123",
  "url": "https://www.xiaoyuzhoufm.com/podcast/5e280faf418a84a0461fc874",
  "desc": "用户提交",
  "created_at": "2023-12-01T10:15:23.000Z",
  "status": "crawled",
  "source": "user_submit",
  "last_crawled": "2023-12-01T10:20:45.000Z",
  "error": null
}
```

### audio_data 集合

存储单集音频信息。

| 字段名 | 类型 | 描述 |
|-------|------|------|
| _id | string | 文档ID（自动生成） |
| track_id | string | 音频ID |
| title | string | 音频标题 |
| description | string | 音频描述 |
| duration | number | 时长（秒） |
| play_count | number | 播放次数 |
| comment_count | number | 评论数 |
| link_url | string | 音频链接 |
| audio_url | string | 音频文件URL |
| album_id | string | 所属播客ID |
| podcast_name | string | 所属播客名称 |
| get_time | string | 数据获取时间 |
| update_time | string | 数据更新时间 |
| category | string | 分类（可选） |

示例：
```json
{
  "_id": "28f7a9c65f3df2c7009be9e95d8a456",
  "track_id": "6574e2e8e490c5dee5bcc0f4",
  "title": "Vol.387 我在缅北做电诈",
  "description": "他曾经是缅北电诈团伙的一员，专门负责"杀猪盘"业务...",
  "duration": 3600,
  "play_count": 50000,
  "comment_count": 320,
  "link_url": "https://www.xiaoyuzhoufm.com/episode/6574e2e8e490c5dee5bcc0f4",
  "audio_url": "https://media.xiaoyuzhoufm.com/audio/6574e2e8e490c5dee5bcc0f4.mp3",
  "album_id": "5e280faf418a84a0461fc874",
  "podcast_name": "故事FM",
  "get_time": "2023-12-01 10:15:23",
  "update_time": "2023-12-01 10:15:23",
  "category": "故事"
}
```

### podcast_stats 集合

记录播客统计信息。

| 字段名 | 类型 | 描述 |
|-------|------|------|
| _id | string | 文档ID（自动生成） |
| album_id | string | 播客ID |
| album_name | string | 播客名称 |
| query_count | number | 查询次数 |
| crawl_count | number | 爬取次数 |
| first_crawled | string | 首次爬取时间 |
| last_crawled | string | 最后爬取时间 |
| last_queried | string | 最后查询时间 |

示例：
```json
{
  "_id": "28f7a9c65f3df2c7009be9e95d8a789",
  "album_id": "5e280faf418a84a0461fc874",
  "album_name": "故事FM",
  "query_count": 1250,
  "crawl_count": 15,
  "first_crawled": "2023-01-15T08:30:00.000Z",
  "last_crawled": "2023-12-01T10:15:23.000Z",
  "last_queried": "2023-12-01T15:45:12.000Z"
}
```

## 索引设计

为提高查询效率，建议在以下字段上创建索引：

### podcast_data 集合
- `album_id`（唯一索引）
- `subscribe_count`（用于排序）
- `category`（用于分类筛选）
- `get_time`（用于时间排序）

### podcast_urls 集合
- `url`（唯一索引）
- `status`（用于筛选待处理URL）
- `source`（用于筛选来源）
- `last_crawled`（用于排序）

### audio_data 集合
- `track_id`（唯一索引）
- `album_id`（用于关联查询）

### podcast_stats 集合
- `album_id`（唯一索引）
- `query_count`（用于排序）

## 数据关系

集合之间的关系如下：

1. `podcast_data.album_id` ⟷ `audio_data.album_id`：一对多关系，一个播客有多个音频
2. `podcast_data.album_id` ⟷ `podcast_stats.album_id`：一对一关系，每个播客有一条统计记录
3. `podcast_urls.url` → `podcast_data.link_url`：URL记录对应到实际爬取的播客数据

## 数据维护建议

1. **定期清理**：删除长期失败的URL记录
2. **数据备份**：定期导出数据到JSON文件作为备份
3. **增量更新**：优先更新热门播客和用户查询频繁的播客
4. **数据验证**：定期检查数据完整性和有效性
5. **冷热数据分离**：将不常访问的历史数据归档