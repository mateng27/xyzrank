import cloudbase from '@cloudbase/node-sdk';

// 使用提供的认证信息
const app = cloudbase.init({
  env: 'cloud1-3gornfylb461f68d',
  secretId: 'AKIDiJhsqeFdrsgR0LTO9k8JH5g5HI6h6HG1',
  secretKey: 'bzCD0bz96qMirmU0LTPBk6HG2au1yhT7'
});

const db = app.database();

async function cleanAllCategories() {
  try {
    console.log('🔍 查找所有分类为"ALL"的记录...');
    
    // 查找所有分类为"ALL"的记录
    const allRecords = await db.collection('podcast_data')
      .where({ category: 'ALL' })
      .get();
    
    console.log(`📊 找到 ${allRecords.data.length} 条分类为"ALL"的记录`);
    
    if (allRecords.data.length === 0) {
      console.log('✅ 没有需要清理的"ALL"分类记录');
      return;
    }
    
    let updatedCount = 0;
    
    // 批量处理，每次处理20条
    const batchSize = 20;
    for (let i = 0; i < allRecords.data.length; i += batchSize) {
      const batch = allRecords.data.slice(i, i + batchSize);
      
      console.log(`处理第 ${i + 1} - ${Math.min(i + batchSize, allRecords.data.length)} 条记录...`);
      
      await Promise.all(batch.map(async (record) => {
        try {
          // 将"ALL"分类改为默认的"播客"
          await db.collection('podcast_data')
            .where({ album_id: record.album_id })
            .update({ category: '播客' });
          
          console.log(`✅ 清理: ${record.album_name} - "ALL" -> "播客"`);
          updatedCount++;
        } catch (error) {
          console.error(`❌ 处理 ${record.album_id} 时出错: ${error.message}`);
        }
      }));
      
      // 每处理一批后稍作延迟
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    console.log(`\n🎉 清理完成!`);
    console.log(`📊 统计信息:`);
    console.log(`   - 清理记录: ${updatedCount} 条`);
    console.log(`   - 所有"ALL"分类已改为"播客"`);
    
  } catch (error) {
    console.error('❌ 清理失败:', error);
  }
}

// 运行清理脚本
cleanAllCategories();