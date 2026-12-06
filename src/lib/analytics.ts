import { inject as injectVercelAnalytics } from '@vercel/analytics'

// Optional, privacy-friendly page analytics (no cookies). Enabled only when the
// build sets one of these variables; nothing about played videos is sent.
let loaded = false

export function loadAnalytics(env: ImportMetaEnv = import.meta.env) {
  if (loaded) return
  loaded = true
  if (env.VITE_VERCEL_ANALYTICS_ENABLED === "true") {
    injectVercelAnalytics()
  } else if (env.VITE_PLAUSIBLE_DOMAIN) {
    inject(env.VITE_PLAUSIBLE_SRC || "https://plausible.io/js/script.js", { domain: env.VITE_PLAUSIBLE_DOMAIN })
  } else if (env.VITE_UMAMI_WEBSITE_ID) {
    inject(env.VITE_UMAMI_SRC || "https://cloud.umami.is/script.js", { websiteId: env.VITE_UMAMI_WEBSITE_ID, excludeSearch: "true", excludeHash: "true" })
  }
}

function inject(src: string, data: Record<string, string>) {
  const script = document.createElement("script")
  script.defer = true
  script.src = src
  Object.assign(script.dataset, data)
  document.head.appendChild(script)
}
