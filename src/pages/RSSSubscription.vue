<template>
  <div class="min-h-screen bg-[#f8f8f8]">
    <!-- 顶部栏 -->
    <div class="w-full bg-[#f6bf37] py-5 px-4 md:px-8 flex flex-col md:flex-row md:items-center md:justify-between shadow">
      <div>
        <div class="text-2xl md:text-3xl font-bold text-gray-900 mb-1">精选RSS播客列表</div>
        <div class="text-sm text-gray-700">
          发现优质播客，获取RSS订阅链接，享受自由的播客体验
        </div>
      </div>
      <div class="flex flex-col items-end gap-1 text-gray-700 text-right mt-2 md:mt-0">
        <router-link to="/" class="text-sm bg-white/20 hover:bg-white/30 text-gray-800 px-3 py-1 rounded-full transition-colors duration-200 font-medium">
          返回首页
        </router-link>
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="max-w-5xl mx-auto px-4 py-6">
      <!-- 搜索和筛选区域 -->
      <div class="bg-white rounded-xl shadow p-4 mb-4">
        <div class="flex flex-col md:flex-row gap-4">
          <!-- 搜索框 -->
          <div class="flex-1">
            <div class="relative">
              <input
                v-model="searchQuery"
                type="text"
                placeholder="搜索播客名称、作者或描述..."
                class="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#f6bf37] focus:border-transparent"
                @input="handleSearch"
              />
              <div class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
              </div>
            </div>
          </div>
          
          <!-- 分类筛选 -->
          <div class="md:w-48">
            <select
              v-model="selectedCategory"
              @change="handleCategoryChange"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#f6bf37] focus:border-transparent"
            >
              <option value="">全部分类</option>
              <option v-for="category in categories" :key="category" :value="category">
                {{ category }}
              </option>
            </select>
          </div>
          
          <!-- 排序 -->
          <div class="md:w-48">
            <select
              v-model="sortBy"
              @change="handleSortChange"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#f6bf37] focus:border-transparent"
            >
              <option value="episodes_count">按节目数排序</option>
              <option value="title">按名称排序</option>
              <option value="latest_update">按更新时间排序</option>
            </select>
          </div>
        </div>
      </div>

      <!-- 统计信息 -->
      <div class="bg-white rounded-xl shadow p-3 mb-4">
        <div class="flex items-center justify-between">
          <div class="text-lg font-semibold text-gray-800">
            共 {{ totalCount }} 个RSS播客
          </div>
          <div class="text-sm text-gray-600">
            第 {{ currentPage }} 页，共 {{ totalPages }} 页
          </div>
        </div>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-[#f6bf37]"></div>
        <span class="ml-3 text-gray-600">正在从云端加载播客数据...</span>
      </div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
        <div class="text-red-600 font-semibold mb-2">加载失败</div>
        <div class="text-red-500 text-sm mb-4">{{ error }}</div>
        <button
          @click="loadPodcasts"
          class="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
        >
          重新加载
        </button>
      </div>

      <!-- 播客列表 -->
      <div v-else class="bg-white rounded-xl shadow overflow-hidden">
        <div v-if="filteredPodcasts.length === 0" class="p-8 text-center text-gray-500">
          <div class="text-2xl mb-2">📻</div>
          <div class="text-lg font-semibold mb-2">暂无播客数据</div>
          <div class="text-sm">请尝试调整搜索条件或稍后再试</div>
        </div>
        
        <div v-else class="divide-y divide-gray-200">
          <div
            v-for="podcast in paginatedPodcasts"
            :key="podcast.album_id_rss || podcast._id"
            class="p-4 hover:bg-gray-50 transition-colors duration-200"
          >
            <div class="flex items-start space-x-3">
              <!-- 播客封面 -->
              <div class="flex-shrink-0">
                <img
                  :src="getPodcastCover(podcast)"
                  :alt="podcast.title"
                  :data-podcast="JSON.stringify({cover_filename: podcast.cover_filename, album_id_rss: podcast.album_id_rss})"
                  @error="handleImageError"
                  class="w-12 h-12 md:w-14 md:h-14 rounded-lg object-cover shadow-sm"
                />
              </div>
              
              <!-- 播客信息 -->
              <div class="flex-1 min-w-0">
                <div class="flex items-start justify-between">
                  <div class="flex-1">
                    <h3 class="text-base font-bold text-gray-900 mb-1">{{ podcast.title }}</h3>
                    
                    <!-- 主播、分类和元数据整合到一行 -->
                    <div class="flex flex-wrap items-center gap-1 md:gap-2 mb-2 text-xs text-gray-600">
                      <!-- 主播信息 -->
                      <span class="flex items-center">
                        <svg class="w-3 h-3 mr-1 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                          <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"></path>
                        </svg>
                        {{ podcast.author || podcast.itunes_author }}
                      </span>
                      
                      <!-- 分类标签 -->
                      <span 
                        v-for="cat in getCategoryArray(podcast.category)" 
                        :key="cat"
                        class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"
                      >
                        {{ cat }}
                      </span>
                      
                      <!-- 分隔符 -->
                      <span class="text-gray-300">•</span>
                      
                      <!-- 期数 -->
                      <span class="flex items-center">
                        <svg class="w-3 h-3 mr-1 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                        {{ podcast.episodes_count || 0 }} 期
                      </span>
                      
                      <!-- 分隔符 -->
                      <span class="text-gray-300">•</span>
                      
                      <!-- 语言 -->
                      <span class="hidden md:flex items-center">
                        <svg class="w-3 h-3 mr-1 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"></path>
                        </svg>
                        {{ podcast.language || '中文' }}
                      </span>
                      
                      <!-- 分隔符 -->
                      <span class="hidden md:inline text-gray-300">•</span>
                      
                      <!-- 更新时间 -->
                      <span class="flex items-center">
                        <svg class="w-3 h-3 mr-1 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"></path>
                        </svg>
                        <span class="hidden sm:inline">{{ formatDate(podcast.latest_update) }}</span>
                        <span class="sm:hidden">{{ formatDateShort(podcast.latest_update) }}</span>
                      </span>
                    </div>
                    
                    <!-- 描述 -->
                    <p class="text-xs text-gray-600 line-clamp-2">
                      {{ podcast.description }}
                    </p>
                  </div>
                  
                  <!-- 操作按钮 -->
                  <div class="flex flex-col space-y-1 ml-2 md:ml-3">
                    <button
                      @click="copyRSSLink(podcast)"
                      class="flex items-center justify-center px-2 md:px-3 py-1 md:py-1.5 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-xs font-medium"
                    >
                      <svg class="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z"></path>
                        <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z"></path>
                      </svg>
                      <span class="hidden sm:inline">复制RSS</span>
                      <span class="sm:hidden">RSS</span>
                    </button>
                    <button
                      @click="openXiaoyuzhou(podcast)"
                      class="flex items-center justify-center px-2 md:px-3 py-1 md:py-1.5 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors text-xs font-medium"
                    >
                      <svg class="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clip-rule="evenodd"></path>
                      </svg>
                      <span class="hidden sm:inline">小宇宙</span>
                      <span class="sm:hidden">宇宙</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 分页 -->
      <div v-if="totalPages > 1" class="flex justify-center mt-6">
        <nav class="flex items-center space-x-2">
          <button
            @click="changePage(currentPage - 1)"
            :disabled="currentPage === 1"
            class="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            上一页
          </button>
          
          <div class="flex items-center space-x-1">
            <button
              v-for="page in visiblePages"
              :key="page"
              @click="changePage(page)"
              :class="[
                'px-3 py-2 text-sm font-medium rounded-md',
                page === currentPage
                  ? 'bg-[#f6bf37] text-white'
                  : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50'
              ]"
            >
              {{ page }}
            </button>
          </div>
          
          <button
            @click="changePage(currentPage + 1)"
            :disabled="currentPage === totalPages"
            class="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            下一页
          </button>
        </nav>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { app, ensureLogin } from '../utils/cloudbase.js'
import { getPodcastCoverUrl } from '../config/cloudbase.js'

// 响应式数据
const podcasts = ref([])
const loading = ref(false)
const error = ref(null)
const searchQuery = ref('')
const selectedCategory = ref('')
const sortBy = ref('episodes_count')
const currentPage = ref(1)
const pageSize = 20

// 计算属性
const categories = computed(() => {
  const cats = []
  podcasts.value.forEach(p => {
    if (p.category) {
      if (Array.isArray(p.category)) {
        cats.push(...p.category)
      } else {
        cats.push(p.category)
      }
    }
  })
  return [...new Set(cats)].sort()
})

const filteredPodcasts = computed(() => {
  let filtered = podcasts.value

  // 搜索过滤
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(podcast => 
      podcast.title?.toLowerCase().includes(query) ||
      podcast.author?.toLowerCase().includes(query) ||
      podcast.itunes_author?.toLowerCase().includes(query) ||
      podcast.description?.toLowerCase().includes(query)
    )
  }

  // 分类过滤
  if (selectedCategory.value) {
    filtered = filtered.filter(podcast => {
      if (Array.isArray(podcast.category)) {
        return podcast.category.includes(selectedCategory.value)
      }
      return podcast.category === selectedCategory.value
    })
  }

  // 排序
  filtered.sort((a, b) => {
    switch (sortBy.value) {
      case 'episodes_count':
        return (b.episodes_count || 0) - (a.episodes_count || 0)
      case 'title':
        return (a.title || '').localeCompare(b.title || '')
      case 'latest_update':
        return new Date(b.latest_update || 0) - new Date(a.latest_update || 0)
      default:
        return 0
    }
  })

  return filtered
})

const totalCount = computed(() => filteredPodcasts.value.length)
const totalPages = computed(() => Math.ceil(totalCount.value / pageSize))

const paginatedPodcasts = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  const end = start + pageSize
  return filteredPodcasts.value.slice(start, end)
})

const visiblePages = computed(() => {
  const pages = []
  const maxVisible = 5
  let start = Math.max(1, currentPage.value - Math.floor(maxVisible / 2))
  let end = Math.min(totalPages.value, start + maxVisible - 1)
  
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1)
  }
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
})

// 方法
const getCategoryArray = (category) => {
  if (!category) return []
  if (Array.isArray(category)) {
    // 限制最多显示两个分类
    return category.slice(0, 2)
  }
  return [category]
}

const loadPodcasts = async () => {
  loading.value = true
  error.value = null
  
  try {
    // 确保用户已登录
    await ensureLogin()
    
    // 从云端数据库读取播客数据
    const db = app.database()
    const collection = db.collection('podcast_info')
    
    console.log('🔄 正在从云端数据库加载播客数据...')
    
    const result = await collection.limit(1000).get()
    
    if (result.data && result.data.length > 0) {
      // 过滤掉包含 ximalaya 的数据
      const filteredData = result.data.filter(podcast => {
        const hasXimalaya = 
          podcast.link?.includes('ximalaya') ||
          podcast.rss_url?.includes('ximalaya') ||
          podcast.image_url?.includes('ximalaya')
        return !hasXimalaya
      })
      
      podcasts.value = filteredData
      console.log(`✅ 成功从云端加载 ${result.data.length} 个播客，过滤后剩余 ${filteredData.length} 个播客`)
      
      if (result.data.length > filteredData.length) {
        console.log(`🗑️ 已过滤掉 ${result.data.length - filteredData.length} 个包含 ximalaya 的播客`)
      }
    } else {
      console.log('⚠️ 云端数据库为空，使用静态数据作为备用')
      // 如果云端数据为空，使用静态数据作为备用
      await loadStaticData()
    }
  } catch (err) {
    console.error('❌ 从云端加载数据失败:', err)
    error.value = `加载失败: ${err.message}`
    
    // 降级到静态数据
    try {
      await loadStaticData()
    } catch (staticErr) {
      console.error('❌ 静态数据加载也失败:', staticErr)
      error.value = `数据加载失败: ${err.message}`
    }
  } finally {
    loading.value = false
  }
}

const loadStaticData = async () => {
  try {
    const response = await fetch('/podcast_info.json')
    if (response.ok) {
      const data = await response.json()
      
      // 过滤掉包含 ximalaya 的数据
      const filteredData = data.filter(podcast => {
        const hasXimalaya = 
          podcast.link?.includes('ximalaya') ||
          podcast.rss_url?.includes('ximalaya') ||
          podcast.image_url?.includes('ximalaya')
        return !hasXimalaya
      })
      
      podcasts.value = filteredData
      console.log(`✅ 成功加载静态数据 ${data.length} 个播客，过滤后剩余 ${filteredData.length} 个播客`)
      
      if (data.length > filteredData.length) {
        console.log(`🗑️ 已过滤掉 ${data.length - filteredData.length} 个包含 ximalaya 的播客`)
      }
    } else {
      throw new Error('静态数据文件不存在')
    }
  } catch (err) {
    throw new Error(`静态数据加载失败: ${err.message}`)
  }
}

const getPodcastCover = (podcast) => {
  return getPodcastCoverUrl(podcast)
}

const handleImageError = (event) => {
  const img = event.target
  const podcast = img.dataset.podcast ? JSON.parse(img.dataset.podcast) : null
  
  // 如果当前使用的是image_url，尝试使用cover_filename
  if (podcast && img.src.includes('image.xyzcdn.net') && podcast.cover_filename) {
    img.src = getPodcastCoverUrl({ cover_filename: podcast.cover_filename })
    return
  }
  
  // 如果当前使用的是cover_filename，尝试使用album_id_rss
  if (podcast && img.src.includes('covers/') && img.src.includes(podcast.cover_filename) && podcast.album_id_rss) {
    img.src = getPodcastCoverUrl({ album_id_rss: podcast.album_id_rss })
    return
  }
  
  // 最终备用：显示默认图标
  img.style.display = 'none'
  const parent = img.parentElement
  
  // 检查是否已经有备用图标，避免重复添加
  if (parent.querySelector('.fallback-icon')) {
    return
  }
  
  const fallback = document.createElement('div')
  fallback.className = 'w-16 h-16 rounded-lg bg-gray-200 flex items-center justify-center fallback-icon'
  fallback.innerHTML = `
    <svg class="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
      <path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd"></path>
    </svg>
  `
  parent.appendChild(fallback)
}

const copyRSSLink = async (podcast) => {
  // 优先使用数据中的RSS URL
  let rssUrl = podcast.rss_url
  
  // 如果没有RSS URL，使用小宇宙的RSS Hub链接
  if (!rssUrl && podcast.album_id_rss) {
    rssUrl = `https://rsshub.app/xiaoyuzhou/podcast/${podcast.album_id_rss}`
  }
  
  if (!rssUrl) {
    showToast('该播客暂无RSS链接', 'error')
    return
  }
  
  try {
    await navigator.clipboard.writeText(rssUrl)
    showToast('RSS链接已复制到剪贴板', 'success')
  } catch (err) {
    console.error('复制失败:', err)
    showToast('复制失败，请手动复制', 'error')
  }
}

const openXiaoyuzhou = (podcast) => {
  let url = podcast.link
  
  // 如果没有直接链接，使用album_id_rss构建链接
  if (!url && podcast.album_id_rss) {
    url = `https://www.xiaoyuzhou.fm/podcast/${podcast.album_id_rss}`
  }
  
  if (url) {
    window.open(url, '_blank')
  } else {
    showToast('该播客暂无小宇宙链接', 'error')
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const handleCategoryChange = () => {
  currentPage.value = 1
}

const handleSortChange = () => {
  currentPage.value = 1
}

const changePage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

const formatDate = (dateString) => {
  if (!dateString) return '未知时间'
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('zh-CN')
  } catch {
    return '未知时间'
  }
}

const formatDateShort = (dateString) => {
  if (!dateString) return '未知'
  try {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now - date)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 1) return '今天'
    if (diffDays === 2) return '昨天'
    if (diffDays <= 7) return `${diffDays}天前`
    if (diffDays <= 30) return `${Math.floor(diffDays / 7)}周前`
    if (diffDays <= 365) return `${Math.floor(diffDays / 30)}月前`
    
    return `${date.getMonth() + 1}/${date.getDate()}`
  } catch {
    return '未知'
  }
}

const showToast = (message, type = 'info') => {
  // 简单的toast提示
  const toast = document.createElement('div')
  toast.className = `fixed top-4 right-4 px-4 py-2 rounded-lg text-white z-50 ${
    type === 'success' ? 'bg-green-500' : 
    type === 'error' ? 'bg-red-500' : 'bg-blue-500'
  }`
  toast.textContent = message
  document.body.appendChild(toast)
  
  setTimeout(() => {
    document.body.removeChild(toast)
  }, 3000)
}

// 监听器
watch([searchQuery, selectedCategory, sortBy], () => {
  currentPage.value = 1
})

// 生命周期
onMounted(() => {
  loadPodcasts()
})
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>