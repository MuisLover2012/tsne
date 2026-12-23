// ===== moves: what a body can do in a fight. Dodge, slide, leap, dodge in the air, and the slow moment when you dodge at the last instant =====
// All of it works on BODY (08): movesStep runs before each of its steps of 1/120 s and takes the legs over by INPUT.to
const FIGHT = { on: false, place: null, hp: 5, max: 5, breath: 3, most: 3, mercy: 0, hurt: 0, from: 0, down: 0, t: 0, stats: { hits: 0, shots: 0, dodges: 0, slow: 0 } };
const MOVE_SET = {
  dodge: { speed: 7.6, time: 0.27, safe: 0.23, rest: 0.09 },
  slide: { speed: 6.1, time: 0.78, end: 2.4 },
  leap: { up: 4.35, far: 4.4 },
  air: { speed: 7, time: 0.22, lift: 1.3, steer: 5 },
  slow: { world: 0.2, you: 0.78, time: 1.15, rest: 2.6, gap: 0.42, soon: 0.24 }, // gap: how near a shot must pass, soon: within how many seconds
  breath: { wait: 0.45, one: 0.8 },
};
const MOVE = { kind: "", t: 0, dx: 1, dz: 0, side: 0, safe: 0, rest: 0, air: 0, airLeft: 1, to: [0, 0], ok: [0, 0, 0], ok2: [0, 0, 0], dip: 0, dipV: 0, lean: 0, wide: 0, fell: 0, tap: "", tapAt: 0, vy: 0 };
// how fast time goes, for the world and for you; `slow` seconds of it are left
const PACES = { world: 1, you: 1, slow: 0, rest: 0 };
// called once a frame with the real time gone by: moves both paces on, gives yours back
function fightPace(dt) {
  const P = PACES,
    S = MOVE_SET.slow,
    on = P.slow > 0;
  P.slow = Math.max(0, P.slow - dt);
  P.rest = Math.max(0, P.rest - dt);
  // (in at once, out softly)
  P.world += ((on ? S.world : 1) - P.world) * (1 - Math.exp(-(on ? 26 : 6) * dt));
  P.you += ((on ? S.you : 1) - P.you) * (1 - Math.exp(-(on ? 20 : 6) * dt));
  if (!on && P.world > 0.985) P.world = P.you = 1;
  return P.you;
}
// the slow moment begins
function slowStart() {
  if (PACES.rest > 0) return;
  PACES.slow = MOVE_SET.slow.time;
  PACES.rest = MOVE_SET.slow.rest;
  FIGHT.stats.slow++;
  sfx("slowIn", null, 0.9);
}
// nothing can touch you now
const bodySafe = () => MOVE.safe > 0 || FIGHT.mercy > 0 || FIGHT.down > 0;
// spend a mark of breath; false when you have none
function breathTake(n = 1) {
  if (FIGHT.breath < n - 0.02) return (sfx("noBreath", null, 0.5), false);
  FIGHT.breath -= n;
  FIGHT.calm = MOVE_SET.breath.wait;
  return true;
}
// the way you press, in the world; written into MOVE.dx, dz. False when you press nothing
function moveWish() {
  const l = len2(INPUT.f, INPUT.s);
  if (l < 0.25) return false;
  const c = Math.cos(BODY.yaw),
    q = Math.sin(BODY.yaw);
  MOVE.dx = (c * INPUT.f - q * INPUT.s) / l;
  MOVE.dz = (q * INPUT.f + c * INPUT.s) / l;
  return true;
}
// ---- what the keys ask for ----
// a dodge the way you press (nothing pressed: back); in the air once
function moveDodge() {
  const M = MOVE,
    b = BODY;
  if (!FIGHT.on || FIGHT.down || M.kind === "dodge" || M.kind === "airdodge" || M.rest > 0 || b.pose) return false;
  if (!b.ground && !M.airLeft) return false;
  if (!breathTake()) return false;
  if (!moveWish()) ((M.dx = -Math.cos(b.yaw)), (M.dz = -Math.sin(b.yaw)));
  const late = typeof dangerSoon === "function" && dangerSoon(MOVE_SET.slow.gap, MOVE_SET.slow.soon);
  M.kind = b.ground ? "dodge" : "airdodge";
  M.t = 0;
  M.safe = MOVE_SET.dodge.safe;
  M.side = -M.dx * Math.sin(b.yaw) + M.dz * Math.cos(b.yaw);
  if (!b.ground) ((M.airLeft = 0), (b.vy = Math.max(b.vy, MOVE_SET.air.lift)));
  else M.dipV -= 0.75;
  FIGHT.stats.dodges++;
  sfx("dodge", null, 0.9);
  if (late) slowStart();
  return true;
}
// down on one hip while running
function moveSlide() {
  const M = MOVE,
    b = BODY,
    v = len2(b.vx, b.vz);
  if (!FIGHT.on || FIGHT.down || !b.ground || M.kind === "slide" || v < 2.7 || b.pose) return false;
  if (!breathTake(0.5)) return false;
  M.kind = "slide";
  M.t = 0;
  M.dx = b.vx / v;
  M.dz = b.vz / v;
  M.go = Math.max(v, MOVE_SET.slide.speed);
  M.side = 0;
  sfx("slide", null, 0.8);
  return true;
}
function moveLeap() {
  const M = MOVE,
    b = BODY,
    L = MOVE_SET.leap;
  if (!FIGHT.on || FIGHT.down || b.pose) return false;
  if (!b.ground && M.air > 0.12) return moveDodge(); // (a second press in the air: the dodge)
  if (M.kind === "dodge" && M.t < 0.1) return false;
  const v = len2(b.vx, b.vz);
  if (moveWish() && v > 0.5) {
    const s = M.kind === "slide" ? Math.max(v, 5) : Math.max(v, INPUT.run ? L.far : 2.6);
    b.vx = MOVE.dx * s;
    b.vz = MOVE.dz * s;
  }
  M.kind = "";
  b.vy = L.up;
  b.y += 0.05;
  b.ground = false;
  M.air = 0.001;
  M.dipV += 0.35;
  sfx("leap", null, 0.8);
  return true;
}
// thrown: by a gun's push, by a blow. In the air all of it, on the ground your boots hold some
function moveShove(x, y, z) {
  const b = BODY;
  b.vx += x;
  b.vz += z;
  if (y > 1.5 || (!b.ground && y)) {
    b.vy = Math.max(b.vy, 0) + y;
    if (b.ground) ((b.y += 0.05), (b.ground = false), (MOVE.air = 0.001));
  }
}
// ---- one step of your body ----
function movesStep(dt) {
  const b = BODY,
    M = MOVE,
    S = MOVE_SET;
  if (!FIGHT.on) return;
  if (FIGHT.down) ((INPUT.f = INPUT.s = 0), (INPUT.low = true));
  M.safe = Math.max(0, M.safe - dt);
  M.rest = Math.max(0, M.rest - dt);
  M.t += dt;
  if (INPUT.to && INPUT.to !== M.to) return void (M.kind = ""); // (a hand is taking you to a thing)
  let own = false;
  const pit = b.y < -0.3;
  if (b.ground) {
    if (M.air > 0.05) {
      // your feet are on it: the knees give, as much as you fell
      const hard = clamp((-M.vy - 1.5) / 5, 0, 1);
      M.dipV -= 0.5 + hard * 1.5;
      sfx("land", null, 0.5 + hard * 0.5);
      if (M.kind === "airdodge") M.kind = "";
    }
    M.air = 0;
    M.airLeft = 1;
    // where you stood a moment ago: that is where a fall puts you back
    if (!pit && (M.okT = (M.okT || 0) + dt) > 0.28) ((M.okT = 0), vcopy(M.ok, M.ok2), vset(M.ok2, b.x, b.y, b.z));
  } else M.air += dt;
  M.vy = b.vy;
  if (M.kind === "dodge" || M.kind === "airdodge") {
    const D = M.kind === "dodge" ? S.dodge : S.air,
      u = M.t / D.time;
    if (u >= 1) ((M.kind = ""), (M.rest = S.dodge.rest));
    else {
      const v = D.speed * (1 - 0.62 * u * u);
      b.vx = M.dx * v;
      b.vz = M.dz * v;
      if (!b.ground) b.vy += 7 * dt; // (it carries you a moment)
      own = true;
    }
  } else if (M.kind === "slide") {
    const u = M.t / S.slide.time;
    M.go = Math.max(S.slide.end, M.go - (2.2 + 5.5 * u) * dt);
    if (u >= 1 || !b.ground || M.go <= S.slide.end + 0.01) M.kind = "";
    else {
      // you can lean it a little to the side
      const s = clamp(INPUT.s, -1, 1) * 1.5 * dt,
        x = M.dx - M.dz * s,
        z = M.dz + M.dx * s,
        l = len2(x, z);
      M.dx = x / l;
      M.dz = z / l;
      b.vx = M.dx * M.go + (M.pushX || 0);
      b.vz = M.dz * M.go + (M.pushZ || 0);
      INPUT.low = true;
      own = true;
    }
  }
  if (!own && !b.ground) {
    // in the air you keep your speed; you can only bend it
    if (moveWish()) {
      const v = Math.max(3.4, len2(b.vx, b.vz)),
        x = M.dx * v - b.vx,
        z = M.dz * v - b.vz,
        l = len2(x, z),
        k = l > 1e-6 ? Math.min(1, (S.air.steer * dt) / l) : 0;
      b.vx += x * k;
      b.vz += z * k;
    }
    own = true;
  }
  b.glide = M.kind ? 1 : b.ground ? 0 : 1;
  if (own) {
    M.to[0] = b.vx;
    M.to[1] = b.vz;
    INPUT.to = M.to;
  } else if (INPUT.to === M.to) INPUT.to = null;
  // the head's own spring
  M.dipV += (-M.dip * 260 - M.dipV * 23) * dt;
  M.dip = clamp(M.dip + M.dipV * dt, -0.2, 0.12);
  const lean = M.kind === "dodge" || M.kind === "airdodge" ? M.side * (1 - M.t / 0.3) : 0;
  M.lean += (lean - M.lean) * (1 - Math.exp(-14 * dt));
  M.wide += ((M.kind ? 1 : 0) - M.wide) * (1 - Math.exp(-9 * dt));
  // breath comes back
  FIGHT.calm = Math.max(0, (FIGHT.calm || 0) - dt);
  if (!FIGHT.calm) FIGHT.breath = Math.min(FIGHT.most, FIGHT.breath + dt / S.breath.one);
  // over the edge: it hurts, and you are back where you last stood
  if (pit && !b.ground && !b.falling) b.falling = 0.001;
  if (b.falling && (b.falling += dt) > 0.05 && (b.y < -2.4 || (b.ground && pit))) {
    fightHurt(1, null, true);
    const yaw = b.yaw,
      p = b.pitch;
    M.kind = "";
    if (FIGHT.hp > 0) (bodyPlace(M.ok[0], M.ok[2], yaw), (b.y = b.old[1] = M.ok[1]), (b.pitch = p));
    b.falling = 0;
    M.fell = 0.9;
  } else if (!pit) b.falling = 0;
}
// what all this does to your eyes: small, and less with the setting "Head movement"
function movesCam(C) {
  if (!FIGHT.on) return;
  const k = SET.bob,
    M = MOVE;
  C.eye[1] += M.dip * (0.35 + 0.65 * k);
  C.roll += M.lean * 0.028 * k + (M.kind === "slide" ? -0.012 * k : 0);
  C.fov += (M.wide * 0.05 - (1 - PACES.world) * 0.05) * k;
  if (M.fell > 0) C.fade = clamp(1 - M.fell * 1.3, 0, 1);
  if (typeof gunsCam === "function") gunsCam(C, k);
  if (FIGHT.down > 0) {
    // on the floor, on your side
    const u = smooth(clamp(FIGHT.down / 0.7, 0, 1));
    C.eye[1] = lerp(C.eye[1], BODY.y + 0.22, u);
    C.roll = lerp(C.roll, 1.1 * (0.3 + 0.7 * k), u);
    C.fade = clamp(1.9 - FIGHT.down * 0.75, 0, 1);
  }
  if (FIGHT.hurt > 0) C.pitch -= FIGHT.hurt * 0.03 * k * Math.sin(FIGHT.hurt * 9);
}
// ---- keys, mouse, pad ----
// a key goes down; true when the fight has used it
function fightKey(code) {
  if (!FIGHT.on || !PLAYING) return false;
  if (FIGHT.down > 1.2) return (fightAgain(), true);
  const now = performance.now();
  if (code === "KeyA" || code === "KeyD" || code === "KeyS") {
    if (MOVE.tap === code && now - MOVE.tapAt < 260) (KEYS[code] = true), inputRead(), moveDodge(), (MOVE.tap = "");
    else ((MOVE.tap = code), (MOVE.tapAt = now));
    return false;
  }
  if (code === "Space") return (inputRead(), moveLeap(), true);
  if (code === "KeyQ") return (inputRead(), moveDodge(), true);
  if (code === "KeyC") return (moveSlide(), false);
  return typeof gunKey === "function" && gunKey(code);
}
// the pad while a fight is on: A leap, B dodge (running: slide), right trigger shoot, left trigger the gun's own trick, X reload, Y the other gun
function fightPad(down, hit) {
  if (!FIGHT.on) return false;
  if (FIGHT.down > 1.2 && hit(0)) return (fightAgain(), true);
  if (hit(0)) moveLeap();
  if (hit(1)) down[10] || down[4] ? moveSlide() || moveDodge() : moveDodge();
  if (typeof gunPad === "function") gunPad(down, hit);
  if (hit(9)) playStop();
  return true;
}
// ---- getting hurt ----
// n marks less, from the point `at` (or nowhere); `sure`: nothing saves you from it. True when it landed
function fightHurt(n, at, sure) {
  if ((bodySafe() && !sure) || FIGHT.down) return false;
  FIGHT.hp = Math.max(0, FIGHT.hp - n);
  FIGHT.stats.hits += n;
  FIGHT.mercy = 0.8;
  FIGHT.hurt = 1;
  FIGHT.from = at ? Math.atan2(at[2] - BODY.z, at[0] - BODY.x) : null;
  MOVE.dipV -= 0.6;
  sfx("hurt", null, 1);
  if (FIGHT.hp <= 0) {
    FIGHT.down = 0.001;
    MOVE.kind = "";
    KEYS.Mouse0 = false;
    sfx("fall", null, 1);
  }
  return true;
}
// up again after a lost fight: the place as it was
function fightAgain() {
  FIGHT.down = 0;
  PACES.slow = 0;
  placeStart(PLACE.id);
}
// ---- the marks on the screen ----
const FHUD = { el: null, was: "" };
function fightHud() {
  let e = FHUD.el;
  if (!e) {
    const style = document.createElement("style");
    style.textContent = `
#fight { left: 0; top: 0; width: 100%; height: 100% }
#fight .row { position: absolute; left: 3.2vmin; display: flex; gap: 6px }
#fight .hp { bottom: 5vmin } #fight .br { bottom: 3.2vmin }
#fight i { display: block; background: rgb(12 12 18 / .72); box-shadow: 0 0 0 1px rgb(0 0 0 / .8); overflow: hidden }
#fight .hp i { width: 30px; height: 9px; transform: skewX(-18deg) } #fight .br i { width: 22px; height: 4px; transform: skewX(-18deg) }
#fight i b { display: block; height: 100%; transform-origin: 0 50%; background: rgb(236 218 190) } #fight .br b { background: rgb(240 150 78) }
#fight .low .hp b { background: rgb(226 74 44) }
#fight .veil { position: absolute; inset: 0; opacity: 0 }
#fight .hurt { background: radial-gradient(ellipse at center, transparent 45%, rgb(150 26 14 / .75) 105%) }
#fight .slow { background: radial-gradient(ellipse at center, transparent 40%, rgb(18 40 74 / .8) 110%) }
#fight .sign { position: absolute; left: 50%; top: 50%; width: 0; height: 0; opacity: 0 }
#fight .sign::before { content: ""; position: absolute; left: -90px; top: -40vmin; width: 180px; height: 22px; background: rgb(255 128 48); clip-path: polygon(0 100%, 14% 30%, 50% 0, 86% 30%, 100% 100%, 82% 62%, 50% 38%, 18% 62%) }
#fight .sign.blow::before { background: rgb(255 66 36); height: 34px }
#fight .hit { position: absolute; left: 50%; top: 50%; width: 22px; height: 22px; margin: -11px; opacity: 0; background: linear-gradient(45deg, transparent 46%, #ffe3b4 46% 54%, transparent 54%), linear-gradient(-45deg, transparent 46%, #ffe3b4 46% 54%, transparent 54%); -webkit-mask: radial-gradient(circle, transparent 5px, #000 5.5px); mask: radial-gradient(circle, transparent 5px, #000 5.5px) }
#fight .word { position: absolute; left: 0; right: 0; top: 44%; text-align: center; font-size: 1.25em }
#fbtn { inset: 0; pointer-events: none }
#fbtn button { position: absolute; padding: 0; pointer-events: auto; width: 62px; height: 62px; border-radius: 50%; background: rgb(12 12 18 / .5); border: 1px solid rgb(236 232 225 / .35); text-align: center; font-size: 12px }`;
    document.head.append(style);
    e = document.createElement("div");
    e.id = "fight";
    e.innerHTML = `<div class="veil slow"></div><div class="veil hurt"></div>${'<div class="sign"></div>'.repeat(4)}<div class="hit"></div>
<div class="row hp"></div><div class="row br"></div><div class="word" hidden></div>`;
    $("hud").prepend(e);
    const T = document.createElement("div");
    T.id = "fbtn";
    for (const [name, right, bottom, press, up] of [["Shoot", 26, 92, () => fightMouse(0, true), () => fightMouse(0, false)], ["Dodge", 104, 92, moveDodge], ["Leap", 116, 18, moveLeap], ["Trick", 26, 166, () => fightMouse(2, true), () => fightMouse(2, false)]]) { // prettier-ignore
      const b = document.createElement("button");
      b.textContent = name;
      b.style.cssText = `right:${right}px;bottom:${bottom}px`;
      b.addEventListener("pointerdown", ev => (ev.preventDefault(), FIGHT.down > 1.2 ? fightAgain() : press()));
      if (up) for (const n of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(n, up);
      T.append(b);
    }
    $("thumbs").append(T);
    const q = s => e.querySelector(s);
    FHUD.el = e;
    Object.assign(FHUD, { hp: q(".hp"), br: q(".br"), hurt: q(".hurt"), slow: q(".slow"), signs: [...e.querySelectorAll(".sign")], hit: q(".hit"), word: q(".word"), pads: T });
  }
  e.hidden = !FIGHT.on;
  FHUD.pads.hidden = !FIGHT.on;
  if (!FIGHT.on) return;
  const marks = (box, n, have) => {
      if (box.children.length !== n) box.innerHTML = "<i><b></b></i>".repeat(n);
      for (let i = 0; i < n; i++) {
        const v = Math.round(clamp(have - i, 0, 1) * 20) / 20,
          c = box.children[i].firstChild;
        if (c.v !== v) c.style.transform = `scaleX(${(c.v = v)})`;
      }
    },
    fade = (x, v) => {
      v = Math.round(v * 25) / 25;
      if (x.v !== v) x.style.opacity = x.v = v;
    };
  marks(FHUD.hp, FIGHT.max, FIGHT.hp);
  marks(FHUD.br, FIGHT.most, FIGHT.breath);
  if (FHUD.lowWas !== FIGHT.hp < 2) e.classList.toggle("low", (FHUD.lowWas = FIGHT.hp < 2));
  fade(FHUD.hurt, Math.max(FIGHT.hurt * 0.9, FIGHT.hp < 2 ? 0.28 : 0));
  fade(FHUD.slow, (1 - PACES.world) * 0.9);
  fade(FHUD.hit, FIGHT.mark || 0);
  // the marks at the edge: someone you can't see is about to strike or shoot (22-foes fills FIGHT.signs)
  for (let i = 0; i < 4; i++) {
    const s = FHUD.signs[i],
      g = FIGHT.signs && FIGHT.signs[i],
      v = g ? g.k : 0;
    fade(s, v);
    if (v > 0) ((s.style.transform = `rotate(${Math.round((g.a * 180) / Math.PI)}deg)`), s.classList.toggle("blow", !!g.blow));
  }
  const word = FIGHT.down > 1.2 ? "You are down. Press any key to try again." : FIGHT.won > 1.2 ? "The hold is quiet." : "";
  if (FHUD.wordWas !== word) ((FHUD.word.textContent = FHUD.wordWas = word), (FHUD.word.hidden = !word));
}
// ---- the clock of a fight ----
// a place with fighting in it: called while it is built, adds the lamps and moving things the fight needs. P: the place's object
function fightReady(P) {
  FIGHT.next = P;
  P.fight = true;
  if (typeof gunsReady === "function") gunsReady(P);
  if (typeof foesReady === "function") foesReady(P);
  if (typeof steamReady === "function") steamReady(P);
}
// a fight's place has been opened (or left)
function fightOpen() {
  FIGHT.place = PLACE;
  FIGHT.on = !!PLACE.fight;
  Object.assign(FIGHT, { hp: FIGHT.max, breath: FIGHT.most, mercy: 0, hurt: 0, down: 0, won: 0, t: 0, signs: null, mark: 0, stats: { hits: 0, shots: 0, dodges: 0, slow: 0 } });
  Object.assign(MOVE, { kind: "", safe: 0, rest: 0, air: 0, airLeft: 1, dip: 0, dipV: 0, lean: 0, fell: 0 });
  Object.assign(PACES, { world: 1, you: 1, slow: 0, rest: 0 });
  BODY.glide = BODY.falling = 0;
  vset(MOVE.ok, BODY.x, BODY.y, BODY.z);
  vset(MOVE.ok2, BODY.x, BODY.y, BODY.z);
  if (INPUT.to === MOVE.to) INPUT.to = null;
  if (FIGHT.on) HANDS.wear = "day";
  if (typeof gunsOpen === "function") gunsOpen();
  if (typeof foesOpen === "function") foesOpen();
}
// dt: the world's time (slowed); your own runs on with PACES.you
function fightTick(dt) {
  if (PLACE !== FIGHT.place) (fightOpen(), fightHud());
  if (!FIGHT.on) return;
  const mine = (dt / PACES.world) * PACES.you;
  FIGHT.t += dt;
  FIGHT.mercy = Math.max(0, FIGHT.mercy - mine);
  FIGHT.hurt = Math.max(0, FIGHT.hurt - mine * 1.9);
  FIGHT.mark = Math.max(0, (FIGHT.mark || 0) - mine * 6);
  MOVE.fell = Math.max(0, MOVE.fell - mine);
  if (FIGHT.down) ((FIGHT.down += mine), (INPUT.f = INPUT.s = 0));
  if (typeof foesTick === "function") foesTick(dt);
  if (typeof gunsTick === "function") gunsTick(dt, mine);
  if (typeof steamTick === "function") steamTick(dt);
  fightHud();
}
// sounds of the body
Object.assign(SFX, {
  dodge: k => {
    k.nz(0.2, 700, 2100, 0.2, "bandpass", 1.1, 0, 0.05);
    k.nz(0.09, 420, 160, 0.3, "lowpass", 0.8, 0.02);
    k.nz(0.12, 2600, 1200, 0.07, "bandpass", 2, 0.17);
  },
  slide: k => {
    k.nz(0.62, 1500, 480, 0.24, "bandpass", 0.9, 0, 0.05);
    k.nz(0.5, 4200, 2400, 0.06, "bandpass", 3, 0.03, 0.05);
    k.tone("sine", 92, 48, 0.12, 0.3);
  },
  leap: k => {
    k.nz(0.1, 900, 300, 0.2);
    k.nz(0.22, 500, 1500, 0.1, "bandpass", 1, 0.05, 0.08);
  },
  slowIn: k => {
    k.tone("sine", 210, 44, 0.75, 0.42);
    k.tone("sine", 640, 160, 0.5, 0.08);
    k.nz(0.7, 3000, 180, 0.16, "bandpass", 1.2, 0, 0.02);
  },
  noBreath: k => k.nz(0.14, 900, 600, 0.1, "bandpass", 2),
  hurt: k => {
    k.tone("sine", 130, 45, 0.2, 0.6);
    k.nz(0.12, 1800, 300, 0.4);
    k.tone("sawtooth", 320, 190, 0.16, 0.07, 0.02, 0.01, 900);
  },
  fall: k => {
    k.tone("sine", 90, 30, 0.4, 0.6, 0.35);
    k.nz(0.3, 700, 120, 0.4, "lowpass", 0.7, 0.35);
  },
});
