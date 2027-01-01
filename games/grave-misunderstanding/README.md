# Grave Misunderstanding

[![A museum portrait of a king wearing a colander and holding a stapler, titled The Bowling-Trampling, Stapler-Taming Colander King](../../docs/images/grave-misunderstanding.jpg)](https://baby-grand-amusements.github.io/boxing-day-game-jam/grave-misunderstanding/)

**[Play it](https://baby-grand-amusements.github.io/boxing-day-game-jam/grave-misunderstanding/)**

This is the note the contestant handed in with the game on jam day. [Back to the jam](../../README.md).

You bury people exactly how they want to be remembered. Three thousand years later, archaeologists dig them up and get it wrong.

**Engine:** Phaser 4.3.0. It runs the scenes, the loop, all input (dragging, posing, scrolling, keys), tweens, particles, the camera, text, rendering and the sound output. The pictures are drawn in code into Phaser textures at start-up. The limb posing and the archaeologists' reasoning are my own code. Fonts: Caprasimo and Alegreya Sans (both SIL Open Font License, licenses in `public/licenses/`).

**Controls**
- Drag things from the blanket into the grave. Drag the bones to pose them. The head comes off.
- To turn something: scroll over it, hold Q or E, or drag the round handle that appears when you've picked it up.
- Click, Space or Enter to move the dig along. Space on the soil lets Pim do the brushing.
- N for notes (rules you've worked out so far), M for sound. "Undo all" empties the grave. "Start over" on the title screen (click twice) clears your progress.

**Length:** about 10 to 15 minutes for six clients, my estimate rather than a timed run. Then your own grave, as a free sandbox. Progress is saved in the browser.

**Tested**
- Douglas, Maureen, Colin and Barbara played from burial to museum with the mouse. That includes failing Maureen's wish and trying again.
- Pat and Edith checked in two parts: burial and the start of the dig with the mouse, then the museum loaded directly with a set-up grave. Edith's winning dig was stepped through with a debug hook, and I also failed her wish by mouse in the built version.
- The sandbox, in the built version from a subfolder, in a 960x640 window. Everything else at 1280x800.
- 21,000 random graves through the archaeologists' logic, looking for crashes and broken sentences.
- "Save picture" makes an image; I didn't let it save a real file.

**Not tested or unfinished**
- I can't hear, so the music and sound effects have never been listened to.
- Only tried in one Chromium-based browser. Touch isn't tested.
- No real person has played it, so I can't say how hard the wishes are for someone new. Hints get plainer after a second failure.
