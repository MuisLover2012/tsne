// the page side of tools/fightlook.js: the same fight every time (seeded), looked at from outside or from your eyes, and measured
const FL = (() => {
  const T = PLAYTEST;
  // one stream of chance for everything, so that a fight can be played again
  function seed(s) {
    let a = s >>> 0;
    Math.random = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const B = { turn: 0, side: 1, next: 0, t: 0 };
  function begin(who, s, safe = 1) {
    seed(s);
    T.hold();
    GUN.firing = false;
    window.saveWrite = () => {};
    PLAYING = true;
    TRY_WHO[0][1] = Array.isArray(who) ? who : null;
    const n = Array.isArray(who) ? 0 : TRY_WHO.findIndex(w => w[0] === who);
    Object.assign(TRY, { who: n, mood: 0, safe, skills: 0 });
    time = 100;
    rest = 0;
    tryBegin();
    FOES.noWaves = true;
    Object.assign(B, { turn: 0, side: 1, next: 0, t: 0 });
    T.step(0.1);
    GUN.have = Object.keys(GUNS);
    HUD.menu = null;
    document.getElementById("start").hidden = true;
  }
  // somebody plays: strafes, comes nearer, shoots, dodges (the bot of fight.js, smaller)
  function play(how = "fight", gun = "tack") {
    if (how === "watch") return;
    let best = null, bd = 1e9; // prettier-ignore
    for (const f of FOES.list) {
      if (f.dead || f.off) continue;
      const d = len2(f.p.x - BODY.x, f.p.z - BODY.z) + (f.see ? 0 : 12);
      if (d < bd) ((bd = d), (best = f));
    }
    if (!best) return void T.hold();
    const p = best.p, x = p.x - BODY.x, z = p.z - BODY.z, d = len2(x, z), t = (B.t += 1 / 60); // prettier-ignore
    const wx = Math.sin(t * 2.3) * 0.05 + Math.sin(t * 5.1 + 1) * 0.035, wy = Math.sin(t * 1.9 + 2) * 0.03 + Math.sin(t * 4.3) * 0.02; // prettier-ignore
    const yaw = Math.atan2(z, x);
    BODY.yaw += clamp(turnTo(BODY.yaw, yaw + wx), -0.1, 0.1);
    BODY.pitch += clamp(Math.atan2(p.pelvis.p[1] + 0.32 - (BODY.y + 1.62 - 0.64 * BODY.low), d) + wy - BODY.pitch, -0.1, 0.1);
    const on = Math.abs(turnTo(BODY.yaw, yaw)) < 0.09 && best.see;
    if (GUNS[gun].auto) GUN.firing = on;
    else if (on && GUN.rest <= 0 && Math.random() < (how === "slow" ? 0.028 : 0.12)) (fightMouse(0, true), fightMouse(0, false));
    if ((B.turn -= 1 / 60) < 0) ((B.turn = 0.7 + Math.random()), (B.side = Math.random() < 0.5 ? -1 : 1));
    const keys = [B.side > 0 ? "KeyD" : "KeyA"], pit = (x, z) => x > 11.4 && x < 14.8 && z > 4.1, c = Math.cos(BODY.yaw), q = Math.sin(BODY.yaw); // prettier-ignore
    if (d < 4.5) keys.push("KeyS");
    else if (!best.see || d > 9) keys.push("KeyW");
    if (pit(BODY.x - q * B.side * 1.9, BODY.z + c * B.side * 1.9)) ((B.side = -B.side), (keys[0] = B.side > 0 ? "KeyD" : "KeyA"));
    if (keys[1] === "KeyW" && pit(BODY.x + c * 1.6, BODY.z + q * 1.6)) keys.pop();
    T.hold(keys.join(" "));
    B.next -= 1 / 60;
    if (how !== "slow" && B.next < 0 && dangerSoon(0.36, 0.2)) (inputRead(), moveDodge() && (B.next = 0.12));
  }
  // ---- numbers ----
  const inBox = (x, y, z, r = 0) => {
    const L = stillAt(x, z);
    if (L) for (const s of L) if (x > s[0] - r && x < s[3] + r && z > s[2] - r && z < s[5] + r && y > s[1] && y < s[4]) return s;
    return null;
  };
  const ang = (a, b) => Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));
  function measure({ who, s = 1, secs = 25, how = "fight", immortal = true }) {
    begin(who, s);
    const M = new Map(), HEAD = new Map(), per = {}, new0 = () => ({ n: 0, go: 0, flips: 0, quick: 0, stops: 0, acc: [], yaw: [], yacc: [], body: [], pos: [], gun: [], hand: [], off: 0, offMax: 0, inside: 0, tipIn: 0, foe: 0, you: 0, back: 0, blind: 0, att: 0, wallwalk: 0, pose: [], froze: 0 }); // prettier-ignore
    for (let i = 0; i < secs * 60; i++) {
      play(how);
      const still = IMPACT.stop > 0;
      T.step(1 / 60);
      FIGHT.hp = 5;
      if (still || IMPACT.stop > 0) {
        // (the world stands still for a blink: not a jump of theirs)
        M.clear();
        for (const f of FOES.list) if (!f.off && !f.dead && !f.K.fly) (per[f.kind] ||= new0()).froze++;
        continue;
      }
      for (const f of FOES.list) {
        if (f.off || f.dead || f.K.fly) {
          M.delete(f);
          continue;
        }
        if (immortal) f.hp = Math.max(f.hp, f.K.hp * 0.7);
        const p = f.p, R = (per[f.kind] ||= new0()), o = M.get(f), C = f.W; // prettier-ignore
        const now = { x: p.x, z: p.z, vx: f.vx, vz: f.vz, yaw: p.yaw, P: [...p.pelvis.p], N: [...p.neck.p], W: [...C.p], X: [...C.x], H: [[...p.arms[0].wr], [...p.arms[1].wr]], st: f.state, kick: !!(f.kickX || f.kickZ) || f.state === "stagger" || !!f.sprung }; // prettier-ignore
        R.n++;
        const v = len2(f.vx, f.vz);
        if (v > 0.5) R.go++;
        for (const a of p.arms) if (a.kind === "world") ((R.off += a.err > 0.02), (R.offMax = Math.max(R.offMax, a.err)));
        if (inBox(p.x, 1, p.z, 0.12) || inBox(p.neck.p[0], p.neck.p[1], p.neck.p[2], 0.05)) R.inside++;
        const tip = [0, 1, 2].map(k => C.p[k] + C.x[k] * (f.tool.reach || 0.4));
        if (inBox(...tip) || inBox(...[0, 1, 2].map(k => (tip[k] + C.p[k]) / 2))) R.tipIn++;
        for (const g of FOES.list) if (g !== f && !g.dead && !g.off && !g.K.fly && len2(g.p.x - p.x, g.p.z - p.z) < 0.5) R.foe++;
        if (len2(BODY.x - p.x, BODY.z - p.z) < 0.5) R.you++;
        if (v > 0.5 && (f.vx * Math.cos(p.yaw) + f.vz * Math.sin(p.yaw)) / v < -0.3) R.back++;
        if (f.K.gun && (f.state === "attack" || f.hip)) {
          R.att++;
          vset(LOOK_O, ...C.p), vset(LOOK_D, ...C.x); // prettier-ignore
          if (stillRay(LOOK_O, LOOK_D, 2.2) < 2.1) R.blind++;
        }
        if (o) {
          const h = 60;
          if (!now.kick && !o.kick) {
            R.acc.push(len2(f.vx - o.vx, f.vz - o.vz) * h);
            const w = turnTo(o.yaw, p.yaw) * h;
            R.yaw.push(Math.abs(w));
            now.w = w;
            if (o.w !== undefined) R.yacc.push(Math.abs(w - o.w) * h);
            R.pos.push(len2(p.x - o.x, p.z - o.z) * 100);
            // what is not explained by where it was going: the second difference, cm
            const J = (k, a, b) => ((now["d" + k] = [0, 1, 2].map(j => a[j] - b[j])), o["d" + k] ? len3(...[0, 1, 2].map(j => now["d" + k][j] - o["d" + k][j])) * 100 : 0); // prettier-ignore
            R.body.push(Math.max(J("P", now.P, o.P), J("N", now.N, o.N)));
            R.gun.push(J("W", now.W, o.W));
            R.pose.push((ang(now.X, o.X) * 180) / Math.PI);
            R.hand.push(Math.max(J("h", now.H[0], o.H[0]), J("H", now.H[1], o.H[1])));
          }
          // a new heading: more than 60 degrees off the last one
          const q = HEAD.get(f) || HEAD.set(f, {}).get(f);
          q.t = (q.t || 0) + 1;
          if (v > 0.5) {
            const a = Math.atan2(f.vz, f.vx);
            if (q.ref === undefined) ((q.ref = a), (q.t = 0));
            else if (Math.abs(turnTo(q.ref, a)) > 1.05) (now.kick || ((R.flips += 1), q.t < 42 && R.quick++), (q.ref = a), (q.t = 0));
          }
          if (len2(o.vx, o.vz) > 0.4 && v <= 0.4 && !now.kick) R.stops++;
        }
        M.set(f, now);
      }
    }
    return per;
  }
  const at = (L, q) => (L.length ? L.sort((a, b) => a - b)[Math.min(L.length - 1, Math.floor(L.length * q))] : 0);
  // the lists of many runs put together, in words
  function sum(runs) {
    const all = {};
    for (const per of runs)
      for (const k in per) {
        const A = (all[k] ||= {});
        for (const q in per[k]) A[q] = Array.isArray(per[k][q]) ? (A[q] || []).concat(per[k][q]) : q === "offMax" ? Math.max(A[q] || 0, per[k][q]) : (A[q] || 0) + per[k][q];
      }
    const out = {}, f1 = v => +v.toFixed(2); // prettier-ignore
    for (const k in all) {
      const A = all[k], s = A.n / 60, pc = v => +((v / A.n) * 100).toFixed(2); // prettier-ignore
      out[k] = {
        secs: Math.round(s), "frozen%": pc(A.froze), "moving%": pc(A.go), "turns/s": f1(A.flips / s), "quick/s": f1(A.quick / s), "stops/s": f1(A.stops / s),
        "acc99,max": [f1(at(A.acc, 0.99)), f1(at(A.acc, 1))], "yaw99,max": [f1(at(A.yaw, 0.99)), f1(at(A.yaw, 1))], "yawacc99,max": [f1(at(A.yacc, 0.99)), f1(at(A.yacc, 1))],
        "body cm 99,max": [f1(at(A.body, 0.99)), f1(at(A.body, 1))], "gun cm": [f1(at(A.gun, 0.99)), f1(at(A.gun, 1))], "gun deg": [f1(at(A.pose, 0.99)), f1(at(A.pose, 1))], "hand cm": [f1(at(A.hand, 0.99)), f1(at(A.hand, 1))],
        "handoff%": pc(A.off / 2), "handoff max cm": f1(A.offMax * 100), "inside%": pc(A.inside), "gun in wall%": pc(A.tipIn), "in each other%": pc(A.foe), "in you%": pc(A.you), "backwards%": pc(A.back), "aim at wall%": +((A.blind / Math.max(1, A.att)) * 100).toFixed(1),
      }; // prettier-ignore
    }
    return out;
  }
  // ---- pictures ----
  const cam = (eye, at, fov = 0.8) => {
    const d = [at[0] - eye[0], at[1] - eye[1], at[2] - eye[2]];
    return { eye, yaw: Math.atan2(d[2], d[0]), pitch: Math.atan2(d[1], Math.hypot(d[0], d[2])), roll: 0, fov, fade: 1 };
  };
  const paper = (cols, rows, w, h) => {
    const c = document.createElement("canvas"), g = (c.width = cols * w, c.height = rows * h, c.getContext("2d")); // prettier-ignore
    let n = 0;
    return {
      add(label) {
        const x = (n % cols) * w, y = Math.floor(n / cols) * h, s = cv.height / h; // prettier-ignore
        g.drawImage(cv, (cv.width - w * s) / 2, 0, w * s, cv.height, x, y, w, h);
        g.fillStyle = "#e8dcc4";
        g.font = "12px monospace";
        g.fillText(label || "", x + 6, y + 14);
        n++;
      },
      url: () => c.toDataURL("image/png"),
    };
  };
  // looked at from outside: beside the line from you to foe number n, following softly
  const EYE = { at: null, eye: null };
  function outside(n = 0, far = 3.4, side = 1, high = 1.5) {
    const f = FOES.list[n], p = f.p, P = f.rag ? p.pelvis.p : p.pos, a = Math.atan2(BODY.z - P[2], BODY.x - P[0]) + side * 1.15; // prettier-ignore
    const at = [P[0], 0.9, P[2]], k = EYE.at ? 0.06 : 1; // prettier-ignore
    EYE.at = EYE.at ? EYE.at.map((v, i) => lerp(v, at[i], k * 2)) : at;
    if (!EYE.eye) EYE.a = a;
    EYE.a += turnTo(EYE.a, a) * k * 0.4;
    vset(LOOK_O, EYE.at[0], 1.2, EYE.at[2]);
    vset(LOOK_D, Math.cos(EYE.a), 0.1, Math.sin(EYE.a));
    vunit(LOOK_D);
    const go = Math.max(1.2, Math.min(far, stillRay(LOOK_O, LOOK_D, far + 0.3) - 0.3));
    EYE.go = EYE.eye ? lerp(EYE.go, go, 0.08) : go;
    EYE.eye = [EYE.at[0] + Math.cos(EYE.a) * EYE.go, high, EYE.at[2] + Math.sin(EYE.a) * EYE.go];
    return cam(EYE.eye, EYE.at, 0.85);
  }
  const bare = () => { for (const m of PLACE.movers) if ((m.eye || m.self) && !m.hidden) m.hidden = true; }; // prettier-ignore
  const look = v => (v === "eyes" ? drawNow() : (bare(), 0) || typeof v === "function" ? drawFrame(v(), time) : drawFrame(outside(...(v || [])), time));
  // a strip: from t0, every dt, n pictures
  function strip({ who, s = 1, t0 = 1, dt = 0.1, n = 16, cols = 8, w = 200, h = 230, view, how, gun, label }) {
    begin(who, s);
    EYE.eye = EYE.at = null;
    if (gun) (armGive(gun), T.step(0.8));
    for (let i = 0; i < t0 * 60; i++) (play(how, gun), T.step(1 / 60), (FIGHT.hp = 5));
    const c = paper(cols, Math.ceil(n / cols), w, h);
    for (let i = 0; i < n; i++) {
      look(view);
      look(view);
      const f = FOES.list[(Array.isArray(view) && view[0]) || 0];
      c.add(label || `${(t0 + i * dt).toFixed(2)} ${f.state}${f.hip ? "+" : ""} v${len2(f.vx, f.vz).toFixed(1)} ${f.aim.toFixed(1)}`);
      for (let k = 0; k < Math.round(dt * 60); k++) (play(how, gun), T.step(1 / 60), (FIGHT.hp = 5), Array.isArray(view) && outside(...view));
    }
    return c.url();
  }
  // ---- falling ----
  // places in the arena: [name, x, z, the way of the shot]
  const PLACES_ = [["open", 5, 8.6, 0], ["wall behind", 26.9, 9, 0], ["wall beside", 20, 0.75, 0], ["corner", 27.1, 0.9, -0.7], ["crate behind", 0, 0, 0], ["ledge", 11.3, 9.5, 0], ["ledge along", 11.4, 9.5, 1.57]]; // prettier-ignore
  function fallSet(name, kind, s, push, run) {
    begin([kind], s);
    const f = FOES.list[0];
    let [, x, z, a] = PLACES_.find(q => q[0] === name);
    if (name === "crate behind") {
      const u = PLACE.rooms[0].units.filter(u => u.lo[1] < 0.1 && u.hi[1] > 0.7 && navOk(u.lo[0] - 0.55, (u.lo[2] + u.hi[2]) / 2))[s % 4];
      ((x = u.lo[0] - 0.42), (z = (u.lo[2] + u.hi[2]) / 2));
    }
    f.awake = false;
    f.p.face = f.p.yaw = a + Math.PI + 0.3;
    f.home = [x, z, f.p.yaw];
    f.way0 = null;
    personPlace(f.p, x, z, f.p.yaw);
    bodyPlace(x - Math.cos(a) * 4 < 0.5 ? 1 : clamp(x - Math.cos(a) * 4, 1, 27), clamp(z - Math.sin(a) * 4, 1, 15), a);
    TRY.mood = 2;
    T.step(0.6);
    TRY.mood = 0;
    TRY.on = false;
    f.awake = true;
    if (run) ((f.vx = Math.cos(a + 1.8) * 3), (f.vz = Math.sin(a + 1.8) * 3));
    return [f, a];
  }
  function shootDown(f, a, n, head) {
    vset(HITP, f.p.x - Math.cos(a) * 0.15, head ? 1.6 : 1.2, f.p.z - Math.sin(a) * 0.15);
    f.hp = 0.1;
    foeHurt(f, n, [Math.cos(a), -0.05, Math.sin(a)], HITP, head);
  }
  function falls({ kinds = ["gunner", "hauler"], seeds = 3 } = {}) {
    const out = [];
    for (const [name] of PLACES_)
      for (const kind of kinds)
        for (let s = 1; s <= seeds; s++) {
          const [f, a] = fallSet(name, kind, s, 0, s % 2 === 0);
          const p0 = [...f.p.pelvis.p], H0 = [...f.p.neck.p]; // prettier-ignore
          shootDown(f, a, s === 3 ? 6 : 1.2, s === 2);
          T.step(1 / 60);
          const jump = f.rag ? len3(f.p.pelvis.p[0] - p0[0], f.p.pelvis.p[1] - p0[1], f.p.pelvis.p[2] - p0[2]) * 100 : 0;
          let deep = 0, low = 9, rest = 0, shake = 0, prev = null, down = 0, fast = 0; // prettier-ignore
          for (let i = 0; i < 60 * 5; i++) {
            T.step(1 / 60);
            if (!f.rag) return [name, kind, s, i, f.state, f.off, f.hp, FOES.live, TRY.t];
            const A = f.rag.a;
            let m = 0;
            for (let n = 0; n < 13; n++) {
              const x = A[n * 3], y = A[n * 3 + 1], z = A[n * 3 + 2], b = inBox(x, y, z); // prettier-ignore
              if (b) deep = Math.max(deep, Math.min(x - b[0], b[3] - x, z - b[2], b[5] - z, b[4] - y));
              if (prev) m = Math.max(m, len3(x - prev[n * 3], y - prev[n * 3 + 1], z - prev[n * 3 + 2]));
            }
            if (!down && f.p.pelvis.p[1] < 0.3) down = i / 60;
            fast = Math.max(fast, m);
            if (down && i / 60 > down + 1.2 && m > 0.002) shake++;
            if (m > 0.0008) rest = i / 60;
            prev = [...A];
          }
          const A = f.rag.a, P = f.p.pelvis.p; // prettier-ignore
          for (let n = 0; n < 13; n++) low = Math.min(low, A[n * 3 + 1]);
          // what holds each part up: how far it is over what is under it
          let hang = 0;
          for (const n of [0, 1, 2, 3, 4, 7, 8]) {
            let y = -9;
            for (const s of stillAt(A[n * 3], A[n * 3 + 2]) || []) if (A[n * 3] > s[0] && A[n * 3] < s[3] && A[n * 3 + 2] > s[2] && A[n * 3 + 2] < s[5] && s[4] < A[n * 3 + 1] + 0.05) y = Math.max(y, s[4]); // prettier-ignore
            hang += (A[n * 3 + 1] - y) / 7;
          }
          out.push({ name, kind, s, jump: +jump.toFixed(1), "gone m": +len2(P[0] - p0[0], P[2] - p0[2]).toFixed(2), "down s": +down.toFixed(2), "rest s": +rest.toFixed(2), "deep cm": +(deep * 100).toFixed(1), "over floor cm": +(hang * 100).toFixed(0), hip: +P[1].toFixed(2), chest: +((A[7] + A[10]) / 2).toFixed(2), head: +A[13].toFixed(2), shake }); // prettier-ignore
        }
    return out;
  }
  function fallStrip({ name = "open", kind = "gunner", s = 1, n = 12, dt = 0.1, side = 1, run, hard = 1.2, head, cols = 6, w = 260, h = 240, far = 3.2 }) {
    const [f, a] = fallSet(name, kind, s, 0, run), c = paper(cols, Math.ceil(n / cols), w, h), x = f.p.x + 0.3 * Math.cos(a), z = f.p.z + 0.3 * Math.sin(a); // prettier-ignore
    let q = a + side * 1.75;
    if (inBox(x + Math.cos(q) * far, 1.5, z + Math.sin(q) * far, 0.2) || !stillAt(x + Math.cos(q) * far, z + Math.sin(q) * far)) q = a - side * 1.75;
    const C = () => cam([x + Math.cos(q) * far, 1.7, z + Math.sin(q) * far], [x, 0.7, z], 0.85);
    for (let i = 0; i < n; i++) {
      look(C);
      look(C);
      c.add(`${name} ${(i * dt).toFixed(2)}`);
      if (!i) shootDown(f, a, hard, head);
      T.step(dt, 60);
    }
    return c.url();
  }
  // ---- who wins ----
  function win({ who, s, gun = "tack", most = 90, how = "slow" }) {
    begin(who, s, 0);
    if (gun !== "tack") (armGive(gun), T.step(0.7));
    FIGHT.hp = FIGHT.max;
    let t = 0, lost = 0, was = FIGHT.hp; // prettier-ignore
    for (; t < most && !FIGHT.down && FOES.live; t += 1 / 60) (play(how, gun), T.step(1 / 60), (lost += Math.max(0, was - FIGHT.hp)), (was = FIGHT.hp));
    return { marks: lost, won: !FOES.live && !FIGHT.down, lost: !!FIGHT.down, hp: FIGHT.hp, t, hits: FIGHT.stats.hits };
  }
  return { begin, play, measure, sum, strip, falls, fallStrip, win, cam, look, outside, EYE, paper, shootDown, fallSet };
})();
