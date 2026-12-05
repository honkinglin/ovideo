/// <reference lib="webworker" />
// Runs Whisper (transformers.js) off the main thread. The model is fetched
// from the Hugging Face hub once and cached by the browser; audio never leaves
// the device.
import { pipeline, type AutomaticSpeechRecognitionPipeline } from "@huggingface/transformers"
import { type Cue, isSilent, planWindows, SAMPLE_RATE } from "./speech"

export type TranscribeRequest = { audio: Float32Array; language: string }
export type TranscribeMessage =
  | { type: "download"; ratio: number | null }
  | { type: "progress"; ratio: number }
  | { type: "done"; cues: Cue[]; device: string }
  | { type: "error"; message: string }

const MODEL = "onnx-community/whisper-base"
const post = (message: TranscribeMessage) => self.postMessage(message)
let recognizer: Promise<{ asr: AutomaticSpeechRecognitionPipeline; device: string }> | null = null

async function hasWebGpu() {
  const gpu = (navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown> } }).gpu
  try { return !!(await gpu?.requestAdapter()) } catch { return false }
}

function load() {
  recognizer ??= (async () => {
    const files = new Map<string, { loaded: number; total: number }>()
    const progress_callback = (event: { status: string; file?: string; loaded?: number; total?: number }) => {
      if (event.status !== "progress" || !event.file || !event.total) return
      files.set(event.file, { loaded: event.loaded ?? 0, total: event.total })
      let loaded = 0, total = 0
      files.forEach((file) => { loaded += file.loaded; total += file.total })
      post({ type: "download", ratio: total ? loaded / total : null })
    }
    if (await hasWebGpu()) {
      try {
        const asr = await pipeline("automatic-speech-recognition", MODEL, {
          device: "webgpu", dtype: { encoder_model: "fp32", decoder_model_merged: "q4" }, progress_callback,
        }) as AutomaticSpeechRecognitionPipeline
        return { asr, device: "webgpu" }
      } catch { /* Fall back to WebAssembly below. */ }
    }
    const asr = await pipeline("automatic-speech-recognition", MODEL, { device: "wasm", dtype: "q8", progress_callback }) as AutomaticSpeechRecognitionPipeline
    return { asr, device: "wasm" }
  })()
  return recognizer
}

self.onmessage = async (event: MessageEvent<TranscribeRequest>) => {
  try {
    const { audio, language } = event.data
    const { asr, device } = await load()
    const windows = planWindows(audio.length)
    const cues: Cue[] = []
    for (const [index, window] of windows.entries()) {
      const chunk = audio.subarray(window.start, window.end)
      if (!isSilent(chunk)) {
        const output = await asr(chunk, {
          language: language === "auto" ? undefined : language,
          task: "transcribe",
          return_timestamps: true,
        }) as { text: string; chunks?: { timestamp: [number, number | null]; text: string }[] }
        const offset = window.start / SAMPLE_RATE
        const length = (window.end - window.start) / SAMPLE_RATE
        for (const piece of output.chunks ?? [{ timestamp: [0, length], text: output.text }]) {
          const [start, end] = piece.timestamp
          cues.push({ start: offset + start, end: offset + Math.min(end ?? length, length), text: piece.text })
        }
      }
      post({ type: "progress", ratio: (index + 1) / windows.length })
    }
    post({ type: "done", cues, device })
  } catch (error) {
    post({ type: "error", message: error instanceof Error ? error.message : String(error) })
  }
}
