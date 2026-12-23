# Ovideo

A video player that runs in the browser: open local files or stream links without installing an app. Local videos never leave your device.

**Live:** https://honkinglin.github.io/ovideo/

![Ovideo](./docs/dark.png)

## Features

- **Play almost anything**: local files and folders, direct links, M3U8/HLS, DASH (`.mpd`) and MPEG-TS
- **Playlist**: search, sort, reorder, undo removal, and resume where you left off
- **Study tools**: speed 0.25–3×, A–B loop, picture in picture, frame snapshots
- **Subtitles**: load SRT/VTT (same-name files attach automatically), generate them with AI (Whisper), or translate them, alone or bilingual
- **Media tools**: convert unplayable files (MKV, AVI…) to MP4 and export the A–B clip, all in the browser with ffmpeg.wasm
- **Share links**: `?url=<video URL>` opens and plays a stream
- **Installable PWA**: works offline, can be the system "Open with" player (Chromium desktop) and receives shared links (Android); updates apply automatically
- English and Chinese UI that follows the browser language, dark and light themes, desktop and mobile

## Getting started

Requires Node.js 22.13+ or 24 (`nvm use`).

```bash
npm ci
npm run dev
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server at http://localhost:5173 |
| `npm run build` | Production build into `dist/` |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Desktop and mobile browser tests (Playwright) against a build |
| `npm run check` | Lint, unit tests and build |

## Deployment

Every push to `main` builds and publishes to GitHub Pages. The output is static, so any static host works. Settings come from repository variables or the build environment:

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_BASE` | Base path | `/ovideo/` |
| `VITE_SITE_URL` | Public URL with trailing slash, for canonical and social tags | `https://<owner>.github.io/ovideo/` |
| `PAGES_CNAME` | Custom domain (then set `VITE_BASE=/`) | none |
| `VITE_VERCEL_ANALYTICS_ENABLED` | Vercel Web Analytics (`true`; needs hosting on Vercel) | off |
| `VITE_PLAUSIBLE_DOMAIN` / `VITE_PLAUSIBLE_SRC` | Plausible analytics | off |
| `VITE_UMAMI_WEBSITE_ID` / `VITE_UMAMI_SRC` | Umami analytics | off |

Analytics record page views only, never file names or video URLs. Search engines read `robots.txt` only at a domain root, so it takes effect with a custom domain.

## How it works

- **Stack**: React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, vite-plugin-pwa.
- **Playback**: hls.js, dash.js and mpegts.js load only when a stream needs them. Online sources must be direct media URLs, and the server must allow CORS.
- **Heavy tools load on first use and are not precached**: ffmpeg.wasm (~32 MB) and the ONNX runtime are served from this site. AI models come from Hugging Face: Whisper (~80 MB), and Opus-MT for translation (~110 MB per language pair). Recent desktop Chrome translates with its built-in translator instead.
- **Storage**: the playlist of links, playback positions and preferences stay in localStorage. Local files are matched by name, size and date, so select them again to resume. Converted files are held in memory, so very large files (over ~2 GB) can fail.
- **Landing pages**: `seo/pages.ts` holds the copy for the format pages (`/m3u8-player/`, `/convert-to-mp4/` …) in English (the default) and Chinese (`/zh/…`). A Vite plugin renders them with their meta tags, plus `sitemap.xml` and `robots.txt`.
- **Dependencies**: `postcss-selector-parser` is overridden to a patched 7.x (GHSA-rj75-hqrm-r3gf in Tailwind 3's build chain); remove the override once upstream no longer needs it.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| Space / K | Play / pause |
| ← / → | Seek 5 seconds |
| ↑ / ↓ | Volume |
| M / F | Mute / fullscreen |
| P / S | Picture in picture / save frame |
| [ / ] / \\ | Set A / set B / clear the loop |

## License

[MIT](LICENSE)
