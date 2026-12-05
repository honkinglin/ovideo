import { expect, it } from "vitest"
import { parseStreams, planMp4 } from "../src/components/video-player/media-engine"
import { isSilent, planWindows, tidyCues, toSrt } from "../src/components/video-player/speech"
import { toWebVtt } from "../src/components/video-player/subtitles"

const PROBE = `Input #0, matroska,webm, from '/in/x.mkv':
  Duration: 01:02:03.50, start: 0.000000, bitrate: 52 kb/s
  Stream #0:0: Video: mpeg4 (Simple Profile), yuv420p, 320x180, 15 fps
  Stream #0:1(eng): Audio: ac3, 48000 Hz, mono, fltp, 32 kb/s
  Stream #0:2: Subtitle: subrip (srt)`

it("reads the first stream of each kind and the duration from ffmpeg output", () => {
  expect(parseStreams(PROBE)).toEqual({ video: "mpeg4", audio: "ac3", subtitle: "subrip", duration: 3723.5 })
  expect(parseStreams("garbage")).toEqual({ video: null, audio: null, subtitle: null, duration: null })
})

it("copies streams MP4 can carry and re-encodes only the rest", () => {
  const legacy = planMp4(parseStreams(PROBE), "/in/x.mkv", "/out.mp4")
  expect(legacy.reencodeVideo).toBe(true)
  expect(legacy.extractSubtitle).toBe(true)
  expect(legacy.args).toEqual(expect.arrayContaining(["-c:v", "libx264", "-c:a", "aac"]))
  const hevc = planMp4({ video: "hevc", audio: "aac", subtitle: "hdmv_pgs_subtitle", duration: 10 }, "in", "out")
  expect(hevc.reencodeVideo).toBe(false)
  expect(hevc.extractSubtitle).toBe(false)
  expect(hevc.args.join(" ")).toContain("-c:v copy -tag:v hvc1 -c:a copy")
  expect(planMp4({ video: null, audio: "mp3", subtitle: null, duration: 5 }, "in", "out").args).not.toContain("-c:v")
})

it("splits audio into 30 s windows and skips silence", () => {
  expect(planWindows(16000 * 65)).toEqual([{ start: 0, end: 480000 }, { start: 480000, end: 960000 }, { start: 960000, end: 1040000 }])
  expect(isSilent(new Float32Array(16000))).toBe(true)
  expect(isSilent(new Float32Array(16000).map((_, index) => Math.sin(index / 10) * 0.2))).toBe(false)
})

it("tidies model output into ordered, non-overlapping SRT the player accepts", () => {
  const cues = tidyCues([
    { start: 3, end: 5, text: " world " },
    { start: 0, end: 3.5, text: "Hello" },
    { start: 5.2, end: 6, text: "world" },
    { start: 7, end: 7, text: "[Music]" },
    { start: 8, end: 8.1, text: "Bye" },
  ])
  expect(cues).toEqual([
    { start: 0, end: 3.5, text: "Hello" },
    { start: 3.5, end: 6, text: "world" },
    { start: 8, end: 8.5, text: "Bye" },
  ])
  const srt = toSrt(cues)
  expect(srt.startsWith("1\n00:00:00,000 --> 00:00:03,500\nHello\n")).toBe(true)
  expect(() => toWebVtt(srt, "x.srt")).not.toThrow()
})
