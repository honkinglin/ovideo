/// <reference lib="webworker" />
// Translates subtitle lines with Opus-MT (transformers.js) off the main thread,
// for browsers without a built-in translator. Each model is fetched from the
// Hugging Face hub once and cached by the browser; the text never leaves the device.
import { pipeline, type TranslationPipeline } from "@huggingface/transformers"

export type TranslateRequest = { models: string[]; texts: string[] }
export type TranslateMessage =
  | { type: "download"; ratio: number | null }
  | { type: "progress"; ratio: number }
  | { type: "done"; texts: string[] }
  | { type: "error"; message: string }

const post = (message: TranslateMessage) => self.postMessage(message)
const loaded = new Map<string, Promise<TranslationPipeline>>()

function load(model: string, onProgress: (event: { status: string; file?: string; loaded?: number; total?: number }) => void) {
  let translator = loaded.get(model)
  if (!translator) {
    translator = pipeline("translation", model, { device: "wasm", dtype: "q8", progress_callback: onProgress }) as Promise<TranslationPipeline>
    loaded.set(model, translator)
    translator.catch(() => loaded.delete(model))
  }
  return translator
}

self.onmessage = async (event: MessageEvent<TranslateRequest>) => {
  try {
    const { models, texts } = event.data
    // Download every model first, so progress reads as one download then one translation.
    const files = new Map<string, { loaded: number; total: number }>()
    const onProgress = (update: { status: string; file?: string; loaded?: number; total?: number }) => {
      if (update.status !== "progress" || !update.file || !update.total) return
      files.set(update.file, { loaded: update.loaded ?? 0, total: update.total })
      let done = 0, total = 0
      files.forEach((file) => { done += file.loaded; total += file.total })
      post({ type: "download", ratio: total ? done / total : null })
    }
    const translators = await Promise.all(models.map((model) => load(model, onProgress)))
    let current = texts
    for (const [step, translator] of translators.entries()) {
      const next: string[] = []
      // One line at a time: batched (padded) input makes Marian models repeat themselves.
      for (const text of current) {
        const [output] = await translator(text) as { translation_text: string }[]
        next.push(output?.translation_text ?? text)
        post({ type: "progress", ratio: (step + next.length / current.length) / translators.length })
      }
      current = next
    }
    post({ type: "done", texts: current })
  } catch (error) {
    post({ type: "error", message: error instanceof Error ? error.message : String(error) })
  }
}
