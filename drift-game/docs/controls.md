# Drift: controls

Part of the game's notes; the index of all notes is `README.md`. File names here are from `drift-game/`.

## Controls
- Keyboard and mouse: WASD move · mouse look · click fire · right-click aim · R reload · Shift sprint · C crouch
  (slide when you crouch while sprinting) · double-tap A/D/S or Alt dodge · Q or middle-click punch (hold it close behind someone unaware: takedown) ·
  Space jump (vault when facing low cover) · Z/X lean · G throw a noise-maker · E use (talk, console, drag a body, hide it in a cargo bin, hold by a body to take its uniform, vault; never a takedown) · H holster · V third person ·
  P or Esc pause · O back to the level editor (only in a play-test) · [ ] brightness. Click the screen to take the mouse. In full screen the browser keeps Esc for itself,
  so losing the mouse mid-play (Esc, or switching windows) pauses the game (16-pause).
- Keys added since: F stim · B bandage (Patch up) · Y tag (Sharp eye) · N smoke bomb (Smoke screen) · 1/2 or Tab swap main gun and sidearm · T next variant.
- Controller (Xbox layout, `pollPad` in 09-ui): LS move (click: sprint, until you let the stick go) · RS look (click: crouch) · RT fire, or punch
  with the gun away · LT aim · A jump or vault (talk or use where a prompt shows) · B punch (hold behind someone:
  takedown) · X reload · Y swap to the sidearm (hold: put the gun away or draw it) · RB dodge · LB noise-maker ·
  d-pad up next variant · d-pad down: tap a stim, hold to bandage · d-pad left: tap for third person, hold to lean left · d-pad right lean right · View suit menu · Menu pause.
- **No start card**: the game opens straight on the training deck; the first click goes full screen and takes the
  mouse. The pause menu's **Controls** opens the controls screen (`js/16a-controls.js`): a drawn controller with a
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
    Plates are drawn as a shell over the outfit (`armourShell` in 03-people, `plates` in the look). Each piece has an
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
- **Sidearm** (`swapWeapon`, `SLOT` in 15a): every build also carries a pistol (or a compact gun if its main gun is a
  handgun). Each keeps its own magazine; reserve cells are shared. A reset puts the main gun back in your hands.
