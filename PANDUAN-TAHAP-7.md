# Panduan Pembaruan ke Tahap 7 (Laporan dan Arsip)

Kerjakan **backend dulu**, baru frontend. Tidak ada sheet baru dan tidak ada izin Google baru (sheet `LAPORAN` sudah ada sejak Tahap 2).

## A. Backend (Apps Script, proyek `smart-teacher-gas`)
1. **Tambah 1 file baru**: klik **+ → Script**, beri nama **`Laporan`** (tanpa `.gs`), lalu tempel seluruh isi `Laporan.gs`.
2. **Ganti isi** 2 file dengan versi baru: `AI` (tempel `AI.gs`) dan `Code` (tempel `Code.gs`).
   File `Database`, `Drive`, `PDF`, dan `Utils` **tidak berubah**.
3. (Disarankan) Tambah 3 uji baru: di file `Database`, cari baris `uji('Bersihkan data uji', function () {`, lalu tempel isi `Tambahan-ujiSistem-Tahap7.txt` **tepat di atas baris itu**.
4. Jalankan fungsi **`ujiSistem`**. Semua baris harus **LULUS**.
5. **Deploy → Kelola deployment → ikon pensil → Versi: Versi baru → Deploy.** URL `/exec` tidak berubah.

## B. Frontend
Folder kerja Anda tetap **`smart-teacher`**: folder yang di dalamnya langsung terlihat `index.html`, `css`, dan `js`. Itu juga folder tempat Anda menjalankan perintah git.

1. Ekstrak `smart-teacher-tahap-7.zip`, lalu salin isinya menimpa folder `smart-teacher` Anda.
2. **Periksa `js/config.js`**: `GAS_URL` harus tetap berisi URL `/exec` milik Anda. Bila tertimpa tulisan `GANTI_DENGAN_URL...`, isi kembali.
3. Dari folder `smart-teacher`:
```
git add .
git commit -m "Tahap 7: Laporan dan Arsip"
git push
```
4. Tunggu 1–2 menit, lalu tekan **Ctrl+Shift+R** di browser.

File frontend yang berubah: `js/laporan.js` (isi lengkap), `js/arsip.js` (isi lengkap), `js/modul.js`, `css/forms.css`, `README.md`.

## C. Uji
1. Buka **Laporan** → **Buat laporan baru**. Semester dan tahun pelajaran terisi dari Pengaturan.
2. Isi periode (misalnya awal sampai akhir semester), kelas, atau mata pelajaran bila perlu. Kosongkan filter yang tidak dipakai.
3. Tekan **Hitung dari data tersimpan**. Muncul kartu angka, grafik batang dokumen per jenis, jurnal per bulan, per mata pelajaran, serta kendala dan tindak lanjut dari jurnal Anda.
4. Ubah satu filter: muncul tanda **hitung ulang**. Dokumen Final tidak bisa disimpan sebelum Anda menghitung ulang.
5. Tekan **Susun ringkasan dengan AI**, lalu **periksa dan ubah** kalimatnya. Atau tulis sendiri.
6. **Simpan** → **Pratinjau** → **Cetak** → **Unduh PDF** (masuk folder `SMART TEACHER/LAPORAN` di Drive).
7. Buka **Arsip**: coba chip jenis (RPM, LKM, Media, Asesmen, Jurnal, Laporan), pencarian, dan rentang tanggal. Pada tiap baris ada ikon **printer** untuk pratinjau dan cetak ulang, serta ikon **PDF** bila berkas PDF-nya pernah dibuat (terbuka di Google Drive).

## Cara kerja singkat
- **Semua angka dihitung server dari data yang tersimpan**, bukan oleh AI. AI hanya menarasikan angka itu menjadi ringkasan dan rekomendasi, dan tidak boleh menambah angka, nilai murid, atau capaian. Hasil AI hanya draf yang Anda periksa.
- Dokumen (RPM, LKM, media, asesmen) dihitung menurut **tanggal dibuat**. Jurnal dihitung menurut **tanggal pembelajaran**.
- Filter **semester** dan **tahun pelajaran** dibaca dari isi dokumen. Dokumen yang tidak memuat keduanya tidak ikut dihitung bila filter itu dipakai.
- Persentase kehadiran hanya dari jurnal yang kehadirannya terisi.
- **Aktivitas** penyusunan dokumen hanya dapat difilter menurut periode; dokumen cetak menuliskan catatan ini bila Anda memakai filter kelas, mata pelajaran, semester, atau tahun pelajaran.
- Laporan yang disimpan adalah **potret** pada saat Anda menghitung. Bila data berubah kemudian, hitung ulang lalu simpan.
- Laporan **Final** wajib memuat rekap yang dihitung sesuai filter terbaru dan ringkasan. Laporan **Draft** boleh disimpan tanpa rekap.
- Arsip dan rekap membaca paling banyak **500 dokumen terbaru** yang diperbarui. Tombol **Cetak** di arsip membuat dokumen dari data yang tersimpan; tidak mengubah dokumen sumber.
- Tautan PDF di arsip hanya memuat alamat `https`, dan dibuka di tab baru.

## Yang belum teruji
Pengujian saya memakai backend tiruan di Chromium. Google Sheets, Drive, penyedia AI asli, dan konversi PDF oleh Google belum teruji; mohon dicoba dan laporkan bila ada pesan galat. Hasil **Unduh PDF** dari Google bisa sedikit berbeda dari pratinjau; bila kurang rapi, pakai **Cetak → Simpan sebagai PDF**.

## Selanjutnya
Tahap 8: pengujian menyeluruh dan penyempurnaan (uji fitur, bug, smartphone, database, PDF, AI), serta panduan instalasi dan penggunaan akhir.
