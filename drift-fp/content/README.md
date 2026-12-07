# Content

Every place and quest in the game is one data file here. The engine (`js/`) knows how to build and run them;
the files only say *what* is there. To add one:

1. Copy the closest existing file (`places/test-rooms.js` is the smallest place).
2. Change the data. Keep the id unique and lower case.
3. Add a `<script src="content/...">` line at the end of `index.html`, in the content block.
4. Run `node tools/check-content.js` (finds missing props, things outside the map, bad quest targets),
   then `node tools/smoke.js`.
5. Check the names and tone against `WORLD.md`.

## A place: `addPlace({...})`
| field | meaning |
|---|---|
| `id`, `name`, `about` | id used by code and quests; name on the map; one line for people reading the file |
| `w`, `h` | size in cells |
| `rooms: [[x0,y0,x1,y1]]` | open floor rectangles (inclusive); one-cell rooms make corridors and doorways |
| `tiles: {D: [[x,y]]}` | special cells: `D` door, `H` hatch, `W` window, … |
| `props: [[model, x, y, facing, opts]]` | placed models; `model` must be in `PROP_M` |
| `lamps: [{x, y, r, i, fl}]` | light: radius, intensity, flicker |
| `things: [{x, y, n, a(), f()}]` | things you can use: name, the prompt text `a()`, what using does `f()` |
| `enemies: [{x, y, fa, patrol: [[x,y],…]}]` | guards: facing and patrol points |
| `stealth: true` | guards start unaware (sneaking works) |
| `spawn: [x, y, angle]` | where you stand when you arrive |
| `extra: {…}` | copied onto the level: `nosave`, `objective`, `onDown`, `tick`, `useTile`, `region` |

## A quest: `addQuest({...})`
`id`, `n` (name), `d` (summary), `giver`, `main` (main story or side), `start()` (true when it should begin),
`steps: [{t, done(), at}]`, and `out` / `ends` for how it can end (copy the shape from `quests/sealed-tally.js`).
`t` is the step text, `done()` says when the step is finished, `at` points the compass:
`{lvl, x, y}` or a function that returns one.

## What stays in code
A new *kind* of thing (a new enemy behaviour, a new tile type, a new system) goes into `js/`. One more of an
existing kind goes here.
