# TurtleNet — Guardian of Al Dhafra's waters

**Team MK Impact** · Moaz Ibrahim & Kareem Bahgat · Tatweer Hackathon Edition 2 (2026) · Environment track

> **✅ Reviewed by experts at the Environment Agency – Abu Dhabi (EAD):** *"a very interesting and promising project."* (15 December 2026)
> → [Read the expert feedback (PDF)](evidence/partnership/ead/05-2026-12-15-EAD-Expert-Feedback.pdf) · [What we are changing](evidence/partnership/ead/)

## ▶ Watch the working prototype (1:27)

[![TurtleNet working prototype demo](https://img.youtube.com/vi/sUqr9YB4o08/maxresdefault.jpg)](https://youtu.be/sUqr9YB4o08)

**Video:** https://youtu.be/sUqr9YB4o08 · **Live dashboard:** https://krmqnx.github.io/TurtleNet---MK-Impact/dashboard/

> An early-stage **student hackathon concept**. Not a commercial product and not deployed at sea.

TurtleNet is an idea for watching the protected marine reserves of Al Dhafra (Marawah and Al Yasat). One solar buoy controls 4 small robotic "turtle" pods on tethers. The pods move to listen, measure and check, and a web dashboard turns their readings into alerts for rangers.

![Turtle pod concept](design/renders/turtle-pod-4-views.jpg)

## Check-in 2 (10 December 2026)

- **Plan** (what we build, for whom, what is done by 15 December): [PLAN.md](PLAN.md)
- **First piece of work:** the live dashboard below, with a working boat / dolphin sound classifier
- **Evidence** (EAD outreach, team meetings, physics review, design history): [evidence/](evidence/)

## What we changed after expert feedback

EAD's experts answered our 7 questions on 15 December 2026 ([full feedback](evidence/partnership/ead/05-2026-12-15-EAD-Expert-Feedback.pdf) · [every email in one PDF](evidence/partnership/ead/06-EAD-Email-Exchange-8-15-Dec-2026.pdf)). Each change gets a ✅ and a link once it is done.

- ✅ Boat alerts now say **"possibly unauthorised vessel activity"**, not "illegal fishing"; the AI agent checks AIS but says that no AIS alone does not prove illegal fishing.
- ✅ Every alert shows coordinates and **confidence level**; the alert sent to EAD and the Coast Guard follows the expert format: event type, coordinates, date and time, confidence, supporting sensor readings.
- ✅ The **harmful algal bloom** alert (chlorophyll up, dissolved oxygen down) is now named as the experts did.
- ⏳ Sensors can be fitted to **EAD's existing monitoring buoys** instead of new buoys.
- ⏳ Eco-friendly mooring with fewer loose cables, to avoid entangling marine life.
- ⏳ The oil sensor (refractive index) is marked as a research item: thin sheens in Gulf conditions are hard, so it must be tested.
- ⏳ We asked EAD (15 Dec) for a small sample of real buoy data or past satellite oil-spill detections to test our prototype with.

## Milestone 3 testing (15 December 2026)

| Tester (role) | How | What they tried | Evidence |
|---|---|---|---|
| Experts, Environment Agency – Abu Dhabi | Email review of our documents and questions | Concept, sensors, alerts | [Feedback PDF](evidence/partnership/ead/05-2026-12-15-EAD-Expert-Feedback.pdf) |
| Marwa Ashour, Physics teacher, Al Falah Academy | Opened the website and dashboard; checked our 8 physics calculations | Energy, battery, pressure, tether, sound, oil sensor | [Signed review](evidence/scientific-review/TurtleNet-Physics-Review-Signed-2026-12-14.pdf) |
| AI Coordinator, Al Falah Academy | Live link on her phone | Dashboard and Sound Lab | [Written feedback + WhatsApp screenshots](evidence/user-testing/feedback/Feedback-AI-Coordinator.pdf) |
| Huda Tarek, English teacher | Live link on own device | Dashboard, map, an alert, robot page | [Signed sheet](evidence/user-testing/feedback/Tester-English-Teacher-signed.pdf) |
| Aya, Mathematics teacher | Video call | Dashboard, map, Sound Lab | [Signed sheet](evidence/user-testing/feedback/Tester-Mathematics-Teacher-signed.pdf) |

## Quick links for judges

| | |
|---|---|
| Live dashboard | https://krmqnx.github.io/TurtleNet---MK-Impact/dashboard/ |
| Project page | https://krmqnx.github.io/TurtleNet---MK-Impact/ |
| Build plan | [PLAN.md](PLAN.md) |
| **Partnership proof (EAD)** | [partnership-proof/](partnership-proof/) |
| **Evidence Pack (all evidence in one PDF)** | [TurtleNet-Evidence-Pack.pdf](evidence/TurtleNet-Evidence-Pack.pdf) |
| Evidence (EAD outreach, meetings, physics review, design history, user tests) | [evidence/](evidence/) |
| Everyone we contacted, with results | [Outreach log (PDF)](evidence/partnership/outreach/TurtleNet-Outreach-Log.pdf) |
| Demo video (MP4 copy and raw screen recording) | [evidence/demo-video/](evidence/demo-video/) |
| Data sources and what the real data shows | [dashboard/DATA-SOURCES.md](dashboard/DATA-SOURCES.md) |
| User test script, tester videos and feedback | [evidence/user-testing/](evidence/user-testing/) |
| What already exists and what is new | [docs/PRIOR-ART.md](docs/PRIOR-ART.md) |
| AI tools we used | [docs/AI-TOOLS.md](docs/AI-TOOLS.md) |
| Screenshots | [docs/screenshots/](docs/screenshots/) |

## Screenshots

| Overview: real map, live alerts, sea state | Water & zones: 8 readings per turtle zone |
|---|---|
| ![Overview](docs/screenshots/02-dashboard-overview.png) | ![Water and zones](docs/screenshots/03-water-and-zones.png) |
| **Reserve analytics: real ships, species records, trends** | **Agents room: 6 AI agents, a human approves** |
| ![Reserve analytics](docs/screenshots/04-reserve-analytics.png) | ![Agents room](docs/screenshots/05-agents-room.png) |
| **Turtles & buoys: 4 pods around each buoy** | **Arabic interface** |
| ![Turtles and buoys](docs/screenshots/07-turtles-and-buoys.png) | ![Arabic overview](docs/screenshots/11-overview-arabic.png) |

More in [docs/screenshots/](docs/screenshots/).

## Live site

- Project page: **https://krmqnx.github.io/TurtleNet---MK-Impact/**
- Dashboard: **https://krmqnx.github.io/TurtleNet---MK-Impact/dashboard/**

Run it locally with any static server from the repo root, for example `python3 -m http.server 8000`.

Everything works in **English and Arabic**. A **Demo mode** button walks through the main story in 5 steps, with the line to say at each step.

| View | What it does |
|---|---|
| Overview | Real map of both reserves (official outlines, coastline, depth), live alerts (yellow / orange / red), live sea state, marine life, buoy battery, reserve health. Demo scenarios sit behind one **Scenarios** button: night boat, Coast Guard patrol, new animal, oil sheen, red tide, unknown sound, storm |
| Water & zones | One page per turtle zone: temperature, salinity, oxygen, pH, chlorophyll (red-tide risk), turbidity, oil check, underwater noise, 24 h / 7 day charts, zone health, and a table comparing all 8 zones |
| Reserve analytics | Marawah, Al Yasat or both: key findings, weekly report for EAD, water-quality trends, **real ship detections** (satellite radar + AIS), **real species records**, boats and speed-limit breaks, coverage |
| Agents room | 6 AI agents (Watch, Fleet, Water, Reporter, Maintenance, Life) that hand work to each other, start their own missions, and show every step. A ranger approves anything that leaves the reserve. Autonomy level and guardrails are always visible |
| Sound Lab | **Real, working AI**: upload, record (mic or DIY hydrophone) or pick a clip. It is classified in the browser as *boat / dolphin / boat + dolphin / ambient* using FFT band energy, engine tonal lines and 5–20 kHz whistle detection |
| Turtles & buoys | A page per buoy and per numbered turtle: battery, depth, health checks, tether, coordination radar (each turtle guards one direction, 2 must agree before orange) |
| Energy | Solar input vs load, operating modes, per-pod energy budget |
| User test | Timed tasks for real testers, with ratings and CSV export (for Check-in 3) |
| Settings | Language, sound, autonomy, alert routing (demo contacts), thresholds, photo policy |

### What is real and what is simulated

Every card in the dashboard carries a tag: **Real data**, **Ocean model** or **Simulated**. Full list with numbers: [dashboard/DATA-SOURCES.md](dashboard/DATA-SOURCES.md).

- **Real:** reserve outlines and coastline (OpenStreetMap), water depth (GEBCO), species records inside each reserve (GBIF), 12 months of ship detections (Global Fishing Watch: Sentinel-1 radar matched to AIS), speed limits (Abu Dhabi Maritime Safety Map 2025), and the Sound Lab classifier on any audio you give it.
- **Ocean model:** sea temperature, waves, current and wind, live from Open-Meteo Marine (a saved snapshot is shown when offline).
- **Simulated:** the turtle and buoy sensor readings, boats and alerts, because the device is still a prototype. They start from today's real sea temperature and real buoy depth.
- **AI agents:** inside claude.ai the planner can call Claude; on this public site it runs on built-in rules, and each incident says which planner ran.
- **Sample clips** in `dashboard/samples/` are *synthetic*, made by `dashboard/tools/make-test-clips.js`. The Sound Lab also works on real recordings: in the [demo video](https://youtu.be/sUqr9YB4o08) it labels a real NOAA vessel recording as "Boat engine" and a real dolphin recording as "Dolphin whistles". A full accuracy test on 20+ real recordings is still to do.

### What the real data shows

- **Marawah:** 1,344 radar ship detections in 12 months, **32% sending no AIS signal**. **Al Yasat:** 52 detections, **73% with no AIS**. Radar passes only every few days and misses small boats, so the real number is higher.
- The public record has **0 dolphin observations** and only **2 dugong observations** inside both reserves (3,931 green turtle records come from one 2016–2019 tracking study). TurtleNet would add continuous, located sightings from the water.

## What the working prototype does today

- **Live map** of Marawah and Al Yasat with 4 turtles around each solar buoy, live water readings and colour-coded alerts.
- **Two-turtle check:** a boat alert is raised only when a second turtle confirms the first; then a human ranger confirms.
- **One-click message to EAD and the Coast Guard** in the expert format (event type, coordinates, date and time, confidence, sensor readings).
- **Sound Lab:** an AI audio classifier that runs in the browser on any recording (boat engine, dolphins, boat near dolphins, ambient sea).
- **AI agents room:** ask the reserve a question and the agents answer from the live data; one click writes the **morning report for EAD**.
- **Turtles and buoys page:** battery, depth and tether for each pod, with a **tether-cut alarm**; maintenance requests can be approved and sent from the agent.
- **Energy plan** for every turtle, **water quality per zone** (incl. harmful algal bloom risk), demo scenarios (boat at night, oil, red tide, rare species, storm, tether cut) and a **full Arabic version**.
- **Project page** with a scroll tour where the turtle pod comes apart to show each part: https://krmqnx.github.io/TurtleNet---MK-Impact/

## Next steps (planned, not built yet)

- Test the Sound Lab on 20+ real underwater recordings and publish the accuracy.
- Offer the sensors as a kit for **EAD's existing monitoring buoys** (expert advice), before any new buoy.
- Redesign the mooring and tethers to cut loose lines and entanglement risk.
- Use AIS data in alerts where boats carry it, while never treating "no AIS" alone as proof of illegal fishing.
- Test the oil sensor idea (UV fluorescence + refractive index) on thin sheens.
- A simple 3D-printed model of the turtle pod.
- A real prototype pod only if the team goes further in the competition. Nothing is deployed at sea.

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
docs/        EAD presentation and cover letter (PDF, phone numbers removed), prior-art note, AI tools used, screenshots
evidence/    partnership emails, meetings, scientific review, design history, user tests
PLAN.md      build plan and milestones
```

## Credits and tools

- Map: [Leaflet](https://leafletjs.com) (BSD-2). Coastline and reserve outlines © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL). Depth: [GEBCO](https://www.gebco.net) grid.
- Sea state: [Open-Meteo](https://open-meteo.com) Marine and Forecast APIs (CC BY 4.0).
- Species records: [GBIF](https://www.gbif.org) occurrence data (each dataset under its own licence).
- Ship detections and AIS: [Global Fishing Watch](https://globalfishingwatch.org) API, non-commercial use.
- Speed rules: Abu Dhabi Maritime Safety Map (2025).
- Fonts: Bricolage Grotesque and Instrument Sans (SIL Open Font License).
- Agent avatars made by the team with ChatGPT image generation.
- AI tools used: see [docs/AI-TOOLS.md](docs/AI-TOOLS.md).

## License

MIT, see [LICENSE](LICENSE).
