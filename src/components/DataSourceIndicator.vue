<template>
  <div class="text-xs text-gray-600 flex items-center gap-1">
    <span class="flex items-center">
      <span class="w-2 h-2 rounded-full mr-1" :class="indicatorColor"></span>
      数据源: {{ sourceTypeText }}
    </span>
    <span v-if="showDetails" class="text-gray-500">
      ({{ detailText }})
    </span>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { dataSourceInfo } from '../utils/api-manager';

// 是否显示详细信息
const showDetails = true;

// 数据源类型文本
const sourceTypeText = computed(() => {
  if (dataSourceInfo.isStatic) return '静态文件';
  if (dataSourceInfo.isDatabase) return '数据库';
  if (dataSourceInfo.isHybrid) return '混合模式';
  return '未知';
});

// 指示器颜色
const indicatorColor = computed(() => {
  if (dataSourceInfo.isStatic) return 'bg-blue-500';
  if (dataSourceInfo.isDatabase) return 'bg-green-500';
  if (dataSourceInfo.isHybrid) return 'bg-purple-500';
  return 'bg-gray-500';
});

// 详细说明文本
const detailText = computed(() => {
  if (dataSourceInfo.isStatic) return '从静态JSON文件获取数据';
  if (dataSourceInfo.isDatabase) return '直接从数据库获取最新数据';
  if (dataSourceInfo.isHybrid) return '优先数据库，失败时使用静态文件';
  return '';
});
</script>