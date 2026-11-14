# Belajar Yuk! 🦉

Aplikasi belajar interaktif untuk anak TK (4–6 tahun). Anak bisa menjelajahi huruf,
angka, warna, dan hewan, mendengarkan narasi bahasa Indonesia, lalu bermain kuis,
memory, dan puzzle. Dibuat mobile-first, bisa dipasang sebagai PWA, dan berjalan
offline setelah dibuka pertama kali.

## Fitur

- **Jelajah 4 kategori**
  - Huruf A–Z dengan contoh kata dan gambar
  - Angka 1–20 dengan benda yang bisa dihitung
  - 12 warna dengan contoh benda
  - 24 hewan lengkap dengan suara dan fakta singkat
- **Narasi suara bahasa Indonesia** (Web Speech API) dan efek suara
- **Kuis "Tebak"** — pilih jawaban benar, kumpulkan bintang
- **Memory** — cari pasangan kartu (tema hewan/huruf/angka, 4×4 atau 4×5)
- **Puzzle** — tukar potongan gambar 3×3
- **Stiker dan bintang** — progres tersimpan otomatis di perangkat
- **Menu orang tua** — tahan tombol "Orang tua" 2 detik untuk mute suara atau reset progres
- **PWA** — install ke layar utama, jalan offline, tanpa iklan dan tanpa tautan keluar

## Menjalankan

```bash
npm install
npm run dev       # server pengembangan
npm run build     # build produksi (dist/)
npm run preview   # pratinjau hasil build
npm run icons     # generate ulang ikon PWA dari public/icon.svg
```

Untuk menguji PWA di perangkat, build lalu jalankan `npm run preview` dan buka
lewat alamat jaringan (HTTPS atau localhost diperlukan untuk service worker).

## Struktur

```
src/
  data/          konten huruf, angka, warna, hewan, puzzle, kategori
  lib/           audio (TTS + SFX), penyimpanan progres, logika kuis
  components/    background, header, mute, confetti, screen, gate orang tua
  pages/         beranda, kategori, detail, kuis, memory, puzzle, orang tua
public/          ikon SVG & PNG PWA
scripts/         generator ikon
```

Menambah konten cukup dengan menyunting file di `src/data/`. Semua layar akan
mengikuti jumlah item secara otomatis.

## Suara

Narasi memakai `speechSynthesis` dengan `lang="id-ID"`. Bila perangkat belum
memiliki suara bahasa Indonesia, pasang bahasa Indonesia di pengaturan
Text-to-Speech perangkat. Efek suara dan suara hewan dibuat langsung dengan
Web Audio API (tanpa file audio), sehingga tetap ringan dan offline.

## Teknologi

React 19, TypeScript, Vite, Tailwind CSS v4, React Router (HashRouter),
Framer Motion, vite-plugin-pwa, dan Fredoka (font lokal).

## Catatan APK

Versi ini adalah web/PWA. Untuk membungkus menjadi APK Android nanti:

1. Install Android Studio / Android SDK dan JDK 21.
2. Tambahkan Capacitor, lalu `npx cap add android`.
3. Set `base: "./"` di `vite.config.ts` dan gunakan `HashRouter` (sudah dipakai).
4. Build web, `npx cap sync`, lalu build APK dari Android Studio.

`HashRouter` dan seluruh aset lokal sudah disiapkan agar proses pembungkusan APK
lebih mudah.

## Versi

0.1.0 — versi web/PWA pertama.

## Hak Cipta

© KKN INSTIKI 2026 - Desa Kelusa.

Aplikasi ini dibuat untuk membantu pembelajaran anak TK. Silakan gunakan dan
kembangkan dengan tetap mencantumkan hak cipta di atas.
