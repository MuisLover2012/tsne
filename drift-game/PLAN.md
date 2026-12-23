# Drift: the plan

How the game grows from the training deck into the full game. One system per session: build it, test it (a smoke
check per feature, a test room for the system), publish, commit. Tick items off here as they land.

## Layers
Each layer only uses the ones below it.
1. **Engine**: drawing, sound, input, collision, paths (`01`–`04b`, `03a`, the raycaster in `13-walkview`).
2. **Core play**: moving, combat, the AI, stealth, people (`13*`). Tuned in the training deck.
3. **Systems**: inventory, character, skills, map, saves, later quests. Each in its own file; they hear the core
   through events, change numbers through stats, and save their own part.
4. **Content**: data files in `content/` (levels now; later missions). Items, skills and gear tables still sit at the
   top of their system files; move each to `content/` the next time that system is worked on.

## Order
- [x] **0. Foundations.** The project folder, events (`on`, `emit`), stats (`stat`, `addMod`, `dropMods`), saving
  (`saveable`, F5 and F9).
- [x] **Suit menu.** A plain tabbed menu (`18b-menu`): character, equipment, skills, map and log, with real data where it
  exists and placeholders the steps below fill in.
- [x] **Spacewalk.** An airlock in the training room and a zero-g walk on the station's hull (`17-eva`): jets,
  grabbing and pushing off, bouncing off the hull, air and fuel.
- [x] **Cutscenes.** Scenes as text scripts (`18m-cutscene`, `CUTSCENES.md`), with a tool that draws and checks them
  without playing (`tools/cutscene.js`). One demo scene, `parcel`.
- [x] **Space cutscenes.** `place space`, ships that `fly` along 3D paths, engine sound with doppler (`18p-cutspace`). Demo: `flyby`.
- [x] **Fleet and fights in space cutscenes.** `fleet` and `concord` backdrops (`18r-cutfleet`), `fire`, `blast`, `dead`
  cues (`18s-cutfight`), the deck ship, the spacers' wedge, Unchained raiders. Scene: `opening2` (the ambush).
- [x] **A lived-in club for the opening.** The runners' deck bar rebuilt as a small smoky club (`runners-deck.js`):
  stage and band, booths, round tables, neon in a made-up script. Cutscenes gained `grade warm`, `music`, `loop`,
  `smoke`, people standing `up` on a stage and things in hand (look `hand`). Scene: `opening1`.
- [x] **The opening as one story.** Four scenes in a row: the club (`opening1`), aboard and at the helm (`opening1b`),
  one connected ambush (`opening2`), the boarding (`opening3`). Detailed big hulls (`hullDetail`).
- [x] **Real grips, carries and acting.** A posable body (`03b-rig`) and an acting layer for cutscenes (`18t-cutact`,
  guide `ACTING.md`): hands measured onto what they hold, hand-overs, put-downs, a limp two-person carry, moods and
  reactions. In the opening: the package (club) and the carry (boarding). Gameplay holds (carry, drag, choke, shield) have the gripping
  hands too (`HOLD_HANDS`). Guards act outside cutscenes too (13t-acts).
- [x] **Killcams.** The last kill of a big fight, and every few stealth kills, replayed in slow motion with a moving
  camera (`18q-killcam`).
- [x] **Struggles.** Heavies fight a takedown: mash to hold the grip, or get thrown off (`13l-struggle`). Held bodies
  press together without passing through.
- [x] **Space fights.** Shooting on spacewalks with suit breaches (`17b-evafight`); flying the runner with ship fights
  built on locks both ways, breaches that stay until welded or patched (`17c-flight`, `17d-repair`); boarding a
  crippled cutter (`17e-board`); standing up and walking your own runner (`17f-cabin`).
- [x] **Ship fights are about moving.** Hull counts hits, a small hitbox, grazes that pay, sharp slides, slow patterns aimed true
  (`17c-flight`, `17k-volleys`, `17i-strain`). `tools/spacefight.js fight ID` checks that weaving beats flying straight.
- [x] **Space combat from scratch.** Twin-stick flight, lock on, enemies by the same rules (`17u-fly`, `17v-wing`), impact both ways (`17w-impact`), a full stagger when your ship is hit (`17x-reel`).
- [x] **Ship fights as duels.** A roll nothing hits you in, focus, patch kits, attacks that wind up and leave openings (`17t-duel`);
  everything in space is solid (`17r-solid`).
- [x] **Runner Seven.** Your runner as a real ship: bridge under a glass canopy, commons with galley and mess, crew bunks,
  captain's cabin, cargo hold, engine room and a lock whose hatch takes you on a spacewalk round the runner itself
  (`content/levels/runner.js`); the cockpit round you while you fly, with live screens (`17l-helm`); docking shown from
  outside, at the station and onto a hulk you board (`17m-dock`).
- [x] **Runner Seven, lived in.** Rebuilt from sem's cutaway and night shot: small and cramped, stern to bow a cargo hold,
  a living cabin with a messy bunk and its screen, a machinery bay and a cockpit with a work desk; night-blue (a level
  `grade`), grimy and worn (`wear`, `grime`), new props in `04i-ship`; a dingy hull outside (`RUNNER_WEAR`).
- [x] **Disguises and smarter AI.** Hiding bodies and wearing a guard's uniform, questioned when you linger
  (`13m-disguise`); a station clock, radio nets and a day-long alert after a body, bodies bagged by the guards
  (`13n-alert`); tempers and rank for guards, squads, ship wings and the market's hotheads (`13o-temper`).
- [x] **Things break.** Props take holes and fall apart into voxel chunks; the level's pillars scar where they are shot, leak steam and tear open as
  they're hurt, then blow apart, and guards shoot them when you stand by one (`13p-break`).
- [x] **Particle effects.** One engine for plumes, steam, smoke, sparks and flashes on the deck and in space, drawn soft
  over the frame (`05c-fx`); ship exhaust that streams, bends with turns and grows with thrust (`shipPlume`). Blood, chips,
  casings, suit jets, space smoke and cutscene trails all moved onto it. Smoke and steam hang in the room as a haze
  that spreads, thins and hides you (`05d-haze`).
- [x] **Smoother frames.** The finishing pass runs as one shader on the graphics card (`01b-gpu`, same picture, about
  9.5 ms down to 2.5 ms of CPU a frame); shot-up props rebuild about twice as fast (`up2`, `greedy`); `tools/perf.js`
  times every scene. Floors (cell cache), the floor sheen (row by row) and halos (only rows with glow) trimmed
  without changing a pixel. Next candidates: floors' parallax (~0.8 ms), bloom and halos on the card.
- [x] **Level editor.** A top-down editor (`editor.html`, `editor/`) that reads the real level files, keeps drafts in the
  browser, exports level-file text and play-tests the open level in the game (`index.html#play=editor`, O to return).
  Check: `tools/editor.js`.
- [ ] **1. Inventory and items.** Items as data (guns, ammo, gear, stims, junk to sell); gear adds stat modifiers;
  the shop and loot use it; an inventory screen. Open question: a grid you fit items into, or a list with a weight
  limit.
  Done so far: the Inventory screen in four groups (Armory, Apparel, Med, Misc), and searching bodies for what they
  carry (18e-loot); uniforms come from bodies and are worn from Apparel; chests to take from and store in (18g-chests). Still open: a weight limit, junk to sell.
- [ ] **2. Character creation.** Rebuilt from drift-fp's creator: your look (already used for your hands and
  third-person body), plus a background that sets your starting stats and kit.
  - [x] The look: a character builder at the bathroom mirror before you wake in a new game (`js/18ua-looks.js`: build, skin, head, jaw, nose,
    eyes, brows, hair and its colour, beard, a mark), saved with the game, and your first two stat and two perk points. You start in pyjamas and dress from your locker
    (its door swings open, you pick from the clothes in it).
  - [ ] A background that sets your starting stats and kit.
- [x] **3. Skill trees.** XP from kills gives levels; each level gives a stat point (five stats, Body, Endurance,
  Reflex, Nerve, Focus, 0–10) and a perk point. Ten real trees (one per stat, one bridge between each two neighbouring
  stats), deeper tiers opened by the stat. Armour is a rating per piece that cuts hits where they land; Endurance adds
  stamina. Data in `content/skills.js`, system in `15b-skills`. Next: sem fleshes out the perks; smart guns get their
  own approach; points stop being free once testing is done (`LEVELUP.free`). Perks are abilities with stages
  (`15c-abilities`), not % bonuses.
- [x] **Start from zero.** You begin as a raw recruit (`START` in `content/skills.js`, always on as the "start" mods):
  50 health, no dodge, slide, wall jumps, air dodge or killcams, slow aim, more kick and spread, slow reloads. Perks
  give them back (Bullet dodge: dodge; Slide focus: slide; Wall dancer / Hull kicker: wall jumps; killcam-chance perks:
  killcams). Builds no longer add moves, only their gun and kit. Next: sem places the rest in the trees.
- [ ] **4. Mini-map.** Built from the level layout, so every level gets one for free; markers come from a list
  each system adds to (guards you've seen, vendors, objectives); rotates and zooms; can be turned off.
- [ ] **5. Levels.** ~~A level format, so new places are data, not code~~ (done: `content/levels/`, format in
  `content/README.md`); then more than one place, and missions as their own data files.
- [x] **Voices.** Mumble speech (`02c-mumble`): every line is spoken as made-up babble as it types, with per-person
  voices and the station's own tongues (corp, market, hull). Next: a tongue per faction once factions land.
- [ ] Later: quests, factions, more of drift-fp's world (each only once the systems above are solid). How to design quests and the game around them: `DESIGN.md` (lessons from Cyberpunk 2077 and Bethesda games, rules, a quest template, five pitches). Code it asks for: reading a stat inside a chat, late messages on the runner's screen, one quest's outcome changing another.

- [x] **An improvement pass over everything (sem, 21 Dec 2026).** Menus that scale and fit, clean guns and sleeves, rooms and guards you
      can read in the dark, a light of its own for each place, a galaxy band in space; a title, settings, Continue and checkpoints; who
      shot you, a down screen, reload on an empty trigger; bodies that crumple and flinch where they are hit (`js/13r-falls.js`); the
      ambush ends in a choice (`js/18zb-hold.js`).
- [x] **Their ship is a place (22 Dec 2026).** A nave with galleries and a reactor drum; the man, the package and the hangar in any order, each by
      talk, stealth or force, remembered in `AMBU.deeds`; it breaks apart as you go (`js/18zb-hold.js`, `js/18zg-breaking.js`), and the hangar
      breaks off with you in it (`js/18zh-adrift.js`). Since: a camp and a street on its floor, two dozen people who pack and carry, and run when she
      breaks; a blow for each step (`js/18zga-blows.js`), flames as tongues (`js/05ce-flames.js`). Next: more to do for the people in the hall.
- [x] **The first story ends adrift (22 Dec 2026).** Their hangar breaks loose with you in it, you choose what you hold on to, and you wake among
      dead hulls with Wen behind the one door that shuts (`js/18zh-adrift.js`, `js/18zi-stranded.js`). It took the place of the flight home.
      Next: a way across to the nearest hull (its light and rope are there, and the quest points at them).
- [ ] **Nobody comes here.** The wrecks round you as places: a way over to the nearest one, air and lamps as what you live on, who else is out
      there, and what follows from Wen's trust and from whom or what you kept. The quest is open and has one step so far.

## Rules that keep it manageable
- Core play never calls a system directly: it emits an event.
- Any number a system wants to change goes through `stat()`.
- Every system with state registers a `saveable` part.
- Renderer changes keep the frames identical unless the change is meant to be visible (a golden-frame check).
- The difficulty bots (`tools/rush.js`, `tools/tactical.js`) are re-run whenever skills or gear change combat numbers.
- [x] **The playable intro, part 1 (beats 1 to 5).** Berth 31 and Berth Row as one level, Hob's knock, talk and the hand-over of 5 cells,
  dressing, the quest "A job, maybe", the row's life (the shove and a dozen small scenes, `18v-life`, `LIFE.md`), the lift
  down to a placeholder `well`. New: `04d-berth`, `18u-intro`, `18v-life`, `content/intro.js`, `content/life/`.
- [x] The Dry Cell, the Stranger and the "To be continued" card are built (`dry-cell`); real berth doors in Berth Row.
- [x] **The intro, round 4: the docks.** After the meeting the man walks you from the bar across the Well, through the docks gate and a
  pressure lock, down a long hallway (one floor down by a stair) to the dock: a bay with three gangway bridges over a gulf and a glass
  wall onto three moored ships. The intro's end card shows there. New: `content/levels/docks.js`, `content/life/docks.js`,
  `js/04f-docks.js`, `js/13r-dockships.js`, the `introDocks...` block in `18u-intro`, `addPerson` in `13j-people`.
  Round 5: the docks gone to rot (dead and failing lamps, dirty walls and floors, leaks, patches, dumped cargo; `DISARRAY.md`).
  Floor wear redone (`js/04j-ground.js`): one soft dirt field per floor instead of black blots and black walk-line shoulders.
- [x] **The ambush (after the intro).** Board the runner with the man, fly for the Concord, a fight you lose, the blast that throws
  everyone apart (he's taken), all in first person with life scenes (no cutscenes), then clear your boarded runner, cross their open deck and fight aboard their ship (`18z-ambush`,
  `content/ambush.js`, `content/life/ambush.js`, `tools/ambush.js`). The boarding seen from your own bridge: he is blown down the hold, you watch them take him from the rail, then they search the ship toward you (`18zd-taken`). Next: a goal aboard their ship (sem).
- [x] **Space fights you can fly and win a bit (sem).** The ambush flight starts in the chase view with a 50 hull (`shipMax()`, a fight's own
  `hull`, `dmgMul`, `mercy`), smoother chase camera, mouse and gun kick; the spacewalk fight telegraphs longer, has fewer shooters at once,
  gentler bolts, a steadier aim and drift that bleeds off. Numbers measured with `tools/spacefight.js`, clips with `tools/spaceclip.js`.
- [x] **Runner Seven, narrow like a real ship.** Fittings at a person's size (`propScale`), 1-cell passages and a 2-cell cabin with
  recesses, padded walls curving into the ceiling (`hullPad`), a snug cockpit; the opening scenes and the ambush re-blocked to fit.
- [x] **Runner Seven, one ship inside and out (sem).** Her inside is her outside's hull, cell for cell: drive room, lock and yellow hatch, the
  hold you live in, a stair, and the bridge up in the glass bubble with a look down the whole ship (`RUNNER_GEO`, `13wd-runnerkit`).
- [ ] **The playable intro, part 2 (beat 6).** The real Well (spiral walkway, shops, crowd; `floorh` heights in the renderer), the
  Dry Cell, the Stranger. Use `lifeStart`/`addLife` for the crowd, `LEVEL.lift` for the lift (arrive facing out), `QUEST_LOG` (set `QF.bar`).
  - [x] The Well reads as clean architecture: no neon lettering (lamp hoods), one world-aligned concrete, parapets and steps drawn
    from their cap, far copies of every texture (16, 8) so far surfaces stop shimmering, a little more ambient light.
  - [x] Round 3: the Well rebuilt from scratch as a stepped atrium: three terraced floors, one straight stair on the axis from the
    lift to the Dry Cell, piers every 4 cells, rails on every drop, units in the bays (floors, walls and thin rail props only).
  - [x] Round 3b: the plaza is a market floor (ten trades besides the bar: noodle counter, water kiosk, repair shop, parts, suit
    patcher, pawn counter, job boards, four stalls), and a cargo corridor leads off the deck to the docks gate (shut, a warden);
    per-cell ceilings (`ceils`) cost nothing where a cell keeps the level's height, so the lift car has its low ceiling.
  - [x] Round 4 (Q): the man is late, you wait; three side jobs with several endings each (`js/18y-quests.js`, `content/quests/intro-side.js`)
  - [x] The pawn keeper's back room: buy, haggle, sneak it off the rack or fight for it with bare hands (`js/18we-brawl.js`)
  - [x] A sidearm for the drive: the man waits at the bar and will not take you unarmed; one quest, three ways (buy, haggle with Nerve, a stolen warden's gun), `content/quests/intro-gun.js`; replaces the late-man wait
  - [ ] The story played, not shown (sem: "keep the player in the driver's seat"). Rule: you never lose the controls; story happens round you.
    - [x] From the dock to the fight: he follows you to berth four and aboard, you wake her, let go, fly her out and light the long burn (`18zc`, `17p`, `17q`, `17n`, `09b`)
    - [x] Talks without a locked camera, people acting while they speak (`13k-talk`, `18w-chat`, parts in `18v-life`)
    - [x] Hob at your door and the man at the bar, every line acted, and your own hands: they take Hob's cells and show the man your sidearm
      (`hobdoor`, the parts of `barbusy`, `13x-handover`)
    - [x] The fight: their big ship slides over the Concord and hunts you, raiders come past you, you may give up on their call, hits tear parts
      off her, and it catches you with lines while you still steer (`17s-bighull`, `17o-snare`, `ambFightTick`)
    - [x] Boarded: their deck round your ship, the man thrown down in front of your hiding place, out of it whenever you like (`18zd-taken`,
      `18tb-bodies`, `ambush-blast`)
    - [ ] The fight as a bullet hell, hard by how you move and not by numbers (thread "Build space flight and combat")
    - [x] The crossing over their open deck: in their suit among their crew, then through a battle (`18ze`, `17y`, `17z`, `13y`)
    - [x] Two walls across their open deck, four ways through each, and what you did there kept (`18zea-walls`, `content/walls.js`)
    - [x] The sidearm and the side jobs acted out in the world; the bar rebuilt as sem's route: an empty bar, High card in the back room (it can end with a gun on you), the man comes to you, lie or fetch a gun seven ways
    - [x] Real poker at Kesh's table (five hands, bets, tells, his crown, his pistol, Imre's air, Vash at the door); the man stays with you on the walk.
    - [x] The boarding seen from your own bridge, her inside the same ship as her outside, two walls over their deck, their ship in three goals, and every ending adrift
    and overheard talk in Berth Row, the Well and the Dry Cell (`content/life/*-talk.js`).
  - [x] Round 8: trade in the shops: buy, sell and haggle with each keeper (fair offer, lowball, a flaw with Nerve; patience and mood), a ledger card, loans the debt collector knows (`18wc-trade`, `content/trade.js`)
  - [x] Round 6: the Well's shops. Five doors stand open and lead into rooms of their own (pawn shop, clinic, loan sharks, debt collector,
    the general store's stock room; `content/levels/shop-*.js`), each with its light, goods and a person; coming out puts you outside the same
    door (`arrives`); other unit doors stay shut. No vaulting up a rail onto a higher floor (smoke checks it).
- [x] **Clean-up after the intro rework.** Dead props, textures and level keys gone (`low`, `wtop`, the lift's `pulse` lights, the
  tall-city render path, `INTRO_DATA.ride`, the `berth` alias), lamps and light maps split into `04a-light`, every function has its
  one-line comment, the READMEs' file tables match the code. Frames identical in every level (a hash at fixed spots).
- [x] **Engine round, holes (E1).** A framed door's alcove (its own strip of floor and ceiling in front of the slab) was never drawn
  on levels with floor heights or `ceils`: stale patches at every door of the Well and the docks. `frameDoor` draws it now (`alcove`),
  a ray may cross the whole map (`MAXG = MW + MH`), and smoke sweeps every intro place for undrawn or wrongly roofed pixels.
- [x] **Engine round: speed in busy places.** A life scene's people build their poses as they need them (lazy sets), not ~35 each as
  the level is made: walking into the Well went from 1,736 bodies (2 to 4 s) and 1,700 models queued to mesh (a mesh a frame for
  half a minute) to about 50; a crowd seen at once is acted a body a frame; waiting models mesh only in a quick frame's spare time.
  Meshing, `up2`, `rigWarp`, `usedOf` and the haze's spread are faster with the same results. Measured in the real loop:
  `tools/busyperf.js`; numbers in the engine round's `speed.md`.
- [x] **The animation standard (`ANIMATION.md`).** Story moments in first person in the game; nothing cuts into anything (4 cm at
  most), measured: `tools/acting.js NAME --check` lists every overlap (`clipDepths`, `actClips`), smoke checks the club, the helm and
  the carry. Fixed with it: forearms on table tops, seats at hip height (chair, booth, bar stools, a low band stool, pilot seat), the
  club's chairs turned the right way, coats end on the seat, the two-person carry (rigid spacing, the head clear of the one lifting).
- [x] **The story, staged (sem).** The intro and the ambush made to play like a film you are in, and to hold together:
  - People are introduced, not dropped in (rules: `DESIGN.md` 8). Hob is heard down the row before he knocks and signs the rent
    notice on your door; the man in the cloak is talked about in the Well, is busy when you find him (a runner turned away, the
    package under his hand, the tuck under his cloak: `18uc-meet`), and tests you before he hires you (a talk tree with stat
    checks and remarks on your side jobs, `INTRO_DATA.meet`).
  - The boarding is played with your head your own, on your own ship: one shot from their tower throws you onto the floor of your bridge and him to
    its door; you lie there awake under a rack and see them take him (`18zd-taken`; the old one, hidden in the closet on his orders, is gone).
  - Real stairs (`05e-stairs`), walked in the stair gait by you, the guards, the market's people and the people of a scene
    (`stairWalk`: the dynamo hands on the Well's stair); open shop doors show the room behind them (`13r-inside`); the five
    shops rebuilt round a lit focal point with one thing to read in each (`18wa-reads`, `04k-shopware`); worn cargo cases in
    place of the slatted benches.
  - **The story's kit** (`18za-kit`, rules: `DESIGN.md` 9): you own what you woke with, bought, found or took. Nothing of the
    demo's kit; the sidearm from the Well comes out of the footlocker; the boarders' bodies give their gun, packs, a stim,
    noise-makers and a vest; their vac suit, taken off a body, is the only way across (your own hangs in the pawn shop).
  - Things that did not match up, put right: the raiders' ship has stores, not the demo room's market; the footlocker waits
    until the boarders have gone; the Holdfast is a huge old hull of worn slate; at the bar you step up to the counter beside
    the man (`meetStepUp`); nothing aboard Runner Seven offers a vault (the level's `noVault`); the Character screen leaves
    out a build's stims in the story.
- [x] **Animation round (sem).** Every animation reviewed and the weak ones rebuilt: real gaits (`GAITS`), jump, slide, vault and
  dodge in stages, your hands in first person (`13s-hands`), guards and market people who do something while they stand
  (`13t-acts`), flat pickups made into voxel things. Holding people too
  (`13u-holds`): a body folded over your shoulder, a limp one dragged, a shield who steps along, a choke that goes slack. Guns have weight (`WHEFT`) and sixteen
  reloads of their own (`13v-reloads`). Left over: your own walk in third person still slides a little (1.7
  steps a cell; changing it changes the step sounds and the bob).
- [x] **Graphics round (sem: better graphics, same mood).** Every lamp lights the room in its own colour; walls line up (strips run on
  over and round doors, no fitting twice in a row, pipes that start and end in a flange, no boards or button boxes up by a ceiling,
  plain plate behind what hangs on a wall); wear that doesn't repeat (`04l-patina`), fittings and floor bits (`04m-plates`); rooms
  seen through open doors are straight (the picture was mirrored, which bent it); no lamp glow through walls.
- [x] **The dock's depth (sem: "the dock feels so flat").** Real 3D ships, piers, frames and cranes outside the glass and overhead in the
  bay (`13v-yard`, `13w-yardkit`, level key `yard`), open rails over the gulf, containers in it; the painted ships are gone.
  Next (another thread): boarding Runner Seven with the man and flying her out of the bay yourself, no cut scene.
- [x] **Faces and clipping (sem: "fix all sprite glitches like weird looking faces or clipping through tables and chairs").** Faces at
  twice the detail with real skin tones; chair seats lowered to a seated body's height, a slim foot on the round tables;
  seated people stay in their seats in a loop; stall keepers stand clear of their counters; `face X Y` faces the spot (57 people in
  the Well and the docks looked the wrong way). A stricter clip measure, and smoke checks every life scene at 4 cm.
- [x] **Black eyes, a flat face (sem's choice).** Eyes are flat black blocks again under their heavy brows. A shaded nose with
  nostrils was tried and taken out: the nose is a small plain bump.
- [x] **Heads sculpted in finer voxels.** A rounded skull, a shaped jaw, cheekbones, ears and set-back eyes, a head shape per person
  (`headCut`), eleven kinds of hair and the beards with volume, and soft shading so a round face shades round (`js/03c-heads.js`).
- [x] **The station, grand and whole (sem).** Far walls, floors and rails keep their lines at any distance (`farTexel`, `thinQuad`); every door shows
  where it leads: the bar's stair, shop frames and signs, the hall seen from inside the shops (`content/views/`, `04q-hall`); the Well is
  twice as tall, with a stopped fan, homes, bridges and a crane over the plaza (`high`, `13wb-hallkit`), and freight among the clutter.
- [x] **Movement round (sem: people drift, the cloaked man stops dead, awkward takedown and carry, weird vaulting).** Feet stay where they
  are put (`03d-gait`), people step round you (`18va-dodge`, `roundBody`), two raiders lift a man between them (`18tc-carry`), the
  takedown stays in your own eyes (`13z-takedown`), and a vault happens only when it is meant (`13aa-vault`). Left over: side-steps and
  getting up from a knee; a target who sits is still taken standing.
- [x] **No loading between places (sem: "a door just opens and closes").** The places next door are made in spare moments while you walk
  about (`18xa-ahead`); doors between levels open and you walk through (`18xb-doorways`), the lock to the docks is an airlock you walk
  about in, and so is the lift (`18x-transit`). No black fades. Left over: a new place's first frame takes some three to five frames' time.
- [x] **Every texture looked at (sem: "a lot of weird textures ... doors cut off at the bottom like a hobbit door").** All wall, door, floor
  and ceiling textures and a close view of each in every place. Shut doors, shop doors, the bar's door and the cell doors run down to
  the floor at a person's size (`shutDoor`, `portLeaf`); shop windows show what is behind them; nothing at hand height on the upper
  walls and no fitting cut by a low ceiling (`wallOver`); one teal line in the docks' hallway; brown soil and boards; calm bath tiles.
- [x] **Solid (sem: "it all seems a bit airy").** Rails climb with the stairs, hanging and standing things touch what holds them, people at a
  rail rest their hands on it; `tools/solid.js` measures it. Slow work is spread over frames (`FRAME_ROOM`). Left over: small talk where
  the hands do nothing (the store's haggle, the hall's queue), see sem's rebuild list.
