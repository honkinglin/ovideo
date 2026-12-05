import { cleanup, renderHook, waitFor } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"
import { buildShareLink, consumeLaunchUrl, normalizeVideoUrl, readLaunchUrl } from "../src/components/video-player/launch"
import { useLaunchSources } from "../src/components/video-player/hooks/use-launch-sources"
import { isHlsSource } from "../src/components/video-player/utils"

afterEach(() => {
  cleanup()
  window.history.replaceState(null, "", "/")
  delete (window as { launchQueue?: unknown }).launchQueue
})

it("normalizes only direct http(s) URLs without credentials", () => {
  expect(normalizeVideoUrl("  ")).toEqual({ ok: false, error: "empty" })
  expect(normalizeVideoUrl("ftp://example.com/a.mp4")).toEqual({ ok: false, error: "protocol" })
  expect(normalizeVideoUrl("https://user:pw@example.com/a.mp4")).toEqual({ ok: false, error: "invalid" })
  expect(normalizeVideoUrl("HTTPS://EXAMPLE.COM/live.m3u8")).toEqual({ ok: true, url: "https://example.com/live.m3u8" })
})

it("reads ?url= first and falls back to a link inside shared text", () => {
  expect(readLaunchUrl("https://app.test/?url=https%3A%2F%2Fcdn.test%2Fa.mp4&text=https%3A%2F%2Fother.test%2Fb.mp4")).toEqual({ url: "https://cdn.test/a.mp4" })
  expect(readLaunchUrl("https://app.test/?text=Watch%20this%3A%20https%3A%2F%2Fcdn.test%2Fs.m3u8%20now")).toEqual({ url: "https://cdn.test/s.m3u8" })
  expect(readLaunchUrl("https://app.test/?url=javascript%3Aalert(1)")).toEqual({ invalid: true })
  expect(readLaunchUrl("https://app.test/?lang=en")).toBeNull()
})

it("removes launch parameters but keeps others", () => {
  window.history.replaceState(null, "", "/ovideo/?lang=en&url=https%3A%2F%2Fcdn.test%2Fa.mp4#top")
  expect(consumeLaunchUrl()).toEqual({ url: "https://cdn.test/a.mp4" })
  expect(window.location.pathname + window.location.search + window.location.hash).toBe("/ovideo/?lang=en#top")
  expect(consumeLaunchUrl()).toBeNull()
})

it("builds share links under the deployment base", () => {
  expect(buildShareLink("https://cdn.test/a b.mp4?x=1", "/ovideo/", "https://site.test")).toBe("https://site.test/ovideo/?url=https%3A%2F%2Fcdn.test%2Fa+b.mp4%3Fx%3D1")
})

it("only treats remote .m3u8 URLs as HLS", () => {
  expect(isHlsSource({ id: "1", name: "index.m3u8", source: "remote", src: "https://cdn.test/live/index.m3u8?token=1" })).toBe(true)
  expect(isHlsSource({ id: "2", name: "playlist", source: "remote", src: "https://cdn.test/playlist" })).toBe(false)
  expect(isHlsSource({ id: "3", name: "local.m3u8", source: "local" })).toBe(false)
})

it("delivers a deep link once and files opened with the installed app", async () => {
  let consumer: ((params: LaunchParams) => Promise<void> | void) | undefined
  Object.defineProperty(window, "launchQueue", { configurable: true, value: { setConsumer: (fn: typeof consumer) => { consumer = fn } } })
  window.history.replaceState(null, "", "/?url=https%3A%2F%2Fcdn.test%2Fa.mp4")
  const startHref = window.location.href
  const onUrl = vi.fn()
  const onFiles = vi.fn()
  const { rerender } = renderHook(() => useLaunchSources({ onUrl, onInvalidUrl: vi.fn(), onFiles }))
  rerender()
  expect(onUrl).toHaveBeenCalledTimes(1)
  expect(onUrl).toHaveBeenCalledWith("https://cdn.test/a.mp4")
  expect(window.location.search).toBe("")

  const file = new File(["v"], "movie.mp4", { type: "video/mp4" })
  const good = { getFile: () => Promise.resolve(file) } as unknown as FileSystemFileHandle
  const bad = { getFile: () => Promise.reject(new Error("denied")) } as unknown as FileSystemFileHandle
  // Cold-start params repeat the launch URL; it must not be added twice.
  await consumer!({ targetURL: startHref, files: [good, bad] })
  await waitFor(() => expect(onFiles).toHaveBeenCalledWith([file], 1))
  expect(onUrl).toHaveBeenCalledTimes(1)

  // A later share into the already-open window arrives as targetURL.
  await consumer!({ targetURL: "https://app.test/?text=https%3A%2F%2Fcdn.test%2Fb.m3u8", files: [] })
  expect(onUrl).toHaveBeenLastCalledWith("https://cdn.test/b.m3u8")
})
