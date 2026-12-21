# Panduan Pembaruan ke Tahap 8 (Pengujian dan Penyempurnaan)

**Backend tidak berubah.** Tidak ada file Apps Script yang perlu diganti dan tidak perlu membuat Versi baru. Yang berubah hanya frontend.

## Frontend
Folder kerja tetap **`smart-teacher`**: folder yang di dalamnya langsung terlihat `index.html`, `css`, dan `js`. Itu juga folder tempat Anda menjalankan perintah git.

1. Ekstrak `smart-teacher-tahap-8.zip`, lalu salin isinya menimpa folder `smart-teacher` Anda.
2. **Periksa `js/config.js`**: `GAS_URL` harus tetap berisi URL `/exec` milik Anda. Bila tertimpa tulisan `GANTI_DENGAN_URL...`, isi kembali.
3. Dari folder `smart-teacher`:
```
git add .
git commit -m "Tahap 8: pengujian dan penyempurnaan"
git push
```
4. Tunggu 1–2 menit, lalu tekan **Ctrl+Shift+R** di browser.

File yang berubah: `css/dashboard.css`, `css/forms.css`, `js/settings.js`, `README.md`, `PANDUAN-INSTALASI.md` (kini mencakup semua tahap), dan berkas baru `PANDUAN-PENGGUNAAN.md`. Panduan tahap lama (`PANDUAN-TAHAP-3.md` sampai `-7.md`) sudah tidak diperlukan dan boleh dihapus dari repositori.

## Yang diperbaiki
- Pada layar sempit, judul RPM yang panjang pada pilihan "Susun dari RPM" membuat halaman editor LKM, media, asesmen, dan jurnal bergeser ke samping. Sudah diperbaiki.
- Pada Dashboard, kalender dapat terdorong keluar layar bila judul dokumen terbaru panjang. Sudah diperbaiki.
- Tombol "Bantu susun refleksi dan tindak lanjut" terpotong pada layar 320 px. Sudah diperbaiki.
- Teks pada Pengaturan yang menyebut "Fitur AI aktif mulai Tahap 3" sudah diganti.

## Daftar periksa di perangkat Anda (hal yang belum dapat saya uji)
Saya menguji dengan backend tiruan, jadi mohon coba hal berikut di perangkat Anda dan laporkan bila ada pesan galat:
1. **`ujiSistem`** di editor Apps Script: semua baris LULUS.
2. **Data nyata di Sheets:** buat satu RPM, tutup browser, buka lagi, dan pastikan datanya ada di spreadsheet.
3. **AI nyata:** pasang `AI_API_KEY`, pilih penyedia dan model, lalu coba satu tombol AI di tiap generator. Bila AI menolak, pesan galat akan tampil; kirim pesannya.
4. **PDF dari Google:** Unduh PDF untuk satu LKM, satu asesmen (soal dan kunci), satu jurnal, dan satu laporan. Periksa file di folder `SMART TEACHER` di Drive.
5. **HP sungguhan:** buka situs di HP, buat jurnal singkat, dan coba Cetak.
6. **Ganti kode akses** di Pengaturan, lalu keluar dan masuk lagi.

## Hasil pengujian saya (backend tiruan, Chromium)
- Logika backend di Node: seluruh uji lulus (21, 30, 10, 11, dan 22 uji).
- Alur lengkap semua tahap: 143 pemeriksaan lulus.
- Sapuan 21 halaman pada lebar 1280, 768, 375, dan 320 px: tanpa geser samping dan tanpa galat JS (87 pemeriksaan), serta semua tombol dan kolom memiliki nama aksesibel.
- Ketahanan (8 pemeriksaan): data berisi tag berbahaya tidak dieksekusi di 15 halaman maupun di dokumen cetak; sesi habis kembali ke layar masuk dan membersihkan layar; jaringan putus dan balasan bukan JSON menampilkan pesan.
