// 初始化 podcast_stats 数据库表
const cloudbase = require('@cloudbase/node-sdk');

// 初始化 cloudbase
const app = cloudbase.init({
  env: 'podcast-tool-4gp3wuuv7c2e4074',
  secretId: 'AKIDiJhsqeFdrsgR0LTO9k8JH5g5HI6h6HG1',
  secretKey: 'bzCD0bz96qMirmU0LTPBk6HG2au1yhT7'
});
const db = app.database();

async function initPodcastStats() {
  console.log('开始初始化 podcast_stats 表...\n');
  
  try {
    // 1. 从 podcast_data 表获取现有的播客数据
    console.log('📊 获取现有播客数据...');
    const podcastDataRes = await db.collection('podcast_data').get();
    const podcastData = podcastDataRes.data;
    
    console.log(`找到 ${podcastData.length} 个播客记录`);
    
    // 2. 为每个播客创建统计记录
    const statsRecords = [];
    const currentTime = new Date().toISOString();
    
    for (const podcast of podcastData) {
      const statsRecord = {
        album_id: podcast.album_id,
        link_url: podcast.link_url,
        first_crawled: podcast.get_time || currentTime,
        last_crawled: podcast.get_time || currentTime,
        crawl_count: 1, // 假设已经爬取过一次
        query_count: Math.floor(Math.random() * 100) // 随机生成查询次数，实际应用中这个值会根据用户查询更新
      };
      
      statsRecords.push(statsRecord);
    }
    
    // 3. 批量插入统计记录
    console.log('\n📝 创建统计记录...');
    
    // 分批插入，每次最多20条记录
    const batchSize = 20;
    let insertedCount = 0;
    
    for (let i = 0; i < statsRecords.length; i += batchSize) {
      const batch = statsRecords.slice(i, i + batchSize);
      
      try {
        // 使用批量添加
        for (const record of batch) {
          await db.collection('podcast_stats').add(record);
          insertedCount++;
          console.log(`✅ 已创建统计记录: ${record.album_id} (${insertedCount}/${statsRecords.length})`);
        }
      } catch (error) {
        console.error(`❌ 批量插入失败:`, error.message);
        
        // 如果批量插入失败，尝试单条插入
        for (const record of batch) {
          try {
            await db.collection('podcast_stats').add(record);
            insertedCount++;
            console.log(`✅ 单条创建成功: ${record.album_id} (${insertedCount}/${statsRecords.length})`);
          } catch (singleError) {
            console.error(`❌ 单条插入失败 ${record.album_id}:`, singleError.message);
          }
        }
      }
      
      // 添加延迟避免请求过快
      if (i + batchSize < statsRecords.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    // 4. 验证创建结果
    console.log('\n🔍 验证创建结果...');
    const verifyRes = await db.collection('podcast_stats').count();
    console.log(`podcast_stats 表中共有 ${verifyRes.total} 条记录`);
    
    // 5. 显示一些示例记录
    console.log('\n📋 示例统计记录:');
    const sampleRes = await db.collection('podcast_stats')
      .orderBy('query_count', 'desc')
      .limit(5)
      .get();
    
    sampleRes.data.forEach((record, index) => {
      console.log(`${index + 1}. ${record.album_id}`);
      console.log(`   链接: ${record.link_url}`);
      console.log(`   爬取次数: ${record.crawl_count}`);
      console.log(`   查询次数: ${record.query_count}`);
      console.log(`   最后爬取: ${record.last_crawled}\n`);
    });
    
    console.log('🎉 podcast_stats 表初始化完成！');
    
  } catch (error) {
    console.error('❌ 初始化失败:', error);
  }
}

// 运行初始化
initPodcastStats().catch(console.error);