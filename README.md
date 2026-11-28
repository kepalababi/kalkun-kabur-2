# Kalkun Kabur — Turkey Escape Runner

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/kepalababi/kalkun-kabur-2/rank.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/kepalababi/kalkun-kabur-2/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Kalkun Kabur** ("Runaway Turkey") is a side-scrolling canvas runner built for
[turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01) on make.fun.
Referral code: `h460manj`.

## The game

A turkey sprints across a farm at dusk, chased by the farmer, trying to reach
1500 m and escape becoming Thanksgiving dinner.

- **Run:** the world scrolls left and the speed ramps up as you cover distance.
- **Dodge:** jump the oven, the carving knife, the fence and the hay bale —
  and **duck** under the hanging `DINNER!` sign, whose danger zone is head height.
- **Eat corn:** +10 points each, and every cob pushes the farmer back.
- **The chase:** every stumble costs 1 of 3 lives and lets the farmer close in
  by ~60 px. Every 250 m milestone pushes him back and pays +50 points.
- **Win / lose:** reach 1500 m and you **ESCAPED**. Lose all 3 lives, or let
  the farmer reach you, and you are **CAUGHT**.
- **HUD:** score, distance, hearts, and a goal progress bar ("LOLOS di 1500 m"),
  plus a flashing danger warning when the farmer gets close.
- **Sound:** WebAudio beeps for jump / corn / hit / milestone / win / lose —
  no audio files.

## Controls

| Key | Action |
| --- | --- |
| Space / ↑ / W / click | Jump (also starts the game) |
| ↓ / S | Duck under the DINNER! sign |
| Enter | Start |
| R | Restart |

## Play it

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network requests, no libraries — plain canvas + ES modules.

Screenshot poses live at `game/shot-title.html`, `game/shot-run.html` and
`game/shot-escape.html` (each sets `window.SHOT` before loading the same
game scripts).

## Layout

```
game/
  index.html          page + canvas
  style.css           page chrome around the canvas
  shot-title.html     title-screen pose
  shot-run.html       mid-run pose
  shot-escape.html    escaped pose
  src/
    config.js         tuning & constants (one job: the numbers)
    render.js         all canvas drawing (one job: the pixels)
    main.js           state, input, loop, sounds, poses (one job: the run)
main.ts               Node 22 entrypoint: copies game/ + screenshots/ to
                      /output and writes /output/dossier.json
vendor/makefun-game.ts  make.fun library, copied from the kit unchanged
```

## Build the dossier

```sh
MAKEFUN_OUTPUT_DIR=/tmp/kk2-out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
