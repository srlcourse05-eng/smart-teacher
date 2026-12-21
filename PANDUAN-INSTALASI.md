# Panduan Instalasi SMART TEACHER (lengkap, Tahap 1–8)

Ada dua bagian: **A. Backend** (Google Apps Script) lalu **B. Frontend** (GitHub Pages). Kerjakan berurutan. Bila Anda sudah memasang tahap sebelumnya, cukup ikuti panduan pembaruan (`PANDUAN-TAHAP-8.md`).

---

## A. Backend (Google Apps Script)

Backend terdiri dari **7 file**: `Code`, `Database`, `Utils`, `Drive`, `AI`, `PDF`, dan `Laporan`.

1. Buka https://script.google.com → **Proyek baru**. Beri nama `smart-teacher-gas`.
2. Di file bawaan `Code.gs`, hapus isinya lalu tempel isi `Code.gs`.
3. Klik **+ → Skrip**, beri nama `Database`, tempel isi `Database.gs`. Ulangi untuk `Utils`, `Drive`, `AI`, `PDF`, dan `Laporan`.
   (Nama file di editor tidak perlu mengandung `.gs`.)
4. Pilih fungsi **`setupDatabase`** → **Jalankan** → **Tinjau izin** → izinkan akses Drive dan Sheets.
   - Jalankan **hanya sekali**. Bila dijalankan lagi, sistem menolak agar tidak ada folder ganda.
5. Buka **Log eksekusi**. Catat baris `KODE AKSES AWAL: XXXX-XXXX-XXXX`. Kode ini hanya tampil sekali.
6. Pilih fungsi **`ujiSistem`** → **Jalankan**. Semua baris di log harus **LULUS**. Uji ini membuat data sementara lalu menghapusnya sendiri.
7. **Deploy → Deployment baru → Aplikasi web**:
   - Jalankan sebagai: **Saya**
   - Yang memiliki akses: **Siapa saja** (agar GitHub Pages dapat memanggil; data tetap dilindungi kode akses)
   - Klik **Deploy**, lalu **salin URL** yang berakhiran `/exec`.
8. Setiap kali kode backend diubah: **Deploy → Kelola deployment → ikon pensil → Versi baru → Deploy**. URL `/exec` tetap memakai kode lama sampai versi baru dibuat.

### Kunci API untuk fitur AI (opsional, tetapi diperlukan untuk tombol AI)
1. Daftar di penyedia AI pilihan Anda (Anthropic, OpenAI, atau Google Gemini) dan buat kunci API.
2. Di editor Apps Script: **Setelan Proyek (ikon roda gigi) → Properti skrip → Tambah properti**: nama `AI_API_KEY`, nilai kunci Anda.
3. Di aplikasi, buka **Pengaturan → Pengaturan AI**, pilih penyedia dan isi nama model sesuai dokumentasi penyedia.
4. Jangan menaruh kunci di frontend atau di GitHub. Kunci hanya ada di Properti skrip. Penggunaan AI mungkin dikenai biaya oleh penyedia.

**Lupa kode akses?** Jalankan fungsi `pulihkanAkses` dari editor, lalu pakai kode baru di log.
**Jangan** membagikan spreadsheet database dengan akses "siapa saja yang memiliki link".

---

## B. Frontend (GitHub Pages)

Folder kerja: **`smart-teacher`** (hasil ekstrak ZIP). Di dalamnya langsung terlihat `index.html`, `css`, `js`. Folder inilah yang di-`git init`.

### 1. Isi alamat backend
Buka `js/config.js` dengan Notepad, ganti nilai `GAS_URL` dengan URL `/exec` dari langkah A7, simpan.

### 2. Pasang Git (sekali saja)
- Windows: https://git-scm.com/download/win (pengaturan bawaan), lalu buka **PowerShell**.
- Mac: buka Terminal, ketik `git --version`.
Cek dengan `git --version`.

### 3. Identitas Git (sekali saja)
```
git config --global user.name "Nama Anda"
git config --global user.email "email-akun-github@contoh.com"
```

### 4. Buat repositori di GitHub
github.com → **+ → New repository** → nama `smart-teacher` → **Public** → **jangan** centang README/.gitignore/license → **Create repository**.

### 5. Masuk ke folder yang benar (langkah paling sering salah)
```
cd $HOME\Downloads\smart-teacher      # Windows PowerShell; sesuaikan lokasi ekstrak
dir
```
Pastikan daftar teratas memuat `index.html`, `css`, `js`. Bila tidak, Anda berada di folder yang salah. Jangan lanjut.

### 6. Kirim ke GitHub
```
git init
git add .
git commit -m "SMART TEACHER"
git branch -M main
git remote add origin https://github.com/USERNAME/smart-teacher.git
git push -u origin main
```
Ganti `USERNAME` dengan username GitHub Anda. Saat diminta password, GitHub memakai **Personal Access Token** (Settings → Developer settings → Personal access tokens → Tokens (classic) → centang `repo`). Saat mengetik atau menempel token, layar tidak menampilkan apa pun. Itu normal.

### 7. Aktifkan Pages
Repositori → **Settings → Pages** → Source: **Deploy from a branch** → Branch **main**, folder **/(root)** → **Save**. Tunggu 1–2 menit; alamat situs: `https://USERNAME.github.io/smart-teacher/`.

### 8. Update setelah ada perubahan
```
git add .
git commit -m "Perbarui"
git push
```
Tekan **Ctrl+Shift+R** di browser untuk memuat versi terbaru.

---

## C. Uji pertama
1. Buka situs → masukkan kode akses dari log → **Masuk**.
2. Buka **Pengaturan**, isi identitas guru, sekolah, kepala sekolah, tahun pelajaran, semester → **Simpan**. Muat ulang halaman: data harus tetap ada.
3. Ganti kode akses di bagian **Keamanan** pada Pengaturan.
4. Buat satu RPM, lalu satu LKM, media, asesmen, dan jurnal dari RPM itu, dan buka **Laporan** serta **Arsip**. Lihat `PANDUAN-PENGGUNAAN.md`.
5. Uji di HP: menu muncul lewat tombol ☰.

## Masalah umum
| Gejala | Penyebab / solusi |
|---|---|
| "Backend belum dihubungkan" | `GAS_URL` di `js/config.js` belum diisi atau tidak berakhiran `/exec` |
| "Tidak dapat terhubung ke server" | Deployment belum "Siapa saja", atau belum dibuat Versi baru setelah mengubah kode |
| Halaman tanpa warna / 404 | Folder yang di-push salah; `index.html` harus terlihat di akar repositori |
| "Terlalu banyak percobaan gagal" | Tunggu 5 menit; batas ini melindungi dari penebakan kode |
| Tombol AI menolak bekerja | `AI_API_KEY` belum dipasang, atau penyedia dan model belum dipilih di Pengaturan |
| Aksi baru tidak dikenal | Salah satu file backend belum diganti, atau belum dibuat Versi baru |
| Unduh PDF gagal atau berbeda dari pratinjau | Pakai **Cetak → Simpan sebagai PDF** di browser |
| Setelah menimpa folder, situs berkata backend belum dihubungkan | `js/config.js` tertimpa; isi lagi `GAS_URL` |
