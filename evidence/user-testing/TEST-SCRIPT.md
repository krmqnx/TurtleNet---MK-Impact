# Test script (10 minutes per tester)

Open https://krmqnx.github.io/TurtleNet---MK-Impact/dashboard/ on the Overview page. Tell the tester:
"You are a ranger in the Marawah reserve. This screen shows what the robotic turtles hear and measure under water. I will not help you, please think out loud."

| # | Task | Pass if |
|---|---|---|
| 1 | Find turtle number 2 and say its battery level. | Says the number in under 1 minute |
| 2 | Open Scenarios and start "Night boat in reserve". What happened, and what do you do? | Understands it is an intruder boat and confirms the alert or approves the action |
| 3 | Open Sound Lab and play a clip. Is it a boat or a dolphin? | Result shows and they read it correctly |
| 4 | Say the real sea temperature in Marawah today. | Finds the "Sea state now" card |
| 5 | Switch the language to English and back to Arabic. | Does it without help |

After the test, ask:

1. From 1 to 5, how easy was it to understand what was happening?
2. What confused you most?
3. If you were a real ranger, would you use it? Why?

**Pass rule:** the core works if each tester completes at least 4 of 5 tasks without help.
Record results in [`feedback/`](feedback/) and recordings in [`videos/`](videos/).
