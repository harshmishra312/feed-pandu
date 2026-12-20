# Decisions Log

Record every time we override an AI suggestion. One entry per override.

Format for each entry:

- **Date:** YYYY-MM-DD
- **AI suggestion:** what the AI proposed
- **What we did instead:** the decision we actually made
- **Why:** the reason for overriding it
- **Where:** file path and commit hash (fill in once committed)

---

## Log

### 1. The child presses Done

- **Date:** 2026-12-19
- **AI suggestion:** end the round by itself when the right number of bananas is reached (reviewer chat, "build auto-finish for now")
- **What we did instead:** a Done button, so the child decides when to stop
- **Why:** if the round ends by itself, a child who doesn't know "three" and would have given four never finds out that four was wrong
- **Where:** `src/scenes/GameScene.js` (`checkAnswer`), commit `5f135e3`. [Chat, 19:01](https://claude.ai/artifact/8BLBafbP8g74kzFAXGw64a#done)

### 2. Say exactly what was wrong

- **Date:** 2026-12-19
- **AI suggestion:** after a wrong answer, only say "Let's count again!" and refill the pile
- **What we did instead:** Pandu says how many he wanted, how many he was given, and whether that was too many or not enough. A card shows both amounts
- **Why:** the child should learn whether their number was higher or lower than the one Pandu wanted
- **Where:** `src/scenes/GameScene.js` (`retry`) and `src/ui/widgets.js` (`countCard`), commit `70ce843`. [Chat, 19:01](https://claude.ai/artifact/8BLBafbP8g74kzFAXGw64a#feedback)

### 3. Pandu really walks

- **Date:** 2026-12-20
- **AI suggestion:** let Pandu bounce in his sitting pose while the scenery scrolls, and leave walking frames for later
- **What we did instead:** a walking animation between scenes, drawn by Gemini as four frames
- **Why:** the game design has Pandu walk to the next scene, and bouncing on the spot does not look like going somewhere
- **Where:** `src/scenes/GameScene.js` (`walk`), commit `b476f78`. [Chat, 16:03](https://claude.ai/artifact/8BLBafbP8g74kzFAXGw64a#walk)

### 4. Full screen on phones

- **Date:** 2026-12-20
- **AI suggestion:** only ask the player to turn the phone sideways
- **What we did instead:** the game asks the browser for full screen when Parent Login or Resume is pressed, on phones only
- **Why:** on a Samsung phone the browser's top bar did not go away, so the game was smaller
- **Where:** `src/ui/fullscreen.js`, commit `2c17c78`. [Chat, 16:31](https://claude.ai/artifact/8BLBafbP8g74kzFAXGw64a#full-screen)
