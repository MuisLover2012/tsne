# Drift

The main game. It grew out of `../drift-core` (the training room where movement, combat, stealth and the AI were
tuned) and is being built up system by system, following `PLAN.md`. `../drift-fp` is the older, bigger prototype:
it is kept as reference, and its systems (character creation, skills, inventory, the map) are rebuilt here one at a
time on cleaner foundations rather than copied over.
Open `index.html`: for now the game starts straight into the training deck. Plain HTML, CSS and JavaScript, no
build step. F5 saves, F9 loads.
Published at https://claude.ai/artifact/9kxs5ycWk4fCjVjxSMHk7R.

## How the systems fit together (`js/05a-events.js`, `js/05b-stats.js`, `js/18-save.js`)
The game is built in layers, and each layer only uses the ones below it: the engine (drawing, sound, input,
collision, paths), core play (moving, combat, the AI, stealth, people), systems (inventory, character, skills, map,
saves) and content (data). Three small pieces keep the systems apart:
- **Events.** Core play announces what happened with `emit("kill", { who, how })`; a system listens with
  `on("kill", fn)`. The core never calls a system directly, so systems can be added or removed freely. The market's
  people already hear shots this way. The list of events is at the top of `05a-events.js`.
- **Stats.** Any number gear, skills or your background may change is read through `stat(key, base)`: walk and run
  speed, reload time, magazine size, spread, damage, gun noise so far. A source adds modifiers with
  `addMod("boots", "walk", { mul: 1.1 })` and takes them all away with `dropMods("boots")`. Base values stay in the
  tuning tables (`MOVE`, `SHOT`, ...).
- **Saving.** Each system registers its own part with `saveable(name, save, load)`; a save is one JSON object in the
  browser's storage. Parts missing from an older save are skipped, so new systems never break old saves. Saved now:
  the deck you're on and its setup (a save in your runner's cabin loads back in the cabin; one made aboard a cutter you
  boarded puts you by your own helm), your kit and place, and how the market's people feel about you (the room itself
  starts fresh). Chests, quest flags and the areas you've seen are put back exactly as saved, so a chest first emptied
  after the save is full again.

## The training deck
Its data (layout, lamps, guards, people) is in `content/levels/training-deck.js`; every level is a file like it.
- **West room:** where you start, by the training console. Bare, with a pillar and a crate, for trying out movement.
- **Two ways east:** a short hall through the north door, or a long narrow corridor through the south door, which
  also runs on down to the yard (guards use every route, so you can be flanked).
- **East hall:** pillars, crates, a low crate wall with a gap, barrels and stacks: low cover you can crouch behind and
  tall cover you can stand behind. Cold bright pools under the lamps, dark between them.
- **The gallery** (north-east, through a door): three long aisles between head-high racks, nearly dark, swept end to
  end by a searchlight on a gantry. Time your crossing between its passes.
- **The yard** (south, through a door, a wide gap, the corridor from the gallery, or the south corridor): a wide floor of
  pillars and crates lit by three lamps on a power cycle. Each blacks out for a few seconds, then stutters back on.
- **The market** (west side, through a door off the south corridor): a lived-in room with warm light, a stall,
  shelves, crates, benches and a table. Mother Quay runs the stall, Warden Dace keeps the peace, and Pell, a deck
  worker, is saving up to leave. The Unvoted guards never come in, and the market's people aren't on their radio.
- **Alarm beacons** in the hall, the gallery and the yard flash red once the alarm is up, washing the screen red
  when you're near one.
- **Things break** (`js/13p-break.js`): every object made of voxels takes a hole where each round hits it and falls
  apart into tumbling voxel chunks once it has taken enough. Each has its own hardness (`BREAK`): wood goes quickly (a crate
  takes three rifle rounds, a stack of crates seven, a bench four), metal lasts much longer (a barrel eight, lockers
  eighteen, a console or vending machine about a magazine, the generator over forty). Wood splinters and takes big
  holes, metal sparks and takes smaller ones. Everything wears in stages, tearing a few more gouges each time a quarter of it is gone.
- **Heavy cover** (`barrier`: one by the start, one in the hall, two in the yard): waist-high armoured blocks that take
  about two whole rifle magazines (45 rounds) to break, chipping slowly, so you can lean on them for a while. Your cover wears away, and so does theirs. Guard bolts and pulse charges
  break things too (one charge splinters a crate, two break it). Shooting a light cracks it, a second shot puts it out.
- **Pillars blow** (the solid pillars in the hall, the yard and by the start). They're machinery under pressure. Each
  round chips one, and it takes more than heavy cover (53 rifle rounds, over two magazines). Every round leaves a scar right where it hit: a chip,
  then (more rounds into the same spot) a crater with cracks and soot round it, then a hole torn through onto the pipes
  and glowing works inside, which glow hot while it vents (`pillarScar`, `WEAR`; drawn by `wornTex` in 04-surfaces).
  Scars that took a few rounds leak steam, a thin wisp at first, then jets with sparks (`SCAR`, `pillarLeak`). Hurt by half it leaks sparks; at zero it vents for about a second
  (sparks pouring off it, a red glow blinking faster, a hiss), then blows: the whole pillar is torn into big chunks of
  its own plating that fly across the room and settle as rubble, and the wreck burns and smokes for a while, lighting
  the room orange. Close in it drops a trooper and hurts you badly (70); further out it still hurts (24 to you, half if
  you're crouched behind low cover); walls stop it. Anything right by it (a console, lockers, crates)
  is torn apart, heavy cover loses most of its strength, and further out props take a beating. It puts out a lamp right above it and sets
  off pillars close by. Where it stood is open floor, so cover and sight lines change. Guards use them too: a guard
  fighting you who sees a pillar right by you, with none of its own people near it, shoots the pillar instead ("Hit the
  pillar by them!"); drilled guards think of it more often than a rabble, reckless ones hardly ever. Don't hide behind
  one in a fight for long. A bin with a body hidden in it lets the body fall out when it breaks.
- **The console** (E) cycles the setups and resets the deck: one guard, two, three (all in the hall), a squad of
  five (one more in the gallery and one in the yard), the whole deck with eight, seven, then a scavenger crew and
  an elite squad (five each, in the hall, to compare). Going down or the pause menu
  resets too.

## How people look
Everyone is built from voxels by `voxPerson` from a small table of what they wear (each person's `wear` in the level file, `content/levels/`,
`EO` for the guards, `LOOK` for you). To fit the worn-down decks, nobody looks freshly made: every outfit gets
scuffs and dirt, heavier towards the boots (`wearAndTear`; `clean: true` turns it off). People have real proportions, about seven heads tall: the
body is designed on a 24 x 22 x 54 plan and drawn into a 34 x 38 x 69 grid (deep enough for a shouldered rifle out front) 1.27 times finer upward and about 1.2 across and front to back, for a solid, compact build with a straight (not pinched) waist (`PS`, `PSX`, `PSY`, `planTools`), while
the head keeps one grid voxel per plan voxel, so it is smaller against the body but keeps its face detail. Shoulders
sit at about four fifths of the height, the legs are half of it. A standing person is about 0.75 tall; `NECK_Z` and `TOP_Z`
Guards (`rifle` in their look) aim a shouldered rifle (`voxRifleAim`): stock in the right shoulder, the right elbow
winged out, the left arm under the handguard, the barrel out to `RIFLE_MUZZLE`, where `guardMuzzle` starts their shots. You aim a pistol pushed out in both hands, arms nearly straight, the gun
in front of your face.
(where the helmet starts and the top of the head) come from the grid and set head hits, the body's hit height, your eye
(`EYE`, just under a guard's helmet) and cutscene eye lines, so they follow any change to `PS`. Your chest tapers to the waist with rounded shoulders; guards
(`bulk` in their look, `EO`) keep a straighter, square-shouldered trunk in their padded fatigues. Every arm has the same length
(`ARM_LEN`: upper arm 9.2, forearm 8.6 plan voxels, so a hanging hand reaches the upper thigh). A pose only says which way the
parts point (`armSwing`), or, when the hand holds something (a gun, a parcel, a neck), where the hand goes, and the
elbow bends to fit (`limbReach`). Legs follow the same rule (`LEG_LEN`: thigh 11, shin 10.4): each pose gives hip, knee and
ankle targets (`legTargets`), the leg is fitted to them at its true length (`legReach`), and the body drops by
whatever a bent leg loses (`hipDrop`), so no pose stretches or shrinks a limb (smoke checks all of them). A pose can
also be built with its own arm table (`voxPerson(o, name, arms)`), which is how holds reach a real neck. Optional gear, all data:
`hood` (colour), `mask` ("wrap" scarf or "breather" filter snout, colour `maskc`), `goggles` (strap colour,
`goggleGlow` for lit lenses), `strap` (a strap across the chest), `cowl` (colour: a deep hood that peaks over the head and leaves the face in shadow, one eye catching the light; `clasp` colours a clasp at the throat), `collar: "high"` (a stiff collar up to the jaw), `mouth` (its colour) and `glove` (work gloves, also on your gun hands), and `hand`: something held whatever the pose (`glass`, `cig`, `rag`, `brushes`, or a `horn` at the lips; `HAND_THINGS`).
`belly` (0 none, the default; 1 round; 2 big) swells the trunk forward and a little wider over the belt, for a heavy man (Hob uses 2 with `build: 2`), and `style: "monk"` is bald on top with a fringe of hair round the sides and back.
`LOOK` (`10-player.js`) is the base model everyone starts from, so a person only lists what differs: a small head
(`hs: 0`), heavy brows, a set mouth a shade darker than the skin, and a stiff high collar.
**Heads** are sculpted in half voxels in a grid of their own (`js/03c-heads.js`: `headSculpt`, kept per look and expression) and
set into the body turned any way it looks (`paintHead`), so a turned face keeps whole eyes. The skull is rounded, the jaw one of
`HEAD_FORM`'s shapes, with cheekbones, ears and set-back eyes; everyone but you gets a shape of their own from their look
(`headCut`), and you keep the one you made. Hair (`headHair`, eleven styles) and beards (`headBeard`) have real volume. Heads shade by
the way their surface turns, not by voxel sides (`softTurn`, `softShades` in `03-voxels.js`). Each eye is one flat black block under
a heavy brow (sem's choice: no whites, no irises), the nose only a small bump in plain skin colour (also sem's choice; `nose` 0 to 2),
and the mouth a dark line over a lip. `skin` is still one of the palette's numbers, but 4, 3, 12, 13
and 2 (light, brown, pale, ashen, dark) are shown in real skin tones of their own (`SKINT`, `FLESH` in `01-core.js`; colour codes 32 and up).

## Controls
- Keyboard and mouse: WASD move · mouse look · click fire · right-click aim · R reload · Shift sprint · C crouch
  (slide when you crouch while sprinting) · double-tap A/D/S or Alt dodge · Q or middle-click punch (hold it close behind someone unaware: takedown) ·
  Space jump (vault when facing low cover) · Z/X lean · G throw a noise-maker · E use (talk, console, drag a body, hide it in a cargo bin, hold by a body to take its uniform; never a takedown) · H holster · V third person ·
  P or Esc pause · O back to the level editor (only in a play-test) · [ ] brightness. Click the screen to take the mouse. In full screen the browser keeps Esc for itself,
  so losing the mouse mid-play (Esc, or switching windows) pauses the game (16-pause).
- Keys added since: F stim · B bandage (Patch up) · Y tag (Sharp eye) · N smoke bomb (Smoke screen) · 1/2 or Tab swap main gun and sidearm · T next variant.
- Controller (Xbox layout, `pollPad` in 09-ui): LS move (click: sprint, until you let the stick go) · RS look (click: crouch) · RT fire, or punch
  with the gun away · LT aim · A jump or vault (talk or use where a prompt shows) · B punch (hold behind someone:
  takedown) · X reload · Y swap to the sidearm (hold: put the gun away or draw it) · RB dodge · LB noise-maker ·
  d-pad up next variant · d-pad down: tap a stim, hold to bandage · d-pad left: tap for third person, hold to lean left · d-pad right lean right · View suit menu · Menu pause.
- **The title** (`js/18y-title.js`, look in `css/screens.css`): the game opens on the docks, live behind the menu: Continue (your
  newest save), New game, Training deck, Settings. New game says the prologue's lines one by one (any key skips them), then the
  builder at the mirror. The story keeps a checkpoint in every new place (`CHECK`, shown as "Saved"), which is what Continue loads.
  A headless page skips the title and stands on the training deck.
- **Settings** (`js/16c-settings.js`, in the pause menu and on the title): mouse and stick speed, flipped look, view width, camera
  motion, frosted glass, brightness. Kept in the browser. `slowWatch` turns the frosted glass off by itself when frames stay slow.
- **Screens scale**: every menu is laid out for 1280x720 and scaled to your window by `--uiK` (`UIK`, 01-core; `css/screens.css`).
  Inside `.ui` use `calc(N * var(--vw))`, never `vw`.
- The pause menu's **Controls** opens the controls screen (`js/16a-controls.js`): a drawn controller with a
  line from every button to what it does (a tap, and what holding it does; table `PAD_SCHEME`), and a tab with the
  keys (`KEY_SCHEME`). It opens on the controller's tab when you hold one; B or Esc steps back (`pauseBack`). The pause menu's **Start over** (`startOver`, 15b) puts you back at
  level 1 with every point given back and unlimited points (test mode), in a fresh room. The game starts in test mode
  too, and the pause menu then has **Learn every skill** (`learnAll`): every stat to 10, every perk to its top rank
  (kept out of the Skills screen, where a pad's A used to press it by accident).
- **Menus with a pad** (`openMenu`, `padMenu`): the pause menu takes the pad. D-pad or left stick
  jumps to the nearest button that way (a cyan outline), A presses it, B backs out, the right stick scrolls. Long panels scroll. Arrow keys or WASD move the same way in the suit menu (`menuMove`).
- **Suit menu** (`js/18b-menu.js`, look in `css/style.css` under `#menu`): I opens it (K skills, M map, L log go
  straight to a tab; the same key closes it), or View on a pad, or the pause menu's button. With a pad the wheel follows the left stick or d-pad (`hubPad`, `hubAim`): the dark disc in the middle moves with it, the screen it points at lights red (the Log when the stick rests), A opens it, B closes; nothing opens until you press A. On a screen the pad layout is fixed (`suitPad`, `suitNav`): up/down walk the list (the entry you're on is picked), LB/RB change the group along the top of the screen (`groups`/`setGroup` on a tab: Equipment's Outfits, Armour, Weapons, Space suits, Supplies in `EQ_GROUPS`; the Skills trees; the Log's active and done), left/right change slot inside a group (Armour: helmet, chest, arms, legs) or the group where there are no slots, A/X/Y press the buttons under the entry (their key is drawn on them), B goes back to the wheel (screens only change there), the right stick scrolls; the hint line at the bottom names each key. It opens on a wheel
  (`HUB`): Skills up, Character right, Map down, Equipment left, the Log in the centre, your health, armour, stims and
  power cells below. Push a direction (arrows, WASD, d-pad or stick) to open that screen; Enter / A opens the log. In a
  screen, Q / E or LB / RB change the group along its top, 1 to 5 jump to a screen, Enter / A picks, Esc / B goes back to the wheel, and from the
  wheel closes. Play stands still while it's open. A quiet, minimal look: bone-white type on near black, hairlines instead of boxes, one red mark for where you are and what you pick, fonts Manrope and JetBrains Mono. The rest of the screen (HUD, prompts, messages, stealth readout, talking, the
  pause menu) uses the same look: the block at the end of `css/style.css`, variables on `:root`.
  Over that sits a hollow layer (the last block of `css/style.css`): frames are hairline outlines with bright corner
  ticks (`--uFrame`, any box can wear it), buttons and chips are outlines (the picked one white with a red dot, never a
  white fill), bars are empty tracks that fill with a line, and the map draws rooms as outlines with only doors and the
  picked area filled. The suit menu itself has no frame: it fills the screen.
  On top of that is frosted glass in 3D (the very last block): every pane (HUD, messages, menus, cards) is frosted
  glass with a bright top rim and round corners, so the game shows through blurred (`--gFill`, `--gBlur`, `--gRim`).
  The HUD is small and bent slightly toward you in the corners. The suit menu is a 3D scene; its columns stand at angles. The wheel (`hubRing`) is a dial
  lying back, built from layers at different heights, with a light wedge that swings to the screen you point at
  (`--aim`, set by `hubAim` or on hover); glass cards stand round it (far, near, turned in), the picked one slides
  forward, the Log floats as a glass puck over the centre, and on opening the rings unfold and the cards fly in.
  Colours are RGB triples on `:root` (`--ink`, `--dim`, `--on` for picks, `--bad` for danger, `--bg`).
  Panes have no outlines (no border, rim line or corner ticks): frost alone sets them apart. The always-on HUD
  (health, ammo, power cells, stealth, the use prompt) has no pane at all: bare type and thin bars with a soft shadow.
  Anything you can pick warms up like a vacuum tube when pointed at (the valve glow, last block of the CSS: `--tube`,
  warm-up `--tubeOn`, slow cool-down `--tubeOff`); the picked entry keeps a faint ember. The Skills screen's scene
  is drawn in voxels (`js/15d-skillvox.js`, numbers in `VOX`): the ten trees lie one behind another along a track that
  runs on for ever both ways (slot m holds tree m mod 10, `voxLen`), floating over the
  frosted pane with no backdrop or floor (each tree its own shade of orange, `look` in `content/skills.js`), each perk a voxel tube of
  light on a pad, one segment per rank (held ones lit and glowing, the rest clear glass; the pad warmer per rank), wires of
  small blocks along the ground from each perk to the ones that grow from it, a pulse running up lit ones; each wire turns across near the lower perk (`VOX.turn`), leaving room for the names. It is seen
  from above in hard forced perspective, after sem's sketch: a wide lens close in, so the near tube is big and the far
  rows small. Boxes are sorted back to front on a low-resolution see-through canvas shown with crisp pixels, far things fading out; the text over it
  (tree names, a button per perk with its name and ranks under its tube, `tubeDigits`, the level each row needs) is
  plain HTML from `treeWorldHtml` in 15b, each piece pinned to a spot in the scene (`data-at`) and moved with the
  camera every frame. The screen is **one page per stat** (the tabs: "Body · Juggernaut", "Reflex · Acrobatics" and so
  on): the page shows that stat's tree, and under the pane the stat itself as one wide bar marked "Base stat"
  (`statBarHtml`), so it is always clear whether you are on the tree or on the stat. Down from the tree's first perk
  reaches the bar, up goes back (`treeStep`). RB / LB (Q / E) turn the page: the camera flies forward over the top of
  this tree and down into the next one's root, or back (`VCAM.m`, the rise `VOX.hop`). B or Esc goes straight back to
  the wheel. The card on the right says what the picked perk does, has its buttons (A learns the picked perk, X gives
  a rank back) and a **How to use** box (`skillHowHtml`, the perk's `how` in `content/skills.js`): the keys, or the
  controller's buttons while you hold a pad, or "works by itself". A click on a
  perk picks it, a second click on it learns a rank (the tab's `click` hook, which 18b now asks first); the card's
  buttons keep their places (a greyed-out first button at the top rank), so a double click never gives points back. The camera moves on critically damped springs (soft start, no overshoot), and the rise over the top
  follows how far it still has to fly. Perks you can learn now breathe a soft glow, the one under the mouse lights up,
  and the key line under the screen says what each key does here (a tab's `hints` hook in 18b). Zoomed in, the camera follows the picked perk up the tree, and the
  picked tube lifts and glows. The camera glides between spots every frame (`VCAM`, `voxAim`). The window keeps one
  size whatever the tree (fixed heights, last CSS block). The
  d-pad and stick follow the tree's own lines (`treeStep`, a tab's `nav`): up to the perk that grows from this one,
  down to its parent, left and right along the row, down from the root to the stats.
  Menus redraw by changing only what differs (`morphInto` in 18b), so moving around never flashes the screen. The wheel's light follows the stick's own angle and always turns the short way (`HUB_AIM`).
  The HUD corners lean in 3D (outer sides near, like a visor curving round you); the stealth readout sits at
  the bottom middle, leaning back. A compass strip runs along the top (`js/18f-compass.js`), tilted back like a band
  round your helmet: it shows headings, the quest step you're on as a red diamond with its distance, and the deck's
  areas and traders.
  Every colour and font
  is a CSS variable on `#menu`. Five screens:
  - **Character**: name and portrait (placeholders until character creation), your build as background, health,
    armour, protection, power cells (money), charge packs (ammo), and the main stats in three short groups (Shooting, Sneaking, Moving) read live
    through `stat()` (marked when something changed them).
  - **Inventory** (`js/18c-items.js`): four groups along the top (`EQ_GROUPS`): **Armory** (weapons, chest armour,
    helmet, arms, legs, space suit, picked with left and right), **Apparel** (outfits, and uniforms taken from bodies),
    **Med** (stims) and **Misc** (noise-makers, cells, suit sealant); each over a
    scrollable list; the picked item turns slowly as a large voxel render (`drawVoxTurn`), with what it does, its stat
    changes and a button to carry or use it. Guns use their real models; armour, stims, noise-makers and cells have small
    models in `ITEM_MODELS`. A strip along the bottom shows everything you wear, each with a small render; picking one
    jumps to it. Moving onto a category opens it. You own every variant of your two gun types for now (no inventory yet).
    Clothes and suits are shown on your own body (`personModel`); the Character tab's portrait is your body too.
- **Gear** (`js/18a-gear.js`, data in `GEAR`), in three layers:
  - **Clothes** (24 outfits from around the station, short rows in `outfits({...})`, all in your locker from the start, like every helmet, arm and leg piece, chest armour and suit: pick one and A wears it, on your body in play at once; what's scarce is mending, not getting): looks only (colours, coats,
    hoods, face wraps, goggles, straps, packs), sometimes a small stat change. They don't protect.
  - **Armour** over the clothes: a helmet, arm plates and leg plates (three of each), and chest armour (14-armor).
    Plates are drawn as a shell over the outfit (`armourShell` in 03-voxels, `plates` in the look). Each piece has an
    armour rating and durability (`GEAR_STATS`); a piece guards only its own place (see "Health, armour and
    takedowns"), and each hit there wears 1 durability off it, so a dented piece protects less. The stall mends armour.
  - **A space suit** over everything (it hides the rest). It is the outer layer: it takes 50% of every hit first, out of
    its integrity, which never charges back. Only **suit sealant** mends it (35 a can), and sealant is scarce: you start
    with one, the stall has two in all, a dropped guard carries one 6% of the time. Integrity and sealant are saved and
    survive a deck reset. A suit at zero is breached and `suitbreach` is emitted.
  You start in deckhand coveralls with a worn Hullrunner suit; every other piece is in your locker too, worn from the
  Equipment screen (chest armour swaps keep the share of armour you had, `swapArmor`). The Equipment screen shows a stats panel with bars for every item: guns (damage, fire rate,
  damage a second, magazine, reload, accuracy, noise, weight, compared across all guns), armour, clothes and suits.
  - **Skills** (`js/15b-skills.js`, data in `content/skills.js`), laid out after sem's sketch: your level and XP,
    then one big frosted pane showing one tree at a time, growing up from its root at the bottom (round dots with the
    rank inside, names under them, lines upward, each row's stat need on the left, branch names over the columns).
    A tree may have its own icon (`icon` in the data, an image path in `content/icons/`), shown faint behind it
    (`treeIconHtml`). Arrows on the pane's foot (and
    LB / RB, Q / E, the tabs) flip trees. Under the pane the five stats sit in a row: hover one to read
    what a point does and which trees it opens; the stats that feed the shown tree are lit. The picked perk or stat's
    details sit on the pane's right: A raises or learns it, "Give one back" takes a rank back. See "Skills and
    levelling" below. Saved.
  - **Map**: the level drawn from its own grid, areas named in `MAP_AREAS`, areas you haven't been to stay dark. Saved.
  - **Log**: quests as data in `QUEST_LOG` (steps with a `done()` check): walk the deck, drop every guard, visit the
    market stall. Story quests come later.
- **Reloading** (13v): every gun loads the way it is built. Pistols drop the cell free and slap a glowing one up, then
  thumb the slide; corp smart guns lie on their side and draw the new cell in by themselves; compact guns knock the old
  magazine out with the new one; rifles rock it and run the handle; big cannons ram a cell and haul the slide; revolvers
  dump their brass and take a round loader; tube guns take shells one at a time and pump; break guns drop their barrels;
  drums twist off; bolt guns throw the bolt; belt guns open the top cover and lay a new belt. Big guns sink and sway.
- **Sidearm** (`swapWeapon`, `SLOT` in 15a): every build also carries a pistol (or a compact gun if its main gun is a
  handgun). Each keeps its own magazine; reserve cells are shared. A reset puts the main gun back in your hands.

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

## Cutscenes (`js/18m-cutscene.js`, scenes in `js/18n-scenes.js`, how to write one in `CUTSCENES.md`)
A scene is a short text script: who is in it and where they start, then timed lines for walking, turning, poses and
gestures (`ARM_POSES` in 03-voxels: wave, point, folded arms, holding out a parcel, sitting, ...), lines of speech
shown as subtitles, camera shots (close-up, over the shoulder, two-shot, follow, orbit, fixed, shake), fades, letterbox
bars, title cards and sounds. People move their hands while they talk, and poses ease into each other. The sound is
worked out from the script (`18o-cutsound`): boots ringing on the plates, babbled old-school voices, rustling gear,
doors, the deck's hum and vents, all in a metal-room echo. The world holds still while one plays and the HUD goes; any key twice (A, B or Menu twice
on a pad) skips it, and you are left where the scene put you. Everything on screen is worked out from the scene's
clock alone, so `tools/cutscene.js` can draw any moment and check a scene (walking through walls, the camera in a
wall, someone speaking off screen, lines too fast to read) without playing it. The demo, `parcel`: you walk into the
market and Pell hands you a sealed parcel for the Loading Bay. Open `index.html#cut=parcel` to watch it.
Scenes can also play in space (`place space`, drawn by `18p-cutspace` with the spacewalk's sky and station): ships
(`runner`, `hauler`, `cutter`) fly along 3D paths with glowing engines and trails, and their engines roar and pass with
a doppler shift. The demo, `flyby` (`index.html#cut=flyby`): a runner leaves the station and goes by the camera.
Space scenes can show the fleet instead of the station (`fleet`: old hulls at every distance, their lights, shuttles,
no sun) and the Concord far off (`concord at X Y Z`), and ships can fight (`fire at`, `blast part P [off]`, `dead`):
bolts, hits, blasts that shoot parts out and tear them loose, smoke trailing, engines dying (`18r-cutfleet`,
`18s-cutfight`). The opening's ambush, `opening2` (`index.html#cut=opening2`), uses them.
People in scenes act and really touch what they hold (`18t-cutact` on the posable body in `03b-rig`; how to direct it:
`ACTING.md`): moods, reactions, looks, hands measured onto surfaces, hand-overs, a limp body carried by two. Check a scene's
touches and overlaps with `node tools/acting.js NAME --check`: nobody may cut into anyone or anything (the animation
standard, `ANIMATION.md`, measured by `clipDepths` in 03b-rig and `actClips` in 18t).
Scenes stage things on the deck too (`18r-cutstage`, "On the deck" in CUTSCENES.md): a hit that shakes the ship and
throws everyone, the lamps dying to red emergency light, broken panels spitting sparks and smoke, a door breached with
a cutter and forced, doors and a closet door held or swung, torches sweeping, someone knocked out and carried off by
one or two others, a package dropped and picked up, a rim light on the cast, and a camera hidden behind a closet's
louvres. `opening3` (`index.html#cut=opening3`) is the opening's last part: the boarding of your runner, seen from the
gear closet (a `closet` prop in the runner's cabin).
The opening's first part, `opening1`, plays in a small smoky club on the runners' deck (`content/levels/runners-deck.js`):
a band on a low stage looping its playing poses (`loop`), patrons drinking, smoking and nodding along, cigarette smoke
and haze (`smoke`), the room's warm lamplight (`grade warm`, which leaves the cold fleet through the window alone) and a
slow horn-and-keys tune from the stage (`music`, `TUNES` in `18o-cutsound`).
The opening plays as four scenes in a row (`then`): `opening1` (the club: the stranger's entrance, the talk, the
package out from under the cloak), `opening1b` (aboard Runner Seven: through the lock, up to the helm, casting off),
`opening2` (the ambush: raiders lying in wait under an old hull, the chase, the spacers' big ship, a raider latching on)
and `opening3` (the dead bridge, the run aft, the boarding seen from the closet). Big hulls get their plating, pipes,
ports and masts from `hullDetail` (`18p-cutspace`), and the deck ship's bay has pads with parked runners.

## The spacewalk (17-eva)
- **The airlock** is the striped door under the green lamp in the west room's north wall: E there cycles it and you
  float out beside its outer door. Open `index.html#eva` to start out there.
- **Zero g**: nothing slows you down. The suit's jets push you where you look (WASD; left stick), up and down along
  the station (Space / Ctrl or C; A / LB), harder with Shift (stick all the way). X fires them against your drift
  until you hang still. Jets burn fuel (100; twice as fast boosting).
- **The hull**: within reach, E (B on a pad) grabs it and you hang there; Space (A) pushes you off where you look,
  for free (straight out if you look into the hull); E lets go. Flying into it pushes you back out: speed into the
  surface mostly goes (30% bounces back), some along it is scraped off, a hit over 3.5 cells a second hurts.
- **Air** lasts three minutes (faster boosting). Out of air you black out and wake in the airlock, hurt. Back at the
  hatch, E takes you in and refills both.
- **Outside**: the deck you walked through as a hull of plates, a bridge block with lit windows, a mast and dish, a
  truss with solar wings, a docking module, tanks underneath, roof clutter, handrails and blinking nav lights;
  open space and stars all round (no planet), and the rock field and traffic further out (17h). Drawn in full 3D with the polygon filler
  (no shear), lit by the sun, through the same finishing pass.

## How places sound (`js/02b-acoustics.js`, how to use it in `SOUND.md`)
Nothing is tuned per room. Every sound in the world is put together from what made it, the place it's heard in (worked
out from the walls' material and the room's size, from the level's rects) and where it happened (distance, side, and
whether a wall is in the way). A level lists its areas under `acoustics.zones` (the training deck: steel hull, grating in
the south corridor, a padded gallery on matting, a booming cargo bay in the yard, a wood-panelled shop and a dirt garden).
Floors that sound different get their own look (`FLOOR_TEX` in 04-surfaces). Out on a spacewalk there's no air: shots
are silent and only strikes on the hull close by are felt as a dull knock. Footsteps (yours and guards') go through two
high-pass filters at `STEP_HP` (130 Hz, 02-audio) so the boot thud and its echoes don't build into a low drone on headphones.

## How people talk (`js/02c-mumble.js`, how to use it in `SOUND.md`)
Nobody's voice is recorded. Each line is turned into mumble speech as it types out: a buzz through three vowel bands,
one sound per group of vowels, the rhythm from the typewriter (commas and stops pause) and the tune from the punctuation
(a question rises, "!" starts high, "..." trails off, CAPITALS shout). Each part of the station has its own tongue: the
corp guards' clipped, flat drill-speak through gritty helmet speakers that click on and hiss off, the market's sing-song
drawl, the dockhands' low creaking grumble. Who someone is shifts their voice: size, age, temper (the reckless fast and
loud, the timid high and breathy) and drill (drilled guards speak flat). Barks type out over heads in step; in a talk
E or Enter shows the whole line at once and the voice stops.

## Screen, camera and sound
- **Text you can read** (`js/16b-text.js`, end of `css/style.css`): every line of text over the game (HUD, ammo, credits,
  stealth readout, messages, the use prompt, callouts, subtitles, talking) sits on a small pane of liquid glass: a dark,
  tinted blur of the game with a bright rim. The default look is a hologram: blue-white type with a soft glow, faint
  scan lines, and panes slanted a little in 3D (the corner panes turned in toward you, like the suit menu's cards). The
  pause menu's "Text on screen" row sets Size (Small to Huge), Backing (Off to Strong) and Look (Hologram or Flat).
- **Screen** (`resize`, `present` in 01-core): the frame is blown up by a whole number into the screen canvas
  (`UPK`, sharp square pixels), which is shown at about one canvas pixel per screen pixel, covering the whole window (on a screen that isn't 16:9 a sliver of the edges is cut off instead of black bars); clicking
  to play goes full screen.
- **Lamps colour what they light.** A lamp with a colour (`c`) turns the walls, floor, things and people round it to that colour in
  the finish (`present`, `GPU_FS`), pixel by pixel from its place in the level (`POST.lamp`, set by `levelWash`). Bright texels take
  it, deep shadow stays cold blue, painted things keep most of their own colour, glowing ones all of it (`LITK`). A room with such
  lamps snaps to a palette with the in-between colours of lamplight (the second half of `DLUT`); space, cut scenes and rooms with
  plain light keep the old one. Things as well as walls are lit pixel by pixel once they fill enough of the screen (`fillLit`,
  `LITF`), light runs evenly along a wall (`lmWall`), and a lamp's glow never shows through what stands well before it (`haloBehind`).
- **Finishing pass on the graphics card** (`js/01b-gpu.js`): the game draws each frame on the CPU into small buffers,
  then one WebGL2 shader does the whole finish (palette, reflections, particle smoke and glow, fog, halos, bloom, mood
  grade, dither) and blows it up to the screen. It draws exactly the same picture as the CPU loop in `present()` (a smoke
  check compares them pixel by pixel) and takes the finish from about 9.5 ms to about 2.5 ms of CPU a frame at Medium.
  Browsers without WebGL2, or with only a software one (headless tools), use the CPU loop. `localStorage` `drift.gpu` =
  `"0"` forces the CPU, `"1"` the card. **Any change to the look in `present()` must also go into `GPU_FS`.**
- **Frame rate**: the loop draws every refresh of the screen, so a 90, 120 or 144 Hz screen gets as many frames as the
  computer can make; if frames take over 20 ms for 4 seconds at Medium or High detail, a note says where to lower it once.
- **Picture detail** (`QUALITY` in 01-core, the Detail button in the pause menu): the frame is 320x180 (Low), 480x270
  (Medium, the default) or 640x360 (High). Changing it keeps where you are in a slot of its own (`drift.resume`, so your own F5 save stays as it was), reloads
  and puts you back. Anything sized
  in pixels of the old frame (the horizon's tip, bob and kick, the gun's place, the fist, crosshair, sparks, lamp glows,
  bloom) is scaled by `RS`, so the game looks and aims the same at any detail, only finer.
- **Sights and the muzzle** (`SIGHTS`, `adsModel`, `muzzleEnd` in 04c-guns): every gun has a sight (iron notch and a
  glowing front post, red dot, holo, or a scope you look down: hollow, a red dot on the far lens). Each sight gives the
  height of its line (`eye`); aiming puts your eye on it, and the gun you aim with is a copy with anything behind the
  sight that stands above its line taken off, so nothing blocks the view. The flash comes from the real muzzle (the
  far end of whatever is round the bore: barrel, can, a maker's pipe), just beyond it, hidden where the gun is in front.
- **First-person gun**: drawn as if you looked straight ahead (`HZ_VIEW` in `drawViewmodel`), so it sits the same in
  your hands when you look up or down. The view tips at most 95 up and 120 down (further stretched the picture).
- **Bodies in motion** (`GAITS` and `POSES` in 03-voxels, `playerBody` and `enemyBody` in 13-walk): walk, brisk, back, run,
  crouch and crouch run are real cycles of 12 frames, left step then right step, and a foot lands each time the step count
  passes a whole number. The hips go over the planted foot, the shoulders turn against them, the arms swing from the
  shoulder, a coat's hem swings late; a cloaked figure walks calm, its arms almost still (`BEARING`). The ground a footfall
  covers is the gait's own (03d-gait), so a planted boot stays put (`node tools/feet.js`). Side steps, a jump with
  push-off, tuck and landing, a slide, a vault that goes over the cover, a dodge. Guards use the same frames. What a
  standing body does (guards at work, people at the market) is in 13t-acts, your own hands in 13s-hands.
- **Third person** (`shoulderCam` in 13-walkview): The camera eases back out after a wall pushes it in, follows a jump, and drops in a slide.
  Crouched or half-crouched, you move in the crouch gait (with its own aiming set) instead of gliding in the kneel. With empty hands the camera sits centred, further back and higher, and orbits freely: your
  body turns to face where you walk (`P.bodyA`). With a gun drawn it goes over the shoulder, your body faces where you
  aim, and a reticle with a dark rim and a centre dot (`tpReticle`) marks the screen centre, where shots land.
- **Footsteps** (`clankW`, `clankR`, `clankS`, `clankL` in 02-audio): boots on a metal deck, dull rather than sharp: a heel thud and the plate
  ringing low and short, a muffled scuff, then the steel hall's echo (`STEP_ECHO`: three ever duller repeats), a rattle when running, soft when crouched, a heavier clang on landing; guards' steps too. Kept
  soft, and every step is pitched apart from the last (`stepPitch`: 0.84 to 1.16, never within 0.06 of the step
  before). Steps and shots ring in the room's own echo (`ROOMS`, `roomBus` in 02b-acoustics).

## Fighting on a spacewalk (17b-evafight, data in `content/space/`)
- **Your gun works outside**: the same trigger, magazine, aim and reload as on the deck (pad: RT fire, LT aim, **Y
  reloads** out here, since X brakes). There's no air to carry sound, so shots are muffled. Every round pushes you
  back a little, and nothing slows you down after, so a long burst sets you drifting.
- **Your suit is all you have**: everything that hits you outside hits the space suit. The armour plates you wear
  under it cut each hit by their rating, then the suit's integrity takes the rest. Health isn't touched while it holds.
  The HUD shows SUIT above air and fuel.
- **A breach kills**: at zero integrity the suit tears open and the air goes. You have 6 seconds to seal it (F or
  d-pad down: one suit sealant, 1.2 s of work); otherwise you die out there, the screen frosts over and the deck
  starts again. Your suit stays as torn as it was, so you can't go out in a breached suit until you seal it; with no
  suit on, the airlock seals you into the best whole one you own.
- **Raiders** (`content/space/hull-raid.js`, `addEvaFight`): 8 s after you go out, three boarders in suits come round
  the docking module (two scavs, 80 integrity, one heavy, 150; in the ambush's crossing 64 and 120). They hang 6-11 cells off you where they have a line
  on you, jink sideways when you hold your aim on them or shoot at them, and fire bursts of three bolts (10 each, `EVAF.boltDmg`: it was 14, four hits breached
  a 50 suit), led to where you're drifting. Before each burst the visor flares red for 0.55 s and a tone sounds, and at most
  two raiders flare or fire at once (`fireAtOnce`). Their aim settles the longer they watch you (16 degrees of error at first,
  settling over 6 s); a raider you hit jinks only 3 times in 10, and one you aim at jinks about 0.7 times a second. Their
  bodies are bigger targets (`hitR`). Their suits are bright orange (scavs) or yellow (the heavy) with glowing bands, lit up against the dark. A glowing chevron marks each one (twice as big past 18 m), its suit lamp glows, and one out of view shows as a red arrow at the screen's edge. Their suits breach like yours: a round through the visor does
  double. A dead one tumbles away venting gas, and 30% of the time a can of sealant drifts free (fly into it).
  Beaten, the hull stays quiet until the deck resets. An airlock names its fight in the level (`airlock.fight`).
- **A fight you can win** (`EVA.steady`, `EVA.aimSlow`, `EVA.mouseEase`, `EVAF`): while raiders are up, the suit's stabilisers
  bleed your drift off (0.7 a second) whenever you hold no jet, so a burst of fire doesn't send you spinning off the line;
  aiming down the gun turns the look 40% slower for a steady aim; the mouse's turn is spread over a few frames
  (`mouseTurn`) so a jerky mouse turns smoothly. Measured headless (`tools/spacefight.js eva`, a bot that reacts in 0.6 s
  and turns at 1.2 rad/s with a shaky hand): before, 3 of 4 runs died (1 to 3 of the 4 suits downed, 28 to 71 s, 8 to 15 %
  of its rounds hit); now 6 of 6 won in 21 to 33 s, losing 9 to 44 of the suit's 50. Standing still doing nothing you die in about 25 s.
- **Moving in a suit** (17j-evamotion, numbers in `EVAM`): the view leans into your side jets and nods with your
  thrust, swings a touch behind every change of speed and springs back, and rises and falls with your breathing.
  Grab the hull and your gloved hand comes up and closes on it; push off and both hands shove. Each breath out fogs
  the bottom of the visor, quicker and thicker on hard boosts or short of air. Raiders move in theirs: the body only
  half follows the aim while arms and gun do the rest (lowered until they've seen you), they lean and bank into their
  thrust, their legs kick while the jets burn (lit blue) and drift loose while they hang, heads turn while they
  search, and a dead one's limbs flail as it tumbles. Hits flash white and knock bits of suit off; a kill bursts.

## Flying and ship fights (17c-flight, 17d-repair, data in `content/space/`)
- **Home on a reset** (`shipHome`, 17c): any reset of the room (going down, a load, Start over) puts your runner back in
  its dock and ends any fight out there; Start over also mends its hull and restocks seekers and chaff (event `newgame`).
- **The helm** is the console by the airlock in the west room (E, or A on a pad): your runner leaves the dock. Open
  `index.html#ship` to start out there.
- **Flying: twin sticks in space** (17u-fly, numbers in `FLY`): the view leads and the ship follows. The right stick or the mouse turns the
  view (`SH.A`, 3.4 radians a second: right round in under a second), the nose swings after it (`nose`), and the left stick moves her any
  way in that view at the same speed: on, back, sideways; Q / E down and up. She is at speed in a quarter of a second (`go`) and
  glides to a stop when you let go (`stop`). She banks into turns and slides. Shift or a stick click boosts whichever way you push.
  In a berth or caught in the lines (slack under 1) the nose is the view and turns slower (`SHIP.turn`).
- **Lock on** (right stick click, X; on when a fight starts): the view swings onto the target, also from behind you, and keeps it ahead, so
  sideways becomes a circle round it. Flick the right stick or the mouse for the next ship that way (`lockFlick`, `nextTarget`); right
  stick up and down climbs and dives. When it dies the next best one is picked. With nobody out there the button turns you right round.
  Guns lead the locked ship for you (`gunAim`); unlocked they bend a little to a ship near your aim, and the view slows near it.
- **Guns**: the cannon (RT, click: 10 a round, 7.7 a second, reach about 120 cells) and the **breaker** (LT, right mouse): 0.28 s winding up, 30 EN,
  65 damage, 1.7 times the stagger, and it kicks you back.
- **Enemies fly by your rules** (17v-wing, numbers in `WING`): they keep the distance of their job (push 30, flank 38, hang 80 cells), circle
  there with their nose on you, change their way every second or two, and roll through your fire (0.32 s untouchable), then can't for 2.4 s or more.
  One outside your view comes back round into it, fires at under half pace and nothing heavy (`VOLLEY.blind`).
- **Impact** (17w-impact, numbers in `IMPACT`). You hit them: a flash and plate where it struck, a cross there, the ship is shoved and knocked
  about, hits in a row ring higher; a breaker, a stagger and a kill hold the fight still a blink (`hitHold`). They hit you: the fight holds
  0.13 s (a big hit 0.21), you are thrown the way the round went and stagger, a plate breaks off the row under your ship
  (`platesDraw`), red burns in from that side (`#shipHurt`), and the ship that did it is ringed red. Bolts that will hit you within
  0.9 s burn white; those from outside your view are arcs at the edge (`threatTick`).
- **The stagger** (17x-reel, numbers in `REEL`): a hit on you is one movement. The bolt bursts on the plate it really reaches (`hullPoint`;
  the breach to weld is there too), she shudders white through the freeze, then is thrown over away from the blow and carried across
  the view, plates spinning off, engines and guns dead for 0.3 to 0.6 s, the wound glowing; the engines catch and she swings level
  (0.62 s). A two-plate hit rolls her right over (1 s). A roll cuts it short. Bolts that touch her outside her middle, or during the
  mercy after a hit, glance off with a tick (`glanceOff`) and cost nothing.
- **The Pilot tree** (15j-pilot, tree "pilot" in `content/skills.js`, its own page "Ship · Pilot" in the Skills screen,
  rows opening on the Reflex + Focus average): you start a pilot with only guns, thrust, boost and turning. Burner
  discipline (boost burns 30% less EN) is the root; under it Target lock (a missile lock builds on the ship you are locked on to; then Seekers, Jammer: seekers after you turn 30% slower)
  and Quick boost (then Chaff, which clears every bolt within 45 cells, and Perfect boost, then the signature Counter). Without a perk its button says where to
  learn it. Ship kills give 60 XP, raider kills on a spacewalk 30.
- **Enemy ship types** (`content/space/ship-types.js`, `addShipType`): each type says its model, hull, speed, turn,
  stagger, temper and guns. Dart (small, fast, swarms), cutter (fans, sweeps, walls), lancer (hangs back; charges a
  rail shot: a fast line of bolts), hornet (mine clouds that drift and stay, flak that bursts into rings), reaver
  (turret fans, rings, spirals, seekers), warden (a frigate boss: fans, a wheeling cross, triple rings, homing orbs,
  flak). A fight names a type per ship and may change any number for that ship. Models in 18p (`SHIPS`).
- **The ladder** (`content/space/ladder.js`): the training deck's helm flies fight "ladder": dart pack (1), cutter
  raid (2), lancer line (3), hornet nest (4), reaver hunt (5), the Warden (6), in order (`SHIP_ST.ladder`, saved).
  Past the top the last two come round by turns, denser each time (danger +0.25: more bolts, shorter waits).
  `index.html#ship=ID` flies one fight to try it.
- **Bullet hell: moving is the fight** (17c `SHIP`, 17k-volleys `VOLLEY`): your hull counts hits, not damage: 8 plates (a
  fight may set `plates`; the ambush 5). A bolt takes one, a seeker or a hard ram into a rock or a hull two (other ships only shove you), a scrape none (`shipHit`), and
  the next bolts pass through you for a second (`mercy`). Only your middle is hit (`core`, 1.1 cells, the small bright mark
  in the chase view); a bolt that passes inside 3 (`graze`) is a graze: 7 EN back, and every 50 mend a plate
  (`STRAIN.graze`, `mend`). What a hit does to you: Impact, above.
  Bolts are slow orbs (46, `bolt`), each pattern its own colour, at the same pace whatever their ship does. They are aimed
  true at where you're heading, so holding your line gets you hit and changing it doesn't; no gun fires closer than 5
  (`near`), and all guns run 1.7 times their type's pace (`tempo`). Cutters throw fans, sweeps and walls (a 9 by 9 block
  with one hole to fly through). The reaver charges (sparks, a
  tone), fires two rings, then a spiral.
  With Perfect boost, a bolt that goes through you mid-dodge is a perfect dodge (`shipdodged`): the dodge's EN back, the
  dodge ready again, and 0.5 s more of bolts passing through you (`STRAIN.perfectIfr`). With Counter (Pilot) time slows
  for 2.2 s, you turn at nearly full speed, and your cannon fires twice as fast and staggers double. The pause menu's Controls screen has a Flying tab.
  Check the balance with `node tools/spacefight.js fight ID`: one bot flies straight at them, one weaves (`botWeave`).
  The weaver should win up to the reaver hunt and the straight one mostly lose; after changing a pattern, run it.
- **The duel** (17t-duel, numbers in `DUEL`): you always have the **roll** (17u `FLY.roll`; A or Space where your left stick points, straight back
  when it rests; LB / RB to that side): a hop of about 14 cells in half a second with a full turn of the ship, and for the first 0.34 s
  nothing hits you (she glows). It costs 26 EN; Quick boost (Pilot) makes that 30% less and 0.48 s safe. **Patch kits** (d-pad down or R): 3 a flight, 1.2 s, 3 plates; you fly at half speed, can't shoot, and a hit
  or a roll breaks it off (the kit is kept). **Their side**: fans are light attacks (a flash, then bursts); every other pattern
  is heavy: it winds up glowing in its own colour, fires, and leaves the ship **open** (yellow brackets, venting: slow, guns quiet, 1.4x
  damage), times in `VOLLEY.heavy`. At most two ships wind up or fire a heavy at once. A stagger breaks a wind-up off. Ships of 1000 hull or
  more have a bar with their name (`bossHud`).
- **Everything is solid** (17r-solid, numbers in `SOLID`): rocks, the wreck, haulers, buoys, the station, the fleet's old hulls, the
  Holdfast, the big ship, hulks and every enemy. A ship is tried as balls along its hull (`shipBalls`) against the thing's own boxes, is
  pushed out and slides along it (`shipPushOut`); your runner moves in steps of 0.6 cells so no speed gets her through. Only
  ramming a rock or a hull at 17 a second or more costs plates; another ship just shoves you. Cutters keep out of things too, and the chase camera comes in when something big
  is in its way (`camClear`).
- **Energy and stagger** (17i-strain, numbers in `STRAIN`): boost and quick boosts run on EN (100). Boost burns 34 a
  second, each roll costs 26; it comes back 42 a second 0.7 s after you stop.
  Run it dry and the engines choke (EN OUT) until it's back to 34. Your hits build stagger on them; it drains once they
  stop for 1.4 s. Fill a cutter's (320, a reaver's 700) and it's STAGGERED for 2.4 s: it drifts and tumbles, can't steer
  or shoot, a lock on it builds three times as fast and it takes 1.8× damage. A yellow bar under the target's hull bar
  shows it. You are never staggered.
- **Kills** (17g-spacefx): a kill breaks the ship into its own pieces, spinning off, the big ones burning, with a ring of fire and more
  blasts after.
- **The cutter raid** (`content/space/cutter-raid.js`): two come at you 6 s after launch, and a reaver gunship leads them in 35 s later. The
  reaver's turret swings to follow you and fires whichever way it points, and it lets go of seekers three at a time (pattern `salvo`).
- **Balance** (`tools/spacefight.js fight ID`): a bot that locks on and flies straight in lost 10 of 12 runs of the cutter raid, lancer line,
  hornet nest and reaver hunt; one that slides and rolls won all 12.
- **Ship models** (`SHIPS` in 18p-cutspace): your runner steps down to a needle nose, with a blue canopy, swept
  wings with gun pods, two engine pods on pylons that swing with the stick and forward when you brake, a tail engine
  and a dorsal fin. Cutters are dark spines under red armour with mandible guns and forward-swept blade wings that
  fold up when they run. The reaver is half again a cutter's size, plated red, with side sponsons, a turret and a
  radar dish that never stops turning. Moving parts are tagged boxes (`anim` in a model; 17a `drawModel` poses them).
- **The sky has no sun** (`drawSky` in 17-eva, `spaceWorld` in 18r-cutfleet): black, far stars, the fleet's old hulls with
  pin lights at several distances (they slide against each other as you fly) and the Concord far off, a sphere in two rings.
  One shared place makes it for flight, the spacewalk and space cutscenes with no world of their own; it returns the glows
  for the post pass (no halo at a sun: there is none). A fight may name its own world (`world: { fleet, concord }`);
  `SPACE_WORLD` is the default (fleet seed, how calm and how far the lights, the Concord's place and glow). Hulls are lit
  from the Concord's side (`spaceKey`). About +1.5 ms a frame (`tools/flighttime.js`).
- **The space round you** (17h-field, numbers in `FIELD`): open space (no planet, no sun) with a field of 46 slowly
  turning rocks east of the station, a fifth of them veined with glowing blue fuel crystal; a hauler broken in
  three, tumbling, dark but for blinking lights and spitting sparks; haulers crossing far off on their lanes; nav
  buoys blinking along the way out from the dock. Rocks and the wreck are solid: rounds and bolts spark off them,
  seekers burst on them, hitting one bounces you off (over 6 m/s it hurts), cutters steer round them, and they block
  locks both ways: put a rock between you and a cutter to break its lock. Dust motes streak past by your speed, and
  boosting widens the view and drops the camera back.
- **Ships take many hits**: a cutter has 190 hull (the reaver 320), 24 rounds from your cannon. Your runner has
  8 plates (above); they lock you in 1.8 s. A hurt cutter smokes, then burns.
- **Damage stays**: every hit leaves a breach on the runner's plates where it struck (`SHIP_ST.spots`). Your hull is
  what the breaches haven't taken. Below 30% the guns jam now and then.
  Breaches smoke as you fly, are saved, and survive a reset. Lose the runner and you wake on the deck: the crew towed
  it in at a third of its hull, breaches and all.
- **Walking your runner** (17f-cabin, `content/levels/runner.js`): out in the open, with no fight on and under
  6 m/s, B (E) stands you up. The autopilot squares the runner up and holds it there, and you walk Runner Seven: **the same ship
  you see from outside** (inside + `RUNNER_GEO.shift` = outside, `content/ships/runner-near.js`), one small, worn hull from end to end.
  At the stern the drive room, the drive's round casing glowing in the end wall, machinery, a leak over a bucket; beside it the lock with
  the outside's own yellow hatch, wheel and port (a spacewalk round the runner where it hangs, to weld its breaches); then the hold, where
  you live: galley (a ration, +25 health a minute), bunk (full health; the last courier's marks cut into the frame at its foot), table,
  closet, racks of cargo; a steep stair along the south side, the desk and the lockers (rounds back to 90, stims to 3) under the bridge;
  and two cells up the bridge, your head in the glass bubble: from its rail you look down the whole ship, from the seat over the console
  at the real space outside. Ribs, cove, trunk, bubble and hatch are the yard kit in `js/13wd-runnerkit.js`, the furniture
  `js/04i-ship.js`. Outside she's dingy too: dark plating, patch plates, rust runs and soot (`RUNNER_WEAR` in 18p-cutspace). The helm
  puts you back in the seat where you left off, in the cockpit view.
- **The cockpit view** (17l-helm, V or d-pad up; always after sitting down at your own helm): you sit in the runner's
  nose behind the glass: the roof and its ribs overhead, the canopy frame, the flight console in front with three live
  screens: the scanner (contacts round you, the target ringed, a hulk amber, the dock green), hull, energy and
  breaches on the left, seekers, chaff and the lock on the right. The cockpit lags your head: it swings against turns
  and sinks back under thrust.
- **Docking** (17m-dock): docking at the station and boarding a hulk play a short shot from outside first. The
  autopilot swings the runner round and lines it up, cold-gas thrusters puff it in, then it backs stern-first into the
  dock's clamps, or settles over the hulk's back and lowers its collar onto the spine. Amber lamps go green, a clank,
  a hiss: hard seal, and the screen goes dark. E, Space, A or B skips it.
- **The bridge** (17p-bridge): in a ship you walk (a level with a `bridge`), sitting down at the helm keeps you inside her. Her deck, the
  people aboard and the consoles stay round you, and the glass shows the real space outside, drawn from where your eye is. While she is held
  the mouse turns your head; once she flies it turns her. V slides the view out through the canopy to behind her and back. On a long burn
  you may get up (E) and walk about: she flies on, and what waits at the end waits until you sit again. The same holds for anyone aboard: their
  scene goes on whichever way you look (captions, 09b, say what you can't see being said).
- **Out of the berth** (17q-berth, a fight's `berth` data): no shot of a ship leaving; you do it. She lies in the hall you walked down
  into, held by her clamps, dark. E wakes her (the helm coughs and lights), the keeper speaks on the radio, E lets go of the clamps, the great
  door parts on the lane and the Concord, and you fly her out, slowly (`BERTH.limit`), scraping the walls if you like. Once clear, the
  view slides out behind her unless you chose one yourself.
- **The lane** (17n-lane, a fight's `lane` data): the Holdfast you fly out of (the fleet's hull builder in worn slate plate; on its
  flank frame ribs, deck lines, plates that don't match, bands of mostly dark windows, cable trunks, panels and masts, a hole for your
  berth's hall and two neighbour berths; `LANE.look`. Big plates stay dark slate: a bright or green one breaks up into speckle in the
  distance haze), and lane buoys in pairs. Clear of it, E lights **the long burn** (`burn`): the hours run by in about half a minute as lamps, dust
  and the fleet stream past, the Concord grows, the readout counts down (`CONCORD 6.0 h`); you may drift across the lane, push her a little
  or look round. Then the lamps end: a few dark buoys, and then none.
- **Feel**: a hit on you puts a red arc at its side of the view and throws the camera away from it, sparks and chips fly off
  her plates, the hull bar flashes; under 30% hull a klaxon sounds and smoke trails (`SHIP.hurt`). A kill flashes, kicks the
  view and slows time for 0.13 s to a third (`SHIP.kill`, `killFeel`). Your own hits show a bigger X, red on a kill. "Not
  learned yet" is told once a flight, then a soft click.
- **A ship too big to fight** (17s-bighull, a fight's `big` data): it lies dark where the burn ends (`bigLie`; it waits there until you
  arrive) and slides across the Concord, so you see it as a hole in the light. Then it hunts you: its nose on you, a little below, closer all
  the time (`far`, `close`), its hull coming out of the dark (`BIGS.dark`, `glint`), the red slit of its bridge awake and two searchlights
  feeling for you (`beamDraw` lights whatever lies in the cone). In a light you are locked on 1.7 times faster (`BIGS.found`). Its plates stop
  rounds, you bump off them, cutters and rocks go round it. Raiders with `from` launch off its deck, those with `pass` come past you close by
  before they fight, and every raider's drive leaves a line of light (`trailTick`), its red slit burning when it looks your way (`raiderEye`).
- **Parts torn off** (`shipShed` in 17g, a fight's `shed`): under a share of her hull a gun or an engine is shot off her. It tumbles away, the
  stump smokes and sparks, she pulls to that side (`SHIP.pullBy`) and one gun fires slower.
- **The loss when a story holds it** (17o-snare, `snareStart`): she is caught, not blown apart. You keep the stick (weaker and weaker), your
  guns and V all the way: the drive coughs and dies, the big ship comes in under you, its deck lamps wake row by row (`bigWake`), lines bite
  into her (`big.lines`), winches haul her down between its bulwarks, the view goes in to your seat, she strikes the deck, dark, and the
  fight's `done` runs once. Numbers in `SNARE`. `snareStart(done, true)` is for one who gave up: nothing hits her.
- **Fixing it**: come back to the dock slowly (B / E at the prompt). Then either go out the airlock and weld the
  breaches yourself (the runner sits in the dock past the docking module; each breach glows and sparks, an orange mark
  shows the nearest; float up to it, E or B, and hold still: 1.5 s a plate), or ask the **dock crew** by the
  helm to patch it all (5 power cells a plate). The stall restocks seekers (30 PC) and chaff (8 PC).

## Boarding (17e-board, `content/levels/raider-cutter.js`)
- The cutters' leader isn't blown apart when its hull runs out: its engines die and it drifts, smoking. Once the
  other cutters are gone, come alongside it (within 16 cells) under 10 m/s and B (E) boards it.
- Inside is a level like the deck, played on foot with your own health, rounds and kit: the lock you cut in by, a
  hold of stolen cargo to fight round, a spine corridor with the bunks off one side and the dead engine room off the
  other, and the cockpit at the bow. Low ceilings, red emergency lamps. Four of the crew are aboard (one heavy in the
  cockpit), with the same AI and stealth as the deck's guards: sneak or fight.
- The strongbox in the cockpit holds their take (60 PC, 2 seekers, a can of sealant), once. The lock takes you back
  to your runner, beside the hulk, with the fight won; fly home and dock. Going down inside starts the boarding over.
- A ship in a fight's data with `board: "<level id>"` can be boarded; the level gives `boardExit` and `strongbox`.

## Health, armour and takedowns
- **Health** is 100. A guard's bolt takes 14 (about seven drop you with no armour), a pulse charge 50 close or 17
  further off. Out of a fight you heal back to half, 5 at a time.
- **Stims** (`js/14b-heal.js`): F or d-pad down uses one; it heals 40 over 1.5 s. You start with 2 (`stat("stims")`),
  a guard you drop leaves one 35 % of the time (a red and green pickup), and the stall sells them. The HUD shows how
  many you carry.
- **Armour** (`js/14-armor.js`, chest pieces in `ARMORS`, the rest in 18a-gear) is not a pool of points: each piece
  has an armour rating, and a hit is cut by the rating where it lands: rating / (rating + 100) (`ARMOR.k`), so 20
  stops about 17%, 50 a third, 100 half. Where a hit lands is rolled (`ARMOR.at`: head 15%, chest 50%, arms 15%, legs
  20%); a blast hits everywhere and uses the average (`armorProt`). The helmet guards the head, chest armour the chest
  (Scrap wrap 15, Weave vest 30, Bulwark plate 60; heavier is slower), arm and leg plates the limbs. A hit with armour
  piercing (`h.pierce`) counts the rating lower. The hit wears a point of durability off that piece (`S.ap` is the
  chest piece's durability). Then Endurance and perks cut it further (`dmgTaken`). The Character screen shows how much
  each place stops. Your rounds have armour piercing too: the long rifle (50%) and hand cannon (30%) get partly past a
  guard's helmet and plates (`armorPierce`, `shotDamage`).
- **Stamina** (`staminaTick` in 13a-move, `MOVE.sprint`): a full stamina is 8 s of sprinting (Endurance stretches it,
  `stamina`); run dry and you're winded (no sprint) until it's back to 30%. It fills in 4 s once you stop. A bar shows
  over health while it isn't full.
- **How guards move in a fight** (`AI` in `js/13c-ai.js`): while aiming at you they side-step at a walk (`AI.strafe`
  0.85), changing pace slowly, then stand and fight at each spot for 0.8-1.8 s (`AI.hold`). They don't stand in your sights: with your aim
  resting on one for half a second, when one is hit, or when you charge one, it side-steps about a metre out of the
  line, still facing you, then waits 2-3 s before it can do so again (`evade`, `dodge`, `AI.dodge`). A guard you are
  rushing (closer than `TAC.close`, 4 m) barely pauses between bursts. Falling back to cover in
  sight of you, they jog backwards (`AI.backoff` 1.3) still facing you and shooting; out of sight they run. Being nudged apart never speeds a side-step up.
  A side-step has its own leg cycle (`SIDE8`, legs in `POSE_SIDE`): the feet open wide and close again with one foot
  lifted, played backwards for the other way, and the body stays upright instead of leaning into it (`enemyBody`).
  Three rules hold for every guard: its feet always keep up with its body (`walkStep` advances the step cycle by the
  ground covered over the gait's reach, 03d-gait: about 3.5 steps a second at a calm walk, brisk above 1.05 cells a second,
  a run above 1.8; a footstep sound on every foot that lands; backing off plays the walk backwards); its gun is up whenever it may shoot (`aimsGun`: in a
  fight, in cover with you in sight, and through the warning and the burst), and it fires only after the gun has been
  up for `AI.raise` (0.18 s); every bolt and flash leaves the tip of that gun (`guardMuzzle`).
  A guard sprinting the last stretch to cover may drop into a slide (`slideStart`, `slideTick`, numbers in
  `AI.slide`): feet first in the slide pose, leaning back, gun down, slowing to a stop about a metre on.
- **Guards talk to each other** (`SHOUT` in `js/13b-stealth.js`): a guard that spots you shouts. Guards within 10 cells
  (7 through walls) that can see you join the fight and shout in turn; the rest are nearly sure and come to where you
  were seen. A guard that starts to wonder ("Who's there?") makes a partner within 5 cells a little wary too.
- **Edge of sight** (`PERIPH`): past their view cone (up to about 120° off) guards still make you out close up, at
  under half speed. Once they half-see you they turn their head toward you, faster the surer they get.
- **A silenced shot is still seen**: a guard looking your way within 12 cells notices; within 6 it spots you outright.
  A loud shot always carries at least 10 cells. Sight reaches 12 cells standing, 7 crouched (in full light).
- **An unsilenced shot** carries 18 cells: everyone who hears it spins round to look (and is nearly sure), and those
  who can see you open fire. Running is heard within 7 cells (3 through walls), and they turn toward the footsteps.
- **Takedowns** need the punch button held for 0.6 s close behind someone unaware; a tap does nothing there, and E or A
  only ever talks. A takedown deals `stat("takedown", 150)`: enough for a trooper or a citizen, but a heavy (230) lives
  through it badly hurt and fights back. A strength stat will add to it later.
- **Sight:** guards see you out to 10 cells standing (5.5 crouched) in full light, their meter fills faster and drains
  half as fast, and once they've seen you they track you for 1.2 s after you break sight and search for 14 s.
- **A fight is heard** (`FIGHT` in `js/13b-stealth.js`): a guard's gunfire carries 18 cells (those within 7, or 10 in
  sight, join the fight; the rest come to look). A guard who is hurt, or killed while fighting or already hurt, screams:
  heard 10 cells off (6 through walls). A clean one-shot kill or a silent takedown makes no cry. And if any guard is
  fighting you for 6 s in total, the whole deck goes on alert even if nobody got the radio call out.
- The room starts on **seven guards** (two heavies) for testing; the console still cycles the setups.

## Run and gun (`js/13a-move.js`, numbers in `MOVE`)
You start from zero (`START` in `content/skills.js`): the dodge (`dodges`), slide (`slides`), wall jumps and air dodge
are locked until a perk gives them, and killcams only roll with a killcam-chance perk. The moves below are with them.
- **Wall jumps:** jump while in the air next to a wall to kick off it, away and up (you keep your speed along the wall).
  Not off the same wall twice in a row, and at most three before you land.
- **Air dodge:** one dodge per jump (a fresh one after each wall jump); it also lifts you a little.
- **Dodging bolts:** for 0.4 s from the start of any dodge (3% longer per point of Reflex, `dodgeIfr`), guards' bolts pass through you ("Dodged!", a `dodged` event).

- **Skills and levelling** (`js/15b-skills.js`, tables in `content/skills.js`): five stats and their skill trees.
  - **XP and levels**: guard kills give XP (shot 25, punch 30, takedown 40, +10 for a killcam; `XP_FOR`); each level
    gives one stat point and one perk point (`LEVELUP`). For now `LEVELUP.free` is on: you start at zero in every stat
    with points that never run out, to test with (`SK.free`, saved).
  - **Stats** (`STATS`, 0 to 10): Body (health, less kick, punches, takedowns), Endurance (less damage on top of armour,
    stamina, air on a spacewalk, stims), Reflex (aim speed, movement, reloads, dodges), Nerve (stealth, disguises,
    bluffs, takedown speed) and Focus (critical hits, spread, quieter shots, slow motion). Critical hits: `critCh`
    chance a round hits `critMul` (1.5×) harder (`shotDamage`).
  - **Trees** (`TREES`): real trees, one root at the top and branches that split and never join. A perk needs a rank of
    the one above it (`up`), and its depth (tier) needs the tree's stat at 0, 2, 4, 6, 8 (`TIER_NEED`). Each stat has one main
    tree (`main: true`): Body (Juggernaut), Reflex (Acrobatics), Nerve (Infiltration), Focus (Sharp eye), Endurance
    (Tough). There are no side trees and no weapon trees for now; they were cut to be redone later. A perk with `guns` only works with those gun types in hand; one with `when` only in a
    moment (still, firing, slow motion, low health, mid-dodge or slide, light armour); `skillLive` switches them.
  - **Perks are abilities, not bigger numbers** (sem's rule): a perk mostly lets you do something new, and its ranks
    are stages (`per` as a list: each rank adds its own stage; `stages` says it in words, shown in the Skills screen).
    A perk's `per` multiplies by its factor a rank (`mul: 0.6` = down to 60%), unlike a stat's per-point deltas.
    Plain % perks are kept for roots and a few rare cases.
  - **Abilities** (`js/15c-abilities.js`, `act` on a perk, numbers in `ABILITY`): shoulder charge (Battering ram), dodge or
    slide to finish a reload, vanish after a quiet kill.
  - **Tough** (Endurance, `js/15i-tough.js`, numbers in `HARDY`): **Patch up** (root): B, or hold d-pad down (a tap is
    still a stim), bandages you every 30 s, even mid-fight: 20% of max health at the end of a 1.3 s bandage, never
    past 75%. Your hands are busy (gun lowered, no firing, `P.busy`); first person shows the left forearm wound in white
    cloth, third person the `bandage` arm poses (`P.bodyM`), with a cloth-tearing sound. Stims stay for everyone, also
    while sprinting. **On reserve**: winded, you can still sprint (stat `reserveRun`), at 4 health a second, down to a
    fifth of your health. **Long breath**: stamina × 2 (sprint drains half as fast). **Ignore pain**: after a minute unhurt,
    hits in the first 3 s of being hit again do half damage. **Take a life**: a kill within 2.5 cells heals 15%. **Blood
    scent**: a close kill gives 5 s of 30% less damage and 10% more speed. **Adrenaline**: a hit that takes you under
    half puts you at 70%, then 10 s of half damage, 20% faster moving and 30% faster reloads; every 90 s.
    **Last breath** (signature): at 0 health you fight on for 6 s on 1 health (grey screen, throbbing edges, a fast
    heartbeat, hits do nothing); a kill brings you back to half health, else you go down; every 90 s.
  - **Acrobatics** (Reflex, `js/15e-acrobatics.js`, numbers in `ACRO`): Dodge (double-tap; i-frames enough to rush a
    room, a hefty cooldown, never slows time), Slide, Slide shot (stat `slideAim`: a slide neither lowers the gun nor
    spreads rounds), Dodge reload (15c), Wall jump (two kicks and an air dodge), Wall grab (jump at a wall pushing into
    it: hang still for 2.5 s, then slip down; Space kicks off, crouch or back drops; a hanging pose, the gun lowered),
    Wall run (sprint along a wall in mid-air: run on it for up to 0.9 s with the view tipped away from it; you
    really stride on it: the step count runs on, so the head bobs, each footfall sounds and your body plays the run
    cycle with its feet on the wall's face, tipped out from the wall (`WALLBODY` in 13-walk); the run keeps to the wall
    it started on and steps off at a post, a corner or a doorway; jump off or drop), Perfect dodge (slides and wall runs give i-frames too, 0.25 s; the Slide perk alone gives 0.15 s, `ACRO.slideIfr`; a bolt inside them gives 0.6 s more i-frames, `ACRO.slip.safe`, and slows the world
    to 30% while you keep 35% more of your own speed through `focusSelf`, 4 s cooldown). Perfect dodge also chains the moves (`chainMove`): a slide or a wall
    run makes the dodge ready at once, and a dodge readies the slide and the wall run again, to weave through gunfire.
    A build's `bulletTime` now counts as having Perfect dodge. In third person a dodge throws your body into a wide lunge leaning the way you
    go (`DODGE_BODY`), and any leaning body (yours or a guard's) is lifted so its leading foot never sinks into the
    deck (`voxAxes`, `lowOf` in 03). Reflex also speeds gun swaps and drawing (`swap`, base 0.33 s).
  - **Infiltration** (Nerve, `js/15f-infiltration.js`): you start with no takedowns. **Takedowns** (root): a choke from
    behind with a few seconds of struggle; heavies can't be taken; elites only lose their armour and reel. **Crouch run**
    (sprint while crouched, low and quiet), **Running grab** (E by a body while crouch running throws it over your
    shoulder, where it rides across your shoulders behind your head, leaning and bobbing with you, never through you), **Untraceable** (a long shot sends guards to a false spot: they search it, but a false trail is never shot at, pinned or charged, 13c `lkGuess`), **Smoke screen** (crouched in thick smoke that
    nobody saw you enter, guards can't see you; leave low and unseen and they lose you; thermal sights aren't fooled;
    smoke from N smoke bombs and from broken barrels, tanks and pipes), **Quick takedown** (instant, silent, heavies
    too), **Vanish** (signature: a takedown makes you invisible for 5 s).
  - **Stats scale their own moves** (the `per` of each stat in `content/skills.js`, read with `stat` in the tree
    files): a point of Reflex makes the dodge ready 6% sooner (`dodgeCd`: 1.4 s with the perk, 0.56 s at Reflex 10)
    and a wall run and wall grab last 5% longer (`wallRunLen`, `wallHold`); Body holds a human shield and keeps
    rammed guards down 5% longer (`shieldHold`, `ramDown`); Endurance makes a bandage heal 5% more, the reserve
    sprint cost 5% less health, and Patch up, Adrenaline and Last breath ready 4% sooner (`patchHeal`, `reserveCost`,
    `toughCd`); Nerve makes a false trail last 8% longer (`traceLen`);
    Focus readies the room tag 4% sooner (`tagCd`). Fairness rules: a weak spot only counts on a guard you tagged,
    Deadly weak spots never kills a heavy or an elite outright, and Gun kata's second rank is every other round a
    crit, not every round.
  - **Juggernaut** (Body, `js/15g-juggernaut.js`): **Lean** (root: leaning from cover raises armour; with a pad, aiming while pressed up against a wall or tall cover leans you round its open side by itself, `autoLean` in 13a), **Killcam** (4
    kills in a minute; i-frames after), **Battering ram** (sprint into guards and through crates and cover, not
    explosives or pillars; special enemies stay up), **Human shield** (E grabs a guard in a fight; it takes half of each bolt and bursts apart after five;
    E shoves it down), **Heavy but quick**, **Walking reload**, **Intimidation** (3 quick kills: nearby guards panic),
    **Killcam chain** (signature: a killcam every 2 kills). Body's `carry` raises the spare rounds and stims you hold.
  - **Sharp eye** (Focus, `js/15h-sharpeye.js`): **Tag** (root: Y, or a tap of d-pad right; tagged guards show through
    walls), **See bullet drop** (an impact marker with the distance while aiming), **Tag the room** (rank 2: the whole
    building), **Sight lines** (tagged guards' view cones), **Weak spots** (head and back glow; 50% crit there; crit
    chances never add up, the highest wins), **Deadly weak spots** (×2 crits, a chance to kill outright), **Shoot
    through** (signature: rounds pass walls up to 1.2 thick, at 75% damage).
  - **New stats perks read**: `stamina`, `breath` (17-eva air), `stepNoise` (how far your sprint is heard, 13b),
    `vaultT`, `sneak` (sneak-shot multiplier), `critCh`, `critMul`, `armorRating`, `armorHead`, `freeShot` (a shot
    that doesn't use a round), `flinch` (how far a hit knocks your aim), `dragSpeed`, `killcamChance`.
  - **For other systems to read**: `stat("price", 1)` (shop prices, `priceOf` in 13k), `stat("disguise", 1)` (how long a
    disguise holds), `stat("persuade", 0)` (added to the chance a lie lands), `stat("intimidate", 0)`,
    `stat("speech", 0)`, `stat("dmgTaken", 1)`.
  - **Test levels**: `testLevel(lv)` counts points again and spends them the way your build would (`PLANS`: stats in
    turn, then its trees top down). `node tools/rush.js 8 build=runGun level=20 setup=3` charges five guards with that
    build and level.
- **Builds** (`js/15-builds.js`, `BUILDS`): until gear and skill trees exist, a build stands in for a character built
  around one way of fighting: one source of stat modifiers plus a starting kit (armour, health, rounds, noise-makers).
  The start screen and pause menu no longer pick one (tests call `pickBuild`); picking resets the room. Saved. Ten, plus
  Base: Run and gun (the default), Ghost (stealth), Gunslinger (pistol), Marksman (scoped, one shot per pull),
  Rifleman (full auto), Brawler (fists and takedowns), Breacher (8-pellet scatter gun, plate), Juggernaut (200 health,
  plate, a big fast gun, slow), Augment (implants: dash, high jumps, regeneration, bullet time) and Saboteur
  (noise-makers). Gun traits read through `stat()`: `fireCd`, `semi`, `pellets`, `recoil`, `zoom`, plus `damage`,
  `spread`, `mag`, `reload`, `gunNoise`; close in: `melee`, `meleeCd`, `takedown`, `takedownHold`; you: `stealth`,
  `maxHp`, `regen`, `ammo`, `decoys`. Bullet time: a bolt through your dodge slows the world to 30% for 0.9 s
  (`slowMo`, `timeScale` in `js/13g-feel.js`). Each build carries its own gun (`gun:` a model in `GUNS`, `js/04c-guns.js`, built at 1/300 of a cell per voxel from shapes of modern guns, then worn by `gunWear`: chipped edges, scratches, dark rust and grime patches, tape bands): pistol (Base, Ghost, Brawler, Saboteur), compact gun (Run and gun), hand cannon (Gunslinger), scoped rifle with a scope view when aimed (Marksman), assault rifle (Rifleman), double-barrel scatter gun (Breacher), heavy gun with a drum and four barrels (Juggernaut) and smart gun (Augment). Smoke and the
  bots check the base numbers.

- **Weapons** (`js/15a-weapons.js`): eight types (`WTYPES`: sidearm, hand cannon, compact gun, assault rifle, long
  rifle, scatter gun, machine gun, smart gun), each with five variants (`WVARS`: name, line, glow colour, changes,
  suppressor). A build says which type it carries; T
  (pad: d-pad up) switches in play. Their numbers are stat modifiers from the source "weapon". **Weight** (`WHEFT`): a big gun
  hits harder but is slower to run, turn, aim and draw with, sways more and takes longer to reload; a small one is quick
  and hits softer. Put away, a gun weighs nothing. Stats: `gunPace`, `aimSpeed`, `swap`, `heft` (0 to 1). Features read by the
  shooting code (`js/13-walk.js`): `burst` (rounds per pull), `spinUp` (seconds to full speed, up to 2.5x),
  `splash` (exploding rounds, `splashAt`), `headMul`, `stagger`, `leech` (heals a share of damage), `selfLoad`
  (rounds per second back into the magazine) and `seek` (rounds bend toward the nearest guard, `seekBend`). Only
  suppressed variants are quiet (`S.supp`).
- **Bodies** (`gunBody` and the piece tables `RECVS`, `BARRELS`, `STOCKS`, `MAGS`, `GRIPS`, `FORES`, `SIGHTS` in 04;
  each variant's choice in `WBODY` in 15a): every one of the 40 guns is built from its own receiver, barrel, stock,
  magazine, grip, fore-end and sight, so no two share a silhouette. Corp guns keep their shape and get white panels.
- **Makers** (`MAKERS` in 04, who built which variant in `WMAKERS` in 15a): who built a gun decides its body. Station
  issue is clean polymer (and the only one painted); scav-built has scrap-wood furniture, an open frame stock, cord
  wraps and a bare pipe barrel; corp guns are a sealed smooth shell with a glow seam and no stock; relics are blued
  steel, dark wood, brass and a long barrel, with a cylinder on handguns. Every type has at least three makers.
- **Recoil and feel** (`WKICK`, `MAKER_FEEL` and `WSOUND` in 15a; `KICK0` and `kick()` in 13-walk): each type kicks its own
  way, through stats `kick_up`, `kick_ramp` (more climb as a string goes on), `kick_drift`, `kick_wave` (a learnable
  side sway), `kick_jitter`, `kick_recover`, `kick_ret` (how much settles back), `kick_shake`, `kick_punch` and
  `kick_flash`. Makers change it (scav rough, corp smooth with an energy beam, relic heavy). Each type has its own shot
  sound (`gunL`, `gun`, `gunH`, corp `gunE`), and tracers take the variant's glow colour.
- **Each variant's handling** (`WFEEL` in 15a): multiplies its kick to fit what it does, and sets how fast it comes up
  to the eye (`aimSpeed`), how fast you move with it (`walk`, `run`), how big it sits in your hands and its own shot
  sound. Hush-7 barely moves, Ricker .50 snaps up and settles slowly, Scav auto sprays, Rail lance hums with no kick.
- **Tech effects**: `beam` (a lingering line, `addTrail` in 13-walkview), `pierce` (Rail lance: through up to two guards in a
  line) and `arc` (Arc burst: a hit jumps to the next guard within 4.5 cells for half damage), all in 15a on "shot".
- **Looks**: each variant has its own add-on parts and paint (`WLOOKS` in 15a; the parts are `GUN_PARTS` in 04: cans,
  drums, coils, spinners, cables, plates, scopes…, placed at each gun's anchors `k.at`). The old armoury screen is gone: your footlocker on the training deck holds every gun type (18g, `takeGun`): take one and it's your main gun, saved; the variants of the guns you carry are in the Inventory, or T in play.

## How moving works (`js/13a-move.js`)
- Speeds are in cells per second (a cell is about two metres): walk 2.1, back 1.45, sideways 1.8, sprint 3.7.
  Diagonals are no faster. Crouching halves your speed; aiming slows you to 60 %. All in the `MOVE` table.
- You speed up and slow down at a set rate (`accelBody`): about 0.13 s to full walking speed, 0.15 s to stop, a bit
  quicker when you reverse. No ice, no snapping.
- Slide: crouch while sprinting. A short boost, then you glide and slow down; you stay low, and you're loud.
- Dodge: a quick burst sideways or back with a cooldown; enemy shots spread wider while you dodge or slide.
- Collision (`bodyMove`): you are a circle, pushed out of walls, closed doors, props and other bodies, in small steps.
  Only the part of your speed going into a wall is dropped, so you slide along walls and round corners. The same code
  moves the guards.
- Head bob dips once per step (less when crouched or aiming); a slide or dodge ends with a small dip. Footsteps sound
  once per step.
- Vault (`js/13aa-vault.js`, numbers in `VAULT`): Space (A) goes over cover only when it is meant: on your feet, within an arm's reach,
  square to it, pushing on or standing, and with free floor right behind it. Only solid cover made for it (`vault` on the model: crates,
  barriers, chests, benches, drums, rails), never a bucket, a cup or furniture. You go straight across from the speed you came with to the
  speed you leave with; your eye keeps over the top; a crate (0.8 s) takes longer than a rail (0.45 s). A rail at the edge of a higher
  floor drops you off it, and you fall. It makes a little noise. Coming down on top of something out of a jump you go on off it
  (`comeDownOn`). In third person the hand rests on the cover and no part of the body goes through it.
- Jump (Space, or A on a pad, when there's no cover in front to vault): about 0.44 cells high and 0.6 s in the air.
  You keep your speed (a running jump carries over 2 cells) but steer only a quarter as well in the air; no jumping
  again mid-air, while crouched (except out of a slide) or while dragging a body. You clear anything lower than your
  feet. Landing dips the view by how hard you came down, and the thud is heard like running. In the air your head is
  higher (cover may not hide you), guards' shots spread wider, and your own spread is a little wider too.
- Lean (hold Z or X, d-pad left/right): your eye moves out up to a third of a cell, as far as there's room (never into
  a wall or tall cover); your body stays put and you move at half speed. Guards see, and shoot at, your eye, so a
  leaning head is harder to spot and harder to hit. Shots also leave from your eye.
- Look: the mouse turns you directly (no smoothing, so no lag and no drift). The stick goes through a round dead zone
  (14 % look, 18 % move), rises from zero at its edge, and follows a curve (fine near the middle, fast at the edge);
  holding it fully over speeds up the turn a little more. Arrow keys turn at a set rate.

## How the guards work
- **Seeing you** (`js/13b-stealth.js`): each unaware guard has a view cone and a detection meter. It fills faster when
  you're close, standing, running or in light, and when it hears you run or slide nearby or finds a body. Over a
  quarter full, the guard stops and stares; past half, it walks over to look. A full meter means spotted: it fights
  you and calls it in; drop it before the call goes through and the rest never know. Low cover hides you when you
  crouch behind it. Shots are heard (a suppressed one only up close), and guards come to check.
- **Loud play gets you caught at once**: an unsilenced shot heard by a guard (close, or in line of sight) raises the
  alarm straight away, with no call-in wait. Running and sprinting are much easier to see (×2.6) and loud steps
  close by fill the meter fast. The call-in timer (`CALL` in 13b-stealth) only matters when you're spotted while
  sneaking: it drains at half speed while the caller can't see you and 1.5× faster once another guard is fighting
  you, and each hit on the caller knocks it back 1.2 s (up to 4 s), so you can still shut it down.
- **Moving** (`js/13c-ai.js`): paths on a grid twice as fine as the map (A*, then pulled straight; walls, props, ledges and `nowalk` cells such as a pit or the drum are shut), turning at a set
  rate, accelerating like you, keeping apart from each other and from you. If a guard stops making progress it finds
  a new path, then side-steps.
- **States:** unaware guards *patrol* their route (or hold a post), *stare*, and *search* where they saw or heard
  something and a few spots round it, then go back to the route. Aware guards *fight* (strafe sideways to a spot with
  a line on you at a good range, shooting in bursts; flankers go wide), take *cover* (break line of sight and crouch,
  then peek out), *chase* to where they last saw you (a little ahead of where you were going), and *hunt* round there.
  Thick smoke between you hides you from them too (not from a heavy's thermal sight).
- **Groups:** only three shoot at once (`AI.shooters`; a rabble all fire); spots near another guard, or in line with one from you, score worse, so they
  spread out. Once the alarm is up they share what any of them sees; until then each knows only what it saw itself.
- **Money and ammo:** the station's money is **power cells** (`S.cr`, "PC" on the HUD); what guns fire is **charge
  packs** (`S.res`, loot id `cells`).
- **The alarm** (`ALARM` in 13n-alert): a guard that only heard the call knows roughly where you are (within a few
  cells, rougher the further off it was), and out of sight they go by where you were last seen or heard (a loud shot
  tells them), not where you really are. Nobody sees or hears you for 45 s and the alarm stands down: back to their
  rounds, wary and guns out for two more minutes.
- **A human shield** (15g) in the way: a guard holds its fire for a moment ("Hold fire! They've got Rook!") and looks
  for an angle past it; the timid hold out 4 s, the steady and tactical 2.5 s, the reckless barely (`TEMPER.hes`),
  then they fire anyway.

## Staying unseen, and readable guards (`js/13d-gadgets.js`, `js/13b-stealth.js`)
- **Dramatic lighting:** the deck uses a high base darkness (`AMB`) and a strong light gain (`LGAIN`), both set in
  `buildRoom`: unlit corners fall nearly to black while lamp pools stay bright. Your own gun and hands keep a faint
  suit light. These only change how things are drawn; the visibility guards use comes from the light map itself.
- **High ceilings:** the deck is 1.45 cells high (`ceil` and `indoor` in `buildRoom`). Walls run up past the doors
  with a second panel above, doors stay one cell high with plain wall above them, and the lamps, their light cones,
  shots, bolts and thrown canisters all follow the ceiling height. Without `indoor`, a ceiling above 1 means a city
  sky far overhead (drift-fp's districts).
- **Dynamic lights** (`js/13e-lights.js`): the searchlight, the power-cycle lamps, the alarm beacons and a torch on every
  guard are added to the light map every frame, with walls and closed doors casting shadows. They light you as well:
  step into a guard's torch beam or the searchlight and you're as easy to see as under a lamp. A guard's torch shows
  as a small glow at its gun. Lights far from you are skipped (about 1 ms a frame for all of them).
- **Light:** darkness hides you. Your visibility runs from 0.25 in deep shadow to 1 in full light (`P.vis`, from the
  light map where your head is). An unaware guard's sight range is multiplied by it (in deep shadow, standing, about
  2.5 cells instead of 7.5) and its meter fills more slowly. Guards fighting you lose you sooner in the dark (but never
  within about 3 cells), and their shots spread wider. Firing lights you up for a moment (0.5 s, 0.25 s suppressed).
  The stealth meter shows it: IN LIGHT, DIM, IN SHADOW or MUZZLE FLASH, with a bar.
- **Shoot out lights:** every light breaks: the baked lamps and the room lights (searchlight, power-cycle lamps, alarm
  beacons). The first hit cracks it (dimmer, flickering), the second puts it out (`hitLight`, `LIGHT_HIT`); the
  searchlight is hit where it passes over. A pillar blast or a pulse charge puts out every light close by
  (`lightsOut`). Guards near a shot light come to look. The console brings the lights back.
- **Noise-maker** (G, LB): a canister you throw; it arcs, bounces off walls and cover and clatters when it lands.
  Guards who hear it come to where it landed (not to you), so you can lure them away. Three per reset.
- **Bodies:** a guard who sees a body is alarmed. E by a downed guard drags it behind you (slowly, gun lowered);
  E again lets go.
- **Callouts:** guards say what they're doing over their heads, each call picked from a few ways of saying it (`CALLOUTS`
  in 13b). Nobody repeats a call someone just made, a guard waits a few seconds between its own lines, and only one
  starts talking at a time (`CHATTER`), so a squad doesn't echo itself; ("What was that?", "Contact! Calling it in!",
  "Where'd they go?", "Must be the vents."), so you can read the AI while you play.
- **Going down:** the view sinks to the deck and tips, then the room resets on the same setup.
- **The stealth stat counts** (`SNEAK`, `sneakBy`, `hearReach` in 13b): 1 to 10, 3 for a new courier (`START`), +0.6 a
  Nerve point, gear ±0.5. Against stealth 4, at 1 guards see you 1.2× as far and fill their meter 1.35× as fast; at 10,
  0.65× and 0.45×. Guards hear you move close by even at a walk (about 3.8 cells at stealth 1, 2.8 at 4, 1 at 10;
  crouched under half; standing still is silent) and turn to look, so at low stealth you crouch the last steps. A choke
  (13l) closes more slowly at low stealth (below about 3 it needs Q presses too or you're thrown off) and is heard
  further (4.4 cells at 1, 2 at 4). A guard who sees a choke, or sees the body drop, spots you at once.

## Guards at work, and the ranged stealth build (`js/13f-duty.js`, shooting in `js/13-walk.js`)
- **Named guards with duties:** each guard (Vel, Rook, Sable, Teo, Brask, Mara, Quill, Ivo) loops through tasks
  set in the level file (`content/levels/`): walk to a point, work a console, stand watch, rest by the barrels, check the crates, or meet
  another guard and talk (they trade lines you can overhear). The one-guard setup keeps a plain patrol.
- **Busy guards notice less** (`FOCUS`): at a console (head down, narrow view) or resting, a guard sees about half as
  far and its meter fills about half as fast; on watch it sweeps wide and sees 15% further. After a body is found
  everyone left is wary (20% further, wider view).
- **They keep track of each other:** a minute in, then every 100–160 s, a guard calls a roll call over its radio
  net (one net at a time, in turn, as with a body found) and each on that net answers in its own words ("Rook here. Quiet."). One that doesn't answer is called again, then the guard nearest to where it should be goes to look,
  searching round its post. A talking partner who never shows up is checked on the same way. Whoever finds a body
  calls it in and the nearest other guard comes to help search. Hide bodies away from their posts.
- **Sneak shots:** a round into a guard who hasn't spotted you does double damage (`SHOT` in `13-walk.js`). Silenced:
  34 body / 85 head, ×0.9. Troopers have 130 hp and helmets that soak a quarter of a headshot, so a sneak body shot
  leaves one with about 69 and even a sneak headshot (about 115) leaves it standing. It's a big opening, not a kill:
  plan the follow-up. The hit marker grows and a toast says "Sneak shot ×2".
- **Heavies** (Brask, Quill: broad, dark plate, amber visor) have 230 hp and armour that soaks 40% of every round, so
  a sneak headshot (about 92) barely dents one. Shoot a lot, or take it down from behind.
- **Silenced shots stay quiet:** heard only within about 2 cells of you, and only as a sound to check out, never as a
  sighting. The round clinks where it lands (about 2 cells), and a falling body is heard by anyone right next to it.
  A guard you shoot who stays up spins toward the shot, yells, and searches near where it came from. It spots you
  only if it can actually see you, and only guards within earshot of the yell come. Unsilenced shots are still heard
  13 cells away and give you away to anyone who can see where they came from.

## Digging you out of cover (`js/13i-cover.js`, numbers in `PLAN` and `CHARGE`)
You've gone to ground when every guard fighting you has lost sight of you for a second but they know roughly where you
are. Then they make a plan instead of just waiting for you:
- **A team** hands out jobs. One with a clear line to your spot **pins** you: it fires bursts at your cover to keep
  your head down ("Pinning them!"); one without a line moves up to the nearest spot that has one first. The one best placed **flanks**, working round at a careful pace to a spot that can
  see behind your cover ("Moving round!" ... "In position!"). A heavy, or the nearest other, **pushes** in once the
  flanker is set or after 6 s ("Going in!"). And whoever has a clear throw lobs a **pulse charge**.
- **Alone**, a guard **holds the angle**: it stays put with its gun on where you'll peek, quick to fire ("I know
  you're there. Come on out."), throws a charge if you wait it out, and after 8 s works round to flank you itself.
- **Pulse charges** beep faster and glow red for 1.3 s after landing, with a call ("Charge out!") and a blinking
  yellow marker at the edge of your view pointing at it. Then: 3 damage within 1.3 cells, 1 within 2.4, none past a
  wall, half if you're crouched behind low cover, and a shove. Guards get hurt by them too. One each (two for heavies).
- The plan ends when one of them sees you (back to the normal fight) or after 16 s (they go hunting). They dig at
  where they last saw you, not where you really are: slip away unseen and they flank an empty corner.

## Disguises, hidden bodies and the long alert (`js/13m-disguise.js`, `js/13n-alert.js`)
- **Hide a body:** drag it (E / A) to a cargo bin (`stash` in the level file; three on the deck: the hall's two west
  corners and the yard's far corner) and E hides it for good. Nobody stumbles on a hidden body.
- **Search a body** (`js/18e-loot.js`): E / A by a downed guard opens the Search screen: what it carries (its cells,
  now and then a stim or suit sealant, and its uniform), with the same turning render as the Inventory. Take one thing,
  or everything; what you take is gone from the body. Guards no longer drop cells or stims on the floor.
  "Drag the body" is on the same screen.
- **Chests** (`js/18g-chests.js`): E / A by a chest (a footlocker prop; `chests` in the level file) opens the Chest
  screen: what's in it on top, what you carry below. Take a thing, store one of yours (cells, stims, sealant, uniforms
  you don't wear), or take everything; left and right jump between the two lists. A chest keeps what's in it through
  room resets and is saved. The deck has two: your empty footlocker in the start room and a supply chest in the yard.
- **Take the uniform:** take it from the body (it's left in its undersuit) and it goes into **Apparel**. Wear it from
  there (in third person too); your own clothes from Apparel take it off. Uniforms stay in your bag (saved); a reset
  takes the one you wear off and forgets who saw through which. The stealth readout says whose uniform you're in.
- **In a uniform** the guards don't see a stranger, so the usual sight check stops. What gives you away
  (`disguiseGain`, numbers in `DISGUISE`): standing close (in their face), hanging about near them, running or crouching
  near them, your gun aimed at them, and being seen dragging or stripping a body (that's at once). Darkness helps,
  wary guards (after a body) look about twice as hard, and a guard who knew the one you took it from (they share a
  talk spot) knows the face better. Walking past at a few metres is fine; standing next to one isn't.
- **Questioned:** half-sure, a guard walks up ("Hey. You. Hold up.") and the talk opens. Answers show their odds:
  bluff, pull rank (better in a heavy's uniform), pay them off in power cells (works on the badly drilled; 3 power cells for a green trooper alone, more for rank, a
  heavy or an elite, each other guard on its net and on alert after a body: `BRIBE`, paid even if it fails) or walk away (it watches
  you after). Walking out of the talk or running off while it's asking counts against you. A guard that let you go
  is easy on you for a while. Fail and it's a fight, and the disguise is **blown** for the rest of the room: the
  others hear it over the radio. A reset takes the uniform off.
- **The station clock** (`CLOCK`): one real second is one station minute, a day is 24 real minutes; the time shows under
  the stealth readout. The bench in the market lets you wait four hours.
- **Radio nets** (`net` per guard in the level file): the hall and gallery guards are one net, the yard another. A body
  found puts the finder's whole net on alert at once over the radio: every one of them draws, looks harder and now
  and then breaks off its rounds to sweep round the body or its own post. After about 25 station minutes one goes
  over, kneels and bags the body ("Bagged. Taking it to the lock."). They stand down only a full station day after the
  last body is gone (bagged, or hidden by you). The other net carries on as normal.

## Tempers and rank (`js/13o-temper.js`, numbers in `TEMPER`, `DRILL`)
- Every guard has a **temper** and a **rank** (0 untrained to 1 drilled), in the level file. Reckless ones push in and
  keep coming, only ducking out when nearly dead; tactical ones flank; timid ones hang back about 8 cells off, shoot
  from there (worse aim, a little) and break for cover at the first hurt; steady ones fill the job the squad lacks.
  On the deck: Rook and Brask are reckless, Teo and Ivo tactical, Sable and Mara timid, Vel and Quill steady.
- **How fast they turn on you** is per temper too, three numbers in `TEMPER`: `fuse` (how fast the detection meter
  fills: reckless 1.35, steady 1, tactical 0.9, timid 0.7), `first` (wait before the first shot once it has seen you,
  as a share of the usual: reckless 0.45, steady 0.85, tactical 1.05, timid 1.5) and `call` (time to radio it in:
  reckless 1.4, since it would rather fight, timid 0.65, since it calls for help first). A reckless guard shouts
  its own line (`seen`) instead of calling it in.
- **Organisation** is the squad's average rank. A rabble (under 0.35) shouts over each other, all fire at once but
  badly, and never makes a plan to dig you out of cover (the reckless just charge). A drilled squad (0.7 and up) aims
  truer, and its leader gives each one its job by name ("Kade, push in! Sorrel, hold back! Lisk, flank left!"), each
  answering "Copy.". Two setups on the console to feel it: **Scavenger crew** (five, untrained, rusty orange) and
  **Elite guard** (five, drilled, dark plate, led by Captain Oru).
- **Ship wings** get the same jobs (`wingRoles`, `shipWant`): a reckless cutter comes head-on and breaks off late, a
  tactical one works round to your tail, a timid one stands off at the edge of its guns' reach. A ship in a fight's
  data takes `temper` and `rank` (rank defaults to its skill); the comms line at the start says how drilled they are.
- **The market's people** have tempers too. Two new regulars sit at the table: **Grell**, a dockhand with a short fuse
  (fists), and **Saro**, a smuggler who carries a sidearm. Stand in a hothead's face and its heat climbs (`HEAT`):
  a warning at 2 s, a last warning at 4.2 s, a fight at 6.2 s; step back and it cools (slower than it rose), and the
  warnings start over once it has calmed down;
  anyone else just asks you to back off. Say the wrong thing ("What's your problem?", then "Back down") and it fights
  too. Grell comes at you with his fists (about 9 a punch) and gives up when beaten down or when you run off; the
  warden comes to break it up but a fistfight he started doesn't turn her on you. Saro draws and fights like a guard.
  Hurt one's friend and a hothead comes at you instead of running. Ask either what they're after and they tell you.

## Struggles (`js/13l-struggle.js`, numbers in `STRUGGLE`)
A takedown on someone too strong to drop at once (heavies) turns into a struggle. You lock an arm round their neck
(seen from your own eyes, below; third person pulls the camera out to the side). Mash the strike key (Q, B or middle mouse) to fill your grip while they fight
it down; the more hurt they are, the weaker they fight, and a heavy thrashes slower and gives less than a trooper
(`gripReact`). Fill it and you wrench them down into the killcam's strike. Run out of time or lose the grip and they
throw you over their shoulder: you fly back, hit the deck (a little damage), lie dazed for a moment and get up with
them already on you. Guards close by hear the scuffle, and the rest of the room keeps moving while you're locked in.
The two of you sway as one body. How close the guard stands is worked out once per pair of models: the voxel grids
are lined up and stepped apart until the bodies touch without passing through (`gripFit`, cached on the model). Each
frame the pair is placed as one rigid piece from that number, lean and lift included (`gripPlace`), so there is no
gap and no overlap. Your choke arm is your own arm at its true length: the hand's spot is worked out from the fit
(`chokeArms`, `CHOKE_HAND`) and the pose is built for it (`chokeBody`), so the forearm hooks round the throat and
the hand closes on the far side of the neck.
**Holding bodies** (the pictures: `js/13u-holds.js`). Every hold puts a real hand on the held body, closed round what it
holds (`HOLD_HANDS` in 03b-rig: a grip on each ankle in a drag, a leg in a carry, hooked over the shoulder of a human
shield); `planPoint` gives the world spot of any point of a drawn body, `handGaps` in `tools/clip.js` measures hand to body,
and smoke keeps it under 2 cm. A carried body is a real over-the-shoulder carry: limp, belly on your right shoulder, folded
sharply at the hips, trunk, head and arms hanging down your back, shins down your front with your right forearm across
their knees, your left arm swinging (`slingModel`, `SLING`, `slungAt`). You lean a little under it (`HOLD_LEAN`); after each
footfall it sinks 2 cm and its arms, head and shins swing late (five models per kind of gear). A dragged body lies on its
back, legs together, ankles in your hands, arms trailing past its head, head lolled to one side; hips, head and arms sway
with your steps and lag your turns (`towModel`, `dragTick`, `dragTilt`, `DRAG`). You lean into the pull and haul with each
step, so it comes in small tugs. Picking up and putting down eases the picture over 0.35 s (`holdEase`; the game changes at
once). A human shield stands right in front of you, its back to your chest: your left arm goes over its shoulder beside
the helmet, the hand hooks down over the front of that shoulder and its hands pull at yours (`JUGG.shield.fit` and
`side`; it goes with your chest as you lean into a step, `chest`; through your own eyes it is held off to the left, `eye`,
so you see past it). Both pairs of legs walk (yours your own gait, theirs short stumbling steps, `stumbleLegs`), and they
haul at your arm and turn their head (`heldModel`). In a choke their legs kick and scrabble, then go slack
(`chokeLegs`), and your back foot is braced. The shield stops half of each round
(`soak`, stat `shieldSoak`; the rest goes through to you) and after five rounds (`hits`) it bursts into voxel pieces
like a broken crate (`shieldBreak`, using 13p's `scatter`, which `shatter` also uses for props), leaving no body. Carry and drag
work crouched too, and the body follows your shoulder and hands down. When they are let go or thrown,
`keepApart` pushes them clear (the killcam's takedown uses the same fit). A strength stat (`grip`) will make the struggle easier later.

**Takedowns from your own eyes** (`js/13z-takedown.js`, numbers in `TAKE`). The rules are 13b's and 13l's; this is only
the picture. You step in (0.2 s) with your eye just behind and beside their neck, one forearm goes round their throat and
the other hand takes the back of their head, and they are pulled back against you and fight (your view sways; a heavy
knocks it about). When they go limp you sink with them and lay them down on their side, on their face if the way is narrow
(falls `lowered` in 13r, from the very pose you held). A quick takedown is the same grab, a twist and down in 0.6 s
(`snapped`). Your arms are drawn in the world, depth-tested against their body, and each palm is kept on their voxels
(`takeStick`). Losing the struggle goes from your eyes to the side view of the throw without a cut. Third person and
killcams keep their own cameras. Sheets: `node tools/takedown.js takedown-choke [fp|tpv|front|side]` (also `-quick`,
`-heavy`, `-lose`).

## Killcams (`js/18q-killcam.js`, numbers in `KILLCAM`)
When you put down the last guard of a fight with at least three kills in it, the kill plays again in slow motion: the
world runs at a fifth of its speed for about two seconds, black bars come in, a cold key light rides with the camera,
and a low boom plays. For a shot, the camera sweeps from your gun down the line to the guard, then circles them as they
fall. For a takedown, it swings round side-on: you spring in and grab the guard, rear back with the fist cocked high, then
snap it down (`STRIKE` in 18q, arm poses `grab`, `windup`, `strike`, `follow`). The guard is thrown back off their feet
only when the blow lands, with a white flash, a heavy hit and a jolt of the camera. Stealth kills (takedowns and sneak shots) get one
every three to five times, and kills in a fight every four to six (`KILLCAM.every`, counted apart in `killCamDue`). Nothing can hurt you while it plays, nor for 0.7 s after
the camera is back with you (`KILLCAM.grace`, through `P.safe`, which `hurtYou` checks). You show up in third person during it. `KC.off` turns them off.

## Feel (`js/13g-feel.js`, numbers in `FEEL`)
- **Input buffering:** a jump, dodge or slide pressed up to 0.15 s too early still happens the moment it can: jump
  just before landing to go straight back up, during a vault to jump off the far side, or at the end of a dodge;
  crouch just before reaching slide speed and you still slide. (The deck has no ledges, so there's no separate
  coyote time; buffering covers the same "it listened to me" feeling.)
- **Camera kicks:** the view widens a little when you sprint (7%), dodge (10%) or slide (14%), and tilts with
  sideways speed, sliding and leaning (up to about 5°), and briefly when you're hit. The tilt turns the picture only;
  the HUD stays level.
- **Gun inertia:** the gun sits on a spring: it lags fast turns and looks up and down, drops as you jump, bounces as
  you land and kicks when you're hit.
- **Hit-stop:** the world holds still for 0.07 s on a kill, 0.06 s on a takedown and 0.04 s on a headshot.
- **Pad aim assist** (only while a pad is in use): the look stick slows to 45% over a guard near the crosshair, the
  view follows a guard you're tracking as it moves across it, and aiming in snaps halfway onto one close to the
  crosshair. Mouse aim is never touched.

## Fair, but hard fights (`js/13h-tactics.js`, numbers in `TAC`)
Fair means you can always read what's coming; it doesn't mean easy. Two bots check the balance against the three
guards in the hall with the alarm already up (24 runs each):
- `tools/story.js`, a bot that plays the main story from the start screen as a player would (keys, E on the prompt, picking answers,
  shooting): `--shots DIR` puts labelled pictures on sheets of 24, `--from berth|flight|ship|loose|adrift` starts at a checkpoint,
  `--fate both|man|box|none` (what it holds on to as the hangar breaks), `--easy` keeps your health full (it also does in any fight, and the log says so).
- `tools/rush.js`, a reckless charge, dies about 60-70% of the time with average aim (58% in an older run; now it
  rarely dies, 1 in 12 (0 of 12 since tempers: timid Sable hangs back and aims a little worse), ending most runs on 20-45 health: the bot's aim tracks a dodging guard perfectly, so it
  over-rates a charge. It was already this low before the dodges and the harder bolts, 16 damage, 80% vest soak).
- `tools/tactical.js`, fighting from cover and aiming at helmets, wins about 85-90% (11 of 12 in the last run).
So good aim alone doesn't carry a charge; cover, timing and picking your shots do. (The bots aim better than most
people, so for a person both are harder.)
- **Warning before every burst:** the guard's visor flares red and a tone sounds (sometimes a shout: "Got you!"),
  0.28 s before it fires. Enough to duck if you're watching, not enough to stroll away.
- **Aim settles while it watches you:** 45% of a guard's first rounds are on target, the rest near misses you hear go
  by; after 1 s of clear view every round is aimed true, and its aim slips four times as fast once you duck out. Short
  peeks from cover draw near misses; standing in the open draws settled fire. Settled guards lead you: they fire where you'll be when the bolt arrives, so
  running straight at them or straight across them doesn't save you; changing direction, dodging, sliding and
  jumping do. Bolts are fast (14 cells/s) and come in bursts of 4, 0.55–1 s apart, three guards firing at once.
- **Off-screen guards** wait 30% longer between bursts and aim 25% worse: you're rarely blindsided, but a guard behind
  you is still dangerous.
- **They shoot from cover:** a guard behind a crate pops up to fire over it, then sinks back. Low cover still protects
  you when you crouch behind it.
- **You can't stun-lock them:** a hit staggers a guard, but it shrugs off the next stagger for 0.8 s; rounds passing
  close make it duck, but it can't be pinned down again for 2 s.
- **Your gun:** 0.26 s between shots. Headshots need the helmet (aim a touch above your own eye line). Shooting on
  the move spreads your rounds about twice as much as before; standing, crouched or leaning you're accurate.
- **Roles** (two or more guards fighting you): the nearest (or a heavy) pushes in close (about 2.6 cells, no resting
  in cover, quick to chase), the next flanks wide, the rest suppress from about 6.5 cells (firing more often, a little
  less accurately, and still firing at where you just ducked out of sight). Each calls its job: "Pushing in!",
  "Flanking left!", "Covering fire!".
- **Reactions:** your rounds passing within 0.8 cells make an aware guard duck, hold fire and often break for cover
  ("Taking fire!"); an unaware one jumps and comes looking. After three bursts a guard reloads for 1.8 s
  ("Reloading!"), often from cover: your window.
- **Flushing you out:** once the alarm is up, if you stay within 1.5 cells of one spot for 7 s, one guard rushes
  your position ("They're dug in! Moving in!") while the others cover it.
- **Calls:** losing you by cover they name it ("Behind the crates!"), and a guard going down in a fight is called
  out ("Rook's down!").

## The market's people (`js/13j-people.js`, talking in `js/13k-talk.js`)
**Their day.** Each person loops through tasks at named spots (`market`, `people` in `content/levels/training-deck.js`). Quay minds
the stall, restocks and sweeps. Dace watches the door, walks the floor and stops to chat with Pell. Pell buys a ration
brick, eats on the bench, chats with Dace and looks out the window. Paired tasks wait for the other person (a sale
needs Quay at the stall), and the two trade lines while they do it. Now and then each calls out to the room.

**Talking.** Press E on a calm person, or they speak to you first. Your view and your feet stay yours and the world goes on: walk about, look
round, look back. They stop, keep facing you, breathe, and move their hands, head and mouth with their words. The line types out low on the screen
like any caption; your answers hang under it once it is out. The mouse wheel or up and down picks an answer, E says it, 1 to 9 says one at once
(pad: d-pad and A); your own words stand there for a breath before they answer. Look away and the answers dim, as E is for whatever you face then.
Walk off (3.4 cells, or out of sight) or press Tab (pad B) and the talk is over: they say so, and someone of the story takes it up where it was.
Trouble ends it too. With nothing left to answer they let you go by themselves. Quay sells charge packs, noise-makers and stims for power cells (you start with 40; shown
bottom right). Dace tells you about the market and the Unvoted. Pell talks about the berth they're saving for, and you
can give them power cells, which the others notice. What anyone says depends on how they feel about you.

**What they notice.** Gunshots (a silenced one only within 3 m), your gun pointed at them while you aim, rounds passing
close, and anyone being hurt or killed (seen, or heard screaming; a silent takedown only right beside them). They also
find bodies, guards' or their own, as they go about their day. Each person keeps how they feel about you (`disp`,
0 to 100) and how scared they are (`fear`). Harm to someone they're close to (`bonds`) counts two or three times over.

**How each one reacts.**
- **Pell** runs for the corner furthest from you, cowers there and screams for the warden, who comes running.
  Afterwards Pell backs away from you and won't talk while scared.
- **Quay** ducks when trouble starts. With you close and armed, or your gun on her, she puts her hands up and you can
  rob the till (60 power cells and some charge packs). Once you step away she runs to tell Dace. While robbed or scared she
  won't trade; give the power cells back and she'll calm down.
- **Dace** draws and checks out trouble. Keep a gun on her and she warns you once, then fights. She fights straight
  away if you hurt or kill anyone. After a robbery she walks up to settle it: give the till back, lie (it works as
  often as she trusted you), or refuse and fight. Fighting, she becomes a full guard with the whole combat AI, but
  she never raises the Unvoted's alarm.
- After about 20 quiet seconds they go back to their day. Their feelings about you stay.

**Attacking them.** They take everything a guard does: headshots, the ×2 sneak shot on someone going about their day,
strikes, silent takedowns from behind, dragging the body. They flinch when hit. Hurting one turns the others against
you, more so if they were close.

## Files (`js/`, loaded in this order)
| file | what lives there |
|---|---|
| 01-core | 320x180 buffer, palette and shades, the post pass (bloom, haze, lamp glows, fog, floor sheen, mood grade) |
| 01b-gpu | the same post pass as one WebGL2 shader (`GPU_FS`, `gpuPresent`), used when a real graphics card is there; it also draws the lamp halos itself (`gpuHalos`, up to `HALO_GPU`) and adds the warm wash from its table. It lays the lamps' colours over the picture as the CPU's finish does (`gpuLamps`, `LITK_GL`) |
| 02-audio | sound effects: recipes in the `SFX` table, played by `sfx`; simple blips `snd` |
| 02b-acoustics | how places sound: surfaces and rooms (`SURFACES`, `ROOMS`, `deriveRoom`), floors (`FLOORS`, `floorAt`, `footKey`), a level's zones (`spaceBuild`, `roomNow`, `roomBus`), sounds placed in the room and muffled by walls (`soundPlace`), impacts by material (`impactAt`), voices (`liveVoice`). How to add an area or a floor: `SOUND.md` |
| 02c-mumble | mumble speech: people talk in made-up voiced babble built from the line (`mumble`, `mumblePlan`), vowels (`VOWELS`, the station's own ue, oe, ae), tongues (`ACCENTS`: corp, market, hull), voices (`VOICES`, `voiceFor` from a person's voice, temper, rank and helmet), the typewriter (`typeTimes`). Hear it: `node tools/mumble.js` |
| 03a-raster | depth buffer, voxel masks, polygon spans and fills, lines and pixels; `thinQuad` (a long face thinner than a pixel is drawn one pixel wide, so far rails and rims stay whole lines) |
| 03-voxels | voxel models, voxel people (`voxPerson` = `voxLegs`, `voxTorso`, `voxArms`; `bodyPose`, grime `wearAndTear`), `drawVox` |
| 03d-gait | feet that stay put: the ground a footfall covers (`gaitReach`), which gait suits a speed (`gaitKind`), the step cycle of anyone moving (`gaitAdvance`, from guards' and people's `walkedTo` and your own body), drawing the feet together at a stop (`gaitSettle`), stepping round (`treadName`), holding the body while one frame shows (`gaitOffset`), a scene's walk fitted to whole footfalls (`cueGait`). Measure: `node tools/feet.js [--sheet]` |
| 03b-rig | the posable body: a spine that bends and twists and a head that turns (`rigBend`, `rigWarp`), shaped hands (`rigHand`, `HAND_SHAPES`), and touch math: where a model's surface is (`touchSurface`), the arm for a palm on a point (`touchArm`), placing a body by two points (`fitFrame`), measuring a touch (`touchGap`), how far one model cuts into another (`clipDepths`, `bodyPart`). Guides: `ACTING.md`, `ANIMATION.md` |
| 03c-heads | heads, sculpted finer than the body: `headSculpt` (skull, `headEars`, `headHair`, `headBeard`, `headFace`), a shape per person `headCut`, set into a body with `voxHead`, `headMarks` and `paintHead`; hoods, masks and goggles `headGear` |
| 04-surfaces | textures (`mk`, `wall`, far copies `shrink`, floor copies `ripMaps`), wall sets (`WV`, `wallTex`), scarred copies of wall textures where walls were shot (`wornTex`), floors and ceilings, and the ceiling lamps. `pickPanel` picks a wall cell's panel (never the same fitting twice in a row), `wallTex` gives the plain plate round a door and behind what hangs on the wall (`hungFaces`), a panel's `up` is what it shows over the ground storey; `wallOver` picks the panel over the first storey (the plain plate under a low ceiling, never one marked `low`: something at hand height) |
| 04-props | the props placed in levels: placing one (`fitProp`: a prop's footprint, none for `thru` props, `scaledModel`, `propAt`), the model builders (`model`, `crate`, `closetModel`, neon signs), wall dressing (`WALLDRESS`) and every prop model (`PROP_M`) |
| 04a-light | lamps and light maps: `LAMPS`, baking the light map (`bakeLight`, `bakeMore` a few tiles a frame), this frame's flicker and moving lights (`updLight`; the lamps' part is kept in `LMK`, a lamp that changes is laid over it by what it changed: whoever changes `LMS` in place sets `LMK.of = null`), how lit a point is (`lmAt`, `lightAt`), dust in the lamps' light (`makeDust`). The lamps' own colours as a second map (`LMC`, `lampHue`, `lampHues`, numbers in `LAMPC`) |
| 04l-patina | wear laid over every wall and floor by where it is in the level, not by its texture: soft blotches, run-off, tracks (`PATINA.wall`, `PATINA.flat`) and, close by, grain, scratches and pits (`PATINA.fine`) |
| 04c-guns | guns: the kit (`gunKit`), the base guns (`GUNS`), the gun builder (`gunBody` and its piece tables), makers (`MAKERS`), `gunModel` |
| 04d-berth | the Holdfast's berths and the Well: bunk, bucket, door lamp, pipe joint, torn cable, scraps, five cells, a ration brick, a charge pack and a broom (`PROP_M`); the row's walls (`WV.berth`, `WTEX.F` a sealed bulkhead), the Dry Cell's (`WV.dry`), the framed doors' own leaves (`DOOR_LEAF` by doorTex key: a door panel, never the wall's look); the rework's material sets (walls, doors, floors, ceilings: content/README.md, "Materials"); the Well's tiles, unit fronts, rails, lamp posts, stalls and shop fronts |
| 04e-interior | interior props at real scale (1 cell = 2.2 m): furniture and fittings for the berth, the row, the lift, the Well and the bar (`PROP_M`: bed, desk, locker, toiletT, rib, barRound, stall, parapet, column ... full list in content/README.md, "Interior props"), the Berth Row extras (window slot, bedroll, floor strip, cup, poster, picture, jacket), `WTEX.N` bathroom tile, `WTEX.dslot` a door frame's leaf slot; `thru` props (rugs, wall fittings) get no footprint |
| content/lift-car | `liftCar({ x, y, face, verb, to, floor })`: the 2 x 2 lift car (rects, double door, props, lamps, its steel `WTEX.L`, the panel `liftPanelModel`) the levels merge in |
| content/ships/runner-near | `NEAR_SHIPS.runner`: Runner Seven as a detailed box model to stand next to (her own units and colours, `scale` cells to a unit; the hatch leaf is `anim.hatch`); a level places her with `nearShips` |
| 04b-dressing | pipes, beams and ducts on plain walls |
| 05-state | you (`S`, `P`), camera, input state, what's in the room |
| 05a-events | `on` and `emit`: how core play tells the systems what happened |
| 05b-stats | `stat`, `addMod`, `dropMods`: numbers gear and skills can change |
| 05c-fx | particle effects for every view: kinds as data (`FXK`: steam, smoke, gunsmoke, spark, ember, flash, casing, coldgas, vent; `jetKind`, `sparkKind`, `chipKind` made from a colour), a pool (`fxEmit`, `fxBurst`, `fxJet` for a steady stream from a moving nozzle), `fxTick`, `fxDraw` into soft glow and smoke layers that `present` lays over the frame (`FXL`) |
| 05ce-flames | fire as tongues with a dark core, not round puffs: `fireAt(foot, tip, wide, seed, k)` each frame for a fire that burns (heights over the level's lowest floor), drawn over the finished frame behind what stands nearer; `fireBurns` hurts whoever stands in it. Sparks and smoke are 05c's |
| 05d-haze | smoke and steam that hang in the room: a density grid over the deck (`HAZE`, `hazeAdd`, `hazeLine`, `hazeTick` spreads and thins it), drawn by marching one ray per 8×8 block through a softened grid (`hazeColours`, `hazeSoft`, `hazeDraw`; nothing in clear air, only inside the box round the haze `HZBOX`, one march per screen column shared by its blocks), and guards see through it worse (`hazeSight`) |
| 05e-stairs | real stairs: where two open cells differ by a step (0.04 to `MOVE.stepH`) the half cell either side of their edge is N = round(rise / `STAIR.rise` 0.0625) small treads (`buildStairs` once per level into `CUR.stairs`; `treadOff`, `treadAt`); `drawWalls` (13-walkview) splits a ray's stretch through a step cell at the riser lines (`treads`: floor piece per tread, a riser where it goes up), other cells keep the old path; `fhAt` (the walking height) is unchanged and runs through the middle of every tread. For walkers: `stairAt` (axis, up, treads per cell, place `w`), `walkPhase` (one footfall per tread, set by the place, settles onto the treads without a pop; used by `walkStep`), `stairMode`; the poses `st:FRAME:DIR:TREADS` (03-voxels `stairFoot`, 16 frames a cycle). A scene's people take the same gait on a flight (18t `stairWalk`, `stairLegs`: the acted bodies near you and the plain frames far off); for them it comes in over the first half tread of a flight and goes over the last, or over the half tread past it when they turn off the flight (the pose `st:FRAME:DIR:TREADS:K:REACH`: K of the way from the walk `wk:FRAME/16:REACH` into the stair gait), and the walk's own cycle carries on from where the stair's left off. `node tools/stairs.js DIR --shots --perf` takes the stair views and times them |
| 06-level | levels (and `CUR.fh`, the floor heights): `addLevel`, `useLevel`, building one from its data (`buildRoom`), guards as they start (`mkFoe`), the setup console, `resetRoom`. The levels themselves are data in `content/levels/` (format in `content/README.md`) |
| 09-ui | HUD (health, ammo), the interact prompt, the gamepad (`pollPad`) |
| 09b-captions | captions: a line of speech low on the screen for what you hear but can't see being said: radios, you yourself, people of a story scene behind your back (`say`, `sayHush`, `CAPS`) |
| 10-player | your look and the third-person body |
| 13-walk | walking, shooting and damage, health; your own body in third person (`playerBody`) and your gun (`drawViewmodel`, the scope) |
| 13-walkview | the view: `renderWalk`, the camera (`walkCamera`, `shoulderCam`), walls, floors and the floor sheen (`reflectFloor`), floor heights (`floorSpan`, `fhAt`), bodies and props, sprites, trails, the crosshair, and `walkPost` (sets up the finish) |
| 13a-move | your movement, collision, look, lean, jump, going down |
| 13aa-vault | going over cover (`VAULT`, `vaultSpot`, `startVault`, `vaultTick`), coming down on something (`comeDownOn`), your body in it (`vaultPose`) |
| 13b-stealth | detection meters, noise, takedowns, melee, callouts, dragging bodies, head icons, the stealth meter |
| 13c-ai | nav grid and paths, steering, the guards' states, their bolts |
| 13d-gadgets | the noise-maker, shooting out lights (crack, then out) |
| 13f-duty | guard duties (work spots, talking pairs), focus, the radio roll call, checking on the missing, bodies found |
| 13g-feel | input buffering, field of view and tilt, gun spring, hit-stop, pad aim assist |
| 13h-tactics | fair accuracy and warning flares, combat roles, ducking, reloads, flushing campers, tactical calls |
| 13i-cover | digging you out of cover: team jobs (pin, flank, push), the solo plan, pulse charges |
| 13j-people | the market's people: their day, what they notice, how they react, bonds, robbery, the warden turning on you |
| 13ja-passers | the many who only go about a great hall (`PASSER`, level key `passers`): along their way with a bundle and back, up and down the stairs, or at a rail; `passersRun` sends them all to the end of their way |
| 13k-talk | talking with your view and feet free (`TALK`, `startTalk`, `talkStep`, `talkLeave`): their line (`talkSay`, `{shrug}` tags), your answers (`talkPick`, `talkSel`, wheel, keys, pad), the small lean of the view (`talkLean`), the light on whoever you talk to (`talkFace`: a little brighter, with the scenes' thin rim), what each person of the market says (`talkNode`); events `talk`, `talkline`, `talkend` |
| 15a-weapons | weapon types and their five variants each (`WTYPES`, `WVARS`), `wearWeapon`, `cycleWeapon`, leech healing, looks (`WLOOKS`), your main gun's type (`WMAIN`, `mainGunType`: from a gun chest, else the build's) |
| 15-builds | builds: whole playstyles of stat modifiers (`BUILDS`, `wearBuild`) and their starting kit |
| 14-armor | armour: chest pieces (`ARMORS`), cutting each hit by the rating where it lands (`armorAt`, `hitLoc`, `armorCut`), the stall's chest armour and patching |
| 14b-heal | stims: using one (`useStim`, F), healing over time, guards dropping them |
| 13e-lights | dynamic lights: searchlight, power cycle, alarm beacons, guard torches, the alarm's red wash |
| 16-pause | the pause menu |
| 16a-controls | the controls screen in the pause menu: the pad's buttons on a drawing (`PAD_SCHEME`, `padDrawing`) and the keys (`KEY_SCHEME`) |
| 16b-text | text options in the pause menu (`TEXT`: size `TEXT_SIZES`, glass backing `TEXT_GLASS`, look `TEXT_LOOKS`; `textApply` sets `--tS`, `--tA` and the `tGlass` / `tHolo` classes on body; kept in localStorage `drift.text`). The look is the "text you can read" section at the end of `css/style.css` |
| 16c-settings | the settings rows (`SETTINGS`, values in `SET`): mouse, stick, flip, view width, camera motion, frosted glass, brightness; `slowWatch` drops the glass when frames stay slow |
| 17-eva | the spacewalk: the airlock (`startEVA`, `endEVA`), zero-g moving (`updEVA`, `evaCollide`, `evaGrab`), the station's hull (`buildStation`, `EVA_BOXES`), the 3D view (`renderEVA`, `drawSky`, `drawHull`, `evaPoly`) |
| 17a-space | what fights outside share: 3D bases (`basis3`, `toWorld`), box models (`drawModel`), rays against boxes, spheres and the hull (`rayBox`, `raySphere`, `rayHull`, `clearLine`), rounds in flight (`SLUGS`, `updSlugs`, `drawSlugs`) and sparks |
| 17b-evafight | fighting on a spacewalk: raiders (`EVA_FIGHTS` from `content/space/`, `foeTick`, `RAIDER_LOOKS`), your gun outside (`evaFire`), hits on your suit (`evaYouHit`), a breach, sealing it and dying out there (`breachTick`, `evaSeal`, `evaDie`) |
| 17c-flight | flying your runner: the helm (`startFlight`, `endFlight`), one frame of flight (`updFlight`), seekers and chaff (`fireSeeker`, `seekerTick`, `dropChaff`), breaches (`SHIP_ST`), the camera and the drawing (`flightCamera`, `renderFlight`, `flightMarks`); fights from `content/space/` (`addShipFight`) |
| 17d-repair | fixing the runner: its boxes in the dock on a spacewalk (`dockRunner`), welding breaches (`repairPrompt`, `repairTick`, `drawBreaches`), the dock crew (`crewRepair`), seekers and chaff at the stall |
| 17e-board | boarding: a ship crippled instead of destroyed (`cripple`, `hulkTick`), the prompt alongside it (`boardPrompt`), going across and back (`startBoarding`, `endBoarding`), the strongbox; the level is in `content/levels/` |
| 17f-cabin | walking your own runner: the "Stand up" prompt (`standPrompt`), `standUp` / `sitDown`, the bunk, lockers and galley; the level is `content/levels/runner.js` |
| 17g-spacefx | how space fights look: ships breaking into pieces (`breakUp`, `wreckTick`, `drawWrecks`), muzzle flashes, hit flashes, dust streaking past (`drawMotes`), posing models' moving parts (`poseShips`) |
| 17h-field | the space round the station: the rock field, the wreck, traffic and buoys (`buildField`, `drawField`), and what's solid (`fieldHit`, `fieldBlocks`, `shipBumpField`, `steerClear`) |
| 17i-strain | hard ship fights: energy for boost and dodges (`enTick`, `enSpend`), stagger on you and them (`stagHit`, `stagTick`, `stagMul`) |
| 17j-evamotion | moving in a suit: your view's lean, lag and breathing (`evaMotionTick`, `evaView`), your gloves (`drawGloves`), visor fog (`visorBreath`); raiders' limbs (`raiderPose`, `raiderLean`) |
| 17l-helm | the cockpit round you in the cockpit view: canopy frame, roof, consoles, the scanner, systems and arms screens (`cockpitDraw`, `HELM`), the lag against turns and thrust (`helmSway`) |
| 17m-dock | docking from outside: the autopilot lines the runner up, cold-gas puffs, the collar or the clamps, hard seal (`dockStart`, `dockTick`, `dockCamera`, `drawDock`, `DOCK`) |
| 17n-lane | a fight's lane: the Holdfast (dark patched hull with ribs, deck lines, plates, window bands, your berth's hole and two neighbour berths), lane buoys, the long burn you light by hand, the hours readout (`laneStart`, `burnPrompt`, `burnTick`, `laneDraw`, `LANE`) |
| 17p-bridge | flying from inside a ship you walk: the seat, your head, the world outside in her glass (`BRIDGE`, `bridgeSit`, `bridgeStand`, `bridgeTick`, `outsideDraw`), V out through the canopy (`bridgeSlide`), the light and screens of the helm (`bridgePower`, `glassLight`), her flying herself while you walk |
| 17q-berth | the hall she lies in, one place for walking and flying: its boxes (`berthHall`, the yard kit `berth`), and in a flight: held, waking, clamps, the great door, the keeper's radio, walls you can scrape (`berthHold`, `berthTo`, `berthTick`, `berthDraw`, `BERTH`) |
| 17o-snare | the loss: caught by the big ship, not gone: the drive dies, lines bite, you are hauled down onto its deck with the stick in your hand (`snareStart`, `snareTick`, `snarePath`, `snareLines`, `SNARE`), broken off by `snareOff` |
| 17r-solid | everything out there is solid: ships as balls against boxes, pushed out and sliding (`solidsNear`, `shipPushOut`, `moveSolid`, `foeSolid`), the camera kept clear (`camClear`), `SOLID` |
| 17s-bighull | a ship far too big to fight: lying dark, hunting, its searchlights, its lamps row by row, solid plates (`BIGS`, `bigLie`, `bigTick`, `bigDraw`, `beamDraw`, `bigHit`, `bigBump`, `bigFlak`); a level whose `bridge.caught` names it has it round your ship (`bigHold`); raiders that pass you first (`passTick`), their trails |
| 17t-duel | the ship fight blow by blow: patch kits, wind-ups and openings, the big ships' bar (`DUEL`, `patchKitTick`, `openTick`, `windGlow`, `bossHud`) |
| 17u-fly | how your runner flies in a fight: the view and the nose (`steerShip`), moving (`moveShip`), lock on and targets (`toggleFocus`, `nextTarget`), the roll (`dodgeShip`), cannon and breaker (`shipGuns`, `breakerTick`), the chase view (`chaseView`), `FLY` |
| 17v-wing | how enemy ships fly: distance, circling, rolls (`cutterTick`, `wingWish`, `wingRoll`), `WING` |
| 17w-impact | hits both ways: `slugHitsCutter`, `hurtCutter`, `slugHitsYou`, `shipHit`, the freeze (`hitHold`), enemies knocked about (`knockShip`), warnings (`threatTick`), the plates under your ship (`platesDraw`), `IMPACT` |
| 17x-reel | your ship's stagger when hit: where it struck (`hullPoint`), the pose (`reeled`), the view (`reelLag`, `reelTilt`), dead engines (`reelOut`), bolts glancing off (`glanceOff`), `REEL` |
| 17y-hulldeck | out on a hull on your feet, for a level with `hull` (`their-deck`): space from your eye on the big ship (`hullSky`, `hullAt`, `hullDir`), the space camera shared with the walking view (`deckDraw`), a weak pull (stats `grav`, `jumpV`), your breath, light that comes and goes on all that stands there (`hullLight`: a flash from afar, a glow, a beam); `HD.dark`: when its lamps began to go out; `hullLight` takes any lights, also far ones that come in through windows only (`panes`) |
| 17yb-open | open space seen from a walking level (`OPEN`, level key `open`): the hangar's mouth, its curtain of light, the battle or the quiet outside, flashes and what is near |
| 17yc-wrecks | broken hulls (`wreckHull`, `HULKS`), the graveyard round a level (level key `wrecks`) and the rest of their ship as it turns away (`restShip`, `restAt`) |
| 17z-skyfight | the battle over that deck, numbers in `content/space/deck-battle.js`: its stages (`skyFight`), a run of fire over the plates (`deckStrafe`), a ship that comes down through a stack of containers (`deckCrash`, `wreckBy`), low passes (`skyLow`), the big ship's guns, ships on their ways, rounds, fire and pieces, its drawing (`skyFightNear`: what hides much of the deck, before the deck itself; `skyFightDraw`, `skyFightGlow`) and its sounds |
| 17k-volleys | enemy guns at the helm: the patterns (`PATTERNS`: fan, sweep, wall, ring, spiral, lance, mines, flak, homing), each ship's guns (`gunsTick`), `boltFrom` |
| 18-save | saving and loading: each system's part (`saveable`), `saveGame`, `loadGame` |
| 04l-berthfour | berth four on foot (`content/levels/berth-four.js`; loads after 18-save): what is painted on its great door, west wall and keeper's cabin (`b4DoorAt`, `b4WestAt`, `b4CabinAt`, used by 17q), the hatch to it on the docks (`WTEX.b4a`, `b4Sign`), its fittings (`PROP_M`), and the lamps that wake rib by rib the first time you step in (`fl: "b4wake"`, `berthWake`, `B4`). Try it: `index.html#ambush=berth` |
| 15b-skills | skills (loads after 18-save; data in `content/skills.js`): XP and levels (`gainXp`), five stats and the skill trees as stat modifiers (`applySkills`, `skillLive`), tiers (`skillBlock`), bullet dodge, slide focus, killcam frenzy, the Skills screen: one tree at a time growing upward on a frosted pane, the stats in a row under it (`skillsTab`, `treeWorldHtml`, `treeIconHtml`, `statBarHtml`), test levels per build (`testLevel`) |
| 15c-abilities | what perks let you do (`ABILITY`, `act` on a perk): shoulder charge, dodge reloads, vanish motion, vanish |
| 15i-tough | the Tough tree's abilities (`HARDY`, timers in `TG`): Patch up (B bandage, hands and pose), On reserve, Ignore pain, Take a life, Blood scent, Adrenaline, Last breath |
| 15e-acrobatics | the Acrobatics tree (`ACRO`): wall grab and wall run (`P.wall`; the hang pose in 03, your body set on the wall by `playerBody` in 13-walk), Perfect dodge slow motion on a bolt through your i-frames |
| 15j-pilot | the Pilot tree's Counter (a perfect boost slows time; cannon twice as fast, double stagger), XP for kills outside |
| 15f-infiltration | the Infiltration tree (`INFIL`, state in `INF`): takedowns as a choke or a quick drop (13b `takedownStart`), elites only reel (opener), crouch run, running grab (`P.carry`, carry pose), Untraceable (false spot), smoke bombs (N) and smoke from broken barrels and pipes, Smoke screen (`P.unseen` 1), Vanish (`P.unseen` 2) |
| 15g-juggernaut | the Juggernaut tree (`JUGG`, state in `JG`): lean brace from cover, killcam streaks (4 in a minute; chain: every 2) with i-frames after, Battering ram through crates and cover, Human shield (E, `shield`/`clutch` poses), heavy guns' weight lifted, walking reload, Intimidation (panic), Body's carry |
| 15h-sharpeye | the Sharp eye tree (`SHARP`, state in `SE`): Y tags a guard (seen through walls), bullet-drop impact marker, tag the room / building pulse, sight lines, glowing weak spots (crit chances never add up: the highest wins, event `shotroll`), Deadly weak spots, Shoot through (event `trace`) |
| 15d-skillvox | the Skills screen's scene in voxels: the ring of trees, perks as tubes of light with a segment per rank, wires along the ground, the gliding camera with hard forced perspective (`VOX`, `voxBuild`, `voxAim`, `voxDraw`), and pinning the HTML labels to it |
| 18a-gear | what you wear: outfits, head, arms, legs, space suits (`GEAR`, `wearGear`), suit integrity and sealant (`sealSuit`) |
| 18g-chests | chests in a level to take from and store in (`CHESTS`, `levelChests`, `chestMove`), the Chest screen (`CHEST_TAB`); level data `chests` |
| 18e-loot | searching bodies: what a guard carries (`stowOnBody`, `bodyItems`, `takeFromBody`, event `took`; `LOOT_KINDS`: charge packs, stims, sealant, noise-makers, chest armour; a guard's own `carry` list), the space suit a body wears (`bodySuit`: a guard's `suit`, yours once taken, `gainGear` in 18a), the Search screen (`SEARCH_TAB`), uniforms you took (`BAG`, `uniformItems`) |
| 18f-compass | the compass strip along the top (`CSTRIP`, `compassTick`): headings, the quest step you're on (`trackedStep`: the story's, or the side quest it waits for, `by`; `stepSpot`: its `where()` in `QUEST_LOG`, or the door that leads to its level, `wayTo`), the deck's areas and traders; only the mark nearest the middle is named |
| 18c-items | items by category for the Inventory screen (`ITEM_CATS`), small voxel models (`ITEM_MODELS`), the preview, still until the right stick or a mouse drag turns it (`drawVoxTurn`, `PREV_A`) |
| 18b-menu | the suit menu: Character, Equipment, Skills, Map and Log tabs (`SUIT_TABS`, `renderSuit`); equipment groups (`EQ_GROUPS`, 18c-items), map areas (`MAP_AREAS`), the quest log (`QUEST_LOG`) |
| 18m-cutscene | cutscenes: reading a scene's script (`parseScene`, `compileScene`), people and camera shots worked out from the clock (`actorAt`, `camAt`), subtitles, fades, bars and title cards (`cutOverlay`), playing and skipping (`playScene`, `cutEnd`), checks for the tools (`cutCheck`, `cutTimeline`) |
| 18r-cutstage | cutscene staging on a deck: hits, the red emergency light (`lightLevels`, `stageLamps`, the wash `washLight`), scene lamps, sparking panels, breaches (`breachCut`), doors and closet doors (`stageDoors`), torches (`torchBeam`), knocked-out, carried and held people and things (`stageState`, `stageResolve`, `carriedBody`), the rim light and closet louvres (`rimLight`, `slatMask`), their sounds (`stageSound`) |
| 18o-cutsound | cutscene sound, laid out from the script (`cutSound`): metal footsteps, babbled voices (`VOICES`), rustles, doors, ambience (`cutAmbience`) and a metal-room echo (`cutRoom`); offline to a .wav (`cutAudio`) |
| 13m-disguise | disguises: the body prompt (`bodyPrompt`), stripping and wearing a uniform (`stripUniform`, `uniformOf`, `wearUniform`), hiding bodies in stash spots (`stashBody`), suspicion in a uniform (`disguiseGain`), being questioned (`askTick`, `disguiseTalk`), seen through (`disguiseBlown`) |
| 13n-alert | the station clock (`CLOCK`, `clockText`), radio nets and the long alert after a body (`netAlert`, `alertTick`, `standDown`), guards bagging bodies (`collectTick`), waiting on a bench, the extra HUD line (`alertHud`) |
| 13o-temper | tempers and rank: jobs by temper (`squadRoles`), how organised a squad is (`squadOrg`, `rabblePlan`, `squadShooters`, `rankAim`), ship wings (`wingRoles`, `shipWant`), hotheads in the market (`crowdCheck`, `startBrawl`, `brawlTick`, `hotheadTalk`) |
| 13p-break | breaking things: props in `BREAK` take holes where they're hit (`hitProp`, `carve`) and fall apart into voxel chunks that tumble and settle (`shatter`, `DEBRIS`); the level's pillars (`PILLARS`, `PILLAR`) chip, vent, then blow apart into chunks of their own plating and burn (`hitPillar`, `pillarBlast`, `pillarModel`, `blastProps`); guards shooting a pillar you stand by (`pillarShot`) |
| 04f-docks | the docks' wall looks: `WTEX.f` the dock's glass (thin frames, clear panes), `WTEX.a` an airlock collar, `WTEX.j` a bridge's lattice girder side; the docks' rot (round 5): dirty walls (with an `h` behind the name: for the upper hall, half a storey up) `dG dX dS dP wS wP`, floors `dockG dockO dockR dockM dockL dockLh`, broken fittings `dockPostDead`, `hoodLampDead`, `dockCables`, `dockPanel`, `dockDrum`, `dockPool` |
| 04g-grime | a level's painted wear (`grime`): stains, rust, scorch, cracks, patch plates, worn stripes, dirt, corners, floor edges, walk lines, dents, puddles and oil, baked into copies of the wall and face (WEAR), floor (CFL) and ceiling (CCL) textures, shared where alike; test room `content/levels/wear-test.js` |
| 04h-wear | a level's `wear`: base grime made from its map (wall feet, corners, ledge run-off, roof streaks, rust, floor edges, walk lines, ceiling soot) and worn pieces swapped in; worn piers (`Ir`, `Id`, `Ip`) and rails (`wellRailRust/Dent/Chain/Tape/BentN`); test room `content/levels/wear-test.js` |
| 04i-ship | ship interior props at real scale for Runner Seven (`PROP_M`: hullPad, lowBulk, cargoRack, shipBunk, shipCabinet, shipPlant, machineYel, machineTank, deskScreens, holoPlant, floorClutter, pipeRiser, shipLocker, and the low lockers under her glass: sillLocker, sillBreaker, sillMed; sizes in content/README.md, "Ship props"); try them in `content/levels/runner.js` |
| 04k-shopware | props of the Well's shops (`PROP_M`): `hullSuitRack` (your pawned hull suit on its rack), `hangGoods`, `tagRow`, `dripStand`, `toolTray`, `safeBox`, `wireCage`, `wireHatch`; all but the hanging ones are `noVault` |
| 04ka-goods | the goods the shops sell, set out in their rooms at 128 voxels to a cell: `stimCase`, `stimTray`, `rattleBin`, `sealRow`, `packCrate`, `wrapStand`, `cellTray` |
| 04q-hall | what marks a way in, and what is too big for one storey: `doorFrame<X>` and `blade<X>` (a deep lit frame and a hung picture sign for Loan, Debt, Clin, Pawn, Store), `barFront`, `barSign`, `barLeaves`, `wellLeaves`; the Well's `greatFan`, `clothRed/Teal/Grey`, `freightRust/Teal/Grey` (3 x 1.25 x 1.3 cells); the looks of its upper storeys (`hiWarm`, `hiDark`, `hiPipe`, …) |
| 04m-plates | fittings on the plain hull plate (`FITTINGS`: hatch, louvre, cable loom, dials, stencil, ribs) and bits in the concrete floors (`FLOOR_BITS`: crack, drain, ring bolt, patch, joint), added to the Well's wall set and the hallway tiles (`alts`: a tile's looks, picked by cell) |
| 04o-wrecked | what one shot does to a bridge, as props: the console burst open (`dashBurst`), the seat bent back (`seatTorn`), the ceiling's rack come down (`rackDown`), the star of cracks in the glass (`glassStar`) |
| 04p-lastlamp | the raiders' last warm lamp on its drum (`lastLamp`) |
| 04r-campware | what the raiders' people live in on the floor of their ship: beds in cages of cargo frame (`cageBed`, `cageTall`), `campStall`, `washRack`, `bundles` |
| 13r-inside | the rooms behind open doors: `INSIDE` (the tuning table), `insideBakeRun` (once per room, a piece at a time: ahead by 18xa, in spare time, or within the frame's budget when it is in view, `insideShown`: the shop's own walls, floor and ceiling textures lit by its lamps, and up to 5 depth layers of its props' front-most voxels), `insidePixel` (the eye ray against the layers then the box, per doorway pixel: texel colour 254 in `unitDoorOpen`, called from `drawWalls`). Nothing runs for frames without an open door. `addView` adds a room that is only looked into (`content/views/`), which may have a `stair`; an entry with `full` shows it over the whole wall cell |
| 13s-hands | your hands in first person: voxel forearms (`forearm`, the very voxels `gunArms` builds round a gun, 04c `armKit`) and hand shapes (`handShape`, `HAND_FORMS`), the things they hold (`HELD`, the magazine cut from the gun by `gunKitOfHands`), and every action as keyframes (`HANDS`: stim, throw, vault, wall hang, gun butt, punch, hauling a body, sprinting empty-handed, lying on the deck: a hold of your whole body has your hands through `HS.hold = { name, at(side) }`). `handsAction` says which is on, `handsDraw` plays it with the gun (`drawViewmodel`); nothing on: the gun is drawn as ever. Reloads are in 13v. Bandaging (15i) uses the same arms. `node tools/hands.js [name ...]` writes contact sheets of each (`--list`; `reload-KIND:N` for a type's variant N, `cycle-sniper`, `cycle-scatter`) |
| 13v-reloads | reloading, one recipe per way a gun is loaded (`RELOADS`, added to `HANDS`): `reloadKind` picks by the body, then the type (16 recipes for the forty guns). Moving parts (slide, cylinder, break barrels, pump, bolt, charging handle, top cover) are cut out of the gun (`PARTS`, `cutParts`) and warmed with the hands; the bolt and the pump are worked after a shot (`CYCLES`), inside the fire cooldown; a sound per step, once each (`reloadSounds`); in third person your body uses the guards' reload poses over its own legs (`reloadBody`) |
| 13x-handover | your own hands giving, taking and showing (`HANDOVER`): `handGive(things, at, done)` and `handTake` (you step up, a hand or both go to the place `at` in the world, `done` at the touch, so a thing is never seen twice), `handShow` (your sidearm, turned over on your open palm). `handing()` is true until it changed hands: the talk's next line and the scene's next part wait for it. The moves are `HANDS.give`, `take`, `show` (13s) |
| 13u-holds | the pictures of holding people: the limp body over your shoulder (`slingModel`, `slungAt`), the dragged one (`towModel`), a held guard's stumbling steps and struggle (`heldModel`, `stumbleLegs`, `chokeLegs`), easing pick-up and put-down (`holdEase`). Look: `node tools/poses.js carry drag shield choke --bright` |
| 13v-yard | big things made of boxes in a walking level, outside its glass or in the room (level key `yard`): their plate textures (`YTEX`), faces with a grid of baked light (`yardFaces`, `yardLight`), the lamps' colours outside (`yardHues`), drawn after the walls and floors against `ZBUF`, pixel by pixel (`yardDraw`, `yardFace`), nearest first (`nearFirst`: for any set of plates, also the battle's, the hall's and the launch's), the lamps' glows (`yardGlows`); `live` models follow lamps that wake or flicker (`yardLiveBuild`, `yardLiveLight`), `move: { key }` a leaf the game slides (`YARD.pose`) |
| 13wb-hangar | the raiders' launch hangar in any level (`HANGAR`, `hangarSet`: whole, gone, open, torn), its gate, `hangarAt` and `inHangar`. Placed by `withHangar` in content/levels/hangar-part.js |
| 13w-yardkit | what stands in a yard, each a builder of boxes (`YARD_KIT`): `hauler` (a ship: containers, tanks or a closed hull), `finger` (a pier), `portal`, `gangway`, `beam`, `hoist`, `stack`; the Holdfast's berths use it too (17n) |
| 13wa-navekit | the pieces of the raiders' ship inside, more builders for `YARD_KIT`: ribs, bays, faces, the drum, galleries and their rails, the bridge, `navedark` (a bay whose lamps are out), `naveleaf`, `navegrate`, and shafts of light (`LEVEL.shafts`) |
| 13wb-hallkit | the yard's kit for a great hall: `skybridge` (whole, or with its middle fallen out), `balcony`, `roofframe`, `ducts` |
| 13wd-runnerkit | your runner from the inside, as the yard's boxes: `runnerHull`, `runnerCove`, `runnerDrive`, `runnerBridge` (the glass bubble), `runnerRail`, `runnerLock`, `runnerHatch` (its leaf: `YARD.pose.hatch` 0 to 1), `runnerOut` (her own outside through her glass); placed by `runnerYard` in `content/levels/runner.js` |
| 13t-acts | what a standing body does: acts as data (`ACTS` loops over `LOOP_POSES`: guards stand, watch, talk, console, inspect, rest, radio, reload, search; the market's people mind, restock, sweep, eat, chat, buy, look, watch, cower, surrender), built per look: fight and fright ones ahead in spare time, the rest one a frame as first seen while all is calm, at most `LOOP_CFG.keep` kept (`warmActs`, `gactModel`), eased through half-way bodies; the turn on the spot in small steps, head first (`turnStep`); the voxel pickups, thrown canisters and pulse charges (`drawThing`) and the bolts' streaks (`boltStreak`). Look at them: `node tools/poses.js --plain` |
| 13y-heights | raised floors you leap onto, for a level with `leap`: containers that stop a body, a look, a shot, a bolt and a torch as high as they are (`riseAt`, `CUR.leap`) |
| 04j-ground | the floor's wear as one soft dirt field over a level's floors (neglect patches, dirt along walls and in corners, spills, paler walked lines), painted per cell with no repeats and no black; near the lift first on a ride (`groundMore`); `ground: { base, edge, spill }`; try `content/levels/wear-test.js` or the Well |
| 04n-hullplates | the big ship's open deck: its plates (`FLOOR_TEX.hullP` and its kin) and what stands on it (`hullLamp` and other fittings) |
| 13q-window | big windows: the view out of a level's `glass` cells, built once from the level's `view` data (`viewBuild`): stars and a soft band, layers of old ship hulls at several distances (`fleetHull`, `viewHull`) with pin lights that blink, the Concord (`viewConcord`) with traffic crawling to its dock, slow shuttles; `viewPixel` fills each see-through texel with parallax (what stays the same down a screen column in `viewColumn`; layers laid out by column, with each column's painted rows, by `viewColumns`), `viewGlow` the Concord's halo. Nothing runs on levels without a view |
| 13r-falls | how a shot body goes down and a hit one flinches: falls as data (`FALLS` moments over `FALL_POSES` posed bodies: buckle, thrown, spin, slump, picked in `fallStyle`; `fallBody`, the lowest voxel always on the deck), flinches by where the round struck (`REACT`, `noteHit`, `reactBody`; heavies half as much), models made ahead in spare time (`warmFalls`). Guards, the market's people and cutscenes use it; drawing only |
| 13l-struggle | struggles: a takedown on a heavy becomes a fight for the grip (`struggleStart`, `struggleTick`), thrown off or wrenched down, body poses and camera (`struggleBody`, `struggleCam`), how a held pair moves (`gripReact`), body contact (`keepApart`, `pushApart`) |
| 18q-killcam | killcams: which kills earn one (the `kill` event), the slow motion, the moving camera (`killCam`), the light and grade (`killPost`) |
| 18p-cutspace | cutscenes in space: ship models (`SHIPS`, `drawShip`), the space frame (`cutRenderSpace`), engine sound with doppler (`cutEngine`) and the space hum (`cutSpaceAmbience`) |
| 18r-cutfleet | the world round a space cutscene: the fleet (`fleetHull`, `fleetLayout`, `drawHulls`, window and pin lights `drawLights`, shuttles and far lights `drawTraffic`, dust `cutMotes`), a sky with no sun (`fleetSky`), the Concord (`drawConcord`: sphere, rings, dock) and the light it gives (`cutLight`) |
| 18s-cutfight | fights in space cutscenes: the `fire`, `blast` and `dead` cues (`shipCue`), bolts (`fightBolts`, `drawBolts`), hits and blasts (`drawHit`, `drawBlast`, `drawRing`), smoke from wounds (`drawWound`), parts torn loose (`loosePart`), dying engines (`enginePower`), the dead ship's turn (`shipAt`), their sounds (`cutFightSound`) |
| 13z-takedown | takedowns in first person: the step in, your arms round their neck (`takeArm`, `takedownHands`), the camera (`takedownCam`), laying them down, your own body in third person (`takedownBody`); table `TAKE`; `tools/takedown.js` |
| 18t-cutact | acting in cutscenes: moods, reactions, looks, breathing, weight shifts, lip movement (`actPose`), hands put on things and people, holding, handing over, putting down (`actThingCue`, `thingPose`), a limp body carried between two (`actCarry`, `limpPose`), and the touch and clipping checker (`actTouches`, `actClips`, `actCheck`), life walks that turn without snapping (`walkFacing`) and people who stay put when you talk to them (`actAnchored`, `ACT.turnTo`). Tables `MOODS`, `REACTS`, `CARRY`, `ACT_PARTS`. Guide: `ACTING.md`; test scenes in `tools/acting/` |
| 18tb-bodies | a body that others handle in a scene (cue `ID body POSE`): blown over, slumped, hauled up, thrown, held down, dragged off by two. Poses as data (`BODIES`), the moves between them (`BODY_EASE`), where the two who hold someone have them (`bodyHeld`), the body built and laid in the room (`bodyBuilt`). Guide: `ACTING.md` |
| 18tc-carry | two people lift, carry and lay down a man between them (cue `carry B with C [resist R]`, `carry B down`): the hanging pose, the lift, the struggle (`CARRY2`, `LIMP`); test scene `tools/acting/carry.scene` |
| 18ua-looks | how you look: the character builder at the bathroom mirror before you wake (`LOOK_ROWS`, changes `LOOK`, saved as `look`; the reflection: `mirrorShot`, `mirrorTick`, `screenAt`, drawn by the game's own renderer) and the locker you dress from (`INTRO_DATA.wardrobe`); one glass panel `#looks` with you turning in it (`looksOpen`, `looksKey`, `looksPad`) |
| 18u-intro | the playable intro: its state (`INTRO`, saved), the quest "A job, maybe", waking on the bunk and the knock, your door and closet (`introOpenDoor`, `introDress`), Hob's visit (`hobScene`, `hobTalk`), moving between levels keeping your things (`introGo`), a level's `exits` (`introExit`), meeting the man at the bar (`introMeetTalk`, `introMet`, the "To be continued" card). Words in `content/intro.js`. The lift's car is `content/lift-car.js` |
| 18uc-meet | the man in the cloak: not in the bar until it sends for him (event `barman` { how: wait, won, lost, out, gun }; `manready` once he stands in the back room's door); the scene `manin` (content/life/dry-cell-meet.js, built for where you sit) plays him until your talk is over; `meetSpot`, `meetBuild`, `meetActing`, `meetSync`, `meetTalk`, `meetTuck`. His talk tree (topics in any order, his questions kept in `INTRO.said`, the sidearm lie), the walk's talk and questions are `INTRO_DATA.meet` / `.docks`; watch with `tools/deals/man-*.play` |
| 18x-transit | the lift ride, for any level with a `lift` (`transitRide`, `rideTick`, `arriveTick`): a heavy car's motion (`transitSpeed`: brake sag, S-curve start and stop, bob and settle; `transitBody`: knee spring, sway, tremble), the motor hum (`transitHum`) and lift sounds, doors that ease, lamps passing the gap at speed, the floor counter by distance. You walk about in the car all the way (`transitIn` keeps you inside); the next level is ready before the stop (18xa) and is swapped in behind the shut doors with you where you stand. The car is `content/lift-car.js` |
| 18xa-ahead | the places next door made ready while you play: every exit's and lift's level laid, painted, lit and dressed in spare milliseconds of each frame (`aheadTick`), in a world of its own (`worldTake`, `worldPut`); what is made waits in the caches the real thing looks in first. `aheadReady(id)`, `aheadRun(id, ms)`: is it done, and do some more of it now |
| 18xb-doorways | doors between levels: walk in and the leaves open, you step out on the other side (`introExit`, `exitTick`, state `EXIT`, numbers `DOORWAY`), the last picture melting into the new one (`passHold`); airlocks you keep walking in (`AIRLOCK`) |
| 18w-chat | talking to everyone: `addChat(id, { text, opts: [[answer, reply, act], ...] })`, `chat ID` on a life scene's cast line, E on any life person (`chatFind`, `chatStart`), an optional `act` on an answer (the Dry Cell keeper takes your 5 cells), a brush-off line for those with no chat, what a body does with a line said to you (`chatWith`, `chatActs`, a scene's parts), and finished life scenes staying finished per level in the intro; a chat may be a function (talk that follows a quest), an answer whose `act` ran ends the choices; `talkLines` times an overheard talk; `lifeSpot` (a life person's place, for a quest's compass mark) |
| 18wa-reads | things to read: a level's `reads: [{ x, y, ask, note }]`, E at one puts its words up (`readTarget`); the shops' notice, slate, board and tag |
| 18wb-deals | deals: what you chose in a talk, played out in a life scene with your own hands (`addDeal`, `dealPlay`): gates `take-ID`, `give-ID`, and `asks` (of the things there, the one you look at); easing people from one scene to another (`lifeHop`); `when` on a life scene (who is about, `whenSync`). Watch one from your own eyes: `node tools/deal.js tools/deals/NAME.play` |
| 18wd-seats | seats: a level's `seats` (stools, chairs) you sit on with E and leave with E or your walking keys: the eye low, free look and lean (`seatSit`, `seatUp`, `SEAT.on`, events `sit` / `stand`) |
| 18we-brawl | the pawn keeper's back room (the gun quest): their sight and hearing on their round, the shout and three seconds (`pawnWarn`), the tags you pull off their string, the gun off the rack, the fist fight (`BRAWL`, `fistTick`; numbers `BRAWL_N`), what is said of it afterwards; state `PAWN` (saved). Try it: `node tools/deal.js tools/deals/gun-sneak.play` (also `gun-warn`, `gun-draw`, `gun-beat`, `gun-thrown`, `gun-fetch`, `gun-windup`, `gun-give`). Calls for other systems: `pawnFight()`, `pawnGive()`, extra chat answers in `PAWN_MORE` |
| 18wc-trade | trade with the shops' keepers: buying, selling, haggling (fair offer, lowball, a flaw seen with a read of 4+, a rival's price, a hold; no dice: floors from 18we; patience lives in the keeper's mind), loans and debt, the ledger card `#trade` (`addGoods`, `addTrader`, `tradeTalk`, `tradeOpen`, `tradeLoan`, `tradeDebt`); goods and keepers in `content/trade.js` |
| 18we-sway | talking people round, no dice (Resist vs Lever, read bars from 18wd): haggling floors and ceilings (`tradeFloor`, `tradeCeil`, `tradePat`, `tradeTire`, rival prices `swayLearn` from a read's `learn` or `swayGossip`), bribe, persuade (four appeals), intimidate, blackmail and holds (`swayWeigh`, `swayPush`, `swayDemand`, `swayHold`); a chat opts in with `sway: { id, want, give, ways, when }` or `swayChat(id, sway)`; favours in `content/sway.js`. Saved: `sway` |
| 18wf-crime | consequences: crimes (`crimeAt`, `emit("crime")`), witnesses who remember, report (to a warden, on a countdown you can stop by talking) or gossip, heat and wanted per faction (`heatOf`, `wantedOf`, `crimeHeat`, `wipeRecord`, `crimeHold`), wardens who question you, keepers who refuse, hunted on sight, life cast who snap lifted out as real people (`crimeLift`); design in SOCIAL.md |
| content/factions | the factions (`addFaction`: wacht, kade, krediet; members, allies and their share, `hostileAt`) and the levels where the law holds (`crimeZones`) |
| 18wg-hands | hands (SOCIAL.md): pickpocketing crouched behind anyone with a mind (hold E; attention from what they do + wariness, climbing with depth, vs 60 + 3 x Reflex; their `pockets` in content/minds.js), locks (a level's `locks`, a chest's `lock`: tier 1..5, a key, keycard or read code opens at once, else picks of grade 1..3 and a ring minigame with fixed sweet spots; a miss is noise and, seen, a crime), panels (a level's `panels`: a node grid fixed per panel, Focus = budget, needs a jack; failing is a silent alarm). Items `pick1..3`, `jack`, `dryKey`, `ysaCard`, `kordLedger` (proof). `pocketFind`, `pocketStep`, `lockUse`, `lockSet`, `panelUse`, `panelMove`; saved as `hands` |
| 18wh-cards | the fleet's poker at a table in the world: the deck and what beats what (`cardsBest`), the others' choices (`cardsThink`, by their odds, the price and who they are), a hand from ante to pot (`cardsHand`, `cardsNext`, `cardsGive` with side pots), the cards and markers on the table (`cardsLay`, `cardsDraw`), the panel and your choices (`cardsPanel`, `cardsAsk`, `cardsPick`). Place, people and consequences come from the content (`cardsOpen({...})`, format at the top of the file). `CARDS.on` is the game being played |
| 18y-quests | side quests: `addQuest({ id, n, d, steps: [[text, where, level]], outs })` (content/quests/*.js), started, moved on and ended by chat actions (`questSet(id, at, out)`, `questOf`, `questsEnded`), in the log (`questLog` puts them in `QUEST_LOG`), money with a toast (`questCells`), saved (part `quests`) |
| 18yb-questcard | the quest cards: what you see upper left when a quest starts, moves on or ends (`qcLook`, `qcShow`, numbers in `QCARD`); they wait while the screen is busy (`qcBusy`); `#cards` shows them on the training deck. Look: `#qcard` at the end of `css/style.css` |
| 18z-ambush | the ambush after the intro (`AMBU`, saved): aboard with the man, the flight from the berth (his ride scene's gates open as you fly: `ambRide`), the fight you lose (waves, the big hull's guns), your boarded runner (how they board her: 18zd) (the footlocker's gun, clearing her), what comes after the crossing (18ze) and its card; `#ambush` / `#ambush=berth|flight|blast|ship|cross|gate|battle|barricade|ship-in|man|oru|hangar|loose|adrift` |
| 18ze-crossing | over their open deck on foot, from your lock to their airlock (`CROSS`, `CROSS_TICK`: one function a part; the wave, the pair that goes to your ship, the alarm and its searchlights, who runs and who hides `crossFlee`, runs of fire `crossStrafe`, the sled `crossSled`, the one at the wreck `crossWreck` and the airlock held for you `crossHeld`, a wheel in your hands `wheelHands`, the blows heard inside their ship `crossThud`, where you start again `CROSS.again`, saved); data `AMBUSH_DATA.cross`, radio `content/life/their-deck.js` |
| 18zea-walls | the two walls over their open deck (`WALL`; what you did is kept in `AMBU.deeds`: wall1, wall2, pilot): the gate and its winch (`wallGate`, `wallWind`), what the talk with the deck boss comes to (`wallLet`, `wallTurn`, `wallDoubt`, `wallAlarm`), the dark flank (`wallSide`), who holds the barricade and at whom they shoot (`wallHold`, `wallShoot`, `wallFriend`), the fires over two ways through (`wallFires`), where you start again (`wallPassed`), the test starts (`wallsTry`); places, numbers and words in `content/walls.js` |
| 18za-kit | the story's kit: you own what you woke with, bought, found or took (`KIT`, saved). `kitStart` on the event `story` puts the demo's kit away (no rounds, stims, noise-makers, armour or suit; build `none`), `kitGun` / `kitStow` move the sidearm (on you from its sale, into the footlocker aboard, out of it with spare rounds), `kitSecond` is a boarder's gun off a body (the loot kind `sidegun`), `kitKeep` / `kitBack`: going down puts you back with what you came into the room with, not a build's kit. The suit menu lists only what is yours (`kitOwns`, else "Nothing"; quick slots `kitSlot`), the HUD leaves out what you have none of (`HUD_BARE`, 09-ui), keys that need the thing do nothing without it (`KIT_MAY`), the lock stays shut without a suit or a gun (event `lockout`, 17-eva), the Character screen says who you are (`BACKGROUND`, 18b). Start over gives the demo's kit back (`kitStop`). Numbers and words: `AMBUSH_DATA.kit` |
| 18zc-boarding | walking aboard with the man behind you (`BOARDING`, saved): he follows you over the docks (`boardFollow`), acts as a life scene in the hall (`boardHall`), you open her hatch (`boardHatch`) and it shuts on you both (`boardShut`); data `AMBUSH_DATA.dock`; `#ambush=berth` |
| 18zb-hold | inside the raiders' ship: the man, the package and the way out, each in more than one way (`ARK`, saved as `hold`): the man gets up and walks with you (`holdManUp`, `mateTick`), the package in both your hands or under his cloak (`boxHold`, `boxDown`, `boxPass`), the duct, the grating and the leaf in the great door (`holdCover`, `holdGateGo`), the bridge you walk over and under (`holdBridge`, `CUR.fhSeen`), what Oru thinks of you (`holdTrust`), what the log asks for (`holdStep`), the launch's hatch (`holdOut`, then 18zh); `#ambush=ship-in|man|oru|hangar`. Data `AMBUSH_DATA.hold` |
| 18zg-breaking | their ship comes apart as you come further, never by a clock (`WRECK`, saved as `breaking`; `breakLevel`): blows (`breakQuake`), lamps and cells going dark bay by bay (`FLICKER.nave`, `breakBulbs`), fires and steam (`breakFires`), what falls once you are clear of it (`BREAK_FALLS`). Data `AMBUSH_DATA.breaking` |
| 18zga-blows | the big things that happen as the raiders' ship comes apart (`BLOWS`: a burning pipe, the lamps dying toward you, a beam that swings down and slams, the floor leaning; data `breaking.blows` and `steps[].blows` in content/ambush.js). Each waits until its place is in your picture (`breakSees`) or `wait` is over, comes once, and is kept in the save; `breakDust`, `breakSparks` |
| 18zh-adrift | their hangar breaks loose with you in it (`breakLoose`, `LOOSE`): blasts, the throw, the strap, the wind, what you hold on to, the rest of the ship turning away. Data `AMBUSH_DATA.loose` |
| 18zi-stranded | adrift (`adriftStart`, `ADR`, saved): the knock and the door, the bottle, the valve, the crank and its lamp, the shelf, where you see what is left, how the story ends (`adrEnding`). Data `AMBUSH_DATA.adrift` |
| 18zd-taken | boarded: one shot into your bridge; you go down with your seat, belted, and see them come for him (`ambBlast`, `ambHoldTick`; what has you is `AMBU.hold.phase`: belted, loose), the way your eyes go (`alongRows`), the belt (`ambPull`, `ambBeltHand`), the raid's clock beside whatever you do (`AMBU.raid`, `ambRaidTick`), what is on your bridge (`THING_DOES`: `ambGrab`, `ambBreaker`, `ambSteam`), the torn belt as a choke (`ambStrap`); data `AMBUSH_DATA.blast` and `.ship` |
| 18y-title | the title over the live docks (`TITLE`), the prologue's lines, Continue (`titleSave`), checkpoints (`CHECK`) |
| 18v-life | life: little scripted scenes between people that play in the world while you keep control (`addLifeScene`, `addLife`, `lifeStart`, `lifeTick`, `lifeRun`, `lifeDraw`), what they do for each line of a talk with you (`part`, `lifePart`, `partTick`), doors a level holds, and its decay (steam, sparks, drips). Guide: `LIFE.md`; scenes in `content/life/` |
| 18v-focus | a life scene's `focus` cue: your view eases toward the action and holds there softly (closer in, the rest hushed, a touch slower; a hard flick breaks free), and the watched scene is acted every frame (`ATTN`, `focusCue`, `focusTick`, `lifeHush`). Guide: `LIFE.md` ("Focus") |
| 18n-scenes | the cutscenes themselves, as script text (`addScene`); the format is in `CUTSCENES.md` |
| 19-main | keyboard and mouse, the main loop, start (`#play=editor`: a play-test of the editor's level, `backToEditor`) |
| `editor.html`, `editor/` | the level editor (`format.js` level text, `model.js` the open level, drafts and undo, `draw.js` the map, `ui.js` panels, `editor.js` mouse, keys and the top bar, `editor.css`). Not part of the game; it loads the engine files only for prop sizes |

## The intro (`js/18u-intro.js`, `js/18v-life.js`, `content/intro.js`, `content/life/berth-row.js`, `content/levels/berth-row.js`)
The game opens on foot, not in a cutscene (part 1 of the playable intro: beats 1 to 5). A real player with no save and no hash starts
there, or `index.html#intro`; headless tools (`navigator.webdriver`) and `#deck` start on the training deck; `#cut=`, `#cards`, `#eva`, `#ship`,
`#play=editor` are as before. Black, three knocks, you wake on the bed of Berth 31 (a planned room, 2 x 3 cells: bed on the east wall, a desk with a lamp under a window slot,
a chair, the locker by the door where you dress, and its own small tiled bathroom behind a door) and stand. E on the door: Hob, who owns the berths. **His visit is a life scene
round you** (`hobdoor`, `INTRO_DATA.hob.scene`), not a cutscene: you walk and look as you like, he acts out each line of the talk (a `part` each,
`LIFE.md`), there is one answer ("Why are you helping me?"), then he holds out five cells and waits until **your own hand takes them** (E "Take the
cells": a `take-ID` gate, `js/13x-handover.js`). That moves the quest on; he shuts your door and goes on to knock at the next late payer. Hob's calls
through the door are captions (`say`, 09b). A new game (Main game on the start screen) opens on the **character builder** first
(`js/18ua-looks.js`): you stand at the mirror cabinet in Berth 31's bathroom the night before (`intro.mirror` in the level: where you
stand and the glass), the panel on the left with rows for build, skin, head, jaw, nose, eyes, brows, hair, hair colour, beard and a mark,
and your reflection in the glass changes as you pick. The reflection is a canvas over the glass (`#lkMirror`, `mirrorTick`) showing a
frame the game itself draws (`mirrorShot`): from the glass looking back, with your own body drawn standing where you are (`SHOW_ME` in
js/13-walk.js) and the zoom halved so you come out as far behind the glass as you stand in front of it, shown flipped. It is taken
again whenever your look changes, so you look exactly as you do in the game. A second page, **Training** (Q / E, Tab, LB / RB), spends your first two stat
points and two perk points (`LEVELUP.statStart` / `perkStart`; a new game counts points, `SK.free` off) on the five stats and each
tree's root perk, with the words and what stops a pick under the list. "Done" closes it and the knocks come at the door while you
stand there (`introKnocks`, `introAwake`): no waking on the bunk in a new game (`#intro` still starts on the bunk, without the
builder, for headless tools). You sleep in **pyjamas**
(`GEAR.pyjamas`: faded blue with pale stripes, `stripe` in a look paints every third column of the clothes, `boot` colours the feet: thick
socks). The door will not open until you have dressed ("Not like this."): E on your locker swings its door open (`lockerOpen`, the
clothes hanging inside) and turns you to it, and the **wardrobe panel** lists what hangs there (`INTRO_DATA.wardrobe.clothes`) with you
wearing the one picked; Enter puts it on (all of them are yours from then on), Esc shuts the locker. In the intro no body armour shows
over your clothes. The quest "A job, maybe" (Answer the door, Get dressed, Go down to the
bar; off the row it says "the Dry Cell, at the bottom of the Well", `quest.below`) is in the log and marked on the compass. In the intro you
carry nothing and cannot fight: H, Tab, 1, 2, T, G, N, F, Q, a click and takedowns do nothing (wrapped in 18u). A save loaded on a fresh page puts the intro's cast back (`introCast`: Hob's talk, your shut door) and a load or Start over
stops whatever held you (`introHalt`: the lift ride and its hum, a door's fade, the card). Nobody a storey above or below is offered for
talk (`onMyFloor`, js/13j-people.js), nor anyone hidden. **Berth Row** is one level (`berth-row`, also `berth`), planned in an ASCII plan at the top of its file: its west end is a sealed bulkhead (tile `F`), with a hazard strip on the floor before it and one on the lift's sill; a hall 2 cells wide (ceiling 1.4
through `ceils`, the berths 1.2) in structural bays of 3 cells (a `rib` on both walls in the middle of each wall, a berth door in the
middle of each bay, a lamp per bay, `pipeRun` and `ventRound` on purpose), 9 berths a side. Rhythm breaks: the washroom with its lit sign
and a line outside, a notice board, a dead-lamp stretch with a bedroll, a steam leak with a bin and bucket, a door stuck half open and
sparking, and at the east end the lit lift lobby (3 x 4, ceiling 1.6) with the lift car from `liftCar` (`content/lift-car.js`) beyond its
double door, seen straight down the hall. Berth rooms you can see into are furnished from one kit (`berth()` in the level file) with small
differences. **Every berth door is a real door** (`doorStyle: "frame"`, drawn by `frameDoor` / `doorHits` in js/13-walk.js: the wall is a slab
across the middle of the door cell with a shallow alcove each side, a frame of jambs and a header standing out of the slab, and a leaf 0.04
thick on a track that slides into a pocket in the wall; you can stand in the alcoves, only the slab and frame block (`pushDoor`). Sizes: `DOOR`
in js/06-level.js. Only models marked `vault` offer one (js/13aa-vault.js), and nothing does in a level marked `noVault` (the Well's shops; Runner
Seven, whose fittings and floor clutter are walked round), and chairs, stools and bins are pushed past (`step`); people
of life scenes block you but not in a doorway (`nearDoor`), and pressed against someone a second you squeeze past (`slipPast`, js/13a-move.js).
Where floors have heights a neighbouring floor over `MOVE.stepH` higher or lower is a ledge. Life people further than `ACT.near` cells use
their plain frames, nearer ones are acted at most `ACT.lifeRate` times a second with `ACT.budget` new bodies a frame and at least
`ACT.buildGap` seconds between two (js/18t-cutact.js). A new body costs two frames' work, its voxels then (when first drawn) its faces, so the
two fall in different frames, and its faces are never made in spare time for a body that isn't drawn. Someone not yet acted (a crowd
seen at once) waits for a frame with room too, in their plain frames, unless hands are on something in their scene (`ACT_HANDS`).
**Speed** (`tools/introperf.js`; smoke checks each intro place stays within 1.5x the training deck): the warm wash (`warm`) is a table
per shade added in `present` (01-core `WASHL`), not a pass through the glow layer; haze marches nothing in clear air and, where there is
some, once per screen column inside the box round it (`HZBOX`); the fleet window looks its layers up column by column (`viewColumn`,
layers laid out by column with each column's painted rows, `viewColumns`). Busy places (`tools/busyperf.js`, the real frame loop): a life
scene's people get lazy pose sets (03 `personSet(look, true)`: a pose is built the first time it shows, not some 35 per person as the level
is made; the Well went from 1,736 bodies built and 1,700 models queued to mesh to about 50), a lift ride's prep builds only the standing and
walking poses (18x `TRANSIT_POSES`), and the frame loop meshes a waiting model only in a quick frame's spare time (19 `WARM_SPARE`).
Meshing (`greedy`: no `Math.hypot`, typed face lists, `up2` hands over its box), `up2` (skips empty space), `rigWarp` (works out only the
box the bent body can reach), `usedOf` and the haze's spread (`hazeTick`: clear air round clear air) give the same results, faster.
`ceilTex` names the ceiling textures (`CEIL_SETS`) per level or per box; `holds`: shut ones held
at 0; E says "Locked." on most, `unlocked` ones slide open and shut again when you walk off), and loops where
doors open by themselves (someone looks out, steps out and back). Its people are **life scenes** (`LIFE.md`): the shove (two runners argue
about cells at an open door, one shoves the other into his room, follows him in, the door shuts, muffled shouting; your view is
drawn to it with a `focus` cue, and the push is acted: hands to the chest, the weight in, a stumble back on real steps, a hand on the door frame), a pounding on a
door, a washroom line, a mender, a dice game, two with a dead charge pack, a runner asleep on a bedroll, a trade, a sweeper, a cough
behind a door, Hob's round; each person can be talked to (`addChat`, ids `row-...`). At the end the lift: E on the panel, the doors shut, five seconds of a heavy ride (shake, jolts, passing
lamps) and the doors open on the next level (`well`, below). **The Dry Cell** (`dry-cell`,
`content/levels/dry-cell.js`, life in `content/life/dry-cell.js`) is a small poor bar built round a **round counter** (four `barRound` quarters, stools round it, the bartender inside by a `backShelf` of bottles,
a glowing `lampRing` hung over it as the key light). A one-cell vestibule off the door; four round tables (`tableR`) with chairs (`chairB`) pulled in,
three of them with people seated on a chair with forearms on the table (the cast stands exactly on the chair, `pose sit+table`; smoke checks it); a
standing leaner at a fourth table (`leanTable` arm pose); a small low stage (`riser`) in the corner with one musician on a `stoolHigh`; a toilets door;
the long window onto the fleet with a steel patch in one pane; a bucket under a drip, a dead lamp. Ceiling 1.5 (the vestibule 1.25, `ceils`).
The plan is in the level file's top comment. Everyone can be talked to (`addChat` ids `dc-*` in the life file; the bartender "sells" grog in words only).
The
Stranger (a person of the level, the cloaked look from `opening/STYLE.md`) is not there when you come down: he comes in later (18uc, "A sidearm
for the drive" below), waits for you to speak (E, any time), and at the end says "Walk with me." and goes out by the door (the step "Go down to the bar" is done
on entering, "Meet the man at the bar" on meeting; the card "To be continued" now shows on the dock, see "The docks" below). The bar has its own worn walls (`WV.dry`, js/04d-berth.js: dark stained plates, a bolted patch, grime), two lit pendants round the Stranger so he shows from the door,
and the musician's one slow horn (`music tired` in his life scene: louder near him, dull behind walls; the Well's `barhorn` scene lets you hear it faintly through the
door). Hob is a heavy, bald man with a fringe of grey hair, a dark long-sleeved top with a small badge, plain trousers and boots (`belly: 2`, `style: "monk"`; sem's sketch). Its door is `exits: [{ x, y, to, n }]`. Levels may have `lift`, `intro`, `holds`,
`unlocked`, `exits`, `meet`, `arrive`, `fx`, `life`, `tiles`, `doorTex`, `warm` (see `content/README.md`). Switching level keeping your things: `introGo(id)`.

**The lift car** (`content/lift-car.js`, `liftCar({ x, y, face, verb, to })`, test levels `lift-test` and `lift-test-b`): one 2 x 2 goods car, brushed
steel, hand rails, an amber strip, a control panel by the double door, built the same at both ends of a ride (see `content/README.md`, "Lifts").
The ride (`transitRide`, `rideTick`, `arriveTick` in js/18x-transit.js): the two leaves shut together to a hair gap, the car runs with the shaft's lamps
(two `shaft` lights in every car) sliding past the gap, and you walk about inside it as you like. The next level, made ready beforehand, takes over **behind the shut doors**: your place and your eye are carried from
one car to the other (turned if the cars face different ways), so there is no black and no blink; then the doors open. The panel's word
is `lift.verb`. **The intro has no combat HUD** (`introHud` in js/09-ui.js: no health, stims, ammo or noise-makers; your cells show for 4 s when they change)
and stays unarmed through level changes (`introGo` sets `P.gun` to 0). **You carry only what is yours** (the story's kit,
`js/18za-kit.js`): from the moment you wake the suit menu shows the clothes on your back and "Nothing" on every other shelf, no
quick slot holds anything, and H, Tab, T, G, F and Q do nothing; the Character screen leaves out a build's stims (a row of
`SUIT_STATS` marked as a build's kit); the sidearm shows under Weapons from its sale on (still put away).
Your own hull suit is the one on the pawn shop's rack (tag 31; the boy says thirty cells and it is yours again). Hob's talk is a short opener ("Rent. You're late again. Same payment as last
time."), then the job lines, then the one answer; walk off or Tab out of it leaves "Talk to Hob" at the open door, and he goes on where he was. Answers in any talk only appear when the line has
finished typing (`js/13k-talk.js`). **Talking to everyone** (`js/18w-chat.js`): E on any life person in front of you opens the usual talk (their scene waits,
they turn to you, and act what they say: `{shrug}` tags, or a `part` of their scene, `LIFE.md`); `chat ID` on a cast line gives them an `addChat` chat, the rest brush you off with one line.

**The pawn keeper's back room**: the keeper keeps the old sidearm on a rack behind a sliding door and fetches it when you buy or haggle. Or you take it: the flap at the cage's east end is open, and they go a round (wipe the hatch, their shelf, twelve seconds sat at a console with their back to you). Crouched you make no noise; a board by the flap squeaks; the pipe's hiss covers it; tags pulled off their string bring them round to look. Seen or heard on their side you get a shout and three seconds (one if you ran in); stay and it is a fist fight (Q punches, Alt dodges). Win and they let you take it (`beat`: the shop shuts, wardens watch); lose and you are thrown out, and they are waiting. Outcomes of the quest: `buy`, `haggle`, `stolen`, `backroom`, `beat`, `blackmail` (`pawnGive()`: they fetch it and push it across for nothing) and `lie` (you said you were armed).

**A sidearm for the drive** (round 4, reworked). The bar is empty of him when you come down. He comes in when the
bar says so (`barman`): after you turned the card game down and sat a while, as you leave Kesh's back room, or in its door while Kesh has a gun on
you ("That one's mine."). He never starts the talk; E does, and you choose every line. It is a small tree of nodes in `INTRO_DATA.meet` (`open`, `nodes`,
`hub`; played by `introMeetTalk` and `meetOpt` in 18u; what he does meanwhile: `content/life/dry-cell-meet.js`). It follows DESIGN.md's rules for introducing a person: he says **why you** ("Hob says you fly alone. No crew.
No flag. Three weeks behind on a bed": a crew talks, a flag asks whose cargo, a runner who owes rent does neither), **what the job is** in sem's own
terms ("I need to get this to the Concord", "a thousand cells": far too much, which is the warning, and you need it anyway), and you may press him:
the job's answers stay until used (`hub`), and an answer with a check (`[stat, rank, node if you lack it]`, shown as "(Nerve) ...") has its own reply
when you lack the stat ("You're paid to fly. Not to ask."). Then he asks "Are you armed?": with Nerve you can lie (outcome
`lie`: straight to the walk), else you say no. That starts the quest **A sidearm for the drive**
(`content/quests/intro-gun.js`, id `gun`): in the log and on the compass (the pawn keeper), and the main quest gets a step "Bring the man a
sidearm". While you look he does not talk by himself; E gives "A sidearm, runner. Then we talk." Ways to finish (each its own outcome):
- **buy**: the pawn keeper (`well-pawn`, life scene `pawn`, at the counter's lit window) sells the old sidearm for 10 cells. You start with 8, so
  one side job below pays for it (Orrin's honest end, cheating Kesh, or Orrin's pocket end).
- **haggle**: with Nerve 1 or more (`rankOf("nrv")`) the keeper takes 8. Without it the same line is shown and he says ten.
- **stolen**: a man by the west pillar (`well-fence`, scene `fence`) sells a warden's piece for 4 cells, no questions.
Hints: a runner at the job boards and the Dry Cell keeper (a question that shows once the quest is on) say where to look. With the gun, go back
to the man: first a word on what you did in the Well meanwhile (`meet.remarks`, one line per side job's outcome, e.g. "Kesh says you took him at
his own table. Quick hands."; "Well?" if he has heard nothing: `meetRemark`), you show the gun, then his line for how you got it
(`meet.back[outcome]`, e.g. "Where'd you get a warden's piece?"), then the walk to the docks starts as before. You still cannot fight in the intro (S.armed stays off); the ambush's footlocker gives you that same gun and its toast says
which (`AMBUSH_DATA.ship.tookBy`). The late-man wait (`late`, `introWaiting`, `introArrive`, the `strangerin` scene) is gone. Three side jobs, `content/quests/intro-side.js` (quests:
`js/18y-quests.js`; talks that follow the quest: `addChat` with a function):
- **Orrin's thirty**: Orrin, drunk at the counter, sends you to Dace on the plaza (by the parts shop), who owes him thirty. Dace gives you ten for
  him; hand it over (Orrin thanks you), or keep it and say Dace paid nothing; or tell Dace that Orrin will go to the collectors: he pays you five
  to say you never found him and leaves the Well.
- **Two bowls short**: Tamsa at the noodle counter was paid with a dead cell by Pim, a hungry kid by the west pillar. Shake his last two cells
  out of him for her (a free bowl), pay his two yourself, or tell him to run (he's gone).
- **The empty bar and Kesh's poker table** (`content/life/cards-back.js`, `content/life/card-table.js`, `content/quests/bar-cards.js`, the
  game `js/18wh-cards.js`): sit on a free stool or chair, the keeper comes over ("Cells first"), Imre asks you to make a fourth. In the back
  room: up to four cells for forty markers, five hands of real poker (two cards each, five open; check, bet, raise, all in, fold; arrows and
  Enter or 1 to 9, the pad's cross and A, H or Y shows what beats what). What can come of it: Kesh has a crown under his wrist in hands 3
  and 5 (look at it on your turn: make him fold quietly, or say it out loud: the gun); swap your worst card at the deck while nobody looks
  (seen twice: the gun); Imre can lose the month's air (push ten markers back and they warn you about the wrist); Kesh, broke, stakes his
  pistol (win it and he can't pull it, and the man in the cloak takes you armed, sidearm outcome `kesh`); four cells up or more and Vash
  wants two at the door. The quest ends won, cheat, lost, out, gun or called, told to the man by `barman`. Plays: `tools/deals/cards-*.play`.

What the three do at the table is `content/life/card-table.js`: a scene `ct_WHO_ACT` for every act (deal, check, bet, fold, the
tells, the pistol), built from a table in seat coordinates, each saying `emit cardhit` as the hand touches; `backidle` between them
(`cards-back.js`), with `LIFE_CARDS.looksAway` true while Kesh and Vash both look elsewhere.
People greet you after by how it ended. **Overheard talk** (`content/life/*-talk.js`, timed by `talkLines` in 18w): the rent ("Hob been
round?") and a convoy at the docks in Berth Row; a ship gone dark, a sold berth and a fusion rumour in the Well; a salvage run gone bad in the Dry Cell.

**Quest cards** (`js/18yb-questcard.js`). Nothing stops you and nothing covers the middle of the screen: bare type upper left
beside a thin line that draws itself. It reads `QUEST_LOG`, so every quest works the same way, story or side job:
- **New**: a quest that was not there: its name, its line, the first step (6 s). The story's says "Your story", and comes when
  you hear of it: the first quest's card stands once Hob has told you of the job (`told: 1`, the step its first card comes with).
- **Next step**: the old step is struck through and lifts away, the new one comes up into its place (4 s).
- **Done**: the name and how it ended (6 s).
- **Where you were**: once after loading a save, the step you are on.

A card waits while you talk, watch a scene, read a caption, have a menu open or are held, and until the screen has been quiet for
half a second. A quest with `once` (Kesh's table) shows each of its cards one time. In a fight only the small "next step" card comes. A waiting "next step" card is dropped after 20 s (the compass
shows the step). What is behind you is never told again: a load, Start over and a freshly opened page take the quests over
silently. A toast that comes while a card stands keeps to the middle of the screen.

**The Well** (`content/levels/well.js`, `content/life/well.js`), round 3, rebuilt from scratch: a stepped atrium (32 x 32 cells, roof at 7, since then 15: see "The Well, grand"; the level is 47 wide with the docks corridor, its gate and lock),
its plan and sections drawn in the level file's top comment. Three floors step down toward the middle like terraces: the deck and the top
galleries (3.0), the landing, the middle galleries and two market terraces (1.5), the plaza (0). ONE way down: a straight stair 4 cells wide
on the hall's long axis, two flights of five steps (0.25 each, a cell deep) with the landing between; the lift stands at the south end of the
axis, the Dry Cell's double door at the north end, so from the top of the stair you look straight down it at the bar. Structure at one
spacing: square piers up to the roof every 4 cells along the top galleries' edge and the deck's edge, one unit of 3 cells in every bay
between them on both floors. Built only from what the engine draws well: floor heights (`floorh`), full walls and piers, no wall cut short; per-cell ceilings (`ceils`) only over the lift car and the docks corridor. Every edge where the floor drops more than a step gets a rail from the level's own
loop: a thin solid balustrade prop (`wellRail1..4`, js/04d-berth.js: 0.9 m, a pale cap, a lit strip along its foot on the void side), so
you look over it and straight down. Units: the Hiring Hall (amber windows, a real door, the clerk's desk and the queue) and the general store
(lit windows of goods, a counter) on the top galleries' outer walls; under the galleries, as the faces of the terraces over them (level key
`faces`), the loan sharks (green, bars), the debt collector (red) and the clinic (pale); shut berth doors in the other bays (`uShutD`, `uLitD`,
tiles `M`/`U`). No lettering: a unit is marked by its light. Light: a lamp over the door of every bay (`hoodLamp` fittings), lamp posts
(`wellPost`, `wellPostC`) at each end of each flight and on the terraces, a ring lamp over the plaza, four roof lights; a dark ground (`amb` 2.2)
so the pools show, walls lit to the roof (`litz`), less darkening with distance (`fog` 0.035), the amber `warm` wash of the other intro places.
One hull plate (`WTEX.w`, world-aligned: ribs, a stringer and a pipe run; a riser variant), one slab floor (`concF`), stair treads with a pale nosing (`stepF`), risers with the same nosing
(`step: "S"`). **The plaza is a market floor**, the bar one front of eleven: in the faces under the middle galleries the water kiosk (blue,
jugs on shelves, a tank outside), the repair shop (pale, its roll shutter down with a line of light under it, tools on the board, a bench that sparks), the suit patcher (plum blinds) and the
parts trader (teal, a counter, scrap and crates, stock round the corner); under the landing the noodle counter (the kitchen's lit pass, a
counter with a stove, three stools); in the north wall beside the bar the pawn counter (yellow, barred; tiles `p` `q`) and
the runners' job boards; and four stalls in two rows either side of the axis (broth, charge packs and lanterns, cloth, rations: `stallTea`,
`stallLamps`, `stallCloth`, `stall`). Each has its own lamp colour, a bay or a booth, goods and someone working or
buying; the axis from the stair's foot to the bar stays clear. **A station, not a mall (round 4)**: every shop with a keeper is a room, a
bay one cell deep and three long (`WELL_GEO.bays`): the repair shop, the parts trader and the galley are cut into the terrace over them (floor
at the plaza's level, their fronts now the bay's back wall, a `bayRoof` plate over each cell, a rail round the cut above), the Hiring Hall and
the general store into the outer wall under a low ceiling (`ceils`); a counter stands across the mouth, the keeper inside, customers outside,
the south (or west) end open to walk in. The stalls are steel booths (`marketStall`: plate sides, back and roof), no cloth awnings. The piers
are braced frames (tile `I`), a girder (`girder4`) crosses the hall on every pair under the roof, unit doors are hatches with a hazard sill,
hazard strips lie at the stair heads and the lift's sill, and the plaza's drain is gone. **The way to the docks**: a cargo corridor east off the deck (3 cells wide, 11
long, its own ceiling at 2 through `ceils`), marked by colour: a teal band on its walls (tile `d`), a lit teal lane on the floor from the lift
(`dockF`), cold cyan lamps; pipes, two trolleys and cargo boxes in it, the dynamo hands walk out of it. It ends in the docks gate (tile `g`:
heavy leaves, a hazard band, a red bar lit) with a door in its middle, held shut ("Locked."); a warden beside it turns walk-ins back. Behind
it a pressure lock and a far door: the exit to the docks (the gate opens when the man walks you there). About 170 props,
80 lamps (baked). `WELL_GEO` gives `unit[id].at(out, along)`, `shops[id].at(out, along)`, `stalls`, `stools`, `cases` (cargo cases to sit on), `plaza`, `barDoor`,
`piers`, `dock` to the 40 people of the life file, each with a talk. Stills from twenty fixed spots:
`node drift-game/tools/wellshots.js [outdir] [--prefix x-] [--deck]`. Per-cell ceilings are cheap now: `drawWalls` draws a ceiling column by
column only over cells whose height differs from the level's `ceil`; the rest is drawn row by row as on a level without `ceils`.
**The Well, grand** (sem: "redesigning the hall to feel a bit more grandiose while still run down"; `content/levels/well.js`): the floors, doors,
stalls and shops stand where they stood; the roof between the piers is now at 15 (`ROOF`), the deck and the top galleries keep their
ceiling at 7 (`CEIL`), so you come out of the lift under a low roof and look out into the tall hall. Over 7 the walls are homes stacked eight
storeys high, most of them dark (level key `high`: `{ from, rows }`, a list of `WTEX` looks a storey, `highLook` in 06-level). The air is a
`yard` (13v, kit 13wb-hallkit): three bridges (one lost its middle), balconies, roof frames, ducts, a crane with its load still on the hook,
lit by lamps of its own (`own: true`: a room model lit by the yard's lamps, not the room's). The end wall over the bar holds the air
plant's stopped fan (`greatFan`), the works' light behind it: what you walk toward. Bigger clutter: freight boxes on the deck and terraces.

**Ways in** (sem: the doorways "dont make sense like towards the cellar or into shops they very empty"): every door shows where it leads. The
Dry Cell's double door stands under a canopy and a ring of light (`barFront`) and opens on a lit stair down to the bar's own door; from the bar
you see the same stair going up. Every shop has a deep lit frame and a hung sign with a picture, its opening as wide as the frame (`unitDoorOpen`), and
from inside its door looks out on the hall (`shopRoom`'s `out`, else `"out-gallery"`). These are views (`content/views/holdfast.js`).

**The dock's depth** (sem: "the dock feels so flat"; `js/13v-yard.js`, `js/13w-yardkit.js`, `yard` in `content/levels/docks.js`): what
stands outside the glass is real 3D, not a painted picture: three ships moored nose in (tanks, containers, a closed hull), a gangway to
each, piers between them with lamps running off into the dark, lattice frames over the berths and a crane carrying a container along.
They slide past each other as you walk. In the bay: lattice beams and a crane's rails under the roof, a container swinging down into the
gulf on the travelling crane, stacks of containers in the gulf and on the quay, and open rails (`wellRailOpen1..4`) you see the gulf
through; less fill light, so the lamps make pools. Every face is painted per pixel from a plate texture in its box's colour (`YTEX`,
with far copies) and lit from a grid baked over it; the yard's lamps colour what they light as the level's do, so the level's map runs on
under the ships as solid cells. A model with `room: true` stands in the room, lit by the level's own `LAMPS`: you can walk right along
it (shut its cells with `nowalk`: the yard has no collision). The Holdfast's two neighbour berths, seen from space, hold ships and
piers of the same kit (`flankKit` in 17n). Behind the yard the painted view keeps the far fleet.

**The docks** (`content/levels/docks.js`, `content/life/docks.js`, `js/04f-docks.js`, `js/13v-yard.js`), round 4: one floor under the
Well's deck. The level starts in the same pressure lock the Well ends in (you fade through it at the same spot), then a cargo hallway 30
cells long (the Well corridor's banded walls, pipes, cold lamps, the lit teal lane; two bulkhead portals cut it into pressure sections)
that goes down one floor by a stair of six steps under a header, and opens on the dock: a bay 17 x 38 cells under a roof 5 cells up. A quay
along its west side; a gulf 4 cells deep (`nowalk`, railed) between it and the berth heads; three gangway bridges over the gulf (their sides
a lattice girder: `faces`, tile `j`; the gulf's own sides ribbed plate with marker lamps, tile `y`, washed by lamps at the bottom), each to an airlock collar (tile `a`: a hatch under a lit amber bar) in a wall of glass (tile `f`). Out
of the glass (the level's `view`): three ships moored broadside ten cells out (`freighter`, `liner`, `tanker`: hull kinds added through
`VIEW_HULLS`), two bigger hulls at the outer moorings, a shuttle, the far fleet's lights and stars; no planet. The hallway's axis runs onto
the middle bridge, so the arrival is framed on berth 2's collar and the liner behind it. Seventeen people in eight life scenes, each with a
talk: porters carrying packs over the middle bridge into the airlock, a purser checking a line of crew aboard, the dock boss and a loader
over a manifest, a parting, two watchers on the rail, a warden pair, one waiting on a cargo case, a fitter and a dock hand in the hallway.
A window view now follows your floor's height on a level with `floorh` (13q `viewFrame`).
**The docks' rot** (round 5; the look is `/mnt/project-files/drift/intro/DISARRAY.md`): the layout is unchanged, the place is let go. In the
hallway two of seven lamps are dead and two fail (a yellowish flicker), so it is pools of light with dark between; the fitter works at an
open panel (`dockPanel`) under his own work lamp, cables hang from the tray, and the lit line in the wall and the floor lane is dead from his
panel to the foot of the stair. Three leaks under the pipes: a dark streak down the wall (`dS`), a drip, a bucket or a pool, steam from a
joint in the lower hall. A welded patch (`dP`) in each section; scrap, a drum on its side in its oil and litter against the south wall.
On the quay two lamp posts and three wall lamps are out and one post fails, so it is brightest by the middle bridge and dark at its ends;
streaks run down the west wall, the floor has oil where cargo stood and steel plates let in, scrap and drums lie in the corners. The
palette has no brown: stains are dark, patches are paler plate, never red (a darkened red dithers into speckle). From the wear kit (js/04g-grime.js and friends): a dead lens at the stair's head
and a tube hanging by one chain at its foot, a buzzing lamp over the fitter and flickering ones lower down and on the quay, `pipeRag` at
each leak, `crateDump`, `trashPile`, `tarp`, `cableHang`, and painted soot, cracks, dirt and rust (`grime`). Smoke: "docks rot".
**Introducing people** (the overseer's rules: heard before seen, met in the middle of their own business, a reason on both sides, a small test, a trace after). *Hob* is heard first: in the black before the three bangs `INTRO_DATA.wake.before` plays about 6.6 s (two far knocks, "Rent.", a neighbour, four heavy steps, the whisper through your wall; speakers are placed in the hall and muffled by the walls on their own; captions "Hob (far)", "Neighbour", "Through the wall"). The intro clock starts that long before zero (`introPreStart`, `introPreTick`), so every old time is unchanged. A worn rent notice hangs by the door of Berth 31 (`noticeSlip`, the level's `reads`, js/18wa-reads.js): E reads it, any time. *The man in the cloak* is busy when you find him: while the meeting is ahead the life scene `barbusy` is his body (his person `stranger` is hidden, same spot and coat). A runner with a crew patch is turned away (the lines are in the scene); `busyfree` (the runner has left the counter, two seconds into his walk out) lets his talk start, until then E says "Wait." and coming close does nothing; a runner who passes within 2.5 cells turns his head and says `busyHint` low. The brown package lies on the counter under his hand; when the talk ends (`introMet`) the scene's gate `tuck` opens, he takes it under his cloak (about 1.5 s), the scene ends, the person shows again and the walk to the docks starts (`introAfterMeet`). Saved: `intro.busy`. In the Well two people by the Dry Cell's door talk of him (`cloaktalk`, content/life/well-talk.js).

**The walk with the man** (js/18u-intro.js, the `introDocks...` block; words and numbers in `INTRO_DATA.docks`): after the nod the man
becomes your guide (`INTRO.docks` 1, a person in state `lead`): he walks to the bar's door and out, waits outside, leads you across the
plaza, up the stair, along the deck and the docks corridor (the gate opens for him; the warden's scene changes to one that lets you by),
into the lock, then down the hallway to the quay's rail by the middle bridge. He walks while you keep within `far` cells (or are ahead),
else stops, turns and calls; he says a line as he passes each place in the level's `guide.says`. Beside him on the dock: "So, runner.
Which one is yours?", then the card "To be continued" (`INTRO.docks` 2) and you are free; he stays at the rail. A level's `guide` is
`{ from, to, says: [[x, y, r, line]], gate: [x, y], life: { stop, start } }`; a level on the route without one (the bar) sends him out by
its door. `arrives: { "level id": [x, y, facing] }` is where you stand coming in from that level (the Well's lock, back up from the docks).
The quest has a fifth step, "Follow the man to the docks"; the walk is in the save (`introdocks`).
**No loading between places** (js/18xa-ahead.js, js/18xb-doorways.js): while you walk about, the levels behind this one's doors are made a few
milliseconds a frame, the nearest first. A new slow step of making a level belongs in a generator (`layRoom`, `yardFacesRun`, ... run to the end at once
by `drain`), so that it can be done in pieces, and keeps what it made in a cache by level. If you are quicker than it, the door waits a moment before it opens.
Level exits: see `exits` in `content/README.md`; `lift.look: [turn, pitch]` eases your eye to the view as the doors open.

**A frame's budget** (`FRAME_ROOM`, js/03-voxels.js): shapes, grime, posed bodies and the rooms behind doors that a frame turns out to need are made
within about 4 ms a frame (`ROOM_MS`); what doesn't fit waits for the next frame and something plainer shows meanwhile. A new slow thing that a frame may
ask for should go through `inRoom`. The first frames of a level (`ROOM_OPEN`) and work done ahead have no limit.

**Rails on stairs** (`wellRailUp`, js/04d-berth.js; placed by `climb` in `content/levels/well.js`): beside steps a rail is one sloped length a cell, with a post
at the flight's ends. People who lean on a rail use the pose `leanRail` and stand 0.22 of a cell from it.

**The Well in disarray** (round 5, `content/levels/well.js`, after `DISARRAY.md`): wear in clusters whose parts explain each other, the upper galleries worst, the plaza kept working. The dead light: two gallery lamps dropped (their hood fittings stay), one `dying`, one `buzz`, one ring lamp `flicker`, and its cause on the west top gallery's wall, a `panelOpen` with a `cableHang`, soot and a rust stain. The leak: a girder joint `drip` onto the middle gallery over a `bucketLeak` and a floor puddle. The burnt stretch of the east top gallery (dead lamps, scorch, a patch plate, a taped crack, a `crateDump` left against its wall). Dumps: the deck's south-west corner (`crateDump`, `tarp`, `trashPile`, a barrel, its own poor lamp), a `trashPile` by the lift's bin. Long roof streaks (`stain`, `rust`) on the tall walls and soft stains and oil on the market floor off the walking lines (`grime`, js/04g-grime.js). No prop stands where a life scene's people walk (smoke checks it); frame 1.12x the deck.

**The Well's shops** (round 6; `content/levels/shop-kit.js`, `shop-pawn.js`, `shop-clinic.js`, `shop-loan.js`, `shop-debt.js`, `shop-store.js`, people in `content/life/shops.js`): the units' doors that stand open lead into small rooms of their own, because the engine has one floor height and one ceiling per cell and a room cannot sit under a gallery floor. Five are open (the rest stay shut, "Locked."): the pawn shop behind the pawn counter's door (tile `O`, yellow light, shelves of pawned things, a caged counter, old relic tech, Pell sorting behind it), the clinic (face `uClinO`: tiled ward, cots and a pulled curtain, cold white-blue light, Sef the medic and a patient), the loan sharks (`uLoanO`: green ledger lamp, desk, safe, Ysa and Brug the heavy by the door), the debt collector (`uDebtO`: red, cramped, repossessed things piled up, Kord at his desk) and the general store's stock room (tile `Q` at the back of the bay: teal, racks of tins, water, parts, Hesk counting). Each room is a `shopRoom({...})` call (`shop-kit.js` fills in the framed door in the south wall, the way out and the usual numbers). In the Well the open doors are `faces` / `tiles` looks drawn by `unitDoorOpen` (`js/04d-berth.js`: the leaf slid into the wall, a doorway lit in the unit's colour) with a lamp spilling out; each one is an `exits` row, so E says "go in". **The doorways show the rooms** (`js/13r-inside.js`): the opening of an open unit door is the reserved texel colour `254`, and `drawWalls` ray-traces each such pixel into a box baked from the shop's own level (`LEVELS[id]`: `room`, `door`, `ceil`, `walls`, floor name, `amb`, `gain`, `lamps`, `props`), so what you see is what you walk into: its size, its wall, floor and ceiling, its lamps' light and its furniture in place, sliding as you move (parallax). The box is the room's width either side of the door column and its depth, up to 5 layers of props (each the front-most voxel per column, in its real colour) stand between the door and the back wall. The Well lists its doors in `insides: [{ cell, dir (the way into the room), shop }]`. Not in the picture: people (the keeper is not painted in) and lamp colour (the palette has no tints). `INSIDE.on = false` draws a dark flat doorway. Cost: one bake per door the first time it is seen, a little per doorway pixel, nothing for other frames. The way back is the Well's `arrives`: `arrives: { "<level you came from>": [x, y, facing] }` puts you outside the same door you went in by (the Well builds its exits and its `arrives` from one `SHOPS` list), and E on the door inside says "go out". The pawn keeper now stands beside his door, not in front of it, so the door gets the E prompt (the sidearm quest still finds him).

**The shops, round 7: rooms worth walking into** (`js/04k-shopware.js`, `js/18wa-reads.js`, the five `shop-*.js`): each room is composed from the door view: a lit keeper at work under a key lamp, something dark and close on one side, a dressed back wall, no bare middle (a cage across the pawn shop with a hatch and its goods on cords at head height; the clinic's curtained bay, the medic's chair, drip stand and tray; the debt office's two leaning stacks of seized furniture that make the way in a bend; the loan clerk's dais, one floor step up with a low stool before it; the store's aisles of racks and caged tins), at most 6 lamps in pools with one small light of a second colour in each, and every keeper doing real work with real things in the hands (parcels shelved, an arm dressed, a ledger written, tins counted; `parcel`, `ledger`, `tin` in `STAGE_ITEMS`). **Things to read**: a level's `reads: [{ x, y, ask, note }]` (the pawn shop's tag on the hull suit, the debt board, the loan terms, the clinic's slate, the store's ration board); E near one and looking at it shows `note` (`readTarget`, js/18wa-reads.js). **`noVault: true`** on a level stops every prop's vault prompt (all five shops). New props (64 to a cell): `hullSuitRack`, `hangGoods`, `tagRow`, `dripStand`, `toolTray`, `safeBox`, `wireCage`, `wireHatch`. **The red slatted benches are gone** from the Well and the docks: `caseSeat` (a worn steel cargo case, top at 0.42 m) takes their place, and the people who sat (the plaza's two, the clinic's patient, the dock hand, the runner waiting for a berth) sit on cases; `WELL_GEO.cases` holds the plaza's.

**The shops, round 8: buying, selling and haggling** (`js/18wc-trade.js`, goods and keepers in `content/trade.js`). Each keeper's own talk gets "Show me what you sell." (and "I've got something to sell."); the rest is still the talk, so you keep your feet and your view. The stock is a list of answers ("Stim — 6 cells"); one picked out offers **Buy it**, **(Haggle)** a fifth under (they take it, meet you halfway, or lose patience), **(Lowball)** half (under their floor it insults them: two patience and they like you less), and **(Nerve)** a flaw you point out (a fifth off, once an item, no patience spent; without a point in Nerve they laugh). Patience is filled again each time you come back into the room; mood stays (fair deals and buying warm a keeper, insults cool them, a cold keeper asks more). Speech (`stat("price")`) lowers every price and Nerve's `persuade` makes offers land more often. Selling is the same the other way round, up to a ceiling (`buyAt`, `buyTop`). While a trade is open the **ledger card** (`#trade`, right of the screen) shows the thing picked out turning (its `ITEM_MODELS` model), what it does, its price with the first one struck through once haggled, the shelf count, the keeper's patience pips and your cells. The keepers: **Hesk** (store: rattle tins = noise-makers, suit sealant; stingy, two patience), **Sef** (clinic: stims and patching you up; firm on medicine, and once, hurt and broke, "(Honest) I'm hurt, and I've nothing." gets you patched for free), **Kord** (debt collector: what the debts left behind, a scrap wrap, charge packs; buys anything cheap), **Ysa** (loan sharks: lends 5 or 10 cells for a fifth more; pay back any time) and **the pawn keeper** (`tradeOpen("pawn")`, opened from their own talk: no guns, pays best for your things). A loan is kept (`TRADE.debt`) and Kord greets you with it from his book. Saved: `trade` (each keeper's stock, mood; the debt). **Since the social system (`js/18we-sway.js`) there are no dice in it:** each keeper has a floor per thing from their mind (greed up, trust and Nerve down); offers at or over it land, under it they meet you halfway and tire by the gap, far under insults; the flaw answer is **(Eye)** and needs a read of 4+; **(Rival)** names a lower price you learned (Hesk's board, the clinic patient's word about Kord); **(Hold)** uses a blackmail hold (half off, or free with real proof). Patience lives in the keeper's mind and fills slowly by itself. **What they sell is there to see** (`js/04ka-goods.js`): Hesk's counter across the aisle below her with the sealant on it and a bin of rattle tins beside it, Sef's lit stim case on the north wall and a tray on her desk, Kord's scrap wrap on a stand at the bend and a crate of charge packs by his desk, the cells Ysa lends in a tray on her desk.

**Floor heights** (levels with `floorh`; `FHV`, `PF`, `fhAt`, `FHO`, `floorSpan` and `drawWalls` in `js/13-walk.js`): everything is measured up from
the floor under your eye (`PF`, smooth: `fhAt` blends the four nearest cell centres, a drop cell counting as the one you stand in), so eye height, the
gun and the rest of the game work as on a flat floor. `drawWalls` steps each column's cells near to far; each cell's floor is drawn between the rows its
near and far edges project to at its own height (`floorSpan`, lit like `drawFloors` but without parallax), a higher cell shows its edge (a wall from the old
floor up to it), doors stand on their cell's floor, full walls run down to `CUR.fhz`. `drawFloors` then only does ceilings.
A low step (under 0.3) takes the level's `step` look, hung from its top (it shows a storey's top rows: the nosing).
**Every pixel is drawn every frame** (engine round): the rule of `drawWalls` is that a column that stops must have drawn every floor
and ceiling it crossed on the way. A framed door's cell is the one place a column stops in the middle of a cell (at the slab, a
reveal or the leaf), so `frameDoor` draws that cell's own strip of floor and ceiling up to there (`alcove`): before, on a level with
floor heights that strip was never painted (it kept whatever the last frame had there: a patch that slid as you turned), and on a
level with `ceils` its ceiling was filled by the row pass with the level's far roof. A ray may cross `MW + MH` cells (not 64), so
no column ends in mid-air on a big open map. Smoke sweeps for both ("no holes": the picture is filled with a value no colour has,
drawn, and nothing may survive; the level's ceiling may only show under cells that have it), `tools/glitchsweep.js` sweeps wider.

**Far copies** (`shrink`, `blockMip`, `ripMaps` in js/04-surfaces.js; `LOD_PX`, `FLOOR_TPX`, `FLJ` in js/13-walk.js): every texture has four sizes,
`mc`/`ms` = 64, 32 (every other texel, as before), 16 and 8. A 16 or 8 texel (`farTexel`, numbers in `FAR`) is
the texture's main colour, or its block's when that fills most of it, darkened or lightened to what the block looks like together, its
lines counted three times: a seam stays an unbroken, softer line at any distance and does not drop out until you come close (sem).
Walls pick the size by the pixels a storey takes (less at a slant): 64 over 58, 32 from `LOD_PX[0]`, 16 from `LOD_PX[1]`, else 8, and
neighbouring columns change over one by one.
Floors and ceilings (`drawFloors`, `planeSpan`) use `rip`: copies sized along x and along y apart (64/32/16/8 each way, 16 in all, made
for a level's floor and ceiling tiles when it loads). Each pixel takes, each way, the largest copy whose texels it spans less than one
of (`FLOOR_TPX`): the step to the next row counts along the view, the step to the next column across it. So a floor seen at a slant is
squeezed only along the view: a lane, a seam or a stripe running away from you stays a line to the far end, and lines across the view
calm down as before. Where lit texels cover part of a block of a smaller copy, the pixel dithers that share of the lit colour in, so a
lit lane runs on thinner and fainter instead of ending. A fixed per-pixel jitter (`FLJ`, up to half a size) makes each change of size a
soft dithered band, not a ring that walks with you. (Before: floors took one size for both ways, by depth, and the 8 copy from about 4
cells: the Well's teal lane ended 3 cells ahead of you and the end walked along as you did.) Nearer than 2.6 cells the 64 copy, with parallax.
People, props, lamps, shadows and particles are lifted by `FHO(x, y)` (`drawVox`, `proj3`, `floorShadow`). Limits: the mirror floor
(`GLOSS`) is off in these levels, the floor has no parallax, light maps are still 2D (a lamp lights the shaft floor as if it were level with it), jumps and AI
sight lines ignore heights, a floor above your eye is not drawn. A level without `floorh` takes none of these paths and renders as before.

## The ambush (`js/18z-ambush.js`, data `content/ambush.js`, the people's scenes `content/life/ambush.js`)
What comes after the intro, all in first person and with the controls in your hands: no cutscenes, the people act round you in life
scenes (LIFE.md). **Aboard on foot** (`js/18zc-boarding.js`, `AMBUSH_DATA.dock`): on the dock the man asks "Which one is yours?" (event
`introend`, held), you answer (a caption), and he follows you: over the docks to the hatch "Berth four" at the south end of the berth heads
(it won't open without him), out on a high balcony in the dark. The lamps wake rib after rib down the hall and show Runner Seven below you.
He comes in behind you, puts a hand on the rail ("That's her?"), comes down the stair after you and talks on the gangway (life scene
`board-berth`; its gates `down`, `hatch`, `in` open as you go on; he hurries when you are far ahead). E opens her side hatch, you step into the
lock, he steps in after you, the hatch slides shut on both of you, and in a breath of dark that lock becomes the one inside her
(`runner-launch`), you and him standing as you stood. The inner door opens and he walks up the hold and the stair behind you, looking her over (`ambush-aboard`).
**The way out**: E at the helm sits you down in her real bridge (17p); you wake her, let go, fly her out of the great door (17q), light the long
burn (17n), and may get up and walk while it runs. He stands at the glass by your seat and talks as you go (`ambush-ride`: its gates `woke`,
`loose`, `door`, `out`, `burn`, `lamps`, `dark`, `drives`, `pass`, `lights`, `hurt`, `engine` are opened by what you do). If you are not at
the helm when the burn ends he calls you, and they wait for you.
**The fight** (`ambush`, all of it `ambFightTick`): the Concord goes out: their big ship (`flight.big`, 17s) slides across it. Two raiders come past
you, one on each side, and then their captain calls: cut your drive (`ambYield`, `flight.yield`). Until you have answered nobody shoots. A shot, or
flying on, is a no. Brake and hold still, and they take you whole (`AMBU.gave`). Each hit tears a part off her (`shed`) and after it they break off
toward their own ship for `peel` seconds, so your eye goes with them to how near it has come. Each time
they're all down the next wave comes off its deck (`waves`), and after `doom` seconds its flak finishes her. In this fight her hull is 50 (`flight.hull`; 400 in other
fights: `shipMax()`), their bolts and seekers hit 1.5 times harder (`dmgMul`, on top of the staggered bonus) and after a hit the
next bolts pass through for 1.6 s (`mercy`: a volley costs one hit). Three hits end her: the test bot (`tools/spacefight.js
flight`) lasts 11 to 25 s of fighting; a bot with no input lasts until the flak. You lose whatever you do (event `shiplost`, held: no tow home).
At zero hull, or when you gave up, their ship catches her (17o; `ambTaken`; what is said meanwhile: scenes `ambush-snare`, `ambush-yield`) and
`ambBlast` runs once: the boarding.

**Boarded** (`js/18zd-taken.js`, scene `ambush-blast` in `content/life/ambush.js`, numbers in `AMBUSH_DATA.blast`; 40 s, your head your own all the
way). It is your ship: nobody tells you what to do on it. While their lines pull her down the gun on their tower lights up in front of your glass
(`SNARE.gun`, 17o) and puts one shot into her nose: white, the console bursts, the glass stars, the lamps go, sound comes back slowly (`dimBang`).
- **Down with your seat** (`AMBU.hold.phase` `belted`): its back breaks and you go over with it (`fall.path`), half on your side on your own bridge. You
  never fly; he does: past you, over the rail, down the hold to the hatch. E pulls at the belt, three times, each gives a little (`belt`); then you are
  out of it (`loose`), low behind the rail, and nothing holds you any more.
- **From the rail** you look down the whole ship; looking straight down it brings it closer (`peek`, `P.fovK`) and puts the stealth meter away. The
  hatch is cut and swings, cold light and smoke, and they step in one by one. Two seize him and throw him down. "Where's your runner?" "Dead. Your gun
  did that." One takes the box; one asks about the bridge and hears why it is left for last. Then two pick him up, under the arms and at the ankles,
  and carry him out. The four who stay are the level's guards, each stepping in at his `in.t`. Show yourself or shoot: he is carried out all the
  same, quicker (`hurry`).
- **They search the ship** from the stern forward in duties, talking about what they find (`say` on a duty). The first foot is on your stair some 40 s
  after he is gone, sooner if they hear you. No timer is shown.
- **What you have up there** (`AMBUSH_DATA.ship`): the footlocker (your gun as the quest `gun` ended; if you lied about carrying one, a stim and no
  gun), the med box, two wrenches to throw, the breaker board (the hold goes dark and one comes to look), the steam valve (whoever is at the foot of
  the stair sees nothing for 3 s: `e.blind`, 13c), and the plate against the seat, which hides you from the stair and the rail (the slot by the
  north lockers is the way in; they can come in too). The belt stays in your hands: from behind it chokes a man who has not seen you, whatever you have learned.
- Low at the rail nobody below sees you (level key `rails`); a blow does not reach past the edge of a deck (`sameFloor`, 13y). After the last of them
  she is yours. Go down, and it starts again as he has just been carried out; a save made before that starts from the shot.

The look: dark air with hard light (`air dark`); the emergency light is a few dim pools (`STAGE.red`), and their cold lamps stand behind them, so that from
the rail they are dark against light. The rail is broken where he went through
it, so nothing hides them. The four who stay are people, not soldiers (`hp`, `harm`, `rank` of a foe), and the air going out past the glass covers half your
steps (`ship.airloss`). `#ambush=blast` starts it, `#ambush=ship` puts you at the rail as he has gone.
**What you carry** (`js/18za-kit.js`, numbers in `AMBUSH_DATA.kit`): nothing from the demo. You come to with your clothes and your
cells. The gun stays away until E on the footlocker ("take your sidearm"; the footlocker is out of use while they come aboard, a
thing's `off`): it is the one you got in the Well (the pawn counter's
old heavy pistol, or the warden's piece), loaded, with a few spare rounds. The four boarders carry the rest (their `carry` and
`suit` in the level): each has its gun (the first you take is your second gun, Tab swaps; the next give their charge pack) and
charge packs, one a stim, one two noise-makers, the one by the lock a weave vest, sealant and a stim, and every one wears a
**vac suit**: search the body and take it ("Spacer's soft suit · holds air"; the body is left in its undersuit). Your own hull suit
hangs in the pawn shop with tag 31, so without theirs the lock stays shut ("No suit. Yours hangs in the pawn shop...", event
`lockout`); the quest step "Take a vac suit off one of them" marks the nearest body. Going down puts you back with what you came
into the room with (not with the demo's kit, and your cells stay yours); the suit and their gun stay taken. With the last one
down your ship is clear (after a load or going down the boarders lie where they stood, their suits still on them): her lock takes
you out over their open deck, sealed into their suit (**The crossing** below), to the airlock in their tower. Their ship inside is `their-ship`: **Their ship** below.
The quest "Dead in the lane" tracks the steps. Saved
(`ambush`: stage, gun, cleared, flying, got, deeds, ended; `adrift` for what follows). Test: `node tools/ambush.js [--shots]` plays it all headless. Smoke's intro checks set
`AMBU.off` so the intro still ends on its own card there.

**The crossing** (`js/18ze-crossing.js`, places, times and words in `AMBUSH_DATA.cross`, the radio in `content/life/their-deck.js`, the level
`content/levels/their-deck.js`; 90 s if you know the words, all of it on your own feet; two walls stand across it, **The two walls** below). The parts (`CROSS.st`): **lock**, your dark lock
over their deck, your breath and their radio talking about the man; E opens her side hatch (a real leaf
with an inside; the last air goes out as a white breath, `crossGust`, and the sound with it). **out**, the leap down is
yours. **ask**, the deck boss sees a suit at the lock: E waves with your own arm, and two walk over to your ship as you pass them;
without a wave they come with their guns up. **walk** among the crew at work: you wear their suit (13m, its
sleeves on your arms: `cross.wear`), so keep your distance, or go round behind the containers and over them. Two cut up what is left of your
wing (`crossCuts`: torch, sparks, light), and two bring a sled of crates over the middle way, stop for you and go on (scenes `sled-over`,
`sled-left`). **found**: the two find the four you left (or you give yourself away): your gun comes up, the
tower's two searchlights feel for you (`crossBeams`), who only works here runs and hides (`meek`: no part in a fight, 13c), the rest hunt
you. **hail**: a patrol of the Concord's calls the dark ship; its lamps go out row by row and they lose you. **battle** (17z): nobody hunts
you any more; only the barricade still shoots at who comes. The crew runs for the airlock or hides, the patrol's runs of fire lie across the way you are going (`crossStrafe`: walking
straight on is the mistake, and there is a second and a quarter to see it), and one of its ships comes down over the middle way. One of the crew is at its canopy, pulling (scene `deck-wreck`; where it is: one line,
`cross.wreck`, in the wreck's own frame): hold E for three seconds and you pull with them, your hands on two posts of the glass (`crossFrameAt`,
`crashLid`; your eyes go to it unless you look elsewhere); the deck hand hauls the pilot out under the arms, lays him down, and two drag him to the airlock;
somebody holds that door for you (`CROSS.helped`, saved; `AMBU.deeds.pilot` opens doors inside). Walk on and it is simply not done. **shut**: the
airlock shuts before you; hold E at its wheel, both hands on it, for five seconds in all. Runs come up to the door: let go and step aside, the
wheel stays where it is. Then their ship, where dull blows come through the hull (`cross.inside`, 18zg says when). You start again in your lock, where they found you, behind the first wall or behind the second (`CROSS.again`, saved).
Try: `#ambush=cross`, `#ambush=gate`, `#ambush=battle`, `#ambush=barricade`.

**The two walls** (`js/18zea-walls.js`; places, times and words in `content/walls.js`; the containers in `content/levels/their-deck.js`): containers
stand across the whole deck twice, too high to leap, and each opening asks something of you. **The gate** (x 52 to 58, before the alarm): a cage
between two towers, held by the deck boss and two hands. In their suit you talk: the radio on the way there told you the right words ("suit"),
wrong ones make the boss wary, the third raises the alarm. Nerve or Strong turn the boss ("talk"): it opens, a stim for you, no alarm, and two of the
barricade's five go inside. On the south flank a container to climb and one to crawl through ("side"): a searchlight goes round and one of them loads
crates; either sees you for a second and the alarm goes. Or shoot, and wind the gate up yourself with the boss down ("fight"). **The
barricade** (x 84 to 90, in the battle): its crew shoots at the patrol, and at you from 23 cells on, 15 a round, whatever you wear. It knows you if you
turned the boss or pulled the pilot out, or you call out to it from behind the crates before it ("talk"): then it holds the sky off you. Without it: the
gap the patrol's ship breaks on the north side, over its fires, or a burning container on the south side ("side"), or past the crew ("fight"; with
two left they run). A medic case stands on each wall's far way (`chests` in the level). A run straight on fails at both: smoke has a bot for it.

**Their ship** (`content/levels/their-ship.js`, the flow `js/18zb-hold.js`, how it breaks `js/18zg-breaking.js`, people and talks
`content/life/their-hold.js`, numbers `AMBUSH_DATA.hold` and `.breaking`): one hall 72 cells long, 32 wide and 19 high, its ribs like a
cathedral's, two floors of galleries down both sides, the old reactor drum in the middle on its last light. You come in high up at the west
end. Its ribs, faces, drum, bridge and rails are the yard's (`js/13wa-navekit.js`); floors and stairs are the level's. Down its
floor runs a street of worn plates (`navefloor`: plates, hoses, lit grates over the pump way), with beds, stalls and washing back to back on both sides
(`camp`, `street` in the level; smoke keeps the street 2 wide). The yard covers nearly all of the hall, so it is painted first and the walls only where it
leaves room (level key `yard.hides`, `yardWalls`: `yardIsFirst`, 13v); props and people behind others are skipped (`yardHides`), and things far off are drawn at half and quarter detail (`yard.far`, `VOXFAR`; `halfGrid`). Three goals, none forced:
- **the man**, in the sick bay on the north gallery: talk round Dov and Ila (Oru's word, the pilot you helped, Nerve or Body), slide the cover off
  the duct in the pump closet next door, or fight. Taken out under their eyes without leave, they shoot. He then walks two steps behind you by the
  ways a person can walk; he can wait, and carry the package;
- **the package**, on a case by Oru's lamp in the south transept: Oru gives it for what you did (`AMBU.deeds`), trades it (the man, or your word to
  bring the launch back), or you take it: before everyone, which sets the hall's two walkers on you, or crouched, by the grating behind the lamp.
  It takes both hands: H puts it down;
- **the hangar** (`hangarPart`, 13wb), behind the leaf in the great door: Harl and Sot wind it up for you, you wind it yourself, or you go by the
  pump way under the floor (in at the slot at the foot of the bulkhead, or behind the lamp). At the launch's hatch the end begins (18zh).
`AMBU.deeds` keeps it: `sick` (talk, duct, force), `oru` (trust, deal, force), `promise`, `broke`, `stolen`, `shame`, `gate`, `shot`. It breaks apart as you come
further (off the gallery, past the drum, the man, the package, behind the door): blows, dark bays, fires, steam, a piece of the north gallery, the
bridge, a bulkhead in the pump way, and with each step one big blow where you look (18zga): the gallery, a jet of fire and the lamps dying toward you, a beam that
swings down and slams, the floor leaning; the stairs, the floor and the slot always stay. A level with `tall: true` has shots, looks and people's
ways mind its floors' heights.

People: a camp of small scenes along the street (`camp-*` in the life file: packing, names off a list, washing, bundles to the great door, one who won't
leave a bed: what you say to them counts, `deeds.bed`) and the passers (13ja). From step `breaking.run` on `lifeTurn` (18v, `after` in `addLife`) lets every round
scene end and go on as people running for the door.

**It comes apart** (`js/18zh-adrift.js`, times and words in `AMBUSH_DATA.loose`, the hangar `js/13wb-hangar.js`, the level `loose`): your hand is
on the hatch of their one launch when the battle gets to their magazines. `breakLoose()` plays about a minute in first person; your look is
always yours and your feet too, but for the throw (a second and a half) and the wind (you hang in the strap). Blasts come nearer, the launch is
torn off her rails and out of the mouth, the posts have straps (E three times: loose, round you, shut), the light in the mouth fails, the
west wall goes and the air with it. Then there is time to hold on to him, the package, both (only if the strap is shut) or the rail
(`looseChoice`); what you let go is gone (`AMBU.got`, `AMBU.deeds.lostman`, `lostbox`), and nothing here is a fail screen. The rest of their ship
turns away from you, burning, in silence (`restShip`, `js/17yc-wrecks.js`). A save made here starts at the hatch again.

**Adrift** (stage 7, `js/18zi-stranded.js`, `AMBUSH_DATA.adrift`, people and talks in `content/life/adrift.js`, the level `adrift`): you wake six
hours later in the torn hall among dead hulls. Someone knocks: Wen, of their crew, behind the one door that still shuts. You talk through it
(a chat with `through: true` goes on through a shut door), and Wen has heard what you did on the ship (`AMBU.deeds`). Three ways in: trust (a
bottle of air, or you helped their pilot), a deal, or force; `AMBU.deeds.wen` keeps which. Then the air, four turns of a lamp's crank, a shelf for
the package (it blinks, the lamp answers), a talk with each of them, and out on a tongue of the hull you see where you are. There "The Concord
run" closes with a line for what you kept and how it stands with Wen (`adrEnding`), and "Nobody comes here" opens (`content/quests/adrift.js`): from the
torn edge you see a light blink and a rope hang on the nearest hull (`hook` in the data, `adrBow`, `adrHookDraw`); rest your eye on it and the quest's second step marks it. You are
free to walk and save. Try them with `#ambush=loose` and `#ambush=adrift`; `node tools/story.js --from loose --fate both|man|box|none` plays both on foot.

## The battle over their deck (`js/17z-skyfight.js`, numbers in `content/space/deck-battle.js`)

While you walk over the raiders' big ship, a patrol of the Concord's comes for it. Whoever runs the crossing calls:

- **`skyFight(stage)`**: `"far"` glints and thin streaks far ahead, over the containers on the left; `"lamps"` a row of five patrol boats rises
  behind the containers on the north side in 5 s, and from the second second on three searchlights feel about on the plates round you; nobody
  fires yet; `"near"` the row fires a volley at the tower over your head and breaks up over the deck, the big ship's six guns wake after 1.6 s,
  the two raiders parked before the tower lift at 2.6 and 4.4 s, and a ship crosses low over you every two or three seconds; `"after"` it draws
  off beyond the tower; `""` nothing. Only what `deckStrafe` and `deckCrash` do can hurt you. A level made again, or a checkpoint, clears it:
  call it again.
- **`deckStrafe({ a, b, w, warn, climb })`**: a patrol boat's run from `a` to `b`, `w` cells wide. The boat curves in and dives; its rounds, thin
  as a hair, come down out of its gun and walk toward the strip for `warn` seconds and along it at 27 cells a second, each a spray of sparks and a
  glowing hole that cools. That is the whole warning: nothing is painted on the deck. The first half second hurts nobody. What stands higher than
  the line of fire shelters you. `climb`: how steeply it pulls up after it.
- **`deckCrash({ at, rest, turn or fa, done })`**: a burning patrol boat comes down from the north-west (3.1 s), meets the deck `at`, slides
  to `rest` (2.9 s) and takes along whoever stands in its way; its searchlight runs ahead over that way while it falls, so you can be out of
  it. There it lies, solid for the guards' ways too, its back broken and one wing standing up torn (`DECK_BATTLE.wreck`): gas burns out of it, its
  scar in the plates glows for half a minute, its fire is the strongest light on the deck. Low on the side you come from is the pilot's lit window:
  **`wreckBy()`** says where to stand and which way to look; `SKYF.crash.lid` (0 to 1) swings the glass up, `SKYF.crash.out = true` empties the
  seat. On its way it ploughs through a piece of the second wall (`DECK_BATTLE.stack`: how each stood and how it ends up): they are shoved,
  thrown over it, torn in two, and what lands is solid; the south side stays open and nothing lies before the break in the wreck, so from the west
  you see it burn. `done`: at once.
- **Its light has a rhythm**: each shot of a big gun lights the whole deck for a tenth of a second, two boats on station feel over the stacks with
  their lamps all the time (`DECK_BATTLE.watch`), fires stay. **Low passes** (`DECK_BATTLE.low`): on two stretches of the way (x 58 to 65, 89 to 97)
  a burning raider flees low between the stacks before you, a patrol boat on its tail; they light the deck, shake it and pull up dust.

It is all drawn with the deck's own depths, so ships pass behind containers and the tower. Its light is real: every gun's flash, searchlight and
fire brightens the plates, the containers, the people and your gun from its side (`hullLight` in 17y, 1 to 2 ms; each light is worked out only for the part of the picture it can reach). There is no air: the
sounds are what comes up through your soles, and smoke does not rise, it spreads. Its luck is its own (`skyLuck`): the same battle
every time it starts, and none of the game's own random numbers used up.

## Particle effects (`js/05c-fx.js`, the exhaust in `js/17a-space.js`)
- One engine for every puff, spark and plume, on the deck and in space. Each kind is a row of data in `FXK`: how it moves
  (drag, gravity, bouncing off the deck) and how it looks over its life (a colour and opacity ramp, a size that grows).
  "glow" kinds add light (exhaust, sparks, flashes, embers); "smoke" kinds cover what's behind them (steam, smoke, gun
  smoke). They're drawn as soft blobs (sparks as short streaks) into two layers laid over the frame, fading out where they
  meet a wall rather than cutting off.
- Ship exhaust (`shipPlume`, numbers in `PLUME`): each engine streams gas backwards at exhaust speed on top of the ship's
  own velocity, white-hot at the nozzle, then the engine's colour, spreading and fading into a faint haze. Turn and the
  plume bends behind you; boost and it grows long and bright; coast and it drops to a dim idle. Cutters burn red.
- On the deck: hurt pillars hiss steady, sputtering jets of steam from their cracks and throw sparks once badly hurt; a
  blown pillar throws a flash, sparks and smoke, then smoke and embers while it burns; rounds strike sparks and dust off
  walls; guards' shots flash and leave a wisp of smoke, and so does your barrel.
- Everything is on it now: blood and chips (`burst`, `chipKind`: hot colours fall as sparks, the rest as solid bits),
  your casings (drawn over your gun, ringing when they land), suit and raider jets in space (cold gas puffs), smoke and
  fire off hurt ships, seekers' motors, and cutscene ship plumes (rebuilt each frame from the scene clock, `CUT_PLUME`).
  Smoke and sparks out in the room stay behind your gun (`fxUnder`).
- Haze (`js/05d-haze.js`): smoke and steam leave some of themselves in the air along their way, and so do your rounds
  and guards' bolts. It hangs as a fog that spreads through open cells (never through walls) and thins out over about
  half a minute; a leaking pillar slowly fills the air round it, a burning wreck makes it dark. Guards see you through
  it worse (`hazeSight` in the sight check), so a smoky room is a place to hide. Only a pillar mark that's taken three
  rounds leaks steam (`SCAR.wisp` in 13p), so stray hits don't fill the room.
- Cost: the haze is drawn as one ray per 8×8 pixel block (at best detail; each block starts its steps at a different
  point of a 4×4 pattern, then blocks are blended with their neighbours, so the steps never line up into flat sheets)
  through a grid softened with its neighbours,
  each step blending the four samples round it, so it's even, with no cell edges or streaks; pixels blend the blocks
  row by row (about 2.5 ms a frame in thick fog at best detail). It never covers more than `HAZE.cover`. Blobs are capped
  at `FX_RMAX` pixels and big ones are drawn at half detail (`FX_COARSE`); clearing particles under your gun only
  looks inside the box the gun was drawn in (`FB_BOX`, 03a). The pool is fixed typed arrays: no garbage per frame.

## Tools
- `node drift-game/tools/smoke.js` (`--shots` saves screenshots to /tmp). It runs in sections, each in its own browser context
  that is closed when the section ends (so memory is given back): `core` (the training room, most checks), `gpu`, `editor`,
  `intro` (the playable intro, Berth Row to the docks), `lift` (the lift ride and the chat), `speed` (frame cost of the intro places) and `deck`. To try just your part:
  `--only intro` (or `--only intro,lift`; `--list` shows the names), `--until "text"` stops a section right after the first check
  whose name contains the text, `--timing` puts the elapsed seconds before each check, `--noseed` turns off the fixed random
  numbers. Every page gets the same seeded `Math.random`, so a check does the same thing every run (a check that fails now fails
  every time: that is a real fail, not luck). Checks that wait on the machine's speed (the live key loop, the lift ride's slow
  build) wait for the result instead of a fixed time. It checks: start, movement, slide,
  dodge, wall collision and sliding, vault, lean, look, patrol, the meter, cover, spotting, shooting, chase, hearing,
  noise-maker, lamps, breaking props, pillars that blow (and guards using them), torches, the market's people, disguises and hidden bodies, the long alert, tempers and rank, hotheads, ship wings, events, stats, saving, searchlight, power cycle, alarm beacons, eight guards, takedown, dragging, callouts, going down, three guards, the console, pause, frame time, no page
  errors.
- `node drift-game/tools/framehash.js --save` then `node drift-game/tools/framehash.js` (a minute or two): proves a change
  keeps the pictures identical. It draws every level in `LEVELS` from 5 fixed spots (the spawn and four spread through the
  map, each facing its longest view) with a fixed clock and fixed random numbers, and hashes each frame after the finishing
  pass. `--save` writes the baseline (`/tmp/framehash/base.json` and a small picture per spot); with no flag it compares and
  lists the spots that changed with the pixel count, and saves `diff-LEVEL--SPOT.png` (baseline | now | changed pixels red).
  Exit code 1 if any spot changed. Save the baseline on the commit you start from, before your change. `--levels a,b`,
  `--spots N`, `--list` (print all hashes), `--base FILE`, `--out DIR`, `--quality 1|1.5|2`.
- `node drift-game/tools/glitchsweep.js [--places a,b] [--spots 40] [--angles 8] [--out dir/]` (a few minutes; the Well alone
  needs about a minute to warm its models): the drawing-error sweep. For every level it stands the camera on spread walkable
  spots, looks 8 ways at 3 pitches with the frame buffer pre-filled with a magic value, and reports every pixel
  `renderWalk` never drew (holes), plus a "hall of mirrors" test (a patch that stays fixed on screen after a 1.7 degree turn,
  and runs of identical columns). Writes `sweep.json`, `sweep.md` and cropped stills. Hole counts should be zero.
- `node drift-game/tools/framewalk.js [--places a,b] [--cap 500] [--quick] [--verbose]` (3 to 4 minutes, one browser a place):
  walks a fixed route through Berth Row (the shove), the Well, the Dry Cell (the man walks in) and the docks in the page's
  own loop (requestAnimationFrame on, seeded luck), and times every frame plus a self-time per system (wrapped with
  `performance.now`: drawVox, present, drawWalls, rigWarp, halos, ...). Writes median, p95, p99, worst and the worst 10
  frames (JSON and markdown) to /mnt/project-files/drift/intro/engine/speed/. Numbers move with machine load: compare runs
  taken at similar load (`uptime`).
- `node drift-game/tools/editor-artifact.js [folder]`: builds the stand-alone level editor (see "Level editor").
- `node drift-game/tools/rush.js [runs] [noplan]` and `node drift-game/tools/tactical.js [runs] [ambush]` (about 30 s
  each): the difficulty checks above. Run both after changing `TAC`, `AI`, `PLAN`, `SHOT` or guard health.
- `node drift-game/tools/acting.js NAME --check` / `--at T,..`: every touch in a cutscene measured (gap, depth, out of
  reach), or frames with plain close views next to the game picture (`tools/lab.js`). Test scenes: `tools/acting/*.scene`.
- `node drift-game/tools/solid.js [LEVEL ..]` (`--props`, `--scenes`, `--json FILE`): what looks airy in a level: things that touch nothing (FLOATS), a
  foot with air under it (GAP), and in its life scenes hands, seats and things resting on nothing, and people who jump to a new spot (SCENE).
  It counts props only, not kit shapes (a lamp on a kit's wires is listed), so look at what it lists before changing it.
- `node drift-game/tools/cutscene.js NAME` (a few seconds): a cutscene's timeline, its warnings and a contact sheet in
  /tmp, without playing it; `--at 4,9` for single frames, `--file` for a draft, `--video` for a .webm, `--mp4 --size 1280x720` for a smooth .mp4 with sound, `--wav` for the sound. See `CUTSCENES.md`.
- `node drift-game/tools/scene.js` (a few seconds): watch the AI. Sets up a guard setup, places you, steps the game and
  saves frames of your view beside a top-down map (every guard's state, role or job, view cone, path and callouts), a
  contact sheet, a log of state changes and shouts, and with `--mp4` a clip, in /tmp/drift-scene. `--setup Squad --alert
  --god --you shoot`, `--you "walk:6,5;14,5"`, `--script file.js` for your own `sceneSetup()` and `sceneStep(t)`. Options
  at the top of the file.
- `node drift-game/tools/feet.js [kind ...]`: how far a planted boot slides, for every kind of walker (guard walk, search and
  run, market person, life scene near and far, the cloaked man, cutscene walk and run, you); `--sheet --out DIR` strips side
  and front of a steady stretch, the start and the stop; `--seq KIND` every frame.
- `node drift-game/tools/poses.js [move ...]` (a few seconds a move): your own body in third person through wallrun,
  hang, slide, run, crun, carry, carryrun, carrycrouch, shield, drag, dragcrouch, choke, bandage, dodge and jump, frame by frame from three camera angles
  (a fixed orbit round your body, so a drawn gun or a held guard doesn't turn the camera with you)
  into /tmp/poses/MOVE.png, and for each frame how much of the body is inside a wall or under the deck and the gap
  left to the wall (`tools/clip.js`, also used by smoke; its `heldOverlap` counts how much of a carried body or a human shield sits inside yours, which smoke keeps near zero; `handGaps` gives how far each hand is from the held body). Animation rules it checks: nothing through walls or the
  deck; on a wall the feet or hands touch it (gap under about 5 cm).
  `--plain [acts] [--out DIR]`: the same bodies on a plain ground, every gait, move and act as a strip from the side and the front.
- `node drift-game/tools/takedown.js takedown-choke|quick|heavy|lose [fp|tpv|front|side]`: a contact sheet of a takedown.
- `node drift-game/tools/hands.js [name ...]` (a few seconds a move): your first-person hands through each move (reload,
  stim, throw, vault ...), frame by frame into /tmp/drift-hands/NAME.png.
- `node drift-game/tools/fx.js` (about 15 s): watch particle effects. Flies the runner through thrust, boost, a hard turn
  and coasting (`--cam side` or `orbit` to see the plume's shape), or with `--deck` shoots a pillar until it leaks, sparks,
  blows and burns; draws every frame from a fixed clock into /tmp/drift-fx/fx.mp4 and stills.
- `node drift-game/tools/busyperf.js` (about 1 min): frame times in the real loop (requestAnimationFrame on) in the intro's busy spots:
  walks into each place (the level change and its first frames timed), stands where most people are and turns over them; prints the
  median, p95, p99 and worst frame, the CPU time of a frame from a trace (what other work on the machine does not add to), the slowest
  frames and what took the time in each, and per system (walls, floors, bodies, acting, `present`, haze, fx ...). `--gpu`, `--places`,
  `--secs`, `--root DIR` (another copy of the game, to compare), `--json`.
- `node drift-game/tools/spacefight.js [flight|eva|all] [--runs N] [--idle]`: plays the ambush flight and a spacewalk
  fight headless with a bot (`tools/spacebot.js`) and prints how long you last, the hits you take and give, suits downed.
  `node drift-game/tools/spaceclip.js flight|eva OUTDIR [--seed N] [--secs N]`: the same fight as an .mp4 with stills (needs ffmpeg).
  `node drift-game/tools/flighttime.js [--secs N]`: frame time of the flight (average, 95th percentile, worst; the quiet lane and the fight apart, and the slow frames).
- `node drift-game/tools/perf.js` (about 40 s): frame times. Plays the calm deck, a fight with every guard, the market,
  the spacewalk and flying, and prints per scene the average and 95th-percentile milliseconds split into update, drawing,
  HUD and the finish, then the functions taking the most time. `--gpu` times the graphics-card finish (in a small window,
  so the emulated card keeps up), `--only fight`, `--frames 240`, `--quality 2`.
- `node drift-game/tools/editor.js` (about 10 s): the level editor. Opens it with no console errors, exports every level
  and evaluates the text back to the same data, moves a prop, clicks Play-test and checks the game has that level with the
  moved prop, then O back to the editor.
- `cd drift-game && python3 tools/audit.py`: unused functions (one the tools call, a test hook like `pickBuild`, counts as used), longest functions, copy-pasted blocks.
