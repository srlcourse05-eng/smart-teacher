# Panduan Pembaruan ke Tahap 4 (Generator LKM)

Kerjakan **backend dulu**, baru frontend. Tidak ada tabel/sheet baru dan tidak ada izin Google baru.

## A. Backend (Apps Script, proyek `smart-teacher-gas`)
1. **Ganti isi** 2 file dengan versi baru: `AI` (tempel `AI.gs`) dan `Code` (tempel `Code.gs`).
   File `Database`, `Drive`, `PDF`, dan `Utils` **tidak berubah**.
2. (Disarankan) Tambah 3 uji baru: buka file `Database`, cari baris `uji('Bersihkan data uji', function () {`, lalu tempel isi `Tambahan-ujiSistem.txt` **tepat di atas baris itu**. Baris yang diawali `//` boleh dibuang.
3. Jalankan fungsi **`ujiSistem`**. Semua baris harus **LULUS** (bila langkah 2 dikerjakan, ada 3 baris baru).
4. **Deploy → Kelola deployment → ikon pensil → Versi: Versi baru → Deploy.** URL `/exec` tidak berubah.

## B. Frontend
Folder kerja Anda tetap **`smart-teacher`** — folder yang di dalamnya langsung terlihat `index.html`, `css`, dan `js`. Itu juga folder tempat Anda menjalankan perintah git.

1. Ekstrak `smart-teacher-tahap-4.zip`, lalu salin isinya menimpa folder `smart-teacher` Anda.
2. **Periksa `js/config.js`**: `GAS_URL` harus tetap berisi URL `/exec` milik Anda. Bila tertimpa tulisan `GANTI_DENGAN_URL...`, isi kembali.
3. Dari folder `smart-teacher`:
```
git add .
git commit -m "Tahap 4: Generator LKM"
git push
```
4. Tunggu 1–2 menit, lalu tekan **Ctrl+Shift+R** di browser.

File frontend yang berubah: `js/lkm.js` (baru, isi lengkap), `js/rpm.js`, `js/app.js`, `js/modul.js`, `js/dashboard.js`, `css/forms.css`, `README.md`.

## C. Uji
1. **Generator RPM** → buka RPM yang sudah ada → tombol **Buat LKM dari RPM ini**. Mata pelajaran, kelas, materi, alokasi waktu, model, dan tujuan terisi otomatis.
2. Pilih **Jenis LKM**, atur **Jumlah pertanyaan**, lalu **Susun draf LKM dengan AI**. Periksa semua bagian, ubah sesuai kelas Anda.
3. Coba **Buat ulang pertanyaan saja**, tambah **ilustrasi**, ubah **Desain/warna**, **Ukuran huruf**, dan **Ruang jawaban**.
4. **Simpan** → **Pratinjau** → **Cetak** (pilih "Simpan sebagai PDF" bila mau) → **Unduh PDF** (file juga masuk folder `SMART TEACHER/LKM` di Drive).
5. Kembali ke daftar LKM: coba **Edit**, **Gandakan**, **Hapus**. LKM juga muncul di **Arsip Dokumen**.

## Cara kerja singkat
- LKM bisa dibuat dari RPM tersimpan, atau manual tanpa RPM. Mengubah LKM **tidak pernah mengubah RPM**. Mengganti RPM sumber meminta konfirmasi sebelum isian ditimpa.
- AI hanya menyusun draf. AI tidak menulis jawaban, nilai, atau hasil pengamatan murid; ruang jawaban selalu kosong. Hasilnya wajib Anda periksa.
- **Catatan guru (kunci jawaban)** dan **ide ilustrasi** hanya tampil di editor dan **tidak ikut dicetak** pada lembar murid.
- Dokumen Final wajib punya tujuan, petunjuk, langkah, pertanyaan atau aktivitas, tahun pelajaran, dan semester.
- Gambar ilustrasi dikecilkan otomatis (maks. sekitar 20 KB) agar muat di Google Sheets. Bila PDF ditolak karena terlalu besar, hapus ilustrasi atau gunakan Cetak → Simpan sebagai PDF.

## Perbaikan dari Tahap 3
Tombol **Bantu susun TP dengan AI**, **Susun draf rancangan dengan AI**, dan **Gandakan** pada editor RPM sebelumnya bisa gagal diam-diam setelah Anda menjawab kotak konfirmasi (misalnya saat mengganti TP yang sudah terisi). Sudah diperbaiki di `js/rpm.js`.

## Catatan
- Cetak dari browser mengikuti A4 dengan tepat. PDF dari **Unduh PDF** dibuat oleh Google dan tata letaknya bisa sedikit berbeda (garis, warna, jarak); bila kurang rapi, gunakan Cetak → Simpan sebagai PDF.
- Bila RPM sumber sebuah LKM sudah dihapus, editor LKM memberi tahu dan menautkan ulang menjadi "tanpa RPM" agar LKM tetap bisa disimpan.
