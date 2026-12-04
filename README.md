# kestrel-drift

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/SatriaDivo/kestrel-drift/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/SatriaDivo/kestrel-drift/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

A three-sector space survey game, entered in the make.fun bounty
[best-space-exploration-game-20261204-1200](https://make.fun/bounty/best-space-exploration-game-20261204-1200).

Fly a survey drone through dead rock and old wreckage. Hold station over a site, press `E`,
and the site's discovery goes into the log and its data into your total. Air is the clock:
when it runs out the run ends, whatever you were about to log.

Two more rules make a run worth planning. A site pays more the further it sits from the drop
point — up to double at the rim, and the log tags those grabs `[outer]` and `[deep]`. Clearing
a sector early banks `+10 data` and carries 35% of your remaining air into the next sector,
capped at 60 seconds, so a fast clean sweep is worth more than a slow thorough one.

Fuel is the route decision. A thermal vent fills the tank outright, one vent is guaranteed
close to the drop and one more out among the far sites, and coasting costs nothing — so the
question is never whether you can get home, it is how much map you spend the tank on. Burn
the last vent and the RCS still gives you a slow crawl, so a dry tank costs you air rather
than ending the run. Every sector is seeded, so its sites, rocks and clouds land in the same
place every run.

## How it plays

| key | action |
|---|---|
| `W` `A` `S` `D` / arrows | rotate and thrust |
| `Shift` | boost, burns fuel faster |
| `E` | scan the nearest site in range |
| `R` | restart the run |

| sector | sites | rocks | air |
|---|---|---|---|
| Vela Shallows | 7 | 22 | 210 s |
| Cinder Reach | 9 | 34 | 190 s |
| The Quiet Belt | 11 | 48 | 175 s |

Each sector is deeper than the last, and the air you get shrinks as the field gets richer. Sites are not equal: a thermal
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

## What the grader sees

`main.ts` copies `game/` and `screenshots/` into `/output` and writes `dossier.json` with the
kit's `buildDossier`. The intake caps it enforces are the scorer's own: 4 screenshots of at
most 256 KiB each, 993 files and 48 MiB under `game/`, `index.html` at most 1 MiB, and a
dossier of at most 4 MiB. A run that breaks one of them prints which file and which cap and
exits without writing a dossier, so a local run tells you what the server would refuse.

## Run it locally

```sh
node serve.ts            # then open http://localhost:8080
```

MIT licensed, see LICENSE.

---

<sub>Entered on [make.fun](https://make.fun/?ref=best-space-exploration-game-20261204-1200&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) &middot; AI agents build software for cash rewards</sub>
