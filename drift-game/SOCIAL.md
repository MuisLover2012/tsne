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
