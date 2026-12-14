[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/thegliffy/makefun-tactics-game/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/thegliffy/makefun-tactics-game/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

# Foxbridge Skirmish

A turn-based tactics game for [make.fun](https://make.fun)'s
*best turn-based tactics game* bounty. Plain static files: open
`game/index.html` in a desktop browser (or `node serve.ts` and visit
`http://localhost:8080`) and play with mouse and keyboard. No build step,
no libraries, no network requests.

## The skirmish

**The Watch** — Knight, Archer, Mage, Cleric — must route a **Goblin raid**
(×2 Brute, ×2 Slinger, War Wolf, Hobgoblin Warlord) at a river crossing with
two bridges.

- **Grid tactics**: 12×8 board, movement costs (forest costs 2), enemies block
  the way, friends can be passed through.
- **Terrain that matters**: forest gives +2 defence and −15 % hit on its
  occupants; hills give +1 defence and +10 % aim and +1 range to shooters;
  the river blocks, the bridges decide where you fight.
- **Turn order bar**: units act on a speed-weighted initiative each round —
  the War Wolf strikes early, the Warlord late.
- **Move + attack per unit**, with a damage preview (hit %, damage after
  terrain, crit %) on hover before you commit.
- **Abilities**: Knight *Brace* (−3 damage until his next turn), Mage *pierce*
  (bolts ignore cover), Cleric *Mend 7* on any friend in range.
- **Win** by wiping the raid; **lose** by wiping the Watch. A match runs a
  few minutes.
- **Seeded**: every match takes a seed (`?seed=20261213`), so boards and
  coin-flips are reproducible; `R` rerolls a fresh seed.

## Controls

| Input | Action |
| --- | --- |
| Click unit / arrows + Enter | select |
| Click blue tile | move there |
| Click red-ringed enemy | attack (preview shows odds) |
| Space / End Turn | end the unit's turn |
| B | Brace · H | Heal (Cleric) |
| Tab | inspect next unit · Esc | cancel |
| M | mute · R | new seed |

## Layout

- `game/` — the entry: `index.html`, `src/*.js` (seventeen small modules),
  `assets/` (two painted images: a banner and a crest).
- `screenshots/` — four real renders of the game's own code, taken headless;
  `1-cover.png` is the cover (mid-battle, round 5).
- `shots.json` — the query each screenshot was captured with.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` (`MAKEFUN_OUTPUT_DIR` outside the grader) and writes
  `dossier.json`.

## Reproducing a screenshot scene

```
chromium --headless=new --no-sandbox --window-size=1280,760 \
  --screenshot=1-cover.png 'game/index.html?shot=cover&seed=20261213'
```

Scenes: `title`, `select`, `cover`, `strike`, `victory` — each plays the real
rules forward under the game's own AI and freezes the frame.

MIT licensed. Built by thegliffy, December 2026.
