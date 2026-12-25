// the page side of tools/you.js
// what is pressed when: [seconds, keys] ...; "Q" dodge, "J" leap; "look:rad" turns that much a second from then on
const YOU_DO = {
  walk: [2.6, [0.3, "KeyW"]],
  startstop: [2.6, [0.4, "KeyW"], [1.5, ""]],
  sprint: [2.6, [0.3, "KeyW ShiftLeft"]],
  runstop: [2.8, [0.3, "KeyW ShiftLeft"], [1.7, ""]],
  crouch: [2.2, [0.4, "KeyC"], [1.3, ""]],
  crouchwalk: [3, [0.3, "KeyC"], [0.8, "KeyC KeyW"]],
  jump: [2, [0.4, "", "J"]],
  runjump: [2.6, [0.3, "KeyW ShiftLeft"], [1.2, "KeyW ShiftLeft", "J"]],
  dodge: [1.6, [0.4, "KeyD", "Q"], [0.45, ""]],
  walkdodge: [2, [0.3, "KeyW"], [1, "KeyW KeyA", "Q"], [1.05, "KeyW"]],
  slide: [2.6, [0.2, "KeyW ShiftLeft"], [1.1, "KeyW ShiftLeft KeyC", "S"], [2, "KeyW"]],
  strafe: [2.4, [0.3, "KeyD"], [1.3, "KeyA"]],
  back: [2.2, [0.3, "KeyS"], [1.6, ""]],
  turn: [3, [0.4, "", "look:1.6"], [2, "", "look:0"]],
  walkturn: [3, [0.3, "KeyW"], [0.8, "KeyW", "look:1.8"], [2, "KeyW", "look:-1.8"]],
  bits: [3.4, [0.2, "KeyW"], [0.5, ""], [0.9, "KeyW"], [1.2, "KeyA"], [1.6, "KeyS"], [2, ""], [2.4, "KeyD"], [2.6, ""]],
};
const Y = (() => {
  const T = PLAYTEST;
  let feet = [], turn = 0, was = 0; // prettier-ignore
  saveNow = () => {};
  const say = sfx;
  sfx = (n, ...r) => (/^step|^land$/.test(n) && feet.push([n, time]), say(n, ...r));
  function begin(deg = 0, third = 0) {
    PLAYING = true;
    HUD.menu = null;
    SET.third = third;
    VIEW.k = third;
    if (PLACE.id !== "arena") placeStart("arena");
    T.hold();
    T.step(0.05);
    for (const f of FOES.list) f.p.hidden = true;
    FOES.list = [];
    PEOPLE.length = 0;
    FOES.noWaves = true;
    FIGHT.breath = FIGHT.most = 4;
    BODY.pose = BODY.gaze = null;
    BODY.step = 0;
    MOVE.kind = "";
    bodyPlace(4, 8.2, 0);
    BODY.pitch = (-deg * Math.PI) / 180;
    turn = 0;
    T.step(1.2);
    feet = [];
  }
  // one frame of a script; t: seconds since its beginning
  function frame(S, t, dt) {
    for (const k of S.slice(1))
      if (k[0] > was - 1e-9 && k[0] <= t - 1e-9 + 1e-6) {
        T.hold(k[1]);
        inputRead();
        if (k[2] === "J") moveLeap();
        if (k[2] === "P") bodyPlace(4, 8.2, 0);
        if (k[2] === "Q") moveDodge();
        if (k[2] === "S") moveSlide();
        if (k[2] && k[2].startsWith("look:")) turn = +k[2].slice(5);
      }
    was = t + 1e-6;
    BODY.yaw += turn * dt;
    T.step(dt * 0.999, 1 / dt);
  }
  const part = n => SELF.parts[n].find(m => !m.hidden) || SELF.parts[n][0];
  function run(name, fps, each) {
    const S = YOU_DO[name], dt = 1 / fps; // prettier-ignore
    was = -1;
    for (let i = 0; i < Math.round(S[0] * fps); i++) (frame(S, i * dt, dt), each(i * dt, i));
  }
  // everything that is measured in one frame
  function take(t) {
    const C = CAMERA, c = Math.cos(BODY.yaw), q = Math.sin(BODY.yaw), k = clamp(rest / STEP, 0, 1), // prettier-ignore
      o = { t, eye: [...C.eye], yaw: C.yaw, pitch: C.pitch, roll: C.roll, fov: C.fov, step: BODY.step, body: [lerp(BODY.old[0], BODY.x, k), lerp(BODY.old[1], BODY.y, k), lerp(BODY.old[2], BODY.z, k)], v: len2(BODY.vx, BODY.vz), legs: [], c, q, ground: BODY.ground, kind: MOVE.kind }; // prettier-ignore
    const H = HANDS.arms[1].last.f.p;
    // (your right hand as your eye sees it)
    const E = handEyeAxes(C), d = [H[0] - C.eye[0], H[1] - C.eye[1], H[2] - C.eye[2]]; // prettier-ignore
    o.hand = [E.x, E.y, E.z].map(a => a[0] * d[0] + a[1] * d[1] + a[2] * d[2]);
    for (const s of [-1, 1]) {
      const th = part("thigh" + s).mat, sh = part("shin" + s).mat, f = part("foot" + s).mat; // prettier-ignore
      const P = M => [M[12], M[13], M[14]], on = (a, b) => len3(a[0] - b[0], a[1] - b[1], a[2] - b[2]); // prettier-ignore
      const hip = P(th), knee = P(sh), ankle = P(f), pt = (z, y) => ankle.map((v, i) => v + f[8 + i] * z + f[4 + i] * y); // prettier-ignore
      const u = hip.map((v, i) => v - knee[i]), w = knee.map((v, i) => v - ankle[i]); // prettier-ignore
      const bend = Math.acos(clamp((u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (on(hip, knee) * on(knee, ankle)), -1, 1));
      o.legs.push({ hip, knee, ankle, thigh: on(hip, knee), shin: on(knee, ankle), bend, toe: pt(0.132, -0.0935), heel: pt(-0.0605, -0.0935), side: (knee[0] - hip[0]) * -q + (knee[2] - hip[2]) * c });
    }
    return o;
  }
  const deg = r => (r * 180) / Math.PI;
  function trace(name, fps, down = 0) {
    begin(down);
    const L = [];
    run(name, fps, t => L.push(take(t)));
    return L;
  }
  function measure(names, fps) {
    const out = [];
    for (const name of names === "all" ? Object.keys(YOU_DO) : names.split(",")) {
      const L = trace(name, fps, 60), dt = 1 / fps, m = { eyeA: 0, eyeAt: 0, rollA: 0, pitchA: 0, handA: 0, thigh: 0, shin: 0, slide: 0, slideAt: 0, slid: 0, under: 0, kneeV: 0, kneeA: 0, kneeAt: 0, ankA: 0, ankAt: 0, y0: 9, y1: -9 }; // prettier-ignore
      const top = (k, v, t) => v > m[k] && ((m[k] = v), t !== undefined && (m[k + "t"] = t));
      const T0 = L[0].legs[0].thigh, S0 = L[0].legs[0].shin;
      for (let i = 1; i < L.length; i++) {
        const a = L[i], b = L[i - 1], z = L[i - 2]; // prettier-ignore
        m.y0 = Math.min(m.y0, a.eye[1]);
        m.y1 = Math.max(m.y1, a.eye[1]);
        for (let s = 0; s < 2; s++) {
          const l = a.legs[s], n = b.legs[s]; // prettier-ignore
          top("thigh", Math.abs(l.thigh / T0 - 1) * 100);
          top("shin", Math.abs(l.shin / S0 - 1) * 100);
          top("under", -Math.min(l.toe[1], l.heel[1]) * 100);
          // a foot that rests on the deck: the point of it that moves least
          let v = 99;
          for (const p of ["toe", "heel"]) if (a.ground && l[p][1] < a.body[1] + 0.005 && n[p][1] < b.body[1] + 0.005) v = Math.min(v, len2(l[p][0] - n[p][0], l[p][2] - n[p][2]) / dt);
          if (v < 99) ((m.slid += v * dt * 100), top("slide", v, a.t));
          top("kneeV", deg(Math.abs(l.bend - n.bend)) / dt);
          if (!z) continue;
          const o = z.legs[s];
          top("kneeA", deg(Math.abs(l.bend - 2 * n.bend + o.bend)) / dt / dt / 1000, a.t);
          // (the ankle against the body: a pop is a big change of speed)
          const g = j => l.ankle[j] - a.body[j] - 2 * (n.ankle[j] - b.body[j]) + o.ankle[j] - z.body[j];
          top("ankA", len3(g(0), g(1), g(2)) / dt / dt, a.t);
        }
        if (!z) continue;
        const e = j => a.eye[j] - 2 * b.eye[j] + z.eye[j];
        top("eyeA", len3(e(0), e(1), e(2)) / dt / dt, a.t);
        top("rollA", deg(Math.abs(a.roll - 2 * b.roll + z.roll)) / dt / dt);
        top("pitchA", deg(Math.abs(a.pitch - 2 * b.pitch + z.pitch)) / dt / dt);
        top("handA", len3(a.hand[0] - 2 * b.hand[0] + z.hand[0], a.hand[1] - 2 * b.hand[1] + z.hand[1], a.hand[2] - 2 * b.hand[2] + z.hand[2]) / dt / dt);
      }
      // (footfalls you hear, and the nearest moment an ankle comes to rest)
      const late = feet.filter(f => /^step/.test(f[0])).map(f => {
        const t = f[1] - (time - L[L.length - 1].t); let best = 9; // prettier-ignore
        for (let i = 2; i < L.length; i++) for (let s = 0; s < 2; s++) {
          const low = j => { const l = L[j].legs[s]; return Math.min(l.toe[1], l.heel[1]) - L[j].body[1] < 0.012; }; // prettier-ignore
          if (low(i) && !low(i - 1) && Math.abs(L[i].t - t) < Math.abs(best)) best = L[i].t - t;
        }
        return Math.round(best * 1000);
      }); // prettier-ignore
      const f = (v, n = 1) => v.toFixed(n);
      out.push(`${name.padEnd(10)} eye ${f(m.y0, 3)}-${f(m.y1, 3)} jolt ${f(m.eyeA, 0)} m/s2 @${f(m.eyeAt || 0, 2)} roll ${f(m.rollA, 0)} hand ${f(m.handA, 0)} | stretch ${f(m.thigh)}/${f(m.shin)}% slide max ${f(m.slide, 2)} m/s @${f(m.slidet || 0, 2)} sum ${f(m.slid, 0)} cm under ${f(m.under)} cm | knee ${f(m.kneeV, 0)} deg/s, ${f(m.kneeA, 1)}k deg/s2 @${f(m.kneeAt || 0, 2)} ankle ${f(m.ankA, 0)} m/s2 @${f(m.ankAt || 0, 2)} | step-foot ms ${late.join(" ")}`);
    }
    return out.join("\n");
  }
  function curve(name, fps, every) {
    const L = trace(name, fps), o = L[0]; // prettier-ignore
    return ["   t  ahead  aside     up  pitch   roll    fov  (cm, degrees)"].concat(L.filter((_, i) => i % every === 0).map(a => {
      const x = a.eye[0] - o.eye[0], z = a.eye[2] - o.eye[2]; // prettier-ignore
      return [a.t.toFixed(3), ((x * o.c + z * o.q) * 100).toFixed(1), ((z * o.c - x * o.q) * 100).toFixed(1), ((a.eye[1] - o.eye[1]) * 100).toFixed(2), deg(a.pitch).toFixed(2), deg(a.roll).toFixed(2), deg(a.fov).toFixed(2)].map(s => s.padStart(6)).join(" ");
    })).join("\n"); // prettier-ignore
  }
  // draw this very moment (nothing goes on)
  function shoot(how) {
    if (how !== "side") return void drawNow();
    const cam = CAMERA, e = cam.eye, a = BODY.yaw + 1.57; // prettier-ignore
    handsPlace(cam);
    selfPlace(cam);
    for (const m of SELF.all) if (m.ghost === 1) m.hidden = !!m.wear && m.wear !== HANDS.wear, (m.ghost = 0), (m.told = null);
    for (const m of PLACE.movers) if (m.eye) m.hidden = true;
    drawFrame({ eye: [BODY.x + Math.cos(a) * 1.7, BODY.y + 0.9, BODY.z + Math.sin(a) * 1.7], yaw: a + Math.PI, pitch: 0, roll: 0, fov: 1.15, fade: 1 }, time);
  }
  function strip(name, down, t0, step, n, how) {
    begin(down, how === "third" ? 1 : 0);
    if (how === "third") T.step(0.6);
    const w = 400, h = 225, cols = 4, c = document.createElement("canvas"), g = c.getContext("2d"); // prettier-ignore
    c.width = cols * w;
    c.height = Math.ceil(n / cols) * h;
    let k = 0;
    run(name, 60, t => {
      if (k >= n || t < t0 + k * step - 1e-6) return;
      shoot(how);
      const x = (k % cols) * w, y = Math.floor(k / cols) * h; // prettier-ignore
      g.drawImage(cv, x, y, w, h);
      g.fillStyle = "#e8dcc4";
      g.font = "13px monospace";
      g.fillText(`${name} ${t.toFixed(2)}`, x + 6, y + 15);
      k++;
    });
    return c.toDataURL("image/png");
  }
  // a film: a script of its own, or one of YOU_DO; pitch goes by the script's own `pitch: [[t, deg], ...]`
  let F = null;
  function filmBegin(name, how, down) {
    begin(down, how === "third" ? 1 : 0);
    if (how === "third") T.step(0.6);
    was = -1;
    F = { S: typeof YOU_FILMS === "object" && YOU_FILMS[name] ? YOU_FILMS[name] : YOU_DO[name], i: 0, how, down };
    return Math.floor((F.S[0] * 60) / 2);
  }
  function filmNext() {
    for (let k = 0; k < 2; k++, F.i++) {
      const t = F.i / 60, P = F.S.pitch; // prettier-ignore
      if (P) {
        let j = 0;
        while (j < P.length - 2 && t > P[j + 1][0]) j++;
        BODY.pitch = (-lerp(P[j][1], P[j + 1][1], smooth(clamp((t - P[j][0]) / (P[j + 1][0] - P[j][0]), 0, 1))) * Math.PI) / 180;
      }
      frame(F.S, t, 1 / 60);
    }
    shoot(F.how);
    return cv.toDataURL("image/png");
  }
  return { begin, run, take, trace, measure, curve, strip, filmBegin, filmNext };
})();
const YOU_FILMS = {
  // (P: back to where it began)
  tour: Object.assign([12.6, [0.4, "KeyW"], [2.2, ""], [3, "", "P"], [3.3, "KeyW ShiftLeft"], [4.5, "", "P"], [4.8, "KeyW ShiftLeft"], [5.5, "KeyW ShiftLeft", "J"], [6.3, ""], [7, "", "P"], [7.4, "", "J"], [8.6, "", "look:2.2"], [10.03, "", "look:0"], [10.5, "KeyC"], [11.5, ""]], { pitch: [[0, 0], [0.8, 0], [1.2, 74], [2.6, 74], [3, 5], [3.6, 5], [3.9, 74], [4.4, 74], [4.5, 10], [5.5, 10], [6, 45], [6.6, 45], [7, 74], [10.2, 74], [10.5, 40], [11.8, 40], [12.4, 0], [12.6, 0]] }), // prettier-ignore
};
