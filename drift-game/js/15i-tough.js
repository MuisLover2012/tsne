// ===== the Tough tree (Endurance): taking hits and pushing on (the perks are data in content/skills.js) =====
// Abilities of the Tough tree's perks (their "act"), on top of the shared helpers in 15c-abilities:
//   patchup     B (or hold d-pad down): bandage yourself once a minute, even mid-fight; a little health, never past 60%
//   reserve     out of stamina you can still sprint: it costs a little health instead (stat "reserveRun", 13a-move)
//   ignorepain  after a minute without being hit, the hits in the first seconds of being hit again do half damage
//   takelife    a close kill gives you some health back
//   bloodscent  after a close kill you take less damage and run a little faster for a moment
//   adrenaline  a hit that takes you under half health: you jump back up and move, reload and shrug hits off (cooldown)
//   laststand   hit 0 health and you fight on for a few seconds; a kill brings you back, else you go down (cooldown)
// (Long breath is plain numbers: stamina × 2, so sprinting drains half as fast.) Listens to "bandage" (the key, 19-main
// and 09-ui), "youhurt", "kill", "tick", "viewmodel" (the first-person hands, 13-overlay) and "reset". Timers live in TG.
const HARDY = {
  patch: { cd: 30, heal: 0.2, cap: 0.75, time: 1.3 },
  reserve: { hp: 4, floor: 0.2 }, // health a second while sprinting dry; not below a fifth of your health
  ignorepain: { calm: 60, len: 3, dmg: 0.5 }, // a minute unhurt; then hits land at half for this long
  close: 2.5, // a kill this near (cells) is a close kill
  takelife: { heal: 0.15 },
  bloodscent: { len: 5, mods: { dmgTaken: { mul: 0.7 }, run: { mul: 1.1 }, walk: { mul: 1.1 } } },
  adrenaline: {
    under: 0.5,
    to: 0.7,
    len: 10,
    cd: 90,
    mods: { dmgTaken: { mul: 0.5 }, run: { mul: 1.2 }, walk: { mul: 1.2 }, reload: { mul: 0.7 } },
  },
  laststand: { len: 6, back: 0.5, cd: 90, beat: 0.55 },
};
const TG = { patchT: 0, lastHit: -99, numbT: 0, scentT: 0, surgeT: 0, dyingT: 0, reserve: false, poses: {} };
// the bandaging arms: a held pose (03-people ARM_POSES) for third person, wound round and round
// prettier-ignore
Object.assign(ARM_POSES, {
  bandage: [[-6.4, 4, 33.5], [-0.5, 8.5, 35.5], [7, 3, 33.5], [-2.5, 6.6, 37.4]],
  bandage2: [[-6.4, 4, 33.5], [-0.5, 8.5, 35.5], [6.6, 3.5, 32.5], [-2, 7.4, 33.2]],
});
// a strip of cloth torn and pulled tight, twice
SFX.bandage = nz => {
  nz(0.16, 2600, 900, 0.16, "bandpass", 1.4);
  nz(0.22, 1800, 600, 0.12, "bandpass", 1.1, 0.35);
  nz(0.12, 3200, 1200, 0.1, "bandpass", 1.6, 0.8);
};
// a rush of blood: a low swell and a fast double beat
SFX.surge = (nz, tone) => {
  tone("sine", 70, 140, 0.4, 0.4);
  nz(0.5, 300, 1600, 0.12, "bandpass", 0.9);
  tone("sine", 62, 40, 0.12, 0.5, 0.1);
};

// ---- Patch up: the bandage, its heal at the end, and the hands while it lasts
function patchUp() {
  const max = S.maxHp,
    P0 = HARDY.patch;
  if (!abilityRank("patchup") || TG.patchT > 0 || S.hp <= 0) return;
  if (S.hp >= max * P0.cap) return toast("Bandages won't help now", 1);
  const left = Math.ceil((AB.cd.patchup || 0) - TIME);
  if (left > 0) return toast(`Bandages ready in ${left} s`, 1);
  abilityReady("patchup", stat("toughCd", P0.cd));
  TG.patchT = P.busy = P0.time;
  sfx("bandage");
}
on("bandage", patchUp);
// the bandage running: your hands are busy; done, it heals a little (never past the cap)
function patchTick(dt) {
  if (!(TG.patchT > 0)) return void (P.bodyM = null);
  TG.patchT -= dt;
  P.busy = TG.patchT;
  P.bodyM = bandageBody(TG.patchT);
  if (TG.patchT > 0) return;
  const P0 = HARDY.patch,
    cap = S.maxHp * P0.cap;
  if (S.hp < cap) S.hp = Math.min(cap, S.hp + S.maxHp * stat("patchHeal", P0.heal));
  sfx("tink");
}
// your body in third person while bandaging: the right hand winds round the left forearm (models made once a room)
function bandageBody(t) {
  const pose = Math.floor(t / 0.22) & 1 ? "bandage" : "bandage2";
  return (TG.poses[pose] = TG.poses[pose] || voxPerson({ ...myLook(), belt: 15, cy: {} }, pose));
}
// a tapered piece of arm on the screen, from (ex, ey) wide we to (fx, fy) wide wf, at depth z, its upper edge lit
function armQuad(ex, ey, fx, fy, we, wf, col, lvl, z) {
  const L = Math.hypot(fx - ex, fy - ey) || 1,
    nx = (-(fy - ey) / L) * RS,
    ny = ((fx - ex) / L) * RS,
    s = ny > 0 ? -1 : 1; // the side facing up
  fillPoly(
    [
      [ex - nx * we, ey - ny * we, z],
      [ex + nx * we, ey + ny * we, z],
      [fx + nx * wf, fy + ny * wf, z],
      [fx - nx * wf, fy - ny * wf, z],
    ],
    col,
    lvl,
  );
  fillPoly(
    [
      [ex + s * nx * we, ey + s * ny * we, z + 0.001],
      [ex + s * nx * we * 0.55, ey + s * ny * we * 0.55, z + 0.001],
      [fx + s * nx * wf * 0.55, fy + s * ny * wf * 0.55, z + 0.001],
      [fx + s * nx * wf, fy + s * ny * wf, z + 0.001],
    ],
    col,
    lvl + 0.35,
  );
}
// a gloved hand seen from above at (x, y), r across, a little lit on top
function handBlob(x, y, r, col, lvl, z) {
  r *= RS;
  const pts = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 6.283;
    pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7, z]);
  }
  fillPoly(pts, col, lvl);
  fillPoly(
    pts
      .slice(3, 7)
      .map(p => [p[0], p[1] - 0, z + 0.001])
      .concat([[x, y - r * 0.15, z + 0.001]]),
    col,
    lvl + 0.3,
  );
}
// the bandage in first person: the left forearm comes up across the view, the right hand winds white cloth round it
function drawBandage() {
  if (TPV || !(TG.patchT > 0)) return;
  const k = 1 - TG.patchT / HARDY.patch.time,
    up = Math.min(1, k / 0.15, (1 - k) / 0.15), // raise the arms, then drop them
    drop = (1 - up) * H * 0.6,
    me = myLook(),
    sl = me.suit ?? 9,
    gl = me.glove ?? me.skin,
    ex = W * 0.08,
    ey = H + 24 * RS + drop,
    wx = W * 0.5,
    wy = H * 0.74 + drop,
    at = a => [ex + (wx - ex) * a, ey + (wy - ey) * a], // a point along the forearm, elbow 0 to wrist 1
    wind = k * 18, // the right hand circles the forearm
    c = Math.cos(wind),
    [mx, my] = at(0.62 + 0.2 * k),
    hx = mx + Math.sin(wind) * 5 * RS,
    hy = my - c * 13 * RS,
    hz = c > 0 ? 9.5 : 8.5; // in front of the arm on the top of each turn, behind it underneath
  armQuad(ex, ey, ...at(0.8), 24, 15, sl, 0.4, 9); // left sleeve
  armQuad(...at(0.78), wx, wy, 12, 10, gl, 0.45, 9.01); // the bare wrist, being wrapped
  handBlob(wx + 9 * RS, wy - 2 * RS, 12, gl, 0.5, 9.02); // left hand, flat, palm down
  const bands = Math.floor(Math.min(1, k * 1.25) * 5);
  for (let i = 0; i < bands; i++) {
    const [ax, ay] = at(0.62 + i * 0.07),
      [bx, by] = at(0.67 + i * 0.07);
    armQuad(ax, ay, bx, by, 13, 12.5, 12, 0.55, 9.05);
  }
  line(hx, hy, mx, my, 12); // the strip being pulled
  armQuad(W * 1.02, H + 34 * RS + drop, hx + 4 * RS, hy + 10 * RS, 26, 13, sl, 0.35, hz); // right sleeve
  handBlob(hx, hy, 11, gl, 0.6, hz + 0.01); // right hand, holding the roll
  handBlob(hx - 4 * RS, hy - 4 * RS, 4, 12, 0.7, hz + 0.02); // the roll of cloth
}
on("viewmodel", drawBandage);

// ---- On reserve: sprinting dry is allowed (stat "reserveRun") while you have health to burn, and burns it
function reserveTick(dt) {
  const R = HARDY.reserve,
    want = !!abilityRank("reserve") && S.hp > S.maxHp * R.floor && !(TG.dyingT > 0);
  if (want !== TG.reserve) {
    TG.reserve = want;
    if (want) addMod("reserve", "reserveRun", { add: 1 });
    else dropMods("reserve");
  }
  if (want && P.run && P.winded) S.hp = Math.max(S.maxHp * R.floor, S.hp - stat("reserveCost", R.hp) * dt);
}

// ---- hits on you: Ignore pain, then Adrenaline, then Last breath (the last youhurt listener: after armour and Endurance)
function toughHit(h) {
  if (TG.dyingT > 0) return void (h.dmg = 0); // on your last breath, only time can drop you
  const calm = TIME - TG.lastHit >= HARDY.ignorepain.calm;
  if (h.dmg > 0) TG.lastHit = TIME;
  if (abilityRank("ignorepain") && h.dmg > 0) {
    if (calm) {
      TG.numbT = HARDY.ignorepain.len;
      toast("Ignore pain", 0.8);
    }
    if (TG.numbT > 0) h.dmg *= HARDY.ignorepain.dmg;
  }
  const A = HARDY.adrenaline;
  if (S.hp - h.dmg < S.maxHp * A.under && abilityRank("adrenaline") && abilityReady("adrenaline", stat("toughCd", A.cd))) {
    const to = Math.round(S.maxHp * A.to);
    S.hp = Math.max(S.hp, to);
    h.dmg = S.hp - to; // you end the hit at 70%
    timedMods("adrenaline", A.mods);
    TG.surgeT = A.len;
    sfx("surge");
    toast("Adrenaline", 1.2);
    return;
  }
  const L = HARDY.laststand;
  if (S.hp - h.dmg >= 1 || !abilityRank("laststand") || !abilityReady("laststand", stat("toughCd", L.cd))) return;
  h.dmg = Math.max(0, S.hp - 1);
  TG.dyingT = L.len;
  document.body.classList.add("lastbreath");
  focusSlow(0.6, 0.35);
  toast("Last breath<br><small>get a kill</small>", 1.5);
}
on("youhurt", toughHit);
// swap a source's timed modifiers in (again)
function timedMods(src, mods) {
  dropMods(src);
  for (const [key, m] of Object.entries(mods)) addMod(src, key, m);
}
// a kill: close ones heal you (Take a life) and give you the scent (Blood scent); any kill saves your last breath
function toughKill({ who: e }) {
  if (!e || !ENEMIES.includes(e)) return;
  if (TG.dyingT > 0) {
    lastBreathEnd();
    S.hp = Math.max(S.hp, Math.round(S.maxHp * HARDY.laststand.back));
    sfx("surge");
    toast("Back from the edge", 1.2);
  }
  if (Math.hypot(e.x - P.x, e.y - P.y) > HARDY.close) return;
  if (abilityRank("takelife")) S.hp = Math.min(S.maxHp, S.hp + S.maxHp * HARDY.takelife.heal);
  if (abilityRank("bloodscent")) {
    timedMods("bloodscent", HARDY.bloodscent.mods);
    TG.scentT = HARDY.bloodscent.len;
  }
}
on("kill", toughKill);
// the screen effect off, the timer stopped
function lastBreathEnd() {
  TG.dyingT = 0;
  document.body.classList.remove("lastbreath");
}
// on your last breath: a fast heartbeat, health held at 1; run out of time and you go down
function breathTick(dt) {
  if (!(TG.dyingT > 0)) return;
  S.hp = 1;
  if (TIME % HARDY.laststand.beat < dt) sfx("heart", 1);
  if ((TG.dyingT -= dt) > 0) return;
  lastBreathEnd();
  S.hp = 0;
  playerDown();
}
// a timer in TG counting down; at zero the modifiers of its source go
function fadeTimer(key, src, dt) {
  if (TG[key] > 0 && (TG[key] -= dt) <= 0) dropMods(src);
}
on("tick", ({ dt }) => {
  patchTick(dt);
  reserveTick(dt);
  breathTick(dt);
  TG.numbT -= dt;
  fadeTimer("scentT", "bloodscent", dt);
  fadeTimer("surgeT", "adrenaline", dt);
});
on("reset", () => {
  lastBreathEnd();
  for (const src of ["adrenaline", "bloodscent", "reserve"]) dropMods(src);
  Object.assign(TG, { patchT: 0, lastHit: -99, numbT: 0, scentT: 0, surgeT: 0, reserve: false, poses: {} });
});
