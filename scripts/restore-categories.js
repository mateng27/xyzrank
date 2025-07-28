const cloudbase = require('@cloudbase/node-sdk');
const fs = require('fs');
const path = require('path');

// 初始化 cloudbase
const app = cloudbase.init({
  env: 'podcast-tool-4gp3wuuv7c2e4074' // 替换为你的环境ID
});
const db = app.database();

async function restoreCategories() {
  try {
    // 读取静态文件数据
    const staticDataPath = path.join(__dirname, '../public/podcast_data.json');
    const staticData = JSON.parse(fs.readFileSync(staticDataPath, 'utf8'));
    
    console.log(`读取到静态数据 ${staticData.length} 条`);
    
    let updateCount = 0;
    let skipCount = 0;
    
    // 批量处理数据
    for (const item of staticData) {
      try {
        // 查找数据库中对应的记录
        const existingRes = await db.collection('podcast_data')
          .where({ album_id: item.album_id })
          .get();
        
        if (existingRes.data && existingRes.data.length > 0) {
          const existing = existingRes.data[0];
          
          // 如果静态文件中的分类不是默认值"播客"，且与数据库中的不同
          if (item.category && item.category !== '播客' && item.category !== existing.category) {
            await db.collection('podcast_data')
              .where({ album_id: item.album_id })
              .update({ category: item.category });
            
            console.log(`更新 ${item.album_name}: "${existing.category}" -> "${item.category}"`);
            updateCount++;
          } else {
            skipCount++;
          }
        }
      } catch (error) {
        console.error(`处理 ${item.album_id} 时出错:`, error.message);
      }
    }
    
    console.log(`\n复原完成:`);
    console.log(`- 更新记录: ${updateCount} 条`);
    console.log(`- 跳过记录: ${skipCount} 条`);
    
  } catch (error) {
    console.error('复原失败:', error);
  }
}

// 执行复原
restoreCategories();