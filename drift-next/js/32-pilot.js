// ===== pilot: what your ship becomes (the move "ship" of 24a), and the menu's words while you fly =====
// blink: a dash at the last instant slows the world; throw: her coils catch a volley and give it back; sling: a wreck flings you.
// Asked with `skill(id)` like all others. Dead in the dark, her great one: 61-changes.
const PILOT = {
  blink: { soon: 0.34, time: 1.15, world: 0.22 }, // how late the dash must be; how long; how slow all but you goes
  net: { time: 0.6, far: 19, cost: 35, rest: 3.5, most: 28, dmg: 5, speed: 170 },
  sling: { near: 34, load: 0.8, speed: 112, time: 1.3 },
}; // prettier-ignore
Object.assign(HELM, { slow: 0, world: 1, netT: -1, netRest: 0, caught: 0, flung: 0 });
Object.assign(KEYSAY, {
  throw: { keys: "R", pad: "{X}", touch: "Catch" },
  blink: { keys: "Space", pad: "{A}", touch: "Dash" },
  sling: { keys: "Shift", pad: "Click the left stick", touch: "Boost" },
});
// as you dash: was a shot about to land? Then time goes slow round you
function helmBlink() {
  if (!helmLate()) return;
  lean("ship.late");
  if (!skill("blink")) return;
  HELM.slow = PILOT.blink.time;
  sfx("shipslow", null, 0.8);
}
// is a shot of theirs about to land?
function helmLate() {
  const S = SPACE.ship;
  for (const s of SPSHOTS) {
    if (!s.on || s.mine || !s.white) continue;
    const vx = s.vx - S.vel[0], vy = s.vy - S.vel[1], vz = s.vz - S.vel[2]; // prettier-ignore
    if (len3(s.x - S.at[0], s.y - S.at[1], s.z - S.at[2]) > PILOT.blink.soon * len3(vx, vy, vz)) continue;
    return true;
  }
  return false;
}
// open the coils: what comes at you from ahead is caught in them, and goes back when they shut
function helmNet() {
  const H = HELM;
  if (!skill("throw") || H.dead || H.away || H.netT >= 0 || H.netRest > 0) return;
  if (H.en < PILOT.net.cost) return sfx("dry", null, 0.5);
  helmSpend(PILOT.net.cost);
  H.netT = 0;
  H.caught = 0;
  sfx("shipwind", null, 0.8);
}
// a step of all three. dt: your own time
function pilotTick(dt) {
  const H = HELM,
    S = SPACE.ship,
    N = PILOT.net,
    G = PILOT.sling;
  H.slow = Math.max(0, H.slow - dt);
  H.world += ((H.slow > 0 ? PILOT.blink.world : 1) - H.world) * (1 - Math.exp(-(H.slow > 0 ? 22 : 7) * dt));
  H.netRest = Math.max(0, H.netRest - dt);
  darkTick(dt);
  if (H.netT >= 0) {
    H.netT += dt;
    if (!H.dead)
      for (const s of SPSHOTS) {
        if (!s.on || s.mine || H.caught >= N.most) continue;
        const x = s.x - S.at[0], y = s.y - S.at[1], z = s.z - S.at[2], d = len3(x, y, z); // prettier-ignore
        if (d > N.far || x * SPAX.f[0] + y * SPAX.f[1] + z * SPAX.f[2] < d * 0.35) continue;
        s.on = false;
        H.caught++;
        spBitNew(4, s.x, s.y, s.z, -x * 5 + S.vel[0], -y * 5 + S.vel[1], -z * 5 + S.vel[2], 0.22, 0.4, 0, s.c[0], s.c[1], s.c[2]);
        sfx("shiplock", null, 0.25);
      }
    if (H.netT > N.time) pilotThrow();
  }
  // along a wreck with the drive open: it loads; let go, or leave it behind you, and it flings her
  let near = false;
  if (H.boosting) for (const h of PLACE.space.hits) if (hullGap(h, S.at[0], S.at[1], S.at[2]) < G.near) near = true;
  if (near && H.raid && (H.wreckT = (H.wreckT || 0) + dt) > 0.7) ((H.wreckT = -4), lean("ship.wreck"));
  if (!skill("sling")) near = false;
  if (near)
    ((H.sling = Math.min(1, H.sling + dt / G.load)), H.sling === 1 && !H.slung && ((H.slung = true), sfx("shieldup", null, 0.7)));
  else if (H.sling >= 1)
    ((H.sling = 0), (H.slung = false), (H.flung = G.time), (H.safe = Math.max(H.safe, G.time * 0.8)), sfx("shipdash", null, 1), sfx("shipheavy", null, 0.6)); // prettier-ignore
  else H.sling = Math.max(0, H.sling - dt * 2);
  if (H.flung > 0) {
    H.flung -= dt;
    const k = 1 - Math.exp(-14 * dt), v = G.speed * Math.min(1, 0.35 + H.flung); // prettier-ignore
    for (let i = 0; i < 3; i++) S.vel[i] += (SPAX.f[i] * v - S.vel[i]) * k;
  }
}
// ---- Dead in the dark: everything off. What they shot stops round you, waits, and goes home ----
const DEADSHIP = { time: 4.5, far: 110, drift: 3.5, rest: 45 };
function helmDead() {
  const H = HELM;
  if (!skill("deadship") || H.dead || H.away || H.darkT > 0) return;
  if (H.darkRest > 0) return sfx("dry", null, 0.5);
  H.darkT = DEADSHIP.time;
  H.darkRest = SKILLED.lent ? 8 : DEADSHIP.rest;
  sfx("shipwind", null, 0.8);
  sfx("shipslow", null, 0.7);
}
function darkTick(dt) {
  const H = HELM, S = SPACE.ship; // prettier-ignore
  H.darkRest = Math.max(0, (H.darkRest || 0) - dt);
  if (H.driftT > 0) ((H.driftT -= dt), (H.en = 0), (H.enT = 0.4)); // (what it costs: nothing works for a while)
  if (!(H.darkT > 0)) return;
  H.darkT -= dt;
  H.safe = Math.max(H.safe, 0.1);
  let n = 0;
  for (const s of SPSHOTS) {
    if (!s.on || s.mine) continue;
    if (!s.dark && len3(s.x - S.at[0], s.y - S.at[1], s.z - S.at[2]) > DEADSHIP.far) continue;
    // (it hangs in the dark beside you, as fast as you go)
    s.dark = true;
    s.life = Math.max(s.life, 2);
    s.vx = S.vel[0];
    s.vy = S.vel[1];
    s.vz = S.vel[2];
    n++;
  }
  if (H.darkT > 0) return;
  H.driftT = DEADSHIP.drift;
  for (const s of SPSHOTS) {
    if (!s.on || !s.dark) continue;
    s.dark = false;
    let best = null, bd = 1e9; // prettier-ignore
    for (const e of RAIDERS) {
      const d = e.on ? len3(e.x - s.x, e.y - s.y, e.z - s.z) : 1e9;
      if (d < bd) ((bd = d), (best = e));
    }
    if (!best) continue;
    Object.assign(s, { mine: true, dmg: PILOT.net.dmg, life: 2.2, seek: best, vx: ((best.x - s.x) / bd) * PILOT.net.speed + S.vel[0], vy: ((best.y - s.y) / bd) * PILOT.net.speed + S.vel[1], vz: ((best.z - s.z) / bd) * PILOT.net.speed + S.vel[2] }); // prettier-ignore
  }
  if (n) (sfx("shipheavy", null, 1), (H.lit = 0.6));
}
// all you caught, back to who you hold or who is nearest your aim
function pilotThrow() {
  const H = HELM,
    S = SPACE.ship,
    n = H.caught;
  H.netT = -1;
  H.netRest = PILOT.net.rest;
  H.caught = 0;
  if (!n) return;
  H.near ||= RAIDERS.find(e => e.on) || null;
  spGunWay(S.at[0], S.at[1], S.at[2], PILOT.net.speed);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, r = 0.5 * Math.sqrt(i), x = SPAX.r[0] * Math.cos(a) * r + SPAX.u[0] * Math.sin(a) * r, y = SPAX.r[1] * Math.cos(a) * r + SPAX.u[1] * Math.sin(a) * r, z = SPAX.r[2] * Math.cos(a) * r + SPAX.u[2] * Math.sin(a) * r; // prettier-ignore
    const s = spShotNew(
      S.at[0] + SPAX.f[0] * 7 + x,
      S.at[1] + SPAX.f[1] * 7 + y,
      S.at[2] + SPAX.f[2] * 7 + z,
      SHIPAIM[0],
      SHIPAIM[1],
      SHIPAIM[2],
      PILOT.net.speed,
      0.6,
      SP_HEAVY,
      true,
    );
    if (s)
      ((s.dmg = PILOT.net.dmg),
        (s.life = 1.6),
        (s.seek = H.lock || H.near),
        (s.vx += S.vel[0]),
        (s.vy += S.vel[1]),
        (s.vz += S.vel[2]));
  }
  H.joltV[0] -= 0.8;
  H.lit = 0.6;
  sfx("shipheavy", null, 0.9);
}
// round your sight: eight beads that fill as shots go by close, and what the coils hold
function pilotDraw(x, y, z, time) {
  const H = HELM,
    r = SPAX.r,
    u = SPAX.u,
    full = H.charge >= 1;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 6.2832 + (full ? time * 2.5 : 0), on = H.charge * 8 > i + 0.01, c = Math.cos(a) * 2.6, s = Math.sin(a) * 2.6, w = full ? 0.42 + 0.12 * Math.sin(time * 12) : on ? 0.32 : 0.12; // prettier-ignore
    const X = x + r[0] * c + u[0] * s, Y = y + r[1] * c + u[1] * s, Z = z + r[2] * c + u[2] * s; // prettier-ignore
    spaceSprite(0, X, Y, Z, X, Y, Z, w * 2.4, on ? 0.7 : 0.35, on ? 1.5 : 0.35, on ? 2 : 0.35, on ? 1 : 0.4);
  }
  if (H.netT >= 0) {
    const k = H.netT / PILOT.net.time, w = 3 + 9 * Math.sin(Math.min(1, k * 1.6) * 1.57); // prettier-ignore
    spaceSprite(2, x, y, z, x, y, z, w, 0.5, 1.3, 1.8, 1.2);
    for (let i = 0; i < H.caught; i++) {
      const a = i * 2.4 + time * 6, q = 2 + (i % 4) * 1.3, c = Math.cos(a) * q, s = Math.sin(a) * q, X = x + r[0] * c + u[0] * s, Y = y + r[1] * c + u[1] * s, Z = z + r[2] * c + u[2] * s; // prettier-ignore
      spaceSprite(1, X, Y, Z, X, Y, Z, 0.7, 0.45, 0.85, 1);
    }
  }
  if (H.sling > 0.02) spaceSprite(2, x, y, z, x, y, z, 4.2, 1.6 * H.sling, 0.8 * H.sling, 0.25 * H.sling, H.sling);
}
Object.assign(SFX, {
  shipslow: k => (
    k.tone("sine", 420, 70, 0.8, 0.4, 0, 0.02),
    k.nz(0.9, 3200, 160, 0.16, "bandpass", 1.4, 0, 0.05),
    k.tone("triangle", 1500, 1480, 0.7, 0.03, 0.05, 0.2)
  ),
});
// ---- the pause menu while you sit: her own keys, and the skills ----
{
  const was = MENUS.pause;
  MENUS.pause = () => {
    const m = was();
    if (!HELM.on) return m;
    if (!FIGHT.on) m[1].splice(1, 0, ["Skills", () => menuOpen("skills")]);
    m[2] =
      PLAYWITH.now === "touch"
        ? "Left thumb moves, right thumb turns. Close shots fill the beads: then Heavy costs nothing."
        : PLAYWITH.now === "pad"
          ? padSay(
              "Left stick move · right stick turn · D-pad up, down · {A} dash · {B} turn round · {RT} guns · {LT} heavy shot · {Y} hold on, next · {R3} from outside · {L3} boost · {X} catch · {LB} {RB} roll · {VIEW} get up",
            )
          : `W A S D move · E Q up, down · mouse turn · Space dash · C turn round · Shift boost · left mouse guns · right mouse heavy shot · X hold on · Tab the next one · Z B roll · V from outside${skill("throw") ? " · R catch" : ""}${HELM.raid && !HELM.won ? "" : " · F get up"}`;
    return m;
  };
}
{
  // (the list of parts is long: closer rows on a phone lying on its side)
  const st = document.createElement("style");
  st.textContent =
    "@media (max-height: 460px) { .parts #mrows button { padding: 5px 4px; font-size: 1.05em } .parts #mhead h1 { font-size: 1.4em } .parts #mhead p { margin: 2px 0 6px } }";
  document.head.append(st);
}
