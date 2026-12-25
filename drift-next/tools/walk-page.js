// the page side of tools/walk.js
const W = (() => {
  const cam = (eye, at, fov = 0.6) => {
    const d = [at[0] - eye[0], at[1] - eye[1], at[2] - eye[2]];
    return { eye, yaw: Math.atan2(d[2], d[0]), pitch: Math.atan2(d[1], Math.hypot(d[0], d[2])), roll: 0, fov, fade: 1 };
  };
  function sheet(cols, rows, w, h) {
    const c = document.createElement("canvas");
    c.width = cols * w;
    c.height = rows * h;
    const g = c.getContext("2d");
    let n = 0;
    return {
      add(cm, label) {
        drawFrame(cm, 0);
        const x = (n % cols) * w,
          y = Math.floor(n / cols) * h,
          s = cv.height / h;
        g.drawImage(cv, (cv.width - w * s) / 2, 0, w * s, cv.height, x, y, w, h);
        g.fillStyle = "#e8dcc4";
        g.font = "13px monospace";
        g.fillText(label || "", x + 6, y + 15);
        n++;
      },
      url: () => c.toDataURL("image/png"),
    };
  }
  const walls = []; // [x0, z0, x1, z1] put in for a scenario
  function stage(boxes = []) {
    if (PLACE.id !== "people-test") placeOpen("people-test");
    Object.assign(SCENES, { place: PLACE, actors: {}, items: {}, used: true });
    peopleClear();
    PLACE.movers = PLACE.movers.filter(m => !m.name.startsWith("furn") && !m.name.startsWith("wk"));
    peopleObstacles();
    if (boxes.length) {
      const a = [...SOLIDS];
      boxes.forEach((b, i) => {
        a.push(b[0], b[1], b[2], b[3]);
        const m = new Mover("wk" + i, PLACE.rooms[0], [0, 0, 0]);
        m.box(b[0], 0, b[1], b[2], b[4] || 1.1, b[3], 14, {});
        PLACE.movers.push(m);
      });
      SOLIDS = Float64Array.from(a);
    }
  }
  // what you do: at time t, your speed forwards, sideways and the way you look
  const X = -3;
  const DO = {
    side: { you: t => (t < 0.6 ? [0, 0] : [1.9, 0]) },
    stop: { you: t => (t < 0.5 ? [0, 0] : t < 3 ? [1.9, 0] : [0, 0]), secs: 6 },
    bits: { you: t => (t % 1.1 < 0.45 ? [1.9, 0] : [0, 0]), secs: 8 },
    turn: { you: t => (t < 0.5 ? [0, 0] : [1.6, 0]), yaw: t => clamp((t - 2) * 1.6, 0, Math.PI), secs: 7 },
    slalom: { you: t => [1.9, 0], yaw: t => Math.sin(t * 1.6) * 0.8, secs: 7 },
    run: { you: t => (t < 0.6 ? [0, 0] : t < 3.4 ? [3.7, 0] : [0, 0]), secs: 7 },
    back: { you: t => (t < 1 ? [0, 0] : t < 4 ? [-1.3, 0] : [0, 0]), secs: 6 },
    circle: { you: t => [0, 1.2], yaw: t => t * 0.85, secs: 9 },
    look: { you: t => [0, 0], yaw: t => Math.sin(t * 0.8) * 2.2, secs: 8 },
    // you stop and turn round to look at him: he must not stay before your eyes
    face: { you: t => (t < 0.5 ? [0, 0] : t < 2.5 ? [1.7, 0] : [0, 0]), yaw: t => clamp((t - 3) * 3, 0, 1.45), secs: 9 },
    door: {
      you: t => (t < 0.4 ? [0, 0] : [1.7, 0]),
      secs: 6,
      boxes: [
        [-0.2, -3, 0.2, -0.5, 1.4],
        [-0.2, 0.5, 0.2, 3, 1.4],
      ],
      at: [-3.6, 0],
    },
    hall: {
      you: t => (t < 0.4 ? [0, 0] : [1.8, 0]),
      yaw: t => (t > 2.6 && t < 3.6 ? (t - 2.6) * 1.57 : t >= 3.6 ? 1.57 : 0),
      secs: 7,
      boxes: [
        [-3.2, -1.1, 1.9, -0.7, 1.4],
        [-3.2, 0.7, 0.4, 1.1, 1.4],
        [1.7, -0.7, 1.9, 4, 1.4],
        [0.2, 1.1, 0.4, 4, 1.4],
      ],
      at: [-3.6, 0],
    },
    strafe: { you: t => (t < 0.5 ? [0, 0] : t < 3 ? [0, 1.5] : t < 5 ? [0, -1.5] : [0, 0]), secs: 7 },
    stairs: { you: t => (t < 0.4 ? [0, 0] : [1.4, 0]), secs: 6, steps: true, at: [-3.6, 0] },
  };
  const DT = 1 / 60;
  function begin(name, who) {
    const D = DO[name];
    stage(D.boxes || []);
    PLACE.ground = undefined;
    if (D.steps) {
      // six steps up from x = -1, 17 cm by 30, a landing, and down again
      PLACE.ground = (x, z) => clamp(Math.min(Math.floor((x + 1) / 0.3) + 1, Math.floor((4.7 - x) / 0.3) + 1), 0, 6) * 0.17;
      for (let i = 0; i < 6; i++) {
        const m = new Mover("wk" + i, PLACE.rooms[0], [0, 0, 0]);
        m.box(-1 + i * 0.3, i * 0.17, -1.6, 4.7 - i * 0.3, i * 0.17 + 0.17, 1.6, 14, { solid: false });
        PLACE.movers.push(m);
      }
    }
    const [x, z] = D.at || [name === "circle" ? 0 : X, 0];
    bodyPlace(x, z, 0);
    INPUT.f = INPUT.s = 0;
    const p = personMake({ id: who, ...FOLK[who], x: x - 0.25, z: z + 0.92, yaw: 0, ...(D.steps ? { y: 0 } : {}) });
    p.hidden = false;
    for (let i = 0; i < 30; i++) (personMove(p, DT), personPose(p, DT));
    mateStart(p, []);
    return p;
  }
  const vel = [0, 0];
  function step(name, p, t) {
    const D = DO[name],
      v = D.you(t),
      yaw = D.yaw ? D.yaw(t) : 0;
    BODY.yaw = yaw;
    const wx = Math.cos(yaw) * v[0] - Math.sin(yaw) * v[1],
      wz = Math.sin(yaw) * v[0] + Math.cos(yaw) * v[1];
    BODY.vx += clamp(wx - BODY.vx, -12 * DT, 12 * DT);
    BODY.vz += clamp(wz - BODY.vz, -12 * DT, 12 * DT);
    BODY.x += BODY.vx * DT;
    BODY.z += BODY.vz * DT;
    if (PLACE.ground) BODY.y = PLACE.ground(BODY.x, BODY.z);
    if (typeof withFloor === "function") withFloor;
    mateTick(DT);
    personMove(p, DT);
    personPose(p, DT);
  }
  const VIEWS = {
    side: p => cam([p.pos[0], 1.05 + p.base, p.pos[2] + 4.2], [p.pos[0], 0.92 + p.base, p.pos[2]]),
    other: p => cam([p.pos[0], 1.05 + p.base, p.pos[2] - 4.2], [p.pos[0], 0.92 + p.base, p.pos[2]]),
    legs: p => cam([p.pos[0] + 0.3, 0.75 + p.base, p.pos[2] + 2.3], [p.pos[0], 0.5 + p.base, p.pos[2]], 0.52),
    front: p =>
      cam(
        [p.pos[0] + Math.cos(p.yaw) * 4.2, 1.1 + p.base, p.pos[2] + Math.sin(p.yaw) * 4.2],
        [p.pos[0], 0.92 + p.base, p.pos[2]],
      ),
    behind: p =>
      cam(
        [p.pos[0] - Math.cos(p.yaw) * 4.2, 1.3 + p.base, p.pos[2] - Math.sin(p.yaw) * 4.2],
        [p.pos[0], 0.92 + p.base, p.pos[2]],
      ),
    own: p =>
      cam(
        [p.pos[0] - Math.sin(p.yaw) * 4.2, 1.1 + p.base, p.pos[2] + Math.cos(p.yaw) * 4.2],
        [p.pos[0], 0.92 + p.base, p.pos[2]],
      ),
    fixed: p => cam([-1, 1.9, 5.5], [-0.4, 0.8, 0.5], 0.75),
    top: p =>
      cam(
        [(BODY.x + p.pos[0]) / 2, 4.6 + p.base, (BODY.z + p.pos[2]) / 2 + 4.6],
        [(BODY.x + p.pos[0]) / 2, 0.6 + p.base, (BODY.z + p.pos[2]) / 2],
        0.62,
      ),
    you: p => ({
      eye: [BODY.x, 1.66 + BODY.y, BODY.z],
      yaw: BODY.yaw + clamp(turnTo(BODY.yaw, Math.atan2(p.pos[2] - BODY.z, p.pos[0] - BODY.x)), -2, 2),
      pitch: -0.25,
      roll: 0,
      fov: 1.0,
      fade: 1,
    }),
  };
  // where you are, as a post, for views from outside
  function post() {
    let m = PLACE.movers.find(m => m.name === "wkyou");
    if (!m) {
      m = new Mover("wkyou", PLACE.rooms[0], [0, 0, 0]);
      m.box(-0.12, 0, -0.12, 0.12, 1.55, 0.12, 9, { solid: false });
      m.box(0.12, 1.3, -0.04, 0.35, 1.42, 0.04, 12, { solid: false });
      PLACE.movers.push(m);
      m.mat = new Float32Array(16);
    }
    const c = Math.cos(BODY.yaw),
      s = Math.sin(BODY.yaw);
    m.mat.set([c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, BODY.x, BODY.y, BODY.z, 1]);
    m.at = [BODY.x, 0, BODY.z];
  }
  function film(name, who, view, t0, dt, n) {
    const p = begin(name, who),
      cols = Math.ceil(n / 2),
      s = sheet(cols, 2, Math.floor(1600 / cols), 450);
    let k = 0;
    for (let f = 0; k < n; f++) {
      const t = f * DT;
      step(name, p, t);
      if (view === "top" || view === "fixed") post();
      if (t >= t0 + k * dt - 1e-6) (s.add(VIEWS[view](p), t.toFixed(2) + " " + p.v.toFixed(1)), k++);
    }
    mateStop();
    return s.url();
  }
  // ---------- what a body's hips, knees and feet do from frame to frame ----------
  // the aims: how fast the hips may change their speed (m/s2, 95 of 100 frames and the worst), the foot from the end of the shin (cm), how
  // far a standing foot slides (cm), how fast a knee turns (degrees/s), and how often the knee of a standing leg jerks to and fro
  const AIMS = { hip: 12, hipRun: 20, worst: 40, gap: 0.5, slide: 0.8, knee: 1000, kneeRun: 1300, shakes: 0, tip: 9 },
    // (sharp turns, set-offs, stops and stairs may ask more of a body than walking straight on)
    ROUGH = { hip: 15, hipRun: 26, worst: 48, gap: 0.5, slide: 1.2, knee: 1450, kneeRun: 1800, shakes: 3, tip: 11 };
  function watch() {
    const A = [],
      w = [{}, {}],
      R = { gap: 0, slide: 0, knee: 0, shakes: 0, low: 1e9, high: -1e9, worst: 0, kt: 0, at: 0, st: 0, sh: "" };
    let hip = null,
      hv = null;
    return {
      R,
      see(p, t = 0, slideToo = true) {
        const h = p.pelvis.p[1],
          v = hip === null ? null : (h - hip) / DT;
        if (v !== null && hv !== null) {
          const a = Math.abs(v - hv) / DT;
          A.push(a);
          if (a > R.worst) ((R.worst = a), (R.at = t));
        }
        hip = h;
        hv = v;
        // (how far the feet are out to a side from under the hips: a body that tips like a plank)
        const P = p.pelvis.p, [l, r] = p.feet, X = p.root.x, out = ((l.ankle[0] + r.ankle[0]) / 2 - P[0]) * X[0] + ((l.ankle[2] + r.ankle[2]) / 2 - P[2]) * X[2], tip = Math.abs(Math.atan2(out, h - l.gy)) * 57.3; // prettier-ignore
        if (t > 1 && tip > (R.tip || 0)) ((R.tip = tip), (R.tt = t));
        R.low = Math.min(R.low, h);
        R.high = Math.max(R.high, h);
        p.feet.forEach((f, i) => {
          const m = p.parts.foot[i].mat,
            s = p.parts.shin[i].mat,
            W = w[i],
            L = BONE.shin * p.k,
            // (the foot as it is drawn against the end of the shin as it is drawn)
            gap = Math.hypot(m[12] - s[12] + s[4] * L, m[13] - s[13] + s[5] * L, m[14] - s[14] + s[6] * L) * 100,
            knee = Math.acos(clamp(vdot(f.thigh.y, f.shin.y), -1, 1)) * 57.3,
            kv = W.knee === undefined ? 0 : (knee - W.knee) / DT;
          R.gap = Math.max(R.gap, gap);
          if (Math.abs(kv) > R.knee) ((R.knee = Math.abs(kv)), (R.kt = t));
          if (f.swing === 0 && W.down > 1 && kv * W.kv < 0 && Math.min(Math.abs(kv), Math.abs(W.kv)) > 150) (R.shakes++, (R.sh += t.toFixed(2) + " "));
          W.down = f.swing === 0 ? (W.down || 0) + 1 : 0; // (the frame it lands in is the end of its swing)
          W.knee = knee;
          W.kv = kv;
          if (f.swing > 0 || !slideToo) return void (W.on = null);
          // (what is on the floor: the ball when the heel is up, the heel when the toes are)
          const heel = f.heel < 0, y = -BONE.ankle * p.k, z = (heel ? -0.055 : BONE.ball) * p.k, x = m[4] * y + m[8] * z + m[12], q = m[6] * y + m[10] * z + m[14]; // prettier-ignore
          if (!W.on || W.on[2] !== heel) W.on = [x, q, heel];
          const d = Math.hypot(x - W.on[0], q - W.on[1]) * 100;
          if (d > R.slide) ((R.slide = d), (R.st = t));
        });
      },
      // in words, and what is worse than the aims
      tell(run, name = "", aims = AIMS) {
        const a = A.slice().sort((x, y) => x - y),
          p95 = a[Math.floor(a.length * 0.95)] || 0,
          bad = [];
        const no = (what, is, aim) => is > aim && bad.push(`${what} ${is.toFixed(1)} (aim ${aim})`);
        no("hips p95", p95, run ? aims.hipRun : aims.hip);
        no("hips worst", R.worst, aims.worst);
        no("foot off its leg", R.gap, aims.gap);
        no("slide", R.slide, aims.slide);
        no("knee speed", R.knee, run ? aims.kneeRun : aims.knee);
        no("tips over by", R.tip || 0, aims.tip);
        no("standing knee shakes", R.shakes, aims.shakes);
        if (bad.length) W.failed.push(name + ": " + bad.join(", "));
        return `hips ${((R.high - R.low) * 100).toFixed(1)} cm, ${p95.toFixed(1)} m/s2 (worst ${R.worst.toFixed(0)}@${R.at.toFixed(1)}), knee ${R.knee.toFixed(0)}/s@${R.kt.toFixed(1)}, foot off leg ${R.gap.toFixed(2)}, slide ${R.slide.toFixed(2)}@${R.st.toFixed(1)}, tips ${(R.tip || 0).toFixed(0)}@${(R.tt || 0).toFixed(1)}, shakes ${R.shakes} ${R.sh.slice(0, 30)}${bad.length ? "  <-- FAIL" : ""}`;
      },
    };
  }
  // one speed kept up on an open floor, in a direction seen from the body (0 ahead, PI back, PI/2 to the right)
  function steady(who, v, way = 0, more = {}) {
    stage();
    bodyPlace(60, 60, 0);
    const p = personMake({ id: who, ...FOLK[who], x: -20, z: 0, yaw: 0 }),
      eye = watch(),
      goal = [[0, 0]],
      dx = Math.cos(way),
      dz = Math.sin(way);
    p.hidden = false;
    Object.assign(p, more);
    for (let i = 0; i < 480; i++) {
      p.v += clamp(v - p.v, -2.6 * DT, 1.4 * DT);
      p.x = p.pos[0] += dx * p.v * DT;
      p.z = p.pos[2] += dz * p.v * DT;
      p.path = goal;
      stepFeet(p, DT, dx, dz);
      personPose(p, DT);
      if (i > 240) eye.see(p, i * DT);
    }
    const name = `${who} ${v} m/s${way ? (Math.abs(way) > 2 ? " back" : way > 0 ? " right" : " left") : ""}${more.crouchWant ? " crouched" : ""}`;
    return name.padEnd(24) + eye.tell(v > 2.5 || (way !== 0 && v > 2), name);
  }
  // the four walls of a scenario, drawn into a trace
  function measure(whos) {
    const out = [];
    W.failed.length = 0;
    for (const who of whos.split(",")) {
      for (const v of [0.5, 0.95, 1.4, 2, 2.4, 2.8, 3.2, 3.7, 4.3]) out.push(steady(who, v));
      for (const [v, a] of [[0.8, Math.PI], [1.5, Math.PI], [0.8, Math.PI / 2], [1.5, Math.PI / 2], [1.5, -Math.PI / 2], [2.2, Math.PI / 2], [1.5, 0.8]]) out.push(steady(who, v, a)); // prettier-ignore
      out.push(steady(who, 0.95, 0, { crouchWant: 1 }), steady(who, 1.5, Math.PI / 2, { crouchWant: 0.16 }));
      for (const name in DO) {
        const p = begin(name, who),
          plant = [null, null],
          R = {
            slide: 0,
            cross: 0,
            jerk: 0,
            knee: 0,
            off: 0,
            start: 0,
            stops: 0,
            goes: 0,
            turn: 0,
            hip: 0,
            bob: 0,
            cloth: 0,
            reach: 0,
            foot: 0,
            far: 0,
            bump: 9,
          },
          steps = [],
          eye = watch();
        let wasV = 0,
          was = null,
          wasV2 = [0, 0],
          still = true,
          fw = [null, null],
          path = 0,
          foots = 0,
          lastFoot = null;
        const secs = DO[name].secs || 6;
        for (let t = 0; t < secs; t += DT) {
          step(name, p, t);
          eye.see(p, t);
          p.feet.forEach((f, i) => {
            const m = p.parts.foot[i].mat,
              b = q => [0, 1, 2].map(j => m[j] * q[0] + m[4 + j] * q[1] + m[8 + j] * q[2] + m[12 + j]),
              ball = b([0, -BONE.ankle * p.k, BONE.ball * p.k]),
              heel = b([0, -BONE.ankle * p.k, -0.05 * p.k]);
            if (f.swing === 0) {
              // the lowest of ball and heel is what must not move
              const low = heel[1] < ball[1] - 0.004 ? 1 : ball[1] < heel[1] - 0.004 ? 0 : 2;
              if (!plant[i]) {
                plant[i] = { ball, heel };
                foots++;
                if (lastFoot && p.v > 0.6) steps.push(Math.hypot(ball[0] - lastFoot[0], ball[2] - lastFoot[2]));
                lastFoot = ball;
              }
              const P = plant[i],
                d =
                  low === 1
                    ? Math.hypot(heel[0] - P.heel[0], heel[2] - P.heel[2])
                    : Math.hypot(ball[0] - P.ball[0], ball[2] - P.ball[2]);
              if (d > R.slide) ((R.slide = d), (R.at = t));
              const g = PLACE.ground ? PLACE.ground(ball[0], ball[2]) : 0;
              R.off = Math.max(R.off, Math.abs(Math.min(ball[1], heel[1]) - g));
            } else plant[i] = null;
            if (fw[i]) R.foot = Math.max(R.foot, Math.hypot(ball[0] - fw[i][0], ball[1] - fw[i][1], ball[2] - fw[i][2]) / DT);
            if (R.foot > (R.fo || 0)) ((R.fo = R.foot), (R.fot = t));
            fw[i] = ball;
          });
          const [l, r] = p.feet,
            side = (l.ankle[0] - r.ankle[0]) * p.root.x[0] + (l.ankle[2] - r.ankle[2]) * p.root.x[2];
          R.cross = Math.max(R.cross, 0.1 - side);
          if (was) {
            const vx = (p.pos[0] - was[0]) / DT,
              vz = (p.pos[2] - was[1]) / DT;
            path += Math.hypot(vx, vz) * DT;
            const j = Math.hypot(vx - wasV2[0], vz - wasV2[1]) / DT;
            if (t > 0.1 && j > R.jerk) ((R.jerk = j), (R.jt = t));
            wasV2 = [vx, vz];
            const now = Math.hypot(vx, vz) > 0.05;
            if (now !== !still) ((still = !now), now ? R.goes++ : R.stops++);
            R.turn = Math.max(R.turn, Math.abs(turnTo(was[2], p.yaw)) / DT);
            const hv = Math.abs(p.pelvis.p[1] - was[3]) / DT;
            if (hv > R.hip) ((R.hip = hv), (R.ht = t));
          }
          was = [p.pos[0], p.pos[2], p.yaw, p.pelvis.p[1]];
          const d = Math.hypot(p.pos[0] - BODY.x, p.pos[2] - BODY.z);
          R.far = Math.max(R.far, d);
          R.bump = Math.min(R.bump, d);
        }
        mateStop();
        const av = steps.reduce((a, b) => a + b, 0) / (steps.length || 1);
        out.push(
          `${who.padEnd(5)}${name.padEnd(8)} slide ${(R.slide * 100).toFixed(1)}cm@${(R.at || 0).toFixed(1)} off floor ${(R.off * 100).toFixed(1)} feet closer than 10cm by ${(R.cross * 100).toFixed(0)} | steps ${foots}, ${(av * 100).toFixed(0)}cm, foot max ${R.foot.toFixed(1)}m/s@${(R.fot || 0).toFixed(1)} | accel ${R.jerk.toFixed(1)}@${(R.jt || 0).toFixed(1)} turn ${R.turn.toFixed(1)} hip ${R.hip.toFixed(2)}@${(R.ht || 0).toFixed(2)} | goes ${R.goes} stops ${R.stops} | far ${R.far.toFixed(1)} near ${R.bump.toFixed(2)}`,
          "             " + eye.tell(name === "run" || name === "stairs", who + " " + name, ROUGH),
        );
      }
    }
    return out.join("\n") + (W.failed.length ? "\nFAIL\n  " + W.failed.join("\n  ") : "\nPASS: hips, knees and feet are within their aims");
  }
  // every scenario from above, drawn: you blue, he orange, a mark every quarter second, lines between the two every second
  function trace(who = "man") {
    const c = document.createElement("canvas"),
      g = c.getContext("2d"),
      names = Object.keys(DO);
    c.width = 1600;
    c.height = 900;
    g.fillStyle = "#16161c";
    g.fillRect(0, 0, 1600, 900);
    names.forEach((name, n) => {
      const p = begin(name, who),
        Y = [],
        H = [];
      for (let t = 0, f = 0; t < (DO[name].secs || 6); t += DT, f++)
        (step(name, p, t), Y.push([BODY.x, BODY.z]), H.push([p.pos[0], p.pos[2], p.yaw, p.v]));
      mateStop();
      const all = [...Y, ...H],
        x0 = Math.min(...all.map(q => q[0])),
        x1 = Math.max(...all.map(q => q[0])),
        z0 = Math.min(...all.map(q => q[1])),
        z1 = Math.max(...all.map(q => q[1]));
      const k = Math.min(285 / (x1 - x0 + 0.5), 250 / (z1 - z0 + 0.5), 70),
        ox = (n % 5) * 320 + 15,
        oy = Math.floor(n / 5) * 300 + 35,
        at = q => [ox + (q[0] - x0) * k, oy + (q[1] - z0) * k];
      g.fillStyle = "#e8dcc4";
      g.fillText(name, ox, oy - 15);
      for (const b of DO[name].boxes || []) {
        const [ax, ay] = at([Math.max(b[0], x0 - 0.3), Math.max(b[1], z0 - 0.3)]),
          [bx, by] = at([Math.min(b[2], x1 + 0.3), Math.min(b[3], z1 + 0.3)]);
        if (bx > ax && by > ay) ((g.fillStyle = "#445"), g.fillRect(ax, ay, bx - ax, by - ay));
      }
      for (const [L, col] of [
        [Y, "#6aa0ff"],
        [H, "#ff9a4a"],
      ]) {
        g.strokeStyle = g.fillStyle = col;
        g.beginPath();
        L.forEach((q, i) => (i ? g.lineTo(...at(q)) : g.moveTo(...at(q))));
        g.stroke();
        L.forEach((q, i) => {
          if (i % 15) return;
          const [x, y] = at(q);
          g.fillRect(x - 2, y - 2, 4, 4);
          if (L === H) (g.beginPath(), g.moveTo(x, y), g.lineTo(x + Math.cos(q[2]) * 10, y + Math.sin(q[2]) * 10), g.stroke());
          if (L === H && i % 60 === 0)
            (g.save(),
              (g.strokeStyle = "#555"),
              g.beginPath(),
              g.moveTo(x, y),
              g.lineTo(...at(Y[i])),
              g.stroke(),
              g.fillText(q[3].toFixed(1), x + 4, y + 12),
              g.restore());
        });
      }
    });
    return c.toDataURL();
  }
  // six ways to walk: six moments of one step each
  function gaits() {
    const s = sheet(12, 3, 133, 300);
    const L = [
      ["hob", {}, 0.95],
      ["man", {}, 1.25],
      ["dguard", {}, 1.2],
      ["ilse", {}, 0.65],
      ["drinker", {}, 0.8],
      ["w2", { h: 1.26, gait: "child" }, 1.25],
    ];
    for (const [id, more, pace] of L) {
      stage();
      bodyPlace(30, 30, 0);
      const p = personMake({
        id,
        ...FOLK[id],
        look: { ...(typeof FOLK[id].look === "string" ? LOOKS[FOLK[id].look] : FOLK[id].look), ...more },
        x: -2,
        z: 0,
        yaw: 0,
      });
      personWalk(p, [[3, 0]], pace);
      let t = 0,
        k = 0;
      const go = () => (personMove(p, DT), personPose(p, DT), (t += DT));
      while (t < 1.4 || (p.ph > 0.05 && t < 6)) go();
      const from = p.ph;
      for (; k < 6; k++) {
        const view =
          k < 4
            ? cam([p.pos[0] - 0.3, 1.05, 3.6], [p.pos[0], 0.86, 0], 0.62)
            : cam([p.pos[0] + 3.3, 1.2, 0.5], [p.pos[0], 0.86, 0], 0.66);
        s.add(view, k ? "" : id + " " + pace);
        const want = (k + 1) * 0.34;
        let n = 0;
        while (n++ < 90 && (p.ph - from + 2) % 2 < want) go();
      }
    }
    return s.url();
  }
  // you, seen from outside (37), made to do everything it can
  function third() {
    const s = sheet(12, 3, 133, 300),
      out = [];
    stage();
    SET.third = 1;
    FIGHT.on = true;
    HANDS.wear = "day";
    const act = (name, n, secs, o) => {
      bodyPlace(-3, 0, 0);
      Object.assign(BODY, { vx: 0, vz: 0, low: 0, pace: 0, ground: true, y: 0 });
      Object.assign(MOVE, { kind: "", air: 0 });
      GUN.id = o.gun || "";
      GUN.state = "ready";
      if (o.wear) HANDS.wear = o.wear;
      PLACE.movers = PLACE.movers.filter(m => m.name !== "wkbox");
      if (o.box) {
        const m = new Mover("wkbox", PLACE.rooms[0], [0, 0, 0]);
        m.box(...o.box, 14, {});
        PLACE.movers.push(m);
      }
      VIEW.place = null;
      VIEW.yaw = 0;
      let slide = 0,
        plant = [null, null];
      const warm = o.warm ?? 1.2,
        total = warm + secs;
      let k = 0;
      for (let t = 0; t < total; t += DT) {
        BODY.old = [BODY.x, BODY.y, BODY.z];
        const v = o.go ? o.go(t - warm) : [0, 0];
        BODY.vx += clamp(v[0] - BODY.vx, -10 * DT, 10 * DT);
        BODY.vz += clamp(v[1] - BODY.vz, -10 * DT, 10 * DT);
        BODY.x += BODY.vx * DT;
        BODY.z += BODY.vz * DT;
        BODY.low = clamp(BODY.low + (o.low ? 4 : -4) * DT, 0, 1);
        const pace = len2(BODY.vx, BODY.vz) / WALK.speed;
        BODY.pace += (pace - BODY.pace) * 0.14;
        BODY.step +=
          (pace * WALK.speed * DT) / lerp(WALK.stride, WALK.runStride, clamp(BODY.pace - 1, 0, 1)) / (BODY.low > 0.5 ? 0.8 : 1);
        o.each && o.each(t - warm);
        time += DT;
        VIEW.k = 1;
        const e = { eye: [BODY.x, BODY.y + 1.66 - BODY.low * 0.6, BODY.z], yaw: 0, pitch: 0, roll: 0, fov: 1.1, fade: 1 };
        viewCam(e, DT);
        if (!VIEW.p || VIEW.wear !== viewWorn()) viewFigure();
        viewEnter();
        viewBody(e, DT);
        viewHideOwn();
        const p = VIEW.p;
        p.feet.forEach((f, i) => {
          if (f.swing) return void (plant[i] = null);
          const m = p.parts.foot[i].mat,
            y = -BONE.ankle * p.k,
            z = (f.heel >= 0 ? BONE.ball : -0.055) * p.k,
            b = [m[4] * y + m[8] * z + m[12], m[6] * y + m[10] * z + m[14], f.heel >= 0];
          if (!plant[i] || plant[i][2] !== b[2]) plant[i] = b;
          else slide = Math.max(slide, Math.hypot(b[0] - plant[i][0], b[1] - plant[i][1]));
        });
        if (t >= warm + (k * secs) / n && k < n) {
          const a = o.from || [0.4, 3.5];
          s.add(
            cam([BODY.x + a[0], 1.1 + BODY.y * 0.6, BODY.z + a[1]], [BODY.x, 0.86 + BODY.y * 0.6, BODY.z], 0.64),
            k ? "" : name,
          );
          k++;
        }
      }
      out.push(name + " slide " + (slide * 100).toFixed(1) + " cm");
    };
    const at = (x, z) => () => [x, z];
    act("walk", 4, 0.75, { go: at(1.9, 0) });
    act("run", 4, 0.6, { go: at(3.7, 0) });
    act("strafe", 4, 0.8, { go: at(0, 1.9), from: [3.4, 0.6] });
    act("back", 4, 0.8, { go: at(-1.5, 0) });
    act("crouch", 4, 0.9, { go: at(0.95, 0), low: true });
    act("climb", 4, 0.5, {
      go: at(1.2, 0),
      warm: 0.9,
      box: [-1.9, 0, -1, 0, 1.0, 1],
      each: t =>
        t > -0.05 &&
        (Object.assign(MOVE, { air: 0.1 + t }),
        (BODY.ground = false),
        (BODY.vy = 2),
        (BODY.x = Math.min(BODY.x, -2.15 + Math.max(0, t - 0.4) * 2)),
        (BODY.y = clamp(t * 2.2, 0, 1.0))),
    });
    act("reload tack", 4, 1.0, { gun: "tack", from: [2.6, 2.2], each: t => t > 0 && ((GUN.state = "reload"), (GUN.t = t)) });
    act("reload gate", 4, 1.0, { gun: "gate", from: [2.6, -2.2], each: t => t > 0 && ((GUN.state = "reload"), (GUN.t = t)) });
    act("coat", 2, 0.4, { go: at(1.9, 0), wear: "coat" });
    act("guard", 2, 0.4, { go: at(1.9, 0), wear: "guard", from: [3.3, 1] });
    console.log(out.join("; "));
    SET.third = 0;
    return s.url();
  }
  function faces(list) {
    const ids = list
      ? list.split(",")
      : [
          "hob",
          "man",
          "maret",
          "ilse",
          "ketch",
          "w1",
          "w2",
          "w3",
          "vos",
          "tarn",
          "venn",
          "seller",
          "patch",
          "odd",
          "sill",
          "kesh",
          "vash",
          "imre",
          "drinker",
          "b1",
          "dguard",
          "dock1",
          "hale",
          "pell",
        ].filter(i => FOLK[i]);
    const s = sheet(8, 3, 200, 300);
    stage();
    bodyPlace(30, 30, 0);
    for (const id of ids) {
      peopleClear();
      const p = personMake({ id, ...FOLK[id], x: 0, z: 0, yaw: Math.PI / 2 });
      for (let i = 0; i < 40; i++) personPose(p, DT);
      const h = p.head();
      s.add(cam([h[0] + 0.35, h[1] - 0.02, h[2] + 1.35], [h[0], h[1] - 0.14, 0], 0.5), id);
    }
    return s.url();
  }
  // some people from the hips up, from the front, near by
  function busts(list) {
    const s = sheet(4, 1, 400, 600);
    stage();
    bodyPlace(30, 30, 0);
    for (const id of list.split(",")) {
      peopleClear();
      const p = personMake({ id, ...FOLK[id], x: 0, z: 0, yaw: Math.PI / 2 });
      for (let i = 0; i < 40; i++) personPose(p, DT);
      s.add(cam([0.15, 1.3, 2.3], [0, 1.18, 0], 0.5), id);
    }
    return s.url();
  }
  return { failed: [], steady, watch, busts, faces, third, gaits, trace, film, measure, cam, sheet, stage, begin, step, DO, VIEWS, DT };
})();
