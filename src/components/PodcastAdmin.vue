<template>
  <div class="p-4">
    <!-- 管理员验证部分 -->
    <div v-if="!isAuthenticated" class="mb-4">
      <h2 class="text-xl font-bold mb-2">管理员验证</h2>
      <div class="flex items-center">
        <input 
          v-model="adminPassword" 
          type="password" 
          class="border px-2 py-1 mr-2" 
          placeholder="请输入管理员密码"
        />
        <button 
          class="px-3 py-1 bg-blue-500 text-white rounded" 
          @click="authenticate"
        >
          验证
        </button>
      </div>
    </div>

    <!-- 管理面板内容 -->
    <div v-if="isAuthenticated">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-xl font-bold">采集进度</h2>
        <button class="px-3 py-1 bg-gray-500 text-white rounded" @click="logout">
          退出登录
        </button>
      </div>
      <div class="mb-4">
        <span>待采集：{{ stats.new }}</span>
        <span class="ml-4">已采集：{{ stats.crawled }}</span>
        <span class="ml-4">失败：{{ stats.error }}</span>
      </div>
      
      <h2 class="text-lg font-bold mb-2">爬虫调度</h2>
      <div class="mb-4 flex flex-wrap gap-2">
        <button class="px-3 py-1 bg-blue-500 text-white rounded" @click="triggerCrawler" :disabled="loading">
          手动触发爬虫
        </button>
        <button class="px-3 py-1 bg-green-500 text-white rounded" @click="initPodcastStats" :disabled="loading">
          初始化统计表
        </button>
        <button class="px-3 py-1 bg-indigo-500 text-white rounded" @click="triggerDailyUserSubmissions" :disabled="loading">
          每日用户提交
        </button>
        <button class="px-3 py-1 bg-purple-500 text-white rounded" @click="triggerWeeklyHotPodcasts" :disabled="loading">
          每周热门播客
        </button>
        <button class="px-3 py-1 bg-pink-500 text-white rounded" @click="triggerMonthlyFullUpdate" :disabled="loading">
          每月全量更新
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
const adminPassword = ref('')
const isAuthenticated = ref(false)

// 简单的管理员密码验证
const ADMIN_PASSWORD = 'xyzrank2025' // 这只是一个示例密码，建议使用更复杂的密码

function authenticate() {
  if (adminPassword.value === ADMIN_PASSWORD) {
    isAuthenticated.value = true
    // 将认证状态保存到本地存储，有效期24小时
    localStorage.setItem('podcastAdminAuth', 'true')
    localStorage.setItem('podcastAdminAuthTime', Date.now().toString())
    fetchUrls()
  } else {
    alert('密码错误，请重试')
    adminPassword.value = ''
  }
}

function logout() {
  isAuthenticated.value = false
  localStorage.removeItem('podcastAdminAuth')
  localStorage.removeItem('podcastAdminAuthTime')
  adminPassword.value = ''
}

function statusColor(status) {
  if (status === 'crawled') return 'text-green-600'
  if (status === 'error') return 'text-red-600'
  return 'text-yellow-600'
}

async function fetchUrls() {
  if (!isAuthenticated.value) return
  
  try {
    // 使用auth对象确保有权限访问数据库
    const auth = app.auth()
    await auth.anonymousAuthProvider().signIn()
    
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
  } catch (error) {
    console.error('获取URL列表失败:', error)
    alert('获取URL列表失败: ' + (error.message || '网络请求错误'))
  }
}

async function addUrl() {
  if (!newUrl.value || !isAuthenticated.value) return
  loading.value = true
  try {
    // 使用auth对象确保有权限访问数据库
    const auth = app.auth()
    await auth.anonymousAuthProvider().signIn()
    
    await db.collection('podcast_urls').add({
      url: newUrl.value,
      desc: '手动添加',
      created_at: new Date(),
      status: 'new'
    })
    newUrl.value = ''
    await fetchUrls()
  } catch (error) {
    console.error('添加URL失败:', error)
    alert('添加URL失败: ' + (error.message || '网络请求错误'))
  }
  loading.value = false
}

async function retryUrl(item) {
  if (!isAuthenticated.value) return
  loading.value = true
  try {
    // 使用auth对象确保有权限访问数据库
    const auth = app.auth()
    await auth.anonymousAuthProvider().signIn()
    
    await db.collection('podcast_urls').doc(item._id).update({ status: 'new', error: '' })
    await fetchUrls()
  } catch (error) {
    console.error('重试URL失败:', error)
    alert('重试URL失败: ' + (error.message || '网络请求错误'))
  }
  loading.value = false
}

async function triggerCrawler() {
  if (!isAuthenticated.value) return
  loading.value = true
  try {
    // 使用auth对象确保有权限调用云函数
    const auth = app.auth()
    await auth.anonymousAuthProvider().signIn()
    
    await app.callFunction({ name: 'crawler_node' })
  } catch (error) {
    console.error('执行失败:', error)
    alert('执行失败: ' + (error.message || '网络请求错误'))
  }
  await fetchUrls()
  loading.value = false
}

async function triggerDailyUserSubmissions() {
  if (!isAuthenticated.value) return
  loading.value = true
  try {
    // 使用auth对象确保有权限调用云函数
    const auth = app.auth()
    await auth.anonymousAuthProvider().signIn()
    
    const result = await app.callFunction({ 
      name: 'crawler_node_v2',
      data: { Action: 'dailyUserSubmissions' }
    })
    console.log('每日用户提交执行结果:', result)
    if (result && result.result) {
      alert(`每日用户提交执行完成，处理了 ${result.result.count || 0} 个URL`)
    } else {
      alert('每日用户提交执行完成，但未返回处理结果')
    }
  } catch (error) {
    console.error('执行失败:', error)
    alert('执行失败: ' + (error.message || '网络请求错误'))
  }
  await fetchUrls()
  loading.value = false
}

async function triggerWeeklyHotPodcasts() {
  if (!isAuthenticated.value) return
  loading.value = true
  try {
    // 使用auth对象确保有权限调用云函数
    const auth = app.auth()
    await auth.anonymousAuthProvider().signIn()
    
    const result = await app.callFunction({ 
      name: 'crawler_node_v2',
      data: { Action: 'weeklyHotPodcasts' }
    })
    console.log('每周热门播客执行结果:', result)
    if (result && result.result) {
      alert(`每周热门播客执行完成，更新了 ${result.result.count || 0} 个热门播客`)
    } else {
      alert('每周热门播客执行完成，但未返回处理结果')
    }
  } catch (error) {
    console.error('执行失败:', error)
    alert('执行失败: ' + (error.message || '网络请求错误'))
  }
  loading.value = false
}

async function triggerMonthlyFullUpdate() {
  if (!isAuthenticated.value) return
  loading.value = true
  try {
    // 使用auth对象确保有权限调用云函数
    const auth = app.auth()
    await auth.anonymousAuthProvider().signIn()
    
    const result = await app.callFunction({ 
      name: 'crawler_node_v2',
      data: { Action: 'monthlyFullUpdate' }
    })
    console.log('每月全量更新执行结果:', result)
    if (result && result.result) {
      alert(`每月全量更新执行完成，更新了 ${result.result.count || 0} 个播客`)
    } else {
      alert('每月全量更新执行完成，但未返回处理结果')
    }
  } catch (error) {
    console.error('执行失败:', error)
    alert('执行失败: ' + (error.message || '网络请求错误'))
  }
  loading.value = false
}

async function initPodcastStats() {
  if (!isAuthenticated.value) return
  loading.value = true
  try {
    // 使用auth对象确保有权限调用云函数
    const auth = app.auth()
    await auth.anonymousAuthProvider().signIn()
    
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

// 在组件挂载时检查本地存储中是否有认证信息
onMounted(() => {
  // 检查本地存储中是否有认证信息
  const storedAuth = localStorage.getItem('podcastAdminAuth')
  const authTime = localStorage.getItem('podcastAdminAuthTime')
  
  if (storedAuth === 'true' && authTime) {
    // 检查认证时间是否在24小时内
    const now = Date.now()
    const authTimestamp = parseInt(authTime)
    const authExpired = now - authTimestamp > 24 * 60 * 60 * 1000 // 24小时
    
    if (!authExpired) {
      isAuthenticated.value = true
      fetchUrls()
    } else {
      // 认证已过期，清除存储
      localStorage.removeItem('podcastAdminAuth')
      localStorage.removeItem('podcastAdminAuthTime')
    }
  }
})
</script>

<style scoped>
</style>