# What we learned · TurtleNet

Everything here comes from real people who reviewed or tried TurtleNet in December 2026. For each lesson we say what we changed, or what is still open.

## 1. Environment Agency – Abu Dhabi (EAD) marine experts · 15 Dec 2026

Source: [expert feedback (PDF)](evidence/partnership/ead/05-2026-12-15-EAD-Expert-Feedback.pdf) · [every email (PDF)](evidence/partnership/ead/06-EAD-Email-Exchange-8-15-Dec-2026.pdf)

| What the experts told us | What we learned | What we did |
|---|---|---|
| Sound alone cannot reliably identify a fishing boat; small boats often have no AIS | "No AIS" is a reason to look, not proof of a crime | ✅ The new small-boat sound rule says **"Possible vessel activity (sound only, needs confirmation)"** with at most 70% confidence. Alerts now say **"possibly unauthorised vessel activity"**, never "illegal fishing" |
| A useful alert is standardised and georeferenced: event type, coordinates, date and time, confidence, sensor readings | Rangers need something they can act on, not a nice screen | ✅ Every alert sent to EAD and the Coast Guard uses this exact format |
| Also watch harmful algal blooms and falling water quality, not only oil and boats | The biggest everyday threat may be the water itself | ✅ Algal-bloom (red tide) alert from chlorophyll and dissolved oxygen |
| Consider fitting sensors to EAD's **existing monitoring buoys** | We do not need to build a new buoy first | ⏳ Our first deployment option is now a sensor kit for EAD's buoys; cost estimate updated |
| Poor moorings damage habitats and loose cables can entangle animals | A device that protects nature must not harm it | ⏳ Mooring and tether redesign with fewer loose lines |
| Refractive-index oil sensing is valid, but thin sheens in Gulf conditions are hard | Our oil sensor is a research question, not a feature yet | ⏳ Marked as a research item |
| EAD holds water-quality history, buoy data, satellite oil-spill detections and habitat maps | Real data exists to test against | ⏳ We asked EAD for a small sample (15 Dec) |

## 2. AI Coordinator, Al Falah Academy · 14 Dec 2026

Source: [written feedback and WhatsApp screenshots (PDF)](evidence/user-testing/feedback/Feedback-AI-Coordinator.pdf)

| What she told us | What we did |
|---|---|
| "The sound lab caught me most, because it really works on real audio." Judges will ask what was actually tested: test it on real sea recordings and report numbers | ✅ Tested on 39 real NOAA recordings: **67%** (dolphins 12/17, sea 9/10, boats 5/12), published with the clips and script ([test](evidence/sound-lab-real-test/)) |
| Have several real people try it and show their results | ✅ 4 people used the live site (signed sheets and written feedback), plus a signed physics review and EAD's expert review |
| Make the Arabic version complete | ✅ The dashboard has a full Arabic version (shown in the [demo video](https://youtu.be/sUqr9YB4o08)) |
| The dashboard has a lot; focus on one clear problem in the first minute | ✅ The demo video starts with one story: a boat at night in the reserve |
| Prepare answers on cost and maintenance | ✅ Cost and maintenance in the README ([feasibility](README.md#-feasibility-cost-and-deployment)) |
| Saying honestly that the data is simulated counts for you | ✅ Every card is tagged Real data / Ocean model / Simulated, and the README says it at the top |

## 3. Physics teacher, Al Falah Academy · 14 Dec 2026

Source: [signed review (PDF)](evidence/scientific-review/TurtleNet-Physics-Review-Signed-2026-12-14.pdf)

- She checked our 8 calculations (energy, battery, pressure, tether, sound, oil sensor) and wrote that "the physics and the results are correct and consistent with what the website shows".
- Lesson: one set of numbers everywhere. We now keep a single [key-numbers table](README.md#%EF%B8%8F-device-concept) that matches her review.

## 4. Teachers who tried the dashboard · 14–15 Dec 2026

- **English teacher:** "You really did an amazing job." She used the AI agent on her own and approved and sent a maintenance request, so the agents room works without help.
- **Mathematics teacher:** liked the "user-friendly interface, well-organized layout, and innovative use of technology"; suggested more interactive features.

## 5. What our own test taught us

- The Sound Lab was good at dolphins and calm sea, weak at boats (5 of 12): small boats sound like broadband hiss, not a clear engine tone. ✅ On 16 Dec we added a broadband "small boat" rule: boats 9 of 12, total 30 of 39 (77%), no new false alarms. It was written after seeing the clips, so it still needs new recordings. Following EAD, it only ever says "possible vessel", at 70% confidence at most.
- 32% of ship detections in Marawah and 73% in Al Yasat had no AIS in 12 months of satellite radar data: this is the gap TurtleNet is meant to fill ([data](dashboard/DATA-SOURCES.md)).
- That rule was written after seeing those 39 clips, so on 18 Dec we tested on **61 new recordings**: **37 of 61 (61%)**, 8 of 14 on fully hidden sites ([third test](evidence/sound-lab-real-test/third-test/)). Lesson: our honest number for unseen sound is about 60%, so sound alone never confirms anything. A pretrained model (YAMNet) reached 77% on fully unseen sites offline ([test](evidence/sound-lab-real-test/pretrained-yamnet/)), so that is our next step for the live Sound Lab.
