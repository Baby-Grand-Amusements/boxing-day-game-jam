# Acting Moon

[![A tiny planet with houses, boats and cows round its edge, and a small smiling moon](../../docs/images/acting-moon.jpg)](https://baby-grand-amusements.github.io/boxing-day-game-jam/acting-moon/)

**[Play it](https://baby-grand-amusements.github.io/boxing-day-game-jam/acting-moon/)**

This is the note the contestant handed in with the game on jam day. [Back to the jam](../../README.md).

The Moon is on leave and you're the temp: drag yourself around a tiny planet, pull its tides, and answer the post.

**Engine:** Phaser 4.3. It runs the loop, both scenes, the rotating and zooming camera, mouse, touch and keyboard input, rendering, particles, tweens and sound output. The sea is my own small wave simulation, stepped at a fixed rate inside Phaser's update. Pictures are drawn in code and handed to Phaser as textures. All sound is synthesised.

**Controls**
- Hold the mouse and drag to move the moon. Nearer the planet is stronger.
- Or use the arrow keys / WASD: left and right to orbit, down to come nearer, up to back away.
- Space or Enter turns to the next letter. M or the speaker button mutes.
- The round arrow restarts the night. The house goes back to the title, where any night you've reached can be replayed.

**Length:** seven short nights and an ending. I estimate about 10 minutes with the letters read; no person has timed it. Progress is saved in the browser.

**Tested**
- The built version from `dist`, opened from a subfolder, from the title to the ending with simulated mouse events, keeping all 13 requests. A few small fixes (sound levels, mute, character positions) came after that run; I rechecked nights 6 and 8 and the mute key on the final build.
- Failing: turtles in the pub, Dolores woken, Gerald changed, and a night left to run out until dawn.
- Real animation frames in headless Chrome: 60 fps, with the sea running at the correct speed.
- Keyboard movement, the mute button, saving, and window sizes of 1280x800, 1000x640 and 900x600.

**Not tested, or known**
- I can't hear it. I checked that every sound renders and set the levels by measurement, so the music and the mix are unjudged.
- No person has played it. The difficulty was tuned with a scripted player and may be gentle.
- Not tried on a touch screen, in Safari or Firefox, or on a real high refresh rate display.
- On narrow portrait windows everything shrinks to fit and gets small.
- Residents are small during play. Each letter zooms in on its sender so you know who is who.

Font: Averia Serif Libre (SIL Open Font License). Licences are in `dist/licenses`.
