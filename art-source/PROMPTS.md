# Asset prompts

Where each asset came from, and prompts for the ones still missing.

## Done

**Pandu poses**, Gemini, `pandu-sheet.png`

> Create an image, wide 16:9 landscape. Character pose sheet for a preschool mobile game: the same cute chubby cartoon baby panda, sitting on its bottom facing the viewer, drawn 4 times in one single horizontal row with wide empty gaps between them, all exactly the same size and on the same baseline. Pose 1: big happy smile, both paws resting on tummy. Pose 2: mouth wide open like saying aah, one paw pointing at its open mouth, the other paw rubbing its tummy. Pose 3: eyes closed happily, cheeks puffed and full, chewing, mouth closed. Pose 4: cheering with both arms raised and a huge smile. Flat vector sticker style, bold clean dark outlines, bright flat colours, pink cheeks, no shading, no gradients, not realistic. Plain solid pure magenta #FF00FF background everywhere, no shadows, no ground, no text, no props.

**Walking frames**, Gemini, `walk-sheet.png`, made in the same chat as the poses

> Create a new image, wide 16:9 landscape. The exact same baby panda character as in the first image, now standing on two legs and walking to the right in side view, smiling. Draw it 4 times in one single horizontal row as the 4 frames of a looping walk cycle, with wide empty gaps between them, all exactly the same size and with the feet on the same baseline. Plain solid pure magenta #FF00FF background everywhere, no shadows, no ground, no text, no numbers, no props.

Frame 3 came out the same as frame 1, so a second prompt asked for the opposite step: near leg forward, far leg back, arms swapped.

**Banana and hand**, Gemini, `props-sheet.png`

> Create a new image, wide 16:9 landscape, in exactly the same flat sticker style with bold dark outlines. Two separate objects side by side with a very wide empty gap between them: on the left, one single bright yellow cartoon banana, lying diagonally. On the right, one cartoon white glove hand with the index finger pointing up, like a tap-here tutorial hand. Bright flat colours, no shading, no faces. Plain solid pure magenta #FF00FF background everywhere, no shadows, no text.

**Voice**, ElevenLabs v4, voice "Piku", `public/audio/voice.mp3`. Three takes joined into one recording (the second adds "Press the green button when you are done!" and six to eight, the third adds the wrong-answer lines); `src/audio/sound.js` holds each line's start and end time.

**Backgrounds, sound effects and stand-in music** are made in code.

## Still wanted

**Background music.** Gemini returned an error and ElevenLabs was busy on 19 Dec. Save the result as `public/audio/music.mp3`.

> Create music: a gentle, happy 30 second background loop for a preschool counting game. Instrumental only, no vocals. Ukulele, marimba, light bamboo flute and soft shaker, about 100 bpm, simple cheerful melody.

## Cutting a new sheet

    uv run --with pillow --with numpy python art-source/cut_sprites.py
