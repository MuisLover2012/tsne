// the page side of tools/rig.js: every body in the game measured by one set of rules
const RIG = (() => {
  // how far it may go before it is a fault (metres, degrees)
  const MOST = { gap: 0.012, in: 0.048, hand: 0.03, wrist: 94, elbow: 0.004, bend: 1.06 };
  const CELL = 0.012, PAD = 5, seen = new Map(); // prettier-ignore
  // a part as a solid: for every little cell how deep it lies in the part (+), or how far outside (-), in metres. Hollow parts count as full
  function fieldOf(m) {
    const key = (m.look || m.name + "/" + m.wear + "/" + (m.shape || "")) + "#" + m.list.length;
    if (seen.has(key)) return seen.get(key);
    const lo = [9, 9, 9], hi = [-9, -9, -9]; // prettier-ignore
    for (const b of m.list) for (let i = 0; i < 3; i++) ((lo[i] = Math.min(lo[i], b.a[i], b.b[i])), (hi[i] = Math.max(hi[i], b.a[i], b.b[i])));
    const n = [0, 1, 2].map(i => Math.max(1, Math.ceil((hi[i] - lo[i]) / CELL)) + PAD * 2);
    for (let i = 0; i < 3; i++) lo[i] = (lo[i] + hi[i]) / 2 - (n[i] * CELL) / 2;
    const [nx, ny, nz] = n, N = nx * ny * nz, full = new Uint8Array(N), at = (x, y, z) => (z * ny + y) * nx + x; // prettier-ignore
    for (const b of m.list) {
      const r = [0, 1, 2].map(i => {
        const a = Math.min(b.a[i], b.b[i]), c = Math.max(b.a[i], b.b[i]), s = Math.round((a - lo[i]) / CELL); // prettier-ignore
        return [s, Math.max(s + 1, Math.round((c - lo[i]) / CELL))];
      });
      for (let z = r[2][0]; z < r[2][1]; z++) for (let y = r[1][0]; y < r[1][1]; y++) for (let x = r[0][0]; x < r[0][1]; x++) full[at(x, y, z)] = 1;
    }
    // what the outside can't reach is inside
    const out = new Uint8Array(N), todo = [0], step = [1, -1, nx, -nx, nx * ny, -nx * ny]; // prettier-ignore
    out[0] = 1;
    while (todo.length) {
      const i = todo.pop(), x = i % nx, y = ((i / nx) | 0) % ny, z = (i / (nx * ny)) | 0; // prettier-ignore
      const ok = [x < nx - 1, x > 0, y < ny - 1, y > 0, z < nz - 1, z > 0];
      for (let k = 0; k < 6; k++) if (ok[k] && !out[i + step[k]] && !full[i + step[k]]) ((out[i + step[k]] = 1), todo.push(i + step[k]));
    }
    // steps from the skin, both ways (three passes of a chamfer are near enough)
    const d = new Float32Array(N).fill(99);
    for (let i = 0; i < N; i++) for (let k = 0; k < 6; k++) { const j = i + step[k]; if (j >= 0 && j < N && out[i] !== out[j]) d[i] = 0.5; } // prettier-ignore
    const near = [];
    for (let z = -1; z < 2; z++) for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const o = at(x, y, z); if (o < 0) near.push([o, Math.sqrt(x * x + y * y + z * z)]); } // prettier-ignore
    for (let turn = 0; turn < 2; turn++) {
      for (let i = 0; i < N; i++) for (const [o, w] of near) if (i + o >= 0 && d[i + o] + w < d[i]) d[i] = d[i + o] + w;
      for (let i = N - 1; i >= 0; i--) for (const [o, w] of near) if (i - o < N && d[i - o] + w < d[i]) d[i] = d[i - o] + w;
    }
    for (let i = 0; i < N; i++) d[i] *= out[i] ? -CELL : CELL;
    // points of its skin, thinned
    const pts = [], had = new Set(); // prettier-ignore
    for (const b of m.list)
      for (let i = 0; i < 9; i++) {
        const q = i === 8 ? [0, 1, 2].map(j => (b.a[j] + b.b[j]) / 2) : [0, 1, 2].map(j => ((i >> j) & 1 ? b.a[j] : b.b[j])), k = q.map(v => Math.round(v / 0.02)).join(); // prettier-ignore
        if (!had.has(k)) (had.add(k), pts.push(q));
      }
    let r = 0;
    for (const q of pts) r = Math.max(r, Math.hypot(...q));
    const F = { lo, n, d, pts, r };
    seen.set(key, F);
    return F;
  }
  // how deep a world point is in a part (- is outside; -1 is far)
  function deep(m, w) {
    const F = fieldOf(m), M = m.mat, x = w[0] - M[12], y = w[1] - M[13], z = w[2] - M[14], q = [0, 0, 0]; // prettier-ignore
    for (let i = 0; i < 3; i++) {
      const c = i * 4, l = M[c] * M[c] + M[c + 1] * M[c + 1] + M[c + 2] * M[c + 2]; // prettier-ignore
      q[i] = Math.floor(((x * M[c] + y * M[c + 1] + z * M[c + 2]) / l - F.lo[i]) / CELL);
      if (q[i] < 0 || q[i] >= F.n[i]) return -1;
    }
    return F.d[(q[2] * F.n[1] + q[1]) * F.n[0] + q[0]];
  }
  const W = (m, q) => [0, 1, 2].map(i => m.mat[i] * q[0] + m.mat[4 + i] * q[1] + m.mat[8 + i] * q[2] + m.mat[12 + i]);
  const far = (a, b) => Math.hypot(a.mat[12] - b.mat[12], a.mat[13] - b.mat[13], a.mat[14] - b.mat[14]);
  // the deepest that one part lies in another (- is the gap between them), and where
  function between(a, b) {
    let best = -1, at = null; // prettier-ignore
    if (far(a, b) > fieldOf(a).r + fieldOf(b).r + 0.05) return { d: -1, at: W(a, [0, 0, 0]) };
    for (const q of fieldOf(a).pts) { const w = W(a, q), d = deep(b, w); if (d > best) ((best = d), (at = w)); } // prettier-ignore
    return { d: best, at: at || W(a, [0, 0, 0]) };
  }
  // what must hang together, and what must stay apart, by the names of the parts
  const JOINED = [["head", "nape|chest"], ["nape", "chest"], ["chest", "pelvis"], ["upperarm1", "chest"], ["upperarm-1", "chest"], ["forearm1", "upperarm1"], ["forearm-1", "upperarm-1"], ["hand1", "forearm1"], ["hand-1", "forearm-1"], ["thigh1", "pelvis"], ["thigh-1", "pelvis"], ["shin1", "thigh1"], ["shin-1", "thigh-1"], ["foot1", "shin1"], ["foot-1", "shin-1"]]; // prettier-ignore
  const APART = [["hand", "chest|pelvis|head|thigh|upperarm|shin"], ["forearm", "chest|pelvis|head|thigh|shin"], ["shin1", "shin-1|thigh-1|foot-1"], ["shin-1", "thigh1|foot1"], ["thigh1", "thigh-1"], ["foot1", "foot-1"], ["head", "chest"]]; // prettier-ignore
  const worst = {};
  let shots = true, where = "", now = 0; // prettier-ignore
  // keep the worst of each kind of fault, with a picture taken from the clearest side
  function note(who, what, v, at, most, unit = "cm") {
    const key = who + " | " + what, w = worst[key]; // prettier-ignore
    if (w) w.n++;
    if (w && v <= w.v * (w.pic ? 1.35 : 1)) return ((w.v = Math.max(v, w.v)), undefined);
    worst[key] = { v, t: +now.toFixed(1), n: w ? w.n : 1, unit, most, pic: shots && at ? picture(at, who) : null, at };
  }
  function picture(at, who) {
    const c = document.createElement("canvas"), p = PEOPLE.find(q => q.id === who.split("/").pop()), base = p ? p.pos : [at[0], 0, at[2]]; // prettier-ignore
    c.width = 480;
    c.height = 270;
    let dir = Math.atan2(at[2] - base[2], at[0] - base[0]), best = null; // prettier-ignore
    if (p && Math.hypot(at[2] - base[2], at[0] - base[0]) < 0.05) dir = p.yaw;
    for (const a of [0.5, -0.5, 1.2, -1.2, 2.2, -2.2, 3.1]) {
      const y = dir + a, o = [at[0], at[1] + 0.05, at[2]], d = [Math.cos(y) * 0.97, 0.24, Math.sin(y) * 0.97], l = useRay(o, d, 1.15); // prettier-ignore
      if (!best || l > best.l + 0.1) best = { l, d };
    }
    const l = Math.max(0.35, Math.min(1.1, best.l - 0.08)), eye = at.map((v, i) => v + best.d[i] * l), dy = at[1] - eye[1]; // prettier-ignore
    drawFrame({ eye, yaw: Math.atan2(-best.d[2], -best.d[0]), pitch: Math.asin(dy / l), roll: 0, fov: 0.95, fade: 1 }, (time += 1));
    c.getContext("2d").drawImage(cv, 0, 0, 480, 270);
    return c;
  }
  // one body by all the rules. parts: { name: mover }
  function body(who, parts, o = {}) {
    const names = Object.keys(parts), like = s => names.filter(n => new RegExp("^(" + s + ")").test(n)); // prettier-ignore
    for (const [a, b] of JOINED) {
      if (!parts[a] || !like(b).length) continue;
      const best = like(b.split("|").find(s => like(s).length)).filter(n => n === b.split("|").find(s => like(s).length)).map(n => { const u = between(parts[a], parts[n]), v = between(parts[n], parts[a]); return u.d > v.d ? u : v; }).sort((x, y) => y.d - x.d)[0]; // prettier-ignore
      if (best && -best.d > MOST.gap) note(who, `gap ${a} and ${b}`, -best.d * 100, best.at, MOST.gap * 100);
    }
    for (const [a, b] of APART) for (const n of like(a)) for (const m of like(b)) {
      if (n === m || (n.startsWith("hand") && m === n.replace("hand", "upperarm") && false)) continue; // prettier-ignore
      const u = between(parts[n], parts[m]);
      if (m.startsWith("upperarm") && u.d < 0.06) continue; // (arms crossed: a hand is tucked in)
      if (u.d > (n === "head" || n === "thigh1" ? 0.075 : MOST.in)) note(who, `${n} in own ${m}`, u.d * 100, u.at, MOST.in * 100);
    }
    // the room
    for (const n of names) {
      const m = parts[n], c = W(m, [0, 0, 0]); // prettier-ignore
      if (o.room === false) break;
      const near = solidNear(c[0], c[2], 0.7).filter(s => s[1] < c[1] + 0.7 && s[4] > c[1] - 0.7);
      if (near.length)
        for (const q of fieldOf(m).pts) {
          const w = W(m, q);
          for (const s of near) {
            const d = Math.min(w[0] - s[0], s[3] - w[0], w[1] - s[1], s[4] - w[1], w[2] - s[2], s[5] - w[2]);
            if (d > MOST.in) note(who, `${n} in a solid of the room`, d * 100, w, MOST.in * 100);
          }
        }
    }
  }
  // the parts of one of the people that show
  function partsOf(p) {
    const o = {};
    for (const m of p.movers) if (!m.hidden && m.list.length && !/eyes|iris|mouth|skirt|cloak/.test(m.part)) o[m.part.replace(/(hand-?1)\.\d/, "$1")] = m;
    return o;
  }
  // (PEOPLE also holds things that only stand in the way of others, and bodies still being made)
  const whole = p => !p.hidden && !!p.movers && !!p.parts && !!p.parts.foot && !!p.arms;
  const bend = (a, b) => (Math.acos(clamp(vdot(a, b), -1, 1)) * 180) / Math.PI;
  function person(p) {
    const parts = partsOf(p);
    body(p.id, parts);
    p.arms.forEach(a => {
      const n = a.side > 0 ? "L" : "R", b = bend(a.fore.y, a.frame.y); // prettier-ignore
      if (b > MOST.wrist) note(p.id, `wrist ${n} bent`, b, a.wr, MOST.wrist, "deg");
      if (a.t >= 1 && a.err > MOST.hand) note(p.id, `hand ${n} off what it holds (${a.kind})`, a.err * 100, a.touch, MOST.hand * 100);
    });
    p.feet.forEach(f => {
      if (f.swing > 0 || p.sit > 0.01 || p.moving > 0.1) return;
      const off = f.ankle[1] - BONE.ankle * p.k - f.gy;
      if (off > 0.05 && Math.abs(f.heel) < 0.1) note(p.id, `foot ${f.side > 0 ? "L" : "R"} above the floor`, off * 100, f.ankle, 5);
    });
    for (const f of p.feet) if (f.ankle[1] > f.hip[1] + 0.1) note(p.id, "a leg up in the air", (f.ankle[1] - f.hip[1]) * 100, f.knee, 10);
    const N = bend(p.neck.y, p.chest.y);
    if (N > 62) note(p.id, "neck bent", N, p.head(), 62, "deg");
    for (const q of PEOPLE) {
      if (!whole(q) || q.id <= p.id || Math.hypot(q.pos[0] - p.pos[0], q.pos[2] - p.pos[2]) > 1.1) continue;
      const Q = partsOf(q);
      for (const a in parts) for (const b in Q) { const u = between(parts[a], Q[b]); if (u.d > MOST.in) note(p.id, `${a} in ${q.id}'s ${b}`, u.d * 100, u.at, MOST.in * 100); } // prettier-ignore
    }
  }
  // nothing jumps: a hand, a foot or a head that goes further in one frame than a body can (and the body itself did not)
  const last = new Map();
  function jumps() {
    for (const p of PEOPLE) {
      if (!whole(p)) continue;
      const spots = [p.arms[0].wr, p.arms[1].wr, p.feet[0].ankle, p.feet[1].ankle, p.neck.p, p.arms[0].el, p.arms[1].el], old = last.get(p); // prettier-ignore
      if (old && Math.hypot(p.pos[0] - old[21], p.pos[2] - old[22]) < 0.1 && old[23] === p.base)
        for (let i = 0; i < 7; i++) { const d = Math.hypot(spots[i][0] - old[i * 3], spots[i][1] - old[i * 3 + 1], spots[i][2] - old[i * 3 + 2]); if (d > (i < 2 ? 0.28 : 0.2)) note(p.id, `${["left hand", "right hand", "left foot", "right foot", "head", "left elbow", "right elbow"][i]} jumps`, d * 100, spots[i], 10); } // prettier-ignore
      last.set(p, [...spots.flatMap(v => [v[0], v[1], v[2]]), p.pos[0], p.pos[2], p.base]);
    }
  }
  // everybody of a place for some seconds, looked at `rate` times a second
  function place(id, secs = 12, rate = 2) {
    const talks = id.startsWith("talk:"); // (with everybody of the place in turn: you before them, and what they do as they speak)
    where = id;
    PLAYTEST.hold();
    id.startsWith("grand:") ? grandTry(id.slice(6)) : placeStart(id.replace("talk:", ""));
    PLAYING = true;
    HUD.menu = null;
    now = 0;
    if (talks) {
      const T = { start: "a", nodes: { a: { say: ["One line, and a longer one after it, to have something to do with the hands."], opts: [["Yes", "b"], ["No", "b"]] }, b: { say: ["Good. That was all of it."] } } };
      run(0.5);
      for (const p of PEOPLE.filter(whole)) {
        const y = p.yaw, x = p.pos[0] + Math.cos(y) * 1.1, z = p.pos[2] + Math.sin(y) * 1.1; // prettier-ignore
        if (TALK.on) ((TALK.done = null), talkShut());
        bodyPlace(x, z, y + Math.PI);
        BODY.y = p.base;
        talkOpen(p, T);
        for (let i = 0; i < 150; i++) {
          tick(1 / 60);
          if (i === 90) talkPick(0);
          now = i / 60;
          if (i > 1) jumps();
          if (i % 20 === 10 && whole(p)) person(p);
        }
      }
      if (TALK.on) ((TALK.done = null), talkShut());
      return PEOPLE.filter(whole).length;
    }
    const every = Math.round(60 / rate);
    for (let i = 0; i < secs * 60; i++) {
      tick(1 / 60);
      now = i / 60;
      if (i > 30) jumps();
      if (i > 30 && i % every === 0) for (const p of PEOPLE) if (whole(p)) person(p);
    }
    return PEOPLE.filter(whole).length;
  }
  // ---- you ----
  // your own parts as they are this frame, by the names a person's have (left is 1 there)
  function yours() {
    const o = {}, put = (n, l) => { const m = l && l.find(m => !m.hidden && m.list.length); m && (o[n] = m); }; // prettier-ignore
    put("head", SELF.parts.skull);
    for (const n of ["nape", "chest"]) put(n, SELF.parts[n]);
    put("pelvis", SELF.parts.hips);
    for (const s of [-1, 1]) {
      for (const n of ["thigh", "shin", "foot"]) put(n + -s, SELF.parts[n + s]);
      put("upperarm" + -s, SELF.parts["arm" + s]);
      const h = HANDS.arms[s];
      for (const [n, m] of [["forearm" + -s, h.parts["fore:" + HANDS.wear]], ["hand" + -s, h.parts[h.shape]]]) {
        if (!m || m.hidden || !m.list.length) continue;
        // (they are drawn as seen from your eye: here is where they are in the room)
        const w = { list: m.list, name: m.name, wear: m.wear, shape: m.shape, mat: new Float32Array(16) }, F = m.frame; // prettier-ignore
        for (let i = 0; i < 3; i++) ((w.mat[i] = F.x[i]), (w.mat[4 + i] = F.y[i]), (w.mat[8 + i] = F.z[i]), (w.mat[12 + i] = F.p[i]));
        o[n] = w;
      }
    }
    return o;
  }
  // you as you see yourself (and mirrors do), then you from outside
  function you(what) {
    if (SET.third) return void (VIEW.live && VIEW.p && !VIEW.p.hidden && person(VIEW.p));
    const at = "you, " + what, keep = shots; // prettier-ignore
    shots = false;
    body(at, yours(), { arms: false });
    for (const s of [-1, 1]) {
      const h = HANDS.arms[s], n = s > 0 ? "R" : "L", b = bend(h.frames.fore.x, h.last.f.x); // prettier-ignore
      if (b > MOST.wrist) note(at, `wrist ${n} bent`, b, h.last.f.p, MOST.wrist, "deg");
      if (h.goal && h.k >= 1 && h.short > MOST.hand) note(at, `hand ${n} off what it holds`, h.short * 100, h.last.f.p, MOST.hand * 100);
    }
    shots = keep;
  }
  // everything you do with your body, from inside and from outside. Each: [place, name, what is pressed, looking up or down, seconds, first]
  const DO = [
    ["berth-row", "standing", "", 0, 1.5], ["berth-row", "looking down", "", -1.2, 1.5], ["berth-row", "looking up", "", 1, 1.5], ["berth-row", "walking", "KeyW", -0.5, 2], ["berth-row", "backwards", "KeyS", -0.5, 1.5], ["berth-row", "sideways", "KeyA", -0.5, 1.2],
    ["berth-row", "running", "KeyW ShiftLeft", -0.4, 2], ["berth-row", "low", "KeyC", -0.6, 1.5], ["berth-row", "low and walking", "KeyC KeyW", -0.6, 2], ["arena", "with a gun", "", -0.2, 2], ["arena", "walking with a gun", "KeyW", -0.4, 1.5], ["arena", "low with a gun", "KeyC", -0.4, 1.5],
    ["ship", "at the helm", "", -0.3, 3, "helm"], ["bar", "at the card table", "", -0.5, 3, "Sit"], ["gather", "at her table", "", -0.4, 4, "Sit"], ["outside", "in the suit", "", -0.6, 3], ["adrift", "strapped in", "", -0.5, 3],
  ]; // prettier-ignore
  function own(from) {
    where = "you";
    let had = ""; // prettier-ignore
    for (const [pl, name, keys, pitch, secs, first] of DO.slice(from[0], from[1])) {
      for (const out of [false, true]) {
        if (pl !== had || first) (PLAYTEST.hold(), placeStart(pl), (PLAYING = true), (HUD.menu = null), run(0.5));
        had = first ? "" : pl;
        if (first) {
          let u;
          for (let n = 0; n < 12 && !u; n++) (n && run(0.5), (u = PLACE.uses.find(u => new RegExp(first, "i").test(String(val(u.say) || ""))))); // (a table may have to be laid first)
          u ? (u.go || u.use || u.act)() : note(name, "nothing to sit on", 99, null, 1);
        }
        SET.third = out;
        PLAYTEST.hold(keys);
        BODY.pitch = pitch;
        now = 0;
        for (let i = 0; i < secs * 60; i++) {
          tick(1 / 60);
          now = i / 60;
          if (first && TALK.on) break;
          time += 1 / 60;
          const c = bodyCam(1);
          (useLook(c), handsPlace(c), selfPlace(c));
          if (out) viewPlace(c);
          if (i % 8 === 0) you(name, c);
        }
        PLAYTEST.hold();
        SET.third = false;
        outside(name);
      }
    }
    return 1;
  }
  // ---- you on every kind of stairs, down and up, at a walk, running and low, from inside and from outside. Each: [place, name, the way down, y at its top] ----
  const STAIRS = () => [
    ["well", "the wide stairs of the Well", [[45, 1.7], [37, 1.7]], 6.6], ["well", "the round stair", STAIRDOWN.slice(1), 0], ["arena", "the arena's stairs", [[4.6, 0.9], [0.9, 0.9]], 2.4],
    ["raid", "the raid's stairs", [[10.35, 16.2], [10.35, 19.9]], 2.8], ["gather", "the stairs of the great hall", [[24, 10.2], [24, 19]], 5],
  ]; // prettier-ignore
  // one flight: nothing of you may jump from frame to frame, and a foot that stands is on its step and stays there
  function flight(name, way, y, keys, out) {
    const at = `you ${out ? "from outside, " : ""}${name}`, was = {}, feet = () => (out ? VIEW.p.feet : SELF.feet), up = f => (out ? f.swing > 0 : f.on !== 0); // prettier-ignore
    const leap = (what, v, most) => { if (was[what] !== undefined && Math.abs(v - was[what]) > most) note(at, what, Math.abs(v - was[what]) * 100, null, most * 100); was[what] = v; }; // prettier-ignore
    PLAYTEST.hold();
    SET.third = out;
    bodyPlace(way[0][0], way[0][1], Math.atan2(way[1][1] - way[0][1], way[1][0] - way[0][0]), y);
    SELF.lost = true;
    BODY.pitch = out ? -0.2 : -0.9;
    for (let i = 0, n = 1, still = 0, back = 40; i < 1200 && still < 30; i++) {
      now = i / 60;
      if (n < way.length) {
        const x = way[n][0] - BODY.x, z = way[n][1] - BODY.z; // prettier-ignore
        if (Math.hypot(x, z) < 0.35) { n++; continue; } // prettier-ignore
        BODY.yaw += turnTo(BODY.yaw, Math.atan2(z, x)) * 0.25;
        PLAYTEST.hold("KeyW " + keys);
      } else (PLAYTEST.hold(), still++);
      if (i === 1199) note(at, "does not get to the end", 99, null, 1);
      tick(1 / 60);
      time += 1 / 60;
      const c = bodyCam(1);
      (useLook(c), handsPlace(c), selfPlace(c));
      if (out) viewPlace(c);
      if ((out && (VIEW.p.hidden || !VIEW.live)) || c.eye[1] < BODY.see.base + 0.8) back = Math.max(back, i + 15);
      if (i < back) { for (const k in was) delete was[k]; continue; } // (setting off, just back out of your own eyes, or a guard of the store has you on the floor)
      leap("eyes jump", c.eye[1], 0.12);
      leap("hips jump", out ? VIEW.p.hipY : SELF.now.H[1], 0.13);
      if (out && i > 75) leap("the camera jumps", VIEW.cam.eye[1], 0.25);
      feet().forEach((f, j) => {
        const n = (j ? "right" : "left") + " foot";
        leap(n + " jumps", f.ankle[1], 0.42);
        if (up(f)) return void delete was[n + " leaves its step"];
        leap(n + " leaves its step", f.gy, 0.03);
        treadsNow();
        const off = Math.abs(treadUnder(f.x, f.z, f.gy + 0.06) - f.gy);
        if (off > 0.05 && off < TREAD.drop) note(at, n + " is not on a step", off * 100, null, 5);
        if (!out && f.short > 0.15) note(at, n + " hangs over its step", f.short * 100, null, 15);
      });
      if (i % 10 === 0) you(name, c);
    }
    PLAYTEST.hold();
    SET.third = false;
    outside(name);
  }
  // what was found on you from outside, by the name of what you were doing
  function outside(name) {
    for (const k in worst) if (VIEW.p && k.startsWith(VIEW.p.id + " |")) ((worst["you from outside, " + name + k.slice(VIEW.p.id.length)] = worst[k]), delete worst[k]);
  }
  function stairs(which) {
    where = "you";
    const [pl, name, down, y] = STAIRS()[which];
    placeStart(pl);
    PLAYING = true;
    HUD.menu = null;
    if (typeof FOES === "object") { FOES.noWaves = true; for (const f of FOES.list) foeAway(f); } // prettier-ignore
    run(0.5);
    const law = [heistAlarm, lawFade, lawStop];
    heistAlarm = lawFade = lawStop = () => {}; // (nobody takes you to the cell for being in the store)
    for (const out of [false, true])
      for (const keys of ["", "ShiftLeft", "KeyC"]) {
        const how = keys === "KeyC" ? ", low" : keys ? ", running" : ""; // prettier-ignore
        flight(name + ", down" + how, down, y, keys, out);
        flight(name + ", up" + how, [...down].reverse(), PLACE.ground ? PLACE.ground(...down[down.length - 1]) : 0, keys, out);
      }
    [heistAlarm, lawFade, lawStop] = law;
    return 1;
  }
  const run = s => { for (let i = 0; i < s * 60; i++) tick(1 / 60); }; // prettier-ignore
  // what was found since last time, worst first, the pictures on one sheet
  function told() {
    const rows = Object.entries(worst).filter(r => r[1].n > 1 || r[1].v > r[1].most * 2).sort((a, b) => b[1].v / b[1].most - a[1].v / a[1].most), pics = rows.filter(r => r[1].pic).slice(0, 40), out = document.createElement("canvas"), cols = 5; // prettier-ignore
    out.width = cols * 480;
    out.height = Math.max(1, Math.ceil(pics.length / cols)) * 270;
    const g = out.getContext("2d");
    g.font = "bold 15px monospace";
    pics.forEach(([k, w], i) => {
      const x = (i % cols) * 480, y = Math.floor(i / cols) * 270; // prettier-ignore
      g.drawImage(w.pic, x, y);
      g.fillStyle = "#000a";
      g.fillRect(x, y, 480, 20);
      g.fillStyle = "#fff";
      g.fillText(`${where} ${k} ${w.v.toFixed(1)}`, x + 4, y + 15);
    });
    for (const k in worst) delete worst[k];
    return { rows: rows.map(([k, w]) => `${k}: ${w.v.toFixed(1)} ${w.unit} at ${w.t} s, ${w.n}x`), pic: pics.length ? out.toDataURL("image/jpeg", 0.85) : "" };
  }
  return { own, stairs, yours, DO, MOST, fieldOf, deep, between, body, person, place, told, note, worst, partsOf, shots: v => (shots = v), at: s => (now = s), in: s => (where = s) };
})();
