# Drift: guards

Part of the game's notes; the index of all notes is `README.md`. File names here are from `drift-game/`.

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
- **Moving** (`js/13c-ai.js`): paths on a grid twice as fine as the map (A*, then pulled straight), turning at a set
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
- **Shoot out lamps:** a shot into a ceiling lamp breaks it; that pool of light goes dark (the light map is re-baked)
  and guards near it come to look. The console brings the lamps back.
- **Noise-maker** (G, LB): a canister you throw; it arcs, bounces off walls and cover and clatters when it lands.
  Guards who hear it come to where it landed (not to you), so you can lure them away. Three per reset.
- **Bodies:** a guard who sees a body is alarmed. E by a downed guard drags it behind you (slowly, gun lowered);
  E again lets go.
- **Callouts:** guards say what they're doing over their heads, each call picked from a few ways of saying it (`CALLOUTS`
  in 13b). Nobody repeats a call someone just made, a guard waits a few seconds between its own lines, and only one
  starts talking at a time (`CHATTER`), so a squad doesn't echo itself; ("What was that?", "Contact! Calling it in!",
  "Where'd they go?", "Must be the vents."), so you can read the AI while you play.
- **Going down:** the view sinks to the deck and tips, then the room resets on the same setup.

## Guards at work, and the ranged stealth build (`js/13f-duty.js`, shooting in `js/13-shoot.js`)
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

## Fair, but hard fights (`js/13h-tactics.js`, numbers in `TAC`)
Fair means you can always read what's coming; it doesn't mean easy. Two bots check the balance against the three
guards in the hall with the alarm already up (24 runs each):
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
