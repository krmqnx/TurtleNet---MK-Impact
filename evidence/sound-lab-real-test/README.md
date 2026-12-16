# Sound Lab test on REAL underwater recordings (15 Dec 2026)

**Result: 26 of 39 real clips correctly identified (67%).**

| Class (expert label) | Correct |
|---|---|
| Dolphin whistles | 12 / 17 |
| Background sea (snapping shrimp, fish chorus) | 9 / 10 |
| Boats and ships | 5 / 12 |

## What we did
- Took **every** short (under 1.6 MB) labelled clip of boats, dolphins and natural background from the NOAA / U.S. Navy **SanctSound** sound-clip library (no cherry-picking; one duplicate audio file removed).
- Ran the **unchanged** Sound Lab classifier (`dashboard/js/classifier.js`) on each clip. No tuning on these clips.
- Labels are the scientists' own clip names, used as ground truth.

## What we learned (honest)
- Dolphins and natural background: detected well.
- **Boats are the weak point.** Small boats at close range sound like broadband hiss, not the steady engine tones our rules look for, and two ships with high-pitched tones were mistaken for dolphins. Next step: add a broadband "small boat" rule and retest on the same set.
- These are U.S. waters, not Al Dhafra. A local Gulf recording is still needed.

## Data source and license
NOAA National Marine Sanctuaries and U.S. Navy, *SanctSound* project, sound clips product, from the NOAA Passive Acoustic Data archive (NCEI) on Google Cloud: `gs://noaa-passive-bioacoustic/sanctsound/products/sound_clips/`. U.S. government open data, free to reuse with citation.

## Files
- `results.csv`: every clip with sample rate, length, prediction and features.
- `clips/`: the 39 WAV files tested.
- `run.js`: test script (Node, `node run.js sel.tsv clips/` from this folder; it loads the same `dashboard/js/classifier.js` that the live site uses. Re-run on 16 Dec 2026 after the EAD changes: still 26 / 39).

| Clip | Expert label | Sound Lab said | Correct |
|---|---|---|---|
| CI01_01_snappingshrimp_20181101T080448Z.wav | ambient | ambient | yes |
| CI01_03_dolphins_20190904T064203Z.wav | dolphin | dolphin | yes |
| CI01_03_smallboat_20190825T191712Z.wav | boat | ambient | no |
| CI01_05_odontocetewhistlesandbuzzes_20200731T002552Z.wav | dolphin | dolphin | yes |
| CI01_05_odontocetewhistlesandclicks_20200708T231255Z.wav | dolphin | dolphin | yes |
| CI02_05_odontoceteclicksandwhistle_20200707T123454Z.wav | dolphin | dolphin | yes |
| CI02_05_odontocetewhistles_20200608T144719Z.wav | dolphin | dolphin | yes |
| CI02_05_ship_20200717T080444Z.wav | boat | ambient | no |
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
| HI01_02_smallboat_20191201T000002Z.wav | boat | ambient | no |
| HI03_02_dolphin_20191223T175613Z.wav | dolphin | ambient | no |
| HI04_02_largeboat_20200124T235131Z.wav | boat | boat | yes |
| HI04_02_smallboat_20191211T175807Z.wav | boat | ambient | no |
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
