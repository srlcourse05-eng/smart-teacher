/* SMART TEACHER — Pengaturan: identitas, sekolah, tahun ajaran, AI, penyimpanan, keamanan */

function kecilkanLogo(file) {
  return new Promise(function (selesai, tolak) {
    if (!/^image\/(png|jpeg)$/.test(file.type)) { tolak(new Error('Gunakan gambar berformat PNG atau JPG.')); return; }
    const pembaca = new FileReader();
    pembaca.onerror = function () { tolak(new Error('File gambar tidak dapat dibaca.')); };
    pembaca.onload = function () {
      const gambar = new Image();
      gambar.onerror = function () { tolak(new Error('File bukan gambar yang valid.')); };
      gambar.onload = function () {
        const sisi = 160;
        const skala = Math.min(1, sisi / Math.max(gambar.width, gambar.height));
        const kanvas = document.createElement('canvas');
        kanvas.width = Math.max(1, Math.round(gambar.width * skala));
        kanvas.height = Math.max(1, Math.round(gambar.height * skala));
        const c = kanvas.getContext('2d');
        let hasil = '';
        const percobaan = [['image/png'], ['image/jpeg', 0.85], ['image/jpeg', 0.6], ['image/jpeg', 0.4]];
        for (let i = 0; i < percobaan.length; i++) {
          c.clearRect(0, 0, kanvas.width, kanvas.height);
          if (percobaan[i][0] === 'image/jpeg') { c.fillStyle = '#ffffff'; c.fillRect(0, 0, kanvas.width, kanvas.height); }
          c.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
          hasil = kanvas.toDataURL(percobaan[i][0], percobaan[i][1]);
          if (hasil.length <= 44000) { selesai(hasil); return; }
        }
        tolak(new Error('Gambar terlalu detail. Gunakan logo yang lebih sederhana.'));
      };
      gambar.src = pembaca.result;
    };
    pembaca.readAsDataURL(file);
  });
}

Halaman.pengaturan = {
  judul: 'Pengaturan',
  render: async function (root) {
    root.innerHTML = htmlSkeleton(5);
    let sistem = Aplikasi.sistem || {};
    let s = Aplikasi.pengaturan || {};
    try {
      const h = await Api.ambil('getSettings', {});
      s = h.data.pengaturan; sistem = h.data.sistem;
      Aplikasi.pengaturan = s; Aplikasi.sistem = sistem;
    } catch (err) {
      root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>';
      root.querySelector('[data-muat-ulang]').addEventListener('click', function () { Halaman.pengaturan.render(root); });
      muatIkon();
      return;
    }

    let logo = s.logo_data || '';
    const f = function (id, label, nilai, opsi) {
      opsi = opsi || {};
      return '<div class="field ' + (opsi.penuh ? 'penuh' : '') + '"><label for="' + id + '">' + label + (opsi.opsional ? ' <span class="opsional">(opsional)</span>' : '') + '</label>' +
        '<input class="input" id="' + id + '" type="text" maxlength="300" value="' + esc(nilai) + '"' + (opsi.placeholder ? ' placeholder="' + esc(opsi.placeholder) + '"' : '') + (opsi.inputmode ? ' inputmode="' + opsi.inputmode + '"' : '') + ' autocomplete="off">' +
        (opsi.hint ? '<p class="hint">' + opsi.hint + '</p>' : '') + '<p class="galat-field" id="g-' + id + '" hidden></p></div>';
    };
    const bagian = function (ikonNama, judul, ket, isi) {
      return '<section class="kartu bagian-form"><div class="kartu-kepala"><div class="kepala-judul"><div class="titik">' + ikon(ikonNama) + '</div><div><h3>' + judul + '</h3><p>' + ket + '</p></div></div></div><div class="kartu-isi">' + isi + '</div></section>';
    };

    root.innerHTML =
      '<div class="judul-halaman"><div><h1>Pengaturan</h1><p>Data di sini dipakai otomatis pada seluruh dokumen yang Anda buat.</p></div></div>' +
      '<form id="form-pengaturan" novalidate>' +
      bagian('user-round', 'Identitas Guru', 'Nama dan nomor identitas pada dokumen.', '<div class="form-grid">' +
        f('nama_guru', 'Nama guru', s.nama_guru, { placeholder: 'Nama lengkap beserta gelar' }) +
        f('nip', 'NIP / NUPTK', s.nip, { opsional: true, inputmode: 'numeric', hint: 'Boleh dikosongkan bila tidak diperlukan.' }) + '</div>') +
      bagian('school', 'Sekolah', 'Identitas sekolah untuk kop dan tanda tangan dokumen.', '<div class="form-grid">' +
        f('nama_sekolah', 'Nama sekolah', s.nama_sekolah) +
        f('kota_dokumen', 'Kota penandatanganan', s.kota_dokumen, { placeholder: 'Contoh: Surabaya' }) +
        f('alamat_sekolah', 'Alamat sekolah', s.alamat_sekolah, { penuh: true }) +
        f('kepala_sekolah', 'Nama kepala sekolah', s.kepala_sekolah, { opsional: true }) +
        f('nip_kepala', 'NIP kepala sekolah', s.nip_kepala, { opsional: true, inputmode: 'numeric' }) +
        '<div class="field penuh"><label>Logo sekolah <span class="opsional">(opsional)</span></label><div class="logo-unggah"><div class="logo-pratinjau" id="logo-pratinjau"></div><div>' +
        '<input type="file" id="logo-file" accept="image/png,image/jpeg" hidden>' +
        '<button type="button" class="btn btn-garis btn-kecil" id="logo-pilih">' + ikon('upload') + ' Pilih gambar</button> ' +
        '<button type="button" class="btn btn-garis btn-kecil" id="logo-hapus">' + ikon('trash-2') + ' Hapus</button>' +
        '<p class="hint">PNG atau JPG. Gambar akan otomatis dikecilkan.</p></div></div><p class="galat-field" id="g-logo" hidden></p></div></div>') +
      bagian('calendar-days', 'Tahun Ajaran', 'Dipakai pada dashboard dan seluruh dokumen.', '<div class="form-grid">' +
        f('tahun_pelajaran', 'Tahun pelajaran', s.tahun_pelajaran, { placeholder: '2026/2027', hint: 'Format: 2026/2027' }) +
        '<div class="field"><label for="semester">Semester</label><select class="pilih" id="semester"><option value="">Pilih semester</option>' +
        ['Ganjil', 'Genap'].map(function (x) { return '<option' + (s.semester === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div></div>') +
      bagian('bot', 'Pengaturan AI', 'AI berjalan di server; kunci API tidak pernah disimpan di halaman ini.', '<div class="form-grid">' +
        '<div class="field"><label for="ai_provider">Penyedia AI</label><select class="pilih" id="ai_provider"><option value="">Belum dipilih</option>' +
        [['anthropic', 'Anthropic (Claude)'], ['openai', 'OpenAI'], ['gemini', 'Google Gemini']].map(function (x) { return '<option value="' + x[0] + '"' + (s.ai_provider === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>' +
        f('ai_model', 'Nama model teks', s.ai_model, { opsional: true, placeholder: 'Sesuai dokumentasi penyedia' }) +
        '<div class="field"><label for="ai_provider_gambar">Penyedia gambar (LKM)</label><select class="pilih" id="ai_provider_gambar"><option value="">Belum dipilih</option>' +
        [['openai', 'OpenAI'], ['gemini', 'Google Gemini'], ['cloudflare', 'Cloudflare (Workers AI)']].map(function (x) { return '<option value="' + x[0] + '"' + (s.ai_provider_gambar === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select><p class="hint">Claude tidak membuat gambar. Tanpa pengaturan ini Anda tetap bisa mengunggah gambar sendiri.</p></div>' +
        f('ai_model_gambar', 'Nama model gambar', s.ai_model_gambar, { opsional: true, placeholder: 'Sesuai dokumentasi penyedia', hint: 'Cloudflare: contoh <code>@cf/black-forest-labs/flux-1-schnell</code>' }) +
        '<div class="field penuh">' + (sistem.ai_gambar_key_terpasang
          ? '<div class="status-kotak ok">' + ikon('circle-check') + '<span>Kunci API gambar sudah terpasang di server.</span></div>'
          : '<div class="status-kotak peringatan">' + ikon('info') + '<span>Bila penyedia gambar sama dengan penyedia teks, kunci <code>AI_API_KEY</code> dipakai otomatis. Bila berbeda, tambahkan properti skrip <code>AI_API_KEY_GAMBAR</code> di Setelan Proyek Apps Script. Untuk Cloudflare, tambahkan juga <code>AI_CF_ACCOUNT_ID</code> (Account ID Cloudflare).</span></div>') + '</div>' +
        '<div class="field penuh">' + (sistem.ai_key_terpasang
          ? '<div class="status-kotak ok">' + ikon('circle-check') + '<span>Kunci API sudah terpasang di server.</span></div>'
          : '<div class="status-kotak peringatan">' + ikon('triangle-alert') + '<span>Kunci API belum dipasang. Di editor Apps Script buka <b>Setelan Proyek → Properti skrip</b>, tambahkan properti <code>AI_API_KEY</code>. Tanpa kunci ini, tombol bantuan AI tidak dapat dipakai.</span></div>') + '</div></div>') +
      bagian('hard-drive', 'Penyimpanan', 'Data tersimpan di Google Sheets dan dokumen di Google Drive Anda.', '<div class="tautan-simpan">' +
        (sistem.spreadsheet_url ? '<a class="btn btn-garis" href="' + esc(sistem.spreadsheet_url) + '" target="_blank" rel="noopener noreferrer">' + ikon('database') + ' Buka database (Sheets)</a>' : '') +
        (sistem.folder_url ? '<a class="btn btn-garis" href="' + esc(sistem.folder_url) + '" target="_blank" rel="noopener noreferrer">' + ikon('folder-open') + ' Buka folder Drive</a>' : '') + '</div>') +
      '<div class="aksi-form"><button type="submit" class="btn btn-utama" id="simpan">' + ikon('save') + ' Simpan pengaturan</button></div></form>' +
      '<form id="form-kode" novalidate>' + bagian('lock-keyhole', 'Keamanan', 'Ganti kode akses untuk masuk ke aplikasi.', '<div class="form-grid">' +
        '<div class="field penuh"><label for="kode-lama">Kode akses saat ini</label><input class="input" id="kode-lama" type="password" autocomplete="current-password"></div>' +
        '<div class="field"><label for="kode-baru">Kode akses baru</label><input class="input" id="kode-baru" type="password" autocomplete="new-password"><p class="hint">Minimal 8 karakter, memuat huruf dan angka. Huruf besar/kecil dianggap sama.</p></div>' +
        '<div class="field"><label for="kode-ulang">Ulangi kode akses baru</label><input class="input" id="kode-ulang" type="password" autocomplete="new-password"></div>' +
        '<div class="field penuh"><p class="galat-field" id="g-kode" hidden></p><button type="submit" class="btn btn-garis" id="ganti-kode">' + ikon('key-round') + ' Ganti kode akses</button></div></div>') + '</form>';

    const tampilLogo = function () {
      const k = root.querySelector('#logo-pratinjau');
      k.innerHTML = logo ? '<img src="' + esc(logo) + '" alt="Logo sekolah">' : ikon('image');
      muatIkon();
    };
    tampilLogo();

    root.querySelector('#logo-pilih').addEventListener('click', function () { root.querySelector('#logo-file').click(); });
    root.querySelector('#logo-hapus').addEventListener('click', function () { logo = ''; tampilLogo(); });
    root.querySelector('#logo-file').addEventListener('change', async function (e) {
      const file = e.target.files[0];
      const g = root.querySelector('#g-logo');
      g.hidden = true;
      if (!file) return;
      try { logo = await kecilkanLogo(file); tampilLogo(); } catch (err) { g.textContent = err.message; g.hidden = false; }
      e.target.value = '';
    });

    function galatField(id, pesan) {
      const g = root.querySelector('#g-' + id), el = root.querySelector('#' + id);
      if (g) { g.textContent = pesan || ''; g.hidden = !pesan; }
      if (el) el.setAttribute('aria-invalid', pesan ? 'true' : 'false');
    }

    root.querySelector('#form-pengaturan').addEventListener('submit', async function (e) {
      e.preventDefault();
      const ambil = function (id) { return root.querySelector('#' + id).value.trim(); };
      const data = {
        nama_guru: ambil('nama_guru'), nip: ambil('nip'), nama_sekolah: ambil('nama_sekolah'), kota_dokumen: ambil('kota_dokumen'),
        alamat_sekolah: ambil('alamat_sekolah'), kepala_sekolah: ambil('kepala_sekolah'), nip_kepala: ambil('nip_kepala'),
        tahun_pelajaran: ambil('tahun_pelajaran'), semester: ambil('semester'), ai_provider: ambil('ai_provider'), ai_model: ambil('ai_model'), ai_provider_gambar: ambil('ai_provider_gambar'), ai_model_gambar: ambil('ai_model_gambar'), logo_data: logo
      };
      let valid = true;
      ['nama_guru', 'nama_sekolah', 'tahun_pelajaran', 'nip', 'nip_kepala'].forEach(function (k) { galatField(k, ''); });
      const tp = /^(\d{4})\/(\d{4})$/.exec(data.tahun_pelajaran);
      if (data.tahun_pelajaran && (!tp || Number(tp[2]) !== Number(tp[1]) + 1)) { galatField('tahun_pelajaran', 'Gunakan format 2026/2027.'); valid = false; }
      ['nip', 'nip_kepala'].forEach(function (k) {
        if (data[k] && !/^[0-9 ]{5,30}$/.test(data[k])) { galatField(k, 'Isi dengan angka saja.'); valid = false; }
      });
      if (!valid) { toast('Periksa kembali isian yang ditandai.', 'galat'); return; }
      await denganLoading(root.querySelector('#simpan'), async function () {
        try {
          const h = await Api.ambil('saveSettings', data);
          Aplikasi.pengaturan = h.data;
          perbaruiIdentitas();
          toast(h.pesan, 'sukses');
        } catch (err) { toast(err.message, 'galat'); }
      });
    });

    root.querySelector('#form-kode').addEventListener('submit', async function (e) {
      e.preventDefault();
      const lama = root.querySelector('#kode-lama').value, baru = root.querySelector('#kode-baru').value, ulang = root.querySelector('#kode-ulang').value;
      const g = root.querySelector('#g-kode');
      g.hidden = true;
      const normal = baru.toUpperCase().replace(/[^A-Z0-9]/g, '');
      let pesan = '';
      if (!lama) pesan = 'Isi kode akses saat ini.';
      else if (normal.length < 8 || !/[A-Z]/.test(normal) || !/[0-9]/.test(normal)) pesan = 'Kode baru minimal 8 karakter dan memuat huruf serta angka.';
      else if (baru !== ulang) pesan = 'Pengulangan kode baru tidak sama.';
      if (pesan) { g.textContent = pesan; g.hidden = false; return; }
      await denganLoading(root.querySelector('#ganti-kode'), async function () {
        try {
          const h = await Api.ambil('gantiKode', { kodeLama: lama, kodeBaru: baru });
          Api.simpanToken(h.data.token);
          ['#kode-lama', '#kode-baru', '#kode-ulang'].forEach(function (x) { root.querySelector(x).value = ''; });
          toast(h.pesan, 'sukses');
        } catch (err) { g.textContent = err.message; g.hidden = false; }
      });
    });
  }
};
