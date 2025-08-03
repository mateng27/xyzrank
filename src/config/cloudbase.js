// 云开发环境配置
export const CLOUDBASE_CONFIG = {
  // 环境ID
  ENV_ID: 'podcast-tool-4gp3wuuv7c2e4074',
  
  // 静态托管域名
  STATIC_DOMAIN: 'podcast-tool-4gp3wuuv7c2e4074-1251562219.tcloudbaseapp.com',
  
  // 云存储域名
  STORAGE_DOMAIN: '706f-podcast-tool-4gp3wuuv7c2e4074-1251562219.tcb.qcloud.la',
  
  // 封面图片基础路径
  COVERS_BASE_URL: 'https://podcast-tool-4gp3wuuv7c2e4074-1251562219.tcloudbaseapp.com/covers',
  
  // 默认封面图片
  DEFAULT_COVER: 'https://podcast-tool-4gp3wuuv7c2e4074-1251562219.tcloudbaseapp.com/covers/default.jpg'
}

/**
 * 获取播客封面图片URL
 * @param {Object} podcast 播客对象
 * @returns {string} 封面图片URL
 */
export function getPodcastCoverUrl(podcast) {
  // 优先使用数据中的图片URL
  if (podcast.image_url) {
    return podcast.image_url
  }
  
  // 尝试使用cover_filename字段
  if (podcast.cover_filename) {
    return `${CLOUDBASE_CONFIG.COVERS_BASE_URL}/${podcast.cover_filename}`
  }
  
  // 备用：使用album_id_rss构建封面路径
  if (podcast.album_id_rss) {
    return `${CLOUDBASE_CONFIG.COVERS_BASE_URL}/${podcast.album_id_rss}.jpg`
  }
  
  // 最后备用：使用默认封面
  return CLOUDBASE_CONFIG.DEFAULT_COVER
}

/**
 * 获取云存储文件URL
 * @param {string} filePath 文件路径
 * @returns {string} 文件URL
 */
export function getStorageFileUrl(filePath) {
  return `https://${CLOUDBASE_CONFIG.STORAGE_DOMAIN}/${filePath}`
}

/**
 * 获取静态托管文件URL
 * @param {string} filePath 文件路径
 * @returns {string} 文件URL
 */
export function getStaticFileUrl(filePath) {
  return `https://${CLOUDBASE_CONFIG.STATIC_DOMAIN}/${filePath}`
} 