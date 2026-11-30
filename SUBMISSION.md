# PulseWave-Care — Build 2036 Submission

- **Event:** Build 2036, Hack2Skill × TiE Global Summit 2026, Indore
- **Format:** Hybrid · Solo · Free
- **Repo:** https://github.com/adarshpkoppad/PulseWave-Care
- **Demo (30 seconds, no install):** `pulsewave/` — open `index.html`
  or `python3 -m http.server 8001` in that folder
- **Mobile app:** `ui/mobile/` — `npm install && npx expo start --web`

## Problem

Elderly people living alone and patients in busy wards go unmonitored
between checks. Wearables get removed, run out of battery, or are
unaffordable. Cameras feel like surveillance and don't work in the dark.
A fall or a breathing problem can go unnoticed for hours.

## Solution

PulseWave-Care monitors heart rate, breathing, presence and falls
**contactlessly, through WiFi**. An ESP32 sensor reads WiFi Channel
State Information (CSI); movement, breathing and heartbeat disturb the
signal in measurable ways. No camera, no wearable, works in the dark
and through walls.

## What a judge should do (2 minutes)

1. Open `pulsewave/index.html` — live ECG / pulse / breathing traces,
   three patients, four rooms.
2. Tap **Exertion** → tachycardia alert (HR > 110 bpm).
3. Tap **Low SpO₂** → SpO₂ alert (< 92%).
4. Tap **Fall / no movement** → fall alert, Room 101 flags.
5. Tap **Normal** → alerts clear.

## Architecture

```
ESP32 sensor (WiFi CSI) ──> signal pipeline (v2 Rust / archive v1 Python)
        │   breathing · heart rate · presence · fall / no-movement
        ▼
Care dashboard (pulsewave/) · Mobile app (ui/mobile) · Web UI (ui/)
        │   live vitals · alerts · ward occupancy · event log
        ▼
Care team / family — one screen, alerts when anything leaves range
```

## What was built / changed for this submission

- **`pulsewave/` (new):** standalone ward dashboard — live vitals,
  ECG/PPG/breathing waveforms, 3 patients, 4 rooms, 4 demo scenarios,
  alerts + event log. Zero dependencies, runs with no backend.
- **`README.md` (rewritten):** PulseWave-Care framing, 30-second demo,
  repo map, run instructions, honest limits, attribution.
- **`SUBMISSION.md` (new):** this file.
- **Unchanged:** the RuView sensing platform (`firmware/`, `v2/`,
  `archive/v1/`, `ui/mobile/`, `docs/`) — the foundation PulseWave-Care
  is built on, credited in the README.

## Tech

HTML/CSS/JS (demo dashboard, no framework), React Native / Expo
(mobile app), Rust + Python (signal pipeline), ESP32 firmware (CSI
sensing), WebSocket + REST (mobile/web to sensing server).

## Honest limits

- `pulsewave/` data is **synthetic** — a product demo, not a measurement.
- Contactless vitals accuracy is **not clinically validated** here.
- Not a medical device. Real deployment needs hardware validation and
  clinical testing.

## Future

- Real ESP32 → dashboard live link (server already exists in `ui/`
  + mobile WebSocket path).
- Alert routing (SMS / caregiver app), per-patient thresholds.
- Sleep quality + apnea screening (already in the platform's scope).
- Clinical validation study with a partner hospital / care home.
