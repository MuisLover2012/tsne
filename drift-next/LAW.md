# The law, and what they say of you (js/41-law.js, content/cell.js, js/26-minds.js)
No good or evil. The world knows what somebody saw, what can be worked out, and who told whom.

**1. A deed.** Trespass, a pocket, theft, a threat, assault, killing, a guard's coat, stolen or forbidden things, breaking out. If nobody saw it, nothing happens yet.
Who saw it thinks it over (their temper, who it was done to, how they feel about you). Some keep quiet, some tell a friend, one walks off to a guard. **That one can be stopped**: pay, talk, scare, or stand in the way.
What you took is missed later: the owner counts, and thinks of who was near. Go to them with it in your pocket and they know it.

**2. Being looked for** has four steps, never shown as a bar. *Nobody. They look twice* (guards turn, one walks behind you for a bit). *They come for you* (your face, drawn, on a wall; a shutter comes down; they walk up and stop you). *They strike first* (you put a guard down).
It goes by: time (slowly), paying, another coat (only from a few steps off), a favour, tearing the drawing down unseen, or **somebody else taking the blame**. That one is then gone from his place, and sits in the cell beside yours.

**3. A guard stops you.** Pay (price by deed), talk (his temper; what you know; where you come from), a bribe, give it back, name another, a friend's word, the cloaked man's purse once, go along, run, or hit him.
Running: they are nearly as fast as you. You are gone when you stand in steam, among people, with another coat, or ducked beside somebody who likes you. Fighting: two of them, trained. Early on you lose. Losing is the cell, not the end.

Told of a deed, they walk to where it happened (run, when they know it was bad: `LAW.hunt`), look round there one each way, search a few spots, and only then give up. Run from them and they run too, a little faster than you: for a moment they still hear where you went, then they run to where they last had you and search round there for some 13 s (`lawGuardTick`, mode `run`). A door does not shake them off: in the next place they come in 4 s later. Steal or hurt somebody in sight, and the bravest within 7 m comes at you while the loudest calls the guards (`folkWitness`, js/69d). A shout is enough when they stand within 15 m. Are you upstairs, they wait below for a good while.

**4. The holding cell**, beside the Well. Three cages, a lamp that fails, your things in a locker where you can see them. Ways out, and what comes of each:
| way | how | later |
|---|---|---|
| served | lie down; nights go by | all forgotten, but the world moved on: rent, a job, somebody who waited |
| paid | the turnkey opens | nothing. It cost you |
| friend | send word to one you helped | you owe them; the Row or the Well talks well of you |
| pick | a pin, while he looks away | you are looked for |
| grate | pull while the pipe knocks; crawl; your things from behind the locker | he thinks you are still in there, for a while |
| trick | play sick, shut him in | he never opens that door again, and tells everybody |
| deal | give a name | that one is gone, and people know who said it |
Every way leads out to the Well with the story going on. The cloaked man has heard, and says so.

**5. Standing** with the Row, the Well, the dockers, the lane guards, the card table, the choir. Worked out from what they know and feel.
| group | when you are in with them | when you are not |
|---|---|---|
| Row | they call out when guards come; they hide you | they tell at once; nobody warns you |
| Well | goods cost less; they hide you | goods cost more; they run to the guards |
| dockers | they swear you were on shift with them; one brings you out of the cell | they say where you went |
| lane guards | first time a warning; the fine is less | the fine is more; no talking |
| card table | Kesh pays your fine once (and you owe him) | Kesh sells where you are: guards come sooner |
| choir | the guards' wives sing there: a guard lets a small thing go; a hand through the bars | that is gone |
The page "Word" in the menu says all this in plain words.

**6. Kindness** is a deed like any other: seen, told on, kept. Help, a gift, a debt paid, keeping quiet. It is what opens the cell from outside.

**7. Weapons.** One in your hand where a guard sees it: a word first ("Put that away"), and if you don't, he stops you ("what you carry"). Tools (Iron, Breaker) are no trouble. Forbidden: Lob, Gyre, Arc, Limpet:
guards keep them for good when they stop you for it or lock you up. The rest lies in your locker. If the law takes the story's gun before you showed it, Tamo has it for sale again.
**8. Prices.** What a keeper feels and what the Well says of you count once: the stronger of two that point the same way. A wanted face costs extra only as long as you are wanted. Nobody buys for more than six tenths of what they ask.

**8. In front of people** (js/69b-town.js; `tools/law.js --only town`). Point a weapon at somebody in town (F, within 5 m) and it is a threat: by their nerve they stand, put their hands up, step back or run, and tell a guard once it is off them. Those near stop talking and look, step back or run after something bad; Runa drops her shutter.
You bump into somebody or stare at them: they look round and say so, and remember it. Their first words fit what they know of you; story talks go on after that word. A line of a loop is heard twice, then rests 100 s and longer.
Sava and Ulm leave their stall now and then for an errand (`TOWN_ERRANDS` in content/well-life.js): then nobody watches what lies on it.
Only a loop ever waits for this (`townHold`), never a scene of the story, and everybody goes back to their spot.

**A gun among people** (`js/69d-folk.js`): firing one costs 4 cells and 1.3 of the mark, hitting somebody 14 and 3.2, and the guards come to look. A guard who is shot at
fights at once. Lose, to him or to somebody who hits back, and you wake in the cell.

**The sign, counters, fists** (`js/69e-seen.js`; `tools/law.js --only town`). At the top of the picture an eye says whether you are crouched and who sees you (`signNow`): in Tamo's store it fills as they notice you, at a thing of somebody else's it says whether they see your hands, and it is red when guards or people are after you. Stand close behind Tamo, Veya or the bar's keeper (`COUNTERS`) and they say so; after 5 s it is trespass and they shout for the guards. Take something in sight and somebody says so; reach for it twice in front of the owner and it is theft. F at somebody with empty hands threatens them (`fistThreat`): the timid hand over 1 to 3 cells, once; the others shout, run or fight. Tamo has it as an answer in his talk.
