// ===== heist: getting the gun out of Tamo's store: who works down there, what they see, how you get past them, and what happens when they catch you =====
// CLEAR.md, scene 5. The place: content/grand/store.js. Tamo's talks and the deal: content/grand/tamo.js. Metres, the Well's.
// THE WAY IN. Tamo looks after the gate to his stair. It opens for you when you wear an apron and carry a box, when he is away from his counter (Bodo and the
//   scale), or behind somebody who goes down; or they carry you down themselves, in the big crate (crateRide).
// WHAT THEY SEE. heistEyes: each of them has a meter (HEIST.eyes). In an apron they take you for one of them, until you are close, or run, or creep about.
//   Coats and stacks hide you. Nobody sees you: nothing is remembered.
// WHEN ONE SEES YOU. heistSeen, heistTurn: their temper decides (personReact, js/69d-folk.js); Grell wants cells first. Is it told, then heistAlarm: Tamo calls the guards, and you
//   have to get out. He remembers it: his price goes up.
// Facts: GRAND-NOTES.md, "Tamo".
const HEIST = { mode: "front", t: 0, p: null, place: null, apron: false, box: null, eyes: {}, quiet: {}, said: {}, ride: null };
addThing("tack", {
  name: "Tack", say: "A plate fastener, cut down to one hand. Eight shots. Somebody wound new cloth round the grip.", kind: "gun", gun: "tack", worth: 30, bulk: 2, grip: ["side", 0.019, 0.05],
  make: m => {
    const up = { box: (a, b, c, d, e, f, col, o = {}) => m.box(a, b + 0.1, c, d, e + 0.1, f, col, o.pivot ? { ...o, pivot: [o.pivot[0], o.pivot[1] + 0.1, o.pivot[2]] } : o) };
    GUNS.tack.build(() => up);
  },
}); // prettier-ignore
if (typeof GEAR_KINDS === "object") GEAR_KINDS.gun ||= "Gun";
SFX.shopbell = k => [0, 0.16, 0.36].forEach((at, i) => (k.tone("sine", 1180 - i * 14, 1176, 0.5, 0.09 - i * 0.02, at), k.tone("sine", 1770, 1764, 0.22, 0.03, at)));
SFX.lockerpick = k => [0, 0.19, 0.31].forEach((t, i) => (k.nz(0.04, 2300 - i * 300, 900, 0.16, "bandpass", 3, t), k.tone("triangle", 420 - i * 60, 260, 0.05, 0.07, t)));
SFX.lockeropen = k => (k.nz(0.5, 500, 900, 0.14, "bandpass", 2), k.tone("triangle", 150, 90, 0.2, 0.2), k.nz(0.1, 900, 300, 0.2, "lowpass", 1, 0.4));
ITEM_SHAPES.tackgun = m => gunFlat(m, "tack", 0.018);
HOLDS.tackgun = { at: [0, 0.07, 0.03], y: [0, 0, -1], z: [-1, 0, 0], curl: 0.4, grip: "palm" };
ITEM_SHAPES.stairbox = m => stairBox(m, 0, 0, 0, { solid: false });
HOLDS.stairbox = { at: [0, 0.075, 0.018], y: [0, 0, 1], z: [0, 1, 0], curl: 0.2, grip: "palm" };

// ---------- who works in the store ----------
Object.assign(FOLK, {
  ilo: { voice: "high", name: "Ilo", look: { h: 1.69, fat: -0.7, broad: 0.9, build: 0, skin: 3, hair: [0.3, 0.2, 0.13], style: "short", chin: "pointed", nose: "small", top: "apron", suit: DYE.moss, patch: DYE.sand, under: DYE.ash, dark: DYE.ink, side: 1, pushed: true }, lines: null },
  grell: { voice: "deep", name: "Grell", look: { h: 1.82, fat: 0.8, broad: 1.08, build: 1, skin: 12, hair: [0.13, 0.1, 0.1], style: "buzz", chin: "square", nose: "broad", stubble: 0.5, belly: 1, top: "apron", suit: DYE.rust, patch: DYE.mud, under: DYE.sand, dark: DYE.ink, side: -1, pushed: true }, lines: null },
  duna: { voice: "woman", name: "Duna", look: { h: 1.75, fat: -0.1, broad: 1.02, fem: true, build: 2, skin: 13, hair: [0.17, 0.13, 0.12], style: "bun", chin: "strong", nose: "straight", brow: "thick", top: "apron", suit: DYE.slate, patch: DYE.rust, under: DYE.umber, dark: DYE.ink, side: 1, pushed: true }, lines: null },
}); // prettier-ignore
addMind("ilo", { greed: 25, pride: 20, nerve: 16, temper: 15, loyal: 45, trust: 45, ties: ["duna"] });
addMind("grell", { greed: 92, pride: 30, nerve: 52, temper: 35, loyal: 18, trust: 45 });
addMind("duna", { greed: 20, pride: 50, nerve: 43, temper: 38, loyal: 92, trust: 45, ties: ["tamo"] });
addMind("tamsin", { greed: 40, pride: 40, nerve: 60, temper: 30, loyal: 52, trust: 45 });
GROUPS.well.who.push("ilo", "grell", "duna");
const STORE_CREW = ["ilo", "grell", "duna", "tamsin"];
const FARLOCKER = [27.5, -35.85], DUNASTAND = [28.4, -32.05]; // prettier-ignore
lifeMore("well", () => {
  const Y = UNDER.y, N = -Math.PI / 2, So = Math.PI / 2, down = [0, -1, 0]; // prettier-ignore
  const bend = v => ["set", "leanWant", v], rest = ["all", ["rest", 0, 0.7], ["rest", 1, 0.7]]; // prettier-ignore
  const two = ["all", ["hold", 1, [-0.12, 0.05, 0.33], [0.2, 0, 1], [0, 1, 0], 0.5, 0.25], ["hold", 0, [0.15, 0.06, 0.33], [-0.2, 0, 1], [0, 1, 0], 0.5, 0.25]], side = ["hold", 0, [0.17, 0.02, 0.36], [-0.1, -0.2, 1], [-0.7, 0.5, 0], 0.7, 0.3]; // prettier-ignore
  // he folds what lies on the table, and hangs one among the coats now and then
  const fold = x => [["all", ["touch", 1, [x - 0.12, Y + 0.93, -34.42], down, 0.5, 0.15, "palm", [0, 0, -1]], ["touch", 0, [x + 0.14, Y + 0.93, -34.42], down, 0.5, 0.15, "palm", [0, 0, -1]]], ["wait", 0.5], ["all", ["touch", 1, [x + 0.02, Y + 0.95, -34.5], down, 0.6, 0.15, "palm", [0, 0, -1]], ["touch", 0, [x + 0.14, Y + 0.95, -34.42], down, 0.6, 0.15, "palm", [0, 0, -1]]], ["wait", 0.4]]; // prettier-ignore
  const ilo = [["look", [18.3, Y + 0.9, -34.5]], bend(0.18), ...fold(18.3), ...fold(18.35), ...fold(18.3), ["wait", 0.8], ...fold(18.32), bend(0), rest, ["wait", 1.5], ["look", null], ["walk", [[20.4, -33.0], [20.6, -30.6]], 0.85, So], ["look", [20.6, Y + 1.5, -29.7]], ["touch", 1, [20.5, Y + 1.5, -29.75], [0, 0, -1], 0.8, 0.2, "palm", [0, 1, 0]], ["wait", 2.4], ["rest", 1, 0.7], ["look", null], ["walk", [[20.4, -33.0], [18.3, -33.72]], 0.85, N]]; // prettier-ignore
  // he fetches things from the racks to the table by the door, and takes others back
  const shelf = [27.42, Y + 1.0, -26.9], table = [27.5, Y + 0.78, -21.6]; // prettier-ignore
  const carry = (from, to, way, yaw) => [["look", from], bend(0.16), side, ["grab", 1, "grellbox", 0.8], bend(0), two, ["look", null], ["walk", way, 0.85, yaw], ["look", to], bend(0.16), ["put", 1, "grellbox", to, 0, 0.8], ["sfx", "rattle", 0.3, to], bend(0.05), rest, bend(0)]; // prettier-ignore
  const grell = [["wait", 3], ...carry(shelf, table, [[26.2, -25.8], [26.3, -23.4], [27.5, -22.5]], So), ["wait", 5], ["say", "That's nineteen. Or eighteen.", 2.2], ["wait", 5], ...carry(table, shelf, [[26.3, -23.4], [26.2, -25.8], [26.52, -26.9]], 0), ["wait", 2], ["look", null], ["walk", [[26.45, -29.2]], 0.8, 0], ["look", [27.5, Y + 1.4, -29.2]], ["touch", 1, [27.2, Y + 1.12, -29.2], [-1, 0, 0], 0.8, 0.2, "palm", [0, 1, 0]], ["wait", 4], ["rest", 1, 0.7], ["walk", [[26.52, -26.9]], 0.8, 0]]; // prettier-ignore
  // she writes at her stand, then goes round and looks along every row of coats
  const [dx, dz] = DUNASTAND, page = [dx, Y + 1.1, dz - 0.62]; // prettier-ignore
  const pen = i => ["touch", 1, [dx - 0.08 + 0.05 * i, Y + 1.11, dz - 0.58], down, 0.5, 0.6, "palm", [0.3, 0, -1]];
  const duna = [["look", page], bend(0.14), pen(0), ["wait", 0.7], pen(1), ["wait", 0.6], pen(2), ["wait", 0.8], pen(0), ["wait", 0.7], pen(1), ["wait", 0.9], pen(3), ["wait", 1.2], pen(1), ["wait", 0.8], pen(2), ["wait", 1], bend(0), ["rest", 1, 0.7], ["look", null], ["wait", 0.6],
    ["walk", [[26.4, -32.2], [24.7, -30.4], [22.6, -28.25]], 0.95, Math.PI], ["look", [17, Y + 1.4, -28.25]], ["wait", 3], ["look", null], ["walk", [[22.4, -26.9], [22.5, -26.4]], 0.9, Math.PI], ["wait", 0.3], ["walk", [[22.6, -23.6], [22.6, -22.8]], 0.95, Math.PI], ["look", [17, Y + 1.4, -22.8]], ["wait", 2.6], ["look", null],
    ["walk", [[25.6, -23.6], [26.2, -26.0], [26.2, -31.4], [dx, dz]], 0.95, N], ["wait", 0.5]]; // prettier-ignore
  return {
    people: [
      { id: "ilo", ...FOLK.ilo, x: 18.3, z: -33.72, yaw: N },
      { id: "grell", ...FOLK.grell, x: 26.52, z: -26.9, yaw: 0, stance: { width: 0.16 } },
      { id: "duna", ...FOLK.duna, x: dx, z: dz, yaw: N },
    ],
    items: [
      { name: "grellbox", kind: "excrate", at: [27.42, Y + 1.0, -26.9], yaw: 0 },
      { name: "tackgun", kind: "tackgun", at: [27.5, Y + 1.05, -36.5], yaw: 0, hidden: true },
      { name: "stairbox", kind: "stairbox", at: [19.98, 0.3, -15.6], yaw: 0, hidden: true },
    ],
    scenes: Object.fromEntries(Object.entries({ ilo, grell, duna }).map(([id, steps]) => [id, { auto: true, loop: true, acts: { [id]: exQuiet(steps) } }])),
  };
}); // prettier-ignore

// ---------- where you are ----------
const heistMover = n => PLACE.movers.find(m => m.name === n);
const heistZone = (x = BODY.x, y = BODY.y, z = BODY.z) =>
  PLACE.id !== "well" || z > -6.1 || y > 1.5 ? "out" : z < -20.3 ? (x > UNDER.cage[0] && z < UNDER.cage[1] ? "corner" : "store") : y < -0.15 || (len2(x - SPIRAL.x, z - SPIRAL.z) < SPIRAL.r + 0.05 && x > 22.35) ? "stairs" : x < 15.2 ? "west" : "hall"; // prettier-ignore
const heistWrong = z => z === "stairs" || z === "store" || z === "corner"; // no place for a customer
const heistNear = () => PLACE.id === "well" && BODY.z < -5 && BODY.x > 8;
const heistAway = () => HEIST.mode === "away"; // he is at his wife's counter with Bodo, and doesn't see the stair
const HSTAND = () => [PAWN.hatch, PAWN.cage - 0.62];
const heistDressed = () => HEIST.apron && BODY.low < 0.4 && BODY.pace < 1.35 && !(FIGHT.on && gunNow && gunNow());
const heistTell = (text, secs = 2.4) => {
  const p = HEIST.p;
  if (!p || !text || (TALK.on && TALK.person === p)) return;
  // (from below you still hear him)
  const near = useSees(USE_CAM.eye, p.head());
  say(near ? p : { name: "Tamo", id: "tamo", voice: p.voice, at: [...p.head()], where: BODY.y < -1 ? "upstairs" : "in the shop" }, text, secs);
};
function heistRun(steps, then, o = {}) {
  if (PLACE !== HEIST.place) return; // (you are somewhere else by now: a save was loaded)
  const p = HEIST.p;
  if (SCENES.actors.tamo && !SHOP.held && SCENES.actors.tamo.loop) SHOP.held = SCENES.actors.tamo;
  for (const i of [0, 1]) armRest(p, i, 0.5);
  p.leanWant = p.twistWant = p.tiltWant = 0;
  if (!o.look) p.look_ = null;
  actorRun("tamo", steps, false, then);
}
// this one takes the stair: their feet follow the ground, and they stand on what is under them
const heistFeet = p => p.stairs || ((p.stairs = true), (p.base = PLACE.ground(p.x, p.z)));
const heistMode = m => ((HEIST.mode = m), (HEIST.t = 0));
function heistFront() {
  const p = HEIST.p, s = HSTAND(), back = () => (heistMode("front"), (p.face = Math.PI / 2), shopGoOn(p)); // prettier-ignore
  if (len2(p.x - s[0], p.z - s[1]) < 0.3) return back();
  // (he is still at his wife's counter: he walks back)
  heistMode("busy");
  heistRun([["look", null], ["walk", [...(p.z > -10 ? [...TAMOWAY].reverse().slice(1) : []), s], 1.0, Math.PI / 2]], back);
}

// ---------- the coats: they hide you, and give way to whoever goes through ----------
const storeRow = z => UNDER.coats.find(q => Math.abs(z - q) < 0.36);
// is there a row of coats between (x, z) and you, or are you in one? From a step away nothing hides you
function storeVeil(x, z) {
  if (BODY.y > -2 || BODY.z > -20.6 || len2(x - BODY.x, z - BODY.z) < 1.15) return false;
  for (const q of UNDER.coats) {
    if (Math.abs(BODY.z - q) < 0.36 && BODY.x > 16.1 && BODY.x < 22.1) return true;
    if (z > q === BODY.z > q) continue;
    const u = lerp(x, BODY.x, (q - z) / (BODY.z - z));
    if (u > 16.2 && u < 22) return true;
  }
  return false;
}
function storeCoats(dt) {
  const R = HEIST.under;
  if (!R || !R.coats || BODY.y > -1) return;
  let soft = 0;
  for (const c of R.coats) {
    let to = 0, k = 0; // prettier-ignore
    for (const id of ["you", ...STORE_CREW]) {
      const p = id === "you" ? BODY : HEIST.crew[id];
      if (!p || (p !== BODY && (p.hidden || p.base > -2))) continue;
      const dz = Math.abs(p.z - c.z), dx = c.x - p.x; // prettier-ignore
      if (dz > 0.62 || Math.abs(dx) > 0.45) continue;
      const q = 1 - smooth(clamp((dz - 0.2) / 0.42, 0, 1));
      to += (dx >= 0 ? 1 : -1) * (0.45 - Math.abs(dx)) * 0.8 * q;
      if (p === BODY) k = Math.max(k, q);
    }
    if (!to && !c.on) continue;
    const was = c.a;
    c.v += ((to - c.a) * 46 - c.v * 7.5) * dt;
    c.a += c.v * dt;
    if (k > 0.5 && !c.hit) ((c.hit = true), soft++);
    if (k < 0.1) c.hit = false;
    c.b = clamp(-c.v * 0.16, -0.5, 0.5);
    c.on = to !== 0 || Math.abs(c.a) > 0.002 || Math.abs(c.v) > 0.004;
    if (!c.on) c.a = c.b = c.v = 0;
    if (c.a !== was || !c.on) storeCoatSet(c);
  }
  if (soft && !(HEIST.cloth > 0)) ((HEIST.cloth = 0.5), sfx("cloth", [BODY.x, BODY.y + 1.3, BODY.z], 0.5));
  HEIST.cloth = Math.max(0, (HEIST.cloth || 0) - dt);
}

// ---------- what they see and hear ----------
const HEYE = [0, 0, 0];
// how well this one sees you now: 0 not at all; at 1 a second passes before they know
function heistSees(p) {
  const e = p.head(), x = BODY.x - e[0], z = BODY.z - e[2], d = len2(x, z) || 1; // prettier-ignore
  if (d > 11 || Math.abs((p.base || 0) - BODY.y) > 1.6) return 0;
  const off = Math.abs(turnTo(p.headYaw !== undefined ? p.yaw - p.headYaw * 0.8 : p.yaw, Math.atan2(z, x)));
  if (off > (d < 1.6 ? 1.75 : 1.3) || storeVeil(p.x, p.z)) return 0;
  vset(HEYE, BODY.x, BODY.y + lerp(1.5, 0.82, BODY.low), BODY.z);
  if (!useSees(e, HEYE)) return 0;
  // in an apron, walking like everybody: only your face gives you away, and only close by
  if (heistDressed()) return d > (HEIST.box ? 1.15 : 1.9) || off > 0.9 ? 0 : 0.7;
  const r = 2.6 * lerp(1, Math.min(1, 0.6 + BODY.pace * 0.4), BODY.low) * (1 - Math.min(d, 10) / 11) * lerp(0.25, 1, HEIST.light) * lerp(1, 0.4, BODY.low) * lerp(1, 0.4, smooth(clamp((off - 0.35) / 0.8, 0, 1))); // prettier-ignore
  return d < 1.6 ? Math.max(2.2, r) : r;
}
const HUHS = ["Hm?", "Is somebody there?", "What was that?"];
function heistEyes(dt, zone) {
  const H = HEIST;
  if ((H.lightT -= dt) < 0) ((H.lightT = 0.15), (H.light = clamp(lightAt(BODY.x, BODY.y + 1, BODY.z) * 1.5, 0, 1)));
  if ((zone !== "store" && zone !== "corner") || H.ride) return;
  for (const id of STORE_CREW) {
    const p = H.crew[id];
    if (!p || p.hidden || p.lies || !(p.base < -2) || H.quiet[id]) continue;
    const was = H.eyes[id] || 0, r = heistSees(p), now = (H.eyes[id] = clamp(was + (r ? r : -0.16) * dt, 0, 1)); // prettier-ignore
    if (now > 0.32 && was <= 0.32) (mindGlance(p, [BODY.x, BODY.y + 1.2, BODY.z], 1.6), sfx("cloth", p.head(), 0.4), H.huh > 0 || ((H.huh = 9), say(p, heistDressed() ? "Who are you?" : HUHS[(H.huhs = ((H.huhs ?? -1) + 1) % 3)], 1.8))); // prettier-ignore
    else if (now > 0.32 && r && !(p.lookBack > 0)) mindGlance(p, [BODY.x, BODY.y + 1.2, BODY.z], 0.8);
    if (now >= 1) return heistSeen(p);
  }
}
// a sound down there: they look to where it came from
function heistNoise(x, z, far) {
  if (PLACE.id !== "well" || z > -20.6 || !HEIST.crew) return;
  for (const id of STORE_CREW) {
    const p = HEIST.crew[id];
    if (!p || p.hidden || p.lies || !(p.base < -2) || HEIST.quiet[id] || len2(p.x - x, p.z - z) > far) continue;
    HEIST.eyes[id] = Math.min(0.8, (HEIST.eyes[id] || 0) + 0.12);
    mindGlance(p, [x, UNDER.y + 1.2, z], 1.8);
  }
}
// your feet: how loud
function heistSteps(dt, zone) {
  if (!BODY.ground || BODY.pose || (zone !== "store" && zone !== "corner")) return;
  if ((HEIST.step += len2(BODY.vx, BODY.vz) * dt) < 0.72) return;
  HEIST.step = 0;
  if (heistDressed()) return;
  const soft = typeof skill === "function" && skill("silent");
  heistNoise(BODY.x, BODY.z, BODY.low > 0.5 ? 0.9 : BODY.pace > 1.35 ? 7.5 : soft ? 1.2 : 2.1);
}

// ---------- one of them knows you don't belong there ----------
const heistCarry = () => fact("heist.letter") || fact("heist.took"); // you have something of his from down there
function heistSeen(p) {
  const H = HEIST;
  H.eyes[p.id] = 0;
  if (H.quiet[p.id] || H.mode === "shout" || TALK.on) return;
  H.quiet[p.id] = true;
  factSet("heist.seenBy", p.id);
  if (p.id === "grell" && !TOWNGUN.on) return grellTalk();
  heistTurn(p);
}
// this one turns on you: runs to tell, shouts, or picks up a bar. Whatever they do, Tamo hears of it, unless they are down before that
function heistTurn(p, not = []) {
  p.hushed = false;
  const how = personReact(p, "saw", { to: HSTAND(), brave: true, not, alarm: () => p.hushed || heistAlarm(p) }), secs = { freeze: 4, flee: 5, fight: 3.5 }[how]; // prettier-ignore
  sfx("foeCall", p.pos, 0.8);
  if (!fact("heist.toldSeen")) (factSet("heist.toldSeen"), hudTell(how === "tell" ? `Seen. Stop ${p.name} before Tamo hears it` : folkOwn().length ? "Seen. Quiet them, or run" : "Seen. Run, or hide in the coats", 4));
  if (how === "tell") heistStopRow(p);
  if (!secs) return;
  mindFeel(p.id, how === "fight" ? { anger: 20 } : { fear: 30 });
  worldAfter(secs, () => {
    if (p.lies || p.hidden || HEIST.mode === "shout" || (how === "fight" && !TOWNGUN.foes.some(D => D.p === p && !D.f.dead))) return;
    if (how === "freeze") say(p, "Tamo... TAMO! Somebody's here!", 2.6);
    heistAlarm(p);
  });
}
// this one runs to tell Tamo: catch up, and you can talk them out of it
function heistStopRow(p) {
  const here = PLACE, U = { name: p.name, at: () => p.neck.p, near: 2.2, say: () => (HEIST.mode !== "shout" && !p.lies && !TALK.on ? "Stop them" : ""), go: () => heistStop(p, U) }; // prettier-ignore
  PLACE.uses.push(U);
  worldWhen(t => PLACE !== here || t > 24 || p.lies || HEIST.mode === "shout", () => (here.uses = here.uses.filter(u => u !== U)));
}
function heistStop(p, U) {
  const n = 4; // prettier-ignore
  let ok = false;
  p.path = null;
  personLook(p, "you");
  const end = () => ((ok = p.hushed = true), (PLACE.uses = PLACE.uses.filter(u => u !== U)));
  jobTalk(p.id, "a", {
    a: {
      say: ["Let me by. Tamo has to know."],
      opts: [
        [`${n} cells, and you saw nobody`, "paid", () => (choicePay(n), mindDid("tip", p.id), end()), { need: () => QUEST.cells >= n }],
        ["He took something of mine. I'm only taking it back", "talk", () => mindPush(p.id, "duty", { hard: 30 }) && end()],
        ["One word, and I know where you sleep", "scare", () => mindPush(p.id, "threat") && end()],
      ],
    },
    paid: { say: ["...Then be gone before I count to a hundred."] },
    talk: { get say() { return [ok ? "...That sounds like him. Quick, then." : "Everybody says that."]; } },
    scare: { get say() { return [ok ? "...I saw nobody. Nobody." : "TAMO!"]; } },
  }, () => {
    if (ok) return void (personLook(p, null), TOWN.held[p.id] ? (TOWN.held[p.id].left = 0) : sceneStart(p.id));
    if (HEIST.mode !== "shout" && !p.lies) (personRun(p, ...HSTAND()), sfx("foeCall", p.pos, 0.8));
  }); // prettier-ignore
}
// he wants cells for it
function grellTalk() {
  const p = HEIST.crew.grell, n = 5; // prettier-ignore
  let then = null;
  armRest(p, 1, 0.4);
  const was = SCENES.actors.grell;
  delete SCENES.actors.grell;
  p.path = null;
  p.face = Math.atan2(BODY.z - p.z, BODY.x - p.x);
  personLook(p, "you");
  bodyGaze(() => p.neck.p, 0.9);
  talkOpen(
    p,
    {
      start: "a",
      nodes: {
        a: {
          say: ["Hey. You don't work here.", "Five cells, and I never saw you."],
          opts: [
            ["Here are five cells", "paid", () => ((QUEST.cells -= n), (QUEST.showCells = 4), sfx("cell", null, 0.6), factSet("heist.grell", "paid"), mindDid("tip", "grell")), { need: () => QUEST.cells >= n }],
            ["You'd lose your job too. I say you let me in", "press", () => factSet("heist.grell", "pressed")],
            ["No", "no", () => (then = () => heistTurn(p, ["freeze"]))],
          ],
        },
        paid: { say: ["Nice doing business. The locker sticks. Pull it hard."], next: null },
        press: { say: ["...You would, too. Go. Be quick."], next: null },
        no: { say: ["Then you don't walk out of here."], next: null },
      },
    },
    () => (personLook(p, null), was && (was.A = { t: 0, fresh: true }) && (SCENES.actors.grell = was), then && then()),
  ); // prettier-ignore
}
// it is known: Tamo calls the guards. They come in through the shop, and down the stair
function heistAlarm(by, kind = heistCarry() ? "theft" : "trespass") {
  const H = HEIST, p = H.p; // prettier-ignore
  if (H.mode === "shout" || PLACE.id !== "well" || !p) return;
  if (H.box) heistBoxDown();
  if (["away", "busy"].includes(H.mode) && len2(choiceWho("bodo").x - 24.98, choiceWho("bodo").z + 14.36) > 0.6) bodoBack();
  heistMode("shout");
  H.apron && heistApron(false);
  factAdd("heist.caught");
  factSet("heist.mad", kind);
  mindFeel("tamo", { trust: -20, anger: 25 });
  crimeDone(kind, { of: "tamo", at: [BODY.x, BODY.y, BODY.z], seen: true });
  heistRun([["look", [24, 0.5, -18.5]], ["face", -Math.PI / 2], ["wait", 999]], null, { look: true });
  heistTell(by && by.id === "tamo" ? "Out of there! Guards! GUARDS!" : "Somebody is in my store! Guards! GUARDS!", 3);
  if (typeof lawGuardsCome === "function") lawGuardsCome([BODY.x, 0, BODY.z], 4.5, true);
  worldAfter(2.2, () => HEIST.mode === "shout" && heistWrong(heistZone()) && hudTell("The guards are coming. Get out, or hide in the coats", 4.5));
  // (and everybody down there knows it now: who dares comes at you, the others get away from you)
  STORE_CREW.forEach((id, i) => {
    const q = H.crew[id];
    if (!q || q === by || H.quiet[id] || !(q.base < -2)) return;
    H.quiet[id] = true;
    worldAfter(0.8 + i * 0.6, () => HEIST.mode === "shout" && !q.lies && !q.hidden && !["stop", "fight"].includes(LAW.mode) && personReact(q, "saw", { brave: true, alarm: () => 0, to: HSTAND(), not: BODY.y < -2 ? [] : ["fight"] }));
  });
}
function heistShouting() {
  const H = HEIST, busy = LAW.mode || LAW.soon, out = !heistWrong(heistZone()); // prettier-ignore
  if (out && len2(BODY.x - H.p.x, BODY.z - H.p.z) < 6) H.p.face = Math.atan2(BODY.z - H.p.z, BODY.x - H.p.x);
  if ((H.t > 22 && !busy && out) || H.t > 100) ((H.quiet = {}), (H.eyes = {}), heistFront());
}

// ---------- his eyes on the stair ----------
// you are on the stair, and nobody let you: he looks round now and then
function heistStair(dt, zone) {
  const H = HEIST, p = H.p; // prettier-ignore
  const g = H.gate, near = len2(BODY.x - 22.0, BODY.z + 19.2), byGate = near < 1.7 && BODY.y > -0.2 && BODY.x < 22.3; // prettier-ignore
  // the gate: it opens for who works here, and falls shut behind them
  if (g) {
    const crew = [...STORE_CREW.map(id => H.crew[id]), ...LAW.men].some(q => q && !q.hidden && Math.abs((q.base || 0) + 0.1) < 0.5 && len2(q.x - 22.2, q.z + 19.2) < 1.25);
    const want = crew || H.open > 0 || (H.mode === "shout" && near < 1.5);
    if (!!g.want !== want) (doorSet(g, want), sfx("rattle", g.at, 0.35));
    if (near < 1.5) H.open = Math.max(H.open, H.open > 0 ? 0.6 : 0);
    H.open = Math.max(0, H.open - dt);
  }
  if (H.mode !== "front" && H.mode !== "warn") return;
  // every ten seconds or so he looks over his shoulder
  if ((H.peek -= dt) < 0) ((H.peek = 9 + 4 * hash(H.t)), (H.peeks = 1.9), !(p.lookBack > 0) && !TALK.on && mindGlance(p, [22.4, 0.9, -18.8], 1.9));
  H.peeks -= dt;
  if (TALK.on || heistDressed() || H.ride) return void (H.stairT = 0);
  const sees = (H.peeks > 0 || H.mode === "warn") && zone === "stairs" && BODY.y > -1.3 && useSees(p.head(), vset(HEYE, BODY.x, BODY.y + lerp(1.5, 0.82, BODY.low), BODY.z)); // prettier-ignore
  if (H.mode === "warn") {
    if (zone !== "stairs" && zone !== "store") return void heistFront();
    if (H.t > 4.5) heistAlarm(p, "trespass");
    return;
  }
  if (!sees && !(byGate && H.peeks > 0 && BODY.low < 0.4)) return void (H.stairT = Math.max(0, (H.stairT || 0) - dt));
  if ((H.stairT = (H.stairT || 0) + dt) < 0.5) return;
  H.stairT = 0;
  if (!sees) return; // (at the gate he only looks at you)
  heistMode("warn");
  bodyGaze(() => p.neck.p, 0.7);
  heistTell("Hey! Off my stairs. Now.", 2.6);
  heistRun([["look", "you"], ["face", -Math.PI / 2 - 0.3], ["wait", 99]], null, { look: true });
}
// you put your hand on the gate
function heistGate() {
  const H = HEIST, p = H.p, inside = BODY.x > 22.3; // prettier-ignore
  const open = () => (H.open = 2.6);
  if (inside || heistAway() || H.mode === "shout" || H.mode === "busy") return void (open(), inside && !heistDressed() && !heistAway() && (H.peek = Math.min(H.peek, 1.2)));
  mindGlance(p, "you", 2);
  if (H.apron && H.box) return void (open(), H.said.steps || ((H.said.steps = 1), worldAfter(0.4, () => heistTell("Mind the steps.", 1.8))));
  if (H.apron) return heistTell("Don't go down with empty hands. Take one of those boxes.", 3);
  heistTell(["Not there. Only the people who work for me go down.", "I said no.", "Do you want me to call the guards?"][Math.min(2, H.said.no || 0)], 2.8);
  H.said.no = (H.said.no || 0) + 1;
  hudTell("The gate stays shut. Only his own people go down, and what they carry.", 3.6); // (you may stand with your back to him)
}

// ---------- dressed as one of them: an apron, and a box ----------
function heistApron(on) {
  const H = HEIST;
  if (H.apron === on) return;
  H.apron = on;
  sfx("cloth", null, 1);
  for (const m of H.aprons) m.hidden = on && m === (H.took ||= m);
  if (!on) H.took = null;
  if (on) hudTell("From a distance you look like one of them. Up close they see your face", 4.5);
  if (H.box || H.ride || !H.bib) return void (H.wear = null); // (your hands are busy)
  H.wear = { t: 0, on };
  for (const s of [-1, 1]) handTouch(s, { at: () => { const w = heistBibAt(), c = Math.cos(BODY.yaw), q = Math.sin(BODY.yaw); return vecOf(w[0] - q * 0.15 * s, w[1] + 0.005, w[2] + c * 0.15 * s); }, n: [0, 1, 0], along: () => vecOf(Math.cos(BODY.yaw), 0.1, Math.sin(BODY.yaw)), form: "flat" }, 0.22); // prettier-ignore
}
// where the top edge of the apron is while you put it on (or take it off): up from below into the picture, over your head's way, and down to your chest
const WEAR = 0.85;
const BIBWAY = [[0, 0.34, -0.62], [0.22, 0.46, -0.3], [0.45, 0.4, -0.14], [0.66, 0.25, -0.34], [WEAR, 0.13, -0.66]]; // [time, ahead, under your eyes]
function heistBibAt() {
  const H = HEIST, w = H.wear, t = w ? (w.on ? w.t : WEAR - w.t) : 0, S = BODY.see; // prettier-ignore
  const off = bodyPoseAt(BIBWAY, t, 1), drop = bodyPoseAt(BIBWAY, t, 2); // prettier-ignore
  return [S.x + Math.cos(BODY.yaw) * off, S.y + BODY.lift + lerp(WALK.eye, WALK.eyeLow, S.low) + drop, S.z + Math.sin(BODY.yaw) * off]; // prettier-ignore
}
// the box before your belly, a hand flat on each side of it; it goes where your body goes, not where your eyes look
const HBOX = { off: 0.44, top: 0.215, high: 0.29, half: 0.207, up: 0.75, down: 0.7 };
const PILEBOX = [19.98, 0.3, -15.6];
function heistBoxHeld() {
  const S = BODY.see, c = Math.cos(BODY.yaw), s = Math.sin(BODY.yaw); // prettier-ignore
  const eye = S.y + BODY.lift + lerp(WALK.eye, WALK.eyeLow, S.low), bob = 0.011 * Math.sin(S.step * Math.PI * 2) * Math.min(1, S.pace); // prettier-ignore
  return [S.x + c * HBOX.off, eye - HBOX.top - HBOX.high + bob, S.z + s * HBOX.off];
}
// where the box is now, and which way it is turned: in your hands, or on its way up or down
function heistBoxAt() {
  const H = HEIST, m = H.boxMove, held = heistBoxHeld(); // prettier-ignore
  if (!m) return { p: held, yaw: BODY.yaw };
  const k = smooth(clamp(m.t / m.secs, 0, 1)), a = m.up ? m.at : held, b = m.up ? held : m.at; // prettier-ignore
  const ya = m.up ? m.yaw : BODY.yaw, yb = m.up ? BODY.yaw : m.yaw;
  const p = [0, 1, 2].map(i => lerp(a[i], b[i], k));
  p[1] += Math.sin(Math.PI * k) * 0.12;
  return { p, yaw: ya + turnTo(ya, yb) * k };
}
// (the pile's own top box goes when you first lift one off it)
function heistPileTake() {
  for (const r of PLACE.rooms)
    for (const b of r.list) if (!b.gone && b.a[1] > 0.29 && b.b[1] < 0.6 && Math.abs((b.a[0] + b.b[0]) / 2 - PILEBOX[0]) < 0.03 && Math.abs((b.a[2] + b.b[2]) / 2 - PILEBOX[2]) < 0.03) boxGone(b, r); // prettier-ignore
}
function heistBoxUp() {
  const H = HEIST, it = SCENES.items.stairbox; // prettier-ignore
  if (H.box) return;
  if (GEAR.hand) gearPocket(true);
  H.wear = null;
  // (from where you left it, if that is in reach; else off the pile)
  const near = it.show && len2(it.F.p[0] - BODY.x, it.F.p[2] - BODY.z) < 1.5 && Math.abs(it.F.p[1] - BODY.y) < 1.2;
  if (!near) heistPileTake();
  H.boxMove = { up: true, t: 0, secs: HBOX.up, at: near ? [...it.F.p] : [...PILEBOX], yaw: near ? Math.atan2(it.F.z[2], it.F.z[0]) : Math.PI / 2 };
  // (it looks the same from behind: turn it the short way, or your hands would cross)
  if (Math.abs(turnTo(BODY.yaw, H.boxMove.yaw)) > Math.PI / 2) H.boxMove.yaw += Math.PI;
  H.box = it;
  it.show = true;
  sfx("crate", H.boxMove.at, 0.4);
  for (const s of [-1, 1]) handTouch(s, { at: () => { const { p, yaw } = heistBoxAt(), c = Math.cos(yaw), q = Math.sin(yaw); return vecOf(p[0] + c * 0.055 - q * HBOX.half * s, p[1] + HBOX.high - 0.032, p[2] + q * 0.055 + c * HBOX.half * s); }, n: () => vecOf(-Math.sin(heistBoxAt().yaw) * s, 0, Math.cos(heistBoxAt().yaw) * s), along: () => vecOf(Math.cos(heistBoxAt().yaw), 0.12, Math.sin(heistBoxAt().yaw)), form: "flat" }, 0.3); // prettier-ignore
  heistPlace();
}
// down: onto `at` (a table) with both hands, or dropped before your feet when something else wants you
function heistBoxDown(at) {
  const H = HEIST, it = H.box; // prettier-ignore
  if (!it) return;
  if (at) return void (H.boxMove && !H.boxMove.up) || void (H.boxMove = { up: false, t: 0, secs: HBOX.down, at: [...at], yaw: BODY.yaw });
  const c = Math.cos(BODY.yaw), s = Math.sin(BODY.yaw); // prettier-ignore
  heistBoxLeft([BODY.x + c * 0.55, BODY.y, BODY.z + s * 0.55], BODY.yaw);
}
function heistBoxLeft(at, yaw) {
  const H = HEIST, it = H.box; // prettier-ignore
  H.box = H.boxMove = null;
  heistStepTo();
  for (const s of [-1, 1]) handFree(s);
  itemSet(it, at, yaw);
  frameMat(it.m, it.F);
  sfx("crate", it.F.p, 0.45);
}
// lifting it off the low pile, or setting it down, you bend to it: your eyes (and shoulders) go down and come up again
const heistDip = () => { const m = HEIST.boxMove; return m ? (HEIST.boxMove.up ? 0.42 : 0.16) * Math.sin(Math.PI * clamp(m.t / m.secs, 0, 1)) * clamp(1.6 - m.at[1] + BODY.y, 0.3, 1) : 0; }; // prettier-ignore
// and you step up to it, so that your arms need not stretch
function heistStepTo() {
  const H = HEIST, m = H.boxMove, dx = m ? m.at[0] - BODY.x : 0, dz = m ? m.at[2] - BODY.z : 0, d = len2(dx, dz); // prettier-ignore
  if (m && d > 0.62 && m.t < m.secs * (m.up ? 0.45 : 0.85)) INPUT.to = H.stepTo = [(dx / d) * 1.3, (dz / d) * 1.3];
  else if (H.stepTo) {
    if (INPUT.to === H.stepTo) INPUT.to = null;
    H.stepTo = null;
  }
}
// put the box and the apron where they are in this picture (called again for every frame drawn, so that they never lag behind your eyes)
function heistPlace() {
  const H = HEIST;
  if (H.place !== PLACE) return;
  if (H.box) {
    const { p, yaw } = heistBoxAt();
    itemSet(H.box, p, yaw);
    frameMat(H.box.m, H.box.F);
  }
  if (H.bib) {
    H.bib.hidden = !H.wear;
    if (H.wear) (tamoMat(H.bib, heistBibAt(), Math.PI / 2 - BODY.yaw), (H.bib.room = roomAt(BODY.x, BODY.y + 1, BODY.z) || H.bib.room));
  }
}
function heistBoxTick(dt) {
  const H = HEIST;
  if (H.wear && (H.wear.t += dt) >= WEAR) {
    H.wear = null;
    if (!H.box) for (const s of [-1, 1]) handFree(s, 0.2);
  }
  if (!H.box) return void (H.wear && heistPlace());
  const m = H.boxMove;
  if (m) m.t += dt;
  heistStepTo();
  if (m && !m.up && m.t >= m.secs) return heistBoxLeft(m.at, m.yaw);
  if (m && m.up && m.t >= m.secs) H.boxMove = null;
  heistPlace();
  if (BODY.pose || BODY.low > 0.6) heistBoxDown();
}

// ---------- away from his counter: Bodo and the scale ----------
function bodoTalk() {
  const b = choiceWho("bodo");
  let then = null;
  jobTalk("bodo", HEIST.said.bodo ? "again" : "a", {
    a: { say: ["It was ninety when I packed it. Her scale says eighty."], opts: [["It's Tamo's scale. Make him weigh it again", "go", () => (then = bodoGo)], ["Bad luck", null]] },
    again: { say: ["Eighty again! I still don't believe it."], opts: [["Then ask him once more", "go", () => (then = bodoGo)], ["Maybe it is eighty", null]] },
    go: { say: ["You're right. He can weigh it with his own hands!"], next: null },
  }, () => then && then()); // prettier-ignore
  void b;
}
const BODOWAY = [[26.2, -14.0], [26.1, -10.8], [24.3, -10.55]];
const TAMOWAY = [[22.0, -12.5], [21.75, -10.6], [21.5, -8.6], [20.3, -8.45]];
function bodoGo() {
  const H = HEIST;
  if (H.mode !== "front" && H.mode !== "warn") return;
  H.said.bodo = (H.said.bodo || 0) + 1;
  heistMode("busy");
  jobAct("bodo", [["look", null], ["walk", BODOWAY, 1.15, -Math.PI / 2], ["look", () => H.p.neck.p], ["say", "Tamo! Your scale is wrong. It was ninety!", 2.6], ["wait", 2.6], ["call", () => tamoGoes()], ["wait", 1.5], ["walk", [[22.0, -9.6], [21.3, -7.9]], 1.05, Math.PI + 0.3], ["look", () => H.p.neck.p], ["wait", 6], ["say", "Ninety! I packed it myself!", 2.2], ["wait", 14], ["say", "Then your wife's scale is wrong too!", 2.4], ["wait", 999]], false); // prettier-ignore
  for (const i of [0, 1]) armRest(choiceWho("bodo"), i, 0.5);
}
function tamoGoes() {
  const H = HEIST;
  heistTell("My scale is never wrong. Come. We weigh it at Sunna's.", 2.8);
  heistRun([["wait", 0.8], ["walk", TAMOWAY, 1.0, Math.PI + 0.2], ["call", () => heistMode("away")], ["look", [20.2, 1.1, -9.3]], ["wait", 3], ["say", "Look. Eighty. You see it?", 2.2], ["wait", 12], ["say", "Once more, then. Slowly.", 2.2], ["wait", 17], ["say", "Eighty. Now let me work.", 2.2], ["wait", 1.5], ["call", () => (heistMode("busy"), bodoBack())], ["walk", [...TAMOWAY].reverse().slice(1).concat([HSTAND()]), 1.0, Math.PI / 2]], () => heistFront()); // prettier-ignore
}
const bodoBack = () => jobAct("bodo", [["look", null], ["walk", [[22.0, -9.6], ...[...BODOWAY].reverse().slice(1), [24.98, -14.36]], 1.0, Math.PI / 2]], false, () => sceneStart("bodo"));

// ---------- the gun comes up: Duna fetches it, and lays it on the counter ----------
const TGUN = () => [PAWN.hatch - 0.86, 0.984, PAWN.cage - 0.06];
function heistFetch() {
  const H = HEIST, d = H.crew.duna, it = SCENES.items.tackgun, put = TGUN(), stand = [put[0], PAWN.cage - 0.66]; // prettier-ignore
  heistMode("busy");
  heistRun([["look", "you"], ["wait", 2], ["look", [22.4, 1, -18.8]], ["wait", 60]], null, { look: true });
  const lay = () => {
    if (PLACE !== H.place || H.laid) return;
    H.laid = true;
    if (d) armRest(d, 1, 0.5);
    ((it.by = null), itemSet(it, put, 1.2), (it.show = true));
    sfx("rattle", put, 0.3);
    heistTell("There. Eight shots. Don't point it at anybody in here.", 3);
    worldAfter(3, () => heistFront());
  };
  H.laid = false;
  H.gun.hidden = true;
  if (d && !d.lies && !d.hidden && d.base < -2 && !TOWN.held.duna) {
    H.quiet.duna = true;
    jobAct("duna", [["look", null], ["walk", [[29.8, -32.4], [29.8, -34.3], FARLOCKER], 1.9, -Math.PI / 2], ["touch", 1, [27.6, UNDER.y + 1.2, -36.3], [0, 0, 1], 0.4, 0.2, "palm", [0, 1, 0]], ["take", 1, "tackgun"], ["show", "tackgun", true], ["hold", 1, [-0.12, 0.1, 0.3], [0.2, 0.1, 1], [0, -1, 0], 0.4, 0.4],
      ["walk", [[29.8, -34.3], [29.8, -32.4], [26.3, -31.5], [25.4, -23.4], ...STAIRUP, [21.6, -14.5], [22.0, -12.9], stand], 1.9, Math.PI / 2], ["look", put], ["set", "leanWant", 0.16], ["put", 1, "tackgun", put, 1.2, 0.8], ["set", "leanWant", 0], ["call", lay], ["rest", 1, 0.5], ["wait", 1],
      ["walk", [[22.0, -12.9], [21.6, -14.5], ...STAIRDOWN, [26.2, -26], [26.2, -31.4], DUNASTAND], 1.0, -Math.PI / 2]], false, () => ((H.quiet.duna = false), sceneStart("duna"))); // prettier-ignore
  }
  worldWhen(t => H.laid || t > 40 || PLACE !== H.place, () => lay());
}

// ---------- down there: the locker, and the red coat ----------
function heistLocker() {
  const H = HEIST, K = H.under && H.under.locker; // prettier-ignore
  if (!K) return;
  if (K.open !== K.to) ((K.open += clamp(K.to - K.open, -dtOf * 1.4, dtOf * 1.4)), storeDoorSet(K));
  const here = heistZone() === "corner" && !K.to && !TALK.on && !BODY.pose && !H.box && len2(BODY.x - 27.6, BODY.z + 35.9) < 1.5;
  if (!here) return void (H.act && ((H.act = null), stageActStop()));
  if (H.act) return;
  H.act = stageAct({
    say: "Open the locker", at: [27.85, UNDER.y + 1.0, -36.3], near: 1.7, secs: fact("heist.grell") === "paid" ? 1.6 : 2.8, most: 1e9,
    tick: (k, on) => {
      if (on && !H.actHand) ((H.actHand = true), handTouch(1, { at: [27.86, UNDER.y + 0.93, -36.28], n: [0, 0, 1], form: "grip", along: [0, 1, 0] }, 0.3));
      if (!on && H.actHand) ((H.actHand = false), handFree(1));
      const n = Math.floor(k * 5);
      if (on && n > (H.tick ?? 0)) (sfx("lockerpick", [27.85, UNDER.y + 1, -36.3], 0.6), heistNoise(27.85, -36.3, 2.4));
      H.tick = n;
    },
    done: ok => {
      H.act = null;
      H.actHand = false;
      handFree(1);
      if (ok) ((K.to = 1), sfx("lockeropen", [27.6, UNDER.y + 1, -36.3], 0.8), heistNoise(27.6, -36.3, 3.6), factSet("heist.opened"));
    },
  }); // prettier-ignore
}
let dtOf = 1 / 60;
const heistOwed = () => tamoWants() && !fact("tamo.up") && ["bought", "secret"].includes(fact("tamo.won")); // yours, but not taken yet
const heistGunThere = () => tamoWants() && !heistOwed();
function letterTake() {
  factSet("heist.letter", true);
  storyKnow("secret", "letter");
  sfx("cloth", null, 0.8);
  worldAfter(0.5, () => letterRead());
}
function letterRead() {
  factSet("heist.letterRead", true);
  talkOpen({ ...youVoice(), name: "A letter" }, { start: "a", nodes: { a: { say: ["\"Tamo. Sunna counts every cell, but she doesn't count the evenings.", "Come to my counter when the lamps go down. Yours, Veya.\""], opts: [["Put it in your pocket", null]] } } }, () => 0); // prettier-ignore
}

// ---------- each tick ----------
function heistTick(dt) {
  if (PLACE.id !== "well") return;
  dtOf = dt;
  if (HEIST.place !== PLACE) heistOpen();
  const H = HEIST, p = (H.p = mindBody("tamo")); // prettier-ignore
  heistRow();
  if (!p) return void (H.ride && H.ride.tick(dt)); // (a ride must always end)
  H.t += dt;
  H.huh = Math.max(0, (H.huh || 0) - dt);
  const zone = heistZone();
  if (zone === "out") {
    if (H.apron) heistApron(false);
    if (H.box) heistBoxDown();
  }
  heistBoxTick(dt);
  if (H.ride && H.ride.tick) return H.ride.tick(dt);
  if (LAW.mode || LAW.soon) for (const q of LAW.men) if (q.z < -12) heistFeet(q);
  if (H.mode === "shout") heistShouting();
  if (!heistNear()) return;
  H.gun.hidden = !heistGunThere();
  storeCoats(dt);
  heistLocker();
  heistStair(dt, zone);
  if (TALK.on) return;
  heistSteps(dt, zone);
  heistEyes(dt, zone);
}
function heistOpen() {
  const crew = Object.fromEntries(STORE_CREW.map(id => [id, PEOPLE.find(q => q.id === id)]));
  Object.assign(HEIST, { place: PLACE, mode: "front", t: 0, crew, eyes: {}, quiet: {}, said: {}, apron: false, box: null, took: null, ride: null, act: null, actHand: false, wear: null, boxMove: null, stepTo: null, rode: false, step: 0, light: 0.6, lightT: 0, open: 0, peek: 6, peeks: 0, huh: 0, gate: heistMover("stairgate"), under: PLACE.rooms.find(r => r.name === "under") }); // prettier-ignore
  // (your gun is gone without a cell: sold, or left somewhere. It is back with him, once, and as the story's own)
  if (tamoWants() && !gearHas("tack")) heistAgain("lost");
  // what you paid for and did not take yet lies ready
  if (heistOwed()) worldAfter(1, () => { const it = SCENES.items.tackgun; (itemSet(it, TGUN(), 1.2), (it.show = true)); }); // prettier-ignore
  const g = (HEIST.gun = gearMake("tack"));
  gearSet(g, [27.62, UNDER.y + 1.02, -36.52], 0.2);
  g.hidden = true;
  PLACE.movers.push(g);
  // the aprons on their pegs: three by the way into the hall, one at the foot of the stair
  for (const id of STORE_CREW) if (crew[id]) heistFeet(crew[id]);
  HEIST.aprons = [[13.115, 1.68, -10.74, 0], [13.475, 1.68, -10.74, 0], [14.195, 1.68, -10.74, 0], [23.3, UNDER.y + 1.68, -21.06, Math.PI]].map(([x, y, z, yaw], i) => {
    const m = new Mover("apron" + i, PLACE.rooms.find(r => r.name === (i < 3 ? "pawn" : "under")), [x, y, z]), c = [DYE.sand, DYE.rust, DYE.umber, DYE.sand][i]; // prettier-ignore
    m.box(-0.012, -0.16, -0.01, 0.012, 0.02, 0.006, c.map(v => v * 0.7), { kind: "cloth", solid: false });
    m.box(-0.1, -0.42, -0.035, 0.1, -0.12, 0.01, c, { kind: "cloth", solid: false, wear: 1 });
    m.box(-0.17, -0.95, -0.05, 0.17, -0.38, 0.015, c, { kind: "cloth", solid: false, wear: 1 });
    m.box(-0.08, -0.66, 0.015, 0.08, -0.5, 0.024, c.map(v => v * 0.75), { kind: "cloth", solid: false, wear: 1 });
    tamoMat(((m.mat = new Float32Array(16)), m), [x, y, z], yaw);
    PLACE.movers.push(m);
    return m;
  });
  // the one you tie on yourself, seen only while you do it (heistApron)
  const bib = (HEIST.bib = new Mover("apronon", PLACE.rooms.find(r => r.name === "pawn"), [0, -5, 0]));
  bib.box(-0.14, -0.05, -0.008, 0.14, 0.012, 0.008, DYE.sand.map(v => v * 0.75), { kind: "cloth", solid: false });
  bib.box(-0.14, -0.2, -0.007, 0.14, -0.04, 0.006, DYE.sand, { kind: "cloth", solid: false, wear: 1 });
  bib.box(-0.19, -0.56, -0.006, 0.19, -0.19, 0.005, DYE.sand, { kind: "cloth", solid: false, wear: 1 });
  for (const s of [-0.13, 0.11]) bib.box(s, 0.01, -0.006, s + 0.02, 0.07, 0.006, DYE.umber, { kind: "cloth", solid: false });
  Object.assign(bib, { mat: new Float32Array(16), hidden: true });
  PLACE.movers.push(bib);
  heistRows();
}
// the lane guards took it off you, or you left it in their locker: they sell what they take, and he buys
function heistAgain(why) {
  if (!fact("heist.gun") || gearHas("tack") || fact("story.gunShown")) return;
  LEDGER.facts["heist.gun"] = LEDGER.facts["gun.way"] = LEDGER.facts["tamo.won"] = undefined;
  factSet("heist.again", why || true);
  factSet("tamo.up", true);
}
// ---------- what you can do there ----------
function heistRows() {
  const H = HEIST, U = UNDER, free = () => !TALK.on && !H.ride, dressed = () => (H.apron ? "Hang the apron back" : "Put on an apron"); // prettier-ignore
  const it = () => SCENES.items.tackgun;
  PLACE.uses.push(
    { name: "Aprons", at: [13.5, 1.4, -10.74], near: 1.9, say: () => (free() ? dressed() : ""), go: () => heistApron(!H.apron) },
    { name: "An apron", at: [23.3, U.y + 1.4, -21.06], near: 1.8, off: () => BODY.y > -2, say: () => (free() ? dressed() : ""), go: () => heistApron(!H.apron) },
    { name: "Boxes for the store", at: [19.98, 0.64, -15.6], near: 1.9, say: () => (free() && !H.box ? "Pick one up" : ""), go: () => (H.apron ? heistBoxUp() : (say(choiceWho("orsa"), "Those go down to the store. Leave them.", 2.4), storyKnow("back", "eyes"))) },
    { name: "The table", at: [28.4, U.y + 0.85, -21.6], near: 2, off: () => BODY.y > -2, say: () => (free() && H.box && !H.boxMove ? "Put the box down" : ""), go: () => heistBoxDown([28.4, U.y + 0.78, -21.6]) },
    { name: "The gate", at: () => vecOf(22.25, 0.8, -19.2), near: 1.8, off: () => BODY.y < -0.5 || (H.gate && H.gate.want), say: () => (free() ? "Open" : ""), go: heistGate },
    { name: "Bodo", at: () => (choiceWho("bodo") ? choiceWho("bodo").neck.p : [0, -50, 0]), near: 2.2, say: () => (free() && H.mode === "front" && len2(choiceWho("bodo").x - 24.98, choiceWho("bodo").z + 14.36) < 0.6 ? "Talk" : ""), go: bodoTalk },
    { name: "A red coat", at: [17.1, U.y + 1.45, U.coats[2]], near: 1.7, off: () => BODY.y > -2, say: () => (free() && !fact("heist.letterRead") && !fact("heist.letterGiven") ? "Go through its pockets" : ""), touch: { at: [17.1, U.y + 1.2, U.coats[2] + 0.08], n: [0, 0, 1], form: "take" }, go: letterTake },
    { name: "Your gun", at: [27.62, U.y + 1.1, -36.45], near: 1.7, off: () => !H.under.locker.to || H.gun.hidden, say: () => (free() ? "Take it" : ""), touch: { at: [27.62, U.y + 1.05, -36.46], n: [0, 1, 0.2], form: "take" }, go: () => (factSet("heist.took", true), (H.gun.hidden = true), gunGot("stolen")) },
    { name: "Your gun", at: () => vset((H.tgun ||= [0, 0, 0]), TGUN()[0], 1.02, TGUN()[2]), near: 2, off: () => !it() || !it().show || !!it().by || !fact("tamo.won") || !tamoWants(), say: () => (free() ? "Take it" : ""), touch: { at: () => TGUN().map((v, i) => v + (i === 1 ? 0.03 : 0)), n: [0, 1, 0], form: "take" }, go: () => ((it().show = false), gunGot(fact("tamo.won"))) },
    { name: "The big crate", at: [20.35, 0.86, -17.35], near: 1.9, say: () => (free() && !H.box && !H.rode && tamoWants() && typeof crateRide === "function" && ["front", "away"].includes(H.mode) ? "Climb in" : ""), go: () => crateRide() },
  ); // prettier-ignore
}
// his own row (content/well-shops.js puts it there, sometimes after we have opened): wrapped as soon as it is there
function heistRow() {
  const row = PLACE.uses.find(u => u.name === "Tamo");
  if (row && !row.gun) {
    row.gun = true;
    // (while you are after the gun he talks about that: tamoTalk. F: his trade)
    const say0 = row.say, go0 = row.go, off = () => HEIST.mode !== "front"; // prettier-ignore
    row.say = () => (off() ? "" : say0());
    row.go = () => (tamoWants() ? tamoTalk() : go0());
    row.say2 = () => (off() || !tamoWants() || !say0() ? "" : "Trade");
    row.go2 = () => go0();
  }
}
// the trade screen (js/40-trade.js): the gun is among his goods, and the letter is something to use on him
SHOPS.tamo.extra = () => (tamoWants() && fact("tamo.asked") && HEIST.mode === "front" ? [{ thing: "tack", gun: true, full: tamoPrice(), least: tamoPrice(), say: fact("tamo.up") ? "Your own gun. It came back to him." : "It is in the locker, down in his store. Pay, and it comes up.", note: fact("tamo.up") ? "It came back" : "In the store", got: o => worldWhen(() => !TALK.on, () => (tamoDeal("bought", 0), factSet("heist.paid", o.cells))) }] : []); // prettier-ignore
TRADE_KNOW.tamo = {
  pieces: () => (tamoWants() && hasLetter() ? [{ id: "secret", name: "Veya's letter", say: "Veya writes to him about their evenings. His wife stands four steps away." }] : []),
  press: () => (worldWhen(() => !TALK.on, () => tamoDeal("secret")), { shut: true, ok: true, say: "Not so loud! Take the gun. And give me that letter." }),
}; // prettier-ignore
// ---------- hung into the game ----------
addEventListener("load", () => {
  const hands0 = handsPlace;
  handsPlace = cam => ((HEIST.box || HEIST.wear) && heistPlace(), hands0(cam));
  const cam0 = bodyCam;
  bodyCam = t => { const C = cam0(t); if (HEIST.boxMove && HEIST.place === PLACE) C.eye[1] -= heistDip(); return C; }; // prettier-ignore
  const tick0 = sceneTick, noise0 = gearNoise, read0 = saveRead, hid0 = bodyHidden; // prettier-ignore
  sceneTick = dt => (tick0(dt), callSafe("heist", heistTick, dt));
  gearNoise = (at, far = 8) => (noise0(at, far), heistNoise(at[0], at[2], far));
  bodyHidden = (x, z) => hid0(x, z) || (PLACE.id === "well" && storeVeil(x, z)); // (the coats hide you from the guards too)
  // (saves from before: when the gun hung on a chain, and his store was a place of its own)
  saveRead = key => {
    const s = read0(key), F = s && s.ledger; // prettier-ignore
    if (!F || !s.at) return s;
    const [x, z] = s.at;
    if (s.place === "pledge" || (s.place === "well" && (s.at[4] || 0) < 2 && x > 7 && x < 15.2 && z < -10.6)) ((s.place = "well"), (s.at = [22.6, -9.6, -0.9, 0, 0]), (s.doors = []), (s.parts = {}));
    const now = { traded: "bought", force: "stolen" };
    for (const k of ["tamo.won", "heist.gun"]) if (now[F[k]]) F[k] = now[F[k]];
    if (["beaten", "bluffed"].includes(F["heist.tamo"])) F["heist.tamo"] = "even";
    if (F["tamo.won"] === "stolen" && !F["tamo.up"]) delete F["tamo.won"]; // (you were on your way down: begin again)
    if (F["story.knows.back"] === "eyes" && F["tamo.jam"]) delete F["story.knows.back"]; // (that was about his kettle)
    for (const k of ["tamo.jam", "tamo.half", "tamo.told", "tamo.other"]) delete F[k];
    if (F.gear && F.gear.have) F.gear.have = F.gear.have.filter(r => r.id !== "tackshell");
    return s;
  };
  // a weapon pointed at him, or worse, by whatever road: he calls the guards
  const crime0 = crimeDone;
  crimeDone = (kind, o = {}) => {
    const eyes = crime0(kind, o);
    if (o.of !== "tamo" || !["threat", "assault", "robbery"].includes(kind) || PLACE.id !== "well" || HEIST.mode === "shout" || !HEIST.p) return eyes;
    heistMode("shout");
    factSet("heist.mad", kind);
    heistRun([["look", "you"], ["wait", 999]], null, { look: true });
    worldAfter(0.1, () => (heistTell(kind === "assault" ? "You hit me! Guards! GUARDS!" : "Not in my shop! Guards! GUARDS!", 3), typeof lawGuardsCome === "function" && lawGuardsCome([BODY.x, 0, BODY.z], 12)));
    return eyes;
  };
});
