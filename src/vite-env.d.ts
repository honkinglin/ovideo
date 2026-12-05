/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

declare module 'virtual:pwa-register/react' {
  export interface RegisterSWOptions {
    immediate?: boolean
    onNeedRefresh?: () => void
    onOfflineReady?: () => void
    onRegistered?: (registration: ServiceWorkerRegistration | undefined) => void
    onRegisterError?: (error: Error) => void
  }

  export function useRegisterSW(options?: RegisterSWOptions): {
    needRefresh: [boolean, (value: boolean) => void]
    offlineReady: [boolean, (value: boolean) => void]
    updateServiceWorker: (reloadPage?: boolean) => Promise<void>
  }
}
// File Handling API (installed PWA "Open with"), Chromium only.
interface LaunchParams {
  readonly targetURL?: string
  readonly files: readonly FileSystemFileHandle[]
}
interface LaunchQueue {
  setConsumer(consumer: (params: LaunchParams) => void | Promise<void>): void
}
interface Window {
  readonly launchQueue?: LaunchQueue
}

interface ImportMetaEnv {
  readonly VITE_SITE_URL?: string
  readonly VITE_PLAUSIBLE_DOMAIN?: string
  readonly VITE_PLAUSIBLE_SRC?: string
  readonly VITE_UMAMI_WEBSITE_ID?: string
  readonly VITE_UMAMI_SRC?: string
}

// File System Access API pieces not yet in TypeScript's DOM lib (Chromium only).
type FileSystemPermissionMode = "read" | "readwrite"
interface FileSystemHandle {
  queryPermission?(descriptor?: { mode?: FileSystemPermissionMode }): Promise<PermissionState>
  requestPermission?(descriptor?: { mode?: FileSystemPermissionMode }): Promise<PermissionState>
}
interface Window {
  showDirectoryPicker?(options?: { id?: string; mode?: FileSystemPermissionMode; startIn?: string }): Promise<FileSystemDirectoryHandle>
}
