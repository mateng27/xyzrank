const cloudbase = require('@cloudbase/node-sdk');
const Papa = require('papaparse');
const fs = require('fs');
const path = require('path');

// 初始化 cloudbase
const app = cloudbase.init({
  env: 'podcast-tool-4gp3wuuv7c2e4074' // 替换为你的环境ID
});
const db = app.database();

function parseCount(str) {
  if (!str) return 0;
  if (typeof str === 'number') return str;
  if (str.includes('万')) {
    return parseFloat(str) * 10000;
  }
  return parseFloat(str.replace(/,/g, '')) || 0;
}

async function importFromCSV(csvFilePath) {
  try {
    // 读取CSV文件
    const csvContent = fs.readFileSync(csvFilePath, 'utf8');
    
    // 解析CSV
    const results = Papa.parse(csvContent, {
      header: true,
      skipEmptyLines: true
    });
    
    console.log(`读取到CSV数据 ${results.data.length} 条`);
    
    let updateCount = 0;
    let addCount = 0;
    
    // 批量处理数据
    for (const row of results.data) {
      try {
        const podcastData = {
          album_id: row.album_id,
          album_name: row.album_name,
          category: row.category || '播客',
          summary: row.summary || '',
          author_name: row.author_name || '',
          subscribe_count: parseCount(row.subscribe_count),
          link_url: row.link_url,
          track_count: parseInt(row.track_count) || 0,
          get_time: row.get_time || new Date().toISOString(),
          update_time: row.update_time || ''
        };
        
        // 检查是否已存在
        const existingRes = await db.collection('podcast_data')
          .where({ album_id: podcastData.album_id })
          .get();
        
        if (existingRes.data && existingRes.data.length > 0) {
          // 更新现有记录，特别是分类
          await db.collection('podcast_data')
            .where({ album_id: podcastData.album_id })
            .update(podcastData);
          
          console.log(`更新: ${podcastData.album_name} - ${podcastData.category}`);
          updateCount++;
        } else {
          // 添加新记录
          await db.collection('podcast_data').add(podcastData);
          console.log(`新增: ${podcastData.album_name} - ${podcastData.category}`);
          addCount++;
        }
        
      } catch (error) {
        console.error(`处理 ${row.album_id} 时出错:`, error.message);
      }
    }
    
    console.log(`\n导入完成:`);
    console.log(`- 更新记录: ${updateCount} 条`);
    console.log(`- 新增记录: ${addCount} 条`);
    
  } catch (error) {
    console.error('导入失败:', error);
  }
}

// 使用方法：
// importFromCSV('./path/to/your/podcast_data.csv');