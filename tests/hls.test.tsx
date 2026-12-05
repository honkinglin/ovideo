import { act, cleanup, renderHook, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { useVideoPlayback } from "../src/components/video-player/hooks/use-video-playback"
import type { VideoItem } from "../src/components/video-player/types"

const hls = vi.hoisted(() => ({ supported: true, instances: [] as Array<Record<string, ReturnType<typeof vi.fn>> & { handlers: Record<string, (event: string, data: unknown) => void> }> }))
vi.mock("hls.js", () => {
  class Hls {
    static Events = { ERROR: "hlsError" }
    static ErrorTypes = { NETWORK_ERROR: "networkError", MEDIA_ERROR: "mediaError" }
    static isSupported = () => hls.supported
    handlers: Record<string, (event: string, data: unknown) => void> = {}
    loadSource = vi.fn()
    attachMedia = vi.fn()
    recoverMediaError = vi.fn()
    destroy = vi.fn()
    on = vi.fn((name: string, handler: (event: string, data: unknown) => void) => { this.handlers[name] = handler })
    constructor() { hls.instances.push(this as never) }
  }
  return { default: Hls }
})

const item: VideoItem = { id: "live", name: "index.m3u8", source: "remote", src: "https://cdn.test/live/index.m3u8" }
beforeEach(() => {
  hls.supported = true
  hls.instances.length = 0
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {})
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {})
})
afterEach(cleanup)

const resolve = (value: VideoItem) => value.src
function render(video = document.createElement("video")) {
  const ref = { current: video }
  return { video, ...renderHook(() => useVideoPlayback({ videoRef: ref, currentItem: item, resolveItemSource: resolve })) }
}

it("plays M3U8 through hls.js, recovers one media error and destroys on unmount", async () => {
  const { video, result, unmount } = render()
  await waitFor(() => expect(hls.instances).toHaveLength(1))
  const engine = hls.instances[0]
  expect(engine.loadSource).toHaveBeenCalledWith(item.src)
  expect(engine.attachMedia).toHaveBeenCalledWith(video)
  act(() => engine.handlers.hlsError("hlsError", { fatal: false, type: "networkError" }))
  expect(result.current.error).toBeNull()
  act(() => engine.handlers.hlsError("hlsError", { fatal: true, type: "mediaError" }))
  expect(engine.recoverMediaError).toHaveBeenCalledTimes(1)
  expect(result.current.error).toBeNull()
  act(() => engine.handlers.hlsError("hlsError", { fatal: true, type: "mediaError" }))
  expect(result.current.error).toBe("decode")
  unmount()
  expect(engine.destroy).toHaveBeenCalled()
})

it("reports fatal network errors", async () => {
  const { result } = render()
  await waitFor(() => expect(hls.instances).toHaveLength(1))
  act(() => hls.instances[0].handlers.hlsError("hlsError", { fatal: true, type: "networkError" }))
  expect(result.current.error).toBe("network")
})

it("falls back to native HLS without MediaSource, else reports unsupported", async () => {
  hls.supported = false
  const native = document.createElement("video")
  native.canPlayType = () => "maybe"
  const { video } = render(native)
  await waitFor(() => expect(video.src).toBe(item.src))
  cleanup()
  const plain = document.createElement("video")
  plain.canPlayType = () => ""
  const { result } = render(plain)
  await waitFor(() => expect(result.current.error).toBe("unsupported"))
  expect(hls.instances).toHaveLength(0)
})
