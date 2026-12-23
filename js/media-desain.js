/* SMART TEACHER — Desain hasil Media Pembelajaran (mengikuti contoh desain guru).
   Semua gambar/teks dibuat dengan HTML + CSS, sehingga tulisan selalu tepat dan bisa diedit.
   Cetak atau "Simpan sebagai PDF" lewat peramban. */

const LINK_RUANG_EDUKASI = 'https://srlcourse05-eng.github.io/ruang-web-edukasi/';
const WARNA_MEDIA = ['#f59e0b', '#38bdf8', '#a78bfa', '#2dd4bf', '#fb7185', '#84cc16', '#f97316', '#60a5fa'];
const TATA_MEDIA = {
  'Presentasi': ['Daftar', 'Kartu', 'Angka Besar', 'Dua Kolom', 'Alur'],
  'Ringkasan Materi': ['Poin', 'Kotak', 'Nomor']
};

// Baris isian tanpa tanda daftar ("- ", "• ", "1. "). Tanda **tebal** tetap dipertahankan.
function barisMedia(t) {
  return String(t || '').split(/\r?\n/).map(function (x) { return x.replace(/^\s*(?:[-•]\s+|\*\s+|\d+[.)]\s+)/, '').trim(); }).filter(Boolean);
}
function tebalMedia(t) { return esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
// "Judul: keterangan" -> {k, v}. Tanpa titik dua: k kosong.
function pasanganMedia(x) {
  const m = /^([^:]{1,60}):\s*(.*)$/.exec(x);
  return m ? { k: m[1].replace(/\*\*/g, '').trim(), v: m[2].trim() } : { k: '', v: x };
}
// Pilihan kuis: satu per baris, jawaban benar diberi tanda * di akhir.
function opsiKuisMedia(isi) {
  const b = barisMedia(isi);
  let benar = -1;
  const o = b.map(function (x, i) {
    if (/(\*|\(benar\))\s*$/i.test(x)) { benar = i; x = x.replace(/\s*(\*|\(benar\))\s*$/i, ''); }
    return x.replace(/^[A-Da-d][.)]\s+/, '').trim();
  });
  return o.length >= 2 && o.length <= 4 && benar >= 0 ? { opsi: o, benar: benar } : { opsi: [], benar: -1, jawaban: b.join('; ') };
}

function bagianMedia(d) {
  return (d.bagian || []).filter(function (b) { return b && (String(b.judul || '').trim() || String(b.isi || '').trim()); });
}
function jenjangMedia(d) { return d.kelas ? 'Kelas ' + d.kelas + ' SD' : 'SD'; }
function gambarMedia(b, peta, kelas, cadangan) {
  const src = ilustrasiAman((peta || {})[b.g]);
  return src ? '<img class="' + kelas + '" src="' + src + '" alt="">' : '<div class="' + kelas + ' kosong">' + (cadangan || '') + '</div>';
}
function potong_(arr, n) { const h = []; for (let i = 0; i < arr.length; i += n) h.push(arr.slice(i, i + n)); return h; }

const SERIF_MEDIA = 'Lora,Georgia,"Times New Roman",serif';
const SANS_MEDIA = '"DM Sans","Segoe UI",Arial,Helvetica,sans-serif';
const BINTANG_MEDIA = 'radial-gradient(1.5px 1.5px at 8% 12%,#fff8,transparent),radial-gradient(1px 1px at 23% 67%,#fff6,transparent),radial-gradient(1.5px 1.5px at 41% 23%,#fff5,transparent),' +
  'radial-gradient(1px 1px at 57% 81%,#fff7,transparent),radial-gradient(2px 2px at 71% 9%,#fff6,transparent),radial-gradient(1px 1px at 86% 47%,#fff8,transparent),radial-gradient(1.5px 1.5px at 93% 88%,#fff5,transparent),radial-gradient(1px 1px at 4% 90%,#fff6,transparent)';

// ---------- Kartu Belajar ----------
function mediaKartu(d, judul) {
  const baris = bagianMedia(d).map(function (b, i) {
    const no = (i < 9 ? '0' : '') + (i + 1);
    return '<div class="baris"><div class="depan"><div class="kk">KARTU ' + no + (b.label ? ' • ' + esc(String(b.label).toUpperCase()) : '') + '</div><div class="istilah">' + esc(b.judul) + '</div>' +
      (b.petunjuk ? '<div class="ptj"><i>Petunjuk:</i> ' + tebalMedia(b.petunjuk) + '</div>' : '') + '</div><div class="lipat"><span>✂</span></div>' +
      '<div class="belakang"><div class="jw">JAWABAN</div><div>' + barisMedia(b.isi).map(tebalMedia).join('<br>') + '</div>' + (b.fakta ? '<div class="fakta">' + tebalMedia(b.fakta).replace(/^([^:<]{1,20}:)/, '<b>$1</b>') + '</div>' : '') + '</div></div>';
  }).join('');
  return {
    lebar: 794,
    css: '@page{size:A4;margin:14mm 12mm}.kertas{width:794px;padding:36px;background:#fff}@media print{.kertas{width:auto;padding:0}}' +
      '.kick{color:#d97706;font-weight:700;font-size:11px;letter-spacing:.6px}h1{font-family:' + SERIF_MEDIA + ';font-size:25px;margin:2px 0 6px;color:#0f172a}.meta{font-size:12px;color:#475569;padding-bottom:12px;border-bottom:3px solid #0f766e}' +
      '.kepala,.baris{display:grid;grid-template-columns:1fr 46px 1fr}.kepala{font-size:11px;font-weight:700;color:#475569;padding:12px 0 8px;border-bottom:1px solid #cbd5e1;margin-bottom:12px}.kepala span:nth-child(2){text-align:center}' +
      '.baris{margin-bottom:12px;break-inside:avoid;page-break-inside:avoid;min-height:150px}.depan{background:#0f172a;color:#fff;border-radius:8px;padding:16px 18px}.kk{color:#fbbf24;font-size:10.5px;font-weight:700;letter-spacing:.4px}' +
      '.istilah{font-family:' + SERIF_MEDIA + ';font-size:22px;font-weight:700;margin:8px 0 10px}.ptj{font-size:11.5px;color:#cbd5e1;border-top:1px solid #334155;padding-top:8px}' +
      '.lipat{position:relative;border:0}.lipat:before{content:"";position:absolute;left:50%;top:0;bottom:0;border-left:2px dashed #94a3b8}.lipat span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#fff;color:#64748b;padding:2px}' +
      '.belakang{border:1.5px solid #0f766e;border-radius:8px;padding:14px 16px;font-size:12.5px}.jw{color:#0f766e;font-weight:700;font-size:10.5px;margin-bottom:6px}.fakta{border-top:1px solid #e2e8f0;margin-top:10px;padding-top:7px;font-size:11.5px;color:#475569}' +
      '.cara{border:1px solid #e2e8f0;border-left:4px solid #d97706;border-radius:6px;padding:10px 14px;font-size:11.5px;margin-top:16px;break-inside:avoid}.kaki{border-top:1px solid #e2e8f0;margin-top:22px;padding-top:8px;font-size:10px;color:#64748b}',
    badan: '<div class="kertas"><div class="kick">MEDIA PEMBELAJARAN INTERAKTIF</div><h1>Kartu Belajar (Flashcards)</h1><div class="meta"><b>Topik:</b> ' + esc(d.materi) + ' &nbsp;|&nbsp; <b>Petunjuk:</b> Gunting setiap baris kartu, lalu lipat di garis putus-putus tengah.</div>' +
      '<div class="kepala"><span>SISI DEPAN (PERTANYAAN / KONSEP)</span><span>LIPAT</span><span>SISI BELAKANG (JAWABAN / PENJELASAN)</span></div>' + baris +
      '<div class="cara"><b>Cara Menggunakan di Kelas:</b> Cetak lembar ini pada kertas tebal (karton / art paper). Gunting setiap baris kartu secara mendatar, lalu lipat di bagian tengah agar sisi depan (gelap) dan sisi belakang (terang) menempel menjadi satu kartu bolak-balik.</div>' +
      '<div class="kaki">Kartu Belajar: ' + esc(d.materi) + ' · ' + esc(d.mapel) + ' · ' + esc(jenjangMedia(d)) + '</div></div>'
  };
}

// ---------- Ringkasan Materi ----------
function isiRingkasan_(b) {
  let h = '', daftar = [], tabel = [];
  const tagDaftar = b.tata === 'Nomor' ? 'ol' : 'ul';
  const tutupDaftar = function () {
    if (!daftar.length) return;
    h += b.tata === 'Kotak' ? daftar.map(function (x) { return '<p>' + x + '</p>'; }).join('') : '<' + tagDaftar + '>' + daftar.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</' + tagDaftar + '>';
    daftar = [];
  };
  const tutupTabel = function () {
    if (!tabel.length) return;
    let lalu = '';
    h += '<table><thead><tr>' + tabel[0].map(function (c) { return '<th>' + tebalMedia(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      tabel.slice(1).map(function (r) {
        const sama = !r[0] || r[0] === lalu;
        if (r[0]) lalu = r[0];
        return '<tr>' + r.map(function (c, i) { return i === 0 ? '<td class="kel' + (sama ? ' sama' : '') + '">' + (sama ? '' : '<b>' + tebalMedia(c) + '</b>') + '</td>' : '<td>' + tebalMedia(c) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
    tabel = [];
  };
  barisMedia(b.isi).forEach(function (x) {
    if (x.indexOf('|') >= 0) { tutupDaftar(); tabel.push(x.replace(/^\||\|$/g, '').split('|').map(function (c) { return c.trim(); })); }
    else { tutupTabel(); daftar.push(tebalMedia(x).replace(/\((Jawaban:[^)]*)\)/gi, '<i class="jwb">($1)</i>')); }
  });
  tutupDaftar(); tutupTabel();
  return b.tata === 'Kotak' ? '<div class="hijau">' + h + '</div>' : h;
}
function mediaRingkasan(d) {
  let no = 0;
  const bag = function (j, isi) { no++; return '<h2>' + no + '. ' + esc(j) + '</h2>' + isi; };
  const pantik = barisMedia(d.pemantik);
  return {
    lebar: 794,
    css: '@page{size:A4;margin:14mm 14mm}.kertas{width:794px;padding:40px;background:#fff;font-size:12.5px}@media print{.kertas{width:auto;padding:0}}' +
      '.kick{color:#d97706;font-weight:700;font-size:11px;letter-spacing:.6px}h1{font-family:' + SERIF_MEDIA + ';font-size:25px;margin:2px 0 6px;color:#0f172a}.meta{font-size:11.5px;color:#475569;padding-bottom:12px;border-bottom:3px solid #0f766e}' +
      'h2{font-family:' + SERIF_MEDIA + ';color:#0f766e;font-size:16px;margin:18px 0 8px;padding-bottom:4px;border-bottom:1px solid #cbd5e1;break-after:avoid;page-break-after:avoid}p{margin:0 0 6px}ul,ol{margin:0;padding-left:20px}li{margin-bottom:5px;break-inside:avoid}' +
      'table{border-collapse:collapse;width:100%;font-size:11.5px;margin:4px 0}th{background:#0f172a;color:#fff;text-align:left;padding:8px}td{border:1px solid #cbd5e1;padding:7px 8px;vertical-align:top}tr{break-inside:avoid;page-break-inside:avoid}tbody tr:nth-child(even) td{background:#f8fafc}tbody td.kel{background:#fff}td.sama{border-top-color:transparent}' +
      '.hijau{background:#ecfdf5;border-left:4px solid #0f766e;border-radius:4px;padding:10px 14px;break-inside:avoid}.jwb{color:#64748b;font-size:11.5px}',
    badan: '<div class="kertas"><div class="kick">MEDIA PEMBELAJARAN INTERAKTIF</div><h1>Ringkasan Materi: ' + esc(d.materi) + '</h1><div class="meta"><b>Mata Pelajaran:</b> ' + esc(d.mapel) + ' &nbsp;|&nbsp; <b>Jenjang:</b> ' + esc(jenjangMedia(d)) + '</div>' +
      (d.pengantar ? bag('Inti Pembelajaran', '<p>' + tebalMedia(d.pengantar) + '</p>') : '') + (pantik.length ? bag('Pertanyaan Pemantik', '<ul>' + pantik.map(function (x) { return '<li>' + tebalMedia(x) + '</li>'; }).join('') + '</ul>') : '') +
      bagianMedia(d).map(function (b) { return bag(b.judul, isiRingkasan_(b)); }).join('') + (d.penutup ? bag('Kesimpulan', '<p>' + tebalMedia(d.penutup) + '</p>') : '') + '</div>'
  };
}

// ---------- Presentasi ----------
function isiSlide_(b) {
  const baris = barisMedia(b.isi);
  const tata = b.tata || 'Daftar';
  if (tata === 'Kartu') {
    const ikonK = ['☀', '●', '↻', '★', '◆', '▲'];
    return '<div class="kartu3">' + baris.slice(0, 6).map(function (x, i) { const p = pasanganMedia(x); return '<div><span class="ik" style="color:' + (i ? '#0f766e' : '#d97706') + '">' + ikonK[i] + '</span><h3>' + esc(p.k || p.v) + '</h3>' + (p.k ? '<p>' + tebalMedia(p.v) + '</p>' : '') + '</div>'; }).join('') + '</div>';
  }
  if (tata === 'Angka Besar') return '<div class="angka"><strong>' + esc(baris[0] || '') + '</strong><p>' + baris.slice(1).map(tebalMedia).join('<br>') + '</p></div>';
  if (tata === 'Dua Kolom') {
    const kol = [];
    baris.forEach(function (x) {
      const p = pasanganMedia(x);
      if (!p.k || !p.v || !kol.length) kol.push({ j: p.k && !p.v ? p.k : x, i: [] });
      else kol[kol.length - 1].i.push('<p><b>' + esc(p.k) + ':</b> ' + tebalMedia(p.v) + '</p>');
    });
    return '<div class="dua">' + kol.slice(0, 3).map(function (k) { return '<div><h3>' + esc(k.j) + '</h3>' + k.i.join('') + '</div>'; }).join('') + '</div>';
  }
  if (tata === 'Alur') {
    return '<div class="alur">' + baris.slice(0, 6).map(function (x, i) { const p = pasanganMedia(x); return '<div><span>' + (i + 1) + '</span><h3>' + esc(p.k || p.v) + '</h3>' + (p.k ? '<p>' + tebalMedia(p.v) + '</p>' : '') + '</div>'; }).join('') + '</div>';
  }
  return '<div class="daftar">' + baris.map(function (x) { const p = pasanganMedia(x); return '<p>' + (p.k ? '<b>' + esc(p.k) + ':</b> ' : '• ') + tebalMedia(p.v) + '</p>'; }).join('') + '</div>';
}
function mediaPresentasi(d, judul) {
  const slide = [];
  const gelap = function (isi) { return '<div class="hal gelap"><div class="isi">' + isi + '</div></div>'; };
  const terang = function (kick, j, isi) { slide.push('<div class="hal ' + (slide.length % 2 ? 'abu' : 'putih') + '"><div class="isi"><div class="kick">' + esc(String(kick || '').toUpperCase()) + '</div><h2>' + esc(j) + '</h2><div class="tengah">' + isi + '</div></div></div>'); };
  slide.push(gelap('<div class="sampul"><div class="kick">MEDIA PEMBELAJARAN ' + esc(String(d.mapel || '').toUpperCase()) + '</div><h1>' + esc(d.materi || judul) + '</h1><p>' + esc(d.pengantar || jenjangMedia(d)) + '</p><hr></div>'));
  const pantik = barisMedia(d.pemantik);
  if (pantik.length) terang('Ayo Berpikir', 'Pertanyaan Pemantik', '<div class="daftar">' + pantik.map(function (x, i) { return '<p><b>Pertanyaan ' + (i + 1) + ':</b> ' + tebalMedia(x) + '</p>'; }).join('') + '</div>');
  bagianMedia(d).forEach(function (b, i) { terang(b.label || 'Bagian ' + (i + 1), b.judul, isiSlide_(b)); });
  slide.push(gelap('<div class="akhiran"><div class="kick">TERIMA KASIH</div><h1>Ada Pertanyaan?</h1><p>' + esc(d.penutup || 'Mari lanjutkan diskusi bersama di kelas atau sesi tanya jawab.') + '</p></div>'));
  return {
    lebar: 1280,
    css: '@page{size:1280px 720px;margin:0}.hal{width:1280px;height:720px}.isi{height:720px;padding:56px 64px;display:flex;flex-direction:column}.putih{background:#fff}.abu{background:#f8fafc}.gelap{background:#0f172a;color:#fff}' +
      '.kick{font-weight:700;font-size:15px;letter-spacing:.5px;color:#0f766e}h1,h2{font-family:' + SERIF_MEDIA + ';margin:0}h2{font-size:38px;margin-top:8px;color:#0f172a}.tengah{flex:1;display:flex;flex-direction:column;justify-content:center}' +
      '.sampul,.akhiran{flex:1;display:flex;flex-direction:column;justify-content:center}.gelap .kick{color:#d97706;font-size:16px}.gelap h1{font-size:60px;line-height:1.15;margin:18px 0;max-width:760px}.gelap p{color:#94a3b8;font-size:21px;max-width:640px;margin:0;line-height:1.5}.gelap hr{width:64px;height:4px;background:#d97706;border:0;margin:30px 0 0}' +
      '.akhiran{align-items:center;text-align:center}' +
      '.kartu3{display:grid;grid-template-columns:repeat(3,1fr);gap:28px}.kartu3>div{background:#fff;border-radius:12px;box-shadow:0 4px 18px #0f172a14;padding:30px}.ik{font-size:34px}h3{font-size:23px;margin:14px 0 8px;color:#0f172a}.kartu3 p{margin:0;font-size:18px;color:#475569}' +
      '.angka{text-align:center}.angka strong{font-family:' + SERIF_MEDIA + ';font-size:120px;color:#d97706;display:block;line-height:1.1}.angka p{font-size:25px;color:#334155;max-width:600px;margin:12px auto}' +
      '.dua{display:flex}.dua>div{flex:1;padding:8px 48px;border-left:2px solid #cbd5e1;font-size:20px;color:#334155}.dua>div:first-child{border:0;padding-left:0}.dua h3{color:#d97706;font-size:27px;margin-top:0}.dua>div:first-child h3{color:#0f766e}' +
      '.alur{display:flex;justify-content:space-between;text-align:center}.alur>div{flex:1;position:relative;padding:0 14px}.alur>div+div:before{content:"";position:absolute;left:-24px;width:48px;top:31px;border-top:3px solid #cbd5e1}' +
      '.alur span{display:inline-grid;place-items:center;width:64px;height:64px;border-radius:50%;background:#0f766e;color:#fff;font-weight:700;font-size:24px}.alur>div:first-child span{background:#d97706}.alur p{color:#64748b;font-size:17px;margin:0}' +
      '.daftar p{font-size:25px;margin:0 0 22px;color:#1e293b}',
    badan: slide.join('')
  };
}

// ---------- Infografis ----------
function mediaInfografis(d, judul, peta) {
  const b = bagianMedia(d);
  const perBaris = b.length <= 4 ? Math.max(b.length, 2) : b.length <= 6 ? 3 : 4;
  const kartu = b.map(function (x, i) {
    const w = WARNA_MEDIA[i % WARNA_MEDIA.length];
    return '<div class="kt" style="width:calc(' + (100 / perBaris) + '% - 16px);border-color:' + w + '">' + gambarMedia(x, peta, 'bulat', '<b style="color:' + w + '">' + (i + 1) + '</b>') +
      '<h3 style="background:' + w + '">' + esc(x.judul) + '</h3>' + barisMedia(x.isi).map(function (y) { const p = pasanganMedia(y); return '<p>' + (p.k ? '<b style="color:' + w + '">' + esc(p.k) + ':</b> ' : '• ') + tebalMedia(p.v) + '</p>'; }).join('') + '</div>';
  }).join('');
  return {
    lebar: 1344,
    css: '@page{size:1344px 756px;margin:0}.hal{width:1344px;height:756px;background:' + BINTANG_MEDIA + ',radial-gradient(ellipse at 20% 40%,#1e3a5f,#0b1730 70%);color:#e2e8f0}.isi{height:756px;padding:22px 28px;display:flex;flex-direction:column}' +
      '.atas{display:flex;justify-content:space-between;align-items:flex-start}.tag{border:2px solid #60a5fa;background:#13294d;border-radius:8px;padding:7px 14px;font-weight:700;font-size:15px;white-space:nowrap}' +
      '.judul{text-align:center;border:2px solid #60a5fa;background:#13294d;border-radius:14px;padding:8px 34px;max-width:860px}.judul h1{margin:0;font-size:34px;color:#fff;text-transform:uppercase}.judul div{font-size:14px;color:#bfdbfe}' +
      '.pengantar{text-align:center;font-size:15px;margin:12px 80px 0}.grid{flex:1;display:flex;flex-wrap:wrap;gap:16px;justify-content:center;align-content:center}' +
      '.kt{background:#10213fe6;border:2px solid;border-radius:14px;padding:12px 14px;text-align:center}.bulat{width:92px;height:92px;border-radius:50%;object-fit:cover;background:#fff;margin:0 auto}.bulat.kosong{display:grid;place-items:center;background:#0b1730;border:3px solid #334155;font-size:30px}' +
      '.kt h3{color:#0b1730;margin:10px 0 8px;border-radius:7px;padding:4px 8px;font-size:17px}.kt p{margin:0 0 4px;font-size:14px;text-align:left;line-height:1.35}.bawah{border-top:1px solid #334155;padding-top:8px;text-align:center;font-size:14px;color:#bfdbfe}',
    badan: '<div class="hal"><div class="isi"><div class="atas"><div class="tag">RINGKASAN MATERI</div><div class="judul"><h1>Infografis: ' + esc(d.materi) + '</h1><div>Media Pembelajaran ' + esc(d.mapel) + ' • ' + esc(jenjangMedia(d)) + ' • Kurikulum Merdeka</div></div><div class="tag">Pusat Pembelajaran</div></div>' +
      (d.pengantar ? '<div class="pengantar">' + tebalMedia(d.pengantar) + '</div>' : '') + '<div class="grid">' + kartu + '</div><div class="bawah">' + esc(d.penutup || 'Belajar ' + (d.mapel || '') + ' Menyenangkan') + '</div></div></div>'
  };
}

// ---------- Poster Edukasi ----------
function mediaPoster(d, judul, peta) {
  const b = bagianMedia(d);
  const nBawah = b.length > 4 ? Math.min(4, b.length - 2) : 0;
  const atas = b.slice(0, b.length - nBawah), bawah = b.slice(b.length - nBawah);
  const kolom = atas.length <= 4 ? 2 : 3;
  const bintang = atas.map(function (x, i) {
    const w = WARNA_MEDIA[i % WARNA_MEDIA.length];
    return '<div class="obj" style="width:' + (100 / kolom) + '%">' + gambarMedia(x, peta, 'bulat', '<b style="color:' + w + '">' + (i + 1) + '</b>') + '<h3>' + esc(x.judul) + '</h3><p>' + barisMedia(x.isi).map(tebalMedia).join('<br>') + '</p></div>';
  }).join('');
  const hijau = ['#16a34a', '#2563eb', '#ea580c', '#7c3aed'];
  return {
    lebar: 794,
    css: '@page{size:794px 1122px;margin:0}.hal{width:794px;height:1122px;background:' + BINTANG_MEDIA + ',linear-gradient(160deg,#1e1b4b,#172554 55%,#312e81);color:#fff;text-align:center}.isi{height:1122px;padding:24px;display:flex;flex-direction:column}' +
      '.kick{color:#fde68a;font-weight:800;font-size:24px;letter-spacing:1px}h1{margin:2px 0 8px;font-size:52px;line-height:1.05;text-transform:uppercase;color:#fbbf24;text-shadow:3px 3px 0 #7c2d12,-1px -1px 0 #fff;font-family:"Arial Rounded MT Bold","Trebuchet MS",Arial,sans-serif}' +
      '.pita{display:inline-block;background:#fff;color:#1e3a8a;font-weight:800;border-radius:30px;padding:6px 20px;font-size:13px;text-transform:uppercase;border:3px solid #93c5fd}.ajak{font-size:17px;color:#e0e7ff;margin:10px 24px 0}' +
      '.ruang{flex:1;display:flex;flex-wrap:wrap;justify-content:center;align-content:space-evenly}.obj{padding:4px 10px}.bulat{width:' + (atas.length <= 4 ? 190 : 140) + 'px;height:' + (atas.length <= 4 ? 190 : 140) + 'px;border-radius:50%;object-fit:cover;background:#fff;margin:0 auto;box-shadow:0 0 26px #fde68a66}' +
      '.bulat.kosong{display:grid;place-items:center;background:#1e293b;border:4px solid #fde68a;font-size:44px}.obj h3{margin:8px 0 2px;font-size:18px;text-transform:uppercase}.obj p{margin:0;font-size:13.5px;color:#e0e7ff}' +
      '.kotak4{display:flex;gap:10px}.kotak4>div{flex:1;background:#fff;color:#0f172a;border-radius:12px;overflow:hidden;border:3px solid}.kotak4 h4{margin:0;color:#fff;padding:8px 4px;font-size:13px;text-transform:uppercase}.kotak4 p{margin:0;padding:8px;font-size:12px;line-height:1.4}' +
      '.kaki{background:#fbbf24;color:#1e1b4b;font-weight:800;border-radius:30px;padding:8px 16px;margin-top:14px;font-size:14px}',
    badan: '<div class="hal"><div class="isi"><div class="kick">★ POSTER EDUKASI ★</div><h1>' + esc(d.materi) + '</h1><div><span class="pita">Media Pembelajaran ' + esc(d.mapel) + ' ' + esc(jenjangMedia(d)) + '</span></div>' +
      (d.pengantar ? '<div class="ajak">' + tebalMedia(d.pengantar) + '</div>' : '') + '<div class="ruang">' + bintang + '</div>' +
      (bawah.length ? '<div class="kotak4">' + bawah.map(function (x, i) { return '<div style="border-color:' + hijau[i] + '"><h4 style="background:' + hijau[i] + '">' + esc(x.judul) + '</h4><p>' + barisMedia(x.isi).map(tebalMedia).join('<br>') + '</p></div>'; }).join('') + '</div>' : '') +
      (d.penutup ? '<div class="kaki">' + esc(d.penutup) + '</div>' : '') + '</div></div>'
  };
}

// ---------- Peta Konsep ----------
function mediaPeta(d) {
  const warna = [['#f59e0b', '#c2650a'], ['#38bdf8', '#1e5f8a'], ['#a78bfa', '#5b4796'], ['#2dd4bf', '#0f766e'], ['#fb7185', '#9f3a52'], ['#a3e635', '#4d7c0f']];
  const kelompok = potong_(bagianMedia(d), 5);
  if (!kelompok.length) kelompok.push([]);
  const hal = kelompok.map(function (k) {
    return '<div class="hal"><div class="isi"><div class="judul"><h1>Peta Konsep: ' + esc(d.materi) + '</h1><div>Media Pembelajaran ' + esc(d.mapel) + ' ' + esc(jenjangMedia(d)) + '</div></div>' +
      '<div class="pusat">' + esc(d.materi) + '</div><div class="batang"></div><div class="cabang">' + k.map(function (b, i) {
        const w = warna[i % warna.length];
        return '<div class="cab' + (i === 0 ? ' awal' : '') + (i === k.length - 1 ? ' akhir' : '') + '"><span class="hub" style="background:' + w[0] + '">' + esc(b.label || 'meliputi') + '</span><i class="turun">▼</i>' +
          '<div class="utama" style="background:' + w[1] + ';border-color:' + w[0] + '">' + esc(b.judul) + '</div>' +
          barisMedia(b.isi).map(function (x) {
            const p = pasanganMedia(x);
            const kotak = function (t) { return '<i class="turun" style="color:' + w[0] + '">▼</i><div class="anak" style="border-color:' + w[0] + ';background:' + w[1] + 'cc">' + tebalMedia(t) + '</div>'; };
            return p.k && p.v ? kotak(p.k) + kotak(p.v) : kotak(x);
          }).join('') + '</div>';
      }).join('') + '</div>' + (d.penutup ? '<div class="bawah">' + esc(d.penutup) + '</div>' : '') + '</div></div>';
  }).join('');
  return {
    lebar: 1344,
    css: '@page{size:1344px 756px;margin:0}.hal{width:1344px;height:756px;background:' + BINTANG_MEDIA + ',radial-gradient(ellipse at 50% 30%,#1e3a5f,#0f1f3a 75%);color:#fff;text-align:center}.isi{padding:22px 28px}' +
      '.judul{display:inline-block;border:2px solid #60a5fa66;background:#13294d;border-radius:12px;padding:8px 30px}h1{margin:0;font-size:30px;text-transform:uppercase}.judul div{font-size:15px;color:#bfdbfe}' +
      '.pusat{display:table;margin:20px auto 0;background:#fbbf24;color:#5b2a06;font-weight:800;font-size:28px;text-transform:uppercase;border:4px solid #fde68a;border-radius:12px;padding:14px 34px;max-width:520px;box-shadow:0 0 30px #fbbf2466}.batang{width:3px;height:22px;background:#94a3b8;margin:0 auto}' +
      '.cabang{display:flex;justify-content:center}.cab{flex:1;max-width:320px;position:relative;padding:16px 10px 0;display:flex;flex-direction:column;align-items:center}.cab:before{content:"";position:absolute;top:0;left:0;right:0;border-top:3px solid #94a3b8}.cab.awal:before{left:50%}.cab.akhir:before{right:50%}.cab.awal.akhir:before{display:none}' +
      '.hub{color:#0f172a;border-radius:6px;padding:2px 10px;font-size:13px;font-weight:600}.turun{font-style:normal;font-size:11px;color:#94a3b8;line-height:1.4}.utama{border:3px solid;border-radius:10px;padding:12px 10px;font-weight:800;font-size:19px;text-transform:uppercase;width:100%}' +
      '.anak{border:2px solid;border-radius:8px;padding:7px 10px;font-size:14.5px;width:88%}.bawah{margin-top:18px;font-size:14px;color:#bfdbfe}',
    badan: hal
  };
}

// ---------- Cerita Bergambar ----------
function mediaCerita(d, judul, peta) {
  const b = bagianMedia(d);
  const kelompok = potong_(b, 4);
  if (!kelompok.length) kelompok.push([]);
  const hal = kelompok.map(function (k, h) {
    return '<div class="hal"><div class="isi"><div class="spanduk"><span>CERITA BERGAMBAR:</span> ' + esc(d.materi) + '</div><div class="sub">Media Pembelajaran ' + esc(d.mapel) + ' • ' + esc(jenjangMedia(d)) + (d.pengantar && !h ? ' • ' + esc(d.pengantar) : '') + '</div>' +
      k.map(function (x, i) {
        // Urutan baris dipertahankan: "Tokoh: ucapan" menjadi balon kata, selain itu kotak narasi.
        const kata = barisMedia(x.isi).map(function (y) {
          const p = pasanganMedia(y);
          return p.k && p.v ? '<div class="balon"><b>' + esc(p.k) + '</b>' + tebalMedia(p.v.replace(/^["“]|["”]$/g, '')) + '</div>' : '<div class="narasi">' + tebalMedia(y) + '</div>';
        }).join('');
        return '<div class="panel"><div class="lbl">PANEL ' + (h * 4 + i + 1) + ': ' + esc(String(x.judul).toUpperCase()) + '</div>' +
          '<div class="adegan' + (i % 2 ? ' balik' : '') + '">' + gambarMedia(x, peta, 'foto', 'Gambar belum dibuat') + '<div class="kata">' +
          kata + '</div></div></div>';
      }).join('') + (d.penutup && h === kelompok.length - 1 ? '<div class="pesan">' + esc(d.penutup) + '</div>' : '') + '</div></div>';
  }).join('');
  return {
    lebar: 794,
    css: '@page{size:794px 1122px;margin:0}.hal{width:794px;height:1122px;background:#fdf6e3;color:#1f2937;font-family:"Comic Sans MS","Comic Neue","Trebuchet MS",Arial,sans-serif}.isi{padding:22px 30px}' +
      '.spanduk{background:#fde68a;border:3px solid #1f2937;border-radius:12px;text-align:center;font-weight:800;font-size:26px;padding:8px;text-transform:uppercase;color:#c2410c}.spanduk span{color:#1d4e89}' +
      '.sub{background:#fbbf24;border:2px solid #1f2937;border-radius:20px;text-align:center;font-weight:700;font-size:13px;padding:4px 16px;margin:8px 40px 12px}' +
      '.panel{border:3px solid #1f2937;background:#e0f2fe;margin-bottom:12px;padding:8px}.lbl{display:inline-block;background:#fde68a;border:2px solid #1f2937;font-weight:800;font-size:13px;padding:2px 10px;margin-bottom:6px}' +
      '.adegan{display:flex;gap:10px;align-items:stretch}.adegan.balik{flex-direction:row-reverse}.foto{width:340px;height:190px;object-fit:cover;border:2px solid #1f2937;background:#fff;flex:none}.foto.kosong{display:grid;place-items:center;color:#94a3b8;font-size:12px;border-style:dashed}' +
      '.kata{flex:1;display:flex;flex-direction:column;justify-content:center;gap:8px}.narasi{background:#fef3c7;border:2px solid #1f2937;padding:6px 10px;font-size:13px}' +
      '.balon{background:#fff;border:2px solid #1f2937;border-radius:18px;padding:6px 14px;font-size:13px;line-height:1.35}.balon b{display:block;font-size:11px;color:#c2410c}.pesan{background:#fde68a;border:3px solid #1f2937;text-align:center;font-weight:800;font-size:14px;padding:7px}',
    badan: hal
  };
}

// ---------- Kuis (tampilan permainan) ----------
const WARNA_OPSI = ['#2563eb', '#0d9488', '#ea580c', '#7c3aed'];
const CSS_KUIS = '.hal{width:1344px;height:756px;background:' + BINTANG_MEDIA + ',radial-gradient(ellipse at 50% 40%,#1e4272,#10203f 75%);color:#fff;font-family:"Baloo 2","Trebuchet MS",Arial,sans-serif;font-weight:700}.isi{height:756px;padding:28px 40px;display:flex;flex-direction:column;align-items:center}' +
  '.bar{width:100%;display:flex;gap:22px;align-items:center}.logo{color:#fbbf24;font-size:22px;line-height:1.1;text-transform:uppercase;width:260px}.logo span{color:#fff;display:block}' +
  '.pil{background:#163059;border:3px solid #3b6ea8;border-radius:30px;padding:10px 24px;font-size:22px;white-space:nowrap}.maju{flex:1;display:flex;align-items:center;gap:16px}.maju s{flex:1;height:18px;border-radius:10px;background:#0f2242;overflow:hidden;text-decoration:none}.maju em{display:block;height:100%;background:#38bdf8}.skor{background:#c2680f;border-color:#fbbf24}' +
  '.foto{width:440px;height:240px;object-fit:cover;border-radius:18px;border:5px solid #3b82c4;background:#fff;margin-top:22px}.foto.kosong{display:grid;place-items:center;background:#0f2242;font-size:110px;color:#fbbf24}' +
  '.tanya{margin-top:22px;background:#163059;border:3px solid #3b6ea8;border-radius:16px;padding:16px 30px;font-size:28px;text-align:center;width:980px}' +
  '.opsi{display:grid;grid-template-columns:1fr 1fr;gap:18px;width:980px;margin-top:20px}.op{display:flex;align-items:center;gap:18px;border:3px solid #ffffff55;border-radius:16px;padding:14px 20px;font:inherit;font-size:25px;color:#fff;text-align:left}.op u{text-decoration:none;border:2px solid #fff9;border-radius:8px;width:42px;text-align:center;flex:none}' +
  '.op.benar{background:#16a34a!important;border-color:#bbf7d0;box-shadow:0 0 24px #4ade80aa}.op.benar:after{content:"✔";margin-left:auto}.op.salah{background:#dc2626!important}';
function halKuis_(d, b, i, n, peta, kunci) {
  const o = opsiKuisMedia(b.isi);
  return '<div class="hal"><div class="isi"><div class="bar"><div class="logo"><span>Kuis</span>' + esc(d.materi) + '</div><div class="pil maju">Soal ' + (i + 1) + ' dari ' + n + '<s><em style="width:' + Math.round((i + 1) / n * 100) + '%"></em></s>' + Math.round((i + 1) / n * 100) + '%</div><div class="pil waktu">⏱ 00:15</div><div class="pil skor">🏆 Skor: <span class="nilai">0</span></div></div>' +
    gambarMedia(b, peta, 'foto', '?') + '<div class="tanya">' + tebalMedia(b.judul) + '</div><div class="opsi">' +
    (o.opsi.length ? o.opsi.map(function (t, k) { return '<button type="button" class="op' + (kunci && k === o.benar ? ' benar' : '') + '" data-k="' + k + '"' + (k === o.benar ? ' data-b="1"' : '') + ' style="background:' + WARNA_OPSI[k] + '"><u>' + 'ABCD'[k] + '</u>' + esc(t) + '</button>'; }).join('')
      : kunci ? '<div class="op benar" style="grid-column:1/-1">' + esc(o.jawaban) + '</div>' : '<button type="button" class="op lihat" data-j="' + esc(o.jawaban) + '" style="grid-column:1/-1;background:#2563eb">Tampilkan jawaban</button>') +
    '</div></div></div>';
}
function mediaKuis(d, judul, peta, mode) {
  const b = bagianMedia(d);
  return {
    lebar: 1344,
    css: '@page{size:1344px 756px;margin:0}' + CSS_KUIS,
    badan: b.map(function (x, i) { return halKuis_(d, x, i, b.length, peta, mode === 'kunci'); }).join('') || '<div class="hal"></div>'
  };
}

// ---------- Penyusun dokumen ----------
const PENYUSUN_MEDIA = {
  'Presentasi': mediaPresentasi, 'Ringkasan Materi': mediaRingkasan, 'Infografis': mediaInfografis, 'Poster Edukasi': mediaPoster,
  'Kartu Belajar': mediaKartu, 'Flashcard': mediaKartu, 'Peta Konsep': mediaPeta, 'Cerita Bergambar': mediaCerita, 'Kuis': mediaKuis
};
const CSS_MEDIA_DASAR = '*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;font-family:' + SANS_MEDIA + ';line-height:1.45;color:#0f172a;background:#64748b}' +
  '.lembar{width:max-content;margin:0 auto}.hal{overflow:hidden;position:relative;break-after:page;page-break-after:always;margin-bottom:14px}.hal:last-child{break-after:auto;page-break-after:auto;margin-bottom:0}.kertas{margin:0 auto}' +
  '@media print{body{background:#fff}.lembar{zoom:1!important;width:auto}.hal{margin:0}}';
// Mengepaskan isi ke satu halaman dan menyesuaikan lebar tampilan di layar.
function skripPasMedia(lebar) {
  return '<script>(function(){document.querySelectorAll(".hal>.isi").forEach(function(e){var h=e.parentNode.clientHeight,i=1,s;if(e.scrollHeight<=h+1)return;' +
    'e.style.height="auto";s=h/e.scrollHeight;e.style.transformOrigin="top center";e.style.transform="scale("+s+")"});' +
    'function z(){var w=window.innerWidth;document.querySelector(".lembar").style.zoom=w&&w<' + lebar + '?w/' + lebar + ':1}z();window.addEventListener("resize",z)})();<\/script>';
}

// peta = {ID gambar Drive: data URL}. mode 'kunci' hanya untuk kuis.
function htmlDokumenMedia(d, s, mode, peta) {
  const jenis = d.jenis === 'Flashcard' ? 'Kartu Belajar' : d.jenis;
  const judul = d.judul || (jenis + ' ' + (d.materi || ''));
  let badan, css = '', lebar = 794;
  if (PENYUSUN_MEDIA[jenis]) {
    const h = PENYUSUN_MEDIA[jenis](d, judul, peta || {}, mode);
    badan = h.badan; css = h.css; lebar = h.lebar;
  } else {
    badan = '<div class="kertas" style="background:#fff;padding:40px;text-align:center"><h2>Materi Interaktif</h2><p><a href="' + LINK_RUANG_EDUKASI + '" target="_blank" rel="noopener">Buka Ruang Web Edukatif</a></p></div>';
  }
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>' + esc(judul) + '</title><style>' + CSS_MEDIA_DASAR + css + '</style></head><body><div class="lembar">' + badan + '</div>' + skripPasMedia(lebar) + '</body></html>';
}

async function petaGambarMedia(d) {
  const peta = {};
  let gagal = 0;
  await Promise.all(bagianMedia(d).filter(function (b) { return b.g; }).map(function (b) {
    return muatDataGambar(b.g).then(function (u) { peta[b.g] = u; }).catch(function () { gagal++; });
  }));
  if (gagal) toast(gagal + ' gambar tidak dapat dimuat dari Drive dan dilewati.', 'info');
  return peta;
}

// Mode tayang: slide/halaman satu per satu, kartu bisa dibalik, kuis bisa dimainkan.
function htmlTayangMedia(d, peta) {
  const jenis = d.jenis === 'Flashcard' ? 'Kartu Belajar' : d.jenis;
  const dasar = '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>';
  if (jenis === 'Ringkasan Materi') return htmlDokumenMedia(d, {}, '', peta);
  const nav = '<div id="n"><button id="b">← Kembali</button><span id="h"></span><button id="m">Lanjut →</button></div>';
  const cssNav = '#n{position:fixed;left:0;right:0;bottom:0;height:56px;display:flex;gap:14px;align-items:center;justify-content:center;background:#0f172a;color:#fff;font:600 15px Arial}#n button{font:inherit;padding:9px 22px;border:0;border-radius:10px;background:#16a34a;color:#fff;cursor:pointer}#n button:disabled{opacity:.35}';
  if (jenis === 'Kartu Belajar') {
    const data = bagianMedia(d).map(function (b) {
      return { d: '<small>' + esc(b.label || '') + '</small><h1>' + esc(b.judul) + '</h1>' + (b.petunjuk ? '<p>Petunjuk: ' + tebalMedia(b.petunjuk) + '</p>' : ''), b: '<small>JAWABAN</small><p class="j">' + barisMedia(b.isi).map(tebalMedia).join('<br>') + '</p>' + (b.fakta ? '<p>' + tebalMedia(b.fakta) + '</p>' : '') };
    });
    return dasar + 'body{margin:0;height:100vh;background:#e2e8f0;font-family:' + SANS_MEDIA + ';display:grid;place-items:center;padding-bottom:56px;box-sizing:border-box}#k{width:min(680px,90vw);min-height:min(380px,70vh);border-radius:18px;background:#0f172a;color:#fff;text-align:center;display:flex;flex-direction:column;justify-content:center;padding:30px;cursor:pointer;box-shadow:0 12px 30px #0f172a40}' +
      '#k.balik{background:#fff;color:#0f172a;border:3px solid #0f766e}small{color:#d97706;font-weight:700;letter-spacing:1px}h1{font-family:' + SERIF_MEDIA + ';font-size:clamp(28px,6vw,52px);margin:12px 0}p{font-size:17px;opacity:.85}.j{font-size:clamp(18px,3vw,28px);opacity:1}' + cssNav +
      '</style></head><body><div id="k"></div>' + nav + '<script>var L=' + JSON.stringify(data).replace(/</g, '\\u003c') + ',x=0,o=false,k=document.getElementById("k"),B=document.getElementById("b"),M=document.getElementById("m");' +
      'function g(){if(!L.length)return;k.innerHTML=o?L[x].b:L[x].d;k.className=o?"balik":"";document.getElementById("h").textContent=(x+1)+" / "+L.length+" · klik kartu untuk membalik";B.disabled=!x;M.disabled=x===L.length-1}' +
      'function p(n){if(x+n<0||x+n>=L.length)return;x+=n;o=false;g()}k.onclick=function(){o=!o;g()};B.onclick=function(){p(-1)};M.onclick=function(){p(1)};document.onkeydown=function(e){if(e.key==="ArrowRight")p(1);else if(e.key==="ArrowLeft")p(-1);else if(e.key===" "){e.preventDefault();k.onclick()}};g()<\/script></body></html>';
  }
  const h = PENYUSUN_MEDIA[jenis](d, d.judul || d.materi || '', peta || {}, '');
  const kuis = jenis === 'Kuis';
  return dasar + CSS_MEDIA_DASAR + h.css + 'body{background:#0b1220;height:100vh;overflow:hidden}.lembar{position:absolute;left:50%;top:0;transform-origin:top center;margin:0}.hal{display:none;margin:0}.hal.aktif{display:block}.op{cursor:pointer}' + cssNav +
    '</style></head><body><div class="lembar">' + h.badan + (kuis ? '<div class="hal"><div class="isi" style="justify-content:center"><div class="tanya">🏆 Kuis selesai! Skor akhir: <span id="akhir">0</span></div></div></div>' : '') + '</div>' + nav +
    '<script>var H=[].slice.call(document.querySelectorAll(".hal")),x=0,S=0,T,L=document.querySelector(".lembar"),B=document.getElementById("b"),M=document.getElementById("m");' +
    'function z(){var e=H[x],s=Math.min(window.innerWidth/e.offsetWidth,(window.innerHeight-56)/e.offsetHeight);L.style.transform="translateX(-50%) scale("+s+")"}' +
    (kuis ? 'function nilai(){document.querySelectorAll(".nilai").forEach(function(n){n.textContent=S});document.getElementById("akhir").textContent=S}' +
      'function selesai(e,k){e.dataset.sudah=1;clearInterval(T);var o=e.querySelector("[data-b]");if(o)o.classList.add("benar");if(k){if(k.dataset.b)S+=100;else k.classList.add("salah")}nilai()}' +
      'function waktu(){clearInterval(T);var e=H[x],w=e.querySelector(".waktu");if(!w||e.dataset.sudah||!e.querySelector("[data-k]"))return;var d=15;w.textContent="⏱ 00:15";T=setInterval(function(){d--;w.textContent="⏱ 00:"+(d<10?"0":"")+d;if(d<=0)selesai(e)},1000)}' +
      'document.addEventListener("click",function(v){var k=v.target.closest(".op");if(!k)return;var e=k.closest(".hal");if(k.dataset.j!==undefined){k.textContent=k.dataset.j;k.classList.add("benar");return}if(!e.dataset.sudah)selesai(e,k)});' : 'function waktu(){}') +
    'function g(){H.forEach(function(e,i){e.classList.toggle("aktif",i===x)});var i=H[x].querySelector(".isi");if(i&&!i.dataset.pas){i.dataset.pas=1;var t=H[x].clientHeight;if(i.scrollHeight>t+1){i.style.height="auto";var s=t/i.scrollHeight;i.style.transformOrigin="top center";i.style.transform="scale("+s+")"}}' +
    'document.getElementById("h").textContent=(x+1)+" / "+H.length;B.disabled=!x;M.disabled=x===H.length-1;z();waktu()}' +
    'function p(n){if(x+n<0||x+n>=H.length)return;x+=n;g()}B.onclick=function(){p(-1)};M.onclick=function(){p(1)};document.onkeydown=function(e){if(e.key==="ArrowRight")p(1);else if(e.key==="ArrowLeft")p(-1)};window.onresize=z;g()<\/script></body></html>';
}
