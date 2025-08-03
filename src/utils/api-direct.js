import { app, ensureLogin } from './cloudbase.js';

let podcastsCache = null;
let audiosCache = null;
let cacheTimestamp = null;
const CACHE_DURATION = 2 * 60 * 1000; // 2分钟缓存

function parseCount(str) {
  if (!str) return 0;
  if (typeof str === 'number') return str;
  if (str.includes('万')) {
    return parseFloat(str) * 10000;
  }
  return parseFloat(str.replace(/,/g, '')) || 0;
}

function mapPodcastFields(item) {
  return {
    id: item.album_id,
    title: item.album_name,
    host: item.author_name,
    description: item.summary,
    category: item.category,
    subscribeCount: parseCount(item.subscribe_count),
    episodeCount: item.track_count,
    link: item.link_url,
    get_time: item.get_time,
    update_time: item.update_time
  };
}

function mapAudioFields(item) {
  return {
    id: item.original_id || item.id,
    album_id: item.album_id,
    title: item.title || item.track_name || item.full_title || '未知标题',
    description: item.description || item.summary || '暂无简介',
    duration: item.duration,
    playCount: item.play_count,
    commentCount: item.comment_count,
    link: item.link_url || item.audio_url,
    track_id: item.track_id,
    get_time: item.get_time,
    update_time: item.update_time,
    podcast_name: item.podcast_name || item.cp_name,
    category: item.category
  };
}

async function getPodcastsData() {
  const now = Date.now();
  // 如果缓存不存在或已过期，重新获取数据
  if (!podcastsCache || !cacheTimestamp || (now - cacheTimestamp) > CACHE_DURATION) {
    console.log('[数据获取] 开始从数据库获取播客数据...');
    try {
      // 确保用户已登录
      await ensureLogin();
      
      // 使用分页查询获取全部数据
      const db = app.database();
      const collection = db.collection('podcast_data');
      
      // 先获取总数
      const countResult = await collection.count();
      const total = countResult.total;
      console.log('数据库中共有播客数据:', total, '条');
      
      // 分批次查询所有数据
      const batchSize = 1000; // 每批次查询的数量
      const batchCount = Math.ceil(total / batchSize);
      let allData = [];
      
      for (let i = 0; i < batchCount; i++) {
        console.log(`正在查询第 ${i + 1}/${batchCount} 批数据...`);
        const res = await collection
          .skip(i * batchSize)
          .limit(batchSize)
          .get();
        
        allData = allData.concat(res.data);
      }
      
      // 对数据进行处理，按album_id分组，只保留每个播客的最新数据
      const podcastMap = new Map();
      
      // 先将所有数据按album_id分组
      allData.forEach(item => {
        if (!item.album_id) return; // 跳过没有album_id的数据
        
        // 尝试解析get_time为Date对象
        let getTime;
        try {
          getTime = item.get_time ? new Date(item.get_time.replace(/-/g, '/')) : new Date(0);
        } catch (e) {
          getTime = new Date(0); // 解析失败则使用默认时间
        }
        
        // 如果Map中不存在此album_id或当前数据更新，则更新Map
        if (!podcastMap.has(item.album_id) || 
            getTime > new Date(podcastMap.get(item.album_id).get_time?.replace(/-/g, '/') || 0)) {
          podcastMap.set(item.album_id, item);
        }
      });
      
      // 将Map转换回数组
      const uniqueData = Array.from(podcastMap.values());
      
      podcastsCache = uniqueData.map(mapPodcastFields);
      cacheTimestamp = now;
      console.log('播客数据已从数据库更新，共', allData.length, '条原始记录');
      console.log('去重后的播客节目数量:', podcastsCache.length);
    } catch (error) {
      console.error('[数据获取] 从数据库获取播客数据失败:', error);
      // 如果数据库获取失败，尝试从静态文件获取
      try {
        console.log('[数据获取] 降级到静态文件模式...');
        const res = await fetch('/podcast_data.json?t=' + now);
        const raw = await res.json();
        podcastsCache = raw.map(mapPodcastFields);
        cacheTimestamp = now;
        console.log('[数据获取] 播客数据已从静态文件更新，共', podcastsCache.length, '条记录');
      } catch (fallbackError) {
        console.error('[数据获取] 从静态文件获取播客数据也失败:', fallbackError);
        throw new Error('无法获取播客数据');
      }
    }
  }
  return podcastsCache;
}

async function getAudiosData() {
  const now = Date.now();
  if (!audiosCache || !cacheTimestamp || (now - cacheTimestamp) > CACHE_DURATION) {
    console.log('[音频数据] 开始从云端数据库获取音频数据...');
    try {
      // 确保用户已登录
      await ensureLogin();
      
      // 从数据库获取音频数据，使用分页查询获取全部数据
      const db = app.database();
      
      // 先获取总数
      const countResult = await db.collection('audio_data').count();
      const total = countResult.total;
      console.log('[音频数据] 数据库中共有音频数据:', total, '条');
      
      if (total === 0) {
        console.warn('[音频数据] 数据库中没有音频数据');
        audiosCache = [];
        return audiosCache;
      }
      
      // 分批次查询所有数据
      const batchSize = 1000;
      const batchCount = Math.ceil(total / batchSize);
      let allData = [];
      
      for (let i = 0; i < batchCount; i++) {
        console.log(`[音频数据] 正在查询第 ${i + 1}/${batchCount} 批数据...`);
        const res = await db.collection('audio_data')
          .skip(i * batchSize)
          .limit(batchSize)
          .get();
        
        allData = allData.concat(res.data);
      }
      
      audiosCache = allData.map(mapAudioFields);
      cacheTimestamp = now;
      console.log('[音频数据] 云端数据库音频数据已更新，共', audiosCache.length, '条记录');
      
      // 显示一些样本数据用于调试
      if (audiosCache.length > 0) {
        console.log('[音频数据] 样本数据:', audiosCache.slice(0, 3).map(a => ({
          id: a.id,
          track_id: a.track_id,
          title: a.title,
          podcast_name: a.podcast_name
        })));
      }
      
    } catch (error) {
      console.error('[音频数据] 从云端数据库获取音频数据失败:', error);
      console.log('[音频数据] 错误详情:', error.message);
      
      // 强制使用空数组，不再降级到静态文件
      audiosCache = [];
      console.warn('[音频数据] 由于云端数据库连接失败，音频推荐功能暂时不可用');
    }
  }
  return audiosCache;
}

export async function fetchPodcasts({ search = '', sort = 'subscribeCount', order = 'desc', category = '', page = 1, pageSize = 12 }) {
  let list = await getPodcastsData();
  if (search) {
    const s = search.toLowerCase();
    list = list.filter(p =>
      (p.title && typeof p.title === 'string' && p.title.toLowerCase().includes(s)) ||
      (p.host && typeof p.host === 'string' && p.host.toLowerCase().includes(s)) ||
      (p.description && typeof p.description === 'string' && p.description.toLowerCase().includes(s))
    );
  }
  if (category) {
    list = list.filter(p => p.category && p.category.includes(category));
  }
  list = list.sort((a, b) => {
    let v1 = a[sort] || '';
    let v2 = b[sort] || '';
    if (typeof v1 === 'string') v1 = v1.toLowerCase();
    if (typeof v2 === 'string') v2 = v2.toLowerCase();
    if (order === 'asc') return v1 > v2 ? 1 : -1;
    return v1 < v2 ? 1 : -1;
  });
  const total = list.length;
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const pageList = list.slice(start, end);
  return { data: pageList, total };
}

export async function fetchRandomPodcast() {
  const list = await getPodcastsData();
  const idx = Math.floor(Math.random() * list.length);
  return { data: list[idx] };
}

export async function fetchRandomAudio() {
  try {
    console.log('[随机音频] 直接从云端数据库随机获取一条音频...');
    
    // 确保用户已登录
    await ensureLogin();
    
    const db = app.database();
    
    // 先获取总数
    const countResult = await db.collection('audio_data').count();
    const total = countResult.total;
    
    if (total === 0) {
      throw new Error('数据库中没有音频数据');
    }
    
    // 随机选择一个位置
    const randomIndex = Math.floor(Math.random() * total);
    
    // 获取随机位置的一条数据
    const audioResult = await db.collection('audio_data')
      .skip(randomIndex)
      .limit(1)
      .get();
    
    if (!audioResult.data || audioResult.data.length === 0) {
      throw new Error('获取随机音频失败');
    }
    
    const rawAudio = audioResult.data[0];
    const audio = mapAudioFields(rawAudio);
    
    // 获取对应的播客信息
    let podcast = null;
    if (audio.album_id) {
      try {
        const podcastResult = await db.collection('podcast_data')
          .where({ album_id: audio.album_id })
          .limit(1)
          .get();
        
        if (podcastResult.data && podcastResult.data.length > 0) {
          podcast = mapPodcastFields(podcastResult.data[0]);
        }
      } catch (error) {
        console.warn('[随机音频] 获取播客信息失败:', error);
      }
    }
    
    console.log('[随机音频] 成功获取随机音频:', audio.title);
    return { data: { ...audio, podcast } };
    
  } catch (error) {
    console.error('[随机音频] 从云端获取随机音频失败:', error);
    throw error;
  }
}

export async function getLatestGetTime() {
  console.log('[日期获取] 开始获取最新更新时间...');
  
  try {
    // 确保用户已登录
    await ensureLogin();
    const db = app.database();
    
    console.log('[日期获取] 已登录，开始查询数据库...');
    
    // 直接从数据库获取所有记录
    const result = await db.collection('podcast_data').get();
    
    if (result.data && result.data.length > 0) {
      console.log('[日期获取] 查询到记录数量:', result.data.length);
      
      // 在所有记录中找出最大的 get_time
      let maxGetTime = null;
      
      for (const record of result.data) {
        if (record.get_time) {
          // 直接比较字符串格式的日期时间（格式：YYYY-MM-DD HH:MM:SS）
          if (!maxGetTime || record.get_time > maxGetTime) {
            maxGetTime = record.get_time;
          }
        }
      }
      
      if (maxGetTime) {
        console.log('[日期获取] 找到最大的 get_time:', maxGetTime);
        // 只返回日期部分（YYYY-MM-DD）
        const dateOnly = maxGetTime.split(' ')[0];
        console.log('[日期获取] 返回日期:', dateOnly);
        return dateOnly;
      }
    }
    
    console.log('[日期获取] 未找到有效的 get_time 记录');
    return null;
  } catch (error) {
    console.error('[日期获取] 查询数据库失败:', error);
    return null;
  }
}

// API基础URL - 使用严格域名以确保API路由正常工作
const API_BASE_URL = 'https://podcast-tool-4gp3wuuv7c2e4074-1251562219.ap-shanghai.app.tcloudbase.com';

export async function getPodcastRankInfo(link) {
  if (!link || typeof link !== 'string') return null;
  // 判断是否为 episode 链接
  if (/episode\/(\w+)/.test(link)) {
    return { error: '请输入播客节目的链接，而非声音的链接' };
  }
  // 解析播客 id
  const match = link.match(/podcast\/(\w+)/);
  if (!match) return null;
  const podcastId = match[1];
  const list = await getPodcastsData();
  // 按订阅数降序排序
  const sorted = [...list].sort((a, b) => b.subscribeCount - a.subscribeCount);
  const totalCount = sorted.length;
  const podcast = sorted.find(p => p.id === podcastId || p.link.includes(podcastId));
  if (!podcast) {
    // 通过云函数 HTTP API 记录新链接 - 使用严格域名
    try {
      await fetch(`${API_BASE_URL}/api/recordPodcastLink?link=${encodeURIComponent(link)}`);
    } catch (e) {
      console.warn('记录播客链接失败:', e);
    }
    return null;
  }
  // 全站排名
  const globalRank = sorted.findIndex(p => p.id === podcastId) + 1;
  // 分类内排名
  const categoryList = sorted.filter(p => p.category === podcast.category);
  const categoryRank = categoryList.findIndex(p => p.id === podcastId) + 1;
  const categoryCount = categoryList.length;
  return {
    ...podcast,
    globalRank,
    totalCount,
    categoryRank,
    categoryCount
  };
}

export async function recordPodcastLink(link) {
  try {
    // 直接使用云函数调用，而不是HTTP API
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

export { getPodcastsData, getAudiosData };