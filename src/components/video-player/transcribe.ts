import { JobCancelled } from "./media-engine"
import { type Cue, tidyCues } from "./speech"
import type { TranscribeMessage, TranscribeRequest } from "./transcribe.worker"

// Keeps one worker alive so the model loads once per session.
let worker: Worker | null = null
let cancelCurrent: (() => void) | null = null

export function cancelTranscription() {
  cancelCurrent?.()
}

export function transcribe(audio: Float32Array, language: string, onDownload: (ratio: number | null) => void, onProgress: (ratio: number) => void): Promise<Cue[]> {
  worker ??= new Worker(new URL("./transcribe.worker.ts", import.meta.url), { type: "module" })
  const current = worker
  return new Promise((resolve, reject) => {
    const finish = () => { current.onmessage = null; current.onerror = null; cancelCurrent = null }
    cancelCurrent = () => {
      finish()
      current.terminate()
      worker = null
      reject(new JobCancelled())
    }
    current.onmessage = (event: MessageEvent<TranscribeMessage>) => {
      const message = event.data
      if (message.type === "download") onDownload(message.ratio)
      else if (message.type === "progress") onProgress(message.ratio)
      else if (message.type === "done") { finish(); resolve(tidyCues(message.cues)) }
      else { finish(); reject(new Error(message.message)) }
    }
    current.onerror = (event) => { finish(); current.terminate(); worker = null; reject(new Error(event.message)) }
    current.postMessage({ audio, language } satisfies TranscribeRequest, [audio.buffer])
  })
}
