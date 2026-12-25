# The remake: what comes when

The old game (`drift-game/`) stays live and playable until this one is better. Same story, places and look; new code.
One piece at a time: each is played through, checked and published before the next begins.

| # | Piece | What is in it | State |
|---|---|---|---|
| 1 | Berth Row | waking, clothes, Hob and the rent, the row and its people, the lift | playable; the shove, the trade, the patcher, the sweeper to come |
| 2 | The lift and the Well | the ride you can walk in, the main hall, shops, crowd | hall playable; shops to come |
| 3 | The bar | the poker table, the man with the package | playable by itself; to be joined to the Well |
| 4 | Fighting for every playstyle | dodges, guns that are ways of moving, foes with readable shots | first two guns and foes; four guns to come |
| 5 | Stealth | sight and noise, steam, grabbing, running silent | steam hides you; the rest to come |
| 6 | The skill tree | from weak to wildly able, each playstyle its own way; every skill gives something new to do | to come (js/24-skills.js, FIGHT.md) |
| 7 | Consequences | haggling, bribes, blackmail, pickpocketing, locks, witnesses, being wanted, being remembered | to come (js/26-minds.js) |
| 8 | The ship and space fights | flying, volleys, damage you see in the cabin | first fight playable; needs to be harder |
| 9 | The docks and the way out | the walk with your companion, the ambush, being adrift, repairs, the spacewalk | to come |
| 10 | Menus and gear | suit menu, items, map | to come |
| 11 | The big quests | the pawn vault, the crossing, the big ship grown, taken, the Gather, two great wrecks, her list, the last night (GRAND.md) | playable from end to end; not played by hand yet, not measured on a real graphics card |

## What sem asked for, and where it lands
- No gaps, nothing floating, hands on what they hold: `tools/check.js`, `tools/people.js check` (every piece).
- Doors that open and close, no loading screens between areas: done for Berth Row to the Well.
- A companion who walks beside you and never jumps ahead: piece 9.
- A real card game you can follow: playable.
- The lift ride: you can move, no frame drops: done; not yet measured on a real graphics card.

## Reused from the old game
Story, lines, names and lore (the world bible), colours and shapes, sound recipes, the poker rules, difficulty numbers.
Not reused: the drawing, the way places are built, bodies and poses.

## Open
- Memory made per frame is about 28 KB (aim 20). Frame time on a real graphics card is not measured.
- `sceneKnock` (knocking on other doors) is not made.
- The remake is at https://claude.ai/artifact/5BrH1LPzVC48221UqsC6xj (slug 21e85c17-471d-4848-b205-4dd8987270ec).
