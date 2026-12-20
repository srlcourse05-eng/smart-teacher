# Panduan Pembaruan ke Tahap 6 (Jurnal Pembelajaran)

Kerjakan **backend dulu**, baru frontend. Tidak ada sheet baru dan tidak ada izin Google baru.

## A. Backend (Apps Script, proyek `smart-teacher-gas`)
1. **Ganti isi** 3 file dengan versi baru: `AI` (tempel `AI.gs`), `Code` (tempel `Code.gs`), dan `Database` (tempel `Database.gs`).
   File `Drive`, `PDF`, dan `Utils` **tidak berubah**.
   > Perubahan di `Database` hanya satu: fungsi `ringkas_` kini ikut mengirim `materi`, `hadir`, dan `tidak_hadir` (dipakai rekap jurnal). Bila Anda pernah mengubah file `Database` sendiri, cukup tambahkan tiga isian itu ke fungsi `ringkas_` daripada menimpa seluruh file.
2. (Disarankan) Tambah 3 uji baru: di file `Database`, cari baris `uji('Bersihkan data uji', function () {`, lalu tempel isi `Tambahan-ujiSistem-Tahap6.txt` **tepat di atas baris itu**.
3. Jalankan fungsi **`ujiSistem`**. Semua baris harus **LULUS**.
4. **Deploy → Kelola deployment → ikon pensil → Versi: Versi baru → Deploy.** URL `/exec` tidak berubah.

## B. Frontend
Folder kerja Anda tetap **`smart-teacher`** — folder yang di dalamnya langsung terlihat `index.html`, `css`, dan `js`. Itu juga folder tempat Anda menjalankan perintah git.

1. Ekstrak `smart-teacher-tahap-6.zip`, lalu salin isinya menimpa folder `smart-teacher` Anda.
2. **Periksa `js/config.js`**: `GAS_URL` harus tetap berisi URL `/exec` milik Anda. Bila tertimpa tulisan `GANTI_DENGAN_URL...`, isi kembali.
3. Dari folder `smart-teacher`:
```
git add .
git commit -m "Tahap 6: Jurnal Pembelajaran"
git push
```
4. Tunggu 1–2 menit, lalu tekan **Ctrl+Shift+R** di browser.

File frontend yang berubah: `js/jurnal.js` (isi lengkap), `js/rpm.js`, `js/modul.js`, `js/dashboard.js`, `README.md`.

## C. Uji
1. **Generator RPM** → buka RPM → tombol **Buat Jurnal**. Identitas, tujuan, dan **rencana kegiatan** terisi dari RPM.
2. Tanggal terisi hari ini (menurut server). Ubah bila perlu.
3. Tulis **kegiatan yang dilaksanakan**, **jumlah murid hadir/tidak hadir**, kendala, dan hasil pengamatan dengan kata-kata Anda sendiri.
4. Coba **Rapikan catatan saya**, lalu **Bantu susun refleksi dan tindak lanjut**. Periksa hasilnya, ubah sesuai kenyataan.
5. Tandai **dokumen terkait** (LKM, media, asesmen turunan RPM yang sama).
6. **Simpan** → **Pratinjau** → **Cetak** → **Unduh PDF** (masuk folder `SMART TEACHER/JURNAL` di Drive).
7. Di daftar jurnal: coba filter **tanggal, kelas, mata pelajaran, status**, pencarian, lalu **Cetak rekap bulan ini**.

## Cara kerja singkat
- Jurnal dapat dibuat dari RPM atau manual. Mengubah jurnal **tidak pernah mengubah RPM**.
- **AI hanya merapikan tulisan Anda.** Bagian yang masih kosong tidak diisi AI, dan AI tidak pernah mengisi kehadiran. Tombol AI menolak bekerja bila Anda belum menulis catatan apa pun. Refleksi dari AI hanya draf yang bersumber dari catatan Anda.
- Persentase kehadiran dihitung dari angka yang Anda isi (hadir ÷ hadir + tidak hadir). Rekap bulanan hanya menghitung jurnal yang kehadirannya terisi.
- Jurnal **Final** wajib memuat kegiatan yang dilaksanakan, jumlah hadir dan tidak hadir, tahun pelajaran, dan semester, serta tidak boleh bertanggal setelah hari ini. Jurnal **Draft** boleh bertanggal ke depan (untuk rencana).
- Tombol **Gandakan** berguna untuk pertemuan serupa; ingat mengganti tanggal dan kehadiran.
- Rekap bulanan memakai 500 jurnal terakhir yang diperbarui. Rekap lintas bulan, semester, dan PDF-nya menyusul di Tahap 7 (Laporan).

## Yang belum teruji
Pengujian saya memakai backend tiruan di Chromium. Google Sheets, Drive, penyedia AI asli, dan konversi PDF oleh Google belum teruji; mohon dicoba dan laporkan bila ada pesan galat. Hasil **Unduh PDF** dari Google bisa sedikit berbeda dari pratinjau; bila kurang rapi, pakai **Cetak → Simpan sebagai PDF**.
