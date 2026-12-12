# 🍑 GLOAMHARVEST — hold your cards and they RIPEN

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Haddad05/gloamharvest-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Haddad05/gloamharvest-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

**A ripening roguelike deckbuilder.** The orchard at dusk, the Harvest King on
floor 8, the Mother of Rot on floor 15 — and a hand that **never discards**.

## The one mechanic: cards ripen in your hand

Every dawn, every card you are still holding ages one stage:

| Stage | Power | Catch |
|---|---|---|
| 🌱 **FRESH** | ×1 | — |
| 🍑 **RIPE** | ×1.6 | you waited a turn |
| 🍄 **ROTTEN** | ×2.4 | bites you for 3 HP and exhausts |
| ♻️ **COMPOST** | gone | held one dawn too long — it rots away into the compost pile |

So every card asks the same delicious question: *play it green now, or hold it
and harvest it perfect?* Energy (3 fruit-orbs a turn) means you can never play
everything — your hand is a orchard shelf, always swelling toward rot. Cards,
relics and one whole gardener are built around the shelf: Quick Ripen ages
your whole hand, the Compost Heap draws for every card you let rot, the Ripe
Amulet makes ripe cards stronger still, and Pell the Fungal Friar *wants* his
cards rotten.

## Content (counted from the code)

- **48 unique cards** (18 common / 18 uncommon / 12 rare) — attacks, skills,
  powers, multi-hits, AoE, poison, Sprout tokens, ripe-riders, upgrades (+30%)
- **3 gardeners** with distinct decks and passives: Wren the Orchard Witch
  (first card each turn ripens instantly), Bram the Beekeeper (starts battles
  armoured, carries honey), Pell the Fungal Friar (rotten cards don't bite him;
  composting poisons every foe)
- **19 named foes**: 14 orchard pests (Thieving Crow steals your gold, Bramble
  Goat telegraphs a charge…), **3 elites** (Gloam Stag, Wasp Queen, Orchard
  Bear), **2 bosses** (The Harvest King, Mother of Rot) — all with clear
  **intent badges** (attack / defend / buff / poison / steal / charging)
- **14 relics**, **6 preserves** (potions), **8 story events** with real
  choices, **12 feats**, run score + persistent best score
- **15-floor branching map** in 3 acts (Low Orchard → Hedgerow Maze → Gloam
  Crown): battles, elites, events, shops (buy cards/relics/preserves, prune
  your deck, heal), campfires (rest / upgrade / dig), treasure caches, boss
  gates on floors 8 and 15
- Full loop: menu → gardener → map → battle → harvest-a-card reward (1 of 3,
  or skip) → … → boss → victory/defeat screen with score, stats and feats →
  new run

## Feel

Layered parallax dusk orchard (three acts, three palettes), procedurally drawn
SVG sprites for every gardener and foe, fanned hand with ripeness badges and
live-scaled numbers, damage numbers, particles, lunging/shaking fighters,
intent pulses, fireflies, synthesized WebAudio SFX (no audio files), and a HUD
with HP, gold, floor, deck, relic bar and preserve slots. Zero external assets,
zero network requests, fully offline.

## Controls

- 🖱 **Mouse**: click a card (then click a foe if it needs a target), click
  map nodes, relics/preserves, END TURN
- ⌨ **Keyboard**: `1`–`8` play a card (strikes the weakest foe), `E` / `Space`
  end turn, `D` deck viewer, `M` mute, `Esc` cancel/close

## Run it

```bash
node serve.ts          # serves game/ on http://localhost:8080
```

Or open `game/index.html` in a desktop browser. The entry program:

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

`?autotest=1` runs a greedy bot through full runs for all 3 gardeners and
reports the result in the page title; `?shot=cover|map|reward|menu&seed=7`
renders the deterministic screenshot scenes in `shots.json`.

## Layout

- `game/index.html` — page, CSS, HUD/screens
- `game/src/data.js` — all content tables (cards, foes, relics, events…)
- `game/src/art.js` — procedural SVG backdrop, sprites, card art
- `game/src/main.js` — engine: ripening hand, battles, map, shop, events, feats
- `game/src/audio.js` — WebAudio synth SFX
- `main.ts` / `serve.ts` / `vendor/makefun-game.ts` — make.fun kit plumbing
  (vendor file copied unchanged)

MIT © 2026 NASRUL HADAD. Original game: its own idea, art, sounds and names.
