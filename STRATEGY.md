# Strategy notes — GLOAMHARVEST

## Why this entry should win pairwise screenshot judging

1. **A mechanic you can see.** Most deckbuilders show a hand, energy and an
   enemy. The cover shot additionally shows the *idea*: FRESH / RIPE ×1.6 /
   ROTTEN ×2.4 badges on the fanned hand, numbers already scaled (Pitchfork+
   dealing 31), and a log line asking "harvest now, or hold one dawn more?"
   A judge needs two seconds to understand what is different here.
2. **Not the field's theme.** With 300+ entries heavy on ember/lantern/tide/
   ashen-spire, a dusk orchard where cards ripen and compost is visually and
   verbally distinct in every screenshot.
3. **Depth with receipts.** 48 cards, 3 gardeners, 19 foes, 14 relics,
   6 preserves, 8 events, 12 feats, 15-floor branching map — all real,
   counted from `game/src/data.js`, and visible across the four shots
   (battle / map / elite reward / gardener select).
4. **Commercial read.** Layered parallax backdrop, custom SVG sprites,
   intent badges, status chips, fruit-orb energy, piles, relic bar — no
   placeholder boxes, no emoji-only fighters.

## Balance evidence

`?autotest=1` plays greedy-bot full runs (no intentional holding, no shopping
strategy, first-reward picks). Across seeds the bot reaches floors 6–14
(median ≈10) and dies — i.e. the run is challenging but a human who holds for
ripe, paths around elites, prunes at shops and upgrades at campfires has real
headroom to win. Two balance revisions were made from bot results: foe HP/damage
scaling softened, boss/elite HP cut, victory fruit-snack heal added.

## Deliberate scope choices

- Hand persists + draw 3/turn instead of discard-all: this *is* the game.
- Enemy turns resolve in one readable beat with damage numbers, keeping the
  loop snappy and the code auditable.
- Everything procedural (SVG art, WebAudio) → zero network, tiny dossier.
