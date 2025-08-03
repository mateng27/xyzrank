<template>
  <footer class="footer footer-center p-6 bg-white border-t border-gray-200">
    <aside>
      <p class="text-sm text-gray-600 mb-2">
        小宇宙播客查询工具 - by 马腾
        <span class="mx-2">|</span>
        <a href="https://tengblog.com/posts/xiaoyuzhouboke" target="_blank" class="text-[#f6bf37] hover:text-[#e6b02e] transition">tengblog.com</a>
        <span class="mx-2">|</span>
        <button @click="$emit('toggleAdmin')" class="text-gray-500 hover:text-gray-700 underline text-xs">
          {{ showAdmin ? '隐藏管理' : '管理面板' }}
        </button>
      </p>
      
      <!-- 服务支持信息 -->
      <div class="mt-4 pt-4 border-t border-gray-100">
        <p class="text-xs text-gray-500 mb-2">🛠️ 技术支持</p>
        <div class="flex flex-wrap justify-center items-center gap-4 text-xs text-gray-400">
          <div class="flex items-center gap-1">
            <span>🤖</span>
            <a href="https://codebuddy.ai" target="_blank" class="hover:text-[#f6bf37] transition">CodeBuddy AI</a>
          </div>
          <div class="flex items-center gap-1">
            <span>☁️</span>
            <a href="https://cloud.tencent.com/product/tcb" target="_blank" class="hover:text-[#f6bf37] transition">腾讯云开发</a>
          </div>
          <div class="flex items-center gap-1">
            <span>🗄️</span>
            <a href="https://cloud.tencent.com/product/tcb" target="_blank" class="hover:text-[#f6bf37] transition">云数据库</a>
          </div>
          <div class="flex items-center gap-1">
            <span>⚡</span>
            <a href="https://vitejs.dev" target="_blank" class="hover:text-[#f6bf37] transition">Vite</a>
          </div>
          <div class="flex items-center gap-1">
            <span>💚</span>
            <a href="https://vuejs.org" target="_blank" class="hover:text-[#f6bf37] transition">Vue.js</a>
          </div>
          <div class="flex items-center gap-1">
            <span>🎨</span>
            <a href="https://tailwindcss.com" target="_blank" class="hover:text-[#f6bf37] transition">Tailwind CSS</a>
          </div>
        </div>
        <p class="text-xs text-gray-400 mt-2">
          感谢以上服务和技术栈的支持，让这个项目得以实现
        </p>
      </div>
    </aside>
  </footer>
</template>

<script setup>
// 定义props
defineProps({
  showAdmin: {
    type: Boolean,
    default: false
  }
})

// 定义emits
defineEmits(['toggleAdmin'])
</script>
