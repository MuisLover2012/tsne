# The opening story, as the owner wants it (24 Dec). This is the one truth for everybody

> "The intro needs to make more sense: Hob offers you a job because he wants rent; why does the runner want you, what does Hob get (Hob gets your rent
> but also a hefty payment from the cloaked man). The cloaked man is sitting in the bar; when you talk to him he asks if Hob sent you, you have
> different dialogs, he requires you to get a gun before you head off. This kicks into a mini quest line where you need to get the gun from the
> pawnshop. If you ask around you can find out there is a gun in the pawnshop; quest markers shouldn't directly lead you to your point if you didn't
> get that information. Then you can either talk to him, haggle, but the gun will be too expensive unless you win the poker game. Blackmail him by
> finding out information by talking to people, or steal the gun by sneaking around him when he is in the back. Once you get the gun you can return,
> show it to the cloaked man, and he reveals he is going with you and carrying the package himself. This then launches into moving towards a runner's
> ship Hob secured for you, this is unbeknownst to you though, and the cloaked man goes aboard. You get ambushed and after a few ships' fight a large
> ship appears that blasts you down in one go, unavoidable; they enter, take the cloaked man, and you hide in the runner, launching into saving the
> ship and either going towards the cloaked man or not. The hatch should feel more like a space hatch, not just a hatch. These moments should feel
> cinematic and make sense, no just random oh hi let's go."
> "Add a part of the quest where you board the ship that the cloaked man got taken to in an attempt to save him."

| # | step | what happens | who builds it |
|---|---|---|---|
| 1 | Hob | You are weeks behind. Hob needs the rent AND he has been promised a hefty sum by a man in a cloak who needs a runner nobody would miss: no crew, no house, no questions. He says the first, and lets the second slip only if you press him (then you can ask for your share). | Story |
| 2 | The bar | The cloaked man sits in the corner of the Dry Cell. "Did Hob send you?" Several answers. He tests you. He won't go out into the lane with somebody unarmed: "Come back with a gun." He does not say where. | Story |
| 3 | Find a gun | Task line: "Find a gun". NO marker. Ask around (barkeeper, card players, lane guard, water keeper, traders): different people know different bits: the pawnshop has one; what it costs; when Tamo goes in the back; what Tamo has to hide. Each bit you learn is a line in the journal, and only then does a marker or an option appear. | Story + Heist |
| 4 | The gun | Pawnshop, Tamo. Price far above what you have (about 30 cells). Ways: win it at poker; haggle down with a trade or a debt; blackmail with what people told you; steal it while he is in the back; take it by force. Being caught: fine, holding cell, or a fight. | Heist, Crime, Poker |
| 5 | Show it | You lay the gun on his table. He says the thing: he is coming with you, and he carries the package himself. Why, he keeps for later. | Story |
| 6 | The walk and the ship | To the docks. A runner's ship is ready, papers and all. Neither of you arranged it; the dock hand says "it's paid for". (It was Hob: you may find out: his mark is in the cabin.) The cloaked man boards. A real airlock. | Story, Hatch |
| 7 | The lane | Quiet minute, talk, then small ships: a good fight. Then a shadow over the stars: a huge ship. One blow, no way out: your ship dies in one hit. | Fall |
| 8 | Boarded | Dark, smoke, cutting light at the hatch. The cloaked man pushes you into the runner's crawl space and shuts it. Through a slit you see them take him and the package. You can't stop it; you can choose small things (keep still, reach for the gun, what he gives you). | Fall |
| 9 | Adrift | Save the ship: machines, suit, spacewalk (js/39-adrift.js, content/wreck.js as they are). | Fall |
| 10 | The choice | After them, or home. | Fall |
| 11 | The big ship | You dock in its shadow and go in to get him out: sneak, fight, talk, trick. Several endings (he lives, he dies, he isn't who you thought, you take the package). | Boarding |
| 4b | Under the pawnshop | The gun has no hammer. The rest hangs in the Deep Pledge, forty years of pledges on a moving rail: with Tamo, or alone by the tin shutter; three others want the same thing. | js/72-pledge.js |
| 7b | The crossing | Days in the lane: a man behind the wall, a patrol, one mask for two, nights at the table with the cloaked man. | js/73-crossing.js, content/grand/watches.js, nights.js |
| 12 | Taken | After the big ship (or on the way home): a line out of the dark pulls you into the dead fleet. You wake on a table and Orsa Toll shuts a ring round your neck. | js/77-taken.js |
| 13 | The Gather | Her yard, her people, and the Whole, the ship she builds from pieces. Go too far or take too long and the ring counts. | js/78-gather.js, 79-collar.js, content/grand/folk.js |
| 14 | The Old Wind | A ship that still breathes, with people living in her. You take her valve, or a leaf of it, or stay your hand. | js/81-lung.js |
| 15 | Her list | Two dead ships of your own choice, Bett's tug, a hiding place in the wall. | js/80-quota.js |
| 16 | The Long Look | A watch ship whose lamp still looks for people. | js/82-eye.js |
| 17 | The last night | Supper, the Whole is lit, and four ways out of the ring; then the flight out through the dead. | js/83-breakout.js |

Rows 12 to 17 are sem's words of 24 Dec: "you end in there as a slave to a woman that is collecting ship parts who forces you to enter these dangerous wrecks by having this explosive collar around your neck". Who took the dead ships off the feed is never settled. Details: GRAND.md, GRAND-NOTES.md.

Names: the cloaked man has the name he has now in choices.js. Things now in the game that contradict this table are changed, not kept: the old "ways to get the
package" become ways to win his trust and to learn about him; the package stays with him. What meets you (`after.meets`, content/meets.js) now colours
step 7 and 8 (who stands behind the big ship, what they say), not whether it happens.
