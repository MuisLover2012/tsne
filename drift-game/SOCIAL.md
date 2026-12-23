# Reading people, and what your actions cost (the social system)

sem's design, in short (the full version, in Dutch: https://claude.ai/artifact/2yXyUaKu13ra7RnPRubyYG). No dice anywhere: every
social action and every theft compares what someone **resists** with what you bring (your **lever**). It works when lever ≥ resist,
always. Your stats decide how well you can **read** the resist, and how much lever you have. What you do is remembered, told and
reported, and has consequences.

Three rules everywhere:
1. The same thing done to the same person in the same situation always ends the same way. Reloading does not help.
2. Trying costs something (patience, wariness, anger). A failed push makes the next one harder.
3. After a failure a short thought says why ("She saw you had no proof."), via `mindThought`.

## Stats
| stat | new job |
|---|---|
| Focus (`foc`) | **reading**: band width, tells (`readLevel()`); hacking panels |
| Nerve (`nrv`) | **talk**: haggle, persuade, bribe, lie, blackmail (`stat("speech")`, `stat("persuade")` already come from Nerve) |
| Body (`body`) | **presence**: intimidation |
| Reflex (`ref`) | **hands**: pickpocketing, lockpicking |

## The core: js/18wd-mind.js (built)
- `mindOf(p)` → `{ key, T, s, d }`. `T` traits 0..100: greed, pride, nerve, temper, loyal, wary (from `content/minds.js`, else
  worked out from the key). `s` feelings 0..100: anger, fear, trust, pat (patience), wary, study; `s.mem` memory `[{k, sev, c}]`.
  `d` the data: faction, ties, secrets, armed, tells, lines. Works for level people (13j `PEOPLE`) and life-scene cast
  (`lifeSpeaker(L, id)`, id "scene.cast"); `addMind(key, {who: [names/ids]})` merges a named person's scenes into one mind.
- `mindFeel(p, {anger, fear, trust, wary, pat}, k)`, `mindProvoke(p, kind)` (kinds in `PROVOKE`), `mindRemember(p, k, sev, c)`,
  `mindRemembers(p, k)`.
- `mindSnap(p)` → "fight" | "flee" | null (hard to reach: anger + temper/2 − fear − 20 if you're armed and they aren't > 100 and
  nerve > 40 fights; fear > nerve + 30 runs). Emits `mind:snap {who, to}`. Level people act it out (`mindAct`); life cast
  must be handled by whoever listens (18wf lifts them out into a real person).
- `readOpt(p, res, lev, max, tag)` → `{lo, hi, at, k, ok}`: the read bar for an answer. Chat answers carry it as a 4th element
  `[answer, reply, act, p => readOpt(...)]` (18w passes it on, 13k draws it with `readBarHtml`). `k`: "sure" | "maybe" | "short".
- `mindTells(p)` (shown under the name in the talk box), `mindThought(text)`, `mindsAbout()` (everyone with a mind near you, with
  position and facing), studying someone unseen narrows their band (`s.study`).
- Evidence: `evidence(id)` (0 none, 1 rumour, 2 document, 3 recording), `gainEvidence(id, strength, thought)`, `secretFor(p)`
  → `[key, secret, strength]` when you hold proof of one of their secrets. Secrets name their proof id in `content/minds.js`.
- Crimes: anyone may `emit("crime", { kind, sev, x, y, victim })` (victim: the person or speaker wronged); 18wf listens.
- Saved as "minds" (feelings, memory, evidence).

## Sway: js/18we-sway.js (built)
Talk actions, all Resist vs Lever, each answer with a read bar; a failure costs 25 patience, moves feelings and says why (`mindThought`).
- **Haggling** (18wc calls these): `tradeFloor(tid, g)` worth × mark-up × floor, × (1 + (greed−50)/250 − (trust−45)/300 −
  persuade/500), then a rival's price you named (`h.comp`) and a flaw (`h.flaw`, offered at `readLevel() ≥ 4`). Offer ≥ floor lands;
  under it a counter halfway and `tradeTire(tid, pips)` by the gap; under 0.6 × floor insults (`mindProvoke "insult"`). Patience is
  the keeper's mind `s.pat` (`tradePat`), shown as pips; at none they stop and trust drops. `tradeCeil` the same for selling.
  `tradeMood` also moves the keeper's mind trust. `tradeMind(tid)` is the keeper's person (the one you talk to, or a stand-in).
- **Rival prices**: `swayLearn(who, { good: price }, thought)`; a level read with `learn: [who, prices]` (18wa emits `read`), or
  `swayGossip(chatId, answer, reply, who, prices, thought)`. Known in `SWAY.comp`.
- **Pushes**: `swayWeigh(p, way, arg)` → `{ res, lev, why }`, `swayRead(p, way, arg)`, `swayPush(p, way, arg)` → true/false.
  bribe (arg cells): res 20 + .7 loyal + .3 pride + .2 wary − .2 trust + .3 anger, lev cells × (4 + greed/10) + 4 speech; a failed
  bribe to loyal ≥ 70 emits `crime {kind: "bribe", sev: 1}`. persuade (arg greed | pride | fear | loyal, `swayFit`: their best appeal
  lifted to 60): res 30 + .4 wary + .2 nerve + .5 anger + .3 wary-now, lev 6 speech + .6 persuade + .6 fit + .3 trust. intimidate:
  res nerve + pride/2 + 20 per warden or ally within 7 cells (`swayHelp`), lev 10 + 8 Body + 30 drawn gun + 15 if they remember a
  threat + fear/2. blackmail (needs `secretFor`): res pride + loyal/2 + 20 if anyone is within 4 cells + anger/4, lev 30 × proof + 5
  speech; failing it provokes `threatFail` and `exposed` and is the likeliest way to make someone fight.
- **Holds**: `SWAY.holds[key] = { s: proof, n: demands }`, `swayHold(p)`, `swayDemand(p)`: each demand adds 25/s desperation; past
  100 with pride/2 the hold breaks and they turn on you. In a trade: **(Hold)** half off (rumour) or free (proof ≥ 2).
- **In a talk**: a chat def with `sway: { id, want, give(p), ways, when(p), ask, lines, bribe }` (or `swayChat(id, sway)` from
  content) gets "(Ask) I need you to WANT." opening the approaches; a keeper's talk (`keeper` set by `tradeTalk`) gets (Blackmail)
  when you hold proof. 18we wraps `chatTalk` for this. Saved as `sway` (rival prices, holds, favours done).
- **In the station** (`content/sway.js`): the Dock warden lets you through the docks gate for 6 cells or the right words; Kord,
  once you hold his ledger (`kordLedger`) and win a hold, wipes your debt; Hesk's board and the clinic patient teach rival prices.
## Hands: js/18wg-hands.js (built)
- **Pockets**: crouched behind anyone with a mind (level people and life cast, via `MINDS.seen`), hold E (pad A). Attention =
  what they do (walking 40, talking/idle 25, busy 15, alert 80) + max(trait wary, feeling wary)/2, + 4 a second per depth while
  the hand is in, + 60 if they turn to you. Over `pocketLimit()` = 60 + 3 x Reflex (`stat("pocketCalm")`) they notice:
  `mindRemember(p,"caught")`, `mindProvoke(p,"caught")`, a shout (`lines.caught`), `crime {kind:"pickpocket", sev 1, victim}`.
  Hold time depth x 1.2 s / (1 + Reflex/10). What they carry: `pockets: [{k, n, depth}]` on the mind (content/minds.js:
  Ketch 14 cells + bent picks, Kord 9 cells + `kordLedger`, Ysa `ysaCard`, the barkeep `dryKey`); others a few cells. A lift a
  third person sees is a crime too (`by`). Focus 3: what it is, and a meter (`#handsMeter`).
- **Locks**: `locks` on doors and exits, `lock` on chests (content/README.md). Key/keycard/known code opens at once
  (`lockHave`). Picks: tier ≤ Reflex/2 + grade (`lockCant`). One ring per tier, sweet spot `lockSpot(L, i)` fixed per lock,
  half width `lockWidth()` (Reflex, grade). In the spot: a click (sfx, rumble). A miss: scrape, `stealthNoise`, ring back one,
  `crime {kind:"lockpick", sev 2, by}` if a mind sees you (`handsWitness`); the third miss snaps the pick. Walk off: cancelled.
- **Panels**: `panels` with `does` "door x y" | "lights" (`lightsOut`) | "records <faction>" (`wipeRecord` if it exists). Grid
  `panelGrid(pn)` fixed per panel; budget = cheapest + max(0, Focus/2 + 3 − tier); costs all shown at Focus ≥ 2 x tier − 1.
  Needs a `jack`, tier ≤ Focus/2 + 2. Out of budget: `crime {kind:"hack", sev 1}`, `panelalarm {x, y}`, locked out. Done:
  `hack {pn, does}`.
- Items (`HAND_ITEMS`, also LOOT_KINDS and GOODS): `pick1..3`, `jack` (Hesk sells pick1, pick2, jack), `dryKey`, `ysaCard`,
  `kordLedger` (gainEvidence on taking). Saved as "hands" (items, pockets emptied, locks opened, panels fried, codes).
- In the station: Dry Cell toilets (tier 1, key with the barkeep), two shut berths in Berth Row (tier 1, 2; a footlocker with
  bent picks), the Hiring Hall's back room (tier 1, code 0419 on its notice board) and its records panel (tier 2, "records
  wacht"), the store's wire cage (tier 2), the loan safe (tier 4, Ysa's keycard), the docks gate (tier 5) and its panel (tier 4),
  the docks fitter's panel (tier 2, lights).
- Not yet: planting, shooting a lock open, a hand pose for the work (the overlay is the lock face only).

## What is still to build
- **18wf-crime.js, consequences**: crimes with a severity (pickpocket 1, trespass 1, lockpick seen 2, assault 3, takedown 4,
  kill 5), witnesses who remember with a certainty, decide to report (certainty + loyalty + severity − fear; bribed or
  blackmailed never), walk to a warden (20–90 s to stop them) or gossip along ties; heat per faction (`content/factions.js`:
  wacht, kade, krediet), wanted levels 1–3 (questioned, shops refuse, stopped on sight), spread to allies (krediet → wacht ½,
  kade → wacht ¼, after a shift), ways back (fines, wiping records at a terminal, bribing witnesses, a new disguise); respect
  and fear per faction. Lifting life cast into real people when they snap.
## Consequences: js/18wf-crime.js + content/factions.js (built)
- **Crimes**: `emit("crime", { kind, sev, x, y, victim })` from any system; the core's events become crimes on the station's levels
  (`crimeZones` in content/factions.js): `kill` 5, `takedown` 4, `hurt` on a person 3, `rob` (13j robTill) 3, a loud shot 1
  ("disturbance", once per 5 s). The kill that ends a takedown is the same crime. `crimeAt(c)` is the entry point.
- **Witnesses** (`crimeWitnesses`): everyone in `mindsAbout()` who saw it (in front, clear line, within 12 m; dimmer light, less sure)
  or heard it; a uniform halves certainty; the victim of a non-lethal crime knows. Each `mindRemember(p, "crime", …)`s it, the cast of
  scenes (and crimes others emit) also `mindProvoke`. Then `score = certainty + loyal − fear (you within 4 m) + sev×10 − 40 − faction
  fear/2`: over 100 report, 60–100 gossip along ties at half certainty, else only remember. `crimeHold(p)` (and memories `paid`,
  `blackmailed`) means never. Numbers in `CRIME_CFG`.
- **Reports**: armed wacht witnesses report at once; a person of the level runs to the warden (state `creport`, E on them: "Stop");
  anyone else counts down 20–90 s. Talking to a reporter opens the hush talk: hush money (greed vs loyalty), a word (Nerve), a threat
  (Body, gun vs nerve), each with a read bar, one try. Leaving the level lets pending reports through.
- **Heat and wanted** per faction (`heatOf(f)`, `wantedOf(f)`, `crimeHeat(f, add)`): a report adds `sev × certainty/100 × 10`; allies get
  their share a shift later (`CRIME.pend`). Wanted 1 (20): armed wardens question you on sight (pay the fine, "It wasn't me." with a read,
  or walk off for more heat); 2 (45): that faction's keepers refuse to trade until you square it; patrols see through uniforms faster
  (`stat("disguise")` ×1.5); 3 (75): a faction with `hostileAt` comes for you on sight. Heat cools 2 a station hour while none of them
  sees you; `wipeRecord(f)` (for a hacking panel), a fine and a new uniform (×0.6) bring it down. Respect (paid deals) lowers fines;
  fear (violence against them) slows their reports.
- **Life cast that snap**: `mind:snap` on a scene's speaker lifts them out (`crimeLift(L, id, to)`): the actor is hidden (actor
  `hidden`, 18m actorAt), a person of the level (13j `addPerson`, same id and mind, their look) acts it out with `mindAct`. Killed ones
  stay out of their scene in that level. Never the story's own scenes.
- Events emitted: `report { who, f, heat, kind }`, `wanted { f, lv, was }`. Listens to `crime`, `kill`, `hurt`, `takedown`, `rob`,
  `shot`, `disguise`, `mind:snap`, `mind:remember`, `talk`, `talkend`, `prompt`, `hudbits`. HUD: a line under the stealth meter; suit
  menu: "Standing" on the Character page (`crimeStanding`). Saved as "crime".

## What is still to build
- **18we-sway.js, actions in talk**: haggling (replaces the `Math.random` in 18wc-trade's `tradeOffer`: a fixed floor from greed
  and trust; offers at or above it land, below it a counter halfway and patience lost; competitor info, a real flaw seen with
  Focus, a blackmail hold lower the floor), bribe, persuade (four appeals: greed, pride, fear of others, loyalty; at least one
  fits each person), intimidate (Body + drawn gun + fear rep vs nerve + pride + help nearby), blackmail (a secret + its proof
  item; a hold gives discounts, free goods, favours; failure is the likeliest way to make a calm person attack).
- **18wg-hands.js, hands**: pickpocketing (attention meter, item depth, hold E behind them, Reflex), locks (tier 1–5, try up to
  Reflex/2 + pick quality, ring minigame with fixed sweet spots, a click heard by guards on a miss; keys, codes, panels or
  shooting the lock as other ways), panel hacking (node grid, fixed per tier, Focus = move budget; a silent alarm sends a
  warden). Lockpicks (3 grades) and a jack as items.
- **In the station**: the people, secrets, locks, panels and price boards listed in the design.
