# Drift, the remake: how we work

sem's words: "use everything you know from the first attempt here with the same look but make it better. So you can reuse things if you think
it fits." The first game is `drift-game/` (read only; never edit it). This folder is the new one. Simple English in all text.

## What must be better than the first game
1. **Solid.** Nothing hangs, floats, clips or rests on air. Hands touch what they hold. Nobody jumps to a new spot.
2. **It shows, it doesn't tell.** What people talk about is there to see, in their hands or in front of you. No scene of bubbles alone.
3. **Smooth.** Drawing is on the graphics card. No work of more than about 2 ms in one frame while playing; nothing loads behind a black screen.
4. **Same look, richer.** Chunky pixels, night-blue darks (almost black), amber rims and pools of light, orange doors, worn steel; no
   made-up writing, only plain digits. Darker and more contrast than a normal game. Compare with `drift-game` pictures. No planets, no real-world styling.

## The base (runs now: open index.html)
Metres; x east, y up, z south; yaw 0 looks east, +90 degrees south. Everything is a box (`Boxes.box(x0,y0,z0,x1,y1,z1,colour,{kind,wear,glow,solid})`).
A **place** = `addPlace(id, () => ({ name, rooms, movers, uses, spawn: [x, z, yaw], ready, tick(dt) }))`. A **Room** holds boxes and `lamp`s and
lists the rooms whose light it `sees`. A **Mover** moves as one piece: `at`, or `mat` (4x4). Files are plain scripts that share globals, in the
order of `index.html`; no build step, no libraries. One-line comment above each function, one clear name per function, content is data.
Files and what lives there: the first line of each file. Pictures: `node drift-next/tools/shot.js OUT "x,z,yaw,pitch" ...` (NODE_PATH=$(npm root -g)).

## Who owns what (edit only your own files; ask for a change elsewhere in your final report, or by a note in NOTES.md with your name)
| who | files | job |
|---|---|---|
| Engine | 01-04, 06, `tools/perf.js` | drawing, light, look, speed |
| Places | 05-kit, 11-models, `content/berth-row.js`, `tools/bring.js` | the whole of Berth Row |
| Play | 08, 09, 10, 14, 15, 16, `index.html` | moving, using, your hands, story steps, menus, saving |
| People | 12, 13, `content/people.js`, `content/berth-row-life.js` | bodies, gaits, poses, scenes |
| Checks | 07-sound, `tools/check.js`, `tools/smoke.js`, `NOTES.md` | sound, and the tools that prove points 1 to 3 |

Nobody commits: the overseer does. The five work at the same time in this one folder, so save files whole and working, re-read a file before you
change it, and if the page breaks because of a file that isn't yours, wait a minute and try again. The machine has few cores: one browser at a time
each, scripts under a minute.

## The second team (all on Opus 5.6). Read DIRECTION.md first
| who | files | job |
|---|---|---|
| Well | `content/well.js`, `content/well-life.js`, `js/17-world.js` | the lift ride and the Well; walking from place to place with nothing loading |
| Bar | `content/bar.js`, `content/bar-life.js`, `js/25-cards.js`, `js/26-minds.js` | the bar, real poker, then people who judge and remember what you do |
| Fight | `js/20-moves.js`, `js/21-guns.js`, `js/22-foes.js`, `js/23-stealth.js`, `js/24-skills.js`, `content/arena.js` | dodging, guns, foes, stealth, the skills |
| Ship | `content/docks.js`, `content/ship.js`, `js/30-space.js`, `js/31-flight.js` | the docks, your ship, flying and space fights |

Their notes go in `NOTES-2.md` (one section each); team one's stay in `NOTES.md`. New files are already in `index.html`. A change in a file of
someone else: write it down for its owner. If it is small and you can't go on without it, make it, and say so in your notes and report.
A place in the making opens with `index.html#place-ID` in the browser, or `placeOpen("ID")` in a script.

## The third team (ten more, all Opus 5.6, evening of 23 Dec). Read DIRECTION.md (last part) first
| who | files | job |
|---|---|---|
| Hands | `js/08b-hands.js`, `js/08c-self.js` | your own hands and arms, made again |
| Voice | `js/07-sound.js` | voices that are pleasant to hear; the sound of the whole |
| UI | `css/hud.css`, `js/14-hud.js`, the menu parts of `js/10-main.js` | a new look for everything on the screen |
| Who | `js/36-who.js`, `content/backgrounds.js`, `content/who.js` if needed | the character builder and the background picker |
| Choices | `content/choices.js`, `js/15-quest.js`, `js/26-minds.js` | the story with real choices and what comes of them |
| Gear | `js/38-gear.js`, `content/well-shops.js` | what you carry, the coat's pockets, buying, selling, stealing |
| Jobs | `content/jobs.js` | small jobs in the Row and the Well, each with several ways and endings |
| Raid | `content/raid.js` | the first place you go into for something: sneak, fight, talk or trick your way |
| Adrift | `js/39-adrift.js`, `content/wreck.js` | the ambush, being left behind, outside in a suit, repairs |
| Look | `js/05-kit.js`, `js/11-models.js`, `content/berth-row.js`, `content/bar.js`, `content/well.js` (boxes and lamps), `content/docks.js` (same) | light, wear, faults of every place |

Team one and two go on: Play (`12a-looks.js`, `content/people.js`): bodies. People (`12`, `13`, `js/37-view.js`): third person on foot.
Ship (`30`, `31`, `32`, `34`, `content/ship.js`): the futuristic cockpit and third person in flight.

**Shared by all (made by the overseer, there now):**
- `js/27-ledger.js`: what is true in your game. `fact("row.x")`, `factSet("row.x", v)`, `factAdd`, `onFact(key, fn)`. In the save by itself. Use it for
  every result of a choice, with a key "place.what", and list yours in NOTES-3.md.
- `content/backgrounds.js`: six ways you became a runner: hauler, fallen, guard, thief, choir, tinker. `isFrom("tinker")`. **Everybody who writes a
  scene gives at least two backgrounds something of their own there**, and never locks a story shut for the others.
- A choice in a talk: `[words, next, run, { need: () => isFrom("guard"), tag: "Guard" }]`; what isn't true isn't shown.
- Cells are `QUEST.cells`. How people feel about you: `mindDid` and friends (26). Skills: `skill(id)` (24).
- Your file is already in `index.html`. Need a change in someone else's file? Small and needed: make it and note it. Otherwise note it for them.
- Real choices: at least two ways that both work, are clearly told beforehand, and lead to something you SEE later (a person gone, a door shut, a
  price, a friend, a job). No good/evil points.
- Lines short, plain and human. Player choices say what you will actually do or say. No planets, no real places, no made-up writing.
- Many of us share four cores: one browser each, test only your own piece, `--only` where a tool has it, never the full smoke.
- Notes for others: a section with your name in `NOTES-3.md` (append only). Nobody commits.

## The fourth team (ten, all Opus 5.6, night of 24 Dec). Read STORY.md and the end of DIRECTION.md first
| who | files | job |
|---|---|---|
| Body | `08c-self.js`, `08b-hands.js`, `08-body.js`, mirror part of `36-who.js` | looking down at yourself; the builder in a real mirror; hands go on |
| Story | `15-quest.js`, `content/choices.js`, `35-with.js`, `content/bar-life.js` (not the cards) | steps 1, 2, 3, 5, 6 |
| Heist | `content/well-shops.js`, `content/heist.js` (new), `40-trade.js` (new) | the gun at the pawnshop in all its ways; the shop screen with haggling |
| Crime | `41-law.js` (new), `content/cell.js` (new), `26-minds.js` | crime, witnesses, being wanted, fines, the holding cell, standing |
| Poker | `25-cards.js`, card part of `content/bar-life.js` | cards, dealing, hands at the table |
| Skills | `24-skills.js`, `42-tree.js` (new), `20-moves.js` | the skill system from weak to overpowered |
| Weapons | `21-guns.js`, `43-arms.js` (new), `22-foes.js`, `content/arena.js` | many more weapons, each a way to play |
| Fall | `39-adrift.js`, `content/wreck.js`, `content/meets.js`, `31-flight.js`, `34-depart.js`, `content/ship.js` | steps 6 (airlock) to 10 |
| Boarding | `44-boarding.js` (new), `content/bigship.js` (new) | step 11 |
| Walk | `12-people.js`, `13-scenes.js`, `33-mate.js`, `37-view.js`, `12a-looks.js`, `content/people.js` | how everybody walks and stands, faces, third person |

Rules as for the third team (ledger, `isFrom`, notes, one browser each, nobody commits). Notes: append a section to NOTES-4.md. Fact keys you own go there
within 8 minutes. Another thread of the project is designing the look of the screens; build yours on the pieces in `14b-ui.js` and keep logic apart from looks.
