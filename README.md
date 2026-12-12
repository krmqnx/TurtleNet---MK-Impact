# TurtleNet — Guardian of Al Dhafra's waters

**Team MK Impact** · Moaz Ibrahim & Kareem Bahgat · Tatweer Hackathon Edition 2 (2026) · Environment track

> An early-stage **student hackathon concept**. Not a commercial product and not deployed at sea.

TurtleNet is an idea for watching the protected marine reserves of Al Dhafra (Marawah and Al Yasat). One solar buoy controls 4 small robotic "turtle" pods on tethers. The pods move to listen, measure and check, and a web dashboard turns their readings into alerts for rangers.

![Turtle pod concept](design/renders/turtle-pod-4-views.jpg)

## Check-in 2 (10 December 2026)

- **Plan** (what we build, for whom, what is done by 15 December): [PLAN.md](PLAN.md)
- **First piece of work:** the live dashboard below, with a working boat / dolphin sound classifier
- **Evidence** (EAD outreach, team meetings, physics review, design history): [evidence/](evidence/)

## Quick links for judges

| | |
|---|---|
| Live dashboard | https://krmqnx.github.io/TurtleNet---MK-Impact/dashboard/ |
| Project page | https://krmqnx.github.io/TurtleNet---MK-Impact/ |
| Build plan | [PLAN.md](PLAN.md) |
| Evidence (EAD outreach, meetings, physics review, design history, user tests) | [evidence/](evidence/) |
| What already exists and what is new | [docs/PRIOR-ART.md](docs/PRIOR-ART.md) |
| AI tools we used | [docs/AI-TOOLS.md](docs/AI-TOOLS.md) |
| Screenshots | [docs/screenshots/](docs/screenshots/) |

## Screenshots

| Overview: map, live alerts, demo scenarios | Sound Lab: real in-browser classifier |
|---|---|
| ![Dashboard overview](docs/screenshots/02-dashboard-overview.png) | ![Sound Lab result](docs/screenshots/03-sound-lab.png) |
| **Turtle pods: 4 pods around a buoy** | **Energy: solar input vs load** |
| ![Pods view](docs/screenshots/04-pods.png) | ![Energy view](docs/screenshots/05-energy.png) |

## Live site

- Project page: **https://krmqnx.github.io/TurtleNet---MK-Impact/**
- Dashboard: **https://krmqnx.github.io/TurtleNet---MK-Impact/dashboard/**

Run it locally with any static server from the repo root, for example `python3 -m http.server 8000`.

| View | What it does |
|---|---|
| Overview | Map of both reserves, buoys and pods, live alerts (yellow / orange / red), and demo scenarios: illegal boat, oil, red tide, rare species, storm |
| Sound Lab | **Real, working AI**: upload, record (mic or DIY hydrophone) or pick a clip. It is classified in the browser as *boat / dolphin / boat + dolphin / ambient* using FFT band energy, engine tonal lines and 5–20 kHz whistle detection |
| Pods | Radar of the 4 pods around a buoy with 12 live readings each |
| Energy | Solar input vs load, operating modes, per-pod energy budget |
| User test | Timed tasks for real testers, with ratings and CSV export (for Check-in 3) |

### What is real and what is simulated

- **Real:** the sound classifier (`dashboard/js/classifier.js`) runs on any audio you give it, and so does the user-test logger.
- **Simulated:** the buoy and pod sensor readings, positions and alerts (`dashboard/js/sim.js`). No hardware is deployed yet.
- **Sample clips** in `dashboard/samples/` are *synthetic*, made by `dashboard/tools/make-test-clips.js`. Testing on real underwater recordings is the next step.

## System concept (may change after expert feedback)

- **Buoy:** 300 W solar panel, LiFePO4 battery, LoRa / 4G / satellite link, GPS.
- **4 turtle pods per buoy**, each on a 40 m power and data tether, roaming up to ~35 m from the buoy, working at 3–12 m depth (rated 20 m). Two rear ducted thrusters and two heave thrusters balanced around the centre of mass.
- **Sensors per pod:** hydrophones (engines 50 Hz–3 kHz, dolphin whistles 5–20 kHz), oil check in the nose (UV fluorescence + refractive index: water ≈ 1.333, oil ≈ 1.45), temperature, salinity, dissolved oxygen, chlorophyll, pH, turbidity, IMU.
- **Alerts:** yellow (watch), orange (likely), red (confirmed by a person, then sent to the authorities). Storm mode parks the pods on the seabed.

## Repository

```
index.html   project landing page (assets in site/)
dashboard/   static web app (HTML/CSS/JS, Leaflet), served by GitHub Pages
design/      logo, turtle pod renders (final: design/renders/turtle-pod-final.jpg), early 3D models (GLB)
docs/        EAD presentation and cover letter (PDF), prior-art note, AI tools used, screenshots
evidence/    partnership emails, meetings, scientific review, design history, user tests
PLAN.md      build plan and milestones
```

## Credits and tools

- Map: [Leaflet](https://leafletjs.com) (BSD-2), drawn offline with a simplified coastline from [world-geojson](https://github.com/georgique/world-geojson).
- Fonts: Bricolage Grotesque and Instrument Sans (SIL Open Font License).
- Reserve outlines on the map are approximate, for illustration only.
- AI tools used: see [docs/AI-TOOLS.md](docs/AI-TOOLS.md).

## License

MIT, see [LICENSE](LICENSE).
