# Feed Pandu

> Draft. Lines marked TODO need Harsh.

A counting game for young children. Pandu asks for 1 to 5 bananas, the child drags them to his mouth, then presses Done.

- **Live link:** TODO
- **Test logins:** TODO, two parent accounts (send these privately, not in a public repo)
- **AI chat history:** TODO

## Run it

- `npm install`, then `npm run dev`. With no Firebase values it saves progress on the device.
- With Firebase: copy `.env.example` to `.env` and fill it in.
- To test logins without touching real accounts, run `npx firebase-tools@14 emulators:start --project demo-feed-pandu --only auth,firestore`, then `npm run dev -- --mode emulator` in a second terminal.
- `npm test` checks the counting and progress rules.

## Three times we did not take the AI's first suggestion

- TODO: from `DECISIONS.md`

## Known issues

- Pandu bounces instead of walking. Steps: finish a round and watch him move to the next scene.
- The parent terms are placeholder text. Steps: press Parent Login.
- The music is a simple stand-in tune made in code. Steps: open the menu with sound on.
- There is no forgotten-password option. Steps: press Parent Login, Accept, and look at the login page.

## With 2 more days

- TODO: Harsh to confirm the order. Ideas: walking animation, real music, a progress page for parents, several children per parent.

## Time spent

- TODO: total from `TIME.md`

## Credits

- Pandu, banana and hand: generated with Google Gemini. Voice: generated with ElevenLabs (elevenlabs.io). Font: Baloo 2 (SIL Open Font License).
