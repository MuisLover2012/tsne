// ===== cutscenes: the camera, drawing the cast, what goes over the picture, playing and checks =====
// ---- the camera: each cam line is a rig (a way to frame someone) that the camera holds or eases into ----
const EASE = {
  linear: k => k,
  in: k => k * k,
  out: k => 1 - (1 - k) * (1 - k),
  inout: k => k * k * (3 - 2 * k),
  stumble: k => 1 - (1 - k ** 1.6) ** 3, // thrown: a beat to get going, fast, then slowing to a stop
};
// read a camera cue: a shot, a move, a shake
function camCue(sc, c) {
  const w = c.words,
    bad = c.bad,
    rig = w[1];
  if (rig === "shake") {
    const o = optsOf(w.slice(2), bad),
      amt = isNaN(+w[2]) ? 1 : +w[2];
    c.t1 = c.t0 + (o.for ?? 0.5);
    return sc.shakes.push({ t0: c.t0, t1: c.t1, amt });
  }
  const RIGS = ["at", "close", "medium", "wide", "over", "two", "follow", "orbit", "pov"];
  if (!RIGS.includes(rig)) bad(`no camera '${rig}' (cameras: ${RIGS.join(" ")}, and shake)`);
  let i = 2,
    who = [];
  if (rig === "at") {
    const r = posWords(w, 2);
    if (!r) bad("cam at needs a place: cam at X Y look pell");
    who.push(r.p);
    i = r.i;
  } else
    for (let n = rig === "over" || rig === "two" ? 2 : 1; n > 0; n--) {
      if (!sc.actors[w[i]]) bad(`cam ${rig} needs ${rig === "over" || rig === "two" ? "two people" : "someone"} from the cast`);
      who.push(w[i++]);
    }
  const o = optsOf(w.slice(i), bad);
  if (o.ease && !EASE[o.ease]) bad("ease is linear, in, out or inout");
  const q = { t0: c.t0, rig, who, o, ln: c.ln, fa0: who[0] && sc.actors[who[0]] ? actorAt(sc, who[0], c.t0).fa : 0 };
  c.t1 = c.t0 + (o.over || 0);
  sc.cam.push(q);
  sc.cam.sort((p, r) => p.t0 - r.t0);
}
// eye height of someone (lower when they sit or crouch)
const headZ = s =>
  s.z !== undefined
    ? s.z
    : (s.up || 0) +
      NECK_Z +
      0.06 -
      (s.pose.startsWith("sit") || s.pose.startsWith("crouch") || s.mode === "sneak" ? 0.13 : 0) -
      (s.pose.startsWith("perch") ? PERCH_DROP * PS * VS : 0);
// the camera at time t: { x, y, h, a, sl (how far it looks up or down, as a slope), zm }
function camAt(sc, t) {
  let i = -1;
  for (let k = 0; k < sc.cam.length; k++) if (sc.cam[k].t0 <= t) i = k;
  let c = i < 0 ? { x: P.x, y: P.y, h: EYE, a: P.a, sl: 0, zm: 1 } : rigAt(sc, i, t);
  // shakes: a quick deterministic wobble that dies away
  for (const s of sc.shakes)
    if (t >= s.t0 && t < s.t1) {
      const k = (1 - (t - s.t0) / (s.t1 - s.t0)) * s.amt;
      c = {
        ...c,
        a: c.a + Math.sin(t * 53) * 0.012 * k,
        sl: c.sl + Math.sin(t * 41 + 1) * 0.02 * k,
        h: c.h + Math.sin(t * 67 + 2) * 0.006 * k,
      };
    }
  return c;
}
// rig i at time t, eased in from the rig before it over its "over" seconds
function rigAt(sc, i, t) {
  const q = sc.cam[i],
    o = q.o,
    me = rigPose(sc, q, t);
  if (!o.over || i === 0 || t >= q.t0 + o.over) return me;
  const was = rigAt(sc, i - 1, t),
    k = (EASE[o.ease] || EASE.inout)(clamp((t - q.t0) / o.over, 0, 1));
  return {
    x: was.x + (me.x - was.x) * k,
    y: was.y + (me.y - was.y) * k,
    h: was.h + (me.h - was.h) * k,
    a: was.a + angDiff(was.a, me.a) * k,
    sl: was.sl + (me.sl - was.sl) * k,
    zm: was.zm + (me.zm - was.zm) * k,
  };
}
// where one rig puts the camera at time t
function rigPose(sc, q, t) {
  const o = q.o,
    A = q.who[0] && sc.actors[q.who[0]] ? actorAt(sc, q.who[0], t) : null,
    B = q.who[1] ? actorAt(sc, q.who[1], t) : null,
    side = o.left ? -1 : 1,
    head = s => ({ x: s.x, y: s.y, z: headZ(s) });
  let x,
    y,
    h,
    look,
    zm = 1;
  const from = (s, ang, d) => [s.x + Math.cos(ang) * d, s.y + Math.sin(ang) * d];
  if (q.rig === "at") {
    const p = placeOf(sc, q.who[0], t, () => {});
    x = p.x;
    y = p.y;
    h = o.h ?? p.z ?? 0.62;
    if (o.look) {
      const L = placeOf(sc, o.look, t, () => {}),
        s = sc.actors[o.look.name] ? L : null;
      look = { x: L.x, y: L.y, z: s ? headZ(s) - (s.z !== undefined ? 0 : 0.05) : (L.z ?? 0.45) };
    } else {
      const a = o.face ? dirOf(sc, o.face, p, t, () => {}) : 0;
      look = { x: x + Math.cos(a) * 4, y: y + Math.sin(a) * 4, z: h };
    }
  } else if (q.rig === "close" || q.rig === "medium" || q.rig === "wide") {
    // in front of them (as they faced when the shot began), a little to one side
    const D = o.dist ?? { close: 0.95, medium: 1.6, wide: 3 }[q.rig],
      off = { close: 0.35, medium: 0.3, wide: 0.2 }[q.rig] * side;
    [x, y] = from(A, q.fa0 + off, D);
    h = o.h ?? headZ(A) + { close: -0.03, medium: -0.08, wide: 0.2 }[q.rig];
    look = { ...head(A), z: headZ(A) - { close: 0.03, medium: 0.12, wide: 0.3 }[q.rig] };
    zm = { close: 1.25, medium: 1.05, wide: 1 }[q.rig];
  } else if (q.rig === "over") {
    // just behind A's shoulder, looking at B's face
    const ux = B.x - A.x,
      uy = B.y - A.y,
      L = Math.hypot(ux, uy) || 1,
      nx = ux / L,
      ny = uy / L,
      D = o.dist ?? 0.55;
    x = A.x - nx * D - ny * 0.28 * side;
    y = A.y - ny * D + nx * 0.28 * side;
    h = o.h ?? headZ(A) + 0.02;
    look = { ...head(B), z: headZ(B) - 0.04 };
    zm = 1.15;
  } else if (q.rig === "two") {
    // side on to both, far enough back to frame them
    const mx = (A.x + B.x) / 2,
      my = (A.y + B.y) / 2,
      ang = Math.atan2(B.y - A.y, B.x - A.x) + (PI / 2) * side,
      D = o.dist ?? Math.max(1.5, Math.hypot(B.x - A.x, B.y - A.y) * 1.1 + 0.7);
    [x, y] = from({ x: mx, y: my }, ang, D);
    h = o.h ?? 0.6;
    look = { x: mx, y: my, z: 0.55 };
  } else if (q.rig === "follow") {
    const sh = A.z !== undefined; // a ship: further back and above
    [x, y] = from(A, A.fa + PI, o.dist ?? (sh ? 9 : 1.6));
    h = o.h ?? (sh ? A.z + (o.up ?? 2) : 0.85);
    look = { ...head(A), z: sh ? A.z : 0.55 };
  } else if (q.rig === "orbit") {
    const a0 = o.from ? dirOf(sc, o.from, A, q.t0, () => {}) : q.fa0;
    [x, y] = from(A, a0 + (((o.turn ?? 20) * PI) / 180) * (t - q.t0), o.radius ?? 1.8);
    h = o.h ?? (A.z !== undefined ? A.z + (o.up ?? 0) : 0.75); // round a ship: level with it (up N above)
    look = { ...head(A), z: headZ(A) - 0.15 };
  } else if (q.rig === "pov") {
    x = A.x;
    y = A.y;
    h = headZ(A) - 0.05;
    const L = o.look ? placeOf(sc, o.look, t, () => {}) : { x: A.x + Math.cos(A.fa) * 4, y: A.y + Math.sin(A.fa) * 4 },
      s = o.look && sc.actors[o.look.name] ? L : null;
    look = { x: L.x, y: L.y, z: s ? headZ(s) - 0.05 : h };
  }
  // push in: slide toward what it looks at
  if (o.push) {
    const dx = look.x - x,
      dy = look.y - y,
      L = Math.hypot(dx, dy) || 1,
      k = Math.min(o.push * (t - q.t0), Math.max(0, L - 0.5)) / L;
    x += dx * k;
    y += dy * k;
  }
  // hidden behind a closet's louvres (18r): the camera breathes with whoever hides there
  if (o.slats) h += Math.sin(t * 1.6) * 0.004;
  // never inside a wall or a prop (unless hidden in one; over a low prop, a stool, is clear): come in toward the subject
  for (let n = 0; n < 20 && !sc.space && (solid(x, y) || (!o.slats && propHit(x, y, h + 0.05))); n++) {
    x += (look.x - x) * 0.1;
    y += (look.y - y) * 0.1;
  }
  const d = Math.hypot(look.x - x, look.y - y) || 1;
  return { x, y, h, a: Math.atan2(look.y - y, look.x - x), sl: (look.z - h) / d, zm: o.zoom ?? zm, look };
}
// the camera hook for walkCamera (13-view): fill in this frame's camera from the scene
function cutCam(cam) {
  cutDoors(CUT.sc, CUT.t);
  cutStage(CUT.sc, CUT.t); // the room's light, sparks and smoke at this moment (18r)
  const c = camAt(CUT.sc, CUT.t);
  cam.x = c.x;
  cam.y = c.y;
  cam.a = c.a;
  cam.h = c.h;
  cam.zm = c.zm;
  cam.sl = c.sl;
  return 1;
}

// doors stand open while someone in the scene is near them (worked out from the clock, like everything else)
function cutDoors(sc, t) {
  if (sc.space) return;
  const at = sc.order.map(id => actorAt(sc, id, t)).filter(s => s.vis);
  for (const k in DOORS) {
    const d = DOORS[k],
      near = Math.min(9, ...at.map(s => Math.hypot(s.x - d.x - 0.5, s.y - d.y - 0.5)));
    d.open = clamp((1.9 - near) / 0.5, 0, 1);
  }
  stageDoors(sc, t); // doors the script holds shut or forces (18r)
}
// a wall for the scene's people: doors don't count, they open for them
const cutWall = (x, y) => solid(x, y) && MAP[y | 0] && MAP[y | 0][x | 0] !== "D";
// a prop in a scene person's way: a closet (one with a door, 18r) doesn't count, someone can step into it
const cutProp = (x, y) =>
  PROPS.some(p => !p.gone && !PROP_M[p.m + "Door"] && Math.abs(x - p.x) < p.hx + 0.12 && Math.abs(y - p.y) < p.hy + 0.12);

// ---- drawing the cast ----
// the model for a person this frame
function actorModel(a, s) {
  if (s.mv) return bodyPose(a.set, s.ph, true, false, s.mode === "sneak" ? 1 : 0, s.mode === "run" ? "run" : null, s.hold);
  // holding something or someone (18r), stooping to lift it
  if (s.hold || s.stoop > 0.3 || s.lift < 0.6)
    return bodyPose(a.set, 0, false, false, s.stoop > 0.3 || s.lift < 0.6 ? 0.5 : 0, null, s.hold);
  const pose = shownPose(s);
  if (a.set && a.set[pose] && !ARM_POSES[pose]) return { m: a.set[pose], oz: 0 };
  return { m: (a.poses[pose] = a.poses[pose] || voxPerson(a.look, pose)), oz: 0 };
}
// a pose as [legs, arms]: "perch+slump", "sit" and "perch" (legs and their own resting arms), a standing gesture,
// or a pose that moves the legs only (crouch...: arms null, so it doesn't ease)
function poseParts(p) {
  if (p.includes("+")) return p.split("+");
  if (p === "sit" || p === "perch") return [p, p];
  return ["idle", ARM_POSES[p] ? p : null];
}
const armName = p => (p === "idle" ? "down" : p);
// a pose partway from a to b, in thirds (each third is its own model): the name voxPerson understands. Only the arms
// ease, so both must have the same legs (sitting down or getting up just changes)
function blendPose(a, b, k) {
  const [la, A] = poseParts(a),
    [lb, B] = poseParts(b);
  if (k >= 1 || a === b || la !== lb || !A || !B) return b;
  const arms = `${A}~${B}~${k < 0.34 ? 0.33 : 0.67}`;
  return la === "idle" ? arms : `${la}+${arms}`;
}
// the hand movements while talking: a new one about every 0.9 s, easing in, and back to rest at the end of the line
const TALK_MOVES = ["talkA", "talkB", "talkC", "talkD"];
function talkMove(s) {
  const B = 0.9,
    i = Math.floor(s.talk / B),
    f = s.talk - i * B,
    g = j => (j <= 0 || j % 4 === 3 ? "down" : TALK_MOVES[(s.seed + j * 3) % 4]);
  if (s.left < 0.3) return blendPose(g(i), "down", 1 - s.left / 0.3);
  return blendPose(g(i - 1), g(i), f / 0.25);
}
// the pose shown now: easing from the last pose, waving to and fro, or talking with the hands
function shownPose(s) {
  let p = s.pose === "wave" && Math.floor(CUT.t * 5) % 2 ? "wave2" : s.pose;
  if (s.from && s.pt < 0.3) return blendPose(armName(s.from), armName(p), s.pt / 0.3).replace(/^down$/, "idle");
  if (s.talk && p === "idle") return talkMove(s);
  if (s.loop) return loopMove(s);
  return p;
}
// the pose a loop shows now: each step eases in from the one before over a moment (the first from the pose it began in)
function loopMove(s) {
  const L = s.loop,
    n = L.poses.length,
    i = Math.floor(s.lt / L.every),
    f = s.lt - i * L.every;
  return blendPose(i ? L.poses[(i - 1) % n] : L.from, L.poses[i % n], f / Math.min(0.3, L.every * 0.5));
}
// draw everyone in the scene (called from drawBodies in 13-view), leaning a little into a walk
function drawCast() {
  const sc = CUT.sc;
  for (const id of sc.order) {
    const a = sc.actors[id],
      s = actorAt(sc, id, CUT.t);
    if (!s.vis || a.ship) continue;
    if (a.prop) {
      drawVox(a.look, s.x, s.y, s.fa, false, s.z);
      continue;
    }
    if (!voxSeen(s.x, s.y, 0.8)) continue; // out of the picture: not worked out at all
    const b = castBody(sc, id, s, CUT.t);
    if (!s.down) floorShadow(b.x, b.y, 0.2);
    VMARK = 2; // marked as the cast's pixels, for the rim light (18r)
    drawVox(b.m, b.x, b.y, b.fa, false, b.oz, b.lean);
    VMARK = true;
  }
  stageDraw(sc); // closet doors swinging (18r)
}
// how someone in the scene is drawn at time t (s: actorAt then): model, place, facing, lift and lean
function castBody(sc, id, s, t) {
  const a = sc.actors[id];
  if (!a.set && !a.item) a.set = personSet(a.look, true);
  const bp = a.item ? { m: a.look, oz: 0 } : actModel(sc, id, t) || actorModel(a, s); // acted (18t), or the plain frames
  if (bp.place) return bp.place; // a body carried between two: placed whole by its carriers (18t)
  return stageBody(sc, a, s, { m: bp.m, x: s.x, y: s.y, fa: s.fa, oz: bp.oz + (s.up || 0), lean: castLean(s, bp.act) }, t);
}
// how far someone leans this moment, as drawVox's tilt: into a walk, forward in a nod, to their left (or right) in a
// tilt. An acted body (18t) does all that with its spine and neck, and stands upright
function castLean(s, acted) {
  if (acted) return [0, 0];
  const f = (s.mv ? 0.035 * (s.mode === "run" ? 1.6 : 1) : 0) + (s.nod || 0),
    sd = s.tilt || 0,
    c = Math.cos(s.fa),
    sn = Math.sin(s.fa);
  return [c * f + sn * sd, sn * f - c * sd];
}
// where someone's hands are in the world at time t (left, right), from the pose they're drawn in
function castHands(sc, id, t) {
  const B = sc.actors[id],
    s = actorAt(sc, id, t);
  if (!B.set) B.set = personSet(B.look, true);
  const bp = actModel(sc, id, t) || actorModel(B, s),
    m = bp.m,
    L = m.limbs || { arms: [], U: 0 },
    h = L.arms.length >= 2 ? L.arms.slice(-2).map(r => r[2]) : [0, 1].map(() => [11.5, 19, 33 + L.U]),
    b = { m, x: s.x, y: s.y, fa: s.fa, oz: bp.oz + (s.up || 0), lean: castLean(s, bp.act) };
  return h.map(q => {
    const p = planPoint(b, [q[0] - 11.5, q[1] - 11, q[2] - L.U]);
    return { x: p[0], y: p[1], z: p[2] };
  });
}
// people and guards that stay out of the picture while a scene plays: anyone in the cast, plus whoever "hide" names
const cutHides = p =>
  CUT.on && (CUT.sc.hide.people || CUT.sc.hide.all || CUT.sc.order.some(id => CUT.sc.actors[id].person === p.id));
const cutHidesGuards = () => CUT.on && (CUT.sc.hide.guards || CUT.sc.hide.all);

// ---- what goes over the picture: fade, bars, subtitle, title card, the skip hint ----
// a level (0..1) at time t from a list of ramps; starts dark if the first fade is a fade in at the very start
function rampAt(list, t, start) {
  let v = start;
  for (const f of list) {
    if (t < f.t0) break;
    const k = f.d > 0 ? clamp((t - f.t0) / f.d, 0, 1) : 1;
    v = v + (f.to - v) * k;
  }
  return v;
}
// what lies over a cutscene's frame: bars, subtitles, fades and cards
function cutOverlay() {
  const sc = CUT.sc,
    t = CUT.t,
    f0 = sc.fades[0],
    fade = rampAt(sc.fades, t, f0 && f0.t0 === 0 && f0.to === 0 ? 1 : 0),
    b0 = sc.bars[0],
    bars = rampAt(sc.bars, t, b0 && b0.t0 === 0 && b0.to === 0 ? 1 : 0);
  talkBars(bars);
  const fd = $("cutFade").style,
    lastFade = sc.fades.filter(f => f.t0 <= t).pop();
  fd.display = fade > 0.001 ? "block" : "none";
  fd.opacity = fade.toFixed(3);
  fd.background = lastFade && lastFade.white ? "#ece8e1" : "#000";
  const say = sc.says.find(q => t >= q.t0 && t < q.t1);
  put("cutSub", say ? `<b>${sc.actors[say.who].name}</b>${say.text}` : "", 1);
  $("cutSub").style.display = say ? "block" : "none";
  $("cutSub").style.opacity = say ? Math.min(1, (t - say.t0) / 0.15, (say.t1 - t) / 0.15).toFixed(2) : 0;
  const ti = sc.titles.find(q => t >= q.t0 && t < q.t1);
  $("cutTitle").style.display = ti ? "flex" : "none";
  if (ti) {
    put("cutTitle", `<div><h1>${ti.text}</h1>${ti.sub ? `<small>${ti.sub}</small>` : ""}</div>`, 1);
    $("cutTitle").style.opacity = Math.min(1, (t - ti.t0) / 0.6, (ti.t1 - t) / 0.6).toFixed(2);
  }
  $("cutSkip").style.display = CUT.skipT > 0 ? "block" : "none";
}

// build the deck a scene plays on (its walls are needed to place people and check shots); your state is kept
function cutDeck(id) {
  if (!LEVELS[id]) throw new Error("no level called " + id + " (levels: " + Object.keys(LEVELS).join(", ") + ")");
  if (LEVEL.id === id) return;
  const keep = { ...S };
  if (!CUT.home) CUT.home = LEVEL.id;
  useLevel(id);
  resetRoom(0);
  Object.assign(S, keep);
}

// ---- playing ----
// play a scene: the world holds still, the HUD goes, and it ends by itself or when skipped.
// opts: { at: start time, done: called at the end with true if skipped }
function playScene(name, opts = {}) {
  if (CUT.on) {
    CUT.stop = true; // a new scene cuts in: the old one's sequence stops
    cutEnd(true);
  }
  if (TALK.p) endTalk();
  const sc = compileScene(name);
  CUT.sc = sc;
  CUT.t = opts.at || 0;
  CUT.opts = opts;
  CUT.skipT = 0;
  CUT.on = true;
  cutSeek(CUT.t);
  sceneWarm(sc);
  P.vx = P.vy = P.spd = 0;
  mouseDown = rDown = false;
  setPrompt(null);
  document.body.classList.add("cut");
  cutSoundStart();
  emit("cutscene", { name });
}
// build every pose a scene needs now, so nothing stalls mid-scene (also for the life scenes, 18v)
function sceneWarm(sc) {
  for (const id of sc.order) {
    const a = sc.actors[id];
    if (a.ship || a.prop || a.item) continue;
    if (!a.set) a.set = personSet(a.look, !!sc.life); // a life scene's people build their poses as they need them
    if (!sc.life) for (const n of PERSON_POSES) a.set[n]; // a cutscene's: all of them now, so nothing stalls mid-scene
    for (const c of a.cues) if (c.pose && (ARM_POSES[c.pose] || !a.set[c.pose])) actorModel(a, { pose: c.pose });
    actorModel(a, a.init); // (as they first stand: built now, not in the first frame that shows them)
    if (a.cues.some(c => c.pose === "wave")) actorModel(a, { pose: "wave2" });
  }
}
// a frame of a playing scene: the clock runs, sounds and events fire as their time passes
function cutTick(dt) {
  const was = CUT.t;
  CUT.t += dt;
  CUT.skipT = Math.max(0, CUT.skipT - dt);
  for (const f of CUT.sc.fire)
    if (f.t > was && f.t <= CUT.t) {
      if (f.sfx && !SFX[f.sfx])
        snd(f.sfx); // SFX sounds are laid out with the rest of the scene's sound (18o)
      else if (f.emit) emit(f.emit, { scene: CUT.sc.name });
    }
  updLight();
  if (CUT.t >= CUT.sc.dur) cutEnd(false);
}
// jump to time t without playing the sounds on the way (for the tools, and to start part way in)
function cutSeek(t) {
  CUT.t = t;
  GRADE = CUT.sc.grade || 0;
  cutOverlay();
}
// end the scene: you and the market's people stay where the scene left them
function cutEnd(skipped) {
  if (!CUT.on) return;
  const sc = CUT.sc,
    t = sc.dur;
  for (const id of sc.order) {
    const a = sc.actors[id],
      s = actorAt(sc, id, t);
    if (sc.cast[id].src === "you") {
      P.x = s.x;
      P.y = s.y;
      P.a = s.fa;
      P.vx = P.vy = 0;
    } else if (a.person) {
      const p = personById(a.person);
      if (p) Object.assign(p, { x: s.x, y: s.y, fa: s.fa, path: null, mv: false });
    }
  }
  CUT.on = false;
  GRADE = 0;
  stageEnd(); // the deck's own light back, the scene's lights and particles gone (18r)
  cutSoundStop();
  document.body.classList.remove("cut");
  for (const id of ["cutFade", "cutSub", "cutTitle", "cutSkip"]) $(id).style.display = "none";
  talkBars(0);
  mouseDown = rDown = false;
  emit("cutend", { name: sc.name, skipped });
  // a sequence goes on to its next scene (a skip skips just this one); at its end you're put back on your own deck
  if (sc.then && SCENES[sc.then] && !CUT.stop) return playScene(sc.then, { done: CUT.opts && CUT.opts.done });
  if (CUT.home) {
    cutDeck(CUT.home);
    CUT.home = null;
  }
  CUT.stop = false;
  CUT.opts && CUT.opts.done && CUT.opts.done(skipped);
}
// any key while a scene plays: the first press shows the skip hint, a second press within two seconds skips
function cutKey(code) {
  if (!CUT.on) return false;
  if (!["Escape", "Enter", "Space", "KeyE", "KeyP"].includes(code)) return true;
  if (CUT.skipT > 0) cutEnd(true);
  else CUT.skipT = 2;
  return true;
}
// the pad while a scene plays: A, B or Menu, twice, skips
function cutPad() {
  if (pressed(0) || pressed(1) || pressed(9)) cutKey("Enter");
}

// ---- checks, for tools/cutscene.js and smoke: what would look wrong, without watching it ----
// returns a list of warnings (people walking through walls, the camera in a wall, the speaker off screen, lines
// too fast to read, people standing inside each other)
function cutCheck(name, touches, sc0) {
  const sc = sc0 || compileScene(name),
    out = [],
    warn = (ln, m) => out.length < 40 && !out.some(o => o.m === m) && out.push({ ln, m: `line ${ln}: ${m}` });
  for (const id of sc.order)
    for (const c of sc.actors[id].cues)
      if (c.pts && !sc.space && !sc.actors[id].prop)
        for (let i = 1; i < c.pts.length; i++) {
          const p = c.pts[i - 1],
            q = c.pts[i],
            L = Math.hypot(q.x - p.x, q.y - p.y);
          for (let d = 0; d <= L; d += 0.1) {
            const x = p.x + ((q.x - p.x) * d) / (L || 1),
              y = p.y + ((q.y - p.y) * d) / (L || 1);
            if (i === 1 && d < 0.35 && cutProp(p.x, p.y)) continue; // getting up out of a seat
            if (cutWall(x, y) || cutProp(x, y)) {
              warn(c.ln, `${id} walks through a ${cutWall(x, y) ? "wall" : "prop"} near ${x.toFixed(1)} ${y.toFixed(1)}`);
              break;
            }
          }
        }
  for (let t = 0; t <= sc.dur; t += 0.25) {
    const c = camAt(sc, t),
      q = [...sc.cam].reverse().find(r => r.t0 <= t);
    if (!sc.space && solid(c.x, c.y)) warn(q ? q.ln : 0, `the camera is inside a wall at ${t.toFixed(2)} s`);
    const vis = sc.order.filter(id => !sc.actors[id].prop && actorAt(sc, id, t).vis && !actorAt(sc, id, t).down); // not things, nor those lying or carried
    for (let i = 0; i < vis.length; i++)
      for (let j = i + 1; j < vis.length; j++) {
        const a = actorAt(sc, vis[i], t),
          b = actorAt(sc, vis[j], t);
        if (Math.hypot(a.x - b.x, a.y - b.y) < 0.3)
          warn(0, `${vis[i]} and ${vis[j]} stand inside each other at ${t.toFixed(2)} s`);
      }
  }
  for (const s of sc.says) {
    if (s.text.length / (s.t1 - s.t0) > 18) warn(s.ln, `"${s.text.slice(0, 24)}…" is too fast to read; give it more time`);
    const t = (s.t0 + s.t1) / 2,
      c = camAt(sc, t),
      a = actorAt(sc, s.who, t),
      off = Math.abs(angDiff(c.a, Math.atan2(a.y - c.y, a.x - c.x))),
      half = Math.atan(0.66 / c.zm);
    if (s.off) continue; // a voice over a radio: heard, not seen
    cutDoors(sc, t); // the doors as they stand then
    if (!a.vis || off > half * 0.95) warn(s.ln, `${s.who} speaks off screen at ${t.toFixed(2)} s`);
    else if (!sc.space && wallBetween(c.x, c.y, a.x, a.y)) warn(s.ln, `${s.who} speaks behind a wall at ${t.toFixed(2)} s`);
  }
  // touches (18t): a hand that never gets onto what it holds, sits in it, or can't reach (slow: only when asked)
  if (touches)
    for (const w of actCheck(name))
      if (w.bad > 0.35)
        warn(
          0,
          `${w.touch}: off for ${w.bad} s (gap ${w.gap} cm, sunk ${w.deep} cm${w.short ? `, ${w.short} cm out of reach: stand them closer` : ""})`,
        );
  return out;
}
// is there a wall on the straight line between two points
function wallBetween(ax, ay, bx, by) {
  const L = Math.hypot(bx - ax, by - ay);
  for (let d = 0.1; d < L - 0.1; d += 0.1) if (solid(ax + ((bx - ax) * d) / L, ay + ((by - ay) * d) / L)) return true;
  return false;
}
// the scene as a readable list: every cue with its start and end, for checking timing by eye
function cutTimeline(name) {
  const sc = compileScene(name),
    rows = parseScene(SCENES[name].src).cues.map(c => {
      const real = sc.cues.find(q => q.ln === c.ln);
      return `${real.t0.toFixed(2).padStart(6)} ${real.t1 > real.t0 ? "– " + real.t1.toFixed(2).padStart(5) : "       "}  ${c.raw}`;
    });
  return `${sc.name}: "${sc.title}", ${sc.dur.toFixed(1)} s, cast ${sc.order.join(", ")}\n` + rows.join("\n");
}
