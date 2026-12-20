# Panduan Instalasi SMART TEACHER (Tahap 1–2)

Ada dua bagian: **A. Backend** (Google Apps Script) lalu **B. Frontend** (GitHub Pages). Kerjakan berurutan.

---

## A. Backend (Google Apps Script)

Anda menerima 4 file: `Code.gs`, `Database.gs`, `Utils.gs`, `Drive.gs`.

1. Buka https://script.google.com → **Proyek baru**. Beri nama `smart-teacher-gas`.
2. Di file bawaan `Code.gs`, hapus isinya lalu tempel isi `Code.gs` dari saya.
3. Klik **+ → Skrip**, beri nama `Database`, tempel isi `Database.gs`. Ulangi untuk `Utils` dan `Drive`.
   (Total 4 file. Nama file tidak perlu mengandung `.gs`.)
4. Pilih fungsi **`setupDatabase`** di menu fungsi → klik **Jalankan** → **Tinjau izin** → izinkan akses Drive dan Sheets.
   - Jalankan **hanya sekali**. Bila dijalankan lagi, sistem menolak agar tidak ada folder ganda.
5. Buka **Log eksekusi** di bagian bawah editor. Catat baris `KODE AKSES AWAL: XXXX-XXXX-XXXX`. Kode ini hanya tampil sekali.
6. Pilih fungsi **`ujiSistem`** → **Jalankan**. Di log, semua baris harus **LULUS**. Bila ada **GAGAL**, kirim pesannya ke saya.
   (Uji ini membuat data sementara lalu menghapusnya sendiri.)
7. **Deploy → Deployment baru → Aplikasi web**:
   - Jalankan sebagai: **Saya**
   - Yang memiliki akses: **Siapa saja** (diperlukan agar GitHub Pages bisa memanggil; data tetap dilindungi kode akses)
   - Klik **Deploy**, lalu **salin URL** yang berakhiran `/exec`.
8. Setiap kali kode backend diubah: **Deploy → Kelola deployment → Edit → Versi baru**. URL `/exec` tetap memakai kode lama sampai versi baru dibuat.

**Lupa kode akses?** Jalankan fungsi `pulihkanAkses` dari editor, lalu pakai kode baru di log.
**Kunci API AI (dipakai mulai Tahap 3):** Setelan Proyek → Properti skrip → tambahkan `AI_API_KEY`. Jangan menaruhnya di frontend.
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
Pastikan daftar teratas memuat `index.html`, `css`, `js`. Bila tidak, Anda berada di folder yang salah — jangan lanjut.

### 6. Kirim ke GitHub
```
git init
git add .
git commit -m "SMART TEACHER tahap 1-2"
git branch -M main
git remote add origin https://github.com/USERNAME/smart-teacher.git
git push -u origin main
```
Ganti `USERNAME` dengan username GitHub Anda. Saat diminta password, GitHub memakai **Personal Access Token** (Settings → Developer settings → Personal access tokens → Tokens (classic) → centang `repo`). Saat mengetik/menempel token, layar tidak menampilkan apa pun — itu normal.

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
2. Buka **Pengaturan**, isi identitas guru, sekolah, tahun pelajaran, semester → **Simpan**. Muat ulang halaman: data harus tetap ada dan tampil di Dashboard.
3. Ganti kode akses di bagian **Keamanan** pada Pengaturan.
4. Uji di HP (atau F12 → ikon perangkat, lebar 390 px): menu muncul lewat tombol ☰.

## Masalah umum
| Gejala | Penyebab / solusi |
|---|---|
| "Backend belum dihubungkan" | `GAS_URL` di `js/config.js` belum diisi atau tidak berakhiran `/exec` |
| "Tidak dapat terhubung ke server" | Deployment belum "Siapa saja", atau belum dibuat Versi baru setelah mengubah kode |
| Halaman tanpa warna / 404 | Folder yang di-push salah; `index.html` harus terlihat di akar repositori |
| "Terlalu banyak percobaan gagal" | Tunggu 5 menit; batas ini melindungi dari penebakan kode |
