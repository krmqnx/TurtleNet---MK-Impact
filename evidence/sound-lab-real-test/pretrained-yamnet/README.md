# Sound Lab: pretrained AI model test (18 Dec 2026, offline experiment)

Our rule-based Sound Lab scored 61% on 61 new recordings ([third test](../third-test/)). Can a pretrained sound model do better?

## Method (strict)
- **Model:** Google's YAMNet, a free pretrained audio network (AudioSet). We take its 1024-number "embedding" of each clip (mean + max over time) and train a small logistic-regression classifier on top.
- **Data:** all 100 real NOAA SanctSound clips (the first 39 + the 61 new ones), labelled boat / dolphin / ambient.
- **Test:** *leave one sanctuary out.* The model is trained on 7 of the 8 US marine sanctuaries and tested on the 8th, which it has never heard, repeated for all 8. The only setting (regularisation C) is chosen inside the training sanctuaries only (nested). No test clip ever touches training or tuning.

## Result
| | Correct |
|---|---|
| **All 100 clips, each tested from an unseen sanctuary** | **77 / 100 (77%)** |
| the 61 new clips | 43 / 61 (70%) (rules: 61%) |
| ambient / boat / dolphin | 42/50 · 15/21 · 20/29 |
| Without nested tuning (fixed C = 1) | 74 / 100 |

## What it means
- The pretrained model **matches 77% on a much harder, fully unseen test**, and beats our rules on new recordings (70% vs 61%).
- It is **not yet in the live dashboard**: the live Sound Lab still uses the rules (runs instantly in any browser). Moving YAMNet into the browser (TensorFlow.js) is our next step.
- YAMNet listens at 16 kHz, so it cannot hear dolphin whistles above 8 kHz; it still finds many dolphins from their clicks and lower whistles.

## Re-run
Download YAMNet (`yamnet.py`, `params.py`, `features.py` from github.com/tensorflow/models research/audioset/yamnet, weights `https://storage.googleapis.com/audioset/yamnet.h5`) into `yamnet/`, fetch clips with `../third-test/fetch.sh`, then `python3 embed.py ../sel.tsv ../clips ../third-test/all-new-61.tsv <clips>` and `python3 evaluate.py`.
