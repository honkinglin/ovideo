import type { FFmpeg } from "@ffmpeg/ffmpeg"

// In-browser FFmpeg (ffmpeg.wasm, single-threaded so it works without
// cross-origin isolation headers on static hosts). The ~32 MB engine is served
// from this site and downloaded only the first time a tool needs it. Inputs are
// mounted read-only (WORKERFS) so large files are not copied into memory;
// outputs live in memory until handed back as a File.

export type StreamInfo = { video: string | null; audio: string | null; subtitle: string | null; duration: number | null }
export type JobProgress = (ratio: number | null) => void

let engine: Promise<FFmpeg> | null = null
let loaded = false
let busy = false

/** Whether the engine is already downloaded and running (no 32 MB wait). */
export function engineReady() {
  return loaded && engine !== null
}

async function loadEngine() {
  const { FFmpeg } = await import("@ffmpeg/ffmpeg")
  const [{ default: coreURL }, { default: wasmURL }] = await Promise.all([
    import("@ffmpeg/core?url"),
    import("@ffmpeg/core/wasm?url"),
  ])
  const ffmpeg = new FFmpeg()
  await ffmpeg.load({ coreURL, wasmURL })
  loaded = true
  return ffmpeg
}

function getEngine() {
  engine ??= loadEngine().catch((error) => { engine = null; throw error })
  return engine
}

export class JobCancelled extends Error {}

/** Stops the running job; the engine is reloaded on next use. */
export async function cancelJob() {
  const current = engine
  engine = null
  if (current) (await current.catch(() => null))?.terminate()
}

/** Parses `ffmpeg -i` output for the first stream of each kind and the duration. */
export function parseStreams(log: string): StreamInfo {
  const codec = (kind: string) => new RegExp(`Stream #\\d+:\\d+[^:]*: ${kind}: ([\\w-]+)`).exec(log)?.[1] ?? null
  const time = /Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/.exec(log)
  return {
    video: codec("Video"),
    audio: codec("Audio"),
    subtitle: codec("Subtitle"),
    duration: time ? Number(time[1]) * 3600 + Number(time[2]) * 60 + Number(time[3]) : null,
  }
}

const MP4_VIDEO = new Set(["h264", "hevc", "av1", "vp9"])
const MP4_AUDIO = new Set(["aac", "mp3", "opus", "flac", "alac"])
const TEXT_SUBTITLES = new Set(["subrip", "ass", "ssa", "webvtt", "mov_text", "text"])

export type ConvertPlan = { args: string[]; reencodeVideo: boolean; extractSubtitle: boolean }

/** Copies streams MP4 can carry and re-encodes only what it can't. */
export function planMp4(info: StreamInfo, input: string, output: string): ConvertPlan {
  const reencodeVideo = !!info.video && !MP4_VIDEO.has(info.video)
  const video = !info.video ? [] : reencodeVideo
    ? ["-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p"]
    // Safari only plays HEVC in MP4 with the hvc1 tag.
    : ["-c:v", "copy", ...(info.video === "hevc" ? ["-tag:v", "hvc1"] : [])]
  const audio = !info.audio ? [] : MP4_AUDIO.has(info.audio) ? ["-c:a", "copy"] : ["-c:a", "aac", "-b:a", "160k"]
  return {
    args: ["-i", input, "-map", "0:v:0?", "-map", "0:a:0?", ...video, ...audio, "-sn", "-movflags", "+faststart", output],
    reencodeVideo,
    extractSubtitle: !!info.subtitle && TEXT_SUBTITLES.has(info.subtitle),
  }
}

const stem = (name: string) => name.replace(/\.[^./]+$/, "") || "video"

async function withInput<T>(file: File, run: (ffmpeg: FFmpeg, input: string) => Promise<T>): Promise<T> {
  if (busy) throw new Error("busy")
  busy = true
  const dir = `/in-${Date.now()}`
  let ffmpeg: FFmpeg | null = null
  try {
    ffmpeg = await getEngine()
    await ffmpeg.createDir(dir)
    await ffmpeg.mount("WORKERFS" as never, { files: [file] }, dir)
    return await run(ffmpeg, `${dir}/${file.name}`)
  } catch (error) {
    // cancelJob() drops the engine; anything failing after that is the cancellation.
    throw engine === null ? new JobCancelled() : error
  } finally {
    busy = false
    if (ffmpeg && engine) {
      await ffmpeg.unmount(dir).catch(() => {})
      await ffmpeg.deleteDir(dir).catch(() => {})
    }
  }
}

async function probe(ffmpeg: FFmpeg, input: string) {
  let log = ""
  const collect = ({ message }: { message: string }) => { log += `${message}\n` }
  ffmpeg.on("log", collect)
  // Exits non-zero because no output is given; the stream summary is what we want.
  await ffmpeg.exec(["-hide_banner", "-i", input]).catch(() => {})
  ffmpeg.off("log", collect)
  return parseStreams(log)
}

async function run(ffmpeg: FFmpeg, args: string[], duration: number | null, onProgress: JobProgress) {
  const report = ({ time }: { time: number }) => {
    // `time` is in microseconds of output written.
    onProgress(duration ? Math.min(1, Math.max(0, time / 1e6 / duration)) : null)
  }
  ffmpeg.on("progress", report)
  try {
    const code = await ffmpeg.exec(["-hide_banner", "-y", ...args])
    if (code !== 0) throw new Error(`ffmpeg exited with ${code}`)
  } catch (error) {
    if (!engine) throw new JobCancelled()
    throw error
  } finally {
    ffmpeg.off("progress", report)
  }
}

async function take(ffmpeg: FFmpeg, path: string, name: string, type: string) {
  const data = await ffmpeg.readFile(path)
  await ffmpeg.deleteFile(path).catch(() => {})
  return new File([data as Uint8Array<ArrayBuffer>], name, { type })
}

export type ConvertResult = { video: File; subtitle: File | null; reencoded: boolean }

/** Turns a file the browser can't play into an MP4 it can, plus its first text subtitle. */
export async function convertToMp4(file: File, onProgress: JobProgress, onPlan?: (plan: ConvertPlan) => void): Promise<ConvertResult> {
  return withInput(file, async (ffmpeg, input) => {
    const info = await probe(ffmpeg, input)
    if (!info.video && !info.audio) throw new Error("no-streams")
    const plan = planMp4(info, input, "/out.mp4")
    onPlan?.(plan)
    await run(ffmpeg, plan.args, info.duration, onProgress)
    const video = await take(ffmpeg, "/out.mp4", `${stem(file.name)}.mp4`, "video/mp4")
    let subtitle: File | null = null
    if (plan.extractSubtitle) {
      // Optional: a broken subtitle track must not fail the conversion.
      subtitle = await run(ffmpeg, ["-i", input, "-map", "0:s:0", "-c:s", "srt", "/out.srt"], null, () => {})
        .then(() => take(ffmpeg, "/out.srt", `${stem(file.name)}.srt`, "text/plain"))
        .catch(() => null)
    }
    return { video, subtitle, reencoded: plan.reencodeVideo }
  })
}

/**
 * Cuts [start, end] into an MP4. Stream copy is near-instant but starts on the
 * keyframe at or before `start`; if copying fails, it re-encodes the clip.
 */
export async function exportClip(file: File, start: number, end: number, onProgress: JobProgress): Promise<File> {
  return withInput(file, async (ffmpeg, input) => {
    const length = Math.max(0.1, end - start)
    const name = `${stem(file.name)}_${Math.floor(start)}-${Math.ceil(end)}s.mp4`
    const cut = ["-ss", start.toFixed(3), "-i", input, "-t", length.toFixed(3), "-map", "0:v:0?", "-map", "0:a:0?", "-sn"]
    try {
      await run(ffmpeg, [...cut, "-c", "copy", "-avoid_negative_ts", "make_zero", "-movflags", "+faststart", "/clip.mp4"], length, onProgress)
    } catch (error) {
      if (error instanceof JobCancelled) throw error
      await run(ffmpeg, [...cut, "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", "/clip.mp4"], length, onProgress)
    }
    return take(ffmpeg, "/clip.mp4", name, "video/mp4")
  })
}

/** 16 kHz mono float PCM of the first audio track, the input speech models expect. */
export async function extractSpeechAudio(file: File, onProgress: JobProgress): Promise<Float32Array> {
  return withInput(file, async (ffmpeg, input) => {
    const info = await probe(ffmpeg, input)
    if (!info.audio) throw new Error("no-audio")
    await run(ffmpeg, ["-i", input, "-map", "0:a:0", "-ac", "1", "-ar", "16000", "-f", "f32le", "/speech.pcm"], info.duration, onProgress)
    const data = await ffmpeg.readFile("/speech.pcm") as Uint8Array
    await ffmpeg.deleteFile("/speech.pcm").catch(() => {})
    return new Float32Array(data.buffer, data.byteOffset, Math.floor(data.byteLength / 4))
  })
}
