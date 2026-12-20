# SMART TEACHER

Integrated Teaching Administration & Learning Platform — aplikasi administrasi pembelajaran pribadi untuk guru SD.

**Status: Tahap 1–4** (UI/UX, dashboard, database, API, pengaturan, arsip, Generator RPM dan Generator LKM dengan bantuan AI, cetak, dan PDF ke Drive).
Media, asesmen, jurnal, dan laporan menyusul pada Tahap 5–7.

## Arsitektur
- Frontend: HTML, CSS, JavaScript vanilla — folder ini (di-host di GitHub Pages).
- Backend: Google Apps Script sebagai REST API (kode di folder terpisah `smart-teacher-gas`, tidak ikut repositori ini).
- Database: Google Sheets. Dokumen: Google Drive.
- Tidak ada API key atau rahasia di frontend.

## Pemasangan
1. Pasang backend dan dapatkan URL Web App (`.../exec`) — lihat `PANDUAN-INSTALASI.md`.
2. Buka `js/config.js`, isi `GAS_URL`.
3. Push folder ini ke GitHub dan aktifkan GitHub Pages.
