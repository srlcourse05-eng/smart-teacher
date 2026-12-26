/* SMART TEACHER — komponen bersama untuk daftar dokumen (dipakai modul dan arsip) */

const Halaman = {}; // registri halaman: Halaman[kunci] = { judul, render(root, param) }
const BISA_EDIT = { rpm: true, lkm: true, media: true, asesmen: true, jurnal: true, laporan: true }; // jenis dokumen yang sudah punya editor

function badgeStatus(status) {
  const final = status === 'Final';
  return '<span class="badge ' + (final ? 'final' : 'draft') + '">' + (final ? 'Final' : 'Draft') + '</span>';
}

// Alamat web yang diketik guru: hanya http/https; "https://" ditambahkan bila tidak ditulis.
function tautanAman(teks) {
  let t = String(teks || '').trim();
  if (!t || /\s/.test(t)) return '';
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(t)) t = 'https://' + t;
  try {
    const u = new URL(t);
    return (u.protocol === 'http:' || u.protocol === 'https:') && u.hostname.indexOf('.') > 0 ? u.href : '';
  } catch (e) { return ''; }
}

function tautanMedia(row) {
  let isi = {};
  try { isi = JSON.parse(row.data_json || '{}'); } catch (e) { isi = {}; }
  return isi.pilihan_link === 'sendiri' ? tautanAman(isi.tautan) : LINK_RUANG_EDUKASI;
}

// Tombol "Buka link" pada daftar media/arsip. Tab dibuka dulu (agar tidak diblokir), lalu alamat diambil.
document.addEventListener('click', async function (e) {
  const t = e.target.closest && e.target.closest('[data-buka-media]');
  if (!t) return;
  const tab = window.open('', '_blank');
  if (tab) { tab.opener = null; tab.document.write('<p style="font-family:sans-serif;padding:20px">Membuka link…</p>'); }
  try {
    const url = tautanMedia((await Api.ambil('get', { kategori: 'media', id: t.dataset.bukaMedia })).data);
    if (!url) throw new Error('Link belum diisi atau tidak valid.');
    if (tab) tab.location.replace(url); else toast('Izinkan pop-up untuk situs ini, lalu klik lagi.', 'galat');
  } catch (err) {
    if (tab) tab.close();
    toast(err.message, 'galat');
  }
});

// Tautan ke berkas PDF yang pernah dibuat (hanya alamat https; dibuka di tab baru).
function htmlTautanPdf(daftar) {
  return (daftar || []).map(function (b) {
    if (!/^https:\/\//i.test(String(b.file_url || ''))) return '';
    const m = /\[([^\]]+)\]\.pdf$/.exec(String(b.judul || ''));
    const nama = m ? 'PDF ' + m[1] : 'PDF';
    return '<a class="btn-ikon tautan-pdf" href="' + esc(b.file_url) + '" target="_blank" rel="noopener noreferrer" title="Buka ' + esc(nama) + ' di Google Drive" aria-label="Buka ' + esc(nama) + '">' + ikon('file-down') + '</a>';
  }).join('');
}

function tabelDokumen(items, opsi) {
  opsi = opsi || {};
  const baris = items.map(function (d) {
    const ui = KATEGORI_UI[d.kategori] || (d.lain && ARSIP_LAIN[d.kategori]) || { label: d.kategori };
    const interaktif = d.kategori === 'media' && d.jenis === 'Materi Interaktif';
    const sub = [d.jenis, d.mapel, d.kelas ? 'Kelas ' + d.kelas : ''].filter(Boolean).join(' · ');
    return '<tr>' +
      (opsi.tampilKategori ? '<td data-label="Jenis"><span class="badge b-' + esc(d.kategori) + '">' + esc(ui.label) + '</span></td>' : '') +
      '<td class="judul-sel"><strong>' + esc(d.judul) + '</strong>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</td>' +
      '<td data-label="Status">' + (d.lain ? '<span class="badge final">Tersimpan</span>' : badgeStatus(d.status)) + '</td>' +
      '<td data-label="Diperbarui">' + esc(waktuRelatif(d.diperbarui)) + '</td>' +
      '<td class="aksi-sel">' +
      (opsi.pdf ? htmlTautanPdf(opsi.pdf[d.kategori + '|' + d.id]) : '') +
      (interaktif ? '<button type="button" class="btn btn-utama btn-kecil" data-buka-media="' + esc(d.id) + '" title="Buka link materi">' + ikon('external-link') + ' Buka link</button>' : '') +
      (opsi.cetak && !interaktif ? '<button type="button" class="btn-ikon" data-cetak="1" data-kat="' + esc(d.kategori) + '" data-id="' + esc(d.id) + '" title="Pratinjau dan cetak" aria-label="Pratinjau dan cetak">' + ikon('printer') + '</button>' : '') +
      (BISA_EDIT[d.kategori] || d.lain ? '<a class="btn-ikon" href="#/' + esc(d.kategori) + '/' + encodeURIComponent(d.id) + '" title="Edit" aria-label="Edit">' + ikon('pencil') + '</a>' : '') +
      (d.lain
        ? '<button type="button" class="btn-ikon bahaya" data-hapus-lain="' + esc(d.id) + '" data-kat="' + esc(d.kategori) + '" data-judul="' + esc(d.judul) + '" title="Hapus" aria-label="Hapus">' + ikon('trash-2') + '</button>'
        : '<button type="button" class="btn-ikon" data-aksi="lihat" data-kat="' + esc(d.kategori) + '" data-id="' + esc(d.id) + '" title="Lihat detail" aria-label="Lihat detail">' + ikon('eye') + '</button>' +
      '<button type="button" class="btn-ikon" data-aksi="duplikat" data-kat="' + esc(d.kategori) + '" data-id="' + esc(d.id) + '" title="Gandakan" aria-label="Gandakan">' + ikon('copy') + '</button>' +
      '<button type="button" class="btn-ikon bahaya" data-aksi="hapus" data-kat="' + esc(d.kategori) + '" data-id="' + esc(d.id) + '" data-judul="' + esc(d.judul) + '" title="Hapus" aria-label="Hapus">' + ikon('trash-2') + '</button>') +
      '</td></tr>';
  }).join('');
  return '<div class="kartu tabel-bungkus"><table class="tabel"><thead><tr>' +
    (opsi.tampilKategori ? '<th>Jenis</th>' : '') +
    '<th>Dokumen</th><th>Status</th><th>Diperbarui</th><th></th></tr></thead><tbody>' + baris + '</tbody></table></div>';
}

function htmlDetail(d) {
  const ui = KATEGORI_UI[d.kategori] || {};
  const baris = [
    ['ID', d.id], ['Jenis', d.jenis], ['Mata pelajaran', d.mapel], ['Kelas', d.kelas], ['Fase', d.fase],
    ['Semester', d.semester], ['Tahun pelajaran', d.tahun_pelajaran], ['Materi', d.materi], ['Alokasi waktu', d.alokasi_waktu],
    ['Tanggal', d.tanggal ? tanggalIndo(d.tanggal) : ''], ['Murid hadir', d.hadir], ['Murid tidak hadir', d.tidak_hadir],
    ['Jumlah soal', d.jumlah_soal],
    ['Periode', d.periode_awal || d.periode_akhir ? tanggalIndo(d.periode_awal) + ' – ' + tanggalIndo(d.periode_akhir) : ''],
    ['Disusun dari RPM', d.sumber_id ? (d.sumber_judul || d.sumber_id) : ''],
    ['Dokumen turunan', d.jumlah_turunan !== undefined ? d.jumlah_turunan + ' dokumen' : ''],
    ['Dibuat', waktuLengkap(d.dibuat)], ['Diperbarui', waktuLengkap(d.diperbarui)]
  ].filter(function (b) { return b[1] !== '' && b[1] !== undefined && b[1] !== null; });

  let isi = '';
  if (d.data_json) {
    let teks = d.data_json;
    try { teks = JSON.stringify(JSON.parse(d.data_json), null, 2); } catch (e) { /* tampilkan apa adanya */ }
    isi = '<div class="detail-isi"><strong>Isi dokumen</strong><pre>' + esc(teks) + '</pre></div>';
  }
  if (d.kategori === 'media' && d.jenis === 'Materi Interaktif') {
    const url = tautanMedia(d);
    isi = url ? '<p class="detail-isi"><strong>Link materi:</strong> <a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" style="word-break:break-all">' + esc(url) + '</a></p>' : '';
  }
  return '<p style="margin-bottom:14px"><span class="badge b-' + esc(d.kategori) + '">' + esc(ui.label || '') + '</span> ' + badgeStatus(d.status) + '</p>' +
    '<dl class="detail-grid">' + baris.map(function (b) { return '<dt>' + esc(b[0]) + '</dt><dd>' + esc(b[1]) + '</dd>'; }).join('') + '</dl>' + isi;
}

// Hapus dokumen dengan konfirmasi; mengembalikan true bila terhapus.
async function hapusDenganKonfirmasi(kat, id, judul) {
  const yakin = await konfirmasi({ judul: 'Hapus dokumen?', pesan: '"' + judul + '" akan dihapus permanen dan tidak dapat dikembalikan.', ya: 'Hapus', bahaya: true });
  if (!yakin) return false;
  let h = await Api.panggil('delete', { kategori: kat, id: id });
  if (!h.ok && h.kode === 'ADA_TURUNAN') {
    const lanjut = await konfirmasi({
      judul: 'RPM memiliki dokumen turunan',
      pesan: h.pesan + ' Dokumen turunan tidak ikut terhapus, tetapi tidak lagi terhubung ke RPM ini. Tetap hapus RPM?',
      ya: 'Tetap hapus', bahaya: true
    });
    if (!lanjut) return false;
    h = await Api.panggil('delete', { kategori: kat, id: id, paksa: true });
  }
  if (h.ok) { toast(h.pesan, 'sukses'); return true; }
  toast(h.pesan, 'galat');
  return false;
}

// Mencetak HTML lewat iframe tersembunyi (pengguna dapat memilih "Simpan sebagai PDF").
function cetakHtml(html) {
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  f.srcdoc = html;
  f.onload = function () {
    try { f.contentWindow.focus(); f.contentWindow.print(); } finally { setTimeout(function () { f.remove(); }, 60000); }
  };
  document.body.appendChild(f);
}

function pratinjauDokumen(judul, html, aksiTambahan) {
  const aksi = [{ label: 'Tutup', kelas: 'btn-garis', saatKlik: function (m) { m.tutup(); } }]
    .concat(aksiTambahan || [])
    .concat([{ label: 'Cetak', kelas: 'btn-utama', saatKlik: function () { cetakHtml(html); } }]);
  const m = bukaModal({ judul: judul, isi: '<iframe class="pratinjau" title="Pratinjau dokumen"></iframe>', lebar: true, aksi: aksi });
  m.el.querySelector('iframe').srcdoc = html;
  m.el.querySelector('.modal').classList.add('pratinjau-modal');
  return m;
}

function unduhBase64(nama, base64, mime) {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type: mime || 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url; a.download = nama;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
}

// Memasang aksi lihat / gandakan / hapus pada tabel lewat event delegation.
function pasangAksiDokumen(root, muatUlang) {
  root.addEventListener('click', async function (e) {
    const tombol = e.target.closest('[data-aksi]');
    if (!tombol || tombol.disabled || !root.contains(tombol)) return;
    const kat = tombol.dataset.kat;
    const id = tombol.dataset.id;
    tombol.disabled = true;
    try {
      if (tombol.dataset.aksi === 'lihat') {
        const h = await Api.ambil('get', { kategori: kat, id: id });
        const d = Object.assign({ kategori: kat }, h.data);
        bukaModal({ judul: d.judul_tampil || 'Detail dokumen', isi: htmlDetail(d), lebar: true, aksi: [{ label: 'Tutup', kelas: 'btn-garis', saatKlik: function (m) { m.tutup(); } }] });
      } else if (tombol.dataset.aksi === 'duplikat') {
        const h = await Api.ambil('duplicate', { kategori: kat, id: id });
        toast(h.pesan, 'sukses');
        await muatUlang();
      } else if (tombol.dataset.aksi === 'hapus') {
        if (await hapusDenganKonfirmasi(kat, id, tombol.dataset.judul)) await muatUlang();
      }
    } catch (err) {
      toast(err.message, 'galat');
    } finally {
      tombol.disabled = false;
    }
  });
}

// Pabrik halaman modul: daftar dokumen tersimpan + info tahap pengembangan.
function buatHalamanModul(cfg) {
  const ui = KATEGORI_UI[cfg.kunci];
  return {
    judul: cfg.judul,
    render: async function (root) {
      root.innerHTML =
        '<div class="judul-halaman"><div><h1>' + esc(cfg.judul) + '</h1><p>' + esc(cfg.deskripsi) + '</p></div>' +
        (cfg.baru ? '<a class="btn btn-utama" href="#/' + cfg.kunci + '/baru">' + ikon('plus') + ' ' + esc(cfg.baru) + '</a>' : '') + '</div>' +
        (cfg.tahap ? '<div class="banner-tahap"><div class="titik">' + ikon('construction') + '</div><div>' +
        '<h4>' + esc(cfg.generator) + ' dibuka pada Tahap ' + cfg.tahap + '</h4>' +
        '<p>Halaman ini sudah terhubung ke database. Dokumen yang tersimpan akan tampil di bawah.</p>' +
        '<ul>' + cfg.fitur.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></div></div>' : '') +
        '<div id="tambahan"></div>' +
        '<div class="toolbar"><div class="cari">' + ikon('search') + '<input class="input" type="search" id="cari" placeholder="Cari ' + esc(ui.label.toLowerCase()) + '…" aria-label="Cari dokumen"></div>' +
        '<select class="pilih" id="status" aria-label="Filter status"><option value="">Semua status</option><option>Draft</option><option>Final</option></select>' +
        '<button type="button" class="btn btn-garis" id="muat">' + ikon('refresh-cw') + ' Muat ulang</button></div>' +
        '<div id="hasil">' + htmlSkeleton(5) + '</div>';
      muatIkon();

      const hasil = root.querySelector('#hasil');
      const terbuka = {};
      ingatFolder(hasil, terbuka);
      async function muat() {
        hasil.innerHTML = htmlSkeleton(5);
        try {
          const h = await Api.ambil('list', { kategori: cfg.kunci, q: root.querySelector('#cari').value, status: root.querySelector('#status').value });
          const d = h.data;
          if (!d.items.length) {
            const disaring = root.querySelector('#cari').value || root.querySelector('#status').value;
            hasil.innerHTML = '<div class="kartu">' + htmlKosong(ui.ikon, disaring ? 'Tidak ada hasil' : 'Belum ada ' + ui.label, disaring ? 'Ubah kata kunci atau filter pencarian.' : 'Dokumen yang Anda simpan akan muncul di sini.') + '</div>';
          } else {
            const disaring = root.querySelector('#cari').value || root.querySelector('#status').value;
            const folder = kelompokMapel(d.items);
            hasil.innerHTML = '<p class="jumlah-hasil">' + d.total + ' dokumen</p>' + folder.map(function (f) {
              const isi = f[1].slice().sort(function (a, b) { return String(a.kelas).localeCompare(String(b.kelas)); });
              return htmlFolder(f[0], isi.length, tabelDokumen(isi), disaring || folder.length === 1 || terbuka[f[0]]);
            }).join('');
          }
        } catch (err) {
          hasil.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>';
        }
        muatIkon();
      }
      root.querySelector('#cari').addEventListener('input', debounce(muat, 300));
      root.querySelector('#status').addEventListener('change', muat);
      root.querySelector('#muat').addEventListener('click', muat);
      root.addEventListener('click', function (e) { if (e.target.closest('[data-muat-ulang]')) muat(); });
      pasangAksiDokumen(hasil, muat);
      if (cfg.tambahan) cfg.tambahan(root.querySelector('#tambahan'));
      await muat();
    }
  };
}
