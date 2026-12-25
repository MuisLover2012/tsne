# Space: how she flies, how she fights (one page)

You fly from the seat, in first person; that is the normal way. **V** (pad: press the right stick; touch: the small button at the top) takes your eye up through the roof to behind her, and back. It is kept
in the settings ("Flying"). All that moves and shoots is the same in both; the shots go to the ring of your sight in both. From outside she leans, her two drives swing, a dash rolls her once round (the cabin never does).

## What is written on the glass (js/31b-glass.js)
Light only, no signs but digits. Left: her hull in five pieces, the shield a ring round it. Right: how hot her drive runs (all you ask of her heats it) and metres a second. Top: the way you look, in degrees.
Middle: a level line. At a raider: how far, how much of it is left, how near it is to stagger. Round your sight twelve pieces: the red one is the side a shot comes from. Over the desk: who is round you, higher or lower.

## How she moves (metres, seconds; numbers from the first game, 17u-fly)
| | |
|---|---|
| any way you push (on, back, sideways, up, down) | 34 a second; she gets there in about 0.3 s, and glides about 0.7 s when you let go |
| boost | 56 a second, burns energy |
| dash | 52 a second for 0.44 s the way you push; for the first 0.34 s nothing hits you; costs a quarter of your energy |
| brake turn | she stops hard and swings round to the raider behind you (or right round) in half a second |
| turning | your eyes lead at once, the cabin swings after them, so she has weight but your aim does not wait |
| lean | a few degrees into a strafe, a little more in a dash; she rolls level again by herself. Never a full roll you did not ask for |
Energy: 100. It comes back when you stop spending. A shot that slips past close by gives some back.
**Not sick-making:** a steady frame and nose always in view, never more shake than a finger's width, no roll with the mouse, `Steady lights` also stops the shake.

## Hands
Keys: W A S D move, E and Q up and down, mouse turns, Space dash, Shift boost, C brake turn, X lock on, Tab next raider, Z and B roll, V from outside, left mouse cannon, right mouse heavy shot,
F get up. Pad: left stick move, right stick turn, A dash, B brake turn, L3 boost, R3 from outside, Y lock on, next, let go, LB and RB roll, RT cannon, LT heavy shot, d-pad up and down.
R (pad X, touch Catch) throws a volley back, once learned.
Touch: left thumb moves, right thumb turns, buttons for the rest, only those that do something now; while you hold a raider the left thumb's up and down are hers; the cannon fires by itself at what you are locked on to.
Your two hands stay on the stick and the lever, and move them.

## What a fight is
Raiders hold 60 to 90 m off and circle. They fire **patterns**: slow, bright, each with its own colour, always with a way through.
A light one comes quickly (a fan). A heavy one is announced: the ship glows in that colour and hums for about 0.8 s, fires, and then is **open**: slow, silent, takes half
again as much. So: read it, slip through it, hit back. Hits close together stagger a raider: it tumbles and cannot shoot. A shot that is on its way to hit you turns white.

**The first fight builds** (`SPFIGHTS.first`): `scout` alone, one light fan and one ring; then `hook` and `kite` together (one winds up its heavy pattern while the other drives you, never two at once);
then `lance`, one strong pilot (hull 760): it opens by sowing purple lights across your way that hang, wake and come one after another, later two yellow wheels turning against each other.
**Close passes pay:** eight shots that just miss load a free heavy shot: at once, 2.6 times as strong, always staggers. Beads round the sight count them.
**Fair:** a raider you cannot see does not shoot, nor one closer than 20 m or behind a wreck; a shot from outside your view passes by.
**Lost?** You go on from the raiders who got you, whole again; the ones before stay beaten (`spFightAgain(wave)`; in the story losing is no end). The first raider's line also
says what your hands can do, once each time you play (`helmHands`).
Measured by `tools/flight.js` (10 fights each): who dodges well wins 10 of 10 with 5 plates; the two middling pilots win about half, mostly with 1 to 3 plates; who flies straight always loses.

## What a hit does (no bars on the glass)
One shield charge (back after 30 s without a hit; nothing hits you for 0.8 s after a hit): a blue ripple over the glass. Then the hull, five plates, one a hit:
1 sparks from the left desk, a crack in the corner of the glass; 2 the right screen dies, a roof plate drops on its hinge; 3 steam, a second crack, the red lamp turns on;
4 the cabin lamp goes out: only the red lamp and the light from outside; 5 she is lost. Five lamps on the desk show the plates, a bar beside them the energy.
The damage stays when the fight is over. You mend it by hand (not made yet).

## Leaving the docks (js/34-depart.js, place `lane`)
Walk aboard, the hatch waits for your companion, shuts, and the place is changed behind it. Sit: storm plates go up, the bay door opens, the clamps let go (6 s). W flies her out; Shift, or 9 s of waiting, runs her
2.4 km down the lane, and the first raider comes. No cut, no picture you do not control.

## What you learn, and in what order
1. Fly to the wreck: move, turn. 2. The first raider's fan: strafe. 3. Its ring: dash. 4. The second raider behind you: brake turn. 5. The open moment: heavy shot.
**Learned already** (Skills, Pilot; js/32-pilot.js; close passes earn the points): Last instant (a dash in the last moment slows the world to 0.22, not you), Give it back (catch a volley in a net, throw it at
what you look at), Slingshot (boost close past a wreck: flung off at 109 m a second).
**Later, new things to do, never "+10%"**: slip (a dash through a shot fills your energy), a second dash in a row, slow time inside a dash, a hook to throw a raider into a wreck, going dark (drive off,
drift behind a hull, they lose you), a stolen pattern fired back. Weak at first: one raider is a fight. At the end: a whole wing is a dance.

## Later results of what you do
Let one flee and it tells the others; they come sooner and know your ship. Spare one that is broken and it may pay you back.
