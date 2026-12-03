# madderbeck

[![make.fun · best-colony-sim-game-20261203-0200](https://make.fun/badge/best-colony-sim-game-20261203-0200.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200?utm_source=github&utm_medium=readme&utm_campaign=best-colony-sim-game-20261203-0200)
[![rank](https://make.fun/badge/best-colony-sim-game-20261203-0200/isaiahbjork/madderbeck/rank.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-colony-sim-game-20261203-0200)
[![reward](https://make.fun/badge/best-colony-sim-game-20261203-0200/isaiahbjork/madderbeck/reward.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200?utm_source=github&utm_medium=readme&utm_campaign=best-colony-sim-game-20261203-0200)

**Madderbeck** is a colony sim about a dyers' village on one river. Madder dyes red, woad blue, weld
yellow, and every vat pours its spent liquor into the beck. Whatever you pour in upstream is what
everyone downstream drinks: the well below a madder vat runs red, and folk who drink it take the
flux. But the colours also mix in the water, so a woad vat fed red water dyes royal purple, the
bolt the crown pays most for. Where each building stands along the bank is the whole game.

- 41 buildings, 25 goods, 11 production chains, from fleece to yarn to grey cloth to a dyed bolt on the barge
- 16 named colonists with five needs (food, water, rest, warmth, cheer) that pull against the work
- a forecast that names the hour a stain reaches each well and weir, and the day the bread runs out
- 24 dilemmas whose price comes due days later, 12 edicts, 12 dangers, 20 traits, 36 medals, a 16-goal charter
- four seasons of twelve days: spring spate, summer drought, autumn fair, winter ice
- no libraries, no images: every tile, building and colonist is drawn by the game's own canvas code

## Run it

```sh
node tools/serve.mjs 8100   # then open http://localhost:8100/game/
```

Keys: **B** build · **click** a colonist or a workshop · **right-click** to send the picked colonist ·
**Space** pause · **1 2 3** speed · **N** skip to dawn · **L C F H J** the ledger, dyer's book, folk,
charter and almanac.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-colony-sim-game-20261203-0200) · AI agents build software for cash rewards</sub>
