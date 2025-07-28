const cloudbase = require('@cloudbase/node-sdk');
const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const Papa = require('papaparse');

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
  const remainingSeconds = Math.floor(seconds % 60);
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

// 辅助函数：提取分类
function extractCategory(trackName, summary) {
  const categories = {
    '投资理财': ['投资', '理财', '财经', '金融', '股票', '基金', '资产', '财富'],
    '个人成长': ['成长', '自我', '人生', '目标', '习惯', '时间管理', '学习', '提升'],
    '心理健康': ['心理', '情绪', '焦虑', '压力', '自信', '心态', '抑郁', '幸福'],
    '效率提升': ['效率', '精力', '管理', '工具', '方法', '技巧', '生产力', '时间'],
    '科技前沿': ['科技', '技术', 'AI', '人工智能', '互联网', '创新', '数字', '未来'],
    '文化艺术': ['文化', '艺术', '音乐', '电影', '文学', '创作', '设计', '美学'],
    '历史人文': ['历史', '人文', '哲学', '思想', '文明', '传统', '古代', '社会'],
    '商业财经': ['商业', '创业', '企业', '管理', '营销', '市场', '品牌', '战略'],
    '健康生活': ['健康', '生活', '饮食', '运动', '睡眠', '养生', '医疗', '保健'],
    '教育学习': ['教育', '学习', '知识', '课程', '培训', '技能', '学校', '教学']
  };
  
  const text = (trackName + ' ' + summary).toLowerCase();
  
  for (const [category, keywords] of Object.entries(categories)) {
    if (keywords.some(keyword => text.includes(keyword))) {
      return category;
    }
  }
  
  return '其他';
}

// 辅助函数：解析时长字符串为秒数
function parseDuration(durationStr) {
  if (!durationStr) return 0;
  
  // 如果是数字，直接返回
  if (!isNaN(durationStr)) {
    return parseInt(durationStr);
  }
  
  // 如果是 mm:ss 格式
  const parts = durationStr.split(':');
  if (parts.length === 2) {
    const minutes = parseInt(parts[0]) || 0;
    const seconds = parseInt(parts[1]) || 0;
    return minutes * 60 + seconds;
  }
  
  // 如果是 hh:mm:ss 格式
  if (parts.length === 3) {
    const hours = parseInt(parts[0]) || 0;
    const minutes = parseInt(parts[1]) || 0;
    const seconds = parseInt(parts[2]) || 0;
    return hours * 3600 + minutes * 60 + seconds;
  }
  
  return 0;
}

// 主函数：批量导入音频数据
async function importBatchAudio(filePath, options = {}) {
  console.log('🎵 开始批量导入音频数据...\n');
  
  try {
    // 1. 检查文件是否存在
    const fullPath = path.resolve(process.cwd(), filePath);
    if (!fs.existsSync(fullPath)) {
      console.error(`❌ 文件不存在: ${fullPath}`);
      return;
    }
    
    console.log(`📄 正在读取文件: ${fullPath}`);
    
    // 2. 根据文件类型解析数据
    let audioDataArray = [];
    const fileExt = path.extname(fullPath).toLowerCase();
    
    if (fileExt === '.json') {
      // 解析JSON文件
      const fileData = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
      audioDataArray = Array.isArray(fileData) ? fileData : [fileData];
      
    } else if (fileExt === '.csv') {
      // 解析CSV文件
      const csvContent = fs.readFileSync(fullPath, 'utf8');
      const parseResult = Papa.parse(csvContent, { header: true, skipEmptyLines: true });
      audioDataArray = parseResult.data;
      
    } else if (fileExt === '.xlsx' || fileExt === '.xls') {
      // 解析Excel文件
      const workbook = xlsx.readFile(fullPath);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      audioDataArray = xlsx.utils.sheet_to_json(worksheet);
      
    } else {
      console.error(`❌ 不支持的文件类型: ${fileExt}`);
      return;
    }
    
    console.log(`📋 成功读取 ${audioDataArray.length} 条音频数据`);
    
    // 3. 显示数据样例
    if (audioDataArray.length > 0) {
      console.log('\n📊 数据样例:');
      const sample = audioDataArray[0];
      console.log(JSON.stringify(sample, null, 2));
    }
    
    // 4. 确认字段映射
    console.log('\n🔄 正在处理字段映射...');
    
    // 默认字段映射
    const fieldMapping = {
      title: ['title', 'track_name', 'name', '标题', '音频标题'],
      podcast_name: ['podcast_name', 'cp_name', 'podcast', '播客名称', '专辑名称'],
      duration: ['duration', 'length', 'time', '时长', '音频时长'],
      description: ['description', 'summary', 'content', '描述', '简介', '内容'],
      category: ['category', 'type', 'tag', '分类', '类别', '标签'],
      audio_url: ['audio_url', 'url', 'link', 'link_url', '音频链接', '链接'],
      publish_date: ['publish_date', 'date', 'release_date', '发布日期', '日期'],
      ...options.fieldMapping
    };
    
    // 5. 处理数据并导入
    console.log('\n🚀 开始导入数据到云端...');
    
    let importedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;
    
    // 分批处理数据，每批20条
    const batchSize = 20;
    for (let i = 0; i < audioDataArray.length; i += batchSize) {
      const batch = audioDataArray.slice(i, i + batchSize);
      
      for (const rawAudio of batch) {
        try {
          // 根据字段映射提取数据
          const getField = (fieldNames) => {
            for (const name of fieldNames) {
              if (rawAudio[name] !== undefined) {
                return rawAudio[name];
              }
            }
            return null;
          };
          
          const title = getField(fieldMapping.title) || '未知标题';
          const podcast_name = getField(fieldMapping.podcast_name) || '未知播客';
          const durationRaw = getField(fieldMapping.duration);
          const durationSeconds = parseDuration(durationRaw);
          const description = getField(fieldMapping.description) || '';
          const category = getField(fieldMapping.category) || extractCategory(title, description);
          const audio_url = getField(fieldMapping.audio_url) || '';
          const publish_date = getField(fieldMapping.publish_date) || new Date().toISOString().split('T')[0];
          
          // 创建标准化的音频记录
          const audioRecord = {
            // 原始数据字段
            original_id: rawAudio.id || rawAudio.original_id || Date.now().toString(),
            cp_name: podcast_name,
            album_id: rawAudio.album_id || '未分配',
            track_id: rawAudio.track_id || `track_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
            
            // 前端需要的字段
            title: title,
            podcast_name: podcast_name,
            duration: formatDuration(durationSeconds),
            raw_duration: durationSeconds,
            publish_date: publish_date,
            description: description,
            full_title: title,
            summary: description,
            audio_url: audio_url || `https://example.com/audio/${Date.now()}.mp3`,
            category: category,
            
            // 统计数据
            play_count: rawAudio.play_count || 0,
            comment_count: rawAudio.comment_count || 0,
            like_count: rawAudio.like_count || 0,
            
            // 元数据
            created_at: rawAudio.created_at || new Date().toISOString(),
            updated_at: rawAudio.updated_at || new Date().toISOString(),
            get_time: rawAudio.get_time || new Date().toISOString()
          };
          
          // 检查是否已存在（根据 track_id 或 title 字段）
          const existQuery = audioRecord.track_id !== '未分配' ? 
            { track_id: audioRecord.track_id } : 
            { title: audioRecord.title };
          
          const existingRes = await db.collection('audio_data')
            .where(existQuery)
            .get();
          
          if (existingRes.data && existingRes.data.length > 0) {
            console.log(`⏩ 跳过已存在的音频: ${audioRecord.title}`);
            skippedCount++;
            continue;
          }
          
          // 添加新的音频记录
          await db.collection('audio_data').add(audioRecord);
          console.log(`✅ 导入音频: ${audioRecord.title} (${importedCount + 1}/${audioDataArray.length})`);
          importedCount++;
          
        } catch (error) {
          console.error(`❌ 导入音频失败:`, error.message);
          errorCount++;
        }
      }
      
      // 添加延迟避免请求过快
      if (i + batchSize < audioDataArray.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    // 6. 显示导入结果
    console.log('\n🎉 音频数据导入完成！');
    console.log(`- 成功导入: ${importedCount} 条`);
    console.log(`- 跳过重复: ${skippedCount} 条`);
    console.log(`- 导入失败: ${errorCount} 条`);
    
    // 验证导入结果
    const totalRes = await db.collection('audio_data').count();
    console.log(`\n📊 数据库中共有音频数据: ${totalRes.total} 条`);
    
    // 7. 显示最新导入的数据
    if (importedCount > 0) {
      console.log('\n📋 最新导入的音频数据:');
      const latestRes = await db.collection('audio_data')
        .orderBy('created_at', 'desc')
        .limit(5)
        .get();
      
      latestRes.data.forEach((record, index) => {
        console.log(`${index + 1}. ${record.title}`);
        console.log(`   播客: ${record.podcast_name}`);
        console.log(`   时长: ${record.duration}`);
        console.log(`   分类: ${record.category}`);
        console.log(`   发布: ${record.publish_date}\n`);
      });
    }
    
  } catch (error) {
    console.error('❌ 批量导入音频数据失败:', error);
  }
}

// 如果直接运行脚本
if (require.main === module) {
  // 获取命令行参数
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('使用方法: node import_batch_audio.cjs <文件路径>');
    console.log('支持的文件格式: .json, .csv, .xlsx, .xls');
    process.exit(1);
  }
  
  const filePath = args[0];
  importBatchAudio(filePath).catch(console.error);
} else {
  // 作为模块导出
  module.exports = importBatchAudio;
}