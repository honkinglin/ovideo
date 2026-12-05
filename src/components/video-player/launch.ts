export type UrlError = "empty" | "protocol" | "invalid"
export type NormalizedUrl = { ok: true; url: string } | { ok: false; error: UrlError }

// Shared by the link dialog, ?url= deep links and the PWA share target.
export function normalizeVideoUrl(input: string): NormalizedUrl {
  const trimmed = input.trim()
  if (!trimmed) return { ok: false, error: "empty" }
  if (!/^https?:\/\//i.test(trimmed)) return { ok: false, error: "protocol" }
  if (/\s/.test(trimmed)) return { ok: false, error: "invalid" }
  try {
    const url = new URL(trimmed)
    if (!url.hostname || url.username || url.password) return { ok: false, error: "invalid" }
    return { ok: true, url: url.href }
  } catch {
    return { ok: false, error: "invalid" }
  }
}

const LAUNCH_PARAMS = ["url", "text", "title"] as const

export type LaunchUrl = { url: string } | { invalid: true } | null

/** Reads a video URL from `?url=`, or from `text`/`title` (Android share sheets often put the link there). */
export function readLaunchUrl(href: string): LaunchUrl {
  const current = new URL(href)
  if (!LAUNCH_PARAMS.some((name) => current.searchParams.has(name))) return null
  const direct = current.searchParams.get("url")
  const candidate = direct?.trim()
    ? direct
    : LAUNCH_PARAMS.map((name) => current.searchParams.get(name)?.match(/https?:\/\/\S+/i)?.[0]).find(Boolean) ?? ""
  const result = normalizeVideoUrl(candidate)
  return result.ok ? { url: result.url } : { invalid: true }
}

/** Reads the launch URL, then removes its parameters so a reload does not replay it. */
export function consumeLaunchUrl(location: Location = window.location, history: History = window.history): LaunchUrl {
  const launch = readLaunchUrl(location.href)
  if (!launch) return null
  const current = new URL(location.href)
  LAUNCH_PARAMS.forEach((name) => current.searchParams.delete(name))
  history.replaceState(history.state, "", current.pathname + current.search + current.hash)
  return launch
}

export function buildShareLink(src: string, base: string = import.meta.env.BASE_URL, origin: string = window.location.origin) {
  const link = new URL(base, origin)
  link.searchParams.set("url", src)
  return link.href
}
