# Kestrel Drift

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/SatriaDivo/kestrel-drift/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard)

A three-sector space survey game, entered in the make.fun bounty
[best-space-exploration-game-20261204-1200](https://make.fun/bounty/best-space-exploration-game-20261204-1200).

Fly a survey drone through dead rock and old wreckage. Hold station over a site, press `E`,
and the site's discovery goes into the log and its data into your total. Air is the clock:
when it runs out the run ends, whatever you were about to log.

## How it plays

| key | action |
|---|---|
| `W` `A` `S` `D` / arrows | rotate and thrust |
| `Shift` | boost, burns fuel faster |
| `E` | scan the nearest site in range |
| `R` | restart the run |

Three sectors, 7 / 9 / 11 sites, each deeper than the last. Sites are not equal: a thermal
vent refills fuel, a crystal garden costs you fuel, a derelict hull dents the hull, a mass
grave pays the most data and hurts the most. So the route you pick is the game. Rocks drift
with real collision — hit one hard and the hull pays.

## Structure

| file | job |
|---|---|
| `game/index.html` | the page: canvas, HUD panels, title card, controls |
| `game/src/state.js` | the world model: sectors, seeded site and rock layout, ship state |
| `game/src/render.js` | the canvas: parallax starfield, jagged rocks, site glow, ship, compass, minimap |
| `game/src/hud.js` | every DOM write: fuel and hull bars, the discovery log, the end banner |
| `game/src/main.js` | the run: input, flight physics, scanning, sector advance, the frame loop |
| `main.ts` | the handler: copies `game/` and `screenshots/` to `/output`, writes `dossier.json` |

No dependencies, no build step, no network request. Every sector layout is generated from a
fixed seed, so the same seed always plays the same map.

## Run it locally

```sh
node serve.ts            # then open http://localhost:8080
```

MIT licensed, see LICENSE.
