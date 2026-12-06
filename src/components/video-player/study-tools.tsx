import { useCallback, useEffect, useRef, useState } from "react"
import type { RefObject } from "react"
import { Captions, ChevronRight, Languages, Repeat, Scissors, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { ToolMessages, VideoPlayerMessages } from "./i18n"
import { formatPosition, toWebVtt } from "./subtitles"
import { SPEECH_LANGUAGES, type SpeechLanguage } from "./speech"
import { TRANSLATION_LANGUAGES, type TranslationLanguage, type TranslationMode } from "./translation"
import type { useSegmentLoop } from "./hooks/use-segment-loop"

type StudyToolsProps = {
  /** Subtitle matched at import time; loaded once when this video is shown. */
  initialSubtitle?: File
  /** Export the A–B segment; undefined when the current video isn't a local file. */
  onExportClip?: (start: number, end: number) => void
  onConvert?: () => void
  onGenerateSubtitles?: (language: SpeechLanguage) => void
  /** Translate the loaded subtitles; the result comes back as initialSubtitle. */
  onTranslateSubtitles: (subtitle: { name: string; text: string }, target: TranslationLanguage, mode: TranslationMode) => void
  defaultTranslationTarget: TranslationLanguage
  toolsBusy: boolean
  toolMessages: ToolMessages
  videoRef: RefObject<HTMLVideoElement | null>
  available: boolean
  loop: ReturnType<typeof useSegmentLoop>
  messages: VideoPlayerMessages["study"]
}

export function StudyTools({ initialSubtitle, onExportClip, onConvert, onGenerateSubtitles, onTranslateSubtitles, defaultTranslationTarget, toolsBusy, toolMessages, videoRef, available, loop, messages }: StudyToolsProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const trackRef = useRef<HTMLTrackElement | null>(null)
  const generation = useRef(0)
  const [subtitle, setSubtitle] = useState<{ name: string; text: string } | null>(null)
  const [visible, setVisible] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<"invalid" | "tooLarge" | "readFailed" | null>(null)
  const [invalidB, setInvalidB] = useState(false)
  const [speechLanguage, setSpeechLanguage] = useState<SpeechLanguage>("auto")
  const [translationTarget, setTranslationTarget] = useState<TranslationLanguage>(defaultTranslationTarget)
  const [translationMode, setTranslationMode] = useState<TranslationMode>("bilingual")

  useEffect(() => () => { generation.current++ }, [])
  useEffect(() => {
    const video = videoRef.current
    if (!video || !subtitle) return
    const url = URL.createObjectURL(new Blob([subtitle.text], { type: "text/vtt" }))
    const track = document.createElement("track")
    track.kind = "subtitles"
    track.label = subtitle.name
    track.src = url
    track.default = true
    const onError = () => setError("invalid")
    track.addEventListener("error", onError)
    video.appendChild(track)
    track.track.mode = "showing"
    trackRef.current = track
    return () => {
      track.removeEventListener("error", onError)
      track.remove()
      trackRef.current = null
      URL.revokeObjectURL(url)
    }
  }, [subtitle, videoRef])
  useEffect(() => {
    if (trackRef.current) trackRef.current.track.mode = visible ? "showing" : "disabled"
  }, [visible, subtitle])

  const loadSubtitle = useCallback(async (file: File) => {
    const request = ++generation.current
    setError(null)
    if (file.size > 2 * 1024 * 1024) { setBusy(false); setError("tooLarge"); return }
    setBusy(true)
    try {
      const text = await file.text()
      if (request !== generation.current) return
      const converted = toWebVtt(text, file.name)
      setSubtitle({ name: file.name, text: converted })
      setVisible(true)
    } catch (reason) {
      if (request === generation.current) setError(reason instanceof Error && reason.message === "format" ? "invalid" : "readFailed")
    } finally {
      if (request === generation.current) setBusy(false)
    }
  }, [])
  useEffect(() => { if (initialSubtitle) void loadSubtitle(initialSubtitle) }, [initialSubtitle, loadSubtitle])

  return (
    <details className="group/study shrink-0 rounded-lg border border-border bg-card text-sm open:pb-1">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg px-4 py-3 font-medium marker:hidden hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-open/study:rotate-90 motion-reduce:transition-none" aria-hidden="true" />
        <span>{messages.title}</span>
      </summary>
      <div className="grid gap-x-8 gap-y-5 border-t border-border px-4 pb-3 pt-4 md:grid-cols-2">
        <input ref={inputRef} type="file" accept=".srt,.vtt" aria-label={messages.importSubtitle} className="hidden" onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ""
          if (file) void loadSubtitle(file)
        }} />
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground"><Captions className="h-4 w-4" aria-hidden="true" />SRT / VTT</div>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" className="bg-card" disabled={!available || busy} onClick={() => inputRef.current?.click()}>{busy ? messages.reading : messages.importSubtitle}</Button>
            {subtitle && <>
              <span className="max-w-[180px] truncate text-muted-foreground" title={subtitle.name}>{subtitle.name}</span>
              <Button size="sm" variant="outline" className="bg-card" aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? messages.hideSubtitle : messages.showSubtitle}</Button>
              <Button size="sm" variant="ghost" onClick={() => { generation.current++; setSubtitle(null); setError(null) }}>{messages.removeSubtitle}</Button>
            </>}
          </div>
          {error && <p role="alert" className="text-destructive">{messages[error]}</p>}
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
            <select className="field-select h-9 text-xs" aria-label={toolMessages.speechLanguage} title={toolMessages.speechLanguage} value={speechLanguage} disabled={!onGenerateSubtitles} onChange={(event) => setSpeechLanguage(event.target.value as SpeechLanguage)}>
              {SPEECH_LANGUAGES.map((code) => <option key={code} value={code}>{toolMessages.languages[code]}</option>)}
            </select>
            <Button size="sm" variant="outline" className="bg-card" disabled={!onGenerateSubtitles || toolsBusy} onClick={() => onGenerateSubtitles?.(speechLanguage)}>
              <Sparkles className="mr-1.5 h-4 w-4 text-highlight" aria-hidden="true" />{toolMessages.generateSubtitles}
            </Button>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">{onGenerateSubtitles ? toolMessages.aiHint : toolMessages.localOnly}</p>
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
            <select className="field-select h-9 text-xs" aria-label={toolMessages.translateTo} title={toolMessages.translateTo} value={translationTarget} disabled={!subtitle} onChange={(event) => setTranslationTarget(event.target.value as TranslationLanguage)}>
              {TRANSLATION_LANGUAGES.map((code) => <option key={code} value={code}>{toolMessages.languages[code]}</option>)}
            </select>
            <select className="field-select h-9 text-xs" aria-label={toolMessages.translationMode} title={toolMessages.translationMode} value={translationMode} disabled={!subtitle} onChange={(event) => setTranslationMode(event.target.value as TranslationMode)}>
              <option value="bilingual">{toolMessages.modeBilingual}</option>
              <option value="translated">{toolMessages.modeTranslated}</option>
            </select>
            <Button size="sm" variant="outline" className="bg-card" disabled={!subtitle || toolsBusy} onClick={() => { if (subtitle) onTranslateSubtitles(subtitle, translationTarget, translationMode) }}>
              <Languages className="mr-1.5 h-4 w-4 text-highlight" aria-hidden="true" />{toolMessages.translateSubtitles}
            </Button>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">{subtitle ? toolMessages.translateHint : toolMessages.translateNeedsSubtitle}</p>
        </section>
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground"><Repeat className="h-4 w-4" aria-hidden="true" /><span aria-live="polite" className="tabular-nums">A {formatPosition(loop.a)} – B {formatPosition(loop.b)}</span></div>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" className="bg-card" disabled={!available} onClick={() => { loop.markA(); setInvalidB(false) }}>{messages.markA}</Button>
            <Button size="sm" variant="outline" className="bg-card" disabled={!available || loop.a === null} onClick={() => setInvalidB(!loop.markB())}>{messages.markB}</Button>
            <Button size="sm" variant={loop.enabled ? "default" : "outline"} className={loop.enabled ? "" : "bg-card"} disabled={loop.b === null} aria-pressed={loop.enabled} onClick={loop.toggle}>{loop.enabled ? messages.pauseLoop : messages.resumeLoop}</Button>
            <Button size="sm" variant="ghost" disabled={loop.a === null} onClick={() => { loop.clear(); setInvalidB(false) }}>{messages.clearLoop}</Button>
          </div>
          {invalidB && <p role="alert" className="text-destructive">{messages.invalidB}</p>}
        </section>
        <section className="space-y-3 md:col-span-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground"><Scissors className="h-4 w-4" aria-hidden="true" />{onExportClip ? toolMessages.clipHint : toolMessages.localOnly}</div>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" className="bg-card" disabled={!onExportClip || toolsBusy || loop.a === null || loop.b === null} onClick={() => { if (loop.a !== null && loop.b !== null) onExportClip?.(loop.a, loop.b) }}>{toolMessages.exportClip}</Button>
            <Button size="sm" variant="outline" className="bg-card" disabled={!onConvert || toolsBusy} onClick={onConvert}>{toolMessages.convert}</Button>
          </div>
        </section>
        <div className="space-y-1.5 text-xs leading-relaxed text-muted-foreground md:col-span-2">
          <p>{messages.hint}</p>
          <p>{messages.shortcuts}</p>
        </div>
      </div>
    </details>
  )
}
