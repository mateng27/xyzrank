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
