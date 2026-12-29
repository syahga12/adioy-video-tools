# ADIOY Video Tools

**Bahasa Indonesia** · [English](README.en.md)

Alat video sederhana yang berjalan **sepenuhnya di browser**: potong video,
ubah rasio aspek, ambil thumbnail, dan tambahkan watermark teks — tanpa
mengunggah file ke server mana pun.

> **English summary:** A small, dependency-free, client-side video tool.
> Trim a clip, center-crop to 9:16 / 1:1 / 16:9 / 4:5, capture PNG
> thumbnails, burn in a text watermark, and export WebM — all locally in
> your browser. Your file never leaves your device.

## Fitur

- Pilih file video atau tarik & letakkan (drag-and-drop), pratinjau dengan
  kontrol bawaan browser, info durasi/resolusi/ukuran file.
- Thumbnail PNG di posisi sekarang, atau sekaligus di 25% / 50% / 75%.
- Potong (trim) berdasarkan detik mulai dan selesai.
- Rasio aspek: asli, 9:16, 1:1, 16:9, 4:5 (potong tengah / center-crop).
- Watermark teks opsional di kanan bawah, terbakar ke hasil ekspor.
- Tinggi maksimum 720p/480p dan pilihan bitrate untuk file lebih kecil.
- Ekspor WebM termasuk audio bila browser mengizinkan.
- Tanpa dependensi, tanpa CDN, tanpa pelacakan.

## Privasi

Semua pemrosesan terjadi di perangkat kamu. File video dibaca lokal oleh
browser dan tidak pernah dikirim ke server. Tidak ada akun, tidak ada
analitik.

## Cara menjalankan

Cara paling gampang: buka `index.html` di browser.

Catatan: `app.js` adalah module script (`type="module"`). Sebagian browser
memblokir module dari file lokal (`file://`). Kalau halaman tidak bereaksi,
jalankan server statis kecil dari folder ini, misalnya:

```bash
npx serve .
# atau
python3 -m http.server 8000
```

lalu buka alamat lokal yang ditampilkan.

## Dukungan browser & keterbatasan

- Ekspor memakai `canvas.captureStream` + `MediaRecorder`, tersedia di
  Chrome, Edge, dan Firefox versi terbaru (desktop & Android). Safari
  dukungannya terbatas; aplikasi akan menampilkan pesan jelas bila ekspor
  tidak didukung.
- Hasil ekspor selalu **WebM** (VP9/VP8 + Opus bila tersedia), bukan MP4.
- Ekspor merekam secara **real-time**: potongan 30 detik butuh ±30 detik.
  Jangan tutup atau pindah tab selama proses.
- Format video yang bisa dibuka mengikuti kemampuan browser memutarnya
  (umumnya MP4/H.264 dan WebM).
- Audio ikut terekam bila WebAudio tersedia; bila tidak, hasil ekspor
  tanpa audio dan aplikasi memberi tahu.

## Pengembangan

Logika murni (format waktu, clamp trim, crop, ukuran output) ada di
`video-math.js` dan diuji dengan test bawaan Node:

```bash
node --test
```

Struktur file datar, tanpa build step:

| File | Isi |
| --- | --- |
| `index.html` | Halaman utama |
| `style.css` | Tampilan |
| `app.js` | Logika UI & ekspor |
| `video-math.js` | Helper murni yang bisa diuji |
| `video-math.test.mjs` | Unit test |

## Roadmap

- [ ] Ekspor MP4 bila WebCodecs + muxer cukup stabil di semua browser
- [ ] Gabung (merge) beberapa klip
- [ ] Ekstrak audio ke MP3/WAV
- [ ] Subtitle manual (.srt) dibakar ke video
- [ ] Mode bahasa Inggris penuh

Ini rilis publik pertama — belum ada klaim pengguna atau unduhan. Masukan
dan kontribusi sangat diterima.

## Kontribusi

Lihat [CONTRIBUTING.md](CONTRIBUTING.md).

## Lisensi

[MIT](LICENSE) © 2026 syahga12 / ADIOY TECH
