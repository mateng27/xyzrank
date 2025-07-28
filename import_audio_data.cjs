const cloudbase = require('@cloudbase/node-sdk');
const fs = require('fs');

// 初始化 cloudbase
const app = cloudbase.init({
  env: 'podcast-tool-4gp3wuuv7c2e4074',
  secretId: 'AKIDlQKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK',
  secretKey: 'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX'
});
const db = app.database();

async function importAudioData() {
  console.log('开始导入音频数据...\n');
  
  try {
    // 读取音频数据文件
    const audioDataPath = './dist/audio_data.json';
    if (!fs.existsSync(audioDataPath)) {
      console.error('音频数据文件不存在:', audioDataPath);
      return;
    }
    
    const audioData = JSON.parse(fs.readFileSync(audioDataPath, 'utf8'));
    console.log(`读取到音频数据 ${audioData.length} 条`);
    
    let importedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;
    
    // 分批处理数据，每批20条
    const batchSize = 20;
    for (let i = 0; i < audioData.length; i += batchSize) {
      const batch = audioData.slice(i, i + batchSize);
      
      for (const audio of batch) {
        try {
          // 检查是否已存在（根据 track_id 或 id 字段）
          const existQuery = audio.track_id ? 
            { track_id: audio.track_id } : 
            { id: audio.id };
          
          const existingRes = await db.collection('audio_data')
            .where(existQuery)
            .get();
          
          if (existingRes.data && existingRes.data.length > 0) {
            console.log(`跳过已存在的音频: ${audio.track_name || audio.title}`);
            skippedCount++;
            continue;
          }
          
          // 添加新的音频记录
          await db.collection('audio_data').add(audio);
          console.log(`✅ 导入音频: ${audio.track_name || audio.title} (${importedCount + 1}/${audioData.length})`);
          importedCount++;
          
        } catch (error) {
          console.error(`❌ 导入音频失败: ${audio.track_name || audio.title}`, error.message);
          errorCount++;
        }
      }
      
      // 添加延迟避免请求过快
      if (i + batchSize < audioData.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    console.log('\n🎉 音频数据导入完成！');
    console.log(`- 成功导入: ${importedCount} 条`);
    console.log(`- 跳过重复: ${skippedCount} 条`);
    console.log(`- 导入失败: ${errorCount} 条`);
    
    // 验证导入结果
    const totalRes = await db.collection('audio_data').count();
    console.log(`\n📊 数据库中共有音频数据: ${totalRes.total} 条`);
    
  } catch (error) {
    console.error('❌ 导入音频数据失败:', error);
  }
}

// 运行导入
importAudioData().catch(console.error);