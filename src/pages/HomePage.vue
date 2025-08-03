<template>
  <div class="min-h-screen bg-[#f8f8f8]">
    <!-- 顶部栏 -->
    <div class="w-full bg-[#f6bf37] py-5 px-4 md:px-8 flex flex-col md:flex-row md:items-center md:justify-between shadow">
      <div>
        <div class="text-2xl md:text-3xl font-bold text-gray-900 mb-1">小宇宙播客查询工具</div>
        <div class="flex flex-wrap items-center gap-4">
          <button @click="handleMBTIClick" class="text-sm bg-white/20 hover:bg-white/30 text-gray-800 px-3 py-1 rounded-full transition-colors duration-200 font-medium">
            🧠 MBTI个性化推荐
          </button>
          <button @click="handleRSSClick" class="text-sm bg-white/20 hover:bg-white/30 text-gray-800 px-3 py-1 rounded-full transition-colors duration-200 font-medium">
            📡 RSS 订阅源
          </button>
        </div>
      </div>
      <div class="flex flex-col items-end gap-1 text-gray-700 text-right mt-2 md:mt-0">
        <div>
          <span v-if="latestUpdate">最近更新：{{ formatDate(latestUpdate) }}　</span>
          共 {{ total }} 个播客
        </div>
        <div>
          <a href="https://tengblog.com/posts/xyzrank" target="_blank" class="text-sm text-gray-700 hover:text-[#d97706] underline transition-colors duration-200">
            by 马腾 | 发现你喜欢的播客节目
          </a>
        </div>
      </div>
    </div>

    <!-- 推荐按钮区 -->
    <div class="flex flex-wrap gap-4 justify-center bg-[#fef9e7] py-4 border-b border-[#f6bf37] px-2">
      <button @click="onRandomPodcast" class="bg-[#f6bf37] hover:bg-[#e6b02e] text-gray-900 font-bold px-6 py-3 rounded shadow-lg transition text-lg w-full sm:w-auto">🎧 随机推荐播客</button>
      <button @click="onRandomAudio" class="bg-[#f6bf37] hover:bg-[#e6b02e] text-gray-900 font-bold px-6 py-3 rounded shadow-lg transition text-lg w-full sm:w-auto">🎵 随机推荐声音</button>
      <button @click="showRankInput = true" class="bg-[#f6bf37] hover:bg-[#e6b02e] text-gray-900 font-bold px-6 py-3 rounded shadow-lg transition text-lg w-full sm:w-auto">&#129488; 查看你的播客排名</button>
    </div>

    <!-- 推荐节目/声音卡片区 -->
    <div v-if="recommendCard" class="flex justify-center bg-[#fef9e7] py-4 border-b border-[#f6bf37] px-2">
      <div v-if="recommendCard.type === 'rank'" class="bg-white rounded-xl shadow p-5 w-full max-w-xl border-t-4 border-[#f6bf37] flex flex-col gap-2">
        <div class="flex items-center gap-2 text-[#f6bf37] text-lg mb-1">
          <span>🏆 你的播客排名</span>
        </div>
        <div class="text-xl font-bold text-gray-900 mb-1">{{ recommendCard.title }}</div>
        <div class="text-sm text-gray-600 mb-1 flex items-center gap-2">
          <span>by {{ recommendCard.host }}</span>
          <div class="inline-block text-xs px-2 py-0.5 rounded bg-[#fef9e7] text-[#d97706] font-bold max-w-xs truncate" v-if="recommendCard.category">{{ recommendCard.category }}</div>
        </div>
        <div class="text-gray-700 text-base mb-2 line-clamp-1">{{ recommendCard.description }}</div>
        <div class="flex flex-wrap items-center gap-6 text-gray-500 text-base font-bold mt-2">
          <span>📈 {{ formatSubscribeCount(recommendCard.subscribeCount) }}</span>
          <span>📚 {{ recommendCard.episodeCount }}期</span>
        </div>
        <div class="text-gray-700 text-base mt-2">全站排名：<span class="font-bold text-[#f6bf37]">{{ recommendCard.globalRank }}</span> / {{ recommendCard.totalCount }}</div>
        <div class="text-gray-700 text-base">分类"{{ recommendCard.category }}"内排名：<span class="font-bold text-[#f6bf37]">{{ recommendCard.categoryRank }}</span> / {{ recommendCard.categoryCount }}</div>
        <div class="mt-2">
          <a :href="recommendCard.link" target="_blank" class="bg-[#f6bf37] hover:bg-[#e6b02e] text-gray-900 px-4 py-1 rounded transition font-bold w-full block text-center sm:w-auto sm:inline-block">小宇宙原始页面</a>
        </div>
      </div>
      <div v-else class="bg-white rounded-xl shadow p-5 w-full max-w-xl border-t-4 border-[#f6bf37] flex flex-col gap-2">
        <div class="flex items-center gap-2 text-[#f6bf37] text-lg mb-1">
          <span v-if="recommendCard.type === 'podcast'">🎧 推荐播客节目</span>
          <span v-else>🎵 推荐播客声音</span>
        </div>
        <div class="text-xl font-bold text-gray-900 mb-1">
          {{ recommendCard.title }}
        </div>
        <div class="text-sm text-gray-600 mb-1 flex items-center gap-2" v-if="recommendCard.type === 'podcast' && recommendCard.host">
          <span>by {{ recommendCard.host }}</span>
          <div
            class="inline-block text-xs px-2 py-0.5 rounded bg-[#fef9e7] text-[#d97706] font-bold max-w-xs truncate"
            v-if="recommendCard.category"
          >
            {{ recommendCard.category }}
          </div>
        </div>
        <div class="text-sm text-gray-600 mb-1" v-if="recommendCard.type === 'audio' && recommendCard.podcast">来自节目：<span class="font-bold">{{ recommendCard.podcast.title }}</span> <span v-if="recommendCard.podcast.host">by {{ recommendCard.podcast.host }}</span></div>
        <div class="text-gray-700 text-base mb-2 line-clamp-1">{{ recommendCard.description }}</div>
        <div class="flex flex-wrap items-center gap-6 text-gray-500 text-base font-bold mt-2">
          <span v-if="recommendCard.subscribeCount">📈 {{ formatSubscribeCount(recommendCard.subscribeCount) }}</span>
          <span v-if="recommendCard.episodeCount || recommendCard.episodes">📚 {{ recommendCard.episodeCount || recommendCard.episodes }}期</span>
          <span v-if="recommendCard.type === 'audio' && recommendCard.playCount">▶️ 收听 {{ recommendCard.playCount }}</span>
          <span v-if="recommendCard.type === 'audio' && recommendCard.commentCount">💬 评论 {{ recommendCard.commentCount }}</span>
        </div>
        <div v-if="recommendCard.type === 'audio' ? (recommendCard.track_id || recommendCard.link) : (recommendCard.link || recommendCard.audioUrl || (recommendCard.podcast && recommendCard.podcast.link))" class="mt-2">
          <a
            :href="
              recommendCard.type === 'audio'
                ? (recommendCard.track_id
                    ? `https://www.xiaoyuzhoufm.com/episode/${recommendCard.track_id}`
                    : recommendCard.link)
                : (recommendCard.link || recommendCard.audioUrl || (recommendCard.podcast && recommendCard.podcast.link))
            "
            target="_blank"
            class="bg-[#f6bf37] hover:bg-[#e6b02e] text-gray-900 px-4 py-1 rounded transition font-bold w-full block text-center sm:w-auto sm:inline-block"
          >收听</a>
        </div>
      </div>
    </div>

    <!-- 搜索与筛选区 -->
    <div class="w-full max-w-7xl mx-auto px-4 md:px-6">
      <div class="flex flex-wrap gap-2 justify-center items-center py-6 bg-white shadow-sm rounded-lg mt-4 px-4">
        <input
          v-model="search"
          @input="onSearch"
          @keyup.enter="onSearch"
          placeholder="搜索播客名称、作者或描述..."
          class="border border-gray-300 rounded px-3 py-2 flex-1 min-w-[180px] max-w-xs w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-[#f6bf37]"
          :disabled="loading"
        />
        <select v-model="category" @change="onSearch" class="border border-gray-300 rounded px-3 py-2 flex-1 min-w-[120px] max-w-xs w-full sm:w-40">
          <option value="">全部分类</option>
          <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
        </select>
        <select v-model="sort" @change="onSearch" class="border border-gray-300 rounded px-3 py-2 flex-1 min-w-[120px] max-w-xs w-full sm:w-40">
          <option value="subscribeCount">订阅数排序</option>
          <option value="title">节目名排序</option>
          <option value="episodeCount">节目数排序</option>
        </select>
        <select v-model="order" @change="onSearch" class="border border-gray-300 rounded px-3 py-2 flex-1 min-w-[120px] max-w-xs w-full sm:w-40">
          <option value="desc">降序（高到低）</option>
          <option value="asc">升序（低到高）</option>
        </select>
      </div>
    </div>

    <!-- 播客列表区 -->
    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#f6bf37]"></div>
      <div class="mt-2 text-gray-500">加载中...</div>
    </div>
    <div v-else-if="podcasts.length === 0" class="text-gray-500 text-center py-12">暂无数据</div>
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-2 md:px-4 py-8 max-w-7xl mx-auto w-full">
      <div v-for="podcast in podcasts" :key="podcast._id || podcast.id" class="bg-white rounded-xl shadow p-6 flex flex-col justify-between border-t-4 border-[#f6bf37] hover:shadow-lg transition-shadow duration-200">
        <div>
          <div class="text-lg font-bold text-gray-900 mb-1">
            <router-link :to="`/podcast/${podcast.id}`" class="hover:text-[#f6bf37] underline transition-colors duration-200">
              {{ podcast.title }}
            </router-link>
          </div>
          <div class="text-sm text-gray-600 mb-1">by {{ podcast.host }}</div>
          <div class="inline-block text-xs px-2 py-0.5 rounded bg-[#fef9e7] text-[#d97706] mb-2" v-if="podcast.category">{{ podcast.category }}</div>
          <div class="text-gray-700 text-sm mb-2 line-clamp-3">{{ podcast.description || '暂无描述' }}</div>
        </div>
        <div class="flex items-center justify-between mt-4 flex-wrap gap-2">
          <div class="flex items-center gap-4 text-gray-500 text-base font-bold">
            <span>📈 {{ formatSubscribeCount(podcast.subscribeCount) }}</span>
            <span>📚 {{ podcast.episodeCount || podcast.episodes || '—' }}期</span>
          </div>
          <a :href="podcast.link || '#'" target="_blank" class="bg-[#f6bf37] hover:bg-[#e6b02e] text-gray-900 px-4 py-1 rounded transition font-bold w-full sm:w-auto text-center">收听</a>
        </div>
      </div>
    </div>

    <!-- 分页 -->
    <div v-if="total > pageSize" class="flex justify-center mt-8 gap-2 mb-12">
      <button
        :disabled="page === 1"
        @click="page-- && loadPodcasts()"
        class="px-4 py-2 rounded bg-gray-200 text-gray-700 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >‹ 上一页</button>
      
      <!-- 页码按钮 -->
      <div class="flex gap-1">
        <button
          v-for="pageNum in visiblePages"
          :key="pageNum"
          @click="page = pageNum; loadPodcasts()"
          :class="[
            'px-3 py-2 rounded transition',
            page === pageNum 
              ? 'bg-[#f6bf37] text-gray-900 font-medium' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          ]"
        >
          {{ pageNum }}
        </button>
      </div>
      
      <button
        :disabled="page === totalPages"
        @click="page++ && loadPodcasts()"
        class="px-4 py-2 rounded bg-gray-200 text-gray-700 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >下一页 ›</button>
    </div>

    <!-- 底部管理面板 -->
    <div v-if="showAdmin" class="bg-gray-100 border-t-2 border-[#f6bf37] py-6 px-4">
      <div class="max-w-7xl mx-auto">
        <!-- 登录验证 -->
        <div v-if="!adminLoggedIn" class="text-center">
          <h3 class="text-lg font-bold mb-4">管理员登录</h3>
          <div class="flex justify-center gap-2 mb-4">
            <input 
              v-model="adminPassword" 
              type="password" 
              placeholder="输入管理密码" 
              class="border border-gray-300 rounded px-3 py-2 w-64"
              @keyup.enter="checkAdminPassword"
            />
            <button @click="checkAdminPassword" class="px-4 py-2 bg-[#f6bf37] text-gray-900 rounded hover:bg-[#e6b02e] font-bold">
              登录
            </button>
          </div>
          <div v-if="adminError" class="text-red-500 text-sm">{{ adminError }}</div>
        </div>

        <!-- 管理功能 -->
        <div v-else>
          <h3 class="text-lg font-bold mb-4 text-center">🔧 管理面板</h3>
          
          <!-- 主要爬虫操作按钮 -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <button @click="triggerCrawler('dailyUserSubmit')" :disabled="adminLoading" class="px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 font-bold text-sm flex flex-col items-center">
              <span class="text-lg mb-1">📅</span>
              <span>{{ adminLoading && currentCrawlerType === 'dailyUserSubmit' ? '执行中...' : '每日用户提交' }}</span>
              <span class="text-xs opacity-80 mt-1">优先处理新提交链接</span>
            </button>
            <button @click="triggerCrawler('weeklyUpdate')" :disabled="adminLoading" class="px-4 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:opacity-50 font-bold text-sm flex flex-col items-center">
              <span class="text-lg mb-1">📊</span>
              <span>{{ adminLoading && currentCrawlerType === 'weeklyUpdate' ? '执行中...' : '周更新热门' }}</span>
              <span class="text-xs opacity-80 mt-1">更新TOP100播客</span>
            </button>
            <button @click="triggerCrawler('monthlyUpdate')" :disabled="adminLoading" class="px-4 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 font-bold text-sm flex flex-col items-center">
              <span class="text-lg mb-1">🗓️</span>
              <span>{{ adminLoading && currentCrawlerType === 'monthlyUpdate' ? '执行中...' : '月度全量更新' }}</span>
              <span class="text-xs opacity-80 mt-1">全面更新所有链接</span>
            </button>
          </div>

          <!-- 辅助功能按钮 -->
          <div class="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6">
            <button @click="triggerCrawler('emergencyUpdate')" :disabled="adminLoading" class="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50 font-bold text-xs">
              🚨 {{ adminLoading && currentCrawlerType === 'emergencyUpdate' ? '执行中...' : '紧急修复' }}
            </button>
            <button @click="triggerCrawler('testCrawler')" :disabled="adminLoading" class="px-3 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 disabled:opacity-50 font-bold text-xs">
              🧪 {{ adminLoading && currentCrawlerType === 'testCrawler' ? '测试中...' : '测试爬虫' }}
            </button>
            <button @click="quickAddUrl" class="px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 font-bold text-xs">
              ➕ 快速添加链接
            </button>
            <button @click="showCrawlerLogs = !showCrawlerLogs" class="px-3 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 font-bold text-xs">
              📋 {{ showCrawlerLogs ? '隐藏日志' : '查看日志' }}
            </button>
          </div>

          <!-- 自动爬虫说明 -->
          <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h4 class="font-bold text-blue-800 mb-3 flex items-center">
              🤖 自动爬虫逻辑说明
            </h4>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div class="bg-white p-3 rounded border-l-4 border-green-400">
                <div class="font-bold text-green-700 mb-1">📅 每日任务 (dailyUserSubmit)</div>
                <div class="text-gray-600">
                  • 每天凌晨1点自动执行<br>
                  • 优先处理用户新提交的链接 (最多10个)<br>
                  • 如果不足，补充旧的用户提交链接<br>
                  • 确保用户提交的内容及时更新
                </div>
              </div>
              <div class="bg-white p-3 rounded border-l-4 border-blue-400">
                <div class="font-bold text-blue-700 mb-1">📊 周更新 (weeklyUpdate)</div>
                <div class="text-gray-600">
                  • 每周一凌晨2点自动执行<br>
                  • 更新订阅数前100的热门播客<br>
                  • 更新查询次数最多的播客<br>
                  • 更新用户提交的热门链接
                </div>
              </div>
              <div class="bg-white p-3 rounded border-l-4 border-purple-400">
                <div class="font-bold text-purple-700 mb-1">🗓️ 月更新 (monthlyUpdate)</div>
                <div class="text-gray-600">
                  • 每月1号凌晨3点自动执行<br>
                  • 全面更新所有用户提交的链接<br>
                  • 按最后爬取时间排序<br>
                  • 确保数据的完整性和时效性
                </div>
              </div>
            </div>
          </div>

          <!-- 爬虫执行状态 -->
          <div v-if="crawlerResult" class="mb-6 p-4 bg-white rounded-lg shadow border-l-4 border-green-400">
            <h4 class="font-bold mb-2 flex items-center">
              📊 最近执行结果
              <span class="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded">{{ crawlerResult.type }}</span>
            </h4>
            <div class="text-sm text-gray-600 mb-2">执行时间: {{ crawlerResult.time }}</div>
            <div class="flex gap-4 mb-2">
              <span class="px-2 py-1 bg-green-100 text-green-800 rounded text-sm">✅ 成功: {{ crawlerResult.success }}</span>
              <span class="px-2 py-1 bg-red-100 text-red-800 rounded text-sm">❌ 失败: {{ crawlerResult.failed }}</span>
              <span class="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm">📊 总计: {{ crawlerResult.total }}</span>
            </div>
            <div v-if="crawlerResult.message" class="text-sm text-gray-700 bg-gray-50 p-2 rounded">{{ crawlerResult.message }}</div>
          </div>

          <!-- 其他操作按钮 -->
          <div class="flex justify-center gap-4 mb-6">
            <button @click="showCrawlerStats = !showCrawlerStats" class="px-6 py-3 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 font-bold">
              {{ showCrawlerStats ? '📊 隐藏统计' : '📊 查看统计' }}
            </button>
            <button @click="adminLoggedIn = false; adminPassword = ''" class="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 font-bold">
              🔒 退出登录
            </button>
          </div>

          <!-- 基础统计信息 -->
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div class="bg-white p-4 rounded-lg shadow text-center">
              <div class="text-2xl font-bold text-yellow-600">{{ adminStats.new }}</div>
              <div class="text-sm text-gray-600">待采集</div>
            </div>
            <div class="bg-white p-4 rounded-lg shadow text-center">
              <div class="text-2xl font-bold text-green-600">{{ adminStats.crawled }}</div>
              <div class="text-sm text-gray-600">已采集</div>
            </div>
            <div class="bg-white p-4 rounded-lg shadow text-center">
              <div class="text-2xl font-bold text-red-600">{{ adminStats.error }}</div>
              <div class="text-sm text-gray-600">失败</div>
            </div>
            <div class="bg-white p-4 rounded-lg shadow text-center">
              <div class="text-2xl font-bold text-blue-600">{{ adminStats.userSubmit }}</div>
              <div class="text-sm text-gray-600">用户提交</div>
            </div>
          </div>

          <!-- 详细爬虫统计 -->
          <div v-if="showCrawlerStats" class="bg-white rounded-lg shadow p-6 mb-6">
            <h4 class="font-bold mb-4 flex items-center">
              📊 详细爬虫统计
              <button @click="refreshCrawlerStats" :disabled="adminLoading" class="ml-2 px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600 disabled:opacity-50">
                {{ adminLoading ? '刷新中...' : '刷新' }}
              </button>
            </h4>
            
            <!-- 爬虫类型统计 -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div class="bg-green-50 p-3 rounded border-l-4 border-green-400">
                <div class="font-bold text-green-700">用户提交</div>
                <div class="text-2xl font-bold text-green-600">{{ crawlerStats.userSubmit || 0 }}</div>
                <div class="text-xs text-gray-600">user_submit</div>
              </div>
              <div class="bg-blue-50 p-3 rounded border-l-4 border-blue-400">
                <div class="font-bold text-blue-700">热门播客</div>
                <div class="text-2xl font-bold text-blue-600">{{ crawlerStats.topPodcasts || 0 }}</div>
                <div class="text-xs text-gray-600">weekly_update</div>
              </div>
              <div class="bg-purple-50 p-3 rounded border-l-4 border-purple-400">
                <div class="font-bold text-purple-700">查询热门</div>
                <div class="text-2xl font-bold text-purple-600">{{ crawlerStats.mostQueried || 0 }}</div>
                <div class="text-xs text-gray-600">most_queried</div>
              </div>
              <div class="bg-orange-50 p-3 rounded border-l-4 border-orange-400">
                <div class="font-bold text-orange-700">系统发现</div>
                <div class="text-2xl font-bold text-orange-600">{{ crawlerStats.system || 0 }}</div>
                <div class="text-xs text-gray-600">system</div>
              </div>
            </div>

            <!-- 最近爬取记录 -->
            <div class="mb-4">
              <h5 class="font-bold mb-2">🕒 最近爬取记录</h5>
              <div class="max-h-64 overflow-y-auto">
                <div v-if="recentCrawls.length === 0" class="text-gray-500 text-center py-4">
                  暂无爬取记录
                </div>
                <div v-else class="space-y-2">
                  <div v-for="crawl in recentCrawls" :key="crawl._id" class="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                    <div class="flex-1">
                      <div class="font-medium truncate">{{ crawl.album_name || '未知播客' }}</div>
                      <div class="text-xs text-gray-500">{{ crawl.url }}</div>
                    </div>
                    <div class="flex items-center gap-2">
                      <span :class="getStatusColor(crawl.status)" class="px-2 py-1 rounded text-xs font-medium">
                        {{ getStatusText(crawl.status) }}
                      </span>
                      <span class="text-xs text-gray-400">
                        {{ formatTime(crawl.last_crawled || crawl.created_at) }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 爬虫日志 -->
          <div v-if="showCrawlerLogs" class="bg-white rounded-lg shadow p-6 mb-6">
            <h4 class="font-bold mb-4 flex items-center">
              📋 爬虫执行日志
              <button @click="refreshCrawlerLogs" :disabled="adminLoading" class="ml-2 px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600 disabled:opacity-50">
                {{ adminLoading ? '刷新中...' : '刷新' }}
              </button>
            </h4>
            <div class="max-h-96 overflow-y-auto bg-gray-900 text-green-400 p-4 rounded font-mono text-sm">
              <div v-if="crawlerLogs.length === 0" class="text-gray-500">
                暂无日志记录
              </div>
              <div v-else>
                <div v-for="log in crawlerLogs" :key="log.id" class="mb-2">
                  <span class="text-gray-400">[{{ formatTime(log.timestamp) }}]</span>
                  <span :class="getLogColor(log.level)">{{ log.message }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部版权信息 -->
    <Footer :showAdmin="showAdmin" @toggleAdmin="showAdmin = !showAdmin" />

    <!-- 播客排名输入弹窗 -->
    <div v-if="showRankInput" class="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div class="bg-white rounded-xl shadow-lg p-8 w-full max-w-md relative">
        <button @click="showRankInput = false" class="absolute top-2 right-2 text-gray-500 hover:text-gray-800">✕</button>
        <div class="text-xl font-bold mb-4 text-gray-900">输入你的小宇宙播客链接</div>
        <input v-model="rankInput" placeholder="https://www.xiaoyuzhoufm.com/podcast/xxxxxx" class="border border-gray-300 rounded px-3 py-2 w-full mb-3 focus:outline-none focus:ring-2 focus:ring-[#f6bf37] text-black font-medium placeholder-gray-400" />
        <div v-if="rankError" class="text-red-600 mb-2 font-medium">{{ rankError }}</div>
        <button v-if="rankError === '我第一次知道这个播客，再点击下提交收录吧'" @click="onSubmitPodcastLink" class="bg-[#f6bf37] hover:bg-[#e6b02e] text-gray-900 font-bold px-6 py-2 rounded w-full">提交收录</button>
        <button v-else @click="onCheckRank" class="bg-[#f6bf37] hover:bg-[#e6b02e] text-gray-900 font-bold px-6 py-2 rounded w-full">查询排名</button>
      </div>
    </div>

    <!-- 快速添加链接弹窗 -->
    <div v-if="showQuickAdd" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-xl shadow-lg p-6 w-full max-w-md relative">
        <button @click="showQuickAdd = false" class="absolute top-2 right-2 text-gray-400 hover:text-gray-700">✕</button>
        <h3 class="text-lg font-bold mb-4">快速添加播客链接</h3>
        <form @submit.prevent="addUrl" class="space-y-4">
          <input 
            v-model="newUrl" 
            class="border border-gray-300 rounded px-3 py-2 w-full" 
            placeholder="输入小宇宙播客链接"
            @keyup.enter="addUrl"
          />
          <div class="flex gap-2">
            <button type="submit" :disabled="adminLoading || !newUrl" class="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50 flex-1">
              {{ adminLoading ? '添加中...' : '添加到采集队列' }}
            </button>
            <button type="button" @click="showQuickAdd = false" class="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600">
              取消
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { fetchPodcasts, fetchRandomPodcast, fetchRandomAudio, getLatestGetTime, getPodcastRankInfo, recordPodcastLink } from '../utils/api-manager';
import Footer from '../components/Footer.vue';
import cloudbase from '@cloudbase/js-sdk';

const router = useRouter();

const search = ref('');
const sort = ref('subscribeCount');
const order = ref('desc');
const category = ref('');
const podcasts = ref([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(20);
const categories = ref([]);
const recommendCard = ref(null);
const latestUpdate = ref('');
const showRankInput = ref(false);
const rankInput = ref('');
const rankError = ref('');
const rankResult = ref(null);

// 管理面板相关变量
const showAdmin = ref(false);
const adminLoading = ref(false);
const currentCrawlerType = ref('');
const adminStats = ref({ new: 0, crawled: 0, error: 0, userSubmit: 0 });
const adminUrls = ref([]);
const newUrl = ref('');
const adminLoggedIn = ref(false);
const adminPassword = ref('');
const adminError = ref('');
const showQuickAdd = ref(false);
const crawlerResult = ref(null);
const showCrawlerStats = ref(false);
const showCrawlerLogs = ref(false);
const crawlerStats = ref({
  userSubmit: 0,
  topPodcasts: 0,
  mostQueried: 0,
  system: 0
});
const recentCrawls = ref([]);
const crawlerLogs = ref([]);

function formatDate(dateStr) {
  if (!dateStr) return '';
  // 只取前10位 yyyy-mm-dd
  return dateStr.slice(0, 10);
}

const totalPages = computed(() => Math.ceil(total.value / pageSize.value));

// 计算可见的页码按钮
const visiblePages = computed(() => {
  const current = page.value;
  const total = totalPages.value;
  const maxVisible = 8; // 最多显示8个页码按钮
  
  if (total <= maxVisible) {
    // 如果总页数不多，显示所有页码
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  
  // 如果总页数很多，显示当前页附近的页码
  let start = Math.max(1, current - Math.floor(maxVisible / 2));
  let end = Math.min(total, start + maxVisible - 1);
  
  // 调整起始位置，确保显示maxVisible个按钮
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }
  
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
});

// 格式化订阅数为万为单位
function formatSubscribeCount(count) {
  if (!count || count === 0) return '0';
  if (count < 10000) return count.toString();
  return (count / 10000).toFixed(1) + '万';
}

const loading = ref(false);

async function loadPodcasts() {
  loading.value = true;
  try {
    const res = await fetchPodcasts({
      search: search.value,
      sort: sort.value,
      order: order.value,
      category: category.value,
      page: page.value,
      pageSize: pageSize.value
    });
    podcasts.value = res.data;
    total.value = res.total;
    
    // 只在第一次加载时获取分类
    if (categories.value.length === 0) {
      // 从当前数据中提取分类，避免额外请求
      const cats = new Set();
      res.data.forEach(p => {
        if (p.category) cats.add(p.category);
      });
      categories.value = Array.from(cats);
      
      // 如果分类不够多，再异步获取更多
      if (categories.value.length < 10) {
        fetchPodcasts({ page: 1, pageSize: 200 }).then(moreRes => {
          const moreCats = new Set(categories.value);
          moreRes.data.forEach(p => {
            if (p.category) moreCats.add(p.category);
          });
          categories.value = Array.from(moreCats);
        });
      }
    }
    
    // 只在第一次加载时获取最新更新日期
    if (!latestUpdate.value) {
      getLatestGetTime().then(date => {
        latestUpdate.value = date;
      });
    }
  } finally {
    loading.value = false;
  }
}

// 防抖搜索 - 延长延迟时间，避免频繁响应
let searchTimeout = null;
function onSearch(event) {
  page.value = 1;
  
  // 清除之前的定时器
  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }
  
  // 如果是搜索输入，延迟800ms执行（用户输入完成后）
  if (event && event.type === 'input') {
    searchTimeout = setTimeout(() => {
      loadPodcasts();
    }, 800);
  } else {
    // 如果是下拉选择或回车，立即执行
    loadPodcasts();
  }
}

function onRandomPodcast() {
  fetchRandomPodcast().then(res => {
    recommendCard.value = {
      ...res.data,
      type: 'podcast'
    };
  });
}

function onRandomAudio() {
  fetchRandomAudio().then(res => {
    console.log('随机音频结果:', res.data);
    console.log('音频ID:', res.data.track_id || res.data.id);
    recommendCard.value = {
      ...res.data,
      type: 'audio'
    };
  }).catch(error => {
    console.error('获取随机音频失败:', error);
  });
}

// 测试特定音频ID的函数 (仅在控制台输出，不弹窗)
async function testSpecificAudio() {
  try {
    console.log('🔍 测试云端音频数据连接...');
    
    // 测试随机音频功能
    const { fetchRandomAudio } = await import('../utils/api-direct');
    const result = await fetchRandomAudio();
    
    console.log('✅ 云端随机音频获取成功:', result.data.title);
    console.log('📊 音频详情:', {
      id: result.data.id,
      track_id: result.data.track_id,
      title: result.data.title,
      podcast_name: result.data.podcast_name,
      duration: result.data.duration
    });
    
    // 测试特定ID
    const targetId = '5fd21639dee9c1e16d4e17d7';
    console.log('🎯 注意: 如需查找特定音频ID', targetId, '请手动调用 window.searchSpecificAudio()');
    
  } catch (error) {
    console.error('❌ 云端音频连接测试失败:', error);
  }
}

// 搜索特定音频ID的函数
async function searchSpecificAudio() {
  const targetId = '5fd21639dee9c1e16d4e17d7';
  console.log('🔍 搜索特定音频ID:', targetId);
  
  try {
    const { getAudiosData } = await import('../utils/api-direct');
    const audios = await getAudiosData();
    
    const targetAudio = audios.find(audio => 
      audio.track_id === targetId || 
      audio.id === targetId || 
      audio._id === targetId ||
      audio.original_id === targetId
    );
    
    if (targetAudio) {
      console.log('✅ 找到目标音频:', targetAudio);
    } else {
      console.log('❌ 未找到目标音频ID:', targetId);
      console.log('📋 数据库中共有', audios.length, '条音频记录');
    }
  } catch (error) {
    console.error('❌ 搜索失败:', error);
  }
}

// 静默测试连接
setTimeout(() => {
  testSpecificAudio();
}, 1000);

// 在开发环境下暴露测试函数到全局
if (import.meta.env.DEV) {
  window.searchSpecificAudio = searchSpecificAudio;
}

function handleMBTIClick() {
  console.log('🧠 点击MBTI按钮，准备跳转...');
  try {
    router.push('/mbti-recommendation');
    console.log('✅ MBTI跳转成功');
  } catch (error) {
    console.error('❌ MBTI跳转失败:', error);
  }
}

function handleRSSClick() {
  console.log('📡 点击RSS按钮，准备跳转...');
  try {
    router.push('/rss');
    console.log('✅ RSS跳转成功');
  } catch (error) {
    console.error('❌ RSS跳转失败:', error);
  }
}

function goToMBTI() {
  console.log('跳转到MBTI页面');
  router.push('/mbti-recommendation');
}

function goToRSSFeed() {
  console.log('跳转到RSS页面');
  try {
    router.push('/rss');
  } catch (error) {
    console.error('路由跳转失败:', error);
  }
}

async function onCheckRank() {
  rankError.value = '';
  rankResult.value = null;
  // 新增：判断是否为单期节目链接
  if (/xiaoyuzhoufm\.com\/episode\//.test(rankInput.value)) {
    rankError.value = '这是具体节目的链接，我需要播客节目的链接';
    return;
  }
  try {
    const info = await getPodcastRankInfo(rankInput.value);
    if (!info) {
      rankError.value = '我第一次知道这个播客，再点击下提交收录吧';
      return;
    }
    recommendCard.value = { ...info, type: 'rank' };
    showRankInput.value = false;
  } catch (e) {
    console.error('查询排名失败:', e);
    // 修改错误提示，提示用户可以提交收录
    rankError.value = '我第一次知道这个播客，再点击下提交收录吧';
  }
}

async function onSubmitPodcastLink() {
  if (!rankInput.value) return;
  try {
    // 先进行匿名登录，解决认证问题
    await adminApp.auth().signInAnonymously();
    
    const result = await recordPodcastLink(rankInput.value);
    rankError.value = result.message || '提交成功，也许数据明天就更新了';
    // 提交成功后关闭弹窗
    if (!rankError.value.includes('失败')) {
      setTimeout(() => {
        showRankInput.value = false;
      }, 1500);
    }
  } catch (error) {
    console.error('提交链接失败:', error);
    rankError.value = '提交失败，请稍后重试';
  }
}

// 管理面板相关函数
const ENV_ID = 'podcast-tool-4gp3wuuv7c2e4074'
const adminApp = cloudbase.init({ env: ENV_ID })
const adminDb = adminApp.database()

// 管理员密码验证
function checkAdminPassword() {
  adminError.value = ''
  if (adminPassword.value === 'matengfei') {
    adminLoggedIn.value = true
    fetchAdminUrls()
  } else {
    adminError.value = '密码错误'
  }
}

// 快速添加链接
function quickAddUrl() {
  showQuickAdd.value = true
  newUrl.value = ''
}

function getStatusColor(status) {
  if (status === 'crawled') return 'bg-green-100 text-green-800'
  if (status === 'error') return 'bg-red-100 text-red-800'
  return 'bg-yellow-100 text-yellow-800'
}

function getStatusText(status) {
  if (status === 'crawled') return '已采集'
  if (status === 'error') return '失败'
  return '待采集'
}

function getLogColor(level) {
  if (level === 'error') return 'text-red-400'
  if (level === 'warn') return 'text-yellow-400'
  if (level === 'success') return 'text-green-400'
  return 'text-green-400'
}

function formatTime(timeStr) {
  if (!timeStr) return ''
  try {
    const date = new Date(timeStr)
    return date.toLocaleString('zh-CN', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  } catch (e) {
    return timeStr.slice(0, 16)
  }
}

async function refreshCrawlerStats() {
  if (!adminLoggedIn.value) return
  
  adminLoading.value = true
  try {
    await adminApp.auth().signInAnonymously()
    
    // 获取不同来源的统计
    const userSubmitRes = await adminDb.collection('podcast_urls')
      .where({ source: 'user_submit' })
      .count()
    
    const topPodcastsRes = await adminDb.collection('podcast_data')
      .orderBy('subscribe_count', 'desc')
      .limit(100)
      .count()
    
    // 获取最近的爬取记录
    const recentRes = await adminDb.collection('podcast_urls')
      .orderBy('last_crawled', 'desc')
      .limit(20)
      .get()
    
    crawlerStats.value = {
      userSubmit: userSubmitRes.total || 0,
      topPodcasts: topPodcastsRes.total || 0,
      mostQueried: 0, // 这个需要从podcast_stats表获取
      system: 0
    }
    
    recentCrawls.value = recentRes.data || []
    
  } catch (error) {
    console.error('获取爬虫统计失败:', error)
  }
  adminLoading.value = false
}

async function refreshCrawlerLogs() {
  if (!adminLoggedIn.value) return
  
  adminLoading.value = true
  try {
    // 模拟日志数据，实际应该从数据库或日志服务获取
    crawlerLogs.value = [
      { id: 1, timestamp: new Date().toISOString(), level: 'info', message: '[爬虫启动] 开始执行每日用户提交任务' },
      { id: 2, timestamp: new Date().toISOString(), level: 'success', message: '[采集成功] https://www.xiaoyuzhoufm.com/podcast/xxx - 新播客' },
      { id: 3, timestamp: new Date().toISOString(), level: 'warn', message: '[采集警告] 部分播客信息不完整' },
      { id: 4, timestamp: new Date().toISOString(), level: 'info', message: '[任务完成] 本次共处理 10 个链接，成功 8 个，失败 2 个' }
    ]
  } catch (error) {
    console.error('获取爬虫日志失败:', error)
  }
  adminLoading.value = false
}

async function fetchAdminUrls() {
  try {
    await adminApp.auth().signInAnonymously()
    const res = await adminDb.collection('podcast_urls').orderBy('created_at', 'desc').limit(20).get()
    adminUrls.value = res.data
    
    // 统计状态
    const all = await adminDb.collection('podcast_urls').get()
    adminStats.value = { new: 0, crawled: 0, error: 0, userSubmit: 0 }
    all.data.forEach(item => {
      if (item.status === 'new') adminStats.value.new++
      else if (item.status === 'crawled') adminStats.value.crawled++
      else if (item.status === 'error') adminStats.value.error++
      if (item.source === 'user_submit') adminStats.value.userSubmit++
    })
  } catch (error) {
    console.error('获取管理数据失败:', error)
  }
}

async function addUrl() {
  if (!newUrl.value) return
  adminLoading.value = true
  try {
    // 先进行匿名登录
    await adminApp.auth().signInAnonymously()
    
    await adminDb.collection('podcast_urls').add({
      url: newUrl.value,
      desc: '手动添加',
      created_at: new Date(),
      status: 'new',
      source: 'user_submit'
    })
    newUrl.value = ''
    showQuickAdd.value = false
    await fetchAdminUrls()
    alert('URL添加成功')
  } catch (error) {
    console.error('添加URL失败:', error)
    alert('添加失败: ' + error.message)
  }
  adminLoading.value = false
}

async function triggerCrawler(triggerType) {
  adminLoading.value = true
  currentCrawlerType.value = triggerType
  
  try {
    // 先进行匿名登录
    await adminApp.auth().signInAnonymously()
    
    let triggerName = triggerType
    let description = '执行爬虫任务'
    
    // 根据类型设置不同的触发参数和描述
    switch (triggerType) {
      case 'dailyUserSubmit':
        description = '每日用户提交任务'
        break
      case 'weeklyUpdate':
        description = '周更新热门播客'
        break
      case 'monthlyUpdate':
        description = '月度全量更新'
        break
      case 'emergencyUpdate':
        triggerName = 'dailyUserSubmit' // 紧急修复使用每日任务
        description = '紧急修复任务'
        break
      case 'testCrawler':
        triggerName = 'dailyUserSubmit' // 测试使用每日任务
        description = '测试爬虫'
        break
    }
    
    console.log(`触发爬虫: ${description}...`)
    const result = await adminApp.callFunction({ 
      name: 'crawler_node_v2',
      data: { Type: 'Timer', TriggerName: triggerName }
    })
    
    console.log('云函数返回结果:', result)
    
    // 解析结果
    let data = {}
    try {
      if (result.result) {
        // 尝试解析JSON结果
        if (typeof result.result === 'string') {
          data = JSON.parse(result.result)
        } else {
          data = result.result
        }
      }
    } catch (parseError) {
      console.error('JSON解析错误:', parseError)
      console.log('原始结果:', result.result)
      // 如果解析失败，使用默认值
      data = { msg: '执行完成，但结果解析失败', count: 0, results: [] }
    }
    
    const successCount = data.results ? data.results.filter(r => r.success).length : 0
    const failedCount = data.results ? data.results.filter(r => !r.success).length : 0
    
    crawlerResult.value = {
      time: new Date().toLocaleString(),
      success: successCount,
      failed: failedCount,
      total: data.count || 0,
      message: data.msg || '执行完成',
      type: description
    }
    
    await fetchAdminUrls()
    await refreshCrawlerStats() // 刷新统计信息
    alert(`${description}完成！成功: ${successCount}, 失败: ${failedCount}, 总计: ${data.count || 0}`)
  } catch (error) {
    console.error('触发爬虫失败:', error)
    alert('触发失败: ' + error.message)
  }
  
  adminLoading.value = false
  currentCrawlerType.value = ''
}

// 监听管理面板显示状态，自动加载数据
watch(showAdmin, (newVal) => {
  if (newVal && adminLoggedIn.value) {
    fetchAdminUrls()
  }
})

watch([search, sort, order, category], () => {
  page.value = 1;
});

onMounted(loadPodcasts);
</script>

<style scoped>
.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
