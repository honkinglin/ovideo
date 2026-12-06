export type Language = "zh" | "en"

export type ThemeMode = "light" | "dark"

type ToolbarMessages = {
  openVideo: string
  importFolder: string
  addLink: string
  clearList: string
  linkDialogTitle: string
  linkDialogDescription: string
  linkPlaceholder: string
  linkInputLabel: string
  confirm: string
  cancel: string
  clearConfirmTitle: string
  clearConfirmDescription: string
}

type PlaybackMessages = {
  pip: string
  exitPip: string
  snapshot: string
  noSelection: string
  tsUnsupported: string
  speedLabel: string
  play: string
  pause: string
}

type PlayerSurfaceMessages = {
  heroTitle: string
  heroBody: string
  heroAction: string
  heroDrop: string
  resumeFolder: string
  forgetFolder: string
  idlePrompt: string
  dragOverlay: string
  tsUnsupported: string
}

type PlaylistMessages = {
  sort: string; sortAsc: string; sortDesc: string; sorted: string; moveUp: string; moveDown: string
  removed: string; undo: string; matches: string; noMatches: string; clearSearch: string; reorderHint: string
  progress: string; clearHistory: string; clearHistoryDescription: string; confirmClearHistory: string; cancel: string
  historyCleared: string; historyFailed: string

  title: string
  countLabel: string
  empty: string
  localSource: string
  remoteSource: string
}

type UrlDialogErrors = {
  empty: string
  protocol: string
  invalid: string
}

type PreferencesMessages = {
  languageLabel: string
  themeLabel: string
  themeToggle: {
    toDark: string
    toLight: string
  }
  languageToggle: {
    toZh: string
    toEn: string
  }
  languageOptions: Record<Language, string>
}

export type ToolMessages = {
  convert: string; convertHint: string; loadingEngine: string; converting: string; slowNote: string
  convertDone: string; subtitleExtracted: string; convertFailed: string; download: string; dismiss: string
  cancel: string; cancelled: string; busy: string; exportClip: string; exporting: string; clipDone: string
  clipFailed: string; localOnly: string; clipHint: string; transcribing: string; tooLarge: string
  generateSubtitles: string; speechLanguage: string; languages: Record<string, string>; aiHint: string
  extractingAudio: string; downloadingModel: string; subtitlesGenerated: string; noSpeech: string
  transcribeFailed: string; noAudio: string; downloadSubtitles: string
  translateSubtitles: string; translateTo: string; translationMode: string; modeTranslated: string; modeBilingual: string
  translateHint: string; translateNeedsSubtitle: string; downloadingTranslator: string; translating: string
  translated: string; translateFailed: string; unsupportedPair: string; unknownSource: string; sameLanguage: string
}

export type VideoPlayerMessages = {
  tools: ToolMessages
  study: {
    title: string; importSubtitle: string; reading: string; showSubtitle: string; hideSubtitle: string; removeSubtitle: string
    invalid: string; tooLarge: string; readFailed: string; markA: string; markB: string; pauseLoop: string; resumeLoop: string; clearLoop: string
    invalidB: string; hint: string; shortcuts: string; fullscreenError: string
  }

  feedback: {
    loading: string; buffering: string; unsupported: string; network: string; decode: string; protected: string; unknown: string; retry: string
    importing: string; imported: string; previous: string; next: string; remove: string; search: string
    repeat: string; repeatOff: string; repeatAll: string; repeatOne: string; localHint: string
    copyLink: string; linkCopied: string; copyFailed: string; launchInvalid: string
    folderDenied: string; subtitlesMatched: string; snapshotSaved: string; snapshotBlocked: string; snapshotUnavailable: string; pipFailed: string
  }

  app: {
    title: string
    subtitle: string
    privacy: string
    controlPanelTitle: string
  }
  toolbar: ToolbarMessages
  playback: PlaybackMessages
  playerSurface: PlayerSurfaceMessages
  playlist: PlaylistMessages
  urlErrors: UrlDialogErrors
  preferences: PreferencesMessages
}

const translations: Record<Language, VideoPlayerMessages> = {
  zh: {
    tools: {
      convert: "转换为 MP4 并播放",
      convertHint: "这个文件的格式或编码浏览器无法直接播放。可以在本机转换成 MP4，文件不会上传。第一次使用需要下载约 32 MB 的转换引擎。",
      loadingEngine: "正在下载转换引擎（约 32 MB，只需一次）",
      converting: "正在转换 {name}", slowNote: "这个视频需要重新编码，会比较慢，请保持页面打开。",
      convertDone: "已转换为 {name}，正在播放。", subtitleExtracted: "文件里的字幕也已加载。",
      convertFailed: "转换失败。文件可能已损坏，或使用了转换引擎不支持的编码。",
      download: "下载 MP4", dismiss: "关闭", cancel: "取消", cancelled: "已取消。",
      busy: "已有任务在进行，请等它完成或先取消。",
      exportClip: "导出 A–B 片段", exporting: "正在导出片段", clipDone: "已导出片段 {name}",
      clipFailed: "导出片段失败，请重试。", localOnly: "仅本地视频可用",
      clipHint: "导出为 MP4，通常几秒钟完成；起点会对齐到 A 点前最近的关键帧。",
      transcribing: "正在识别语音并生成字幕",
      generateSubtitles: "AI 生成字幕", speechLanguage: "视频语言",
      languages: { auto: "自动识别", zh: "中文", en: "英语", ja: "日语", ko: "韩语", fr: "法语", de: "德语", es: "西班牙语", ru: "俄语", pt: "葡萄牙语", it: "意大利语" },
      aiHint: "在本机用 Whisper 识别语音，音频不会上传。第一次使用会从 Hugging Face 下载约 80 MB 的模型；支持 WebGPU 的浏览器（如新版 Chrome、Edge）会快很多。",
      extractingAudio: "正在提取音频", downloadingModel: "正在加载语音识别模型（首次需下载约 80 MB）",
      subtitlesGenerated: "已生成 {count} 条字幕并加载。", noSpeech: "没有识别到语音。",
      transcribeFailed: "字幕生成失败。可以换一个浏览器或稍后再试。", noAudio: "这个视频没有音轨。",
      translateSubtitles: "翻译字幕", translateTo: "翻译成", translationMode: "字幕显示方式", modeTranslated: "仅译文", modeBilingual: "双语对照",
      translateHint: "在本机翻译，字幕不会上传。新版桌面 Chrome 使用浏览器自带的翻译；其他浏览器第一次使用会从 Hugging Face 下载约 110 MB 的翻译模型，部分语言需要两个。",
      translateNeedsSubtitle: "先导入或生成字幕，再翻译。",
      downloadingTranslator: "正在下载翻译模型（只需一次）", translating: "正在翻译字幕",
      translated: "已翻译 {count} 条字幕并加载。", translateFailed: "字幕翻译失败，请稍后再试。",
      unsupportedPair: "这个浏览器暂时不支持这两种语言之间的翻译。新版桌面 Chrome 自带的翻译支持更多语言。", unknownSource: "无法识别字幕的语言，暂时不能翻译。", sameLanguage: "字幕已经是{lang}了。",
      downloadSubtitles: "下载字幕",
      tooLarge: "文件超过 2 GB，浏览器内存可能不够，转换可能失败。",
    },
    study: {
      title: "字幕、片段循环与工具", importSubtitle: "导入字幕", reading: "正在读取…", showSubtitle: "显示字幕", hideSubtitle: "隐藏字幕", removeSubtitle: "移除字幕",
      invalid: "字幕格式无效，请选择包含有效时间轴的 UTF-8 SRT 或 VTT 文件。", tooLarge: "字幕文件不能超过 2 MB。", readFailed: "字幕读取失败，请重新选择文件。",
      markA: "设置 A 点", markB: "设置 B 点", pauseLoop: "暂停片段循环", resumeLoop: "启用片段循环", clearLoop: "清除片段",
      invalidB: "B 点必须比 A 点至少晚 0.5 秒。", hint: "设置 B 点后自动循环 A–B；切换视频会清除字幕和片段。字幕仅在本机读取。",
      shortcuts: "快捷键：空格/K 播放暂停 · ←/→ 跳转 5 秒 · ↑/↓ 音量 · M 静音 · F 全屏 · P 画中画 · S 截图 · [ 设置 A · ] 设置 B · \u005c 清除片段。输入框和原生视频控件聚焦时保留其键盘操作。",
      fullscreenError: "当前无法进入全屏，请使用视频控件的全屏按钮。",
    },
    feedback: {
      loading: "正在加载视频…", buffering: "正在缓冲…", unsupported: "浏览器无法播放此媒体或访问该资源，请检查视频编码和地址。",
      network: "视频加载失败，请检查网络和资源地址后重试。", decode: "视频解码失败，文件可能损坏或编码不受支持。", protected: "这个视频有 DRM 版权保护，网页播放器无法播放，请在官方 App 或网站观看。", unknown: "播放失败，请重试或选择其他视频。", retry: "重试",
      importing: "正在读取文件夹…", imported: "已导入 {added} 个，跳过 {skipped} 个（重复或非视频），读取失败 {failed} 个。",
      previous: "上一集", next: "下一集", remove: "移除", search: "搜索视频或路径", repeat: "循环模式", repeatOff: "顺序播放", repeatAll: "列表循环", repeatOne: "单集循环",
      localHint: "本地文件重新选择后可恢复进度；在线列表会保存在此浏览器。",
      copyLink: "复制播放链接", linkCopied: "播放链接已复制，打开即可播放此视频。", copyFailed: "无法自动复制，请手动复制：{link}", launchInvalid: "打开的链接无效，仅支持 HTTP/HTTPS 视频地址。",
      folderDenied: "没有获得文件夹的读取权限。请点「导入文件夹」重新选择。", subtitlesMatched: "已为 {count} 个视频自动加载同名字幕。", snapshotSaved: "已保存截图 {name}", snapshotBlocked: "无法截图：该在线视频的服务器不允许读取画面（未开启跨域）。本地视频不受影响。", snapshotUnavailable: "视频画面还没加载好，请稍后再截图。", pipFailed: "当前无法进入画中画，请先播放视频再试。",
    },
    app: {
      title: "在线视频播放器",
      subtitle: "无需安装 App，打开即可播放本地视频、MP4 直链和 M3U8 流。",
      privacy: "本地视频只在你的浏览器中播放，不会上传到任何服务器。",
      controlPanelTitle: "媒体控制台",
    },
    toolbar: {
      openVideo: "打开视频",
      importFolder: "导入文件夹",
      addLink: "添加链接",
      clearList: "清空列表",
      linkDialogTitle: "添加视频链接",
      linkDialogDescription: "请输入 HTTP/HTTPS 视频直链（MP4、WebM、TS 或 M3U8 等），不是视频网站页面地址。资源需允许跨域访问。",
      linkPlaceholder: "https://example.com/video.mp4、.m3u8 或 .mpd",
      linkInputLabel: "视频地址",
      confirm: "确认添加",
      cancel: "取消",
      clearConfirmTitle: "确认清空播放列表？",
      clearConfirmDescription: "此操作将移除所有已添加的视频资源，且本地文件的临时链接会被释放。",
    },
    playback: {
      pip: "画中画", exitPip: "退出画中画", snapshot: "截取当前画面",
      noSelection: "当前未选择视频",
      tsUnsupported: "未检测到 MediaSource 支持，无法播放 TS 格式。",
      speedLabel: "倍速",
      play: "播放",
      pause: "暂停",
    },
    playerSurface: {
      heroTitle: "拖入视频，马上播放",
      heroBody: "支持 MP4、WebM、MOV、TS 和 M3U8 在线流，导入文件夹会按集数自动排序。视频不会离开你的电脑。",
      heroAction: "选择视频文件",
      heroDrop: "也可以把文件或整个文件夹拖到这里",
      resumeFolder: "继续播放「{name}」", forgetFolder: "不再提示",
      idlePrompt: "选择或导入一个视频开始播放",
      dragOverlay: "松开鼠标以导入视频",
      tsUnsupported:
        "当前浏览器不支持直接播放 MPEG-TS 视频，请转换为 MP4/HLS 或更换支持 MediaSource 的浏览器。",
    },
    playlist: {
      title: "播放列表",
      sort: "排序整个列表", sortAsc: "名称升序（1、2、10）", sortDesc: "名称降序", sorted: "列表顺序已更新，当前播放不受影响。", moveUp: "上移", moveDown: "下移",
      removed: "已移除 {name}", undo: "撤销移除", matches: "找到 {count} 个视频。", noMatches: "没有匹配的视频，试试其他名称或路径。", clearSearch: "清除搜索", reorderHint: "清除搜索后可手动调整顺序。",
      progress: "已看到 {time}", clearHistory: "清除观看记录", clearHistoryDescription: "删除此浏览器保存的全部观看进度，不移除播放列表或偏好设置。当前播放不停止；继续观看会重新记录进度。", confirmClearHistory: "确认清除记录", cancel: "取消",
      historyCleared: "观看记录已清除。继续观看会重新记录进度。", historyFailed: "无法清除记录，请检查浏览器存储权限后重试。",
      countLabel: "{count} 个视频",
      empty: "播放列表为空，添加本地文件或在线视频即可开始。",
      localSource: "本地文件",
      remoteSource: "在线视频",
    },
    urlErrors: {
      empty: "请输入视频链接",
      protocol: "仅支持 http 或 https 协议",
      invalid: "请输入有效的视频链接",
    },
    preferences: {
      languageLabel: "语言",
      themeLabel: "主题",
      themeToggle: {
        toDark: "切换到夜间模式",
        toLight: "切换到日间模式",
      },
      languageToggle: {
        toZh: "切换为中文",
        toEn: "Switch to English",
      },
      languageOptions: {
        zh: "中文",
        en: "英文",
      },
    },
  },
  en: {
    tools: {
      convert: "Convert to MP4 and play",
      convertHint: "Your browser can't play this file's format or codec. You can convert it to MP4 on this device; nothing is uploaded. The first conversion downloads a 32 MB engine.",
      loadingEngine: "Downloading the conversion engine (32 MB, one time only)",
      converting: "Converting {name}", slowNote: "This video has to be re-encoded, which takes a while. Keep this page open.",
      convertDone: "Converted to {name}. Now playing.", subtitleExtracted: "Its embedded subtitles are loaded too.",
      convertFailed: "Conversion failed. The file may be damaged or use a codec the engine doesn't support.",
      download: "Download MP4", dismiss: "Dismiss", cancel: "Cancel", cancelled: "Cancelled.",
      busy: "Another task is running. Wait for it to finish or cancel it first.",
      exportClip: "Export A–B clip", exporting: "Exporting clip", clipDone: "Exported clip {name}",
      clipFailed: "Couldn't export the clip. Try again.", localOnly: "Local videos only",
      clipHint: "Saves an MP4, usually within seconds. The start snaps to the keyframe just before A.",
      transcribing: "Recognizing speech and writing subtitles",
      generateSubtitles: "Generate subtitles with AI", speechLanguage: "Spoken language",
      languages: { auto: "Detect automatically", zh: "Chinese", en: "English", ja: "Japanese", ko: "Korean", fr: "French", de: "German", es: "Spanish", ru: "Russian", pt: "Portuguese", it: "Italian" },
      aiHint: "Speech is recognized on this device with Whisper; audio is never uploaded. The first run downloads an 80 MB model from Hugging Face. Browsers with WebGPU, such as recent Chrome and Edge, are much faster.",
      extractingAudio: "Extracting audio", downloadingModel: "Loading the speech model (80 MB download the first time)",
      subtitlesGenerated: "Generated and loaded {count} subtitle lines.", noSpeech: "No speech was recognized.",
      transcribeFailed: "Couldn't generate subtitles. Try another browser or try again later.", noAudio: "This video has no audio track.",
      translateSubtitles: "Translate subtitles", translateTo: "Translate into", translationMode: "Subtitle display", modeTranslated: "Translation only", modeBilingual: "Bilingual",
      translateHint: "Translated on this device; subtitles are never uploaded. Recent desktop Chrome uses its built-in translator. Other browsers download a 110 MB translation model from Hugging Face on first use, and some languages need two.",
      translateNeedsSubtitle: "Import or generate subtitles first, then translate them.",
      downloadingTranslator: "Downloading the translation model (one time only)", translating: "Translating subtitles",
      translated: "Translated and loaded {count} subtitle lines.", translateFailed: "Couldn't translate the subtitles. Try again later.",
      unsupportedPair: "This browser can't translate between these two languages yet. The built-in translator in recent desktop Chrome supports more languages.", unknownSource: "Couldn't tell which language the subtitles are in, so they can't be translated.", sameLanguage: "The subtitles are already in {lang}.",
      downloadSubtitles: "Download subtitles",
      tooLarge: "This file is over 2 GB and may not fit in browser memory, so conversion could fail.",
    },
    study: {
      title: "Subtitles, segment loop & tools", importSubtitle: "Import subtitles", reading: "Reading…", showSubtitle: "Show subtitles", hideSubtitle: "Hide subtitles", removeSubtitle: "Remove subtitles",
      invalid: "Invalid subtitles. Choose a UTF-8 SRT or VTT file with valid cue timings.", tooLarge: "Subtitle files must be 2 MB or smaller.", readFailed: "Unable to read subtitles. Please select the file again.",
      markA: "Set A", markB: "Set B", pauseLoop: "Pause segment loop", resumeLoop: "Enable segment loop", clearLoop: "Clear segment",
      invalidB: "B must be at least 0.5 seconds after A.", hint: "Setting B loops A–B. Switching videos clears subtitles and the segment. Subtitles stay on this device.",
      shortcuts: "Shortcuts: Space/K play/pause · ←/→ seek 5s · ↑/↓ volume · M mute · F fullscreen · P picture in picture · S save frame · [ set A · ] set B · \u005c clear segment. Focused inputs and native video controls keep their own keyboard behavior.",
      fullscreenError: "Fullscreen is unavailable. Try the video's fullscreen control.",
    },
    feedback: {
      loading: "Loading video…", buffering: "Buffering…", unsupported: "This media cannot be played or accessed. Check the codec and resource URL.",
      network: "Unable to load video. Check your connection and resource URL.", decode: "Decoding failed. The file may be damaged or use an unsupported codec.", protected: "This video is DRM-protected and can't be played in a web player. Watch it in the official app or site.", unknown: "Playback failed. Retry or choose another video.", retry: "Retry",
      importing: "Reading folder…", imported: "Imported {added}; skipped {skipped} (duplicate or non-video); failed to read {failed}.",
      previous: "Previous", next: "Next", remove: "Remove", search: "Search videos or paths", repeat: "Repeat mode", repeatOff: "In order", repeatAll: "Repeat all", repeatOne: "Repeat one",
      localHint: "Reselect local files to resume progress. Online playlists are saved in this browser.",
      copyLink: "Copy playback link", linkCopied: "Link copied. Opening it plays this video.", copyFailed: "Unable to copy automatically. Copy this link: {link}", launchInvalid: "The opened link is invalid. Only HTTP/HTTPS video URLs are supported.",
      folderDenied: "Folder access wasn't granted. Choose Import Folder to select it again.", subtitlesMatched: "Loaded matching subtitles for {count} videos.", snapshotSaved: "Saved frame {name}", snapshotBlocked: "Can't capture this frame: the video's server doesn't allow reading its pixels (no CORS). Local videos are unaffected.", snapshotUnavailable: "The picture hasn't loaded yet. Try again in a moment.", pipFailed: "Picture in picture is unavailable right now. Start playback and try again.",
    },
    app: {
      title: "Online Video Player",
      subtitle:
        "No app to install. Play local videos, direct MP4 links and M3U8 streams right in your browser.",
      privacy: "Local videos play entirely in your browser and are never uploaded to any server.",
      controlPanelTitle: "Media Console",
    },
    toolbar: {
      openVideo: "Open Videos",
      importFolder: "Import Folder",
      addLink: "Add Link",
      clearList: "Clear Playlist",
      linkDialogTitle: "Add Video Link",
      linkDialogDescription: "Enter a direct HTTP/HTTPS media URL (MP4, WebM, TS, M3U8, etc.), not a video website page. The server must allow cross-origin access.",
      linkPlaceholder: "https://example.com/video.mp4, .m3u8 or .mpd",
      linkInputLabel: "Video URL",
      confirm: "Add",
      cancel: "Cancel",
      clearConfirmTitle: "Clear the playlist?",
      clearConfirmDescription:
        "This will remove all videos you added and revoke any temporary links created for local files.",
    },
    playback: {
      pip: "Picture in picture", exitPip: "Exit picture in picture", snapshot: "Save current frame",
      noSelection: "No video selected",
      tsUnsupported: "MediaSource is not available, TS format cannot be played.",
      speedLabel: "Speed",
      play: "Play",
      pause: "Pause",
    },
    playerSurface: {
      heroTitle: "Drop in a video to start watching",
      heroBody: "Plays MP4, WebM, MOV, TS and M3U8 streams. Imported folders are sorted by episode. Your videos never leave this computer.",
      heroAction: "Choose video files",
      heroDrop: "Or drag files or a whole folder here",
      resumeFolder: "Continue “{name}”", forgetFolder: "Don't show again",
      idlePrompt: "Choose or import a video to start playback",
      dragOverlay: "Drop to import videos",
      tsUnsupported:
        "Your browser cannot play MPEG-TS directly. Convert to MP4/HLS or switch to a MediaSource-capable browser.",
    },
    playlist: {
      title: "Playlist",
      sort: "Sort entire playlist", sortAsc: "Name ascending (1, 2, 10)", sortDesc: "Name descending", sorted: "Playlist reordered. Current playback is unchanged.", moveUp: "Move up", moveDown: "Move down",
      removed: "Removed {name}", undo: "Undo removal", matches: "{count} matching videos.", noMatches: "No matching videos. Try another name or path.", clearSearch: "Clear search", reorderHint: "Clear search to reorder manually.",
      progress: "Watched to {time}", clearHistory: "Clear watch history", clearHistoryDescription: "Delete all saved playback positions in this browser, keeping the playlist and preferences. Playback continues; further viewing records new progress.", confirmClearHistory: "Confirm clear history", cancel: "Cancel",
      historyCleared: "Watch history cleared. Further viewing will save new progress.", historyFailed: "Unable to clear history. Check browser storage permissions and retry.",
      countLabel: "{count} videos",
      empty: "The playlist is empty. Import local files or add online videos to begin.",
      localSource: "Local file",
      remoteSource: "Online video",
    },
    urlErrors: {
      empty: "Enter a video link",
      protocol: "Only HTTP or HTTPS sources are supported",
      invalid: "Enter a valid video link",
    },
    preferences: {
      languageLabel: "Language",
      themeLabel: "Theme",
      themeToggle: {
        toDark: "Switch to dark mode",
        toLight: "Switch to light mode",
      },
      languageToggle: {
        toZh: "Switch to Chinese",
        toEn: "切换为英文",
      },
      languageOptions: {
        zh: "Chinese",
        en: "English",
      },
    },
  },
}

export function getMessages(language: Language): VideoPlayerMessages {
  return translations[language]
}
