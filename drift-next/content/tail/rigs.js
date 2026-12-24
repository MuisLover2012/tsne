// ===== rigs: what a dead salvager left you. Each is one new thing you can do, never a better number (js/55-tail-run.js keeps and uses them) =====
// addRig(id, { name, say: what it does in one breath, uses: how many times (none: without end), empty: words when it is spent, make(b): how it looks, round its own zero, go(): use it (false: nothing happened, nothing spent), tick(dt), on(), off() })
{
const STEEL = [0.36, 0.36, 0.41], BRASS = [0.6, 0.46, 0.25], RUB = [0.13, 0.12, 0.13], RED = [0.58, 0.22, 0.13], CLOTH = { kind: "cloth", solid: false }; // prettier-ignore
const S = (window.TAILRIG = { rest: {}, foam: [], tar: [], trail: null, back: null, ears: 0, tag: 0, dark: null, spark: [], box: null }); // what the rigs have going, only for this deck
Object.assign(SFX, { tailHiss: k => (k.nz(0.45, 3800, 1200, 0.32, "bandpass", 0.8), k.nz(0.2, 900, 300, 0.2, "lowpass", 0.7)) });
const eye = () => { const c = bodyCam(1), e = [...c.eye], p = Math.cos(c.pitch); return { e, d: [Math.cos(c.yaw) * p, Math.sin(c.pitch), Math.sin(c.yaw) * p] }; }; // prettier-ignore
// where you look, at most `far` away: { p: the point, l: how far, foe }
const aim = far => { const { e, d } = eye(), l = useRay(e, d, far), h = foesRay(e, d, l); return { e, d, l: h ? h.d : l, foe: h && h.foe, hit: h || l < far - 0.02, p: [0, 1, 2].map(i => e[i] + d[i] * ((h ? h.d : l) - 0.06)) }; }; // prettier-ignore
const rest = (id, secs) => (S.rest[id] || 0) > TAILT.t ? false : ((S.rest[id] = TAILT.t + secs), true);
// the door you look at, within reach
const doorAt = (far = 2.8) => { const { e, d } = eye(); let best = null, most = 0.8; for (const D of Object.values(TAIL.W ? TAIL.W.doors : {})) { if (!D.m || D.kind === "crawl") continue; const x = D.x - e[0], z = D.z - e[2], l = len2(x, z), c = (x * d[0] + z * d[2]) / (l * len2(d[0], d[2]) || 1); if (l < far && c > most) ((most = c), (best = D)); } return best; }; // prettier-ignore
const foesNear = (x, z, r) => FOES.list.filter(f => !f.dead && !f.off && f.state !== "held" && len2(f.p.x - x, f.p.z - z) < r);
// something solid that was not there when the ship was built: for eyes, shots and feet of others, and for you
const plug = (x0, y0, z0, x1, y1, z1) => { const s = new Float64Array([x0, y0, z0, x1, y1, z1, 0]), k = SOLID.cell, N = FOES.nav, was = []; for (let i = Math.floor(x0 / k); i <= Math.floor(x1 / k); i++) for (let j = Math.floor(z0 / k); j <= Math.floor(z1 / k); j++) { const q = i * 4096 + j; SOLID.still.has(q) ? SOLID.still.get(q).push(s) : SOLID.still.set(q, [s]); } if (N) for (let j = 0; j < N.h; j++) for (let i = 0; i < N.w; i++) { const x = N.x + (i + 0.5) * NAV_S, z = N.z + (j + 0.5) * NAV_S; if (x > x0 - 0.2 && x < x1 + 0.2 && z > z0 - 0.2 && z < z1 + 0.2) (was.push(N.ok[j * N.w + i]), (N.ok[j * N.w + i] = 0)); } return s; }; // prettier-ignore
const here = m => (PLACE.movers.push(m), m);
const roomOf = (x, z) => (typeof tailRoomOf === "function" && tailRoomOf(x, z)) || TAIL.at;
const lookRoom = () => { const a = aim(16), R = roomOf(a.p[0], a.p[2]); return R || TAIL.at; }; // prettier-ignore
const RM = () => PLACE.rooms[1] || PLACE.rooms[0];

// a pole that unfolds: take or work what is out of reach; or pull somebody off their feet
addRig("arm", {
  name: "Long arm", say: "Take or work whatever you look at, up to eight metres off. It also takes hold of people.",
  make: b => { b(-0.16, 0, -0.012, 0.16, 0.024, 0.012, STEEL); b(-0.1, 0.024, -0.01, 0.12, 0.044, 0.01, BRASS); b(0.16, -0.004, -0.03, 0.18, 0.03, 0.03, STEEL); b(-0.2, -0.004, -0.018, -0.16, 0.03, 0.018, RUB); },
  go() {
    const a = aim(8.2);
    if (!rest("arm", 0.9)) return false;
    fxTracer([a.e[0] + a.d[0] * 0.3, a.e[1] - 0.2, a.e[2] + a.d[2] * 0.3], a.p);
    sfx("rattle", null, 0.5);
    if (a.foe) { if (!a.foe.awake) foeWake(a.foe); foeStagger(a.foe, [-a.d[0], 0, -a.d[2]], 5.2); noiseMake(a.p[0], a.p[2], 6); return; } // prettier-ignore
    let best = null, near = 0.6; // prettier-ignore
    for (const u of PLACE.uses) {
      if (u.who || u.chart !== undefined || (u.off && u.off()) || !val(u.say)) continue;
      const q = val(u.at), x = q[0] - a.e[0], y = q[1] - a.e[1], z = q[2] - a.e[2], t = x * a.d[0] + y * a.d[1] + z * a.d[2]; // prettier-ignore
      if (t < 0.4 || t > 8.2 || !useSees(a.e, q)) continue;
      const off = len3(x - a.d[0] * t, y - a.d[1] * t, z - a.d[2] * t);
      if (off < near) ((near = off), (best = u));
    }
    if (!best) return void hudTell("Nothing there to take hold of.", 1.6);
    worldAfter(0.25, () => (sfx("pickup", val(best.at), 0.6), best.go()));
  },
});
// weld a door shut behind you
addRig("plaster", {
  name: "Hull plaster", say: "Slap it on a shut door and nobody comes through. Not even you, unless you take your time.", uses: 3, empty: "The tin is empty.",
  make: b => { b(-0.07, 0, -0.07, 0.07, 0.07, 0.07, [0.42, 0.4, 0.36]); b(-0.075, 0.07, -0.075, 0.075, 0.09, 0.075, RED); b(-0.01, 0.09, -0.05, 0.02, 0.14, -0.03, BRASS); },
  go() {
    const D = doorAt();
    if (!D || D.lock || D.kind === "arch") return (hudTell("It wants a door.", 1.6), false);
    if (FOES.list.some(f => !f.dead && !f.off && len2(f.p.x - D.x, f.p.z - D.z) < 0.7)) return (hudTell("Somebody is in the way of it.", 1.6), false);
    tailShut(D.id);
    D.lock = { by: "jam", other: "rig" };
    D.m.locked = true;
    sfx("tailHiss", [D.x, 1, D.z], 0.8);
    const m = here(new Mover("plaster", RM(), [D.x, 0, D.z])), t = D.d.ax ? [0.09, 0, 0.36] : [0.36, 0, 0.09]; // prettier-ignore
    for (const y of [0.5, 1.1, 1.7]) m.box(-t[0], y, -t[2], t[0], y + 0.16, t[2], [0.62, 0.58, 0.5], CLOTH);
    m.tick = () => (m.hidden = !D.lock);
  },
});
// hear where they are
addRig("ear", {
  name: "Hull ear", say: "Hold it to the deck and you hear who walks where, for a while.",
  make: b => { b(-0.05, 0, -0.05, 0.05, 0.03, 0.05, BRASS); b(-0.03, 0.03, -0.03, 0.03, 0.06, 0.03, STEEL); b(-0.008, 0.06, -0.008, 0.008, 0.12, 0.008, RUB); b(-0.06, 0.1, -0.012, 0.06, 0.124, 0.012, RUB); },
  go() {
    if (!rest("ear", 11)) return (hudTell("Your ears are still ringing.", 1.4), false);
    S.ears = 7;
    sfx("clank", null, 0.35);
    if (!FOES.list.some(f => !f.dead && !f.off)) hudTell("Nobody walks here but you.", 2.4);
  },
  tick(dt) { S.ears = Math.max(0, S.ears - dt); earDraw(S.ears); },
  off() { S.ears = 0; earDraw(0); },
});
function earDraw(k) {
  let e = document.getElementById("tailears");
  if (!k && !e) return;
  if (!e) { e = document.createElement("div"); e.id = "tailears"; e.style.cssText = "position:absolute;inset:0;pointer-events:none"; (document.getElementById("hud") || document.body).appendChild(e); for (let i = 0; i < 8; i++) { const d = document.createElement("i"); d.style.cssText = "position:absolute;width:16px;height:16px;margin:-8px;border:2px solid #f0a64e;border-radius:50%;display:none"; e.appendChild(d); } } // prettier-ignore
  const L = k ? FOES.list.filter(f => !f.dead && !f.off) : [];
  [...e.children].forEach((d, i) => {
    const f = L[i], q = f && len2(f.p.x - BODY.x, f.p.z - BODY.z) < 22 && hudSpot([f.p.x, 0.3, f.p.z]); // prettier-ignore
    d.style.display = q ? "block" : "none";
    if (q) ((d.style.left = q[0] + "px"), (d.style.top = q[1] + "px"), (d.style.opacity = Math.min(1, k) * (0.35 + 0.65 * Math.abs(Math.sin(TAILT.t * 3 + i)))), (d.style.scale = clamp(9 / q[2], 0.5, 2.2)));
  });
}
// a voice that is not where you are
addRig("voice", {
  name: "Spare voice", say: "A speaking box on a clip. Throw it where you look, and it talks there, and people go and see.", uses: 4, empty: "You have thrown them all.",
  make: b => { b(-0.045, 0, -0.03, 0.045, 0.08, 0.03, STEEL); for (let i = 0; i < 3; i++) b(-0.03, 0.02 + i * 0.018, 0.03, 0.03, 0.028 + i * 0.018, 0.033, RUB); b(-0.02, 0.08, -0.008, 0.02, 0.11, 0.008, BRASS); },
  go() {
    const a = aim(15), p = [a.p[0], 0.12, a.p[2]], L = ["Hello? Is somebody there?", "Over here. I think I found it.", "Don't... don't come in here.", "Give me a hand with this, will you?"], n = TAIL.run.charge.voice % L.length; // prettier-ignore
    sfx("cloth", null, 0.6);
    const m = here(new Mover("voice", RM(), p)); m.box(-0.045, -0.1, -0.03, 0.045, -0.02, 0.03, STEEL, { solid: false }); // prettier-ignore
    for (const [t, first] of [[0.7, 1], [3.2, 0], [5.6, 0]]) worldAfter(t, () => { if (first) say({ name: "The box", voice: "mid", at: p, id: "far:box", tape: true }, L[n]); noiseMake(p[0], p[2], 12, 0.42); }); // prettier-ignore
  },
});
// one great kick
addRig("kick", {
  name: "Kick pack", say: "One great kick, the way you look. Over a gap, onto a crate, into a man. It is not quiet.",
  make: b => { b(-0.09, 0, -0.04, -0.01, 0.16, 0.04, BRASS); b(0.01, 0, -0.04, 0.09, 0.16, 0.04, BRASS); b(-0.1, 0.05, -0.05, 0.1, 0.08, 0.05, RUB); b(-0.08, -0.02, -0.02, -0.02, 0, 0.02, STEEL); b(0.02, -0.02, -0.02, 0.08, 0, 0.02, STEEL); },
  go() {
    if (!rest("kick", 2.4)) return false;
    const { d } = eye(), l = len2(d[0], d[2]) || 1; // prettier-ignore
    moveShove((d[0] / l) * 9, 4.1 + 2 * Math.max(0, d[1]), (d[2] / l) * 9);
    sfx("tailHiss", null, 1);
    noiseMake(BODY.x, BODY.z, 8);
    S.kick = 0.7;
  },
  tick(dt) {
    if (!(S.kick > 0)) return;
    S.kick -= dt;
    for (const f of foesNear(BODY.x, BODY.z, 1.1)) if (f.state !== "stagger") (foeWake(f), foeStagger(f, [f.p.x - BODY.x, 0, f.p.z - BODY.z], 4), sfx("thud", f.p.pos, 1));
  },
});
// put the light out
addRig("dark", {
  name: "Choke", say: "It drinks the light out of this part of the ship for a quarter of a minute. They see as badly as you do.", uses: 4, empty: "It is full.",
  make: b => { b(-0.05, 0, -0.05, 0.05, 0.1, 0.05, [0.07, 0.07, 0.1]); b(-0.055, 0.045, -0.055, 0.055, 0.055, 0.055, BRASS); b(-0.02, 0.1, -0.02, 0.02, 0.13, 0.02, STEEL); },
  on() { const W = TAIL.W; if (W && W.notices && !W.darkRig) ((W.darkRig = true), W.notices.push(() => (S.dark ? 0.22 : 1))); }, // prettier-ignore
  go() {
    if (S.dark || !TAIL.W || !TAIL.at) return false;
    const sec = TAIL.at.power ?? 0, W = TAIL.W, out = []; // prettier-ignore
    if (W.power[sec]) tailPower(sec, false);
    // (lamps on their own cell go out too)
    for (const r of PLACE.rooms) for (const l of r.lamps || []) if (l.on && len2(l.at[0] - BODY.x, l.at[2] - BODY.z) < 14 && !(W.lamps || []).some(v => v.l === l)) (out.push([l, l.on]), (l.on = 0));
    S.dark = { sec, was: TAIL.W.pow ? 1 : 1, out, left: 15, W };
    TAILRIG.darkOn = true;
  },
  tick(dt) { if (S.dark && (S.dark.left -= dt) <= 0) darkEnd(); },
  off: () => darkEnd(),
});
function darkEnd() {
  const q = S.dark;
  if (!q) return;
  S.dark = null;
  for (const [l, on] of q.out) l.on = on;
  if (TAIL.W === q.W) tailPower(q.sec, true);
}
// foam that sets
addRig("foam", {
  name: "Foam gun", say: "A chest-high block of foam in front of you. Hide behind it, stop a doorway with it, stand on it.", uses: 5, empty: "It only coughs.",
  make: b => { b(-0.12, 0.03, -0.03, 0.08, 0.09, 0.03, STEEL); b(0.08, 0.045, -0.015, 0.16, 0.075, 0.015, BRASS); b(-0.08, -0.04, -0.015, -0.04, 0.03, 0.015, RUB); b(-0.04, 0.09, -0.04, 0.04, 0.15, 0.04, [0.72, 0.68, 0.58]); },
  go() {
    const { d } = eye(), l = len2(d[0], d[2]) || 1, x = BODY.x + (d[0] / l) * 1.25, z = BODY.z + (d[2] / l) * 1.25, w = 0.52; // prettier-ignore
    if (stillAt(x, z) && !standAt(x, z, 0.12)) return (hudTell("No room for it.", 1.4), false);
    if (foesNear(x, z, 0.8).length || PEOPLE.some(p => p.feet && len2(p.x - x, p.z - z) < 0.8)) return (hudTell("Somebody is standing there.", 1.4), false);
    const m = here(new Mover("foam", RM(), [x, 0, z])), h = 1.12; // prettier-ignore
    for (let i = 0; i < 16; i++) { const a = hash(i * 3.3 + x), b2 = hash(i * 5.1 + z), y = (i % 4) * 0.27; m.box(-w + a * 0.18, y, -w + b2 * 0.18, w - b2 * 0.2 * (i % 3 ? 1 : 0.2), y + 0.3, w - a * 0.2, [0.7, 0.66, 0.56].map(v => v * (0.86 + 0.2 * a)), { kind: "cloth", solid: false, turn: [0, (a - 0.5) * 0.5, 0] }); } // prettier-ignore
    plug(x - w, 0, z - w, x + w, h, z + w);
    sfx("tailHiss", [x, 0.5, z], 1);
    noiseMake(x, z, 5, 0.2);
    S.foam.push(m);
  },
});
// the way back, in one pull
addRig("line", {
  name: "Trail line", say: "Tie it here. Use it again and it pulls you back along the way you came, very fast.",
  make: b => { b(-0.06, 0, -0.06, 0.06, 0.02, 0.06, STEEL); b(-0.045, 0.02, -0.045, 0.045, 0.08, 0.045, [0.6, 0.5, 0.32], CLOTH); b(-0.06, 0.08, -0.06, 0.06, 0.1, 0.06, STEEL); b(0.06, 0.03, -0.01, 0.14, 0.045, 0.01, BRASS); },
  go() {
    if (S.back) return false;
    if (!S.trail || S.trail.W !== TAIL.W) {
      const m = here(new Mover("knot", RM(), [BODY.x, 0.01, BODY.z])); // prettier-ignore
      m.box(-0.05, 0, -0.05, 0.05, 0.03, 0.05, [0.7, 0.58, 0.36], CLOTH);
      S.trail = { W: TAIL.W, m, pts: [[BODY.x, BODY.z]] };
      return void hudTell("Tied. Use it again to come back here.", 2.4);
    }
    if (S.trail.pts.length < 3) return false;
    S.back = { pts: S.trail.pts.reverse(), i: 0 };
    S.trail.m.hidden = true;
    S.trail = null;
    if (typeof grabEnd === "function" && GRAB.f) grabEnd();
    sfx("lift", null, 0.9);
    noiseMake(BODY.x, BODY.z, 7);
  },
  tick(dt) {
    const t = S.trail;
    if (t && t.W === TAIL.W) { const q = t.pts[t.pts.length - 1]; if (len2(q[0] - BODY.x, q[1] - BODY.z) > 0.45 && BODY.ground) t.pts.push([BODY.x, BODY.z]); } // prettier-ignore
    const b = S.back;
    if (!b) return;
    MOVE.safe = Math.max(MOVE.safe, 0.2);
    for (let go = 13 * dt; go > 0 && S.back; ) {
      const q = b.pts[b.i], x = q[0] - BODY.x, z = q[1] - BODY.z, l = len2(x, z); // prettier-ignore
      for (const D of Object.values(TAIL.W.doors)) if (D.m && D.m.want === 0 && D.kind !== "crawl" && len2(D.x - BODY.x, D.z - BODY.z) < 1.6) tailOpen(D.id);
      if (l <= go) { ((BODY.x = q[0]), (BODY.z = q[1])); go -= l + 1e-4; if (++b.i >= b.pts.length) ((S.back = null), sfx("liftStop", null, 0.8)); } // prettier-ignore
      else ((BODY.x += (x / l) * go), (BODY.z += (z / l) * go), (go = 0));
    }
    BODY.vx = BODY.vz = 0;
  },
  off() { S.trail = S.back = null; },
});
// through a lock, without a sound
addRig("torch", {
  name: "Cold torch", say: "It goes through any lock, slowly, and nobody hears it.", uses: 2, empty: "The gas is gone.",
  make: b => { b(-0.12, 0, -0.03, 0.05, 0.06, 0.03, [0.24, 0.34, 0.42]); b(0.05, 0.015, -0.012, 0.15, 0.04, 0.012, BRASS); b(0.15, 0.02, -0.006, 0.17, 0.034, 0.006, [0.6, 0.85, 1], { glow: 0.3 }); b(-0.09, -0.06, -0.012, -0.05, 0, 0.012, RUB); },
  go() {
    const D = doorAt();
    if (!D || !D.lock) return (hudTell("There is no lock here to cut.", 1.6), false);
    tailBusy(3.4, [D.x, 1.1, D.z], 0, () => tailUnlock(D, "rig"), { sound: "tailHiss", every: 1.1 });
  },
});
// one of theirs
addRig("tag", {
  name: "Strip crew's tag", say: "From across a room they take you for one of their own, as long as you walk and your hands are quiet.",
  make: b => { b(-0.06, 0, -0.045, 0.06, 0.012, 0.045, [0.75, 0.55, 0.16]); b(-0.045, 0.012, -0.03, 0.045, 0.016, 0.0, RUB); b(-0.012, 0.012, 0.028, 0.012, 0.02, 0.042, STEEL); b(-0.005, 0, 0.045, 0.005, 0.008, 0.14, RUB); },
  on() { const W = TAIL.W; if (W && W.notices && !W.tagRig) ((W.tagRig = true), W.notices.push((f, d) => (!tailRigHas("tag") || d < 2.6 || S.tag > 0 ? 1 : len2(BODY.vx, BODY.vz) > 3.4 ? 0.8 : 0.16))); }, // prettier-ignore
  tick(dt) { const n = FIGHT.stats.shots; if (n !== S.shots) ((S.shots = n), S.shots0 !== undefined && (S.tag = 20)); S.shots0 = n; S.tag = Math.max(0, S.tag - dt); }, // prettier-ignore
});
// a spark in the palm: for a dead panel, or a live man
addRig("spark", {
  name: "Spark glove", say: "Lays its charge into whatever you touch. A dead part of the ship lights up for a minute. A man lies down.", uses: 4, empty: "There is no spark left in it.",
  make: b => { b(-0.05, 0, -0.07, 0.05, 0.03, 0.05, [0.3, 0.24, 0.18], CLOTH); for (let i = 0; i < 4; i++) b(-0.048 + i * 0.026, 0.002, 0.05, -0.028 + i * 0.026, 0.024, 0.11, [0.3, 0.24, 0.18], CLOTH); b(-0.02, 0.03, -0.03, 0.02, 0.042, 0.01, [0.6, 0.85, 1], { glow: 0.25 }); },
  go() {
    const a = aim(2.4), W = TAIL.W; // prettier-ignore
    const zap = p => (sfx("spark", p, 1), fxSparks(p, a.d, 9));
    if (a.foe) { foeWake(a.foe); zap(a.p); foeHurt(a.foe, 1, a.d, a.p, false, true); if (!a.foe.dead) (foeStagger(a.foe, a.d, 1.2), (a.foe.wait = 3.2)); return; } // prettier-ignore
    const sec = TAIL.at && (TAIL.at.power ?? 0);
    if (!W || W.power[sec]) return (hudTell("Everything here has power. Everything but people.", 1.8), false);
    if (!a.hit) return (hudTell("Put your hand on something first.", 1.6), false);
    zap(a.p);
    tailPower(sec, true);
    S.spark.push({ W, sec, left: 60 });
  },
  tick(dt) { for (const q of [...S.spark]) if ((q.left -= dt) <= 0) (S.spark.splice(S.spark.indexOf(q), 1), TAIL.W === q.W && tailPower(q.sec, false)); }, // prettier-ignore
});
// no steps
addRig("felt", {
  name: "Felt soles", say: "You can run, and nobody hears you run. You will miss the sound.",
  make: b => { for (const s of [-0.06, 0.06]) (b(s - 0.045, 0, -0.12, s + 0.045, 0.025, 0.12, [0.46, 0.44, 0.4], CLOTH), b(s - 0.04, 0.025, -0.02, s + 0.04, 0.034, 0.02, RUB, CLOTH)); },
  on() { S.noise ||= { ...NOISE }; Object.assign(NOISE, { low: 0.4, walk: 0.9, run: 1.6, silent: 0.8, land: 1.4 }); }, // prettier-ignore
  off() { if (S.noise) (Object.assign(NOISE, S.noise), (S.noise = null)); }, // prettier-ignore
});
// a plate that opens like a hand fan
addRig("fan", {
  name: "Hull fan", say: "Snaps open in front of you and stops every shot for a moment. It needs a while to fold.",
  make: b => { for (let i = 0; i < 5; i++) b(-0.012 + i * 0.004, i * 0.007, -0.02, 0.17, i * 0.007 + 0.005, 0.02, STEEL, { turn: [0, (i - 2) * 0.16, 0], pivot: [0, 0, 0] }); b(-0.05, 0, -0.018, 0.0, 0.04, 0.018, RUB); },
  go() { if (!rest("fan", 5)) return false; S.fan = 1.5; sfx("clank", null, 0.8); fanShow(true); }, // prettier-ignore
  tick(dt) { if (!(S.fan > 0)) return; S.fan -= dt; const { e, d } = eye(); if (foesSweep(e, d, 2.6, 0.3)) (sfx("clank", null, 1), fxSparks([e[0] + d[0], e[1] + d[1], e[2] + d[2]], [-d[0], 0, -d[2]], 5)); if (S.fan <= 0) fanShow(false); }, // prettier-ignore
  off() { S.fan = 0; fanShow(false); },
});
function fanShow(on) {
  let e = document.getElementById("tailfan");
  if (!e) { e = document.createElement("div"); e.id = "tailfan"; e.style.cssText = "position:absolute;left:50%;bottom:-12vh;width:80vh;height:62vh;margin-left:-40vh;pointer-events:none;transform-origin:50% 100%;transition:transform .12s;clip-path:polygon(50% 100%,2% 34%,16% 13%,36% 2%,64% 2%,84% 13%,98% 34%);background:repeating-conic-gradient(from -52deg at 50% 100%,rgba(92,90,104,.62) 0 11deg,rgba(44,42,54,.7) 11deg 12.4deg);border-radius:50% 50% 0 0;z-index:-1"; (document.getElementById("hud") || document.body).appendChild(e); } // prettier-ignore
  e.style.transform = on ? "scale(1)" : "scale(0)";
}
// slow feet
addRig("tar", {
  name: "Jar of tar", say: "Throw it where you look. Who walks through it, walks slowly. That goes for you too.", uses: 3, empty: "No jars left.",
  make: b => { b(-0.05, 0, -0.05, 0.05, 0.11, 0.05, [0.1, 0.08, 0.07], { wet: 0.8 }); b(-0.04, 0.11, -0.04, 0.04, 0.13, 0.04, BRASS); b(-0.03, 0.13, -0.03, 0.03, 0.15, 0.03, [0.6, 0.52, 0.36], CLOTH); },
  go() {
    const a = aim(12), p = [a.p[0] - a.d[0] * 0.3, 0, a.p[2] - a.d[2] * 0.3], m = here(new Mover("tar", RM(), p)); // prettier-ignore
    for (let i = 0; i < 9; i++) { const t = i * 0.7, r = 0.35 + 0.75 * hash(i * 3 + p[0]); m.box(-r, 0.002 + i * 0.0006, -0.3 * r - 0.1, r, 0.006 + i * 0.0006, 0.3 * r + 0.1, [0.05, 0.04, 0.04], { solid: false, wet: 1, rim: 0, turn: [0, t, 0] }); } // prettier-ignore
    S.tar.push({ x: p[0], z: p[2], left: 40, W: TAIL.W, m, at: new Map() });
    sfx("clank", p, 0.7);
    noiseMake(p[0], p[2], 7);
  },
  tick(dt) {
    for (const q of [...S.tar]) {
      if ((q.left -= dt) <= 0 || q.W !== TAIL.W) { q.m.hidden = true; S.tar.splice(S.tar.indexOf(q), 1); continue; } // prettier-ignore
      // (each step comes only a third of the way)
      for (const f of FOES.list) {
        const w = q.at.get(f), on = !f.dead && !f.off && len2(f.p.x - q.x, f.p.z - q.z) < 1.35; // prettier-ignore
        if (on && w && len2(f.p.x - w[0], f.p.z - w[1]) < 0.6) ((f.p.x = lerp(w[0], f.p.x, 0.32)), (f.p.z = lerp(w[1], f.p.z, 0.32)));
        if (on) w ? ((w[0] = f.p.x), (w[1] = f.p.z)) : q.at.set(f, [f.p.x, f.p.z]);
        else if (w) q.at.delete(f);
      }
      if (len2(BODY.x - q.x, BODY.z - q.z) < 1.3 && BODY.ground) ((BODY.vx *= 1 - 7 * dt), (BODY.vz *= 1 - 7 * dt));
    }
  },
});
// your own steps, once more
addRig("echo", {
  name: "Step box", say: "It has been listening to your feet. Set it off, and you walk the last ten seconds over again, without you.",
  make: b => { b(-0.08, 0, -0.05, 0.08, 0.05, 0.05, [0.32, 0.27, 0.2]); b(-0.05, 0.05, -0.03, 0.05, 0.056, 0.03, RUB); for (const s of [-0.05, 0.05]) b(s - 0.02, 0, -0.07, s + 0.02, 0.02, -0.05, BRASS); b(0.05, 0.05, 0.03, 0.062, 0.06, 0.042, [1, 0.6, 0.2], { glow: 0.2 }); },
  go() {
    const L = (S.steps || []).slice(); // prettier-ignore
    if (S.echo || L.length < 5) return (hudTell(S.echo ? "It is still walking." : "It has nothing to say yet. Walk a bit.", 1.8), false);
    sfx("switch", null, 0.6);
    S.echo = { L, i: 0, t: 0 };
    S.steps = [];
  },
  tick(dt) {
    const L = (S.steps ||= []), l = L[L.length - 1]; // prettier-ignore
    if (BODY.ground && (!l || len2(BODY.x - l[0], BODY.z - l[1]) > 0.75)) { L.push([BODY.x, BODY.z, TAILT.t]); while (L.length && L[0][2] < TAILT.t - 10) L.shift(); } // prettier-ignore
    const E = S.echo;
    if (!E || (E.t -= dt) > 0) return;
    const q = E.L[E.i++];
    if (!q) return void (S.echo = null);
    E.t = 0.42;
    noiseMake(q[0], q[1], 9.5);
    sfx("step" in SFX ? "step" : "clank", [q[0], 0.05, q[1]], 0.7);
    fxSparks([q[0], 0.04, q[1]], [0, 1, 0], 2);
  },
  off() { S.steps = []; S.echo = null; },
});
// a line at ankle height
addRig("thread", {
  name: "Ankle line", say: "Hang it across an open doorway. The first of them to come through goes down, and you hear it wherever you are.", uses: 3, empty: "There is no line left on it.",
  make: b => { b(-0.05, 0, -0.03, 0.05, 0.06, 0.03, STEEL); for (let i = 0; i < 4; i++) b(-0.045, 0.008 + i * 0.013, -0.034, 0.045, 0.014 + i * 0.013, 0.034, [0.62, 0.56, 0.42], CLOTH); b(-0.012, 0.06, -0.012, 0.012, 0.1, 0.012, BRASS); },
  go() {
    const D = doorAt();
    if (!D || !D.m || D.m.open < 0.5) return (hudTell("It wants an open doorway.", 1.6), false);
    if (S.lines && S.lines.some(q => q.D === D)) return (hudTell("One hangs there already.", 1.6), false);
    const m = here(new Mover("thread", RM(), [D.x, 0.16, D.z])), t = D.d.ax ? [0.004, 0.55] : [0.55, 0.004]; // prettier-ignore
    m.box(-t[0], 0, -t[1], t[0], 0.007, t[1], [0.72, 0.64, 0.46], CLOTH);
    (S.lines ||= []).push({ D, m, W: TAIL.W });
    sfx("cloth", null, 0.6);
  },
  tick() {
    for (const q of [...(S.lines || [])]) {
      if (q.W !== TAIL.W) { S.lines.splice(S.lines.indexOf(q), 1); continue; } // prettier-ignore
      const f = FOES.list.find(f => !f.dead && !f.off && f.state !== "held" && len2(f.p.x - q.D.x, f.p.z - q.D.z) < 0.55);
      if (!f) continue;
      q.m.hidden = true;
      S.lines.splice(S.lines.indexOf(q), 1);
      foeStagger(f, [Math.cos(f.p.yaw), 0, Math.sin(f.p.yaw)], 3.4);
      f.wait = 3;
      sfx("rattle", null, 0.8), sfx("clank", [q.D.x, 0.2, q.D.z], 1);
      hudTell("Somebody has found your line.", 2.4);
    }
  },
});
// nobody looks at the dead twice
addRig("shroud", {
  name: "Laying-out cloth", say: "Crouch and hold still, and it lies over you. They have walked past a hundred of those.",
  make: b => { b(-0.12, 0, -0.08, 0.12, 0.05, 0.08, [0.5, 0.49, 0.45], CLOTH); b(-0.125, 0.02, -0.02, 0.125, 0.056, 0.02, RUB, CLOTH); },
  on() { const W = TAIL.W; if (W && W.notices && !W.shroudRig) ((W.shroudRig = true), W.notices.push(f => (tailRigHas("shroud") && S.shroud >= 1 && !f.awake ? 0.02 : 1))); }, // prettier-ignore
  tick(dt) {
    const still = BODY.low > 0.6 && len2(BODY.vx, BODY.vz) < 0.15 && FIGHT.stats.shots === S.shotsS; // prettier-ignore
    S.shotsS = FIGHT.stats.shots;
    S.shroud = clamp((S.shroud || 0) + (still ? dt / 1.1 : -dt * 4), 0, 1);
    shroudShow(S.shroud);
  },
  off() { S.shroud = 0; shroudShow(0); },
});
// the hem of it, before your eyes
function shroudShow(k) {
  let e = document.getElementById("tailshroud");
  if (!e && !k) return;
  if (!e) { e = document.createElement("div"); e.id = "tailshroud"; e.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:-1;background:repeating-linear-gradient(93deg,rgba(96,93,84,.16) 0 3px,rgba(60,58,54,.16) 3px 6px),linear-gradient(180deg,rgba(66,63,57,.97) 0 26%,rgba(66,63,57,.5) 34%,rgba(66,63,57,0) 46%,rgba(66,63,57,0) 70%,rgba(66,63,57,.8) 100%)"; (document.getElementById("hud") || document.body).appendChild(e); } // prettier-ignore
  const y = Math.round((1 - k) * -100);
  if (e.at !== y) e.style.transform = `translateY(${(e.at = y)}%)`;
}
// a glass that shows what was touched last
addRig("lens", {
  name: "Dust glass", say: "Through it you see where the dust was moved: what in this room can be opened, taken or read.",
  make: b => { b(-0.055, 0, -0.055, 0.055, 0.014, 0.055, BRASS); b(-0.042, 0.014, -0.042, 0.042, 0.02, 0.042, [0.3, 0.55, 0.56], { glow: 0.12 }); b(0.055, 0.002, -0.01, 0.15, 0.014, 0.01, RUB); },
  go() { if (!rest("lens", 9)) return false; S.lens = 6; sfx("switch", null, 0.5); }, // prettier-ignore
  tick(dt) { S.lens = Math.max(0, (S.lens || 0) - dt); lensDraw(S.lens); }, // prettier-ignore
  off() { S.lens = 0; lensDraw(0); },
});
function lensDraw(k) {
  let e = document.getElementById("taillens");
  if (!k && !e) return;
  if (!e) { e = document.createElement("div"); e.id = "taillens"; e.style.cssText = "position:absolute;inset:0;pointer-events:none"; (document.getElementById("hud") || document.body).appendChild(e); for (let i = 0; i < 14; i++) { const d = document.createElement("i"); d.style.cssText = "position:absolute;width:9px;height:9px;margin:-5px;background:#8fd8d0;transform:rotate(45deg);display:none"; e.appendChild(d); } } // prettier-ignore
  const L = k ? PLACE.uses.filter(u => !u.who && !(u.off && u.off()) && len2(val(u.at)[0] - BODY.x, val(u.at)[2] - BODY.z) < 11 && val(u.say)) : [];
  [...e.children].forEach((d, i) => {
    const q = L[i] && hudSpot(val(L[i].at)); // prettier-ignore
    d.style.display = q ? "block" : "none";
    if (q) ((d.style.left = q[0] + "px"), (d.style.top = q[1] + "px"), (d.style.opacity = Math.min(1, k) * 0.8));
  });
}
}

// ===== company: who is here now. addCompany(id, { say, weight, reach, place(P, rnd): puts its people in the plan (P: 51), folk(id, run): who a "folk" put is, ready(W), tick(dt, W), home(run, fell) }) =====
{
const COAT = [0.28, 0.24, 0.21], once = (o, k) => !o[k] && (o[k] = true); // prettier-ignore
const alive = f => !f.dead && !f.off;
// strip crews: they cut dead ships up for whoever pays. Orange rubber, masks up on their heads, lamps
FOE_KINDS.stripper = {
  ...FOE_KINDS.gunner, hp: 4, shapes: ["string", "fan", "shins", "string", "chest"],
  looks: [
    { h: 1.74, fat: 0.2, broad: 1.04, skin: 4, hair: [0.2, 0.15, 0.12], style: "buzz", stubble: 0.7, chin: "square", nose: "broad", top: "apron", suit: [0.36, 0.22, 0.12], hide: [0.3, 0.17, 0.09], patch: [0.22, 0.19, 0.18], dark: [0.17, 0.15, 0.16], side: 1, strap: true, knees: true, glove: "full", goggles: true },
    { h: 1.68, fat: -0.3, broad: 0.95, fem: true, build: 0, skin: 12, hair: [0.4, 0.2, 0.1], style: "bun", chin: "pointed", nose: "straight", top: "overall", suit: [0.4, 0.25, 0.13], patch: [0.24, 0.22, 0.2], dark: [0.18, 0.17, 0.19], side: -1, knees: true, glove: "full", goggles: true, scarf: [0.22, 0.26, 0.27] },
    { h: 1.82, fat: -0.1, broad: 1, skin: 3, hair: [0.5, 0.46, 0.42], style: "short", beard: "full", old: true, chin: "long", nose: "broken", top: "vest", suit: [0.38, 0.23, 0.12], under: [0.27, 0.28, 0.28], patch: [0.24, 0.2, 0.17], dark: [0.18, 0.17, 0.18], side: 1, strap: true, tools: true, glove: "open" },
  ],
}; // prettier-ignore
FOE_KINDS.stripbar = { ...FOE_KINDS.hauler, looks: [{ ...FOE_KINDS.hauler.looks[0], hair: [0.18, 0.13, 0.1], beard: "short", suit: [0.36, 0.22, 0.12], hide: [0.32, 0.18, 0.09], hat: "", goggles: true }] }; // prettier-ignore
if (FOE_KINDS.leader) FOE_KINDS.stripboss = { ...FOE_KINDS.leader, hp: 20, looks: [{ ...FOE_KINDS.leader.looks[0], fem: true, build: 1, style: "short", beard: "", hair: [0.62, 0.6, 0.57], old: true, h: 1.84, fat: 0.1, suit: [0.4, 0.24, 0.12] }] }; // prettier-ignore
// people who have stayed: every colour of cloth there was
FOE_KINDS.holdout = {
  ...FOE_KINDS.gunner, hp: 3, rest: [1.4, 2.6], shapes: ["chest", "string"],
  looks: [
    { h: 1.7, fat: -0.4, broad: 0.95, skin: 13, hair: [0.6, 0.58, 0.55], style: "long", beard: "long", old: true, gaunt: 0.6, chin: "long", nose: "hooked", top: "coat", suit: [0.27, 0.3, 0.26], patch: [0.4, 0.27, 0.17], under: [0.4, 0.36, 0.3], dark: [0.2, 0.18, 0.18], side: 1, scarf: [0.45, 0.3, 0.16], wraps: true },
    { h: 1.63, fat: -0.4, broad: 0.92, fem: true, build: 0, skin: 4, hair: [0.16, 0.12, 0.1], style: "bun", gaunt: 0.5, chin: "round", nose: "broad", top: "jersey", suit: [0.42, 0.3, 0.24], patch: [0.25, 0.32, 0.32], dark: [0.2, 0.18, 0.2], side: -1, scarf: [0.3, 0.36, 0.34], wraps: true },
  ],
}; // prettier-ignore

addCompany("nobody", { say: "Nobody. As far as anybody can tell.", weight: 1.1, place: () => {} });

// ---- strippers: they work, and they count themselves out loud. Who doesn't answer is looked for ----
addCompany("strippers", {
  say: "A strip crew at work.", weight: 1.4,
  place(P, r) {
    const L = P.hot(0.4), n = Math.min(L.length, 3 + P.run.reach); // prettier-ignore
    for (let i = 0; i < n; i++) {
      const q = L[i], near = P.near(q).filter(v => v.role !== "entry" && v.role !== "duct" && !v.tags.includes("person")); // prettier-ignore
      const kind = i === 0 && P.deck.last && P.run.reach > 1 && FOE_KINDS.stripboss ? "stripboss" : i === 0 && P.run.reach ? "stripbar" : "stripper";
      P.foe(q, "strip" + P.deck.n + "_" + i, { kind, round: r.odds(0.65) && near.length ? [q.id, r.pick(near).id] : null, data: { nr: i + 1 } });
    }
  },
  ready(W) { W.tally = { t: 14, on: null }; },
  tick(dt, W) {
    const Q = W.tally;
    if (!Q || TALK.on) return;
    const crew = FOES.list.filter(f => f.put && /^strip/.test(f.id)).sort((a, b) => a.post.nr - b.post.nr); // prettier-ignore
    // work: a spark, a knock
    for (const f of crew) if (alive(f) && !f.awake && f.seen < 0.2 && f.state === "idle" && !f.ways && (f.work = (f.work ?? 2 + 3 * Math.random()) - dt) < 0) { f.work = 1.2 + 4 * Math.random(); const c = Math.cos(f.p.yaw), s = Math.sin(f.p.yaw), at = [f.p.x + c * 0.75, 1.05, f.p.z + s * 0.75]; if (len2(f.p.x - BODY.x, f.p.z - BODY.z) < 16) (sfx(Math.random() < 0.5 ? "clank" : "spark", at, 0.45), fxSparks(at, [c, 0, s], 5)); } // prettier-ignore
    if (crew.some(f => alive(f) && f.awake)) return void ((Q.on = null), (Q.t = 20));
    if (Q.on === null) {
      if ((Q.t -= dt) > 0 || crew.filter(alive).length < (crew.some(f => f.dead) ? 1 : 2)) return;
      ((Q.on = 0), (Q.t = 0), (Q.miss = null));
      const f = crew.find(alive);
      return void (say({ ...callOf(f), name: "Strip crew" }, ["Count!", "Sound off.", "Count. Come on."][(Q.n = (Q.n || 0) + 1) % 3], 1.6), (Q.t = 1.6));
    }
    if ((Q.t -= dt) > 0) return;
    const f = crew[Q.on++];
    Q.t = 1.15;
    if (!f) {
      // all have answered, or not
      ((Q.on = null), (Q.t = 24 + 10 * Math.random()));
      const m = Q.miss, who = crew.find(alive); // prettier-ignore
      if (!m || !who) return;
      if (tailRigHas("tag") && once(m, "covered")) return void (hudTell(`You give the answer for number ${m.post.nr}. Nobody notices.`, 3), (m.told2 = false));
      if (!once(m, "told2")) return;
      say(callOf(who), `${["", "One", "Two", "Three", "Four", "Five", "Six"][m.post.nr] || "You"}? ... Hey. Go and look.`, 2.6);
      for (const g of crew) if (alive(g) && !g.awake) ((g.wary = true), (g.seen = Math.max(g.seen, 0.3)));
      const go = crew.filter(alive).sort((a, b) => len2(a.p.x - m.p.x, a.p.z - m.p.z) - len2(b.p.x - m.p.x, b.p.z - m.p.z))[0]; // prettier-ignore
      const at = m.p.pos || [m.p.x, 0, m.p.z]; if (navWay(go, at[0], at[2])) Object.assign(go, { state: "check", stay: 2.4, lx: at[0], lz: at[2] }); // prettier-ignore
      return;
    }
    if (!alive(f) || f.state === "held") return void (f.off || f.told2 || (Q.miss = f), (Q.t = 2)); // (who has been missed once is not asked for again)
    say(callOf(f), ["", "One.", "Two.", "Three.", "Four.", "Five.", "Six."][f.post.nr] || "Here.", 1.1);
  },
});
const callOf = f => ({ id: f.p.id, name: "", voice: ["deep", "woman", "old", "mid"][(f.post.nr - 1) % 4], at: [f.p.x, 1.6, f.p.z], head: () => [f.p.x, 1.6, f.p.z] }); // prettier-ignore

// ---- holdouts: they live here. They let you be, as long as you let them be ----
addCompany("holdouts", {
  say: "Somebody still lives in her.", weight: 0.8,
  place(P) {
    if (!P.deck.last) return;
    const q = P.hot(0.3).find(v => v.role === "heart" || v.role === "hall" || v.role === "side") || P.hot(0)[0]; // prettier-ignore
    if (!q) return;
    P.foe(q, "hold0", { kind: "holdout", data: { name: "Old Marn" } });
    P.foe(q, "hold1", { kind: "holdout", data: { name: "Dove" }, round: P.near(q).length ? [q.id, P.near(q)[0].id] : null });
  },
  ready(W) { W.notices.push(f => (/^hold/.test(f.id || "") && !TAIL.run.mad ? 0 : 1)); },
  tick(dt, W) {
    const run = TAIL.run, H = FOES.list.filter(f => /^hold/.test(f.id || "") && alive(f)); // prettier-ignore
    for (const f of H) {
      if (f.awake && once(run, "mad")) say({ ...f.p, name: f.post.name, voice: f.id === "hold0" ? "old" : "woman", at: [f.p.x, 1.6, f.p.z] }, "I knew it. I always know it.", 2.5);
      if (!f.usable) { f.usable = true; const at = [0, 0, 0]; PLACE.uses.push({ who: f.id, near: 2.6, at: () => vset(at, f.p.x, 1.45, f.p.z), off: () => !alive(f) || f.awake, say: () => (TALK.on || run.mad ? "" : "Talk"), go: () => holdTalk(f) }); } // prettier-ignore
      if (!run.mad && !f.awake) { const d = len2(f.p.x - BODY.x, f.p.z - BODY.z); if (d < 6 && f.see) { f.p.look_ = vset(f.look, BODY.x, 1.4, BODY.z); if (f.id === "hold0" && once(run, "hailed")) say({ id: f.p.id, name: f.post.name, voice: "old", at: [f.p.x, 1.6, f.p.z] }, "That's far enough. Say what you want, and then don't want too much.", 4); } } // prettier-ignore
    }
  },
  home(run, fell) {
    const K = tailKept(); // prettier-ignore
    if (run.fed && !fell) (K.words ||= []).push(`There was a parcel on the line when I wound it in. From the ${run.ship}. Dried something. It says "for the loud one".`), (K.parts += 4);
    if (run.mad) (K.words ||= []).push(`The dish had voices from the ${run.ship}, last week. It doesn't now. I'm not asking.`);
  },
});
function holdTalk(f) {
  const run = TAIL.run, food = ["ration", "tin", "tonic", "bandage", "isatea", "pear"].find(id => THINGS[id] && gearHas(id)), W = TAIL.W, first = f.id === "hold0"; // prettier-ignore
  const shut = Object.values(W.doors).find(D => D.lock && D.kind !== "crawl"), wake = () => { run.mad = true; worldAfter(0.4, () => FOES.list.forEach(g => /^hold/.test(g.id || "") && alive(g) && foeWake(g))); }; // prettier-ignore
  const ask = [
    ["Is there anything here you can spare?", "spare"],
    ["How long have you been here?", "long"],
    ...(food && !run.fed ? [[`Here. ${THINGS[food].name}. Take it.`, "fed", () => { gearTake(food, 1); run.fed = true; }]] : []),
    ...(shut && run.fed ? [["There's a door I can't get through.", "door"]] : []),
    tailFrom("fallen", "Fallen house", ["This ship was in my family's papers.", "papers"]),
    tailFrom("tinker", "Tinker", ["Your recycler ticks. I can stop that.", "tick"]),
    ["Move over. I'm taking what I need.", "mad"],
    ["I'll leave you be.", null],
  ];
  const p = Object.assign(Object.create(f.p), { name: f.post.name, voice: first ? "old" : "woman", id: f.p.id });
  talkOpen(p, { start: run["held:" + f.id] ? "b" : "a", nodes: {
    a: { say: first ? ["We're not dead, if you came to check. People come to check.", "You may walk through. What stands in this room is ours."] : ["Don't mind him. He counts the visitors. You're the fourth.", "The other three took something."], run: () => (run["held:" + f.id] = true), opts: ask },
    b: { say: [run.fed ? "It's you. Sit, if you like. There's one chair." : "Still here. So are we."], opts: ask },
    spare: { say: [first ? "The far end. We don't go there. It creaks, and I'm old." : "Take from the ends. Not from the middle. The middle is where we sleep."], opts: ask },
    long: { say: first ? ["There was a boy who asked me that. He's got grey hair now, that boy."] : ["I was born two doors down. I've been outside once. It was mostly outside."], opts: ask },
    fed: { say: ["...", first ? "I'll cut it in two. No. She'll cut it, I'd cheat. For her." : "He'll say he isn't hungry. He'll say it with his mouth full."], run: () => typeof tailAirAdd === "function" && (tailAirAdd(90), hudTell("They fill your tank from their own, and don't say so.", 3)), opts: ask },
    door: { say: ["That one. There's a trick to it. Everything here has a trick to it.", "There. It's open."], run: () => shut && tailUnlock(shut, "person"), opts: ask },
    papers: { say: ["Then your family owes me forty years of heating.", "I'm joking. ... Do you have it on you?"], opts: ask },
    tick: { say: ["Leave it! ... Leave it. When it stops ticking I can't sleep."], opts: ask },
    mad: { say: ["That's what the third one said."], opts: [["(Take a step back.) No. Sorry.", "back"], ["Then you know how it goes.", null, wake]] },
    back: { say: ["Hm. The third one didn't say that."], opts: ask },
  } }); // prettier-ignore
}
// (what stands in their room is theirs: once is a mistake)
tailOn("got", () => {
  const run = TAIL.run;
  if (!run || run.company !== "holdouts" || run.mad) return;
  const f = FOES.list.find(g => /^hold/.test(g.id || "") && alive(g) && tailRoomOf(g.p.x, g.p.z) === TAIL.at);
  if (!f) return;
  run.took = (run.took || 0) + 1;
  say({ id: f.p.id, name: f.post.name, voice: "old", at: [f.p.x, 1.6, f.p.z] }, run.took > 1 ? "Right. That's two." : "That was ours. I'll say it once.", 3);
  if (run.took > 1) { run.mad = true; FOES.list.forEach(g => /^hold/.test(g.id || "") && alive(g) && foeWake(g)); } // prettier-ignore
});

// ---- the other salvager: Tove, of the Lark. She is quick, she is fair, and she was here first ----
FOLK.tove = { name: "Tove", voice: "high", look: { h: 1.66, fat: -0.2, broad: 0.96, fem: true, build: 1, skin: 4, hair: [0.16, 0.11, 0.09], style: "ponytail", chin: "round", nose: "straight", brow: "thick", top: "vest", suit: [0.16, 0.34, 0.36], under: [0.55, 0.42, 0.24], patch: [0.24, 0.24, 0.27], dark: [0.2, 0.2, 0.23], side: 1, knees: true, tools: true, strap: true, glove: "open", goggles: true } }; // prettier-ignore
addCompany("rival", {
  say: "Another tug's line is on her.", weight: 0.9,
  place(P) {
    const L = P.rooms.filter(q => !["duct", "entry", "goal"].includes(q.role)).sort((a, b) => a.dist - b.dist); // prettier-ignore
    if (P.deck.n === 0) L[Math.floor(L.length * 0.45)].put.push({ what: "folk", id: "tove", need: [1, 1] });
  },
  folk: () => FOLK.tove,
  meet(W) {
    const p = tailWho("tove"), run = TAIL.run; // prettier-ignore
    if (!p) return;
    const at = [0, 0, 0];
    PLACE.uses.push({ who: "tove", near: 2.3, at: () => vset(at, p.neck.p[0], p.neck.p[1] + 0.1, p.neck.p[2]), off: () => !!p.hidden, say: () => (TALK.on ? "" : "Talk"), go: () => toveTalk(p), say2: () => (TALK.on || !W.tove || W.tove.do !== "work" || !(run.rival || {}).got || Math.abs(turnTo(p.yaw, Math.atan2(BODY.z - p.z, BODY.x - p.x))) < 1.7 ? "" : "Take from her bag"), go2: () => toveRob(p, W) }); // prettier-ignore
    W.tove = { p, do: "wait", t: 20, left: null };
    if (run.rival && run.rival.gone) p.hidden = true;
  },
  tick(dt, W) {
    if (!W.tove) this.meet(W);
    const Q = W.tove, run = TAIL.run; // prettier-ignore
    if (!Q || Q.p.hidden || TALK.on || !W.navOk) return;
    const p = Q.p, R = (run.rival ||= { got: 0 }); // prettier-ignore
    // (doors open for her too)
    for (const D of Object.values(W.doors)) if (D.m && !D.lock && D.kind !== "crawl" && Q.do === "walk" && !D.m.want && len2(D.x - p.x, D.z - p.z) < 1.3) doorSet(D.m, true);
    const d = len2(p.x - BODY.x, p.z - BODY.z);
    if (d < 5.5 && !R.hail && useSees([p.x, 1.6, p.z], [BODY.x, 1.4, BODY.z])) ((R.hail = true), say(p, (tailKept().rival || {}).met ? "You again! Ha. All right." : "Oi. Hands where I can... oh. You're from the Marrow.", 3), personLook(p, "you"), worldAfter(3, () => personLook(p, null)));
    if ((Q.t -= dt) > 0) { if (Q.do === "work" && (Q.k = (Q.k || 0) - dt) < 0) ((Q.k = 0.9 + Math.random()), sfx(Math.random() < 0.5 ? "rattle" : "clank", [p.x, 0.6, p.z], 0.5)); return; } // prettier-ignore
    if (Q.do === "work") {
      const u = Q.job, key = "loot:" + u.id; // prettier-ignore
      if (u.door) { if (u.door.lock) tailUnlock(u.door, "rig"); return void ((Q.do = "wait"), (Q.t = 2)); } // prettier-ignore
      if (!tailDone(key)) { tailDone(key, true); R.got++; for (const m of PLACE.movers) if (m.name === "tail:" + key) m.hidden = true; if (d < 12) say(p, ["That's mine, then.", "Got you.", "Come to Tove."][R.got % 3], 2); } // prettier-ignore
      ((Q.do = "wait"), (Q.t = R.deal === "race" ? 3 : R.deal === "halves" ? 24 : 12));
      return;
    }
    // (a long way is walked in pieces)
    if (Q.do === "walk" && len2(p.x - Q.to[0], p.z - Q.to[1]) > 1.6 && (Q.legs = (Q.legs || 0) + 1) < 6 && tailWalk("tove", ...Q.to, 1.2, () => (Q.t = 0))) return void (Q.t = 45);
    if (Q.do === "walk") return void ((Q.do = "work"), (Q.t = R.deal === "race" ? 11 : 18), delete SCENES.actors.tove);
    // the next thing: near ones first, the best last. With halves she leaves every other one to you
    const L = W.plan.rooms.flatMap(q => q.put.filter(v => v.what === "loot" && v.spot && !tailDone("loot:" + v.id) && !(R.leave || []).includes(v.id)).map(v => ({ v, q, far: len2(v.spot[0] - p.x, v.spot[1] - p.z) + (v.id === "prize" ? 60 : 0) }))).sort((a, b) => a.far - b.far); // prettier-ignore
    if (R.deal === "halves" && L.length && R.got > (R.leave || []).length) return void ((R.leave ||= []).push(L[0].v.id), (Q.t = 2));
    const go = L.find(q => { const s = [[0, 0.8], [0, -0.8], [0.8, 0], [-0.8, 0]].map(([a, b]) => [q.v.spot[0] + a, q.v.spot[1] + b]).find(c => navOk(...c)); return s && tailWalk("tove", s[0], s[1], R.deal === "race" ? 1.7 : 1.15, () => (Q.t = 0)) && ((Q.job = q.v), (Q.to = s), (Q.legs = 0), true); }); // prettier-ignore
    if (go) return void ((Q.do = "walk"), (Q.t = 45));
    // a lock in her way: she has a torch, and no patience
    const D = L.length && Object.values(W.doors).filter(v => v.lock && v.kind !== "crawl").sort((a, b) => len2(a.x - p.x, a.z - p.z) - len2(b.x - p.x, b.z - p.z)).find(v => [-1.1, 1.1].some(k => { const s = v.d.ax ? [v.x + k, v.z] : [v.x, v.z + k]; return navOk(...s) && tailWalk("tove", ...s, 1.15, () => (Q.t = 0)) && ((Q.to = s), (Q.legs = 0), true); })); // prettier-ignore
    if (D) return void ((Q.job = { door: D }), (Q.do = "walk"), (Q.t = 45));
    // done here
    if (once(R, "gone")) (say(p, R.deal === "halves" ? "That's my half. Yours is where I left it." : "That's me full. Mind how you go.", 3), tailAboard("tove"));
    Q.t = 1e9;
  },
  home(run, fell) {
    const R = run.rival, K = tailKept(), H = (K.rival ||= {}); // prettier-ignore
    if (!R || !R.met) return;
    Object.assign(H, { met: (H.met || 0) + 1, last: R.robbed ? "robbed" : R.deal || "met" });
    const W = (K.words ||= []);
    if (R.robbed) (W.push("Tove was on the radio. She used a word for you I hadn't heard since my mother."), (H.sore = true));
    else if (R.deal === "halves") (W.push(`Tove of the Lark sent something over. "The odd one," she says. She's straight, that one. It's tiring.`), (K.parts += 5), (H.sore = false));
    else if (R.deal === "race" && !fell && (run.done || {})["loot:prize"] && !(R.took || []).includes("prize")) W.push(tailDone("loot:prize") ? "Tove says you run like somebody falling downstairs. She meant it kindly." : "");
  },
});
function toveRob(p, W) {
  const R = TAIL.run.rival;
  R.got--;
  R.robbed = true;
  tailGet({ parts: 3 });
  worldAfter(0.8, () => { personLook(p, "you"); say(p, "I felt that. I felt that! ... Keep it. Now I know what you are.", 4); factAdd("tail.robbed"); (W.tove.t = 2), worldAfter(5, () => personLook(p, null)); }); // prettier-ignore
}
function toveTalk(p) {
  const run = TAIL.run, R = (run.rival ||= { got: 0 }), H = tailKept().rival || {}, T = tailTelling(run), shut = Object.values(TAIL.W.doors).find(D => D.lock && D.kind !== "crawl"); // prettier-ignore
  const ask = [
    ...(!R.deal && !R.robbed && !H.sore ? [["Halves? You take one, you leave one.", "halves"], ["First there has it.", "race"]] : []),
    ...(H.sore && !R.robbed ? [["About last time. Here, three parts.", "sorry", () => { TAIL.run.got.parts -= 3; }, { need: () => TAIL.run.got.parts >= 3 }]] : []),
    tailIf(() => T && T.D.id === "quiet" && T.know("isa"), ["Somebody lives aft. Leave the aft.", "leave"]),
    ["Have you seen anybody else?", "seen"],
    ["Who are you with?", "with"],
    ...(shut && R.deal === "halves" ? [["You have a torch. There's a door.", "torch"]] : []),
    ["Go on, then.", null],
  ];
  const was = p.look_;
  personLook(p, "you");
  talkOpen(p, { start: R.robbed ? "robbed" : R.met ? "b" : H.sore ? "sore" : H.met ? "again" : "a", nodes: {
    a: { say: ["Tove. The Lark's on the other side of this one. You'll be Bett's new pair of hands.", "I was here first. By about a cup of tea."], run: () => (R.met = true), opts: ask },
    again: { say: [H.last === "halves" ? "Halves again? I've still got a sore back from being honest." : "Well, look. The Marrow's legs."], run: () => (R.met = true), opts: ask },
    sore: { say: ["I've sewn a button on this bag. Because of you."], run: () => (R.met = true), opts: ask },
    robbed: { say: ["No.", "Walk on."], next: null },
    b: { say: ["What?", "I'm working. I can hear you while I'm working."].slice(R.deal ? 1 : 0), opts: ask },
    halves: { say: ["Halves. Hm. Bett never said that word to me in twenty years.", "Done. One for me, one for you. I don't count twice, so don't you."], run: () => { R.deal = "halves"; }, opts: ask },
    race: { say: ["Ha! Mind your knees, then."], run: () => { R.deal = "race"; TAIL.W.tove.t = 0; }, next: null },
    sorry: { say: ["... Four would have been sorry. Three is embarrassed.", "It'll do. I'll cut the button off."], run: () => { H.sore = false; }, opts: ask },
    leave: { say: ["Lives? In this?", "Then I've been aft, and there was nothing there. I say that quite well."], run: () => { R.kept = true; (R.leave ||= []).push("prize"); }, opts: ask },
    seen: { say: ["Only what they left. I don't look at the faces. You shouldn't either, the first year."], opts: ask },
    with: { say: ["Me. The Lark, and a cat that thinks it's hers.", "Strip crews cut up what's left. I only take what comes loose. There's a difference. I've explained it to the cat."], opts: ask },
    torch: { say: ["Which? That one? Stand back."], run: () => shut && (sfx("tailHiss", null, 0.8), tailUnlock(shut, "rig")), opts: ask },
  } }, () => personLook(p, was === "you" ? null : was)); // prettier-ignore
}
}
