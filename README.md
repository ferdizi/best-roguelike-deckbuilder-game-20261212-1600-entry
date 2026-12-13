# Ashen Deck — Roguelike Descent

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ferdizi/best-roguelike-deckbuilder-game-20261212-1600-entry/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ferdizi/best-roguelike-deckbuilder-game-20261212-1600-entry/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A bright ember-dawn roguelike deckbuilder that runs in the browser with
no build step and no network: climb a branching map of burning rooms, fight
turn-based card battles against enemies whose intents are telegraphed a
turn ahead, draft a new card after every victory, gather relics, rest at
campfires, trade at the ash market, and kill the Ashen King at the top.
Death ends the run; the mountain keeps your cards.

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server -d game 8080
# then open http://localhost:8080
```

Click a card to play it (click an enemy to aim targeted cards when
several stand), keys `1`–`9` play cards, `E` or Space ends the turn,
Esc cancels targeting. Each turn you draw 5 cards and spend 3 Energy.
Block soaks damage and fades at the start of your turn; Burn ticks,
Vulnerable amplifies, Weak blunts.

## What is inside

- 33 cards: attacks, skills and powers across three rarities, with
  upgrades, Exhaust and Ethereal keywords
- 9 enemy types with distinct intent patterns, an elite Knight of
  Cinders, and the Ashen King, who enrages below half health
- A seeded branching map: battles, elites, campfires, shops, events,
  and the throne room that ends the run
- 8 relics shown in a readable side panel, a gold economy, card
  removal, three difficulty tiers
- A combo counter tracks cards played each turn; rarity frames glow
  silver for uncommon and gold for rare; elites wear a crown banner
- A code-drawn burning-mountain backdrop, layered SVG figures with
  ground shadows, slash and damage-number hit effects, and
  synthesized WebAudio sound; no external assets
- Oversized, explicitly labelled UI (DECK, YOUR HAND, ENERGY, enemy
  INTENT pills, MAP legend, RELICS panel) in a warm high-contrast
  palette that stays readable at a glance, even shrunk small

## Layout

`game/js/` splits the game by job: `card-library.js` and
`enemy-library.js` hold the content as data, `combat-engine.js` runs
turns and statuses, `map-generator.js` deals the climb,
`reward-draft.js` pays out rooms, `renderer.js` draws every screen,
`audio-synth.js` makes the noise, and `main.js` conducts input.
`main.ts` at the root hands the game in: it copies `game/` and
`screenshots/` to `/output` and writes the dossier.
