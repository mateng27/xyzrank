// 云函数入口文件
const cloudbase = require('@cloudbase/node-sdk');

/**
 * 更新播客统计信息
 * @param {Object} db 数据库实例
 * @param {String} album_id 播客ID
 * @param {String} url 播客链接
 */
async function updatePodcastStats(db, album_id, url) {
  try {
    // 检查是否存在统计记录
    const statsRes = await db.collection('podcast_stats')
      .where({ album_id })
      .get();
    
    if (statsRes.data && statsRes.data.length > 0) {
      // 更新现有记录
      await db.collection('podcast_stats')
        .where({ album_id })
        .update({
          last_queried: new Date().toISOString(),
          query_count: db.command.inc(1)
        });
    } else {
      // 创建新记录
      await db.collection('podcast_stats').add({
        album_id,
        link_url: url,
        first_queried: new Date().toISOString(),
        last_queried: new Date().toISOString(),
        query_count: 1,
        crawl_count: 0
      });
    }
  } catch (e) {
    console.error(`[统计更新失败] ${album_id}: ${e.message}`);
  }
}

// 云函数入口函数
exports.main = async (event, context) => {
  const link = event.link || (event.queryStringParameters && event.queryStringParameters.link);
  if (!link || typeof link !== 'string') {
    return { code: 1, msg: '无效的链接' };
  }

  // 初始化 cloudbase
  const app = cloudbase.init({
    env: process.env.SCF_NAMESPACE || process.env.TENCENTCLOUD_ENV
  });
  const db = app.database();

  // 检查集合是否存在，不存在则新建
  let collectionExists = true;
  try {
    await db.collection('podcast_urls').limit(1).get();
  } catch (e) {
    collectionExists = false;
  }
  if (!collectionExists) {
    await db.createCollection('podcast_urls');
  }

  // 检查是否已存在
  const exist = await db.collection('podcast_urls').where({ url: link }).get();
  if (!exist.data || exist.data.length === 0) {
    // 添加新链接
    await db.collection('podcast_urls').add({
      url: link,
      source: 'user_submit',
      created_at: new Date().toISOString(),
      status: 'new',
      query_count: 1,
      last_queried: new Date().toISOString()
    });
    return { code: 0, msg: '已添加到数据库', link };
  } else {
    // 更新查询计数
    await db.collection('podcast_urls')
      .where({ url: link })
      .update({
        query_count: db.command.inc(1),
        last_queried: new Date().toISOString()
      });
    
    // 如果已经爬取过，更新播客统计信息
    if (exist.data[0].album_id) {
      await updatePodcastStats(db, exist.data[0].album_id, link);
    }
    
    return { code: 2, msg: '链接已存在', link };
  }
};
