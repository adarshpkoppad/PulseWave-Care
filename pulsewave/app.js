// PulseWave-Care demo — SYNTHETIC data only. No real patient, no medical claims.
// Heart / breathing / SpO2 numbers are simulated for the hackathon demo.
'use strict';

const PATIENTS = [
  { id: 'meera', name: 'Meera K.', age: 68, note: 'Post-op recovery · Room 101 · Fall risk: high', hr: 72, spo2: 98, rr: 14, sys: 118, dia: 76, temp: 36.8 },
  { id: 'arjun', name: 'Arjun S.', age: 45, note: 'Cardiac observation · Room 102 · Fall risk: low', hr: 78, spo2: 97, rr: 16, sys: 124, dia: 80, temp: 36.9 },
  { id: 'lakshmi', name: 'Lakshmi R.', age: 72, note: 'Elderly care, lives alone · Room 103 · Fall risk: high', hr: 70, spo2: 98, rr: 13, sys: 122, dia: 78, temp: 36.7 },
];
const ROOMS = [
  { room: 'Room 101 — Meera', state: 'occupied', detail: 'In bed · breathing steady' },
  { room: 'Room 102 — Arjun', state: 'occupied', detail: 'Awake · moving normally' },
  { room: 'Room 103 — Lakshmi', state: 'occupied', detail: 'In bed · breathing steady' },
  { room: 'Room 104 — empty', state: 'empty', detail: 'No presence detected' },
];
const SCENARIOS = {
  normal:   { note: 'Resting, stable. All vitals in range.', hr: 0, spo2: 0, rr: 0, sys: 0, move: 'moving normally', moveSec: 0 },
  exertion: { note: 'Heart rate climbing after exertion — watch for tachycardia.', hr: 42, spo2: -1, rr: 9, sys: 18, move: 'restless', moveSec: 0 },
  lowspo2:  { note: 'SpO2 falling — possible breathing difficulty. Alert below 92%.', hr: 14, spo2: -7, rr: 8, sys: 6, move: 'still', moveSec: 0 },
  fall:     { note: 'Sudden movement, then NO movement — possible fall. Fall alert fires.', hr: 18, spo2: -2, rr: 4, sys: 10, move: 'NO MOVEMENT', moveSec: 95 },
};

let current = PATIENTS[0];
let scenario = 'normal';
let vitals = { ...current };
let lastMoveSec = 0;
let phase = 0; // waveform phase, advances with heart rate
const ecgBuf = [], ppgBuf = [], respBuf = [];
const N = 320;
for (let i = 0; i < N; i++) { ecgBuf.push(0); ppgBuf.push(0); respBuf.push(0); }

const $ = (id) => document.getElementById(id);
const now = () => new Date().toLocaleTimeString('en-IN', { hour12: false });
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const gauss = (x, c, w) => Math.exp(-((x - c) * (x - c)) / (2 * w * w));

function log(msg) {
  const li = document.createElement('li');
  li.innerHTML = `<time>${now()}</time>${msg}`;
  $('log').prepend(li);
}
function setAlert(html) {
  $('alerts').innerHTML = html ? `<div class="alert">${html}</div>` : '<p class="hint">No active alerts.</p>';
}

function renderPatients() {
  $('patientList').innerHTML = PATIENTS.map((p) =>
    `<button class="patient ${p.id === current.id ? 'active' : ''}" data-id="${p.id}" role="tab">
      <b>${p.name}, ${p.age}</b><span>${p.note}</span></button>`).join('');
  document.querySelectorAll('.patient').forEach((b) => b.addEventListener('click', () => {
    current = PATIENTS.find((p) => p.id === b.dataset.id);
    vitals = { ...current }; lastMoveSec = 0;
    renderPatients(); renderMeta(); log(`Switched to <b>${current.name}</b>.`);
  }));
}
function renderMeta() {
  $('patientMeta').textContent = current.note;
  $('liveName').textContent = `${current.name}, ${current.age}`;
}
function renderRooms() {
  $('rooms').innerHTML = ROOMS.map((r) => {
    const cls = r.state === 'occupied' ? 'occ' : 'empty';
    const alert = scenario === 'fall' && r.room.startsWith('Room 101') ? ' <span class="alert-r">· FALL?</span>' : '';
    return `<div class="room"><b>${r.room}</b><span class="${cls}">${r.detail}</span>${alert}</div>`;
  }).join('');
}

document.querySelectorAll('.sc-btn').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('.sc-btn').forEach((x) => x.classList.remove('active'));
  b.classList.add('active');
  scenario = b.dataset.scenario;
  const sc = SCENARIOS[scenario];
  $('scenarioNote').textContent = sc.note;
  $('scenarioNote').classList.toggle('alert', scenario !== 'normal');
  lastMoveSec = 0;
  log(`Scenario: <b>${b.textContent.trim()}</b> — ${sc.note}`);
  if (scenario === 'fall') setAlert(`<b>FALL / NO-MOVEMENT ALERT</b> — ${current.name}: sudden movement then no movement for 90+ s in Room 101. Care team notified (demo).`);
  renderRooms();
}));
$('clearLog').addEventListener('click', () => { $('log').innerHTML = ''; });

function ecgWave(t) {
  // One heartbeat: small P, sharp QRS, T wave. t in [0,1) across a beat.
  return 0.12 * gauss(t, 0.16, 0.025) - 0.18 * gauss(t, 0.30, 0.012)
    + 1.0 * gauss(t, 0.34, 0.010) - 0.30 * gauss(t, 0.38, 0.012)
    + 0.28 * gauss(t, 0.58, 0.045);
}
function draw(canvas, buf, color, mid) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1;
  for (let y = H * 0.25; y < H; y += H * 0.25) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath();
  buf.forEach((v, i) => {
    const x = (i / (buf.length - 1)) * W, y = mid - v * (H * 0.38);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.stroke();
}

function tickWave() {
  // Advance phase by heart rate: one beat per 60/hr seconds.
  phase += (vitals.hr / 60) * 0.05;
  const t = phase % 1;
  ecgBuf.push(ecgWave(t) + (Math.random() - 0.5) * 0.02); ecgBuf.shift();
  ppgBuf.push(0.55 + 0.45 * Math.sin(t * Math.PI * 2 - 1.2) * Math.exp(-t * 1.5) + (Math.random() - 0.5) * 0.02); ppgBuf.shift();
  respBuf.push(Math.sin(Date.now() / 1000 * (vitals.rr / 60) * Math.PI * 2) * 0.8 + (Math.random() - 0.5) * 0.05); respBuf.shift();
  draw($('ecg'), ecgBuf, '#22c55e', 80);
  draw($('ppg'), ppgBuf, '#32b8c6', 60);
  draw($('resp'), respBuf, '#f59e0b', 50);
  setTimeout(tickWave, 50);
}

function tickVitals() {
  const sc = SCENARIOS[scenario];
  const jitter = (a) => (Math.random() - 0.5) * a;
  vitals.hr = clamp(vitals.hr + (current.hr + sc.hr - vitals.hr) * 0.25 + jitter(2), 40, 150);
  vitals.spo2 = clamp(vitals.spo2 + (current.spo2 + sc.spo2 - vitals.spo2) * 0.25 + jitter(0.4), 82, 100);
  vitals.rr = clamp(vitals.rr + (current.rr + sc.rr - vitals.rr) * 0.25 + jitter(1), 6, 32);
  vitals.sys = clamp(vitals.sys + (current.sys + sc.sys - vitals.sys) * 0.2 + jitter(2), 90, 170);
  vitals.dia = clamp(vitals.dia + (current.dia + sc.sys * 0.4 - vitals.dia) * 0.2 + jitter(1), 55, 110);
  vitals.temp = clamp(vitals.temp + jitter(0.05), 36.2, 38.5);
  lastMoveSec = scenario === 'fall' ? lastMoveSec + 1 : 0;

  $('hr').textContent = Math.round(vitals.hr);
  $('spo2').textContent = Math.round(vitals.spo2);
  $('rr').textContent = Math.round(vitals.rr);
  $('bp').textContent = `${Math.round(vitals.sys)}/${Math.round(vitals.dia)}`;
  $('temp').textContent = vitals.temp.toFixed(1);
  $('move').textContent = scenario === 'fall' ? 'NO MOVEMENT' : sc.move;
  $('moveRange').textContent = scenario === 'fall' ? `no movement for ${lastMoveSec}s` : 'last move just now';

  const alerts = [];
  if (vitals.hr > 110) alerts.push(`<b>TACHYCARDIA</b> — heart rate ${Math.round(vitals.hr)} bpm (above 110).`);
  if (vitals.spo2 < 92) alerts.push(`<b>LOW SpO&#8322;</b> — ${Math.round(vitals.spo2)}% (below 92%). Check breathing.`);
  if (vitals.rr > 24) alerts.push(`<b>FAST BREATHING</b> — ${Math.round(vitals.rr)}/min (above 24).`);
  if (scenario === 'fall') alerts.push(`<b>FALL / NO-MOVEMENT ALERT</b> — ${current.name}: sudden movement then no movement for ${lastMoveSec}s. Care team notified (demo).`);
  setAlert(alerts.join('<br><br>'));
  $('liveStatus').textContent = alerts.length ? '● ALERT' : '● STABLE';
  $('liveStatus').className = 'status ' + (alerts.length ? 'alert' : 'ok');
  ['hr', 'spo2', 'rr'].forEach((id, i) => {
    const bad = [vitals.hr > 110, vitals.spo2 < 92, vitals.rr > 24][i];
    $(id).closest('.vital').classList.toggle('bad', bad);
  });
  setTimeout(tickVitals, 1000);
}

renderPatients(); renderMeta(); renderRooms();
log('PulseWave-Care demo started — <b>synthetic data</b>. Select a patient, then try a scenario.');
tickWave(); tickVitals();
