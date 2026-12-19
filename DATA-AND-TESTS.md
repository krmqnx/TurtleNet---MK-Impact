# TurtleNet: real data and real tests

**What we measured, and on what data.** Every chart here is built from files in this repo and can be re-run. Anything simulated is labelled.

[Judges page](https://krmqnx.github.io/TurtleNet---MK-Impact/judges.html#data) · [Live dashboard](https://krmqnx.github.io/TurtleNet---MK-Impact/dashboard/) · [Data sources](dashboard/DATA-SOURCES.md) · [Sound Lab tests](evidence/sound-lab-real-test/)

## At a glance

| What | Real data used | Result | Re-run / source |
|---|---|---|---|
| Sound Lab, first blind test | 39 real underwater recordings (NOAA / US Navy SanctSound) | **26 / 39 (67%)** | [`run.js` + results.csv](evidence/sound-lab-real-test/) |
| Sound Lab on **61 new recordings it never heard** | 61 more SanctSound clips | **37 / 61 (61%)**, the number we trust | [third-test](evidence/sound-lab-real-test/third-test/) |
| Sound Lab on 4 sites kept hidden until the final run | 14 clips | **8 / 14 (57%)** | [third-test](evidence/sound-lab-real-test/third-test/) |
| Pretrained model (Google YAMNet), each clip tested from a sanctuary it never heard | all 100 clips | **77 / 100 (77%)** (offline, not in the live site yet) | [pretrained-yamnet](evidence/sound-lab-real-test/pretrained-yamnet/) |
| Boats nobody can identify | 12 months of Sentinel-1 satellite radar + AIS (Global Fishing Watch) | Marawah **32% of 1,344** detections had no AIS; Al Yasat **73% of 52** | [DATA-SOURCES.md](dashboard/DATA-SOURCES.md) |
| What the public record knows about wildlife | GBIF records inside the official reserve outlines | **0 dolphin** and only **2 dugong** records | [DATA-SOURCES.md](dashboard/DATA-SOURCES.md) |
| Map, depth, sea state | OpenStreetMap outlines, GEBCO depth (1,065 points), Open-Meteo sea state | Buoys placed in 9 m water, inside each reserve | [DATA-SOURCES.md](dashboard/DATA-SOURCES.md) |
| Real people | 4 testers used the live site + EAD expert review by email | signed sheets | [user-testing/feedback](evidence/user-testing/feedback/) |

Random guessing between boat / dolphin / sea noise would score 33%.

## 1. Sound Lab accuracy on real underwater recordings

![Sound Lab accuracy on real recordings](docs/data-and-tests/01-sound-lab-all-tests.png)

Grey = clips we had already seen while tuning, so it is not an independent test. The orange bars are recordings the Sound Lab had never heard.

![Confusion matrix on 61 unseen recordings](docs/data-and-tests/02-sound-lab-confusion-61-unseen.png)

Its main mistake: fish calls and rain that rumble low like an engine get read as "boat". This is why TurtleNet never acts on sound alone: two turtles must agree, AIS is checked, and a ranger confirms. Alerts say "possibly unauthorised", not "illegal".

## 2. What the Sound Lab hears in real recordings

![Spectrograms of four real NOAA recordings](docs/data-and-tests/03-real-recordings-spectrograms.png)

Four of the 39 real clips in [`evidence/sound-lab-real-test/clips/`](evidence/sound-lab-real-test/clips/), including one it gets wrong.

## 3. The live site on real recordings (screenshots, 19 Dec 2026)

| Real NOAA dolphin recording → "Dolphin whistles", 99% | Real NOAA vessel recording → "Boat engine", 99% |
|---|---|
| ![Live Sound Lab, real dolphin](docs/data-and-tests/06-live-sound-lab-real-dolphin.png) | ![Live Sound Lab, real vessel](docs/data-and-tests/07-live-sound-lab-real-vessel.png) |

Try it: open the [Sound Lab](https://krmqnx.github.io/TurtleNet---MK-Impact/dashboard/), press **Upload recording** and pick any file from `evidence/sound-lab-real-test/clips/`.

## 4. Real ship data: boats with no identity signal

![AIS gap from 12 months of satellite radar](docs/data-and-tests/04-ais-gap-satellite-radar.png)

The same data inside the live dashboard (Reserve analytics):

![Live dashboard, real ships card](docs/data-and-tests/08-live-dashboard-real-ships-card.png)

Radar passes only every few days and misses small boats, so the real gap is larger. "No AIS" alone does not prove illegal fishing; TurtleNet treats it as one signal for a ranger to check.

## 5. Real wildlife records: the data gap

![Public wildlife records inside the reserves](docs/data-and-tests/05-wildlife-records-gbif.png)

<img src="docs/data-and-tests/09-live-dashboard-real-species-card.png" alt="Live dashboard species card" width="480">

## What is simulated

The turtle and buoy sensor readings, boats and alerts in the dashboard are **simulated**, because no device is at sea yet. They start from today's real sea temperature and real buoy depth. Every dashboard card carries a tag: **Real data**, **Ocean model** or **Simulated**. The four "synthetic" sample buttons in the Sound Lab are made by `dashboard/tools/make-test-clips.js`; all accuracy numbers above use **real** recordings only.

## Data licences

NOAA / US Navy SanctSound (public domain) · Global Fishing Watch API (non-commercial) · GBIF (each dataset under its own licence) · OpenStreetMap (ODbL) · GEBCO · Open-Meteo.

Charts were made with Python (matplotlib) from the CSV files in `evidence/sound-lab-real-test/` and the numbers in `dashboard/DATA-SOURCES.md`; screenshots were taken from the live dashboard on 19 Dec 2026.
