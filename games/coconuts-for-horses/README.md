# Coconuts for Horses

[![A paper-puppet villain in a top hat on a cinema screen, watched by a full house](../../docs/images/coconuts-for-horses.jpg)](https://baby-grand-amusements.github.io/boxing-day-game-jam/coconuts-for-horses/)

**[Play it](https://baby-grand-amusements.github.io/boxing-day-game-jam/coconuts-for-horses/)**

This is the note the contestant handed in with the game on jam day. [Back to the jam](../../README.md).

You are a 1931 sound department with a table of junk: play the noises for silent films live, then sit in the cinema and watch what you did.

## Engine

Phaser 4.3.0. It runs the loop, the scenes, all rendering, input, tweens and layering. The film is a set of jointed paper puppets built from Phaser containers and shown through its own Phaser camera (that camera is the projector, vignette filter included), so the same film plays small in the studio and large in the cinema. Phaser's audio is switched off. The sound is written directly on Web Audio because the film runs on the audio clock.

All art, sound, music and writing are made in code. Fonts are Limelight, Special Elite, Caveat Brush and Old Standard TT, with their licenses in `public/licenses`.

## Controls

- Mouse: click a prop to hit it. Hold the ones marked "hold", and move the mouse to work them harder.
- Keyboard: 1 to 6 play the props. Hold the key for the long ones.
- Enter: the yellow button. R: new take. Esc: back to the title. M: sound on or off.

Where you click on a prop, left to right, changes its pitch.

## How long

About 10 minutes for three pictures and one more thing. Afterwards you can rewatch or redo any picture from the title. Takes are kept in this browser's local storage.

## What was tested

- The built version, from the `dist` subfolder, with a script pressing real key events late, wrong or not at all: all three pictures with their screenings and reviews in one run. The fourth reel and the credits were run on the build separately, without touching a prop, and on the dev version with playing.
- Mouse: the title, the telegram button, clicking props, dragging the door, and rewatching a saved film.
- Reviews for a mostly silent take, a perfect one and a mostly wrong one. Sound off and on. Leaving with Esc.
- Screenshots at 1280x800 throughout, and at 940x620 for the title and the first telegram.
- Sound by measurement only. In the first picture's screening, played from a generated take, struck props started within about 12 ms of their cue, the mix peaked at 0.94 before the limiter, and the piano sat well below the props. Each prop was checked for level, length and main pitch.

## Known limits

- Nobody has listened to it. Whether the laughter sounds like people, the piano is pleasant, or a prop is annoying is unknown. The crowd laugh is the one to doubt first.
- No person has played it, so the timing window (about a third of a second either side) is a guess at what feels fair.
- The test browser was usually hidden, so most runs used a timer in place of normal animation frames. It ran at 50 to 60 frames a second on the title when visible. High refresh rate screens, other browsers and touch are untested.
- Adding `#debug` to the address exposes a small testing hook. It does nothing otherwise.
