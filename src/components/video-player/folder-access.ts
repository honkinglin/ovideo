import { isSubtitleFile, isVideoFile, type ImportResult } from "./import-files"

// Remembers the last folder picked through the File System Access API so a
// reload can offer "continue where you left off". Only the folder handle is
// stored (in IndexedDB); no video data is copied, and access still needs the
// browser's permission prompt after a restart.
const DB_NAME = "ovideo"
const STORE = "handles"
const KEY = "lastFolder"

export function supportsFolderAccess() {
  return typeof window !== "undefined" && typeof window.showDirectoryPicker === "function" && typeof indexedDB !== "undefined"
}

function withStore<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB_NAME, 1)
    open.onupgradeneeded = () => open.result.createObjectStore(STORE)
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const request = run(db.transaction(STORE, mode).objectStore(STORE))
      request.onsuccess = () => { resolve(request.result); db.close() }
      request.onerror = () => { reject(request.error); db.close() }
    }
  })
}

export async function loadSavedFolder(): Promise<FileSystemDirectoryHandle | null> {
  if (!supportsFolderAccess()) return null
  try {
    const handle = await withStore<FileSystemDirectoryHandle | undefined>("readonly", (store) => store.get(KEY))
    return handle && handle.kind === "directory" ? handle : null
  } catch { return null }
}

async function saveFolder(handle: FileSystemDirectoryHandle) {
  try { await withStore("readwrite", (store) => store.put(handle, KEY)) } catch { /* Remembering is optional. */ }
}

export async function forgetFolder() {
  try { await withStore("readwrite", (store) => store.delete(KEY)) } catch { /* Nothing stored. */ }
}

/**
 * Lists videos and subtitles under a folder. Paths start with the folder name,
 * like an <input webkitdirectory> selection, so saved progress still matches.
 */
export async function readFolder(handle: FileSystemDirectoryHandle, parent = handle.name): Promise<ImportResult> {
  const result: ImportResult = { files: [], failed: 0 }
  try {
    for await (const entry of handle.values()) {
      const path = `${parent}/${entry.name}`
      if (entry.kind === "directory") {
        const nested = await readFolder(entry as FileSystemDirectoryHandle, path)
        result.files.push(...nested.files)
        result.failed += nested.failed
        continue
      }
      try {
        const file = await (entry as FileSystemFileHandle).getFile()
        if (!isVideoFile(file) && !isSubtitleFile(file)) continue
        Object.defineProperty(file, "webkitRelativePath", { value: path, configurable: true })
        result.files.push(file)
      } catch { result.failed++ }
    }
  } catch { result.failed++ }
  return result
}

/** Opens the system folder picker; resolves null if the user cancels. */
export async function pickFolder(): Promise<{ handle: FileSystemDirectoryHandle; result: ImportResult } | null> {
  try {
    const handle = await window.showDirectoryPicker!({ id: "ovideo-videos", mode: "read" })
    await saveFolder(handle)
    return { handle, result: await readFolder(handle) }
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return null
    throw error
  }
}

/** Must run from a click: the browser may show a permission prompt. */
export async function reopenFolder(handle: FileSystemDirectoryHandle): Promise<ImportResult | null> {
  const descriptor = { mode: "read" as const }
  let state = await handle.queryPermission?.(descriptor) ?? "granted"
  if (state !== "granted") state = await handle.requestPermission?.(descriptor) ?? "denied"
  return state === "granted" ? readFolder(handle) : null
}
