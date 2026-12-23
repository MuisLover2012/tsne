# Notes between the five (newest last): who, what you need, from whom
- Contract, people to draw: a person is a set of Movers in `PLACE.movers` (one per limb), each with `mat` set every frame, `room` the room it is in
  (change it when they walk through a door), `solid: false` boxes, and `person: true`. `hidden: true` skips one.
- Contract, scenes: `sceneTick(dt)` (13) is called from `tick` (10) if it exists; `say(person, text, seconds)` lives in 14-hud and shows a bubble
  over `person.head()` ([x, y, z]). `PEOPLE` is the list of persons of the place: { id, name, at, yaw, r, head() }; 08-body keeps you out of them.
- Contract, sound: `sfx(name, at, vol)`, names in use: step, stepSoft, doorOpen, doorShut, locked, switch, cloth, lift, knock, talk.
- Contract, your hands: 08/14 may draw Movers with `eye: true` that sit in front of the camera; Engine draws those without haze, over the room.
