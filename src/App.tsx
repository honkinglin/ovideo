import { useEffect } from "react"
import { VideoPlayer } from "@/components/video-player"
import { loadAnalytics } from "@/lib/analytics"
import { BgCanvas } from "@/components/bg-canvas"

export default function App() {
  // Parent effects run after child effects, so the player has already removed any
  // shared ?url= video link from the address bar before a page view is recorded.
  useEffect(() => { if (import.meta.env.PROD) loadAnalytics() }, [])

  return (
    <div className="min-h-screen bg-background text-foreground relative">
      <BgCanvas />
      <div className="relative z-10">
        <VideoPlayer />
      </div>
    </div>
  )
}
