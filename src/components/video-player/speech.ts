// Helpers for local speech-to-subtitle: windowing, silence skipping and SRT output.

export const SAMPLE_RATE = 16000
export const WINDOW_SECONDS = 30

export type Cue = { start: number; end: number; text: string }

/** Whisper reads 30 s at a time; split the audio into back-to-back windows. */
export function planWindows(samples: number, rate = SAMPLE_RATE, seconds = WINDOW_SECONDS) {
  const size = rate * seconds
  const windows: { start: number; end: number }[] = []
  for (let start = 0; start < samples; start += size) windows.push({ start, end: Math.min(samples, start + size) })
  return windows
}

/** Near-silent windows make Whisper invent text ("Thank you."), so they are skipped. */
export function isSilent(chunk: Float32Array, threshold = 0.004) {
  if (chunk.length < SAMPLE_RATE / 2) return true
  let sum = 0
  for (let index = 0; index < chunk.length; index++) sum += chunk[index] * chunk[index]
  return Math.sqrt(sum / chunk.length) < threshold
}

/** Cleans model output: trims, drops empty or repeated lines, keeps cues ordered and non-overlapping. */
export function tidyCues(cues: Cue[]): Cue[] {
  const result: Cue[] = []
  for (const cue of [...cues].sort((a, b) => a.start - b.start)) {
    const text = cue.text.replace(/\s+/g, " ").trim()
    if (!text || /^\[.*\]$|^\(.*\)$/.test(text)) continue
    const previous = result.at(-1)
    if (previous && previous.text === text && cue.start - previous.end < 1) { previous.end = Math.max(previous.end, cue.end); continue }
    const start = Math.max(cue.start, previous?.end ?? 0)
    const end = Math.max(cue.end, start + 0.5)
    result.push({ start, end, text })
  }
  return result
}

const stamp = (seconds: number) => {
  const ms = Math.max(0, Math.round(seconds * 1000))
  const pad = (value: number, size = 2) => String(value).padStart(size, "0")
  return `${pad(Math.floor(ms / 3600000))}:${pad(Math.floor(ms / 60000) % 60)}:${pad(Math.floor(ms / 1000) % 60)},${pad(ms % 1000, 3)}`
}

export function toSrt(cues: Cue[]) {
  return cues.map((cue, index) => `${index + 1}\n${stamp(cue.start)} --> ${stamp(cue.end)}\n${cue.text}\n`).join("\n")
}

export const SPEECH_LANGUAGES = ["auto", "zh", "en", "ja", "ko", "fr", "de", "es", "ru", "pt", "it"] as const
export type SpeechLanguage = (typeof SPEECH_LANGUAGES)[number]
