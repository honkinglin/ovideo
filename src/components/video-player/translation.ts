// Pure helpers for subtitle translation: reading cues, guessing the language
// and choosing which Opus-MT models can translate between two languages.
import type { Cue } from "./speech"

export const TRANSLATION_LANGUAGES = ["zh", "en", "ja", "ko", "fr", "de", "es", "ru", "it", "pt"] as const
export type TranslationLanguage = (typeof TRANSLATION_LANGUAGES)[number]
export type TranslationMode = "translated" | "bilingual"

// Opus-MT models published as ONNX on the Hugging Face hub. Languages without
// a direct pair go through English. (The multilingual "mul-en" model is too
// unreliable to use, so a source needs its own model into English.)
const TO_ENGLISH = new Set<TranslationLanguage>(["zh", "ja", "ko", "fr", "de", "es", "ru", "it"])
const FROM_ENGLISH = new Set<TranslationLanguage>(["zh", "fr", "de", "es", "ru", "it"])
const model = (pair: string) => `Xenova/opus-mt-${pair}`

/** The models that translate `source` into `target`, in order, or null when no published model covers the pair. */
export function modelRoute(source: TranslationLanguage, target: TranslationLanguage): string[] | null {
  if (source === target) return []
  if (source !== "en" && !TO_ENGLISH.has(source)) return null
  if (target !== "en" && !FROM_ENGLISH.has(target)) return null
  const route: string[] = []
  if (source !== "en") route.push(model(`${source}-en`))
  if (target !== "en") route.push(model(`en-${target}`))
  return route
}

// Frequent short words that tell Latin-script languages apart.
const COMMON_WORDS: [TranslationLanguage, string[]][] = [
  ["en", ["the", "and", "you", "is", "to", "of", "it", "that", "what", "this", "are", "we", "have", "with", "not"]],
  ["fr", ["le", "la", "les", "et", "est", "je", "vous", "pas", "que", "une", "des", "nous", "c'est", "dans", "pour"]],
  ["de", ["der", "die", "das", "und", "ist", "ich", "nicht", "sie", "es", "du", "wir", "ein", "eine", "zu", "mit"]],
  ["es", ["el", "los", "las", "y", "es", "que", "no", "por", "una", "con", "para", "está", "pero", "muy", "yo"]],
  ["it", ["il", "che", "non", "è", "di", "un", "una", "per", "sono", "ma", "gli", "lo", "questo", "mi", "ho"]],
  ["pt", ["o", "os", "não", "é", "que", "um", "uma", "com", "para", "você", "eu", "isso", "está", "mas", "muito"]],
]

/** Guesses the language from its script, and Latin-script text from its common words. */
export function guessLanguage(text: string): TranslationLanguage | null {
  const count = (pattern: RegExp) => text.match(pattern)?.length ?? 0
  const kana = count(/[぀-ヿ]/g)
  const hangul = count(/[가-힯]/g)
  const han = count(/[一-鿿]/g)
  const cyrillic = count(/[Ѐ-ӿ]/g)
  const latin = count(/[A-Za-z]/g)
  const top = Math.max(kana, hangul, han, cyrillic, latin)
  if (!top) return null
  if (kana && kana * 10 >= han) return "ja"
  if (top === hangul) return "ko"
  if (top === han) return "zh"
  if (top === cyrillic) return "ru"
  const words = text.toLowerCase().match(/[\p{L}']+/gu) ?? []
  let best: TranslationLanguage | null = null, bestHits = 0
  for (const [language, common] of COMMON_WORDS) {
    const set = new Set(common)
    const hits = words.filter((word) => set.has(word)).length
    if (hits > bestHits) { best = language; bestHits = hits }
  }
  return bestHits >= 2 || (bestHits && words.length < 8) ? best : null
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", nbsp: " ", quot: "\"", apos: "'", lrm: "", rlm: "" }
const timestamp = (value: string) => {
  const [hms, ms] = value.split(".")
  const parts = hms.split(":").map(Number)
  while (parts.length < 3) parts.unshift(0)
  return parts[0] * 3600 + parts[1] * 60 + parts[2] + Number(ms) / 1000
}

/** Reads cues from WebVTT (as produced by toWebVtt) as plain text, without markup. */
export function parseVtt(vtt: string): Cue[] {
  const cues: Cue[] = []
  for (const block of vtt.replace(/^WEBVTT[^\n]*\n/, "").split(/\n[ \t]*\n/)) {
    const lines = block.split("\n")
    const index = lines.findIndex((line) => line.includes("-->"))
    if (index < 0 || /^(NOTE|STYLE|REGION)(?:\s|$)/.test(lines[0])) continue
    const timing = /^(\S+)\s+-->\s+(\S+)/.exec(lines[index])
    if (!timing) continue
    const text = lines.slice(index + 1).join("\n")
      .replace(/<[^>]*>/g, "")
      .replace(/&(\w+);/g, (match, name: string) => ENTITIES[name] ?? match)
      .split("\n").map((line) => line.trim()).filter(Boolean).join("\n")
    if (text) cues.push({ start: timestamp(timing[1]), end: timestamp(timing[2]), text })
  }
  return cues
}

/** Joins a cue's lines into one sentence for the translator. */
export const cueSentence = (text: string) => text.replace(/\s*\n\s*/g, " ").trim()

/** Builds the translated cues: the translation alone, or above the original. */
export function translatedCues(cues: Cue[], translations: string[], mode: TranslationMode): Cue[] {
  return cues.map((cue, index) => {
    const translation = translations[index]?.trim() || cue.text
    return { ...cue, text: mode === "bilingual" && translation !== cue.text ? `${translation}\n${cue.text}` : translation }
  })
}

/** "lesson.srt" → "lesson.zh.srt" */
export const translatedName = (name: string, target: TranslationLanguage) => `${name.replace(/\.(srt|vtt)$/i, "")}.${target}.srt`
