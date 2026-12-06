# Synthetic media fixtures

These small, silent blue videos were generated locally using FFmpeg; they contain no third-party content.

```sh
ffmpeg -f lavfi -i color=c=blue:s=320x180:r=15 -t 12 -c:v libx264 -pix_fmt yuv420p -movflags +faststart sample.mp4
ffmpeg -i sample.mp4 -c copy -f mpegts sample.ts
# Conversion fixtures: MPEG-4 Part 2 video browsers can't decode, with AC3/MP3 audio and an SRT track (MKV)
printf '1\n00:00:00,500 --> 00:00:10,000\nEmbedded subtitle\n' > embedded.srt
ffmpeg -i sample.mp4 -f lavfi -t 12 -i sine=frequency=440:sample_rate=48000 -i embedded.srt -map 0:v -map 1:a -map 2:s -c:v mpeg4 -q:v 25 -c:a ac3 -b:a 32k -c:s srt sample.mkv
ffmpeg -i sample.mp4 -f lavfi -t 12 -i sine=frequency=440:sample_rate=22050 -map 0:v -map 1:a -c:v mpeg4 -q:v 25 -c:a libmp3lame -b:a 32k sample.avi
```

The DASH fixture is the same video re-encoded with a keyframe every 4 seconds and split into three segments:

```sh
mkdir -p dash && ffmpeg -i sample.mp4 -c:v libx264 -g 60 -keyint_min 60 -sc_threshold 0 -pix_fmt yuv420p -f dash -seg_duration 4 -use_template 1 -use_timeline 0 -init_seg_name init.m4s -media_seg_name 'chunk-$Number$.m4s' dash/manifest.mpd
```
