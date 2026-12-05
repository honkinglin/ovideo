import { useEffect, useRef } from "react"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { VideoPlayerMessages } from "./i18n"

type ClearPlaylistProps = {
  hasPlaylist: boolean
  isClearDialogOpen: boolean
  onClearDialogOpenChange: (open: boolean) => void
  onConfirmClearPlaylist: () => void
  onCancelClearPlaylist: () => void
  messages: VideoPlayerMessages["toolbar"]
}

export function ClearPlaylist({ hasPlaylist, isClearDialogOpen, onClearDialogOpenChange, onConfirmClearPlaylist, onCancelClearPlaylist, messages }: ClearPlaylistProps) {
  const clearContainerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!isClearDialogOpen) return
    const handlePointerDown = (event: MouseEvent) => {
      const container = clearContainerRef.current
      if (container && !container.contains(event.target as Node)) onCancelClearPlaylist()
    }
    document.addEventListener("mousedown", handlePointerDown)
    return () => document.removeEventListener("mousedown", handlePointerDown)
  }, [isClearDialogOpen, onCancelClearPlaylist])

  return (
      <div className="relative" ref={clearContainerRef}>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
          disabled={!hasPlaylist}
          aria-label={messages.clearList}
          title={messages.clearList}
          onClick={() => onClearDialogOpenChange(!isClearDialogOpen)}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </Button>
        {isClearDialogOpen ? (
          <div
            role="alertdialog"
            aria-modal="true"
            aria-label={messages.clearConfirmTitle}
            className="absolute right-0 top-full z-40 mt-2 w-64 rounded-md border border-border bg-popover p-4 shadow-xl"
          >
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">{messages.clearConfirmTitle}</h3>
              <p className="text-xs text-muted-foreground">
                {messages.clearConfirmDescription}
              </p>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={onCancelClearPlaylist}>
                {messages.cancel}
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={onConfirmClearPlaylist}
              >
                {messages.confirm}
              </Button>
            </div>
          </div>
        ) : null}
      </div>
  )
}
