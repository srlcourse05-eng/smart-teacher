# Panduan Pembaruan ke Tahap 5 (Generator Media dan Generator Asesmen)

Kerjakan **backend dulu**, baru frontend. Tidak ada tabel/sheet baru dan tidak ada izin Google baru.

## A. Backend (Apps Script, proyek `smart-teacher-gas`)
1. **Ganti isi** 3 file dengan versi baru: `AI` (tempel `AI.gs`), `Code` (tempel `Code.gs`), dan `PDF` (tempel `PDF.gs`).
   File `Database`, `Drive`, dan `Utils` **tidak berubah**.
2. (Disarankan) Tambah 4 uji baru: buka file `Database`, cari baris `uji('Bersihkan data uji', function () {`, lalu tempel isi `Tambahan-ujiSistem-Tahap5.txt` **tepat di atas baris itu**. Bila Anda sudah menempel tambahan Tahap 4, biarkan; keduanya boleh ada bersama.
3. Jalankan fungsi **`ujiSistem`**. Semua baris harus **LULUS**.
4. **Deploy → Kelola deployment → ikon pensil → Versi: Versi baru → Deploy.** URL `/exec` tidak berubah.

## B. Frontend
Folder kerja Anda tetap **`smart-teacher`** — folder yang di dalamnya langsung terlihat `index.html`, `css`, dan `js`. Itu juga folder tempat Anda menjalankan perintah git.

1. Ekstrak `smart-teacher-tahap-5.zip`, lalu salin isinya menimpa folder `smart-teacher` Anda.
2. **Periksa `js/config.js`**: `GAS_URL` harus tetap berisi URL `/exec` milik Anda. Bila tertimpa tulisan `GANTI_DENGAN_URL...`, isi kembali.
3. Dari folder `smart-teacher`:
```
git add .
git commit -m "Tahap 5: Generator Media dan Asesmen"
git push
```
4. Tunggu 1–2 menit, lalu tekan **Ctrl+Shift+R** di browser.

File frontend yang berubah: `js/media.js` dan `js/asesmen.js` (isi lengkap), `js/bersama.js` (baru), `index.html`, `js/rpm.js`, `js/modul.js`, `js/dashboard.js`, `css/forms.css`, `README.md`.

## C. Uji
**Media**
1. **Generator RPM** → buka RPM → tombol **Buat Media**. Identitas dan tujuan terisi dari RPM.
2. Pilih **Jenis media** (Presentasi, Ringkasan Materi, Infografis, Poster Edukasi, Kartu Belajar, Flashcard, Peta Konsep, Cerita Bergambar, Kuis, Materi Interaktif), atur jumlah bagian, lalu **Susun media dengan AI**.
3. Ubah, urutkan, tambah, atau hapus bagian. Coba ganti **Desain/warna** dan **ruang ilustrasi**.
4. **Pratinjau**, **Cetak**, **Unduh PDF**, dan **Tayangkan** (layar penuh bergaya slide; kartu dan kuis bisa dibalik dengan klik atau Spasi).
5. Untuk jenis **Kuis**, pilih dokumen **Kunci jawaban** untuk dicetak terpisah dari lembar murid.

**Asesmen**
1. **Buat Asesmen** dari RPM. Pilih **Jenis asesmen**, jumlah soal, tingkat kesulitan, dan **bentuk soal** yang diinginkan, lalu **Susun soal dengan AI**. Soal disusun bertahap (maksimal 8 per kelompok) dan muncul berangsur.
2. Periksa tiap soal: kunci, rubrik, skor. Ubah bentuk soal, tambah soal manual, atau atur urutannya.
3. Pilih dokumen pada daftar di bawah, lalu **Pratinjau / Cetak / Unduh PDF**:
   - **Lembar soal murid** (tanpa kunci)
   - **Kunci jawaban dan pedoman penskoran** (dokumen guru)
   - **Lembar penilaian** (tabel kosong untuk skor; nama dan nilai murid Anda isi sendiri)
4. Ketiganya tersimpan sebagai PDF terpisah di folder Drive `SMART TEACHER`.

## Cara kerja singkat
- Media dan asesmen dapat dibuat dari RPM atau manual. Mengubahnya **tidak pernah mengubah RPM**.
- AI hanya menyusun draf. AI tidak membuat nilai, capaian, atau data murid, dan **jawaban wajib Anda periksa** sebelum dipakai.
- Kunci jawaban, rubrik, pembahasan, dan catatan guru **tidak pernah tercetak pada lembar murid**.
- Gambar belum dibuat otomatis: gunakan ruang ilustrasi dan ide gambar yang disediakan sebagai petunjuk.
- Dokumen Final wajib punya soal/bagian, tahun pelajaran, dan semester; asesmen Final juga memeriksa kunci dan skor setiap soal.
- Batas simpan: sekitar 48.000 karakter per dokumen. Bila asesmen terlalu panjang, pecah menjadi dua dokumen.
- Hasil **Unduh PDF** dibuat oleh Google dan tampilannya bisa sedikit berbeda dari pratinjau. Bila kurang rapi, pakai **Cetak → Simpan sebagai PDF**. Lembar penilaian paling rapi dicetak dengan orientasi **Lanskap**.

## Yang belum teruji
Pengujian saya memakai backend tiruan di Chromium. Google Sheets, Drive, penyedia AI asli, dan konversi PDF oleh Google belum teruji; mohon dicoba dan laporkan bila ada pesan galat.
