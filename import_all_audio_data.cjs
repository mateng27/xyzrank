// 导入所有音频数据到数据库
const cloudbase = require('@cloudbase/node-sdk');
const fs = require('fs');

// 初始化 cloudbase
const app = cloudbase.init({
  env: 'podcast-tool-4gp3wuuv7c2e4074',
  secretId: 'AKIDiJhsqeFdrsgR0LTO9k8JH5g5HI6h6HG1',
  secretKey: 'bzCD0bz96qMirmU0LTPBk6HG2au1yhT7'
});
const db = app.database();

// 辅助函数：将秒数转换为 mm:ss 格式
function formatDuration(seconds) {
  if (!seconds) return '00:00';
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

// 辅助函数：提取分类
function extractCategory(trackName, summary) {
  const categories = {
    '投资理财': ['投资', '理财', '财经', '金融', '股票', '基金'],
    '个人成长': ['成长', '自我', '人生', '目标', '习惯', '时间管理'],
    '心理健康': ['心理', '情绪', '焦虑', '压力', '自信', '心态'],
    '效率提升': ['效率', '精力', '管理', '工具', '方法', '技巧'],
    '科技前沿': ['科技', '技术', 'AI', '人工智能', '互联网'],
    '文化艺术': ['文化', '艺术', '音乐', '电影', '文学'],
    '历史人文': ['历史', '人文', '哲学', '思想'],
    '商业财经': ['商业', '创业', '企业', '管理', '营销']
  };
  
  const text = (trackName + ' ' + summary).toLowerCase();
  
  for (const [category, keywords] of Object.entries(categories)) {
    if (keywords.some(keyword => text.includes(keyword))) {
      return category;
    }
  }
  
  return '其他';
}

async function importAllAudioData() {
  console.log('开始导入所有音频数据...\n');
  
  try {
    // 读取音频数据文件
    console.log('📖 读取音频数据文件...');
    const audioDataPath = './dist/audio_data.json';
    
    if (!fs.existsSync(audioDataPath)) {
      console.error('❌ 音频数据文件不存在:', audioDataPath);
      return;
    }
    
    const rawData = fs.readFileSync(audioDataPath, 'utf8');
    const audioDataArray = JSON.parse(rawData);
    
    console.log(`找到 ${audioDataArray.length} 条音频记录\n`);
    
    // 清空现有数据（可选）
    console.log('🗑️  清空现有音频数据...');
    try {
      const deleteRes = await db.collection('audio_data').where({
        _id: db.command.exists(true)
      }).remove();
      console.log(`已删除 ${deleteRes.deleted} 条现有记录\n`);
    } catch (deleteError) {
      console.log('清空数据时出现错误，跳过清空步骤:', deleteError.message);
    }
    
    // 批量导入数据
    let insertedCount = 0;
    let failedCount = 0;
    const batchSize = 20; // 每批处理20条记录
    
    console.log('📝 开始批量导入音频数据...\n');
    
    for (let i = 0; i < audioDataArray.length; i += batchSize) {
      const batch = audioDataArray.slice(i, i + batchSize);
      
      for (const audio of batch) {
        try {
          // 转换数据格式
          const audioRecord = {
            // 原始数据字段
            original_id: audio.id,
            cp_name: audio.cp_name,
            album_id: audio.album_id,
            track_id: audio.track_id,
            
            // 前端需要的字段
            title: audio.track_name || '未知标题',
            podcast_name: audio.cp_name || "未知播客",
            duration: formatDuration(audio.duration),
            publish_date: audio.track_update_time ? audio.track_update_time.split('T')[0] : new Date().toISOString().split('T')[0],
            description: audio.summary || '暂无简介',
            // 确保标题和简介信息完整
            full_title: audio.track_name || '未知标题',
            summary: audio.summary || '暂无简介',
            audio_url: audio.link_url || `https://example.com/audio/${audio.track_id}.mp3`,
            category: extractCategory(audio.track_name || '', audio.summary || ''),
            
            // 统计数据
            play_count: audio.play_count || 0,
            comment_count: audio.comment_count || 0,
            like_count: Math.floor((audio.comment_count || 0) * 0.1),
            
            // 元数据
            created_at: audio.create_time || new Date().toISOString(),
            updated_at: audio.update_time || new Date().toISOString(),
            get_time: audio.get_time
          };
          
          await db.collection('audio_data').add(audioRecord);
          insertedCount++;
          
          if (insertedCount % 100 === 0) {
            console.log(`✅ 已导入 ${insertedCount} 条音频数据`);
          }
          
        } catch (error) {
          failedCount++;
          if (failedCount <= 10) { // 只显示前10个错误
            console.error(`❌ 导入音频失败: ${audio.track_name || '未知'}`, error.message);
          }
        }
      }
      
      // 添加延迟避免请求过快
      if (i + batchSize < audioDataArray.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    // 验证导入结果
    console.log('\n🔍 验证导入结果...');
    const verifyRes = await db.collection('audio_data').count();
    console.log(`audio_data 集合中共有 ${verifyRes.total} 条记录`);
    
    // 显示一些示例记录
    console.log('\n📋 示例音频记录:');
    const sampleRes = await db.collection('audio_data')
      .orderBy('play_count', 'desc')
      .limit(5)
      .get();
    
    sampleRes.data.forEach((record, index) => {
      console.log(`${index + 1}. ${record.title}`);
      console.log(`   播客: ${record.podcast_name}`);
      console.log(`   时长: ${record.duration}`);
      console.log(`   分类: ${record.category}`);
      console.log(`   播放: ${record.play_count} 次`);
      console.log(`   评论: ${record.comment_count} 条\n`);
    });
    
    console.log('🎉 所有音频数据导入完成！');
    console.log(`成功导入: ${insertedCount} 条`);
    console.log(`失败: ${failedCount} 条`);
    
  } catch (error) {
    console.error('❌ 导入失败:', error);
  }
}

// 运行导入
importAllAudioData().catch(console.error);