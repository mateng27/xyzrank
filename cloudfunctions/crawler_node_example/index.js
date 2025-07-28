// 爬虫云函数示例
const cloud = require('@cloudbase/node-sdk');
const axios = require('axios');

// 初始化云开发
const app = cloud.init({
  env: cloud.SYMBOL_CURRENT_ENV
});
const db = app.database();

/**
 * 爬虫云函数入口
 * @param {Object} event - 触发事件
 * @param {Object} context - 函数上下文
 */
exports.main = async (event, context) => {
  console.log('开始执行爬虫任务', event);
  
  // 根据触发类型执行不同的爬虫策略
  const triggerType = event.TriggerName || 'manual';
  
  try {
    let result;
    
    switch (triggerType) {
      case 'dailyUserSubmit':
        // 每日用户提交任务
        result = await processDailyUserSubmit();
        break;
      case 'weeklyUpdate':
        // 周更新热门播客
        result = await processWeeklyUpdate();
        break;
      case 'monthlyUpdate':
        // 月度全量更新
        result = await processMonthlyUpdate();
        break;
      default:
        // 默认处理少量用户提交
        result = await processDailyUserSubmit(5);
    }
    
    return {
      success: true,
      msg: `爬虫任务 ${triggerType} 执行完成`,
      ...result
    };
  } catch (error) {
    console.error('爬虫执行失败:', error);
    return {
      success: false,
      msg: `爬虫任务执行失败: ${error.message}`,
      error: error.toString()
    };
  }
};

/**
 * 处理每日用户提交的链接
 * @param {Number} limit - 处理的链接数量限制
 */
async function processDailyUserSubmit(limit = 10) {
  console.log(`开始处理每日用户提交任务，最多处理 ${limit} 个链接`);
  
  // 1. 获取待处理的用户提交链接
  const urlsRes = await db.collection('podcast_urls')
    .where({
      status: 'new',
      source: 'user_submit'
    })
    .orderBy('created_at', 'asc')
    .limit(limit)
    .get();
  
  const urls = urlsRes.data || [];
  console.log(`找到 ${urls.length} 个待处理的用户提交链接`);
  
  // 2. 处理每个链接
  const results = [];
  let successCount = 0;
  
  for (const urlItem of urls) {
    try {
      // 爬取播客数据
      const podcastData = await crawlPodcastData(urlItem.url);
      
      // 更新数据库
      await savePodcastData(podcastData);
      
      // 更新URL状态
      await db.collection('podcast_urls').doc(urlItem._id).update({
        status: 'crawled',
        last_crawled: new Date().toISOString(),
        error: null
      });
      
      results.push({
        url: urlItem.url,
        success: true,
        podcast: podcastData.album_name
      });
      
      successCount++;
      console.log(`成功处理链接: ${urlItem.url}`);
    } catch (error) {
      console.error(`处理链接失败: ${urlItem.url}`, error);
      
      // 更新URL状态为错误
      await db.collection('podcast_urls').doc(urlItem._id).update({
        status: 'error',
        last_crawled: new Date().toISOString(),
        error: error.message
      });
      
      results.push({
        url: urlItem.url,
        success: false,
        error: error.message
      });
    }
  }
  
  return {
    count: urls.length,
    success: successCount,
    failed: urls.length - successCount,
    results
  };
}

/**
 * 处理周更新热门播客任务
 */
async function processWeeklyUpdate() {
  console.log('开始处理周更新热门播客任务');
  
  // 实现周更新逻辑
  // 1. 获取订阅数前100的播客
  // 2. 更新这些播客的数据
  
  return {
    count: 0,
    success: 0,
    failed: 0,
    results: []
  };
}

/**
 * 处理月度全量更新任务
 */
async function processMonthlyUpdate() {
  console.log('开始处理月度全量更新任务');
  
  // 实现月度更新逻辑
  // 1. 获取所有需要更新的播客链接
  // 2. 分批处理这些链接
  
  return {
    count: 0,
    success: 0,
    failed: 0,
    results: []
  };
}

/**
 * 爬取播客数据
 * @param {String} url - 播客链接
 * @returns {Object} 播客数据
 */
async function crawlPodcastData(url) {
  console.log(`开始爬取播客数据: ${url}`);
  
  // 这里是爬虫的核心逻辑
  // 实际实现中，你需要:
  // 1. 发送HTTP请求获取页面内容
  // 2. 解析页面中的JSON数据
  // 3. 提取所需的播客信息
  
  // 示例实现（实际项目中需要根据小宇宙网站结构调整）
  try {
    const response = await axios.get(url);
    const html = response.data;
    
    // 从页面中提取__NEXT_DATA__脚本内容
    const scriptMatch = html.match(/<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/s);
    
    if (!scriptMatch || !scriptMatch[1]) {
      throw new Error('无法找到页面数据');
    }
    
    const jsonData = JSON.parse(scriptMatch[1]);
    const podcastData = jsonData.props.pageProps.podcast;
    
    // 提取需要的字段
    return {
      album_id: podcastData.id,
      album_name: podcastData.title,
      author_name: podcastData.author.name,
      summary: podcastData.description,
      category: podcastData.category.name,
      subscribe_count: podcastData.subscribeCount,
      track_count: podcastData.episodeCount,
      link_url: url,
      get_time: new Date().toISOString(),
      update_time: new Date().toISOString()
    };
  } catch (error) {
    console.error(`爬取播客数据失败: ${url}`, error);
    throw new Error(`爬取失败: ${error.message}`);
  }
}

/**
 * 保存播客数据到数据库
 * @param {Object} podcastData - 播客数据
 */
async function savePodcastData(podcastData) {
  console.log(`保存播客数据: ${podcastData.album_name}`);
  
  try {
    // 检查是否已存在
    const existRes = await db.collection('podcast_data')
      .where({ album_id: podcastData.album_id })
      .get();
    
    if (existRes.data && existRes.data.length > 0) {
      // 更新现有记录
      await db.collection('podcast_data')
        .doc(existRes.data[0]._id)
        .update({
          ...podcastData,
          update_time: new Date().toISOString()
        });
      console.log(`更新播客数据: ${podcastData.album_name}`);
    } else {
      // 添加新记录
      await db.collection('podcast_data').add(podcastData);
      console.log(`添加新播客: ${podcastData.album_name}`);
    }
    
    return true;
  } catch (error) {
    console.error(`保存播客数据失败: ${podcastData.album_name}`, error);
    throw error;
  }
}