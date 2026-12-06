import { act, cleanup, renderHook, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { dashErrorKind, useVideoPlayback } from "../src/components/video-player/hooks/use-video-playback"
import type { VideoItem } from "../src/components/video-player/types"

type FakePlayer = { initialize: ReturnType<typeof vi.fn>; destroy: ReturnType<typeof vi.fn>; updateSettings: ReturnType<typeof vi.fn>; handlers: Record<string, (event: unknown) => void> }
const dash = vi.hoisted(() => ({ supported: true, players: [] as FakePlayer[] }))
vi.mock("dashjs", () => {
  const create = () => {
    const player: FakePlayer = { initialize: vi.fn(), destroy: vi.fn(), updateSettings: vi.fn(), handlers: {} }
    dash.players.push(player)
    return { ...player, on: (name: string, handler: (event: unknown) => void) => { player.handlers[name] = handler } }
  }
  const MediaPlayer = Object.assign(() => ({ create }), { events: { ERROR: "error" } })
  return { MediaPlayer, Debug: { LOG_LEVEL_NONE: 0 }, supportsMediaSource: () => dash.supported }
})

const item: VideoItem = { id: "vod", name: "manifest.mpd", source: "remote", src: "https://cdn.test/vod/manifest.mpd?token=1" }
beforeEach(() => {
  dash.supported = true
  dash.players.length = 0
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {})
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {})
})
afterEach(cleanup)

const resolve = (value: VideoItem) => value.src
function render(video = document.createElement("video")) {
  const ref = { current: video }
  return { video, ...renderHook(() => useVideoPlayback({ videoRef: ref, currentItem: item, resolveItemSource: resolve })) }
}

it("plays MPD links through dash.js and destroys the player on unmount", async () => {
  const { video, unmount } = render()
  await waitFor(() => expect(dash.players).toHaveLength(1))
  expect(dash.players[0].initialize).toHaveBeenCalledWith(video, item.src, false)
  unmount()
  expect(dash.players[0].destroy).toHaveBeenCalled()
})

it("tells DRM-protected streams apart from network failures", async () => {
  const { result } = render()
  await waitFor(() => expect(dash.players).toHaveLength(1))
  act(() => dash.players[0].handlers.error({ error: { code: 112 } }))
  expect(result.current.error).toBe("protected")
})

it("reports unsupported when the browser has no MediaSource", async () => {
  dash.supported = false
  const { result } = render()
  await waitFor(() => expect(result.current.error).toBe("unsupported"))
  expect(dash.players).toHaveLength(0)
})

it("sorts dash.js error codes", () => {
  expect(dashErrorKind(25)).toBe("network")
  expect(dashErrorKind(17)).toBe("network")
  expect(dashErrorKind(35)).toBe("unsupported")
  expect(dashErrorKind(31)).toBe("unsupported")
  expect(dashErrorKind(24)).toBe("protected")
  expect(dashErrorKind(111)).toBe("protected")
  expect(dashErrorKind(20)).toBe("decode")
})
