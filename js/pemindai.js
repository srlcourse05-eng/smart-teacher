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

function htmlKartuSiswa(kelas, siswa, s) {
  const kartu = siswa.map(function (x) {
    const kode = kodeSiswa(x, siswa);
    return '<div class="kartu"><div class="atas"><b>KARTU ABSENSI SISWA</b><span>' + esc(s.nama_sekolah || '') + '</span></div>' +
      '<div class="tengah"><div class="data"><div class="nama">' + esc(x.nama) + '</div><div>Kelas ' + esc(ROMAWI_KELAS[kelas] || kelas) + '</div><div>' + (x.induk ? 'No. Induk ' + esc(x.induk) : '') + '</div></div>' + svgQr(kode) + '</div>' +
      svgCode128(kode) + '<div class="kode">' + esc(kode) + '</div></div>';
  }).join('');
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Kartu Absensi Kelas ' + esc(kelas) + '</title><style>@page{size:A4;margin:8mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    'body{margin:0;font-family:Arial,Helvetica,sans-serif;background:#fff;color:#000}.lembar{display:grid;grid-template-columns:repeat(2,90mm);gap:2mm 6mm;justify-content:center}' +
    '.kartu{width:90mm;height:54mm;border:1px dashed #64748b;overflow:hidden;break-inside:avoid;page-break-inside:avoid;display:flex;flex-direction:column}.atas{background:#004aad;color:#fff;text-align:center;padding:1.5mm;font-size:9pt}.atas span{display:block;font-size:7.5pt}' +
    '.tengah{display:flex;gap:2mm;padding:1mm 3mm;align-items:center;flex:1;min-height:0}.data{flex:1;font-size:8.5pt;line-height:1.4}.nama{font-size:10.5pt;font-weight:bold;line-height:1.2}.qr{width:27mm;height:27mm;flex:none}' +
    '.batang{display:block;width:78mm;height:9mm;margin:0 auto;fill:#000}.kode{text-align:center;font-size:7pt;letter-spacing:1px;padding:.5mm 0 1mm}</style></head><body><div class="lembar">' + kartu + '</div></body></html>';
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
