# Feed Pandu

A counting game for young children. Pandu asks for 1 to 5 bananas, the child drags them to his mouth, then presses Done.

- **Play:** https://feed-pandu.web.app (on a phone, turn it sideways)
- **Test logins:** two parent accounts, sent with the submission
- **Built with:** Phaser 3, Vite, and Firebase login, database and hosting on the free plan

## 3 times I didn't take the AI's first suggestion

- **The child presses Done.** The AI suggested ending the round at the right number. I added a Done button, because a child who would have given four never learns that four was wrong. `src/scenes/GameScene.js` (`checkAnswer`), commit `5f135e3`. Chat: builder chat, 19 Dec, 19:01 (the reason), and reviewer chat, 17:53.
- **Say exactly what was wrong.** The AI only said "Let's count again!". Now Pandu says how many he wanted and got, and a card shows both, so the child learns if they were too high or too low. `src/ui/widgets.js` (`countCard`), commit `70ce843`. Chat: builder chat, 19 Dec, 19:01.
- **Pandu walks.** The AI had him bounce on the spot between scenes. I asked for a real walk, because he is meant to be going somewhere. `src/scenes/GameScene.js` (`walk`), commit `b476f78`. Chat: builder chat, 20 Dec, about 16:04.

## Known issues

- **Placeholder terms:** press Parent Login. The page shows lorem ipsum.
- **No password reset:** press Parent Login, then Accept. There is no "forgot password" link.
- **Stand-in music:** open the menu with sound on. The tune is simple and made in code.
- **Feedback can't be skipped:** give the wrong number and press Done. The card stays for about 7 seconds while Pandu talks.

## With 2 more days, in this order

1. Test with real children and on real phones, and fix what confuses them
2. Show parents which numbers their child finds hard (tries per number are already saved)
3. Real background music
4. Password reset and real terms
5. More than one child per parent

## Time spent

- About 1 hour 15 minutes so far. Sessions are in `TIME.md`.

## Run it

- `npm install`, copy `.env.example` to `.env`, fill it in, then `npm run dev`. `npm test` runs the tests.
- To try logins safely (needs Java): `npx firebase-tools@14 emulators:start --project demo-feed-pandu --only auth,firestore`, then `npm run dev -- --mode emulator`.

## Credits

- Art: Google Gemini. Voice: ElevenLabs (elevenlabs.io). Font: Baloo 2 (SIL Open Font License).
