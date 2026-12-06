import { useEffect } from "react"
import { useRegisterSW } from "virtual:pwa-register/react"

/**
 * Switches to a new release by itself instead of asking.
 * It reloads only while nothing is open, so local files and jobs are never lost;
 * otherwise the new release takes over the next time the page is opened.
 */
export function useAutoUpdate(idle: boolean) {
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW()
  useEffect(() => {
    if (needRefresh && idle) void updateServiceWorker(true).catch(() => {})
  }, [needRefresh, idle, updateServiceWorker])
}
