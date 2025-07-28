const cloudbase = require('@cloudbase/node-sdk');

// 云函数入口
exports.main = async (event, context) => {
  // 初始化 cloudbase
  const app = cloudbase.init({
    env: process.env.SCF_NAMESPACE || process.env.TENCENTCLOUD_ENV || 'podcast-tool-4gp3wuuv7c2e4074'
  });
  const db = app.database();

  try {
    // 获取订阅数前100的播客
    const topPodcastsRes = await db.collection('podcast_data')
      .orderBy('subscribe_count', 'desc')
      .limit(100)
      .get();

    const top100 = topPodcastsRes.data.map((podcast, index) => ({
      排名: index + 1,
      播客名称: podcast.album_name,
      主播: podcast.author_name,
      订阅数: podcast.subscribe_count,
      分类: podcast.category,
      节目数: podcast.track_count,
      最后更新: podcast.get_time ? podcast.get_time.slice(0, 10) : '',
      链接: podcast.link_url
    }));

    // 统计信息
    const stats = {
      总播客数: topPodcastsRes.data.length,
      最高订阅数: topPodcastsRes.data[0]?.subscribe_count || 0,
      最低订阅数: topPodcastsRes.data[topPodcastsRes.data.length - 1]?.subscribe_count || 0,
      平均订阅数: Math.round(topPodcastsRes.data.reduce((sum, p) => sum + (p.subscribe_count || 0), 0) / topPodcastsRes.data.length),
      分类统计: {}
    };

    // 分类统计
    topPodcastsRes.data.forEach(podcast => {
      const category = podcast.category || '未分类';
      stats.分类统计[category] = (stats.分类统计[category] || 0) + 1;
    });

    return {
      code: 0,
      msg: '查询成功',
      stats,
      top20: top100.slice(0, 20), // 返回前20个作为预览
      total: top100.length
    };
  } catch (error) {
    return {
      code: -1,
      msg: '查询失败',
      error: error.message
    };
  }
};