const cloudbase = require('@cloudbase/node-sdk');

// 初始化 cloudbase
const app = cloudbase.init({
  env: 'podcast-tool-4gp3wuuv7c2e4074',
  secretId: 'AKIDiJhsqeFdrsgR0LTO9k8JH5g5HI6h6HG1',
  secretKey: 'bzCD0bz96qMirmU0LTPBk6HG2au1yhT7'
});

// 调用云函数导入示例音频数据
async function importSampleAudio() {
  console.log('🎵 开始导入示例音频数据...');
  
  try {
    // 调用云函数
    const result = await app.callFunction({
      name: 'import_audio',
      data: {
        clearExisting: false // 设置为 true 会先清空现有数据
      }
    });
    
    console.log('🎉 示例音频数据导入完成!');
    console.log(result.result);
    
  } catch (error) {
    console.error('❌ 导入示例音频数据失败:', error);
  }
}

// 运行导入
importSampleAudio().catch(console.error);