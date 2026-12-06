import { Download, LoaderCircle, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Job } from "./hooks/use-media-jobs"
import type { ToolMessages } from "./i18n"

type JobPanelProps = {
  job: Job | null
  result: File | null
  onCancel: () => void
  onDownload: () => void
  onDismiss: () => void
  messages: ToolMessages
}

/** Progress for the running media job, then a download for its result. */
export function JobPanel({ job, result, onCancel, onDownload, onDismiss, messages }: JobPanelProps) {
  if (!job && !result) return null
  if (!job && result) {
    return (
      <div className="flex shrink-0 flex-wrap items-center gap-3 rounded-lg border border-border bg-card px-4 py-2.5 text-sm">
        <span className="min-w-0 flex-1 truncate">{result.name}</span>
        <Button size="sm" variant="outline" className="bg-card" onClick={onDownload}><Download className="mr-1.5 h-4 w-4" aria-hidden="true" />{/\.(srt|vtt)$/i.test(result.name) ? messages.downloadSubtitles : messages.download}</Button>
        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={onDismiss} aria-label={messages.dismiss} title={messages.dismiss}><X className="h-4 w-4" aria-hidden="true" /></Button>
      </div>
    )
  }
  const current = job!
  const label = current.phase === "loading" ? messages.loadingEngine
    : current.kind === "convert" ? messages.converting.replace("{name}", current.name)
    : current.kind === "clip" ? messages.exporting
    : current.kind === "translate" ? (current.stage === "translator" ? messages.downloadingTranslator : messages.translating)
    : current.stage === "audio" ? messages.extractingAudio
    : current.stage === "model" ? messages.downloadingModel
    : messages.transcribing
  const percent = current.progress === null ? null : Math.round(current.progress * 100)
  return (
    <div className="shrink-0 rounded-lg border border-border bg-card px-4 py-3 text-sm" role="group" aria-label={label}>
      <div className="flex items-center gap-3">
        <LoaderCircle className="h-4 w-4 shrink-0 animate-spin text-highlight motion-reduce:animate-none" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {percent !== null && <span className="tabular-nums text-muted-foreground">{percent}%</span>}
        <Button size="sm" variant="ghost" onClick={onCancel}>{messages.cancel}</Button>
      </div>
      <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent ?? undefined}>
        <div className={percent === null ? "h-full w-1/3 animate-pulse rounded-full bg-primary/70" : "h-full rounded-full bg-primary transition-[width] duration-300"} style={percent === null ? undefined : { width: `${percent}%` }} />
      </div>
      {current.slow && <p className="mt-2 text-xs text-muted-foreground">{messages.slowNote}</p>}
    </div>
  )
}
