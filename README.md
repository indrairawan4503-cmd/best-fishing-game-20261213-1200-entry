# The Old Angler's Creek

[![Bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![Rank](https://make.fun/badge/best-fishing-game-20261213-1200/indrairawan4503-cmd/best-fishing-game-20261213-1200-entry/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![Reward](https://make.fun/badge/best-fishing-game-20261213-1200/indrairawan4503-cmd/best-fishing-game-20261213-1200-entry/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A week-long fishing trip down a hand-drawn creek. Seven days, seven spots —
Mossy Bend to the Grand Pool — one new spot and one rare-fish quest per day,
a catch journal, a tackle shop, and a weigh-in scale that shows every catch
landing with its weight.

## How to play

- **Cast:** move the mouse to aim, hold to charge the power meter, release
  to send the bobber arcing into the creek. Better rods cast farther.
- **Wait:** watch the bobber. Nibbles dip it; a real bite flashes `!` and
  plays a bright plip. Click inside the bite window to set the hook.
- **Fight:** hold the mouse (or Space) to reel. Keep the tension needle in
  the green zone — too much and the line snaps, too little and the fish
  runs away. A fish that tires in the green gives up sooner.
- **Weigh in:** every catch lands on the hanging scale with its species,
  weight and coin value. Quests pay a bonus.
- **Between days:** the ledger shows what the day was worth; spend the coins
  at Old Marla's tackle shop on rods, reels and bait.
- **Keys:** `J` journal · `S` shop · `M` sound on/off · `R` restart the week.

## What is in the game

- 9 hand-drawn fish species, each with its own shape, colours and pattern,
  from Creek Chub to the legendary Old Mossback.
- 7 creek spots with their own sky, water and fish, across a dawn-to-dusk
  sun for every day.
- Gear that changes the cast: 3 rods, 3 reels, 3 baits.
- A catch journal, a day-end ledger and a tackle shop, all drawn in the
  same sketchbook style as the creek.
- Sounds generated live with WebAudio — no audio files, no network.

## Running it

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome. For example:

```sh
cd game && python3 -m http.server 8080
```

Screenshots were taken with headless Chrome at 1280x800 from deterministic
`?shot=` scenes (`cover`, `fight`, `catch`, `shop`) with a fixed seed.

## License

MIT — see [LICENSE](LICENSE).
