/* SMART TEACHER — Absensi dengan kartu: pemindai kamera dan alat scanner USB, serta cetak kartu siswa. */

// Isi kode pada kartu: No. Induk bila ada dan tidak kembar, selain itu id siswa.
function kodeSiswa(x, semua) {
  const induk = String(x.induk || '').trim();
  const aman = /^[A-Za-z0-9._\/-]{1,18}$/.test(induk) && semua.filter(function (y) { return String(y.induk || '').trim() === induk; }).length === 1;
  return aman ? induk : String(x.id);
}
function cariSiswaKode(siswa, teks) {
  const t = String(teks || '').trim().toLowerCase();
  return siswa.filter(function (x) { return kodeSiswa(x, siswa).toLowerCase() === t || String(x.id).toLowerCase() === t; })[0] || null;
}

// Ukuran gambar 1536 x 1024 satuan (sama dengan contoh), dicetak 90 x 60 mm.
function teksPas(x, y, ukuran, lebar, isi, atribut) {
  const perkiraan = String(isi).length * ukuran * 0.56;
  return '<text x="' + x + '" y="' + y + '" font-size="' + ukuran + '"' + (perkiraan > lebar ? ' textLength="' + lebar + '" lengthAdjust="spacingAndGlyphs"' : '') + ' ' + atribut + '>' + esc(isi) + '</text>';
}

function svgKartu(x, kelas, semua, s, opsi) {
  const kode = kodeSiswa(x, semua);
  // Kotak putih kartu sudah memberi ruang kosong di sekeliling QR, jadi tepi bawaan QR dipersempit.
  const qr = svgQr(kode).replace(/viewBox="0 0 (\d+) \d+"/, function (m, n) { return 'viewBox="3 3 ' + (n - 6) + ' ' + (n - 6) + '"'; }).replace('<svg class="qr"', '<svg x="92" y="' + (opsi.garis ? 320 : 328) + '" width="468" height="' + (opsi.garis ? 388 : 468) + '"');
  // Nama panjang dibagi dua baris.
  const nama = function (y) {
    const t = String(x.nama).trim();
    if (t.length <= 17) return teksPas(978, y + 72, 52, 482, t, 'font-weight="bold" fill="#0b0b0b"');
    const kata = t.split(/\s+/);
    let a = kata.shift();
    while (kata.length && (a + ' ' + kata[0]).length <= Math.ceil(t.length / 2) + 4) a += ' ' + kata.shift();
    if (!kata.length) return teksPas(978, y + 70, 46, 482, a, 'font-weight="bold" fill="#0b0b0b"');
    return teksPas(978, y + 47, 39, 482, a, 'font-weight="bold" fill="#0b0b0b"') + teksPas(978, y + 91, 39, 482, kata.join(' '), 'font-weight="bold" fill="#0b0b0b"');
  };
  const logo = s.logo_data || KARTU_ASET.logo;
  const baris = function (y, label, isi) {
    return '<rect x="611" y="' + y + '" width="872" height="106" rx="30" fill="#cfe2fb"/>' +
      '<text x="640" y="' + (y + 70) + '" font-size="45" font-weight="bold" fill="#06387f">' + label + '</text>' +
      '<text x="948" y="' + (y + 70) + '" font-size="50" font-weight="bold" fill="#06387f">:</text>' +
      (label === 'Nama Siswa' ? nama(y) : teksPas(978, y + 72, 56, 482, isi, 'font-weight="bold" fill="#0b0b0b"'));
  };
  return '<svg class="kartu" viewBox="0 0 1536 1024" xmlns="http://www.w3.org/2000/svg" font-family="Poppins,\'Segoe UI\',Arial,Helvetica,sans-serif">' +
    '<defs><clipPath id="bingkai"><rect x="12" y="12" width="1512" height="1000" rx="56"/></clipPath></defs>' +
    '<g clip-path="url(#bingkai)"><rect width="1536" height="1024" fill="#fbfdff"/>' +
    // Awan dan semak
    '<path fill="#dcecfd" d="M0 735C60 690 110 690 150 720C190 660 290 660 330 730C420 700 520 760 560 800C700 760 800 800 860 850C960 790 1050 800 1110 850C1200 740 1330 730 1390 800C1430 760 1500 750 1536 780V1024H0Z"/>' +
    '<path fill="#7cc243" d="M0 850C20 815 70 810 100 850C130 825 185 835 200 880C240 870 285 890 300 930L320 1024H0Z"/><path fill="#7cc243" d="M1380 900C1400 850 1460 840 1490 870C1505 850 1530 845 1536 850V1024H1380Z"/>' +
    // Kepala kartu
    '<path fill="#0d4a9e" d="M0 0H1536V235C1400 290 1250 250 1050 258H260C160 262 60 250 0 215Z"/><path fill="#4aa8f0" d="M1100 262C1280 262 1420 270 1536 205V238C1420 300 1250 285 1100 262Z"/>' +
    '<rect x="313" y="55" width="8" height="170" rx="4" fill="#fff"/><rect x="374" y="132" width="962" height="103" rx="50" fill="#ffd93b"/>' +
    teksPas(378, 108, 57, 950, String(s.nama_sekolah || 'NAMA SEKOLAH').toUpperCase(), 'font-weight="bold" fill="#fff"') +
    '<text x="858" y="207" font-size="68" font-weight="bold" fill="#06387f" text-anchor="middle" textLength="862" lengthAdjust="spacingAndGlyphs">Kartu Scan Absensi Siswa</text>' +
    '<path stroke="#ffd93b" stroke-width="22" stroke-linecap="round" d="M1374 122L1393 73M1401 148L1440 122M1405 182L1455 190"/>' +
    '<image href="' + logo + '" x="62" y="38" width="190" height="212" preserveAspectRatio="xMidYMid meet"/>' +
    // QR
    '<rect x="72" y="298" width="508" height="528" rx="34" fill="#fff" stroke="#0d6fc4" stroke-width="10"/>' + qr +
    (opsi.garis ? svgCode128(kode).replace('<svg class="batang"', '<svg x="92" y="718" width="468" height="92"') : '') +
    baris(298, 'Nama Siswa', x.nama) + baris(420, 'Kelas', kelas) + baris(538, 'NIS', x.induk || '-') +
    '<g fill="#0d4a9e" font-family="\'Segoe Script\',\'Segoe Print\',\'Comic Sans MS\',cursive" font-weight="bold" font-style="italic" font-size="62" text-anchor="middle" transform="rotate(-4 840 790)">' +
    '<text x="830" y="756" textLength="390" lengthAdjust="spacingAndGlyphs">Datang Tepat,</text><text x="860" y="836" textLength="400" lengthAdjust="spacingAndGlyphs">Pulang Hebat</text></g>' +
    '<path fill="none" stroke="#ffd93b" stroke-width="12" stroke-linecap="round" d="M712 893C800 870 900 860 1005 860"/>' +
    '<image href="' + KARTU_ASET.anak + '" x="1060" y="610" width="450" height="394"/>' +
    // Kaki kartu
    '<path fill="#ffd93b" d="M0 862C150 960 330 985 560 965C900 935 1200 1010 1536 915V1024H0Z"/><path fill="#1c86d8" d="M0 885C160 990 340 1005 560 982C900 950 1200 1030 1536 932V1024H0Z"/>' +
    '<path fill="#0d4a9e" d="M0 925C180 1020 350 1025 580 1002C900 975 1200 1045 1536 955V1024H0Z"/></g>' +
    '<rect x="12" y="12" width="1512" height="1000" rx="56" fill="none" stroke="#0d4a9e" stroke-width="18"/></svg>';
}

function htmlKartuSiswa(kelas, siswa, s, opsi) {
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Kartu Absensi Kelas ' + esc(kelas) + '</title><style>@page{size:A4;margin:8mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    'body{margin:0;background:#fff}.lembar{display:grid;grid-template-columns:repeat(2,90mm);gap:6mm 6mm;justify-content:center}.kartu{width:90mm;height:60mm;display:block;break-inside:avoid;page-break-inside:avoid}' +
    '@media screen{body{padding:8px}.lembar{grid-template-columns:repeat(auto-fit,minmax(280px,90mm))}.kartu{width:100%;height:auto}}</style></head><body><div class="lembar">' +
    siswa.map(function (x) { return svgKartu(x, kelas, siswa, s, opsi || {}); }).join('') + '</div></body></html>';
}

const JSQR_URL = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';

// Pembaca kamera: bawaan peramban bila ada (QR dan garis), selain itu pustaka jsQR (QR saja).
async function pembacaKamera() {
  if ('BarcodeDetector' in window) {
    try {
      const ada = await window.BarcodeDetector.getSupportedFormats();
      if (ada.indexOf('qr_code') >= 0) {
        const d = new window.BarcodeDetector({ formats: ['qr_code', 'code_128'].filter(function (f) { return ada.indexOf(f) >= 0; }) });
        return async function (video) { const h = await d.detect(video); return h.length ? h[0].rawValue : ''; };
      }
    } catch (e) { /* lanjut ke jsQR */ }
  }
  if (!window.jsQR) {
    await new Promise(function (ya, tidak) {
      const sk = document.createElement('script');
      sk.src = JSQR_URL;
      sk.onload = ya;
      sk.onerror = function () { sk.remove(); tidak(new Error('Pembaca kamera gagal dimuat. Periksa internet, atau pakai alat scanner.')); };
      document.head.appendChild(sk);
    });
  }
  const kanvas = document.createElement('canvas'), k = kanvas.getContext('2d', { willReadFrequently: true });
  return async function (video) {
    const skala = Math.min(1, 800 / video.videoWidth);
    kanvas.width = video.videoWidth * skala; kanvas.height = video.videoHeight * skala;
    k.drawImage(video, 0, 0, kanvas.width, kanvas.height);
    const h = window.jsQR(k.getImageData(0, 0, kanvas.width, kanvas.height).data, kanvas.width, kanvas.height);
    return h ? h.data : '';
  };
}

// opsi.mulai() dipanggil saat mulai memindai; opsi.kode(teks) mengembalikan {ok, ulang, pesan}.
function pasangPemindai(wadah, opsi) {
  wadah.innerHTML = '<div style="border:1.5px dashed #2563eb;border-radius:12px;padding:12px">' +
    '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><button type="button" class="btn btn-utama" data-kamera>' + ikon('camera') + ' <span>Scan dengan kamera</span></button>' +
    '<input class="input" data-scanner placeholder="Alat scanner: klik di sini, lalu scan kartu" autocomplete="off" aria-label="Kode kartu dari alat scanner" style="flex:1;min-width:220px"></div>' +
    '<video data-video playsinline muted hidden style="display:none;width:100%;max-width:420px;margin-top:10px;border-radius:10px"></video>' +
    '<p data-hasil aria-live="polite" style="margin:8px 0 0;font-weight:700;min-height:1.4em"></p></div>';
  const tombol = wadah.querySelector('[data-kamera]'), masukan = wadah.querySelector('[data-scanner]'), video = wadah.querySelector('[data-video]'), hasil = wadah.querySelector('[data-hasil]');
  let aliran = null, giliran = 0, terakhir = '', kapan = 0, audio = null;
  muatIkon();

  function bunyi(ok) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = ok ? 880 : 220; g.gain.value = 0.15;
      o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime + (ok ? 0.12 : 0.35));
    } catch (e) { /* tanpa suara */ }
  }
  function proses(teks) {
    // Kamera membaca kartu yang sama berkali-kali; abaikan selama 3 detik.
    if (teks === terakhir && Date.now() - kapan < 3000) return;
    terakhir = teks; kapan = Date.now();
    const r = opsi.kode(teks);
    hasil.textContent = (r.ok ? '✓ ' : '✗ ') + r.pesan;
    hasil.style.color = r.ok ? '#15803d' : '#b91c1c';
    bunyi(r.ok && !r.ulang);
  }
  function matikan() {
    giliran++;
    if (aliran) aliran.getTracks().forEach(function (t) { t.stop(); });
    aliran = null; video.srcObject = null; video.style.display = 'none';
    tombol.querySelector('span').textContent = 'Scan dengan kamera';
  }
  async function nyalakan() {
    const n = ++giliran;
    tombol.disabled = true;
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('Peramban ini tidak mendukung kamera.');
      const baca = await pembacaKamera();
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      if (n !== giliran || !wadah.isConnected) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
      aliran = s; video.srcObject = s; video.style.display = 'block'; video.hidden = false;
      await video.play();
      opsi.mulai();
      tombol.querySelector('span').textContent = 'Matikan kamera';
      hasil.textContent = 'Arahkan kode QR pada kartu ke kamera.'; hasil.style.color = '';
      (async function putar() {
        if (n !== giliran) return;
        // Pindah halaman: kamera langsung dimatikan.
        if (!wadah.isConnected) { matikan(); return; }
        try { if (video.videoWidth) { const t = await baca(video); if (t && n === giliran) proses(t); } } catch (e) { /* coba bingkai berikutnya */ }
        setTimeout(putar, 200);
      })();
    } catch (err) {
      matikan();
      toast(err.name === 'NotAllowedError' ? 'Izin kamera ditolak. Izinkan kamera untuk situs ini.' : err.name === 'NotFoundError' ? 'Kamera tidak ditemukan.' : err.message, 'galat');
    } finally { tombol.disabled = false; }
  }
  tombol.addEventListener('click', function () { if (aliran) matikan(); else nyalakan(); });
  masukan.addEventListener('focus', function () { opsi.mulai(); });
  masukan.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== 'Tab') return;
    const t = masukan.value.trim();
    if (!t) return;
    e.preventDefault();
    masukan.value = '';
    terakhir = '';
    proses(t);
    masukan.focus();
  });
  return { tutup: matikan };
}
