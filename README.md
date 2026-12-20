# Feed Pandu

A counting game for young children. Pandu asks for 1 to 5 bananas, the child drags them to his mouth, then presses Done.

- **Play:** https://feed-pandu.web.app (on a phone, turn it sideways)
- **Test logins:** two parent accounts, sent with the submission
- **AI chat history:** [key parts of the chats](https://claude.ai/artifact/8BLBafbP8g74kzFAXGw64a)
- **Built with:** Phaser 3, Vite, and Firebase login, database and hosting on the free plan

## Decisions where I didn't take the AI's first suggestion

- **The child presses Done.** The AI suggested ending the round at the right number. I added a Done button, because a child who would have given four never learns that four was wrong. `src/scenes/GameScene.js` (`checkAnswer`), commit `5f135e3`. [Chat, 19 Dec, 19:01](https://claude.ai/artifact/8BLBafbP8g74kzFAXGw64a#done).
- **Say exactly what was wrong.** The AI only said "Let's count again!". Now Pandu says how many he wanted and got, and a card shows both, so the child learns if they were too high or too low. `src/ui/widgets.js` (`countCard`), commit `70ce843`. [Chat, 19 Dec, 19:01](https://claude.ai/artifact/8BLBafbP8g74kzFAXGw64a#feedback).
- **Pandu walks.** The AI had him bounce on the spot between scenes. I asked for a real walk, because he is meant to be going somewhere. `src/scenes/GameScene.js` (`walk`), commit `b476f78`. [Chat, 20 Dec, 16:03](https://claude.ai/artifact/8BLBafbP8g74kzFAXGw64a#walk).
- **Full screen on phones.** The AI only asked players to turn the phone sideways. On my Samsung the browser bar stayed and made the game small, so I asked for full screen, on phones only. `src/ui/fullscreen.js`, commit `2c17c78`. [Chat, 20 Dec, 16:31](https://claude.ai/artifact/8BLBafbP8g74kzFAXGw64a#full-screen).

## Known issues

- **Blurry buttons and text (fixed in `70ce843`):** to see it, run commit `8e4af82` on a large or high-resolution screen and look at the menu buttons. The game was drawn at 1280x720 and stretched.

## Known limitations

- **No password reset:** press Parent Login, then Accept. There is no "forgot password" link.
- **No full screen on iPhone:** open the game in Safari on an iPhone and press Parent Login. Safari there doesn't offer full screen to web pages, so its bars stay.

## With 2 more days, in this order

1. Richer bamboo and backgrounds: research the forests pandas live in, and add more to make the game prettier for children
2. Test with children
3. A report for parents, when they log in again, of the numbers their child got wrong
4. Password reset
5. More than one child per parent

## Time spent

- About 1 hour 35 minutes so far. Sessions are in `TIME.md`.

## Run it

- `npm install`, copy `.env.example` to `.env`, fill it in, then `npm run dev`. `npm test` runs the tests.
- To try logins safely (needs Java): `npx firebase-tools@14 emulators:start --project demo-feed-pandu --only auth,firestore`, then `npm run dev -- --mode emulator`.

## Credits

- Art: Google Gemini. Voice: ElevenLabs (elevenlabs.io). Font: Baloo 2 (SIL Open Font License).
