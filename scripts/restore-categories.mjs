import cloudbase from '@cloudbase/node-sdk';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 初始化 cloudbase
const app = cloudbase.init({
  env: 'cloud1-3gornfylb461f68d',
  secretId: 'AKIDiJhsqeFdrsgR0LTO9k8JH5g5HI6h6HG1',
  secretKey: 'bzCD0bz96qMirmU0LTPBk6HG2au1yhT7'
});
const db = app.database();

async function restoreCategories() {
  try {
    // 读取静态文件数据
    const staticDataPath = path.join(__dirname, '../public/podcast_data.json');
    
    console.log('正在读取静态文件:', staticDataPath);
    
    if (!fs.existsSync(staticDataPath)) {
      console.error('静态文件不存在:', staticDataPath);
      return;
    }
    
    const staticData = JSON.parse(fs.readFileSync(staticDataPath, 'utf8'));
    
    console.log(`读取到静态数据 ${staticData.length} 条`);
    
    let updateCount = 0;
    let skipCount = 0;
    let errorCount = 0;
    
    // 云开发在服务端环境下不需要登录
    console.log('开始连接云开发数据库...');
    
    // 批量处理数据
    for (let i = 0; i < staticData.length; i++) {
      const item = staticData[i];
      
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
            
            console.log(`[${i+1}/${staticData.length}] 更新 ${item.album_name}: "${existing.category}" -> "${item.category}"`);
            updateCount++;
          } else {
            skipCount++;
            if (i % 100 === 0) {
              console.log(`[${i+1}/${staticData.length}] 处理中... (已跳过 ${skipCount} 条)`);
            }
          }
        } else {
          console.log(`[${i+1}/${staticData.length}] 数据库中未找到: ${item.album_id}`);
          skipCount++;
        }
      } catch (error) {
        console.error(`处理 ${item.album_id} 时出错:`, error.message);
        errorCount++;
      }
    }
    
    console.log(`\n复原完成:`);
    console.log(`- 更新记录: ${updateCount} 条`);
    console.log(`- 跳过记录: ${skipCount} 条`);
    console.log(`- 错误记录: ${errorCount} 条`);
    
  } catch (error) {
    console.error('复原失败:', error);
  }
}

// 执行复原
restoreCategories().then(() => {
  console.log('脚本执行完成');
  process.exit(0);
}).catch(error => {
  console.error('脚本执行失败:', error);
  process.exit(1);
});