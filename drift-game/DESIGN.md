# Drift: game and quest design

Written for sem. Plain English on purpose. The lore source is sem's world bible; this file is about how we turn it into play.

## 1. Where this comes from, and how to use it

Two research notes sit in `design-research/`: one on Cyberpunk 2077 (its quests, choices and its mistakes), one on Bethesda's games (Skyrim, Fallout, Oblivion, Starfield) with Fallout: New Vegas as the benchmark for quest and faction design. This file takes their lessons and turns them into rules for Drift, our stealth-action RPG about a courier in a drifting fleet.

How to use it:
- Writing a quest: read section 3 (the rules), fill in the template in section 4, run the checklist at its end.
- Planning content: read section 2 (pillars) and section 6 (the main story shape) first.
- Unsure whether to copy something from another game: section 7 lists what not to copy.
- Section 5 has worked examples: three reviews of quests that exist, and five new pitches.

Every rule says what it is, where it comes from, and what it means here. Rules are meant to be broken on purpose, not by accident.

Sources: `design-research/cyberpunk.md` and `design-research/bethesda.md`. Claims in them marked as game knowledge were not checked against a source.

Two lore reminders that bind everything below. **There are no planets.** Nothing below us, nothing to land on. Space holds other ships, the fleet's lights and the Long Dark, so "go somewhere new" always means a wreck, a ship or a hull. And the voice stays quiet, tired and practical: short sentences, dry jokes, old patched tech, no real-world styling.

## 2. Design pillars

**1. Energy is the moral currency.**
Every ship has a fixed energy budget. If one place gets more, another gets less: air, water, heat. So a good Drift choice is never "good or evil"; it is "whose air". Lesson: Cyberpunk's best quests turn a simple job into a moral weight, and New Vegas ties its factions to who gets a scarce thing. In Drift the scarce thing is power. When a quest hands someone a favour, show who pays for it, and show it late.

**2. The courier who learns the elite is lying.**
You start as a courier for the powerful. You think you are on the side of the good. Over the game that gets more complicated (the world bible says exactly this). Lesson: "start simple, then complicate" works at the scale of one quest and at the scale of the whole game. The first hours should look like honest delivery work. The twists should come from errands, not from lectures.

**3. Every place has more than one way in.**
Talk, stealth, a disguise, force, a maintenance duct, or round the outside on a spacewalk. Lesson: Cyberpunk and New Vegas both let the build change how a mission plays. Drift already has stealth, uniforms, takedowns, spacewalks, boarding and five stats; levels and quests should use all of them, not one.

**4. Wrecks are the dungeons, and they tell their own stories.**
Dead ships drift beside the living fleet. A wreck is a place where something happened, and you read it in rooms, logs and bodies. Lesson: Bethesda's hand-placed small stories and loop-shaped dungeons. In Drift the loop ends back at your runner, and there are never procedural empty hulks.

**5. People first, then plot.**
A quest is about one person, and the person remembers what you did. Lesson: Cyberpunk's Judy and Panam, New Vegas's faction slides. The endings of the main story should be shaped by the people you helped, harmed or ignored in side work.

**6. A few big choices, honoured fully.**
Many small answers change tone. A few real choices change content, and we warn you before one locks a door. Lesson: Firestarter in Phantom Liberty (one choice, two quest lines), and the complaint that small choices often did nothing.

## 3. Quest design rules

Each rule: the rule, where it comes from, how it works here.

**1. Four tiers, with a budget, so the cheap tier never buries the good one.**
The tiers: *main jobs*, *side jobs*, *small work*, *overheard and found stories*.
- Main job: hand-built, many scenes, big branches. Aim for a handful in the whole game.
- Side job: one person, a twist, three or more approaches, two to four endings. Several times more of these than main jobs.
- Small work: one errand, one clear choice, five minutes. Hand-made, never templated. No more than one small job for each side job.
- Overheard and found: no quest at all, just a note, a log, a scene or a line of talk. Cheap, and this is where most places get their life.
- from: Cyberpunk's gigs, hustles and hand-built side jobs; the "map full of icons" complaint.
- in Drift: a hub place (the Well, a ship dock) gets about one side job, two small works and many overheard scenes. If the small works start to outnumber the side jobs, cut them.

**2. Start simple, then complicate.**
Give the job a plain name and a plain reason. Bring the twist in the middle, not in the pitch.
- from: Cyberpunk's "Sinnerman"; The Witcher's "it can never be that simple".
- in Drift: "Carry this to the crank hall" becomes "the crank hall is slowing the wheel on purpose". The title in the log never gives the twist away.

**3. A quest is about a person.**
The goal is a way to get to know someone, and the ending depends on how you treated them.
- from: Judy, Panam, River in Cyberpunk; Dream On.
- in Drift: name the person first, the object second. "Orrin's thirty" does this already.

**4. Several approaches, and each one feels different.**
At least three of: talk, stealth, disguise, force, tech or maintenance access, spacewalk round the outside. The approach changes what you see, not only whether you win.
- from: Cyberpunk infiltrations (stealth, hacking, body, talk); New Vegas "Flags of Our Foul-Ups".
- in Drift: a crew door is guarded (stealth or takedown), or you wear the uniform from a body (disguise, `13m-disguise`), or you cycle the lock from a hull walk (`17-eva`), or you talk your way in with Nerve. Guards that see a face behind a uniform question you when you linger, so the disguise route has its own tension.

**5. Stat checks in talk, using the five stats, and show what is missing.**
A line appears when you have the stat (Body, Endurance, Reflex, Nerve, Focus). Show a greyed line with what it would need, so players learn the game notices.
- from: Cyberpunk's gated lines; New Vegas checks front-loaded in Goodsprings; the "karma police" who make sure every skill has uses.
- in Drift: Nerve for bargaining and bluffing, Focus for reading a log or spotting a lie, Body to shove or carry, Reflex to catch a thing in the air, Endurance to outwait a long shift. Every stat should open a line in every side job where it fits, or at least in most. Check how often each stat is used across the game, as Obsidian did.

**6. Deliver consequences late.**
A message on the runner's screen, a person you meet again, the Well changing (a lit stall goes dark, a queue gets longer).
- from: Cyberpunk's calls and texts; New Vegas's ending slides.
- in Drift: `questSet(id, 0, out)` already shows the outcome at once in a toast. Add a second, later delivery: a flag that a chat or a life scene reads (`questOf(id).out`), and a runner-screen line a shift or a level later. Never explain the cost at the moment of the choice.

**7. A few big branches, not many fake ones.**
Most answers change a line of talk. A few change which scenes you see next. Keep a real branch rare, and make sure it is paid for in content.
- from: Firestarter in Phantom Liberty; Kotaku on how much story a replay shows.
- in Drift: a side job gets two or three real endings. If two endings only differ in the toast, merge them. Chats are cheap, so reaction lines (what people say after) are the place to be generous.

**8. Warn before a choice that locks content.**
If a choice shuts a person, a place or a quest for good, say so before it, in the person's own voice.
- from: the Phantom Liberty lock-out.
- in Drift: "If I do this, the Guard won't hold the door for you again" reads as lore and as a warning. You can always walk away from a talk.

**9. Factions cost something. No join-everything.**
You can help many people, but you cannot be a friend to both sides of a fight. Taking a faction's gift closes another faction's door.
- from: New Vegas's reputation; Skyrim becoming leader of every guild.
- in Drift: the elite and the poor ships want opposite things. A side job that earns the elite's pass should cost standing with the poor decks, and the other way round. Keep it to two or three real factions at a time.

**10. Found stories everywhere.**
Notes, logs, a bedroll with a note, two bodies and what they were doing. The player puts it together.
- from: Fallout terminals and vault logs; Cyberpunk shards.
- in Drift: wrecks, berths and docks get hand-placed scenes. We have life scenes, overheard talk (`content/life/*-talk.js`), loot and chests for the objects. A found log can also start a side job.

**11. Wrecks and graveyards are loops.**
Enter one way, open a shortcut at the end that leads back toward your runner. Place one hand-made reward and one story per wreck.
- from: Skyrim's modular dungeons that end near the entrance; Starfield's empty prefab sites (the failure).
- in Drift: a wreck is a boarding (`17e-board`) or a dock (`17m-dock`) with a hull-walk exit. The loop can be: in through a breach, out through the lock to the hull, round the outside, back to the runner.

**12. Small is fine if the choice is clear.**
A quest does not need a big map. A single dilemma with a visible result can be a whole quest.
- from: the New Vegas psycho-soldier quest that got its own ending slide.
- in Drift: Pim's two bowls is the right size. Make a "small work" one scene, one dilemma, one aftermath.

**13. Radiant or repeatable work is filler, and it ends.**
Never the main way to earn. Always with a finite last job, and a different person asking each time.
- from: Preston Garvey's endless settlement calls; the Dark Brotherhood statue.
- in Drift: if we ever add delivery runs, give them a list (nine notices, then done) and rotate who asks. No job that returns forever.

**14. Pick one opening promise, and keep it.**
If the game tells the player a thing matters, it must change more than a few lines.
- from: Cyberpunk's life paths.
- in Drift: the character background (PLAN step 2, still open) must change which doors open, or we should not offer it.

**15. Let the world react, not only the quest.**
Quest content is only part of this. Guards, crowds and the long alert (`13n-alert`) react to what you do; quests should lean on them.
- from: Cyberpunk 2.0 police; Radiant AI schedules in Skyrim.
- in Drift: if you kill a guard in a side job, the day-long alert and the bagged body are part of the consequence. Do not hide that in a flag.

**16. The map has few markers.**
The compass shows the current step, not every opportunity. Side jobs start in talk; small work and found stories are found, not listed.
- from: the icon-clutter criticism of Cyberpunk.
- in Drift: `questLog()` already shows only started quests. Keep it that way. No "?" over every head.

**17. Reject most ideas.**
Pitch each quest to sem first as three lines: the person, the twist, the choice. If any of the three is missing, it is not ready.
- from: CDPR rejecting over 90 percent of pitches.
- in Drift: section 4's template is the pitch format.

## 4. Quest template

Fill every field before writing code. The right-hand note says where it lands in what exists.

| Field | What to write | Where it goes now |
|---|---|---|
| **Name and tier** | Plain name; main, side, small or found | `addQuest({ id, n })` |
| **Who** | The one person it is about; two lines on how they talk | `addChat("id", () => ...)`, a life scene or person in `content/life/*.js` |
| **What they want** | The plain request, one sentence | the quest's `d` and the first chat |
| **The twist** | What is really going on, and the moment it shows | a later chat state (`questOf(id).at`) or a found object |
| **Approaches** | At least three, from: talk, stealth, disguise, force, tech/maintenance, spacewalk | level layout, doors, uniforms, an `addChat` option for talk |
| **Stat checks** | Which of Body, Endurance, Reflex, Nerve, Focus open a line, and what each gives | an option added to the chat's `opts` only when the stat is high enough (a small helper to read a stat at talk time is not written yet; see the open items) |
| **Steps** | The compass trail, 2 to 5 steps | `steps: [[text, () => lifeSpot(...)]]` |
| **Endings** | Two to four outcomes, each with its own toast line | `outs: { id: line }`, ended with `questSet(id, 0, out)` |
| **Costs** | Cells, standing, a door shut | `questCells(n, why)`; a stored outcome other chats read |
| **Late consequences** | One thing that shows up later, with where and when | a chat or life scene that reads `questOf(id).out`; the runner screen; the level changing in `on("load")` |
| **Where its people stand** | Who likes you, who dislikes you, what each now says | each person's chat state per outcome |
| **Systems used** | Names from the list: stealth, uniforms, bodies and alert, takedowns, tempers and radio nets, destructible props, spacewalk, flying, boarding, docking, life scenes, overheard talk, chats, loot and chests, skills | the file or section that holds it |

### How the data works today

- `addQuest({ id, n, d, steps, outs })` defines a quest; `steps` pairs a line with a function that returns where the compass should point. It does not exist for the player until a chat action calls `questSet(id, 1)`.
- `questSet(id, at)` moves to a step; `questSet(id, 0, out)` ends with an outcome and shows a toast. `emit("quest", ...)` lets other systems react.
- `addChat(id, fn)` takes a function that returns `{ text, opts }`. Each option is `[label, reply, action]`, and the reply can itself be `{ text, opts }`. Because it is a function, it reads `questOf(id)` and says different things by step and ending. This is how people "greet you after by how it ended".
- Saved by the quests part of the save system. Nothing else to wire.
- Gaps that a first real quest will need (mark them in the PLAN, do not invent them here): reading a stat inside a chat; a "later" message queue for the runner's screen; marking a quest as locked or changed by another quest's outcome.

### Review checklist

- [ ] One person is at the centre, and the ending depends on how you treated them.
- [ ] The title does not give away the twist.
- [ ] At least three approaches, each different in feel.
- [ ] Each stat appears at least once in the game, and at least two stats here.
- [ ] At most three real endings. Every ending has a different thing said afterwards.
- [ ] A late consequence exists, and it costs a few lines, not a new scene.
- [ ] Any choice that locks content is warned in the person's voice.
- [ ] Someone pays in energy, air, water or heat, and we can say who.
- [ ] It fits its tier's size budget.
- [ ] **Lore check:** no planets, nothing "below" to land on, no sky. No pubs, churches, castles, Latin, flags, brands, nothing Western-European. Names are short, worn, from many roots. The voice is quiet, tired and practical, with short sentences and a dry joke or two. Old tech is patched, not new.
- [ ] The text agrees with the world bible, not the older lore files (see section 6, open questions).

## 5. Worked examples

### 5a. The three existing side jobs, rated

**Orrin's thirty.** Does well: a person (Orrin) and a plain job; three real endings (straight, pocket, tipoff) with reactions in chat afterwards (people greet you by the ending); and the outcome reaches the hidden Dace (he leaves the Well). Rule 6 is half met, since the bar remembers. Improvement: add a late line. If you tipped Dace off, a shift later someone in the Well says the collectors came looking, and Orrin's stool is empty. Right now the consequence is only what people say when you talk to them; nobody looks for you.

**Two bowls short.** Does well: it is the right size (rule 12), and three endings feel like three characters (a hard one, a kind one, a coward). The kid's line about his mother on the cranks (fourteen hours, water a cell a litre) quietly puts the energy pillar in a small job. Improvement: use it. After "paid", let Pim's mother appear later at the noodle counter, or let Tamsa mention Pim got a runner's shift on the cranks. A hard ending should cost something, such as Tamsa shortening your portion. Also add a Nerve line to talk the cook down so you do not pay at all.

**High card** (since replaced by poker at the same table, `js/18wh-cards.js`)**.** Does well: three clear approaches (play straight, cheat, call it), a joke that fits the tone, and the keeper hearing is a nice reaction. Weakness: it is only a toast of a few cells and a dead end; the best path is to call him and he leaves you alone. Improvement: give "called" a stat check (Focus to spot the card, Reflex to catch the wrist) and make Kesh's later chat different, so the bar keeps a rumour of it. Better, let the cheat ending put you at risk of the long alert when the keeper has heard, so cheating has a real cost.

### 5b. Five new quests

All five use existing systems. Each names who, what, twist, approaches, stat checks, endings, late consequence, standing, and systems.

#### Quiet Hour (side job, energy)

**Who:** Dro Ketu, foreman of Wheel Hall, where dynamo workers crank the wheels that feed light to the upper decks. Tired, polite, does not look at you when he lies. **Wants:** the wheel has been running slow every night for six shifts. Find out why. Simple: a sabotage hunt.
**Twist:** the workers are slowing the wheel on purpose, to keep the berths' air recyclers alive when the upper decks' lamps pull too much. The elite loses light; the Well keeps breath.
**Approaches:** talk to the crankers (Nerve: they speak freely if you do not sound like a company man); put on a hall inspector's coat from a locker and walk the floor (disguise); go in by the cable duct above the wheel to see the coupling (Reflex and Body in the climb); or walk the hull outside to the coupling housing and cut the load limiter from outside (spacewalk). Force works only with a guard in the hall, and breaks the later part.
**Stat checks:** Focus to read the load log and see the pattern; Nerve to make a cranker tell it.
**Endings:** report it (Ketu pays; the wheel is speeded; the berths lose air a few shifts later); say nothing and make up a different cause (Ketu owes you; the workers now trust you); or help them hide it better (a worker becomes a contact for later).
**Late:** a line on the runner screen, or a cough in the Well, and the water-seller's price changes; the berths' lamps flicker.
**Standing:** workers up or down; the foreman up or down.
**Systems:** disguises, spacewalk, chats with answers, life scenes, props that break (the limiter), skills.

#### The Long Quiet of the *Marro Tan* (side job, wreck graveyard)

**Who:** Bett, a retired salvage hand who hires you to fetch a coolant pump from a dead hauler in the Scrap Tail, the graveyard that drifts beside the fleet. **Twist:** the hauler's crew did not die. They locked themselves in the aft decks with a fuel rod they stole, and one of them, Isa, is still alive on one recycler, afraid of being found. **Approaches:** dock at the front lock and walk the long decks (stealth round scavengers who have moved in; their radio net and tempers); breach in with a hull walk; or cut through the cargo bay. A loop at the end opens a hatch back to the runner's lock.
**Found stories:** the crew log in four pieces, a table set for six, a note on a locker. The player reads the order of events from the rooms.
**Stat checks:** Focus to understand the log; Nerve to coax Isa out; Endurance to survive the cold decks on one suit.
**Endings:** hand Isa and the rod to Bett (cells; the rod goes to the Salvage hands); keep her secret and take only the pump (Isa lives, Bett is angry and later finds out); take the rod for yourself (a fuel rod is power; the poor decks lose a use of it).
**Late:** a message from Isa two shifts on, or a stranger asking about the wreck.
**Systems:** boarding, docking, spacewalk, loot and chests, bodies and alert, tempers, found text.

#### Weight of the Crate (side job leading into the main line, cargo and AI)

**Who:** Oku, a dock clerk who stamped your cargo in. **Wants:** a small thing. The manifest weight of what you carried is off by a few kilos and his ledger is short. Can you check the runner's hold?
**Twist:** the cradle in your hold still draws power in the night, three cells a shift. Something in it was listening. The clerk's real boss wants to know if you opened the crate. The quest does not say what was in it. **Open question for sem:** whether the player ever meets the AI or only hears of it (see section 6).
**Approaches:** talk (Focus to read the power log without alerting the clerk); wear the dock inspector's uniform and ask at the tender's office; or go in by the maintenance crawl behind the tender's desk and read the paper. Each shows a different piece.
**Endings:** tell Oku's boss (the elite closes the matter and rewards you; later contacts treat you as theirs); tell the poor ships' contact (the elite starts watching you); tell no one (you carry the doubt into the main line).
**Late:** the runner's screen shows the draw stopping after the ending you chose, and who comes looking.
**Standing:** this decides who trusts you at the start of the main story's middle.
**Systems:** disguise, chats, loot and chests, the runner as a place (its engine room and cargo hold), a runner-screen message.

#### The Notice (side job, the faction cost)

**Who:** Sergeant Hask of the Guard, with nine paper notices, each saying a berth's air share is cut by a tenth. **Wants:** you, a courier, to deliver them, because nobody opens a door for a guard. **Twist:** the cut is real, and the poor decks' contact, Mam Osei, knows it a shift early; she asks you to lose the notices. A third way: change the numbers.
**Approaches:** deliver them and talk at doors (Nerve softens the news); lose them (stealth into the sorting room, a takedown if someone sees); or alter the stamp with a forger's help (Focus).
**Warning:** before you take the notices, Hask says the Guard will not hold doors for anyone who has crossed it. Mam Osei says the poor decks will not hide anyone who delivered them.
**Endings:** deliver (Guard pass to upper galleries; the poor decks stop talking to you); burn them (a hidden route and a safe berth; the Guard stops greeting you and tracks you); forge a smaller cut (a middle path, costs cells and a witness, and both sides distrust you a little).
**Late:** a queue in the Well, a door that does not open, a Guard who nods.
**Systems:** chats, uniforms, takedowns, bodies and alert, tempers, overheard talk.

#### The Bedroll (found story and small work)

**Who:** a sleeper on a bedroll in Berth Row's dead-lamp stretch. **What:** nothing at first. A note under the bedroll, a cold cup, a small pump key. **Twist:** the sleeper died on the cranks and the berth was sold the same shift; the key opens a locker in the Well with a month of one person's saved cells. **Approaches:** read the note (Focus); take the cells; bring the key to the family at the noodle counter.
**Endings:** return it (Tamsa or the berth's neighbour mentions you later); keep it (cells and no mention); leave the locker and say nothing (the key hangs from the bedroll again next shift).
**Late:** the dead-lamp stretch is lit a shift later or not, depending on you.
**Systems:** life scenes, loot and chests, chats, overheard talk.

## 6. Main story shape

A line to work from, not a script. Where the bible leaves a thing open, it is marked **OPEN**.

1. **The courier job.** A simple escort and delivery that looks honest. Use the playable intro (Hob, the Dry Cell, the man at the bar) to teach the shape of side work: small jobs, several ways to end them.
2. **The ambush.** The cargo is taken, the politician is taken, you are left to die. You get out. **OPEN:** whether you free the politician (and report) or are discovered and he dies (and you leave alone). The bible calls both possible. Our suggestion for the design: make this the first big branch, and let the side work you did before it decide who helps you get out.
3. **The poor ships.** You expected villains. You find people short of air. The Wheel Hall, the Scrap Tail and the Notice quests are examples of this turn: the same decks that look like enemies keep telling you the elite's cost.
4. **The cargo.** The crate is not what you carried. The bible hints at an AI. **OPEN:** who built it, who uses it, and whether the player meets it or only hears rumours.
5. **The hub ship.** The great ship with two rings, the fission sphere and the giant dock is where the elite, the Guard and the poor decks all meet. This is the place for the hardest faction choices.
6. **Fusion.** The secret that powers the story. The elite wants it hidden to keep scarcity; the poor want it shared. **OPEN:** whether fusion is possible at all. The bible says it is not certain. Do not decide in design; build the story so both a yes and a no are playable.
7. **Endings.** Shaped by the people you helped. Each ending has a short run of slides (as New Vegas does) naming what happened to the Well, the wheel hall, the wrecks. A side job's outcome is read at the finale: who opens a door, who sells you out, who sends you a message at the end.

**Open questions for sem (the bible leaves them open, so we have not decided):**
- What is the core of the game: survive, discover or choose between factions? (The bible lists it as a question.)
- Has the original mission turned into myth or religion? What do ships believe about where they go?
- Is the destination livable, and does the elite already know?
- Who builds and uses the secret AI?
- How does the fleet slow down at the end (fuel reserve, the new star's pull, something else)?
- Exactly what power does the elite hold over heat, air and water?
- Names. The world bible does not mention the Concord, the Oath, the Kindled or the forty seated ships; the game's current text and the older lore files do (Pim says "the Oath keep you"). The bible's hub ship is called the "koorschip"; the game level for the hub is not yet named. We use "the hub ship" until sem picks one.
- Factions. The bible has only the elite, the poor and dynamo workers. The older Salvage Union, Guard and Unvoted names may or may not stay. Quests above use "the Guard" and "the poor decks" as placeholders.

## 7. What not to copy

- **Life paths that barely matter.** If we offer a character background, it has to open and close real doors, or we skip it. Do not promise what we cannot pay.
- **Radiant spam.** No endless "go and defend a place" jobs. If a repeatable job exists, it has a last job.
- **Consequences that do not stick.** A choice that changes nothing breaks role-play. Even a small choice should change a line or a place, and we should check each side job for one.
- **Procedural emptiness.** Starfield's empty planets are a lesson, and we have none. Every wreck is hand-built, even if small. A graveyard of eight wrecks that are mostly the same is worse than three good ones.
- **Limited dialogue wheels.** The player must be able to predict what their character will say. Our chat options are full labels with the real reply visible; keep it so. Do not shorten them into paraphrase labels.
- **Join-everything factions, a thin main story, locked content without warning.** See rules 9 and 8, and put the best writing on the main line.

## 8. Introducing a person

Nobody walks into the story out of nothing. Before someone matters, the world has to have made room for them. Six rules, each
with how the intro does it now (js/18u-intro.js, js/18uc-meet.js, content/life/).

1. **Heard before seen.** A voice, a knock, a name in someone else's mouth. Hob is two doors down the row collecting rent before
   he reaches yours ("Two days, Hob. Two days."), and a neighbour warns through the wall. The man in the cloak is talked about
   in the Well ("The cloak's still in the Dry Cell. Third bell now.") before you go in.
2. **In the middle of their own business.** When you first see them they are doing something that is not about you. The man at
   the bar is turning another runner away; his hand is on the package. He says "Wait." if you push in.
3. **A reason on both sides, said out loud.** Why they want you, and why you would say yes. The man wants a runner with no crew
   and no flag who owes rent ("A crew talks. A flag asks whose cargo."). You want a thousand cells and know it is too much.
4. **A small test before trust.** They ask for one thing first. He will not take an unarmed runner through the lanes: the
   sidearm quest. How you pass it is remembered and remarked on.
5. **The name comes from the world.** Their name is said by someone, written on a door or a tag, or earned. Until then the game
   calls them what you would: "the man at the bar", "Stranger". (Hob signs the rent notice on your door.)
6. **A trace after.** When they leave the scene, something stays: a line someone says about them, a thing they left, a debt.

Checklist for a new person: who says their name first, what are they doing when you arrive, what do they want from you and you
from them, what is the test, and what is left behind when they go.

## 9. What you carry

The demo room hands out a full kit. The story does not (js/18za-kit.js, numbers in content/ambush.js `kit`).

- **You own what you woke with, bought, found or took.** You wake with your clothes and three cells. Your own hull suit hangs in
  the pawn shop with a tag on it, pawned for rent: the world shows you what you lost before the story needs it.
- **Every piece has a moment.** The sidearm is the quest's reward and comes out of the footlocker when you are hunted on your
  own ship. Their gun, their charge packs, a stim and noise-makers come off the first boarders you drop. The heavy one's vest
  is the first armour you wear. Their vac suit is the only way across: the lock stays shut until you have taken one off a body.
- **Going down costs the fight, not the kit.** You come back with what you had when you entered the room.
- **A thing you cannot use is not shown.** No counters for things you have none of, no keys that draw a gun you do not have.
- When a new place gives the player something, write down where it came from and who had it before.
