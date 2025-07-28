// 本地测试爬虫程序
import axios from 'axios';

// 模拟 fetchPodcastInfo 函数
async function fetchPodcastInfo(url) {
  try {
    console.log(`[测试开始] 正在爬取: ${url}`);
    
    // 1. 获取页面内容，10秒超时
    const res = await axios.get(url, { timeout: 10000 });
    const html = res.data;

    // 2. 提取 __NEXT_DATA__ 脚本内容
    const match = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
    if (!match) {
      console.log(`[解析失败] 未找到 __NEXT_DATA__ 脚本: ${url}`);
      return null;
    }
    
    const nextData = JSON.parse(match[1]);

    // 3. 解析 podcast 数据
    let podcastData = nextData?.props?.pageProps?.podcast
      || nextData?.props?.pageProps?.data?.podcast;
    if (typeof podcastData === 'string') {
      try { 
        podcastData = JSON.parse(podcastData); 
      } catch (e) {
        console.log(`[解析失败] 播客数据JSON解析错误: ${e.message}`);
      }
    }
    if (!podcastData || typeof podcastData !== 'object') {
      console.log(`[解析失败] 未找到播客数据: ${url}`);
      return null;
    }

    // 4. 字段提取
    const album_id = url.split('/').pop();
    const album_name = podcastData.title || '';
    const summary = podcastData.description || '';
    const subscribe_count = parseInt(podcastData.subscriptionCount) || 0;
    const track_count = parseInt(podcastData.episodeCount) || 0;
    const topicLabels = podcastData.topicLabels || [];
    const category = Array.isArray(topicLabels)
      ? topicLabels.map(l => (typeof l === 'string' ? l : l.name)).filter(Boolean).join(', ')
      : '播客';
    const podcasters = podcastData.podcasters || [];
    const author_name = Array.isArray(podcasters)
      ? podcasters.map(p => p.nickname).filter(Boolean).join(', ')
      : '';
    const get_time = new Date().toISOString();
    let update_time = '';
    if (podcastData.latestEpisodePubDate) {
      try {
        update_time = new Date(podcastData.latestEpisodePubDate).toISOString();
      } catch (e) {
        console.log(`[时间解析失败] ${e.message}`);
      }
    }

    const result = {
      album_id,
      album_name,
      category,
      summary,
      author_name,
      subscribe_count,
      link_url: url,
      track_count,
      get_time,
      update_time
    };
    
    console.log(`[爬取成功] ${album_name} - 订阅数: ${subscribe_count}`);
    return result;
  } catch (e) {
    console.log(`[爬取失败] ${url} - 错误: ${e.message}`);
    return null;
  }
}

// 测试一些示例URL
async function testCrawler() {
  console.log('开始测试爬虫程序...\n');
  
  // 测试URL列表（从项目中找到的真实播客链接）
  const testUrls = [
    'https://www.xiaoyuzhoufm.com/podcast/65cef9e3cace72dff8d98de3',
    'https://www.xiaoyuzhoufm.com/podcast/5e2839ca418a84a0462431b7',  
    'https://www.xiaoyuzhoufm.com/podcast/64f3b1318b9df82cf34099b4',
    'https://www.xiaoyuzhoufm.com/podcast/6459ddf04215a5438ef378ae',
    'https://www.xiaoyuzhoufm.com/podcast/66bc1c03dbc52150e983d288'
  ];
  
  for (const url of testUrls) {
    const result = await fetchPodcastInfo(url);
    if (result) {
      console.log(`✅ 成功: ${result.album_name}`);
      console.log(`   作者: ${result.author_name}`);
      console.log(`   分类: ${result.category}`);
      console.log(`   订阅数: ${result.subscribe_count}`);
      console.log(`   节目数: ${result.track_count}\n`);
    } else {
      console.log(`❌ 失败: ${url}\n`);
    }
    
    // 添加延迟避免请求过快
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  console.log('测试完成！');
}

// 运行测试
testCrawler().catch(console.error);