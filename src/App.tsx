import { useEffect } from "react"
import { VideoPlayer } from "@/components/video-player"
import { loadAnalytics } from "@/lib/analytics"

export default function App() {
  // Parent effects run after child effects, so the player has already removed any
  // shared ?url= video link from the address bar before a page view is recorded.
  useEffect(() => { if (import.meta.env.PROD) loadAnalytics() }, [])

  return (
    <VideoPlayer />
  )
}
