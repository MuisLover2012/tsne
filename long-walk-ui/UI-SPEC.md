# The Long Walk: suit menu UI spec

This is the pause-menu UI for **The Long Walk**, a space game about a stranded walker crossing a planet toward a distant signal.

**How to use this file:** give it to whoever (or whichever AI chat) is building the game, together with `the-long-walk-ui.html`. That HTML file is a complete, working reference build. Open it in a browser and click around. Every colour, size and behaviour below is taken from it, so when this spec and the HTML disagree, the HTML wins.

All the sample content (item names, quests, places, numbers) is placeholder text. Replace it with the game's real data.

---

## 1. Overall look

- **8-bit pixel art.** No rounded corners anywhere. Borders are 3–4 px solid. Drop shadows are hard and offset (`6px 6px 0 #000`), never blurred.
- **Light scanlines** cover the whole screen: a 2 px dark line every 4 px at 20% black.
- **Pixel stars:** about 12 small 4–6 px squares scattered over the background.
- **Every screen has its own colour theme.** When the player picks an option, the whole background, the wheel highlight and the open panel switch to that option's theme.
- **Stage size:** 1280 × 800, scaled to fit the window while keeping the aspect ratio.

### Fonts

| Use | Font | Sizes |
|---|---|---|
| Titles, labels, tags, buttons | **Press Start 2P** (Google Fonts) | 7–26 px |
| Body text, names, descriptions | **VT323** (Google Fonts) | 17–32 px |

In a game engine, use any pixel bitmap font pair: one blocky display font and one taller, readable terminal font.

### Theme colours

| Screen | Background | Panel | Accent | Dim (borders, unlit) | Text | Muted text |
|---|---|---|---|---|---|---|
| Equipment ("workshop") | `#2A1206` | `#1A0A02` | `#F87858` coral | `#6A3018` | `#FCE0A8` | `#E8C8A8` |
| Skills ("circuit board") | `#04220E` | `#021408` | `#B8F818` lime | `#1E5A28` | `#D8F8C8` | `#8AC890` |
| Ship Log ("datapad") | `#221800` | `#140E00` | `#F8B800` amber | `#5A4210` | `#FCE0A8` | `#D8B878` |
| Map ("hologram") | `#001A33` | `#000E1E` | `#3CBCFC` cyan | `#164A7A` | `#C8F0FC` | `#8ACCE8` |

These are shared by every screen: white `#FCFCFC`, black `#000000`, and the quest marker colour amber `#F8B800`.

---

## 2. Layout of the menu frame

```
+--------------------------------------------------------------------+
| PAUSED · SUIT INTERFACE          O2 [■■■■■■■□□□]  SUIT [■■■■□□□□□□] DAY |
| THE LONG WALK                                                   212 |
|                                                                    |
|      [EQUIPMENT]           +-------------------------------------+ |
|   .--------------.         |                                     | |
| [MAP]  SELECTED  [SKILLS]  |    open section screen (744x620)    | |
|   '--  > MAP  --'          |                                     | |
|       [SHIP LOG]           +-------------------------------------+ |
+--------------------------------------------------------------------+
```

- Padding is 28 px top and bottom and 48 px left and right.
- **Header:** the title in Press Start 2P at 26 px with a 4 px black text shadow. On the right:
  - the oxygen and suit bars, each made of 10 blocks (10 × 12 px blocks, 3 px gaps, 3 px white border);
  - the day number in the accent colour.
- **Main row:** the wheel (400 × 400) on the left, a 40 px gap, then the section screen (744 × 620). The section screen has a 4 px black outline and a `10px 10px 0 #000` shadow.

---

## 3. The radial wheel

- It's drawn from **10 px square blocks** on a 40 × 40 grid, centred at (200, 200).
  - **Outer ring** at radius ≈182. Blocks within ±40° of the selected option are in the accent colour; the rest are dim. This is what shows the selection.
  - **Dotted ring** at radius ≈150, in a checkerboard of dim blocks.
  - **Hub ring** at radius ≈88, dim.
  - **Hub disc** inside radius 83, filled with the theme's dark colour.
- **Four option buttons**, each 92 × 92 with a 4 px white border, a pixel icon (30 px) and a label in Press Start 2P at 7 px:
  - Equipment at the top (left 154, top 0);
  - Skills on the right (left 308, top 154);
  - Ship Log at the bottom (left 154, top 308);
  - Map on the left (left 0, top 154).
- **Selected button:** filled with that option's accent colour, with black icon and text. **Unselected:** black fill, white icon and text.
- **Hover:** moves up-left 2 px and the shadow grows to 8 px. **Press:** moves down-right 4 px and the shadow shrinks to 2 px.
- **Hub text:** "SELECTED", then a blinking pixel arrow (1 s, stepped) with the option name in the accent colour, then a short caption.
- **Controls:**
  - click an option, or press Q / E (Left / Right on a controller) to step through them;
  - 1–4 jumps straight to an option;
  - Esc closes the menu.

---

## 4. Section screens

Every section screen shares the same shell:

- 744 × 620, with a 4 px accent border, the panel background colour and 20 px padding;
- a header row with the section title (Press Start 2P, 16 px, accent colour, 3 px black text shadow) on the left and a status line (VT323, 22 px) on the right;
- the content below it.

### 4.1 Equipment ("workshop")

**Left: the paper doll (330 px wide).** It sits on a rust-coloured pegboard (dots every 20 px). A pixel astronaut (130 × 300) stands in the middle. Around it are **7 slot buttons**, each 96 × 80, showing the slot name in small type and the equipped item's short name:

| Slot | Position (x, y) | Lights up on the doll |
|---|---|---|
| HELMET | 0, 20 | head |
| CHEST | 234, 20 | torso |
| ARMS | 0, 170 | arms and hands |
| LEGS | 234, 170 | legs and boots |
| WEAPON (primary) | 0, 320 | arms and hands |
| SECONDARY | 234, 320 | arms and hands |
| UTILITY | 117, 446 | none |

- Clicking a slot selects it. The slot fills with the accent colour, and its body part on the doll lights up in the accent colour (unlit parts are `#8A5A40`).

**Right: the details box.**

- "<SLOT> · EQUIPPED", then the item name (32 px) and its description.
- **3 stat rows**, each rated with 5 blocks:
  - armour slots: PROTECT, MOBILITY, WEIGHT;
  - weapons: DAMAGE, RANGE, WEIGHT;
  - utility: USE, CHARGE, WEIGHT.
- **IN STORAGE:** every item for this slot is listed as a button. The equipped one shows "EQUIPPED"; the others show "EQUIP n KG". Clicking one equips it.
- The header's carry weight is the total weight of the equipped items, out of the maximum carry weight.

### 4.2 Skills ("circuit board" skill tree)

**Left: the tree (450 px wide).** It sits on a green grid (30 px squares). There are three branches, with their labels at the top: SURVIVAL, TECH and NAVIGATION.

- The root node, SUIT BASICS, is at the bottom centre.
- Each branch has 3 nodes stacked upward.
- Each node is 120 × 56 and shows its name and status.
- Nodes are joined by 4 px wires. A wire is lit in the accent colour when the node it leads to has been learned, and dim otherwise.

| Node state | Look |
|---|---|
| Learned | filled with the accent colour, black text, status "LEARNED" |
| Available (its parent is learned) | **dashed** accent border, accent text, status "<cost> PT" |
| Locked | dark fill, dim border, grey-green text, status "LOCKED" |
| Selected | an extra 3 px white outline outside a 3 px black gap |

**Right: the details box.** It shows the branch, the skill name, its description, an EFFECT box (dashed border), the cost, the status, and two buttons:

- **LEARN SKILL** is filled in the accent colour when the player can learn the skill. Otherwise it is disabled and reads LEARNED, LOCKED or NEED POINTS.
- **RESET TREE** puts back the starting skills and points.

**Rule:** a skill can be learned when it isn't learned yet, its parent is learned, and the player has at least as many points as it costs. The header shows "<n> POINTS TO SPEND".

### 4.3 Ship Log ("datapad" quest log)

**Left: the quest list (260 px wide).**

- Two tab buttons at the top: "ACTIVE n" and "DONE n". The selected tab is filled in the accent colour.
- One card per quest, showing:
  - a type tag (MAIN in amber, SIDE in tan);
  - "TRACKED" next to the tracked quest;
  - the title (22 px) and the location (17 px).
- A dashed box at the bottom: "New quests appear as you find signals, wrecks and voices."

**Right: the quest details,** on a faint amber scanline background:

- "<TYPE> QUEST · IN PROGRESS / COMPLETE", then the title (32 px, accent colour);
- "FROM: <who gave it> · <where>", then the description;
- **OBJECTIVES:** a checklist. Finished objectives have a filled square box and muted text; unfinished ones have an empty box;
- a **REWARD** box;
- for active quests only, a **TRACK THIS QUEST** button. When the quest is tracked, the button is filled and reads "TRACKING ON HUD". Only one quest can be tracked at a time.

### 4.4 Map ("hologram", 3D)

- **The stage** has a dark navy background with faint dots and a CSS perspective of 1100 px.
- **The ground plane** is 400 × 400, scaled to 0.86 and transformed with `rotateX(58deg) rotateZ(-40deg)`, which gives an isometric-style 3D view. It has a cyan grid every 40 px and a 4 px cyan border.
- **Terrain and places are stacks of square slices.** Each slice is raised a further 5 px (`translateZ(i*5px)`) and gets lighter toward the top, which gives a stepped voxel look. Rocks are blue; places have their own colours; the selected place turns white.
- **The route is drawn flat on the ground,** using only horizontal and vertical steps, 6 px wide:
  - the path already walked is a solid cyan line;
  - the planned path is a dashed pale line.
- **Place labels are billboards.** Each label is a clickable button that floats above its stack. It cancels the plane's rotation (`rotateZ(+angle) rotateX(-58deg)`, with the transform origin at the bottom centre) so it always faces the camera.
  - quest places get an amber border;
  - the waypoint gets a white border and a "> " prefix;
  - the selected place is filled cyan.
- **ROTATE ◀ ▶ buttons** in the top-left turn the plane by 90° each, with a stepped animation (`.5s steps(6)`).
- **Legend** in the top-right: walked, planned, quest.
- **Place card** in the bottom-left (236 px wide): the kind of place, its name, its distance, a description and a **SET WAYPOINT** button. One waypoint at a time; clicking it again clears it. The player's own position ("YOU") can't be a waypoint.

| Place | x, y on the plane | Height (slices) | Kind |
|---|---|---|---|
| Crash Site | 50, 350 | 2 | wreck |
| Relay 7 | 125, 265 | 6 | station |
| You | 185, 225 | 2 | current position |
| Glass Flats | 245, 180 | 1 (56 px wide) | hazard |
| Cargo Pod | 300, 320 | 3 | quest |
| High Ridge | 180, 80 | 9 | quest |
| The Signal | 345, 55 | 14 | main goal |

---

## 5. Data model (what the game feeds the menu)

```ts
type Player   = { day: number; o2: number /*0-100*/; suit: number /*0-100*/; maxCarry: number; distanceToSignal: string };

type Item     = { name: string; short: string; desc: string; v: [number, number, number] /*stats 1-5*/; kg: number };
type GearSlot = { label: string; stats: [string, string, string]; items: Item[] };
// slots: helmet, chest, arms, legs, primary, secondary, utility
// equipped: Record<slotId, index into items>

type Skill    = { id: string; branch: string; parent: string | null; cost: number;
                  name: string; title: string; desc: string; effect: string; col: 0|1|2; row: 0|1|2|3 };
// learned: string[]; points: number

type Quest    = { id: string; type: 'MAIN' | 'SIDE'; active: boolean; title: string; from: string; where: string;
                  desc: string; objectives: [text: string, done: boolean][]; reward: string };
// tracked: quest id | null

type Place    = { id: string; x: number; y: number; h: number; size?: number; name: string; kind: string;
                  dist: string; desc: string; quest?: boolean };
// waypoint: place id | null
```

**Events the game should listen for:** equip an item, learn a skill, reset the skill tree, track a quest, set a waypoint, close the menu.

---

## 6. Notes for building it in an engine (Unity, Godot, etc.)

- Turn off texture filtering (use nearest-neighbour or "point" sampling) and snap UI positions to whole pixels.
- The wheel and the stat and oxygen bars are simple grids of squares. Generate them in code rather than drawing them as images, so the highlight can move.
- For the 3D map, in an engine with real 3D, use a camera at about 58° pitch looking at a grid plane, with stacked flat cubes or voxels for places, and screen-space labels for the place names.
- The theme switch should step, not fade smoothly (`steps(3)`), to keep the 8-bit feel.
