const cloudbase = require('@cloudbase/node-sdk');

// 初始化云开发
const app = cloudbase.init({
  env: 'podcast-tool-4gp3wuuv7c2e4074'
});

const db = app.database();

// 解析订阅数
function parseCount(str) {
  if (!str) return 0;
  if (typeof str === 'number') return str;
  if (str.includes('万')) {
    return parseFloat(str) * 10000;
  }
  return parseFloat(str.replace(/,/g, '')) || 0;
}

// 映射播客字段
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

// 获取播客数据
async function getPodcastsData() {
  try {
    const collection = db.collection('podcast_data');
    
    // 先获取总数
    const countResult = await collection.count();
    const total = countResult.total;
    
    if (total === 0) {
      return [];
    }
    
    // 分批次查询所有数据
    const batchSize = 1000;
    const batchCount = Math.ceil(total / batchSize);
    let allData = [];
    
    for (let i = 0; i < batchCount; i++) {
      const res = await collection
        .skip(i * batchSize)
        .limit(batchSize)
        .get();
      
      allData = allData.concat(res.data);
    }
    
    // 对数据进行处理，按album_id分组，只保留每个播客的最新数据
    const podcastMap = new Map();
    
    allData.forEach(item => {
      if (!item.album_id) return;
      
      let getTime;
      try {
        getTime = item.get_time ? new Date(item.get_time) : new Date(0);
      } catch (e) {
        getTime = new Date(0);
      }
      
      if (!podcastMap.has(item.album_id) || 
          getTime > (podcastMap.get(item.album_id).get_time ? new Date(podcastMap.get(item.album_id).get_time) : new Date(0))) {
        podcastMap.set(item.album_id, item);
      }
    });
    
    return Array.from(podcastMap.values()).map(mapPodcastFields);
  } catch (error) {
    console.error('获取播客数据失败:', error);
    throw error;
  }
}

// 云函数入口
exports.main = async (event, context) => {
  try {
    const { search = '', sort = 'subscribeCount', order = 'desc', category = '', page = 1, pageSize = 12 } = event;
    
    console.log('[云函数] 开始搜索播客，参数:', { search, sort, order, category, page, pageSize });
    
    let list = await getPodcastsData();
    console.log('[云函数] 获取到播客数据:', list.length, '条');
    
    // 搜索过滤
    if (search && search.trim()) {
      const s = search.trim().toLowerCase();
      console.log('[云函数] 执行搜索，关键词:', s);
      
      const originalCount = list.length;
      list = list.filter(p => {
        const titleMatch = p.title && typeof p.title === 'string' && p.title.toLowerCase().includes(s);
        const hostMatch = p.host && typeof p.host === 'string' && p.host.toLowerCase().includes(s);
        const descMatch = p.description && typeof p.description === 'string' && p.description.toLowerCase().includes(s);
        return titleMatch || hostMatch || descMatch;
      });
      
      console.log('[云函数] 搜索结果:', list.length, '条 (原始:', originalCount, '条)');
    }
    
    // 分类过滤
    if (category && category.trim()) {
      const cat = category.trim().toLowerCase();
      console.log('[云函数] 执行分类过滤:', cat);
      const originalCount = list.length;
      list = list.filter(p => p.category && p.category.toLowerCase().includes(cat));
      console.log('[云函数] 分类过滤结果:', list.length, '条 (过滤前:', originalCount, '条)');
    }
    
    // 排序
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
    
    console.log('[云函数] 最终结果: 总数', total, '条，当前页', pageList.length, '条');
    
    return {
      success: true,
      data: pageList,
      total,
      page,
      pageSize
    };
    
  } catch (error) {
    console.error('[云函数] 执行失败:', error);
    return {
      success: false,
      error: error.message,
      data: [],
      total: 0
    };
  }
};