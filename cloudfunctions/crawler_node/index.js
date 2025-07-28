const cloudbase = require('@cloudbase/node-sdk');
const axios = require('axios');

async function fetchPodcastInfo(url) {
  try {
    // 1. 获取页面内容，10秒超时
    const res = await axios.get(url, { timeout: 10000 });
    const html = res.data;

    // 2. 提取 __NEXT_DATA__ 脚本内容
    const match = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
    if (!match) return null;
    const nextData = JSON.parse(match[1]);

    // 3. 解析 podcast 数据
    let podcastData = nextData?.props?.pageProps?.podcast
      || nextData?.props?.pageProps?.data?.podcast;
    if (typeof podcastData === 'string') {
      try { podcastData = JSON.parse(podcastData); } catch {}
    }
    if (!podcastData || typeof podcastData !== 'object') return null;

    // 4. 字段提取
    const album_id = url.split('/').pop();
    const album_name = podcastData.title || '';
    const summary = podcastData.description || '';
    const subscribe_count = parseInt(podcastData.subscriptionCount) || 0;
    const track_count = parseInt(podcastData.episodeCount) || 0;
    const topicLabels = podcastData.topicLabels || [];
    const category = Array.isArray(topicLabels)
      ? topicLabels.map(l => (typeof l === 'string' ? l : l.name)).join(', ')
      : '播客';
    const podcasters = podcastData.podcasters || [];
    const author_name = Array.isArray(podcasters)
      ? podcasters.map(p => p.nickname).filter(Boolean).join(', ')
      : '';
    const get_time = new Date().toISOString();
    let update_time = '';
    if (podcastData.latestEpisodePubDate) {
      try {
        update_time = new Date(podcastData.latestEpisodePubDate).toISOString();
      } catch {}
    }

    return {
      album_id,
      album_name,
      category,
      summary,
      author_name,
      subscribe_count,
      link_url: url,
      track_count,
      get_time,
      update_time
    };
  } catch (e) {
    return null;
  }
}

// 云函数入口
exports.main = async (event, context) => {
  // 初始化 cloudbase
  const app = cloudbase.init({
    env: process.env.SCF_NAMESPACE || process.env.TENCENTCLOUD_ENV
  });
  const db = app.database();

  // 1. 读取 desc 最小的前10条 status=new 的 url
  const urlRes = await db.collection('podcast_urls')
    .where({ status: 'new' })
    .orderBy('desc', 'asc')
    .limit(10)
    .get();
  const urls = urlRes.data.map(item => item.url);

  const results = [];
  for (const url of urls) {
    console.log(`[采集开始] ${url}`);
    try {
      const data = await fetchPodcastInfo(url);
      if (data) {
        // 检查是否已存在该播客数据
        const existingData = await db.collection('podcast_data')
          .where({ album_id: data.album_id })
          .get();
        
        if (existingData.data && existingData.data.length > 0) {
          // 已存在，继承旧的category并更新其他字段
          const oldCategory = existingData.data[0].category;
          const updateData = { ...data, category: oldCategory };
          
          await db.collection('podcast_data')
            .where({ album_id: data.album_id })
            .update(updateData);
          console.log(`[更新成功] ${url} - 继承category: ${oldCategory}`);
        } else {
          // 全新播客，直接添加
          await db.collection('podcast_data').add(data);
          console.log(`[新增成功] ${url} - 新播客`);
        }
        
        await db.collection('podcast_urls').where({ url }).update({ status: 'crawled' });
        results.push({ url, success: true });
        console.log(`[采集成功] ${url}`);
      } else {
        await db.collection('podcast_urls').where({ url }).update({ status: 'error', error: '解析失败' });
        results.push({ url, success: false, error: '解析失败' });
        console.log(`[采集失败] ${url} 解析失败`);
      }
    } catch (e) {
      await db.collection('podcast_urls').where({ url }).update({ status: 'error', error: e.message });
      results.push({ url, success: false, error: e.message });
      console.log(`[采集异常] ${url} ${e.message}`);
    }
  }

  return {
    code: 0,
    msg: '采集完成',
    count: results.length,
    results
  };
}; 