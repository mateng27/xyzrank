const cloudbase = require('@cloudbase/node-sdk');
const fs = require('fs');
const path = require('path');

// 配置环境ID
const ENV_ID = 'cloud1-3gornfylb461f68d';

// 初始化 cloudbase
const app = cloudbase.init({ 
  env: ENV_ID, 
  secretId: 'AKIDiJhsqeFdrsgR0LTO9k8JH5g5HI6h6HG1', 
  secretKey: 'bzCD0bz96qMirmU0LTPBk6HG2au1yhT7' 
});
const db = app.database();

async function exportLatestData() {
  try {
    console.log('开始导出最新播客数据...');
    
    // 1. 获取所有播客数据
    const batchSize = 1000; // 每批次查询的数量
    let allPodcastData = [];
    let hasMore = true;
    let skip = 0;
    
    while (hasMore) {
      console.log(`正在查询第 ${skip/batchSize + 1} 批数据...`);
      const podcastRes = await db.collection('podcast_data')
        .skip(skip)
        .limit(batchSize)
        .get();
      
      if (podcastRes.data.length > 0) {
        allPodcastData = allPodcastData.concat(podcastRes.data);
        skip += batchSize;
      } else {
        hasMore = false;
      }
    }
    
    console.log(`获取到 ${allPodcastData.length} 条原始播客数据`);
    
    // 2. 数据去重，按album_id分组，保留每个播客的最新数据和分类信息
    const podcastMap = new Map();
    const categoryMap = new Map(); // 存储每个播客的分类信息
    
    // 先收集所有播客的分类信息
    allPodcastData.forEach(item => {
      if (!item.album_id) return;
      
      // 如果有分类信息，记录下来
      if (item.category && item.category.trim()) {
        categoryMap.set(item.album_id, item.category);
      }
    });
    
    // 按album_id分组，找出每个播客的所有记录
    const podcastGroups = {};
    allPodcastData.forEach(item => {
      if (!item.album_id) return;
      
      if (!podcastGroups[item.album_id]) {
        podcastGroups[item.album_id] = [];
      }
      podcastGroups[item.album_id].push(item);
    });
    
    // 对每个播客的记录进行处理
    Object.keys(podcastGroups).forEach(albumId => {
      const records = podcastGroups[albumId];
      
      // 按时间排序，最新的在前面
      records.sort((a, b) => {
        // 标准化日期格式，确保正确比较
        let timeA, timeB;
        
        try {
          // 尝试多种格式解析日期
          if (a.get_time) {
            if (a.get_time.includes('T')) {
              // ISO格式: 2025-07-26T00:55:55.191Z
              timeA = new Date(a.get_time);
            } else if (a.get_time.includes('-')) {
              // 标准日期格式: 2025-07-15 23:05
              timeA = new Date(a.get_time.replace(/-/g, '/'));
            } else if (a.get_time.includes('/')) {
              // 斜杠日期格式: 2025/7/15 23:05
              timeA = new Date(a.get_time);
            } else {
              // 其他格式，尝试直接解析
              timeA = new Date(a.get_time);
            }
          } else {
            timeA = new Date(0);
          }
        } catch (e) {
          console.warn('无法解析日期A:', a.get_time);
          timeA = new Date(0);
        }
        
        try {
          // 对B执行相同的逻辑
          if (b.get_time) {
            if (b.get_time.includes('T')) {
              timeB = new Date(b.get_time);
            } else if (b.get_time.includes('-')) {
              timeB = new Date(b.get_time.replace(/-/g, '/'));
            } else if (b.get_time.includes('/')) {
              timeB = new Date(b.get_time);
            } else {
              timeB = new Date(b.get_time);
            }
          } else {
            timeB = new Date(0);
          }
        } catch (e) {
          console.warn('无法解析日期B:', b.get_time);
          timeB = new Date(0);
        }
        
        // 如果是侦缉探查录，打印日期比较结果
        if (a.album_name && a.album_name.includes('侦缉探查录')) {
          console.log(`比较日期: ${a.get_time} (${timeA}) vs ${b.get_time} (${timeB}), 结果: ${timeB - timeA}`);
        }
        
        return timeB - timeA;
      });
      
      // 获取最新的记录作为基础
      const latestRecord = {...records[0]};
      
      // 确保分类信息不丢失
      if ((!latestRecord.category || latestRecord.category.trim() === '') && categoryMap.has(albumId)) {
        latestRecord.category = categoryMap.get(albumId);
      }
      
      // 检查是否有"侦缉探查录"这个特殊播客
      if (latestRecord.album_name && latestRecord.album_name.includes('侦缉探查录')) {
        console.log('找到侦缉探查录播客，ID:', albumId);
        console.log('记录数量:', records.length);
        records.forEach((r, i) => {
          console.log(`记录 ${i+1}:`, 
            '时间:', r.get_time, 
            '订阅数:', r.subscribe_count, 
            '分类:', r.category);
        });
        console.log('选择的记录:', 
          '时间:', latestRecord.get_time, 
          '订阅数:', latestRecord.subscribe_count, 
          '分类:', latestRecord.category);
      }
      
      // 保存处理后的记录
      podcastMap.set(albumId, latestRecord);
    });
    
    // 将Map转换回数组
    const uniquePodcastData = Array.from(podcastMap.values());
    console.log(`去重后的播客节目数量: ${uniquePodcastData.length}`);
    
    // 3. 确保public目录存在
    const publicDir = path.join(__dirname, 'public');
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }
    
    // 4. 写入JSON文件
    const jsonPath = path.join(publicDir, 'podcast_data.json');
    fs.writeFileSync(jsonPath, JSON.stringify(uniquePodcastData, null, 2), 'utf-8');
    console.log(`播客数据已导出到: ${jsonPath}`);
    
    // 4. 尝试导出音频数据（如果存在）
    try {
      const audioRes = await db.collection('audio_data').get();
      if (audioRes.data && audioRes.data.length > 0) {
        const audioJsonPath = path.join(publicDir, 'audio_data.json');
        fs.writeFileSync(audioJsonPath, JSON.stringify(audioRes.data, null, 2), 'utf-8');
        console.log(`音频数据已导出到: ${audioJsonPath}`);
      }
    } catch (e) {
      console.log('音频数据集合不存在或为空，跳过导出');
    }
    
    // 5. 生成统计信息
    const stats = {
      totalPodcasts: uniquePodcastData.length,
      lastUpdate: new Date().toISOString(),
      categories: [...new Set(uniquePodcastData.map(p => p.category).filter(Boolean))]
    };
    
    const statsPath = path.join(publicDir, 'stats.json');
    fs.writeFileSync(statsPath, JSON.stringify(stats, null, 2), 'utf-8');
    console.log(`统计信息已导出到: ${statsPath}`);
    
    console.log('数据导出完成！');
    console.log(`- 播客总数: ${stats.totalPodcasts}`);
    console.log(`- 分类数量: ${stats.categories.length}`);
    console.log(`- 导出时间: ${stats.lastUpdate}`);
    
  } catch (error) {
    console.error('导出数据失败:', error);
    process.exit(1);
  }
}

// 执行导出
exportLatestData();