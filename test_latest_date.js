// 测试脚本：查询数据库中最新的get_time
import cloudbase from '@cloudbase/node-sdk';

// 初始化云开发
const app = cloudbase.init({
  env: 'cloud1-3gornfylb461f68d',
  secretId: process.env.CLOUDBASE_SECRET_ID || 'your_secret_id',
  secretKey: process.env.CLOUDBASE_SECRET_KEY || 'your_secret_key'
});

// 查询数据库
async function testLatestDate() {
  try {
    console.log('开始查询数据库...');
    
    // 查询数据库
    const db = app.database();
    
    // 方法1：使用orderBy查询
    console.log('方法1：使用orderBy查询最新记录');
    const result1 = await db.collection('podcast_data')
      .orderBy('get_time', 'desc')
      .limit(10)
      .get();
    
    if (result1.data && result1.data.length > 0) {
      console.log('查询结果（前10条）:');
      result1.data.forEach((record, index) => {
        console.log(`[${index+1}] ${record.album_name || '未知播客'}: ${record.get_time}`);
      });
    } else {
      console.log('未查询到记录');
    }
    
    // 方法2：获取所有记录并在内存中排序
    console.log('\n方法2：获取所有记录并在内存中排序');
    const result2 = await db.collection('podcast_data').get();
    
    if (result2.data && result2.data.length > 0) {
      console.log(`共查询到 ${result2.data.length} 条记录`);
      
      // 按get_time排序
      const sorted = result2.data
        .filter(item => item.get_time) // 过滤掉没有get_time的记录
        .sort((a, b) => {
          try {
            const dateA = new Date(a.get_time.replace(/-/g, '/'));
            const dateB = new Date(b.get_time.replace(/-/g, '/'));
            return dateB - dateA; // 降序排序
          } catch (e) {
            return 0;
          }
        });
      
      console.log('排序后的前10条记录:');
      sorted.slice(0, 10).forEach((record, index) => {
        console.log(`[${index+1}] ${record.album_name || '未知播客'}: ${record.get_time}`);
      });
      
      // 统计每个日期的记录数量
      const dateCounts = {};
      sorted.forEach(record => {
        const date = record.get_time.split(' ')[0]; // 只取日期部分
        dateCounts[date] = (dateCounts[date] || 0) + 1;
      });
      
      console.log('\n各日期的记录数量:');
      Object.entries(dateCounts)
        .sort((a, b) => new Date(b[0]) - new Date(a[0])) // 按日期降序排序
        .slice(0, 10) // 只显示前10个日期
        .forEach(([date, count]) => {
          console.log(`${date}: ${count}条记录`);
        });
    } else {
      console.log('未查询到记录');
    }
    
  } catch (error) {
    console.error('测试失败:', error);
  }
}

// 执行测试
testLatestDate();