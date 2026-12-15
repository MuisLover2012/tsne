# Drift: level editor

Part of the game's notes; the index of all notes is `README.md`. File names here are from `drift-game/`.

## Level editor (`editor.html`, `editor/`)
- Open `editor.html` next to `index.html` (no build, no server), or pick "Level editor" in the game's pause menu; `index.html#editor` goes there too.
  It loads the real `content/levels/*.js`, so the level files stay the only source of truth. A level is drawn top down.
- Tools in the left bar (floor, carve, doors, pillars, glass, props with a filtered palette, lamps, guards and their patrols, work spots, ...) and a Select
  tool: click, shift-click, drag a box, drag to move, grips to resize or turn. Right panel: Inspect, Things, Level, Layers.
  Keys: pan with middle or right drag (or Space and drag), wheel zooms, 0 fits, R / Q / E turn, Delete, Cmd/Ctrl+D copy,
  Cmd/Ctrl+Z undo (Shift: redo), arrows nudge (Shift: a cell), Alt: no snapping, Esc back to Select.
- Every change is kept as a **draft** in this browser's localStorage (`drift.editor.draft.<id>`); the top bar shows "draft saved"
  or "same as file", and "Revert to file" drops it. New levels (`new-1`, ...) live only as drafts until exported.
- **Export** shows the level as text in the style of `content/levels/*.js` (copy or download). To add it: save it as
  `content/levels/<id>.js` and add its script tag in `index.html` (and in `editor.html`, so the editor lists it).
  "Export all drafts" gives every changed level at once.
- **Play-test** (top bar) saves the open level and the picked guard setup under `drift.editor.play` and goes to
  `index.html#play=editor` in the same window (an iframe may block popups). The game loads that level, resets the room on
  that setup and puts you at the spawn; a "Play-test · O Back to editor" tag shows top left. **O** (or the pause menu's
  "Back to editor", or clicking the tag) returns to `editor.html#level=<id>` with that level open. F5 and F9 do nothing while
  play-testing (`PLAYTEST` in `js/18-save.js`), so your real save is never touched. A level without guard setups still runs.
  Play-test goes to the page named in `<meta name="drift-game">` of the editor page, and stores the editor's own page name
  as `back` in the play-test data, so O returns to the page it left (default `editor.html`).
- **Stand-alone editor** (its own claude.ai artifact, separate from the game): `node tools/editor-artifact.js [folder]`
  (default `/home/user/editor-artifact/`) builds `index.html` and `editor.html` (the editor, its meta pointing at
  `game.html`), `game.html` (the game's `index.html`) and copies of `js/`, `css/`, `content/` (with its README, which the
  prompt reads) and `editor/`. Publish the whole folder. In the artifact's frame, Export saves with the artifact
  `downloads` capability when there is one (else a download link); the text box with Copy is always there.
- **Prompt tab** (`editor/prompt.js` builds and checks, `editor/promptui.js` is the tab; the top bar's Prompt button opens it).
  It needs the artifact `sample` capability; without it the tab only says "Prompting works in the stand-alone editor on
  claude.ai". Write a request, then **Make a new level** (a new draft level) or **Change this level** (sends the open level
  and your words; the reply replaces it as one undoable step). Model: Fast / Balanced / Best. Stop cancels; Try again skips
  the cache; the tab keeps the prompts of this session (click to reuse).
  - The prompt (`EDITOR.promptText`, about 10 KB to make, up to ~30 KB with a big level to change) holds the job, the world,
    the "The level format" table of `content/README.md` (fetched; a short built-in summary if that fails), every prop
    model with its size in cells, the guard fields, the runner level and a slice of the training level as examples, and
    the rules (one JSON object only, radians, everything on open floor, doors between open areas, a few lamps, a setup).
  - `EDITOR.checkLevel` mends the answer and lists what it fixed: fills missing id, name, size, air, amb, gain; clamps w and h
    (8 to 80); trims or drops floor rects outside the 1-cell border; drops doors that are not on a wall between open floor,
    pillars off the floor and windows off walls; drops unknown prop models; moves props, lamps, guards, patrol points,
    work and talk spots, chests and the spawn off walls to the nearest open cell; drops duties that name a missing work
    spot or talk pair; drops unknown tempers and unknown top-level keys; adds lamps (at least 3) and an empty setup.
- Check: `node tools/editor.js` (also builds the stand-alone folder and tries it over http, with a fake `window.claude`).
