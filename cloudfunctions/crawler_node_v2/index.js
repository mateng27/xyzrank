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
      try { podcastData = JSON.parse(podcastData); } catch (e) {}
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
      ? topicLabels.map(l => (typeof l === 'string' ? l : l.name)).filter(Boolean).join(', ')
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
      } catch (e) {}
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

/**
 * 获取待爬取的URL列表
 * @param {Object} db 数据库实例
 * @param {Object} event 事件参数
 * @returns {Array} 待爬取的URL列表
 */
async function getUrlsToFetch(db, event) {
  // 判断是否为定时任务
  const isScheduledTask = event.Type === 'Timer';
  const isDailyUserSubmit = isScheduledTask && event.TriggerName === 'dailyUserSubmit'; // 每日用户提交更新
  const isWeeklyUpdate = isScheduledTask && event.TriggerName === 'weeklyUpdate'; // 周更新
  const isMonthlyUpdate = isScheduledTask && event.TriggerName === 'monthlyUpdate'; // 月更新
  
  let query = db.collection('podcast_urls');
  let urls = [];
  
  // 根据不同的定时任务类型选择不同的URL
  if (isDailyUserSubmit) {
    // 每日处理用户新提交的链接
    console.log('[定时任务] 每日处理用户新提交的链接');
    
    const userSubmittedRes = await query
      .where({
        status: 'new',
        source: 'user_submit'
      })
      .orderBy('create_time', 'asc') // 先处理最早提交的
      .limit(30)
      .get();
    
    urls = userSubmittedRes.data.map(item => ({
      url: item.url,
      priority: 'high',
      source: 'user_submit'
    }));
    
    // 如果没有新提交的链接，则处理一些旧的用户提交链接
    if (urls.length < 10) {
      const userOldLinksRes = await db.collection('podcast_urls')
        .where({
          source: 'user_submit',
          status: 'crawled'
        })
        .orderBy('last_crawled', 'asc') // 按最后爬取时间排序
        .limit(30 - urls.length)
        .get();
      
      if (userOldLinksRes.data && userOldLinksRes.data.length > 0) {
        const userOldUrls = userOldLinksRes.data.map(item => ({
          url: item.url,
          priority: 'medium',
          source: 'user_submit_daily'
        }));
        
        urls = [...urls, ...userOldUrls];
      }
    }
  } else if (isWeeklyUpdate) {
    // 每周更新热门播客
    console.log('[定时任务] 周更新热门播客');
    
    // 获取订阅数前100的播客
    const topPodcastsRes = await db.collection('podcast_data')
      .orderBy('subscribe_count', 'desc')
      .limit(100)
      .get();
    
    // 将这些播客的URL添加到待爬取列表
    const topUrls = topPodcastsRes.data
      .filter(item => item.link_url) // 确保有URL
      .map(item => ({
        url: item.link_url,
        priority: 'medium',
        source: 'weekly_update',
        album_id: item.album_id
      }));
    
    // 获取查询次数最多的播客
    const mostQueriedRes = await db.collection('podcast_stats')
      .orderBy('query_count', 'desc')
      .limit(50)
      .get();
    
    if (mostQueriedRes.data && mostQueriedRes.data.length > 0) {
      // 将这些播客的URL添加到待爬取列表
      const queriedUrls = mostQueriedRes.data
        .filter(item => item.link_url) // 确保有URL
        .map(item => ({
          url: item.link_url,
          priority: 'medium',
          source: 'most_queried',
          album_id: item.album_id
        }));
      
      // 合并并去重
      const allMediumUrls = [...topUrls, ...queriedUrls];
      const uniqueUrls = Array.from(
        new Map(allMediumUrls.map(item => [item.url, item])).values()
      );
      
      // 添加到待爬取列表，但不超过总限制
      urls = uniqueUrls.slice(0, 30);
    } else {
      // 如果没有查询统计，就只用订阅数前100的
      urls = topUrls.slice(0, 30);
    }
    
    // 每周更新一次用户提交的热门链接
    console.log('[定时任务] 更新用户提交的热门链接');
    
    // 获取查询次数最多的用户提交链接
    const userHotLinksRes = await db.collection('podcast_urls')
      .where({
        source: 'user_submit',
        status: 'crawled'
      })
      .orderBy('query_count', 'desc') // 按查询次数排序
      .limit(5)
      .get();
    
    if (userHotLinksRes.data && userHotLinksRes.data.length > 0) {
      const userHotUrls = userHotLinksRes.data.map(item => ({
        url: item.url,
        priority: 'high',
        source: 'user_submit_weekly'
      }));
      
      const remainingSlots = 30 - urls.length;
      urls = [...urls, ...userHotUrls.slice(0, remainingSlots)];
    }
  } else if (isMonthlyUpdate) {
    // 每月更新所有用户提交的链接
    console.log('[定时任务] 每月更新所有用户提交链接');
    
    // 获取最早更新的用户提交链接
    const userOldLinksRes = await db.collection('podcast_urls')
      .where({
        source: 'user_submit',
        status: 'crawled'
      })
      .orderBy('last_crawled', 'asc') // 按最后爬取时间排序
      .limit(30)
      .get();
    
    if (userOldLinksRes.data && userOldLinksRes.data.length > 0) {
      const userOldUrls = userOldLinksRes.data.map(item => ({
        url: item.url,
        priority: 'medium',
        source: 'user_submit_monthly'
      }));
      
      urls = userOldUrls;
    }
  } else {
    // 普通调用（非定时任务）- 处理新链接
    // 1. 优先处理用户提交的新链接
    const userSubmittedRes = await query
      .where({
        status: 'new',
        source: 'user_submit'
      })
      .orderBy('created_at', 'asc') // 先处理最早提交的
      .limit(30)
      .get();
    
    urls = userSubmittedRes.data.map(item => ({
      url: item.url,
      priority: 'high',
      source: 'user_submit'
    }));
    
    // 如果没有新提交的链接，则处理其他新链接
    if (urls.length < 10) {
      const otherNewRes = await query
        .where({
          status: 'new',
          source: db.command.neq('user_submit')
        })
        .limit(30 - urls.length)
        .get();
      
      const otherUrls = otherNewRes.data.map(item => ({
        url: item.url,
        priority: 'low',
        source: item.source || 'system'
      }));
      
      urls = [...urls, ...otherUrls];
    }
  }
  
  // 如果用户提交的链接不足10个，则补充其他链接
  if (urls.length < 10) {
    // 2. 如果是周一定时任务，更新热门播客
    if (isWeeklyUpdate) {
      console.log('[定时任务] 周一更新热门播客');
      
      // 获取订阅数前100的播客
      const topPodcastsRes = await db.collection('podcast_data')
        .orderBy('subscribe_count', 'desc')
        .limit(100)
        .get();
      
      // 将这些播客的URL添加到待爬取列表
      const topUrls = topPodcastsRes.data
        .filter(item => item.link_url) // 确保有URL
        .map(item => ({
          url: item.link_url,
          priority: 'medium',
          source: 'weekly_update',
          album_id: item.album_id
        }));
      
      // 获取查询次数最多的播客
      const mostQueriedRes = await db.collection('podcast_stats')
        .orderBy('query_count', 'desc')
        .limit(50)
        .get();
      
      if (mostQueriedRes.data && mostQueriedRes.data.length > 0) {
        // 将这些播客的URL添加到待爬取列表
        const queriedUrls = mostQueriedRes.data
          .filter(item => item.link_url) // 确保有URL
          .map(item => ({
            url: item.link_url,
            priority: 'medium',
            source: 'most_queried',
            album_id: item.album_id
          }));
        
        // 合并并去重
        const allMediumUrls = [...topUrls, ...queriedUrls];
        const uniqueUrls = Array.from(
          new Map(allMediumUrls.map(item => [item.url, item])).values()
        );
        
        // 添加到待爬取列表，但不超过总限制
        const remainingSlots = 30 - urls.length;
        urls = [...urls, ...uniqueUrls.slice(0, remainingSlots)];
      } else {
        // 如果没有查询统计，就只用订阅数前100的
        const remainingSlots = 30 - urls.length;
        urls = [...urls, ...topUrls.slice(0, remainingSlots)];
      }
    } else {
      // 3. 普通情况，获取其他新链接
      const remainingSlots = 30 - urls.length;
      if (remainingSlots > 0) {
        const otherNewRes = await query
          .where({
            status: 'new',
            source: db.command.neq('user_submit')
          })
          .limit(remainingSlots)
          .get();
        
        const otherUrls = otherNewRes.data.map(item => ({
          url: item.url,
          priority: 'low',
          source: item.source || 'system'
        }));
        
        urls = [...urls, ...otherUrls];
      }
    }
  }
  
  console.log(`[URL选择] 共选择 ${urls.length} 个URL进行爬取`);
  return urls;
}

/**
 * 更新播客统计信息
 * @param {Object} db 数据库实例
 * @param {String} album_id 播客ID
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
          last_crawled: new Date().toISOString(),
          crawl_count: db.command.inc(1)
        });
    } else {
      // 创建新记录
      await db.collection('podcast_stats').add({
        album_id,
        link_url: url,
        first_crawled: new Date().toISOString(),
        last_crawled: new Date().toISOString(),
        crawl_count: 1,
        query_count: 0
      });
    }
  } catch (e) {
    console.error(`[统计更新失败] ${album_id}: ${e.message}`);
  }
}

// 云函数入口
exports.main = async (event, context) => {
  // 初始化 cloudbase
  const app = cloudbase.init({
    env: process.env.SCF_NAMESPACE || process.env.TENCENTCLOUD_ENV
  });
  const db = app.database();

  // 如果是查询TOP100的请求
  if (event.Action === 'getTop100') {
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
        top100: top100, // 返回完整TOP100
        total: top100.length
      };
    } catch (error) {
      return {
        code: -1,
        msg: '查询失败',
        error: error.message
      };
    }
  }

  // 获取待爬取的URL列表
  const urlsToFetch = await getUrlsToFetch(db, event);
  const urls = urlsToFetch.map(item => item.url);

  const results = [];
  for (const urlItem of urlsToFetch) {
    const url = urlItem.url;
    const priority = urlItem.priority;
    const source = urlItem.source;
    
    console.log(`[采集开始] ${url} (优先级: ${priority}, 来源: ${source})`);
    try {
      const data = await fetchPodcastInfo(url);
      if (data) {
        // 检查是否已存在该播客数据
        const existingData = await db.collection('podcast_data')
          .where({ album_id: data.album_id })
          .get();
        
        if (existingData.data && existingData.data.length > 0) {
          // 已存在，完全继承旧的category并更新其他字段
          const oldCategory = existingData.data[0].category;
          
          // 简化的分类继承逻辑：完全继承旧分类
          const finalCategory = oldCategory || '播客'; // 如果旧分类不存在，默认为"播客"
          
          const updateData = { ...data, category: finalCategory };
          
          await db.collection('podcast_data')
            .where({ album_id: data.album_id })
            .update(updateData);
          console.log(`[更新成功] ${url} - 继承分类: ${finalCategory}`);
        } else {
          // 全新播客，直接添加
          await db.collection('podcast_data').add(data);
          console.log(`[新增成功] ${url} - 新播客`);
        }
        
        // 更新URL状态
        await db.collection('podcast_urls').where({ url }).update({ 
          status: 'crawled',
          last_crawled: new Date().toISOString(),
          crawl_count: db.command.inc(1)
        });
        
        // 如果是用户提交的链接，记录到podcast_urls表中
        if (source.includes('user_submit')) {
          // 更新或创建podcast_urls记录
          try {
            await db.collection('podcast_urls')
              .where({ url })
              .update({
                album_id: data.album_id,
                album_name: data.album_name,
                last_updated: new Date().toISOString()
              });
          } catch (e) {
            console.error(`[URL更新失败] ${url}: ${e.message}`);
          }
        }
        
        // 更新播客统计信息
        await updatePodcastStats(db, data.album_id, url);
        
        results.push({ url, success: true, priority, source });
        console.log(`[采集成功] ${url}`);
      } else {
        await db.collection('podcast_urls').where({ url }).update({ 
          status: 'error', 
          error: '解析失败',
          last_error: new Date().toISOString()
        });
        results.push({ url, success: false, error: '解析失败', priority, source });
        console.log(`[采集失败] ${url} 解析失败`);
      }
    } catch (e) {
      await db.collection('podcast_urls').where({ url }).update({ 
        status: 'error', 
        error: e.message,
        last_error: new Date().toISOString()
      });
      results.push({ url, success: false, error: e.message, priority, source });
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