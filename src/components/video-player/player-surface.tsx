import type { RefObject } from "react"
import { FileVideo, FolderClock, LoaderCircle, TriangleAlert, Wand2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { VideoItem } from "./types"
import type { VideoPlayerMessages } from "./i18n"
import type { PlaybackError, PlaybackStatus } from "./hooks/use-video-playback"

type PlayerSurfaceProps = {
  currentItem: VideoItem | null
  videoRef: RefObject<HTMLVideoElement | null>
  isDragActive: boolean
  status: PlaybackStatus
  error: PlaybackError
  onRetry: () => void
  onOpenFiles: () => void
  onDragOver: React.DragEventHandler<HTMLDivElement>
  onDragLeave: React.DragEventHandler<HTMLDivElement>
  onDrop: React.DragEventHandler<HTMLDivElement>
  onVideoEnded: () => void
  resume?: { name: string; onResume: () => void; onForget: () => void; busy: boolean }
  /** Offered when a local file fails to play: convert it in the browser. */
  convert?: { onConvert: () => void; busy: boolean; label: string; hint: string; warning?: string }
  messages: VideoPlayerMessages["playerSurface"]
  feedback: VideoPlayerMessages["feedback"]
}

export function PlayerSurface({ currentItem, videoRef, isDragActive, status, error, onRetry, onOpenFiles, onDragOver, onDragLeave, onDrop, onVideoEnded, resume, convert, messages, feedback }: PlayerSurfaceProps) {
  const loading = (status === "loading" || status === "buffering") && !error
  return (
    <div
      className={cn("viewfinder relative w-full overflow-hidden rounded-lg bg-stage text-white lg:min-h-[320px] lg:flex-1", currentItem ? "aspect-video lg:aspect-auto" : "min-h-[300px]")}
      data-drag={isDragActive}
      data-empty={!currentItem}
      onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}
    >
      <span className="viewfinder-b" aria-hidden="true" />
      {currentItem ? (
        <video key={currentItem.id} ref={videoRef} controls playsInline className="h-full w-full bg-black object-contain" onEnded={onVideoEnded} />
      ) : (
        <div className="flex h-full items-center px-7 py-14 sm:px-14 lg:px-20">
          <div className="max-w-[34rem]">
            <h2 className="text-[1.75rem] font-semibold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">{messages.heroTitle}</h2>
            <p className="mt-4 max-w-[30rem] text-sm leading-relaxed text-white/60 sm:text-base">{messages.heroBody}</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Button size="lg" className="px-6" onClick={onOpenFiles}>
                <FileVideo className="mr-2 h-4 w-4" aria-hidden="true" />{messages.heroAction}
              </Button>
              <span className="text-sm text-white/45">{messages.heroDrop}</span>
            </div>
            {resume && (
              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-5">
                <Button variant="outline" disabled={resume.busy} onClick={resume.onResume} className="max-w-full border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white">
                  <FolderClock className="mr-2 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="truncate">{messages.resumeFolder.replace("{name}", resume.name)}</span>
                </Button>
                <button type="button" onClick={resume.onForget} className="rounded text-sm text-white/45 underline-offset-4 hover:text-white/70 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{messages.forgetFolder}</button>
              </div>
            )}
          </div>
        </div>
      )}
      {isDragActive && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-stage/80 text-lg font-medium text-primary">
          {messages.dragOverlay}
        </div>
      )}
      {loading && (
        <div role="status" className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-md bg-black/70 px-3 py-1.5 text-xs text-white/90 backdrop-blur">
          <LoaderCircle className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />{feedback[status]}
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-stage/95 p-6">
          <div role="alert" className="flex max-w-md flex-col items-center gap-4 text-center text-sm text-white/80">
            <TriangleAlert className="h-6 w-6 text-primary" aria-hidden="true" />
            <p className="leading-relaxed">{feedback[error]}</p>
            {convert ? (
              <>
                <p className="text-xs leading-relaxed text-white/55">{convert.hint}</p>
                {convert.warning && <p className="text-xs leading-relaxed text-primary">{convert.warning}</p>}
                <div className="flex flex-wrap justify-center gap-2">
                  <Button onClick={convert.onConvert} disabled={convert.busy}><Wand2 className="mr-2 h-4 w-4" aria-hidden="true" />{convert.label}</Button>
                  <Button variant="outline" className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white" onClick={onRetry}>{feedback.retry}</Button>
                </div>
              </>
            ) : <Button onClick={onRetry}>{feedback.retry}</Button>}
          </div>
        </div>
      )}
    </div>
  )
}
