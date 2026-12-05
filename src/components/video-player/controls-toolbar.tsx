import type { ChangeEventHandler } from "react"
import { FileVideo, FolderOpen, Link2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import type { VideoPlayerMessages } from "./i18n"

type MediaToolbarProps = {
  fileInputRef: React.RefObject<HTMLInputElement | null>
  folderInputRef: React.RefObject<HTMLInputElement | null>
  isUrlDialogOpen: boolean
  urlValue: string
  urlError: string | null
  onUrlDialogOpenChange: (open: boolean) => void
  onUrlValueChange: (value: string) => void
  onUrlConfirm: () => void
  onUrlCancel: () => void
  onFileInputChange: ChangeEventHandler<HTMLInputElement>
  onFolderInputChange: ChangeEventHandler<HTMLInputElement>
  onImportFolder: () => void
  messages: VideoPlayerMessages["toolbar"]
}

export function MediaToolbar({
  fileInputRef,
  folderInputRef,
  isUrlDialogOpen,
  urlValue,
  urlError,
  onUrlDialogOpenChange,
  onUrlValueChange,
  onUrlConfirm,
  onUrlCancel,
  onFileInputChange,
  onFolderInputChange,
  onImportFolder,
  messages,
}: MediaToolbarProps) {
  return (
    <div className="flex items-center gap-1.5">
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept="video/*,.ts,.m2ts,.mts,.mkv,.mov,.srt,.vtt"
        multiple
        onChange={onFileInputChange}
      />
      <input
        ref={folderInputRef}
        type="file"
        className="hidden"
        accept="video/*,.ts,.m2ts,.mts,.mkv,.mov,.srt,.vtt"
        multiple
        // @ts-expect-error - 非标准属性用于选择文件夹
        webkitdirectory="true"
        onChange={onFolderInputChange}
      />

      <Button size="sm" className="px-3" onClick={() => fileInputRef.current?.click()} title={messages.openVideo}>
        <FileVideo className="h-4 w-4 mr-1.5" aria-hidden="true" />
        <span>{messages.openVideo}</span>
      </Button>
      <Button size="sm" variant="ghost" className="px-3" onClick={onImportFolder} title={messages.importFolder}>
        <FolderOpen className="h-4 w-4 mr-1.5" aria-hidden="true" />
        <span>{messages.importFolder}</span>
      </Button>
      <Dialog open={isUrlDialogOpen} onOpenChange={onUrlDialogOpenChange}>
        <DialogTrigger asChild>
          <Button size="sm" variant="ghost" className="px-3" title={messages.addLink}>
            <Link2 className="h-4 w-4 mr-1.5" aria-hidden="true" />
            <span>{messages.addLink}</span>
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{messages.linkDialogTitle}</DialogTitle>
            <DialogDescription>{messages.linkDialogDescription}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="video-url">{messages.linkInputLabel}</Label>
            <Input
              id="video-url"
              placeholder={messages.linkPlaceholder}
              value={urlValue}
              onChange={(event) => onUrlValueChange(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Enter" && !event.nativeEvent.isComposing) onUrlConfirm() }}
              autoComplete="off"
              spellCheck={false}
            />
            {urlError ? <p className="text-xs text-destructive">{urlError}</p> : null}
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="ghost" onClick={onUrlCancel}>
              {messages.cancel}
            </Button>
            <Button type="button" onClick={onUrlConfirm}>
              {messages.confirm}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
