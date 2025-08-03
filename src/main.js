import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import AnalyticsPlugin from './plugins/analytics'

// 导入样式
import './style.css'

// 导入页面组件
import HomePage from './pages/HomePage.vue'
import PodcastDetail from './pages/PodcastDetail.vue';

// 定义路由
const routes = [
  { path: '/', component: HomePage },
  { path: '/podcast/:id', component: PodcastDetail },
  { path: '/mbti-recommendation', component: () => import('./pages/MBTIRecommendation.vue') },
  { path: '/rss', component: () => import('./pages/RSSSubscription.vue') },
  { path: '/:pathMatch(.*)*', redirect: '/' } // 404重定向到首页
]

// 创建路由实例 - 使用hash模式避免静态托管时的刷新404问题
const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// 创建应用实例
const app = createApp(App)

// 使用路由
app.use(router)

// 使用 Google Analytics 插件
app.use(AnalyticsPlugin, {
  router,
  id: 'G-1JCDV2HZW4' // Google Analytics 测量 ID
})

// 挂载应用
app.mount('#app')