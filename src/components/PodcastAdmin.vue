<template>
  <div class="p-4">
    <h2 class="text-xl font-bold mb-2">采集进度</h2>
    <div class="mb-4">
      <span>待采集：{{ stats.new }}</span>
      <span class="ml-4">已采集：{{ stats.crawled }}</span>
      <span class="ml-4">失败：{{ stats.error }}</span>
      <button class="ml-8 px-2 py-1 bg-blue-500 text-white rounded" @click="triggerCrawler" :disabled="loading">
        手动触发爬虫
      </button>
      <button class="ml-4 px-2 py-1 bg-green-500 text-white rounded" @click="initPodcastStats" :disabled="loading">
        初始化统计表
      </button>
    </div>

    <h2 class="text-lg font-bold mb-2">新增采集 URL</h2>
    <form @submit.prevent="addUrl" class="mb-4 flex items-center">
      <input v-model="newUrl" class="border px-2 py-1 mr-2 flex-1" placeholder="输入小宇宙播客链接" />
      <button class="px-2 py-1 bg-green-500 text-white rounded" :disabled="loading || !newUrl">添加</button>
    </form>

    <h2 class="text-lg font-bold mb-2">待采集 URL（前20条）</h2>
    <ul class="mb-4">
      <li v-for="item in urls" :key="item._id" class="mb-1">
        <span :class="statusColor(item.status)">{{ item.url }}</span>
        <span class="ml-2 text-xs text-gray-500">[{{ item.status }}]</span>
        <button v-if="item.status === 'error'" class="ml-2 text-blue-500 underline" @click="retryUrl(item)">重试</button>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import cloudbase from '@cloudbase/js-sdk'

const ENV_ID = 'podcast-tool-4gp3wuuv7c2e4074'
const app = cloudbase.init({ env: ENV_ID })
const db = app.database()

const urls = ref([])
const stats = ref({ new: 0, crawled: 0, error: 0 })
const newUrl = ref('')
const loading = ref(false)

function statusColor(status) {
  if (status === 'crawled') return 'text-green-600'
  if (status === 'error') return 'text-red-600'
  return 'text-yellow-600'
}

async function fetchUrls() {
  // 查询待采集/已采集/失败的 URL
  const res = await db.collection('podcast_urls').orderBy('desc', 'asc').limit(20).get()
  urls.value = res.data
  // 统计状态
  const all = await db.collection('podcast_urls').get()
  stats.value = { new: 0, crawled: 0, error: 0 }
  all.data.forEach(item => {
    if (item.status === 'new') stats.value.new++
    else if (item.status === 'crawled') stats.value.crawled++
    else if (item.status === 'error') stats.value.error++
  })
}

async function addUrl() {
  if (!newUrl.value) return
  loading.value = true
  await db.collection('podcast_urls').add({
    url: newUrl.value,
    desc: '手动添加',
    created_at: new Date(),
    status: 'new'
  })
  newUrl.value = ''
  await fetchUrls()
  loading.value = false
}

async function retryUrl(item) {
  loading.value = true
  await db.collection('podcast_urls').doc(item._id).update({ status: 'new', error: '' })
  await fetchUrls()
  loading.value = false
}

async function triggerCrawler() {
  loading.value = true
  await app.callFunction({ name: 'crawler_node' })
  await fetchUrls()
  loading.value = false
}

async function initPodcastStats() {
  loading.value = true
  try {
    console.log('开始初始化 podcast_stats 表...')
    
    // 创建基础统计数据
    const currentTime = new Date().toISOString()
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
      }
    ]
    
    // 批量插入数据
    let successCount = 0
    for (const record of statsRecords) {
      try {
        await db.collection('podcast_stats').add(record)
        successCount++
        console.log(`✅ 已创建统计记录: ${record.album_id}`)
      } catch (error) {
        console.error(`❌ 创建失败 ${record.album_id}:`, error.message)
      }
    }
    
    console.log(`🎉 podcast_stats 表初始化完成！成功创建 ${successCount} 条记录`)
    alert(`podcast_stats 表初始化完成！成功创建 ${successCount} 条记录`)
    
  } catch (error) {
    console.error('❌ 初始化失败:', error)
    alert('初始化失败: ' + error.message)
  }
  loading.value = false
}

onMounted(fetchUrls)
</script>

<style scoped>
</style> 