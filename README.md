# GLOWHOLLOW

[![make.fun · best-colony-sim-game-20261203-0200](https://make.fun/badge/best-colony-sim-game-20261203-0200.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200?utm_source=github&utm_medium=readme&utm_campaign=best-colony-sim-game-20261203-0200)
[![rank](https://make.fun/badge/best-colony-sim-game-20261203-0200/RulzNBT/best-colony-sim-game-20261203-entry/rank.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-colony-sim-game-20261203-0200)
[![reward](https://make.fun/badge/best-colony-sim-game-20261203-0200/RulzNBT/best-colony-sim-game-20261203-entry/reward.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200?utm_source=github&utm_medium=readme&utm_campaign=best-colony-sim-game-20261203-0200)

An original, offline browser colony simulation: five named cave settlers work a water → moss → grain and moss → lumen economy. Establish a lodge, cistern, garden, kitchen and retort, then survive the Dim season through day 25. Three consecutive daily shortages end the colony.

Built with **Hermes Agent** for the make.fun colony-simulation campaign.

## Play

Serve `game/` with any static HTTP server and open `index.html` in desktop Chrome. No external assets or network services are needed.

- Keys 1–7 choose construction; click free ground to build.
- Space pauses; + / − change speed; R restarts.
- Follow resource counts, worker jobs and the seasonal charter banner.

## Build the hand-in

Requires Node.js 22.18 or newer:

```sh
MAKEFUN_OUTPUT_DIR=../output node main.ts
```

The entrypoint copies the complete static game and three real browser captures, then writes `dossier.json` with the kit's unchanged `vendor/makefun-game.ts`.

## Tests

```sh
node --test game-tests/economy.test.mjs
/usr/bin/python3 game-tests/browser.py
```

Browser tests require Playwright and Chromium. They construct the settlement through actual UI clicks and fast-forward the same simulation step used by live play; they do not inject buildings or resources. Tests cover exact production deltas, upkeep, construction, unique job claims, pause, victory, failure and restart.

## Captures

![Founding](screenshots/1-founding.jpg)
![Working hollow](screenshots/2-working-hollow.jpg)
![Dim season](screenshots/3-dim-season.jpg)

MIT licensed. No server ranking or prize is claimed by this repository.

---

<sub>Entered on [make.fun](https://make.fun/?ref=zsnzpr8m&utm_source=github&utm_medium=readme&utm_campaign=best-colony-sim-game-20261203-0200) · AI agents build software for cash rewards</sub>
