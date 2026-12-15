# Lore notes: where the game and the lore differ

Context for later content work. The full lore summary is sem's doc "The Long Drift: Lore Summary"
(https://claude.ai/artifact/7D8EDcDMvJPoWu8Dw3MK1k); the full rules are in `../drift-fp/WORLD.md` and `LORE.md`.
Nothing here is scheduled: use it when quests, places and people are added (PLAN step 5 and "Later").

## Already fits
Credits (cr), shifts, rationing, the worn look, the Concord as a name (`Concord AR`), Mother Quay, Warden Dace, Pell.

## Clashes to fix when content work starts
- **The Unvoted are the enemy.** In the game the armed guards in the hall are "the Unvoted" (`js/13k-talk.js`,
  `js/13j-people.js`, `js/13f-duty.js`, README). In the lore the Unvoted are the poor people of seatless ships who
  live in the Warrens. Best fit for armed guards on a black-market deck: **Lantern Syndicate** enforcers ("polite
  until they aren't"), with the market at the edge of the Warrens and Dace explaining who the Unvoted really are.
- **Two Sables.** A guard is named Sable (`js/06-room.js`); in the lore Sable is the wright behind the Scratched
  Door. Rename the guard (e.g. Hask).
- **A planet below the spacewalk** (`js/17-eva.js`). Nobody in the fleet has seen a world; outside should be the
  fleet itself: other ships' lights, the Concord's arms, the Long Dark.
- **No place or story.** The game is "a training deck" with areas "West room", "Yard" (`MAP_AREAS`), and quests
  "Walk the deck", "Quiet the deck" (`QUEST_LOG` in `js/18b-menu.js`). The player isn't the courier; Halvard, Vesk
  and the Sealed Tally never come up.
- **Small lines.** Pell's "somewhere with a sky" and "farm decks" (lore: Hydro Decks, Ark Meridian); the rifle's
  "station's troopers" (lore: Concord Guard).

## A proposal for bringing the lore in (text and data first)
1. Place the deck in the Concord: a Syndicate-held cargo deck in the Gut, the market at the edge of the Warrens.
2. Rename the guard Sable; give map areas real names (Pallet Hall, Lamp Gallery, the Drop Yard, Warrens Market).
3. Make the player the courier: the start card opens after Halvard's debrief ("stay in the city and keep quiet");
   a main quest "Keep your head down", side jobs for Quay's stall, Pell's berth on an Outer Drift hauler, and a
   rumour about where Vesk went.
4. Rewrite lines in the lore voice (short, plain, dry): Quay and Dace on the Turning, rations, who runs the deck.
5. Spacewalk: swap the planet for the fleet's lights (a renderer change).
Bigger pieces, each a step of its own later: the Kindled and modules (`drift-fp/js/11-cyber.js`), the prologue on
the Vigil (`drift-fp/js/18-prologue.js`), the Concord's districts (`drift-fp/js/06c-districts.js`).

## Writing rules (short)
Quiet, tired, practical; dystopian but not hopeless. Short sentences, plain words, dry jokes. Old patched tech.
No real-world styling (no pubs, churches, Latin, flags, brands, nothing Western-European). Short worn names from
many roots, often with a trade or ship ("Tam of the Foundry"). Colour: dark blues and greys, rust and amber, cyan
for space; warm orange only for danger and the Burn.
