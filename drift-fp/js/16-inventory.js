// ===== inventory: what you carry, opened with I / Tab or Menu on a pad; the game waits while it's open =====
let INVO = false,
  ISEL = 0,
  ITAB = 0;
const ITABS = ["PACK", "QUESTS", "PLACES", "FACTIONS", "SKILLS", "MODULES"];
function skillItems() {
  const L = [
    {
      n: "Skill points",
      q: spFree() + " free of " + spTotal(),
      d: "Five specialist trees. Each skill needs the one before it in its tree. You get a new point every morning.",
    },
  ];
  for (const T of SKTREES)
    for (const k of T.k) {
      const own = has(k.id),
        can = !own && (!k.prev || has(k.prev)) && spFree() >= k.c;
      L.push({
        n: T.n + " · " + k.n,
        q: own ? "taken" : k.c + " pt" + (k.c > 1 ? "s" : ""),
        d:
          k.d +
          (own
            ? ""
            : k.prev && !has(k.prev)
              ? " Needs " + SKN[k.prev].n + " first."
              : spFree() < k.c
                ? " Not enough points yet."
                : ""),
        use: can ? "Take" : null,
        fn: () => {
          if (skillTake(k.id, false)) {
            snd("blip");
            toast("<b>" + k.n + "</b><br><small>" + k.d + "</small>", 3);
          }
        },
      });
    }
  return L;
}
function invItems() {
  if (ITAB === 5) return cyItems();
  if (ITAB === 4) return skillItems();
  if (ITAB === 1) return questItems();
  if (ITAB === 2) return placeItems();
  if (ITAB === 3) return factionItems();
  const f = S.f,
    L = [];
  L.push({
    n: "Pistol",
    q: S.mag + " / " + S.res + " cells",
    d: "Guard-issue pulse pistol. Twelve shots a cell pack; the armoury locker aboard your skiff restocks it.",
    use: MODE === "walk" ? (S.armed ? "Holster" : "Draw") : null,
    fn: toggleGun,
  });
  L.push({
    n: "Med patch",
    q: "x " + (S.meds || 0),
    d:
      "Press G (LB on a pad) to inject one: restores " +
      (has("v3") ? 5 : 3) +
      " health over a second. Enemies sometimes drop them. Out of a fight you slowly heal back to half health on your own. The market stall sells them; the med pod aboard heals you fully.",
    use: S.meds > 0 && S.hp < S.maxHp ? "Use" : null,
    fn: () => {
      S.meds--;
      S.hp = Math.min(S.maxHp, S.hp + (has("v3") ? 5 : 3));
      snd("blip");
    },
  });
  if (S.supp || S.hasSupp || S.f.proGun)
    L.push({
      n: "Suppressor",
      q: S.supp ? "fitted" : "in your pack",
      d: "A dark can that screws onto the pistol. Fitted, a shot is a soft cough heard only a few steps away, the flash is small, and body shots hit a little softer. Off, every shot is a crack the whole deck hears.",
      use: S.supp ? "Take off" : "Fit",
      fn: () => {
        S.supp = S.supp ? 0 : 1;
        S.hasSupp = 1;
        GUNM = gunModel(LOOK, S.supp);
        sfx("reload");
      },
    });
  L.push({ n: "Credits", q: S.cr + " cr", d: "Fleet scrip. Spent at the market stall." });
  if (S.tea > 0)
    L.push({ n: "Stim tea", q: Math.ceil(S.tea) + " s left", d: "From your galley. You move faster while it lasts." });
  if (f.inesReward) L.push({ n: "Guard plating", q: "+2 max health", d: "Sewn into your jacket. A thank-you from the Guard." });
  if (f.logs) L.push({ n: "Copied flight log", q: "key item", d: "The courier's last flight log, copied from her console." });
  if (f.seal && !f.sealDone)
    L.push({
      n: "Pressure seal",
      q: "for Dov",
      d: "A heavy rubber seal from Mirela's stall. Dov is waiting for it in the hangar.",
    });
  if (f.pad && !f.padDone)
    L.push({
      n: "Amendment datapad",
      q: f.padRead ? "read" : "sealed",
      d: f.padRead
        ? "AMENDMENT 7 / ARK MERIDIAN: garden ships keep their water share. Across it, in the Speaker's hand: STRIKE."
        : "Tomas's lost amendment, still sealed. Reading it would break the seal.",
      use: f.padRead ? null : "Read",
      fn: () => {
        f.padRead = 1;
        snd("blip");
      },
    });
  if (f.pilDone)
    L.push({
      n: "Pilgrim's pebble",
      q: "+1 max health",
      d: "Grey, smooth and warm from the pilgrim's hand. From Earth, supposedly.",
    });
  for (const id of Object.keys(S.items || {}).sort((a, b) => CI[a].cat.localeCompare(CI[b].cat))) {
    const c = CI[id];
    L.push({
      n: c.n,
      q:
        "x " +
        S.items[id] +
        " · " +
        { food: "food", med: "medicine", valuable: "worth ~" + c.v + " cr", contraband: "contraband", read: "data" }[c.cat],
      d: c.d,
      use: c.cat === "food" || c.cat === "med" ? (c.cat === "food" ? "Eat" : "Use") : c.cat === "read" ? "Read" : null,
      fn: () => useItem(id),
    });
  }
  if (S.job)
    L.push({
      n: "Parcel: " + S.job.what,
      q: "to " + S.job.to,
      d:
        "A courier job. Deliver it to the door of " +
        S.job.to +
        " in " +
        S.job.zone +
        " for " +
        S.job.pay +
        " cr. It's marked on your map.",
    });
  if (f.proNote)
    L.push({
      n: "Vesk's slate",
      q: "key item",
      d: '"Every name on the Turning list is one of ours... We are not stealing votes. We are stealing our lives back." Signed O. Vesk.',
    });
  if (f.core) L.push({ n: "Ballot core", q: "key item", d: "The Quiet Vote's ballot core. The whole fleet's vote is on it." });
  return L;
}
function renderInv() {
  const L = invItems();
  ISEL = clamp(ISEL, 0, L.length - 1);
  const tb = $("invTabs");
  tb.innerHTML = ITABS.map((t, i) => `<span class="${i === ITAB ? "on" : ""}" data-i="${i}">${t}</span>`).join("");
  tb.querySelectorAll("span").forEach(e => (e.onclick = () => invTab(+e.dataset.i - ITAB)));
  put("invWho", `${S.name.toUpperCase()} · ${ORIGINS[S.origin].n.toUpperCase()} · HEALTH ${S.hp} / ${S.maxHp}`);
  const el = $("invList");
  el.innerHTML = "";
  L.forEach((it, i) => {
    const d = document.createElement("div");
    d.className = "it" + (i === ISEL ? " sel" : "");
    d.innerHTML = `<span>${it.n}${it.use ? " <b>· " + it.use + "</b>" : ""}</span><small>${it.q}</small>`;
    d.onmouseenter = () => {
      ISEL = i;
      renderInv();
    };
    d.onclick = () => {
      ISEL = i;
      useInv();
    };
    el.appendChild(d);
  });
  $("invDesc").textContent = L[ISEL].d;
  $("invHint").textContent = padOn()
    ? "D-pad choose · A use · LB/RB page · B or Menu close"
    : "W/S choose · A/D page · E or Enter use · I, J, Tab or Esc close";
}
function invTab(d) {
  ITAB = (ITAB + d + ITABS.length) % ITABS.length;
  ISEL = 0;
  snd("blip");
  renderInv();
}
function useInv() {
  const it = invItems()[ISEL];
  if (it && it.use) {
    it.fn();
    renderInv();
  }
}
// the pause menu: resume, or go back to the title screen (a fresh start: there are no saves yet)
let PAUSEO = false;
function togglePause(open = !PAUSEO) {
  if (open && (MODE === "title" || MODE === "create")) return;
  if (open && INVO) toggleInv(false);
  if (open && MAPO) toggleMap(false);
  PAUSEO = open;
  $("pause").style.display = open ? "flex" : "none";
  if (open) {
    freeMouse();
    for (const k in keys) keys[k] = false;
  }
  snd("blip");
}
function toMainMenu() {
  location.reload();
}
$("menuBtn").onclick = e => {
  e.stopPropagation();
  togglePause(true);
};
$("bResume").onclick = () => togglePause(false);
$("bMain").onclick = () => toMainMenu();
function toggleInv(open = !INVO, tab) {
  if (tab != null) ITAB = tab;
  if (open && (MODE === "title" || MODE === "create" || DLG)) return;
  INVO = open;
  $("inv").style.display = INVO ? "flex" : "none";
  if (INVO) {
    freeMouse();
    ISEL = 0;
    renderInv();
    snd("blip");
  }
}
function invStep(d) {
  ISEL += d;
  snd("blip");
  renderInv();
}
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
