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
    
    // 获取用户提交的URL，不限制状态，按爬取次数排序
    const userSubmittedRes = await query
      .where({
        source: 'user_submit'
      })
      .orderBy('crawl_count', 'asc') // 优先处理爬取次数少的
      .limit(30)
      .get();
    
    urls = userSubmittedRes.data.map(item => ({
      url: item.url,
      priority: 'high',
      source: 'user_submit'
    }));
    
    // 如果用户提交的链接不够，补充测试链接
    if (urls.length < 10) {
      const testLinksRes = await db.collection('podcast_urls')
        .where({
          source: 'test'
        })
        .limit(30 - urls.length)
        .get();
      
      if (testLinksRes.data && testLinksRes.data.length > 0) {
        const testUrls = testLinksRes.data.map(item => ({
          url: item.url,
          priority: 'medium',
          source: 'test'
        }));
        
        urls = [...urls, ...testUrls];
      }
    }
  } else if (isWeeklyUpdate) {
    // 每周更新热门播客 - 从7,226个播客中获取订阅数最高的前100个
    console.log('[定时任务] 周更新热门播客 - 更新TOP100播客');
    
    // 获取所有播客数据并按订阅数排序，取前100个真正的热门播客
    const allPodcastsRes = await db.collection('podcast_data')
      .field({
        album_id: true,
        album_name: true,
        subscribe_count: true,
        link_url: true
      })
      .get();

    // 手动排序确保数字排序正确，获取真正的TOP100
    const sortedPodcasts = allPodcastsRes.data.sort((a, b) => {
      const aCount = parseInt(a.subscribe_count) || 0;
      const bCount = parseInt(b.subscribe_count) || 0;
      return bCount - aCount; // 降序排列
    }).slice(0, 100); // 取前100个热门播客

    console.log(`[热门播客] 从${allPodcastsRes.data.length}个播客中选出TOP100进行更新`);
    console.log(`[热门播客] 最高订阅数: ${sortedPodcasts[0]?.subscribe_count}, 第100名订阅数: ${sortedPodcasts[99]?.subscribe_count}`);
    
    // 将这100个热门播客的URL添加到待爬取列表
    const topUrls = sortedPodcasts
      .filter(item => item.link_url) // 确保有URL
      .map(item => ({
        url: item.link_url,
        priority: 'high', // 热门播客优先级设为高
        source: 'weekly_top100',
        album_id: item.album_id,
        album_name: item.album_name,
        subscribe_count: item.subscribe_count
      }));
    
    // 每周更新全部100个热门播客
    urls = topUrls;
    
    console.log(`[热门播客] 本周将更新全部${urls.length}个热门播客`);
  } else if (isMonthlyUpdate) {
    // 每月全量更新 - 更新所有7,226个播客中最久未更新的播客
    console.log('[定时任务] 每月全量更新 - 更新最久未更新的播客');
    
    // 获取所有播客按最后更新时间排序，优先更新最久未更新的
    const oldPodcastsRes = await db.collection('podcast_data')
      .field({
        album_id: true,
        album_name: true,
        link_url: true,
        get_time: true,
        subscribe_count: true
      })
      .orderBy('get_time', 'asc') // 按最后爬取时间升序，最久未更新的在前
      .limit(1000) // 每月更新前1000个最久未更新的播客
      .get();
    
    console.log(`[全量更新] 从7,226个播客中选择前${oldPodcastsRes.data.length}个最久未更新的播客`);
    
    if (oldPodcastsRes.data && oldPodcastsRes.data.length > 0) {
      const oldUrls = oldPodcastsRes.data
        .filter(item => item.link_url) // 确保有URL
        .map(item => ({
          url: item.link_url,
          priority: 'medium',
          source: 'monthly_full_update',
          album_id: item.album_id,
          album_name: item.album_name,
          last_update: item.get_time
        }));
      
      urls = oldUrls;
      console.log(`[全量更新] 将更新${urls.length}个最久未更新的播客`);
    }
  } else {
    // 普通调用（非定时任务）- 处理新链接
    console.log('[普通调用] 处理用户提交和测试链接');
    
    // 1. 优先处理用户提交的链接
    const userSubmittedRes = await query
      .where({
        source: 'user_submit'
      })
      .orderBy('crawl_count', 'asc') // 优先处理爬取次数少的
      .limit(20)
      .get();
    
    urls = userSubmittedRes.data.map(item => ({
      url: item.url,
      priority: 'high',
      source: 'user_submit'
    }));
    
    // 如果没有足够的用户链接，补充测试链接
    if (urls.length < 10) {
      const testRes = await query
        .where({
          source: 'test'
        })
        .limit(30 - urls.length)
        .get();
      
      const testUrls = testRes.data.map(item => ({
        url: item.url,
        priority: 'medium',
        source: 'test'
      }));
      
      urls = [...urls, ...testUrls];
    }
  }
  
  // 如果没有足够的URL，补充其他链接
  if (urls.length < 10 && !isWeeklyUpdate && !isMonthlyUpdate) {
    // 普通情况，获取测试链接补充
    const remainingSlots = 30 - urls.length;
    if (remainingSlots > 0) {
      const otherRes = await query
        .where({
          source: db.command.neq('user_submit')
        })
        .limit(remainingSlots)
        .get();
      
      const otherUrls = otherRes.data.map(item => ({
        url: item.url,
        priority: 'low',
        source: item.source || 'system'
      }));
      
      urls = [...urls, ...otherUrls];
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

  // 如果是查询总数的请求
  if (event.Action === 'getTotalCount') {
    try {
      // 获取数据库总数
      const totalCountRes = await db.collection('podcast_data').count();
      const totalCount = totalCountRes.total;
      
      // 获取订阅数前100的播客用于统计
      const topPodcastsRes = await db.collection('podcast_data')
        .orderBy('subscribe_count', 'desc')
        .limit(100)
        .get();

      // 获取所有分类统计
      const allPodcastsRes = await db.collection('podcast_data')
        .field({
          category: true,
          subscribe_count: true
        })
        .get();

      const categoryStats = {};
      let totalSubscribes = 0;
      allPodcastsRes.data.forEach(podcast => {
        const category = podcast.category || '未分类';
        categoryStats[category] = (categoryStats[category] || 0) + 1;
        totalSubscribes += podcast.subscribe_count || 0;
      });

      return {
        code: 0,
        msg: '查询成功',
        totalCount,
        stats: {
          总播客数: totalCount,
          最高订阅数: topPodcastsRes.data[0]?.subscribe_count || 0,
          最低订阅数: topPodcastsRes.data[topPodcastsRes.data.length - 1]?.subscribe_count || 0,
          平均订阅数: Math.round(totalSubscribes / totalCount),
          分类统计: categoryStats
        }
      };
    } catch (error) {
      return {
        code: -1,
        msg: '查询失败',
        error: error.message
      };
    }
  }

  // 检查URL数据的请求
  if (event.Action === 'checkUrls') {
    try {
      const urlsRes = await db.collection('podcast_urls').get();
      
      return {
        code: 0,
        msg: '查询成功',
        count: urlsRes.data.length,
        urls: urlsRes.data.map(item => ({
          url: item.url,
          source: item.source,
          priority: item.priority,
          add_time: item.add_time,
          last_crawl_time: item.last_crawl_time,
          crawl_count: item.crawl_count
        }))
      };
    } catch (error) {
      return {
        code: -1,
        msg: '查询失败',
        error: error.message
      };
    }
  }

  // 添加测试URL的请求
  if (event.Action === 'addTestUrls') {
    try {
      const testUrls = [
        {
          url: 'https://www.xiaoyuzhoufm.com/podcast/65cef9e3cace72dff8d98de3',
          source: 'test',
          priority: 1,
          add_time: new Date().toISOString(),
          last_crawl_time: null,
          crawl_count: 0
        },
        {
          url: 'https://www.xiaoyuzhoufm.com/podcast/5e2839ca418a84a0462431b7',
          source: 'test',
          priority: 1,
          add_time: new Date().toISOString(),
          last_crawl_time: null,
          crawl_count: 0
        },
        {
          url: 'https://www.xiaoyuzhoufm.com/podcast/625635587bfca4e73e990703',
          source: 'test',
          priority: 1,
          add_time: new Date().toISOString(),
          last_crawl_time: null,
          crawl_count: 0
        }
      ];

      // 批量添加测试URL
      const addPromises = testUrls.map(urlData => 
        db.collection('podcast_urls').add(urlData)
      );
      
      await Promise.all(addPromises);

      return {
        code: 0,
        msg: '测试URL添加成功',
        count: testUrls.length,
        urls: testUrls.map(u => u.url)
      };
    } catch (error) {
      return {
        code: -1,
        msg: '添加测试URL失败',
        error: error.message
      };
    }
  }

  // 如果是查询TOP100的请求
  if (event.Action === 'getTop100') {
    try {
      // 获取所有播客数据并按订阅数排序
      const allPodcastsRes = await db.collection('podcast_data')
        .field({
          album_id: true,
          album_name: true,
          author_name: true,
          subscribe_count: true,
          category: true,
          track_count: true,
          get_time: true,
          link_url: true
        })
        .get();

      // 手动排序，确保数字排序正确
      const sortedData = allPodcastsRes.data.sort((a, b) => {
        const aCount = parseInt(a.subscribe_count) || 0;
        const bCount = parseInt(b.subscribe_count) || 0;
        return bCount - aCount; // 降序排列
      }).slice(0, 100); // 取前100个

      const top100 = sortedData.map((podcast, index) => ({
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
        总播客数: sortedData.length,
        最高订阅数: sortedData[0]?.subscribe_count || 0,
        最低订阅数: sortedData[sortedData.length - 1]?.subscribe_count || 0,
        平均订阅数: Math.round(sortedData.reduce((sum, p) => sum + (parseInt(p.subscribe_count) || 0), 0) / sortedData.length),
        分类统计: {}
      };

      // 分类统计
      sortedData.forEach(podcast => {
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

  // 处理特定的Action请求
  if (event.Action === 'dailyUserSubmissions') {
    // 模拟每日用户提交的定时任务
    const mockEvent = {
      Type: 'Timer',
      TriggerName: 'dailyUserSubmit'
    };
    const urlsToFetch = await getUrlsToFetch(db, mockEvent);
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
          const existingData = await db.collection('podcast_data')
            .where({ album_id: data.album_id })
            .get();
          
          if (existingData.data && existingData.data.length > 0) {
            const oldCategory = existingData.data[0].category;
            const finalCategory = oldCategory || '播客';
            const updateData = { ...data, category: finalCategory };
            
            await db.collection('podcast_data')
              .where({ album_id: data.album_id })
              .update(updateData);
            console.log(`[更新成功] ${url} - 继承分类: ${finalCategory}`);
          } else {
            await db.collection('podcast_data').add(data);
            console.log(`[新增成功] ${url} - 新播客`);
          }
          
          await db.collection('podcast_urls').where({ url }).update({ 
            status: 'crawled',
            last_crawled: new Date().toISOString(),
            crawl_count: db.command.inc(1)
          });
          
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
      msg: '每日用户提交采集完成',
      count: results.length,
      results
    };
  }

  if (event.Action === 'weeklyHotPodcasts') {
    // 模拟每周热门播客更新的定时任务
    const mockEvent = {
      Type: 'Timer',
      TriggerName: 'weeklyUpdate'
    };
    const urlsToFetch = await getUrlsToFetch(db, mockEvent);
    const urls = urlsToFetch.map(item => item.url);
    
    const results = [];
    for (const urlItem of urlsToFetch) {
      const url = urlItem.url;
      const priority = urlItem.priority;
      const source = urlItem.source;
      
      console.log(`[热门播客采集] ${url} (优先级: ${priority}, 来源: ${source})`);
      try {
        const data = await fetchPodcastInfo(url);
        if (data) {
          const existingData = await db.collection('podcast_data')
            .where({ album_id: data.album_id })
            .get();
          
          if (existingData.data && existingData.data.length > 0) {
            const oldCategory = existingData.data[0].category;
            const finalCategory = oldCategory || '播客';
            const updateData = { ...data, category: finalCategory };
            
            await db.collection('podcast_data')
              .where({ album_id: data.album_id })
              .update(updateData);
            console.log(`[热门播客更新] ${url} - 继承分类: ${finalCategory}`);
          } else {
            await db.collection('podcast_data').add(data);
            console.log(`[热门播客新增] ${url} - 新播客`);
          }
          
          await updatePodcastStats(db, data.album_id, url);
          results.push({ url, success: true, priority, source, album_name: urlItem.album_name });
          console.log(`[热门播客成功] ${url}`);
        } else {
          results.push({ url, success: false, error: '解析失败', priority, source });
          console.log(`[热门播客失败] ${url} 解析失败`);
        }
      } catch (e) {
        results.push({ url, success: false, error: e.message, priority, source });
        console.log(`[热门播客异常] ${url} ${e.message}`);
      }
    }

    return {
      code: 0,
      msg: '每周热门播客采集完成',
      count: results.length,
      results,
      note: '已更新TOP100热门播客中的前30个'
    };
  }

  if (event.Action === 'monthlyFullUpdate') {
    // 模拟每月全量更新的定时任务
    const mockEvent = {
      Type: 'Timer',
      TriggerName: 'monthlyUpdate'
    };
    const urlsToFetch = await getUrlsToFetch(db, mockEvent);
    const urls = urlsToFetch.map(item => item.url);
    
    const results = [];
    for (const urlItem of urlsToFetch) {
      const url = urlItem.url;
      const priority = urlItem.priority;
      const source = urlItem.source;
      
      console.log(`[全量更新采集] ${url} (优先级: ${priority}, 来源: ${source})`);
      try {
        const data = await fetchPodcastInfo(url);
        if (data) {
          const existingData = await db.collection('podcast_data')
            .where({ album_id: data.album_id })
            .get();
          
          if (existingData.data && existingData.data.length > 0) {
            const oldCategory = existingData.data[0].category;
            const finalCategory = oldCategory || '播客';
            const updateData = { ...data, category: finalCategory };
            
            await db.collection('podcast_data')
              .where({ album_id: data.album_id })
              .update(updateData);
            console.log(`[全量更新成功] ${url} - 继承分类: ${finalCategory}`);
          } else {
            await db.collection('podcast_data').add(data);
            console.log(`[全量更新新增] ${url} - 新播客`);
          }
          
          await updatePodcastStats(db, data.album_id, url);
          results.push({ url, success: true, priority, source, last_update: urlItem.last_update });
          console.log(`[全量更新成功] ${url}`);
        } else {
          results.push({ url, success: false, error: '解析失败', priority, source });
          console.log(`[全量更新失败] ${url} 解析失败`);
        }
      } catch (e) {
        results.push({ url, success: false, error: e.message, priority, source });
        console.log(`[全量更新异常] ${url} ${e.message}`);
      }
    }

    return {
      code: 0,
      msg: '每月全量更新采集完成',
      count: results.length,
      results,
      note: '已更新最久未更新的50个播客'
    };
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