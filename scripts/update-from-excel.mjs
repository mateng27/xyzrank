import cloudbase from '@cloudbase/node-sdk';
import XLSX from 'xlsx';
import path from 'path';

// 使用提供的认证信息
const app = cloudbase.init({
  env: 'cloud1-3gornfylb461f68d',
  secretId: 'AKIDiJhsqeFdrsgR0LTO9k8JH5g5HI6h6HG1',
  secretKey: 'bzCD0bz96qMirmU0LTPBk6HG2au1yhT7'
});

const db = app.database();

async function updateFromExcel() {
  try {
    console.log('📖 正在读取Excel文件...');
    const excelPath = path.join(process.cwd(), '小宇宙全量专辑.xlsx');
    
    // 读取Excel文件
    const workbook = XLSX.readFile(excelPath);
    const sheetName = workbook.SheetNames[0]; // 使用第一个工作表
    const worksheet = workbook.Sheets[sheetName];
    
    // 转换为JSON数据
    const excelData = XLSX.utils.sheet_to_json(worksheet);
    
    console.log(`📊 读取到Excel数据 ${excelData.length} 条`);
    console.log('📋 Excel数据字段:', Object.keys(excelData[0] || {}));
    
    // 显示前几条数据的示例
    if (excelData.length > 0) {
      console.log('📝 数据示例:');
      console.log(JSON.stringify(excelData.slice(0, 2), null, 2));
    }
    
    // 创建Excel数据的索引，用于快速查找
    const excelDataMap = new Map();
    excelData.forEach(item => {
      // 根据Excel文件的实际字段名进行匹配
      // 常见的字段名可能是：专辑ID、专辑名称、分类、链接等
      const possibleIdFields = ['专辑ID', 'album_id', 'id', 'ID'];
      const possibleNameFields = ['专辑名称', '节目名称', 'album_name', 'name', '名称'];
      const possibleCategoryFields = ['分类', 'category', '类别'];
      const possibleUrlFields = ['链接', 'url', 'link_url', 'link'];
      
      let albumId = null;
      let albumName = null;
      let category = null;
      let linkUrl = null;
      
      // 查找ID字段
      for (const field of possibleIdFields) {
        if (item[field]) {
          albumId = item[field];
          break;
        }
      }
      
      // 查找名称字段
      for (const field of possibleNameFields) {
        if (item[field]) {
          albumName = item[field];
          break;
        }
      }
      
      // 查找分类字段
      for (const field of possibleCategoryFields) {
        if (item[field]) {
          category = item[field];
          break;
        }
      }
      
      // 查找链接字段
      for (const field of possibleUrlFields) {
        if (item[field]) {
          linkUrl = item[field];
          break;
        }
      }
      
      // 创建索引
      if (albumId) {
        excelDataMap.set(`id_${albumId}`, { ...item, albumId, albumName, category, linkUrl });
      }
      if (albumName) {
        excelDataMap.set(`name_${albumName.toString().trim()}`, { ...item, albumId, albumName, category, linkUrl });
      }
      if (linkUrl) {
        excelDataMap.set(`url_${linkUrl}`, { ...item, albumId, albumName, category, linkUrl });
      }
    });
    
    console.log(`🗂️ 创建了 ${excelDataMap.size} 个索引条目`);
    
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
            matchedItem = excelDataMap.get(`id_${record.album_id}`);
          }
          
          if (!matchedItem && record.album_name) {
            matchedItem = excelDataMap.get(`name_${record.album_name.toString().trim()}`);
          }
          
          if (!matchedItem && record.link_url) {
            matchedItem = excelDataMap.get(`url_${record.link_url}`);
          }
          
          if (matchedItem) {
            matchedCount++;
            
            // 如果Excel中有具体分类（不是"播客"），则更新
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
updateFromExcel();