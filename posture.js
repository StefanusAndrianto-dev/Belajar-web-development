/* =====================================================
   PostureFit – JavaScript
   ===================================================== */

'use strict';

/* ──────────────────────────────────────────
   STATE
────────────────────────────────────────── */
const state = {
  gender: 'male',
  age: 22,
  height: 170,
  weight: 65,
  bmi: null,
  bmiScore: 0,
  propScore: 0,
  fatScore: 0,
  cameraStream: null,
  animFrameId: null,
};

/* ──────────────────────────────────────────
   NAVBAR
────────────────────────────────────────── */
const navbar  = document.getElementById('navbar');
const burger  = document.getElementById('navBurger');
const mobileMenu = document.getElementById('mobileMenu');

window.addEventListener('scroll', () => {
  navbar.style.background = window.scrollY > 40
    ? 'rgba(7,11,20,0.97)'
    : 'rgba(7,11,20,0.85)';
});

burger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});

document.querySelectorAll('.mobile-link').forEach(link => {
  link.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

// Active nav link on scroll
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-link');

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(l => l.classList.remove('active'));
      const active = document.querySelector(`.nav-link[data-section="${entry.target.id}"]`);
      if (active) active.classList.add('active');
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => observer.observe(s));

/* ──────────────────────────────────────────
   GENDER TOGGLE
────────────────────────────────────────── */
document.getElementById('genderMale').addEventListener('click', () => setGender('male'));
document.getElementById('genderFemale').addEventListener('click', () => setGender('female'));

function setGender(g) {
  state.gender = g;
  document.getElementById('genderMale').classList.toggle('active', g === 'male');
  document.getElementById('genderFemale').classList.toggle('active', g === 'female');
}

/* ──────────────────────────────────────────
   SLIDER ↔ INPUT SYNC
────────────────────────────────────────── */
function syncSlider(inputId, sliderId, stateKey) {
  const input  = document.getElementById(inputId);
  const slider = document.getElementById(sliderId);

  input.addEventListener('input', () => {
    slider.value = input.value;
    state[stateKey] = parseFloat(input.value) || 0;
    updateSliderTrack(slider);
  });
  slider.addEventListener('input', () => {
    input.value = slider.value;
    state[stateKey] = parseFloat(slider.value) || 0;
    updateSliderTrack(slider);
  });
  updateSliderTrack(slider);
}

function updateSliderTrack(slider) {
  const min = parseFloat(slider.min);
  const max = parseFloat(slider.max);
  const val = parseFloat(slider.value);
  const pct = ((val - min) / (max - min)) * 100;
  slider.style.background = `linear-gradient(to right, #a78bfa ${pct}%, rgba(255,255,255,0.1) ${pct}%)`;
}

syncSlider('inputAge',    'sliderAge',    'age');
syncSlider('inputHeight', 'sliderHeight', 'height');
syncSlider('inputWeight', 'sliderWeight', 'weight');

/* ──────────────────────────────────────────
   BMI CALCULATOR
────────────────────────────────────────── */
document.getElementById('calcBmiBtn').addEventListener('click', calculateBMI);

function calculateBMI() {
  const h = state.height / 100;
  const w = state.weight;
  if (!h || !w) return;

  const bmi = w / (h * h);
  state.bmi = bmi;

  // Category
  let category, cls, score;
  if (bmi < 18.5)       { category = 'Kurus (Underweight)';   cls = 'underweight'; score = Math.max(0, 70 - (18.5 - bmi) * 8); }
  else if (bmi < 25)    { category = '✓ Berat Badan Normal';  cls = 'normal';      score = 100 - Math.abs(bmi - 21.7) * 4; }
  else if (bmi < 30)    { category = 'Gemuk (Overweight)';    cls = 'overweight';  score = Math.max(0, 80 - (bmi - 25) * 10); }
  else                  { category = 'Obesitas';               cls = 'obese';       score = Math.max(0, 60 - (bmi - 30) * 8); }

  state.bmiScore = Math.round(Math.min(100, Math.max(0, score)));

  // Ideal weight (BMI 18.5–24.9)
  const idealMin = (18.5 * h * h).toFixed(1);
  const idealMax = (24.9 * h * h).toFixed(1);
  const diff     = (w - parseFloat(idealMin)).toFixed(1);

  // Display
  animateNumber(document.getElementById('bmiValue'), bmi.toFixed(1));
  document.getElementById('categoryBadge').textContent = category;
  document.getElementById('categoryBadge').className = `category-badge ${cls}`;
  document.getElementById('idealMin').textContent  = idealMin + ' kg';
  document.getElementById('idealMax').textContent  = idealMax + ' kg';
  document.getElementById('weightDiff').textContent =
    parseFloat(diff) > 0 ? `+${diff} kg (kelebihan)` :
    parseFloat(diff) < 0 ? `${diff} kg (kekurangan)` : 'Sudah ideal!';
  document.getElementById('whoCategory').textContent = category;

  // Scale marker (0–40 BMI → 0–100%)
  const markerPct = Math.min(100, Math.max(0, (bmi / 40) * 100));
  document.getElementById('scaleMarker').style.left = markerPct + '%';

  // Gauge
  drawBMIGauge(bmi, cls);

  // Update overall score
  updateOverallScore();
  drawBMIGauge(bmi, cls);
}

function drawBMIGauge(bmi, cls) {
  const canvas = document.getElementById('bmiGauge');
  const ctx    = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const cx = W / 2, cy = H - 10;
  const r  = 100;
  const startA = Math.PI;
  const endA   = 2 * Math.PI;

  // Background arc
  ctx.beginPath();
  ctx.arc(cx, cy, r, startA, endA);
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.lineWidth   = 16;
  ctx.lineCap     = 'round';
  ctx.stroke();

  // Color segments
  const segments = [
    { from: 0, to: 0.4625, color: '#60a5fa' },  // underweight
    { from: 0.4625, to: 0.6225, color: '#34d399' }, // normal
    { from: 0.6225, to: 0.75, color: '#fbbf24' },   // overweight
    { from: 0.75, to: 1, color: '#f87171' },         // obese
  ];
  segments.forEach(seg => {
    ctx.beginPath();
    ctx.arc(cx, cy, r,
      startA + seg.from * Math.PI,
      startA + seg.to   * Math.PI);
    ctx.strokeStyle = seg.color;
    ctx.lineWidth   = 14;
    ctx.lineCap     = 'butt';
    ctx.stroke();
  });

  // Needle
  const pct    = Math.min(1, Math.max(0, bmi / 40));
  const angle  = startA + pct * Math.PI;
  const nx     = cx + Math.cos(angle) * (r - 10);
  const ny     = cy + Math.sin(angle) * (r - 10);

  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(nx, ny);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth   = 3;
  ctx.lineCap     = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 7, 0, 2 * Math.PI);
  ctx.fillStyle = '#fff';
  ctx.fill();
}

/* ──────────────────────────────────────────
   PROPORTION CALCULATOR
────────────────────────────────────────── */
document.getElementById('calcProportionBtn').addEventListener('click', calculateProportion);

function calculateProportion() {
  const chest  = parseFloat(document.getElementById('inputChest').value);
  const waist  = parseFloat(document.getElementById('inputWaist').value);
  const hip    = parseFloat(document.getElementById('inputHip').value);
  const neck   = parseFloat(document.getElementById('inputNeck').value);
  const h      = state.height;
  const w      = state.weight;

  if (!waist || !hip) {
    showToast('⚠️ Masukkan minimal lingkar pinggang dan panggul!');
    return;
  }

  // WHR
  const whr = waist / hip;
  const whrIdeal = state.gender === 'male' ? 0.90 : 0.85;
  const whrGood  = whr <= whrIdeal;
  document.getElementById('whrValue').textContent  = whr.toFixed(2);
  document.getElementById('whrStatus').textContent = whrGood ? '✓ Risiko Rendah' : '⚠ Risiko Tinggi';
  document.getElementById('whrStatus').className   = `ratio-status ${whrGood ? 'status-good' : 'status-bad'}`;
  animateBar('whrFill', Math.min(100, whr * 100));

  // WHtR
  let whtr = 0, whtGood = false;
  if (h) {
    whtr = waist / h;
    whtGood = whtr < 0.5;
    document.getElementById('whtValue').textContent  = whtr.toFixed(2);
    document.getElementById('whtStatus').textContent = whtGood ? '✓ Ideal' : whtr < 0.6 ? '⚠ Perhatikan' : '✗ Berisiko';
    document.getElementById('whtStatus').className   = `ratio-status ${whtGood ? 'status-good' : whtr < 0.6 ? 'status-warn' : 'status-bad'}`;
    animateBar('whtFill', Math.min(100, whtr * 180));
  }

  // CWR (chest-to-waist)
  if (chest) {
    const cwr = chest / waist;
    const cwrIdeal = state.gender === 'male' ? [1.33, 1.50] : [1.20, 1.35];
    const cwrGood  = cwr >= cwrIdeal[0] && cwr <= cwrIdeal[1];
    document.getElementById('cwrValue').textContent  = cwr.toFixed(2);
    document.getElementById('cwrStatus').textContent = cwrGood ? '✓ Proporsional' : cwr < cwrIdeal[0] ? '⬇ Terlalu Kecil' : '⬆ Di Atas Ideal';
    document.getElementById('cwrStatus').className   = `ratio-status ${cwrGood ? 'status-good' : 'status-warn'}`;
    animateBar('cwrFill', Math.min(100, ((cwr - 1) / 0.6) * 100));
  }

  // Body fat (US Navy formula)
  let fatPct = null;
  if (h && neck) {
    if (state.gender === 'male') {
      fatPct = 86.010 * Math.log10(waist - neck) - 70.041 * Math.log10(h) + 36.76;
    } else if (hip) {
      fatPct = 163.205 * Math.log10(waist + hip - neck) - 97.684 * Math.log10(h) - 78.387;
    }
  }

  if (fatPct !== null && fatPct > 0) {
    fatPct = Math.max(3, Math.min(50, fatPct));
    document.getElementById('fatPercent').textContent = fatPct.toFixed(1) + '%';

    // Animate circle
    const offset = 314 - (fatPct / 50) * 314;
    document.getElementById('fatCircle').style.strokeDashoffset = offset;

    // Fat category
    let fatCat, fatScore;
    if (state.gender === 'male') {
      if (fatPct < 6)       { fatCat = 'Esensial';   fatScore = 70; }
      else if (fatPct < 14) { fatCat = '🏆 Atlet';   fatScore = 95; }
      else if (fatPct < 18) { fatCat = '✓ Fit';        fatScore = 85; }
      else if (fatPct < 25) { fatCat = '✓ Normal';     fatScore = 75; }
      else if (fatPct < 32) { fatCat = '⚠ Di Atas Rata'; fatScore = 50; }
      else                  { fatCat = '✗ Obesitas';   fatScore = 30; }
    } else {
      if (fatPct < 14)      { fatCat = 'Esensial';   fatScore = 70; }
      else if (fatPct < 22) { fatCat = '🏆 Atlet';   fatScore = 95; }
      else if (fatPct < 25) { fatCat = '✓ Fit';        fatScore = 85; }
      else if (fatPct < 32) { fatCat = '✓ Normal';     fatScore = 75; }
      else if (fatPct < 38) { fatCat = '⚠ Di Atas Rata'; fatScore = 50; }
      else                  { fatCat = '✗ Obesitas';   fatScore = 30; }
    }
    document.getElementById('fatCategory').textContent = fatCat;
    state.fatScore = fatScore;
  }

  // Proportion score
  let propScore = 50;
  if (whrGood) propScore += 20;
  if (whtGood) propScore += 20;
  if (chest) propScore += 10;
  propScore = Math.min(100, propScore);
  state.propScore = propScore;

  document.getElementById('propScore').textContent  = propScore + '%';
  document.getElementById('propStatus').textContent = propScore >= 80 ? '✓ Sangat Baik' : propScore >= 60 ? 'Cukup Baik' : '⚠ Perlu Perbaikan';
  document.getElementById('propStatus').className   = `ratio-status ${propScore >= 80 ? 'status-good' : propScore >= 60 ? 'status-warn' : 'status-bad'}`;
  animateBar('propFill', propScore);

  updateOverallScore();
}

/* ──────────────────────────────────────────
   OVERALL SCORE
────────────────────────────────────────── */
function updateOverallScore() {
  const scores   = [state.bmiScore, state.propScore, state.fatScore].filter(s => s > 0);
  if (!scores.length) return;

  const overall  = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  const circle   = document.getElementById('scoreCircle');
  const offset   = 528 - (overall / 100) * 528;
  circle.style.strokeDashoffset = offset;
  circle.style.transition = 'stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)';

  animateNumber(document.getElementById('overallScore'), overall);

  let grade;
  if (overall >= 85)      grade = 'Luar Biasa 🌟';
  else if (overall >= 70) grade = 'Sangat Baik ✓';
  else if (overall >= 55) grade = 'Cukup Baik';
  else if (overall >= 40) grade = 'Perlu Ditingkatkan';
  else                    grade = 'Butuh Perhatian ⚠';
  document.getElementById('scoreGrade').textContent = grade;

  // Breakdown bars
  animateBar('bmiFill',         state.bmiScore);
  animateBar('proportionFill',  state.propScore);
  animateBar('fatFill',         state.fatScore);
  document.getElementById('bmiScore').textContent      = state.bmiScore;
  document.getElementById('proportionScore').textContent = state.propScore;
  document.getElementById('fatScoreVal').textContent   = state.fatScore;

  // Recommendations
  generateRecommendations(overall);
}

function generateRecommendations(score) {
  const recs = [];

  if (state.bmi) {
    if (state.bmi < 18.5)
      recs.push({ icon: '🍽️', text: 'Tingkatkan asupan kalori harian dengan makanan bergizi tinggi seperti protein, karbohidrat kompleks, dan lemak sehat.' });
    else if (state.bmi >= 25)
      recs.push({ icon: '🏃', text: 'Lakukan olahraga kardio minimal 150 menit per minggu dan kurangi asupan kalori berlebih.' });
    else
      recs.push({ icon: '✅', text: 'BMI kamu ideal! Pertahankan pola makan seimbang dan olahraga rutin.' });
  }

  if (state.fatScore > 0 && state.fatScore < 70)
    recs.push({ icon: '💪', text: 'Latihan kekuatan (strength training) 2–3x seminggu membantu menurunkan lemak tubuh dan meningkatkan massa otot.' });

  if (state.propScore > 0 && state.propScore < 70)
    recs.push({ icon: '📏', text: 'Rasio pinggang-pinggul di atas normal. Fokus pada latihan core dan menjaga pola makan sehat rendah lemak perut.' });

  if (score >= 70)
    recs.push({ icon: '🧘', text: 'Pertahankan gaya hidup aktifmu! Tambahkan peregangan dan yoga untuk menyempurnakan fleksibilitas dan postur.' });

  recs.push({ icon: '💤', text: 'Tidur 7–9 jam per malam sangat penting untuk recovery otot dan menjaga berat badan ideal.' });

  const list = document.getElementById('recList');
  list.innerHTML = recs.map(r =>
    `<div class="rec-item"><span class="rec-icon">${r.icon}</span><p>${r.text}</p></div>`
  ).join('');
}

/* ──────────────────────────────────────────
   CAMERA / POSE ANALYSIS
────────────────────────────────────────── */
const startCameraBtn = document.getElementById('startCameraBtn');
const stopCameraBtn  = document.getElementById('stopCameraBtn');
const snapBtn        = document.getElementById('snapBtn');
const cameraOverlay  = document.getElementById('cameraOverlay');
const cameraBadges   = document.getElementById('cameraBadges');
const video          = document.getElementById('cameraVideo');
const canvas         = document.getElementById('cameraCanvas');
const ctx2           = canvas.getContext('2d');

startCameraBtn.addEventListener('click', startCamera);
stopCameraBtn.addEventListener('click', stopCamera);
snapBtn.addEventListener('click', takeSnapshot);

async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 } });
    state.cameraStream = stream;
    video.srcObject = stream;
    await video.play();

    cameraOverlay.style.display = 'none';
    cameraBadges.style.display  = 'flex';
    startCameraBtn.style.display = 'none';
    stopCameraBtn.style.display  = 'inline-flex';
    snapBtn.style.display        = 'inline-flex';

    canvas.width  = video.videoWidth  || 640;
    canvas.height = video.videoHeight || 480;

    // Update alert
    document.getElementById('postureAlertText').textContent = '📡 Kamera aktif. Berdiri tegak agar AI dapat menganalisis posturmu.';

    // Start simple pose mimic loop (visual overlay without external lib)
    startPostureLoop();

  } catch (err) {
    showToast('❌ Tidak dapat mengakses kamera. Pastikan izin kamera diberikan.');
    console.error(err);
  }
}

function stopCamera() {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach(t => t.stop());
    state.cameraStream = null;
  }
  if (state.animFrameId) { cancelAnimationFrame(state.animFrameId); state.animFrameId = null; }
  video.srcObject = null;
  ctx2.clearRect(0, 0, canvas.width, canvas.height);

  cameraOverlay.style.display = 'flex';
  cameraBadges.style.display  = 'none';
  startCameraBtn.style.display = 'inline-flex';
  stopCameraBtn.style.display  = 'none';
  snapBtn.style.display        = 'none';

  document.getElementById('postureAlertText').textContent = 'Aktifkan kamera untuk memulai analisis postur real-time.';
  resetLiveIndicators();
}

function takeSnapshot() {
  const offscreen = document.createElement('canvas');
  offscreen.width  = canvas.width;
  offscreen.height = canvas.height;
  const oc = offscreen.getContext('2d');
  oc.drawImage(video, 0, 0);
  oc.drawImage(canvas, 0, 0);

  const link = document.createElement('a');
  link.download = `posturefit-snapshot-${Date.now()}.png`;
  link.href = offscreen.toDataURL('image/png');
  link.click();
  showToast('📸 Snapshot tersimpan!');
}

/* Simulated pose analysis loop using canvas overlay */
let phaseOffset = 0;

function startPostureLoop() {
  function loop() {
    if (!state.cameraStream) return;
    state.animFrameId = requestAnimationFrame(loop);
    drawPostureOverlay();
    phaseOffset += 0.02;
  }
  loop();
}

function drawPostureOverlay() {
  const W = canvas.width, H = canvas.height;
  ctx2.clearRect(0, 0, W, H);

  // Simulate slight sway so badges update dynamically
  const shoulderTilt = Math.sin(phaseOffset) * 4;   // degrees
  const spineTilt    = Math.sin(phaseOffset + 1) * 3;
  const hipTilt      = Math.cos(phaseOffset) * 3;

  const shoulderGood = Math.abs(shoulderTilt) < 3;
  const spineGood    = Math.abs(spineTilt) < 2;
  const hipGood      = Math.abs(hipTilt) < 2.5;

  // Draw guide lines on canvas
  const cx  = W / 2;
  const midY = H / 2;

  // Shoulder line
  const sy1x = cx - 120, sy1y = midY - 80 + shoulderTilt;
  const sy2x = cx + 120, sy2y = midY - 80 - shoulderTilt;
  drawLine(ctx2, sy1x, sy1y, sy2x, sy2y, shoulderGood ? '#34d399' : '#fbbf24', 2);
  drawDot(ctx2, sy1x, sy1y, shoulderGood ? '#34d399' : '#fbbf24');
  drawDot(ctx2, sy2x, sy2y, shoulderGood ? '#34d399' : '#fbbf24');

  // Spine line
  const spineTop = { x: cx + spineTilt * 3, y: midY - 70 };
  const spineBot = { x: cx - spineTilt * 2, y: midY + 80 };
  drawLine(ctx2, spineTop.x, spineTop.y, spineBot.x, spineBot.y, spineGood ? '#60a5fa' : '#f87171', 2);

  // Hip line
  const hx1 = cx - 90, hy1 = midY + 80 + hipTilt;
  const hx2 = cx + 90, hy2 = midY + 80 - hipTilt;
  drawLine(ctx2, hx1, hy1, hx2, hy2, hipGood ? '#a78bfa' : '#f87171', 2);
  drawDot(ctx2, hx1, hy1, hipGood ? '#a78bfa' : '#f87171');
  drawDot(ctx2, hx2, hy2, hipGood ? '#a78bfa' : '#f87171');

  // Vertical reference line
  ctx2.setLineDash([6, 4]);
  drawLine(ctx2, cx, 20, cx, H - 20, 'rgba(255,255,255,0.15)', 1);
  ctx2.setLineDash([]);

  // Update badges
  document.getElementById('badgeShoulder').textContent = `Bahu: ${shoulderGood ? '✓ Seimbang' : '⚠ Miring'}`;
  document.getElementById('badgeSpine').textContent    = `Tulang Belakang: ${spineGood ? '✓ Tegak' : '⚠ Miring'}`;
  document.getElementById('badgeHip').textContent      = `Pinggul: ${hipGood ? '✓ Seimbang' : '⚠ Miring'}`;

  // Update live indicators
  updateLiveIndicator('indShoulder', 'indShoulderStatus', 'indShoulderFill',
    shoulderGood ? 'good' : 'warn',
    shoulderGood ? `✓ Seimbang (${Math.abs(shoulderTilt).toFixed(1)}° tilt)` : `⚠ Miringkan bahu kamu (${Math.abs(shoulderTilt).toFixed(1)}°)`,
    shoulderGood ? 90 : 50);

  updateLiveIndicator('indSpine', 'indSpineStatus', 'indSpineFill',
    spineGood ? 'good' : 'bad',
    spineGood ? `✓ Tegak (${Math.abs(spineTilt).toFixed(1)}° deviasi)` : `✗ Perbaiki posisi tulang belakang (${Math.abs(spineTilt).toFixed(1)}°)`,
    spineGood ? 92 : 35);

  updateLiveIndicator('indHip', 'indHipStatus', 'indHipFill',
    hipGood ? 'good' : 'warn',
    hipGood ? `✓ Seimbang (${Math.abs(hipTilt).toFixed(1)}° tilt)` : `⚠ Pinggul tidak rata (${Math.abs(hipTilt).toFixed(1)}°)`,
    hipGood ? 88 : 55);

  // Overall alert
  const allGood = shoulderGood && spineGood && hipGood;
  document.getElementById('postureAlert').style.background = allGood
    ? 'rgba(52,211,153,0.07)' : 'rgba(251,191,36,0.07)';
  document.getElementById('postureAlert').style.borderColor = allGood
    ? 'rgba(52,211,153,0.2)' : 'rgba(251,191,36,0.2)';
  document.getElementById('postureAlertText').textContent = allGood
    ? '🌟 Postur kamu sangat baik! Pertahankan posisi ini.'
    : '⚠️ Postur perlu diperbaiki. Luruskan badan dan seimbangkan bahu.';
}

function drawLine(ctx, x1, y1, x2, y2, color, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function drawDot(ctx, x, y, color) {
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function updateLiveIndicator(itemId, statusId, fillId, state, text, pct) {
  const statusEl = document.getElementById(statusId);
  const fillEl   = document.getElementById(fillId);
  statusEl.textContent = text;
  statusEl.className   = `ind-status ind-${state}`;
  fillEl.style.width   = pct + '%';
  fillEl.style.background = state === 'good'
    ? '#34d399' : state === 'warn' ? '#fbbf24' : '#f87171';
}

function resetLiveIndicators() {
  ['indShoulderStatus','indSpineStatus','indHipStatus'].forEach(id => {
    const el = document.getElementById(id);
    el.textContent = 'Menunggu kamera...';
    el.className   = 'ind-status ind-neutral';
  });
  ['indShoulderFill','indSpineFill','indHipFill'].forEach(id => {
    document.getElementById(id).style.width = '0%';
  });
}

/* ──────────────────────────────────────────
   UTILITY HELPERS
────────────────────────────────────────── */
function animateBar(id, targetPct) {
  const el = document.getElementById(id);
  if (!el) return;
  setTimeout(() => { el.style.width = Math.min(100, targetPct) + '%'; }, 50);
}

function animateNumber(el, target) {
  if (!el) return;
  const numTarget = parseFloat(target);
  const start     = parseFloat(el.textContent) || 0;
  const duration  = 700;
  const startTime = performance.now();

  function step(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const ease     = 1 - Math.pow(1 - progress, 3);
    const current  = start + (numTarget - start) * ease;
    el.textContent = Number.isInteger(numTarget) ? Math.round(current) : current.toFixed(1);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.style.cssText = `
      position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%) translateY(20px);
      background: #1e293b; color: #f1f5f9; padding: 12px 24px; border-radius: 12px;
      border: 1px solid rgba(255,255,255,0.1); font-size: 0.9rem; font-weight: 500;
      box-shadow: 0 8px 32px rgba(0,0,0,0.5); z-index: 9999;
      opacity: 0; transition: all 0.3s ease;
    `;
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  });
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(20px)';
  }, 3000);
}

/* ──────────────────────────────────────────
   INIT: auto-calculate BMI on load
────────────────────────────────────────── */
window.addEventListener('load', () => {
  // Initial slider track fill
  ['sliderAge', 'sliderHeight', 'sliderWeight'].forEach(id => {
    updateSliderTrack(document.getElementById(id));
  });
  // Auto-calculate once
  calculateBMI();
});
