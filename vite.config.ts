import { defineConfig, type Plugin } from "vite"
import react from "@vitejs/plugin-react"
import { VitePWA } from "vite-plugin-pwa"
import { fileURLToPath, URL } from "node:url"
import { SEO_PAGES } from "./seo/pages"
import { allPages, applyPage, renderRedirect, renderSitemap } from "./seo/render"

const base = `/${(process.env.VITE_BASE || "").replace(/^\/+|\/+$/g, "")}/`.replace(/\/+/g, "/")

// Renders the home page's SEO tags and article into index.html, then emits a
// static copy per landing page and language (e.g. zh/m3u8-player/index.html),
// plus sitemap.xml and robots.txt. Content lives in seo/pages.ts.
function seoPages(): Plugin {
  let site = ""
  return {
    name: "ovideo-seo-pages",
    enforce: "post",
    configResolved(config) {
      const value = String(config.env.VITE_SITE_URL || "http://localhost:5173/")
      site = value.endsWith("/") ? value : `${value}/`
    },
    transformIndexHtml: {
      order: "post",
      handler: (html) => applyPage(html, SEO_PAGES[0], "en", site, base),
    },
    generateBundle: {
      order: "post",
      handler(_options, bundle) {
        const index = bundle["index.html"]
        if (!index || index.type !== "asset") return
        const html = String(index.source)
        for (const { page, locale, path } of allPages()) {
          if (path) this.emitFile({ type: "asset", fileName: `${path}index.html`, source: applyPage(html, page, locale, site, base) })
        }
        for (const page of SEO_PAGES) {
          this.emitFile({ type: "asset", fileName: `en/${page.slug ? `${page.slug}/` : ""}index.html`, source: renderRedirect(page, site, base) })
        }
        this.emitFile({ type: "asset", fileName: "sitemap.xml", source: renderSitemap(site) })
        this.emitFile({ type: "asset", fileName: "robots.txt", source: `User-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n` })
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [
    react(),
    seoPages(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['apple-touch-icon.png', 'logo.svg'],
      manifest: {
        name: 'Ovideo - Modern Web Video Player',
        lang: 'en',
        short_name: 'Ovideo',
        description: 'Play local videos, MP4 links, M3U8/HLS and DASH streams in your browser. No app to install; local files are never uploaded.',
        theme_color: '#1B1F26',
        background_color: '#14171C',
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
        // Heavy on-demand engines (speech and translation workers, ffmpeg core, dash.js) load only when used.
        globIgnores: ['**/og-image.png', '**/transcribe.worker-*.js', '**/translate.worker-*.js', '**/ffmpeg-core-*.js', '**/dash.all.min-*.js']
      },
      devOptions: {
        enabled: false
      }
    })
  ],
  // ffmpeg.wasm spawns its own worker; pre-bundling breaks the worker URL.
  optimizeDeps: {
    exclude: ["@ffmpeg/ffmpeg", "@ffmpeg/util"],
  },
  worker: {
    format: "es",
  },
  build: {
    // hls.js (~600 kB) and dash.js (~830 kB) load on demand only when an M3U8 or MPD URL is played.
    chunkSizeWarningLimit: 900,
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
})
