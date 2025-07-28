<template>
  <div class="max-w-2xl mx-auto bg-white rounded-xl shadow p-6 mt-8">
    <div v-if="podcast">
      <h1 class="text-2xl font-bold mb-2">{{ podcast.title }}</h1>
      <div class="text-gray-600 mb-2">作者：{{ podcast.host }}</div>
      <div class="text-gray-600 mb-2">分类：{{ podcast.category }}</div>
      <div class="text-gray-600 mb-2">订阅数：{{ podcast.subscribeCount }}</div>
      <div class="text-gray-600 mb-2">节目数：{{ podcast.episodeCount }}</div>
      <div class="text-gray-600 mb-2">最近更新：{{ podcast.update_time }}</div>
      <div class="text-gray-700 mb-4">简介：{{ podcast.description }}</div>
      <a :href="podcast.link" target="_blank" class="text-[#f6bf37] hover:text-[#d97706] underline font-bold">小宇宙原始页面</a>
    </div>
    <div v-else class="text-gray-500">播客不存在或加载中...</div>
    <router-link to="/" class="block mt-6 text-gray-500 hover:text-[#f6bf37] underline">← 返回首页</router-link>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getPodcastsData } from '../utils/api';

const route = useRoute();
const podcast = ref(null);

onMounted(async () => {
  const list = await getPodcastsData();
  podcast.value = list.find(p => p.id === route.params.id);
});
</script> 