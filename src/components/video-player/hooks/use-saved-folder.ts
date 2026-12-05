import { useCallback, useEffect, useState } from "react"
import type { ImportResult } from "../import-files"
import { forgetFolder, loadSavedFolder, pickFolder, reopenFolder, supportsFolderAccess } from "../folder-access"

export function useSavedFolder(onImported: (result: ImportResult) => void, onDenied: () => void) {
  const [saved, setSaved] = useState<FileSystemDirectoryHandle | null>(null)
  const [busy, setBusy] = useState(false)
  const supported = supportsFolderAccess()

  useEffect(() => {
    let active = true
    void loadSavedFolder().then((handle) => { if (active) setSaved(handle) })
    return () => { active = false }
  }, [])

  const run = useCallback(async (task: () => Promise<ImportResult | null>) => {
    setBusy(true)
    try {
      const result = await task()
      if (result) onImported(result)
      return result
    } catch {
      onDenied()
      return null
    } finally {
      setBusy(false)
    }
  }, [onImported, onDenied])

  /** Returns false when the browser lacks folder access, so callers fall back to <input webkitdirectory>. */
  const pick = useCallback(() => {
    if (!supported) return false
    void run(async () => {
      const picked = await pickFolder()
      if (!picked) return null
      setSaved(picked.handle)
      return picked.result
    })
    return true
  }, [run, supported])

  const resume = useCallback(() => {
    if (!saved) return
    void run(async () => {
      const result = await reopenFolder(saved)
      if (!result) onDenied()
      return result
    })
  }, [run, saved, onDenied])

  const forget = useCallback(() => {
    setSaved(null)
    void forgetFolder()
  }, [])

  return { supported, savedName: saved?.name ?? null, busy, pick, resume, forget }
}
