# Sound Lab third real test: 61 NEW recordings (18 Dec 2026)

Our earlier result (30 of 39, 77%) was measured on clips we had already seen while tuning.
So we asked the honest question: **how does the Sound Lab do on recordings it has never heard?**

## What we did
- Took **61 new labelled clips** from the same public NOAA / US Navy SanctSound library (none of them in the first 39).
  Labels come from the clip names (ship/vessel = boat; dolphin/odontocete = dolphin; fish, shrimp, rain, wind = ambient). Clips mixing two classes were left out.
- Split them **by recording site**: 36 clips from sites CI, FK, GR, MB to develop on, and **14 clips from sites HI, OC, PM, SB kept hidden** until the final run.
- Added one new rule, built only by looking at the development clips: a **click-train detector**. Many dolphins echolocate with fast, regular clicks instead of whistling, and the old Sound Lab had no way to hear them. Shrimp and rain are also clicky, but their gaps are random; dolphin clicks are evenly spaced.
- Ran the unchanged script `../run.js` with the new `dashboard/js/classifier.js`.

## Results (honest)
| Set | Before (old rules) | After (click rule) |
|---|---|---|
| **Hidden sites, never used for tuning (14 clips)** | 7 / 14 (50%) | **8 / 14 (57%)** |
| All 61 new clips | 34 / 61 (56%) | **37 / 61 (61%)** |
| Development sites (36 clips) | 19 / 36 | 21 / 36 |
| First 39 clips, re-checked | 30 / 39 (77%) | 32 / 39 (82%, already seen, not independent) |

Dolphins on the 61 new clips: 2 of 12 → **5 of 12** with the click rule. No ambient or boat clip was newly misread as dolphin.

## What this tells us
- **On truly new recordings the Sound Lab is about 60% right, not 77%.** The 77% was on clips we had seen. This is the number we trust.
- Main mistakes: **fish choruses** (midshipman, bocaccio) hum below 1 kHz like an engine, so they are read as boats; some quiet or far vessels are read as sea noise; dolphins that only click softly are still missed.
- This is why TurtleNet never acts on sound alone: two turtles must agree, AIS is checked, and a ranger confirms. Alerts say "possibly unauthorised".
- Next: a fish-chorus rule (fish calls pulse; engines are steady), and training on recordings from the Gulf with EAD.

## Files
- `all-new-61.tsv`, `dev-sites.tsv`, `heldout-sites.tsv`: label + bucket path of each clip
- `results-*.csv`: one row per clip (prediction, confidence, features); `results-all-new-61-before-click-rule.csv` = old rules
- `fetch.sh`: download the clips yourself (public bucket `noaa-passive-bioacoustic`; we used the first 3.2 MB of each, 4 to 36 s per clip)
- Re-run: `node ../run.js heldout-sites.tsv clips`

Data: NOAA National Centers for Environmental Information and US Navy, SanctSound project (public domain).
