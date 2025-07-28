/**
 * API配置文件 - 控制数据获取方式
 */

// 数据源类型
export const DATA_SOURCE = {
  STATIC: 'static',  // 静态JSON文件
  DATABASE: 'database', // 直接数据库查询
  HYBRID: 'hybrid'   // 混合模式（优先数据库，失败时降级到静态文件）
};

// 当前使用的数据源类型
export const CURRENT_DATA_SOURCE = DATA_SOURCE.HYBRID;

// 缓存配置
export const CACHE_CONFIG = {
  // 缓存时间（毫秒）
  DURATION: 5 * 60 * 1000, // 5分钟
  
  // 是否启用缓存
  ENABLED: true
};

// 数据库配置
export const DB_CONFIG = {
  // 播客数据集合名称
  PODCAST_COLLECTION: 'podcast_data',
  
  // 音频数据集合名称
  AUDIO_COLLECTION: 'audio_data',
  
  // 播客链接集合名称
  URL_COLLECTION: 'podcast_urls'
};

// 静态文件配置
export const STATIC_CONFIG = {
  // 播客数据文件路径
  PODCAST_FILE: '/podcast_data.json',
  
  // 音频数据文件路径
  AUDIO_FILE: '/audio_data.json',
  
  // 统计信息文件路径
  STATS_FILE: '/stats.json'
};

// API基础URL
export const API_BASE_URL = 'https://podcast-tool-4gp3wuuv7c2e4074-1251562219.ap-shanghai.app.tcloudbase.com';
