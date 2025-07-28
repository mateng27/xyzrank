import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../pages/HomePage.vue'
import PodcastDetail from '../pages/PodcastDetail.vue'
import DataRestore from '../pages/DataRestore.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomePage
  },
  {
    path: '/podcast/:id',
    name: 'PodcastDetail',
    component: PodcastDetail
  },
  {
    path: '/restore',
    name: 'DataRestore',
    component: DataRestore
  },
  {
    path: '/mbti-recommendation',
    name: 'MBTIRecommendation',
    component: () => import('../pages/MBTIRecommendation.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router