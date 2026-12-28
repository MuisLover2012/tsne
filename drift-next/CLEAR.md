# Clear: the opening made understandable (26 Dec). This goes over STORY.md, GRAND.md and LIVED.md wherever they differ

sem played it and said: the graphics, the mood, the places and the long silent drift are great. But the talk, the animations and the set pieces
"feel very thrown together": nobody says who they are or what they want, too many answers, jargon, riddles, events without a cause, glitchy
animations, places where you get stuck.

> "Hob is a good acquaintance, he used to be a runner, now he's a landlord on an almost dead runners' ship. You don't wake up: you are standing in the
> bathroom making your character, when you finish you hear Hob knocking. The masked man is one of the scientists in the project who developed the AI,
> they all perished, and the cloaked man is trying to get this AI into what he thinks are useful hands. So he ends up on this ship looking for an
> unconnected runner that can get him from A to B in his own ship, without any trackers or alliances that he knows of."
> "The pawn shop needs to become a much bigger enterprise, it needs to be a source of trade on the ship, it's too small right now. The ways of getting the
> gun need to be more clear for the player to understand. Right now I just press X a few times to punch him and this glitchy animation of him sitting down
> plays. Cut it down to something simple. 3 choices: yes. Keep the pace slow. Fix all these glitchy animations and create a human-focused way of gameplay
> where events make sense in a game designer way."

## The rules (a scene that breaks one is rewritten or cut)
**Talk.** 1. A new person's first lines say who they are, what they want from you, what you get. 2. **At most three answers plus one way to leave.** A background's answer
REPLACES a normal one. 3. Every answer does something different; same result = cut one. 4. Nobody mentions what the player has not just seen or heard (no pockets, hair, hands).
5. At most two lines before you can answer, about 12 words a line, plain words. Mood comes from silence and from what people do. 6. No jargon unexplained: "cells" are money (say so once,
naturally), "coats" are "guards", "the lane" is "the route between ships" the first time. 7. One voice at a time: background chatter is silent while a story person talks or is about to.
**Big moments.** 8. Something causes it; you can say "this happened because". 9. The player knows the goal before it starts and sees when it is over. 10. Danger is real: whoever hunts you looks for you, sees you, acts.
11. One new thing at a time.
**Never stuck.** 12. The task line is never empty. 13. A key that does nothing says why. 14. You can always get up and walk off, and the screen shows how. 15. After about 10 s of nothing, a light, a person or a hint points the way.
**Bodies.** 16. No pops, slides, limbs through things, people sitting on air, snapping turns. Every scene is looked at frame by frame. An animation that can't be made right is cut or made simpler. 17. The pace is slow; quiet is allowed. Short is better than clever.
The test after each scene: who was that, what do they want, what do I do now?
LIVED.md's main rule stays: no cutscenes, your own eyes, your own legs. World: no planets, sky, aliens, magic, real places, made-up writing. No dashes in spoken lines.

## The story now
| # | scene | what happens | the player understands |
|---|---|---|---|
| 0 | The opening film (sem, 27 Dec; the one film there is) | `js/36d-opening.js`, `js/36e-opening-ships.js`. After Start: the whole fleet from very far, past **the Concord** (`concordSteps` in content/ship.js) and ships of eight kinds (`content/fleet-ships.js`), a long way out into the dark, a ship goes dark, the Holdfast with the Concord small behind it, three days off, in by a window of the runners' deck, down the row to your door. Eight short lines. One key skips it. | where I am, how people live here, that the rent is due |
| 1 | The mirror | You stand in your washroom making your character. When you are done you are standing there, dressed or with the clothes within reach. A quiet moment. Hob knocks. **No waking up in bed.** | I live here |
| 2 | Hob | **Who you are and what your trouble is.** Five cells of rent: heat, air, light. The lights go down before you can answer; "If nobody pays, that's what we all get." You have your own ship and carry things for people, so he found you work: a man who came aboard yesterday, pays well, risky. "Wait for him down at the bar." Yes is always answer 1. | my trouble, my ship, a job, where to wait |
| 2b | Each talk explains one part (sem, 27 Dec) | Hob: you and the rent. Brakka: what this place is, and who to watch out for. The man: the job, the reward (three years of rent), the risk. Tamo: how you get things here (pay, press, or go down unseen). What you must know stands in their own lines, curiosity in the questions; every answer keeps a result of its own. | |
| 3 | The bar | **He isn't there yet.** Sit down at his table or play cards; after about 20 s in the chair, in the third hand, or after 70 s on your feet he walks in with his case (`barWait`, content/bar-life.js). He says little: he must get somewhere, quietly, with this case; 200 cells on arrival. You can ask for details; he won't say what is in the case or who is after him. **Nobody tells the player that he is a scientist or that the case holds a thinking machine before the big ship** (sem, 27 Dec), and the case never wakes by itself (night job "hums" is off). You may say no: then you are broke and stuck here until you come back. He needs a gun. | a big reward, a risk, a closed case, next step |
| 4 | Tamo's Exchange | One big shop, THE place where the ship trades: the low side with coats and tools, the high hall with the counters, **Tamo in the middle**, and behind him a **round stair** down to the store. His people carry things up and down it all day. | everybody trades here; my gun is in there |
| 5 | The puzzle (sem, 27 Dec) | The gun costs 30 cells and you are broke. **Pay** (win at cards, sell things), **press him** (he has another woman, Veya, who writes him letters; his wife Sunna works in the same hall; a letter is in a red coat down in the store) or **steal it** from the locker down there. Who pays or presses gets it at the counter: Duna brings it up. | what it costs, three ways, all my own |
| 6 | Getting down, and being seen | Tamo watches the gate to the stair. An **apron and a box** (nobody looks twice from afar), **Bodo and the scale** (Tamo leaves his counter), or hidden **in the big crate**, carried down by Dag and Kest. Down there: coats hide you, faces are seen up close. Who sees you does what fits them: Ilo freezes, Grell wants five cells, Duna runs to Tamo, Tamsin shouts. Then the guards come down the stair and you get out or hide. Unseen, nobody remembers; caught, his price goes up. **No collapse, no robbers, no chain to climb, no mirror.** | a plan, a risk, my own fault |
| 7 | Sethe | A guard who was thrown out for losing this very gun. She stands outside with her two friends and tells how his people work (the apron, the scale, who to fear). She does not break in. | a hint, a person |
| 8 | Back | He sees the gun. He comes along with the case. You walk to the docks, to **your own old ship**. | the plan |
| 9 | The drift | Long, quiet, awkward, mundane. She flies herself. The soup: cut, stir, share, eat. | just us, and nothing out there |
| 10 | on | the fight, the boarding, adrift and all chapters after stay as they are, but the man is a scientist everywhere, never a politician | |

Facts that change everywhere: the man was a **scientist**, not somebody people voted for (no votes, laws, signed papers, "forty people in a room"). The ship is **yours**, not one Hob or a stranger paid for. Hob may get a finder's fee and says so when asked.

## Who does what: five, each in a worktree of their own
Only touch your own files. Need something elsewhere: make the smallest possible edit there and list it in your report.
| who | files | job |
|---|---|---|
| **1 Start** | `js/36-who.js`, `js/15-quest.js`, section 1 (Hob) of `content/choices.js`, `content/berth-row.js`, `content/berth-row-life.js`, `content/backgrounds.js`, `js/90-preview.js`; and the drift: `content/grand/nights.js`, `content/grand/watches.js`, `js/73-crossing.js` | scenes 1, 2 and 9. The soup down to four clear steps; the man's lines there as a scientist |
| **2 The man** | `content/choices.js` from section 2 on, `content/bar.js`, `content/bar-life.js`, `content/docks.js`, `js/33-mate.js`, `js/34-depart.js`, `js/35-with.js`, `js/39b-fall.js`, the hood's parts of `content/story.js` (journal, laying down the gun), and his words in `js/44-boarding.js`, `js/74-77`, `content/grand/folk.js`, `content/meets.js`, `content/bigship.js` | scenes 3, 8, 10; the walk, the guards at the docks' door (three answers), your own ship |
| **3 The Exchange** | `content/well.js`, `content/well-shops.js`, `content/well-life.js`, `js/40-trade.js` + its css, new `content/grand/exchange.js` | scene 4: the place, its people and their trade; trading with three buttons: pay, offer less, use something |
| **4 The gun** | `content/heist.js`, `content/grand/tamo.js`, the asking-around parts of `content/story.js` | scenes 5 and 6: Tamo, the ways to the gun, who to ask (Brakka: where; Kesh: cards; Hale: the letters; Sethe: the way in) |
| **5 Below** | `content/grand/store.js`, `content/grand/crate-ride.js` | the store, the round stair, the ride in the crate (the Deep Pledge is gone) |

**Fixed between you.** `PAWN.hatch`, `PAWN.cage`: where Tamo's counter is. `gunGot(how)` with how = `"bought" | "secret" | "stolen"` ends the gun's part.
The gun counts as on its way in `gunTask()` (4). Knowing it: `storyKnow("pawn", who)`, `"secret"`, `"back"`, `"poker"` stay the keys.
Old saves must open: a step or fact that is gone maps to the nearest one that exists.

## How we work
- `export NODE_PATH=$(npm root -g)`. Look with `tools/film.js` (sheets of pictures), `tools/shot.js`; play with `tools/lived.js` (write or update your rows). Never read whole files: grep, then `sed -n`. Notes per area: GRAND-NOTES.md, NOTES-*.md (grep your names).
- Four processor cores for all five: one browser at a time each, nothing over about two minutes.
- Update the tools and tests your change breaks (`tools/choices.js`, `heist.js`, `grand-*.js`, your part of `journey-ways.js`), don't switch checks off.
- Commit on your own branch in small steps, end commit messages with the two attribution lines you were given. Don't push, don't publish, don't start agents of your own.
- Finish with a report of at most 40 lines: what the player now goes through, what you cut, what you touched outside your files, what you saw with your own eyes and what is still not good, and three or four picture paths.

## Played by strangers (27 Dec): what 14 simulated players who knew nothing ran into, and the rules that came out of it
Tool: `tools/blind.js` (a player who sees only the screen). Asked by sem for the big ship only, up to your own ship at the docks.
- **The way to a place is shown door by door.** A place gives `toward(at)`: the mark stands on the next door, never behind a wall. The mark waits 5 s when there is something new to do, not when only the words of the task change (`hudTodo`).
- **Between two places the door ahead opens by itself** (`lockWalk`, `js/17-world.js`), and so do the big doors of the bar's passage from the inside. In a room that small you only see wall.
- **The mark follows what you can do**: too dear for you and no other way known, it points at Hale; behind Tamo's counter at the low gate, till he sends you off (`gunWay`, `content/story.js`).
- **Who stands behind a counter is more than a face** (`tall` on a use, `js/09-use.js`): looking at their chest is looking at them, not at the goods before them.
- **What is shut says so on the screen too**, not only from a mouth behind you (the gate of the round stair).
- A first pop-up about skills waits until you have something to do with it. A sign is a picture (the lit glass), since nobody can read made-up writing.
