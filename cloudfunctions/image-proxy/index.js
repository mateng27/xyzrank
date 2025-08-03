const cloudbase = require('@cloudbase/node-sdk');
const axios = require('axios');

const app = cloudbase.init({
  env: cloudbase.SYMBOL_CURRENT_ENV
});

// 默认封面图片（SVG格式，确保可用）
const DEFAULT_COVER_SVG = `<svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
  <rect width="200" height="200" fill="#f0f0f0"/>
  <circle cx="100" cy="100" r="40" fill="#e0e0e0"/>
  <path d="M85 80 L85 120 L125 100 Z" fill="#999"/>
  <text x="100" y="160" text-anchor="middle" font-size="12" fill="#666">播客封面</text>
</svg>`;

exports.main = async (event, context) => {
  const { url, width, height, quality, useDefault } = event;
  
  if (!url) {
    return {
      success: false,
      error: 'Missing URL parameter',
      data: DEFAULT_COVER_SVG,
      contentType: 'image/svg+xml'
    };
  }

  // 如果请求默认图片，直接返回
  if (useDefault) {
    return {
      success: true,
      data: DEFAULT_COVER_SVG,
      contentType: 'image/svg+xml',
      isDefault: true
    };
  }
  
  try {
    // 设置请求头，模拟浏览器请求
    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      'Accept': 'image/webp,image/apng,image/*,*/*;q=0.8',
      'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
      'Accept-Encoding': 'gzip, deflate, br',
      'Connection': 'keep-alive',
      'Upgrade-Insecure-Requests': '1',
      'Referer': 'https://www.xiaoyuzhoufm.com/',
      'Cache-Control': 'no-cache'
    };
    
    // 设置超时时间
    const timeout = 10000; // 10秒
    
    // 请求图片，添加重试机制
    let response;
    let lastError;
    
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        response = await axios.get(url, {
          headers,
          timeout,
          responseType: 'arraybuffer',
          validateStatus: function (status) {
            return status >= 200 && status < 300; // 只接受2xx状态码
          }
        });
        break; // 成功则跳出循环
      } catch (error) {
        lastError = error;
        console.log(`第${attempt}次请求失败:`, error.message);
        if (attempt < 3) {
          await new Promise(resolve => setTimeout(resolve, 1000)); // 等待1秒后重试
        }
      }
    }
    
    if (!response) {
      throw lastError || new Error('所有重试都失败了');
    }
    
    // 检查响应内容类型
    const contentType = response.headers['content-type'] || 'image/jpeg';
    
    // 检查内容长度
    const contentLength = response.data.length;
    if (contentLength === 0) {
      throw new Error('图片内容为空');
    }
    
    // 检查是否为有效的图片格式
    const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (!validImageTypes.some(type => contentType.includes(type))) {
      throw new Error(`不支持的图片格式: ${contentType}`);
    }
    
    // 将图片数据转换为base64
    const base64Data = Buffer.from(response.data).toString('base64');
    
    return {
      success: true,
      data: base64Data,
      contentType: contentType,
      contentLength: contentLength,
      originalUrl: url
    };
    
  } catch (error) {
    console.log('图片代理请求失败:', error.message);
    
    // 返回默认图片
    return {
      success: false,
      error: error.message,
      data: DEFAULT_COVER_SVG,
      contentType: 'image/svg+xml',
      isDefault: true,
      originalUrl: url
    };
  }
}; 