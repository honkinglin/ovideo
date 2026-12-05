import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { VitePWA } from "vite-plugin-pwa"
import { fileURLToPath, URL } from "node:url"

const base = `/${(process.env.VITE_BASE || "").replace(/^\/+|\/+$/g, "")}/`.replace(/\/+/g, "/")

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['apple-touch-icon.png', 'logo.svg'],
      manifest: {
        name: 'Ovideo - Modern Web Video Player',
        short_name: 'Ovideo',
        description: 'Play local videos, MP4 links and M3U8/HLS streams in your browser. No app to install; local files are never uploaded.',
        theme_color: '#6366f1',
        background_color: '#0f0f23',
        display: 'standalone',
        orientation: 'any',
        scope: base,
        start_url: base,
        categories: ['entertainment', 'multimedia', 'utilities'],
        // Installed app can be chosen as the system "Open with" player (Chromium desktop).
        file_handlers: [
          {
            action: base,
            accept: {
              'video/mp4': ['.mp4', '.m4v'],
              'video/webm': ['.webm'],
              'video/ogg': ['.ogv'],
              'video/quicktime': ['.mov'],
              'video/x-matroska': ['.mkv'],
              'video/mp2t': ['.ts', '.mts', '.m2ts'],
            },
          },
        ],
        // Reuse the open window so opened files join the current playlist.
        launch_handler: { client_mode: ['focus-existing', 'auto'] },
        // Sharing a video link to the installed app opens it via ?url= (Android).
        share_target: {
          action: base,
          method: 'GET',
          params: { title: 'title', text: 'text', url: 'url' },
        },
        icons: [
          {
            src: 'icons/icon-72x72.png',
            sizes: '72x72',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: 'icons/icon-96x96.png',
            sizes: '96x96',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: 'icons/icon-144x144.png',
            sizes: '144x144',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: 'icons/icon-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: 'icons/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        // Social preview image is only fetched by crawlers; keep it out of the offline cache.
        globIgnores: ['**/og-image.png'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // <== 365 days
              }
            }
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // <== 365 days
              }
            }
          }
        ]
      },
      devOptions: {
        enabled: false
      }
    })
  ],
  build: {
    // hls.js (~600 kB) is loaded on demand only when an M3U8 URL is played.
    chunkSizeWarningLimit: 650,
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
})
