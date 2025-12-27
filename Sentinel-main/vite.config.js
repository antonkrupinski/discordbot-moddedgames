import { defineConfig } from 'vite'
import { resolve } from 'path'
import { copyFileSync } from 'fs'

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        news: resolve(__dirname, 'news.html'),
        livetv: resolve(__dirname, 'live-tv.html'),
        music: resolve(__dirname, 'music.html'),
        dmca: resolve(__dirname, 'dmca.html'),
        disclaimer: resolve(__dirname, 'disclaimer.html'),
        credits: resolve(__dirname, 'credits.html'),
        termsofuse: resolve(__dirname, 'terms-of-use.html')
      }
    }
  },
  server: {
    host: '0.0.0.0'
  },
  plugins: [
    {
      name: 'copy-sw',
      closeBundle() {
        // Copy sw.js to dist folder after build
        copyFileSync(
          resolve(__dirname, 'sw.js'),
          resolve(__dirname, 'dist', 'sw.js')
        )
      }
    }
  ]
})
