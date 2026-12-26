# Berkontribusi / Contributing

Terima kasih sudah mau membantu! Proyek ini kecil dan sengaja sederhana:
tanpa build step, tanpa dependensi, semua file datar di root repo.

## Cara berkontribusi

1. Fork repo ini, buat branch untuk perubahanmu.
2. Buat perubahan sekecil dan sejelas mungkin — satu fitur/perbaikan per
   pull request.
3. Kalau mengubah `video-math.js`, tambahkan/perbarui test di
   `video-math.test.mjs` dan pastikan lulus:

   ```bash
   node --test
   ```

4. Uji manual di browser: buka `index.html` (atau lewat server statis
   lokal), coba pilih video, ambil thumbnail, dan ekspor potongan pendek.
5. Buka pull request dengan penjelasan singkat: apa yang berubah dan
   kenapa. Bahasa Indonesia atau Inggris sama-sama boleh.

## Pedoman

- **Privasi dulu:** jangan tambahkan unggahan file, analitik, pelacakan,
  atau permintaan jaringan apa pun. Semua harus tetap lokal di browser.
- **Tanpa dependensi/CDN** kecuali ada alasan kuat yang dibahas di issue
  terlebih dahulu.
- UI berbahasa Indonesia; teks status harus jelas untuk pengguna awam.
- Fitur ekspor harus punya pesan fallback yang jujur bila browser tidak
  mendukungnya — jangan gagal diam-diam.

## Melaporkan bug

Buka issue berisi: browser + versi, sistem operasi, format/ukuran video,
langkah reproduksi, dan pesan error yang muncul (kalau ada). Jangan unggah
video pribadi; cukup deskripsikan saja.

---

Thanks for helping! Keep changes small, keep everything local in the
browser, add tests for `video-math.js` changes, and run `node --test`
before opening a pull request. Indonesian or English are both welcome.
