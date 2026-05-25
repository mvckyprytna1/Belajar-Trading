/* ============================================================
   TRADING ACADEMY — app.js
   All interactive logic, data, and UI behavior
   ============================================================ */

'use strict';

/* ============================================================
   NAVIGATION
   ============================================================ */

function showPage(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('page-' + pageId);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-item, .bnav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.page === pageId);
  });

  if (pageId === 'quiz') initQuiz();
  if (pageId === 'glossary') initGloss();
  if (pageId === 'candlestick') initCandlestick();

  closeDrawer();
}

/* All nav buttons */
document.querySelectorAll('[data-page]').forEach(btn => {
  btn.addEventListener('click', () => showPage(btn.dataset.page));
});

/* ============================================================
   MOBILE DRAWER
   ============================================================ */

const hamburger     = document.getElementById('hamburger');
const drawer        = document.getElementById('drawer');
const drawerOverlay = document.getElementById('drawerOverlay');
const drawerClose   = document.getElementById('drawerClose');

function openDrawer() {
  drawer.classList.add('open');
  drawerOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeDrawer() {
  drawer.classList.remove('open');
  drawerOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

if (hamburger)     hamburger.addEventListener('click', openDrawer);
if (drawerClose)   drawerClose.addEventListener('click', closeDrawer);
if (drawerOverlay) drawerOverlay.addEventListener('click', closeDrawer);

/* ============================================================
   INDIKATOR — RSI
   ============================================================ */

const rsiSlider = document.getElementById('rsi-slider');
if (rsiSlider) {
  rsiSlider.addEventListener('input', () => updateRSI(rsiSlider.value));
  updateRSI(50);
}

function updateRSI(v) {
  v = parseInt(v);
  const valEl    = document.getElementById('rsi-val');
  const statusEl = document.getElementById('rsi-status');
  const needle   = document.getElementById('rsi-needle');
  if (!valEl) return;

  valEl.textContent = v;
  needle.style.left = v + '%';

  if (v < 30) {
    valEl.style.color = '#00d4a1';
    statusEl.innerHTML = '<span class="pill green">Oversold — Potensi BUY</span>';
  } else if (v > 70) {
    valEl.style.color = '#f87171';
    statusEl.innerHTML = '<span class="pill red">Overbought — Potensi SELL</span>';
  } else if (v >= 50) {
    valEl.style.color = '#4f8ef7';
    statusEl.innerHTML = '<span class="pill blue">Zona Kuat — Trend Naik</span>';
  } else {
    valEl.style.color = '#ff6b35';
    statusEl.innerHTML = '<span class="pill amber">Zona Lemah — Hati-hati</span>';
  }
}

/* ============================================================
   INDIKATOR — MACD
   ============================================================ */

const macdSlider = document.getElementById('macd-slider');
if (macdSlider) {
  macdSlider.addEventListener('input', () => updateMACD(macdSlider.value));
  updateMACD(0);
}

function updateMACD(v) {
  v = parseFloat(v);
  const macdLine = (v * 0.6).toFixed(2);
  const sigLine  = (v * 0.4).toFixed(2);

  const lineEl = document.getElementById('macd-line-val');
  const sigEl  = document.getElementById('macd-sig-val');
  const histEl = document.getElementById('macd-hist-val');
  const barsEl = document.getElementById('macd-bars');
  if (!lineEl) return;

  lineEl.textContent = macdLine;
  sigEl.textContent  = sigLine;
  histEl.textContent = v.toFixed(2);
  histEl.style.color = v >= 0 ? '#00d4a1' : '#f87171';

  // Generate bars
  barsEl.innerHTML = '';
  const barCount = 14;
  const vals = [];
  for (let i = 0; i < barCount; i++) {
    vals.push(v + Math.sin(i * 1.2) * Math.abs(v) * 0.5 + (Math.random() - 0.5) * 2);
  }
  const maxAbs = Math.max(...vals.map(Math.abs), 0.1);
  vals.forEach(bv => {
    const bar = document.createElement('div');
    bar.className = 'hist-bar';
    const pct = (Math.abs(bv) / maxAbs) * 62;
    bar.style.height = Math.max(pct, 2) + '%';
    bar.style.background = bv >= 0 ? 'rgba(0,212,161,0.7)' : 'rgba(239,68,68,0.7)';
    bar.style.alignSelf = bv >= 0 ? 'flex-end' : 'flex-start';
    bar.style.borderRadius = '2px';
    barsEl.appendChild(bar);
  });
}

/* ============================================================
   INDIKATOR — SUPERTREND
   ============================================================ */

window.setSTrend = function(mode) {
  const stLine   = document.getElementById('st-line');
  const stLabel  = document.getElementById('st-label');
  const verdict  = document.getElementById('st-verdict');
  const upBtn    = document.getElementById('st-up-btn');
  const downBtn  = document.getElementById('st-down-btn');
  if (!stLine) return;

  if (mode === 'up') {
    stLine.setAttribute('points','20,103 60,101 100,100 140,98 180,97 220,96 260,95 300,94 340,93 380,92');
    stLine.setAttribute('stroke','#00d4a1');
    stLabel.setAttribute('fill','#00d4a1');
    stLabel.textContent = 'SuperTrend ↓ uptrend';
    verdict.textContent = 'Garis HIJAU di bawah harga = UPTREND. Boleh BUY!';
    verdict.style.color = '#00d4a1';
    upBtn.className   = 'st-btn active-up';
    downBtn.className = 'st-btn';
  } else {
    stLine.setAttribute('points','20,8 60,10 100,12 140,14 180,16 220,18 260,20 300,22 340,24 380,26');
    stLine.setAttribute('stroke','#ef4444');
    stLabel.setAttribute('fill','#ef4444');
    stLabel.textContent = 'SuperTrend ↑ downtrend';
    verdict.textContent = 'Garis MERAH di atas harga = DOWNTREND. Hindari BUY!';
    verdict.style.color = '#f87171';
    downBtn.className = 'st-btn active-down';
    upBtn.className   = 'st-btn';
  }
};

/* ============================================================
   INDIKATOR — BOLLINGER BANDS
   ============================================================ */

const bbSlider = document.getElementById('bb-slider');
if (bbSlider) {
  bbSlider.addEventListener('input', () => updateBB(bbSlider.value));
  updateBB(50);
}

function updateBB(v) {
  v = parseInt(v);
  const dot    = document.getElementById('bb-dot');
  const txt    = document.getElementById('bb-txt');
  const status = document.getElementById('bb-status');
  if (!dot) return;

  const y = 98 - (v / 100) * 86;
  dot.setAttribute('cy', y);
  txt.setAttribute('y', y + 4);
  txt.setAttribute('x', '215');

  if (v <= 12) {
    dot.setAttribute('fill','#4f8ef7'); txt.setAttribute('fill','#4f8ef7');
    txt.textContent = 'Lower Band!';
    status.textContent = 'Harga di Lower Band — potensi BUY jika RSI juga oversold';
    status.style.color = '#4f8ef7';
  } else if (v >= 88) {
    dot.setAttribute('fill','#f87171'); txt.setAttribute('fill','#f87171');
    txt.textContent = 'Upper Band!';
    status.textContent = 'Harga di Upper Band — potensi SELL jika RSI juga overbought';
    status.style.color = '#f87171';
  } else if (v >= 44 && v <= 56) {
    dot.setAttribute('fill','#94a3b8'); txt.setAttribute('fill','#94a3b8');
    txt.textContent = 'Middle Band';
    status.textContent = 'Harga di Middle Band — zona netral, tunggu arah';
    status.style.color = '#94a3b8';
  } else if (v > 56) {
    dot.setAttribute('fill','#f87171'); txt.setAttribute('fill','#f87171');
    txt.textContent = 'Mendekati Upper';
    status.textContent = 'Harga mendekati Upper Band — mulai waspada';
    status.style.color = '#f87171';
  } else {
    dot.setAttribute('fill','#4f8ef7'); txt.setAttribute('fill','#4f8ef7');
    txt.textContent = 'Mendekati Lower';
    status.textContent = 'Harga mendekati Lower Band — mulai perhatikan reversal';
    status.style.color = '#4f8ef7';
  }
}

/* ============================================================
   INDIKATOR — VOLUME
   ============================================================ */

const VOL_DATA = {
  'high-up':   { text:'Volume Tinggi + Harga Naik = Kenaikan VALID. Buyer kuat masuk! Bisa follow BUY dengan konfiden. Big player aktif membeli.', bg:'rgba(0,212,161,0.1)', border:'rgba(0,212,161,0.2)', color:'#00d4a1' },
  'high-down': { text:'Volume Tinggi + Harga Turun = Penurunan VALID. Seller dominan! HINDARI beli sekarang. Big player sedang melepas posisi.', bg:'rgba(239,68,68,0.1)', border:'rgba(239,68,68,0.2)', color:'#f87171' },
  'low-up':    { text:'Volume Rendah + Harga Naik = Kemungkinan FAKE PUMP. Tidak valid! Big player tidak ikut. Hati-hati jebakan — bisa balik turun sewaktu-waktu.', bg:'rgba(255,107,53,0.1)', border:'rgba(255,107,53,0.2)', color:'#ff6b35' },
  'low-down':  { text:'Volume Rendah + Harga Turun = Penurunan lemah, tidak banyak yang jual. Bisa jadi sinyal awal akumulasi atau konsolidasi sebelum naik.', bg:'rgba(79,142,247,0.1)', border:'rgba(79,142,247,0.2)', color:'#4f8ef7' }
};

window.setVol = function(key) {
  const d  = VOL_DATA[key];
  const el = document.getElementById('vol-result');
  if (!el) return;
  el.textContent = d.text;
  el.style.background = d.bg;
  el.style.border      = '1px solid ' + d.border;
  el.style.color       = d.color;
};

/* ============================================================
   INDIKATOR CARD SWITCHING
   ============================================================ */

document.querySelectorAll('.ind-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.ind-card').forEach(c => c.classList.remove('active'));
    card.classList.add('active');

    document.querySelectorAll('.detail-panel').forEach(p => {
      p.classList.remove('active-panel');
      p.style.display = 'none';
    });
    const panel = document.getElementById('ind-' + card.dataset.ind);
    if (panel) {
      panel.style.display = 'block';
      panel.classList.add('active-panel');
    }
  });
});

/* Show RSI by default */
(function() {
  const rsiPanel = document.getElementById('ind-rsi');
  if (rsiPanel) rsiPanel.style.display = 'block';
})();

/* ============================================================
   KOMBINATOR
   ============================================================ */

function updateScore() {
  const checks = document.querySelectorAll('.combo-check');
  let count = 0;
  checks.forEach(c => { if (c.checked) count++; });
  const total = checks.length;
  const pct   = (count / total) * 100;

  document.getElementById('score-number').textContent = count + ' / ' + total;
  const fill    = document.getElementById('score-bar-fill');
  const verdict = document.getElementById('verdict-box');
  const tag     = document.getElementById('score-tag');
  fill.style.width = pct + '%';

  if (count === 0) {
    fill.style.background = '#ef4444'; tag.textContent = 'Belum ada sinyal';
    verdict.style.background = 'var(--bg3)'; verdict.style.border = '1px solid var(--border)';
    verdict.style.color = '#94a3b8';
    verdict.textContent = 'Centang kondisi yang terpenuhi untuk melihat rekomendasi entry.';
  } else if (count <= 2) {
    fill.style.background = '#ef4444'; tag.textContent = 'Sinyal terlalu lemah';
    verdict.style.background = 'rgba(239,68,68,0.1)'; verdict.style.border = '1px solid rgba(239,68,68,0.2)';
    verdict.style.color = '#f87171';
    verdict.textContent = '⚠️ Sinyal terlalu lemah. JANGAN entry! Tunggu lebih banyak konfirmasi dulu.';
  } else if (count === 3) {
    fill.style.background = '#ff6b35'; tag.textContent = 'Minimum — hati-hati';
    verdict.style.background = 'rgba(255,107,53,0.1)'; verdict.style.border = '1px solid rgba(255,107,53,0.2)';
    verdict.style.color = '#ff6b35';
    verdict.textContent = '🟡 Minimum sinyal terpenuhi. Bisa entry dengan lot kecil dan LS sangat ketat.';
  } else if (count <= 5) {
    fill.style.background = '#00d4a1'; tag.textContent = 'Setup cukup kuat';
    verdict.style.background = 'rgba(0,212,161,0.1)'; verdict.style.border = '1px solid rgba(0,212,161,0.2)';
    verdict.style.color = '#00d4a1';
    verdict.textContent = '✅ Setup cukup kuat! Bisa entry dengan manajemen risiko normal. Pastikan LS dan TP sudah dipasang.';
  } else {
    fill.style.background = '#00d4a1'; tag.textContent = '🔥 Setup sangat kuat!';
    verdict.style.background = 'rgba(0,212,161,0.12)'; verdict.style.border = '1px solid rgba(0,212,161,0.3)';
    verdict.style.color = '#00d4a1';
    verdict.textContent = '🚀 Setup SANGAT KUAT! Semua indikator align. Entry dengan konfiden, tapi tetap pasang LS!';
  }
}

window.resetCombo = function() {
  document.querySelectorAll('.combo-check').forEach(c => c.checked = false);
  updateScore();
};

document.querySelectorAll('.combo-check').forEach(c => {
  c.addEventListener('change', updateScore);
});
updateScore();

/* ============================================================
   R/R KALKULATOR
   ============================================================ */

window.calcRR = function() {
  const entry = parseFloat(document.getElementById('rr-entry').value);
  const sl    = parseFloat(document.getElementById('rr-sl').value);
  const tp    = parseFloat(document.getElementById('rr-tp').value);
  const lot   = parseInt(document.getElementById('rr-lot').value) || 1;

  if (isNaN(entry) || isNaN(sl) || isNaN(tp) || entry <= 0) return;

  const risk   = Math.abs(entry - sl);
  const reward = Math.abs(tp - entry);
  const rr     = risk > 0 ? (reward / risk) : 0;
  const profit = reward * lot * 100;
  const loss   = risk   * lot * 100;

  document.getElementById('rr-profit').textContent   = 'Rp ' + profit.toLocaleString('id-ID');
  document.getElementById('rr-loss').textContent     = 'Rp ' + loss.toLocaleString('id-ID');
  document.getElementById('rr-ratio').textContent    = '1 : ' + rr.toFixed(2);
  document.getElementById('rr-risk-lot').textContent = 'Rp ' + (risk * 100).toLocaleString('id-ID');

  const rrEl = document.getElementById('rr-ratio');
  const verd = document.getElementById('rr-verdict');

  if (rr < 1) {
    rrEl.style.color = '#f87171';
    verd.style.background = 'rgba(239,68,68,0.1)';
    verd.style.border = '1px solid rgba(239,68,68,0.2)';
    verd.style.color = '#f87171';
    verd.textContent = '❌ R/R kurang dari 1:1 — JANGAN entry! Terlalu berisiko.';
  } else if (rr < 1.5) {
    rrEl.style.color = '#ff6b35';
    verd.style.background = 'rgba(255,107,53,0.1)';
    verd.style.border = '1px solid rgba(255,107,53,0.2)';
    verd.style.color = '#ff6b35';
    verd.textContent = '⚠️ R/R di bawah 1:1.5 — Tidak ideal untuk scalping. Pertimbangkan geser TP lebih tinggi.';
  } else if (rr < 2) {
    rrEl.style.color = '#00d4a1';
    verd.style.background = 'rgba(0,212,161,0.1)';
    verd.style.border = '1px solid rgba(0,212,161,0.2)';
    verd.style.color = '#00d4a1';
    verd.textContent = '✅ R/R 1:' + rr.toFixed(1) + ' — Cukup baik! Mendekati standar minimum 1:2.';
  } else {
    rrEl.style.color = '#00d4a1';
    verd.style.background = 'rgba(0,212,161,0.12)';
    verd.style.border = '1px solid rgba(0,212,161,0.3)';
    verd.style.color = '#00d4a1';
    verd.textContent = '🎯 R/R 1:' + rr.toFixed(1) + ' — Excellent setup! Ini adalah level R/R yang sangat baik.';
  }
};

/* Auto calculate when inputs change */
['rr-entry','rr-sl','rr-tp','rr-lot'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', calcRR);
});
calcRR();

/* ============================================================
   CANDLESTICK PATTERNS
   ============================================================ */

const CANDLE_PATTERNS = [
  {
    name: 'Hammer',
    signal: 'bullish',
    desc: 'Bayangan bawah panjang, body kecil di atas. Muncul di downtrend. Sinyal reversal naik yang kuat.',
    svgFn: () => `
      <svg width="40" height="70" viewBox="0 0 40 70">
        <line x1="20" y1="15" x2="20" y2="25" stroke="#00d4a1" stroke-width="2"/>
        <rect x="14" y="25" width="12" height="14" fill="#00d4a1" rx="2"/>
        <line x1="20" y1="39" x2="20" y2="65" stroke="#00d4a1" stroke-width="2"/>
      </svg>`
  },
  {
    name: 'Shooting Star',
    signal: 'bearish',
    desc: 'Bayangan atas panjang, body kecil di bawah. Muncul di uptrend. Sinyal reversal turun.',
    svgFn: () => `
      <svg width="40" height="70" viewBox="0 0 40 70">
        <line x1="20" y1="5" x2="20" y2="35" stroke="#f87171" stroke-width="2"/>
        <rect x="14" y="35" width="12" height="14" fill="#f87171" rx="2"/>
        <line x1="20" y1="49" x2="20" y2="55" stroke="#f87171" stroke-width="2"/>
      </svg>`
  },
  {
    name: 'Doji',
    signal: 'neutral',
    desc: 'Open = Close. Body sangat kecil. Menunjukkan keseimbangan buyer & seller. Potensi pembalikan arah.',
    svgFn: () => `
      <svg width="40" height="70" viewBox="0 0 40 70">
        <line x1="20" y1="10" x2="20" y2="60" stroke="#94a3b8" stroke-width="2"/>
        <rect x="10" y="33" width="20" height="4" fill="#94a3b8" rx="1"/>
      </svg>`
  },
  {
    name: 'Bullish Engulfing',
    signal: 'bullish',
    desc: 'Candle hijau besar menelan candle merah sebelumnya. Sinyal reversal bullish sangat kuat.',
    svgFn: () => `
      <svg width="60" height="70" viewBox="0 0 60 70">
        <rect x="8" y="25" width="14" height="22" fill="#f87171" rx="2"/>
        <line x1="15" y1="20" x2="15" y2="25" stroke="#f87171" stroke-width="1.5"/>
        <line x1="15" y1="47" x2="15" y2="52" stroke="#f87171" stroke-width="1.5"/>
        <rect x="26" y="18" width="18" height="34" fill="#00d4a1" rx="2"/>
        <line x1="35" y1="10" x2="35" y2="18" stroke="#00d4a1" stroke-width="1.5"/>
        <line x1="35" y1="52" x2="35" y2="60" stroke="#00d4a1" stroke-width="1.5"/>
      </svg>`
  },
  {
    name: 'Bearish Engulfing',
    signal: 'bearish',
    desc: 'Candle merah besar menelan candle hijau sebelumnya. Sinyal reversal bearish sangat kuat.',
    svgFn: () => `
      <svg width="60" height="70" viewBox="0 0 60 70">
        <rect x="8" y="22" width="14" height="26" fill="#00d4a1" rx="2"/>
        <line x1="15" y1="14" x2="15" y2="22" stroke="#00d4a1" stroke-width="1.5"/>
        <line x1="15" y1="48" x2="15" y2="56" stroke="#00d4a1" stroke-width="1.5"/>
        <rect x="26" y="15" width="18" height="38" fill="#f87171" rx="2"/>
        <line x1="35" y1="8" x2="35" y2="15" stroke="#f87171" stroke-width="1.5"/>
        <line x1="35" y1="53" x2="35" y2="62" stroke="#f87171" stroke-width="1.5"/>
      </svg>`
  },
  {
    name: 'Morning Star',
    signal: 'bullish',
    desc: 'Tiga candle: besar merah, kecil (doji/star), besar hijau. Sinyal reversal bullish terkuat.',
    svgFn: () => `
      <svg width="80" height="70" viewBox="0 0 80 70">
        <rect x="4" y="20" width="14" height="28" fill="#f87171" rx="2"/>
        <line x1="11" y1="12" x2="11" y2="20" stroke="#f87171" stroke-width="1.5"/>
        <line x1="11" y1="48" x2="11" y2="56" stroke="#f87171" stroke-width="1.5"/>
        <rect x="28" y="46" width="10" height="8" fill="#94a3b8" rx="2"/>
        <line x1="33" y1="40" x2="33" y2="46" stroke="#94a3b8" stroke-width="1.5"/>
        <line x1="33" y1="54" x2="33" y2="60" stroke="#94a3b8" stroke-width="1.5"/>
        <rect x="52" y="22" width="14" height="26" fill="#00d4a1" rx="2"/>
        <line x1="59" y1="12" x2="59" y2="22" stroke="#00d4a1" stroke-width="1.5"/>
        <line x1="59" y1="48" x2="59" y2="58" stroke="#00d4a1" stroke-width="1.5"/>
      </svg>`
  },
  {
    name: 'Evening Star',
    signal: 'bearish',
    desc: 'Tiga candle: besar hijau, kecil (doji/star), besar merah. Sinyal reversal bearish terkuat.',
    svgFn: () => `
      <svg width="80" height="70" viewBox="0 0 80 70">
        <rect x="4" y="22" width="14" height="26" fill="#00d4a1" rx="2"/>
        <line x1="11" y1="12" x2="11" y2="22" stroke="#00d4a1" stroke-width="1.5"/>
        <line x1="11" y1="48" x2="11" y2="58" stroke="#00d4a1" stroke-width="1.5"/>
        <rect x="28" y="14" width="10" height="8" fill="#94a3b8" rx="2"/>
        <line x1="33" y1="8" x2="33" y2="14" stroke="#94a3b8" stroke-width="1.5"/>
        <line x1="33" y1="22" x2="33" y2="28" stroke="#94a3b8" stroke-width="1.5"/>
        <rect x="52" y="20" width="14" height="28" fill="#f87171" rx="2"/>
        <line x1="59" y1="12" x2="59" y2="20" stroke="#f87171" stroke-width="1.5"/>
        <line x1="59" y1="48" x2="59" y2="56" stroke="#f87171" stroke-width="1.5"/>
      </svg>`
  },
  {
    name: 'Inverted Hammer',
    signal: 'bullish',
    desc: 'Bayangan atas panjang, body kecil di bawah. Muncul di downtrend. Sinyal potensi reversal naik.',
    svgFn: () => `
      <svg width="40" height="70" viewBox="0 0 40 70">
        <line x1="20" y1="10" x2="20" y2="40" stroke="#00d4a1" stroke-width="2"/>
        <rect x="14" y="40" width="12" height="14" fill="#00d4a1" rx="2"/>
        <line x1="20" y1="54" x2="20" y2="60" stroke="#00d4a1" stroke-width="2"/>
      </svg>`
  },
  {
    name: 'Spinning Top',
    signal: 'neutral',
    desc: 'Body kecil dengan bayangan atas dan bawah yang relatif sama panjang. Ketidakpastian arah pasar.',
    svgFn: () => `
      <svg width="40" height="70" viewBox="0 0 40 70">
        <line x1="20" y1="12" x2="20" y2="28" stroke="#94a3b8" stroke-width="2"/>
        <rect x="14" y="28" width="12" height="14" fill="#94a3b8" rx="2"/>
        <line x1="20" y1="42" x2="20" y2="58" stroke="#94a3b8" stroke-width="2"/>
      </svg>`
  }
];

function initCandlestick() {
  const grid = document.getElementById('candle-grid');
  if (!grid || grid.dataset.init) return;
  grid.dataset.init = '1';

  CANDLE_PATTERNS.forEach(p => {
    const signalColor = p.signal === 'bullish' ? '#00d4a1' : p.signal === 'bearish' ? '#f87171' : '#94a3b8';
    const signalLabel = p.signal === 'bullish' ? '▲ Bullish' : p.signal === 'bearish' ? '▼ Bearish' : '◆ Netral';
    const card = document.createElement('div');
    card.className = 'candle-card';
    card.innerHTML = `
      <div class="candle-visual">${p.svgFn()}</div>
      <div class="candle-name">${p.name}</div>
      <div class="candle-signal" style="color:${signalColor}">${signalLabel}</div>
      <div class="candle-desc">${p.desc}</div>
    `;
    grid.appendChild(card);
  });
}

/* ============================================================
   QUIZ
   ============================================================ */

const QUIZ_DATA = [
  {
    q: 'RSI saham BUMI berada di angka 28. Apa artinya?',
    opts: ['Harga terlalu tinggi, siap turun','Harga oversold, potensi rebound','Trend naik kuat','MACD golden cross'],
    ans: 1,
    fb: 'RSI di bawah 30 = Oversold. Harga sudah turun terlalu jauh dan berpotensi rebound. Tapi tunggu konfirmasi RSI naik kembali ke atas 30 dulu!'
  },
  {
    q: 'SuperTrend menampilkan garis MERAH di atas harga. Apa keputusan yang tepat?',
    opts: ['Langsung BUY banyak-banyak','Hindari BUY, trend sedang turun','Pasang TP di bawah harga entry','RSI pasti oversold'],
    ans: 1,
    fb: 'Garis SuperTrend merah di atas harga = DOWNTREND. Hindari buy! Tunggu garis berubah hijau (di bawah harga) sebelum pertimbangkan entry.'
  },
  {
    q: 'MACD Line memotong ke atas Signal Line. Ini disebut...',
    opts: ['Death Cross','Bearish Divergence','Golden Cross','BB Squeeze'],
    ans: 2,
    fb: 'Golden Cross = MACD Line memotong ke atas Signal Line. Ini sinyal bullish / BUY. Sebaliknya, Death Cross = MACD turun memotong Signal = SELL.'
  },
  {
    q: 'Volume naik 3x dari biasanya tapi harga justru turun. Apa interpretasinya?',
    opts: ['Fake pump, jangan percaya','Penurunan valid, seller dominan — HINDARI beli','Saatnya averaging down','Golden Cross akan segera terjadi'],
    ans: 1,
    fb: 'Volume tinggi + harga turun = penurunan VALID. Big player sedang jual besar-besaran. Ini bukan saat yang tepat untuk beli!'
  },
  {
    q: 'Harga menyentuh Lower Bollinger Band dan RSI di 27. Setup ini adalah...',
    opts: ['Sinyal jual kuat','Tidak ada artinya','Potensi BUY setup yang kuat','Konfirmasi downtrend'],
    ans: 2,
    fb: 'Lower BB + RSI oversold = kombinasi BUY setup yang kuat! Dua indikator menunjukkan hal yang sama = konfirmasi lebih valid. Tetap tunggu candle bullish dulu.'
  },
  {
    q: 'Berapa R/R (Risk/Reward) minimum yang disarankan untuk scalping?',
    opts: ['1:0.5','1:1','1:2','1:5'],
    ans: 2,
    fb: 'R/R minimum 1:2 artinya setiap Rp 1 yang kamu risiko, target profit Rp 2. Ini penting agar meskipun kamu salah 50% trade, kamu masih bisa profit overall.'
  },
  {
    q: 'EMA 9 memotong ke bawah EMA 21. Ini berarti...',
    opts: ['Golden Cross — BUY','Death Cross — pertimbangkan SELL/CUT','BB Expansion — volatilitas tinggi','RSI Divergence'],
    ans: 1,
    fb: 'Death Cross = EMA cepat (9) memotong ke bawah EMA lambat (21). Sinyal bearish / momentum turun. Waktunya waspada dan siap cut posisi.'
  },
  {
    q: 'Kapan jam terbaik untuk scalping di IDX?',
    opts: ['12:00–13:30 (istirahat siang)','09:00–10:30 dan 13:30–14:30','14:45–15:50 (mau tutup)','08:00–09:00 (pre-market)'],
    ans: 1,
    fb: 'Jam terbaik: pagi 09:00–10:30 (opening, volume tinggi) dan siang 13:30–14:30 (setelah re-opening). Hindari 11:30–13:00 — volume sepi, banyak pergerakan palsu.'
  },
  {
    q: 'Apa yang dimaksud dengan "Bullish Divergence" pada RSI?',
    opts: ['Harga naik dan RSI naik bersamaan','Harga buat lower low tapi RSI buat higher low','RSI stuck di atas 70','MACD dan RSI sama-sama oversold'],
    ans: 1,
    fb: 'Bullish Divergence = harga membuat lower low (makin turun) tapi RSI membuat higher low (makin naik). Ini sinyal kuat bahwa momentum turun melemah dan harga berpotensi reversal naik.'
  },
  {
    q: 'Candle "Hammer" biasanya muncul di kondisi apa dan apa artinya?',
    opts: ['Di uptrend, sinyal lanjut naik','Di downtrend, sinyal reversal naik','Di sideways, sinyal tidak jelas','Di overbought, sinyal turun'],
    ans: 1,
    fb: 'Hammer muncul di downtrend dengan bayangan bawah panjang dan body kecil di atas. Artinya seller mencoba turunkan harga tapi buyer berhasil dorong balik ke atas — sinyal reversal bullish!'
  }
];

let quizIdx = 0, quizScore = 0, quizAnswered = false;

function initQuiz() {
  quizIdx = 0; quizScore = 0; quizAnswered = false;
  renderQuiz();
}

function renderQuiz() {
  const wrap = document.getElementById('quiz-wrap');
  if (!wrap) return;

  if (quizIdx >= QUIZ_DATA.length) {
    const pct = Math.round((quizScore / QUIZ_DATA.length) * 100);
    let emoji, msg;
    if (pct >= 90)      { emoji = '🏆'; msg = 'Luar biasa! Lo udah siap jadi scalper profesional!'; }
    else if (pct >= 70) { emoji = '🎯'; msg = 'Bagus banget! Terus latihan dan lo bakal makin jago.'; }
    else if (pct >= 50) { emoji = '📚'; msg = 'Lumayan! Masih perlu belajar beberapa konsep lagi.'; }
    else                { emoji = '💪'; msg = 'Jangan menyerah! Baca ulang materinya dan coba lagi.'; }

    wrap.innerHTML = `
      <div class="quiz-card">
        <div class="score-summary">
          <div class="score-emoji">${emoji}</div>
          <div class="score-big">${quizScore}/${QUIZ_DATA.length}</div>
          <div class="score-pct">${pct}%</div>
          <div class="score-msg">${msg}</div>
          <button class="restart-btn" onclick="initQuiz()"><i class="ti ti-refresh"></i> Ulangi Quiz</button>
        </div>
      </div>`;
    return;
  }

  const q   = QUIZ_DATA[quizIdx];
  const pct = (quizIdx / QUIZ_DATA.length) * 100;
  wrap.innerHTML = `
    <div class="quiz-card">
      <div class="quiz-progress">
        <div class="quiz-progress-bar"><div class="quiz-progress-fill" style="width:${pct}%"></div></div>
        <div class="quiz-progress-text">${quizIdx + 1} / ${QUIZ_DATA.length}</div>
      </div>
      <div class="quiz-q">${q.q}</div>
      <div class="quiz-opts">
        ${q.opts.map((o, i) => `<button class="quiz-opt" onclick="answerQuiz(${i})">${String.fromCharCode(65+i)}. ${o}</button>`).join('')}
      </div>
      <div class="quiz-feedback" id="quiz-fb"></div>
      <div class="quiz-footer">
        <div class="quiz-score-mini">${quizScore} benar dari ${quizIdx} soal</div>
        <button class="quiz-next" id="quiz-next" onclick="nextQuiz()">Lanjut <i class="ti ti-arrow-right"></i></button>
      </div>
    </div>`;
}

window.answerQuiz = function(i) {
  if (quizAnswered) return;
  quizAnswered = true;
  const q    = QUIZ_DATA[quizIdx];
  const opts = document.querySelectorAll('.quiz-opt');
  opts.forEach(o => o.disabled = true);
  opts[i].classList.add(i === q.ans ? 'correct' : 'wrong');
  if (i !== q.ans) opts[q.ans].classList.add('correct');
  if (i === q.ans) quizScore++;
  const fb = document.getElementById('quiz-fb');
  fb.textContent = (i === q.ans ? '✅ Benar! ' : '❌ Salah. ') + q.fb;
  fb.className = 'quiz-feedback show ' + (i === q.ans ? 'ok' : 'no');
  document.getElementById('quiz-next').classList.add('show');
};

window.nextQuiz = function() {
  quizIdx++; quizAnswered = false; renderQuiz();
};

/* ============================================================
   GLOSSARY
   ============================================================ */

const GLOSS_DATA = [
  { term: 'Scalping', def: 'Strategi trading masuk-keluar cepat (menit hingga jam) untuk ambil profit kecil tapi konsisten. Pakai timeframe 1m–15m.' },
  { term: 'RSI (Relative Strength Index)', def: 'Indikator momentum skala 0-100. Di bawah 30 = oversold (potensi naik), di atas 70 = overbought (potensi turun).' },
  { term: 'MACD', def: 'Moving Average Convergence Divergence. Mengukur perbedaan EMA 12 dan EMA 26 untuk deteksi momentum dan trend.' },
  { term: 'Golden Cross', def: 'EMA cepat memotong ke atas EMA lambat, atau MACD line memotong ke atas signal line. Sinyal bullish/BUY.' },
  { term: 'Death Cross', def: 'EMA cepat memotong ke bawah EMA lambat. Sinyal bearish/SELL. Kebalikan dari Golden Cross.' },
  { term: 'SuperTrend', def: 'Indikator garis yang menunjukkan arah trend. Hijau di bawah harga = uptrend. Merah di atas harga = downtrend.' },
  { term: 'Bollinger Bands', def: '3 garis (Upper, Middle, Lower) membentuk pita di sekitar harga. Harga di Lower Band + RSI oversold = potensi reversal naik.' },
  { term: 'EMA (Exponential Moving Average)', def: 'Rata-rata harga bergerak yang lebih responsif terhadap harga terbaru dibanding SMA. Cocok untuk scalping.' },
  { term: 'SMA (Simple Moving Average)', def: 'Rata-rata harga sederhana. Lebih smooth dari EMA tapi lebih lambat merespon perubahan harga.' },
  { term: 'Oversold', def: 'Kondisi harga sudah turun terlalu jauh dan terlalu cepat. RSI di bawah 30. Potensi rebound atau reversal naik.' },
  { term: 'Overbought', def: 'Kondisi harga sudah naik terlalu jauh dan terlalu cepat. RSI di atas 70. Potensi koreksi atau reversal turun.' },
  { term: 'Stop Loss (LS)', def: 'Harga batas di mana kamu otomatis jual untuk batasi kerugian. WAJIB dipasang sebelum entry. Ini bukan kekalahan, ini manajemen risiko.' },
  { term: 'Take Profit (TP)', def: 'Target harga di mana kamu jual untuk ambil profit. Tentukan sebelum entry agar tidak tergiur hold lebih lama.' },
  { term: 'Risk/Reward Ratio (R/R)', def: 'Perbandingan antara risiko (jarak ke LS) dan potensi profit (jarak ke TP). Minimum yang disarankan adalah 1:2.' },
  { term: 'Support', def: 'Level harga di mana tekanan beli cukup kuat untuk menghentikan atau membalikkan penurunan harga.' },
  { term: 'Resistance', def: 'Level harga di mana tekanan jual cukup kuat untuk menghentikan atau membalikkan kenaikan harga.' },
  { term: 'Volume', def: 'Jumlah saham yang diperdagangkan dalam satu periode. Konfirmasi kekuatan pergerakan harga. Volume tinggi = pergerakan valid.' },
  { term: 'Divergence', def: 'Ketika arah harga dan indikator (RSI/MACD) bergerak berlawanan. Bullish divergence = harga turun tapi RSI naik = sinyal reversal.' },
  { term: 'Averaging Down', def: 'Beli lagi di harga lebih rendah untuk turunkan rata-rata harga beli. SANGAT BERBAHAYA di downtrend. Hindari saat trend masih turun.' },
  { term: 'Reversal', def: 'Pembalikan arah trend. Dari uptrend jadi downtrend atau sebaliknya. Pola candlestick seperti Hammer bisa jadi sinyal reversal.' },
  { term: 'Candlestick', def: 'Representasi visual pergerakan harga (Open, High, Low, Close) dalam satu periode. Setiap candle = 1 periode timeframe.' },
  { term: 'Timeframe', def: 'Periode waktu setiap candle. 1m = 1 menit, 5m = 5 menit, 15m = 15 menit, 1H = 1 jam, 1D = 1 hari.' },
  { term: 'B Avg (Average Buy)', def: 'Rata-rata harga pembelian lo. Total nilai pembelian ÷ total lot. Patokan kapan lo mulai profit.' },
  { term: 'Cut Loss', def: 'Menjual saham yang merugi untuk menghentikan kerugian lebih besar. Tindakan disiplin yang benar, bukan kekalahan.' },
  { term: 'Lot', def: 'Satuan pembelian saham di IDX. 1 lot = 100 lembar saham.' },
  { term: 'ARA (Auto Rejection Atas)', def: 'Batas maksimum kenaikan harga saham dalam satu hari di IDX. Biasanya 25-35% tergantung harga saham.' },
  { term: 'ARB (Auto Rejection Bawah)', def: 'Batas maksimum penurunan harga saham dalam satu hari di IDX. Biasanya 7% untuk saham umum.' },
  { term: 'Bid', def: 'Harga penawaran beli. Antrian pembeli yang ingin beli di harga tertentu.' },
  { term: 'Offer/Ask', def: 'Harga penawaran jual. Antrian penjual yang ingin jual di harga tertentu.' },
  { term: 'Spread', def: 'Selisih antara harga bid dan offer. Spread kecil = lebih likuid. Spread besar = kurang likuid, hati-hati.' },
  { term: 'Likuiditas', def: 'Kemudahan jual-beli saham tanpa memengaruhi harga terlalu besar. Saham likuid = volume transaksi tinggi.' },
  { term: 'Breakout', def: 'Harga berhasil menembus level support atau resistance yang signifikan dengan volume tinggi. Sinyal kelanjutan trend.' },
  { term: 'Fake Pump', def: 'Kenaikan harga yang tidak didukung volume. Biasanya tidak bertahan lama dan bisa balik turun dengan cepat.' },
  { term: 'Trending', def: 'Kondisi harga bergerak searah (naik atau turun) secara konsisten. Berlawanan dengan sideways/ranging.' },
  { term: 'Sideways / Ranging', def: 'Harga bergerak mendatar tanpa arah yang jelas. Scalping lebih sulit di kondisi ini.' }
];

function initGloss() {
  renderGloss(GLOSS_DATA);
  const search = document.getElementById('gloss-search');
  if (search && !search.dataset.init) {
    search.dataset.init = '1';
    search.addEventListener('input', () => {
      const q = search.value.toLowerCase();
      const filtered = GLOSS_DATA.filter(g =>
        g.term.toLowerCase().includes(q) || g.def.toLowerCase().includes(q)
      );
      renderGloss(filtered);
    });
  }
}

function renderGloss(data) {
  const list = document.getElementById('gloss-list');
  if (!list) return;
  if (data.length === 0) {
    list.innerHTML = '<div style="padding:20px 0;color:#64748b;font-size:14px;">Tidak ada istilah yang cocok.</div>';
    return;
  }
  list.innerHTML = data.map(g => `
    <div class="gloss-item">
      <div class="gloss-term">${g.term}</div>
      <div class="gloss-def">${g.def}</div>
    </div>`).join('');
}

/* ============================================================
   INIT ON LOAD
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  updateRSI(50);
  updateMACD(0);
  updateBB(50);
  calcRR();
});
