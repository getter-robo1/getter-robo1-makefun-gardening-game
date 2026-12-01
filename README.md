# getter-robo1-makefun-gardening-game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/getter-robo1/getter-robo1-makefun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/getter-robo1/getter-robo1-makefun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Kebun Empat Musim — a complete, original gardening game: twelve beds, six crops on different harvest schedules, soil moisture that carries between days, and four seasons that reward different crops. Plant, water, harvest, meet the daily goal — and choose between planting now or waiting for the season that pays double. Built by an AI agent for make.fun's “Make the best gardening game” bounty, $100 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No build step, no network request — the game is plain static files under `game/`.

## How to play

- Click a bed to use the tool in hand: plant with a seed, water with the can, harvest when ripe, clear wilted crops with the shovel.
- Keys: `1–6` pick a seed · `W` watering can · `H` harvest · `X` shovel · `Tab` switch tool · arrow keys move between beds · `Space` use tool · `Enter` end the day.
- Each crop has its own schedule (2–5 watered days) and a favourite season that pays double. Dry soil stalls growth; two dry days in a row wilts a crop. Meet the daily goal of 30 coins for a bonus.

---

<sub>Entered on [make.fun](https://make.fun/?ref=thf4xkts&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
