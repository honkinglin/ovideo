import { type Locale, SECTION_TITLES, SEO_PAGES, type SeoPage } from "./pages"

const LOCALES: Locale[] = ["en", "zh"]
const HTML_LANG: Record<Locale, string> = { zh: "zh-CN", en: "en" }

const escape = (value: string) => value
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
const json = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c")

/** Path below the site root, e.g. "" or "zh/m3u8-player/". English is the default. */
export function pagePath(locale: Locale, slug: string) {
  return `${locale === "zh" ? "zh/" : ""}${slug ? `${slug}/` : ""}`
}

export function renderHead(page: SeoPage, locale: Locale, site: string) {
  const copy = page.copy[locale]
  const url = site + pagePath(locale, page.slug)
  const image = `${site}og-image.png`
  const alternates = LOCALES.map((other) => `<link rel="alternate" hreflang="${HTML_LANG[other]}" href="${site + pagePath(other, page.slug)}" />`).join("\n    ")
  const app = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Ovideo",
    url,
    description: copy.description,
    image,
    operatingSystem: "Any",
    browserRequirements: "Requires a modern browser with HTML5 video",
    applicationCategory: "MultimediaApplication",
    inLanguage: HTML_LANG[locale],
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  }
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: copy.faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  }
  return `<title>${escape(copy.title)}</title>
    <meta name="description" content="${escape(copy.description)}" />
    <link rel="canonical" href="${url}" />
    ${alternates}
    <link rel="alternate" hreflang="x-default" href="${site + pagePath("en", page.slug)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Ovideo" />
    <meta property="og:locale" content="${locale === "zh" ? "zh_CN" : "en_US"}" />
    <meta property="og:title" content="${escape(copy.title)}" />
    <meta property="og:description" content="${escape(copy.description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escape(copy.title)}" />
    <meta name="twitter:description" content="${escape(copy.description)}" />
    <meta name="twitter:image" content="${image}" />
    <script type="application/ld+json">${json(app)}</script>
    <script type="application/ld+json">${json(faq)}</script>`
}

/** Crawlable article shown below the player; `base` is the app's base path. */
export function renderArticle(page: SeoPage, locale: Locale, base: string) {
  const copy = page.copy[locale]
  const titles = SECTION_TITLES[locale]
  const others = SEO_PAGES.filter((other) => other.slug !== page.slug)
  return `<article data-article="${locale}" lang="${HTML_LANG[locale]}" class="border-t border-border bg-background">
      <div class="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
        <h2 class="text-2xl font-semibold tracking-tight sm:text-3xl">${escape(copy.lead)}</h2>
        <p class="mt-4 max-w-[38rem] text-base leading-relaxed text-muted-foreground">${escape(copy.intro)}</p>
        <section class="mt-12">
          <h3 class="text-lg font-semibold">${titles.steps}</h3>
          <ol class="mt-4 space-y-3">
            ${copy.steps.map((step, index) => `<li class="flex gap-4 leading-relaxed"><span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground tabular-nums">${index + 1}</span><span>${escape(step)}</span></li>`).join("\n            ")}
          </ol>
        </section>
        <section class="mt-12">
          <h3 class="text-lg font-semibold">${titles.faq}</h3>
          <div class="mt-2 divide-y divide-border">
            ${copy.faq.map(({ q, a }) => `<div class="py-5"><h4 class="font-medium">${escape(q)}</h4><p class="mt-2 leading-relaxed text-muted-foreground">${escape(a)}</p></div>`).join("\n            ")}
          </div>
        </section>
        <nav class="mt-12 border-t border-border pt-8" aria-label="${titles.more}">
          <h3 class="text-sm font-semibold text-muted-foreground">${titles.more}</h3>
          <ul class="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            ${others.map((other) => `<li><a class="text-highlight underline-offset-4 hover:underline" href="${base}${pagePath(locale, other.slug)}">${escape(other.copy[locale].linkText)}</a></li>`).join("\n            ")}
            <li><a class="text-highlight underline-offset-4 hover:underline" href="${base}${pagePath(locale === "zh" ? "en" : "zh", page.slug)}" hreflang="${HTML_LANG[locale === "zh" ? "en" : "zh"]}" data-language="${locale === "zh" ? "en" : "zh"}">${locale === "zh" ? "English" : "中文"}</a></li>
          </ul>
        </nav>
      </div>
    </article>`
}

/** Replaces the marked SEO regions of the built index.html for one page. */
export function applyPage(html: string, page: SeoPage, locale: Locale, site: string, base: string) {
  // Only /zh/ pages force a language; English pages follow the visitor. The other
  // language's article rides along, inert, for when the interface uses it.
  const forced = locale === "zh" ? ` data-page-lang="zh"` : ""
  const other: Locale = locale === "zh" ? "en" : "zh"
  return html
    .replace(/<html[^>]*>/, `<html lang="${HTML_LANG[locale]}"${forced} data-heading-en="${escape(page.copy.en.heading)}" data-heading-zh="${escape(page.copy.zh.heading)}">`)
    .replace(/<!--seo:head-->[\s\S]*?<!--\/seo:head-->/, `<!--seo:head-->${renderHead(page, locale, site)}<!--/seo:head-->`)
    .replace(/<!--seo:article-->[\s\S]*?<!--\/seo:article-->/, `<!--seo:article-->${renderArticle(page, locale, base)}<template data-article="${other}">${renderArticle(page, other, base)}</template><!--/seo:article-->`)
}

export function allPages() {
  return SEO_PAGES.flatMap((page) => LOCALES.map((locale) => ({ page, locale, path: pagePath(locale, page.slug) })))
}

/** Keeps links to the former /en/ pages working, with their query string. */
export function renderRedirect(page: SeoPage, site: string, base: string) {
  const path = pagePath("en", page.slug)
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${escape(page.copy.en.title)}</title>
<link rel="canonical" href="${site + path}" />
<script>
try { if (!localStorage.getItem("ovideo.preferences.locale")) localStorage.setItem("ovideo.preferences.locale", "en") } catch {}
location.replace(${json(base + path)} + location.search + location.hash)
</script>
<meta http-equiv="refresh" content="0; url=${base + path}" />
</head>
<body><a href="${base + path}">Ovideo</a></body>
</html>
`
}

export function renderSitemap(site: string) {
  const urls = SEO_PAGES.map((page) => LOCALES.map((locale) => `  <url>
    <loc>${site + pagePath(locale, page.slug)}</loc>
${LOCALES.map((other) => `    <xhtml:link rel="alternate" hreflang="${HTML_LANG[other]}" href="${site + pagePath(other, page.slug)}"/>`).join("\n")}
  </url>`).join("\n")).join("\n")
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`
}
