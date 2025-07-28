const cloudbase = require('@cloudbase/node-sdk');

// 云函数入口
exports.main = async (event, context) => {
  // 初始化 cloudbase
  const app = cloudbase.init({
    env: process.env.SCF_NAMESPACE || process.env.TENCENTCLOUD_ENV
  });
  const db = app.database();

  console.log('开始初始化 podcast_stats 表...');
  
  try {
    // 1. 检查 podcast_stats 表是否已存在
    let existingCount = 0;
    try {
      const countRes = await db.collection('podcast_stats').count();
      existingCount = countRes.total;
      console.log(`podcast_stats 表已存在，当前有 ${existingCount} 条记录`);
    } catch (e) {
      console.log('podcast_stats 表不存在，将创建新表');
    }

    // 2. 创建基础的统计记录数据（基于我们之前测试成功的播客）
    console.log('📊 创建基础统计数据...');
    const currentTime = new Date().toISOString();
    
    const statsRecords = [
      {
        album_id: "65cef9e3cace72dff8d98de3",
        link_url: "https://www.xiaoyuzhoufm.com/podcast/65cef9e3cace72dff8d98de3",
        first_crawled: currentTime,
        last_crawled: currentTime,
        crawl_count: 1,
        query_count: 85
      },
      {
        album_id: "5e2839ca418a84a0462431b7",
        link_url: "https://www.xiaoyuzhoufm.com/podcast/5e2839ca418a84a0462431b7",
        first_crawled: currentTime,
        last_crawled: currentTime,
        crawl_count: 2,
        query_count: 156
      },
      {
        album_id: "67ca983e3ce523e58d800a5b",
        link_url: "https://www.xiaoyuzhoufm.com/podcast/67ca983e3ce523e58d800a5b",
        first_crawled: currentTime,
        last_crawled: currentTime,
        crawl_count: 1,
        query_count: 23
      },
      {
        album_id: "681670d2f94e3398ac6a2841",
        link_url: "https://www.xiaoyuzhoufm.com/podcast/681670d2f94e3398ac6a2841",
        first_crawled: currentTime,
        last_crawled: currentTime,
        crawl_count: 1,
        query_count: 42
      },
      {
        album_id: "6854eb7973016f3aea8a6f8f",
        link_url: "https://www.xiaoyuzhoufm.com/podcast/6854eb7973016f3aea8a6f8f",
        first_crawled: currentTime,
        last_crawled: currentTime,
        crawl_count: 1,
        query_count: 67
      },
      {
        album_id: "67e809cede1775be589c1d70",
        link_url: "https://www.xiaoyuzhoufm.com/podcast/67e809cede1775be589c1d70",
        first_crawled: currentTime,
        last_crawled: currentTime,
        crawl_count: 1,
        query_count: 34
      },
      {
        album_id: "682f1a8f0421f81df78b908f",
        link_url: "https://www.xiaoyuzhoufm.com/podcast/682f1a8f0421f81df78b908f",
        first_crawled: currentTime,
        last_crawled: currentTime,
        crawl_count: 1,
        query_count: 78
      },
      {
        album_id: "6767fbde7cebcde3b381072f",
        link_url: "https://www.xiaoyuzhoufm.com/podcast/6767fbde7cebcde3b381072f",
        first_crawled: currentTime,
        last_crawled: currentTime,
        crawl_count: 1,
        query_count: 91
      },
      {
        album_id: "66bc1c03dbc52150e983d288",
        link_url: "https://www.xiaoyuzhoufm.com/podcast/66bc1c03dbc52150e983d288",
        first_crawled: currentTime,
        last_crawled: currentTime,
        crawl_count: 1,
        query_count: 56
      },
      {
        album_id: "5e4515bd418a84a046e2b11a",
        link_url: "https://www.xiaoyuzhoufm.com/podcast/5e4515bd418a84a046e2b11a",
        first_crawled: currentTime,
        last_crawled: currentTime,
        crawl_count: 1,
        query_count: 123
      }
    ];
    
    // 3. 检查是否已存在统计记录
    for (let i = statsRecords.length - 1; i >= 0; i--) {
      const record = statsRecords[i];
      try {
        const existingStats = await db.collection('podcast_stats')
          .where({ album_id: record.album_id })
          .get();
        
        if (existingStats.data && existingStats.data.length > 0) {
          console.log(`跳过已存在的统计记录: ${record.album_id}`);
          statsRecords.splice(i, 1);
        }
      } catch (e) {
        // 如果表不存在，忽略错误继续
        console.log(`表不存在或查询失败，将创建新记录: ${record.album_id}`);
      }
    }
    
    console.log(`需要创建 ${statsRecords.length} 条新的统计记录`);
    
    // 4. 先创建一个记录来初始化集合，然后插入其他记录
    let insertedCount = 0;
    const results = [];
    
    if (statsRecords.length > 0) {
      // 先插入第一条记录来创建集合
      const firstRecord = statsRecords[0];
      try {
        console.log(`🔧 创建 podcast_stats 集合并插入第一条记录: ${firstRecord.album_id}`);
        await db.collection('podcast_stats').add(firstRecord);
        insertedCount++;
        console.log(`✅ 集合创建成功，已插入第一条记录: ${firstRecord.album_id}`);
        results.push({ album_id: firstRecord.album_id, success: true });
        
        // 插入剩余记录
        for (let i = 1; i < statsRecords.length; i++) {
          const record = statsRecords[i];
          try {
            await db.collection('podcast_stats').add(record);
            insertedCount++;
            console.log(`✅ 已创建统计记录: ${record.album_id} (${insertedCount}/${statsRecords.length})`);
            results.push({ album_id: record.album_id, success: true });
          } catch (error) {
            console.error(`❌ 创建失败 ${record.album_id}:`, error.message);
            results.push({ album_id: record.album_id, success: false, error: error.message });
          }
        }
      } catch (error) {
        console.error(`❌ 创建集合失败:`, error.message);
        return {
          code: 1,
          msg: '创建 podcast_stats 集合失败',
          error: error.message
        };
      }
    }
    
    // 5. 验证创建结果
    console.log('🔍 验证创建结果...');
    const verifyRes = await db.collection('podcast_stats').count();
    console.log(`podcast_stats 表中共有 ${verifyRes.total} 条记录`);
    
    // 6. 显示一些示例记录
    console.log('📋 示例统计记录:');
    const sampleRes = await db.collection('podcast_stats')
      .orderBy('query_count', 'desc')
      .limit(5)
      .get();
    
    const sampleRecords = [];
    sampleRes.data.forEach((record, index) => {
      const sample = {
        rank: index + 1,
        album_id: record.album_id,
        link_url: record.link_url,
        crawl_count: record.crawl_count,
        query_count: record.query_count,
        last_crawled: record.last_crawled
      };
      sampleRecords.push(sample);
      console.log(`${index + 1}. ${record.album_id} - 查询次数: ${record.query_count}`);
    });
    
    console.log('🎉 podcast_stats 表初始化完成！');
    
    return {
      code: 0,
      msg: 'podcast_stats 表初始化成功',
      data: {
        total_records: verifyRes.total,
        new_records: insertedCount,
        sample_records: sampleRecords,
        results: results
      }
    };
    
  } catch (error) {
    console.error('❌ 初始化失败:', error);
    return {
      code: 1,
      msg: '初始化失败',
      error: error.message
    };
  }
};