# TurtleNet — Build Plan (Check-in 2, 10 December 2026)

**Team MK Impact** · Kareem Bahgat & Moaz Ibrahim · Environment track · Tatweer Hackathon Edition 2

> **Status on 16 December 2026** (tasks in section 4):
> 1. ✅ Sound Lab tested on 39 real NOAA recordings: 67% blind, 77% with the small-boat rule ([results](evidence/sound-lab-real-test/)); on 18 Dec, **61% on 61 new recordings** it had never heard ([third test](evidence/sound-lab-real-test/third-test/))
> 2. ✅ Tested by 5 real people, incl. EAD's experts ([testers](README.md#-real-people-who-tested-it))
> 3. ✅ Changes made from feedback ([list](README.md#-what-we-changed-after-ead-feedback))
> 4. ✅ Key numbers in one table, matching the signed physics review ([table](README.md#%EF%B8%8F-device-concept))
> 5. ✅ EAD replied with expert feedback; outreach to 11 organisations logged ([log](evidence/partnership/outreach/))
> 6. ✅ Physics review signed ([PDF](evidence/scientific-review/TurtleNet-Physics-Review-Signed-2026-12-14.pdf))
>
> Student hackathon concept. Nothing is deployed at sea. Numbers are estimates and may change after expert feedback.

## 1. What we are building

TurtleNet is a monitoring system for Al Dhafra's marine reserves (Marawah and Al Yasat).

- **The platform (core):** a web dashboard for rangers. It shows a map of the reserves, live readings from each pod, and colour-coded alerts (yellow = watch, orange = likely, red = confirmed by a person). Its **Sound Lab** classifies underwater sound as *boat engine / dolphin / boat near dolphins / ambient sea*, which is how TurtleNet flags possibly unauthorised vessel activity in protected areas (sound alone never confirms it; EAD, 15 Dec 2026).
- **The device (supporting feature):** one solar buoy with 4 small robotic "turtle" pods on 40 m tethers. The pods move to listen (hydrophones) and to measure water quality (temperature, salinity, dissolved oxygen, chlorophyll, pH, turbidity). The buoy checks the surface for oil.

## 2. Who it is for

| User | What they get |
|---|---|
| Reserve rangers and marine teams (e.g. Environment Agency – Abu Dhabi) | One screen that says *where* something is wrong and *what* it probably is, instead of raw sensor data |
| Coast Guard | Red alerts with a location, only after a person confirms them |
| Researchers | A record of boat noise, dolphin activity and water quality over time |
| Local community and fishermen | Cleaner, better-protected waters around Al Dhafra (dugongs, turtles, fish stocks) |

## 3. What already works (first piece of work)

- **Live dashboard:** https://krmqnx.github.io/TurtleNet---MK-Impact/dashboard/
- **Project page with the turtle pod explained part by part:** https://krmqnx.github.io/TurtleNet---MK-Impact/
- **Real, working sound classifier** in the browser (`dashboard/js/classifier.js`): upload, record or pick a clip, and it is labelled as boat / dolphin / boat + dolphin / ambient using FFT band energy, engine tonal lines and 5–20 kHz whistle detection.
- **Simulated** buoy and pod data (`dashboard/js/sim.js`) with 5 demo scenarios: possibly unauthorised boat, oil, red tide, rare species, storm.
- **User-test mode** built in (3 timed tasks, 1–5 rating, CSV export), ready for Check-in 3.
- **Outreach to EAD:** our request reached the ADERN Facilitation Team (ref 261208-8969453); they asked for details, and we sent a cover letter, a 10-slide deck, 3D models and a technical appendix. See [`evidence/partnership/ead/`](evidence/partnership/ead/).

## 4. What we will finish by 15 December (Milestone 3: working core)

| # | Task | Done when | Owner |
|---|---|---|---|
| 1 | Test the Sound Lab on **real underwater recordings** (public boat and dolphin clips), not only our synthetic ones | Accuracy table for at least 20 clips is in `evidence/user-testing/` | Kareem |
| 2 | Test the dashboard with **at least 2 real people** (target: a teacher and a student, or a marine/environment contact) | Exported CSV + photo or screen recording of each test in `evidence/user-testing/` | Moaz |
| 3 | Fix what testers struggle with (from the CSV times and comments) | Changes listed in the test notes | Kareem |
| 4 | Align all numbers across the README, deck, appendix and dashboard (depth, batteries 1,000 Wh buoy / 360 Wh per pod, dolphin frequencies, storm mode) | One "numbers" table in the README that every file matches | Moaz |
| 5 | Follow up EAD (possible call) and support requests (ESAC, NEAS, ADRI, CWT, ADIS, NYUAD, Dolphin Project, WWF) | Replies or screenshots in `evidence/partnership/` | Moaz |
| 6 | Get the physics teacher's scientific review signed | Signed sheet in `evidence/scientific-review/` | Kareem |

## 5. After that: final submission (19 December)

- 3-minute demo video and 8-slide deck.
- Hardware proof: renders, 3D models (`design/3d-models/`), printable turtle model, and if time allows a simple DIY hydrophone recording.
- Prior-art note: how TurtleNet differs from fixed acoustic buoys (e.g. Sofar Spotter, Slick Sleuth-type oil sensors): our pods **move** to the problem, and one screen joins sound, oil and water quality.
- List of AI tools used (already in the README).

## 6. Risks and how we handle them

| Risk | Plan |
|---|---|
| Classifier trained/tuned on synthetic clips may fail on real recordings | Task 1 above; report honest accuracy, including failures |
| No hardware at sea | Clearly label simulated data; prove the core (sound → alert) on real audio |
| No partner reply in time | Keep all outreach evidence; the platform still works on its own |
