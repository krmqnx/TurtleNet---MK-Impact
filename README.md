<div align="center">

<img src="design/logo-wide.jpg" alt="TurtleNet" width="460">

# TurtleNet · Guardian of Al Dhafra's waters

**Robotic turtle pods that listen to the Marawah and Al Yasat marine reserves, and a dashboard that turns what they hear into located, human-confirmed alerts for rangers.**

Team **MK Impact** · Moaz Ibrahim & Kareem Bahgat · Al Falah Academy<br>
Tatweer Hackathon Edition 2 (2026) · **Track 1: Environment**

[![Presentation](https://img.shields.io/badge/🎞️_Presentation-8_slides-f07a2b)](https://krmqnx.github.io/TurtleNet---MK-Impact/deck/)
[![Live dashboard](https://img.shields.io/badge/▶_Live_dashboard-open-0b6e8a)](https://krmqnx.github.io/TurtleNet---MK-Impact/dashboard/)
[![Final video](https://img.shields.io/badge/🎬_Final_video-watch-c4302b)](https://youtu.be/5wm_UKLNVGQ)
[![Demo video](https://img.shields.io/badge/▶_Demo_video-1:24-c4302b)](https://youtu.be/sUqr9YB4o08)
[![Reviewed by EAD experts](https://img.shields.io/badge/Reviewed_by-EAD_experts-2fb39b)](partnership-proof/)
[![Sound Lab](https://img.shields.io/badge/Sound_Lab-61%25_on_61_unseen_real_clips-E9A23B)](evidence/sound-lab-real-test/)
[![Data and tests](https://img.shields.io/badge/📊_Real_data_%26_tests-100_real_recordings_·_12_months_satellite_radar-0f3d5c)](DATA-AND-TESTS.md)
[![Testers](https://img.shields.io/badge/Real_testers-4_+_EAD_review-16825d)](#-real-people-who-tested-it)
[![Judges page](https://img.shields.io/badge/▶_Judges_page-3_minutes-1d4e89)](https://krmqnx.github.io/TurtleNet---MK-Impact/judges.html)

</div>

> **✅ Reviewed by experts at the Environment Agency – Abu Dhabi (EAD):** *"a very interesting and promising project."* (15 December 2026)<br>
> → [Partnership proof](partnership-proof/) · [Expert feedback (PDF)](evidence/partnership/ead/05-2026-12-15-EAD-Expert-Feedback.pdf) · [Every email with EAD (PDF)](evidence/partnership/ead/06-EAD-Email-Exchange-8-15-Dec-2026.pdf)

> ## ⏸️ Status (28 December 2026): on hold
> - TurtleNet was submitted to Track 1: Environment of Tatweer Hackathon Edition 2. It did **not** reach the final top 10.
> - On 22 December 2026 we presented TurtleNet to a marine water-quality expert at **EAD**. EAD said the biggest value would be **detecting oil leaks near ports and marinas**, offered sample buoy data under a data-use agreement, and connected us with the company that operates its buoys for technical support.
> - The project is **paused for now** while we focus on school. If we continue, we will narrow TurtleNet to **oil-leak detection only**, on existing buoys.
> - The repository stays public as a record of what we built.

> **Honest status:** a student hackathon project. The **dashboard and Sound Lab are real and working**; the turtle sensor data and alerts in the demo are **simulated**, and no device is at sea.

### The problem

**Nobody hears what happens under the water of Al Dhafra's marine reserves.** Boats, oil and algal blooms are found late, often after the damage is done.

- **Boats nobody can identify:** in 12 months of satellite radar, **32% of 1,344 ship detections in Marawah and 73% of 52 in Al Yasat sent no AIS signal** ([Global Fishing Watch data](dashboard/DATA-SOURCES.md)).
- **Satellites come too late:** radar passes every few days and misses small boats.
- **Wildlife is almost unrecorded:** the public record holds **0 dolphin** and only **2 dugong** observations inside both reserves.

## 🎯 Judges: start here (3 minutes)

| | |
|---|---|
| 🎞️ **Presentation (8 slides)** | [Interactive deck](https://krmqnx.github.io/TurtleNet---MK-Impact/deck/) (use → keys, click the cards; العربية button inside) · [PDF](deck/TurtleNet-Presentation.pdf) · [Arabic PDF](deck/TurtleNet-Presentation-AR.pdf) |
| 🎬 **Final video** | [A day in the life of a TurtleNet turtle](https://youtu.be/5wm_UKLNVGQ) (2:40): the story, all 13 jobs, and the live dashboard side by side |
| ▶ **Watch it working** | [Demo video, 1:24](https://youtu.be/sUqr9YB4o08): real screen recording of the live dashboard |
| 🌐 **Try it yourself** | [Live dashboard](https://krmqnx.github.io/TurtleNet---MK-Impact/dashboard/) → **Scenarios → Night boat**, then **Sound Lab** |
| 🤝 **Partnership proof** | [partnership-proof/](partnership-proof/): EAD experts' feedback and every email |
| 📄 **All evidence in one PDF** | [TurtleNet-Evidence-Pack.pdf](evidence/TurtleNet-Evidence-Pack.pdf) (26 pages) |
| 📊 **Real data & tests (with charts)** | [DATA-AND-TESTS.md](DATA-AND-TESTS.md): every test, the real datasets behind it, live screenshots, and what is simulated |
| 🔊 **Real accuracy test** | [Sound Lab on real NOAA recordings](evidence/sound-lab-real-test/): **61% on 61 recordings it had never heard** ([third test](evidence/sound-lab-real-test/third-test/)); 67% blind on the first 39 · a pretrained model (YAMNet) reached 77% on fully unseen sites ([offline test](evidence/sound-lab-real-test/pretrained-yamnet/)) |
| 🧪 **Real testers** | [4 people used the live site (signed sheets and feedback)](evidence/user-testing/feedback/), plus EAD's expert review by email |
| 🧑‍⚖️ **Judges page and guide** | [Judges page](https://krmqnx.github.io/TurtleNet---MK-Impact/judges.html) and [JUDGES.md](JUDGES.md): what to check, what is real, what is simulated |
| 🔍 **What already exists** | [4 existing solutions and what is new in TurtleNet](#-what-already-exists-and-what-is-new) |
| 🧭 **Project page** | [Scroll tour of the turtle pod](https://krmqnx.github.io/TurtleNet---MK-Impact/) |

[![TurtleNet working prototype demo](evidence/demo-video/thumbnail.jpg)](https://youtu.be/sUqr9YB4o08)

### 📊 Tested on real data

![Sound Lab accuracy on real NOAA recordings](docs/data-and-tests/01-sound-lab-all-tests.png)

![12 months of satellite radar: boats with no AIS](docs/data-and-tests/04-ais-gap-satellite-radar.png)

More charts and live screenshots: **[DATA-AND-TESTS.md](DATA-AND-TESTS.md)**.

## 🏅 Where to find each scoring criterion

| Criterion | Where to look |
|---|---|
| **Working MVP** (30) | [Live dashboard](https://krmqnx.github.io/TurtleNet---MK-Impact/dashboard/) · [demo video](https://youtu.be/sUqr9YB4o08) · [Sound Lab tested on 100 real recordings](evidence/sound-lab-real-test/) · [real data and tests, with charts](DATA-AND-TESTS.md) · [what works today](#-what-works-today) |
| **Problem and fit** (20) | [The problem, with numbers](#-the-problem) · [who it is for](#-who-it-is-for) |
| **Evidence from real users** (20) | [Testers and signed sheets](#-real-people-who-tested-it) · [what we changed after EAD feedback](#-what-we-changed-after-ead-feedback) · [LEARNED.md](LEARNED.md): every note and what we did |
| **Novelty** (15) | [What already exists and what is new](#-what-already-exists-and-what-is-new) · [prior art](docs/PRIOR-ART.md) |
| **Feasibility and impact** (15) | [Feasibility at a glance](#-feasibility-at-a-glance) · [Cost and deployment](#-feasibility-cost-and-deployment) · [testable claims](#-impact-and-testable-claims) · [scalability](#-scalability) |
| **Partnership** (+10) | [partnership-proof/](partnership-proof/): Environment Agency – Abu Dhabi, project-specific expert feedback by email (15 Dec 2026), with [every email](partnership-proof/06-EAD-Email-Exchange-8-15-Dec-2026.pdf) |

## 💵 Feasibility at a glance

| | |
|---|---|
| **Cost per turtle pod** | ≈ 730 AED (early prototype price; 250–400 AED at scale) |
| **First deployment** | 4 pods on one of **EAD's existing monitoring buoys** ≈ **2,920 AED**. EAD's experts suggested this (with approvals) and eco-friendly moorings with fewer loose cables ([their email, 15 Dec 2026](partnership-proof/05-2026-12-15-EAD-Expert-Feedback.pdf)). An existing buoy already has its anchor and mooring, so we do not price a new buoy, weights or mooring; only the kit that mounts and powers our pods on it is **not priced yet** |
| **Fallback** | Our own solar buoy ≈ 1,160 AED → 4 pods + buoy ≈ 4,080 AED |
| **Power** | A 300 W solar buoy covers the ~720 Wh/day the system needs ([signed physics review](evidence/scientific-review/TurtleNet-Physics-Review-Signed-2026-12-14.pdf)). Each pod charges through its tether; if the cable is cut, its own 360 Wh battery lasts about 3 days, and it keeps a 25% reserve to return to shore and send a notification |
| **Software cost** | Free: the dashboard is a static website, works on any phone or laptop, in English and Arabic |
| **Who runs it** | Reserve rangers and marine teams (e.g. EAD) confirm each alert; one click sends it to EAD and the Coast Guard |
| **Maintenance** | Every 3 months; a tether-cut and leak alarm shows on the turtles page. Device lifetime is not known yet: it needs a sea trial |
| **Who benefits** | Rangers, the Coast Guard, researchers, and the fishermen and community of Al Dhafra |

Source and details: [Feasibility, cost and deployment](#-feasibility-cost-and-deployment). Prices are from our early cost sheet (5 Dec 2026) and will change once the design is fitted to EAD's buoys.

## 🆕 Changes since Milestone 3

What we changed after the Milestone 3 check-in (15 December 2026):

- **Sound Lab:** added a broadband "small boat" rule after testing on 39 real NOAA recordings: boats 5/12 → 9/12, total 67% → 77%, no new false alarms ([test](evidence/sound-lab-real-test/)). Boat alerts now say "possible vessel" and never show more than 70% confidence.
- **Sound Lab, third test (18 Dec):** on **61 new recordings** it had never heard, **37 of 61 (61%)**, and 8 of 14 on sites kept fully hidden; a new dolphin click detector took dolphins from 2/12 to 5/12 ([third test](evidence/sound-lab-real-test/third-test/)). A pretrained sound model (Google YAMNet) tested offline on all 100 clips, each from a sanctuary it had never heard, scored **77 of 100** ([test](evidence/sound-lab-real-test/pretrained-yamnet/)); it is not in the live dashboard yet.
- **Cost and deployment:** following EAD's advice, the first path is now fitting 4 pods to EAD's existing buoys (about 2,920 AED plus a mounting kit); our own buoy is only a fallback.
- **What we learned:** new [LEARNED.md](LEARNED.md) with every note from EAD, the testers and the physics review, and what we did about each one.
- **For judges:** [JUDGES.md](JUDGES.md), a [judges page](https://krmqnx.github.io/TurtleNet---MK-Impact/judges.html), and a README rewritten around the main problem with numbers and the real existing solutions.
- **Dashboard:** 13 AI-generated alert snapshot illustrations (clearly labelled), including red tide and dolphin alerts.
- **Final material:** an 8-slide presentation in English and Arabic ([interactive](https://krmqnx.github.io/TurtleNet---MK-Impact/deck/) · [PDF](deck/TurtleNet-Presentation.pdf)) and the [final video](https://youtu.be/5wm_UKLNVGQ).
- **Honest wording:** tester claims now separate the 4 people who used the live site from EAD's email review.

## Contents

[Changes since Milestone 3](#-changes-since-milestone-3) · [Scoring guide](#-where-to-find-each-scoring-criterion) · [Feasibility at a glance](#-feasibility-at-a-glance) · [Problem](#-the-problem) · [What already exists](#-what-already-exists-and-what-is-new) · [What we learned](#-what-we-learned) · [Who it is for](#-who-it-is-for) · [Solution](#-the-solution) · [What works today](#-what-works-today) · [Testable claims](#-impact-and-testable-claims) · [Testers](#-real-people-who-tested-it) · [EAD feedback](#-what-we-changed-after-ead-feedback) · [Feasibility and cost](#-feasibility-cost-and-deployment) · [Scalability](#-scalability) · [How to verify](#%EF%B8%8F-how-to-run-or-verify-it) · [Real vs simulated](#-what-is-real-and-what-is-simulated) · [Device concept](#%EF%B8%8F-device-concept) · [Next steps](#-next-steps) · [Repository](#-repository) · [History](#%EF%B8%8F-milestone-history)

## 🌊 The problem

**Main problem:** the Marawah and Al Yasat marine reserves in Al Dhafra protect dugongs, sea turtles, dolphins and seagrass, but **nobody can hear or see what happens under the water** most of the time. A boat in the core zone at night, an oil sheen or an algal bloom is found late, often after the damage is done.

**Why it happens:**

| | What we found | Source |
|---|---|---|
| 1. **Boats nobody can identify** | In 12 months, **32% of 1,344** radar ship detections in Marawah and **73% of 52** in Al Yasat sent **no AIS signal** | [Global Fishing Watch](dashboard/DATA-SOURCES.md) (Sentinel-1 radar + AIS) |
| 2. **Satellites come too late** | Radar passes only every few days and misses small boats | Global Fishing Watch |
| 3. **Wildlife is almost unrecorded** | The public record holds **0 dolphin** and only **2 dugong** observations inside both reserves | [GBIF records](dashboard/DATA-SOURCES.md) |
| 4. **Water quality is measured at fixed points** | EAD monitors marine water quality at fixed sites and buoys; its experts told us to also consider harmful algal blooms and declining water quality | EAD Marine Water Quality programme; [EAD's experts (15 Dec 2026)](partnership-proof/05-2026-12-15-EAD-Expert-Feedback.pdf) |

**Where:** the Marawah Marine Biosphere Reserve and the Al Yasat Marine Protected Area, off the coast of Al Dhafra, Abu Dhabi.

> **Our idea in one line:** small robotic "turtle" pods **listen under the water** around one buoy (or EAD's own buoys) and turn what they hear and measure into **one located alert that a ranger confirms**.

## 👥 Who it is for

| User | What they get |
|---|---|
| Reserve rangers and marine teams (e.g. EAD) | One screen that says *where* something is wrong and *what* it probably is |
| Coast Guard | Alerts with coordinates, only after a person confirms them |
| Researchers | A record of boat noise, dolphin activity and water quality over time |
| Fishermen and the Al Dhafra community | Better-protected waters and fish stocks |

## 💡 The solution

A **solar buoy with 4 small robotic "turtle" pods** on tethers that listen underwater (hydrophones) and measure water quality, and a **web dashboard** that turns this into located, human-confirmed alerts. Following EAD's advice, the first step is to fit the sensors to **EAD's existing monitoring buoys** instead of a new buoy.

```mermaid
flowchart LR
    A[🐢 Turtle pod hears a boat<br/>or measures the water] --> B[🐢 A second turtle<br/>confirms it]
    B --> C[🟠 Dashboard alert<br/>with coordinates and confidence]
    C --> D[🧑‍✈️ Ranger checks<br/>and confirms]
    D --> E[📨 One-click message<br/>to EAD + Coast Guard]
```

![Turtle pod concept](design/renders/turtle-pod-4-views.jpg)

## ✅ What works today

- **Live map** of Marawah and Al Yasat with 4 turtles around each solar buoy, live water readings and colour-coded alerts.
- **Two-turtle check:** a boat alert is raised only when a second turtle confirms the first; then a human ranger confirms.
- **One-click message to EAD and the Coast Guard** in the expert format (event type, coordinates, date and time, confidence, sensor readings).
- **Sound Lab:** an AI audio classifier that runs in the browser on any recording (boat engine, dolphins, boat near dolphins, ambient sea).
- **AI agents room:** ask the reserve a question and the agents answer from the live data; one click writes the **morning report for EAD**.
- **Turtles and buoys page:** battery, depth and tether for each pod, with a **tether-cut alarm**; maintenance requests can be approved and sent from the agent.
- **Energy plan** for every turtle, **water quality per zone** (incl. harmful algal bloom risk), demo scenarios (night boat, Coast Guard patrol, new animal, oil sheen, red tide, unknown sound, storm) and faults on the turtles page (tether cut, leak) and a **full Arabic version**.
- **Project page** with a scroll tour where the turtle pod comes apart to show each part: https://krmqnx.github.io/TurtleNet---MK-Impact/

| Overview: real map, live alerts, sea state | Water & zones: 8 readings per turtle zone |
|---|---|
| ![Overview](docs/screenshots/02-dashboard-overview.png) | ![Water and zones](docs/screenshots/03-water-and-zones.png) |
| **Reserve analytics: real ships, species records, trends** | **Agents room: 6 AI agents, a human approves** |
| ![Reserve analytics](docs/screenshots/04-reserve-analytics.png) | ![Agents room](docs/screenshots/05-agents-room.png) |
| **Turtles & buoys: 4 pods around each buoy** | **Arabic interface** |
| ![Turtles and buoys](docs/screenshots/07-turtles-and-buoys.png) | ![Arabic overview](docs/screenshots/11-overview-arabic.png) |

<details>
<summary><b>Every page of the dashboard</b></summary>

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
| User test | Timed tasks for real testers, with ratings and CSV export  |
| Settings | Language, sound, autonomy, alert routing (demo contacts), thresholds, photo policy |

</details>

## 📏 Impact and testable claims

Each claim can be checked with the file next to it.

| Claim | How to check it |
|---|---|
| The Sound Lab correctly labels **26 of 39 (67%)** real underwater recordings it was never tuned on (dolphins 12/17, sea 9/10, boats 5/12); with the small-boat rule added after that test, **30 of 39 (77%)**, boats 9/12, no new false alarms. The current classifier (with the 18 Dec click detector) gives **32 of 39** on these already-seen clips | Run `node evidence/sound-lab-real-test/run.js evidence/sound-lab-real-test/sel.tsv evidence/sound-lab-real-test/clips/` · [results](evidence/sound-lab-real-test/) |
| On **61 new recordings** it was never tuned on, the Sound Lab is right **37 of 61 (61%)**; on 4 recording sites kept hidden until the final run, **8 of 14**. This is the number we trust for unseen sound | [third test](evidence/sound-lab-real-test/third-test/) (download the clips with `fetch.sh`, then re-run) |
| A pretrained model (Google YAMNet + a small classifier) is right on **77 of 100** clips, each tested from a sanctuary it never heard (offline, not in the live site yet) | [pretrained-yamnet/](evidence/sound-lab-real-test/pretrained-yamnet/) |
| Small boats sound like broadband hiss, not engine tones | Same test: the new rule finds 4 of the 7 missed boats. It was written after seeing these clips, so it still needs new recordings to confirm |
| A boat alert needs **two turtles** to agree, then **a person** confirms before it goes to EAD or the Coast Guard | Live dashboard → Scenarios → Night boat in reserve |
| Every alert sent out has event type, coordinates, date and time, confidence and sensor readings (EAD's format) | Live dashboard, or the [demo video](https://youtu.be/sUqr9YB4o08) at 0:21 |
| Real people could use it without help | [4 testers](#-real-people-who-tested-it) used the live site themselves (with signed sheets and a signed physics review); EAD's experts also reviewed it by email |
| A 300 W solar buoy covers the ~720 Wh/day the system needs; each pod's 360 Wh battery lasts about 3 days if its cable is cut | [Signed physics review](evidence/scientific-review/TurtleNet-Physics-Review-Signed-2026-12-14.pdf) |

## 🧪 Real people who tested it

Milestone 3, 14–15 December 2026. Every tester agreed to their name and signed sheet being published.

| Tester (role) | How | What they tried | Evidence |
|---|---|---|---|
| Experts, Environment Agency – Abu Dhabi | Email review of our documents and questions | Concept, sensors, alerts | [Feedback PDF](evidence/partnership/ead/05-2026-12-15-EAD-Expert-Feedback.pdf) |
| Marwa Ashour, Physics teacher, Al Falah Academy | Opened the website and dashboard; checked our 8 physics calculations | Energy, battery, pressure, tether, sound, oil sensor | [Signed review](evidence/scientific-review/TurtleNet-Physics-Review-Signed-2026-12-14.pdf) |
| AI Coordinator, Al Falah Academy | Live link on her phone | Dashboard and Sound Lab | [Written feedback + WhatsApp screenshots](evidence/user-testing/feedback/Feedback-AI-Coordinator.pdf) |
| Huda Tarek, English teacher | Live link on own device | Dashboard, map, an alert, robot page | [Signed sheet](evidence/user-testing/feedback/Tester-English-Teacher-signed.pdf) |
| Aya, Mathematics teacher | Video call | Dashboard, map, Sound Lab | [Signed sheet](evidence/user-testing/feedback/Tester-Mathematics-Teacher-signed.pdf) |

## 🔄 What we changed after EAD feedback

EAD's experts answered our 7 questions on 15 December 2026 ([full feedback](evidence/partnership/ead/05-2026-12-15-EAD-Expert-Feedback.pdf) · [every email in one PDF](evidence/partnership/ead/06-EAD-Email-Exchange-8-15-Dec-2026.pdf)). Each change gets a ✅ and a link once it is done.

- ✅ Boat alerts now say **"possibly unauthorised vessel activity"**, not "illegal fishing"; the AI agent checks AIS but says that no AIS alone does not prove illegal fishing.
- ✅ Every alert shows coordinates and **confidence level**; the alert sent to EAD and the Coast Guard follows the expert format: event type, coordinates, date and time, confidence, supporting sensor readings.
- ✅ The **harmful algal bloom** alert (chlorophyll up, dissolved oxygen down) is now named as the experts did.
- ⏳ Sensors can be fitted to **EAD's existing monitoring buoys** instead of new buoys.
- ⏳ Eco-friendly mooring with fewer loose cables, to avoid entangling marine life.
- ⏳ The oil sensor (refractive index) is marked as a research item: thin sheens in Gulf conditions are hard, so it must be tested.
- ⏳ We asked EAD (15 Dec) for a small sample of real buoy data or past satellite oil-spill detections to test our prototype with.

## 📚 What we learned

The full list, with what we changed for each lesson: **[LEARNED.md](LEARNED.md)**.

- **EAD's marine experts:** sound alone cannot prove illegal fishing, alerts must be standardised and located, watch algal blooms too, and start on EAD's existing buoys.
- **Our AI coordinator:** test the Sound Lab on real sea recordings and report numbers (we did: 67% blind on 39 clips, 77% after the small-boat rule, and **61% on 61 new clips** it had never heard), get real testers, complete the Arabic version, and prepare cost answers.
- **Our physics teacher:** the numbers are right; keep one set of numbers everywhere.
- **Our own test:** we were weak on small boats (5/12), so we added a broadband small-boat rule (now 9/12) that only says "possible" vessel, as EAD advised.

## 💰 Feasibility, cost and deployment

- **Software:** the dashboard is a static website (GitHub Pages), free to host, works on any phone or laptop, in English and Arabic.
- **Hardware (early prototype prices, AED):** one turtle pod ≈ 730 (250–400 at scale); a reserve-grade pod with an oxygen sensor ≈ 1,900–2,100.
  - **Recommended path, on one of EAD's existing monitoring buoys:** 4 pods ≈ **2,920**, plus a mounting and power kit for EAD's buoy that we have not priced yet. No new buoy is needed.
  - **Only if no EAD buoy is available, with our own solar buoy (≈ 1,160):** 4 pods + buoy ≈ **4,080**.
  - Maintenance every 3 months. Source: our early cost sheet (5 Dec 2026); prices will change once the design is fitted to EAD's buoys.
- **Deployment path (from EAD's advice):** fit the sensors to **EAD's existing monitoring buoys** first, use eco-friendly moorings with fewer loose cables, then add turtle pods where coverage is missing.
- **Limits we know:** sensor data in the demo is simulated; no device is at sea; the oil sensor on thin sheens is a research item; we still need a recording from Gulf waters.

## 📈 Scalability

- One dashboard can show many buoys and reserves; adding a site means adding its map outline and buoys.
- The Sound Lab runs in the browser on any recording, so new sites can test it before any hardware is bought.
- The same kit can serve other UAE marine protected areas and other Gulf countries.

## ▶️ How to run or verify it

1. Open the **live dashboard**: https://krmqnx.github.io/TurtleNet---MK-Impact/dashboard/ (no sign-in).
2. Press **Scenarios → Night boat in reserve** and watch two turtles confirm, then confirm the alert yourself and press **Send to EAD + Coast Guard**.
3. Open **Sound Lab** and upload any underwater recording (or a clip from `evidence/sound-lab-real-test/clips/`).
4. Run it locally: `python3 -m http.server 8000` from the repo root, then open `http://localhost:8000/dashboard/`.
5. Re-run the accuracy test: `node evidence/sound-lab-real-test/run.js evidence/sound-lab-real-test/sel.tsv evidence/sound-lab-real-test/clips/`.

## 🔍 What is real and what is simulated

Every card in the dashboard carries a tag: **Real data**, **Ocean model** or **Simulated**. Full list with numbers: [dashboard/DATA-SOURCES.md](dashboard/DATA-SOURCES.md).

- **Real:** reserve outlines and coastline (OpenStreetMap), water depth (GEBCO), species records inside each reserve (GBIF), 12 months of ship detections (Global Fishing Watch: Sentinel-1 radar matched to AIS), speed limits (Abu Dhabi Maritime Safety Map 2025), and the Sound Lab classifier on any audio you give it.
- **Ocean model:** sea temperature, waves, current and wind, live from Open-Meteo Marine (a saved snapshot is shown when offline).
- **Simulated:** the turtle and buoy sensor readings, boats and alerts, because the device is still a prototype. They start from today's real sea temperature and real buoy depth.
- **AI agents:** inside claude.ai the planner can call Claude; on this public site it runs on built-in rules, and each incident says which planner ran.
- **Sample clips** in `dashboard/samples/` are *synthetic*, made by `dashboard/tools/make-test-clips.js`. The Sound Lab also works on real recordings: in the [demo video](https://youtu.be/sUqr9YB4o08) it labels a real NOAA vessel recording as "Boat engine" and a real dolphin recording as "Dolphin whistles". On 39 real NOAA recordings it scored **67%** blind and **77%** after we added the small-boat rule ([test](evidence/sound-lab-real-test/)); on 61 new recordings it had never heard, **61%** ([third test](evidence/sound-lab-real-test/third-test/)).

**What the real data shows**

- **Marawah:** 1,344 radar ship detections in 12 months, **32% sending no AIS signal**. **Al Yasat:** 52 detections, **73% with no AIS**. Radar passes only every few days and misses small boats, so the real number is higher.
- The public record has **0 dolphin observations** and only **2 dugong observations** inside both reserves (3,931 green turtle records come from one 2016–2019 tracking study). TurtleNet would add continuous, located sightings from the water.

## 🛠️ Device concept

Concept only; numbers checked in the [signed physics review](evidence/scientific-review/TurtleNet-Physics-Review-Signed-2026-12-14.pdf). May change when fitted to EAD's buoys.

- **Buoy:** 300 W solar panel, LiFePO4 battery, LoRa / 4G / satellite link, GPS.
- **4 turtle pods per buoy**, each on a 40 m power and data tether, roaming up to ~35 m from the buoy, working at 3–12 m depth (rated 20 m). Two rear ducted thrusters and two heave thrusters balanced around the centre of mass.
- **Sensors per pod:** hydrophones (engines 50 Hz–3 kHz, most engine energy in 50–1000 Hz, which the Sound Lab measures; dolphin whistles 5–20 kHz), a downward sonar for the seabed and nets, oil check in the nose (UV fluorescence + refractive index: water ≈ 1.333, oil ≈ 1.45), temperature, salinity, dissolved oxygen, chlorophyll, pH, turbidity, IMU.
- **Alerts:** yellow (watch), orange (likely), red (confirmed by a person, then sent to the authorities). Storm mode parks the pods on the seabed.

| Key number | Value | Source |
|---|---|---|
| Pods per buoy | 4 | Physics review |
| Energy use | 4 pods × 120 Wh + buoy 240 Wh ≈ 720 Wh/day | Physics review |
| Solar production (winter) | 300 W panel ≈ 1,148 Wh/day | Physics review |
| Pod battery | Charges through the tether; 360 Wh ≈ 3 days if the cable is cut, keeping a 25% reserve to return to shore and send a notification | Physics review (3 days); team design (25% reserve) |
| Working depth | 3–12 m (rated 20 m) | Physics review |
| Tether | 40 m, roaming radius ≈ 35 m | Physics review |
| Sound bands | boat engines 50 Hz–3 kHz (Sound Lab engine band 50–1000 Hz), dolphin whistles 5–20 kHz | Physics review, Sound Lab |

## 🔍 What already exists and what is new

| Existing solution | What it does | What it leaves open for Al Dhafra |
|---|---|---|
| **EAD's marine water quality buoys** (Marine Water Quality programme, with new buoys from NMDC in 2025) | Measure water quality at fixed points in Abu Dhabi's waters | No underwater listening and no boat alerts. EAD's experts suggested we fit our kit to these buoys |
| **Whale Safe** (Benioff Ocean Science Lab, California) | An acoustic buoy that detects whales in near real time and warns ships | Fixed in one place, built for whales and shipping lanes, not for rangers watching a reserve |
| **Global Fishing Watch** | Satellite radar and AIS show ships at sea, including ships with no AIS | Passes every few days and misses small boats. We use its data to show the gap |
| **Smart ocean buoys** (e.g. Sofar Spotter) | Measure waves, wind and surface temperature, with add-on sensors | Surface data at one point, no underwater listening and no ranger alert |

**What is new in TurtleNet:** four small tethered pods that **move** to a sound or an oil sheen around one buoy; sound, oil and water quality joined into **one located alert that a person confirms**; and a design for **Marawah and Al Yasat**, starting on EAD's own buoys.


## 🧭 Next steps

- ✅ Broadband "small boat" rule added and re-tested (boats 5/12 → 9/12). Next: test on new recordings, ideally from the Gulf.
- Ask EAD for a small sample of real buoy or water-quality data to test the dashboard on.
- Price the mounting and power kit for an EAD buoy.
- Offer the sensors as a kit for **EAD's existing monitoring buoys** (expert advice), before any new buoy.
- Redesign the mooring and tethers to cut loose lines and entanglement risk.
- Use AIS data in alerts where boats carry it, while never treating "no AIS" alone as proof of illegal fishing.
- Test the oil sensor idea (UV fluorescence + refractive index) on thin sheens.
- A simple 3D-printed model of the turtle pod.
- A real prototype pod only if the team goes further in the competition. Nothing is deployed at sea.

## 📁 Repository

```
README.md           you are here
partnership-proof/  EAD expert feedback and every email (link for judges)
dashboard/          the working core: static web app (HTML/CSS/JS, Leaflet), served by GitHub Pages
index.html, site/   project page with the scroll tour of the turtle pod
evidence/           Evidence Pack PDF, EAD, outreach log, Sound Lab test, testers, physics review, demo video, meetings, design history
design/             logo, turtle pod renders, 3D models (GLB)
docs/               cover letter and presentation sent to EAD (PDF and PowerPoint), prior-art note, AI tools used, screenshots
PLAN.md             Check-in 2 build plan, with the status of each task
```

| More | |
|---|---|
| Everyone we contacted, with results | [Outreach log (PDF)](evidence/partnership/outreach/TurtleNet-Outreach-Log.pdf) |
| Demo video (MP4 copy and raw screen recording) | [evidence/demo-video/](evidence/demo-video/) |
| Data sources | [dashboard/DATA-SOURCES.md](dashboard/DATA-SOURCES.md) |
| Real data and tests, with charts | [DATA-AND-TESTS.md](DATA-AND-TESTS.md) · [docs/data-and-tests/](docs/data-and-tests/) |
| What already exists and what is new | [docs/PRIOR-ART.md](docs/PRIOR-ART.md) |
| AI tools we used | [docs/AI-TOOLS.md](docs/AI-TOOLS.md) |

## 🗓️ Milestone history

| Checkpoint | Date | Status |
|---|---|---|
| Check-in 1: team, track and problem | 5 Dec 2026 | ✅ Submitted |
| Check-in 2: plan and first piece of work | 10 Dec 2026 | ✅ Submitted ([plan](PLAN.md), first live dashboard, outreach to EAD) |
| Milestone 3: working core, 2+ real testers | 15 Dec 2026 | ✅ Submitted (5 testers, EAD feedback, Sound Lab test, demo video) |
| **Final submission** | **19 Dec 2026** | ✅ This version |

## 🙏 Credits and tools

- Map: [Leaflet](https://leafletjs.com) (BSD-2). Coastline and reserve outlines © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL). Depth: [GEBCO](https://www.gebco.net) grid.
- Sea state: [Open-Meteo](https://open-meteo.com) Marine and Forecast APIs (CC BY 4.0).
- Species records: [GBIF](https://www.gbif.org) occurrence data (each dataset under its own licence).
- Ship detections and AIS: [Global Fishing Watch](https://globalfishingwatch.org) API, non-commercial use.
- Speed rules: Abu Dhabi Maritime Safety Map (2025).
- Fonts: Bricolage Grotesque and Instrument Sans (SIL Open Font License).
- Agent avatars and the 13 alert snapshot illustrations made by the team with ChatGPT image generation (labelled "AI-generated illustration, not a real photo" in the dashboard).
- AI tools used: see [docs/AI-TOOLS.md](docs/AI-TOOLS.md).

## License

MIT, see [LICENSE](LICENSE).
