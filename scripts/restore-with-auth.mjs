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

async function restoreCategories() {
  try {
    console.log('正在读取静态文件...');
    const staticFilePath = path.join(process.cwd(), 'public', 'podcast_data.json');
    const staticData = JSON.parse(fs.readFileSync(staticFilePath, 'utf8'));
    
    console.log(`读取到静态数据 ${staticData.length} 条`);
    
    let processedCount = 0;
    let updatedCount = 0;
    
    // 批量处理，每次处理20条
    const batchSize = 20;
    for (let i = 0; i < staticData.length; i += batchSize) {
      const batch = staticData.slice(i, i + batchSize);
      
      console.log(`处理第 ${i + 1} - ${Math.min(i + batchSize, staticData.length)} 条记录...`);
      
      await Promise.all(batch.map(async (item) => {
        try {
          // 查找数据库中对应的记录
          const existingRes = await db.collection('podcast_data')
            .where({ album_id: item.album_id })
            .get();
          
          if (existingRes.data && existingRes.data.length > 0) {
            const existing = existingRes.data[0];
            
            // 只有当静态文件中的分类是具体分类（不是"播客"也不是"ALL"），且与数据库中的不同时才更新
            if (item.category && 
                item.category !== '播客' && 
                item.category !== 'ALL' && 
                item.category !== existing.category) {
              await db.collection('podcast_data')
                .where({ album_id: item.album_id })
                .update({ category: item.category });
              
              console.log(`✅ 更新: ${item.album_name} - "${existing.category}" -> "${item.category}"`);
              updatedCount++;
            }
            // 如果数据库中的分类是"ALL"，但静态文件中是"播客"，则更新为"播客"
            else if (existing.category === 'ALL' && item.category === '播客') {
              await db.collection('podcast_data')
                .where({ album_id: item.album_id })
                .update({ category: '播客' });
              
              console.log(`✅ 修正: ${item.album_name} - "ALL" -> "播客"`);
              updatedCount++;
            }
          }
          
          processedCount++;
        } catch (error) {
          console.error(`❌ 处理 ${item.album_id} 时出错: ${error.message}`);
        }
      }));
      
      // 每处理一批后稍作延迟，避免请求过于频繁
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    console.log(`\n🎉 恢复完成!`);
    console.log(`📊 统计信息:`);
    console.log(`   - 总处理记录: ${processedCount} 条`);
    console.log(`   - 更新记录: ${updatedCount} 条`);
    console.log(`   - 保持不变: ${processedCount - updatedCount} 条`);
    
  } catch (error) {
    console.error('❌ 恢复失败:', error);
  }
}

// 运行恢复脚本
restoreCategories();