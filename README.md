# Arunika Ember GP

An original Indonesian archipelago career racing game for desktop Chrome: 12 sorties across 6 circuits, 5 hand-built machine silhouettes, 7 named rivals, 27 workshop parts, and 21 feats, rendered in Three.js with weather, drifting, boost, slipstream, rubber-banded AI, minimaps, results, and persistent progression.

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/verrysimatupang99/makefun-racing-12022010/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/verrysimatupang99/makefun-racing-12022010/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

## Run locally

Serve the static files with any local HTTP server, for example:

```sh
python3 -m http.server 8891 --directory game
```

Then open `http://127.0.0.1:8891/` in desktop Chrome. Keyboard: arrows or WASD to steer/accelerate/brake, Space to drift, Shift or E for ember boost, R to restart, Esc to return to the title.

## Hand-in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` into the output directory and writes `dossier.json` with the unchanged make.fun dossier library.
