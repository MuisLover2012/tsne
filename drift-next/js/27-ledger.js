// ===== ledger: what is true in this game of yours: who you are, what you chose, what came of it. Kept in the save =====
// Any file may ask `fact(key)`; the one who owns a choice writes it with `factSet`. Keys: "place.what" ("row.rentPaid"). List: TEAM.md
// Your background is one fact among them: `isFrom("tinker")`. A choice in a talk can ask for one (14-hud, `need`).
const LEDGER = { facts: {}, heard: [] };
// what is known of a thing: undefined when it never came up
const fact = key => LEDGER.facts[key];
// something becomes true (or gets a number or a word); who listens hears of it once, when it changes
function factSet(key, v = true) {
  const was = LEDGER.facts[key];
  if (was === v) return;
  LEDGER.facts[key] = v;
  for (const [k, fn] of LEDGER.heard) if (k === key || k === "*") fn(v, was, key);
}
const factAdd = (key, n = 1) => factSet(key, (fact(key) || 0) + n);
// call fn(now, before, key) whenever this fact changes ("*": any). Not called while a save is loaded: ask `fact` when your place opens
const onFact = (key, fn) => LEDGER.heard.push([key, fn]);
// are you this one? (content/backgrounds.js has the six)
const isFrom = id => fact("you.from") === id;
// for the save, and for a new game
const ledgerOut = () => ({ ...LEDGER.facts });
const ledgerIn = facts => (LEDGER.facts = { ...(facts || {}) });
