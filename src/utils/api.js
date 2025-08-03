import Papa from 'papaparse';
import fs from 'fs';

let podcastsCache = null;
let audiosCache = null;
let cacheTimestamp = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5分钟缓存

function parseCSV(url) {
  return new Promise((resolve, reject) => {
    Papa.parse(url, {
      download: true,
      header: true,
      complete: (results) => resolve(results.data),
      error: reject,
      skipEmptyLines: true
    });
  });
}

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
    id: item.id,
    album_id: item.album_id,
    title: item.track_name,
    description: item.summary,
    duration: item.duration,
    playCount: item.play_count,
    commentCount: item.comment_count,
    link: item.link_url,
    track_id: item.track_id,
    get_time: item.get_time,
    update_time: item.update_time
  };
}

async function getPodcastsData() {
  const now = Date.now();
  // 如果缓存不存在或已过期，重新获取数据
  if (!podcastsCache || !cacheTimestamp || (now - cacheTimestamp) > CACHE_DURATION) {
    const res = await fetch('/podcast_data.json?t=' + now); // 添加时间戳防止浏览器缓存
    const raw = await res.json();
    podcastsCache = raw.map(mapPodcastFields); // 字段映射
    cacheTimestamp = now;
    console.log('播客数据已更新，共', podcastsCache.length, '条记录');
  }
  return podcastsCache;
}

async function getAudiosData() {
  if (!audiosCache) {
    const res = await fetch('/audio_data.json');
    const raw = await res.json();
    audiosCache = raw.map(mapAudioFields); // 字段映射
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
  const audios = await getAudiosData();
  const podcasts = await getPodcastsData();
  const idx = Math.floor(Math.random() * audios.length);
  const audio = audios[idx];
  const podcast = podcasts.find(p => p.id === audio.album_id);
  return { data: { ...audio, podcast } };
}

export async function getLatestGetTime() {
  const list = await getPodcastsData();
  // 过滤无效日期，转为时间戳
  const times = list
    .map(p => {
      if (!p.get_time) return null;
      const d = new Date(p.get_time.replace(/-/g, '/'));
      return isNaN(d) ? null : d;
    })
    .filter(d => d instanceof Date && !isNaN(d));
  if (times.length === 0) return null;
  // 取最大时间
  const maxDate = new Date(Math.max(...times));
  return maxDate.toISOString().slice(0, 10); // 只取日期部分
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
    const response = await fetch(`${API_BASE_URL}/api/recordPodcastLink?link=${encodeURIComponent(link)}`);
    const result = await response.json();
    
    // 根据返回的状态码提供友好的反馈
    if (result.code === 0) {
      return { success: true, message: '链接收录成功！数据将在下次更新时包含此播客。' };
    } else if (result.code === 2) {
      return { success: true, message: '链接已经收录，也许数据明天就更新了！' };
    } else {
      return { success: false, message: result.msg || '收录失败，请稍后重试。' };
    }
  } catch (error) {
    console.warn('记录播客链接失败:', error);
    return { success: false, message: '网络错误，请稍后重试。' };
  }
}

export { getPodcastsData, getAudiosData }; 