// ===== kinds: what your hands learn from a whole kind of weapon, whichever one of it you hold. Data only; what each does: 64b-kinds.js. Test: tools/skills.js =====
// A kind is a way of its own ("kinds.pistols"): every weapon in it teaches it, and what it brings works with all of them, also with one you never held before.
// They come one after another, at KINDSTEP. What a single weapon becomes: 24c. (Relics and what you throw belong to no kind: a relic is like nothing else, and throwing is a move)
const KINDSTEP = [6, 14, 23];
const KINDS_ON = {
  pistols: { name: "handguns", guns: ["tack", "clerk", "warrant", "elder", "skip", "hush"], skills: [
    ["handDraw", "Before they blink", "Take a handgun in your hand in the middle of a fight, and time slows. Then it needs a rest."],
    ["handStep", "Step and shoot", "Right after a dodge, your first round goes to the head of whoever is nearest to where you look."],
    ["handEach", "One for everybody", "Hit somebody else than the last time, and the round is back in the gun."] ] },
  fast: { name: "fast guns", guns: ["sparrow", "stitch", "gyre"], skills: [
    ["fastFree", "It breathes for you", "Dodge or slide while you shoot, and it costs no breath."],
    ["fastPick", "Button by button", "Keep hitting somebody and they come apart: first the plate they hold, then the cell out of their gun."],
    ["fastWarm", "Still warm", "Put somebody down, and for three seconds the gun doesn't use a single round."] ] },
  rifles: { name: "rifles", guns: ["rasp", "marcher", "dray"], skills: [
    ["rifleRed", "The red one goes first", "The first round after you load bursts where it hits."],
    ["rifleSure", "When you are sure", "Aim for a moment before you shoot, and whoever you hit goes over, plate or not."],
    ["rifleBack", "It loads against your back", "Take your other gun in your hand. When you come back to the rifle, it is full."] ] },
  snipers: { name: "sniper rifles", guns: ["needle", "longhand", "widow", "anvil"], skills: [
    ["farSee", "Nothing in the way", "While you aim, you see whoever stands in front of you, through walls and steam."],
    ["farGone", "Gone before it lands", "Shoot while you crouch, and for two seconds nobody can find you."],
    ["farMiss", "Not a miss", "A round that hits a wall comes off it, and finds whoever is near."] ] },
  shotguns: { name: "shotguns", guns: ["gate", "broom", "thresher"], skills: [
    ["shotBlind", "Powder in their eyes", "Whoever stands close before you when you shoot sees nothing for a moment."],
    ["shotRun", "Thumb and shell", "While you run or slide, shells go in by themselves."],
    ["shotLump", "One lump", "Crouch, and it shoots one lump of lead. It goes far, and throws over whoever it hits."] ] },
  heavy: { name: "heavy weapons", guns: ["maul", "lob", "torch", "arc", "tie"], skills: [
    ["heavyOff", "Get off me", "Whoever comes too close while you shoot gets the whole thing in the chest, and goes over."],
    ["heavyLight", "What a relief", "Put it away for something lighter, and for four seconds dodges and slides cost no breath."],
    ["heavyLast", "The last of it", "When it runs empty it lets go of everything at once: all of them near you go over, and their shots go out."] ] },
  close: { name: "hand weapons", guns: ["knife", "baton", "hammer", "iron"], skills: [
    ["closeStep", "One long step", "Strike at somebody who is just too far away, and you are there."],
    ["closeSwat", "Swat", "Your blow knocks shots out of the air."],
    ["closeLoad", "Your other hand", "Every blow that lands puts rounds in the gun at your belt."] ] },
}; // prettier-ignore
const KIND_OF = {}; // (which kind a weapon is of)
WAYS.kinds = { name: "Kinds of weapon", ways: {}, skills: [] };
for (const kind in KINDS_ON) {
  const K = KINDS_ON[kind], id = "kinds." + kind; // prettier-ignore
  for (const g of K.guns) KIND_OF[g] = kind;
  LEANS[id] = { id, move: "kinds", arm: kind, lean: "use " + K.name };
  K.skills = K.skills.map(([k, name, say], i) => ({
    id: k, name, say, arm: kind, way: "kinds", tier: Math.min(2, i + 1), step: i + 1, at: KINDSTEP[i], from: KINDSTEP[i - 1] || 0, lean: id, on: i ? K.skills[i - 1][0] : undefined,
  })); // prettier-ignore
  for (const k of K.skills) (WAYS.kinds.skills.push(k), (SKILL_AT[k.id] = k));
  LEANS[id].first = K.skills[0];
  WAYS.kinds.ways[kind] = LEANS[id];
}
{
  // a save from before there were kinds: what your hands learned from each weapon counts for its kind
  const read = skillsRead;
  skillsRead = d => {
    read(d);
    const L = SKILLED.lean;
    if (!d || Object.keys(L).some(w => w.startsWith("kinds."))) return;
    for (const g in KIND_OF) if (L["arms." + g] > 0) L["kinds." + KIND_OF[g]] = Math.min(KINDSTEP[1], (L["kinds." + KIND_OF[g]] || 0) + L["arms." + g]); // prettier-ignore
  };
}
