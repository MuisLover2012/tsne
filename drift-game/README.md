# Drift

The main game. It grew out of `../drift-core` (the training room where movement, combat, stealth and the AI were
tuned) and is being built up system by system, following `PLAN.md`. `../drift-fp` is the older, bigger prototype:
it is kept as reference, and its systems (character creation, skills, inventory, the map) are rebuilt here one at a
time on cleaner foundations rather than copied over.
Open `index.html`: for now the game starts straight into the training deck. Plain HTML, CSS and JavaScript, no
build step. F5 saves, F9 loads.
Published at https://claude.ai/artifact/9kxs5ycWk4fCjVjxSMHk7R.

## Where things are written down
This file is only the index. Each topic has its own short file, so read the one you need, not all of them.
Find a heading in any of them with `grep -n '^## ' drift-game/docs/*.md drift-game/*.md`.

| notes | what they cover |
|---|---|
| [`docs/systems.md`](docs/systems.md) | events, stats, saving; the screen, camera and sound; particle effects |
| [`docs/files.md`](docs/files.md) | every file in `js/` in load order, and what lives there |
| [`docs/training-deck.md`](docs/training-deck.md) | the test rooms, guards' looks, bodies and faces |
| [`docs/controls.md`](docs/controls.md) | keys, mouse and controller |
| [`docs/moving-and-fighting.md`](docs/moving-and-fighting.md) | health, armour, takedowns, run and gun, how moving works, struggles, feel |
| [`docs/guards.md`](docs/guards.md) | how guards think, stealth, duties, cover, disguises, alerts, tempers and rank, fair fights |
| [`docs/people.md`](docs/people.md) | the non-guard people and talking to them |
| [`docs/space.md`](docs/space.md) | the spacewalk, fighting out there, flying and ship fights, boarding |
| [`docs/cutscenes.md`](docs/cutscenes.md) | the cutscene engine and killcams (how to write a scene: `CUTSCENES.md`, acting: `ACTING.md`) |
| [`docs/sound.md`](docs/sound.md) | how places sound and how people talk (how to use both: `SOUND.md`) |
| [`docs/intro.md`](docs/intro.md) | the playable intro: Berth Row, the lift, the Well, the Dry Cell, the docks (life scenes: `LIFE.md`) |
| [`docs/editor.md`](docs/editor.md) | the level editor and its own artifact |
| [`docs/tools.md`](docs/tools.md) | the test, timing, picture and clip tools in `tools/` |
| `PLAN.md` | what we are building, in what order, and what is done |
| `CUTSCENES.md` | how to write a cutscene script |
| `ACTING.md` | how people act in cutscenes: touching, holding, looking |
| `LIFE.md` | life scenes: the small scripted things people do in a place |
| `SOUND.md` | how to give a place its sound and a person their voice |
| `content/README.md` | the level format and every prop a level can place |
| `../CLAUDE.md` | the rules for working on the code (read first) |

## Where the code is
| folder | what is in it |
|---|---|
| `js/` | the game's code, about 120 small files loaded in order by `index.html`. One file per system; the big ones are cut into parts that share a number (`13-walk`, `13-shoot`, `13-view`, `13-world`, `13-overlay`). What lives in each: `docs/files.md` |
| `content/` | data only: levels, life scenes, quests, skills, space fights |
| `css/` | the look of the menus and the HUD |
| `editor/`, `editor.html` | the level editor |
| `tools/` | tests and helpers run with node (`docs/tools.md`); the smoke test's checks are in `tools/smoke/`, one file per part |

## Finding code fast
- A function or a table: `grep -n "^function NAME\|^const NAME" drift-game/js/*.js`, then read only those lines.
- Which file a topic lives in: the table in `docs/files.md`.
- Keep files small: past about 800 lines, cut a file into parts with `python3 tools/split.py` (it keeps the load order and
  checks every part), then add the new rows to `docs/files.md`.
