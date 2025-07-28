// 记录播客链接云函数
const cloud = require('@cloudbase/node-sdk');

// 初始化云开发
const app = cloud.init({
  env: cloud.SYMBOL_CURRENT_ENV
});
const db = app.database();

/**
 * 记录用户提交的播客链接
 * @param {Object} event - 触发事件，包含link参数
 * @param {Object} context - 函数上下文
 */
exports.main = async (event, context) => {
  console.log('收到播客链接提交请求:', event);
  
  // 获取链接参数
  const link = event.link || (event.queryStringParameters && event.queryStringParameters.link);
  
  if (!link) {
    return {
      code: 1,
      msg: '缺少链接参数'
    };
  }
  
  // 验证链接格式
  if (!isValidPodcastLink(link)) {
    return {
      code: 1,
      msg: '无效的小宇宙播客链接'
    };
  }
  
  try {
    // 检查链接是否已存在
    const existRes = await db.collection('podcast_urls')
      .where({ url: link })
      .get();
    
    if (existRes.data && existRes.data.length > 0) {
      console.log('链接已存在:', link);
      return {
        code: 2,
        msg: '链接已存在，将在下次更新中处理'
      };
    }
    
    // 添加新链接
    const now = new Date().toISOString();
    await db.collection('podcast_urls').add({
      url: link,
      desc: '用户提交',
      created_at: now,
      status: 'new',
      source: 'user_submit'
    });
    
    console.log('成功添加新链接:', link);
    return {
      code: 0,
      msg: '链接提交成功，将在下次更新中处理'
    };
  } catch (error) {
    console.error('记录链接失败:', error);
    return {
      code: 3,
      msg: '服务器错误，请稍后重试',
      error: error.message
    };
  }
};

/**
 * 验证是否为有效的小宇宙播客链接
 * @param {String} link - 播客链接
 * @returns {Boolean} 是否有效
 */
function isValidPodcastLink(link) {
  // 验证链接格式
  // 小宇宙播客链接格式: https://www.xiaoyuzhoufm.com/podcast/xxxxxx
  return /^https?:\/\/(www\.)?xiaoyuzhoufm\.com\/podcast\/[a-zA-Z0-9]+/.test(link);
}