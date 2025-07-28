import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  base: './', // 使用相对路径，解决静态托管部署时的资源加载问题
  server: {
    host: '127.0.0.1',  // 使用IP地址代替localhost
    proxy: {
      '/__auth': {
        target: 'https://podcast-tool-4gp3wuuv7c2e4074-1251562219.tcloudbaseapp.com/',
        changeOrigin: true,
      },
      // 统一代理所有 /api 路径到云开发 HTTPS 域名
      '/api': {
        target: 'https://podcast-tool-4gp3wuuv7c2e4074-1251562219.ap-shanghai.app.tcloudbase.com',
        changeOrigin: true,
        rewrite: path => path, // 保持路径不变
      }
    }
  }
}) 