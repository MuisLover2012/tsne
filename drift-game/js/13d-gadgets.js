// ===== tricks for staying unseen: the noise-maker you throw, and lamps you can shoot out =====
// G (LB on a pad) throws a noise-maker: a small canister that arcs, bounces off walls and cover and clatters when it
// lands. Guards who hear it come to look where it landed, not at you, so you can pull them out of the way. Three per
// reset. Shooting a lamp breaks it: its pool of light goes out (the room is lit again from what's left), and guards
// near it come to see what happened.
const THROWN = [];
const DECOY = { n: 3, speed: 6.2, grav: 9, heard: 6.5, life: 7, key: "decoys", loud: 2, none: "No noise-makers left." };
// throw one, from your eye, the way you look (higher when you look up), carrying your own speed. can: what you throw
// (DECOY, or another canister with the same fields: a smoke bomb, 15f); S[can.key] counts what's left
function throwDecoy(can = DECOY) {
  const left = S[can.key] ?? can.n;
  if (MODE !== "walk" || !P || P.vault || left <= 0 || (P.thrCd || 0) > 0) {
    if (left <= 0) toast(can.none + " The console resets them.", 1.5);
    return false;
  }
  S[can.key] = left - 1;
  P.thrCd = 0.6;
  P.thr = 0.35; // the gun drops out of the throwing arm's way
  handsPlay("throw", can.key === DECOY.key ? "decoys" : "can"); // (13s)
  const c = Math.cos(P.a),
    s = Math.sin(P.a),
    up = clamp(P.pitch / 180, -0.6, 1);
  THROWN.push({
    x: P.x - s * P.leanOff + c * 0.25,
    y: P.y + c * P.leanOff + s * 0.25,
    z: CHt - 0.1,
    vx: c * DECOY.speed * (1 - 0.3 * Math.max(0, up)) + P.vx,
    vy: s * DECOY.speed * (1 - 0.3 * Math.max(0, up)) + P.vy,
    vz: 1.6 + up * 4,
    life: can.life,
    loud: can.loud, // clatters it can still make
    born: TIME,
    can,
  });
  sfx("throw");
  return true;
}
// fly, bounce and clatter: the first hard landings are what the guards hear
function updThrown(dt) {
  P.thrCd = (P.thrCd || 0) - dt;
  P.thr = Math.max(0, (P.thr || 0) - dt);
  for (let i = THROWN.length - 1; i >= 0; i--) {
    const t = THROWN[i];
    t.life -= dt;
    if (t.life <= 0) {
      THROWN.splice(i, 1);
      continue;
    }
    t.vz -= DECOY.grav * dt;
    let hit = 0;
    const nx = t.x + t.vx * dt,
      ny = t.y + t.vy * dt;
    if (solid(nx, t.y) || propHit(nx, t.y, t.z) || zOver(t.z, t.x, t.y, nx, t.y) < 0) {
      hit = Math.abs(t.vx);
      t.vx *= -0.45;
    } else ((t.z = zOver(t.z, t.x, t.y, nx, t.y)), (t.x = nx));
    if (solid(t.x, ny) || propHit(t.x, ny, t.z) || zOver(t.z, t.x, t.y, t.x, ny) < 0) {
      hit = Math.max(hit, Math.abs(t.vy));
      t.vy *= -0.45;
    } else ((t.z = zOver(t.z, t.x, t.y, t.x, ny)), (t.y = ny));
    t.z += t.vz * dt;
    // the floor, or the top of a crate it lands on
    let floor = 0.03;
    for (const p of PROPS)
      if (!p.gone && Math.abs(t.x - p.x) < p.hx && Math.abs(t.y - p.y) < p.hy && t.z > p.h - 0.08) floor = p.h + 0.03;
    if (t.z < floor) {
      t.z = floor;
      if (t.vz < -1) hit = Math.max(hit, -t.vz);
      t.vz = -t.vz * 0.35;
      t.vx *= 0.6;
      t.vy *= 0.6;
      if (Math.abs(t.vz) < 0.3) t.vz = 0;
    }
    if (t.z > (CUR.ceil || 1) - 0.03) {
      t.z = (CUR.ceil || 1) - 0.03;
      t.vz = -Math.abs(t.vz) * 0.5;
    }
    if (hit > 1.4) {
      const dp = Math.hypot(t.x - P.x, t.y - P.y);
      if (t.loud > 0) sfx("clatter", 1.1, { pos: [t.x, t.y] });
      else impactAt(t.z < 0.05 ? floorAt(t.x, t.y) : "metal", t.x, t.y, 0.5); // a quiet bounce off what it hit
      if (t.loud > 0) {
        t.loud--;
        heardThing(t.x, t.y, DECOY.heard);
        burst(t.x, t.y, t.z, 4, [12, 13]);
      }
    }
  }
}
// a noise that isn't you: unaware guards within earshot come to look at the spot; guards hunting you check it too.
// who: the guard making the noise (it doesn't react to itself)
function heardThing(x, y, r, who) {
  for (const e of ENEMIES) {
    if (e.dead || e === who) continue;
    const d = Math.hypot(e.x - x, e.y - y);
    if (d > (los(e.x, e.y, x, y) ? r : r * 0.6)) continue;
    if (!HOSTILE && !e.aggro) {
      if ((e.sus || 0) < 0.3) sfx("sus", 0.6); // a guard that hadn't noticed anything yet
      e.sus = Math.max(e.sus || 0, 0.5);
      e.inv = [x, y];
      e.invT = 3 + Math.random();
      e.sweeps = 0;
      e.path = null;
      e.look = null;
      bark(e, "Over there...?");
    } else if (e.lost > 1.5 && (e.st === "hunt" || e.st === "chase")) {
      e.lk = [x, y];
      e.lkv = [0, 0];
      e.st = "chase";
      e.chaseTo = null;
      e.path = null;
    }
  }
}
// Every light can be shot: the baked lamps and the room lights (searchlights, power-cycle lamps, alarm beacons). The
// first hit cracks it (it dims and flickers), the second kills it. A blast puts out every light close by.
const LIGHT_HIT = { dim: 0.45, reach: 0.75, heard: 5 };
// the light a shot hitting the ceiling at (x, y) strikes: a lamp in that cell, or a searchlight passing over it
function lampStruck(x, y) {
  const cell = l => (l.x | 0) === (x | 0) && (l.y | 0) === (y | 0);
  return (
    LAMPS.find(l => !l.off && cell(l)) ||
    DLIGHTS.find(l => !l.dead && l.k !== "flash" && (l.k === "sweep" ? Math.hypot(l.x - x, l.y - y) < LIGHT_HIT.reach : cell(l)))
  );
}
// one hit on a light: cracked the first time (dimmer, flickering), dark for good the second; true if it went out
function hitLight(l) {
  const baked = LAMPS.includes(l),
    out = !!l.cracked;
  if (out) {
    if (baked) l.off = true;
    else l.dead = true;
    if (l.k !== "sweep") CCL[(l.y | 0) * MW + (l.x | 0)] = CEILS[0];
  } else {
    l.cracked = true;
    if (baked) {
      l.i *= LIGHT_HIT.dim;
      l.fl = 1;
    }
  }
  burst(l.x, l.y, 0.95, out ? 14 : 6, [12, 4, 13, 15]);
  return out;
}
// did a shot hitting the ceiling at (x, y) strike a light? It cracks or goes dark, and guards near it come to look
function shootLamp(x, y) {
  const l = lampStruck(x, y);
  if (!l) return false;
  const out = hitLight(l);
  if (LAMPS.includes(l)) {
    bakeLight();
    LM[0] = -9;
  }
  sfx("glass", out ? 1.2 : 0.7, { pos: [l.x, l.y] });
  heardThing(l.x, l.y, LIGHT_HIT.heard);
  return true;
}
// a blast at (x, y): every light within r goes dark at once (the light map is baked again a moment later, 13p)
function lightsOut(x, y, r) {
  for (const l of [...LAMPS, ...DLIGHTS])
    if (!l.off && !l.dead && l.k !== "flash" && Math.hypot(l.x - x, l.y - y) < r) {
      l.cracked = true;
      if (hitLight(l) && LAMPS.includes(l)) RELIGHT.t = RELIGHT.t || 0.05;
    }
}
// the canisters in the air or lying where they came to rest (13t drawThing)
function drawThrown() {
  for (const t of THROWN) {
    if (TIME - t.born < 0.05) continue; // not until the hand that throws it has opened (13s)
    const flying = t.vz !== 0 || Math.hypot(t.vx, t.vy) > 0.3;
    drawThing(t, t.can.key === DECOY.key ? "decoys" : "can", t.x, t.y, t.z, t.z - 0.03, flying, blinkOn(t.born));
  }
}
