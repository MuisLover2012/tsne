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
