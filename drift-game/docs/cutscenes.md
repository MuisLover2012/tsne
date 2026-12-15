# Drift: cutscenes and killcams

Part of the game's notes; the index of all notes is `README.md`. File names here are from `drift-game/`.

## Cutscenes (`js/18m-cutscene.js`, scenes in `js/18n-scenes.js`, how to write one in `CUTSCENES.md`)
A scene is a short text script: who is in it and where they start, then timed lines for walking, turning, poses and
gestures (`ARM_POSES` in 03-people: wave, point, folded arms, holding out a parcel, sitting, ...), lines of speech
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
touches with `node tools/acting.js NAME --check`.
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

## Killcams (`js/18q-killcam.js`, numbers in `KILLCAM`)
When you put down the last guard of a fight with at least three kills in it, the kill plays again in slow motion: the
world runs at a fifth of its speed for about two seconds, black bars come in, a cold key light rides with the camera,
and a low boom plays. For a shot, the camera sweeps from your gun down the line to the guard, then circles them as they
fall. For a takedown, it swings round side-on: you spring in and grab the guard, rear back with the fist cocked high, then
snap it down (`STRIKE` in 18q, arm poses `grab`, `windup`, `strike`, `follow`). The guard is thrown back off their feet
only when the blow lands, with a white flash, a heavy hit and a jolt of the camera. Stealth kills (takedowns and sneak shots) get one
every three to five times, and kills in a fight every four to six (`KILLCAM.every`, counted apart in `killCamDue`). Nothing can hurt you while it plays, nor for 0.7 s after
the camera is back with you (`KILLCAM.grace`, through `P.safe`, which `hurtYou` checks). You show up in third person during it. `KC.off` turns them off.
