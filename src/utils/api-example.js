/**
 * API示例文件 - 展示如何与云函数交互
 * 注意：实际使用时，请根据您的环境配置调整相关参数
 */

import cloudbase from '@cloudbase/js-sdk';

// 云开发环境ID，使用时请替换为您的环境ID
const ENV_ID = 'your-env-id';

// 初始化云开发
const app = cloudbase.init({
  env: ENV_ID
});

// 确保用户已登录（匿名登录）
async function ensureLogin() {
  const auth = app.auth();
  const loginState = await auth.getLoginState();
  
  if (loginState && loginState.isLoggedIn) {
    return loginState;
  } else {
    return await auth.signInAnonymously();
  }
}

/**
 * 获取播客列表
 * @param {Object} params - 查询参数
 * @param {string} params.search - 搜索关键词
 * @param {string} params.sort - 排序字段
 * @param {string} params.order - 排序方式
 * @param {string} params.category - 分类
 * @param {number} params.page - 页码
 * @param {number} params.pageSize - 每页数量
 * @returns {Promise<Object>} 播客列表和总数
 */
export async function fetchPodcasts({ 
  search = '', 
  sort = 'subscribeCount', 
  order = 'desc', 
  category = '', 
  page = 1, 
  pageSize = 12 
}) {
  // 确保用户已登录
  await ensureLogin();
  
  // 获取数据库引用
  const db = app.database();
  
  // 构建查询条件
  let query = db.collection('podcast_data');
  
  // 添加搜索条件
  if (search) {
    // 使用正则表达式进行模糊搜索
    query = query.where(db.command.or([
      {
        album_name: db.RegExp({
          regexp: search,
          options: 'i',
        })
      },
      {
        author_name: db.RegExp({
          regexp: search,
          options: 'i',
        })
      },
      {
        summary: db.RegExp({
          regexp: search,
          options: 'i',
        })
      }
    ]));
  }
  
  // 添加分类筛选
  if (category) {
    query = query.where({
      category: category
    });
  }
  
  // 获取总数
  const countResult = await query.count();
  const total = countResult.total;
  
  // 添加排序
  const sortField = sort === 'title' ? 'album_name' : 
                   sort === 'episodeCount' ? 'track_count' : 
                   'subscribe_count';
  
  query = query.orderBy(sortField, order);
  
  // 添加分页
  query = query.skip((page - 1) * pageSize).limit(pageSize);
  
  // 执行查询
  const result = await query.get();
  
  // 处理结果
  const podcasts = result.data.map(item => ({
    id: item.album_id,
    title: item.album_name,
    host: item.author_name,
    description: item.summary,
    category: item.category,
    subscribeCount: parseCount(item.subscribe_count),
    episodeCount: item.track_count,
    link: item.link_url
  }));
  
  return {
    data: podcasts,
    total
  };
}

/**
 * 获取随机播客
 * @returns {Promise<Object>} 随机播客数据
 */
export async function fetchRandomPodcast() {
  // 确保用户已登录
  await ensureLogin();
  
  // 获取数据库引用
  const db = app.database();
  
  // 获取总数
  const countResult = await db.collection('podcast_data').count();
  const total = countResult.total;
  
  // 生成随机索引
  const randomIndex = Math.floor(Math.random() * total);
  
  // 获取随机播客
  const result = await db.collection('podcast_data')
    .skip(randomIndex)
    .limit(1)
    .get();
  
  if (!result.data || result.data.length === 0) {
    throw new Error('获取随机播客失败');
  }
  
  // 处理结果
  const podcast = result.data[0];
  return {
    data: {
      id: podcast.album_id,
      title: podcast.album_name,
      host: podcast.author_name,
      description: podcast.summary,
      category: podcast.category,
      subscribeCount: parseCount(podcast.subscribe_count),
      episodeCount: podcast.track_count,
      link: podcast.link_url
    }
  };
}

/**
 * 获取播客排名信息
 * @param {string} link - 播客链接
 * @returns {Promise<Object>} 排名信息
 */
export async function getPodcastRankInfo(link) {
  if (!link || typeof link !== 'string') return null;
  
  // 解析播客ID
  const match = link.match(/podcast\/(\w+)/);
  if (!match) return null;
  
  const podcastId = match[1];
  
  // 确保用户已登录
  await ensureLogin();
  
  // 获取数据库引用
  const db = app.database();
  
  // 查询播客数据
  const podcastResult = await db.collection('podcast_data')
    .where({
      album_id: podcastId
    })
    .get();
  
  if (!podcastResult.data || podcastResult.data.length === 0) {
    // 记录新链接
    await recordPodcastLink(link);
    return null;
  }
  
  const podcast = podcastResult.data[0];
  
  // 获取所有播客并按订阅数排序
  const allPodcastsResult = await db.collection('podcast_data')
    .orderBy('subscribe_count', 'desc')
    .field({
      album_id: true,
      category: true,
      subscribe_count: true
    })
    .get();
  
  const allPodcasts = allPodcastsResult.data;
  const totalCount = allPodcasts.length;
  
  // 计算全站排名
  const globalRank = allPodcasts.findIndex(p => p.album_id === podcastId) + 1;
  
  // 计算分类内排名
  const categoryPodcasts = allPodcasts.filter(p => p.category === podcast.category);
  const categoryRank = categoryPodcasts.findIndex(p => p.album_id === podcastId) + 1;
  const categoryCount = categoryPodcasts.length;
  
  // 更新查询统计
  try {
    await db.collection('podcast_stats')
      .where({
        album_id: podcastId
      })
      .update({
        last_queried: new Date().toISOString(),
        query_count: db.command.inc(1)
      });
  } catch (e) {
    console.warn('更新查询统计失败:', e);
  }
  
  return {
    id: podcast.album_id,
    title: podcast.album_name,
    host: podcast.author_name,
    description: podcast.summary,
    category: podcast.category,
    subscribeCount: parseCount(podcast.subscribe_count),
    episodeCount: podcast.track_count,
    link: podcast.link_url,
    globalRank,
    totalCount,
    categoryRank,
    categoryCount
  };
}

/**
 * 记录播客链接
 * @param {string} link - 播客链接
 * @returns {Promise<Object>} 处理结果
 */
export async function recordPodcastLink(link) {
  // 确保用户已登录
  await ensureLogin();
  
  // 调用云函数
  try {
    const result = await app.callFunction({
      name: 'recordPodcastLink',
      data: { link }
    });
    
    const data = result.result || {};
    
    // 根据返回的状态码提供友好的反馈
    if (data.code === 0) {
      return { success: true, message: '链接收录成功！数据将在下次更新时包含此播客。' };
    } else if (data.code === 2) {
      return { success: true, message: '链接已经收录，也许数据明天就更新了！' };
    } else {
      return { success: false, message: data.msg || '收录失败，请稍后重试。' };
    }
  } catch (error) {
    console.warn('记录播客链接失败:', error);
    return { success: false, message: '网络错误，请稍后重试。' };
  }
}

/**
 * 获取最新更新时间
 * @returns {Promise<string>} 最新更新日期
 */
export async function getLatestGetTime() {
  // 确保用户已登录
  await ensureLogin();
  
  // 获取数据库引用
  const db = app.database();
  
  // 查询最新的记录
  const result = await db.collection('podcast_data')
    .orderBy('get_time', 'desc')
    .limit(1)
    .get();
  
  if (result.data && result.data.length > 0) {
    // 返回日期部分（YYYY-MM-DD）
    const dateOnly = result.data[0].get_time.split(' ')[0];
    return dateOnly;
  }
  
  return null;
}

/**
 * 解析数字字符串
 * @param {string|number} str - 数字字符串
 * @returns {number} 解析后的数字
 */
function parseCount(str) {
  if (!str) return 0;
  if (typeof str === 'number') return str;
  if (str.includes('万')) {
    return parseFloat(str) * 10000;
  }
  return parseFloat(str.replace(/,/g, '')) || 0;
}