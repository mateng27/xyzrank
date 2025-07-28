const cloudbase = require('@cloudbase/node-sdk');

// 云函数入口
exports.main = async (event, context) => {
  // 初始化 cloudbase
  const app = cloudbase.init({
    env: process.env.SCF_NAMESPACE || process.env.TENCENTCLOUD_ENV
  });
  const db = app.database();

  console.log('开始初始化所有数据库集合...');
  
  const collections = [
    'podcast_data',
    'audio_data',
    'podcast_stats',
    'podcast_categories'
  ];
  
  const results = {};
  
  for (const collection of collections) {
    try {
      console.log(`正在创建集合: ${collection}`);
      
      // 创建一个临时记录来初始化集合
      const tempRecord = {
        _id: `temp_init_${Date.now()}`,
        created_at: new Date().toISOString(),
        is_temp: true,
        description: `临时记录，用于初始化 ${collection} 集合`
      };
      
      // 添加临时记录来创建集合
      await db.collection(collection).add(tempRecord);
      console.log(`✅ 成功创建集合: ${collection}`);
      
      // 删除临时记录
      await db.collection(collection).doc(tempRecord._id).remove();
      console.log(`✅ 已删除临时记录: ${tempRecord._id}`);
      
      results[collection] = {
        success: true,
        message: '集合创建成功'
      };
    } catch (error) {
      console.error(`❌ 创建集合 ${collection} 失败:`, error);
      results[collection] = {
        success: false,
        error: error.message
      };
    }
  }
  
  // 检查结果
  let allSuccess = true;
  for (const collection in results) {
    if (!results[collection].success) {
      allSuccess = false;
      break;
    }
  }
  
  if (allSuccess) {
    console.log('🎉 所有集合初始化成功！');
    return {
      code: 0,
      msg: '所有集合初始化成功',
      data: results
    };
  } else {
    console.error('❌ 部分集合初始化失败');
    return {
      code: 1,
      msg: '部分集合初始化失败',
      data: results
    };
  }
};