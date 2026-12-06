import { type ChangeEventHandler, useCallback, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Languages, Moon, ShieldCheck, Sun } from "lucide-react"

import { MediaToolbar } from "./controls-toolbar"
import { type RepeatMode, TransportBar } from "./transport-bar"
import { ClearPlaylist } from "./clear-playlist"
import type { VideoPlayerMessages } from "./i18n"
import { PlayerSurface } from "./player-surface"
import { PlaylistPanel } from "./playlist-panel"
import {
  type AddFilesOptions,
  useVideoPlaylist,
} from "./hooks/use-video-playlist"
import { useVideoPlayback } from "./hooks/use-video-playback"
import { useUrlDialog } from "./hooks/use-url-dialog"
import { useDragAndDrop } from "./hooks/use-drag-drop"
import { useClearDialog } from "./hooks/use-clear-dialog"
import { pageLanguage, usePreferences } from "./hooks/use-preferences"
import { useAutoUpdate } from "./auto-update"
import { StudyTools } from "./study-tools"
import { useSegmentLoop } from "./hooks/use-segment-loop"
import { usePlayerShortcuts } from "./hooks/use-player-shortcuts"
import { useLaunchSources } from "./hooks/use-launch-sources"
import { buildShareLink } from "./launch"
import { useVideoTools } from "./hooks/use-video-tools"
import { useSavedFolder } from "./hooks/use-saved-folder"
import { useMediaJobs } from "./hooks/use-media-jobs"
import { JobPanel } from "./job-panel"
import { downloadFile } from "./download"
import { convertToMp4, exportClip, extractSpeechAudio } from "./media-engine"
import { transcribe } from "./transcribe"
import { toSrt } from "./speech"
import { SAME_LANGUAGE, translateCues, UNKNOWN_SOURCE, UNSUPPORTED_PAIR } from "./translate"
import { parseVtt, translatedCues, translatedName, type TranslationLanguage, type TranslationMode } from "./translation"

// Status bar messages are stored as functions of the message table so they
// follow a language switch.
type Notice = (messages: VideoPlayerMessages) => string

export function VideoPlayer() {
  const [notice, setNoticeState] = useState<Notice | null>(null)
  const setNotice = useCallback((next: Notice) => setNoticeState(() => next), [])
  const [repeat, setRepeat] = useState<RepeatMode>("off")
  // Ref for the main video element
  const videoRef = useRef<HTMLVideoElement>(null)
  // Ref for file input (local files)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  // Ref for folder input (local folders)
  const folderInputRef = useRef<HTMLInputElement | null>(null)

  // Get language, theme, and related toggles/messages from preferences
  const { language, toggleLanguage, toggleTheme, theme, messages } = usePreferences()

  // Label for theme toggle button
  const themeToggleLabel = theme === "dark"
    ? messages.preferences.themeToggle.toLight
    : messages.preferences.themeToggle.toDark

  // Label for language toggle button
  const languageToggleLabel = language === "zh"
    ? messages.preferences.languageToggle.toEn
    : messages.preferences.languageToggle.toZh

  // Playlist management and video selection logic
  const {
    playlist,         // List of video items
    currentId,        // Current playing video ID
    currentItem,      // Current playing video item
    hasPlaylist,      // Whether playlist has items
    addLocalFiles,    // Add local files to playlist
    addRemoteSource,  // Add remote video source
    selectVideo,      // Select video by ID
    clearPlaylist,    // Clear all videos from playlist
    playNext, playPrevious, move, removeVideo,
    sortPlaylist, reorderVideo, undoRemove, removedName,
    resolveItemSource // Resolve video source URL
  } = useVideoPlaylist()

  // Playback control logic for the video element
  const {
    playbackRate,         // Current playback rate
    setPlaybackRate,      // Change playback rate
    isPlaying,            // Is video playing
    canControlPlayback,   // Can control playback
    handleTogglePlayback, // Toggle play/pause
    status, error, retry,
    stopPlayback          // Stop playback
  } = useVideoPlayback({
    videoRef,
    currentItem,
    resolveItemSource,
  })

  const loop = useSegmentLoop(videoRef, currentId)
  const { pipSupported, isPip, togglePip, takeSnapshot } = useVideoTools(videoRef)
  const handleTogglePip = useCallback(() => {
    void togglePip().then((ok) => { if (!ok) setNotice((m) => m.feedback.pipFailed) })
  }, [togglePip, setNotice])
  const handleSnapshot = useCallback(() => {
    if (!currentItem) return
    void takeSnapshot(currentItem.name).then((result) => {
      if (result.ok) setNotice((m) => m.feedback.snapshotSaved.replace("{name}", result.name))
      else setNotice((m) => result.reason === "blocked" ? m.feedback.snapshotBlocked : m.feedback.snapshotUnavailable)
    })
  }, [currentItem, takeSnapshot, setNotice])
  const markBShortcut = () => { loop.markB() }
  usePlayerShortcuts({
    videoRef, enabled: canControlPlayback,
    togglePlayback: handleTogglePlayback, markA: loop.markA, markB: markBShortcut,
    clearLoop: loop.clear, onFullscreenError: () => setNotice((m) => m.study.fullscreenError),
    togglePip: pipSupported ? handleTogglePip : undefined, snapshot: handleSnapshot,
  })

  // Add files to playlist and auto-play the first new video
  const addFilesAndStop = useCallback(
    (files: FileList | File[], options?: AddFilesOptions, failed = 0) => {
      const { added, skipped, subtitles } = addLocalFiles(files, options)
      setNotice((m) => {
        const summary = m.feedback.imported.replace("{added}", String(added.length)).replace("{skipped}", String(skipped)).replace("{failed}", String(failed))
        return subtitles ? `${summary} ${m.feedback.subtitlesMatched.replace("{count}", String(subtitles))}` : summary
      })
      if (added.length) {
        // Always switch to the first newly added video
        selectVideo(added[0].id)
        stopPlayback()
      }
    },
    [addLocalFiles, selectVideo, stopPlayback, setNotice],
  )

  // Open a remote URL added from outside the dialog (deep link or share target)
  const openRemote = useCallback((url: string) => {
    const item = addRemoteSource(url)
    if (!item) return false
    selectVideo(item.id)
    stopPlayback()
    return true
  }, [addRemoteSource, selectVideo, stopPlayback])

  useLaunchSources({
    onUrl: openRemote,
    onInvalidUrl: () => setNotice((m) => m.feedback.launchInvalid),
    onFiles: (files, failed) => addFilesAndStop(files, undefined, failed),
  })

  const copyShareLink = useCallback(() => {
    if (currentItem?.source !== "remote" || !currentItem.src) return
    const link = buildShareLink(currentItem.src)
    const copied = navigator.clipboard?.writeText(link) ?? Promise.reject(new Error("clipboard"))
    copied.then(
      () => setNotice((m) => m.feedback.linkCopied),
      () => setNotice((m) => m.feedback.copyFailed.replace("{link}", link)),
    )
  }, [currentItem, setNotice])

  // Dialog logic for adding remote video URLs
  const urlDialog = useUrlDialog({
    errors: messages.urlErrors,
    // Always switch to the newly added remote video
    onSubmit: openRemote,
  })

  const folder = useSavedFolder(
    useCallback((result) => addFilesAndStop(result.files, { sortMode: "alphabetical" }, result.failed), [addFilesAndStop]),
    useCallback(() => setNotice((m) => m.feedback.folderDenied), [setNotice]),
  )
  const handleImportFolder = useCallback(() => {
    if (!folder.pick()) folderInputRef.current?.click()
  }, [folder])
  const hasLocalItems = playlist.some((item) => item.source === "local")

  // In-browser media tools (ffmpeg.wasm, loaded on first use).
  const jobs = useMediaJobs()
  useAutoUpdate(!currentItem && !jobs.job)
  const [jobResult, setJobResult] = useState<File | null>(null)
  // Generated subtitles are kept apart from playlist items so attaching one
  // doesn't change the current item and restart playback.
  const [generatedSubtitles, setGeneratedSubtitles] = useState<Record<string, File>>({})
  const reportFailure = useCallback((reason: "busy" | "cancelled" | "failed", failed: Notice) => {
    setNotice(reason === "busy" ? (m) => m.tools.busy : reason === "cancelled" ? (m) => m.tools.cancelled : failed)
  }, [setNotice])
  const convertCurrent = useCallback(async () => {
    const item = currentItem
    if (!item?.file) return
    const source = item.file
    const outcome = await jobs.run("convert", item.name, async (report) => {
      return convertToMp4(source, report.progress, (plan) => { report.running(); if (plan.reencodeVideo) report.slow() })
    })
    if (!outcome.ok) { reportFailure(outcome.reason, (m) => m.tools.convertFailed); return }
    const { video, subtitle } = outcome.value
    const { added } = addLocalFiles(subtitle ? [video, subtitle] : [video], { insertAfter: item.id })
    if (added[0]) { selectVideo(added[0].id); stopPlayback() }
    setJobResult(video)
    setNotice((m) => `${m.tools.convertDone.replace("{name}", video.name)}${subtitle ? ` ${m.tools.subtitleExtracted}` : ""}`)
  }, [currentItem, jobs, reportFailure, addLocalFiles, selectVideo, stopPlayback, setNotice])
  const exportCurrentClip = useCallback(async (start: number, end: number) => {
    const source = currentItem?.file
    if (!source) return
    const outcome = await jobs.run("clip", currentItem.name, async (report) => {
      return exportClip(source, start, end, report.progress)
    })
    if (!outcome.ok) { reportFailure(outcome.reason, (m) => m.tools.clipFailed); return }
    downloadFile(outcome.value, outcome.value.name)
    setNotice((m) => m.tools.clipDone.replace("{name}", outcome.value.name))
  }, [currentItem, jobs, reportFailure, setNotice])
  const generateSubtitles = useCallback(async (language: string) => {
    const item = currentItem
    const source = item?.file
    if (!item || !source) return
    const outcome = await jobs.run("transcribe", item.name, async (report) => {
      const audio = await extractSpeechAudio(source, (ratio) => report.stage("audio", ratio))
      report.stage("model")
      return transcribe(audio, language, (ratio) => report.stage("model", ratio), (ratio) => report.stage("speech", ratio))
    })
    if (!outcome.ok) {
      const noAudio = outcome.reason === "failed" && outcome.error instanceof Error && outcome.error.message === "no-audio"
      reportFailure(outcome.reason, noAudio ? (m) => m.tools.noAudio : (m) => m.tools.transcribeFailed)
      return
    }
    const cues = outcome.value
    if (!cues.length) { setNotice((m) => m.tools.noSpeech); return }
    const subtitle = new File([toSrt(cues)], `${item.name.replace(/\.[^./]+$/, "")}.srt`, { type: "text/plain" })
    setGeneratedSubtitles((current) => ({ ...current, [item.id]: subtitle }))
    setJobResult(subtitle)
    setNotice((m) => m.tools.subtitlesGenerated.replace("{count}", String(cues.length)))
  }, [currentItem, jobs, reportFailure, setNotice])
  const translateSubtitles = useCallback(async (subtitle: { name: string; text: string }, target: TranslationLanguage, mode: TranslationMode) => {
    const item = currentItem
    const cues = parseVtt(subtitle.text)
    if (!item || !cues.length) return
    const outcome = await jobs.run("translate", subtitle.name, (report) => translateCues(cues, target, {
      download: (ratio) => report.stage("translator", ratio),
      translate: (ratio) => report.stage("translate", ratio),
    }))
    if (!outcome.ok) {
      const reason = outcome.reason === "failed" && outcome.error instanceof Error ? outcome.error.message : ""
      reportFailure(outcome.reason, reason === UNSUPPORTED_PAIR ? (m) => m.tools.unsupportedPair
        : reason === UNKNOWN_SOURCE ? (m) => m.tools.unknownSource
        : reason === SAME_LANGUAGE ? (m) => m.tools.sameLanguage.replace("{lang}", m.tools.languages[target])
        : (m) => m.tools.translateFailed)
      return
    }
    const translated = new File([toSrt(translatedCues(cues, outcome.value, mode))], translatedName(subtitle.name, target), { type: "text/plain" })
    setGeneratedSubtitles((current) => ({ ...current, [item.id]: translated }))
    setJobResult(translated)
    setNotice((m) => m.tools.translated.replace("{count}", String(cues.length)))
  }, [currentItem, jobs, reportFailure, setNotice])
  const isLocalFile = !!currentItem?.file
  const canConvert = isLocalFile && (error === "unsupported" || error === "decode")

  // Dialog logic for clearing the playlist
  const clearDialog = useClearDialog({
    hasPlaylist,
    onConfirm: () => {
      clearPlaylist()
      stopPlayback()
    },
  })

  // Drag and drop logic for adding files
  const { isDragActive, isImporting, handleDragOver, handleDragLeave, handleDrop } = useDragAndDrop({
    onFiles: (files, failed) => {
      // Directory imports carry their relative paths.
      const isFromFolder = files.some((file) => file.webkitRelativePath.includes("/"))
      addFilesAndStop(files, isFromFolder ? { sortMode: "alphabetical" } : undefined, failed)
    },
  })

  // Handle file input change (local files)
  const handleFileChange = useCallback<ChangeEventHandler<HTMLInputElement>>(
    (event) => {
      if (!event.target.files?.length) return
      addFilesAndStop(event.target.files)
      event.target.value = ""
    },
    [addFilesAndStop],
  )

  // Handle folder input change (local folders)
  const handleFolderChange = useCallback<ChangeEventHandler<HTMLInputElement>>(
    (event) => {
      if (!event.target.files?.length) return
      addFilesAndStop(event.target.files, { sortMode: "alphabetical" })
      event.target.value = ""
    },
    [addFilesAndStop],
  )

  // Select a video from the playlist and switch to it
  const handleSelectVideo = useCallback(
    (id: string) => {
      selectVideo(id)
      // Don't stop playback, let the video switch naturally
    },
    [selectVideo],
  )

  const { rewindOnEnd } = loop
  // Apply repeat mode only on natural playback completion.
  const handleVideoEnded = useCallback(() => {
    if (rewindOnEnd()) { handleTogglePlayback(); return }
    if (repeat === "one" || (repeat === "all" && playlist.length === 1)) {
      const video = videoRef.current
      if (video) { video.currentTime = 0; handleTogglePlayback() }
    } else move(1, repeat === "all")
  }, [repeat, playlist.length, move, handleTogglePlayback, rewindOnEnd])

  // Landing pages set their own heading; it applies while the UI shows the page's language.
  const pageHeading = document.documentElement.dataset.heading
  const heading = pageHeading && pageLanguage() === language ? pageHeading : messages.app.title
  const statusMessage = isImporting || folder.busy ? messages.feedback.importing : notice?.(messages) ?? ""
  const currentIndex = playlist.findIndex((item) => item.id === currentId)

  return (
    <div className="flex min-h-dvh w-full flex-col lg:h-dvh">
      <header className="sticky top-0 z-30 flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-border bg-card/95 px-4 py-2.5 backdrop-blur lg:static lg:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width={28} height={28} className="h-7 w-7 shrink-0" />
          <span className="text-[17px] font-semibold tracking-tight">Ovideo</span>
          <span className="hidden h-4 w-px bg-border sm:block" aria-hidden="true" />
          <h1 className="sr-only truncate text-sm text-muted-foreground sm:not-sr-only">{heading}</h1>
        </div>
        <div className="order-last flex w-full items-center md:order-none md:ml-auto md:w-auto">
          <MediaToolbar
            fileInputRef={fileInputRef}
            folderInputRef={folderInputRef}
            isUrlDialogOpen={urlDialog.isOpen}
            urlValue={urlDialog.value}
            urlError={urlDialog.error}
            onUrlDialogOpenChange={urlDialog.onOpenChange}
            onUrlValueChange={urlDialog.onValueChange}
            onUrlConfirm={urlDialog.onConfirm}
            onUrlCancel={urlDialog.onCancel}
            onFileInputChange={handleFileChange}
            onFolderInputChange={handleFolderChange}
            onImportFolder={handleImportFolder}
            messages={messages.toolbar}
          />
        </div>
        <div className="ml-auto flex items-center gap-0.5 md:ml-0 md:border-l md:border-border md:pl-3">
          <Button type="button" variant="ghost" size="icon" className="h-9 w-9" onClick={toggleLanguage} aria-label={languageToggleLabel} title={languageToggleLabel}>
            <span className="relative flex items-center justify-center">
              <Languages className="h-4 w-4" aria-hidden="true" />
              <span className="absolute -bottom-2 -right-2 text-[9px] font-semibold leading-none text-highlight" aria-hidden="true">{language === "zh" ? "中" : "EN"}</span>
            </span>
          </Button>
          <Button type="button" variant="ghost" size="icon" className="h-9 w-9" onClick={toggleTheme} aria-label={themeToggleLabel} title={themeToggleLabel}>
            {theme === "dark" ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </Button>
          <Button asChild variant="ghost" size="icon" className="h-9 w-9"><a
            href="https://github.com/honkinglin/ovideo"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            title="GitHub"
          >
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" aria-hidden="true">
              <path d="M12 2C6.477 2 2 6.484 2 12.012c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.009-.868-.013-1.703-2.782.605-3.37-1.342-3.37-1.342-.454-1.155-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.004.07 1.532 1.032 1.532 1.032.892 1.53 2.341 1.088 2.91.833.091-.647.35-1.088.636-1.34-2.221-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.025A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.295 2.748-1.025 2.748-1.025.546 1.378.202 2.397.1 2.65.64.7 1.028 1.595 1.028 2.688 0 3.847-2.337 4.695-4.566 4.944.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.579.688.481C19.138 20.19 22 16.436 22 12.012 22 6.484 17.523 2 12 2Z" fill="currentColor"/>
            </svg>
          </a></Button>
        </div>
      </header>


      <main className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-h-0 flex-col gap-4 p-4 lg:overflow-y-auto lg:p-5">
          <PlayerSurface
            currentItem={currentItem}
            videoRef={videoRef}
            isDragActive={isDragActive}
            status={status}
            error={error}
            onRetry={retry}
            onOpenFiles={() => fileInputRef.current?.click()}
            feedback={messages.feedback}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onVideoEnded={handleVideoEnded}
            convert={canConvert ? {
              onConvert: () => void convertCurrent(),
              busy: !!jobs.job,
              label: messages.tools.convert,
              hint: messages.tools.convertHint,
              warning: (currentItem?.file?.size ?? 0) > 2 * 1024 ** 3 ? messages.tools.tooLarge : undefined,
            } : undefined}
            resume={folder.savedName && !hasLocalItems ? { name: folder.savedName, onResume: folder.resume, onForget: folder.forget, busy: folder.busy } : undefined}
            messages={messages.playerSurface}
          />
          <TransportBar
            currentItem={currentItem}
            isPlaying={isPlaying}
            playbackRate={playbackRate}
            canControlPlayback={canControlPlayback}
            hasPrevious={currentIndex > 0}
            hasNext={currentIndex >= 0 && currentIndex < playlist.length - 1}
            repeat={repeat}
            onTogglePlayback={handleTogglePlayback}
            onChangePlaybackRate={setPlaybackRate}
            onPrevious={playPrevious}
            onNext={playNext}
            onRepeatChange={setRepeat}
            onCopyLink={copyShareLink}
            pipSupported={pipSupported}
            isPip={isPip}
            onTogglePip={handleTogglePip}
            onSnapshot={handleSnapshot}
            messages={messages.playback}
            feedback={messages.feedback}
          />
          <JobPanel
            job={jobs.job}
            result={jobResult}
            onCancel={jobs.cancel}
            onDownload={() => { if (jobResult) downloadFile(jobResult, jobResult.name) }}
            onDismiss={() => setJobResult(null)}
            messages={messages.tools}
          />
          <StudyTools key={currentId ?? "empty"} initialSubtitle={(currentId && generatedSubtitles[currentId]) || currentItem?.subtitleFile}
            onExportClip={isLocalFile ? (start, end) => void exportCurrentClip(start, end) : undefined}
            onConvert={isLocalFile ? () => void convertCurrent() : undefined}
            onGenerateSubtitles={isLocalFile ? (language) => void generateSubtitles(language) : undefined}
            onTranslateSubtitles={(subtitle, target, mode) => void translateSubtitles(subtitle, target, mode)}
            defaultTranslationTarget={language === "zh" ? "zh" : "en"}
            toolsBusy={!!jobs.job} toolMessages={messages.tools} videoRef={videoRef} available={canControlPlayback} loop={loop} messages={messages.study} />
        </div>

        <PlaylistPanel
          playlist={playlist}
          currentId={currentId}
          onSelect={handleSelectVideo}
          onRemove={removeVideo}
          onSort={sortPlaylist}
          onReorder={reorderVideo}
          removedName={removedName}
          onUndo={undoRemove}
          feedback={messages.feedback}
          messages={messages.playlist}
          footerNote={messages.feedback.localHint}
          headerAction={
            <ClearPlaylist
              hasPlaylist={hasPlaylist}
              isClearDialogOpen={clearDialog.isOpen}
              onClearDialogOpenChange={clearDialog.onOpenChange}
              onConfirmClearPlaylist={clearDialog.onConfirm}
              onCancelClearPlaylist={clearDialog.onCancel}
              messages={messages.toolbar}
            />
          }
        />
      </main>

      <footer className="sticky bottom-0 z-20 flex shrink-0 flex-wrap items-center gap-x-6 gap-y-1 border-t border-border bg-card/95 px-4 py-2 text-xs backdrop-blur lg:static lg:px-5">
        <p className="flex items-center gap-1.5 text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-highlight" aria-hidden="true" />{messages.app.privacy}
        </p>
        <p role="status" aria-live="polite" className="min-w-0 break-all text-foreground sm:ml-auto sm:text-right">{statusMessage}</p>
      </footer>
    </div>
  )
}
