# Prior art: what already exists and how TurtleNet is different

We looked for existing products and projects before and during the build. This is an honest list. If something here is wrong or we missed a product, please tell us.

## What already exists

| Type | Examples | What they do | Limits for Al Dhafra's reserves |
|---|---|---|---|
| Fixed acoustic recorders and hydrophone buoys | Long-term underwater sound recorders used by marine researchers; real-time "whale-safe" listening buoys used to warn ships | Record or stream underwater sound from one fixed point | Fixed in place. Data is usually analysed later by scientists, not turned into a ranger alert |
| Wave and ocean data buoys | Commercial smart buoys (for example Sofar Spotter) | Waves, surface temperature, wind; some support add-on sensors | Surface only, one point, no sound-based boat detection for a reserve |
| Oil-on-water sensors | Fixed oil-sheen detectors (for example Slick Sleuth-type sensors) | Detect oil at the surface under a fixed mount | One function, one point |
| Autonomous vehicles | Underwater gliders, AUVs, uncrewed surface vessels | Move over large areas and carry sensors | Expensive, need launch and recovery teams, not built for a small reserve that needs watching every day |
| Satellite monitoring | Satellite images for oil slicks, algae and vessel tracking (AIS) | Wide view | Cloud, revisit time and small boats with AIS switched off are missed |

## What is new in TurtleNet

1. **Pods that move to the problem.** Four small tethered "turtle" pods roam up to about 35 m around one solar buoy. They can go closer to a sound, rise to check for oil, or park on the seabed in a storm. Fixed recorders cannot do this; large AUVs are too costly for daily use.
2. **One screen for rangers.** Sound (boat / dolphin / boat near dolphins), oil and water quality are joined into one alert with a colour (yellow watch, orange likely, red confirmed by a person). The alert says *where* and *what*, not just raw data.
3. **Made for Al Dhafra.** Built around Marawah and Al Yasat marine reserves, their dugongs, dolphins and turtles, and the boats that should not be there.
4. **Low cost and open.** Student-built, open-source dashboard; the sound classifier runs in a normal browser.

## What we do not claim

- Underwater sound monitoring is not new. Our new part is the moving tethered pods + the ranger alert platform for these reserves.
- Nothing is deployed at sea. The pod and buoy readings in the dashboard are simulated; the sound classifier is real and runs on any audio you give it.

## Named examples

- **EAD's marine monitoring buoys:** water quality at fixed points; EAD's experts suggested we fit our kit to them.
- **Whale Safe** (Benioff Ocean Science Lab): a real-time acoustic buoy that detects whales and warns ships.
- **Global Fishing Watch:** satellite radar and AIS vessel detections, including ships with no AIS (we use its data).
- **Sofar Spotter** smart buoys and **Slick Sleuth**-type oil sensors.

## Other teams in this hackathon

In our scan of about 400 public repositories (16 Dec 2026), at least one other Environment team is also building a simulated marine sensor pod with acoustic AI. Our differences: pods that move on tethers around one buoy, a Sound Lab tested on 39 real underwater recordings, and a design reviewed by EAD's marine experts.
