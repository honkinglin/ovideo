import { readFileSync } from "node:fs"
import { expect, test } from "@playwright/test"

test("invalid media shows recovery UI; playlist persists, searches and deletes", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.route("**/broken.mp4", (route) => route.fulfill({ status: 200, contentType: "video/mp4", body: "not a video" }))
  await page.goto("/")
  await page.getByRole("button", { name: "添加链接", exact: true }).click()
  await page.getByRole("textbox", { name: "视频地址" }).fill("https://example.com/broken.mp4")
  await page.getByRole("button", { name: "确认添加" }).click()
  await expect(page.getByRole("button", { name: "重试", exact: true })).toBeVisible()
  await page.getByRole("button", { name: "重试", exact: true }).click()
  await expect(page.getByRole("alert")).toBeVisible()
  await page.reload()
  await expect(page.getByRole("button", { name: "broken.mp4 在线视频", exact: true })).toBeVisible()
  await page.getByRole("textbox", { name: "搜索视频或路径" }).fill("missing")
  await expect(page.getByRole("button", { name: "移除 broken.mp4" })).toHaveCount(0)
  await page.getByRole("textbox", { name: "搜索视频或路径" }).fill("")
  await page.getByRole("button", { name: "移除 broken.mp4" }).click()
  await expect(page.getByText("0 个视频")).toBeVisible()
  expect(errors).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test("imports local files, reports skips and prevents duplicates", async ({ page }) => {
  await page.goto("/")
  const input = page.locator('input[type=file][multiple]:not([webkitdirectory])')
  const file = { name: "lesson.mp4", mimeType: "video/mp4", buffer: Buffer.from("test") }
  await input.setInputFiles([file, { name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("notes") }])
  await expect(page.getByText("1 个视频")).toBeVisible()
  await expect(page.getByRole("status")).toContainText("已导入 1 个，跳过 1 个")
  await expect(page.getByRole("button", { name: "重试", exact: true })).toBeVisible()
  await page.screenshot({ path: `test-results/player-${test.info().project.name}.png`, fullPage: true })
})

test("plays local video, resumes after reselecting, and switches to MPEG-TS", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/")
  const input = page.locator('input[type=file][multiple]:not([webkitdirectory])')
  await input.setInputFiles("tests/fixtures/sample.mp4")
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.readyState)).toBeGreaterThanOrEqual(2)
  await page.locator("video").evaluate(async (video: HTMLVideoElement) => { await video.play(); video.currentTime = 5; video.playbackRate = 1.5; video.volume = 0.4; video.pause(); video.dispatchEvent(new Event("timeupdate")) })
  await page.reload()
  await input.setInputFiles("tests/fixtures/sample.mp4")
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThanOrEqual(4.5)
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.playbackRate)).toBe(1.5)
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.volume)).toBe(0.4)
  await input.setInputFiles("tests/fixtures/sample.ts")
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.readyState)).toBeGreaterThanOrEqual(2)
  await page.locator("video").evaluate((video: HTMLVideoElement) => video.play())
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(0)
  await page.getByRole("button", { name: "移除 sample.ts", exact: true }).click()
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.readyState)).toBeGreaterThanOrEqual(2)
  await input.setInputFiles("tests/fixtures/sample.mp4")
  await expect(page.getByText("1 个视频")).toBeVisible()
  expect(errors).toEqual([])
})

test("production app shell opens offline after installation of its worker", async ({ page, context }) => {
  await page.goto("/")
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole("button", { name: "打开视频", exact: true })).toBeVisible()
  await page.locator('input[type=file][multiple]:not([webkitdirectory])').setInputFiles("tests/fixtures/sample.ts")
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.readyState)).toBeGreaterThanOrEqual(2)
})

test("subtitles render, toggle and clear when switching videos", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/")
  await page.locator('input[type=file][multiple]:not([webkitdirectory])').first().setInputFiles("tests/fixtures/sample.mp4")
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.readyState)).toBeGreaterThanOrEqual(2)
  await page.getByText("字幕、片段循环与工具", { exact: true }).click()
  await page.getByLabel("导入字幕", { exact: true }).setInputFiles({ name: "lesson.srt", mimeType: "text/plain", buffer: Buffer.from("1\n00:00:00,000 --> 00:00:11,000\n课程字幕 Hello\n") })
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.textTracks[0]?.cues?.length)).toBe(1)
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.textTracks[0]?.mode)).toBe("showing")
  await page.locator("video").evaluate((video: HTMLVideoElement) => { video.currentTime = 2; video.pause() })
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => (video.textTracks[0]?.activeCues?.[0] as VTTCue)?.text)).toBe("课程字幕 Hello")
  await page.getByRole("button", { name: "隐藏字幕", exact: true }).click()
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.textTracks[0]?.mode)).toBe("disabled")
  await page.getByRole("button", { name: "显示字幕", exact: true }).click()
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.textTracks[0]?.mode)).toBe("showing")
  if (test.info().project.name === "chromium") {
    await page.locator("body").click({ position: { x: 5, y: 5 } })
    await page.keyboard.press("f")
    await expect.poll(() => page.evaluate(() => document.fullscreenElement?.tagName)).toBe("VIDEO")
    await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.textTracks[0]?.mode)).toBe("showing")
    await page.evaluate(() => document.exitFullscreen())
  }
  await page.screenshot({ path: `test-results/study-${test.info().project.name}.png`, fullPage: true })
  await page.getByLabel("导入字幕", { exact: true }).setInputFiles({ name: "bad.srt", mimeType: "text/plain", buffer: Buffer.from("bad") })
  await expect(page.getByRole("alert")).toContainText("字幕格式无效")
  await page.locator('input[type=file][multiple]:not([webkitdirectory])').setInputFiles("tests/fixtures/sample.ts")
  await expect(page.locator("video track")).toHaveCount(0)
  expect(errors).toEqual([])
})

test("A-B loop and shortcuts respect input focus and reset with the video", async ({ page }) => {
  await page.goto("/")
  await page.locator('input[type=file][multiple]:not([webkitdirectory])').first().setInputFiles("tests/fixtures/sample.mp4")
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.readyState)).toBeGreaterThanOrEqual(2)
  await page.getByText("字幕、片段循环与工具", { exact: true }).click()
  await page.locator("video").evaluate((video: HTMLVideoElement) => { video.pause(); video.currentTime = 2 })
  await page.getByRole("button", { name: "设置 A 点", exact: true }).click()
  await page.getByRole("button", { name: "设置 B 点", exact: true }).click()
  await expect(page.getByRole("alert")).toContainText("至少晚 0.5 秒")
  await page.locator("video").evaluate((video: HTMLVideoElement) => { video.currentTime = 4 })
  await page.getByRole("button", { name: "设置 B 点", exact: true }).click()
  await page.locator("video").evaluate((video: HTMLVideoElement) => { video.currentTime = 5; video.dispatchEvent(new Event("timeupdate")) })
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.currentTime)).toBe(2)
  await page.locator("video").evaluate((video: HTMLVideoElement) => { video.currentTime = 3.9; return video.play() })
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.currentTime)).toBeLessThan(3)
  await page.locator("video").evaluate((video: HTMLVideoElement) => { video.pause(); video.currentTime = 12; video.dispatchEvent(new Event("ended")) })
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.currentTime)).toBeLessThan(4)
  await page.locator("video").evaluate((video: HTMLVideoElement) => { video.pause(); video.currentTime = 2 })
  await page.getByRole("button", { name: "清除片段", exact: true }).click()
  await page.getByRole("textbox", { name: "搜索视频或路径" }).fill("k")
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.paused)).toBe(true)
  await page.getByRole("textbox", { name: "搜索视频或路径" }).fill("")
  await page.locator("body").click({ position: { x: 5, y: 5 } })
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.currentTime)).toBe(7)
  await page.keyboard.press("k")
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.paused)).toBe(false)
  await page.keyboard.press("k")
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.paused)).toBe(true)
})


test("expanded study tools keep playback controls reachable in a short desktop window", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto("/")
  await page.getByText("字幕、片段循环与工具", { exact: true }).click()
  const speed = page.getByRole("combobox").filter({ hasText: "1x" })
  await speed.scrollIntoViewIfNeeded()
  await expect(speed).toBeInViewport()
  await speed.click()
  await expect(page.getByRole("option", { name: "1.5x", exact: true })).toBeVisible()
})

test("playlist sorting, undo, search feedback and history management preserve playback", async ({ page }) => {
  await page.goto("/")
  const input = page.locator('input[type=file][multiple]:not([webkitdirectory])')
  await input.setInputFiles(["tests/fixtures/sample.mp4", "tests/fixtures/sample.ts"])
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.readyState)).toBeGreaterThanOrEqual(2)
  await page.locator("video").evaluate((video: HTMLVideoElement) => { video.pause(); video.currentTime = 5; video.dispatchEvent(new Event("pause")) })
  await expect(page.getByText("已看到 00:05", { exact: true })).toBeVisible()
  const source = await page.locator("video").getAttribute("src")
  await page.getByRole("combobox", { name: "排序整个列表" }).selectOption("desc")
  expect(await page.locator("video").getAttribute("src")).toBe(source)
  await expect(page.getByRole("button", { name: "上移 sample.ts", exact: true })).toBeDisabled()
  await page.getByRole("button", { name: "上移 sample.mp4", exact: true }).click()
  await expect(page.getByRole("button", { name: "上移 sample.mp4", exact: true })).toBeDisabled()
  await page.getByRole("button", { name: "移除 sample.ts", exact: true }).click()
  await expect(page.getByText("1 个视频", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "撤销移除", exact: true }).click()
  await expect(page.getByText("2 个视频", { exact: true })).toBeVisible()
  expect(await page.locator("video").getAttribute("src")).toBe(source)
  await page.getByRole("textbox", { name: "搜索视频或路径" }).fill("missing")
  await expect(page.getByText("没有匹配的视频，试试其他名称或路径。", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "清除搜索", exact: true }).click()
  await page.getByRole("button", { name: "清除观看记录", exact: true }).click()
  await page.getByRole("button", { name: "确认清除记录", exact: true }).click()
  await expect(page.getByText("已看到 00:05", { exact: true })).toHaveCount(0)
  await expect(page.getByText("2 个视频", { exact: true })).toBeVisible()
  await page.reload()
  await input.setInputFiles("tests/fixtures/sample.mp4")
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.readyState)).toBeGreaterThanOrEqual(2)
  expect(await page.locator("video").evaluate((video: HTMLVideoElement) => video.currentTime)).toBeLessThan(3)
  await page.screenshot({ path: `test-results/playlist-${test.info().project.name}.png`, fullPage: true })
})

test("plays an M3U8 stream opened from a share link and copies a share link", async ({ page, context }) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  const playlist = "#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-TARGETDURATION:12\n#EXT-X-MEDIA-SEQUENCE:0\n#EXTINF:12.0,\nsegment0.ts\n#EXT-X-ENDLIST\n"
  await page.route("https://media.test/**", (route) => route.request().url().endsWith(".m3u8")
    ? route.fulfill({ status: 200, contentType: "application/vnd.apple.mpegurl", body: playlist, headers: { "access-control-allow-origin": "*" } })
    : route.fulfill({ status: 200, contentType: "video/mp2t", path: "tests/fixtures/sample.ts", headers: { "access-control-allow-origin": "*" } }))
  const stream = "https://media.test/live/index.m3u8"
  await page.goto(`/?url=${encodeURIComponent(stream)}`)
  await expect(page.getByRole("button", { name: "index.m3u8 在线视频", exact: true })).toBeVisible()
  expect(new URL(page.url()).search).toBe("")
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.readyState)).toBeGreaterThanOrEqual(2)
  await page.locator("video").evaluate((video: HTMLVideoElement) => video.play())
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(0)
  await expect(page.getByText("本地视频只在你的浏览器中播放")).toBeVisible()

  if (test.info().project.name === "chromium") {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await page.getByRole("button", { name: "复制播放链接" }).click()
    await expect(page.getByText("播放链接已复制")).toBeVisible()
    const copied = await page.evaluate(() => navigator.clipboard.readText())
    expect(new URL(copied).searchParams.get("url")).toBe(stream)
  }
  // The share link was consumed: reloading restores the saved item without adding it again.
  await page.reload()
  await expect(page.getByText("1 个视频")).toBeVisible()
  expect(errors).toEqual([])
})

test("plays a DASH stream from an added link", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.route("https://media.test/vod/**", (route) => {
    const file = new URL(route.request().url()).pathname.split("/").pop()!
    route.fulfill({ status: 200, contentType: file.endsWith(".mpd") ? "application/dash+xml" : "video/mp4", path: `tests/fixtures/dash/${file}`, headers: { "access-control-allow-origin": "*" } })
  })
  await page.goto("/")
  await page.getByRole("button", { name: "添加链接" }).click()
  await page.getByRole("textbox").fill("https://media.test/vod/manifest.mpd")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("button", { name: "manifest.mpd 在线视频", exact: true })).toBeVisible()
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.readyState)).toBeGreaterThanOrEqual(2)
  await page.locator("video").evaluate((video: HTMLVideoElement) => { video.muted = true; return video.play() })
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(0)
  expect(await page.locator("video").evaluate((video: HTMLVideoElement) => Math.round(video.duration))).toBe(12)
  // Seeking into the last segment loads it too.
  await page.locator("video").evaluate((video: HTMLVideoElement) => { video.currentTime = 9 })
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(9)
  expect(errors).toEqual([])
})

test("an invalid share link shows a notice instead of adding it", async ({ page }) => {
  await page.goto("/?url=javascript%3Aalert(1)")
  await expect(page.getByText("打开的链接无效")).toBeVisible()
  await expect(page.getByText("0 个视频")).toBeVisible()
})

test("loads a same-name subtitle on import and saves a frame snapshot", async ({ page }) => {
  await page.goto("/")
  await page.locator('input[type=file][multiple]:not([webkitdirectory])').setInputFiles([
    { name: "sample.mp4", mimeType: "video/mp4", buffer: readFileSync("tests/fixtures/sample.mp4") },
    { name: "sample.srt", mimeType: "text/plain", buffer: Buffer.from("1\n00:00:00,000 --> 00:00:11,000\n自动字幕\n") },
  ])
  await expect(page.getByRole("status").filter({ hasText: "自动加载同名字幕" })).toBeVisible()
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.textTracks[0]?.cues?.length)).toBe(1)
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.readyState)).toBeGreaterThanOrEqual(2)
  await page.locator("video").evaluate(async (video: HTMLVideoElement) => {
    video.pause()
    video.currentTime = 3
    await new Promise((resolve) => video.addEventListener("seeked", resolve, { once: true }))
  })
  const download = page.waitForEvent("download")
  await page.getByRole("button", { name: "截取当前画面" }).click()
  expect((await download).suggestedFilename()).toBe("sample_00-03.png")
  await expect(page.getByText("已保存截图 sample_00-03.png")).toBeVisible()
})

test("translates loaded subtitles into bilingual subtitles and offers the download", async ({ page }) => {
  // Stand in for Chrome's built-in translator so the test needs no model download.
  await page.addInitScript(() => {
    Object.assign(globalThis, {
      Translator: {
        availability: async () => "available",
        create: async ({ targetLanguage }: { targetLanguage: string }) => ({ translate: async (text: string) => `[${targetLanguage}] ${text}`, destroy() {} }),
      },
      LanguageDetector: undefined,
    })
  })
  await page.goto("/")
  await page.locator('input[type=file][multiple]:not([webkitdirectory])').setInputFiles([
    { name: "sample.mp4", mimeType: "video/mp4", buffer: readFileSync("tests/fixtures/sample.mp4") },
    { name: "sample.srt", mimeType: "text/plain", buffer: Buffer.from("1\n00:00:00,000 --> 00:00:05,000\nGood morning, everyone.\n\n2\n00:00:05,000 --> 00:00:11,000\nThis is <i>the</i> second line.\n") },
  ])
  await page.getByText("字幕、片段循环与工具").click()
  await expect(page.getByRole("combobox", { name: "翻译成" })).toHaveValue("zh")
  await page.getByRole("button", { name: "翻译字幕" }).click()
  await expect(page.getByRole("status").filter({ hasText: "已翻译 2 条字幕并加载" })).toBeVisible()
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) =>
    [...([...video.textTracks].find((track) => track.mode === "showing")?.cues ?? [])].map((cue) => (cue as VTTCue).text))).toEqual([
    "[zh] Good morning, everyone.\nGood morning, everyone.",
    "[zh] This is the second line.\nThis is the second line.",
  ])
  await expect(page.getByText("sample.zh.srt").first()).toBeVisible()
  const download = page.waitForEvent("download")
  await page.getByRole("button", { name: "下载字幕" }).click()
  expect((await download).suggestedFilename()).toBe("sample.zh.srt")
  // Translating into the subtitles' own language is refused with a clear message.
  await page.getByRole("combobox", { name: "翻译成" }).selectOption("en")
  await page.getByRole("button", { name: "翻译字幕" }).click()
  await expect(page.getByRole("status").filter({ hasText: "字幕已经是英语了" })).toBeVisible()
})

test("localized landing pages render their heading, language and article", async ({ page }) => {
  await page.goto("/zh/m3u8-player/")
  await expect(page.getByRole("heading", { level: 1, name: "M3U8 在线播放器" })).toBeVisible()
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN")
  await expect(page.locator("article h2")).toHaveText("粘贴 M3U8 地址，直接在浏览器里播放")
  // A Chinese browser on the English page reads it in Chinese, article included.
  await page.goto("/m3u8-player/")
  await expect(page.locator("article h2")).toHaveText("粘贴 M3U8 地址，直接在浏览器里播放")
  await page.getByRole("button", { name: "Switch to English" }).click()
  await expect(page.locator("article h2")).toHaveText("Paste an M3U8 address and play it in your browser")
  await expect(page.getByRole("heading", { level: 1, name: "M3U8 player online" })).toBeVisible()
  await page.reload()
  await expect(page.locator("html")).toHaveAttribute("lang", "en")
})

test.describe("English browsers", () => {
  test.use({ locale: "en-US" })
  test("get English by default, including from former /en/ links", async ({ page }) => {
    // What earlier releases stored for everyone must not force Chinese.
    await page.addInitScript(() => localStorage.setItem("ovideo.preferences.language", "zh"))
    await page.goto("/")
    await expect(page.locator("html")).toHaveAttribute("lang", "en")
    await expect(page.getByRole("button", { name: "Add Link" })).toBeVisible()
    await page.goto("/en/ts-player/?from=old")
    await expect(page).toHaveURL("/ts-player/?from=old")
    expect(new URL(page.url()).pathname).toBe("/ts-player/")
    await expect(page.getByRole("heading", { level: 1, name: "TS video player online" })).toBeVisible()
  })
})

test("converts an unplayable MKV to MP4 in the browser, keeping its subtitles", async ({ page }) => {
  test.setTimeout(180_000)
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/")
  await page.locator('input[type=file][multiple]:not([webkitdirectory])').setInputFiles("tests/fixtures/sample.mkv")
  const convert = page.getByRole("button", { name: "转换为 MP4 并播放" }).first()
  await expect(convert).toBeVisible()
  await convert.click()
  await expect(page.getByRole("progressbar")).toBeVisible()
  await expect(page.getByRole("status").filter({ hasText: "已转换为 sample.mp4" })).toBeVisible({ timeout: 150_000 })
  await expect(page.getByText("文件里的字幕也已加载")).toBeVisible()
  await expect(page.getByRole("button", { name: /^sample\.mp4/ })).toHaveAttribute("aria-current", "true")
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.readyState)).toBeGreaterThanOrEqual(2)
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.textTracks[0]?.cues?.length)).toBe(1)
  const download = page.waitForEvent("download")
  await page.getByRole("button", { name: "下载 MP4" }).click()
  expect((await download).suggestedFilename()).toBe("sample.mp4")
  expect(errors).toEqual([])
})

test("converts an AVI with legacy video by re-encoding it", async ({ page }) => {
  test.setTimeout(180_000)
  await page.goto("/")
  await page.locator('input[type=file][multiple]:not([webkitdirectory])').setInputFiles("tests/fixtures/sample.avi")
  await page.getByRole("button", { name: "转换为 MP4 并播放" }).first().click()
  await expect(page.getByRole("status").filter({ hasText: "已转换为 sample.mp4" })).toBeVisible({ timeout: 150_000 })
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.readyState)).toBeGreaterThanOrEqual(2)
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.duration)).toBeGreaterThan(11)
})

test("exports the A-B segment as an MP4 clip", async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto("/")
  await page.locator('input[type=file][multiple]:not([webkitdirectory])').setInputFiles("tests/fixtures/sample.mp4")
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.readyState)).toBeGreaterThanOrEqual(2)
  await page.getByText("字幕、片段循环与工具", { exact: true }).click()
  await page.locator("video").evaluate((video: HTMLVideoElement) => { video.pause(); video.currentTime = 2 })
  await page.getByRole("button", { name: "设置 A 点", exact: true }).click()
  await page.locator("video").evaluate((video: HTMLVideoElement) => { video.currentTime = 6 })
  await page.getByRole("button", { name: "设置 B 点", exact: true }).click()
  const download = page.waitForEvent("download", { timeout: 100_000 })
  await page.getByRole("button", { name: "导出 A–B 片段" }).click()
  expect((await download).suggestedFilename()).toBe("sample_2-6s.mp4")
  await expect(page.getByText("已导出片段 sample_2-6s.mp4")).toBeVisible()
})
