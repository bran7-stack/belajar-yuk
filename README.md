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
- **Narasi suara bahasa Indonesia** dan efek suara
  - Rekaman neural Indonesia yang dibundel, dua pilihan suara (perempuan/laki-laki)
  - Suara hewan memakai rekaman asli, tetap jalan offline
  - Text-to-Speech perangkat hanya dipakai sebagai cadangan
- **Kuis "Tebak"** — pilih jawaban benar, kumpulkan bintang
- **Memory** — cari pasangan kartu (tema hewan/huruf/angka, 4×4 atau 4×5)
- **Puzzle** — tukar potongan gambar 3×3
- **Stiker dan bintang** — progres tersimpan otomatis di perangkat
- **Menu orang tua** — tahan tombol "Orang tua" 2 detik untuk mute suara atau reset progres
- **PWA** — install ke layar utama, jalan offline, tanpa iklan dan tanpa tautan keluar
- **APK Android** — dibungkus dengan Capacitor, package `com.kkninstiki.belajaryuk`

## Menjalankan

```bash
npm install
npm run dev       # server pengembangan
npm run build     # build produksi (dist/)
npm run preview   # pratinjau hasil build
npm run icons     # generate ulang ikon PWA dari public/icon.svg
npm run voice     # buat manifest narasi dari teks aplikasi
npm run voice:generate  # render MP3 narasi (butuh edge-tts + internet)
npm run animals   # unduh ulang rekaman hewan dari Wikimedia Commons
npm run check:audio     # cek semua klip ada dan tidak hening
npm run check:playback  # buka app di Chrome headless dan pastikan audio benar-benar diputar
npm run build:android   # build web tanpa service worker (untuk APK)
npm run android:sync    # build + salin aset ke proyek Android
npm run android:apk     # build APK rilis (langkah manual)
npm run android:release # build + salin APK rilis ke dist-apk/
npm run android:debug   # build + salin APK debug ke dist-apk/
npm run android:icons   # generate ikon & splash Android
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
scripts/         generator ikon web & Android
android/         proyek Android (Capacitor)
capacitor.config.ts
```

Menambah konten cukup dengan menyunting file di `src/data/`. Semua layar akan
mengikuti jumlah item secara otomatis.

## Suara

Narasi memakai rekaman MP3 yang dibundel di `public/audio/voice/`, jadi tetap
jalan tanpa internet. Ada dua pilihan suara di menu orang tua: perempuan dan
laki-laki. Klip dibuat dengan voice neural Indonesia (`id-ID-GadisNeural` dan
`id-ID-ArdiNeural`) lewat `npm run voice:generate`. Ejaan huruf ditulis fonetik
Indonesia (`be`, `ce`, `eks`) supaya tidak dibaca bahasa Inggris.

Suara hewan adalah rekaman asli dari Wikimedia Commons di
`public/audio/animals/`. Daftar pembuat dan lisensi ada di
`public/audio/animals/LICENSE.md`. Efek suara tetap dibuat langsung dengan Web
Audio API.

Text-to-Speech perangkat hanya dipakai sebagai cadangan bila berkas narasi tidak
ada. Generator narasi butuh sekali:

```bash
pip install edge-tts imageio-ffmpeg
```

## Teknologi

React 19, TypeScript, Vite, Tailwind CSS v4, React Router (HashRouter),
Framer Motion, vite-plugin-pwa, dan Fredoka (font lokal).

## Versi Android (APK)

Proyek Android dibuat dengan Capacitor dan sudah siap dibangun menjadi APK.

Prasyarat:

- Node.js 22+ (dibutuhkan Capacitor 8)
- JDK 21 (Android Gradle Plugin belum mendukung JDK 25)
- Android SDK Platform 36 + Build-Tools 36
- Variabel `JAVA_HOME` dan `ANDROID_HOME` diarahkan ke instalasi masing-masing

Build:

Cara termudah (Windows, otomatis mencari JDK 21 & Android SDK):

```bash
npm install
npm run android:release   # APK rilis bertanda tangan
npm run android:debug     # APK debug untuk uji coba
```

Hasil disalin ke `dist-apk/Belajar-Yuk-1.0.0-release.apk` (atau `-debug`).

Build manual:

```bash
npm run android:sync
cd android
./gradlew assembleRelease     # Windows: .\gradlew.bat assembleRelease
```

Lokasi asli APK:

- Rilis: `android/app/build/outputs/apk/release/app-release.apk`
- Debug: `android/app/build/outputs/apk/debug/app-debug.apk`

### Tanda tangan

Kunci rilis berada di `android/keystore/belajar-yuk-release.jks` dan password
dibaca dari `android/keystore.properties`. Keduanya **tidak masuk Git** (lihat
`.gitignore`). Simpan keystore dan password di tempat aman: tanpa keduanya,
versi baru tidak bisa dipasang menimpa APK lama.

Untuk mesin lain, buat `android/keystore.properties`:

```properties
storeFile=../keystore/belajar-yuk-release.jks
storePassword=...
keyAlias=belajaryuk
keyPassword=...
```

### Catatan teknis Android

- Build Android memakai `vite build --mode android`, sehingga service worker PWA
  tidak disertakan. Ini mencegah cache lama setelah aplikasi diperbarui.
- Narasi memakai TTS native; plugin menyertakan `<queries>` untuk
  `android.intent.action.TTS_SERVICE` (wajib di Android 11+).
- Ikon adaptif, ikon legacy, dan splash dibuat oleh `npm run android:icons`.
- Semua aset dibundel di APK, jadi aplikasi berjalan tanpa internet.

## Versi

1.0.0 — versi web/PWA dan APK Android pertama.

## Hak Cipta

© KKN INSTIKI 2026 - Desa Kelusa.

Aplikasi ini dibuat untuk membantu pembelajaran anak TK. Silakan gunakan dan
kembangkan dengan tetap mencantumkan hak cipta di atas.
