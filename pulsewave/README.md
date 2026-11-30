# PulseWave-Care — live demo (no backend)

Open `index.html` in any browser, or run:

```bash
cd pulsewave
python3 -m http.server 8001
# open http://localhost:8001
```

No install, no server, no hardware. All numbers are **synthetic demo data**.

## What to show in 2 minutes

1. Vitals are already live — ECG, pulse wave and breathing traces animate.
2. **Exertion** — heart rate climbs past 110 bpm, tachycardia alert fires.
3. **Low SpO₂** — SpO₂ drops below 92%, alert fires.
4. **Fall / no movement** — movement stops, fall alert fires, Room 101 flags.
5. **Normal** — everything recovers and alerts clear.

Switch patients (Meera, Arjun, Lakshmi) to see different baselines.

## How it connects to this repo

PulseWave-Care is the care-facing product on top of the RuView WiFi
sensing platform already in this repository:

- **Sensing:** `firmware/esp32-csi-node/` — ESP32 reads WiFi Channel State
  Information (CSI). Breathing, heartbeat and movement disturb CSI.
- **Signal → vitals:** `v2/` (Rust) and `archive/v1/` (Python reference) —
  breathing / heart-rate extraction, presence, pose.
- **Phone app:** `ui/mobile/` — Expo / React Native companion app
  (Live, Vitals, Zones, MAT triage). Needs the sensing server; falls back
  to simulated data when the server is unreachable.
- **This demo:** `pulsewave/` — the ward dashboard a nurse or family
  member actually watches. Simulated here so judges can run it with
  nothing installed.

## Honest limits

- Demo data is **synthetic** — not measured from a real person.
- Contactless vitals accuracy is **not clinically validated** in this repo.
  Real use needs hardware validation and clinical testing.
- This is not a medical device.
