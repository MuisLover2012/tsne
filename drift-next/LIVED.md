# Lived, not watched (25 Dec). This goes over GRAND.md rule 5 and over every shot plan made before it

> sem: "Make the quest feel grand is a lot of cut scenes. I feel like that is a bit of a cop out, because I want the player to be in the driver's seat. I meant more in scripted events etc."

**The one rule: the picture is always what your own eyes see, and you always have the controls.** The world does something huge around you, while you walk, look, climb, hold on, shoot, steer.
Every scene we filmed becomes an event that you are in the middle of. The great pictures stay; you are now standing in them, and you get there on your own feet.

## What is not allowed any more
- A camera that is not your eyes. Black bars. "Hold E to skip". Your head turned for you while you use the mouse.
- Your legs taken away because something is to be looked at. Being held is only allowed when a thing in the world holds you (straps, a hand, a wall on your leg, a seat, the pull of the air), it is seen, it lasts 10 seconds at most (the straps on the table: 40), and even then you look about freely and there is something to DO against it or with it.
- A menu of answers for something your hands could do. "Take hold of her wrist" is not a line to pick: her wrist is there, and you take it.
- An event in which doing nothing, looking away or walking off breaks something. All three have an outcome.

## How to make a great moment without a camera
1. **Build the place so that the look is unavoidable**: a dark narrow way, then the edge. The door you push open yourself is the cut. The path bends towards the thing.
2. **It starts when you are there.** By where you stand, what you touch, what you look at (`stageSeen`). Never by a clock alone. If you look away it waits a little, calls you by light, sound, a pointing arm, and then goes on.
3. **You set it off, or you are in its way.** You throw the lever, turn the key, cut the line, give the word. Or it comes down where you stand, and you run.
4. **Something for the hands in each event**: push, pull, hold on, catch, carry, brace, steer, cut, shoot, hand over, lift a lamp. Held keys with weight in them (`stageAct`), not quick tests of reflexes. Failing costs something, and the story goes on another way.
5. **The world changes for good**: the way behind you is gone, the light is another one, people stand elsewhere.
6. **Layers**: near (sparks, cloth, dust, somebody running into you), middle (the thing), far (what the thing does to the whole hall). Sound first, then light, then movement. Then quiet.
7. **People talk while things happen**, walking beside you, shouting over noise. A talk with answers only where it is really a talk.
8. Length: 20 seconds to 3 minutes. A chapter's biggest event may last longer than any film we had, because it is play.

## js/70-stage.js as it is now
- `stagePlay({ id, beats, done, tick, until, secs })` is a clock with things that happen. Never bars, never a camera, never holds you. Old `shots` only give the length (`t`), run their `start`, and complain in the console ("still a film") until you have taken them out.
- A beat is `[second, fn, must, wait]`. `wait` stops the clock at this beat until: `{ see: point, most: 8 }` you look at it (or 8 s went by); `{ near: [x, z, r], most: 60 }` you are there; `{ when: () => bool, most: 20 }`. `else: fn` runs when `most` went by.
- `stageSeen(point, cone = 0.45, far = 60)`: is it in your view now?
- `stageAct({ say, at, near, secs, most, tick(k), done(k) })`: something to do with E held down: `say` "Hold on", `secs` how long to hold (0: a press), `at` (a point or function) and `near` when it is tied to a spot, `most` how long the chance lasts; `tick(k)` 0..1 while you hold; `done(1)` you did it, `done(0)` the chance went by. One at a time. `stageActStop()`.
- `stageGrip({ to: fn, slow, why, most })`: something in the world pulls or holds your body: `slow` 0..1 of your own pace that is left, `to: () => [vx, vz]` metres a second it drags you. You keep looking, and all your keys. `stageGrip(null)` lets go.
- `stageNudge(point, secs)`: your head goes there softly, once, and stops the instant you move the mouse. Sparingly.
- `stageTitle`, `stageSub`, `stageShake`, `score`, `scoreHit` as they were. `stageFade` only when you really lose your senses or shut your eyes.
- `bodyPose` for short things your body does (sit, climb, fall, be thrown): under 3 s, eyes free.

## The moments, chapter by chapter (the least; go over it)
- **Tamo**: he lays the gun in the hatch; YOU pick it up, turn it, open it: no hammer. The light fails, he shouts, his shop shakes with the thing below; the floor hatch: you lift it with him, both hands. The way down by the lift: you hold the chain brake, too fast throws sparks, things fall past you.
- **Vault**: you throw the lever and stand at the rail while deck after deck lights up and the river of things starts to move past and over you, coats brushing your head. The lights die as you walk with the number in your hand; three torches come in at the far side, looking for you. The racks give way under and behind you while you run and climb: every choice of way is yours. The chain ride: you hold on, kick off the wall, swing round what hangs there.
- **Watch**: the patrol's white beam goes through the ship window by window and you move him and yourself out of it, shut slots, hold a cup that would fall. The scrubber: your hands in it, he holds the lamp where you look. The wall: you squeeze in yourself, and see from inside. Days pass because you lie down and shut your eyes, and wake to something new each time; no reel of days.
- **Nights**: you cook: cut, stir, taste, too much salt is your own doing; you hand him the bowl. The pod: you work the winch yourself against its spin, or cut it. The case hums: you go to it, or don't.
- **Arrive** (also js/39b-fall.js, the blow and the men in the smoke): at the helm when she looms, you still fly, everything dies one after another under your hands. The crawl space: you look out through the slit and can shift, hold your breath, reach the gun. Under the big ship YOU fly, minutes of hull over your head, a child waving in a window: blink your lamp back. Out of the lock on foot, up the stair, and at the rail the whole shaft opens over you.
- **Hearth**: the crowd takes you along, shoulder to shoulder, everybody lifts a lamp: lift yours at the right time or heads turn. You carry the case up with him, hold it in the mouth of the hearth with both hands while it pulls, and it lights in your face: the hall goes from black to gold over your head. If it fails, lamps go out round you and somebody holds on to your sleeve.
- **Run**: Ren fights you through the hall; the pane cracks from a shot, the air goes, you and she hang on, you crawl hand over hand, you hold her wrist or let go. The hall runs with you, shutters drop, you slide under. Cast off: you fly from the first second, under her guns, and see through your own window her lamps go out for you row by row.
- **Taken**: the line hits: your ship is torn round in your hands. You fight it with the stick, turn the gun on the line yourself, or let go. Then the long pull: get up, walk about, look out of any window, talk to him, blink a lamp at a dead ship; it gets colder, lamps fail, you find the mask, or sleep takes you wherever you are. The table: straps, a free head and one hand that comes loose if you work at it; take her wrist, reach for the fork, turn your face away; the ring comes all the same. Then you stand up, on your own feet, in her room. You feel your neck, you pick up the steel and look. Go to the door and the ring counts: what she shows you with the helmet she shows you THEN, because you walked.
- **Yard**: you push the last door and walk out under the Whole. Each great part goes in with you on the job: on the winch, on the platform with a hook, under it when a chain slips. You see her grow from where you stand.
- **Folk**: the day at the Gather goes on round you, people pull you in (hold this, lift, sing). Toll with her key at the forty doors at night: you wake by the sound, and follow her or don't; she may turn round.
- **Collar**: Bett's neck counts and you both work at it with your hands; the wall. And `tools/lived.js`, see below.
- **Lung**: you step out on the gallery and the hall breathes in: it takes your feet, you grab the rail, things fly by, then out: thrown the other way. That is the reveal. The lung tears loose and rolls through the hall after you. The way home sits with you: who came along, who looks at you.
- **Eye**: the beam comes round while you cross the hall, everything before it runs. The keeper unfolds from the ceiling round you, one arm after the other, while you may already shoot, hide or run. At the great lens you put your own eye to it and turn it over the fleet, and stop where you like.
- **Breakout**: you sit down, or don't; bread is passed to you and you pass it on; Toll gives you the switch: you light the Whole. The rings go dark round you, people feel their necks, somebody takes your hand, somebody runs into the dark. The yard falls apart while you run to your ship, and you choose whom you pull up. The flight as it is, and more of it.

## How it is judged
`tools/lived.js ID...` plays an event with five players: one who does what is meant, one who only stands, one who looks the other way, one who walks off, one who runs about and presses everything. For each: the picture was your own eyes in every frame, the longest time without your legs, that the story went on, no page errors. And `node tools/film.js` now always shows what the player sees: look at it, and ask only this: would I want to be there?

## Your own hands and body in a moment
- A bar, stick, rung or chain: `{ form: "grip", at, n, axis, rod, mid }`. `axis` is how the bar runs, `rod` how thick it is; `mid: true` if `at` is its middle. Then the fist really closes round it.
- The fingers (`along`) point away from you. If they point sideways the forearm comes in from the wrong side and covers the picture.
- What is held (`HANDS.hold`) is drawn among your hands: no wall or table hides it. Put it down where it was let go, never `hidden = true` while the player looks at it.
- A room with one lamp left: only lamps that are on count for slow computers (03-shaders). Look at it with `DRAW.level = 3` too.
- Look down at yourself in every pose (bed, seat, table): never into your own collar.
