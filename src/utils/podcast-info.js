// 读取和处理podcast_info.json数据的工具函数

let podcastInfoCache = null;

/**
 * 获取RSS播客数据 - 优先从云端获取，失败时使用本地数据
 */
export async function getPodcastInfoData() {
  if (podcastInfoCache) {
    return podcastInfoCache;
  }

  try {
    // 尝试从云端数据库获取数据
    if (window.tcb) {
      try {
        const app = window.tcb.init({
          env: 'podcast-tool-4gp3wuuv7c2e4074'
        });
        
        await app.auth().signInAnonymously();
        const db = app.database();
        
        const result = await db.collection('podcast_info').get();
        if (result.data && result.data.length > 0) {
          podcastInfoCache = result.data;
          console.log(`从云端加载 ${result.data.length} 个RSS播客`);
          return result.data;
        }
      } catch (cloudError) {
        console.warn('从云端获取数据失败，使用本地数据:', cloudError);
      }
    }
    
    // 从本地文件获取数据作为备选
    const response = await fetch('/public/podcast_data.json');
    const data = await response.json();
    podcastInfoCache = data;
    console.log(`从本地加载 ${data.length} 个RSS播客`);
    return data;
  } catch (error) {
    console.error('获取播客数据失败:', error);
    return [];
  }
}

/**
 * 获取播客封面图片 - 支持代理和默认图片
 */
export async function getPodcastCover(podcast, options = {}) {
  const {
    width = 200,
    height = 200,
    quality = 80,
    useProxy = true,
    fallbackToDefault = true
  } = options;

  // 如果没有封面URL，直接返回默认图片
  if (!podcast.cover || !podcast.cover.trim()) {
    return getDefaultCoverSvg(width, height);
  }

  const coverUrl = podcast.cover.trim();

  // 尝试直接加载图片
  if (!useProxy) {
    try {
      const img = new Image();
      const loadPromise = new Promise((resolve, reject) => {
        img.onload = () => resolve(coverUrl);
        img.onerror = () => reject(new Error('图片加载失败'));
        img.src = coverUrl;
      });
      
      await loadPromise;
      return coverUrl;
    } catch (error) {
      console.warn('直接加载图片失败:', error.message);
      if (!fallbackToDefault) {
        throw error;
      }
    }
  }

  // 使用云函数代理
  try {
    const app = window.tcb.init({
      env: 'podcast-tool-4gp3wuuv7c2e4074'
    });
    
    await app.auth().signInAnonymously();
    
    const result = await app.callFunction({
      name: 'image-proxy',
      data: {
        url: coverUrl,
        width,
        height,
        quality
      }
    });

    if (result.result.success) {
      // 如果返回的是base64数据，转换为data URL
      if (result.result.data && !result.result.data.startsWith('http')) {
        const contentType = result.result.contentType || 'image/jpeg';
        return `data:${contentType};base64,${result.result.data}`;
      }
      return result.result.data;
    } else {
      throw new Error(result.result.error || '图片代理失败');
    }
  } catch (error) {
    console.warn('图片代理失败:', error.message);
    
    if (fallbackToDefault) {
      return getDefaultCoverSvg(width, height);
    }
    throw error;
  }
}

/**
 * 获取默认封面SVG
 */
export function getDefaultCoverSvg(width = 200, height = 200) {
  return `data:image/svg+xml;base64,${btoa(`<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${width}" height="${height}" fill="#f0f0f0"/>
    <circle cx="${width/2}" cy="${height/2}" r="${Math.min(width, height)/5}" fill="#e0e0e0"/>
    <path d="M${width/2-15} ${height/2-20} L${width/2-15} ${height/2+20} L${width/2+25} ${height/2} Z" fill="#999"/>
    <text x="${width/2}" y="${height*0.8}" text-anchor="middle" font-size="${Math.min(width, height)/16}" fill="#666">播客封面</text>
  </svg>`)}`;
}

/**
 * 批量预加载封面图片
 */
export async function preloadPodcastCovers(podcasts, options = {}) {
  const {
    maxConcurrent = 3,
    timeout = 5000
  } = options;

  const covers = [];
  const promises = [];
  
  for (let i = 0; i < podcasts.length; i += maxConcurrent) {
    const batch = podcasts.slice(i, i + maxConcurrent);
    const batchPromises = batch.map(async (podcast, index) => {
      try {
        const cover = await getPodcastCover(podcast, { timeout });
        return {
          index: i + index,
          cover,
          success: true
        };
      } catch (error) {
        console.warn(`预加载封面失败 [${i + index}]:`, error.message);
        return {
          index: i + index,
          cover: getDefaultCoverSvg(),
          success: false,
          error: error.message
        };
      }
    });
    
    promises.push(...batchPromises);
    
    // 等待当前批次完成
    await Promise.all(batchPromises);
  }
  
  return promises;
}

/**
 * 搜索播客
 */
export function searchPodcasts(podcasts, searchTerm) {
  if (!searchTerm || !searchTerm.trim()) {
    return podcasts;
  }
  
  const term = searchTerm.toLowerCase().trim();
  
  return podcasts.filter(podcast => {
    return (
      (podcast.title && typeof podcast.title === 'string' && podcast.title.toLowerCase().includes(term)) ||
      (podcast.author && typeof podcast.author === 'string' && podcast.author.toLowerCase().includes(term)) ||
      (podcast.description && typeof podcast.description === 'string' && podcast.description.toLowerCase().includes(term)) ||
      (podcast.category && typeof podcast.category === 'string' && podcast.category.toLowerCase().includes(term))
    );
  });
}

/**
 * 按订阅数排序
 */
export function sortBySubscribers(podcasts, ascending = false) {
  return [...podcasts].sort((a, b) => {
    const aSubs = parseInt(a.subscribers || '0');
    const bSubs = parseInt(b.subscribers || '0');
    return ascending ? aSubs - bSubs : bSubs - aSubs;
  });
}

/**
 * 按节目数排序
 */
export function sortByEpisodes(podcasts, ascending = false) {
  return [...podcasts].sort((a, b) => {
    const aEps = parseInt(a.episodes || '0');
    const bEps = parseInt(b.episodes || '0');
    return ascending ? aEps - bEps : bEps - aEps;
  });
}

/**
 * 随机推荐播客
 */
export function getRandomPodcasts(podcasts, count = 10) {
  const shuffled = [...podcasts].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

/**
 * 按分类筛选播客
 */
export function filterByCategory(podcasts, category) {
  if (!category || category === 'all') {
    return podcasts;
  }
  return podcasts.filter(podcast => 
    podcast.category && podcast.category.toLowerCase() === category.toLowerCase()
  );
}

/**
 * 获取所有分类
 */
export function getAllCategories(podcasts) {
  const categories = new Set();
  podcasts.forEach(podcast => {
    if (podcast.category) {
      categories.add(podcast.category);
    }
  });
  return Array.from(categories).sort();
}