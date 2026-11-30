import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { OFFLINE_SHELL, workboxOptions } from './config/pwa'
const publicBase = process.env.VITE_PUBLIC_BASE || '/';

// https://vite.dev/config/
export default defineConfig({
  base: publicBase,
  plugins: [
    react(),
    {
      name: 'keling-offline-shell',
      apply: 'build',
      writeBundle(output) {
        if (!output.dir) throw new Error('Web output directory is required');
        copyFileSync(resolve(output.dir, 'index.html'), resolve(output.dir, OFFLINE_SHELL));
      }
    },
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['stellar/app_icon.png'],
      manifest: {
        name: '瀛寰',
        short_name: '瀛寰',
        description: '与 AI 伙伴重明探索感兴趣的主题，整理资料、练习讲解，并记录自己的航程。',
        theme_color: '#14263D',
        background_color: '#FFF6DF',
        display: 'standalone',
        orientation: 'any',
        scope: publicBase,
        start_url: publicBase,
        icons: [{ src: 'stellar/app_icon.png?v=yinghuan-20261130', sizes: '1254x1254', type: 'image/png', purpose: 'any' }],
        categories: ['education', 'productivity'],
        shortcuts: [
          {
            name: '问重明',
            short_name: '重明',
            description: '向重明提问，核对资料与回答。',
            url: publicBase + 'ai',
            icons: [{ src: 'stellar/app_icon.png?v=yinghuan-20261130', sizes: '1254x1254' }]
          },
          {
            name: '星图',
            short_name: '星图',
            description: '查看课程与知识星球，整理知识联系。',
            url: publicBase + 'greenhouse',
            icons: [{ src: 'stellar/app_icon.png?v=yinghuan-20261130', sizes: '1254x1254' }]
          }
        ]
      },
      workbox: workboxOptions(),
      devOptions: {
        enabled: false
      }
    })
  ],
  server: {
    host: true,
    port: 5173,
    proxy: { '/api': 'http://localhost:3001' }
  }
})
