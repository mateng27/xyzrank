<template>
  <div class="min-h-screen bg-gray-100 py-8">
    <div class="max-w-4xl mx-auto px-4">
      <div class="bg-white rounded-lg shadow p-6">
        <h1 class="text-2xl font-bold mb-6">数据库分类恢复工具</h1>
        
        <div class="mb-6">
          <div class="bg-yellow-50 border border-yellow-200 rounded p-4 mb-4">
            <h3 class="font-bold text-yellow-800">⚠️ 注意事项</h3>
            <ul class="text-yellow-700 mt-2 space-y-1">
              <li>• 此工具将从静态文件恢复数据库中的分类信息</li>
              <li>• 只会更新分类字段，不影响其他数据</li>
              <li>• 建议在操作前备份数据库</li>
            </ul>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div class="bg-blue-50 p-4 rounded">
              <div class="text-2xl font-bold text-blue-600">{{ staticDataCount }}</div>
              <div class="text-sm text-blue-600">静态文件记录数</div>
            </div>
            <div class="bg-green-50 p-4 rounded">
              <div class="text-2xl font-bold text-green-600">{{ processedCount }}</div>
              <div class="text-sm text-green-600">已处理记录数</div>
            </div>
            <div class="bg-purple-50 p-4 rounded">
              <div class="text-2xl font-bold text-purple-600">{{ updatedCount }}</div>
              <div class="text-sm text-purple-600">已更新记录数</div>
            </div>
          </div>
        </div>
        
        <div class="space-y-4">
          <button 
            @click="loadStaticData" 
            :disabled="loading"
            class="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {{ loading ? '加载中...' : '1. 加载静态文件数据' }}
          </button>
          
          <button 
            @click="startRestore" 
            :disabled="!staticData.length || restoring"
            class="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600 disabled:opacity-50"
          >
            {{ restoring ? `恢复中... (${processedCount}/${staticDataCount})` : '2. 开始恢复分类数据' }}
          </button>
          
          <button 
            @click="clearLogs" 
            class="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600"
          >
            清空日志
          </button>
        </div>
        
        <div v-if="logs.length > 0" class="mt-6">
          <h3 class="font-bold mb-2">操作日志</h3>
          <div class="bg-gray-50 p-4 rounded max-h-96 overflow-y-auto">
            <div v-for="(log, index) in logs" :key="index" class="text-sm mb-1" :class="getLogClass(log.type)">
              <span class="text-gray-500">[{{ log.time }}]</span> {{ log.message }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import cloudbase from '@cloudbase/js-sdk';

const staticData = ref([]);
const staticDataCount = ref(0);
const processedCount = ref(0);
const updatedCount = ref(0);
const loading = ref(false);
const restoring = ref(false);
const logs = ref([]);

// 初始化云开发 - 使用正确的环境ID
const app = cloudbase.init({ env: 'podcast-tool-4gp3wuuv7c2e4074' });
const db = app.database();

function addLog(message, type = 'info') {
  logs.value.push({
    time: new Date().toLocaleTimeString(),
    message,
    type
  });
}

function getLogClass(type) {
  switch (type) {
    case 'success': return 'text-green-600';
    case 'error': return 'text-red-600';
    case 'warning': return 'text-yellow-600';
    default: return 'text-gray-600';
  }
}

function clearLogs() {
  logs.value = [];
}

async function loadStaticData() {
  loading.value = true;
  try {
    addLog('开始加载静态文件数据...');
    const response = await fetch('/podcast_data.json');
    const data = await response.json();
    
    staticData.value = data;
    staticDataCount.value = data.length;
    
    addLog(`成功加载 ${data.length} 条静态数据`, 'success');
  } catch (error) {
    addLog(`加载静态数据失败: ${error.message}`, 'error');
  }
  loading.value = false;
}

async function startRestore() {
  if (!staticData.value.length) {
    addLog('请先加载静态数据', 'warning');
    return;
  }
  
  restoring.value = true;
  processedCount.value = 0;
  updatedCount.value = 0;
  
  try {
    // 先进行匿名登录
    await app.auth().signInAnonymously();
    addLog('已连接到云开发数据库', 'success');
    
    addLog(`开始恢复 ${staticData.value.length} 条记录的分类信息...`);
    
    // 批量处理，每次处理10条
    const batchSize = 10;
    for (let i = 0; i < staticData.value.length; i += batchSize) {
      const batch = staticData.value.slice(i, i + batchSize);
      
      await Promise.all(batch.map(async (item) => {
        try {
          // 查找数据库中对应的记录
          const existingRes = await db.collection('podcast_data')
            .where({ album_id: item.album_id })
            .get();
          
          if (existingRes.data && existingRes.data.length > 0) {
            const existing = existingRes.data[0];
            
            // 如果静态文件中的分类不是默认值"播客"，且与数据库中的不同
            if (item.category && item.category !== '播客' && item.category !== existing.category) {
              await db.collection('podcast_data')
                .where({ album_id: item.album_id })
                .update({ category: item.category });
              
              addLog(`更新: ${item.album_name} - "${existing.category}" -> "${item.category}"`, 'success');
              updatedCount.value++;
            }
          }
          
          processedCount.value++;
        } catch (error) {
          addLog(`处理 ${item.album_id} 时出错: ${error.message}`, 'error');
        }
      }));
      
      // 每处理一批后稍作延迟，避免请求过于频繁
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    addLog(`恢复完成! 共处理 ${processedCount.value} 条记录，更新 ${updatedCount.value} 条记录`, 'success');
    
  } catch (error) {
    addLog(`恢复失败: ${error.message}`, 'error');
  }
  
  restoring.value = false;
}

onMounted(() => {
  addLog('数据恢复工具已准备就绪');
});
</script>
