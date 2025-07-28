const cloudbase = require('@cloudbase/node-sdk');
const axios = require('axios');
const cheerio = require('cheerio');

// 云函数入口
exports.main = async (event, context) => {
  // 初始化 cloudbase
  const app = cloudbase.init({
    env: process.env.SCF_NAMESPACE || process.env.TENCENTCLOUD_ENV
  });
  const db = app.database();

  // 示例：采集目标 URL 列表（实际可从数据库或配置获取）
  const podcastUrls = [
    // 'https://www.xiaoyuzhoufm.com/podcast/xxxx',
    // ...
  ];

  const results = [];
  for (const url of podcastUrls) {
    try {
      // 伪采集逻辑，实际应根据页面结构解析
      const res = await axios.get(url);
      const $ = cheerio.load(res.data);
      // 假设采集到如下数据结构
      const data = {
        album_id: 'xxxx',
        album_name: '播客名',
        author_name: '作者',
        category: '分类',
        get_time: new Date().toISOString(),
        link_url: url,
        subscribe_count: 12345,
        summary: '简介',
        track_count: 10,
        update_time: new Date().toISOString()
      };
      // 写入数据库
      await db.collection('podcast_data').add(data);
      results.push({ url, success: true });
    } catch (e) {
      results.push({ url, success: false, error: e.message });
    }
  }

  return {
    code: 0,
    msg: '采集完成',
    results
  };
}; 