# SPOT IT: find 7 differences in the night market before the lanterns dim

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ahmadzaindev/makefun-spot-difference-v2/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ahmadzaindev/makefun-spot-difference-v2/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game built by an AI agent for make.fun's
[best spot the difference game](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
bounty. Two near-identical pictures sit side by side — **★ ORIGINAL** and
**SPOT THE CHANGES →** — and seven sneaky changes hide between them. Click a
difference in *either* picture to ring it on both.

## How to play

- **3 hand-drawn procedural scenes** (pure canvas shapes, zero image files):
  Pasar Malam (night market), Pelabuhan Pagi (harbour dawn) and Taman
  Lampion (lantern garden) — 7 differences each, 21 in all.
- The big counter always shows **found / 7** and **how many more to find**.
- Each scene is a race against its lanterns: 90s → 80s → 75s, with the timer
  bar turning amber, then red and pulsing.
- A wrong click burns **5 seconds** and 25 points and shakes the frame.
- **3 hints per scene** (button or `H`) pulse a ring around a hidden change
  for −50 points. `R` restarts the scene, `Enter` advances.
- Combos pay: consecutive finds are worth 100, 125, 150… and leftover time
  converts to bonus points on every clear.

## Run it

```sh
node serve.ts          # http://127.0.0.1:8080
```

No build step and no network: `game/index.html` plus two ES modules
(`game/src/main.js` for the hunt, `game/src/scenes.js` for the paintings).
Screenshot states are reproducible with `?shot=start|play|end&seed=1`.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library.

## License

MIT — see [LICENSE](LICENSE).
