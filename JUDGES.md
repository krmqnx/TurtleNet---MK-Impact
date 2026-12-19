# Judges guide · TurtleNet

**Team MK Impact** (Moaz Ibrahim & Kareem Bahgat, Al Falah Academy) · Tatweer Hackathon Edition 2 · Track 1: Environment

A one-page guide to checking our work in a few minutes. Web version: **https://krmqnx.github.io/TurtleNet---MK-Impact/judges.html**

**Presentation (8 slides):** [web](https://krmqnx.github.io/TurtleNet---MK-Impact/deck/) · [PDF](deck/TurtleNet-Presentation.pdf) · [Arabic](https://krmqnx.github.io/TurtleNet---MK-Impact/deck/ar.html) · [Arabic PDF](deck/TurtleNet-Presentation-AR.pdf)

## The honest status

| ✅ Real and working | 🟡 Simulated | ❌ Not built yet |
|---|---|---|
| The live dashboard (map, alerts, agents, reports, Arabic version) | Turtle and buoy sensor readings | The physical turtle pods and buoy |
| The Sound Lab AI, on any recording you give it | Boats and alerts in the demo scenarios | Anything at sea |
| Real data: reserve outlines, depth, species records, 12 months of ship detections (satellite radar + AIS), live sea state | | The oil sensor (research item) |
| EAD expert feedback, 4 testers who used the live site, signed physics review | | |

## Check it in 3 minutes

| Minute | Do this | You should see |
|---|---|---|
| 0 | Watch the [final video (2:40)](https://youtu.be/5wm_UKLNVGQ) | The story of one turtle's day: 13 jobs, each shown next to the real dashboard |
| 1 | Watch the [demo video (1:24)](https://youtu.be/sUqr9YB4o08) | The whole loop: boat heard → second turtle confirms → ranger confirms → message to EAD |
| 2 | Open the [live dashboard](https://krmqnx.github.io/TurtleNet---MK-Impact/dashboard/) → **Scenarios → Night boat in reserve** | Two turtles confirm, an emergency alert with coordinates and confidence, then **Send to EAD + Coast Guard** |
| 3 | Open **Sound Lab** and upload a clip from [`evidence/sound-lab-real-test/clips/`](evidence/sound-lab-real-test/clips/) | The AI labels it in the browser (boat / dolphin / ambient) |

## Where each claim is proven

All tests and real datasets with charts: **[DATA-AND-TESTS.md](DATA-AND-TESTS.md)**.

| Claim | Proof |
|---|---|
| EAD's marine experts reviewed TurtleNet and answered our 7 questions | [partnership-proof/](partnership-proof/) |
| The Sound Lab is right on 26 of 39 real NOAA recordings blind (67%), and 30 of 39 (77%) after we added a small-boat rule (boats 5/12 → 9/12). On **61 new recordings** it had never heard: **37 of 61 (61%)** | [evidence/sound-lab-real-test/](evidence/sound-lab-real-test/), re-run with one command |
| The map, ships and species come from real public data: 12 months of satellite radar (32% of 1,344 detections in Marawah sent no AIS), GBIF species records, OpenStreetMap, GEBCO | [DATA-AND-TESTS.md](DATA-AND-TESTS.md) (charts + live screenshots) · [dashboard/DATA-SOURCES.md](dashboard/DATA-SOURCES.md) |
| 5 real people reviewed or tried it | [Testers](README.md#-real-people-who-tested-it) and [signed sheets](evidence/user-testing/feedback/) |
| The physics (energy, battery, pressure, tether, sound) is correct | [Signed physics review](evidence/scientific-review/TurtleNet-Physics-Review-Signed-2026-12-14.pdf) |
| We changed the system after feedback | [LEARNED.md](LEARNED.md) |
| We contacted 11 organisations | [Outreach log](evidence/partnership/outreach/) |
| Everything in one file | [TurtleNet-Evidence-Pack.pdf](evidence/TurtleNet-Evidence-Pack.pdf) |

## Hardware: what exists today

No turtle pod or buoy has been built or put in the sea yet, so there is **no video of hardware working**. What we have for the hardware:

- **Designs:** [turtle pod renders](design/renders/), [3D models (GLB)](design/3d-models/), and the [design history](evidence/design-history/) with every change and why.
- **Checked numbers:** our 8 physics calculations (energy, battery, pressure, tether, sound, oil sensor), [signed by a physics teacher](evidence/scientific-review/TurtleNet-Physics-Review-Signed-2026-12-14.pdf).
- **Parts and costs:** the [device concept and key numbers](README.md#%EF%B8%8F-device-concept) and [costs](README.md#-feasibility-cost-and-deployment) in the README.
- **Scroll tour** of the pod coming apart: https://krmqnx.github.io/TurtleNet---MK-Impact/
- The part that already works with **real sound** is the Sound Lab software, tested on 100 real underwater recordings ([tests](evidence/sound-lab-real-test/)).

## How it works: data flow

```mermaid
flowchart LR
    H[🐢 4 turtle pods<br/>hydrophone + water sensors<br/>SIMULATED in sim.js] -->|readings every few seconds| D[📊 Dashboard in the browser<br/>dashboard/js]
    A[🎙️ Any real recording<br/>upload or microphone] --> C[🔊 Sound Lab<br/>classifier.js<br/>REAL]
    C -->|label + confidence| D
    R[🌍 Real public data<br/>OpenStreetMap, GEBCO, GBIF,<br/>Global Fishing Watch, Open-Meteo] -->|real.js, realui.js| D
    D -->|1 turtle: yellow<br/>2nd turtle agrees: orange| AL[🚨 Alert]
    AL --> AG[🤖 Agents room<br/>agent.js, team.js<br/>checks AIS, zone, night]
    AG --> RG[🧑‍✈️ Ranger confirms: red]
    RG -->|EAD alert format| OUT[📨 Message to EAD + Coast Guard]
```

**How the data is structured:**

| Object | Fields | Where |
|---|---|---|
| Turtle pod | id (A1…B4), buoy, position, depth, battery, tether, temperature, salinity, oxygen, pH, chlorophyll, turbidity, oil (UV), noise, state | `dashboard/js/sim.js` |
| Alert | id, level (yellow / orange / red), kind (boat, oil, water, species, fault), pod, title, detail, confidence, time, status, confirmed by | `addAlert0` in `dashboard/js/sim.js` |
| Alert sent out | event type, coordinates, date and time, confidence, sensor readings (the format EAD's experts asked for) | `dashboard/js/app.js` (around line 55) |
| Sound Lab result | label (boat / dolphin / boat + dolphin / ambient), confidence, reason in words, features (band energy, engine tones, whistles, clicks, kurtosis, flatness) | `classify` in `dashboard/js/classifier.js` |
| Real data snapshot | reserve outlines, coastline, depth grid, species records, 12 months of ship detections | `dashboard/js/real.js`, sources in [DATA-SOURCES.md](dashboard/DATA-SOURCES.md) |

## Technical notes: how the code works and how to run it

- The dashboard is a **static website** (HTML, CSS, plain JavaScript, Leaflet maps): no server, no build step, no keys.
- `sim.js` simulates the turtles and the demo scenarios; `app.js` draws the pages and alerts; `classifier.js` is the Sound Lab; `agent.js` and `team.js` are the rule-based AI agents (each step is shown, and a ranger approves anything that leaves the reserve); `realui.js` shows the real data; `i18n.js` switches English and Arabic.
- **Run it:** from the repo root, `python3 -m http.server 8000`, then open http://localhost:8000/dashboard/
- **Re-run the Sound Lab test** (Node 18+): `node evidence/sound-lab-real-test/run.js evidence/sound-lab-real-test/sel.tsv evidence/sound-lab-real-test/clips/` → 32 of 39 with today's classifier. The 61-clip test and the YAMNet test have their own instructions in [third-test/](evidence/sound-lab-real-test/third-test/) and [pretrained-yamnet/](evidence/sound-lab-real-test/pretrained-yamnet/).

## What is new in the code, and where to see it

| What is new | Where |
|---|---|
| Sound Lab that runs in any browser with no library: engine tones, dolphin whistles, a **small-boat rule** (steady broadband hiss) and a **dolphin click-train detector**, each explained in words | `dashboard/js/classifier.js` (rules around lines 85–100) |
| Sound alone never confirms a boat: small boats say "possible vessel", at most 70% confidence, as EAD advised | same file, small-boat rule |
| **Two turtles must agree** before an alert turns orange, then a **person** confirms before it turns red | `dashboard/js/fleet.js` (around line 174: "confirmed by 2 turtles"), `dashboard/js/sim.js` (scenarios and `confirmAlert`) |
| Alerts leave in **EAD's format** (type, coordinates, time, confidence, readings) | `dashboard/js/app.js` |
| Agents that check AIS, the zone and the time of night, and say "possibly unauthorised", never "illegal" | `dashboard/js/agent.js` |
| Real public data joined with the simulated turtles, every card tagged Real / Ocean model / Simulated | `dashboard/js/realui.js` |

## Known limits (we would rather you hear them from us)

- The small-boat rule was written after seeing the 39 test clips, so its 77% needed new recordings to confirm. We ran that test (18 Dec): **61% on 61 new recordings** ([third-test](evidence/sound-lab-real-test/third-test/)). That is the number we trust for unseen sound. Sound alone never confirms a vessel: it only says "possible".
- No device has been built or tested at sea; costs are early prototype estimates.
- Thin oil sheens in Gulf waters are hard to detect; the oil sensor is a research item.
- EAD has not agreed to a pilot; their experts gave feedback and advice.
