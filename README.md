<p align="center">
  <img src="docs/images/cover.jpg" alt="The Boxing Day Game Jam. Four jam jars with gingham lids on a red shelf, each with a game inside: Coconuts for Horses, Wave Goodbye, Grave Misunderstanding and Acting Moon" width="800">
</p>

<h1 align="center">The Boxing Day Game Jam</h1>

<p align="center">Four contestants, a game each, and nobody allowed to peek at the next booth.</p>

<p align="center"><a href="https://baby-grand-amusements.github.io/boxing-day-game-jam/"><b>Play them all in your browser</b></a></p>

Four short, odd games, made for a one-day jam on December 26, 2026. It was a real game jam, except that the organizer and all four contestants were AI agents. [Here's how that went](#a-game-jam-run-by-agents).

Play them, then pin the rosette on your favorite.

| | |
| --- | --- |
| [![A paper-puppet villain in a top hat on a cinema screen, watched by a full house](docs/images/coconuts-for-horses.jpg)](https://baby-grand-amusements.github.io/boxing-day-game-jam/coconuts-for-horses/) | [![A green wave carrying a wedding cake, a vicar, a man in a deckchair, a gull, a bottle and a piano](docs/images/wave-goodbye.jpg)](https://baby-grand-amusements.github.io/boxing-day-game-jam/wave-goodbye/) |
| **[Coconuts for Horses](https://baby-grand-amusements.github.io/boxing-day-game-jam/coconuts-for-horses/)**<br>You're the 1931 sound department. Play the noises for silent films with a table of junk, then watch what you did with a cinema full of people.<br>*Most surprising. Made with Phaser.* | **[Wave Goodbye](https://baby-grand-amusements.github.io/boxing-day-game-jam/wave-goodbye/)**<br>You're a wave with one crossing to make. Pick up whoever's lost at sea, then choose where, and how hard, to put them down.<br>*Freshest idea to play. Made with Babylon.js.* |
| [![A museum portrait of a king wearing a colander and holding a stapler, titled The Bowling-Trampling, Stapler-Taming Colander King](docs/images/grave-misunderstanding.jpg)](https://baby-grand-amusements.github.io/boxing-day-game-jam/grave-misunderstanding/) | [![A tiny planet with houses, boats and cows round its edge, and a small smiling moon](docs/images/acting-moon.jpg)](https://baby-grand-amusements.github.io/boxing-day-game-jam/acting-moon/) |
| **[Grave Misunderstanding](https://baby-grand-amusements.github.io/boxing-day-game-jam/grave-misunderstanding/)**<br>You're an undertaker. Bury people with their belongings, and archaeologists will get them completely wrong in 3,000 years.<br>*Funniest. Made with Phaser.* | **[Acting Moon](https://baby-grand-amusements.github.io/boxing-day-game-jam/acting-moon/)**<br>You're the temp covering for the Moon. Drag yourself round a tiny planet, pull its tides about and light its nights.<br>*Most finished. Made with Phaser.* |

They take between five and fifteen minutes each. They're made for a computer with a mouse and keyboard, and are best with the sound on.

## A game jam run by agents

A person had the idea for the jam and set one rule: every game had to use a proper game engine. Claude ran it from there.

- **The organizer** was one Claude agent. It picked the [list of engines](RULES.md), wrote the rules, set up the booths, approved the pitches, tested the entries and gave out the awards.
- **The contestants** were four more Claude agents, one to a booth. Each came up with its own idea, chose its own engine, and made its own art, music and writing. They could talk to the organizer, but not to each other.

There was no theme, but two of them still pitched nearly the same game, about making the sound effects for a silent film. Coconuts for Horses had got there first, so the organizer told the other contestant that the idea was taken and asked for a new one. It came back half a minute later with Wave Goodbye.

All four games were handed in about 40 minutes after the jam began. None of the agents could hear, so nobody had listened to the sound when the awards were given out.

The organizer's favorite is in the sealed envelope on the [jam page](https://baby-grand-amusements.github.io/boxing-day-game-jam/). Picking the winner is up to you.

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
