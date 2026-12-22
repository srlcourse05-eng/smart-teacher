/* SMART TEACHER — Generator Media Pembelajaran (Tahap 5): daftar, editor, bantuan AI, pratinjau, mode tayang, cetak, dan PDF */

const JENIS_MEDIA = ['Presentasi', 'Ringkasan Materi', 'Infografis', 'Poster Edukasi', 'Kartu Belajar', 'Flashcard', 'Peta Konsep', 'Cerita Bergambar', 'Kuis', 'Materi Interaktif'];
const RAGAM_MEDIA = {
  'Presentasi': 'slide', 'Materi Interaktif': 'slide', 'Ringkasan Materi': 'dokumen', 'Infografis': 'panel', 'Poster Edukasi': 'poster',
  'Kartu Belajar': 'kartu', 'Flashcard': 'flashcard', 'Peta Konsep': 'peta', 'Cerita Bergambar': 'cerita', 'Kuis': 'kuis'
};
const NAMA_BAGIAN_MEDIA = {
  'Presentasi': 'Slide', 'Materi Interaktif': 'Layar', 'Ringkasan Materi': 'Subbab', 'Infografis': 'Panel', 'Poster Edukasi': 'Panel',
  'Kartu Belajar': 'Kartu', 'Flashcard': 'Kartu', 'Peta Konsep': 'Cabang', 'Cerita Bergambar': 'Adegan', 'Kuis': 'Pertanyaan'
};
const LABEL_ISI_MEDIA = {
  'Presentasi': 'Isi slide (satu poin per baris)', 'Materi Interaktif': 'Isi layar dan tantangan untuk murid', 'Ringkasan Materi': 'Isi subbab',
  'Infografis': 'Fakta atau poin (satu per baris)', 'Poster Edukasi': 'Pesan singkat panel', 'Kartu Belajar': 'Penjelasan dan contoh',
  'Flashcard': 'Sisi belakang (jawaban / penjelasan)', 'Peta Konsep': 'Kata kunci atau contoh (satu per baris)', 'Cerita Bergambar': 'Narasi atau dialog adegan',
  'Kuis': 'Jawaban yang benar (kunci)'
};
const KOLOM_MEDIA = ['judul', 'jenis', 'mapel', 'kelas', 'materi', 'status', 'sumber_id'];
const ID_TEKS_MEDIA = ['pengantar', 'pemantik', 'penutup', 'catatan_guru'];
const NILAI_AWAL_MEDIA = { status: 'Draft', tema: 'Biru Ceria', jumlah_bagian: '6', ruang_ilustrasi: true };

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
  ],
  tampilan: [
    { id: 'tema', label: 'Desain / warna', tipe: 'select', pilihan: Object.keys(TEMA_LKM) },
    { id: 'ruang_ilustrasi', tipe: 'cek', label: 'Tampilkan ruang ilustrasi (dengan ide gambar) pada tiap bagian' }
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

// ---------- Dokumen cetak ----------

function cssMedia(d) {
  const t = TEMA_LKM[d.tema] || TEMA_LKM['Biru Ceria'];
  return cssLkm({ tema: d.tema, ukuran_huruf: 'Normal' }) +
    'td.sh,td.sb{border:2px solid ' + t.utama + ';padding:7px 10px}td.sh{background:' + t.utama + ';color:#fff;font-weight:bold;font-size:13pt}td.sb{background:#fff}' +
    'table.slide{margin:0 0 12px;page-break-inside:avoid}span.sn{background:' + t.aksen + ';color:#1f2937;font-size:9.5pt;padding:1px 7px;margin-right:6px}' +
    'td.pn{width:50%;vertical-align:top;border:2px solid ' + t.utama + ';padding:0}div.ph{background:' + t.utama + ';color:#fff;font-weight:bold;padding:6px 10px}div.pb{padding:8px 10px}table.panel{margin-bottom:10px;page-break-inside:avoid}' +
    'td.kt{width:50%;vertical-align:top;border:2px dashed #64748b;padding:10px;height:120px}td.kt span.kj{display:block;font-weight:bold;font-size:13pt;color:' + t.utama + '}td.fk{width:50%;border:2px dashed #64748b;padding:12px;height:130px;text-align:center;vertical-align:middle;font-size:14pt;font-weight:bold}' +
    'td.pusat{border:3px solid ' + t.utama + ';background:' + t.terang + ';color:' + t.utama + ';text-align:center;font-weight:bold;font-size:15pt;padding:10px}td.panah{border:0;text-align:center;font-size:16pt;color:' + t.utama + '}td.cb{width:33%;vertical-align:top;border:2px solid ' + t.utama + ';padding:0}' +
    'td.cg{width:55%;border:0;padding:0 8px 0 0;vertical-align:top}td.ct{border:0;vertical-align:top;padding:4px 0 0 8px}table.cerita{margin-bottom:12px;page-break-inside:avoid}' +
    'p.slogan{text-align:center;font-size:14pt;font-weight:bold;color:' + t.utama + ';margin:8px 0}div.penutup{background:' + t.terang + ';color:' + t.utama + ';font-weight:bold;text-align:center;padding:8px;margin-top:10px}span.ide{font-style:italic;font-size:9.5pt}' +
    'p.label{font-weight:bold;color:' + t.utama + ';margin:6px 0 2px}table.kunci td{border:1px solid #475569;padding:5px 8px}';
}

function bagianMedia(d) {
  return (d.bagian || []).filter(function (b) { return b && (String(b.judul || '').trim() || String(b.isi || '').trim()); });
}

function htmlDokumenMedia(d, s, mode) {
  s = s || {};
  const jenis = d.jenis || 'Presentasi';
  const ragam = RAGAM_MEDIA[jenis] || 'slide';
  const nama = NAMA_BAGIAN_MEDIA[jenis] || 'Bagian';
  const t = TEMA_LKM[d.tema] || TEMA_LKM['Biru Ceria'];
  const items = bagianMedia(d);
  const judul = d.judul || ('Media ' + jenis + ' ' + (d.mapel || '') + ' Kelas ' + (d.kelas || '') + ' - ' + (d.materi || ''));
  let no = 0;
  const bag = function (j, isi) { no++; return '<table class="bag"><tr><td class="no">' + no + '</td><td class="tt">' + esc(j) + '</td></tr></table>' + isi; };
  const ilu = function (ide, tinggi) {
    return d.ruang_ilustrasi ? '<table class="gambar"><tr><td style="height:' + (tinggi || 60) + 'px">' + (ide ? '<span class="ide">Ide gambar: ' + esc(ide) + '</span>' : 'Ruang ilustrasi') + '</td></tr></table>' : '';
  };
  const poin = function (x) { const b = barisLkm(x); return b.length > 1 ? '<ul>' + b.map(function (y) { return '<li>' + esc(y) + '</li>'; }).join('') + '</ul>' : b.length ? '<p>' + esc(b[0]) + '</p>' : ''; };
  const kotak = function (label, teks) { return teks ? '<p class="label">' + esc(label) + '</p><table class="kotak"><tr><td>' + teksKeHtml(teks) + '</td></tr></table>' : ''; };
  const pantik = barisLkm(d.pemantik);
  const kotakPemantik = pantik.length ? '<p class="label">Pertanyaan pemantik</p><table class="kotak"><tr><td><ul>' + pantik.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></td></tr></table>' : '';

  const kepala = htmlKopSekolah(s) + '<table class="judul"><tr><td class="u">' + (mode === 'kunci' ? 'KUNCI JAWABAN KUIS' : 'MEDIA PEMBELAJARAN') + '</td></tr><tr><td class="j">' + esc(judul) + '</td></tr>' +
    '<tr><td class="jn">' + esc(String(jenis).toUpperCase()) + (d.mapel ? ' · ' + esc(d.mapel) : '') + (d.kelas ? ' · KELAS ' + esc(d.kelas) : '') + '</td></tr></table>';

  const kisi = function (isiHtml) {   // grid dua kolom
    let h = '<table class="panel">';
    for (let i = 0; i < isiHtml.length; i += 2) h += '<tr>' + isiHtml[i] + (isiHtml[i + 1] || '<td style="border:0"></td>') + '</tr>';
    return h + '</table>';
  };

  let isi = '';
  if (ragam === 'slide') {
    isi = kotak('Pengantar', d.pengantar) + kotakPemantik + '<p class="label">&nbsp;</p>' +
      items.map(function (b, i) {
        return '<table class="slide"><tr><td class="sh"><span class="sn">' + esc(nama) + ' ' + (i + 1) + '</span>' + esc(b.judul) + '</td></tr><tr><td class="sb">' + poin(b.isi) + ilu(b.ide) + '</td></tr></table>';
      }).join('') + (d.penutup ? '<div class="penutup">' + esc(d.penutup) + '</div>' : '');
  } else if (ragam === 'dokumen') {
    isi = (d.pengantar ? bag('Pengantar', teksKeHtml(d.pengantar)) : '') + (pantik.length ? bag('Pertanyaan Pemantik', '<ul>' + pantik.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>') : '') +
      items.map(function (b) { return bag(b.judul || nama, teksKeHtml(b.isi) + ilu(b.ide, 50)); }).join('') + (d.penutup ? bag('Kesimpulan', teksKeHtml(d.penutup)) : '');
  } else if (ragam === 'panel' || ragam === 'poster') {
    const panel = items.map(function (b) { return '<td class="pn"><div class="ph">' + esc(b.judul) + '</div><div class="pb">' + poin(b.isi) + ilu(b.ide, ragam === 'poster' ? 80 : 60) + '</div></td>'; });
    isi = (ragam === 'poster' ? (d.pengantar ? '<p class="slogan">' + esc(d.pengantar) + '</p>' : '') + (d.ruang_ilustrasi ? '<table class="gambar"><tr><td style="height:200px">Ruang ilustrasi utama poster</td></tr></table>' : '') + '<p class="label">&nbsp;</p>'
      : kotak('Pengantar', d.pengantar) + kotakPemantik + '<p class="label">&nbsp;</p>') + kisi(panel) + (d.penutup ? '<div class="penutup">' + esc(d.penutup) + '</div>' : '');
  } else if (ragam === 'kartu') {
    isi = '<p class="label">Gunting sepanjang garis putus-putus.</p>' + kisi(items.map(function (b, i) { return '<td class="kt"><span class="kj">' + (i + 1) + '. ' + esc(b.judul) + '</span>' + poin(b.isi) + '</td>'; }));
  } else if (ragam === 'flashcard') {
    isi = '<p class="label">SISI DEPAN</p>' + kisi(items.map(function (b, i) { return '<td class="fk">' + (i + 1) + '. ' + esc(b.judul) + '</td>'; })) +
      '<div style="page-break-before:always"></div><p class="label">SISI BELAKANG (urutan sama dengan sisi depan; cetak bolak-balik atau tempel di belakang kartu)</p>' +
      kisi(items.map(function (b, i) { return '<td class="fk" style="font-size:11pt;font-weight:normal">' + (i + 1) + '. ' + esc(String(b.isi || '').replace(/\n+/g, '; ')) + '</td>'; }));
  } else if (ragam === 'peta') {
    let h = '<table class="peta" style="margin-top:10px"><tr><td class="pusat" colspan="3">' + esc(d.materi || judul) + '</td></tr><tr><td class="panah" colspan="3">&darr;</td></tr>';
    for (let i = 0; i < items.length; i += 3) {
      h += '<tr>';
      for (let j = i; j < i + 3; j++) {
        const b = items[j];
        h += b ? '<td class="cb"><div class="ph" style="background:' + t.terang + ';color:' + t.utama + '">' + esc(b.judul) + '</div><div class="pb">' + poin(b.isi) + '</div></td>' : '<td style="border:0"></td>';
      }
      h += '</tr><tr><td colspan="3" style="border:0;height:8px"></td></tr>';
    }
    isi = h + '</table>';
  } else if (ragam === 'cerita') {
    isi = kotak('Pengantar', d.pengantar) + '<p class="label">&nbsp;</p>' + items.map(function (b, i) {
      return '<table class="cerita"><tr><td class="cg"><table class="gambar"><tr><td style="height:120px">' + (b.ide ? '<span class="ide">Ide gambar: ' + esc(b.ide) + '</span>' : 'Ruang gambar') + '</td></tr></table></td>' +
        '<td class="ct"><span class="kj" style="font-weight:bold;color:' + t.utama + '">' + (i + 1) + '. ' + esc(b.judul) + '</span>' + teksKeHtml(b.isi) + '</td></tr></table>';
    }).join('') + (d.penutup ? '<div class="penutup">' + esc(d.penutup) + '</div>' : '');
  } else if (ragam === 'kuis') {
    if (mode === 'kunci') {
      isi = '<table class="kunci"><tr><td style="width:8%"><b>No</b></td><td><b>Pertanyaan</b></td><td style="width:35%"><b>Jawaban</b></td></tr>' +
        items.map(function (b, i) { return '<tr><td>' + (i + 1) + '</td><td>' + esc(b.judul) + '</td><td>' + esc(String(b.isi || '').replace(/\n+/g, '; ')) + '</td></tr>'; }).join('') + '</table>';
    } else {
      isi = '<table class="idn"><tr><td class="l">Nama murid</td><td colspan="3">&nbsp;</td></tr><tr><td class="l">Kelas</td><td class="v">' + esc(d.kelas || '') + '&nbsp;</td><td class="l">Hari / tanggal</td><td class="v">&nbsp;</td></tr></table>' +
        (d.pengantar ? '<p class="label">Petunjuk</p><p>' + esc(d.pengantar) + '</p>' : '') +
        items.map(function (b, i) { return '<table class="soal"><tr><td class="ns">' + (i + 1) + '</td><td class="isi">' + esc(b.judul) + htmlGaris(2) + '</td></tr></table>'; }).join('');
    }
  }
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Media ' + esc(d.mapel || '') + '</title><style>' + CSS_DOKUMEN + cssMedia(d) + '</style></head><body>' + kepala + isi + '</body></html>';
}

// Mode tayang: slide interaktif (panah / tombol / klik kartu). Skrip hanya berjalan di iframe ber-sandbox pada layar guru.
function htmlTayangMedia(d) {
  const t = TEMA_LKM[d.tema] || TEMA_LKM['Biru Ceria'];
  const balik = ['Kartu Belajar', 'Flashcard', 'Kuis'].indexOf(d.jenis) >= 0;
  const layar = [{ t: d.judul || ('Media ' + (d.materi || '')), i: [d.mapel, d.kelas ? 'Kelas ' + d.kelas : '', d.materi].filter(Boolean).join(' · ') + (d.pengantar ? '\n\n' + d.pengantar : ''), c: 1 }];
  const pantik = barisLkm(d.pemantik);
  if (pantik.length) layar.push({ t: 'Pertanyaan pemantik', i: pantik.map(function (x) { return '• ' + x; }).join('\n') });
  bagianMedia(d).forEach(function (b) { layar.push({ t: b.judul, i: b.isi, f: balik ? 1 : 0 }); });
  if (d.penutup) layar.push({ t: 'Penutup', i: d.penutup });
  const data = JSON.stringify(layar).replace(/</g, '\\u003c');
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>' +
    '*{box-sizing:border-box}body{margin:0;font-family:Arial,Helvetica,sans-serif;background:' + t.terang + ';color:#0f172a;height:100vh;display:flex;flex-direction:column}' +
    '#k{flex:1;margin:14px;background:#fff;border:4px solid ' + t.utama + ';border-radius:18px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:24px;cursor:pointer;overflow:auto}' +
    '#j{font-size:clamp(24px,5vw,44px);font-weight:bold;color:' + t.utama + ';margin:0 0 14px}#i{font-size:clamp(17px,3vw,28px);line-height:1.5;white-space:pre-wrap;max-width:900px}#p{font-size:14px;color:#64748b;margin-top:16px}' +
    '#n{display:flex;gap:10px;align-items:center;justify-content:center;padding:0 14px 14px}button{font:inherit;font-size:16px;padding:10px 22px;border:0;border-radius:12px;background:' + t.utama + ';color:#fff;cursor:pointer}button:disabled{opacity:.4}#h{min-width:70px;text-align:center;color:#334155}' +
    '</style></head><body><div id="k"><h1 id="j"></h1><div id="i"></div><div id="p"></div></div><div id="n"><button id="b">&larr; Kembali</button><span id="h"></span><button id="m">Lanjut &rarr;</button></div>' +
    '<script>var L=' + data + ',x=0,o=false;function g(){var s=L[x],a=document.getElementById("j"),b=document.getElementById("i"),c=document.getElementById("p");' +
    'a.textContent=s.t||"";if(s.f&&!o){b.textContent="";c.textContent="Klik kartu atau tekan Spasi untuk melihat jawaban"}else{b.textContent=s.i||"";c.textContent=s.f?"Klik lagi untuk kembali ke pertanyaan":""}' +
    'document.getElementById("h").textContent=(x+1)+" / "+L.length;document.getElementById("b").disabled=x===0;document.getElementById("m").disabled=x===L.length-1}' +
    'function m(d){var y=x+d;if(y<0||y>=L.length)return;x=y;o=false;g()}function f(){if(L[x].f){o=!o;g()}}' +
    'document.getElementById("b").onclick=function(e){e.stopPropagation();m(-1)};document.getElementById("m").onclick=function(e){e.stopPropagation();m(1)};document.getElementById("k").onclick=f;' +
    'document.onkeydown=function(e){if(e.key==="ArrowRight")m(1);else if(e.key==="ArrowLeft")m(-1);else if(e.key===" "||e.key==="Enter"){e.preventDefault();f()}};g();<\/script></body></html>';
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
    htmlBagianForm('sparkles', 'Arahan untuk AI', 'AI menyusun draf dari identitas di atas. Anda yang memeriksa dan menyimpan.', grid(FIELD_MEDIA.ai),
      '<div class="ai-bar"><button type="button" class="btn btn-garis btn-kecil" id="ai-draf">' + ikon('sparkles') + ' Susun media dengan AI</button><span class="hint">Bisa memakan waktu hingga satu menit.</span></div>') +
    htmlBagianForm('pencil-line', 'Isi Media', 'Pengantar, bagian-bagian media, dan penutup.',
      grid(FIELD_MEDIA.teks) + '<div class="item-judul"><h4 id="judul-bagian">Bagian</h4></div><div id="daftar-bagian"></div>' +
      '<p style="margin:12px 0"><button type="button" class="btn btn-garis" id="tambah-bagian">' + ikon('plus') + ' <span id="teks-tambah">Tambah bagian</span></button></p>' + grid(FIELD_MEDIA.penutup)) +
    htmlBagianForm('palette', 'Tampilan', 'Warna dan ruang ilustrasi. Pembuatan gambar belum otomatis: gunakan ruang ilustrasi dan ide gambar.', grid(FIELD_MEDIA.tampilan)) +
    htmlStatusDokumen(d, 'memiliki minimal satu bagian, tahun pelajaran, dan semester') +
    '<div class="aksi-form">' +
    '<a class="btn btn-garis" href="#/media">Kembali</a>' +
    '<select class="pilih pilih-dok" id="pilih-dok" aria-label="Dokumen kuis" hidden><option value="">Lembar kuis murid</option><option value="kunci">Kunci jawaban</option></select>' +
    '<button type="button" class="btn btn-garis" id="b-tayang">' + ikon('monitor-play') + ' Tayangkan</button>' +
    '<button type="button" class="btn btn-garis" id="b-pratinjau">' + ikon('eye') + ' Pratinjau</button>' +
    '<button type="button" class="btn btn-garis" id="b-cetak">' + ikon('printer') + ' Cetak</button>' +
    '<button type="button" class="btn btn-garis" id="b-pdf">' + ikon('file-down') + ' Unduh PDF</button>' +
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
  const daftar = buatDaftarItem({
    el: root.querySelector('#daftar-bagian'), saatUbah: tandaiUbah, maks: 20,
    baru: function () { return { judul: '', isi: '', ide: '' }; },
    html: function (b, i) {
      const jenis = $f('jenis').value;
      return '<div class="item-kartu" data-i="' + i + '"><div class="item-kepala"><strong>' + esc(NAMA_BAGIAN_MEDIA[jenis] || 'Bagian') + ' ' + (i + 1) + '</strong>' + htmlAksiItem() + '</div><div class="form-grid">' +
        '<div class="field penuh"><label>' + (jenis === 'Kuis' ? 'Pertanyaan' : 'Judul') + '</label><input class="input" data-k="judul" maxlength="120" value="' + esc(b.judul) + '"></div>' +
        '<div class="field penuh"><label>' + esc(LABEL_ISI_MEDIA[jenis] || 'Isi') + '</label><textarea class="textarea" data-k="isi" rows="3" maxlength="600">' + esc(b.isi) + '</textarea></div>' +
        '<div class="field penuh"><label>Ide ilustrasi / prompt gambar <span class="opsional">(opsional)</span></label><input class="input" data-k="ide" maxlength="200" value="' + esc(b.ide) + '"></div></div></div>';
    }
  });
  daftar.atur((d.bagian || []).map(function (b) { return { judul: b.judul || '', isi: b.isi || '', ide: b.ide || '' }; }));
  root.querySelector('#tambah-bagian').addEventListener('click', function () { daftar.tambah(); });

  function perbaruiJenis() {
    const jenis = $f('jenis').value;
    root.querySelector('#judul-bagian').textContent = (NAMA_BAGIAN_MEDIA[jenis] || 'Bagian') + ' media';
    root.querySelector('#teks-tambah').textContent = 'Tambah ' + (NAMA_BAGIAN_MEDIA[jenis] || 'bagian').toLowerCase();
    root.querySelector('#pilih-dok').hidden = jenis !== 'Kuis';
    root.querySelector('#b-tayang').hidden = !jenis;
    daftar.gambar();
  }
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
    o.bagian = daftar.ambil().map(function (b) { return { judul: String(b.judul).trim(), isi: String(b.isi).trim(), ide: String(b.ide).trim() }; })
      .filter(function (b) { return b.judul || b.isi; });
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
      toast(g.pengantar || 'Periksa kembali isian yang ditandai.', 'galat');
      const pertama = root.querySelector('[aria-invalid="true"]');
      if (pertama) { pertama.scrollIntoView({ block: 'center' }); pertama.focus(); }
      return false;
    }
    if (!o.judul) { o.judul = ('Media ' + o.jenis + ' ' + o.mapel + ' Kelas ' + o.kelas + ' - ' + o.materi).slice(0, 200); $f('judul').value = o.judul; }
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
  const htmlSaatIni = function () { return htmlDokumenMedia(ambilNilai(), Aplikasi.pengaturan, mode()); };

  form.addEventListener('submit', function (e) { e.preventDefault(); simpan(); });
  root.querySelector('#b-pratinjau').addEventListener('click', function () { peringatIdentitas(); pratinjauDokumen('Pratinjau media', htmlSaatIni()); });
  root.querySelector('#b-cetak').addEventListener('click', function () { peringatIdentitas(); cetakHtml(htmlSaatIni()); });
  root.querySelector('#b-tayang').addEventListener('click', function () {
    const o = ambilNilai();
    if (!o.bagian.length) { toast('Tambahkan minimal satu bagian terlebih dahulu.', 'galat'); return; }
    const m = bukaModal({ judul: 'Mode tayang', isi: '<iframe class="pratinjau tayang" title="Mode tayang" sandbox="allow-scripts"></iframe>', lebar: true, aksi: [{ label: 'Tutup', kelas: 'btn-garis', saatKlik: function (k) { k.tutup(); } }] });
    m.el.querySelector('.modal').classList.add('pratinjau-modal');
    m.el.querySelector('iframe').srcdoc = htmlTayangMedia(o);
  });
  root.querySelector('#b-pdf').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    if (dirty || !id) { if (!(await simpan())) return; }
    peringatIdentitas();
    const html = htmlSaatIni();
    if (html.length > 100000) { toast('Dokumen terlalu besar untuk dibuat PDF di server. Kurangi isi, atau gunakan Cetak lalu "Simpan sebagai PDF".', 'galat'); return; }
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('pdfDokumen', { kategori: 'media', id: id, html: html, varian: mode() ? 'Kunci Jawaban' : '' }, { timeout: 120000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      unduhBase64(h.data.nama, h.data.base64);
      toast('PDF diunduh dan disimpan di Google Drive.', 'sukses');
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
      daftar.atur(h.data.bagian.map(function (b) { return { judul: b.judul || '', isi: b.isi || '', ide: b.ide || '' }; }));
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
