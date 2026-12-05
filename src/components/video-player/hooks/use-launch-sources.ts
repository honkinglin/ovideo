import { useEffect, useLayoutEffect, useRef } from "react"
import { consumeLaunchUrl, type LaunchUrl, readLaunchUrl } from "../launch"

// Captured before the first consume strips its parameters (StrictMode runs effects twice).
let coldStartHref: string | undefined

type LaunchHandlers = {
  onUrl: (url: string) => void
  onInvalidUrl: () => void
  onFiles: (files: File[], failed: number) => void
}

/**
 * Accepts videos handed to the app from outside: `?url=` share links, the PWA
 * share target, and files opened with the installed app ("Open with Ovideo").
 */
export function useLaunchSources(handlers: LaunchHandlers) {
  const latest = useRef(handlers)
  useLayoutEffect(() => { latest.current = handlers })

  useEffect(() => {
    const handle = (launch: LaunchUrl) => {
      if (launch && "url" in launch) latest.current.onUrl(launch.url)
      else if (launch) latest.current.onInvalidUrl()
    }
    // The URL is consumed on first read, so a StrictMode re-run sees nothing.
    coldStartHref ??= window.location.href
    handle(consumeLaunchUrl())

    // Launch params are delivered once; later consumers replace earlier ones
    // and handlers are read through a ref, so no cleanup is needed.
    window.launchQueue?.setConsumer(async (params) => {
      // With launch_handler "focus-existing", a share into the open window arrives
      // as targetURL instead of a navigation. The cold-start URL was handled above.
      const target = params.targetURL
      if (target && target !== coldStartHref) handle(readLaunchUrl(target))
      coldStartHref = ""
      if (!params.files?.length) return
      const results = await Promise.allSettled(params.files.map((handle) => handle.getFile()))
      const files = results.flatMap((result) => result.status === "fulfilled" ? [result.value] : [])
      latest.current.onFiles(files, results.length - files.length)
    })
  }, [])
}
