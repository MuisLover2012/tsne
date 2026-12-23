// ===== the pawn keeper's back room (the gun quest, content/quests/intro-gun.js; content/levels/shop-pawn.js): sneaking in while they go
// their round (content/life/side-gun.js `pawnIn`), what they see and hear, the warning and the three seconds, the tags you can pull off
// their string to draw them, the gun off the rack, the fist fight if you stay, and what is said of it afterwards =====
const PAWN = { lost: false, won: false, shouted: false, give: false }; // saved: thrown out after a fight, beat them, their shout heard, they owe you the gun
const PAWN_AT = {
  flapX: 6.55, // the open end of the cage
  line: 3.1, // further north than this is the keeper's side
  board: [6.3, 3.55], // the loose board that squeaks
  tags: [3.15, 3.4], // the tags on their string, on your side
  rack: [9.72, 2.35, 0.46, Math.PI],
  door: 2 * 11 + 7, // the back room's door (its cell)
};
// the round's clock (side-gun.js): at the hatch until LEAVE, back at the hatch after BACK
const PAWN_T = { leave: 12, loop: 1, back: 40 };
// what is going on in the shop now (not saved: a room made afresh starts it over)
const PAWN_H = { warn: 0, face: 0, heard: 0, look: false, fall: -1, hiss: false, squeak: false };
// more answers in the keeper's talk at the hatch while the quest is on: push a function returning [answer, reply, act] or null
// (content/quests/intro-gun.js puts them before "Not now.")
const PAWN_MORE = [];
// for other systems (blackmail): the fight, from wherever they are; the gun for nothing, fetched and pushed over (outcome
// `blackmail`). Each returns false when it can't happen now
function pawnFight() {
  if (LEVEL.id !== "shop-pawn" || BRAWL.on || PAWN.won || DEAL.id || !pawnKeeper()) return false;
  brawlStart();
  return true;
}
function pawnGive() {
  if (LEVEL.id !== "shop-pawn" || BRAWL.on || PAWN.won || DEAL.id || !pawnOpen() || !pawnHome()) return false;
  dealPlay("pawngive");
  return true;
}
// how a fight goes
const BRAWL = { on: false };
const BRAWL_N = {
  hp: 110, // theirs
  you: 100, // yours (not your health: you cannot die here)
  punch: 13,
  hit: 25, // four of theirs and you are out
  wind: 0.7, // the wind-up you can read
  swing: 0.24,
  open: 0.75, // after a swing, wide open
  speed: 1.1,
  reach: 0.72,
  keep: 0.48, // how near they stand (cells: a little over a metre), close enough for their face and fists
};
// their arms in a fight ([left elbow, left hand, right elbow, right hand], as ARM_POSES)
const BRAWL_ARMS = {
  guard: [
    [-7, 2, 34],
    [-3.5, 7.5, 41],
    [7, 2, 34],
    [3.5, 7.5, 41],
  ],
  // wound up: that shoulder back, the fist up beside the head, the other hand out ahead. Swung: the arm straight out at your face
  windR: [
    [-6.5, 5, 37],
    [-4, 11, 41],
    [11, -5, 43],
    [8, -0.5, 49],
  ],
  windL: [
    [-11, -5, 43],
    [-8, -0.5, 49],
    [6.5, 5, 37],
    [4, 11, 41],
  ],
  swingR: [
    [-7, 2, 34],
    [-3.5, 6, 41],
    [6, 7, 44],
    [-1, 18, 47],
  ],
  swingL: [
    [-7, 7, 44],
    [-1, 17, 47],
    [7, 2, 34],
    [3.5, 6, 41],
  ],
  hurt: [
    [-9, 0, 36],
    [-11, 3, 37],
    [9, 0, 36],
    [11, 3, 37],
  ],
};
const BRAWL_LOOK = {
    ...LOOK,
    cy: {},
    belt: 14,
    coat: true,
    collar: "high",
    skin: 13,
    hair: 12,
    style: "bald",
    suit: 11,
    dark: 15,
    acc: 22,
    beard: 12,
    bst: "full",
    build: 2,
  },
  BRAWL_MODELS = {};
SFX.squeak = (nz, tone) => {
  tone("square", 700, 1250, 0.13, 0.07);
  tone("square", 1150, 620, 0.2, 0.05, 0.11);
};
const pawnOpen = () => !!questOf("gun").at && !questOf("gun").out; // the quest is on and you have no gun yet
const pawnHisSide = () => P.x > 7 || P.y < PAWN_AT.line;
// the keeper's scene that shows now, and where they are in it
function pawnKeeper() {
  for (const id of ["pawnLook", "pawnIn", "pawnSold"]) {
    const L = lifeOf(id);
    if (L && !L.hidden) return { L, s: actorAt(L.sc, "pk", L.t) };
  }
  return null;
}
// is nobody sitting at the console (someone may read what is open on it)
function pawnSeatFree() {
  const K = !BRAWL.on && pawnKeeper();
  return !K || Math.hypot(K.s.x - 3.5, K.s.y - 1.65) > 0.7;
}
// are they at the hatch, to be talked to (anywhere but the shop: yes)
function pawnHome() {
  if (LEVEL.id !== "shop-pawn") return true;
  const L = lifeOf("pawnIn");
  if (!L) return true;
  if (!L.hidden) return L.t < PAWN_T.leave + 0.3 || L.t > PAWN_T.back || !!L.part;
  const S2 = lifeOf("pawnSold");
  return !!S2 && !S2.hidden;
}
// do they see you where you are: close, or ahead of them with nothing between
function pawnSees(s) {
  const d = Math.hypot(P.x - s.x, P.y - s.y);
  if (d < 0.7) return true;
  return Math.abs(angDiff(s.fa, Math.atan2(P.y - s.y, P.x - s.x))) < 1.65 && los(s.x, s.y, P.x, P.y);
}
const pawnSay = text => say("Pawn keeper", text, { voice: "old", now: true });
// the warning: a shout, then three seconds to be on your own side again (one, if you came in running or have been thrown out before)
function pawnWarn() {
  if (PAWN_H.warn > 0) return;
  PAWN_H.warn = PAWN.lost || P.run ? 1 : 3;
  PAWN_H.face = PAWN_H.warn + 0.6;
  pawnSay(PAWN.lost ? "You again. OUT from there." : "Hey. HEY. Other side of the counter.");
  sfx("sus", 0.8);
}
// a noise: they turn to it, and if it was made on their side and nothing hides you, that is the warning
function pawnHeard() {
  if (PAWN_H.hiss || PAWN_H.heard > 0 || PAWN_H.warn > 0) return;
  PAWN_H.heard = 0.9;
  PAWN_H.face = 2;
  pawnSay("...Who's that?");
}
// the noise your feet make, and the board by the flap. The pipe's hiss covers all of it
function pawnNoise(k) {
  const hiss = TIME % 11 < 3.4,
    [bx, by] = PAWN_AT.board,
    on = Math.abs(P.x - bx) < 0.3 && Math.abs(P.y - by) < 0.2 && P.spd > 0.25;
  if (hiss && !PAWN_H.hiss) sfx("hiss", 0.45, { pos: [5.2, 5.9] });
  PAWN_H.hiss = hiss;
  if (on && !PAWN_H.squeak) {
    sfx("squeak", 1, { pos: [bx, by] });
    pawnHeard();
  }
  PAWN_H.squeak = on;
  const near = pawnHisSide() || (P.x > 5.6 && P.y < 4.2);
  if (near && P.spd > 0.6 && P.cr < 0.5 && Math.hypot(P.x - k.s.x, P.y - k.s.y) < 4.5) pawnHeard();
}
// their round, their eyes and ears
function pawnWatch(dt) {
  const k = pawnKeeper();
  if (!k) return;
  const { L } = k,
    attend = PAWN.lost || (P.cr < 0.5 && P.y > PAWN_AT.line && P.y < 4.2 && P.x > 3.8 && P.x < 5.3);
  L.pace = 1;
  if (L.id === "pawnIn" && !L.part && !L.next && attend) {
    if (L.t >= PAWN_T.leave - 0.1 && L.t < PAWN_T.leave + 0.3)
      L.t = PAWN_T.loop; // they stay at the hatch with you
    else if (L.t > PAWN_T.leave && L.t < PAWN_T.back) L.pace = 2.5; // ...or come back to it
  }
  PAWN_H.face = Math.max(0, PAWN_H.face - dt);
  pawnNoise(k);
  if (PAWN_H.heard > 0 && (PAWN_H.heard -= dt) <= 0) {
    if (pawnHisSide() && los(k.s.x, k.s.y, P.x, P.y)) pawnWarn();
    else pawnSay("...Rats.");
  }
  if (PAWN_H.warn <= 0) {
    if (pawnHisSide() && pawnSees(k.s)) pawnWarn();
    return;
  }
  L.pace = 1e-6; // they stop what they are doing and look at you
  PAWN_H.face = Math.max(PAWN_H.face, 0.4);
  if (!pawnHisSide()) {
    PAWN_H.warn = 0;
    $("toast").style.display = "none";
    return pawnSay("...And stay that side.");
  }
  toast("Get back. " + Math.ceil(PAWN_H.warn), 0.2);
  if ((PAWN_H.warn -= dt) > 0) return;
  PAWN_H.warn = 0;
  if (pawnOpen()) brawlStart();
  else pawnThrow(false);
}
// they turn to you while they have heard or seen something (seated: the head and chest only)
const actorAtShop = actorAt;
actorAt = (sc, id, t) => {
  const s = actorAtShop(sc, id, t);
  if (id !== "pk" || PAWN_H.face <= 0 || !P || !LEVEL || LEVEL.id !== "shop-pawn") return s;
  if (s.pose !== "sit") s.fa += angDiff(s.fa, Math.atan2(P.y - s.y, P.x - s.x)) * clamp(PAWN_H.face / 0.4, 0, 1);
  return s;
};
// thrown out into the Well
function pawnThrow(fought) {
  const e = LEVEL.exits[0];
  brawlEnd();
  if (fought) PAWN.lost = true;
  pawnSay(fought ? "OUT. And think before you come back." : "OUT.");
  gunJolt(6, 9);
  hurtFlash();
  sfx("impact");
  toast("They have you by the collar, and then you are on the plaza.", 2.6);
  EXIT.cool = 0;
  introExit(e);
}
// a fight begins where they stand
function brawlStart() {
  const k = pawnKeeper();
  if (!k || BRAWL.on) return;
  Object.assign(BRAWL, {
    on: true,
    x: k.s.x,
    y: k.s.y,
    fa: k.s.fa,
    hp: BRAWL_N.hp,
    you: BRAWL_N.you,
    st: "come",
    t: 0.9,
    ph: 0,
    mv: false,
    side: "R",
    hurts: 0,
    flinch: 0,
    mel: P.mel || 0,
    punch: false,
    done: false,
  });
  for (const id of ["pawnLook", "pawnIn", "pawnSold"]) {
    const L = lifeOf(id);
    if (L) L.hidden = true;
  }
  if (DOORS[PAWN_AT.door]) DOORS[PAWN_AT.door].hold = 1;
  for (const pose in BRAWL_ARMS) warmLater(() => brawlModel(pose));
  P.safe = TIME + 0.5;
  pawnSay("Right. Come here.");
  toast(padOn() ? "Fists. B punches. Stay out of the swing." : "Fists. Q punches, Alt dodges. Stay out of the swing.", 3.5);
}
// the fight is over, however it went
function brawlEnd() {
  if (!BRAWL.on) return;
  BRAWL.on = false;
  if (DOORS[PAWN_AT.door]) delete DOORS[PAWN_AT.door].hold;
}
// they are beaten: down on one knee where the fight left them
function brawlWin() {
  brawlEnd();
  PAWN.won = true;
  BRAWL.eyes = 0.9; // your eyes follow them down (fistDrop)
  // the last blow drives them back a step, so the whole of them on one knee is in your view
  const away = Math.atan2(BRAWL.y - P.y, BRAWL.x - P.x),
    gap = Math.hypot(BRAWL.x - P.x, BRAWL.y - P.y);
  for (let g = gap; g < 0.85; g += 0.05) {
    const q = { x: BRAWL.x + Math.cos(away) * 0.05, y: BRAWL.y + Math.sin(away) * 0.05 };
    pushOut(q, 0.2);
    Object.assign(BRAWL, q);
  }
  // (turned a little aside, the head back to you: head on, the knee and the hand on the deck hide each other)
  pawnKnee(BRAWL.x, BRAWL.y, Math.atan2(P.y - BRAWL.y, P.x - BRAWL.x) + 0.85);
  for (const id of ["pawnIn", "pawnLook", "pawnSold"]) {
    const L = lifeOf(id);
    if (L) L.hidden = true;
  }
}
function pawnKnee(x, y, fa) {
  const L = lifeOf("pawnKnee");
  if (!L) return;
  Object.assign(L.sc.actors.pk.init, { x, y, fa });
  L.at = [x, y, 9];
  lifeStart("pawnKnee");
}
// where they make for: round by the open flap or through the back room's door when you are on the far side of it
function brawlGoal() {
  const zone = (x, y) => (x > 7 ? 2 : y < 3 ? 1 : 0),
    a = zone(BRAWL.x, BRAWL.y),
    b = zone(P.x, P.y);
  if (a === b || Math.hypot(P.x - BRAWL.x, P.y - BRAWL.y) < 1) return [P.x, P.y]; // (within reach is reach)
  if (a === 2) return [6.6, 2.5];
  if (a === 1 && b === 2) return BRAWL.x < 6.9 && Math.abs(BRAWL.y - 2.5) > 0.12 ? [6.75, 2.5] : [8.3, 2.5];
  const far = Math.abs(BRAWL.x - PAWN_AT.flapX) < 0.25;
  return a === 0 ? [PAWN_AT.flapX, far ? 2.4 : 3.6] : [PAWN_AT.flapX, far ? 3.6 : 2.5];
}
function brawlTurn(to, rate, dt) {
  BRAWL.fa += clamp(angDiff(BRAWL.fa, to), -rate * dt, rate * dt);
}
function brawlStep(x, y, speed, dt) {
  const B = BRAWL,
    d = Math.hypot(x - B.x, y - B.y);
  if (d < 0.05) return;
  const go = Math.min(d, speed * dt),
    [x0, y0] = [B.x, B.y];
  B.x += ((x - B.x) / d) * go;
  B.y += ((y - B.y) / d) * go;
  pushOut(B, 0.2);
  B.ph += gaitAdvance(B, B.x - x0, B.y - y0, dt, B.ph, { fa: B.fa, r: 0.2 }); // the feet by the ground covered (03d)
}
// their swing lands, unless you are out of its reach or its arc, or dodging
function brawlLand(d, to) {
  if (d > BRAWL_N.reach || Math.abs(angDiff(BRAWL.fa, to)) > 0.7 || P.ifr > 0) return void sfx("dash", 0.6);
  const side = BRAWL.side === "R" ? 1 : -1;
  BRAWL.you -= BRAWL_N.hit;
  P.vx += Math.cos(to) * 3.6;
  P.vy += Math.sin(to) * 3.6;
  P.a += side * 0.16;
  P.pitch = clamp(P.pitch + 9, -120, 95);
  P.shake = Math.max(P.shake, 0.2);
  gunJolt(3, side * 6);
  hurtFlash();
  snd("hurt");
  sfx("impact");
  rumble(180, 0.8, 0.5);
  if (BRAWL.you <= 0) pawnThrow(true);
}
// your punch (13b: P.mel is the arm on its way out), landing half way
function brawlPunch(d, to) {
  const B = BRAWL;
  if (P.mel > B.mel + 0.001) B.punch = true;
  B.mel = P.mel;
  if (!B.punch || P.mel > 0.18) return;
  B.punch = false;
  if (d > 0.85 || Math.abs(angDiff(P.a, to + Math.PI)) > 0.6) return;
  B.hp -= BRAWL_N.punch;
  B.flinch = 0.25;
  sfx("impact");
  P.shake = Math.max(P.shake, 0.08);
  rumble(100, 0.6, 0.2);
  burst(B.x - Math.cos(B.fa) * -0.1, B.y - Math.sin(B.fa) * -0.1, 0.62, 5, [12, 13]);
  if (B.hp <= 0) return brawlWin();
  // they rock back, unless the swing is already coming, or you have had two in a row off them
  if (B.st !== "swing" && B.hurts < 2) {
    B.st = "hurt";
    B.t = 0.35;
    B.hurts++;
    brawlStep(B.x - Math.cos(to), B.y - Math.sin(to), 6, 0.025);
  }
}
// just after the win your eyes go down to them on the deck, then they are your own again
function fistDrop(dt) {
  BRAWL.eyes -= dt;
  P.pitch += (-75 - P.pitch) * Math.min(1, dt * 5);
}
function fistTick(dt) {
  const B = BRAWL,
    d = Math.hypot(P.x - B.x, P.y - B.y),
    to = Math.atan2(P.y - B.y, P.x - B.x);
  S.armed = false;
  P.gun = 0;
  B.mv = false;
  B.t -= dt;
  B.flinch = Math.max(0, B.flinch - dt);
  brawlPunch(d, to);
  if (!B.on) return;
  if (B.st === "come") {
    const [x, y] = brawlGoal(),
      far = x === P.x && y === P.y;
    brawlTurn(far ? to : Math.atan2(y - B.y, x - B.x), 5, dt);
    if (!far || d > BRAWL_N.keep) brawlStep(x, y, BRAWL_N.speed, dt);
    if (far && d < 0.65 && B.t <= 0) {
      B.st = "wind";
      B.t = BRAWL_N.wind;
      B.side = B.side === "R" || Math.random() < 0.3 ? "L" : "R";
      sfx("sus", 0.5);
    }
  } else if (B.st === "wind") {
    brawlTurn(to, 1.8, dt);
    if (d > BRAWL_N.keep) brawlStep(P.x, P.y, 0.35, dt);
    if (B.t <= 0) {
      B.st = "swing";
      B.t = BRAWL_N.swing;
      B.done = false;
    }
  } else if (B.st === "swing") {
    if (d > 0.45) brawlStep(B.x + Math.cos(B.fa), B.y + Math.sin(B.fa), 1.4, dt);
    if (!B.done && B.t < BRAWL_N.swing * 0.5) {
      B.done = true;
      brawlLand(d, to);
    }
    if (B.t <= 0) {
      B.st = "open";
      B.t = BRAWL_N.open;
      B.hurts = 0;
    }
  } else if (B.t <= 0) {
    B.st = "come";
    B.t = 0.15;
  }
  if (B.on) BLOCKERS.push({ x: B.x, y: B.y, r: 0.2 });
}
// their body in a pose, on the legs of this step
// their body in a pose, on the legs of this step (head: turned on the neck; struck: it snaps back)
function brawlModel(pose, legs = "idle", struck = false) {
  const k = legs + "|" + pose + (struck ? "!" : "");
  return (
    BRAWL_MODELS[k] || (BRAWL_MODELS[k] = voxPerson(BRAWL_LOOK, legs, BRAWL_ARMS[pose], struck ? [0.45, -0.45, 0.2] : undefined))
  );
}
function brawlDraw() {
  const B = BRAWL;
  if (!B.on) return;
  const struck = B.flinch > 0,
    swinging = B.st === "wind" || B.st === "swing",
    pose = swinging ? B.st + B.side : struck || B.st === "hurt" ? "hurt" : "guard",
    side = B.side === "R" ? 1 : -1,
    // the whole body winds back and follows through, so the swing reads
    twist = B.st === "wind" ? -0.5 * side : B.st === "swing" ? 0.18 * side : 0,
    tip = struck ? -0.22 : B.st === "wind" ? -0.1 : B.st === "swing" ? 0.17 : B.st === "open" ? 0.12 : 0.04,
    [legs, oz] = poseName(B.ph, B.mv, false, 0, ["back", "brisk", "run"].includes(B.gait) ? B.gait : null);
  B.rect = drawVox(brawlModel(pose, legs, struck), B.x, B.y, B.fa + twist, false, oz, [
    Math.cos(B.fa) * tip,
    Math.sin(B.fa) * tip,
  ]);
}
// beaten: the right knee on the floor, the right hand flat on it, the left on the other knee, the head up to you, the back heaving
const PAWN_KNEE_ARMS = [
    [-8, 6, 27],
    [-4, 9, 19],
    [10, 6, 22],
    [11, 10, 4],
  ],
  PAWN_KNEE = [];
function kneeModel(t) {
  const k = t < 0.45 ? 2 : Math.sin(t * 4.2) > 0 ? 1 : 0;
  return (
    PAWN_KNEE[k] ||
    (PAWN_KNEE[k] =
      k === 2
        ? voxPerson(BRAWL_LOOK, "kn:0.5", BRAWL_ARMS.hurt)
        : voxPerson(BRAWL_LOOK, "kn:1", PAWN_KNEE_ARMS, [0.75, -0.75, 0], {
            spine: [0.72 - k * 0.1, 0.16, 0],
            shrug: [k * 1.6, k * 1.6],
          }))
  );
}
const castBodyShop = castBody;
castBody = (sc, id, s, t) => {
  if (sc.name !== "pawnKnee" || id !== "pk") return castBodyShop(sc, id, s, t);
  return { m: kneeModel(t + (sc.idle || 0)), x: s.x, y: s.y, fa: sc.actors.pk.init.fa, oz: 0, lean: [0, 0] }; // (stays turned as they fell)
};
// your own fists up, while the fight is on
HANDS.brawlguard = {
  loop: true,
  L: [[0, "eye", [98, -34, -34], [0.3, 0.7, 0.2], "fist"]],
  R: [[0, "eye", [98, 34, -34], [-0.3, 0.7, -0.2], "fist"]],
};
const handsActionShop = handsAction;
handsAction = () => handsActionShop() || (BRAWL.on ? ((HS.k = 0), "brawlguard") : null);
const lifeDrawShop = lifeDraw;
lifeDraw = () => {
  lifeDrawShop();
  if (LEVEL.id !== "shop-pawn") return;
  brawlDraw();
  drawVox(PROP_M.stoolLow, 3.5, 1.82, -Math.PI / 2, false, 0); // their seat at the console
  // the tags on their string, or falling off it
  const u = PAWN_H.fall < 0 ? 0 : clamp((TIME - PAWN_H.fall) / 0.35, 0, 1);
  drawVox(PROP_M.tagRow, PAWN_AT.tags[0], PAWN_AT.tags[1], Math.PI / 2 + u * 0.5, false, 0.5 * (1 - u * u));
};
// theirs over their head, yours low in the middle
on("draw", () => {
  if (!BRAWL.on) return;
  const bar = (x, y, w, k, c) => {
    for (let i = 0; i < w; i++) for (let j = 0; j < 3; j++) px((x + i) | 0, (y + j) | 0, i < w * k ? c : 15);
  };
  if (BRAWL.rect) bar(BRAWL.rect.scx - 16, Math.max(3, BRAWL.rect.top - 7), 32, BRAWL.hp / BRAWL_N.hp, 3);
  bar(W / 2 - 30, H - 12, 60, BRAWL.you / BRAWL_N.you, 13);
});
// is this point near you and near the middle of your view
function pawnLooksAt(x, y, z, near) {
  return Math.hypot(x - P.x, y - P.y) < near && dealAim([x, y, z]) !== null;
}
on("prompt", A => {
  if (LEVEL.id !== "shop-pawn" || TALK.p || handing() || BRAWL.on || DEAL.id) return;
  const rack = lifeOf("pawnRack"),
    L = lifeOf("pawnIn"),
    [tx, ty] = PAWN_AT.tags;
  if (pawnOpen() && rack && !rack.hidden && P.x > 7.9 && pawnLooksAt(...PAWN_AT.rack.slice(0, 3), 1.35)) {
    A.t = "Take the sidearm";
    A.cb = () =>
      handDo(
        "takegun",
        () => PAWN_AT.rack,
        () => {
          rack.hidden = true;
          PAWN_H.warn = 0;
          questSet("gun", 0, PAWN.won ? "beat" : "backroom");
        },
        ["oldgun"],
      );
  } else if (PAWN_H.fall < 0 && L && !L.hidden && !L.part && L.t < PAWN_T.leave && pawnLooksAt(tx, ty, 0.6, 1.2)) {
    A.t = "Pull the tags off their string";
    A.cb = () => {
      PAWN_H.fall = TIME;
      sfx("clatter", 0.8, { pos: PAWN_AT.tags });
    };
  }
});
// the tags hit the floor: round they come to look
function pawnDraw() {
  const L = lifeOf("pawnIn"),
    G = lifeOf("pawnLook");
  if (!L || !G || L.hidden) return;
  PAWN_H.look = true;
  lifeStart("pawnLook");
  lifeHop(L, G);
  L.hidden = true;
}
on("lifedone", d => {
  if (!d || d.name !== "pawnLook") return;
  const L = lifeOf("pawnIn"),
    G = lifeOf("pawnLook");
  PAWN_H.look = false;
  G.hidden = true;
  L.hidden = false;
  L.t = PAWN_T.loop;
  lifeHop(G, L);
});
on("tick", ({ dt }) => {
  const out = questOf("gun").out;
  if (LEVEL.id === "well" && out === "backroom" && !PAWN.shouted && Math.hypot(P.x - 10.5, P.y - 3) > 6) {
    PAWN.shouted = true; // you are leaving the plaza: they have found the rack
    say("Pawn keeper", "My rack! MY RACK!", { voice: "old" });
    sfx("alert", 0.35);
  }
  if (LEVEL.id !== "shop-pawn" || P.down > 0) return;
  if (BRAWL.on) return fistTick(dt);
  if (BRAWL.eyes > 0) fistDrop(dt);
  if (PAWN.won) {
    const L = lifeOf("pawnKnee");
    if (L && L.state === "wait") pawnKnee(6, 2.2, Math.PI / 2);
    return;
  }
  if (PAWN_H.fall >= 0 && !PAWN_H.look && TIME - PAWN_H.fall > 0.6 && TIME - PAWN_H.fall < 1) pawnDraw();
  if (DEAL.id || TALK.p || EXIT.t >= 0) return;
  pawnWatch(dt);
});
// the shop is shut once you have beaten its keeper
on("leaving", d => {
  if (d.to === "shop-pawn" && questOf("gun").out === "beat") d.stop = "Shut. A rag is tied through the handle.";
});
// a room made afresh starts it all over
on("reset", () => {
  BRAWL.on = false;
  Object.assign(PAWN_H, { warn: 0, face: 0, heard: 0, look: false, fall: -1, hiss: false, squeak: false });
});
on("newgame", () => Object.assign(PAWN, { lost: false, won: false, shouted: false, give: false }));
saveable(
  "pawn",
  () => ({ ...PAWN }),
  d => Object.assign(PAWN, { lost: false, won: false, shouted: false, give: false }, d),
);
