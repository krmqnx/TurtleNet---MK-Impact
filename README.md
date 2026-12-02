<p align="center">
  <img src="assets/logo.png" alt="Dhafra Salt Print logo" width="420">
</p>

<h3 align="center">Know your farm's salt footprint. Protect Liwa's water.</h3>

<p align="center">
  Tatweer Hackathon — Edition 2 · <b>Environment Track</b> · Team <b>MK Impact</b>
</p>

---

## 1. The problem

**Where:** the farms and *ezbas* (family farms with camels and livestock) of **Liwa Oasis, Al Dhafra Region, Abu Dhabi**.
**Who:** farm owners and the farm workers who run the farm's small desalination unit every day.

Liwa's groundwater is salty, so many farms run a small **reverse-osmosis (RO) desalination unit** to get fresh water. Every RO unit also produces **brine** (reject water) that is much saltier than the well water it came from.

- In Abu Dhabi, private desalination units run on about **1,150 farms** (≈5% of the emirate's 25,000 farms). *(Environment Agency – Abu Dhabi research, published in Agricultural Water Management, 2023)*
- On many farms the brine is dumped into **unlined pits in sandy, permeable soil**, so the salt goes back down into the same groundwater. *(UAE University field study of 25 farm RO units in Abu Dhabi)*
- EAD-linked modelling shows this kind of brine loading can raise aquifer salinity by about **2.6 dS/m every year**, making the water less useful each season.

**Nobody measures how much salt each farm sends back into the ground.** Farmers can't manage what they can't see, and the agencies have no farm-by-farm picture of where the salt is building up.

## 2. Our solution

**Dhafra Salt Print** is an AI assistant that calculates each farm's **"salt footprint"** — the kilograms of salt it returns to Liwa's groundwater every month — helps the farm reduce it, and rewards farms that protect the aquifer.

### How it works

| Step | What happens |
|---|---|
| 📸 **1. Snap** | A farm worker takes a photo of the RO unit's display (flow / TDS / EC) or of a water-test sheet, and can add a **voice note in their own language** (Urdu, Bengali, Hindi, Arabic, English) over WhatsApp or Telegram. |
| 🤖 **2. Read** | AI vision reads the numbers from the photo and **asks the worker to confirm** them ("I read 4,500 ppm — correct?"). |
| 🧮 **3. Calculate** | The system calculates the farm's **Salt Print** (kg of salt returned to the ground) using salt mass-balance formulas run in code. |
| 💧 **4. Advise** | In the worker's language: a **blending ratio** (mix well water with desalinated water) for each crop, so the RO unit runs less and makes less brine; a **safe-range alert** for livestock drinking water (the final decision stays with the owner); and **where the brine should go** — a lined evaporation pond, or irrigating **salt-tolerant forage (halophytes)**. |
| 📊 **5. Report** | The farm owner receives a weekly **Arabic summary** of the farm's Salt Print and how it changed. |
| 🗺️ **6. Map** | An anonymised **Liwa Salt Map** dashboard shows where brine is concentrating, farm area by farm area — built for the Environment Agency and local authorities. |
| 🌴 **7. Reward** | Farms with a low Salt Print earn an **"Aquifer-Friendly Farm"** badge that can appear on their shop in our community-track app *Hala Dhafra*, so visitors can choose to buy from them. Protecting the water becomes good for business. |

## 3. Why it is new

Existing tools give general farming advice or study brine in research farms. **None of them measures a farm's salt footprint or turns it into a public, rewarded badge.** A full comparison of existing solutions will be added in `docs/`.

## 4. What the MVP includes

| Works for real ✅ | Simulated in the MVP 🧪 |
|---|---|
| Chat bot (WhatsApp/Telegram) that accepts photos and voice notes | Payment / subscription |
| AI reading of numbers from photos, with user confirmation | Official integration with EAD / ADAFSA systems |
| Salt Print calculator and blending-ratio calculator | Live sensor (IoT) readings — the MVP uses photos instead |
| Multilingual replies + Arabic weekly owner report | "Aquifer-Friendly Farm" badge shown in Hala Dhafra (mock-up link) |
| Liwa Salt Map dashboard (anonymised) | |

## 5. Tech stack (planned)

- **Bot:** Telegram Bot API / WhatsApp (via automation platform)
- **AI:** vision + language model for reading photos, voice-to-text, translation and plain-language advice
- **Backend & data:** web app + hosted database (farms, readings, Salt Print history)
- **Map dashboard:** web map of anonymised farm areas
- **Calculations:** deterministic formulas in code (not left to the AI)

> The AI reads, translates and explains. **The numbers are always calculated by code** and confirmed by the user.

## 6. Proof & evidence

Everything we collect will go into an `evidence/` folder:

- Pre-test and post-test surveys with real farm users
- Screen recordings of real users (with written consent, names removed)
- Metrics logged automatically by the app

## 7. Partnership

Local partner(s) in Al Dhafra and proof of contact will be kept in a `partnership/` folder.

## 8. Sustainability

- **Free for farms** at the basic level; revenue from a premium owner dashboard and from the badge listing in Hala Dhafra.
- **Value for government:** a farm-level salt map that doesn't exist today — a clear reason for an agency to adopt and run the platform after the hackathon.
- Operated by MK Impact during the pilot, with the goal of handing it to (or partnering with) a government or research entity.

## 9. Safety & privacy

- Livestock and crop water advice is **advisory only**; the farm owner makes the final decision.
- Personal data is collected **only with consent**. Names and exact farm locations are **removed** before anything is shared or submitted.
- The public map shows **areas, not individual farms**.

## 10. Timeline

| Date (2026) | Milestone |
|---|---|
| 5 Dec | Check-in 1 — team, track, problem |
| 10 Dec | Check-in 2 — plan and first work |
| 15 Dec | Working core tested with at least 2 real users |
| 19 Dec | Final submission — MVP, demo video (≤3 min), deck (≤8 slides), evidence |

## 11. AI tools used

Claude (Anthropic), Codex and ChatGPT (OpenAI), and Gemini (Google) — a full list with what each was used for will be added in `docs/`.

## 12. Team — MK Impact

- **Moaz Ibrahim**
- **Karim Bahgat**

*Innovate for a Better Tomorrow.*

## License

Open source under the [MIT License](LICENSE).
