# PulseWave-Care — Contactless Vitals & Care Monitoring

**Build 2036 · Hack2Skill × TiE Global Summit 2026, Indore · Solo entry**

> A nurse can't watch every bed, and an elderly person living alone can't
> wear a monitor all day. PulseWave-Care watches over them through the
> WiFi that's already in the room — heart rate, breathing, presence and
> falls, with no camera and no wearable.

**Try it in 30 seconds — no install, no backend, no hardware:**

```bash
cd pulsewave
python3 -m http.server 8001
# open http://localhost:8001
```

Or just open `pulsewave/index.html` in a browser. Pick a patient, tap
**Exertion**, **Low SpO₂** or **Fall / no movement**, and watch the alerts
fire. All numbers on that page are **synthetic demo data**.

## The problem

- Elderly people living alone: a fall or a breathing problem can go
  unnoticed for hours.
- Hospital wards: one nurse, many beds, and wearables that patients pull
  off, forget to charge, or can't afford.
- Cameras feel like surveillance, and wearables don't work for everyone.

## The solution

Ordinary WiFi already fills every room with radio waves. When a person
moves, breathes, or their heart beats, those waves are disturbed in
measurable ways. PulseWave-Care reads that disturbance — WiFi Channel
State Information (CSI) from a low-cost ESP32 sensor — and turns it into:

- **Heart rate & breathing rate** — contactless, while sleeping or sitting
- **Presence & room occupancy** — who is where, without a camera
- **Fall / no-movement alerts** — sudden movement, then nothing, for 90+ s
- **A ward dashboard** — one screen for the care team, with alerts when
  anything leaves its safe range

## Repo map

| Path | What it is |
|---|---|
| `pulsewave/` | **Start here.** Standalone ward dashboard demo (HTML/CSS/JS, zero dependencies). Runs with no backend. Synthetic data. |
| `ui/mobile/` | Expo / React Native companion app — Live, Vitals, Zones, MAT triage. Falls back to simulated data without a server. |
| `ui/` | Browser dashboard for the sensing platform (needs the sensing server on port 8000, or runs with mock data). |
| `firmware/esp32-csi-node/` | ESP32 sensor firmware that captures WiFi CSI. |
| `v2/` | Rust production pipeline — signal processing, vitals, presence, pose. |
| `archive/v1/` | Python reference pipeline + deterministic proof (`verify.py`). |
| `harness/` | Contributor / AI-operator harness for the sensing platform. |
| `docs/` | User guide, integrations (Home Assistant, Matter, Apple Home), ADRs. |

## Run it

**Demo dashboard (recommended for judges):**

```bash
cd pulsewave && python3 -m http.server 8001
```

**Mobile app:**

```bash
cd ui/mobile
npm install
npx expo start --web   # web preview, no phone needed
```

The mobile app connects to a sensing server over WebSocket when one is
available, and uses simulated data when it isn't — so the UI is always
demonstrable.

**Web UI:**

```bash
cd ui
python3 -m http.server 3000   # backend on :8000 optional; mock data otherwise
```

## 2-minute demo script

1. Open the `pulsewave/` dashboard — vitals are already live.
2. Tap **Exertion** — heart rate climbs past 110 bpm, tachycardia alert.
3. Tap **Low SpO₂** — SpO₂ drops below 92%, alert fires.
4. Tap **Fall / no movement** — movement stops, fall alert fires.
5. Tap **Normal** — everything recovers, alerts clear.

## Honest limits

- The `pulsewave/` dashboard uses **synthetic data** — it demonstrates the
  product experience, not a measurement.
- Contactless vitals accuracy in this repo is **not clinically validated**.
  A build or simulator is not hardware validation; real use needs captured
  evidence from the target device and clinical testing.
- PulseWave-Care is **not a medical device**.

## Attribution

PulseWave-Care is built on the **RuView WiFi DensePose sensing platform**
in this repository (WiFi sensing, ESP32 CSI firmware, Rust/Python
pipelines, mobile app). The care product, dashboard and submission framing
are new; the sensing platform is credited as the foundation — see
`NOTICE`, `PROOF.md` and `docs/` for its provenance and limits.

## Submission

See `SUBMISSION.md` for the Build 2036 entry: problem, solution,
architecture, demo links and what was built in this repo.
