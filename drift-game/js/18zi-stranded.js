// ===== adrift: you wake hours later in what is left of their hall, among the wrecks, and you are not alone =====
// The level is `adrift` (content/levels/adrift.js), the words AMBUSH_DATA.adrift, the people and talks content/life/adrift.js. Nothing here can kill you: the air is a thing to settle, not a
// clock. What there is to do, in whatever order you find it:
//   a suit bottle with air in it, and a box with a stim; someone knocks behind the one door that still shuts: Wen, of their crew. What you say through that door
//   (AMBU.deeds.wen: trust, deal or force) is how Wen is with you from then on; Wen also knows what you did on the way (AMBU.deeds)
//   air for the room, and a lamp you wind by hand; the package, if you kept it, blinks at that lamp, and the lamp answers
//   what you let go of has left a trace (AMBU.deeds.lostman, lostbox)
// Out on the tongue of hull beyond the mouth you see where you are: the quest closes with the line of your ending, and the next one opens (content/quests/adrift.js).
const ADR0 = {
  woke: 0,
  bottle: false,
  kit: false,
  knock: false,
  air: false,
  wind: 0,
  lamp: false,
  box: false,
  trace: {},
  seen: false,
};
const ADR = { ...ADR0, up: 0, at: 0, crank: 0, turn: 0, blink: -9, door: 0, next: 3, hint: 0, look: 0 };
const adrHere = () => LEVEL.id === "adrift" && AMBU.stage === 7;
const adrD = () => AMBUSH_DATA.adrift;
const adrIn = () => adrHere() && P.x > 11 && P.x < 16 && P.y > 10 && P.y < 14.3;
// where a thing here is, for the compass
const adrMark = k => (adrHere() ? { x: adrD()[k].at[0], y: adrD()[k].at[1] } : null);
// you come to: on your back under the hole in the roof, and up onto your feet in your own time
function adriftStart() {
  AMBU.stage = 7;
  Object.assign(LOOSE, { on: false, box: null });
  Object.assign(ADR, { ...ADR0, trace: {}, up: 0, door: 0, wind: 0, crank: 0, blink: -9, hint: 0, look: 0 });
  HS.hold = null;
  P.held = false;
  P.spin = 0;
  ambGo("adrift");
  S.hp = Math.max(S.hp, 45);
  S.armed = false; // (your gun stays at your belt until you have seen where you are)
  ADR.at = TIME;
  ADR.up = 1;
  P.held = true;
  introFade(1);
  if (AMBU.got.man) lifeStart("adrift-man");
  else lifeOf("adrift-man").hidden = true;
  ambQuest(true);
}
on("built", () => {
  dropMods("adrift");
  if (LEVEL.id !== "adrift") return;
  addMod("adrift", "grav", { mul: 0.34 });
  addMod("adrift", "airAccel", { mul: 0.6 });
  OPEN.far = h => (adrBand(), wrecksDraw(h), adrLostBlink(h), adrHookDraw(h));
  OPEN.near = adrNear;
  const b = PROPS.find(p => p.m === "package");
  if (b) b.gone = !ADR.box;
  const D = adrD(),
    thing = (k, off, f) => CUR.things.push({ x: D[k].at[0], y: D[k].at[1], n: D[k].n, a: () => D[k].a, f, off });
  thing(
    "bottle",
    () => ADR.bottle || ADR.air,
    () => adrTake("bottle"),
  );
  thing(
    "kit",
    () => ADR.kit,
    () => adrTake("kit"),
  );
  thing("door", () => !!AMBU.deeds.wen || !lifeOf("adrift-wen"), adrDoor);
  thing("valve", () => ADR.air || !AMBU.deeds.wen || !ADR.bottle, adrAir);
  thing("crank", () => ADR.lamp || !AMBU.deeds.wen, adrWind);
  thing("box", () => ADR.box || !ADR.lamp || !AMBU.got.box, adrBox);
  thing(
    "glove",
    () => !!ADR.trace.man || !AMBU.deeds.lostman,
    () => adrTrace("man"),
  );
});
// a hand goes out to a thing of AMBUSH_DATA.adrift, and its words come up
function adrReach(k, done) {
  const D = adrD()[k];
  handDo(
    "take",
    () => [...(D.hand || D.at), D.high ?? 0.6],
    () => {
      done();
      if (D.say) toast(D.say, 5);
    },
  );
}
function adrTake(k) {
  adrReach(k, () => {
    ADR[k] = true;
    if (k === "kit") S.stims += 2;
    sfx("rustle", 0.8);
  });
}
// a trace of who or what you let go
function adrTrace(k) {
  ADR.trace[k] = true;
  toast(adrD().glove.say, 6);
  sfx("rustle", 0.5);
}
// at the door: you knock back, and whoever is in there talks to you through it (chat `adrift-door`)
function adrDoor() {
  const L = lifeOf("adrift-wen");
  sfx("knock", 0.9);
  lifeGo("adrift-wen", "answer");
  chatStart({ L, id: "wen", q: actorAt(L.sc, "wen", L.t) });
}
// what came of that talk, the door opens
function adrMet(how) {
  ambDid("wen", how);
  lifeStart("adrift-" + how);
  lifeOf("adrift-wen").hidden = true;
  sfx("hatch", 0.8);
  lifeGo("adrift-man", "come");
}
// the bottle's air into the room
function adrAir() {
  adrReach("valve", () => {
    ADR.air = true;
    ADR.bottle = false;
    sfx("hiss", 1);
    lifeGo("adrift-" + AMBU.deeds.wen, "air");
  });
}
// the crank under the lamp: each pull a turn and a half, the thread glows up and sinks again; the fourth holds
function adrWind() {
  if (ADR.crank > 0.05) return;
  adrReach("crank", () => {
    ADR.wind++;
    ADR.crank = 1;
    sfx("winch", 0.8);
    rumble(120, 0.25, 0.2);
    if (ADR.wind < 4) return;
    ADR.lamp = true;
    sfx("tink", 0.8);
    lifeGo("adrift-" + AMBU.deeds.wen, "lamp");
  });
}
// the package on the crate under the lamp: it blinks, and the lamp answers
function adrBox() {
  const b = PROPS.find(p => p.m === "package"),
    D = adrD().box;
  handGive(
    ["package"],
    () => [...D.at, D.high],
    () => {
      ADR.box = true;
      if (b) b.gone = false;
      ADR.blink = TIME + 1.2;
      lifeGo("adrift-" + AMBU.deeds.wen, "box");
      toast(D.say, 5);
    },
  );
}
// how bright the lamps here are: 10 the one you wind, 11 the room's last cell, 12 the corridor's alarm, 7 the lamp over the post
function adriftLamp(t, n) {
  if (n === 7) return Math.sin(t * 3.7) * Math.sin(t * 11) > 0.5 ? 0.25 : 0.7;
  if (n === 11) return ADR.lamp ? 0.2 : 0.75 + 0.25 * Math.sin(t * 2.1);
  if (n === 12) return Math.sin(t * 2.6) > 0.2 ? 1 : 0.12;
  if (n === 13) return Math.sin(t * 1.3) * Math.sin(t * 7.1) > 0.7 ? 0.3 : 0.8;
  if (n !== 10) return 0;
  const u = t - ADR.blink - 0.9; // (it answers a breath after the package: two short, one long)
  if (u > 0 && u < 2.4) return (u < 0.3 || (u > 0.6 && u < 0.9) || u > 1.3) ? 1.25 : 0.15; // prettier-ignore
  return ADR.lamp ? 0.95 + 0.05 * Math.sin(t * 5) : 0.16 * ADR.wind + 0.6 * ADR.crank;
}
// each frame of it
on("tick", d => {
  if (!adrHere()) return;
  if (ADR.up) adrWake(d.dt);
  const D = adrD(),
    him = AMBU.got.man && lifeOf("adrift-man"),
    q = him && lifeWhere(him, "man", him.t),
    near =
      Math.hypot(P.x - 13.5, P.y - 14.5) < 1.7 || (q && Math.hypot(q.x - 13.5, q.y - 14.5) < 1.7 && him.t > 18.2 && him.t < 22),
    met = !!AMBU.deeds.wen;
  SOUND_DIM = adrIn() && ADR.air ? 1 : adrIn() ? 0.7 : 0.45;
  S.armed = ADR.seen && !adrIn() && (S.armed || P.x < LEVEL.hangar[0] + 29) && kitHasGun(gunKind());
  for (const m of LEVEL.yard.models) if (m.takes) m.off = ADR[m.takes] || (m.takes === "bottle" && ADR.air);
  // the door of the room: shut until Wen lets you in (or you make them), then for whoever comes
  ADR.door = clamp(ADR.door + Math.sign((met && near ? 1 : 0) - ADR.door) * d.dt * 1.4, 0, 1);
  yardLeaf("stump", [13, 14], ADR.door, 0.6);
  if (him && ADR.air && adrIn()) lifeGo("adrift-man", "in");
  ADR.crank = Math.max(0, ADR.crank - d.dt * 0.9);
  ADR.turn += d.dt * 9 * ADR.crank;
  // someone knocks: three, and three
  if (!met && !TALK.p && (ADR.next -= d.dt) < 0) {
    ADR.next = ADR.knock ? 7 : 5;
    if (TIME - ADR.at > 9) {
      for (let i = 0; i < 3; i++) setTimeout(() => sfx("knock", 0.8, { pos: [13.5, 14.6] }), i * 330);
      if (!ADR.knock) toast(D.knock, 5);
      ADR.knock = true;
    }
  }
  if (ADR.box && TIME > ADR.blink + 9) ADR.blink = TIME;
  if (!ADR.seen && ADR.lamp && P.x > LEVEL.hangar[0] + 31.2) adrSee();
  adrLook(d.dt);
});
// your eyes open: a slow roll of the head, onto your knees and up. You look where you like
function adrWake(dt) {
  const T = adrD().wake,
    u = TIME - ADR.at,
    [z, spin] = alongRows(T.path, clamp(u, 0, T.over));
  introFade(clamp(1 - (u - 0.8) / 2.6, 0, 1));
  P.cr = 1;
  P.vx = P.vy = 0;
  P.jz = z - EYE_LOW;
  P.jv = 0;
  P.spin = spin;
  if (u < T.over) return;
  ADR.up = 0;
  Object.assign(P, { held: false, spin: 0, jz: 0, crT: true });
  introFade(0);
  toast(T.say, 6);
}
// you look out over it: the first quest is over, with what you brought here, and the next begins
function adrSee() {
  const D = adrD(),
    how = AMBU.deeds.wen;
  ADR.seen = true;
  AMBU.ended = true;
  ambQuest(true);
  questSet("nobody", 1);
  for (const [who, words] of D.out[how]) say(who, words, { voice: "radio" });
  if (AMBU.got.man) say("Stranger", D.out.man, { voice: "radio" });
}
// ---- what you see over there: a rope, and a light, on the bow of the nearest hull ----
// that bow now, in space round the hall
function adrBow() {
  const h = HULKS.list.find(q => q.M === HULKS.M[adrD().hook.hull]);
  if (!h) return null;
  const f = basis3(h.a[0] + TIME * h.w[0], h.a[1] + TIME * h.w[1], h.a[2] + TIME * (h.w[2] || 0)).f,
    k = (adrD().hook.end * h.M.len) / 2;
  const tip = h.p.map((v, i) => v + f[i] * k),
    to = norm3(tip.map((v, i) => OPEN.p[i] - v));
  return tip.map((v, i) => v + to[i] * adrD().hook.out); // (on a pole, clear of her plates on your side)
}
// the way there on the compass, in the level's own cells
function adrHookMark() {
  const b = adrHere() && adrBow();
  if (!b) return null;
  const v = openInto(b.map((q, i) => q - OPEN.p[i]));
  return { x: v[0] + LEVEL.open.at[0], y: v[1] + LEVEL.open.at[1] };
}
// it only points there once you have looked about for a while and not found it
const adrHint = () => (ADR.hint > adrD().hook.hint ? adrHookMark() : null);
// you stand outside and your eye rests on it: the quest goes on
function adrLook(dt) {
  if (!ADR.seen || questOf("nobody").at !== 1 || P.x < LEVEL.hangar[0] + 28) return;
  const D = adrD().hook,
    q = adrHookMark();
  if (!q) return;
  ADR.hint += dt;
  const off = Math.atan2(q.y - P.y, q.x - P.x) - P.a;
  ADR.look = Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) < D.near ? ADR.look + dt : 0;
  if (ADR.look < D.look) return;
  toast(D.say, 6);
  questSet("nobody", 2);
}
// the light, two slow blinks and a rest, and the rope: a slack line that hangs out from the bow into the dark
function adrHookDraw(halos) {
  const b = adrBow();
  if (!b || LEVEL.wrecks.inside(P.x, P.y)) return;
  const D = adrD().hook,
    way = openWay(norm3(D.hang)),
    at = u =>
      b.map(
        (v, i) =>
          v + way[i] * u * D.rope + (i === 2 ? 5 : 3) * Math.sin(u * 3.1 + 0.2 * Math.sin(TIME * 0.2)) * (i === 0 ? 0 : 1),
      ),
    t = TIME % 4;
  for (let i = 0; i < 90; i++) pinDot(at(i / 89), i % 9 < 2 ? 4 : 12, 0.2, i > 84); // (a weight at its end)
  const lit = t < 0.7 || (t > 1.2 && t < 1.9),
    q = evaProj(...b);
  // the lamp is a box as big as a door: its near side, lit or only glowing
  for (let i = 0; i < 9; i++) pinDot([b[0], b[1] + (i % 3) * 0.7, b[2] + ((i / 3) | 0) * 0.7], lit ? 20 : 19, lit ? 0 : 5, true);
  if (q && !behind(q)) halos.push({ x: q[0], y: q[1], z: 0, r: 8 * RS, i: lit ? 1.1 : 0.35, c: [255, 196, 120] });
}
// how it ended, for the log: who is with you, and how it stands with Wen
const adrEnding = () => {
  const { man, box } = AMBU.got,
    E = AMBUSH_DATA.quest.ends;
  return `${E[man && box ? "both" : man ? "man" : box ? "box" : "none"]} ${E.wen[AMBU.deeds.wen] || ""}`;
};
// ---- what is drawn here besides the wrecks ----
// far off in one part of the sky: the lights of everything you came from, a band as thin as a hair
function adrBand() {
  const B = adrD().band;
  for (let i = 0; i < B.n; i++) {
    const h = k => hsh(i, k, 7741),
      a = B.way + (h(1) + h(2) - 1) * B.wide,
      z = B.up + (h(3) + h(4) - 1) * B.high + (a - B.way) * B.lean;
    pinDot([EC.x + Math.cos(a) * 4000, EC.y + Math.sin(a) * 4000, EC.z + z * 4000], h(5) < 0.2 ? 20 : 29, h(6) * 1.4, h(7) < 0.3);
  }
}
// the package you let go, a long way out: two short, one long
function adrLostBlink(halos) {
  if (!AMBU.deeds.lostbox) return;
  const t = TIME % 6,
    q = evaProj(...adrD().lost);
  if (q && !behind(q) && (t < 0.2 || (t > 0.45 && t < 0.65) || (t > 1 && t < 1.7)))
    halos.push({ x: q[0], y: q[1], z: 0, r: 3 * RS, i: 1, c: [255, 190, 110] });
}
// the crank: its arm and the handle at the end of it, from the axle
const ADR_CRANK = [[-0.03, 0.15, -0.01, 0.015, -0.018, 0.018, 13], [0.115, 0.155, 0.015, 0.12, -0.02, 0.02, 2]]; // prettier-ignore
// the crank's handle as it turns, and the package's own small light
function adrNear() {
  const [co, si] = [Math.cos(ADR.turn), Math.sin(ADR.turn)];
  drawPlates(
    plateFaces("crank", { boxes: ADR_CRANK }),
    adrD().crank.axle,
    { f: [co, 0, si], r: [0, 1, 0], u: [-si, 0, co] },
    1,
    0.5 + 0.7 * adriftLamp(TIME, 10),
  );
  const u = TIME - ADR.blink;
  if (ADR.box && (u < 0.2 || (u > 0.35 && u < 0.55))) {
    const [bx, by] = adrD().box.at;
    pinDot([bx, by + 0.12, 1 + adrD().box.high + 0.12], 19, 0, true);
  }
}
saveable(
  "adrift",
  () => Object.fromEntries(Object.keys(ADR0).map(k => [k, ADR[k]])),
  d => {
    Object.assign(ADR, ADR0, { trace: {}, up: 0, blink: -9, hint: 0, look: 0 }, d || {});
    if (AMBU.stage !== 7) return;
    if (LEVEL.id !== "adrift") return adriftStart();
    P.held = false;
    if (AMBU.got.man) lifeStart("adrift-man");
    else lifeOf("adrift-man").hidden = true;
    const how = AMBU.deeds.wen,
      b = PROPS.find(p => p.m === "package");
    if (b) b.gone = !ADR.box;
    if (!how) return;
    // Wen and the man where you left them: each scene at the last gate that is open
    const at = (id, open) => {
      const L = lifeOf(id);
      for (const k of open) lifeGo(id, k);
      L.t = Math.max(0, ...L.gates.filter(g => g.open).map(g => g.t0 - 0.05));
    };
    lifeOf("adrift-wen").hidden = true;
    lifeStart("adrift-" + how);
    at(
      "adrift-" + how,
      ["air", "lamp", "box"].filter(k => ADR[k]),
    );
    if (AMBU.got.man) at("adrift-man", ["come", ...(ADR.air ? ["in"] : [])]);
  },
);
