import cloudbase from '@cloudbase/node-sdk';
import fs from 'fs';
import path from 'path';

// 使用提供的认证信息
const app = cloudbase.init({
  env: 'cloud1-3gornfylb461f68d',
  secretId: 'AKIDiJhsqeFdrsgR0LTO9k8JH5g5HI6h6HG1',
  secretKey: 'bzCD0bz96qMirmU0LTPBk6HG2au1yhT7'
});

const db = app.database();

async function updateFromNewData() {
  try {
    console.log('📖 正在读取新数据文件...');
    const newDataPath = path.join(process.cwd(), 'dist', 'podcast_data.json');
    const newData = JSON.parse(fs.readFileSync(newDataPath, 'utf8'));
    
    console.log(`📊 读取到新数据 ${newData.length} 条`);
    
    // 创建新数据的索引，用于快速查找
    const newDataMap = new Map();
    newData.forEach(item => {
      // 使用多个字段作为匹配键
      if (item.album_id) {
        newDataMap.set(`id_${item.album_id}`, item);
      }
      if (item.album_name) {
        newDataMap.set(`name_${item.album_name.trim()}`, item);
      }
      if (item.link_url) {
        newDataMap.set(`url_${item.link_url}`, item);
      }
    });
    
    console.log('🔍 查找数据库中分类为"播客"的记录...');
    
    // 查找所有分类为"播客"的记录
    const podcastRecords = await db.collection('podcast_data')
      .where({ category: '播客' })
      .get();
    
    console.log(`📊 找到 ${podcastRecords.data.length} 条分类为"播客"的记录`);
    
    if (podcastRecords.data.length === 0) {
      console.log('✅ 没有需要更新的"播客"分类记录');
      return;
    }
    
    let matchedCount = 0;
    let updatedCount = 0;
    
    // 批量处理，每次处理20条
    const batchSize = 20;
    for (let i = 0; i < podcastRecords.data.length; i += batchSize) {
      const batch = podcastRecords.data.slice(i, i + batchSize);
      
      console.log(`处理第 ${i + 1} - ${Math.min(i + batchSize, podcastRecords.data.length)} 条记录...`);
      
      await Promise.all(batch.map(async (record) => {
        try {
          let matchedItem = null;
          
          // 尝试多种匹配方式
          if (record.album_id) {
            matchedItem = newDataMap.get(`id_${record.album_id}`);
          }
          
          if (!matchedItem && record.album_name) {
            matchedItem = newDataMap.get(`name_${record.album_name.trim()}`);
          }
          
          if (!matchedItem && record.link_url) {
            matchedItem = newDataMap.get(`url_${record.link_url}`);
          }
          
          if (matchedItem) {
            matchedCount++;
            
            // 如果新数据中有具体分类（不是"播客"），则更新
            if (matchedItem.category && 
                matchedItem.category !== '播客' && 
                matchedItem.category !== 'ALL' &&
                matchedItem.category !== record.category) {
              
              await db.collection('podcast_data')
                .where({ album_id: record.album_id })
                .update({ category: matchedItem.category });
              
              console.log(`✅ 更新: ${record.album_name} - "播客" -> "${matchedItem.category}"`);
              updatedCount++;
            }
          }
        } catch (error) {
          console.error(`❌ 处理 ${record.album_id} 时出错: ${error.message}`);
        }
      }));
      
      // 每处理一批后稍作延迟
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    console.log(`\n🎉 更新完成!`);
    console.log(`📊 统计信息:`);
    console.log(`   - 总处理记录: ${podcastRecords.data.length} 条`);
    console.log(`   - 匹配成功: ${matchedCount} 条`);
    console.log(`   - 更新记录: ${updatedCount} 条`);
    console.log(`   - 匹配率: ${((matchedCount / podcastRecords.data.length) * 100).toFixed(1)}%`);
    
  } catch (error) {
    console.error('❌ 更新失败:', error);
  }
}

// 运行更新脚本
updateFromNewData();