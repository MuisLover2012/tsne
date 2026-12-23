// ===== UI: toasts, the HUD (health, ammo, stealth meter), the interact prompt, and the gamepad =====
let toastT = 0;
// a message in the middle of the screen for d seconds
function toast(t, d = 3) {
  $("toast").innerHTML = t;
  $("toast").style.display = "block";
  toastT = d;
}
// the trainer's word on what the guards are up to: only on a level that teaches (`coach: true`, the training deck). In the story
// you have it from the guards themselves
function coach(t, d) {
  if (LEVEL.coach) toast(t, d);
}
// flash the screen red when you are hit
function hurtFlash() {
  $("hit").style.opacity = 0.35;
}
let MOUSE_FREED = false; // the game let the mouse go itself (a menu, a talk), so losing it isn't a reason to pause (16)
// let the mouse go for a menu or a talk
function freeMouse() {
  if (!document.pointerLockElement) return;
  MOUSE_FREED = true;
  document.exitPointerLock();
}
// a bar that drains (health, armour), red and pulsing when low, with the number beside it
function hpBar(v, max, low, label = "HEALTH", cls = "") {
  const k = clamp(v / Math.max(1, max), 0, 1);
  v = Math.ceil(v);
  return `<span class="bar${low ? " lo" : ""} ${cls}"><span class="bl">${label}</span><span class="bt"><i style="width:${(k * 100).toFixed(1)}%"></i></span><b>${Math.max(0, v)}/${max}</b></span>`;
}
let HUD_BARE = false; // leave out the counts of what you have none of (the story, 18za)
// the HUD: health in the corner, ammo bottom right, the stealth meter at the top
function updHud(dt) {
  stealthHud();
  if (INTRO.on) return introHud(dt); // the intro has no combat bits
  const stims = HUD_BARE && !S.stims && !(P.healLeft > 0),
    throws = HUD_BARE && !S.decoys && !S.smokes;
  put(
    "hud",
    (P && P.stam < 1 ? hpBar(P.stam * 100, 100, P.winded, "STAMINA", "arm") + "<br>" : "") +
      hpBar(S.hp, S.maxHp, S.hp <= Math.max(1, Math.floor(S.maxHp / 3))) +
      (stims
        ? ""
        : `<br><span class="stims">STIMS ${S.stims}${P.healLeft > 0 ? " · healing" : ""} <small>(${padOn() ? "d-pad ↓" : "F"})</small></span>`),
    1,
  );
  const thrown = throws ? "" : `NOISE-MAKERS ${S.decoys}${S.smokes ? " · SMOKE " + S.smokes : ""}`;
  put(
    "ammo",
    S.armed
      ? `<span class="${S.mag <= 3 ? "lo" : ""}">${S.mag}</span><small> / ${S.res}${P.rel > 0 ? " · RELOADING" : S.mag === 0 && S.res === 0 ? " · EMPTY" : ""}<br>${thrown}</small>`
      : `<small>${thrown}</small>`,
    1,
  );
  put("cr", `<small>${S.cr} PC</small>`, 1);
  fadeUi(dt);
  document.body.classList.toggle("aiming", P.ads > 0.5); // keep the interact prompt off the gun while aiming
}
// the intro's HUD: no health, stims, ammo or noise-makers; your cells show for a few seconds whenever they change
const HUD_CR = { v: -1, t: 0 };
function introHud(dt) {
  for (const id of ["hud", "ammo"]) put(id, "", 1);
  if (HUD_CR.v !== S.cr) {
    if (HUD_CR.v >= 0) HUD_CR.t = 4;
    HUD_CR.v = S.cr;
  }
  HUD_CR.t = Math.max(0, HUD_CR.t - dt);
  put("cr", HUD_CR.t > 0 ? `<small>${S.cr} PC</small>` : "", 1);
  fadeUi(dt);
  document.body.classList.remove("aiming");
}
// messages time out and the red hit flash fades (every mode calls this once a frame)
function fadeUi(dt) {
  sayTick(); // captions (09b)
  emit("ui", { dt }); // systems with things on the screen keep their clocks here (18yb quest cards)
  if (toastT > 0) {
    toastT -= dt;
    if (toastT <= 0) $("toast").style.display = "none";
  }
  const h = $("hit");
  if (+h.style.opacity > 0) h.style.opacity = Math.max(0, +h.style.opacity - dt * 1.5);
}
// ===== Xbox / standard gamepad =====
// buttons: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 View, 9 Menu, 10 LS, 11 RS, 12-15 d-pad up/down/left/right
// sticks: a round dead zone (so a stick resting slightly off centre never drifts), rising from zero at its edge so there
// is no jump, and full just short of the rim. Look follows a curve: fine near the middle, fast at the edge, and a held
// full turn speeds up a little more after a moment.
const PAD = {
  on: false,
  mx: 0,
  my: 0,
  yaw: 0,
  pitch: 0,
  lt: 0,
  rt: 0,
  b: [],
  pb: [],
  held: {},
  mode: null,
  sprint: false,
  last: -9,
  boost: 0,
  dzMove: 0.18,
  dzLook: 0.14,
  yawMax: 3.3, // radians per second at full tilt
  pitchMax: 240, // horizon pixels per second at full tilt
};
// a stick through a round dead zone: [x, y, amount 0..1]
function stick(x, y, dz) {
  const m = Math.hypot(x, y);
  if (m < dz) return [0, 0, 0];
  const k = Math.min(1, (m - dz) / (0.95 - dz));
  return [(x / m) * k, (y / m) * k, k];
}
const lookCurve = k => 0.3 * k + 0.7 * k * k * k;
// shake the pad for ms milliseconds (strong and weak motors)
function rumble(ms, strong, weak) {
  try {
    const g = navigator.getGamepads && [...navigator.getGamepads()].find(g => g && g.connected);
    const va = g && g.vibrationActuator;
    if (va && va.playEffect) va.playEffect("dual-rumble", { duration: ms, strongMagnitude: strong, weakMagnitude: weak });
  } catch (e) {}
}
addEventListener("gamepadconnected", e => {
  PAD.on = true;
  PAD.last = TIME;
  toast("Controller connected: " + (e.gamepad.id.split("(")[0].trim() || "gamepad"), 2);
});
addEventListener("gamepaddisconnected", () => {
  padRelease();
  PAD.on = false;
  toast("Controller disconnected", 1.5);
});
// let go of everything the pad was holding down
function padRelease() {
  for (const k in PAD.held) if (PAD.held[k]) keys[k] = false;
  PAD.held = {};
  PAD.mx = PAD.my = PAD.yaw = PAD.pitch = 0;
  PAD.leanL = PAD.leanR = false;
  if (PAD.ads) {
    rDown = false;
    PAD.ads = false;
  }
}
// a pad button drives a key only when it changes, so the keyboard keeps working alongside it
function padKey(k, v) {
  if (!!PAD.held[k] !== v) {
    keys[k] = v;
    PAD.held[k] = v;
  }
}
const pressed = i => PAD.b[i] && !PAD.pb[i];
// the menu on screen, if any: the pause menu or the suit menu (they take the pad instead
// of play)
function openMenu() {
  for (const id of ["looks", "pause", "menu", "startPick"]) {
    const el = $(id);
    if (el && getComputedStyle(el).display !== "none") return el;
  }
  return null;
}
// move the focus round a menu one step (dx, dy: -1, 0 or 1) to the nearest button that way; the pad, the arrow keys
// and WASD all move this way. A menu with onfocusmove hears where the focus went
function menuMove(el, dx, dy, sel = "button, .card") {
  const items = [...el.querySelectorAll(sel)].filter(b => b.offsetParent);
  if (!items.length) return null;
  let cur = items.findIndex(b => b.classList.contains("padfocus"));
  if (cur < 0)
    cur = Math.max(
      0,
      items.findIndex(b => b.classList.contains("on")),
    );
  if (dx || dy) {
    const r = items[cur].getBoundingClientRect(),
      cx = r.left + r.width / 2,
      cy = r.top + r.height / 2;
    let best = -1,
      bs = 1e9;
    items.forEach((b, i) => {
      if (i === cur) return;
      const q = b.getBoundingClientRect(),
        vx = q.left + q.width / 2 - cx,
        vy = q.top + q.height / 2 - cy,
        along = vx * dx + vy * dy,
        across = Math.abs(vx * dy - vy * dx);
      if (along <= 4) return;
      const sc = along + across * 2.5;
      if (sc < bs) [best, bs] = [i, sc];
    });
    if (best >= 0) cur = best;
  }
  items.forEach((b, i) => b.classList.toggle("padfocus", i === cur));
  if (dx || dy) {
    items[cur].scrollIntoView({ block: "nearest", inline: "nearest" });
    if (el.onfocusmove) el.onfocusmove(items[cur]);
  }
  return items[cur];
}
// moving round a menu with the pad: the d-pad or left stick jumps to the nearest button that way, A presses it,
// B backs out, the right stick scrolls, Menu starts play (on the start card) or resumes; the suit menu has its own
// layout (hubPad, suitPad in 18b)
function padMenu(el, mx, ly, dt) {
  if (el.id === "menu" && SUIT_TAB < 0) return hubPad(PAD.mx0 ?? 0, PAD.my0 ?? 0); // the wheel follows the stick
  // the stick steps once when pushed, then repeats while held
  const sx = Math.abs(mx) > 0.6 ? Math.sign(mx) : 0,
    sy = Math.abs(PAD.my0 ?? 0) > 0.6 ? Math.sign(PAD.my0) : 0,
    step = (sx || sy) && TIME > (PAD.navT || 0);
  if (step) PAD.navT = TIME + (PAD.navHeld ? 0.14 : 0.32);
  PAD.navHeld = !!(sx || sy);
  const dx = pressed(15) ? 1 : pressed(14) ? -1 : step ? sx : 0,
    dy = pressed(13) ? 1 : pressed(12) ? -1 : step && !sx ? sy : 0;
  if (el.id === "menu") return suitPad(dx, dy, ly, dt);
  if (el.id === "looks") return looksPad(dx, dy); // the character builder and the locker (18ua) // a screen of the suit menu has its own fixed layout (18b)
  if (el.id === "startPick" && TITLE.line >= 0) return void (pressed(0) && startPicked(true)); // the prologue's lines (18y)
  if (settingPad(el, dx)) return; // left and right on a settings row change it (16c)
  const cur = menuMove(el, dx, dy);
  if (!cur) return;
  if (Math.abs(ly) > 0.2) (el.querySelector(".panel") || el).scrollTop += ly * 700 * dt; // right stick scrolls
  if (pressed(0)) cur.click();
  else if ((pressed(1) || pressed(9)) && el.id === "pause") pauseBack();
}
// read the pad once a frame: sticks to move and look, buttons to act; in a menu, it moves round the menu
function pollPad(dt) {
  const gs = navigator.getGamepads ? navigator.getGamepads() : [];
  let g = null;
  for (const x of gs)
    if (x && x.connected) {
      g = x;
      break;
    }
  if (!g) return void (PAD.rx = 0);
  PAD.pb = PAD.b;
  PAD.b = g.buttons.map(b => b.pressed || b.value > 0.5);
  // a pad without the browser's standard layout (some Xbox pads on Linux or in Firefox) puts the triggers on axes 2 and 5
  // and the right stick on 3 and 4; read that layout as it is, or a resting trigger turns you round and round
  const odd = g.mapping !== "standard" && g.axes.length >= 6;
  PAD.mx0 = g.axes[0] || 0;
  PAD.my0 = g.axes[1] || 0;
  const [mx, my] = stick(g.axes[0] || 0, g.axes[1] || 0, PAD.dzMove),
    [lx, ly, lk] = stick(g.axes[odd ? 3 : 2] || 0, g.axes[odd ? 4 : 3] || 0, PAD.dzLook);
  PAD.rx = lx; // the right stick across: turns a model in the menus (18c)
  PAD.lt = odd ? (g.axes[2] + 1) / 2 : g.buttons[6] ? g.buttons[6].value : 0;
  PAD.rt = odd ? (g.axes[5] + 1) / 2 : g.buttons[7] ? g.buttons[7].value : 0;
  if (PAD.b.some(Boolean) || mx || my || lk) {
    PAD.last = TIME;
    PAD.on = true;
  }
  const menu = openMenu(),
    mode = menu ? "menu" : CUT.on ? "cut" : MODE;
  if (mode !== PAD.mode) {
    padRelease();
    PAD.mode = mode;
    PAD.sprint = false;
  }
  if (mode === "menu") return padMenu(menu, mx, ly, dt);
  if ((mode === "eva" || mode === "ship") && pressed(8)) return openSuit(); // View: the suit menu on a spacewalk or at the helm too
  if (mode === "eva") return evaPad(mx, my, lx, ly, dt);
  if (mode === "ship") return shipPad(mx, my, lx, ly); // at the runner's helm (17c)
  if (mode === "cut") return cutPad();
  if (mode !== "walk" || !P) return;
  PAD.mx = mx;
  PAD.my = my;
  // look: the curve shapes the amount, the direction stays as pushed
  const c = lk ? lookCurve(lk) / lk : 0;
  PAD.boost = Math.abs(lx) > 0.92 ? Math.min(1, PAD.boost + dt * 2.5) : Math.max(0, PAD.boost - dt * 6);
  PAD.yaw = lx * c * PAD.yawMax * SET.stick * (1 + 0.5 * PAD.boost);
  PAD.pitch = ly * c * PAD.pitchMax * SET.stick * SET.flip;
  // sprint: click the left stick; it stays on until you let the stick go
  if (pressed(10)) PAD.sprint = !PAD.sprint;
  if (Math.hypot(mx, my) < 0.2) PAD.sprint = false;
  padKey("ShiftLeft", PAD.sprint);
  if (TALK.p) return talkPad(); // the buttons are for the talk
  const own = { used: false };
  emit("padkeys", own); // a system that has the buttons for now (a card game, 18wh)
  if (own.used) return;
  // RT: fire, or punch with the gun away
  const rt = PAD.rt > 0.45;
  padKey("KeyJ", rt && S.armed);
  if (rt && !PAD.rtWas && !S.armed) melee();
  PAD.rtWas = rt;
  const ads = PAD.lt > 0.35;
  if (ads !== !!PAD.ads) {
    rDown = ads;
    PAD.ads = ads;
  }
  if (pressed(11)) P.crT = !P.crT; // R3: crouch
  if (pressed(5)) P.dodgeReq = dodgeDir();
  // LB: tap to throw a noise-maker, hold for a smoke bomb (15f)
  if (pressed(4)) PAD.lbT = TIME;
  if (PAD.b[4] && PAD.lbT != null && TIME - PAD.lbT > 0.35) {
    PAD.lbT = null;
    throwSmoke();
  }
  if (!PAD.b[4] && PAD.pb[4] && PAD.lbT != null) throwDecoy();
  if (!PAD.b[4]) PAD.lbT = null;
  // d-pad left: tap for first or third person, hold to lean left; d-pad right: lean right
  if (pressed(14)) PAD.dlT = TIME;
  if (!PAD.b[14] && PAD.pb[14] && PAD.dlT != null && TIME - PAD.dlT < 0.25) toggleView();
  PAD.leanL = !!PAD.b[14] && TIME - (PAD.dlT ?? TIME) >= 0.25;
  if (pressed(15)) PAD.drT = TIME; // d-pad right: tap to tag (15h), hold to lean right
  if (!PAD.b[15] && PAD.pb[15] && PAD.drT != null && TIME - PAD.drT < 0.25) emit("tagkey", {});
  PAD.leanR = !!PAD.b[15] && TIME - (PAD.drT ?? TIME) >= 0.25;
  if (pressed(0)) promptCB ? promptCB() : tryJump(); // A: jump or vault (or talk and use, where a prompt shows)
  // B: punch (hold it close behind someone unaware for a takedown, 13b)
  if (pressed(1)) melee();
  padKey("KeyR", !!PAD.b[2]); // X: reload
  // Y: tap to swap to your other gun, hold to put the gun away (or draw it)
  if (pressed(3)) PAD.yT = TIME;
  if (PAD.b[3] && PAD.yT != null && TIME - PAD.yT > 0.4) {
    PAD.yT = null;
    toggleGun();
  }
  if (!PAD.b[3] && PAD.pb[3] && PAD.yT != null) swapWeapon();
  if (!PAD.b[3]) PAD.yT = null;
  if (pressed(8)) openSuit(); // View: the suit menu (18b-menu)
  if (pressed(12)) cycleWeapon(); // d-pad up: the next variant of your gun
  // d-pad down: tap for a stim, hold to bandage (Patch up, 15i)
  if (pressed(13)) PAD.ddT = TIME;
  if (PAD.b[13] && PAD.ddT != null && TIME - PAD.ddT > 0.4) {
    PAD.ddT = null;
    emit("bandage", {});
  }
  if (!PAD.b[13] && PAD.pb[13] && PAD.ddT != null) useStim();
  if (!PAD.b[13]) PAD.ddT = null;
  if (pressed(9)) togglePause(true);
}
const padOn = () => PAD.on && TIME - PAD.last < 20;
let promptCB = null;
let BARS = 0; // how far in they are
// black bars top and bottom while the game frames the picture (a cutscene, a killcam, a struggle): t, 0 to 1
function filmBars(t) {
  if (!t && !BARS) return;
  BARS = t;
  const r = cvRect(),
    h = Math.round(t * r.height * 0.11) + "px";
  for (const [id, y] of [
    ["barT", r.top],
    ["barB", r.bottom],
  ]) {
    const s = $(id).style;
    s.display = t > 0 ? "block" : "none";
    s.left = r.left + "px";
    s.width = r.width + "px";
    s.height = h;
    s.top = id === "barT" ? y + "px" : "";
    s.bottom = id === "barB" ? innerHeight - y + "px" : "";
  }
}
// the interact prompt at the bottom of the screen ("E Talk to Pell"); null hides it. key overrides the shown button
function setPrompt(t, cb, key) {
  promptCB = cb;
  const el = $("prompt");
  if (!t) {
    if (el._v !== "") {
      el._v = "";
      el.style.display = "none";
    }
    return;
  }
  put("prompt", "<i>" + (key || (padOn() ? "A" : "E")) + "</i> " + t, 1);
  el.style.display = "block";
}
