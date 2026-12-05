import { useCallback, useEffect, useState } from "react"
import type { RefObject } from "react"
import { formatPosition } from "../subtitles"

export type SnapshotResult = { ok: true; name: string } | { ok: false; reason: "unavailable" | "blocked" }

/** File-name-safe "name_01-02-03.png" for the frame at `time`. */
export function snapshotName(videoName: string, time: number) {
  const base = videoName.replace(/\.[^./]+$/, "").replace(/[\\/:*?"<>|]+/g, "_") || "frame"
  return `${base}_${formatPosition(time).replace(/:/g, "-")}.png`
}

export function useVideoTools(videoRef: RefObject<HTMLVideoElement | null>) {
  const pipSupported = typeof document !== "undefined" && document.pictureInPictureEnabled === true
  const [isPip, setIsPip] = useState(false)

  useEffect(() => {
    if (!pipSupported) return
    // PiP events bubble from whichever video element is current.
    const sync = () => setIsPip(!!document.pictureInPictureElement)
    document.addEventListener("enterpictureinpicture", sync, true)
    document.addEventListener("leavepictureinpicture", sync, true)
    return () => {
      document.removeEventListener("enterpictureinpicture", sync, true)
      document.removeEventListener("leavepictureinpicture", sync, true)
    }
  }, [pipSupported])

  const togglePip = useCallback(async () => {
    const video = videoRef.current
    if (!video || !pipSupported) return false
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture()
      else await video.requestPictureInPicture()
      return true
    } catch {
      return false
    }
  }, [pipSupported, videoRef])

  const takeSnapshot = useCallback(async (videoName: string): Promise<SnapshotResult> => {
    const video = videoRef.current
    if (!video || video.readyState < 2 || !video.videoWidth) return { ok: false, reason: "unavailable" }
    const canvas = document.createElement("canvas")
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const context = canvas.getContext("2d")
    if (!context) return { ok: false, reason: "unavailable" }
    context.drawImage(video, 0, 0)
    // Remote videos served without CORS taint the canvas; toBlob then throws.
    const blob = await new Promise<Blob | null>((resolve) => {
      try { canvas.toBlob(resolve, "image/png") } catch { resolve(null) }
    })
    if (!blob) return { ok: false, reason: "blocked" }
    const name = snapshotName(videoName, video.currentTime)
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = name
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    return { ok: true, name }
  }, [videoRef])

  return { pipSupported, isPip, togglePip, takeSnapshot }
}
