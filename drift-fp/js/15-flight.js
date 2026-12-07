// ===== flight =====
let SHIP = { p: [0, 0, 0], v: [0, 0, 0], cd: 0, bank: 0, yr: 0 },
  CHASE = { p: [0, 0, 0], r: [1, 0, 0], u: [0, 1, 0], f: [0, 0, 1], off: null },
  FLYVIEW = "chase",
  RAIDERS = [],
  SBOLTS = [],
  PARTS = [];
const DOCK_PT = add(C_BAY, [0, 0, C_BAYS[2] / 2 + 40]);
// taking the helm, flying, combat and the cockpit view
function goShip(docked, x, y, a) {
  useLevel(getLevel("skiff"));
  S.f.shipDocked = docked ? 1 : 0;
  goWalk(x ?? SEAT.x - 0.8, y ?? SEAT.y, a ?? Math.PI);
}
function leaveHelm() {
  S.flySave = { p: CAM.p.slice(), r: CAM.r.slice(), u: CAM.u.slice(), f: CAM.f.slice() };
  goShip(false);
  toast("The autopilot holds her steady. You unbuckle and get up.", 3);
  snd("door");
}
function takeHelm() {
  if (S.f.shipDocked) goFly("station");
  else goFly("resume");
}
function toggleFlyView() {
  FLYVIEW = FLYVIEW === "chase" ? "cockpit" : "chase";
  CHASE.off = null;
  CHASE.init = false;
  toast(FLYVIEW === "chase" ? "Chase view" : "Cockpit view", 1);
}
function goFly(from) {
  if (from === "station") toast("Free flight. To dock again, fly back into the green-lit mouth of the Loading Bay.", 4);
  MODE = "fly";
  close();
  setPrompt(null);
  if (from === "station") {
    CAM = { p: add(DOCK_PT, [0, 0, 30]), ...basis([0, 0, 1]) };
    SHIP.v = [0, 0, 20];
  } else if (from === "resume" && S.flySave) {
    CAM = { p: S.flySave.p.slice(), r: S.flySave.r.slice(), u: S.flySave.u.slice(), f: S.flySave.f.slice() };
    SHIP.v = [0, 0, 0];
  } else if (from === "eva") {
    const b = basis(sub(DOCK_PT, SKIFF.pos), SKIFF.u);
    CAM = { p: SKIFF.pos.slice(), ...b };
    SHIP.v = [0, 0, 0];
  } else if (from === "pro") {
    CAM = { p: TITHE.pos.slice(), r: TITHE.r.slice(), u: TITHE.u.slice(), f: TITHE.f.slice() };
    SHIP.v = mul(TITHE.f, 40);
    SKIFF.q0 = SKIFF.q0 || SKIFF.quads;
    SKIFF.quads = titheQuads();
    S.shield = 10;
    toast(
      "<b>The Red Tithe</b>" +
        (S.f.proRoe === "saved" ? " · Overseer Roe aboard" : "") +
        "<br><small>W thrust · S brake · A/D slide · double-tap A/D to dodge · mouse steers · Space fires. Your guns lock on and track by themselves; T picks another target. The Concord is the bright ring ahead.</small>",
      7,
    );
  }
  SHIP.p = CAM.p;
  CHASE.off = null;
  snd("door");
}
function spawnRaiders() {
  S.f.raiders = 1;
  RAIDERS = [];
  for (let i = 0; i < 3; i++) {
    const p = add(COURIER_POS, [(i - 1) * 120, 40 - i * 30, -220]);
    RAIDERS.push({ m: mesh(raiderQuads(), p, basis(sub(CAM.p, p)), 900, 12), hp: 3, cd: 2 + i, brk: 0, v: 30 });
  }
  toast('Radio: "Contacts! Three raiders, painted Unvoted red. They were waiting by the courier."', 3.5);
}
function boom(p, n, cs) {
  for (let i = 0; i < n; i++)
    PARTS.push({
      p: p.slice(),
      v: mul(norm([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]), 10 + Math.random() * 40),
      l: 0.4 + Math.random() * 0.8,
      c: cs[i % cs.length],
    });
}
const curve = v => Math.sign(v) * v * v * 0.65 + v * 0.35;
// targeting: the nearest raider near your nose locks on by itself (T or LB picks another). Your guns swing up to 40 degrees
// off the nose to meet a locked target, so you can slide and dodge and still hit it
const GIMBAL = Math.cos((40 * Math.PI) / 180);
function leadPt(R) {
  const g = R.m.pos,
    d = len(sub(g, CAM.p)),
    t = d / 420;
  return add(g, mul(sub(R.vel || [0, 0, 0], SHIP.v), t));
}
function lockTick(dt) {
  if (SHIP.lock && (!RAIDERS.includes(SHIP.lock) || len(sub(SHIP.lock.m.pos, CAM.p)) > 1400)) SHIP.lock = null;
  if (!SHIP.lock) {
    let best = null,
      ba = 0.45;
    for (const R of RAIDERS) {
      const to = sub(R.m.pos, CAM.p),
        d = len(to);
      if (d > 800) continue;
      const a = Math.acos(clamp(dot(norm(to), CAM.f), -1, 1));
      if (a < ba) {
        ba = a;
        best = R;
      }
    }
    if (best) {
      SHIP.lock = best;
      sfx("blip");
    }
  }
}
function cycleLock() {
  if (MODE !== "fly" || !RAIDERS.length) return;
  const L = RAIDERS.map(R => ({ R, a: Math.acos(clamp(dot(norm(sub(R.m.pos, CAM.p)), CAM.f), -1, 1)) })).sort(
    (a, b) => a.a - b.a,
  );
  const i = L.findIndex(o => o.R === SHIP.lock);
  SHIP.lock = L[(i + 1) % L.length].R;
  sfx("blip");
}
function clockDir(p) {
  const d = sub(p, CAM.p),
    x = dot(d, CAM.r),
    y = dot(d, CAM.u),
    z = dot(d, CAM.f),
    h = (Math.atan2(x, z) * 180) / Math.PI;
  const side = Math.abs(h) < 35 ? "ahead" : Math.abs(h) > 140 ? "on your tail" : h > 0 ? "off your right" : "off your left";
  return side + (y > Math.hypot(x, z) * 0.6 ? ", high" : y < -Math.hypot(x, z) * 0.6 ? ", low" : "");
} // stick response: fine control near the centre, fast at the edge
function updFly(dt) {
  // stick and key turning eases in and out instead of snapping (the mouse stays direct)
  const pf = PAD.mode === "fly",
    wy =
      (TOUCH ? JOY.x * 1.5 : 0) + (pf ? curve(PAD.rx) * 1.7 : 0) + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * 1.2,
    wp = (TOUCH ? JOY.y * 1.3 : 0) + (pf ? curve(PAD.ry) * 1.5 : 0) + ((keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0)) * 1.2,
    wr = (keys.KeyE && !promptCB ? 1 : 0) - (keys.KeyQ ? 1 : 0),
    ek = Math.min(1, dt * 7);
  SHIP.wy = (SHIP.wy || 0) + (wy - (SHIP.wy || 0)) * ek;
  SHIP.wp = (SHIP.wp || 0) + (wp - (SHIP.wp || 0)) * ek;
  SHIP.wr = (SHIP.wr || 0) + (wr * 1.6 - (SHIP.wr || 0)) * ek;
  yawB(CAM, SHIP.wy * dt);
  pitchB(CAM, SHIP.wp * dt);
  rollB(CAM, SHIP.wr * dt);
  yawB(CAM, mdx * 0.0022);
  pitchB(CAM, mdy * 0.0022);
  SHIP.yr = clamp((mdx * 0.0022) / Math.max(dt, 0.001) + SHIP.wy, -3, 3);
  // throttle: forward up to full speed, back to brake and then reverse slowly; nothing held and the skiff coasts
  let thr = keys.KeyW ? 1 : keys.KeyS ? -1 : 0;
  if (pf && Math.abs(PAD.thr) > 0.12) thr = clamp(PAD.thr, -1, 1);
  const max = (keys.ShiftLeft ? 170 : 110) * (has("s1") ? 1.2 : 1),
    fwd = dot(SHIP.v, CAM.f);
  let tgt = thr > 0 ? mul(CAM.f, max * thr) : thr < 0 ? mul(CAM.f, -40 * -thr) : mul(CAM.f, fwd * 0.99); // coasting: momentum swings round with the nose, so turns don't skid
  {
    const st = clamp((keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + (pf && Math.abs(PAD.side) > 0.2 ? PAD.side : 0), -1, 1);
    if (st) tgt = add(tgt, mul(CAM.r, st * 48));
    SHIP.st = st;
  } // side thrusters: slide out of the line of fire
  if (SHIP.evReq) {
    const d = SHIP.evReq;
    SHIP.evReq = 0;
    if ((SHIP.evCd || 0) <= 0) {
      SHIP.evCd = 1.4;
      SHIP.evT = 0.55;
      SHIP.v = add(SHIP.v, mul(CAM.r, d * 85));
      sfx("dash");
      rumble(200, 0.6, 0.5);
      for (let i = 0; i < 14; i++)
        PARTS.push({
          p: add(CAM.p, mul(CAM.r, -d * 3)),
          v: add(SHIP.v, mul(norm([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]), 20)),
          l: 0.3,
          c: 11,
        });
    }
  }
  SHIP.evCd = Math.max(0, (SHIP.evCd || 0) - dt);
  SHIP.evT = Math.max(0, (SHIP.evT || 0) - dt);
  SHIP.v = add(SHIP.v, mul(sub(tgt, SHIP.v), Math.min(1, dt * (thr > 0 ? 0.9 : thr < 0 ? (fwd > 5 ? 1.6 : 0.8) : 0.9))));
  CAM.p = add(CAM.p, mul(SHIP.v, dt));
  SHIP.p = CAM.p;
  if (thr > 0 && FLYVIEW === "chase" && Math.random() < 0.9)
    for (const s of [-1.4, 1.4])
      PARTS.push({
        p: add(add(CAM.p, mul(CAM.f, -6.6)), add(mul(CAM.r, s * 2.28), mul(CAM.u, -0.4 + (Math.random() - 0.5) * 0.6))),
        v: add(
          mul(SHIP.v, 0.85),
          add(mul(CAM.f, -25), mul(norm([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]), 3)),
        ),
        l: 0.18 + Math.random() * 0.15,
        c: Math.random() < 0.4 ? 12 : Math.random() < 0.5 ? 4 : 3,
      });
  // station hull is solid
  {
    const h = stationHit(CAM.p) || yardHit(CAM.p) || hollowsHit(CAM.p);
    if (h) {
      CAM.p = add(CAM.p, mul(h.n, h.d + 0.5));
      SHIP.p = CAM.p;
      SHIP.v = mul(SHIP.v, -0.3);
      if (!has("s3")) S.shield = Math.max(1, S.shield - 1);
      hurtFlash();
      snd("hurt");
    }
  }
  SHIP.cd -= dt;
  lockTick(dt);
  if (((mouseDown && document.pointerLockElement) || keys.Space || keys.KeyJ) && SHIP.cd <= 0) {
    SHIP.cd = 0.16;
    snd("laser");
    const L = SHIP.lock,
      lp = L ? leadPt(L) : null;
    for (const s of [-1, 1]) {
      const g = add(add(CAM.p, mul(CAM.r, s * 2.5)), mul(CAM.u, -1.5));
      let dir = CAM.f;
      if (lp) {
        const dl = norm(sub(lp, g));
        if (dot(dl, CAM.f) > GIMBAL)
          dir = norm(add(dl, mul(norm([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]), 0.012)));
      }
      SBOLTS.push({ p: g, v: add(mul(dir, 420), SHIP.v), l: 1.8, mine: 1 });
    }
  }
  for (const t of TRAFFIC) {
    const k = (TIME * t.sp + t.ph) % 1;
    t.m.pos = add(t.A, mul(sub(t.B, t.A), k));
  }
  spinDebris(dt);
  yardTick(dt);
  const dC = len(sub(COURIER_POS, CAM.p));
  if (S.f.job && !S.f.raiders && dC < 700) spawnRaiders();
  if (S.f.pro === 4 && !S.f.proRaid && len(sub(CAM.p, H0)) > 1800) {
    S.f.proRaid = 1;
    RAIDERS = [0, 1].map(i => {
      const p = add(CAM.p, add(mul(CAM.f, -260), mul(CAM.r, (i - 0.5) * 120)));
      return { m: mesh(raiderQuads(), p, basis(sub(CAM.p, p)), 900, 12), hp: 3, cd: 2 + i, brk: 0, v: 30 };
    });
    toast(
      'Radio, ODA VESK: "Courier. You took my picket' +
        (S.f.proRoe === "saved" ? " and my Overseer" : "") +
        '. Keep them, then. Make it your coffin."<br><small>Two raiders, ' +
        clockDir(RAIDERS[0].m.pos) +
        ".</small>",
      5,
    );
  }
  for (let i = RAIDERS.length - 1; i >= 0; i--) {
    const R = RAIDERS[i],
      m = R.m;
    R.cd -= dt;
    R.brk -= dt;
    const to = sub(CAM.p, m.pos),
      d = len(to);
    let want = norm(to);
    if (R.brk > 0) want = R.away;
    else if (d < 60) {
      R.brk = 2 + Math.random();
      R.away = norm([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]);
    }
    m.f = norm(add(m.f, mul(want, dt * 1.6)));
    const b = basis(m.f, m.u);
    m.r = b.r;
    m.u = b.u;
    R.vel = mul(m.f, R.brk > 0 ? 75 : 55);
    m.v = R.vel;
    m.pos = add(m.pos, mul(R.vel, dt));
    R.aim = d < 560 && dot(m.f, norm(to)) > 0.88;
    if (R.cd <= 0 && d < 520 && dot(m.f, norm(to)) > 0.95) {
      R.cd = 1.1 + Math.random() * 0.8;
      snd("laser");
      const sp = 230;
      SBOLTS.push({ p: add(m.pos, mul(m.f, 6)), v: mul(norm(add(to, mul(SHIP.v, (d / sp) * 0.8))), sp), l: 3.2, big: 1 });
    }
  }
  for (let i = SBOLTS.length - 1; i >= 0; i--) {
    const b = SBOLTS[i];
    b.p = add(b.p, mul(b.v, dt));
    b.l -= dt;
    if (b.l <= 0) {
      SBOLTS.splice(i, 1);
      continue;
    }
    if (b.mine) {
      for (let j = RAIDERS.length - 1; j >= 0; j--) {
        const R = RAIDERS[j];
        if (len(sub(b.p, R.m.pos)) < 10) {
          SBOLTS.splice(i, 1);
          R.hp--;
          boom(b.p, 6, [4, 12]);
          snd("hit");
          if (R.hp <= 0) {
            boom(R.m.pos, 40, [4, 3, 2, 12, 15]);
            snd("boom");
            rumble(300, 0.6, 0.6);
            RAIDERS.splice(j, 1);
            if (SHIP.lock === R) SHIP.lock = null;
            if (!RAIDERS.length)
              toast('Radio: "Sky\'s clear. The Quiet Vote is drifting dead ahead. Stop close and suit up."', 3.5);
          }
          break;
        }
      }
    } else if (SHIP.evT <= 0 && len(sub(b.p, CAM.p)) < 6.5) {
      SBOLTS.splice(i, 1);
      if (!has("s4") || Math.random() < 0.5) S.shield--;
      hurtFlash();
      snd("hurt");
      rumble(250, 0.9, 0.5);
      if (S.shield <= 0 && S.f.pro === 4) {
        toast("The Red Tithe is crippled. A Guard patrol finds you and tows you in.", 4);
        S.shield = 10;
        proArrive();
        return;
      }
      if (S.shield <= 0) {
        toast("Your skiff is crippled. A Guard tug tows you into the Loading Bay.", 4);
        S.shield = 10;
        RAIDERS = [];
        S.f.raiders = 0;
        SBOLTS = [];
        goShip(true);
        return;
      }
    }
  }
  stepSpaceParts(dt, dt);
  const dD = len(sub(DOCK_PT, CAM.p)),
    spd = len(SHIP.v);
  if (dD < 70 && S.f.pro === 4)
    setPrompt(spd < 45 ? "Dock in the Loading Bay" : "Slow down to dock", () => {
      if (spd < 45) proArrive();
    });
  else if (dD < 70)
    setPrompt(spd < 45 ? "Dock in the Loading Bay" : "Slow down to dock", () => {
      if (spd < 45) {
        goShip(true);
        toast("Docked in the Loading Bay of the Concord. The hatch is in the cabin's south wall.", 3);
      }
    });
  else if (S.f.job && !S.f.core && dC < 170)
    setPrompt(
      RAIDERS.length ? "Raiders still out there" : spd > 8 ? "Stop the skiff to spacewalk (S to brake)" : "Suit up and spacewalk",
      () => {
        if (!RAIDERS.length && spd <= 8) goEVA();
      },
    );
  else if (!RAIDERS.length && len(sub(TENDER.pos, CAM.p)) < 110)
    setPrompt(spd > 20 ? "Slow down to hail the scrap tender" : "Hail the tender and sell your scrap", () => {
      if (spd <= 20) sellTender();
    });
  else if (!RAIDERS.length && nearYard(CAM.p) && (nearSalv(CAM.p) || { d: 1e9 }).d < 130)
    setPrompt(spd > 8 ? "Stop the skiff to suit up and cut salvage (S to brake)" : "Suit up and cut salvage", () => {
      if (spd <= 8) goEVA("yard");
    });
  else if (!RAIDERS.length && S.f.pro !== 4) setPrompt("Stand up and walk around the skiff", standUp);
  else setPrompt(null);
  if (nearYard(CAM.p) && !S.f.yardSeen) {
    S.f.yardSeen = 1;
    toast(
      "<b>THE BREAKERS</b><br><small>Where the fleet leaves the ships it gave up on. Tugs from every part of the fleet cut them up for scrap. Stop near a wreck to suit up and cut; the Union tender buys what you bring.</small>",
      6,
    );
  }
  put(
    "where",
    nearHollows(CAM.p) && S.f.pro >= 1 && S.f.pro < 6
      ? "THE LONG DARK"
      : nearHollows(CAM.p)
        ? "THE HOLLOWS · DEAD HULLS"
        : dC < 400 && S.f.job
          ? "NEAR THE COURIER QUIET VOTE"
          : nearYard(CAM.p)
            ? "THE BREAKERS · SHIP GRAVEYARD"
            : len(CAM.p) < 1800
              ? "THE CONCORD · APPROACH"
              : "OPEN VOID · FLEET HEADING 0-1-1",
  );
}
function marker(wp, col, label, brk, tid) {
  const c = camSpace(wp);
  const tag = $(tid || "tag");
  if (c[2] > 1) {
    const p = proj(c);
    if (p[0] > 4 && p[0] < W - 4 && p[1] > 4 && p[1] < H - 40) {
      const s = brk || 5;
      for (const [sx, sy] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ]) {
        px(p[0] + sx * s, p[1] + sy * s, col);
        px(p[0] + sx * (s - 1), p[1] + sy * s, col);
        px(p[0] + sx * s, p[1] + sy * (s - 1), col);
      }
      if (label) {
        tag.style.display = "block";
        const r = CVR;
        tag.style.left = r.left + p[0] * SCALE + "px";
        tag.style.top = r.top + (p[1] + s + 3) * SCALE + "px";
        tag.textContent = label;
      }
      return;
    }
  }
  const a = Math.atan2(-c[1], c[0]),
    ex = W / 2 + Math.cos(a) * (W / 2 - 14),
    ey = clamp(H / 2 + Math.sin(a) * (H / 2 - 14), 10, H - 50);
  for (let i = 0; i < 4; i++)
    for (let j = -i; j <= i; j++) {
      px(ex - Math.cos(a) * i - Math.sin(a) * j, ey - Math.sin(a) * i + Math.cos(a) * j, col);
    }
  if (label) {
    tag.style.display = "block";
    const r = CVR;
    tag.style.left = r.left + clamp(ex, 30, W - 30) * SCALE + "px";
    tag.style.top = r.top + (ey + 6) * SCALE + "px";
    tag.textContent = label;
  }
}
function renderFly() {
  // third person: render from a chase camera that trails the skiff, then hand CAM back to the ship
  const ship = CAM,
    dt = Math.max(FDT, 0.001),
    spd = len(SHIP.v);
  SHIP.bank += (-SHIP.yr * 0.32 - SHIP.bank) * Math.min(1, dt * 5);
  const ca = Math.cos(SHIP.bank),
    sa = Math.sin(SHIP.bank),
    vr = add(mul(ship.r, ca), mul(ship.u, sa)),
    vu = sub(mul(ship.u, ca), mul(ship.r, sa));
  SKIFF.pos = ship.p.slice();
  SKIFF.f = ship.f.slice();
  SKIFF.r = vr;
  SKIFF.u = vu;
  if (FLYVIEW === "chase") {
    // the offset is kept in the ship's frame, so the camera swings round smoothly when you turn and drops back as you speed up
    const back = 24 + spd * 0.05,
      want = [0, 7 - Math.min(1.5, spd * 0.008), -back],
      o = CHASE.off || (CHASE.off = want.slice());
    for (let i = 0; i < 3; i++) o[i] += (want[i] - o[i]) * Math.min(1, dt * 4);
    const lag = mul(SHIP.v, -0.012);
    CHASE.lu = CHASE.lu || ship.u.slice();
    CHASE.lu = norm(add(CHASE.lu, mul(sub(ship.u, CHASE.lu), Math.min(1, dt * 3))));
    const cp = add(add(add(ship.p, mul(ship.r, o[0])), add(mul(CHASE.lu, o[1]), mul(ship.f, o[2]))), lag);
    CHASE.p = CHASE.p && CHASE.snap !== false && CHASE.init ? add(CHASE.p, mul(sub(cp, CHASE.p), Math.min(1, dt * 9))) : cp;
    CHASE.init = true;
    const look = add(add(ship.p, mul(ship.f, 40)), mul(CHASE.lu, 5.5)),
      b = basis(sub(look, CHASE.p), CHASE.lu);
    CHASE.f = b.f;
    CHASE.r = b.r;
    CHASE.u = b.u;
    CAM = CHASE;
  }
  drawBackdrop();
  drawMeshes([
    ...ARKS,
    ...STN,
    ...YARDM(),
    ...(len(sub(ship.p, H0)) < 7000 ? hollowsMeshes() : []),
    COURIER,
    ...TRAFFIC.map(t => t.m),
    ...DEBRIS.map(d => d.m),
    ...RAIDERS.map(r => r.m),
    ...(FLYVIEW === "chase" ? [SKIFF] : []),
  ]);
  for (const b of SBOLTS) {
    const a = camSpace(b.p),
      e = camSpace(sub(b.p, mul(b.v, b.big ? 0.06 : 0.025)));
    if (a[2] > 1 && e[2] > 1) {
      const p = proj(a),
        q = proj(e);
      if (b.big) {
        line(p[0], p[1], q[0], q[1], 2);
        line(p[0] + 1, p[1], q[0] + 1, q[1], 2);
        line(p[0], p[1] + 1, q[0], q[1] + 1, 4);
        const r = Math.max(1, Math.min(4, 60 / a[2]));
        for (let y = -r; y <= r; y++)
          for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) px(p[0] + x, p[1] + y, x * x + y * y < r * r * 0.3 ? 12 : 4);
      } else line(p[0], p[1], q[0], q[1], b.mine ? 11 : 3);
    }
  }
  for (const p of PARTS) {
    const c = camSpace(p.p);
    if (c[2] > 1) {
      const q = proj(c);
      px(q[0], q[1], p.c);
      if (c[2] < 60) px(q[0] + 1, q[1], p.c);
    }
  }
  $("tag").style.display = $("tag2").style.display = "none";
  for (const R of RAIDERS) {
    const fl = R.aim && ((TIME * 8) | 0) % 2;
    marker(R.m.pos, fl ? 12 : 2, null, R === SHIP.lock ? 0 : 4);
  }
  drawLock(ship);
  const tgt = !S.f.job || S.f.core ? DOCK_PT : COURIER_POS;
  if (tgt)
    marker(
      tgt,
      4,
      (tgt === COURIER_POS ? "QUIET VOTE " : S.f.pro === 4 ? "THE CONCORD · LOADING BAY " : "LOADING BAY ") +
        Math.round(len(sub(tgt, ship.p))) +
        "M",
    );
  if (!RAIDERS.length && S.f.pro !== 4) {
    if (!nearYard(ship.p)) marker(YARD, 3, "THE BREAKERS " + Math.round(len(sub(YARD, ship.p))) + "M", 5, "tag2");
    else {
      const t = len(sub(TENDER.pos, ship.p)),
        ns = nearSalv(ship.p);
      if (ns && ns.d < t) marker(ns.s.p, 3, "SALVAGE " + Math.round(ns.d) + "M", 4, "tag2");
      else marker(TENDER.pos, 3, "SCRAP TENDER " + Math.round(t) + "M", 5, "tag2");
    }
  }
  if (FLYVIEW === "chase") drawChaseHud(ship, spd);
  else drawCockpit();
  CAM = ship;
}
// the lock: red brackets that tighten on the target, its hull, and the lead pip where your guns are leading it
function drawLock(ship) {
  const L = SHIP.lock;
  let warn = RAIDERS.some(R => R.aim);
  if (warn) {
    $("stealth").style.display = "block";
    $("stealth").style.color = "#ef7d57";
    $("stealth").textContent = ((TIME * 3) | 0) % 2 ? "INCOMING · DODGE (DOUBLE-TAP A/D)" : "INCOMING";
    if (((TIME * 2.5) | 0) !== SHIP.wb) {
      SHIP.wb = (TIME * 2.5) | 0;
      sfx("alert", 0.25);
    }
  } else $("stealth").style.display = "none";
  if (!L) return;
  const c = camSpace(L.m.pos);
  if (c[2] < 1) return;
  const p = proj(c),
    x = p[0] | 0,
    y = p[1] | 0,
    r = Math.max(6, Math.min(26, 500 / c[2])) | 0,
    col = ((TIME * 4) | 0) % 2 ? 2 : 12;
  for (const [sx, sy] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ])
    for (let i = 0; i < 4; i++) {
      px(x + sx * r - sx * i, y + sy * r, col);
      px(x + sx * r, y + sy * r - sy * i, col);
    }
  for (let i = 0; i < 3; i++) for (let k = 0; k < 12; k++) px(x - 6 + k, y + r + 3, k < L.hp * 4 ? 2 : 15);
  const lp = leadPt(L),
    lc = camSpace(lp);
  if (lc[2] > 1) {
    const q = proj(lc),
      inG = dot(norm(sub(lp, ship.p)), ship.f) > GIMBAL;
    for (let a = 0; a < 16; a++) {
      const t = (a / 16) * Math.PI * 2;
      px(q[0] + Math.cos(t) * 3, q[1] + Math.sin(t) * 3, inG ? 12 : 13);
    }
    px(q[0], q[1], inG ? 12 : 13);
    line(x, y, q[0], q[1], 15);
  }
  const tg = $("tag2");
  tg.style.display = "block";
  const rr = CVR;
  tg.style.left = rr.left + x * SCALE + "px";
  tg.style.top = rr.top + (y - r - 11) * SCALE + "px";
  tg.textContent = "LOCK · " + Math.round(c[2]) + "M" + (dot(norm(sub(lp, ship.p)), ship.f) > GIMBAL ? " · GUNS ON" : "");
}
function drawChaseHud(ship, spd) {
  // aiming reticle where your guns converge, plus a nearer pip so you can read the ship's heading
  for (const [dist, big] of [
    [260, 1],
    [60, 0],
  ]) {
    const c = camSpace(add(ship.p, mul(ship.f, dist)));
    if (c[2] < 1) continue;
    const q = proj(c),
      x = q[0] | 0,
      y = q[1] | 0;
    if (big) {
      for (const [a, b] of [
        [-6, -6],
        [6, -6],
        [-6, 6],
        [6, 6],
      ]) {
        px(x + a, y + b, 12);
        px(x + a - Math.sign(a), y + b, 12);
        px(x + a, y + b - Math.sign(b), 12);
      }
      px(x, y, 12);
    } else {
      px(x - 2, y, 13);
      px(x + 2, y, 13);
      px(x, y - 2, 13);
      px(x, y + 2, 13);
    }
  }
  // radar, speed and shields along the bottom
  const rx = W / 2;
  radar(ship, H - 14);
  const sv = Math.round((spd / 170) * 30);
  for (let i = 0; i < 30; i++) {
    px(rx - 24 - i * 2, H - 8, i < sv ? (i > 20 ? 4 : 5) : 15);
    px(rx - 24 - i * 2, H - 9, i < sv ? (i > 20 ? 4 : 5) : 15);
  }
  for (let i = 0; i < 10; i++)
    for (let k = 0; k < 3; k++) {
      px(rx + 24 + i * 4 + k, H - 8, S.shield > i ? 11 : 2);
      px(rx + 24 + i * 4 + k, H - 9, S.shield > i ? 11 : 2);
    }
}
// top-down radar around the ship's heading: the dock, the courier and any raiders
function radar(o, ry) {
  const rx = W / 2,
    R = 12;
  for (let a = 0; a < 64; a++) {
    const t = (a / 64) * Math.PI * 2;
    px(rx + Math.cos(t) * R, ry + Math.sin(t) * R * 0.6, 7);
  }
  px(rx, ry, 12);
  const blip = (wp, c) => {
    const d = sub(wp, o.p),
      x = dot(d, o.r),
      z = dot(d, o.f),
      k = Math.min(1, len(d) / 1200) / (Math.hypot(x, z) || 1);
    px(rx + x * k * R, ry - z * k * R * 0.6, c);
    px(rx + x * k * R + 1, ry - z * k * R * 0.6, c);
  };
  blip(DOCK_PT, 5);
  blip(COURIER_POS, 4);
  blip(YARD, 3);
  for (const r of RAIDERS) blip(r.m.pos, 2);
}
function drawCockpit() {
  const D = 34;
  ZBUF.fill(0);
  fillPoly(
    [
      [0, H, 9],
      [0, H - D + 6, 9],
      [64, H - D, 9],
      [W - 64, H - D, 9],
      [W, H - D + 6, 9],
      [W, H, 9],
    ],
    15,
    0.4,
  );
  line(0, H - D + 6, 64, H - D, 14);
  line(64, H - D, W - 64, H - D, 14);
  line(W - 64, H - D, W, H - D + 6, 14);
  fillPoly(
    [
      [0, 0, 9],
      [11, 0, 9],
      [66, H - D, 9],
      [56, H - D, 9],
    ],
    15,
    0.8,
  );
  fillPoly(
    [
      [W, 0, 9],
      [W - 11, 0, 9],
      [W - 66, H - D, 9],
      [W - 56, H - D, 9],
    ],
    15,
    0.8,
  );
  fillPoly(
    [
      [0, 0, 9],
      [W, 0, 9],
      [W, 5, 9],
      [0, 5, 9],
    ],
    15,
    0.8,
  );
  line(11, 0, 66, H - D, 14);
  line(W - 11, 0, W - 66, H - D, 14);
  // radar
  radar(CAM, H - 15);
  for (let i = 0; i < 6; i++) px(84 + i * 6, H - 12, ((TIME * 3 + i) | 0) % 3 === 0 ? 5 : 7);
  for (let i = 0; i < 6; i++) px(W - 84 - i * 6, H - 12, S.shield > i * 1.7 ? 11 : 2);
  for (const [x, y] of [
    [-4, 0],
    [-3, 0],
    [3, 0],
    [4, 0],
    [0, -3],
    [0, 3],
  ])
    px(W / 2 + x, H / 2 + y, 12);
}
// ===== the Breakers: a ship graveyard out past the Concord. Ships the fleet gave up on drift here, and crews from every
// part of the fleet come out in tugs to cut them up. A broken ring, a gutted hull, a ship snapped in two, and the junk between =====
const YS = 3,
  YARD = [-5600, -900, 5200],
  YB = basis(norm(YARD)),
  YD = v => add(add(mul(YB.r, v[0]), mul(YB.u, v[1])), mul(YB.f, v[2])),
  YW = v => add(YARD, YD(v));
const invW = (m, w) => {
  const d = sub(w, m.pos);
  return [dot(d, m.r), dot(d, m.u), dot(d, m.f)];
};
// a hull stripped down to its ribs: square frames every 40 m, plates missing, decks open to space; brk: which end snapped off (1: +z, -1: -z, 2: both)
function hullQuads(L, X, Y, strip, brk, paint) {
  const q = [],
    SG = 40,
    n = Math.max(2, Math.round(L / SG)),
    z0 = (-n * SG) / 2;
  for (let k = 0; k <= n; k++) {
    const z = z0 + k * SG,
      end = ((brk === 1 || brk === 2) && k >= n - 1) || ((brk === -1 || brk === 2) && k <= 1);
    for (const [x, y, sx, sy] of [
      [0, Y / 2, X + 6, 6],
      [0, -Y / 2, X + 6, 6],
      [X / 2, 0, 6, Y],
      [-X / 2, 0, 6, Y],
    ])
      if (!end || rnd() < 0.45) box(q, x, y, z, sx, sy, 5, 15);
    if (k === n) break;
    for (const [x, y, sx, sy, m] of [
      [0, Y / 2 + 1.5, X - 6, 3, 12],
      [0, -Y / 2 - 1.5, X - 6, 3, 12],
      [X / 2 + 1.5, 0, 3, Y - 6, 3],
      [-X / 2 - 1.5, 0, 3, Y - 6, 3],
    ]) {
      if (rnd() < (end ? strip + 0.3 : strip)) continue;
      const ln = end ? SG * (0.25 + rnd() * 0.7) : SG - 4,
        zz = (brk === -1 || brk === 2) && k <= 1 ? z + SG - 2 - ln / 2 : z + 2 + ln / 2;
      box(q, x, y, zz, sx, sy, ln, rnd() < 0.14 ? paint : rnd() < 0.12 ? 1 : (k + (x > 0)) % 2 ? 13 : 14, 0, 0, m);
    }
    if (rnd() < 0.75) box(q, 0, -Y / 6, z + SG / 2, X - 10, 2, SG - 5, 15, 0, 0, 12); // a deck, open to space
    if (rnd() < 0.18) box(q, (rnd() - 0.5) * X * 0.6, -Y / 6 + 1.6, z + SG / 2, 3, 1, 3, rnd() < 0.5 ? 2 : 3, 1, 0, 4);
    if (k % 3 === 1) box(q, (k % 2 ? 1 : -1) * (X / 2 + 4), Y / 2 + 4, z, 4, 4, 4, k % 6 === 1 ? 2 : 12, 1);
  } // claim beacons and work floods            // an emergency lamp still dying inside
  if (brk !== -1 && brk !== 2) {
    box(q, 0, 0, z0 - 28, X * 0.75, Y * 0.75, 56, 14);
    box(q, 0, 0, z0 - 62, X * 0.4, Y * 0.4, 12, 15);
  } // the bow, still whole
  if (brk !== 1 && brk !== 2) for (const s of [-1, 1]) box(q, (s * X) / 4, 0, -z0 + 22, X / 3, X / 3, 44, 15); // engine bells, cold for years
  return q;
}
// a broken arc of habitat ring, plates peeled off and the ribs showing through
function arcQuads(Rb, r, a0, a1) {
  const q = [],
    N = 46,
    n = 8,
    P = (t, f, rr) => [(Rb + rr * Math.cos(f)) * Math.cos(t), rr * Math.sin(f), (Rb + rr * Math.cos(f)) * Math.sin(t)],
    Nm = (t, f) => [Math.cos(f) * Math.cos(t), Math.sin(f), Math.cos(f) * Math.sin(t)];
  for (let i = 0; i < N; i++) {
    const t0 = a0 + ((a1 - a0) * i) / N,
      t1 = a0 + ((a1 - a0) * (i + 1)) / N,
      end = i < 2 || i > N - 3;
    for (let j = 0; j < n; j++) {
      const f0 = ((j - 0.5) / n) * Math.PI * 2,
        f1 = ((j + 0.5) / n) * Math.PI * 2,
        nm = Nm((t0 + t1) / 2, (f0 + f1) / 2);
      if (rnd() < (end ? 0.55 : 0.27)) continue;
      const c = rnd() < 0.1 ? 1 : (i + j) % 2 ? 13 : 14;
      q.push({ n: nm, v: [P(t0, f0, r), P(t0, f1, r), P(t1, f1, r), P(t1, f0, r)], col: c, em: 0 });
      q.push({ n: mul(nm, -1), v: [P(t1, f0, r - 2), P(t1, f1, r - 2), P(t0, f1, r - 2), P(t0, f0, r - 2)], col: 15, em: 0 }); // the inside of the plate
      if (rnd() < 0.05)
        q.push({
          n: nm,
          v: [
            P(t0 + (t1 - t0) * 0.3, f0 + 0.1, r + 0.6),
            P(t0 + (t1 - t0) * 0.3, f0 + 0.25, r + 0.6),
            P(t0 + (t1 - t0) * 0.5, f0 + 0.25, r + 0.6),
            P(t0 + (t1 - t0) * 0.5, f0 + 0.1, r + 0.6),
          ],
          col: rnd() < 0.5 ? 2 : 3,
          em: 1,
        });
    }
    if (i % 3 === 0)
      for (let j = 0; j < n; j++) {
        const f0 = (j / n) * Math.PI * 2,
          f1 = ((j + 1) / n) * Math.PI * 2,
          tt = t0 + (t1 - t0) * 0.15; // a rib
        q.push({
          n: Nm(t0, (f0 + f1) / 2),
          v: [P(t0, f0, r + 3), P(t0, f1, r + 3), P(tt, f1, r + 3), P(tt, f0, r + 3)],
          col: 15,
          em: 0,
        });
      }
  }
  return q;
}
function tugQuads(col) {
  const q = [];
  loft(
    q,
    HULLP,
    [
      [-8, 3.6, 3],
      [-6, 4.6, 3.6],
      [5, 4.6, 3.6],
      [8, 3, 2.6],
    ],
    alt(14, 13),
  );
  loft(
    q,
    OCT,
    [
      [0, 0.2, 0.1, 0, 3.4],
      [1, 2.6, 1, 0, 4.2],
      [5, 2.2, 0.8, 0, 4],
      [6, 0.2, 0.1, 0, 3.4],
    ],
    11,
    1,
  );
  for (const x of [-1.3, 1.3]) nozzle(q, x, 0, -8.2, 1.05);
  loft(
    q,
    OCT,
    [
      [8, 1, 1],
      [13, 0.8, 0.8],
    ],
    15,
  );
  mirror(s => {
    loft(
      q,
      OCT,
      [
        [8, 0.5, 0.5, s * 3, -2],
        [15, 0.4, 0.4, s * 3, -2],
      ],
      15,
    );
    box(q, s * 3, -2, 15.2, 0.8, 0.8, 0.4, 4, 1);
    box(q, s * 4.65, 0, 0, 0.3, 2.4, 9, col, 1, 0, s > 0 ? 1 : 2);
  });
  box(q, 0, 3.9, -5, 1, 0.6, 1, 12, 1, 0, 4);
  return q;
}
function tenderQuads() {
  const q = [];
  box(q, 0, 0, 0, 70, 22, 110, 13);
  box(q, 0, 14, -20, 40, 8, 40, 14);
  box(q, 0, 0, -58, 50, 16, 8, 15);
  for (let z = -48; z <= 48; z += 8)
    for (const s of [-1, 1]) {
      box(q, s * 35.3, 4, z, 0.5, 3, 5, rnd() < 0.7 ? 4 : 12, 1, 0, s > 0 ? 1 : 2);
    } // lit windows: someone lives here
  box(q, 0, 11.3, 30, 60, 0.5, 40, 15, 0, 0, 4);
  for (let x = -26; x <= 26; x += 13) box(q, x, 11.8, 30, 6, 0.5, 2, 5, 1, 0, 4); // the cargo deck, green guide lights
  box(q, 20, 24, 10, 4, 30, 4, 15);
  box(q, 20, 38, 30, 4, 4, 44, 15);
  box(q, 20, 34, 52, 2, 8, 2, 15);
  box(q, 20, 29.5, 52, 4, 1, 4, 12, 1, 0, 8); // a crane with a floodlight
  for (const x of [-12, -6, 0, 6, 12]) nozzle(q, x, 0, -55.4, 2.8);
  return q;
}
function bargeQuads() {
  const q = [];
  loft(
    q,
    HULLP,
    [
      [-28, 7, 3],
      [-24, 8, 3.2],
      [22, 8, 3.2],
      [28, 5, 2.4],
    ],
    alt(14, 15),
  );
  loft(
    q,
    OCT,
    [
      [18, 0.2, 0.1, 0, 3],
      [19, 3.6, 1.6, 0, 4.6],
      [25, 3, 1.2, 0, 4.2],
      [26, 0.2, 0.1, 0, 3.4],
    ],
    13,
  );
  box(q, 0, 6.4, 22, 5, 0.3, 3, 10, 1, 0, 4);
  for (const [x, z, s] of [
    [-3, -10, 11],
    [4, 4, 9],
    [-2, 12, 8],
  ])
    box(q, x, 3 + s / 2, z, s, s * 0.8, s * 1.2, rnd() < 0.5 ? 1 : 14, 0, rnd() * 0.4);
  for (const s of [-1, 1]) nozzle(q, s * 5, 0, -28.5, 1.45);
  box(q, 8.2, 0, 0, 0.4, 2, 8, 4, 1, 0, 1);
  box(q, -8.2, 0, 0, 0.4, 2, 8, 4, 1, 0, 2);
  return q;
}
function junkQuads() {
  const q = [],
    cl = [
      [-430, 420, -60, 180, 200],
      [0, -620, 0, 240, 90],
      [60, 120, 40, 500, 260],
      [-200, -260, 0, 500, 350],
      [650, 400, -100, 200, 260],
      [-750, -100, 50, 150, 300],
    ];
  for (const [cx, cy, cz, sx, sy] of cl)
    for (let i = 0; i < 90; i++) {
      const s = (1.5 + Math.pow(rnd(), 2.5) * 16) * 2;
      box(
        q,
        (cx + (rnd() - 0.5) * sx * 2) * YS,
        (cy + (rnd() - 0.5) * sy * 2) * YS,
        (cz + (rnd() - 0.5) * 260) * YS,
        s,
        s * (0.2 + rnd() * 0.8),
        s * (0.5 + rnd()),
        rnd() < 0.15 ? 1 : rnd() < 0.5 ? 14 : 15,
        0,
        rnd() * 3,
      );
    }
  return q;
}
const yb = (f, u) => {
  const b = basis(YD(f), YD(u));
  return b;
};
seed = 211;
const Y_PIECES = [
  // [name, kind, centre (yard space), forward, up, size...]
  { n: "ring", c: [-40, 650, -80], f: [0, 1, 0.15], u: [0, -0.15, 1], Rb: 290, r: 34, a0: -0.35, a1: 3.7 },
  { n: "gutted", c: [40, 150, 0], f: [1, 0.12, 0.22], u: [0, 1, 0], L: 720, X: 110, Y: 90, strip: 0.45, brk: 0, paint: 7 },
  { n: "halfA", c: [-540, -640, 90], f: [1, -0.06, 0.1], u: [0, 1, 0.1], L: 440, X: 130, Y: 110, strip: 0.28, brk: 1, paint: 8 },
  {
    n: "halfB",
    c: [450, -660, -40],
    f: [1, 0.12, -0.18],
    u: [0.35, 1, 0],
    L: 400,
    X: 130,
    Y: 110,
    strip: 0.32,
    brk: -1,
    paint: 8,
  },
  {
    n: "frag1",
    c: [-370, -200, 120],
    f: [0.6, 0.5, 0.3],
    u: [0, 1, 0],
    L: 120,
    X: 54,
    Y: 44,
    strip: 0.4,
    brk: 2,
    paint: 1,
    tumble: 0.05,
  },
  {
    n: "frag2",
    c: [390, -330, -70],
    f: [-0.5, 0.8, 0.2],
    u: [1, 0, 0],
    L: 100,
    X: 46,
    Y: 40,
    strip: 0.4,
    brk: 2,
    paint: 1,
    tumble: -0.04,
  },
];
const scaleQ = (q, k) => {
  for (const o of q) o.v = o.v.map(v => mul(v, k));
  return q;
};
for (const p of Y_PIECES) {
  const b = yb(p.f, p.u);
  p.m = p.Rb
    ? mesh(scaleQ(arcQuads(p.Rb, p.r, p.a0, p.a1), YS), YW(mul(p.c, YS)), b, 20000, (p.Rb + p.r + 20) * YS)
    : mesh(scaleQ(hullQuads(p.L, p.X, p.Y, p.strip, p.brk, p.paint), YS), YW(mul(p.c, YS)), b, 20000, (p.L / 2 + 80) * YS);
  for (const k of ["L", "X", "Y", "Rb", "r"]) if (p[k]) p[k] *= YS;
  if (p.tumble) p.b0 = { r: p.m.r, u: p.m.u, f: p.m.f };
}
const YP = Object.fromEntries(Y_PIECES.map(p => [p.n, p]));
const Y_JUNK = mesh(junkQuads(), YARD, YB, 15000, 900 * YS);
const TENDER = mesh(tenderQuads(), YW([900, 1050, -600]), yb([-1, 0, 0.4], [0, 1, 0]), 6000, 90);
// spots on a hull: [piece, side (0 +x, 1 -x, 2 +y, 3 -y), along (-1..1), across (-1..1)] -> a world point and the way out
function yardSpot(pn, side, a, c) {
  const p = YP[pn],
    m = p.m;
  if (p.Rb) {
    const t = p.a0 + (p.a1 - p.a0) * (a * 0.5 + 0.5),
      rr = p.Rb + p.r + 1;
    return { p: toW(m, [rr * Math.cos(t), 0, rr * Math.sin(t)]), n: norm(add(mul(m.r, Math.cos(t)), mul(m.f, Math.sin(t)))) };
  }
  const l = [0, 0, a * p.L * 0.42],
    ax = side >> 1,
    sg = side & 1 ? -1 : 1;
  l[ax] = sg * ((ax ? p.Y : p.X) / 2 + 3);
  l[1 - ax] = c * (ax ? p.X : p.Y) * 0.35;
  const nl = [0, 0, 0];
  nl[ax] = sg;
  return { p: toW(m, l), n: norm(add(mul(m.r, nl[0]), mul(m.u, nl[1]))) };
}
// the crews at work: tugs from all over the fleet, each with a torch going
const Y_CREWS = [
  ["gutted", 0, 0.5, 0.2, "Salvage Union", 4],
  ["gutted", 2, -0.4, 0, "Foundry Hulls", 3],
  ["halfA", 3, 0.2, -0.3, "Unregistered", 2],
  ["halfB", 0, -0.2, 0.3, "Ark Meridian", 5],
  ["ring", 0, 0.3, 0, "Lantern Reach", 11],
  ["halfA", 2, -0.6, 0.2, "Outer Drift", 10],
].map(([pn, s, a, c, who, col]) => {
  const sp = yardSpot(pn, s, a, c),
    pos = add(sp.p, mul(sp.n, 13));
  return {
    who,
    torch: sp.p,
    m: mesh(tugQuads(col), pos, basis(mul(sp.n, -1), Math.abs(sp.n[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0]), 900, 12),
  };
});
// open salvage: free for anyone who suits up and cuts; each spot gives once a day
const Y_SALV = [
  ["gutted", 1, -0.7, 0.3],
  ["gutted", 3, 0.1, -0.2],
  ["gutted", 2, 0.75, 0.1],
  ["gutted", 0, -0.2, -0.3],
  ["halfA", 0, -0.5, 0.2],
  ["halfA", 1, 0.4, -0.1],
  ["halfA", 2, 0.6, -0.3],
  ["halfB", 1, 0.3, 0.2],
  ["halfB", 2, -0.6, 0],
  ["halfB", 3, 0.5, -0.2],
  ["ring", 0, -0.7, 0],
  ["ring", 0, 0.85, 0],
  ["ring", 0, 0, 0],
  ["gutted", 1, 0.4, -0.3],
  ["halfA", 3, -0.2, 0.2],
  ["halfB", 0, 0.6, -0.2],
].map(([pn, s, a, c], i) => ({ id: i, ...yardSpot(pn, s, a, c) }));
const BARGES = [0, 1, 2].map(i => ({
  A: YW([-600 + i * 480, -360, -2000]),
  B: add(DOCK_PT, [i * 60 - 60, -40, 260 + i * 40]),
  ph: i * 2.1,
  sp: 0.018 + i * 0.004,
  m: mesh(bargeQuads(), YARD.slice(), null, 2500, 30),
}));
const YARDM = () => [...Y_PIECES.map(p => p.m), Y_JUNK, TENDER, ...Y_CREWS.map(c => c.m), ...BARGES.map(b => b.m)];
const SCRAP = ["plate", "copper", "circuit", "powercell", "gyro", "coupling", "navcore", "nameplate"],
  SCRAPW = [26, 20, 18, 10, 10, 7, 6, 3];
const yardDay = () => Math.floor((S.clock - 360) / 1440);
const salvOpen = s => (S.f.salv || {})[s.id] !== yardDay();
function nearSalv(p) {
  let best = null,
    bd = 1e9;
  for (const s of Y_SALV) {
    if (!salvOpen(s)) continue;
    const d = len(sub(s.p, p));
    if (d < bd) {
      bd = d;
      best = s;
    }
  }
  return best && { s: best, d: bd };
}
function cutSalvage(s) {
  S.f.salv = S.f.salv || {};
  S.f.salv[s.id] = yardDay();
  const got = [];
  for (let k = 0; k < 2 + (rnd() < 0.4 ? 1 : 0); k++) {
    let r = Math.random() * SCRAPW.reduce((a, b) => a + b),
      i = 0;
    while ((r -= SCRAPW[i]) > 0) i++;
    addItem(SCRAP[i]);
    got.push(CI[SCRAP[i]].n);
  }
  if (Math.random() < 0.15) {
    addItem("implwreck");
    got.push("a dead module!");
  }
  boom(s.p, 24, [4, 3, 12]);
  snd("boom");
  rumble(200, 0.5, 0.4);
  toast("<b>Salvage cut loose</b><br><small>" + got.join(", ") + "</small>", 3);
}
// the tender buys scrap at Union rates, no questions asked
function sellTender() {
  let n = 0,
    cr = 0;
  for (const id of SCRAP) {
    const k = (S.items || {})[id] || 0;
    if (!k) continue;
    n += k;
    cr += Math.round(CI[id].v * 0.9 * (has("f2") ? 1.25 : 1)) * k;
    delete S.items[id];
  }
  if (!n) return toast('Tender: "Nothing in your hold, drifter. Suit up and cut something."', 3);
  S.cr += cr;
  snd("blip");
  if (cr >= 40) addRep("union", 1);
  toast(
    "<b>Sold " +
      n +
      " pieces of scrap to the tender: +" +
      cr +
      ' cr</b><br><small>"Union rates. Mind the torches on your way out."</small>',
    3.5,
  );
}
// collisions: hull boxes and the ring's tube
function yardHit(p) {
  const out = (n, d) => ({ n: norm(n), d });
  for (const pc of Y_PIECES) {
    const m = pc.m,
      l = invW(m, p);
    if (pc.Rb) {
      const rr = Math.hypot(l[0], l[2]);
      let t = Math.atan2(l[2], l[0]);
      if (t < pc.a0) t += Math.PI * 2;
      if (t > pc.a1) continue;
      const dr = rr - pc.Rb,
        d = Math.hypot(dr, l[1]),
        R = pc.r + 4;
      if (d < R) {
        const nl = [(l[0] / rr) * dr, l[1], (l[2] / rr) * dr];
        return out(add(add(mul(m.r, nl[0]), mul(m.u, nl[1])), mul(m.f, nl[2])), R - d);
      }
      continue;
    }
    if (pc.tumble) continue;
    const h = [pc.X / 2 + 5, pc.Y / 2 + 5, pc.L / 2 + (pc.brk === 0 ? 70 : 30) * YS];
    if (Math.abs(l[0]) < h[0] && Math.abs(l[1]) < h[1] && Math.abs(l[2]) < h[2]) {
      const pen = h.map((v, i) => v - Math.abs(l[i])),
        i = pen.indexOf(Math.min(...pen)),
        ax = [m.r, m.u, m.f][i];
      return out(mul(ax, Math.sign(l[i]) || 1), pen[i]);
    }
  }
  {
    const l = invW(TENDER, p);
    const h = [40, 20, 62];
    if (Math.abs(l[0]) < h[0] && Math.abs(l[1]) < h[1] && Math.abs(l[2]) < h[2]) {
      const pen = h.map((v, i) => v - Math.abs(l[i])),
        i = pen.indexOf(Math.min(...pen));
      return out(mul([TENDER.r, TENDER.u, TENDER.f][i], Math.sign(l[i]) || 1), pen[i]);
    }
  }
  return null;
}
// every frame out there: torches spark, loose bits turn, barges haul scrap to the Concord and back
function yardTick(dt) {
  for (const p of Y_PIECES)
    if (p.tumble) {
      const b = p.b0,
        t = TIME * p.tumble,
        ax = p.b0.u;
      p.m.r = rotAx(b.r, ax, t);
      p.m.f = rotAx(b.f, ax, t);
    }
  for (const b of BARGES) {
    const w = TIME * b.sp + b.ph,
      k = 0.5 - 0.5 * Math.cos(w),
      dir = Math.sin(w) >= 0 ? 1 : -1,
      bs = basis(mul(sub(b.B, b.A), dir));
    b.m.pos = add(b.A, mul(sub(b.B, b.A), k));
    b.m.f = bs.f;
    b.m.r = bs.r;
    b.m.u = bs.u;
  }
  if (len(sub(YARD, CAM.p)) > 7000) return;
  for (const c of Y_CREWS) {
    if (Math.sin(TIME * 1.7 + c.torch[0]) < -0.4) continue;
    for (let i = 0; i < 2; i++)
      PARTS.push({
        p: c.torch.slice(),
        v: mul(norm([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]), 6 + Math.random() * 22),
        l: 0.25 + Math.random() * 0.5,
        c: Math.random() < 0.5 ? 4 : Math.random() < 0.5 ? 3 : 12,
      });
  }
}
const nearYard = p => len(sub(YARD, p)) < 4800;
// walking around your own skiff: docked at the spire, or adrift wherever you left the controls
// things aboard your skiff: look at one to see what it is, E to use it
const RADIO = [
  '"...convoy six, hold your lane, the Concord has traffic at the bay..."',
  '"...Guard to all ships: a Kindled sighting on the Calyx. Check your neighbours\' hands..."',
  '"...Burn on schedule, the beam to the Calyx and the Warren hulls is raised for one day, ration your lamps..."',
  '"...anyone with spare filters, the Calyx is trading three for one..."',
  '"...Guard notice: Unvoted raiders sighted past the outer ring. Fly in pairs..."',
  '"...this is Ark Meridian, all quiet. Goodnight, fleet..."',
  '"...Union tender at the Breakers, buying plate, wire and couplings. Torches stay off the tagged hulls..."',
  '"...Foundry crew to anyone at the Breakers: the snapped hauler\'s reactor is ours, hands off..."',
];
const SHIP_USE = [
  {
    x: 2.0,
    y: 19.35,
    n: "Power core",
    a: "Recharge the shields",
    f: () => {
      if (S.shield >= 10) return toast("The shields are already at full charge.", 2);
      S.shield = 10;
      snd("blip");
      toast("You reroute the core. The skiff's shields are back to full.", 2.5);
    },
  },
  {
    x: 2.0,
    y: 22.8,
    n: "Coolant lines",
    a: "Check them",
    f: () => toast("Coolant for the engine. Warm, humming, holding. Nothing to fix.", 2.5),
  },
  {
    x: 6.3,
    y: 19.32,
    n: "Bunk",
    a: "Rest (+2 health, wake up here if you black out)",
    f: () => {
      S.f.bunk = 1;
      S.hp = Math.min(S.maxHp, S.hp + 2);
      S.mur = 0;
      S.sus = Math.max(0, (S.sus || 0) - 15);
      snd("blip");
      toast("You lie down for a while. You'll wake up here if you ever black out.", 3);
    },
  },
  {
    x: 8.6,
    y: 19.32,
    n: "Med pod",
    a: "Heal to full",
    f: () => {
      if (S.hp >= S.maxHp) return toast("You're in one piece already.", 2);
      S.hp = S.maxHp;
      snd("blip");
      toast("The pod hisses shut. A minute later you step out patched up. Health full.", 3);
    },
  },
  {
    x: 6.0,
    y: 22.8,
    n: "Armoury locker",
    a: "Restock pistol cells",
    f: () => {
      if (!S.hasSupp) {
        S.hasSupp = S.supp = 1;
        GUNM = gunModel(LOOK, S.supp);
        sfx("reload");
        return toast(
          "<b>Suppressor</b><br><small>There's one in the locker. You screw it on: quieter shots, a smaller flash, a little less punch. Take it off in your pack (I).</small>",
          4,
        );
      }
      if (S.mag >= MAGN() && S.res >= 48) return toast("Your cells are already topped up.", 2);
      S.mag = MAGN();
      S.res = Math.max(S.res, 48);
      sfx("reload");
      toast("Cells topped up: 12 / " + S.res + ".", 2);
    },
  },
  {
    x: 10.6,
    y: 19.2,
    n: "Galley",
    a: "Brew stim tea (move faster for 60 s)",
    f: () => {
      S.tea = 60;
      snd("blip");
      toast("Bitter and hot. Your legs feel lighter. Faster movement for 60 seconds.", 3);
    },
  },
  { x: 10.8, y: 22.85, n: "Ship's log", a: "Read your current job", f: () => toast("<b>Ship's log</b><br>" + objective(), 4) },
  {
    x: 14.0,
    y: 19.23,
    n: "Nav console",
    a: "Check the star chart",
    f: () => {
      const p = S.f.shipDocked ? DOCK_PT : S.flySave.p,
        km = q => Math.round(len(sub(q, p))) + " m";
      toast(
        "<b>Star chart</b><br>" +
          (S.f.shipDocked ? "Docked in the Loading Bay of the Concord." : "The Concord's Loading Bay: " + km(DOCK_PT)) +
          (S.f.job && !S.f.core ? "<br>Courier Quiet Vote: " + km(COURIER_POS) : "") +
          "<br>The Breakers (ship graveyard): " +
          km(YARD) +
          (S.f.pilAsk ? "<br>Brightest hull off the observation walk: LANTERN OF CALYX, hospital ark" : ""),
        4,
      );
      if (S.f.pilAsk) S.f.shipName = 1;
    },
  },
  {
    x: 14.0,
    y: 22.77,
    n: "Comms console",
    a: "Listen to the fleet radio",
    f: () => {
      snd("blip");
      toast(RADIO[((TIME / 4) | 0) % RADIO.length], 4);
    },
  },
];
function levelThing() {
  let best = null,
    bd = 1.5;
  for (const u of CUR.things) {
    const dx = u.x - P.x,
      dy = u.y - P.y,
      d = Math.hypot(dx, dy) || 0.01;
    if (d < bd && (dx * Math.cos(P.a) + dy * Math.sin(P.a)) / d > 0.5) {
      bd = d;
      best = u;
    }
  }
  return best;
}
function shipThing() {
  let best = null,
    bd = 1.5;
  for (const u of SHIP_USE) {
    const dx = u.x - P.x,
      dy = u.y - P.y,
      d = Math.hypot(dx, dy);
    if (d < bd && (dx * Math.cos(P.a) + dy * Math.sin(P.a)) / d > 0.5) {
      bd = d;
      best = u;
    }
  }
  return best;
}
function shipRoom(x) {
  return x < 4.5 ? "ENGINE ROOM" : x < 12 ? "CABIN" : "COCKPIT";
}
function standUp() {
  if (S.f.pro === 4) return toast("No time. The Concord has to hear this.", 2);
  if (RAIDERS.length) return toast("Not with raiders on your tail.", 2);
  leaveHelm();
}
