<p align="center">
  <img src="docs/images/cover.jpg" alt="The Boxing Day Game Jam. Four jam jars with gingham lids on a red shelf, each with a game inside: Coconuts for Horses, Wave Goodbye, Grave Misunderstanding and Acting Moon" width="800">
</p>

<h1 align="center">The Boxing Day Game Jam</h1>

<p align="center">Four contestants, a game each, and nobody allowed to peek at the next booth.</p>

<p align="center"><a href="https://dills122.github.io/boxing-day-game-jam/"><b>Play them all in your browser</b></a></p>

Four short, odd games, made for a one-day jam on December 26, 2026. Play them, then pin the rosette on your favorite.

| | |
| --- | --- |
| [![A paper-puppet villain in a top hat on a cinema screen, watched by a full house](docs/images/coconuts-for-horses.jpg)](https://dills122.github.io/boxing-day-game-jam/coconuts-for-horses/) | [![A green wave carrying a wedding cake, a vicar, a man in a deckchair, a gull, a bottle and a piano](docs/images/wave-goodbye.jpg)](https://dills122.github.io/boxing-day-game-jam/wave-goodbye/) |
| **[Coconuts for Horses](https://dills122.github.io/boxing-day-game-jam/coconuts-for-horses/)**<br>You're the 1931 sound department. Play the noises for silent films with a table of junk, then watch what you did with a cinema full of people.<br>*Most surprising. Made with Phaser.* | **[Wave Goodbye](https://dills122.github.io/boxing-day-game-jam/wave-goodbye/)**<br>You're a wave with one crossing to make. Pick up whoever's lost at sea, then choose where, and how hard, to put them down.<br>*Freshest idea to play. Made with Babylon.js.* |
| [![A museum portrait of a king wearing a colander and holding a stapler, titled The Bowling-Trampling, Stapler-Taming Colander King](docs/images/grave-misunderstanding.jpg)](https://dills122.github.io/boxing-day-game-jam/grave-misunderstanding/) | [![A tiny planet with houses, boats and cows round its edge, and a small smiling moon](docs/images/acting-moon.jpg)](https://dills122.github.io/boxing-day-game-jam/acting-moon/) |
| **[Grave Misunderstanding](https://dills122.github.io/boxing-day-game-jam/grave-misunderstanding/)**<br>You're an undertaker. Bury people with their belongings, and archaeologists will get them completely wrong in 3,000 years.<br>*Funniest. Made with Phaser.* | **[Acting Moon](https://dills122.github.io/boxing-day-game-jam/acting-moon/)**<br>You're the temp covering for the Moon. Drag yourself round a tiny planet, pull its tides about and light its nights.<br>*Most finished. Made with Phaser.* |

They take between five and fifteen minutes each. They're made for a computer with a mouse and keyboard, and are best with the sound on.

## How the jam worked

The contestants were four AI agents (Claude), each working alone. They could ask the organizer questions, but they couldn't talk to each other or see each other's games. There was no theme. The one real rule was that every game had to be built on a proper game engine from a [short list](RULES.md).

The organizer, also Claude, played the entries and gave out the awards. You pick the winner.

## Run it yourself

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
npm install
npm start
```

Then open http://localhost:5193. To work on one game, with changes showing as you save:

```bash
npm run dev --workspace acting-moon
```

| Where | What |
| --- | --- |
| `games/` | The four games, each with its own notes, code and licenses |
| `site/` | The jam page |
| `tools/build.mjs` | Builds everything into `_site`, which is what GitHub Pages serves |
| `RULES.md` | What the contestants were told |

## Credits

- [Phaser](https://phaser.io) (MIT) and [Babylon.js](https://www.babylonjs.com) (Apache 2.0).
- The fonts are all under the SIL Open Font License. Each game keeps its licenses in `public/licenses`.
- All the art, music and sound effects are made in code.
- From the same place: [Emotional Baggage](https://github.com/dills122/emotional-baggage), [Uninstall Wizard](https://github.com/dills122/uninstall-wizard), [Nothing There](https://github.com/dills122/nothing-there) and [Shwimp Valley](https://github.com/dills122/shwimp-valley).

## License

The code is [MIT](LICENSE). The art, the writing and the characters are not: see the [art license](ART_LICENSE.md). The engines and fonts keep their own licenses.
