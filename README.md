# SMART TEACHER

Integrated Teaching Administration & Learning Platform — aplikasi administrasi pembelajaran pribadi untuk guru SD.

**Status: Tahap 1–7** (UI/UX, dashboard, database, API, pengaturan, Generator RPM, LKM, Media, Asesmen, Jurnal Pembelajaran, serta Laporan Pembelajaran dan Arsip dengan cetak ulang dan tautan PDF, dengan bantuan AI, cetak, dan PDF ke Drive).
Tahap 8 (pengujian dan penyempurnaan) menyusul.

## Arsitektur
- Frontend: HTML, CSS, JavaScript vanilla — folder ini (di-host di GitHub Pages).
- Backend: Google Apps Script sebagai REST API (kode di folder terpisah `smart-teacher-gas`, tidak ikut repositori ini).
- Database: Google Sheets. Dokumen: Google Drive.
- Tidak ada API key atau rahasia di frontend.

## Pemasangan
1. Pasang backend dan dapatkan URL Web App (`.../exec`) — lihat `PANDUAN-INSTALASI.md`.
2. Buka `js/config.js`, isi `GAS_URL`.
3. Push folder ini ke GitHub dan aktifkan GitHub Pages.
