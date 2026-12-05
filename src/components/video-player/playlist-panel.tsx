import { type ReactNode, useEffect, useRef, useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ArrowDown, ArrowUp, History, ListVideo, Play, Search, X } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { clearHistory, historyKey } from "./history"
import { usePlaybackHistory } from "./hooks/use-playback-history"
import { formatPosition } from "./subtitles"
import type { VideoItem } from "./types"
import type { VideoPlayerMessages } from "./i18n"

type PlaylistPanelProps = {
  playlist: VideoItem[]
  currentId: string | null
  onSelect: (id: string) => void
  onRemove: (id: string) => void
  onReorder: (id: string, direction: -1 | 1) => void
  onSort: (direction: "asc" | "desc") => void
  removedName: string | null
  onUndo: () => void
  feedback: VideoPlayerMessages["feedback"]
  messages: VideoPlayerMessages["playlist"]
  headerAction?: ReactNode
  footerNote?: string
}

export function PlaylistPanel({ playlist, currentId, onSelect, onRemove, onReorder, onSort, removedName, onUndo, feedback, messages, headerAction, footerNote }: PlaylistPanelProps) {
  const [query, setQuery] = useState("")
  const [clearOpen, setClearOpen] = useState(false)
  const [notice, setNotice] = useState<"historyCleared" | "historyFailed" | "sorted" | null>(null)
  const history = usePlaybackHistory()
  const activeRef = useRef<HTMLButtonElement>(null)
  const search = query.trim().toLowerCase()
  useEffect(() => { activeRef.current?.scrollIntoView({ block: "nearest" }) }, [currentId])
  const visible = playlist.filter((item) => `${item.name} ${item.relativePath ?? ""}`.toLowerCase().includes(search))
  const positions = new Map(playlist.map((item, index) => [item.id, index]))
  const totalLabel = messages.countLabel.replace("{count}", String(playlist.length))

  return (
    <aside aria-label={messages.title} className="flex h-[440px] min-h-0 flex-col overflow-hidden border-t border-border bg-card lg:h-full lg:border-l lg:border-t-0">
      <div className="flex shrink-0 items-center justify-between gap-2 px-4 pb-2 pt-4">
        <div className="flex items-baseline gap-2">
          <h2 className="text-sm font-semibold">{messages.title}</h2>
          <span className="text-xs tabular-nums text-muted-foreground">{totalLabel}</span>
        </div>
        {headerAction}
      </div>
      <div className="shrink-0 space-y-2 px-4 pb-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input aria-label={feedback.search} placeholder={feedback.search} value={query} onChange={(event) => setQuery(event.target.value)} className="h-9 bg-background pl-8" />
        </div>
        <div className="flex items-center justify-between gap-2">
          <select aria-label={messages.sort} className="field-select h-8 text-xs" value="" disabled={playlist.length < 2} onChange={(event) => {
            const direction = event.target.value
            if (direction === "asc" || direction === "desc") { onSort(direction); setNotice("sorted") }
          }}>
            <option value="" disabled>{messages.sort}</option>
            <option value="asc">{messages.sortAsc}</option>
            <option value="desc">{messages.sortDesc}</option>
          </select>
          <Button size="sm" variant="ghost" className="h-8 px-2 text-xs text-muted-foreground" disabled={!Object.keys(history).length} onClick={() => { setNotice(null); setClearOpen(true) }}>
            <History className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />{messages.clearHistory}
          </Button>
        </div>
        {search && <p role="status" className="text-xs text-muted-foreground">{messages.matches.replace("{count}", String(visible.length))} {messages.reorderHint}</p>}
        {notice && <p role="status" className="text-xs text-muted-foreground">{messages[notice]}</p>}
        {removedName && <div role="status" className="flex items-center gap-2 rounded-md bg-muted px-2.5 py-1.5 text-xs">
          <span className="min-w-0 flex-1 truncate" title={removedName}>{messages.removed.replace("{name}", removedName)}</span>
          <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-highlight" onClick={onUndo}>{messages.undo}</Button>
        </div>}
      </div>
      <ScrollArea className="min-h-0 flex-1 border-t border-border">
        <ol className="flex flex-col py-1.5">
          {visible.length ? visible.map((item) => {
            const isActive = item.id === currentId
            const position = history[historyKey(item)]
            const originalIndex = positions.get(item.id) ?? 0
            return (
              <li key={item.id} className={cn("group relative flex items-stretch transition-colors hover:bg-accent/70", isActive && "bg-accent")}>
                {isActive && <span className="absolute inset-y-1 left-0 w-[3px] rounded-r bg-primary" aria-hidden="true" />}
                <button ref={isActive ? activeRef : undefined} aria-current={isActive ? "true" : undefined} type="button" onClick={() => onSelect(item.id)}
                  className="flex min-w-0 flex-1 items-start gap-3 py-2.5 pl-4 pr-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring" title={item.relativePath || item.name}>
                  <span aria-hidden="true" className={cn("mt-px w-6 shrink-0 text-right text-xs tabular-nums text-muted-foreground", isActive && "text-highlight")}>
                    {isActive ? <Play className="ml-auto mt-0.5 h-3 w-3 fill-current" /> : String(originalIndex + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-sm leading-snug", isActive ? "font-medium text-foreground" : "text-foreground/90")}>{item.name}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">{item.relativePath && item.relativePath !== item.name ? item.relativePath : (item.source === "local" ? messages.localSource : messages.remoteSource)}</span>
                    {position > 0 && <span className="mt-0.5 block text-xs tabular-nums text-highlight/90">{messages.progress.replace("{time}", formatPosition(position))}</span>}
                  </span>
                </button>
                <div className="flex shrink-0 items-start gap-0.5 py-2 pr-2 transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100">
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground" disabled={!!search || originalIndex === 0} aria-label={`${messages.moveUp} ${item.name}`} title={messages.moveUp} onClick={() => onReorder(item.id, -1)}><ArrowUp className="h-3.5 w-3.5" /></Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground" disabled={!!search || originalIndex === playlist.length - 1} aria-label={`${messages.moveDown} ${item.name}`} title={messages.moveDown} onClick={() => onReorder(item.id, 1)}><ArrowDown className="h-3.5 w-3.5" /></Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" aria-label={`${feedback.remove} ${item.name}`} title={feedback.remove} onClick={() => onRemove(item.id)}><X className="h-3.5 w-3.5" /></Button>
                </div>
              </li>
            )
          }) : (
            <li className="flex flex-col items-start gap-3 px-5 py-8 text-sm text-muted-foreground">
              <ListVideo className="h-6 w-6" aria-hidden="true" />
              <p className="leading-relaxed">{playlist.length ? messages.noMatches : messages.empty}</p>
              {search && <Button variant="outline" size="sm" onClick={() => setQuery("")}>{messages.clearSearch}</Button>}
            </li>
          )}
        </ol>
      </ScrollArea>
      {footerNote && <p className="shrink-0 border-t border-border px-4 py-2.5 text-[11px] leading-relaxed text-muted-foreground">{footerNote}</p>}
      <Dialog open={clearOpen} onOpenChange={setClearOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{messages.clearHistory}</DialogTitle><DialogDescription>{messages.clearHistoryDescription}</DialogDescription></DialogHeader>
          {notice === "historyFailed" && <p role="alert" className="text-sm text-destructive">{messages.historyFailed}</p>}
          <DialogFooter>
            <Button variant="outline" onClick={() => setClearOpen(false)}>{messages.cancel}</Button>
            <Button variant="destructive" onClick={() => {
              if (clearHistory()) { setClearOpen(false); setNotice("historyCleared") }
              else setNotice("historyFailed")
            }}>{messages.confirmClearHistory}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </aside>
  )
}
