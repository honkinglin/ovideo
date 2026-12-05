import { Camera, Link2, Pause, PictureInPicture2, Play, SkipBack, SkipForward } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PLAYBACK_SPEEDS } from "./utils"
import type { VideoItem } from "./types"
import type { VideoPlayerMessages } from "./i18n"

export type RepeatMode = "off" | "all" | "one"

type TransportBarProps = {
  currentItem: VideoItem | null
  isPlaying: boolean
  playbackRate: number
  canControlPlayback: boolean
  hasPrevious: boolean
  hasNext: boolean
  repeat: RepeatMode
  onTogglePlayback: () => void
  onChangePlaybackRate: (rate: number) => void
  onPrevious: () => void
  onNext: () => void
  onRepeatChange: (mode: RepeatMode) => void
  onCopyLink: () => void
  pipSupported: boolean
  isPip: boolean
  onTogglePip: () => void
  onSnapshot: () => void
  messages: VideoPlayerMessages["playback"]
  feedback: VideoPlayerMessages["feedback"]
}

export function TransportBar({
  currentItem, isPlaying, playbackRate, canControlPlayback, hasPrevious, hasNext, repeat,
  onTogglePlayback, onChangePlaybackRate, onPrevious, onNext, onRepeatChange, onCopyLink, pipSupported, isPip, onTogglePip, onSnapshot, messages, feedback,
}: TransportBarProps) {
  const detail = currentItem?.source === "remote" ? currentItem.src : currentItem?.relativePath
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-3">
      <div className="min-w-0 flex-1 basis-56">
        <p className="truncate text-[15px] font-medium leading-snug" title={currentItem?.name}>
          {currentItem ? currentItem.name : messages.noSelection}
        </p>
        {detail && detail !== currentItem?.name && (
          <p className="truncate text-xs text-muted-foreground" title={detail}>{detail}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center rounded-md border border-input bg-card p-0.5">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onPrevious} disabled={!hasPrevious} aria-label={feedback.previous} title={feedback.previous}>
            <SkipBack className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-9 text-highlight" disabled={!canControlPlayback} onClick={onTogglePlayback} aria-label={isPlaying ? messages.pause : messages.play} title={isPlaying ? messages.pause : messages.play}>
            {isPlaying ? <Pause className="h-4 w-4 fill-current" aria-hidden="true" /> : <Play className="h-4 w-4 fill-current" aria-hidden="true" />}
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onNext} disabled={!hasNext} aria-label={feedback.next} title={feedback.next}>
            <SkipForward className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <Select value={String(playbackRate)} onValueChange={(value) => onChangePlaybackRate(Number.parseFloat(value))}>
          <SelectTrigger className="h-9 w-[84px] bg-card tabular-nums" aria-label={messages.speedLabel} title={messages.speedLabel}>
            <SelectValue placeholder={messages.speedLabel} />
          </SelectTrigger>
          <SelectContent>
            {PLAYBACK_SPEEDS.map((speed) => (
              <SelectItem key={speed} value={speed.toString()} className="tabular-nums">{`${speed}x`}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <select className="field-select" aria-label={feedback.repeat} title={feedback.repeat} value={repeat} onChange={(event) => onRepeatChange(event.target.value as RepeatMode)}>
          <option value="off">{feedback.repeatOff}</option>
          <option value="all">{feedback.repeatAll}</option>
          <option value="one">{feedback.repeatOne}</option>
        </select>

        <div className="flex items-center rounded-md border border-input bg-card p-0.5">
          <Button variant="ghost" size="icon" className="h-8 w-8" disabled={!canControlPlayback} onClick={onSnapshot} aria-label={messages.snapshot} title={`${messages.snapshot} (S)`}>
            <Camera className="h-4 w-4" aria-hidden="true" />
          </Button>
          {pipSupported && (
            <Button variant="ghost" size="icon" className={isPip ? "h-8 w-8 text-highlight" : "h-8 w-8"} disabled={!canControlPlayback} onClick={onTogglePip} aria-pressed={isPip} aria-label={isPip ? messages.exitPip : messages.pip} title={`${isPip ? messages.exitPip : messages.pip} (P)`}>
              <PictureInPicture2 className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>

        {currentItem?.source === "remote" && (
          <Button variant="outline" size="sm" className="bg-card" onClick={onCopyLink}>
            <Link2 className="mr-1.5 h-4 w-4" aria-hidden="true" />{feedback.copyLink}
          </Button>
        )}
      </div>
    </div>
  )
}
