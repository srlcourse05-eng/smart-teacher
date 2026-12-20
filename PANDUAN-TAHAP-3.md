# Panduan Pembaruan ke Tahap 3 (Generator RPM)

Kerjakan **backend dulu**, baru frontend.

## A. Backend (Apps Script)
1. Buka proyek `smart-teacher-gas` yang sudah ada.
2. **Ganti isi** `Code`, `Database`, `Drive` dengan versi baru.
3. Tambah 2 file baru: **+ → Skrip** bernama `AI` (tempel `AI.gs`) dan `PDF` (tempel `PDF.gs`). Total sekarang 6 file.
4. Jalankan fungsi **`ujiSistem`**. Google akan meminta izin baru (menghubungkan ke layanan eksternal) → izinkan. Semua baris harus **LULUS** (kini ada 2 uji tambahan).
5. **Deploy → Kelola deployment → ikon pensil → Versi: Versi baru → Deploy.** URL `/exec` tidak berubah.

## B. Menyalakan AI
1. Di Apps Script: **Setelan Proyek → Properti skrip → Tambah properti** → nama `AI_API_KEY`, nilai: kunci API dari penyedia pilihan Anda. Jangan menempelkannya di tempat lain.
2. Di aplikasi: **Pengaturan → Pengaturan AI** → pilih penyedia dan isi **nama model** persis seperti di dokumentasi penyedia → Simpan. (Nama model sengaja tidak ditetapkan di kode agar tidak kedaluwarsa.)
3. Di editor Apps Script jalankan **`ujiAi`**. Log harus menampilkan "AI terhubung". Bila gagal, pesannya menyebut penyebabnya (kunci salah, model salah, dsb.).

AI dipakai setiap kali Anda menekan tombol; ada pembatasan 10 permintaan per menit. Biaya mengikuti tarif penyedia AI Anda.

## C. Frontend
Ganti file `css/`, `js/`, `index.html` dengan isi ZIP terbaru, **pertahankan `GAS_URL` di `js/config.js`** (isi kembali bila tertimpa). Lalu dari folder `smart-teacher`:
```
git add .
git commit -m "Tahap 3: Generator RPM"
git push
```
Tekan **Ctrl+Shift+R** di browser.

## D. Uji
1. Menu **Generator RPM → Buat RPM baru**. Isi mata pelajaran, kelas, materi.
2. Tekan **Bantu susun TP dengan AI**, lalu **Susun draf rancangan dengan AI**. Periksa isinya, ubah sesuai kelas Anda, **Simpan**.
3. **Pratinjau**, **Cetak** (pilih "Simpan sebagai PDF" bila ingin), dan **Unduh PDF** (file juga masuk folder `SMART TEACHER/RPM` di Drive).
4. Kembali ke daftar RPM: coba **Edit**, **Gandakan**, **Hapus**.

## Catatan
- Cetak dari browser mengikuti A4 dengan tepat. PDF dari **Unduh PDF** dibuat oleh Google dan tata letaknya bisa sedikit berbeda (jarak/ukuran halaman); bila kurang rapi, gunakan Cetak → Simpan sebagai PDF.
- CP dari AI hanya usulan. Cocokkan dengan dokumen CP resmi sebelum Final.
- Dokumen Final wajib memiliki CP, TP, tahun pelajaran, semester, dan langkah inti.
