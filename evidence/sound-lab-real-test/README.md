# Sound Lab test on REAL underwater recordings (15 Dec 2026)

**Result today: 30 of 39 real clips correctly identified (77%).** First blind run (15 Dec): 26 of 39 (67%).

> **Third test (18 Dec):** on **61 new recordings** the Sound Lab had never heard, it scored **37 of 61 (61%)**, and 8 of 14 on sites kept fully hidden. We added a dolphin click detector (dolphins 2/12 → 5/12). Details: [third-test/](third-test/).

| Class (expert label) | First blind run, 15 Dec | With the small-boat rule, 16 Dec |
|---|---|---|
| Dolphin whistles | 12 / 17 | 12 / 17 |
| Background sea (snapping shrimp, fish chorus) | 9 / 10 | 9 / 10 |
| Boats and ships | 5 / 12 | **9 / 12** |
| **Total** | **26 / 39 (67%)** | **30 / 39 (77%)** |

> **Read this honestly.** The 67% is the clean number: the classifier had never seen these clips. The small-boat rule was written **after** we saw which boats were missed, so the 77% is measured on the same clips and is not an independent test. It needs new recordings (ideally from the Gulf) to confirm.

## What we did
- Took **every** short (under 1.6 MB) labelled clip of boats, dolphins and natural background from the NOAA / U.S. Navy **SanctSound** sound-clip library (no cherry-picking; one duplicate audio file removed).
- Ran the **unchanged** Sound Lab classifier (`dashboard/js/classifier.js`) on each clip. No tuning on these clips.
- Labels are the scientists' own clip names, used as ground truth.

## What we learned (honest)
- Dolphins and natural background: detected well.
- **Boats were the weak point.** Small boats at close range sound like broadband hiss, not the steady engine tones our rules look for, and two ships with high-pitched tones were mistaken for dolphins. On 16 Dec we added that rule (below).
- These are U.S. waters, not Al Dhafra. A local Gulf recording is still needed.

## The small-boat rule (added 16 Dec 2026)

A small fast boat close to the sensor makes a **steady broadband hiss**, not engine tones. Snapping shrimp, fish and dolphin clicks are **impulsive** (sharp pops). So the rule says "possible small boat" only when a clip is all of these:

| Feature | Threshold | Why |
|---|---|---|
| Kurtosis of the waveform | below 4.5 | Continuous noise is near 3; clicks and shrimp pops are far higher |
| Change in loudness over time (envelope CV) | below 0.45 | A passing boat is steady over a few seconds |
| Spectral flatness, 100 Hz–4 kHz | above 0.3 | Broadband hiss, not a tone |
| Centre of the spectrum | 1.4–2.6 kHz | Where outboard cavitation noise sits |
| Dolphin whistles | not detected | Whistles always win |

- **Result:** 4 more boats found (3 small boats and 1 ship), **no new false alarms** on dolphins or background sea.
- **Robustness:** moving any one threshold by ±10% gives 29 or 30 of 39, still with no new false alarms.
- **Following EAD's advice** (15 Dec), sound alone cannot confirm a vessel. So this path is labelled **"Possible small boat"**, never claims more than **70% confidence**, and the alert it sends says **"Possible vessel activity (sound only, needs confirmation)"** and asks for a check against AIS and a second pod.
- Still missed: 1 large ship (narrow tones, low flatness) and 2 ships with high-pitched tones that look like dolphins.
- `results-before-small-boat-rule.csv` keeps the first run; `results.csv` is the current one.

## Data source and license
NOAA National Marine Sanctuaries and U.S. Navy, *SanctSound* project, sound clips product, from the NOAA Passive Acoustic Data archive (NCEI) on Google Cloud: `gs://noaa-passive-bioacoustic/sanctsound/products/sound_clips/`. U.S. government open data, free to reuse with citation.

## Files
- `results.csv`: every clip with sample rate, length, prediction and features.
- `clips/`: the 39 WAV files tested.
- `run.js`: test script (Node, `node run.js sel.tsv clips/` from this folder; it loads the same `dashboard/js/classifier.js` that the live site uses. Re-run on 16 Dec 2026 with the small-boat rule: 30 / 39).

| Clip | Expert label | Sound Lab said | Correct |
|---|---|---|---|
| CI01_01_snappingshrimp_20181101T080448Z.wav | ambient | ambient | yes |
| CI01_03_dolphins_20190904T064203Z.wav | dolphin | dolphin | yes |
| CI01_03_smallboat_20190825T191712Z.wav | boat | boat | yes |
| CI01_05_odontocetewhistlesandbuzzes_20200731T002552Z.wav | dolphin | dolphin | yes |
| CI01_05_odontocetewhistlesandclicks_20200708T231255Z.wav | dolphin | dolphin | yes |
| CI02_05_odontoceteclicksandwhistle_20200707T123454Z.wav | dolphin | dolphin | yes |
| CI02_05_odontocetewhistles_20200608T144719Z.wav | dolphin | dolphin | yes |
| CI02_05_ship_20200717T080444Z.wav | boat | boat | yes |
| CI04_05_odontocetewhistles_20200610T113534Z.wav | dolphin | dolphin | yes |
| CI05_03_largeship_20190925T135956Z.wav | boat | ambient | no |
| CI05_04_odontocetewhistle_20191231T141246Z.wav | dolphin | dolphin | yes |
| FK01_01_vessel_20190312T170945Z.wav | boat | boat | yes |
| FK02_01_fishchorus_20190416T004332Z.wav | ambient | ambient | yes |
| FK02_03_snappingshrimp_20191103T014035Z.wav | ambient | ambient | yes |
| FK03_01_dolphins_20190301T042106Z.wav | dolphin | dolphin | yes |
| GR01_01_dolphins_20181224T003744Z.wav | dolphin | ambient | no |
| GR01_01_snappingshrimp_20181228T004950Z.wav | ambient | ambient | yes |
| GR01_01_vessel_20181217T204109Z.wav | boat | boat | yes |
| GR01_02_fishchorus_20190902T004059Z.wav | ambient | boat | no |
| HI01_02_smallboat_20191201T000002Z.wav | boat | boat | yes |
| HI03_02_dolphin_20191223T175613Z.wav | dolphin | ambient | no |
| HI04_02_largeboat_20200124T235131Z.wav | boat | boat | yes |
| HI04_02_smallboat_20191211T175807Z.wav | boat | boat | yes |
| HI06_01_fishchorus_20200615T031758Z.wav | ambient | ambient | yes |
| HI06_01_snappingshrimp_20200630T151547Z.wav | ambient | ambient | yes |
| MB01_05_odontocetewhistle_20200423T003211Z.wav | dolphin | ambient | no |
| MB01_05_ship_20200424T171317Z.wav | boat | boat | yes |
| MB01_05_snappingshrimp_20200425T103600Z.wav | ambient | ambient | yes |
| MB02_03_odontocetewhistles_20191216T140203Z.wav | dolphin | dolphin | yes |
| MB02_04_dolphin_20200119T181004Z.wav | dolphin | dolphin | yes |
| MB02_04_odontocetewhistle_20200203T162807Z.wav | dolphin | dolphin | yes |
| MB02_04_ship_20200321T222822Z.wav | boat | dolphin | no |
| MB03_01_ship_20190520T191856Z.wav | boat | boat | yes |
| OC01_03_ship_20191106T223751Z.wav | boat | dolphin | no |
| PM01_01_dolphin_20200517T003927Z.wav | dolphin | ambient | no |
| PM05_01_dolphin_20200519T160612Z.wav | dolphin | ambient | no |
| PM05_01_fishchorus_20191006T060002Z.wav | ambient | ambient | yes |
| PM05_01_snappingshrimp_20191001T040002Z.wav | ambient | ambient | yes |
| SB03_09_dolphins_20200426T030912Z.wav | dolphin | dolphin | yes |
