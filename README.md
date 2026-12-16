<h1 align="center">侍 Samurai Rank</h1>

<p align="center">
  A single-player samurai idle RPG for the browser.<br>
  Climb 35 stages, defeat five warlords, and become Shogun. You have one life.
</p>

<p align="center">
  <a href="https://prisinisim.github.io/Samurai-Rank/"><b>▶ Play in your browser</b></a>
</p>

<p align="center">
  <img src="docs/create.png" width="24%" alt="Creating a samurai">
  <img src="docs/kago.png" width="24%" alt="Choosing a legendary kago">
  <img src="docs/quest.png" width="24%" alt="Choosing an opponent">
  <img src="docs/duel.png" width="24%" alt="A duel">
</p>

## About

Samurai Rank is a roguelite idle game. Each run you create a samurai, pick your duels, collect blessings from the gods, and gear up from treasure chests on the way to the Shogun. Fall once and the run is over, but the Honor you earned stays and makes every later samurai stronger.

It runs entirely in the browser, on desktop and phones, with nothing to install and no account. Progress is saved on your device.

## Features

### The climb

- **35 stages and five warlords.** Every seventh stage is a boss with their own look, title and dialogue.
- **Pick your fights.** Most stages offer an Easy, Fair and Hard rival, each with their own rewards, strengths and weaknesses. Scouts will find you three others for a price.
- **One life.** Lose a duel and the run ends. You may rest once between battles to recover health.
- **Rivals change as you climb.** Foot soldiers and archers give way to banner captains, tengu and kitsune.
- **On the road.** Ambushes and nine road events turn up between duels, among them a wandering monk, a hidden hot spring, a dice game and a travelling merchant.

### Kago: blessings of the gods

- **32 kago (加護) from 11 gods.** Every level-up offers a choice, and gods you already follow appear more often.
- **13 legendary kago**, each unlocked by holding the right pair of blessings.
- **A legendary start.** Every run begins with a choice of one legendary kago from three.

| God | Domain | God | Domain |
| --- | --- | --- | --- |
| Hachiman | War | Inari | Fortune |
| Raijin | Thunder | Magatsuhi | Poison |
| Fujin | Wind | Suijin | Water |
| Susanoo | Storm | Kagutsuchi | Fire |
| Amaterasu | Sun | Oyamatsumi | Earth |
| Tsukuyomi | Moon | | |

### Gear

- **Four slots:** weapon, armour, helmet and charm, in six rarities from Common to Mythic.
- **Five chest tiers,** Bronze to Dragon, opened on slot-machine reels. Buy one, or 5, 10 or 25 at a time. Each warlord leaves a chest behind.
- **The forge.** Forge an item to strengthen it for good, or reforge it to reroll its stats and abilities.

### Between duels

- **The dojo.** Train for gold by tapping, then hire five kinds of students who earn it for you, including while you are away (up to two hours).
- **Retainers.** Hire up to two of six followers per run and train them: a body double, warrior monk, squire, spearman, servant or shinobi.
- **The temple.** Offerings turn gold into Honor mid-run.
- **Bribes.** When ambushed, weaken the leader before the fight or pay the ambushers to let you pass.

### Legacy

- **Honor** is earned every run and spent on five permanent upgrades in the Hall of Legacy.
- **Seven ascension levels** unlock after beating the game, each adding a new handicap.
- **Earned luxuries.** Mantles, helmet crests, back swords, armour finishes, a sun halo and a spirit aura unlock through levels and ascensions.

### Your samurai

- **Three classes** (below), and a live preview as you choose armour colours, headgear, masks, hair, facial hair and makeup.
- **Original music and sound effects**, each with its own switch in the in-game menu.

| Class | Strengths |
| --- | --- |
| **Ronin** | +20% attack, +1 attack per level, +5% critical chance |
| **Bushi** | +30% health, +20% defense, +8% attack, +4 health per level |
| **Merchant** | +50% gold, +25% dojo income, +15% health, +12% attack, +10% defense |

## Versions

The game has been built three times. All three are playable.

| Version | Play | Source | Notes |
| --- | --- | --- | --- |
| **Godot** (main) | [prisinisim.github.io/Samurai-Rank](https://prisinisim.github.io/Samurai-Rank/) | [`godot-src/`](godot-src/) | The current game. All new work happens here. |
| JavaScript | [/web.html](https://prisinisim.github.io/Samurai-Rank/web.html) | [`web.html`](web.html), [`js/`](js/), [`css/`](css/) | The earlier browser version. |
| Classic | [/classic.html](https://prisinisim.github.io/Samurai-Rank/classic.html) | [`classic.html`](classic.html) | The original single-file game, kept for reference. |

Each version keeps its own save, so progress does not carry between them.

## Development

### Run the site locally

No install or build step is needed, but the pages must be served rather than opened from disk:

```
python3 -m http.server 8000
```

Then open http://localhost:8000 for the Godot build, or http://localhost:8000/web.html for the JavaScript version.

### Work on the Godot game

1. Install [Godot 4.5](https://godotengine.org/download) (the standard version, not .NET).
2. Unpack the character art and generate the sounds, neither of which is stored in the repo as loose files (the second needs `numpy`):
   ```
   python3 tools/pack_art.py godot
   python3 tools/make_sounds.py
   ```
3. Open `godot-src/project.godot` in Godot and press **F5** to play.
4. To publish, export with the **Web** preset and replace the files in `godot/`.

[`godot-src/GUIDE.md`](godot-src/GUIDE.md) covers exporting, publishing and the screen test in full.

### Work on the JavaScript version

The code is plain scripts with no framework and no dependencies. [`CLAUDE.md`](CLAUDE.md) maps every file and explains the load-order rules.

## Project layout

```
index.html      Forwards visitors to the Godot build
godot/          Exported Godot browser build (generated, do not edit by hand)
godot-src/      Godot 4.5 project
  scripts/        Game data, rules, screens, rendering, audio
  scenes/         The main scene
  shaders/        Samurai recolouring shader
  tests/          Screen test that plays through the game
web.html        JavaScript version
js/             JavaScript game code, split by system
css/            JavaScript version styles
assets/         Pictures, icons and the packed character art
classic.html    Original single-file version
tools/          Scripts for packing art, fonts and generating sound
docs/           Screenshots
```

## Built with

- [Godot 4.5](https://godotengine.org/) and GDScript, exported to WebAssembly
- Plain HTML, CSS and JavaScript for the earlier versions
- Hosted on GitHub Pages from the `main` branch

## Credits

Samurai Rank is a game by Prisinisim.

- **Samurai character art:** "Samurai Character" by [ByteBox](https://bytebox.itch.io/samurai-character)
- **Yokai art:** "Free Yokai Pixel Art Character Sprites" and "Free Samurai Pixel Art Sprite Sheets" by [CraftPix.net](https://craftpix.net/)
- **Fonts:** Noto Serif and Shippori Mincho, under the SIL Open Font License 1.1
- **Music and sound effects:** generated for this game by `tools/make_sounds.py`
- **Battle scene, shrine stone, chest rays, wave pattern, lantern and pagodas:** made for Samurai Rank
- **Engine:** [Godot Engine](https://godotengine.org), under the MIT licence

Full details and licence terms are in [`godot-src/ART_CREDITS.md`](godot-src/ART_CREDITS.md), and the in-game menu has the full credits and the engine licence. The ByteBox and CraftPix art may be used in the game but not redistributed on its own, which is why it ships packed.
