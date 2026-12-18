# AI tools used

The hackathon asks every team to list the AI tools they used. We used AI as a helper; the idea, the design decisions and the testing are ours.

| Tool | What we used it for |
|---|---|
| Claude (Anthropic) | Help with code for the dashboard and sound classifier, finding and processing the open real data (OpenStreetMap, GEBCO, GBIF, Global Fishing Watch, Open-Meteo), writing and checking documents, research and analysis. Inside claude.ai the dashboard's agent planner and chat can call Claude; on the public site they run on built-in rules |
| ChatGPT (OpenAI) | Logo, turtle-pod concept images, the 6 agent avatars, the 13 alert snapshot illustrations (boat, oil, red tide, tether, animal, new species; labelled "AI-generated illustration" in the dashboard), and layout mock-ups that guided the final dashboard design |
| Luvvoice (AI text-to-speech) | The narration voice of the [demo video](https://youtu.be/sUqr9YB4o08) |
| AI text-to-speech (likely ElevenLabs) | The narration voice of the [final video](https://youtu.be/5wm_UKLNVGQ) |
| Google YAMNet (pretrained sound model, open source) | Offline test of a pretrained model on 100 real NOAA clips ([results](../evidence/sound-lab-real-test/pretrained-yamnet/)); not in the live dashboard yet |
| Meta AI | Design critique (for example, it questioned the camera on the pod, and we removed it) |

All AI output was reviewed and changed by the team. Numbers in our documents were checked against our physics calculations, which we sent to our school physics teacher for review (see `evidence/scientific-review/`).
