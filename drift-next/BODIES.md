# Bodies: how anybody in this game moves, sits, holds and is checked

Read this before you add a pose, a seat, a hold, a scene with people, or a way for the player to be held.
**It is not finished until `tools/rig.js` says nothing about it and you looked at it from two sides.**

## One system, four doors
You never place an arm, a leg or a neck. You say what a body wants, and the same code bends it for everybody.

| who | you say | where |
|---|---|---|
| other people | an act in their scene: `["touch", arm, spot, normal, ...]`, `["hold", ...]`, `["lap", arm]`, `["rest", arm]`, `["sit", seat]`, `["walk", ...]` | the scene's data (13-scenes) |
| your hands | `handTouch(s, goal)` with a form, or a carved hand (`carved: "name"`) for what you look at for long | 08b-hands |
| your body, when a thing holds you (a seat, a harness, no weight) | a function in `SELF_HOLDERS`: `{ yaw, hip, feet, knee, spread }` | 08c-self |
| you from outside | nothing: it follows your body and hands | 37-view |

## What the system does by itself (so do not repeat it)
- **Joints stay together, bones keep their length.** A foot or hand that is asked too far away comes as near as it reaches.
- **Everybody has a neck** (`nape`, 0.036 unless the look says so): a part of its own from the collar into the skull.
- **Arms hang beside the body as it was built.** `bodyWide` measures hips, legs and thighs with their clothes on. A new coat needs nothing.
- **A hand in a lap lies on the thigh**, on the knee when someone sits on the ground; the elbow comes up out of hip and leg.
- **A wrist bends 92 degrees at most** (yours 29 at ease): then the hand gives way, or the elbow.
- **What is a little too far is reached by bending to it**, up to 24 degrees. What is still too far when they turn to you is let go.
- **On the ground a hand lies on the ground**, and someone put on another floor takes their feet along.

- **On stairs your body is one thing and its feet are another** (08e). `BODY.y` is the step your body stands on and changes at once: draw nothing at it.
  Hips, eyes and the camera go by `BODY.see.base` (the slope of the steps), a foot by the step it came down on (`treadAt`, `treadStand`, `treadFoot`).
  Nothing to do for new stairs: solid boxes of at most 32 cm a step are stairs, for you. Other people need `PLACE.ground` and `p.stairs`.

## What you still have to do
- **Stand near enough.** Shoulder to thing at most 60 cm, table edge about 20 cm before the belly. Out of reach: move the person, not the hand.
- **Seats**: `h` is the top of the cushion. Sit at its front half: from `x, z` the calves have to clear the edge (about 34 cm ahead).
  A seat too high for feet on the floor (over 0.6): sit on the edge. Two people knee to knee: `feet: 0.075` in the seat keeps their legs narrow.
- **No body inside a post, a bench or a table**, also not where somebody walks to.
- **Time**: a touch 0.5 to 0.9 s, a put-down about 1 s, a hand-over 1.5 to 2 s. Nothing jumps: a body goes on from where it was.
- Sitting people turn their head, not their chair.

## The check
`NODE_PATH=$(npm root -g) node tools/rig.js [--only bar,talk:well,you,grand:eye] [--secs 12] [--pics DIR]`
It opens every place, talks with everybody, opens every chapter of the big quests, and does all that you do yourself, seen from inside and outside.
It measures the bodies as they are drawn:

| what | at most |
|---|---|
| a gap between two parts that belong together | 1.2 cm |
| a limb in the room, in the body itself or in somebody else | 4.8 cm (crossed arms 6) |
| a hand off what it holds | 3 cm |
| a wrist, a neck | 94, 62 degrees |
| a foot, elbow or head from one frame to the next | 20 cm (a hand 28: a hammer blow) |
| you on stairs: eyes 12, hips 13, the camera 25; a foot that stands leaves its step | 3 cm |

`--pics` gives a sheet with a picture of each fault. What was looked at and left is in `tools/rig-known.json`, with the reason.
A new thing that you do with your body: a row in `DO` (tools/rig-page.js). A new kind of stairs: a row in `STAIRS` there (`--only stairs`: five flights, down and up, at a walk, running and low, from inside and outside). A new place or chapter is taken along by itself.
Hands close by: `tools/hands.js`. Feet that slide: `tools/walk.js`, `tools/people.js check`.
