# The remake: what comes when

The old game (`drift-game/`) stays live and playable until this one is better. Same story, places and look; new code.
One piece at a time: each is played through, checked and published before the next begins.

| # | Piece | What is in it | State |
|---|---|---|---|
| 1 | Berth Row, the opening | waking, clothes, Hob and the rent, the row, the lift | done, being tried |
| 2 | Berth Row, the rest | the shove, Vos and Sill, the patcher, the trade, the sweeper, the cough, the row coming home | |
| 3 | The lift and the Well | the ride with no loading screen, the main hall, shops, crowd | |
| 4 | The bar | the poker table (from `claude/kesh-poker`), the man with the package | |
| 5 | The docks | the walk to the ship with your companion beside you, the flight, the ambush | |
| 6 | Your ship and adrift | repairs, the spacewalk | |
| 7 | Stealth and fighting | guards, sight and noise, cover, guns; tuned with bots as before | |
| 8 | Menus, gear, skills, saves | the suit menu, items, builds, maps | |

## What sem asked for, and where it lands
- No gaps, nothing floating, hands on what they hold: `tools/check.js`, `tools/people.js check` (every piece).
- Doors that open and close, no loading screens between areas: piece 3 on.
- A companion who walks beside you and never jumps ahead: piece 5.
- A real card game you can follow: piece 4.
- The lift ride: you can move, no frame drops: piece 3.

## Reused from the old game
Story, lines, names and lore (the world bible), colours and shapes, sound recipes, the poker rules, difficulty numbers.
Not reused: the drawing, the way places are built, bodies and poses.

## Open
- Memory made per frame is about 28 KB (aim 20). Frame time on a real graphics card is not measured.
- `sceneKnock` (knocking on other doors) is not made.
