import { afterEach, describe, expect, it, vi } from "vitest"
import { toWebVtt } from "../src/components/video-player/subtitles"
import { cancelTranslation, SAME_LANGUAGE, translateCues, UNSUPPORTED_PAIR } from "../src/components/video-player/translate"
import { guessLanguage, modelRoute, parseVtt, translatedCues, translatedName } from "../src/components/video-player/translation"
import { JobCancelled } from "../src/components/video-player/media-engine"

describe("translation helpers", () => {
  it("routes through English when there is no direct model", () => {
    expect(modelRoute("en", "zh")).toEqual(["Xenova/opus-mt-en-zh"])
    expect(modelRoute("zh", "en")).toEqual(["Xenova/opus-mt-zh-en"])
    expect(modelRoute("ja", "zh")).toEqual(["Xenova/opus-mt-ja-en", "Xenova/opus-mt-en-zh"])
    expect(modelRoute("pt", "fr")).toBeNull()
    expect(modelRoute("zh", "zh")).toEqual([])
    expect(modelRoute("en", "ja")).toBeNull()
    expect(modelRoute("zh", "ko")).toBeNull()
  })

  it("guesses CJK and Cyrillic languages from their script", () => {
    expect(guessLanguage("今日はいい天気ですね")).toBe("ja")
    expect(guessLanguage("今天天气很好")).toBe("zh")
    expect(guessLanguage("오늘 날씨가 좋네요")).toBe("ko")
    expect(guessLanguage("Сегодня хорошая погода")).toBe("ru")
    expect(guessLanguage("Good morning, everyone. Today we will learn how to cook the rice.")).toBe("en")
    expect(guessLanguage("Bonjour à tous, c'est le premier cours et nous allons commencer.")).toBe("fr")
    expect(guessLanguage("Hoy es un día muy bueno para aprender con los amigos.")).toBe("es")
    expect(guessLanguage("1234 !!")).toBeNull()
  })

  it("reads plain cue text from WebVTT and builds bilingual cues", () => {
    const vtt = toWebVtt("1\n00:00:01,000 --> 00:00:02,500\n<i>Hello</i> &amp;\nwelcome\n\n2\n00:01:00,000 --> 00:01:02,000\nBye\n", "a.srt")
    const cues = parseVtt(vtt)
    expect(cues).toEqual([{ start: 1, end: 2.5, text: "Hello &\nwelcome" }, { start: 60, end: 62, text: "Bye" }])
    expect(translatedCues(cues, ["你好，欢迎", ""], "bilingual").map((cue) => cue.text)).toEqual(["你好，欢迎\nHello &\nwelcome", "Bye"])
    expect(translatedCues(cues, ["你好，欢迎", "再见"], "translated").map((cue) => cue.text)).toEqual(["你好，欢迎", "再见"])
    expect(translatedName("lesson.vtt", "zh")).toBe("lesson.zh.srt")
  })
})

describe("translateCues with Chrome's built-in translator", () => {
  const cues = [{ start: 0, end: 1, text: "Hello\nthere" }, { start: 1, end: 2, text: "Goodbye" }]
  afterEach(() => { vi.unstubAllGlobals() })

  function stubChrome(availability = "available") {
    const translate = vi.fn(async (text: string) => `zh:${text}`)
    const destroy = vi.fn()
    const create = vi.fn(async (options: { monitor?: (monitor: EventTarget) => void }) => {
      const monitor = new EventTarget()
      options.monitor?.(monitor)
      monitor.dispatchEvent(Object.assign(new Event("downloadprogress"), { loaded: 1 }))
      return { translate, destroy }
    })
    vi.stubGlobal("Translator", { availability: vi.fn(async () => availability), create })
    vi.stubGlobal("LanguageDetector", {
      availability: async () => "available",
      create: async () => ({ detect: async () => [{ detectedLanguage: "en", confidence: 0.9 }], destroy() {} }),
    })
    return { translate, destroy, create }
  }

  it("translates each cue as one sentence and reports progress", async () => {
    const chrome = stubChrome()
    const download = vi.fn(), progress = vi.fn()
    await expect(translateCues(cues, "zh", { download, translate: progress })).resolves.toEqual(["zh:Hello there", "zh:Goodbye"])
    expect(chrome.create).toHaveBeenCalledWith(expect.objectContaining({ sourceLanguage: "en", targetLanguage: "zh" }))
    expect(download).toHaveBeenCalledWith(1)
    expect(progress).toHaveBeenLastCalledWith(1)
    expect(chrome.destroy).toHaveBeenCalled()
  })

  it("refuses to translate into the subtitles' own language", async () => {
    stubChrome()
    await expect(translateCues(cues, "en", { download() {}, translate() {} })).rejects.toThrow(SAME_LANGUAGE)
  })

  it("falls back to the models and reports pairs no model covers", async () => {
    stubChrome("unavailable")
    await expect(translateCues(cues, "ja", { download() {}, translate() {} })).rejects.toThrow(UNSUPPORTED_PAIR)
  })

  it("can be cancelled while translating", async () => {
    const chrome = stubChrome()
    chrome.translate.mockImplementation(() => new Promise(() => {}))
    const running = translateCues(cues, "zh", { download() {}, translate() {} })
    await vi.waitFor(() => expect(chrome.translate).toHaveBeenCalled())
    cancelTranslation()
    await expect(running).rejects.toBeInstanceOf(JobCancelled)
  })
})
