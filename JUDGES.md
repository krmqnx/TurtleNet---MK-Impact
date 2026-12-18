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

| Claim | Proof |
|---|---|
| EAD's marine experts reviewed TurtleNet and answered our 7 questions | [partnership-proof/](partnership-proof/) |
| The Sound Lab is right on 26 of 39 real NOAA recordings blind (67%), and 30 of 39 (77%) after we added a small-boat rule (boats 5/12 → 9/12). On **61 new recordings** it had never heard: **37 of 61 (61%)** | [evidence/sound-lab-real-test/](evidence/sound-lab-real-test/), re-run with one command |
| 5 real people reviewed or tried it | [Testers](README.md#-real-people-who-tested-it) and [signed sheets](evidence/user-testing/feedback/) |
| The physics (energy, battery, pressure, tether, sound) is correct | [Signed physics review](evidence/scientific-review/TurtleNet-Physics-Review-Signed-2026-12-14.pdf) |
| We changed the system after feedback | [LEARNED.md](LEARNED.md) |
| We contacted 11 organisations | [Outreach log](evidence/partnership/outreach/) |
| Everything in one file | [TurtleNet-Evidence-Pack.pdf](evidence/TurtleNet-Evidence-Pack.pdf) |

## Known limits (we would rather you hear them from us)

- The small-boat rule was written after seeing the 39 test clips, so its 77% needed new recordings to confirm. We ran that test (18 Dec): **61% on 61 new recordings** ([third-test](evidence/sound-lab-real-test/third-test/)). That is the number we trust for unseen sound. Sound alone never confirms a vessel: it only says "possible".
- No device has been built or tested at sea; costs are early prototype estimates.
- Thin oil sheens in Gulf waters are hard to detect; the oil sensor is a research item.
- EAD has not agreed to a pilot; their experts gave feedback and advice.
