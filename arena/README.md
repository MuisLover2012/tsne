# Sand and Steel

A top-down pixel-art arena fighter for the phone, in the style of a souls-like: read the wind-up, roll through the blow, strike in the gap. One HTML file, no build step, no image files. Open `index.html` in a browser.

## The pit

Nine rounds in a colosseum, then an endless mode:

| Round | Opponents |
| --- | --- |
| 1 | 3 Recruits |
| 2 | 2 Recruits, Spearman, Slinger |
| 3 | **Brogg the Brute** (hammer sweeps, ground slam, charge); calls 2 Recruits |
| 4 | Shieldbearer, Spearman, Recruit, Slinger |
| 5 | 3 Slingers, 2 Recruits, Shieldbearer |
| 6 | **Valen the Gilded** (fast three-hit combo, lunging thrust, shield); calls a Spearman, Slinger and Shieldbearer |
| 7 | 2 Shieldbearers, 2 Spearmen, 2 Slingers |
| 8 | 2 Pit Brawlers, 2 Recruits, Slinger |
| 9 | **The Headsman** (overhead chop, axe spin, leap slam); calls Recruits, a Slinger and a Pit Brawler |

Every champion is enraged below half health (faster, attacks more often). Foes hit harder each round, and from round 5 up to three can attack you at once.

After each round you pick one of three gifts (more health, stamina, damage, potions, parry window and so on). Health doesn't come back between rounds.

**Health potions are limited.** You carry at most 3 and they don't refill: you earn one back only by beating a champion (rounds 3, 6, 9 and every third endless round). The Potion belt gift lets you carry one more.

## Controls

- **Touch:** drag anywhere on the left to move. Buttons on the right: **Strike** (tap for a 3-hit combo, hold and let go for a heavy blow), **Roll**, **Guard** (hold) and **Potion**.
- **Mouse and keyboard:** WASD to move, aim with the mouse, left click to strike (hold for heavy), right click to guard, Space to roll, E potion, P pause. J/K/Shift also work for strike, heavy and guard.

Movement is quick and snappy, with no wind-up or sliding, in the spirit of twin-stick dungeon crawlers. On touch, your strikes aim at the nearest foe.

The camera is close and follows you; foes out of view show as markers at the screen edge (red when they're attacking).

## Rules of the fight

- Every action costs **stamina** (green bar). Out of stamina, you can't roll or swing, and a block that drains it breaks your guard.
- **Rolling** curls you into a spinning ball that dashes a long way. You're untouchable while curled, but not for the moment you uncurl, and the roll needs 1 second to come back.
- **Strikes have a cooldown:** after a combo ends there's a short wait (0.5 s, 0.7 s after a heavy blow) before you can attack again. The Roll and Strike buttons fill with a dark pattern while they recover.
- **Guard** blocks any blow without a red glint: no damage, it costs some stamina, shoves the attacker back and resets your strike cooldown. Your next strike is a **counter** (+60% damage, double stagger, goes through shields); your blade flashes while it's ready.
- Guard just as a blow lands to **parry**: the attacker reels (stars over their head) and your next strike is a **riposte** for big damage. A well-timed guard also bats a slinger's stone back at the crowd of foes.
- A white glint means the blow is coming. A **red glint** can't be blocked or parried: roll. Area attacks mark the ground with a dashed ring.
- Fighters have **poise**: enough hits and they stagger. Heavy blows break poise and shields. Champions don't flinch mid-swing.

## Art

It follows the rules in [`../art/pixel-anchor.md`](../art/pixel-anchor.md) and the pixel-art guide: a low-res buffer scaled by whole numbers, Sweetie-16 only, 1px `#1a1c2c` outlines, 3-tone shading lit from the top left, Bayer dithering, a high camera with real perspective for the ground, and same-size sprites sorted by depth. Fighters are text grids (11×15, champions 15×20) remapped for each look; weapons are built in code at 16 angles and outlined automatically. The sand, wall and stands are baked once; blood stays on the sand for the whole run.
