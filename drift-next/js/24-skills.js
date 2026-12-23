// ===== skills: six ways to play, each skill a new thing you can do and never a number. Earned by doing, kept with your settings =====
// deed: what you did that counts for a way; at: after how many deeds you get a point (any point buys any skill whose turn it is).
// late: the last skill of a way, after its first two. `skill(id)` is asked where the thing itself lives (20 to 23)
const WAYS = {
  runner: {
    name: "Runner", gun: "the Tack", deed: "hits just after a dodge", at: [6, 16, 32, 60],
    skills: [
      { id: "wallkick", name: "Off the wall", say: "In the air beside a wall, leap again and you kick off it." },
      { id: "slideload", name: "Load on the hip", say: "Start a slide and your gun is full again." },
      { id: "storm", name: "Storm", late: true, say: "In the slow moment the air is yours: dodge again and again, free, and each dodge keeps time slow." },
    ],
  },
  rammer: {
    name: "Rammer", gun: "the Maul", deed: "hits while you slide or fly, and people you throw off their feet", at: [12, 36, 70, 120],
    skills: [
      { id: "ram", name: "Boots first", say: "Slide into someone and you take their legs away." },
      { id: "drop", name: "Hammer", say: "Crouch in the air and you come straight down. Whoever is near falls, and shots go out." },
      { id: "ride", name: "Ride the pressure", late: true, say: "Hold leap in the air with the Maul and it carries you as long as it has rivets." },
    ],
  },
  steamer: {
    name: "Steamer", gun: "your hands", deed: "people taken from behind, thrown, or used as cover", at: [1, 3, 7, 14],
    skills: [
      { id: "silent", name: "Soft soles", say: "Run and nobody hears you." },
      { id: "cloud", name: "Your own steam", say: "Burst the bottle on your belt: a cloud to vanish in. Those who fought you must look for you again." },
      { id: "next", name: "One after another", late: true, say: "Big ones too, from any side they are not looking, in an instant. Then straight to the back of the next." },
    ],
  },
  slow: {
    name: "Slow hand", gun: "the Needle", deed: "hits while you hold your breath", at: [2, 6, 13, 24],
    skills: [
      { id: "turn", name: "Turned round", say: "Shoot with your breath held, and their shots near your line fly back to who sent them." },
      { id: "hang", name: "Hang", say: "Hold your breath in the air and you hang there." },
    ],
  },
  breacher: {
    name: "Breacher", gun: "the Gate", deed: "shots swept away, and people you run into", at: [6, 18, 40, 70],
    skills: [
      { id: "door", name: "Behind the plate", say: "Nothing comes through the plate while you charge." },
      { id: "skittle", name: "Skittles", say: "Who you blast from close by flies, and takes the next one down too." },
    ],
  },
  trickster: {
    name: "Trickster", gun: "a hook iron", deed: "times they looked for you where you were not, and hits with the iron", at: [1, 4, 12, 24],
    skills: [
      { id: "iron", name: "The iron", say: "Throw it, call it back. It hits on both ways." },
      { id: "pull", name: "On the line", say: "Hold the call: the one it sits in comes to you. If it sits in a wall, you go to it." },
    ],
  },
}; // prettier-ignore
const SKILLS_KEY = "drift-next:skills";
const SKILLED = { got: {}, deeds: {}, lent: false, way: null };
{
  const s = saveRead(SKILLS_KEY) || {};
  for (const w in WAYS) {
    SKILLED.deeds[w] = Math.max(0, +(s.deeds && s.deeds[w]) || 0);
    for (const k of WAYS[w].skills) if (Array.isArray(s.got) && s.got.includes(k.id)) SKILLED.got[k.id] = true;
  }
}
// have you learned it (or are all of them lent to you, to try)?
const skill = id => SKILLED.lent || SKILLED.got[id] === true;
const skillsSave = () => saveWrite(SKILLS_KEY, { got: Object.keys(SKILLED.got), deeds: SKILLED.deeds });
// points: earned by all ways together, less what is spent
function skillPoints() {
  let n = 0;
  for (const w in WAYS) for (const a of WAYS[w].at) if (SKILLED.deeds[w] >= a - 1e-6) n++;
  return n - Object.keys(SKILLED.got).length;
}
// you did n of what counts for the way w
function deed(w, n = 1) {
  const was = SKILLED.deeds[w],
    now = (SKILLED.deeds[w] = +(was + n).toFixed(2));
  if (!WAYS[w].at.some(a => was < a - 1e-6 && now >= a - 1e-6)) return;
  skillsSave();
  sfx("earned", null, 0.8);
  hudTell(`${WAYS[w].name}: something to learn${PLAYWITH.now === "keys" ? ". K opens it" : ""}`, 3.6);
}
// can it be learned now: "got", "yes", "points" (none to spend) or "first" (another one comes first)
function skillState(w, i) {
  const L = WAYS[w].skills;
  if (SKILLED.got[L[i].id]) return "got";
  if (L.slice(0, i).some(k => !SKILLED.got[k.id])) return "first";
  return skillPoints() > 0 ? "yes" : "points";
}
function skillLearn(w, i) {
  if (skillState(w, i) !== "yes") return void sfx("noBreath", null, 0.6);
  SKILLED.got[WAYS[w].skills[i].id] = true;
  skillsSave();
  sfx("earned", null, 1);
  menuOpen("way", 1);
}
// ---- the screens: six ways, then the skills of one ----
const pointsSay = () => ((n => (n === 1 ? "One thing to learn." : n ? `${n} things to learn.` : "Nothing to learn yet. You earn it by doing."))(skillPoints()));
MENUS.skills = () => [
  ["Skills", pointsSay()],
  [
    ...Object.keys(WAYS).map(w => {
      const W = WAYS[w],
        next = W.at.find(a => a > SKILLED.deeds[w] + 1e-6);
      return [`<span>${W.name}<small>${W.gun}</small></span><em>${W.skills.map(k => `<i class="${skill(k.id) ? "got" : ""}${k.late ? " late" : ""}"></i>`).join("")}</em><b><i style="width:${next ? Math.round((SKILLED.deeds[w] / next) * 100) : 100}%"></i></b>`, () => ((SKILLED.way = w), menuOpen("way"))]; // prettier-ignore
    }),
    [`<span>${SKILLED.lent ? "Give them all back" : "Try them all"}</span>`, () => ((SKILLED.lent = !SKILLED.lent), menuOpen("skills", 1))],
    ["<span>Back</span>", MENUS.skills.back],
  ],
  SKILLED.lent ? "All skills are lent to you until you close the game. What you learned yourself is kept." : "",
];
MENUS.skills.back = () => menuOpen("pause");
MENUS.way = () => {
  const w = SKILLED.way,
    W = WAYS[w],
    next = W.at.find(a => a > SKILLED.deeds[w] + 1e-6),
    say = { got: "Yours", yes: "Learn", points: "Not yet", first: "Later" };
  return [
    [W.name, `${pointsSay()}<br>Counts here: ${W.deed}. ${next ? `${Math.floor(SKILLED.deeds[w])} of ${next}.` : ""}`],
    [
      ...W.skills.map((k, i) => [`<span>${k.name}<small>${k.say}${KEYSAY[k.id] ? ` <u>${KEYSAY[k.id][PLAYWITH.now] || KEYSAY[k.id].keys}</u>` : ""}</small></span><em class="${skillState(w, i)}">${skill(k.id) && !SKILLED.got[k.id] ? "Lent" : say[skillState(w, i)]}</em>`, () => skillLearn(w, i)]), // prettier-ignore
      ["<span>Back</span>", MENUS.way.back],
    ],
    "",
  ];
};
MENUS.way.back = () => menuOpen("skills");
// what to press for those with a key of their own
const KEYSAY = {
  cloud: { keys: "G", pad: "Up", touch: "Cloud" },
  iron: { keys: "V", pad: "Right shoulder", touch: "Iron" },
  pull: { keys: "Hold V", pad: "Hold right shoulder", touch: "Hold Iron" },
  drop: { keys: "C in the air", pad: "B while you run, in the air", touch: "Crouch in the air" },
};
{
  const was = MENUS.pause;
  MENUS.pause = () => {
    const m = was();
    if (FIGHT.on) m[1].splice(1, 0, ["Skills", () => menuOpen("skills")]);
    return m;
  };
  const st = document.createElement("style");
  st.textContent = `.skills #mbox, .way #mbox { width: min(100%, 470px) }
.skills #mhead p, .way #mhead p { margin-bottom: 12px }
.skills #mrows button, .way #mrows button { position: relative; font-size: 1.1em; padding: 8px 4px; align-items: center; gap: 18px; text-align: left }
#mrows small { display: block; font-size: .72em; line-height: 1.35; color: rgb(var(--dim)); margin-top: 2px } #mrows small u { text-decoration: none; color: rgb(var(--on)); white-space: nowrap }
.skills #mrows small { display: inline; margin-left: .7em }
.skills #mrows em { display: flex; gap: 6px } .skills #mrows em i { width: 9px; height: 9px; transform: rotate(45deg); box-shadow: inset 0 0 0 1px rgb(var(--on) / .7) } .skills #mrows em i.got { background: rgb(var(--on)) } .skills #mrows em i.late { width: 12px; height: 12px; margin-top: -1.5px }
.skills #mrows b { position: absolute; left: 0; right: 0; top: -1px; height: 1px } .skills #mrows b i { display: block; height: 100%; background: rgb(var(--on) / .8) }
.way #mrows em { flex: none; min-width: 4em; text-align: right } .way #mrows em.points, .way #mrows em.first { color: rgb(var(--dim)); opacity: .7 }
@media (max-height: 460px) { .skills #mhead h1, .way #mhead h1 { font-size: 1.4em } .skills #mhead p, .way #mhead p { margin: 2px 0 6px } .skills #mrows button { padding: 4px } .way #mrows button { padding: 6px 4px } .skills #mfoot, .way #mfoot { margin-top: 6px } }`;
  document.head.append(st);
}
// ---- the iron: a cargo hook on a line. Thrown, called back, or used to pull ----
const IRON = { state: "", m: null, line: null, at: v3(), v: v3(), foe: null, t: 0, down: 0, hit: [], spin: 0 };
function ironReady(P) {
  const m = new Mover("iron", P.rooms[0], [0, -9, 0]),
    l = new Mover("fx", P.rooms[0], [0, -9, 0]);
  gunBox(m, -0.11, 0.04, -0.011, 0.011, 0.011, GUN_WORN, { wear: 1 });
  gunBox(m, -0.15, -0.09, -0.018, 0.018, 0.018, GUN_WRAP, { kind: "cloth", rim: 0 });
  gunBox(m, 0.03, 0.055, -0.05, 0.05, 0.013, GUN_WORN, { wear: 1 });
  for (const s of [-1, 1]) (gunBox(m, 0.04, 0.13, s * 0.043 - 0.01, s * 0.043 + 0.01, 0.01, GUN_STEEL, { wear: 1 }), gunBox(m, 0.12, 0.16, s * 0.035 - 0.007, s * 0.035 + 0.007, 0.007, GUN_WORN, { wear: 1 }));
  gunBox(m, -0.01, 0.01, -0.016, 0.016, 0.016, GUN_PAINT, { wear: 1 });
  l.box(0, -0.0022, -0.0022, 1, 0.0022, 0.0022, [0.24, 0.2, 0.16], { solid: false, noShadow: true, kind: "cloth", rim: 0 });
  for (const q of [m, l]) (Object.assign(q, { fx: true, hidden: true, mat: matMove(0, -9, 0) }), P.movers.push(q));
  Object.assign(IRON, { m, line: l, state: "", foe: null, down: 0 });
}
// the key goes down or up
function ironKey(down) {
  const I = IRON;
  if (!FIGHT.on || FIGHT.down || !skill("iron")) return false;
  if (!down) {
    if (I.down && I.state === "stuck") ironBack();
    I.down = 0;
    return true;
  }
  if (!I.state) {
    gunAim();
    ironHand(I.at);
    // (from your hand to what you look at)
    const wall = useRay(EYEP, AIMD, 15),
      hit = foesRay(EYEP, AIMD, wall);
    vadd(I.v, EYEP, AIMD, hit ? hit.d + 0.1 : wall);
    vunit(vadd(I.v, I.v, I.at, -1));
    Object.assign(I, { state: "out", t: 0, foe: null });
    I.hit.length = 0;
    GUN.riseV += 0.8;
    sfx("ironOut", null, 1);
  } else if (I.state === "stuck") skill("pull") ? (I.down = 0.001) : ironBack();
  return true;
}
function ironHand(o) {
  const c = Math.cos(BODY.yaw),
    s = Math.sin(BODY.yaw);
  return vset(o, BODY.x + c * 0.35 + s * 0.22, BODY.y + lerp(1.36, 0.8, BODY.low), BODY.z + s * 0.35 - c * 0.22);
}
function ironBack() {
  IRON.state = "back";
  IRON.foe = null;
  IRON.hit.length = 0;
  sfx("ironBack", IRON.at, 1);
}
function ironHurt(f, x, z) {
  vset(DROPD, x, 0, z);
  vunit(DROPD);
  foeHurt(f, 2, DROPD, IRON.at, false);
  if (!f.dead) foeStagger(f, DROPD, 1.2);
  FIGHT.mark = 1;
  IRON.hit.push(f);
  deed("trickster");
}
const IH = v3(),
  ID = v3();
function ironTick(dt) {
  const I = IRON,
    M = I.m && I.m.mat;
  if (!M) return;
  I.m.hidden = I.line.hidden = !I.state;
  if (!I.state) return;
  I.t += dt;
  ironHand(IH);
  if (I.state === "out") {
    const step = 19 * dt,
      wall = stillRay(I.at, I.v, step + 0.1),
      hit = foesRay(I.at, I.v, step + 0.15);
    vadd(I.at, I.at, I.v, Math.min(step, wall));
    if (hit && hit.d < wall) {
      const f = hit.foe;
      ironHurt(f, I.v[0], I.v[2]);
      Object.assign(I, { state: "stuck", foe: f, t: 0 });
      sfx("clank", I.at, 0.8);
    } else if (wall <= step) (Object.assign(I, { state: "stuck", t: 0 }), sfx("ironHit", I.at, 1), noiseMake(I.at[0], I.at[2], 11, 0.7)); // (a noise over there: they go and look)
    else if (I.t > 0.75) ironBack();
  } else if (I.state === "stuck") {
    const f = I.foe;
    if (f) f.rag ? vset(I.at, f.rag.a[6], f.rag.a[7] - 0.1, f.rag.a[8]) : vadd(I.at, f.p.chest.p, f.p.chest.z, 0.1);
    if (I.down && (I.down += dt) > 0.24) ((I.down = 0), ironPull());
  } else if (I.state === "pull") {
    // you go to it
    vset(ID, I.at[0] - BODY.x, I.at[1] - BODY.y - 0.9, I.at[2] - BODY.z);
    const d = len3(ID[0], ID[1], ID[2]) || 1;
    BODY.vx = (ID[0] / d) * 12;
    BODY.vz = (ID[2] / d) * 12;
    BODY.vy = clamp((ID[1] / d) * 12 + 1.2, -4, 7);
    if (BODY.ground) ((BODY.y += 0.06), (BODY.ground = false), (MOVE.air = 0.2));
    if (d < 1.15 || I.t > 1.1) ((I.state = ""), (BODY.vx *= 0.35), (BODY.vz *= 0.35), (BODY.vy = 3), (MOVE.airLeft = 1), sfx("ironIn", null, 1));
  } else {
    vadd(ID, IH, I.at, -1);
    const d = len3(ID[0], ID[1], ID[2]) || 1,
      step = 23 * dt;
    vunit(ID);
    const hit = foesRay(I.at, ID, Math.min(step + 0.15, d), I.hit);
    if (hit) ironHurt(hit.foe, ID[0], ID[2]);
    vadd(I.at, I.at, ID, Math.min(step, d));
    if (d < 0.35) ((I.state = ""), (GUN.riseV -= 0.8), sfx("ironIn", null, 1));
  }
  // where it is, and the line to your hand
  I.spin += I.state === "stuck" ? 0 : dt * 22;
  const w = I.state === "stuck" || I.state === "pull" ? I.v : ID,
    a = Math.atan2(w[2], w[0]),
    c = Math.cos(a),
    s = Math.sin(a),
    p = Math.cos(I.spin),
    q = Math.sin(I.spin);
  M[0] = c; M[1] = 0; M[2] = s; M[4] = -s * q; M[5] = p; M[6] = c * q; M[8] = -s * p; M[9] = -q; M[10] = c * p; // prettier-ignore
  for (let i = 0; i < 3; i++) M[12 + i] = I.m.at[i] = I.at[i];
  vadd(ID, I.at, IH, -1);
  const L = I.line.mat,
    h = len2(ID[0], ID[2]) || 1e-6,
    l = len3(ID[0], ID[1], ID[2]) || 1e-6;
  L[0] = ID[0]; L[1] = ID[1]; L[2] = ID[2]; L[8] = -ID[2] / h; L[9] = 0; L[10] = ID[0] / h; // prettier-ignore
  L[4] = (-ID[0] * ID[1]) / h / l; L[5] = h / l; L[6] = (-ID[2] * ID[1]) / h / l; // prettier-ignore
  for (let i = 0; i < 3; i++) L[12 + i] = I.line.at[i] = IH[i];
}
// hold the call: the light come to you, you go to the heavy and to walls
function ironPull() {
  const I = IRON,
    f = I.foe;
  sfx("ironPull", null, 1);
  if (f && !f.dead && f.kind !== "hauler") {
    vset(DROPD, BODY.x - f.p.x, 0, BODY.z - f.p.z);
    const d = len2(DROPD[0], DROPD[2]) || 1;
    vunit(DROPD);
    foeWake(f, true);
    foeStagger(f, DROPD, 1);
    f.wait = 1.3;
    f.kickX = DROPD[0] * Math.min(40, Math.max(0, d - 1.2) * 9.5);
    f.kickZ = DROPD[2] * Math.min(40, Math.max(0, d - 1.2) * 9.5);
    ironBack();
    I.hit.push(f); // (it comes along with them)
    return;
  }
  if (f && f.dead) return ironBack();
  I.state = "pull";
  I.t = 0;
}
Object.assign(SFX, {
  earned: k => {
    k.tone("triangle", 392, 392, 0.3, 0.16, 0, 0.01);
    k.tone("triangle", 588, 588, 0.5, 0.16, 0.12, 0.01);
    k.tone("sine", 196, 196, 0.6, 0.14, 0, 0.02);
  },
  ironOut: k => {
    k.nz(0.26, 500, 2000, 0.3, "bandpass", 1.4, 0, 0.04);
    k.tone("triangle", 980, 940, 0.12, 0.05);
  },
  ironHit: k => {
    k.tone("triangle", 1180, 1130, 0.3, 0.16);
    k.tone("triangle", 1910, 1880, 0.16, 0.08);
    k.nz(0.04, 4200, 1500, 0.34, "bandpass", 1.3);
  },
  ironBack: k => k.nz(0.3, 2400, 700, 0.24, "bandpass", 2, 0, 0.05),
  ironPull: k => {
    k.nz(0.3, 900, 3200, 0.24, "bandpass", 2, 0, 0.1);
    k.tone("sawtooth", 80, 220, 0.3, 0.14, 0, 0.04, 900);
  },
  ironIn: k => {
    k.nz(0.05, 1700, 600, 0.3, "bandpass", 1.4);
    k.tone("triangle", 760, 740, 0.08, 0.07);
  },
});
