# Samurai Rank

A single-player samurai idle RPG that runs in the browser. Create a samurai, climb 35 stages of auto-battle duels, defeat five warlords, and become Shogun. You have one life per run, but the Honor you earn carries over.

**Play it: https://prisinisim.github.io/Samurai-Rank/**

![A duel in Samurai Rank](docs/screenshot.png)

## How it plays

- **Pick your fights.** Most stages offer a choice of Easy, Fair or Hard rival, each with different rewards, strengths and weaknesses. Every seventh stage is a warlord boss.
- **One life.** Lose a duel and the run ends. Closing the game mid-duel counts as fleeing, which is also a defeat.
- **Boons from the gods.** Every level-up offers a choice of boons from seven gods. Gods you already follow show up more often, and holding the right pair of boons lets one of eight legendary boons appear in your choices.
- **Legendary start.** Begin a run with up to three legendary boons already in hand. Each one makes every foe 20% stronger.
- **Chests and gear.** Five chest tiers drop weapons, armour, helmets and charms in six rarities, from Common to Mythic. Bosses drop a free chest.
- **The forge.** Forge an item to strengthen it for good, or reforge it to reroll its stats and abilities and keep the version you prefer.
- **The dojo.** Train for gold by tapping, then hire students who earn it for you, including while you are away (up to two hours).
- **On the road.** Ambushes and road events turn up between duels: a wandering monk, a hidden hot spring, a dice game, a travelling merchant and more.
- **Scouts and bribes.** Pay scouts to find three different rivals, bribe a rival's attendant so he starts the duel with 30% less health, or pay ambushers to let you pass.
- **Retainers.** Hire up to two followers per run and train them with gold: a body double, warrior monk, squire, spearman, servant or shinobi, each helping in a different way.
- **Honor and ascension.** Every run earns Honor to spend on permanent upgrades in the Hall of Legacy, and temple offerings turn gold into Honor mid-run. Beating the game unlocks ascension levels, each adding a new handicap, up to seven.

## Classes

| Class | Strengths |
| --- | --- |
| Ronin | Attack and critical hits |
| Bushi | Health and defense |
| Merchant | Gold and dojo income |

## Running it locally

There is nothing to install or build, but the game needs to be served rather than opened from disk:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

Progress is saved in the browser's local storage, so it stays on the device and browser you played on.

## Files

- `index.html` is the page. It loads the styles from `css/` and the scripts from `js/`.
- `js/` holds the game code, split by system. `CLAUDE.md` has the full map.
- `assets/` holds the pictures.
- `classic.html` is the earlier version of the game, kept for reference.
- `godot/` is a Godot browser build of the game, served at https://prisinisim.github.io/Samurai-Rank/godot/.

## Credits

Samurai sprite art: ByteBox.
