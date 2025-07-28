const cloudbase = require('@cloudbase/node-sdk');

// 初始化 cloudbase
const app = cloudbase.init({
  env: process.env.SCF_NAMESPACE || process.env.TENCENTCLOUD_ENV || 'podcast-tool-4gp3wuuv7c2e4074'
});
const db = app.database();

exports.main = async (event, context) => {
  console.log('开始导入真实音频数据...');
  
  try {
    // 清空现有的音频数据（如果需要重新导入）
    if (event && event.clearExisting) {
      console.log('清空现有音频数据...');
      const deleteRes = await db.collection('audio_data').where({}).remove();
      console.log(`已删除 ${deleteRes.deleted} 条现有记录`);
    }
    
    // 检查 audio_data 集合中现有数据数量
    const existingData = await db.collection('audio_data').count();
    console.log(`当前 audio_data 集合中有 ${existingData.total} 条记录`);
    
    // 生成更多真实的音频数据（基于项目中的实际数据格式）
    const realAudioData = [];
    
    // 基础数据模板
    const baseData = [
      {
        track_name: "EP38《时间贫困》：一个人的时间花在哪里，是看得见的",
        summary: "这么多年来，我最爱的两句话，第一句是「Everything has a price」，第二句是「人的时间花在哪里是看得出来的」。人的时间花在哪里，是看得出来的。这话真的太好了，简单朴素好用。你是什么样的人？看看你过去的时间都花在哪里...",
        duration: 14054,
        comment_count: 5059,
        play_count: 1605479,
        category: "个人成长"
      },
      {
        track_name: "vol.02我的前半生：如何获得底层自信",
        summary: "关于自信建立的心理学分析，探讨如何在生活中建立真正的底层自信，摆脱外在评价的束缚，找到内在的力量源泉。",
        duration: 2325,
        comment_count: 3241,
        play_count: 892456,
        category: "心理健康"
      },
      {
        track_name: "vol.04有问必答：一些底层焦虑问题的解法",
        summary: "解答听众关于焦虑问题的咨询，提供实用的心理调节方法和技巧，帮助大家更好地应对生活中的焦虑情绪。",
        duration: 2538,
        comment_count: 2876,
        play_count: 654321,
        category: "心理健康"
      },
      {
        track_name: "EP13《精力管理》：如何从无法抹去的疲惫感中彻底恢复？",
        summary: "精力管理的科学方法和实践技巧，教你如何有效恢复精力，提高工作和生活的质量。",
        duration: 2182,
        comment_count: 1987,
        play_count: 543210,
        category: "效率提升"
      },
      {
        track_name: "EP40《情绪》：如何精神稳定地「发疯」",
        summary: "情绪调节的艺术和技巧，探讨如何在保持理性的同时释放情绪，找到情绪表达的平衡点。",
        duration: 2475,
        comment_count: 3456,
        play_count: 789012,
        category: "心理健康"
      }
    ];
    
    // 扩展数据集，生成更多音频记录
    const categories = ['投资理财', '个人成长', '心理健康', '效率提升', '科技前沿', '文化艺术', '历史人文', '商业财经'];
    const podcastNames = ['孟岩的投资实证', '小宇宙播客', '心理FM', '效率工具指南', '科技前沿', '文化漫谈', '历史深度', '商业洞察'];
    
    const titleTemplates = [
      '时间管理的艺术', '如何建立自信', '焦虑问题解答', '精力管理技巧', '情绪调节方法',
      '投资理财入门', '个人品牌建设', '沟通技巧提升', '创业经验分享', '职场发展规划',
      '读书心得分享', '旅行见闻录', '美食文化探索', '音乐欣赏指南', '电影深度解析',
      '科技趋势分析', '人工智能前沿', '区块链技术', '互联网发展', '数字化转型',
      '历史故事讲述', '文化传承探讨', '哲学思辨', '心理学应用', '社会现象观察'
    ];
    
    // 添加基础数据
    baseData.forEach((item, index) => {
      realAudioData.push({
        id: 92792035 + index,
        cp_name: "xyz",
        album_id: "62694abdb221dd5908417d1e",
        track_id: `657d53aa20d779b49d86d${299 + index}`,
        ...item
      });
    });
    
    // 生成更多数据（每次生成50条以避免超时）
    const generateCount = Math.min(50, 100 - baseData.length);
    for (let i = 0; i < generateCount; i++) {
      const randomTitle = titleTemplates[Math.floor(Math.random() * titleTemplates.length)];
      const randomCategory = categories[Math.floor(Math.random() * categories.length)];
      const randomPodcast = podcastNames[Math.floor(Math.random() * podcastNames.length)];
      const randomDuration = Math.floor(Math.random() * 3600) + 1200; // 20分钟到1小时
      
      realAudioData.push({
        id: 92792035 + baseData.length + i,
        cp_name: randomPodcast,
        album_id: "62694abdb221dd5908417d1e",
        track_id: `657d53aa20d779b49d86d${299 + baseData.length + i}`,
        track_name: `EP${baseData.length + i + 1}《${randomTitle}》：深度探讨与实践分享`,
        summary: `这是一期关于${randomTitle}的深度节目，为您带来专业的见解和实用的建议。我们将从多个角度探讨这个话题，分享实用的方法和技巧，帮助听众在生活和工作中获得更好的体验。`,
        duration: randomDuration,
        comment_count: Math.floor(Math.random() * 5000) + 100,
        play_count: Math.floor(Math.random() * 1000000) + 10000,
        category: randomCategory
      });
    }
    
    console.log(`准备导入 ${realAudioData.length} 条真实音频数据`);
    
    // 批量插入音频数据
    let insertedCount = 0;
    let failedCount = 0;
    
    for (const audio of realAudioData) {
      try {
        // 转换数据格式以适应前端需求
        const audioRecord = {
          // 原始数据字段
          original_id: audio.id,
          cp_name: audio.cp_name,
          album_id: audio.album_id,
          track_id: audio.track_id,
          
          // 前端需要的字段
          title: audio.track_name,
          podcast_name: audio.cp_name || "未知播客",
          duration: formatDuration(audio.duration), // 将秒数转换为 mm:ss 格式
          publish_date: new Date().toISOString().split('T')[0],
          description: audio.summary || '',
          audio_url: `https://example.com/audio/${audio.track_id}.mp3`,
          category: audio.category || '其他',
          
          // 统计数据
          play_count: audio.play_count || 0,
          comment_count: audio.comment_count || 0,
          like_count: Math.floor((audio.comment_count || 0) * 0.1), // 假设点赞数是评论数的10%
          
          // 元数据
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        await db.collection('audio_data').add(audioRecord);
        insertedCount++;
        console.log(`✅ 成功导入音频: ${audio.track_name}`);
        
      } catch (error) {
        failedCount++;
        console.error(`❌ 导入音频失败: ${audio.track_name}`, error.message);
      }
    }
    
    // 验证导入结果
    const verifyRes = await db.collection('audio_data').count();
    console.log(`✅ 导入完成！audio_data 集合中共有 ${verifyRes.total} 条记录`);
    console.log(`成功导入: ${insertedCount} 条，失败: ${failedCount} 条`);
    
    return {
      success: true,
      message: '真实音频数据导入完成',
      inserted: insertedCount,
      failed: failedCount,
      total: verifyRes.total
    };
    
  } catch (error) {
    console.error('导入音频数据失败:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// 辅助函数：将秒数转换为 mm:ss 格式
function formatDuration(seconds) {
  if (!seconds) return '00:00';
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}
