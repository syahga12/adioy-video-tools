# ADIOY Video Tools

[Bahasa Indonesia](README.md) · **English**

Trim a video, crop it to a new aspect ratio, save PNG thumbnails, or add
a text watermark. Your browser reads the video locally. There are no
uploads, accounts, analytics, external dependencies or CDN scripts.

## Run locally

Open `index.html` in your browser. If the controls do not respond, your
browser may be blocking JavaScript modules on `file://` pages. From the
project directory, start a local server instead:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open <http://127.0.0.1:8000/>. No build step is needed.

## Try it with a short clip

The controls are in Indonesian. Here's how to trim a five-second clip
from a video that's at least ten seconds long:

1. Click **Pilih video dari perangkat** or drop the file onto the page.
   Preview it using the browser's player. The page shows the duration,
   resolution and file size.
2. Enter `5` in **Mulai (detik)** and `10` in **Selesai (detik)**.
   To set either time from the player, pause and click **Sekarang** next
   to that field.
3. Keep **Asli** for the original aspect ratio or choose a center crop:
   9:16, 1:1, 16:9 or 4:5. For a smaller file, cap the height at 720p or
   480p and choose a lower bitrate. Optional watermark text is drawn in
   the bottom-right corner of the exported frames.
4. Click **Ekspor potongan** and keep the tab active. The app starts a
   WebM download when recording finishes. Use **Unduh hasil** to download
   it again or **Batalkan** to cancel a recording in progress.

For a **PNG thumbnail**, pause the preview and click **Ambil di posisi sekarang**. Alternatively, **Ambil 25% / 50% / 75%** saves frames from
three points in the video. If only one file downloads, check whether the
browser allows multiple downloads for the page.

## Browser support and limits

- Input support depends on what your browser can play, typically MP4
  with H.264 or WebM. Export is **WebM, not MP4**. The app tries VP9
  and VP8 with Opus, then the browser's default WebM configuration.
- Export uses `canvas.captureStream` and `MediaRecorder`. If export is
  unavailable, try a recent Chrome, Edge or Firefox on desktop or
  Android. Safari support is limited.
- Recording happens in **real time**. A 30-second clip takes about
  30 seconds. Don't close the tab or switch away during export.
- The app uses Web Audio to capture sound when available. If it cannot
  get an audio track, it exports a silent clip and says so in the status.

## Development

| File | Purpose |
| --- | --- |
| `index.html` | Page and controls |
| `style.css` | Layout and styles |
| `app.js` | Preview, thumbnails and export |
| `video-math.js` | Time formatting, trim bounds, crop and dimensions |
| `video-math.test.mjs` | Tests for the calculation helpers |

Run the tests from the project directory with Node.js:

```sh
node --test
```

## Roadmap

Planned, not currently available: MP4 export once browser support
for WebCodecs and muxing is sufficient, joining clips, MP3/WAV audio
extraction, burning in SRT subtitles, and an English interface.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Please keep all processing local.
Pull request descriptions can be in Indonesian or English.

## License

[MIT](LICENSE) © 2026 syahga12 / ADIOY TECH
