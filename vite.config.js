import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate', // 当你更新代码后，用户下次打开会自动更新
      includeAssets: ['icon.png'], // 包含你的图标
      manifest: {
        name: 'PAWKET! - 理財萌寵',
        short_name: 'PAWKET',
        description: '你的隨身理財萌寵，快樂記帳，無痛存錢！',
        theme_color: '#FF8FAB', // 顶部状态栏颜色（配合你的粉色横幅）
        background_color: '#E0F7FA', // 启动时的背景色
        display: 'standalone', // 核心：全屏显示，隐藏浏览器地址栏
        orientation: 'portrait', // 锁定竖屏
        icons: [
          {
            src: 'icon.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable' // 允许系统自动裁切成圆角或圆形
          }
        ]
      },
      workbox: {
        // 缓存策略：把所有的 js, css, html, png 等都缓存下来
        globPatterns: ['**/*.{js,css,html,png,svg,woff2}'],
        // 允许跨域请求的资源也被缓存（如果后续有加载图片）
        navigateFallback: 'index.html'
      }
    })
  ],
  server: {
    host: true // 允许你在同一个 WiFi 下的手机直接访问电脑的 IP 测试
  }
})