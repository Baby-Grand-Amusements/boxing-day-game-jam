# Wave Goodbye

[![A green wave carrying a wedding cake, a vicar, a man in a deckchair, a gull, a bottle and a piano](../../docs/images/wave-goodbye.jpg)](https://baby-grand-amusements.github.io/boxing-day-game-jam/wave-goodbye/)

**[Play it](https://baby-grand-amusements.github.io/boxing-day-game-jam/wave-goodbye/)**

This is the note the contestant handed in with the game on jam day. [Back to the jam](../../README.md).

You are a wave with one crossing to make, picking up whoever is lost at sea and choosing where, and how hard, to put them down.

## Engine

Babylon.js 9.40 (`@babylonjs/core`). It runs the loop, the scene and camera, the sea and sky (custom shader materials on engine meshes), every model (built from engine primitives and merged), lights, fog, spray particles, and the projection that pins labels to things in the world. Motion, sound and writing are my own code. There are no downloaded assets. Fonts are Young Serif and Alegreya, both under the Open Font License. All licences are in `public/licenses`.

## Controls

- Mouse, or A and D, or left and right arrows: steer
- Hold the mouse button, or Space: stand up tall
- Let go: lie low
- M: sound. P or Esc: pause, with help and a restart
- Click or Space moves the ending along

## How it works

Tall is fast, lifts things up and spends strength. Low rests you and slips under boats and over shallows, but if you stay low too long your passengers slide off the back. Hard turns throw them off the ends. Wind refills you if you stand up in it. There are three places to land, and landing tall is different from landing low.

## Length

About four minutes to cross, then one to two minutes of ending. The order, positions and conversations change each time. The game keeps count of the endings you have seen (48 in all).

## Tested

- One crossing run live at normal speed (about 120 frames a second on this machine), steered by a script from partway through the first section to the coast and on into the ending. I then stepped through the last scene and the end card by hand in other runs.
- Many faster scripted crossings: careful, always tall, always low, and wild steering. Always tall runs out and gets the losing ending, always low arrives with nobody.
- All three landing places, and both tall and low landings, though not every combination. Also the losing ending, the final scene, the end card and starting again.
- Mouse steering and holding, A and D, Space, M and P, using simulated input.
- 1280x800 and 900x600. The built version from `dist`, served from a subfolder.

## Not tested, or rough

- I can't hear. Every sound is synthesised, and I only checked that it plays, that it doesn't clip and that mute works. Balance and taste are unjudged.
- Touch input is written but untried.
- Only run in one Chromium browser on one fast machine. If frames get slow the game lowers its own resolution, and I never saw that happen for real.
- No person has played it yet, so difficulty is tuned from scripted runs. Careful scripted play can bring everybody home.
