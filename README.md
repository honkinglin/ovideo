# Ovideo

<div align="center">
  <h3>🎬 Modern Web Video Player</h3>
  <p>A feature-rich online video player with playlist management and playback controls</p>

  <p>
    <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
    <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React">
    <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite">
    <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS">
    <img src="https://img.shields.io/badge/PWA-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white" alt="PWA">
  </p>
</div>

---

![dark](./docs/dark.png)

## ✨ Features

### 🎯 Core Functionality
- **📁 Local File Support** - Import single or multiple video files with automatic playlist generation
- **🗂️ Folder Import** - Bulk import entire directories while preserving relative paths
- **🌐 Remote Streaming** - Add online video URLs (HTTP/HTTPS), including **M3U8/HLS** and **DASH (.mpd)** streams, and mix with local files
- **🔒 Private by Design** - Local videos play entirely in the browser and are never uploaded
- **🔗 Share Links** - `?url=<video URL>` opens and plays a remote video; the player can copy such a link for the current video
- **📋 Playlist Management** - Quick switching between playlist items with current item highlighting
- **⚡ Playback Controls** - Variable speed playback (0.25x - 3x), picture in picture, and one-click frame snapshots (PNG)
- **💬 Subtitle Matching** - Subtitles named like a video (`ep01.srt`, `ep01.zh.vtt`) load automatically when imported together
- **📂 Folder Resume** - In Chrome and Edge, the last imported folder can be reopened after a reload with one click
- **🔁 Convert to MP4** - Files the browser can't play (e.g. MKV with AC3, AVI) convert to MP4 locally with ffmpeg.wasm; compatible streams are copied, embedded text subtitles are extracted
- **✂️ Clip Export** - Save the A–B segment as an MP4
- **🤖 AI Subtitles** - Generate timed SRT subtitles from speech with Whisper (transformers.js), on WebGPU when available
- **🌍 Subtitle Translation** - Translate loaded subtitles into another language, alone or bilingual, with Chrome's built-in translator or Opus-MT models

### 🎨 User Experience
- **🌓 Theme Support** - Automatic dark/light theme switching
- **🌍 Internationalization** - Multi-language support (English/Chinese)
- **📱 Responsive Design** - Optimized for desktop and mobile devices
- **🎪 Drag & Drop** - Intuitive file dropping interface
- **🔄 Modern UI** - Editing-bay style workspace built with shadcn/ui and Radix Primitives
- **📲 PWA Support** - Installable as a native app with offline capabilities; the installed app can be chosen as the system "Open with" video player (Chromium desktop) and receives shared video links (Android)

## 🚀 Getting Started

### Prerequisites

- Node.js 22.13+ or 24+ (Node.js 24 recommended; run `nvm use`)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/honkinglin/ovideo.git
   cd ovideo
   ```

2. **Install dependencies**
   ```bash
   npm ci
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

## 📱 PWA Features

Ovideo is a Progressive Web App (PWA) that can be installed on your device for a native app-like experience:

### Installation
- **Desktop**: Look for the install prompt in the address bar or the install button in the app
- **Mobile**: Use "Add to Home Screen" option in your browser menu
- **Updates**: New versions apply automatically. If a video is open or a job is running, the update waits until the next time the app is opened.
- **Brand Consistency**: Uses the project logo for all PWA icons across different platforms

### Offline Capabilities
- **Service Worker Caching**: The app shell and playback engine are cached for offline access. Remote video content is not downloaded or cached. Local videos must be selected again after reopening.
- **Self-hosted Fonts**: IBM Plex Sans ships with the app, so no requests go to third-party font services
- **Update Prompt**: New versions wait for you to save playback progress and update

### Cross-Platform Support
- **Desktop**: Windows, macOS, Linux (Chrome, Edge, Firefox)
- **Mobile**: iOS (Safari), Android (Chrome, Samsung Internet)
- **Responsive**: Adapts to different screen sizes and orientations

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server with HMR
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm test` - Run import, playlist, URL, and playback regression tests
- `npm run check` - Run lint, tests, and production build
- `npm run test:e2e` - Run desktop/mobile Chromium playback tests after building (uses installed Chrome locally; CI installs Chromium)

### Project Structure

```
src/
├── components/
│   ├── ui/                    # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   └── ...
│   └── video-player/          # Main video player components
│       ├── index.tsx          # Main player component
│       ├── controls-toolbar.tsx
│       ├── player-surface.tsx
│       ├── playlist-panel.tsx
│       └── hooks/             # Custom React hooks
│           ├── use-video-playback.ts
│           ├── use-video-playlist.ts
│           └── ...
├── lib/
│   └── utils.ts              # Utility functions
└── assets/                   # Static assets
```

### Tech Stack

- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with CSS Variables
- **UI Components**: shadcn/ui + Radix UI Primitives
- **Video Processing**: hls.js for HLS (M3U8), dash.js for MPEG-DASH (MPD), mpegts.js for MPEG-TS
- **Icons**: Lucide React
- **State Management**: React Hooks (useState, useReducer)
- **PWA**: Vite PWA Plugin with Workbox for Service Worker and caching

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory, ready for deployment to any static hosting service.

### Deploy to Popular Platforms

<details>
<summary><strong>Vercel</strong></summary>

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Deploy automatically on every push

</details>

<details>
<summary><strong>Netlify</strong></summary>

1. Build the project: `npm run build`
2. Drag and drop the `dist` folder to Netlify
3. Or connect your Git repository for automatic deployments

</details>

<details>
<summary><strong>GitHub Pages</strong></summary>

`.github/workflows/deploy-gh-pages.yml` builds and publishes on every push to `main`. Configure it with repository variables (Settings → Secrets and variables → Actions → Variables):

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_BASE` | Base path of the app | `/ovideo/` |
| `VITE_SITE_URL` | Public root URL with trailing slash (canonical and social preview tags) | `https://<owner>.github.io/ovideo/` |
| `PAGES_CNAME` | Custom domain, e.g. `ovideo.example.com` (then set `VITE_BASE=/`) | none |
| `VITE_VERCEL_ANALYTICS_ENABLED` | Enable Vercel Web Analytics | off |
| `VITE_PLAUSIBLE_DOMAIN` / `VITE_PLAUSIBLE_SRC` | Enable Plausible analytics | off |
| `VITE_UMAMI_WEBSITE_ID` / `VITE_UMAMI_SRC` | Enable Umami analytics | off |

</details>

### Build-time settings

`.env` holds the default `VITE_SITE_URL`. Any variable above can be set in the environment of `npm run build` on other hosts as well. Analytics load only in production builds and only when configured; they record page views, never file names or video URLs.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) for the beautiful UI components
- [Radix UI](https://www.radix-ui.com/) for accessible primitives
- [Lucide](https://lucide.dev/) for the icon system
- [hls.js](https://github.com/video-dev/hls.js) for HLS support
- [mpegts.js](https://github.com/xqq/mpegts.js) for MPEG-TS support

---

<div align="center">
  <p>Made with ❤️ by <a href="https://github.com/honkinglin">honkinglin</a></p>
  <p>⭐ Star this repository if you find it helpful!</p>
</div>

## Landing pages and SEO

`seo/pages.ts` holds the copy for the home page and the format landing pages (`/m3u8-player/`, `/dash-player/`, `/ts-player/`, `/local-video-player/`, `/ab-repeat-player/`, `/convert-to-mp4/`, `/ai-subtitle-generator/`, `/subtitle-translator/`), each in Chinese (root) and English (`/en/…`). The `ovideo-seo-pages` plugin in `vite.config.ts` renders each page's title, description, canonical and hreflang links, Open Graph tags and FAQ structured data, plus a crawlable article below the player, and emits `sitemap.xml` and `robots.txt`. A localized page opens the player in its language and uses its own `<h1>`. Note that crawlers read `robots.txt` only at a domain root, so the generated file takes effect with a custom domain.

## Playback and storage notes

- Online sources must be direct HTTP/HTTPS media URLs, not website pages. Playback depends on browser codecs and server access rules (CORS). URLs ending in `.m3u8` play through hls.js where MediaSource is available, otherwise through native HLS (Safari). URLs ending in `.mpd` play through dash.js (MediaSource, or ManagedMediaSource on iOS 17.1+); DRM-protected streams are reported as unplayable.
- Local file progress is matched by relative path/name, size, and modification time. Select the same files again to resume. Where the File System Access API exists (Chromium desktop), Import Folder uses the system folder picker and stores only the folder handle in IndexedDB so it can be reopened later, after the browser grants permission again; video bytes are never stored.
- Frame snapshots of remote videos need the server to allow CORS; local videos always work.
- Media tools work on local files only. The ffmpeg.wasm engine (~32 MB, single-threaded so no cross-origin isolation headers are needed) and the ONNX runtime are served from this site and fetched on first use, not precached. The Whisper model (`onnx-community/whisper-base`, ~80 MB) is downloaded from the Hugging Face hub on first use; audio and video never leave the device. Subtitle translation (any video) uses Chrome's built-in Translator API when it covers the language pair; otherwise, or if its language pack download stalls, Opus-MT models (`Xenova/opus-mt-*`, ~110 MB per pair, pivoting through English) run in a worker, one line at a time, since batched input makes these models repeat themselves. Conversion output is held in memory, so very large files (over ~2 GB) can fail.
- Remote URLs (including any query parameters) and the latest 200 progress entries are saved in browser localStorage. Clearing the playlist removes saved remote URLs; clearing site data removes all history and preferences.
- Storage failures do not prevent playback. Videos within three seconds of the end restart from the beginning.
- Deployment paths use `VITE_BASE` consistently for assets, manifest scope, and launch URL. For GitHub Pages use `VITE_BASE=/ovideo/ npm run build`.
- Development service workers are disabled to avoid stale development assets. Verify offline behavior using the production preview.

## Dependency maintenance

The existing React 19 / Vite 7 / Tailwind 3 architecture is retained. `package-lock.json` records tested upgrades. `postcss-selector-parser` is overridden to a patched 7.x version to address GHSA-rj75-hqrm-r3gf in Tailwind 3's build chain; remove the override when upstream dependencies no longer require it. Build output and browser tests must pass after updates.

## Subtitles, segment loops, and keyboard controls

Open **Subtitles, segment loop & tools** beneath the video controls.

- Import a UTF-8 `.srt` or `.vtt` file up to 2 MB. SRT is converted locally to WebVTT. Captions use the browser's native video text track, including native fullscreen. You can hide, show, replace, or remove them. Invalid replacements preserve the previous captions.
- Set **A** at the start of a passage, seek forward, then set **B**. B must be at least 0.5 seconds after A; setting B enables the loop. Pause the loop to seek freely, or clear the markers. A-B takes priority over playlist repeat mode.
- Switching videos clears subtitles and A-B markers. Neither is persisted or uploaded. The playback engine may check segment boundaries on media events, so loops are not frame-accurate.

| Key | Action |
| --- | --- |
| Space / K | Play / pause |
| Left / Right | Seek backward / forward 5 seconds |
| Up / Down | Adjust volume by 5% |
| M | Toggle mute |
| F | Enter / exit fullscreen when supported |
| [ / ] | Set A / B |
| Backslash | Clear the segment |

App shortcuts apply when focus is outside inputs, buttons, dialogs, and native video controls. Those elements keep their own keyboard behavior; modifier keys and IME composition are ignored.

## Playlist organization and watch history

- Sort the entire playlist naturally by name/path (for example, 1, 2, 10), or move individual items up/down. Reordering keeps the current video and playback position. Remote item order is retained after reload; local files must be reselected.
- Search matches names and paths. An empty search result offers a clear-search action. Manual reorder is disabled during filtering so hidden items are not moved unexpectedly; the sort menu explicitly sorts the whole list.
- Removing an item offers a one-step **Undo removal** action until another removal or playlist clearing. Undo restores its original position without interrupting another selected video. Clearing the playlist also clears the undo state.
- Saved playback positions appear in playlist rows. **Clear watch history** asks for confirmation and removes stored positions without removing the playlist or changing preferences. A paused video does not restore a cleared position on exit; further viewing creates new progress records.
