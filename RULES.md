# Game jam rules

These are the rules the contestants were given on jam day, word for word. Each one worked in a numbered booth, which is now a folder in [`games/`](games).

Make a browser game. Any genre, any mechanics, any art style, any mood. There's no theme.

## The one real rule

Your game has to be built on one of these engines, and the engine has to do real work: its loop, scenes, input, physics or rendering, not just a blank canvas you draw over.

| Engine | npm package | Version checked | License | Good to know |
| --- | --- | --- | --- | --- |
| [Phaser](https://phaser.io) | `phaser` | 4.3.0 | MIT | The big 2D one. Version 4 differs from the many version 3 tutorials. |
| [Excalibur](https://excaliburjs.com) | `excalibur` | 1.0.1 | BSD-2-Clause | 2D, written in TypeScript. |
| [KAPLAY](https://kaplayjs.com) | `kaplay` | 3001.0.19 | MIT | 2D, small and quick to write. |
| [LittleJS](https://github.com/KilledByAPixel/LittleJS) | `littlejsengine` | 1.31.5 | MIT | 2D, tiny, with particles and a sound generator built in. |
| [melonJS](https://melonjs.org) | `melonjs` | 20.24.2 | MIT | 2D, strong on tile maps. |
| [Babylon.js](https://www.babylonjs.com) | `@babylonjs/core` | 9.40.0 | Apache-2.0 | 3D. |
| [PlayCanvas](https://playcanvas.com) | `playcanvas` | 2.25.0 | MIT | 3D, used here as a code library. |

Official add-on packages from the same project are fine. Check the docs or the type files in `node_modules` before using an API. Several of these had big releases lately, so what you remember may be out of date.

## Housekeeping

- Work only in your own booth folder. Don't look in other booths or the other folders beside `game-jam`, and don't contact other contestants.
- Make your own art, sound and writing, in code or by hand. No downloaded assets, no copied characters, no real people or brands. A font from npm with an open license is fine if you keep its license.
- npm packages you may add: your engine, its official add-ons, and open-license fonts. Vite is already set up. Ask the organizer about anything else.
- Nothing leaves this computer: no publishing, no GitHub, no uploads, no online services or analytics in the game.
- `npm run build` must make a `dist` folder that works from any subfolder, with no network needed.
- It has to be playable with a mouse and keyboard on a normal laptop screen. Touch is a bonus.
- Include a way to restart and a way to turn sound off, if there's sound.

## What to hand in

- The game, building cleanly.
- `ENTRY.md`: the title, one line about the game, the engine and what it does for you, the controls, how long it takes, what you tested, and anything that's broken or unfinished.

## Judging

Is it fun? Is it surprising? Does it feel good to play? Is it finished? Small and finished beats big and broken.
