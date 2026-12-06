// Copy for the statically generated landing pages. Each page is the full
// player plus a crawlable article below it. Keep claims to what the player
// really does; search visitors arrive with a specific job in mind.

export type Locale = "zh" | "en"

export type PageCopy = {
  title: string
  description: string
  /** Page heading, shown as the app's <h1>. */
  heading: string
  /** First heading of the article below the player. */
  lead: string
  intro: string
  steps: string[]
  faq: { q: string; a: string }[]
  /** Anchor text when other pages link here. */
  linkText: string
}

export type SeoPage = { slug: string; copy: Record<Locale, PageCopy> }

export const SECTION_TITLES: Record<Locale, { steps: string; faq: string; more: string }> = {
  zh: { steps: "使用方法", faq: "常见问题", more: "其他工具" },
  en: { steps: "How to use it", faq: "Questions", more: "More tools" },
}

export const SEO_PAGES: SeoPage[] = [
  {
    slug: "",
    copy: {
      zh: {
        title: "Ovideo - 在线视频播放器 | 本地视频、M3U8 在线播放，无需安装",
        description: "免费在线视频播放器：无需安装 App，直接播放本地视频、MP4 直链、M3U8/HLS 和 DASH 流，本地文件不会上传。支持播放列表、续播、倍速、外挂字幕和 A-B 循环。",
        heading: "在线视频播放器",
        lead: "打开就能播，不用装 App",
        intro: "Ovideo 是一个免安装的网页视频播放器。打开本地视频、MP4 直链或 M3U8 流，就能在浏览器里直接观看，支持播放列表、续播、倍速、外挂字幕和 A-B 循环。本地文件只在你的设备上读取，不会上传。",
        steps: [
          "点「打开视频」选择文件，或直接把文件、文件夹拖进播放区。",
          "想看在线视频，点「添加链接」，粘贴视频直链、M3U8 或 MPD 地址。",
          "在右侧播放列表切换视频。进度会自动保存，下次打开同一个文件会从上次的位置继续。",
        ],
        faq: [
          { q: "视频会上传到服务器吗？", a: "不会。本地视频由浏览器直接读取并播放，Ovideo 没有接收文件的服务器。" },
          { q: "支持哪些格式？", a: "浏览器能解码的格式都能播放：MP4（H.264）、WebM、MOV、Ogg，以及通过内置引擎播放的 MPEG-TS、M3U8/HLS 和 DASH（.mpd）。MKV 能否播放取决于其中的编码。" },
          { q: "需要安装吗？", a: "不需要。你也可以在浏览器菜单里把 Ovideo 安装到桌面或主屏幕，在 Chrome 和 Edge 中安装后，还能把视频文件直接「用 Ovideo 打开」。" },
          { q: "免费吗？", a: "免费，源代码在 GitHub 上公开。" },
        ],
        linkText: "在线视频播放器",
      },
      en: {
        title: "Ovideo - Online Video Player | Play Local Videos and M3U8 Streams, No Install",
        description: "Free online video player. Play local videos, direct MP4 links, M3U8/HLS and DASH streams in your browser with no app to install. Local files are never uploaded. Playlists, resume, speed control, subtitles and A-B loop.",
        heading: "Online video player",
        lead: "Open a video and watch, no app needed",
        intro: "Ovideo is a video player that runs in your browser. Open a local video, a direct MP4 link or an M3U8 stream and start watching, with playlists, resume, speed control, external subtitles and A-B looping. Local files are read on your device and never uploaded.",
        steps: [
          "Choose Open Videos to pick files, or drag files or a whole folder onto the player.",
          "To watch something online, choose Add Link and paste a direct video URL, an M3U8 or an MPD address.",
          "Switch videos from the playlist on the right. Progress saves automatically, so the same file resumes where you left off.",
        ],
        faq: [
          { q: "Are my videos uploaded?", a: "No. Your browser reads and plays local videos itself; Ovideo has no server that receives files." },
          { q: "Which formats work?", a: "Anything your browser can decode: MP4 (H.264), WebM, MOV and Ogg, plus MPEG-TS, M3U8/HLS and DASH (.mpd) through built-in engines. Whether an MKV plays depends on the codecs inside it." },
          { q: "Do I need to install anything?", a: "No. You can still install Ovideo from your browser menu; in Chrome and Edge the installed app can then open video files directly." },
          { q: "Is it free?", a: "Yes. The source code is public on GitHub." },
        ],
        linkText: "Online video player",
      },
    },
  },
  {
    slug: "m3u8-player",
    copy: {
      zh: {
        title: "M3U8 在线播放器 - 免费播放 HLS 直播和点播流 | Ovideo",
        description: "粘贴 M3U8 链接即可在浏览器中播放 HLS 直播或点播流，无需安装软件。支持 Chrome、Edge、Firefox 和 Safari，可倍速、截图、画中画。",
        heading: "M3U8 在线播放器",
        lead: "粘贴 M3U8 地址，直接在浏览器里播放",
        intro: "把 .m3u8 地址粘贴进来，Ovideo 会用 hls.js 在浏览器里播放 HLS 直播或点播流；在不支持 MediaSource 的旧版 Safari 上则使用系统自带的 HLS 播放。适合测试流地址、看课程回放或直播。",
        steps: [
          "点页面顶部的「添加链接」。",
          "粘贴以 .m3u8 结尾的地址并确认。",
          "开始播放后，可以调倍速、截图、开画中画，或点「复制播放链接」发给别人，对方打开就能播放。",
        ],
        faq: [
          { q: "为什么提示视频加载失败？", a: "最常见的原因是视频服务器没有允许跨域访问（CORS），或者链接需要登录、已经过期。可以在浏览器开发者工具的网络面板里查看具体报错。" },
          { q: "能播放直播流吗？", a: "可以。直播和点播的 M3U8 都支持。" },
          { q: "能把本地的 .m3u8 文件拖进来播放吗？", a: "不能。M3U8 只是一个索引文件，里面的分片需要通过网址加载，请使用在线地址。如果你手里是 .ts 文件，可以直接用「打开视频」播放。" },
          { q: "支持 DASH（.mpd）吗？", a: "支持，粘贴 .mpd 地址的方式和 M3U8 一样，详见 DASH 在线播放器。" },
        ],
        linkText: "M3U8 在线播放器",
      },
      en: {
        title: "M3U8 Player Online - Play HLS Live and VOD Streams Free | Ovideo",
        description: "Paste an M3U8 link to play HLS live or on-demand streams in your browser, no software needed. Works in Chrome, Edge, Firefox and Safari, with speed control, frame capture and picture in picture.",
        heading: "M3U8 player online",
        lead: "Paste an M3U8 address and play it in your browser",
        intro: "Paste a .m3u8 address and Ovideo plays the HLS live or on-demand stream with hls.js. On older Safari versions without MediaSource it uses Safari's built-in HLS playback. Handy for testing stream URLs, course replays or live channels.",
        steps: [
          "Choose Add Link at the top of the page.",
          "Paste an address ending in .m3u8 and confirm.",
          "While it plays, change the speed, save a frame, open picture in picture, or choose Copy playback link to send someone a link that plays it.",
        ],
        faq: [
          { q: "Why does it say the video failed to load?", a: "Usually the server doesn't allow cross-origin requests (CORS), or the link needs a login or has expired. The Network panel in your browser's developer tools shows the exact error." },
          { q: "Can it play live streams?", a: "Yes. Both live and on-demand M3U8 playlists work." },
          { q: "Can I drop a local .m3u8 file in?", a: "No. An M3U8 file is only an index; its segments load from URLs, so use the online address. If you have .ts files, open them with Open Videos." },
          { q: "Is DASH (.mpd) supported?", a: "Yes. Paste an .mpd address the same way; see the DASH player page." },
        ],
        linkText: "M3U8 player",
      },
    },
  },
  {
    slug: "dash-player",
    copy: {
      zh: {
        title: "DASH 在线播放器 - 免费播放 MPD 视频流 | Ovideo",
        description: "粘贴 .mpd 链接即可在浏览器中播放 MPEG-DASH 直播或点播流，无需安装软件。自动切换清晰度，支持倍速、截图和画中画。",
        heading: "DASH 在线播放器",
        lead: "粘贴 MPD 地址，直接在浏览器里播放",
        intro: "MPEG-DASH 是很多视频网站和直播平台使用的自适应流格式，索引文件以 .mpd 结尾。Ovideo 用开源的 dash.js 在浏览器里播放 DASH 直播和点播流，并根据网速自动切换清晰度。适合测试流地址、排查 CDN 问题或观看公开的流。",
        steps: [
          "点页面顶部的「添加链接」。",
          "粘贴以 .mpd 结尾的地址并确认。",
          "开始播放后，可以调倍速、截图、开画中画，或点「复制播放链接」发给别人，对方打开就能播放。",
        ],
        faq: [
          { q: "为什么提示视频加载失败？", a: "最常见的原因是视频服务器没有允许跨域访问（CORS），或者链接需要登录、已经过期。可以在浏览器开发者工具的网络面板里查看具体报错。" },
          { q: "能播放有 DRM 加密的视频吗？", a: "不能。付费平台的正片通常使用 Widevine、PlayReady 等 DRM 保护，需要平台授权，只能在官方 App 或网站观看。遇到这种情况，播放器会直接提示。" },
          { q: "iPhone 能播放吗？", a: "iOS 17.1 及以上的 iPhone 和 iPad 可以；更早的版本缺少浏览器所需的媒体接口，请改用 M3U8 地址。" },
        ],
        linkText: "DASH 在线播放器",
      },
      en: {
        title: "DASH Player Online - Play MPD Streams Free | Ovideo",
        description: "Paste an .mpd link to play MPEG-DASH live or on-demand streams in your browser, no software needed. Adaptive quality, speed control, frame capture and picture in picture.",
        heading: "DASH player online",
        lead: "Paste an MPD address and play it in your browser",
        intro: "MPEG-DASH is an adaptive streaming format used by many video sites and live platforms; its manifest ends in .mpd. Ovideo plays DASH live and on-demand streams in your browser with the open-source dash.js, switching quality to match your connection. Handy for testing stream URLs, checking a CDN or watching public streams.",
        steps: [
          "Choose Add Link at the top of the page.",
          "Paste an address ending in .mpd and confirm.",
          "While it plays, change the speed, save a frame, open picture in picture, or choose Copy playback link to send someone a link that plays it.",
        ],
        faq: [
          { q: "Why does it say the video failed to load?", a: "Usually the server doesn't allow cross-origin requests (CORS), or the link needs a login or has expired. The Network panel in your browser's developer tools shows the exact error." },
          { q: "Can it play DRM-protected video?", a: "No. Paid platforms protect their titles with DRM such as Widevine or PlayReady, which needs their license, so watch those in the official app or site. The player tells you when a stream is protected." },
          { q: "Does it work on iPhone?", a: "On iPhone and iPad with iOS 17.1 or later, yes. Earlier versions lack the media interface browsers need; use an M3U8 address there." },
        ],
        linkText: "DASH player",
      },
    },
  },
  {
    slug: "ts-player",
    copy: {
      zh: {
        title: "TS 视频在线播放 - 免费打开 MPEG-TS（.ts/.m2ts）文件 | Ovideo",
        description: "不用装播放器，在浏览器里直接打开 .ts、.mts、.m2ts 视频文件。文件只在本机读取，不会上传，支持文件夹批量导入和续播。",
        heading: "TS 视频在线播放",
        lead: "系统播放器打不开的 .ts 文件，在这里直接看",
        intro: "直播回放、录像和摄像机素材常常是 .ts 或 .m2ts 格式，系统自带的播放器经常打不开。Ovideo 用 mpegts.js 在浏览器里播放这些文件，文件全程留在你的电脑上。",
        steps: [
          "点「打开视频」选择 .ts 文件，或把整个文件夹拖进播放区。",
          "导入文件夹时，播放列表按文件名里的数字排序（1、2、10）。",
          "进度自动保存，下次选择同一个文件会从上次的位置继续。",
        ],
        faq: [
          { q: "为什么有的 TS 文件有声音没画面？", a: "浏览器只能解码 H.264 等常见编码。H.265（HEVC）视频在部分浏览器和设备上无法播放，可以换 Safari 或 Edge 再试。" },
          { q: "文件会上传吗？", a: "不会。所有解析都在浏览器里完成。" },
          { q: "能连续播放一整个文件夹吗？", a: "可以。导入文件夹后，在播放器下方把循环模式设为「顺序播放」或「列表循环」，播完一个会自动播下一个。" },
        ],
        linkText: "TS 视频在线播放",
      },
      en: {
        title: "TS Player Online - Open MPEG-TS (.ts/.m2ts) Files Free | Ovideo",
        description: "Open .ts, .mts and .m2ts video files right in your browser, no player to install. Files are read locally and never uploaded. Import whole folders and resume where you left off.",
        heading: "TS video player online",
        lead: "Watch the .ts files your system player won't open",
        intro: "Stream recordings, DVR captures and camcorder footage often come as .ts or .m2ts files that built-in players refuse to open. Ovideo plays them in your browser with mpegts.js, and the files never leave your computer.",
        steps: [
          "Choose Open Videos and pick .ts files, or drag a whole folder onto the player.",
          "Imported folders are sorted by the numbers in file names (1, 2, 10).",
          "Progress saves automatically, so the same file resumes where you left off.",
        ],
        faq: [
          { q: "Why do some TS files play sound but no picture?", a: "Browsers decode common codecs such as H.264. H.265 (HEVC) video doesn't play in every browser or device; try Safari or Edge." },
          { q: "Are files uploaded?", a: "No. Everything is parsed inside your browser." },
          { q: "Can it play a whole folder in a row?", a: "Yes. After importing a folder, set the repeat mode under the player to In order or Repeat all and the next file starts when one ends." },
        ],
        linkText: "TS player",
      },
    },
  },
  {
    slug: "local-video-player",
    copy: {
      zh: {
        title: "本地视频在线播放 - 不上传，导入文件夹连续播放 | Ovideo",
        description: "在浏览器中播放电脑上的本地视频，文件不上传。导入整个文件夹自动按集数排序，自动续播，同名字幕自动加载。",
        heading: "本地视频在线播放",
        lead: "电脑里的视频，打开浏览器就能连着看",
        intro: "不想为了看几个视频装一个播放器？把电脑里的视频或整个文件夹交给 Ovideo，它会按集数排好播放列表、记住每一集看到哪里，同名的 .srt 字幕也会自动加载。",
        steps: [
          "点「导入文件夹」选择存放视频的文件夹，或把文件夹拖进播放区。",
          "播放列表按集数排序，同名的 .srt 或 .vtt 字幕会自动挂上。",
          "下次回来，在 Chrome 或 Edge 中点「继续播放」即可恢复上次的文件夹，进度也会接上。",
        ],
        faq: [
          { q: "关掉网页后还能接着看吗？", a: "可以。进度保存在你的浏览器里。在 Chrome 和 Edge 中，Ovideo 会记住你导入的文件夹，下次点「继续播放」并允许访问即可；其他浏览器需要重新选择一次文件。" },
          { q: "文件会上传吗？", a: "不会。视频由浏览器直接从你的硬盘读取。" },
          { q: "为什么有的 MKV 或 AVI 打不开？", a: "浏览器只能解码部分编码。AVI，以及使用 HEVC、AC3 等编码的 MKV，通常无法直接播放，可以先用其他工具转换成 MP4。" },
        ],
        linkText: "本地视频在线播放",
      },
      en: {
        title: "Play Local Videos Online - No Upload, Binge a Whole Folder | Ovideo",
        description: "Play videos from your computer in the browser without uploading them. Import a folder and episodes are sorted automatically, progress resumes, and matching subtitles load on their own.",
        heading: "Play local videos online",
        lead: "Watch the videos on your computer, straight from the browser",
        intro: "No need to install a player for a few videos. Give Ovideo a file or a whole folder: it sorts the playlist by episode, remembers where you stopped in each one, and loads .srt subtitles that share a video's name.",
        steps: [
          "Choose Import Folder and pick the folder with your videos, or drag the folder onto the player.",
          "The playlist is sorted by episode, and .srt or .vtt subtitles with the same name are attached.",
          "Next time, in Chrome or Edge, choose Continue to reopen the same folder and pick up where you left off.",
        ],
        faq: [
          { q: "Can I continue after closing the page?", a: "Yes. Progress is saved in your browser. Chrome and Edge also remember the folder you imported: choose Continue and allow access. Other browsers need you to select the files again." },
          { q: "Are files uploaded?", a: "No. Your browser reads the videos straight from your disk." },
          { q: "Why won't some MKV or AVI files open?", a: "Browsers only decode some codecs. AVI files, and MKV files using codecs such as HEVC or AC3, usually won't play; convert them to MP4 with another tool first." },
        ],
        linkText: "Local video player",
      },
    },
  },
  {
    slug: "ab-repeat-player",
    copy: {
      zh: {
        title: "视频 AB 循环播放 - 外挂字幕、逐句复读，适合语言学习 | Ovideo",
        description: "在浏览器里设置 A、B 两点循环播放视频片段，配合 SRT/VTT 外挂字幕逐句复读，0.25 到 3 倍速，适合学外语和练听力。免安装、不上传。",
        heading: "视频 AB 循环与字幕复读",
        lead: "一句一句地听，直到听懂",
        intro: "学外语、扒台词、练乐器时，最常做的事就是把同一段反复播放。Ovideo 可以标记 A、B 两点自动循环，配合外挂字幕和 0.25 到 3 倍速，一句一句地听。",
        steps: [
          "打开视频后，展开播放器下方的「字幕、片段循环与工具」。",
          "点「导入字幕」加载 .srt 或 .vtt 文件；字幕和视频同名时，导入视频时就会自动加载。",
          "播放到句子开头按 [ 设置 A 点，到结尾按 ] 设置 B 点，这一段就会自动循环。按 \\ 清除。",
        ],
        faq: [
          { q: "可以放慢速度吗？", a: "可以，支持 0.25 倍到 3 倍。" },
          { q: "支持哪些字幕格式？", a: "UTF-8 编码的 SRT 和 WebVTT，单个文件不超过 2 MB。" },
          { q: "循环能精确到帧吗？", a: "不能。浏览器根据播放事件检查片段边界，通常会有零点几秒的误差。" },
        ],
        linkText: "视频 AB 循环播放",
      },
      en: {
        title: "A-B Repeat Video Player - Loop Clips with Subtitles for Language Learning | Ovideo",
        description: "Set points A and B to loop part of a video in your browser, with SRT/VTT subtitles and 0.25x to 3x speed. Built for language learners and listening practice. No install, no upload.",
        heading: "A-B repeat video player with subtitles",
        lead: "Hear it line by line until it clicks",
        intro: "Learning a language, transcribing dialogue or practising an instrument all come down to replaying the same few seconds. Ovideo loops between points A and B, with external subtitles and 0.25x to 3x speed, so you can go line by line.",
        steps: [
          "With a video open, expand Subtitles, segment loop & tools below the player.",
          "Choose Import subtitles to load an .srt or .vtt file. Subtitles that share the video's name load automatically when you import the video.",
          "Press [ at the start of a line and ] at its end; that stretch now loops. Press \\ to clear it.",
        ],
        faq: [
          { q: "Can I slow it down?", a: "Yes, from 0.25x to 3x." },
          { q: "Which subtitle formats work?", a: "UTF-8 SRT and WebVTT files up to 2 MB." },
          { q: "Is the loop frame-accurate?", a: "No. The browser checks the loop boundaries on playback events, so expect a few tenths of a second of drift." },
        ],
        linkText: "A-B repeat player",
      },
    },
  },
  {
    slug: "convert-to-mp4",
    copy: {
      zh: {
        title: "MKV、AVI 转 MP4 在线转换 - 不上传，在浏览器里本地转换 | Ovideo",
        description: "在浏览器里把 MKV、AVI、MOV 等视频转换成 MP4，文件不上传到任何服务器。能直接复制的音视频流会原样保留，速度很快；内嵌字幕会一起提取。",
        heading: "视频转 MP4（本地转换）",
        lead: "打不开的视频，在本机转成 MP4 就能看",
        intro: "MKV、AVI 里常有浏览器不支持的编码，比如 AC3 音频或旧的 MPEG-4 视频。Ovideo 内置浏览器版 FFmpeg，在你的电脑上把它们转换成 MP4：能直接复制的音视频流原样保留，只重新编码不兼容的部分，内嵌的文字字幕也会一起提取出来。",
        steps: [
          "点「打开视频」选择要转换的文件。",
          "如果浏览器无法播放，播放区会出现「转换为 MP4 并播放」；也可以在「字幕、片段循环与工具」里随时转换。",
          "转换完成后会自动播放，点「下载 MP4」保存到电脑。",
        ],
        faq: [
          { q: "文件会上传吗？", a: "不会。转换在浏览器里完成。第一次使用会从本站下载约 32 MB 的转换引擎，之后浏览器会缓存。" },
          { q: "转换要多久？", a: "只需复制音视频流时通常几秒钟就能完成。需要重新编码视频（例如 AVI 里的旧编码）时会慢很多，具体取决于视频长度和电脑性能。" },
          { q: "有文件大小限制吗？", a: "转换结果暂存在浏览器内存中，超过约 2 GB 的文件可能因内存不足而失败。" },
        ],
        linkText: "视频转 MP4",
      },
      en: {
        title: "Convert MKV and AVI to MP4 Online - Private, In-Browser Conversion | Ovideo",
        description: "Convert MKV, AVI, MOV and other videos to MP4 right in your browser, without uploading them. Streams MP4 can carry are copied as-is for speed, and embedded subtitles are extracted too.",
        heading: "Convert video to MP4 (in your browser)",
        lead: "Turn videos that won't play into MP4s that do",
        intro: "MKV and AVI files often use codecs browsers can't play, such as AC3 audio or legacy MPEG-4 video. Ovideo includes a browser build of FFmpeg that converts them to MP4 on your computer: compatible streams are copied untouched, only incompatible ones are re-encoded, and embedded text subtitles come along.",
        steps: [
          "Choose Open Videos and pick the file to convert.",
          "If your browser can't play it, the player offers Convert to MP4 and play. You can also convert any time from Subtitles, segment loop & tools.",
          "The result plays as soon as it's ready. Choose Download MP4 to save it.",
        ],
        faq: [
          { q: "Is my file uploaded?", a: "No. Conversion runs in your browser. The first conversion downloads a 32 MB engine from this site, which your browser then caches." },
          { q: "How long does it take?", a: "When streams can be copied it usually takes seconds. Re-encoding video, for example legacy codecs in AVI files, is much slower and depends on the video's length and your computer." },
          { q: "Is there a size limit?", a: "The result is held in browser memory, so files larger than about 2 GB may fail for lack of memory." },
        ],
        linkText: "Convert to MP4",
      },
    },
  },
  {
    slug: "ai-subtitle-generator",
    copy: {
      zh: {
        title: "AI 字幕生成器 - 免费、本地识别语音生成 SRT 字幕 | Ovideo",
        description: "用 Whisper 在浏览器里识别视频语音，自动生成带时间轴的 SRT 字幕，音频不上传。支持中文、英语、日语、韩语等，可直接播放或下载字幕。",
        heading: "AI 字幕生成器",
        lead: "给没有字幕的视频，自动配上字幕",
        intro: "Ovideo 在你的浏览器里运行 OpenAI 的 Whisper 语音识别模型，把视频里的语音转成带时间轴的字幕，生成后立即显示在视频上，也可以下载为 SRT 文件。音频全程只在你的设备上处理。",
        steps: [
          "打开一个本地视频，展开「字幕、片段循环与工具」。",
          "选择视频里说的语言（不确定可以选「自动识别」），点「AI 生成字幕」。",
          "生成完成后字幕会自动加载；点「下载字幕」可以保存 .srt 文件。",
        ],
        faq: [
          { q: "音频会上传吗？", a: "不会。识别在浏览器里完成。第一次使用会从 Hugging Face 下载约 80 MB 的模型文件，之后浏览器会缓存。" },
          { q: "识别要多久？", a: "支持 WebGPU 的浏览器（如新版 Chrome、Edge）通常比视频本身快很多；不支持时会改用 CPU，速度明显变慢，长视频需要耐心等待。" },
          { q: "准确吗？", a: "清晰的人声通常识别得很好，背景音乐大、多人同时说话或口音较重时会出错。中文结果有时会是繁体字。" },
        ],
        linkText: "AI 字幕生成",
      },
      en: {
        title: "AI Subtitle Generator - Free, Private Speech-to-SRT in Your Browser | Ovideo",
        description: "Generate timed SRT subtitles from a video's speech with Whisper, running in your browser so audio is never uploaded. Works for English, Chinese, Japanese, Korean and more; play them instantly or download.",
        heading: "AI subtitle generator",
        lead: "Add subtitles to videos that don't have any",
        intro: "Ovideo runs OpenAI's Whisper speech recognition model in your browser, turning the speech in a video into timed subtitles that appear on the video right away and can be downloaded as an SRT file. The audio is processed only on your device.",
        steps: [
          "Open a local video and expand Subtitles, segment loop & tools.",
          "Pick the spoken language (or Detect automatically) and choose Generate subtitles with AI.",
          "The subtitles load as soon as they're ready. Choose Download subtitles to save the .srt file.",
        ],
        faq: [
          { q: "Is my audio uploaded?", a: "No. Recognition runs in your browser. The first run downloads an 80 MB model from Hugging Face, which your browser then caches." },
          { q: "How long does it take?", a: "With WebGPU, available in recent Chrome and Edge, it's usually much faster than the video's length. Without it the CPU does the work, which is noticeably slower for long videos." },
          { q: "How accurate is it?", a: "Clear speech is usually transcribed well. Loud music, overlapping speakers or strong accents cause mistakes." },
        ],
        linkText: "AI subtitle generator",
      },
    },
  },
  {
    slug: "subtitle-translator",
    copy: {
      zh: {
        title: "字幕翻译 - 免费在线翻译 SRT/VTT 字幕，支持双语字幕 | Ovideo",
        description: "在浏览器里把 SRT、VTT 字幕翻译成中文、英语、日语等语言，可生成中英双语字幕，边看视频边对照。免费，字幕不上传。",
        heading: "字幕翻译",
        lead: "把外语字幕翻译成你看得懂的语言",
        intro: "导入一份 SRT 或 VTT 字幕，或者先用 AI 生成字幕，Ovideo 会逐条翻译并保留原来的时间轴，翻译好的字幕直接显示在视频上，也可以下载。选「双语对照」会把译文放在原文上方，适合学外语。翻译在你的设备上完成，字幕不会上传。",
        steps: [
          "打开视频，展开「字幕、片段循环与工具」，导入字幕文件，或点「AI 生成字幕」。",
          "在「翻译成」里选择目标语言，再选择「双语对照」或「仅译文」。",
          "点「翻译字幕」。完成后字幕自动替换，点「下载字幕」可以保存 .srt 文件。",
        ],
        faq: [
          { q: "要花钱吗？字幕会上传吗？", a: "免费，也不会上传。新版桌面 Chrome 使用浏览器自带的本地翻译；其他浏览器第一次使用时会从 Hugging Face 下载约 110 MB 的开源翻译模型（Opus-MT），之后浏览器会缓存。" },
          { q: "支持哪些语言？", a: "字幕可以是中文、英语、日语、韩语、法语、德语、西班牙语、俄语或意大利语。Chrome 可以翻译成列表里的所有语言；其他浏览器暂时只能翻译成中文、英语、法语、德语、西班牙语、俄语和意大利语。" },
          { q: "翻译质量怎么样？", a: "日常对话和教程类内容通常可以看懂，但比不上人工翻译，专有名词和口语偶尔会翻错。字幕会逐条翻译，一句话被拆成两条时，译文可能不够通顺。" },
        ],
        linkText: "字幕翻译",
      },
      en: {
        title: "Subtitle Translator - Translate SRT/VTT Subtitles Free, With Bilingual Mode | Ovideo",
        description: "Translate SRT and VTT subtitles into English, Chinese, Spanish and more right in your browser, and show bilingual subtitles while you watch. Free, and your subtitles are never uploaded.",
        heading: "Subtitle translator",
        lead: "Translate subtitles into a language you read",
        intro: "Import an SRT or VTT file, or generate subtitles with AI first, and Ovideo translates each line while keeping its timing. The translation appears on the video right away and can be downloaded. Bilingual mode shows the translation above the original line, which helps when learning a language. Translation happens on your device; subtitles are never uploaded.",
        steps: [
          "Open a video, expand Subtitles, segment loop & tools, then import a subtitle file or choose Generate subtitles with AI.",
          "Pick a language under Translate into, then choose Bilingual or Translation only.",
          "Choose Translate subtitles. The new subtitles replace the old ones; choose Download subtitles to save the .srt file.",
        ],
        faq: [
          { q: "Does it cost anything? Are my subtitles uploaded?", a: "It's free and nothing is uploaded. Recent desktop Chrome uses its built-in on-device translator. Other browsers download an open-source translation model (Opus-MT, about 110 MB) from Hugging Face on first use, which your browser then caches." },
          { q: "Which languages work?", a: "Subtitles can be in Chinese, English, Japanese, Korean, French, German, Spanish, Russian or Italian. Chrome translates into every language in the list; other browsers currently translate into Chinese, English, French, German, Spanish, Russian and Italian." },
          { q: "How good are the translations?", a: "Everyday speech and tutorials are usually easy to follow, but it isn't a human translation: names and slang are sometimes wrong. Each line is translated on its own, so a sentence split across two lines may read awkwardly." },
        ],
        linkText: "Subtitle translator",
      },
    },
  },
]
