// ===== stats: every number gear, skills or your background can change goes through stat() =====
// A stat has a base value (in the tuning tables: MOVE, SHOT, ...) and a list of modifiers. Each modifier comes from a
// source (an item, a skill, your background) and adds to the stat, multiplies it, or both:
//   addMod("boots", "walk", { mul: 1.1 })      walk 10% faster while the boots are worn
//   addMod("skill:steady", "spread", { mul: 0.8 })
//   dropMods("boots")                            take the boots off: everything they gave goes
// stat("walk", MOVE.walk) is the base with every modifier applied: base plus all adds, times all muls.
// Results are kept until a modifier changes, so stat() is cheap enough to call every frame.
const MODS = [];
let STATC = {};
// give a stat a modifier from a source ({ add, mul })
function addMod(src, key, m) {
  MODS.push({ src, key, add: m.add || 0, mul: m.mul == null ? 1 : m.mul });
  STATC = {};
}
// remove every modifier a source gave
function dropMods(src) {
  for (let i = MODS.length - 1; i >= 0; i--) if (MODS[i].src === src) MODS.splice(i, 1);
  STATC = {};
}
// a stat's value: its base with all modifiers applied
function stat(key, base) {
  const c = STATC[key];
  if (c && c[0] === base) return c[1];
  let add = 0,
    mul = 1;
  for (const m of MODS)
    if (m.key === key) {
      add += m.add;
      mul *= m.mul;
    }
  const v = (base + add) * mul;
  STATC[key] = [base, v];
  return v;
}
// a chance that never stacks (crits): the largest single add any source gives the stat (or base), times its muls
function statBest(key, base) {
  let add = base,
    mul = 1;
  for (const m of MODS)
    if (m.key === key) {
      if (m.add > add) add = m.add;
      mul *= m.mul;
    }
  return add * mul;
}
