import { act, cleanup, renderHook } from "@testing-library/react"
import { afterEach, expect, it } from "vitest"
import { matchSubtitle } from "../src/components/video-player/import-files"
import { readFolder } from "../src/components/video-player/folder-access"
import { snapshotName } from "../src/components/video-player/hooks/use-video-tools"
import { useVideoPlaylist } from "../src/components/video-player/hooks/use-video-playlist"
import { SEO_PAGES } from "../seo/pages"
import { allPages, applyPage, pagePath, renderRedirect, renderSitemap } from "../seo/render"

afterEach(cleanup)

const file = (name: string, path = "") => {
  const value = new File(["x"], name, { lastModified: 1 })
  if (path) Object.defineProperty(value, "webkitRelativePath", { value: path })
  return value
}

it("matches subtitles by stem, then by language-tagged sibling, never by prefix", () => {
  const subs = [file("ep10.srt"), file("ep1.zh.srt"), file("ep2.vtt")]
  expect(matchSubtitle(file("ep2.mp4"), subs)?.name).toBe("ep2.vtt")
  expect(matchSubtitle(file("ep1.mp4"), subs)?.name).toBe("ep1.zh.srt")
  expect(matchSubtitle(file("ep3.mp4"), subs)).toBeUndefined()
  // Same stem in another folder does not match.
  expect(matchSubtitle(file("a.mp4", "show/s1/a.mp4"), [file("a.srt", "show/s2/a.srt")])).toBeUndefined()
})

it("attaches matched subtitles on import and only counts unmatched ones as skipped", () => {
  const { result } = renderHook(useVideoPlaylist)
  let summary!: ReturnType<typeof result.current.addLocalFiles>
  act(() => { summary = result.current.addLocalFiles([file("ep1.mp4"), file("ep1.srt"), file("notes.srt"), file("cover.jpg")]) })
  expect(summary.added).toHaveLength(1)
  expect(summary.subtitles).toBe(1)
  expect(summary.skipped).toBe(2)
  expect(result.current.playlist[0].subtitleFile?.name).toBe("ep1.srt")
})

it("names snapshots after the video and timestamp, safe for file systems", () => {
  expect(snapshotName("Lesson 1: intro.mp4", 65.4)).toBe("Lesson 1_ intro_01-05.png")
  expect(snapshotName(".mp4", 3661)).toBe("frame_1-01-01.png")
})

it("reads folders recursively with input-compatible paths, keeping only media", async () => {
  const fileHandle = (name: string, fail = false) => ({ kind: "file", name, getFile: () => fail ? Promise.reject(new Error("gone")) : Promise.resolve(new File(["v"], name)) })
  const dir = (name: string, children: unknown[]) => ({ kind: "directory", name, values: async function* () { yield* children } })
  const root = dir("Show", [fileHandle("ep1.mp4"), fileHandle("readme.txt"), dir("S2", [fileHandle("ep2.mkv"), fileHandle("ep2.srt"), fileHandle("ep3.mp4", true)])])
  const result = await readFolder(root as unknown as FileSystemDirectoryHandle)
  expect(result.files.map((value) => value.webkitRelativePath)).toEqual(["Show/ep1.mp4", "Show/S2/ep2.mkv", "Show/S2/ep2.srt"])
  expect(result.failed).toBe(1)
})

it("renders every landing page and language with its own head, article and links", () => {
  const html = '<html lang="zh-CN"><head><!--seo:head--><!--/seo:head--></head><body><div id="root"></div><!--seo:article--><!--/seo:article--></body></html>'
  const site = "https://ovideo.test/"
  const pages = allPages()
  expect(pages).toHaveLength(SEO_PAGES.length * 2)
  const m3u8 = SEO_PAGES.find((page) => page.slug === "m3u8-player")!
  const en = applyPage(html, m3u8, "en", site, "/")
  expect(en).toContain('<html lang="en" data-heading-en="M3U8 player online" data-heading-zh="M3U8 在线播放器">')
  expect(en).toContain('<link rel="canonical" href="https://ovideo.test/m3u8-player/" />')
  expect(en).toContain('hreflang="zh-CN" href="https://ovideo.test/zh/m3u8-player/"')
  expect(en).toContain('"@type":"FAQPage"')
  expect(en).toContain('href="/ts-player/"')
  expect(en).toContain('<template data-article="zh">')
  expect(applyPage(html, m3u8, "zh", site, "/")).toContain('data-page-lang="zh"')
  const redirect = renderRedirect(m3u8, site, "/app/")
  expect(redirect).toContain('location.replace("/app/m3u8-player/" + location.search + location.hash)')
  // Re-applying replaces rather than appends.
  expect(applyPage(en, m3u8, "zh", site, "/").match(/<title>/g)).toHaveLength(1)
  expect(pagePath("en", "")).toBe("")
  expect(pagePath("zh", "")).toBe("zh/")
  expect(renderSitemap(site).match(/<loc>/g)).toHaveLength(pages.length)
})

it("keeps landing copy escaped and titles unique", () => {
  const titles = allPages().map(({ page, locale }) => page.copy[locale].title)
  expect(new Set(titles).size).toBe(titles.length)
  const html = applyPage("<html><!--seo:head--><!--/seo:head--><!--seo:article--><!--/seo:article-->", SEO_PAGES[0], "zh", "https://x.test/", "/")
  expect(html).not.toMatch(/<title>[^<]*"[^<]*<\/title>/)
})
