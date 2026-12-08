// ===== UI: toasts, the HUD (health, ammo, stealth meter), the interact prompt, and the gamepad =====
let toastT = 0;
function toast(t, d = 3) {
  $("toast").innerHTML = t;
  $("toast").style.display = "block";
  toastT = d;
}
function hurtFlash() {
  $("hit").style.opacity = 0.35;
}
function freeMouse() {
  if (document.pointerLockElement) document.exitPointerLock();
}
// a bar that drains (health, armour), red and pulsing when low, with the number beside it
function hpBar(v, max, low, label = "HEALTH", cls = "") {
  const k = clamp(v / Math.max(1, max), 0, 1);
  v = Math.ceil(v);
  return `<span class="bar${low ? " lo" : ""} ${cls}"><span class="bl">${label}</span><span class="bt"><i style="width:${(k * 100).toFixed(1)}%"></i></span><b>${Math.max(0, v)}/${max}</b></span>`;
}
// the HUD: health in the corner, ammo bottom right, the stealth meter at the top
function updHud(dt) {
  stealthHud();
  const am = armorNow().ap;
  put(
    "hud",
    (am ? hpBar(S.ap, am, false, "ARMOUR", "arm") + "<br>" : "") +
      hpBar(S.hp, S.maxHp, S.hp <= Math.max(1, Math.floor(S.maxHp / 3))) +
      `<br><span class="stims">STIMS ${S.stims}${P.healLeft > 0 ? " · healing" : ""} <small>(F)</small></span>`,
    1,
  );
  put(
    "ammo",
    S.armed
      ? `<span class="${S.mag <= 3 ? "lo" : ""}">${S.mag}</span><small> / ${S.res}${P.rel > 0 ? " · RELOADING" : S.mag === 0 && S.res === 0 ? " · EMPTY" : ""}<br>NOISE-MAKERS ${S.decoys}</small>`
      : `<small>NOISE-MAKERS ${S.decoys}</small>`,
    1,
  );
  put("cr", `<small>${S.cr} CR</small>`, 1);
  if (toastT > 0) {
    toastT -= dt;
    if (toastT <= 0) $("toast").style.display = "none";
  }
  const h = $("hit");
  if (+h.style.opacity > 0) h.style.opacity = Math.max(0, +h.style.opacity - dt * 1.5);
  document.body.classList.toggle("aiming", P.ads > 0.5); // keep the interact prompt off the gun while aiming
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
// read the pad once a frame: sticks to move and look, buttons to act; in the pause menu, A or B resumes
function pollPad(dt) {
  const gs = navigator.getGamepads ? navigator.getGamepads() : [];
  let g = null;
  for (const x of gs)
    if (x && x.connected) {
      g = x;
      break;
    }
  if (!g) return;
  PAD.pb = PAD.b;
  PAD.b = g.buttons.map(b => b.pressed || b.value > 0.5);
  // a pad without the browser's standard layout (some Xbox pads on Linux or in Firefox) puts the triggers on axes 2 and 5
  // and the right stick on 3 and 4; read that layout as it is, or a resting trigger turns you round and round
  const odd = g.mapping !== "standard" && g.axes.length >= 6;
  const [mx, my] = stick(g.axes[0] || 0, g.axes[1] || 0, PAD.dzMove),
    [lx, ly, lk] = stick(g.axes[odd ? 3 : 2] || 0, g.axes[odd ? 4 : 3] || 0, PAD.dzLook);
  PAD.lt = odd ? (g.axes[2] + 1) / 2 : g.buttons[6] ? g.buttons[6].value : 0;
  PAD.rt = odd ? (g.axes[5] + 1) / 2 : g.buttons[7] ? g.buttons[7].value : 0;
  if (PAD.b.some(Boolean) || mx || my || lk) {
    PAD.last = TIME;
    PAD.on = true;
  }
  const mode = PAUSEO ? "pause" : TALK.p ? "talk" : MODE;
  if (mode !== PAD.mode) {
    padRelease();
    PAD.mode = mode;
    PAD.sprint = false;
  }
  if (mode === "pause") {
    if (pressed(0) || pressed(1) || pressed(9)) togglePause(false);
    if (pressed(3)) {
      togglePause(false);
      resetRoom();
    }
    return;
  }
  if (mode === "talk") return talkPad();
  if (mode !== "walk" || !P) return;
  PAD.mx = mx;
  PAD.my = my;
  // look: the curve shapes the amount, the direction stays as pushed
  const c = lk ? lookCurve(lk) / lk : 0;
  PAD.boost = Math.abs(lx) > 0.92 ? Math.min(1, PAD.boost + dt * 2.5) : Math.max(0, PAD.boost - dt * 6);
  PAD.yaw = lx * c * PAD.yawMax * (1 + 0.5 * PAD.boost);
  PAD.pitch = ly * c * PAD.pitchMax;
  // sprint: click the left stick; it stays on until you stop pushing forward
  if (pressed(10)) PAD.sprint = !PAD.sprint;
  if (my > -0.3) PAD.sprint = false;
  padKey("ShiftLeft", PAD.sprint);
  padKey("KeyJ", PAD.rt > 0.45);
  const ads = PAD.lt > 0.35;
  if (ads !== !!PAD.ads) {
    rDown = ads;
    PAD.ads = ads;
  }
  if (pressed(1)) P.crT = !P.crT;
  if (pressed(5)) P.dodgeReq = dodgeDir();
  if (pressed(4)) throwDecoy();
  PAD.leanL = !!PAD.b[14];
  PAD.leanR = !!PAD.b[15];
  if (pressed(0)) promptCB ? promptCB() : tryJump(); // A: use or vault, or jump when there's nothing to use
  // X: punch (hold it close behind someone unaware for a takedown, 13b)
  if (pressed(2)) melee();
  // Y: tap to reload, hold to draw or holster
  if (pressed(3)) PAD.yT = TIME;
  if (PAD.b[3] && PAD.yT != null && TIME - PAD.yT > 0.4) {
    PAD.yT = null;
    toggleGun();
  }
  padKey("KeyR", !PAD.b[3] && PAD.pb[3] && PAD.yT != null);
  if (!PAD.b[3]) PAD.yT = null;
  if (pressed(8)) toggleView();
  if (pressed(12)) cycleWeapon(); // d-pad up: the next variant of your gun
  if (pressed(13)) useStim(); // d-pad down: a stim
  if (pressed(9)) togglePause(true);
}
const padOn = () => PAD.on && TIME - PAD.last < 20;
let promptCB = null;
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
