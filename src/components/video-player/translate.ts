// Translates subtitle cues on the device. Chrome's built-in translator is used
// when it covers the language pair; otherwise Opus-MT runs in a worker.
import { JobCancelled } from "./media-engine"
import type { Cue } from "./speech"
import { cueSentence, guessLanguage, modelRoute, TRANSLATION_LANGUAGES, type TranslationLanguage } from "./translation"
import type { TranslateMessage, TranslateRequest } from "./translate.worker"

export type TranslateProgress = { download: (ratio: number | null) => void; translate: (ratio: number) => void }
/** Error messages the UI turns into specific advice. */
export const UNSUPPORTED_PAIR = "unsupported-pair"
export const SAME_LANGUAGE = "same-language"
export const UNKNOWN_SOURCE = "unknown-source"

const STALL_MS = 20_000
let worker: Worker | null = null
let cancelCurrent: (() => void) | null = null

export function cancelTranslation() {
  cancelCurrent?.()
}

const builtIn = () => globalThis.Translator
const isLanguage = (code: string | undefined): code is TranslationLanguage => TRANSLATION_LANGUAGES.includes(code as TranslationLanguage)
const sample = (cues: Cue[]) => cues.slice(0, 40).map((cue) => cue.text).join("\n")

/** Detects the subtitle language with Chrome's detector, else from its script. */
async function detectLanguage(cues: Cue[], signal: AbortSignal): Promise<TranslationLanguage | null> {
  const text = sample(cues)
  const detector = globalThis.LanguageDetector
  if (detector) {
    try {
      if (await detector.availability() !== "unavailable") {
        const instance = await detector.create({ signal })
        const [best] = await instance.detect(text)
        instance.destroy()
        const code = best?.detectedLanguage.split("-")[0]
        if (best && best.confidence > 0.5 && isLanguage(code)) return code
      }
    } catch (error) {
      if (signal.aborted) throw error
    }
  }
  return guessLanguage(text)
}

async function withBuiltIn(texts: string[], source: TranslationLanguage, target: TranslationLanguage, progress: TranslateProgress, signal: AbortSignal) {
  const api = builtIn()
  if (!api) return null
  try {
    if (await api.availability({ sourceLanguage: source, targetLanguage: target }) === "unavailable") return null
  } catch { return null }
  // Chrome downloads its language pack on first use. If that download stalls,
  // give up on it and use the models instead of waiting forever.
  const stalled = new AbortController()
  let timer = setTimeout(() => stalled.abort(), STALL_MS)
  const onSignal = () => stalled.abort()
  signal.addEventListener("abort", onSignal)
  let translator: BuiltInTranslator
  try {
    const giveUp = new Promise<never>((_, reject) => stalled.signal.addEventListener("abort", () => reject(new Error("stalled"))))
    const creating = api.create({
      sourceLanguage: source, targetLanguage: target, signal: stalled.signal,
      monitor: (monitor) => monitor.addEventListener("downloadprogress", (event) => {
        clearTimeout(timer)
        timer = setTimeout(() => stalled.abort(), STALL_MS)
        progress.download(event.loaded)
      }),
    })
    // Don't leak a translator that arrives after giving up.
    creating.then((late) => { if (stalled.signal.aborted) late.destroy() }, () => {})
    translator = await Promise.race([creating, giveUp])
  } catch (error) {
    // A first download also needs a recent click; if Chrome refuses, use the models.
    if (signal.aborted) throw error
    return null
  } finally {
    clearTimeout(timer)
    signal.removeEventListener("abort", onSignal)
  }
  try {
    const result: string[] = []
    for (const text of texts) {
      result.push(await translator.translate(text, { signal }))
      progress.translate(result.length / texts.length)
    }
    return result
  } finally {
    translator.destroy()
  }
}

function withModels(texts: string[], models: string[], progress: TranslateProgress, cancelled: Promise<never>) {
  worker ??= new Worker(new URL("./translate.worker.ts", import.meta.url), { type: "module" })
  const current = worker
  const result = new Promise<string[]>((resolve, reject) => {
    const finish = () => { current.onmessage = null; current.onerror = null }
    current.onmessage = (event: MessageEvent<TranslateMessage>) => {
      const message = event.data
      if (message.type === "download") progress.download(message.ratio)
      else if (message.type === "progress") progress.translate(message.ratio)
      else if (message.type === "done") { finish(); resolve(message.texts) }
      else { finish(); reject(new Error(message.message)) }
    }
    current.onerror = (event) => { finish(); current.terminate(); worker = null; reject(new Error(event.message)) }
    current.postMessage({ models, texts } satisfies TranslateRequest)
  })
  cancelled.catch(() => { current.terminate(); if (worker === current) worker = null })
  return Promise.race([result, cancelled])
}

/** Translates each cue's text; the result lines up with `cues`. */
export async function translateCues(cues: Cue[], target: TranslationLanguage, progress: TranslateProgress): Promise<string[]> {
  const controller = new AbortController()
  let rejectCancelled!: (reason: unknown) => void
  const cancelled = new Promise<never>((_, reject) => { rejectCancelled = reject })
  cancelled.catch(() => {})
  cancelCurrent = () => { controller.abort(); rejectCancelled(new JobCancelled()) }
  const guard = <T,>(work: Promise<T>) => Promise.race([work, cancelled])
  try {
    const texts = cues.map((cue) => cueSentence(cue.text))
    const source = await guard(detectLanguage(cues, controller.signal))
    if (source === target) throw new Error(SAME_LANGUAGE)
    if (source) {
      const result = await guard(withBuiltIn(texts, source, target, progress, controller.signal))
      if (result) return result
    }
    if (!source) throw new Error(UNKNOWN_SOURCE)
    const models = modelRoute(source, target)
    if (!models) throw new Error(UNSUPPORTED_PAIR)
    return await withModels(texts, models, progress, cancelled)
  } catch (error) {
    if (controller.signal.aborted) throw new JobCancelled()
    throw error
  } finally {
    cancelCurrent = null
  }
}
