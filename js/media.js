/* SMART TEACHER — Generator Media Pembelajaran: daftar, editor, gambar, bantuan AI, pratinjau, mode tayang, dan cetak (desain di media-desain.js) */

const JENIS_MEDIA = ['Presentasi', 'Ringkasan Materi', 'Infografis', 'Poster Edukasi', 'Kartu Belajar', 'Peta Konsep', 'Cerita Bergambar', 'Kuis', 'Materi Interaktif'];
const NAMA_BAGIAN_MEDIA = {
  'Presentasi': 'Slide', 'Materi Interaktif': 'Layar', 'Ringkasan Materi': 'Subbab', 'Infografis': 'Panel', 'Poster Edukasi': 'Panel',
  'Kartu Belajar': 'Kartu', 'Flashcard': 'Kartu', 'Peta Konsep': 'Cabang', 'Cerita Bergambar': 'Adegan', 'Kuis': 'Pertanyaan'
};
const LABEL_ISI_MEDIA = {
  'Presentasi': 'Isi slide (satu baris per poin)', 'Ringkasan Materi': 'Isi subbab (satu baris per poin)', 'Infografis': 'Fakta panel (satu per baris)',
  'Poster Edukasi': 'Pesan singkat', 'Kartu Belajar': 'Jawaban / penjelasan (sisi belakang)', 'Peta Konsep': 'Isi cabang (satu kotak per baris)',
  'Cerita Bergambar': 'Dialog dan narasi', 'Kuis': 'Pilihan jawaban (satu per baris; beri tanda * pada jawaban benar)'
};
const PETUNJUK_ISI_MEDIA = {
  'Presentasi': 'Kartu / Alur / Daftar: "Judul: keterangan". Angka Besar: baris 1 angkanya. Dua Kolom: nama kolom, lalu baris "Ciri: keterangan".',
  'Ringkasan Materi': 'Tabel: pisahkan kolom dengan | (baris pertama = judul kolom). Tebal: **kata**. Kunci: (Jawaban: ...).',
  'Infografis': 'Contoh: "Venus: planet terpanas".',
  'Peta Konsep': 'Baris "A: B" menjadi dua kotak bertingkat.',
  'Cerita Bergambar': 'Dialog: "Bu Guru: Ayo berangkat!" menjadi balon kata. Baris tanpa titik dua menjadi narasi.',
  'Kuis': 'Contoh: Yupiter / Saturnus * / Uranus / Neptunus (masing-masing satu baris).'
};
const JENIS_BERGAMBAR = ['Infografis', 'Poster Edukasi', 'Cerita Bergambar', 'Kuis'];
const KUNCI_BAGIAN_MEDIA = ['judul', 'isi', 'ide', 'label', 'petunjuk', 'fakta', 'tata', 'g'];
function salinBagianMedia(b) { const o = {}; KUNCI_BAGIAN_MEDIA.forEach(function (k) { o[k] = String(b[k] || '').trim(); }); return o; }
const KOLOM_MEDIA = ['judul', 'jenis', 'mapel', 'kelas', 'materi', 'status', 'sumber_id'];
const ID_TEKS_MEDIA = ['pengantar', 'pemantik', 'penutup', 'catatan_guru'];
const NILAI_AWAL_MEDIA = { status: 'Draft', jumlah_bagian: '6' };

const FIELD_MEDIA = {
  identitas: [
    { id: 'judul', label: 'Judul media', opsional: true, penuh: true, hint: 'Bila dikosongkan, judul dibuat otomatis dari jenis, mata pelajaran, kelas, dan materi.' },
    { id: 'jenis', label: 'Jenis media', wajib: true, tipe: 'select', pilihan: JENIS_MEDIA },
    { id: 'mapel', label: 'Mata pelajaran', wajib: true, placeholder: 'Contoh: IPAS' },
    { id: 'kelas', label: 'Kelas', wajib: true, tipe: 'select', pilihan: ['1', '2', '3', '4', '5', '6'] },
    { id: 'fase', label: 'Fase', tipe: 'select', pilihan: ['A', 'B', 'C'], hint: 'Terisi otomatis dari kelas; dapat diubah.' },
    { id: 'semester', label: 'Semester', tipe: 'select', pilihan: ['Ganjil', 'Genap'] },
    { id: 'tahun_pelajaran', label: 'Tahun pelajaran', placeholder: '2026/2027' },
    { id: 'materi', label: 'Materi / topik', wajib: true, penuh: true },
    { id: 'tujuan', label: 'Tujuan pembelajaran', tipe: 'textarea', penuh: true, baris: 3, opsional: true, hint: 'Terisi dari RPM bila dipilih. Satu tujuan per baris.' }
  ],
  ai: [
    { id: 'jumlah_bagian', label: 'Jumlah bagian (slide, kartu, dst.)', tipe: 'select', pilihan: ['3', '4', '5', '6', '7', '8', '9', '10', '12'] },
    { id: 'arahan', label: 'Arahan tambahan untuk AI', tipe: 'textarea', baris: 2, opsional: true, penuh: true, hint: 'Contoh: "gunakan contoh dari lingkungan sekolah".' }
  ],
  teks: [
    { id: 'pengantar', label: 'Pengantar / ringkasan', tipe: 'textarea', penuh: true, baris: 3 },
    { id: 'pemantik', label: 'Pertanyaan pemantik', tipe: 'textarea', penuh: true, baris: 3, opsional: true, hint: 'Satu pertanyaan per baris.' }
  ],
  penutup: [
    { id: 'penutup', label: 'Penutup / kesimpulan', tipe: 'textarea', penuh: true, baris: 3, opsional: true },
    { id: 'catatan_guru', label: 'Catatan guru', tipe: 'textarea', penuh: true, baris: 3, opsional: true, hint: 'Saran penggunaan di kelas. Hanya untuk Anda; tidak dicetak.' }
  ]
};

function idsMedia() {
  const ids = ['sumber_id'];
  Object.keys(FIELD_MEDIA).forEach(function (g) { FIELD_MEDIA[g].forEach(function (f) { ids.push(f.id); }); });
  return ids;
}

function htmlFieldMedia(f, d) {
  if (f.tipe === 'cek') {
    return '<div class="field penuh"><label class="centang"><input type="checkbox" id="f-' + f.id + '"' + (d[f.id] ? ' checked' : '') + '> <span>' + esc(f.label) + '</span></label></div>';
  }
  return htmlFieldRpm(f, d[f.id] === undefined || d[f.id] === null ? '' : String(d[f.id]));
}

// ---------- Editor ----------

async function editorMedia(root, param, rpmAwal) {
  let id = param === 'baru' ? '' : param;
  let d = {};
  let dirty = false;
  let sumberHilang = false;
  const s = Aplikasi.pengaturan || {};

  if (id) {
    root.innerHTML = htmlSkeleton(5);
    try {
      const row = (await Api.ambil('get', { kategori: 'media', id: id })).data;
      let isi = {};
      try { isi = JSON.parse(row.data_json || '{}'); } catch (e) { isi = {}; }
      d = Object.assign({}, NILAI_AWAL_MEDIA, isi);
      KOLOM_MEDIA.forEach(function (k) { d[k] = row[k]; });
      d.sumber_judul = row.sumber_judul || '';
      if (d.jenis === 'Flashcard') d.jenis = 'Kartu Belajar';
      if (d.sumber_id && d.sumber_judul === '(RPM sumber sudah dihapus)') { sumberHilang = true; d.sumber_id = ''; d.sumber_judul = ''; }
    } catch (err) {
      root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '<p style="text-align:center;padding-bottom:20px"><a class="btn btn-garis" href="#/media">Kembali ke daftar media</a></p></div>';
      return;
    }
  } else {
    d = Object.assign({}, NILAI_AWAL_MEDIA, { semester: s.semester || '', tahun_pelajaran: s.tahun_pelajaran || '', sumber_id: rpmAwal || '' });
  }

  const grid = function (arr) { return '<div class="form-grid">' + arr.map(function (f) { return htmlFieldMedia(f, d); }).join('') + '</div>'; };
  root.innerHTML =
    '<div class="judul-halaman"><div><a href="#/media" class="kecil" style="text-decoration:none">← Daftar media</a><h1>' + (id ? 'Edit media pembelajaran' : 'Buat media pembelajaran') + '</h1>' +
    '<p>Pilih jenis media, susun isinya sendiri atau dengan bantuan AI, lalu periksa sebelum disimpan.</p></div>' +
    '<span class="chip" id="status-simpan">' + (id ? 'Tersimpan' : 'Belum disimpan') + '</span></div>' +
    '<div class="banner-tahap" id="info-ai" hidden><div class="titik">' + ikon('sparkles') + '</div><div><h4>Isi dari AI belum diperiksa</h4><p>Periksa kebenaran isi, kesesuaian dengan kelas, dan ide gambar, lalu simpan.</p></div></div>' +
    '<form id="form-media" novalidate>' +
    htmlBagianForm('presentation', 'Sumber dan Identitas', 'Pilih RPM agar data terisi otomatis, atau isi manual.', '<div class="form-grid">' + htmlSumberRpm(d) + FIELD_MEDIA.identitas.map(function (f) { return htmlFieldMedia(f, d); }).join('') + '</div>') +
    '<div id="blok-interaktif" hidden><section class="kartu bagian-form"><div class="kartu-isi">' +
    '<h3>Link Materi Interaktif</h3><p class="hint" style="margin:4px 0 12px">Pilih sumber link, lalu tekan Simpan agar masuk Arsip.</p>' +
    '<div style="display:flex;flex-wrap:wrap;gap:10px 26px;margin-bottom:12px">' +
    [['ruang', 'Link Ruang Web Edukasi'], ['sendiri', 'Isi link sendiri']].map(function (p) {
      return '<label class="centang"><input type="radio" name="pilihan_link" value="' + p[0] + '"' + ((d.pilihan_link || 'ruang') === p[0] ? ' checked' : '') + '> <span>' + p[1] + '</span></label>';
    }).join('') + '</div>' +
    '<div class="field" id="w-tautan" hidden><label for="f-tautan">Link sendiri <span style="color:var(--merah-600)" aria-hidden="true">*</span></label>' +
    '<input class="input" type="url" id="f-tautan" maxlength="1000" placeholder="https://contoh.com/materi" value="' + esc(d.tautan || '') + '"><p class="error-teks" id="g-tautan" style="color:var(--merah-700);font-size:13px" hidden></p></div>' +
    '<p style="margin-top:14px"><a class="btn btn-garis" id="b-buka-link" target="_blank" rel="noopener noreferrer">' + ikon('external-link') + ' <span></span></a></p></div></section></div>' +
    htmlBagianForm('sparkles', 'Arahan untuk AI', 'AI menyusun draf dari identitas di atas. Anda yang memeriksa dan menyimpan.', grid(FIELD_MEDIA.ai),
      '<div class="ai-bar"><button type="button" class="btn btn-garis btn-kecil" id="ai-draf">' + ikon('sparkles') + ' Susun media dengan AI</button><span class="hint">Bisa memakan waktu hingga satu menit.</span></div>') +
    htmlBagianForm('pencil-line', 'Isi Media', 'Pengantar, bagian-bagian media, dan penutup.',
      grid(FIELD_MEDIA.teks) + '<div class="item-judul"><h4 id="judul-bagian">Bagian</h4></div><p class="hint" id="petunjuk-isi"></p>' +
      '<p id="bar-gambar" hidden><button type="button" class="btn btn-garis btn-kecil" id="semua-gambar">' + ikon('images') + ' Buat semua gambar dengan AI</button> <span class="hint">Memakai penyedia gambar di menu Pengaturan.</span></p><div id="daftar-bagian"></div>' +
      '<p style="margin:12px 0"><button type="button" class="btn btn-garis" id="tambah-bagian">' + ikon('plus') + ' <span id="teks-tambah">Tambah bagian</span></button></p>' + grid(FIELD_MEDIA.penutup)) +
    htmlStatusDokumen(d, 'memiliki minimal satu bagian, tahun pelajaran, dan semester') +
    '<div class="aksi-form">' +
    '<a class="btn btn-garis" href="#/media">Kembali</a>' +
    '<select class="pilih pilih-dok" id="pilih-dok" aria-label="Dokumen kuis" hidden><option value="">Lembar kuis murid</option><option value="kunci">Kunci jawaban</option></select>' +
    '<button type="button" class="btn btn-garis" id="b-tayang">' + ikon('monitor-play') + ' Tayangkan</button>' +
    '<button type="button" class="btn btn-garis" id="b-pratinjau">' + ikon('eye') + ' Pratinjau</button>' +
    '<button type="button" class="btn btn-garis" id="b-cetak">' + ikon('printer') + ' Cetak</button>' +
    '<button type="button" class="btn btn-garis" id="b-pdf">' + ikon('file-down') + ' Simpan PDF</button>' +
    (id ? '<button type="button" class="btn btn-garis" id="b-gandakan">' + ikon('copy') + ' Gandakan</button><button type="button" class="btn btn-garis" id="b-hapus" style="color:var(--merah-700)">' + ikon('trash-2') + ' Hapus</button>' : '') +
    '<button type="submit" class="btn btn-utama" id="b-simpan">' + ikon('save') + ' Simpan</button></div></form>';
  muatIkon();

  const $f = function (k) { return root.querySelector('#f-' + k); };
  jagaPilihanMapel($f('mapel'));
  pasangPetaDokumen({ sebelum: root.querySelector('#w-materi'), mapel: $f('mapel'), kelas: $f('kelas'), isi: function (r) {
    isiIsian($f('materi'), r.topik);
    if (Number(r.jp)) isiIsian($f('alokasi_waktu'), alokasiDariJp(r.jp));
  } });
  const ids = idsMedia();
  const form = root.querySelector('#form-media');

  function tandaiUbah() { dirty = true; const c = root.querySelector('#status-simpan'); c.textContent = 'Belum disimpan'; c.classList.add('kuning'); }
  function tandaiTersimpan() { dirty = false; const c = root.querySelector('#status-simpan'); c.textContent = 'Tersimpan'; c.classList.remove('kuning'); }
  Aplikasi.tahan = function () { return dirty; };
  form.addEventListener('input', tandaiUbah);
  form.addEventListener('change', tandaiUbah);

  // ----- Daftar bagian -----
  const jenisKini = function () { return $f('jenis').value; };
  const baris = function (b, k, label, maks) { return '<div class="field"><label>' + label + '</label><input class="input" data-k="' + k + '" maxlength="' + maks + '" value="' + esc(b[k] || '') + '"></div>'; };
  const daftar = buatDaftarItem({
    el: root.querySelector('#daftar-bagian'), saatUbah: tandaiUbah, maks: 20,
    baru: function () { return salinBagianMedia({}); },
    html: function (b, i) {
      const jenis = jenisKini();
      const tata = TATA_MEDIA[jenis];
      const src = b.g ? ilustrasiAman(GALERI_CACHE[b.g]) : '';
      return '<div class="item-kartu" data-i="' + i + '"><div class="item-kepala"><strong>' + esc(NAMA_BAGIAN_MEDIA[jenis] || 'Bagian') + ' ' + (i + 1) + '</strong>' + htmlAksiItem() + '</div><div class="form-grid">' +
        '<div class="field penuh"><label>' + (jenis === 'Kuis' ? 'Pertanyaan' : 'Judul') + '</label><input class="input" data-k="judul" maxlength="160" value="' + esc(b.judul) + '"></div>' +
        (tata ? '<div class="field"><label>Tata letak</label><select class="pilih" data-k="tata" data-ulang>' + tata.map(function (t) { return '<option' + ((b.tata || tata[0]) === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div>' : '') +
        (jenis === 'Presentasi' ? baris(b, 'label', 'Label kecil di atas judul', 40) : '') +
        (jenis === 'Peta Konsep' ? baris(b, 'label', 'Kata penghubung (mis. terdiri dari)', 30) : '') +
        (jenis === 'Kartu Belajar' ? baris(b, 'label', 'Kategori kartu', 40) + baris(b, 'petunjuk', 'Petunjuk (sisi depan)', 160) + baris(b, 'fakta', 'Fakta / bandingkan (sisi belakang)', 160) : '') +
        '<div class="field penuh"><label>' + esc(LABEL_ISI_MEDIA[jenis] || 'Isi') + '</label><textarea class="textarea" data-k="isi" rows="4" maxlength="1500">' + esc(b.isi) + '</textarea></div>' +
        (JENIS_BERGAMBAR.indexOf(jenis) >= 0 ? '<div class="field penuh"><label>Deskripsi gambar <span class="opsional">(untuk AI, tanpa tulisan di gambar)</span></label><input class="input" data-k="ide" maxlength="300" value="' + esc(b.ide) + '">' +
          (b.g ? (src ? '<img src="' + src + '" alt="" style="max-width:220px;border-radius:10px;margin-top:8px;display:block">' : '<p class="hint">Gambar tersimpan sedang dimuat…</p>') : '') +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button type="button" class="btn btn-garis btn-kecil" data-gambar="ai">' + ikon('sparkles') + (b.g ? ' Buat ulang' : ' Buat gambar AI') + '</button>' +
          '<label class="btn btn-garis btn-kecil">' + ikon('upload') + ' Unggah gambar<input type="file" accept="image/png,image/jpeg,image/webp" data-gambar="unggah" hidden></label>' +
          (b.g ? '<button type="button" class="btn btn-garis btn-kecil" data-gambar="hapus">' + ikon('trash-2') + ' Hapus gambar</button>' : '') + '</div></div>' : '') +
        '</div></div>';
    }
  });
  function muatPratinjauGambar() {
    daftar.ambil().forEach(function (b) {
      if (b.g && !GALERI_CACHE[b.g]) muatDataGambar(b.g).then(function () { daftar.gambar(); }).catch(function () {});
    });
  }
  daftar.atur((d.bagian || []).map(salinBagianMedia));
  muatPratinjauGambar();
  root.querySelector('#tambah-bagian').addEventListener('click', function () { daftar.tambah(); });

  // ----- Gambar tiap bagian: dibuat AI atau diunggah -----
  async function pasangGambar(item, sumberGambar) {
    const kecil = await kecilkanGambar(sumberGambar);
    item.g = await unggahGambarLkm(kecil);
    daftar.gambar();
    tandaiUbah();
  }
  async function buatGambar(item) {
    const deskripsi = String(item.ide || item.judul || '').trim();
    if (deskripsi.length < 5) { toast('Tulis deskripsi gambar terlebih dahulu.', 'galat'); return false; }
    const h = await Api.panggil('aiGambar', { prompt: deskripsi }, { timeout: 150000 });
    if (!h.ok) { toast(h.pesan, 'galat'); return false; }
    try { await pasangGambar(item, 'data:' + h.data.mime + ';base64,' + h.data.base64); return true; } catch (err) { toast(err.message, 'galat'); return false; }
  }
  const itemDari = function (el) { return daftar.ambil()[Number(el.closest('[data-i]').dataset.i)]; };
  root.querySelector('#daftar-bagian').addEventListener('click', async function (e) {
    const t = e.target.closest('button[data-gambar]');
    if (!t) return;
    const item = itemDari(t);
    if (t.dataset.gambar === 'hapus') { item.g = ''; daftar.gambar(); tandaiUbah(); return; }
    await denganLoading(t, function () { return buatGambar(item); });
  });
  root.querySelector('#daftar-bagian').addEventListener('change', async function (e) {
    if (e.target.dataset.gambar !== 'unggah' || !e.target.files[0]) return;
    try { await pasangGambar(itemDari(e.target), e.target.files[0]); } catch (err) { toast(err.message, 'galat'); }
  });
  root.querySelector('#semua-gambar').addEventListener('click', async function (e) {
    const kosong = daftar.ambil().filter(function (b) { return !b.g; });
    if (!kosong.length) { toast('Semua bagian sudah bergambar.', 'info'); return; }
    await denganLoading(e.currentTarget, async function () {
      for (let i = 0; i < kosong.length; i++) {
        if (!(await buatGambar(kosong[i]))) break;
      }
    });
  });

  function perbaruiJenis() {
    const jenis = jenisKini();
    const interaktif = jenis === 'Materi Interaktif';
    root.querySelector('#blok-interaktif').hidden = !interaktif;
    // Materi Interaktif hanya butuh identitas singkat dan link; isian lain disembunyikan.
    form.querySelectorAll('section.bagian-form').forEach(function (el, i) { if (i > 0 && !el.closest('#blok-interaktif')) el.style.display = interaktif ? 'none' : ''; });
    const tampil = ['jenis', 'judul', 'mapel', 'kelas', 'materi'];
    $f('jenis').closest('.form-grid').querySelectorAll(':scope > .field').forEach(function (el) {
      el.style.display = interaktif && !tampil.some(function (k) { return el.contains($f(k)); }) && !el.querySelector('select[aria-label="Ambil dari Pemetaan Materi"]') ? 'none' : '';
      el.querySelectorAll('label > span[aria-hidden]').forEach(function (b) { b.hidden = interaktif && !el.contains($f('jenis')); });
    });
    ['b-tayang', 'b-pratinjau', 'b-cetak', 'b-pdf'].forEach(function (k) { root.querySelector('#' + k).style.display = interaktif ? 'none' : ''; });
    root.querySelector('#judul-bagian').textContent = (NAMA_BAGIAN_MEDIA[jenis] || 'Bagian') + ' media';
    root.querySelector('#teks-tambah').textContent = 'Tambah ' + (NAMA_BAGIAN_MEDIA[jenis] || 'bagian').toLowerCase();
    root.querySelector('#petunjuk-isi').textContent = PETUNJUK_ISI_MEDIA[jenis] || '';
    root.querySelector('#bar-gambar').hidden = JENIS_BERGAMBAR.indexOf(jenis) < 0;
    const pilih = root.querySelector('#pilih-dok');
    pilih.hidden = jenis !== 'Kuis';
    pilih.style.display = jenis === 'Kuis' ? '' : 'none';
    daftar.gambar();
  }
  const pilihanLink = function () { return form.querySelector('input[name="pilihan_link"]:checked').value; };
  function perbaruiLink() {
    const sendiri = pilihanLink() === 'sendiri';
    const url = sendiri ? tautanAman($f('tautan').value) : LINK_RUANG_EDUKASI;
    root.querySelector('#w-tautan').hidden = !sendiri;
    const a = root.querySelector('#b-buka-link');
    if (url) a.href = url; else a.removeAttribute('href');
    a.hidden = !url;
    if (url) { root.querySelector('#g-tautan').hidden = true; $f('tautan').setAttribute('aria-invalid', 'false'); }
    a.querySelector('span').textContent = sendiri ? 'Buka link saya' : 'Masuk Ruang Web Edukatif';
  }
  form.addEventListener('input', perbaruiLink);
  form.addEventListener('change', perbaruiLink);
  perbaruiLink();
  $f('jenis').addEventListener('change', perbaruiJenis);
  perbaruiJenis();

  $f('kelas').addEventListener('change', function () {
    if (!$f('fase').value || $f('fase').dataset.otomatis === '1') { $f('fase').value = FASE_DARI_KELAS[$f('kelas').value] || ''; $f('fase').dataset.otomatis = '1'; }
  });
  $f('fase').addEventListener('change', function () { delete $f('fase').dataset.otomatis; });
  if (!d.fase && d.kelas) $f('fase').value = FASE_DARI_KELAS[d.kelas] || '';

  // ----- Sumber RPM -----
  const sumber = pasangSumberRpm({
    root: root, $f: $f, d: d, baru: !id, rpmAwal: rpmAwal, tandaiUbah: tandaiUbah,
    peta: function (r) {
      return { mapel: r.mapel, kelas: r.kelas, fase: r.fase || FASE_DARI_KELAS[r.kelas] || '', semester: r.semester, tahun_pelajaran: r.tahun_pelajaran, materi: r.materi,
        tujuan: barisLkm(r.tp).map(function (x) { return '- ' + x; }).join('\n') };
    }
  });
  if (sumberHilang) { toast('RPM sumber media ini sudah dihapus. Media tetap dapat diedit tanpa RPM.', 'info'); tandaiUbah(); }

  // ----- Nilai, validasi, simpan -----
  function ambilNilai() {
    const o = {};
    ids.forEach(function (k) { const el = $f(k); o[k] = el.type === 'checkbox' ? el.checked : el.value.trim(); });
    o.status = $f('status').value;
    o.bagian = daftar.ambil().map(salinBagianMedia)
      .filter(function (b) { return b.judul || b.isi; });
    if (o.jenis === 'Materi Interaktif') {
      o.pilihan_link = pilihanLink();
      o.tautan = o.pilihan_link === 'sendiri' ? (tautanAman($f('tautan').value) || $f('tautan').value.trim()) : '';
      o.status = 'Final';
    }
    return o;
  }
  function tampilGalat(peta) {
    ids.forEach(function (k) {
      const g = root.querySelector('#g-' + k);
      if (g) { g.textContent = peta[k] || ''; g.hidden = !peta[k]; }
      $f(k).setAttribute('aria-invalid', peta[k] ? 'true' : 'false');
    });
  }
  function wajibDasar(o) {
    const g = {};
    if (!o.jenis) g.jenis = 'Pilih jenis media.';
    if (!o.mapel) g.mapel = 'Mata pelajaran wajib diisi.';
    if (!o.kelas) g.kelas = 'Pilih kelas.';
    if (!o.materi) g.materi = 'Materi wajib diisi.';
    return g;
  }
  function validasi(o) {
    const interaktif = o.jenis === 'Materi Interaktif';
    const salahLink = interaktif && o.pilihan_link === 'sendiri' && !tautanAman(o.tautan);
    const gl = root.querySelector('#g-tautan');
    gl.textContent = salahLink ? 'Isi link yang benar, misalnya https://contoh.com/materi' : '';
    gl.hidden = !salahLink;
    $f('tautan').setAttribute('aria-invalid', salahLink ? 'true' : 'false');
    if (interaktif) return salahLink ? { tautan: gl.textContent } : {};
    const g = wajibDasar(o);
    const tp = /^(\d{4})\/(\d{4})$/.exec(o.tahun_pelajaran);
    if (o.tahun_pelajaran && (!tp || Number(tp[2]) !== Number(tp[1]) + 1)) g.tahun_pelajaran = 'Gunakan format 2026/2027.';
    if (o.status === 'Final') {
      if (!o.bagian.length) g.pengantar = 'Tambahkan minimal satu bagian media untuk dokumen Final.';
      if (!o.tahun_pelajaran) g.tahun_pelajaran = 'Tahun pelajaran wajib diisi untuk dokumen Final.';
      if (!o.semester) g.semester = 'Pilih semester untuk dokumen Final.';
    }
    return g;
  }

  async function simpan() {
    const o = ambilNilai();
    const g = validasi(o);
    tampilGalat(g);
    if (Object.keys(g).length) {
      toast(g.tautan || g.pengantar || 'Periksa kembali isian yang ditandai.', 'galat');
      const pertama = root.querySelector('[aria-invalid="true"]');
      if (pertama) { pertama.scrollIntoView({ block: 'center' }); pertama.focus(); }
      return false;
    }
    if (!o.judul) { o.judul = (o.jenis === 'Materi Interaktif'
      ? [o.jenis, o.mapel, o.kelas ? 'Kelas ' + o.kelas : '', o.materi ? '- ' + o.materi : ''].filter(Boolean).join(' ')
      : 'Media ' + o.jenis + ' ' + o.mapel + ' Kelas ' + o.kelas + ' - ' + o.materi).slice(0, 200); $f('judul').value = o.judul; }
    if (!o.fase) { o.fase = FASE_DARI_KELAS[o.kelas] || ''; $f('fase').value = o.fase; }
    const isi = Object.assign({ versi: 1 }, o);
    KOLOM_MEDIA.forEach(function (k) { delete isi[k]; });
    const json = JSON.stringify(isi);
    if (json.length > 48000) { toast('Isi media terlalu panjang untuk disimpan. Kurangi jumlah atau panjang bagian.', 'galat'); return false; }
    const data = { data_json: json };
    KOLOM_MEDIA.forEach(function (k) { data[k] = o[k]; });
    const tombol = root.querySelector('#b-simpan');
    tombol.disabled = true;
    try {
      let h;
      if (!id) {
        h = await Api.ambil('create', { kategori: 'media', data: data });
        id = h.data.id;
        history.replaceState(null, '', '#/media/' + encodeURIComponent(id));
        Aplikasi.hashSaatIni = location.hash;
      } else {
        h = await Api.ambil('update', { kategori: 'media', id: id, data: data });
      }
      tandaiTersimpan();
      toast(h.pesan, 'sukses');
      return true;
    } catch (err) {
      toast(err.message, 'galat');
      return false;
    } finally {
      tombol.disabled = false;
    }
  }

  function peringatIdentitas() { if (!(Aplikasi.pengaturan || {}).nama_sekolah) toast('Lengkapi nama sekolah di Pengaturan agar header terisi.', 'info'); }
  const mode = function () { return $f('jenis').value === 'Kuis' && root.querySelector('#pilih-dok').value === 'kunci' ? 'kunci' : ''; };
  const htmlSaatIni = async function () { const o = ambilNilai(); return htmlDokumenMedia(o, Aplikasi.pengaturan, mode(), await petaGambarMedia(o)); };

  form.addEventListener('submit', function (e) { e.preventDefault(); simpan(); });
  const adaIsi = function () { if (ambilNilai().bagian.length) return true; toast('Tambahkan minimal satu bagian terlebih dahulu.', 'galat'); return false; };
  root.querySelector('#b-pratinjau').addEventListener('click', async function (e) {
    if (!adaIsi()) return;
    await denganLoading(e.currentTarget, async function () { pratinjauDokumen('Pratinjau media', await htmlSaatIni()); });
  });
  root.querySelector('#b-cetak').addEventListener('click', async function (e) {
    if (!adaIsi()) return;
    await denganLoading(e.currentTarget, async function () { cetakHtml(await htmlSaatIni()); });
  });
  root.querySelector('#b-pdf').addEventListener('click', async function (e) {
    if (!adaIsi()) return;
    toast('Di jendela cetak, pilih Tujuan "Simpan sebagai PDF" dan centang "Grafik latar belakang".', 'info');
    await denganLoading(e.currentTarget, async function () { cetakHtml(await htmlSaatIni()); });
  });
  root.querySelector('#b-tayang').addEventListener('click', async function (e) {
    if (!adaIsi()) return;
    await denganLoading(e.currentTarget, async function () {
      const o = ambilNilai();
      const peta = await petaGambarMedia(o);
      const m = bukaModal({ judul: 'Mode tayang', isi: '<iframe class="pratinjau tayang" title="Mode tayang" sandbox="allow-scripts" allowfullscreen></iframe>', lebar: true, aksi: [
        { label: 'Layar penuh', kelas: 'btn-garis', saatKlik: function (k) { const f = k.el.querySelector('iframe'); if (f.requestFullscreen) f.requestFullscreen(); } },
        { label: 'Tutup', kelas: 'btn-garis', saatKlik: function (k) { k.tutup(); } }] });
      m.el.querySelector('.modal').classList.add('pratinjau-modal');
      m.el.querySelector('iframe').srcdoc = htmlTayangMedia(o, peta);
    });
  });
  if (id) {
    root.querySelector('#b-gandakan').addEventListener('click', async function (e) {
      const tombol = e.currentTarget;
      if (dirty && !(await simpan())) return;
      await denganLoading(tombol, async function () {
        try {
          const h = await Api.ambil('duplicate', { kategori: 'media', id: id });
          toast(h.pesan, 'sukses');
          dirty = false;
          location.hash = '#/media/' + encodeURIComponent(h.data.id);
        } catch (err) { toast(err.message, 'galat'); }
      });
    });
    root.querySelector('#b-hapus').addEventListener('click', async function () {
      if (await hapusDenganKonfirmasi('media', id, $f('judul').value || 'media ini')) { dirty = false; location.hash = '#/media'; }
    });
  }

  // ----- AI -----
  root.querySelector('#ai-draf').addEventListener('click', async function (e) {
    const tombol = e.currentTarget; // e.currentTarget menjadi null setelah await
    const o = ambilNilai();
    const g = wajibDasar(o);
    tampilGalat(g);
    if (Object.keys(g).length) { toast('Isi jenis media, mata pelajaran, kelas, dan materi terlebih dahulu.', 'galat'); return; }
    if ((o.bagian.length || o.pengantar || o.pemantik || o.penutup) &&
      !(await konfirmasi({ judul: 'Ganti isi media?', pesan: 'Isi media yang sudah Anda tulis akan diganti dengan draf AI.', ya: 'Ganti' }))) return;
    const r = sumber.rpm();
    const masukan = { jenis: o.jenis, mapel: o.mapel, kelas: o.kelas, fase: o.fase, materi: o.materi, tujuan: o.tujuan, arahan: o.arahan, jumlah_bagian: o.jumlah_bagian, konteks_rpm: konteksDariRpm(r) };
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('aiMedia', { tugas: 'draf', masukan: masukan }, { timeout: 120000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      ID_TEKS_MEDIA.forEach(function (k) { $f(k).value = h.data[k] || ''; });
      daftar.atur(h.data.bagian.map(salinBagianMedia));
      root.querySelector('#info-ai').hidden = false;
      tandaiUbah();
      toast('Draf AI sudah masuk. Periksa dan sesuaikan dengan kelas Anda.', 'sukses');
    });
  });
}

const daftarMedia = buatHalamanModul({
  kunci: 'media', judul: 'Generator Media Pembelajaran', baru: 'Buat media baru',
  deskripsi: 'Susun presentasi, infografis, kartu belajar, kuis, dan media lain. Isi dapat dibantu AI, lalu dicetak, ditayangkan, atau diunduh sebagai PDF.'
});

Halaman.media = {
  judul: 'Generator Media Pembelajaran',
  render: function (root, param, param2) {
    if (!param) return daftarMedia.render(root);
    return editorMedia(root, param, param === 'baru' ? param2 : '');
  }
};
