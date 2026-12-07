// ===== UI helpers =====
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
function objective() {
  const q = S.track && QI[S.track],
    s = q && qState(q);
  if (q && !q.main && s.s === "on" && !(MODE === "walk" && onSkiff() && !S.f.shipDocked))
    return s.step.t + " · " + q.n.toUpperCase();
  return mainObjective();
}
function mainObjective() {
  {
    const po = S.f.pro >= 1 ? proObjective() : null;
    if (po) return po;
  }
  const ship = MODE === "walk" && onSkiff(),
    z = MODE === "walk" ? here() : null;
  if (ship && !S.f.shipDocked) return "Your skiff is adrift. Take the controls in the cockpit when you're ready.";
  if (ship) return "Docked in the Loading Bay. The hatch in the cabin's south wall leads out.";
  if (MODE === "fly") return "Free flight. Fly into the lit mouth of the Loading Bay, under the Concord, to dock.";
  if (MODE === "eva")
    return S.evaAt === "yard"
      ? "Spacewalk at the Breakers. Cut salvage at the marked spots, then get back to your skiff."
      : "Spacewalk. Get back to your skiff.";
  if (S.job) return "Courier job: take " + S.job.what + " to " + S.job.to + ", " + S.job.zone + ". (M for the map)";
  if (CUR.kind === "inside")
    return CUR.floor > 0 || CUR.lift ? "Explore. The lift takes you between floors." : "Explore. Talk to people.";
  if (z && z.id === "pit") return "The Pit: a gladiator bout every hour. Bet with Fen, or fight for Marshal Kade.";
  if (z && z.kind === "open")
    return "The " + z.n + " is empty deck, not yet built. The Spine Line takes you back to the Core and the bay.";
  return "Explore the Loading Bay and the Core. The Spine Line runs out to the two arms, still empty deck.";
}
// a health (or shield) bar: a long bar that drains, red when low, with the number beside it
function hpBar(v, max, low, label = "HEALTH") {
  const k = clamp(v / Math.max(1, max), 0, 1);
  return `<span class="bar${low ? " lo" : ""}"><span class="bl">${label}</span><span class="bt"><i style="width:${(k * 100).toFixed(1)}%"></i></span><b>${Math.max(0, v)}/${max}</b></span>`;
}
// the compass along the top of the screen: a thin white line covering the half of the world in front of you, with the
// cardinal points, your tracked goal (and its distance), and anyone who has noticed you
const COMPC = { w: 480, h: 30 };
function drawCompass() {
  const c = $("comp"),
    show = MODE === "walk" && P && !DLG && DT < 0.3;
  c.style.display = show ? "block" : "none";
  if (!show) return;
  const g = c.getContext("2d"),
    { w, h } = COMPC,
    span = Math.PI * 0.9, // radians shown across the full width
    mid = w / 2,
    toX = a => {
      let da = a - P.a;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      return Math.abs(da) > span / 2 ? null : mid + (da / span) * w;
    },
    fade = x => 1 - Math.pow(Math.abs(x - mid) / mid, 3);
  g.clearRect(0, 0, w, h);
  // the line, brightest in the middle
  const gr = g.createLinearGradient(0, 0, w, 0);
  gr.addColorStop(0, "rgba(244,244,244,0)");
  gr.addColorStop(0.5, "rgba(244,244,244,0.9)");
  gr.addColorStop(1, "rgba(244,244,244,0)");
  g.fillStyle = gr;
  g.fillRect(0, 12, w, 1.5);
  g.font = "10px Silkscreen";
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (let i = 0; i < 24; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 12,
      x = toX(a);
    if (x == null) continue;
    g.globalAlpha = fade(x);
    g.fillStyle = "#f4f4f4";
    if (i % 6 === 0) {
      g.fillStyle = "#0b0c14";
      g.fillRect(x - 6, 6, 12, 13);
      g.fillStyle = "#f4f4f4";
      g.fillText("NESW"[i / 6], x, 13);
    } else g.fillRect(x - 0.5, i % 3 === 0 ? 8 : 10, 1, i % 3 === 0 ? 9 : 5);
  }
  const mark = (x, y, col, shape, size = 4) => {
    g.globalAlpha = Math.max(0.35, fade(x));
    g.fillStyle = col;
    g.strokeStyle = "#0b0c14";
    g.lineWidth = 2;
    g.beginPath();
    if (shape === "dia") {
      g.moveTo(x, y - size);
      g.lineTo(x + size, y);
      g.lineTo(x, y + size);
      g.lineTo(x - size, y);
    } else if (shape === "tri") {
      g.moveTo(x - size, y - size);
      g.lineTo(x + size, y - size);
      g.lineTo(x, y + size);
    } else g.arc(x, y, size * 0.7, 0, 7);
    g.closePath();
    g.stroke();
    g.fill();
  };
  // anyone who has noticed you: yellow while unsure, red once they've seen you or the alarm is up
  if (CUR && CUR.stealth)
    for (const e of ENEMIES) {
      if (e.dead) continue;
      const hot = HOSTILE || e.aggro,
        s = e.sus || 0;
      if (!hot && s < 0.03) continue;
      const d = Math.hypot(e.x - P.x, e.y - P.y);
      if (HOSTILE && d > 14) continue;
      const x = toX(Math.atan2(e.y - P.y, e.x - P.x));
      if (x != null) mark(x, 13, hot || s > 0.6 ? "#ef7d57" : "#ffcd75", "tri", 3.5);
    }
  // the tracked goal: a gold diamond, its distance beneath
  const q = S.track && QI[S.track],
    st = q && qState(q),
    tg = st && st.s === "on" ? qTarget(st.step.at) : null;
  if (tg) {
    const dx = tg[0] - P.x,
      dy = tg[1] - P.y,
      dd = Math.hypot(dx, dy);
    let x = toX(Math.atan2(dy, dx));
    const off = x == null;
    if (off) {
      let da = Math.atan2(dy, dx) - P.a;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      x = da > 0 ? w - 8 : 8;
    }
    mark(x, 13, "#ffcd75", "dia", 5);
    g.globalAlpha = 1;
    g.fillStyle = "#ffcd75";
    g.font = "9px Silkscreen";
    g.fillText(off ? (x > mid ? "▶" : "◀") : dd < 1.5 ? "HERE" : Math.round(dd) + " M", clamp(x, 18, w - 18), 25);
  }
  g.globalAlpha = 1;
  g.fillStyle = "#f4f4f4";
  g.fillRect(mid - 0.5, 3, 1, 4); // where you face
}
function updHud() {
  cyHud();
  stealthHud();
  let h = "";
  if (MODE === "walk")
    h = `${S.name.toUpperCase()} · ${ORIGINS[S.origin].n.toUpperCase()}<br>${hpBar(S.hp, S.maxHp, S.hp <= Math.max(1, Math.floor(S.maxHp / 3)))}<br>MED ${S.meds || 0} <small>(G)</small>${P && P.heal > 0 ? " · INJECTING" : P && P.hot > 0 ? " · HEALING" : ""} · ${S.cr} CR${S.tea > 0 ? " · STIM TEA " + Math.ceil(S.tea) + "S" : ""}${S.f.logs ? " · LOG COPIED" : ""}${S.f.core ? " · BALLOT CORE" : ""}`;
  else if (MODE === "fly") h = `${hpBar(S.shield, 10, S.shield <= 3, "SHIELD")}<br>SPEED <b>${Math.round(len(SHIP.v))}</b> M/S`;
  else if (MODE === "eva")
    h = `${hpBar(S.hp, S.maxHp, S.hp <= 2)}<br>O2 <b class="${S.o2 < 30 ? "lo" : ""}">${Math.ceil(S.o2)}S</b> · DRIFT <b>${len(SUIT.v).toFixed(1)}</b> M/S${SUIT.boost ? " · BOOST" : ""}${S.armed || S.f.proGun ? "<br>CELLS <b>" + S.mag + " / " + S.res + "</b>" : ""}`;
  if (MODE === "walk") h += lifeHud();
  put("hud", h, 1);
  put("obj", objective());
  put(
    "keys",
    padOn()
      ? MODE === "walk"
        ? "LS move · RS look · RT fire · LT aim · X reload · B crouch · RB dodge · LB med patch · LS click sprint<br>A interact · Y strike / takedown (hold: draw/holster) · D-pad up map · View third person · Menu inventory"
        : MODE === "fly"
          ? "LS thrust/brake/slide · RS steer · RT or A fire (guns track the lock) · LT boost · LB next target · RB dodge · X dock/spacewalk · Y view · B stand up"
          : "LS move · RS look · RB up · LB down · LT boost · RT fire · Y strike · A interact"
      : MODE === "walk"
        ? "WASD move · mouse look · click fire · right-click aim · R reload · shift sprint · G med patch · Q or middle-click strike / takedown<br>C crouch (slide while sprinting) · double-tap A/D/S or Alt dodge · H holster · E interact · V third person · I inventory · [ ] brightness"
        : MODE === "fly"
          ? "mouse steer · W thrust · S brake · A/D slide (double-tap: dodge) · click fire (guns track the lock) · T next target · Q/E roll · E act · V view · F stand up"
          : "mouse look · WASD thrust · space/C up/down · shift boost · alt burst · click fire · Q strike · E act · V view",
    1,
  );
}
// ===== Xbox / standard gamepad =====
// buttons: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 View, 9 Menu, 10 LS, 11 RS, 12-15 d-pad up/down/left/right
$("mini").addEventListener("click", () => toggleMap(true));
$("bigmap").addEventListener("click", () => toggleMap(false));
const PAD = {
  on: false,
  lx: 0,
  ly: 0,
  rx: 0,
  ry: 0,
  lt: 0,
  rt: 0,
  b: [],
  pb: [],
  held: {},
  mode: null,
  sprint: false,
  dsel: 0,
  last: -9,
  rep: 0,
};
const dz = v => {
  const a = Math.abs(v);
  return a < 0.16 ? 0 : Math.sign(v) * Math.min(1, (a - 0.16) / 0.8);
};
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
function padRelease() {
  for (const k in PAD.held) if (PAD.held[k]) keys[k] = false;
  PAD.held = {};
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
function padTap(sel) {
  const el = $(sel);
  if (el && el.offsetParent !== null) el.click();
}
function pollPad(dt) {
  const gs = navigator.getGamepads ? navigator.getGamepads() : [];
  let g = null;
  for (const x of gs)
    if (x && x.connected) {
      g = x;
      break;
    }
  if (!g) {
    return;
  }
  PAD.pb = PAD.b;
  PAD.b = g.buttons.map(b => b.pressed || b.value > 0.5);
  PAD.lx = dz(g.axes[0] || 0);
  PAD.ly = dz(g.axes[1] || 0);
  PAD.rx = dz(g.axes[2] || 0);
  PAD.ry = dz(g.axes[3] || 0);
  PAD.lt = g.buttons[6] ? g.buttons[6].value : 0;
  PAD.rt = g.buttons[7] ? g.buttons[7].value : 0;
  const any = PAD.b.some(Boolean) || PAD.lx || PAD.ly || PAD.rx || PAD.ry;
  if (any) {
    PAD.last = TIME;
    if (!PAD.on) {
      PAD.on = true;
    }
  }
  if (MAPO) {
    if (pressed(1) || pressed(12) || pressed(9) || pressed(0)) toggleMap(false);
    return;
  }
  if (MODE === "walk" && !DLG && !INVO && pressed(12)) {
    toggleMap(true);
    return;
  }
  const mode = PAUSEO ? "pause" : DLG ? "dlg" : INVO ? "inv" : $("end").style.display === "flex" ? "end" : MODE;
  if (mode !== PAD.mode) {
    padRelease();
    PAD.mode = mode;
    PAD.sprint = false;
    PAD.dsel = 0;
  }
  if (mode === "title") {
    if (ZOOM) {
      if (pressed(0) || pressed(9)) ZOOM.t = Math.max(ZOOM.t, ZOOM.dur - 0.55);
      return;
    }
    let mv = pressed(12) ? -1 : pressed(13) ? 1 : 0;
    if (!mv && Math.abs(PAD.ly) > 0.6) {
      PAD.rep -= dt;
      if (PAD.rep <= 0) {
        mv = Math.sign(PAD.ly);
        PAD.rep = 0.22;
      }
    } else if (Math.abs(PAD.ly) < 0.3) PAD.rep = 0;
    if (mv) titleSel(TSEL + mv);
    if (pressed(0) || pressed(9)) titleMenu()[TSEL].click();
    if (pressed(1)) titlePanel(null);
    return;
  }
  if (mode === "create") {
    let dy = pressed(12) ? -1 : pressed(13) ? 1 : 0,
      dx = pressed(14) ? -1 : pressed(15) ? 1 : 0;
    if (!dy && !dx && (Math.abs(PAD.ly) > 0.6 || Math.abs(PAD.lx) > 0.6)) {
      PAD.rep -= dt;
      if (PAD.rep <= 0) {
        if (Math.abs(PAD.ly) > Math.abs(PAD.lx)) dy = Math.sign(PAD.ly);
        else dx = Math.sign(PAD.lx);
        PAD.rep = 0.22;
      }
    } else if (Math.abs(PAD.ly) < 0.3 && Math.abs(PAD.lx) < 0.3) PAD.rep = 0;
    if (dy || dx) creatorPad(dy, dx);
    if (pressed(4)) creatorTab(-1);
    if (pressed(5)) creatorTab(1);
    if (pressed(0)) {
      if (CSEL === tabRows().length) padTap("cGo");
      else creatorPad(0, 0, true);
    }
    if (pressed(9)) padTap("cGo");
    if (pressed(3)) padTap("cRand");
    CRE.rot += PAD.rx * dt * 2.6;
    return;
  }
  if (mode === "tram") {
    if (pressed(0) && TRAM) TRAM.skip = 1;
    return;
  }
  if (mode === "cine") {
    if (pressed(9) || pressed(1)) cineEnd();
    return;
  }
  if (mode === "pause") {
    if (pressed(0) || pressed(1) || pressed(9)) togglePause(false);
    if (pressed(3)) toMainMenu();
    return;
  }
  if (mode === "end") {
    if (pressed(0)) padTap("bAgain");
    if (pressed(1)) padTap("bKeep");
    return;
  }
  if (mode === "inv" && pressed(8)) {
    togglePause(true);
    return;
  }
  if (mode === "inv") {
    let mv = pressed(12) ? -1 : pressed(13) ? 1 : 0;
    if (!mv && Math.abs(PAD.ly) > 0.6) {
      PAD.rep -= dt;
      if (PAD.rep <= 0) {
        mv = Math.sign(PAD.ly);
        PAD.rep = 0.22;
      }
    } else if (Math.abs(PAD.ly) < 0.3) PAD.rep = 0;
    if (mv) invStep(mv);
    if (pressed(0)) useInv();
    if (pressed(4) || pressed(14)) invTab(-1);
    if (pressed(5) || pressed(15)) invTab(1);
    if (pressed(1) || pressed(9)) toggleInv(false);
    return;
  }
  if (pressed(9) && (mode === "walk" || mode === "fly" || mode === "eva")) {
    toggleInv(true);
    return;
  }
  if (mode === "dlg") {
    const opts = [...document.querySelectorAll("#dopts .opt")];
    if (!opts.length) return;
    let mv = pressed(12) ? -1 : pressed(13) ? 1 : 0;
    if (!mv && Math.abs(PAD.ly) > 0.6) {
      PAD.rep -= dt;
      if (PAD.rep <= 0) {
        mv = Math.sign(PAD.ly);
        PAD.rep = 0.22;
      }
    } else if (Math.abs(PAD.ly) < 0.3) PAD.rep = 0;
    if (mv) {
      PAD.dsel = (PAD.dsel + mv + opts.length) % opts.length;
      snd("blip");
    }
    PAD.dsel = Math.min(PAD.dsel, opts.length - 1);
    opts.forEach((o, i) => o.classList.toggle("sel", i === PAD.dsel));
    if (pressed(0)) {
      const o = opts[PAD.dsel];
      PAD.dsel = 0;
      o.click();
    } else if (pressed(1)) close();
    return;
  }
  if (mode === "walk") {
    padKey("KeyW", PAD.ly < -0.25);
    padKey("KeyS", PAD.ly > 0.25);
    padKey("KeyA", PAD.lx < -0.25);
    padKey("KeyD", PAD.lx > 0.25);
    if (pressed(10)) PAD.sprint = !PAD.sprint;
    if (PAD.ly > -0.3) PAD.sprint = false;
    padKey("ShiftLeft", PAD.sprint);
    mdx += curve(PAD.rx) * dt * 1150;
    mdy += curve(PAD.ry) * dt * 520;
    padKey("KeyJ", PAD.rt > 0.45);
    const ads = PAD.lt > 0.35;
    if (ads !== !!PAD.ads) {
      rDown = ads;
      PAD.ads = ads;
    }
    padKey("KeyR", !!PAD.b[2]);
    if (pressed(1) && P) {
      keys.KeyC = !keys.KeyC;
    }
    if (pressed(5) && P) P.dodgeReq = dodgeDir();
    if (pressed(4)) startHeal();
    if (pressed(0) && promptCB) promptCB();
    if (pressed(3)) PAD.yT = TIME;
    if (PAD.b[3] && PAD.yT != null && TIME - PAD.yT > 0.4) {
      PAD.yT = null;
      toggleGun();
    }
    if (!PAD.b[3] && PAD.pb[3] && PAD.yT != null) {
      PAD.yT = null;
      melee();
    }
    {
      const o = PAD.lt > 0.35 ? 4 : 0;
      if (pressed(14)) cyUse(o);
      if (pressed(15)) cyUse(o + 1);
      if (pressed(13)) cyUse(o + 2);
      if (pressed(11)) o ? cyFeed() : cyUse(3);
    } // modules: D-pad left/right/down and RS click; hold LT for slots 5-7
    if (pressed(8)) {
      TPV = !TPV;
      toast(TPV ? "Third person" : "First person", 1);
    }
    return;
  }
  if (mode === "fly") {
    // left stick: throttle (up: thrust, down: brake, then reverse) and a slow sideways slide; right stick: steer
    PAD.thr = -PAD.ly;
    PAD.side = PAD.lx;
    if (pressed(4)) cycleLock();
    if (pressed(5)) SHIP.evReq = PAD.side < -0.2 ? -1 : 1;
    padKey("ShiftLeft", !!PAD.b[10] || PAD.lt > 0.3);
    padKey("KeyJ", !!PAD.b[0] || PAD.rt > 0.3);
    if (pressed(2) && promptCB) promptCB();
    if (pressed(3) || pressed(8)) toggleFlyView();
    if (pressed(1)) standUp();
    return;
  }
  if (mode === "eva") {
    padKey("KeyW", PAD.ly < -0.25);
    padKey("KeyS", PAD.ly > 0.25);
    padKey("KeyA", PAD.lx < -0.25);
    padKey("KeyD", PAD.lx > 0.25);
    padKey("Space", !!PAD.b[5]);
    padKey("KeyC", !!PAD.b[4]);
    padKey("KeyJ", PAD.rt > 0.4);
    padKey("ShiftLeft", PAD.lt > 0.4 || !!PAD.b[10]);
    if (pressed(3)) evaMelee();
    if (pressed(1)) keys.AltLeft = true;
    if (pressed(8)) {
      EVAFP = !EVAFP;
      EVACAM.p = null;
    }
    mdx += curve(PAD.rx) * dt * 900;
    mdy += curve(PAD.ry) * dt * 700;
    if (pressed(0) && promptCB) promptCB();
    return;
  }
}
const padOn = () => PAD.on && TIME - PAD.last < 20;
let promptCB = null;
function setPrompt(t, cb) {
  promptCB = cb;
  const el = $("prompt");
  if (!t) {
    if (el._v !== "") {
      el._v = "";
      el.style.display = "none";
    }
    return;
  }
  put("prompt", "<i>" + (padOn() ? (MODE === "fly" ? "X" : "A") : "E") + "</i> " + t, 1);
  el.style.display = "block";
}
