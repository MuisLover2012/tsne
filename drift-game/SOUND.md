# Drift sound system: how places sound

Nothing is recorded or tuned per room. Every sound out in the world is put together from three things:

1. **What made it**: a recipe for the source, such as a rifle, a boot on grating or a round into wood.
2. **The place it's heard in**: worked out from what the walls are made of and how big the room is.
3. **Where it happened**: how far away it is, which side it's on, and whether it's behind a wall.

So a new area needs one line of level data. A new kind of floor or target needs one recipe, and it then works in every room.

## Adding an area

Areas live in the level file, under `acoustics.zones`:

```js
acoustics: {
  room: "hull",          // the default for the whole level
  floor: "metal",
  zones: [
    { name: "chapel", r: [x0, y0, x1, y1], surface: "concrete", height: 2, floor: "wood" },
    { name: "garden", r: [1, 22, 6, 30], room: "open", floor: "dirt" },
  ],
}
```

- **`room` or `surface`**: what the place is made of.
  - Named kinds: `hull`, `bay`, `insulated`, `warm`, `open` and `concrete`.
  - Raw surfaces: `metal`, `concrete`, `wood`, `soft` and `open`.
- **Size**: taken from the level's own rects automatically. A closet, a corridor and a hold of the same steel each sound different without anyone tuning them. A zone can override it with `size: [w, l]`.
- **`height`**: multiplies the ceiling. For example, `bay` is 3.5 times as tall, which gives it its long boom.
- **`floor`**: sets the footsteps. The options are `metal`, `grate`, `dirt`, `wood` and `mat`.
- **`wall`**: optional. It sets what a round into the wall sounds like. By default this comes from the surface.

## What the size and surface decide

The formula is real-room acoustics: a bigger room and harder walls give a longer ring. From that, each place gets:

- **The echo tail**: its length, how metallic it is, and how dull it gets.
- **Early reflections**: timed from its own walls and ceiling.
- **Slapback taps**: the far walls throwing a boot or a shot back, first after about `2 × distance / 343` seconds.
- **The room's tone**: wood is warm, padding soaks up the highs, and open ground has no low end building up.
- **How far sounds carry**: both to you and to a guard's ear.
- **For gunfire, the report ringing round the room**: the crack off the near walls, the boom slapping back off the far walls, and in steel the plates humming.

The deck's main steel hall is the calibration point. Its boots come back at 0.13, 0.26 and 0.39 s, which matches the tuned version.

## Adding a material

| To add | Where |
|---|---|
| A new kind of place | One line in `SURFACES` (absorb, ring, damp, eq, wall), and optionally a named kind in `KINDS` |
| A new floor | One footstep recipe in `SFX` plus an entry in `FLOORS` |
| A new thing to shoot | One recipe in `IMPACTS` plus a mapping in `IMPACT_OF`. Props get their material from `BREAK` in `13p-break.js` |

## Placed sounds

To place a sound in the world, call `sfx(name, volume, { pos: [x, y] })`. For a strike on something, call `impactAt(material, x, y, volume)`.

Either call gets the distance, the side it comes from, muffling behind walls (while the room's echo still comes round the corner) and the room's acoustics.

## Vacuum

On a spacewalk nothing travels through the air. You hear only your own gun and body through the suit, and hits on the hull within about 2.5 m as a dull knock through your boots.

All of this is in `js/02b-acoustics.js`.

## Voices: mumble speech (`js/02c-mumble.js`)

People talk in made-up babble, built from the line as it types out. Three rules carry it: the rhythm comes from the text
(one sound per vowel group, commas and full stops pause), a little imperfection in every sound (pitch, timing, loudness)
keeps it human, and the punctuation gives the tune.

- **A person's voice**: `voice` in the level data, a name in `VOICES` (mid, low, deep, high, woman, child, old,
  oldwoman, muffled, radio) or `{ of: name, f, tract, breath, wob, mouth, rate, accent }`. Left out, it's worked out from
  who they are: heavy, temper, rank, and their name (so no two troopers sound alike).
- **Tongues** (`ACCENTS`): `corp` (guards; clipped and flat, a question lifts then drops), `market` (sing-song, drawn
  out), `hull` (low, creaking). Each also swaps a few vowels for the station's own (ue, oe, ae).
- **Helmets**: a guard's voice comes through a gritty suit speaker that keys on with a click and drops off with a hiss.
- **Where it's heard**: live voices go through `liveVoice`, so they're placed, muffled by walls and ring in the room.
- **Not too much at once** (`VOICE_CAP` in 02b-acoustics): at most two voices are heard together, the second at half
  volume. Whoever is talking to you silences everyone else; a callout (once something's up) beats idle chatter, and
  nearer beats further. Voices are quiet further off and clearly louder only right by you (within about 3.5 cells); chatter carries about 10 cells, callouts about 12.
  Lines that aren't heard still show as text.
- **Hear it**: `node drift-game/tools/mumble.js` renders demo clips (or `--say "line" --voice deep --room bay`).
