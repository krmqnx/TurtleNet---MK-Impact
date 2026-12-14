# TurtleNet dashboard: data sources (for the slides)

Snapshot taken 12 Dec 2026, 02:59 Gulf time. The sea-state card refreshes live from Open-Meteo when online.

| Tag | Data | Source | What we found |
|---|---|---|---|
| Real | Reserve boundaries | OpenStreetMap (ODbL), operator: Environment Agency Abu Dhabi. Way 1327190396 (Marawah), way 1334761778 (Al Yasat) | Marawah outline ≈ 4,384 km², Al Yasat ≈ 2,191 km² (official figures: 4,255 and 2,256 km²) |
| Real | Coastline and islands | OpenStreetMap `natural=coastline`, 268 land polygons | Replaces the old generic outline |
| Real | Water depth | GEBCO 2020 grid via OpenTopoData, 1,065 points every 0.03° (~3 km) | Both buoys moved to 9 m deep water, ≥ 2 km from land, inside the reserve: Marawah 24.35° N 53.27° E, Al Yasat 24.30° N 51.89° E |
| Ocean model | Sea temperature, waves, current, wind, sunrise/sunset | Open-Meteo Marine + Forecast API | 12 Dec: Marawah 23.0 °C, waves 0.8 m; Al Yasat 22.5 °C, waves 0.64 m. 30-day mean ≈ 25.9 °C (Marawah) |
| Real | Marine-life records | GBIF occurrence API, filtered to the official outlines | Marawah: 3,931 green turtle records (Gulf Green Turtle Project 2016–2019, satellite tracking), 133 Socotra cormorant (eBird), 2 dugong (iNaturalist). Al Yasat: 8 green turtle, 65 Socotra cormorant. **0 dolphin records in both reserves.** |
| Real | Ship traffic | Global Fishing Watch API: Sentinel-1 radar vessel detections matched to AIS, plus AIS fishing effort, Dec 2025 – Nov 2026 | Marawah: 1,344 radar ship detections, 32% with no AIS signal, 233 named AIS vessels (mostly service/supply). Al Yasat: 52 detections, 73% with no AIS. Fishing: 14 h by one Qatar-flagged vessel in Al Yasat (May 2026) |
| Real | Speed limits | Abu Dhabi Maritime Safety Map (2025) | 10 kn in MPA core zones, 20 kn at night elsewhere |
| Simulated | Turtle and buoy readings, boats, alerts, history | TurtleNet simulation (prototype device) | Starts from today's real sea temperature and real buoy depth |

**Slide line:** "The map, reserve boundaries, water depth, sea state and species records come from open real data (OpenStreetMap, GEBCO, Open-Meteo, GBIF). Only the turtle device's own readings are simulated, because the device is a prototype."

**Data-gap point for the pitch:** the public record has 0 dolphin observations and only 2 dugong observations inside Marawah and Al Yasat. TurtleNet would add continuous, located sightings from the water.

**Coverage planner result:** at a 2 km listening range, Marawah's ~3,900 km² of water needs about 374 buoys for full cover, and Al Yasat about 204. So the pilot covers hot spots, not the whole reserve.
