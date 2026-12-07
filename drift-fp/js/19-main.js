// ===== title backdrop =====
// title screen: the whole colony from far away, a slow orbit around forty thousand ships in the dark
const COLONY = (function () {
  seed = 21;
  const pts = [],
    arks = [],
    lanes = [];
  for (let i = 0; i < 3200; i++) {
    const r = 2600 + Math.pow(rnd(), 1.6) * 8600,
      a = rnd() * 6.283 + r / 3800,
      th = (rnd() + rnd() + rnd() - 1.5) * 1500 * (1 - r / 11000); // a thick disc, dense at the core, loosely spiralled
    const p = [Math.cos(a) * r, th, Math.sin(a) * r],
      k = rnd();
    pts.push({
      p,
      c: k < 0.06 ? 4 : k < 0.1 ? 3 : k < 0.16 ? 11 : k < 0.2 ? 10 : k < 0.55 ? 13 : 14,
      tw: rnd() < 0.1 ? rnd() * 9 : 0,
    });
  }
  for (let i = 0; i < 70; i++) {
    const r = 2600 + Math.pow(rnd(), 1.3) * 7500,
      a = rnd() * 6.283,
      d = norm([rnd() - 0.5, (rnd() - 0.5) * 0.3, rnd() - 0.5]);
    arks.push({
      p: [Math.cos(a) * r, (rnd() - 0.5) * 900 * (1 - r / 9000), Math.sin(a) * r],
      d,
      L: 300 + rnd() * rnd() * 1500,
      c: rnd() < 0.5 ? 4 : 11,
    });
  }
  for (let i = 0; i < 46; i++) {
    const A = arks[(rnd() * arks.length) | 0].p,
      B = arks[(rnd() * arks.length) | 0].p;
    if (A !== B) lanes.push({ A, B, ph: rnd(), sp: 0.02 + rnd() * 0.05 });
  }
  const dust = [];
  for (let i = 0; i < 900; i++) {
    const a = rnd() * 6.283,
      r = 3000 + rnd() * 14000;
    dust.push([Math.cos(a) * r, (rnd() - 0.5) * 2500, Math.sin(a) * r]);
  }
  return { pts, arks, lanes, dust };
})();
let TSEL = 0,
  ZOOM = null;
const DOCKED = mesh(skiffQuads(), add(DOCK_PT, [0, -30, -22]), basis([0, 0, 1]), 900, 8);
// starting a game: dive from the whole colony down to the spire and your skiff at its hangar mouth
function startZoom(then) {
  if (ZOOM) return;
  $("title").style.display = "none";
  ZOOM = { t: 0, dur: 5.2, then, p0: CAM.p.slice() };
  $("zcap").style.display = "block";
  snd("blip");
}
function renderColony(dt) {
  const t = TIME * 0.03,
    R = 3300;
  let ox = 0;
  if (ZOOM) {
    ZOOM.t += dt;
    const k = Math.min(1, ZOOM.t / ZOOM.dur),
      e = k * k * (3 - 2 * k),
      T = DOCKED.pos,
      end = [40, 14, 62];
    const d0 = len(sub(ZOOM.p0, T)),
      d1 = len(end),
      dir = norm(add(mul(norm(sub(ZOOM.p0, T)), 1 - e), mul(norm(end), e))),
      dist = d0 * Math.pow(d1 / d0, Math.min(1, k * 1.12) ** 0.8);
    const p = add(T, mul(dir, dist)),
      b0 = basis(sub(T, p));
    CAM = { p, ...basis(sub(sub(T, mul(b0.r, dist * 0.25 * (1 - e) * (1 - e))), p)) };
    $("zcap").textContent =
      k < 0.4 ? "THE CONCORD · HUB OF THE FLEET" : k < 0.78 ? "THE LOADING BAY · ROOM FOR TEN THOUSAND SHIPS" : "YOUR SKIFF";
    if (ZOOM.t >= ZOOM.dur) {
      const f = ZOOM.then;
      ZOOM = null;
      $("zcap").style.display = "none";
      f();
      return;
    }
  } else {
    const p = [Math.sin(t) * R, 900 + Math.sin(t * 0.7) * 300, Math.cos(t) * R],
      T = [-150, -330, 0],
      b0 = basis(sub(T, p));
    CAM = { p, ...basis(sub(sub(T, mul(b0.r, R * 0.3)), p)) };
  } // the Concord sits right of centre, clear of the menu
  FB.fill(0); // the colony sits right of centre, clear of the menu
  const P2 = w => {
    const c = camSpace(w);
    if (c[2] <= 10) return null;
    return [W / 2 + ox + (c[0] / c[2]) * FOC, H / 2 - (c[1] / c[2]) * FOC, c[2]];
  };
  for (const d of COLONY.dust) {
    const q = P2(d);
    if (q && q[0] >= 0 && q[1] >= 0 && q[0] < W && q[1] < H && (q[0] ^ q[1]) & 1) FB[(q[1] | 0) * W + (q[0] | 0)] = 1;
  } // faint haze of drifting junk
  for (const pt of COLONY.pts) {
    const q = P2(pt.p);
    if (!q) continue;
    const x = q[0] | 0,
      y = q[1] | 0;
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    if (pt.tw && Math.sin(TIME * 1.3 + pt.tw) > 0.93) continue;
    const lv = Math.min(3, Math.max(0, (q[2] - 20000) / 5000)) | 0;
    FB[y * W + x] = DK[lv][pt.c];
  }
  for (const a of COLONY.arks) {
    const q0 = P2(a.p),
      q1 = P2(add(a.p, mul(a.d, a.L)));
    if (!q0 || !q1) continue; // the big arks: lit hulls
    line(q0[0], q0[1], q1[0], q1[1], 14);
    const n = Math.max(1, Math.round(Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) / 3));
    for (let i = 0; i <= n; i += 2) px(q0[0] + ((q1[0] - q0[0]) * i) / n, q0[1] + ((q1[1] - q0[1]) * i) / n, a.c);
  }
  for (const l of COLONY.lanes) {
    const k = (TIME * l.sp + l.ph) % 1,
      q = P2(add(l.A, mul(sub(l.B, l.A), k))),
      q2 = P2(add(l.A, mul(sub(l.B, l.A), Math.max(0, k - 0.025)))); // traffic between ships
    if (q && q2) {
      line(q2[0], q2[1], q[0], q[1], 7);
      px(q[0], q[1], 11);
    }
  }
  drawMeshes([...ARKS, ...STN, ...(ZOOM ? [DOCKED] : []), ...TRAFFIC.map(t => t.m)]);
  if (ZOOM) {
    const q = P2(DOCKED.pos),
      k = ZOOM.t / ZOOM.dur;
    if (q && k < 0.9 && Math.sin(TIME * 10) > -0.3) {
      const r = Math.max(4, 14 * (1 - k)) | 0,
        c = 4; // you are here
      for (const [sx, sy] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ]) {
        line(q[0] + sx * r, q[1] + sy * r, q[0] + sx * (r - 3), q[1] + sy * r, c);
        line(q[0] + sx * r, q[1] + sy * r, q[0] + sx * r, q[1] + sy * (r - 3), c);
      }
    }
    const f = (ZOOM.t - (ZOOM.dur - 0.55)) / 0.55;
    if (f > 0) {
      for (let i = 0; i < W * H; i++) {
        const l = (f * 5 + BAY[((((i / W) | 0) & 3) << 2) | (i & 3)]) | 0;
        if (l > 0) FB[i] = DKX[Math.min(5, l)][FB[i]];
      }
    }
  }
}
function titleMenu() {
  return [...document.querySelectorAll("#tmenu .tm")].filter(b => b.style.display !== "none");
}
function titleSel(i) {
  const b = titleMenu();
  TSEL = (i + b.length) % b.length;
  b.forEach((x, k) => x.classList.toggle("sel", k === TSEL));
}
function titlePanel(id) {
  for (const k of ["tStory", "tCtrl"]) {
    const e = $(k);
    e.style.display = k === id && e.style.display !== "block" ? "block" : "none";
  }
}

// ===== input & loop =====
const TAPS = {};
addEventListener("keydown", e => {
  if (e.target && e.target.tagName === "INPUT") return;
  if (MODE === "cine") {
    if (e.code === "Enter" || e.code === "Escape") cineEnd();
    e.preventDefault();
    return;
  }
  keys[e.code] = true;
  if (PAUSEO) {
    if (e.code === "Escape" || e.code === "KeyP" || e.code === "Enter") togglePause(false);
    keys[e.code] = false;
    return;
  }
  if (DLG) {
    const n = parseInt(e.key);
    if (n >= 1 && n <= DLG.opts.length) {
      snd("blip");
      DLG.opts[n - 1].act();
    }
    if (e.code === "Escape") close();
    return;
  }
  if (ZOOM) {
    ZOOM.t = Math.max(ZOOM.t, ZOOM.dur - 0.55);
    return;
  }
  if (MODE === "create" && /^Digit[1-5]$/.test(e.code)) {
    CTAB = +e.code[5] - 1;
    CSEL = -1;
    snd("blip");
    renderCreatorUI();
    return;
  }
  if (INVO) {
    if (e.code === "KeyW" || e.code === "ArrowUp") invStep(-1);
    if (e.code === "KeyS" || e.code === "ArrowDown") invStep(1);
    if (e.code === "KeyE" || e.code === "Enter") useInv();
    if (e.code === "KeyA" || e.code === "ArrowLeft") invTab(-1);
    if (e.code === "KeyD" || e.code === "ArrowRight") invTab(1);
    if (e.code === "KeyI" || e.code === "KeyJ" || e.code === "Tab" || e.code === "Escape") {
      e.preventDefault();
      toggleInv(false);
    }
    keys[e.code] = false;
    return;
  }
  if (MAPO) {
    if (e.code === "KeyM" || e.code === "Escape") {
      e.preventDefault();
      toggleMap(false);
    }
    keys[e.code] = false;
    return;
  }
  if ((e.code === "KeyP" || e.code === "Escape") && MODE !== "title" && MODE !== "create") {
    e.preventDefault();
    keys[e.code] = false;
    togglePause(true);
    return;
  }

  if (e.code === "KeyM" && MODE === "walk" && !e.repeat) {
    e.preventDefault();
    toggleMap(true);
    keys[e.code] = false;
    return;
  }
  if ((e.code === "KeyI" || e.code === "KeyJ" || e.code === "Tab") && (MODE === "walk" || MODE === "fly" || MODE === "eva")) {
    e.preventDefault();
    toggleInv(true, e.code === "KeyJ" ? 1 : 0);
    keys[e.code] = false;
    return;
  }
  if (MODE === "title" && $("title").style.display !== "none") {
    if (e.code === "ArrowUp" || e.code === "KeyW") titleSel(TSEL - 1);
    if (e.code === "ArrowDown" || e.code === "KeyS") titleSel(TSEL + 1);
    if (e.code === "Enter" || e.code === "Space") {
      e.preventDefault();
      titleMenu()[TSEL].click();
    }
    if (e.code === "Escape") titlePanel(null);
    return;
  }
  if (e.code === "KeyE" && promptCB && MODE !== "title") {
    const cb = promptCB;
    cb();
  }
  if (e.code === "KeyH" && MODE === "walk") toggleGun();
  if (e.code === "KeyQ" && MODE === "walk" && !e.repeat) melee();
  if (e.code === "KeyQ" && MODE === "eva" && !e.repeat) evaMelee();
  if (e.code === "KeyG" && MODE === "walk") startHeal();
  if (e.code === "BracketLeft" || e.code === "BracketRight") {
    BRIGHT = clamp(BRIGHT + (e.code === "BracketRight" ? 0.1 : -0.1), -0.2, 0.9);
    localStorage.setItem("ldBright", BRIGHT.toFixed(2));
    toast("Brightness " + Math.round(BRIGHT * 10 + 3) + " / 12<br><small>[ darker · ] brighter</small>", 1.5);
  }
  if (MODE === "walk" && /^Digit[1-7]$/.test(e.code)) cyUse(+e.code[5] - 1);
  if (MODE === "walk" && e.code === "KeyF") cyFeed();
  if (e.code === "KeyV" && MODE === "walk") {
    TPV = !TPV;
    toast(TPV ? "Third person" : "First person", 1);
  }
  if (e.code === "KeyV" && MODE === "fly") toggleFlyView();
  if (e.code === "KeyV" && MODE === "eva") {
    EVAFP = !EVAFP;
    EVACAM.p = null;
    toast(EVAFP ? "First person" : "Third person", 1);
  }
  if (e.code === "KeyF" && MODE === "fly") standUp();
  if (e.code === "KeyT" && MODE === "fly") cycleLock();
  if (MODE === "fly" && !e.repeat && (e.code === "KeyA" || e.code === "KeyD")) {
    const now = performance.now(),
      k = "f" + e.code;
    if (now - (TAPS[k] || 0) < 260) {
      SHIP.evReq = e.code === "KeyA" ? -1 : 1;
      TAPS[k] = 0;
    } else TAPS[k] = now;
  }
  if (MODE === "walk" && P && !e.repeat) {
    if (["KeyA", "KeyD", "KeyS"].includes(e.code)) {
      const now = performance.now();
      if (now - (TAPS[e.code] || 0) < 260) {
        P.dodgeReq = e.code === "KeyA" ? [0, -1] : e.code === "KeyD" ? [0, 1] : [-1, 0];
        TAPS[e.code] = 0;
      } else TAPS[e.code] = now;
    }
    if (e.code === "AltLeft" || e.code === "AltRight") {
      e.preventDefault();
      P.dodgeReq = dodgeDir();
    }
  }
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
});
addEventListener("keyup", e => {
  keys[e.code] = false;
});
addEventListener("blur", () => {
  for (const k in keys) keys[k] = false;
  mouseDown = false;
  rDown = false;
});
addEventListener("mousemove", e => {
  // browsers sometimes report one huge jump when the mouse is captured: skip it rather than whip the view round
  if (document.pointerLockElement === cv && Math.abs(e.movementX) < 400 && Math.abs(e.movementY) < 400) {
    mdx += e.movementX;
    mdy += e.movementY;
  }
});
cv.addEventListener("mousedown", e => {
  if (ZOOM) {
    ZOOM.t = Math.max(ZOOM.t, ZOOM.dur - 0.55);
    return;
  }
  if (MODE === "title" || DLG) return;
  if (document.pointerLockElement !== cv) {
    cv.requestPointerLock && cv.requestPointerLock();
    return;
  }
  if (e.button === 2) rDown = true;
  else if (e.button === 1) {
    e.preventDefault();
    MODE === "eva" ? evaMelee() : melee();
  } else mouseDown = true;
});
cv.addEventListener("contextmenu", e => e.preventDefault());
addEventListener("mouseup", e => {
  if (e.button === 2) rDown = false;
  else if (e.button !== 1) mouseDown = false;
});
function start(mode) {
  $("title").style.display = "none";
  useLevel(LEVELS.spire);
  S = newState();
  if (!PVOX) buildPlayer();
  ENEMIES = [];
  CAM = { p: [0, 0, 0], ...basis([0, 0, 1]) };
  if (mode === "walk") {
    const L = getLevel("bay"),
      k = L.skiff;
    useLevel(L);
    goWalk(k.ex, k.ey, k.ea);
    toast("The Loading Bay of the Concord.<br>The Spine Line terminal at the back wall takes you into the city.", 4);
  }
  if (mode === "fly") {
    goFly("station");
  }
  // the test rooms: an empty start with a suppressed pistol, for trying systems out
  if (mode === "test") {
    S.armed = true;
    S.f.proGun = 1;
    S.supp = 1;
    buildPlayer();
    resetTestRooms();
    toast("The test rooms. The console behind you resets everything.", 3);
  }
  if (mode === "eva") {
    S.f.job = 1;
    S.f.raiders = 1;
    CAM = { p: add(COURIER_POS, [-40, 10, -60]), ...basis(sub(COURIER_POS, add(COURIER_POS, [-40, 10, -60]))) };
    goEVA();
  }
  if (!TOUCH && cv.requestPointerLock) cv.requestPointerLock();
}
$("bStart").onclick = () => startZoom(openCreator);
$("cGo").onclick = () => {
  snd("blip");
  finishCreator();
};
$("cRand").onclick = () => {
  snd("blip");
  randomLook();
};
{
  const c = $("create");
  let lx = 0;
  const dn = e => {
      if (e.target !== c) return;
      CRE.drag = true;
      lx = e.touches ? e.touches[0].clientX : e.clientX;
      c.style.cursor = "grabbing";
    },
    mv = e => {
      if (!CRE.drag) return;
      const x = e.touches ? e.touches[0].clientX : e.clientX;
      CRE.rot += (x - lx) * 0.012;
      lx = x;
    },
    up = () => {
      CRE.drag = false;
      c.style.cursor = "grab";
    };
  c.addEventListener("mousedown", dn);
  addEventListener("mousemove", mv);
  addEventListener("mouseup", up);
  c.addEventListener("touchstart", dn, { passive: true });
  addEventListener("touchmove", mv, { passive: true });
  addEventListener("touchend", up);
}
$("bFly").onclick = () => start("fly");
$("bEva").onclick = () => start("eva");
$("bTest").onclick = () => start("test");
$("bQuick").onclick = () =>
  startZoom(() => {
    openCreator();
    randomLook();
    $("cName").value = ["Ash Moreno", "Lio Varga", "Tamsin Roe", "Kade Imura", "Noor Halsey"][(Math.random() * 5) | 0];
    finishCreator(true);
  });
$("bStory").onclick = () => {
  snd("blip");
  titlePanel("tStory");
};
$("bCtl").onclick = () => {
  snd("blip");
  titlePanel("tCtrl");
};
titleMenu().forEach((b, i) => b.addEventListener("mouseenter", () => titleSel(i)));
titleSel(0);

// ===== maps: a minimap in the corner that turns with you, and the full map on M =====
const MCOL = {
  rail: "#2a1840",
  platform: "#41a6f6",
  station: "#3b6ea8",
  street: "#3c4466",
  avenue: "#47507a",
  boulevard: "#525d8a",
  median: "#1f5a50",
  square: "#5d5f80",
  passage: "#4c4a6a",
  portico: "#5d5f80",
  arcade: "#8a5a50",
  market: "#a0604a",
  yard: "#4a4040",
  alley: "#3a2e48",
  park: "#2f8a5a",
  garden: "#2f7a50",
  path: "#56607a",
  fields: "#4a6a30",
  training: "#6a5a40",
  grounds: "#504656",
  gate: "#7a4a50",
  ringside: "#7a3a40",
  pit: "#c86a40",
  deck: "#3c4466",
  pad: "#505a80",
  padn: "#505a80",
  pads: "#505a80",
  pade: "#505a80",
  padw: "#505a80",
  hall: "#4a5070",
  walk: "#5a6080",
};
function mapBase(L) {
  if (L._mimg) return L._mimg;
  const W = L.MW,
    H = L.MH,
    c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d"),
    im = g.createImageData(W, H),
    d = im.data;
  const hex = h => [parseInt(h[1], 16) * 17, parseInt(h[2], 16) * 17, parseInt(h[3], 16) * 17],
    hx6 = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x,
        t = L.MAP[y][x];
      let c3;
      if (t === ".") {
        const f = L.fcat && L.fcat[i];
        c3 = hx6(MCOL[f] || "#454c6c");
        if (L.BRG && L.BRG[i] > 0) c3 = c3.map(v => v * 0.8);
      } else if (t === "E") c3 = [255, 205, 117];
      else if (L.bix && L.bix[i] >= 0) c3 = [30, 33, 52];
      else c3 = [16, 17, 27];
      d[i * 4] = c3[0];
      d[i * 4 + 1] = c3[1];
      d[i * 4 + 2] = c3[2];
      d[i * 4 + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  return (L._mimg = c);
}
function mapMarks(L) {
  const o = [];
  if (L.stops)
    for (const k in L.stops) {
      const p = L.stops[k];
      o.push({ x: p.x, y: p.y, c: "#73eff7", s: "T", n: "Station" });
    }
  for (const p of L.PROPS || []) {
    if (p.m === "jobboard") o.push({ x: p.x, y: p.y, c: "#ffcd75", s: "!", n: "Job board" });
  }
  for (const b of L.blds || [])
    if (b.ent) {
      const x = b.ent.x + 0.5,
        y = b.ent.y + 0.5;
      if (b.kind === "clinic") o.push({ x, y, c: "#ff6b6b", s: "+", n: b.name });
      else if (/Mags/.test(b.name)) o.push({ x, y, c: "#a7f070", s: "$", n: "Scrap dealer" });
    }
  for (const k in L.plazas || {})
    if (/-food$/.test(k)) o.push({ x: L.plazas[k].x, y: L.plazas[k].y, c: "#ef7d57", s: "F", n: "Food court" });
  if (L.arena) o.push({ x: L.arena.cx, y: L.arena.cy, c: "#ef7d57", s: "P", n: "The Pit" });
  if (L.skiff) o.push({ x: L.skiff.x, y: L.skiff.y, c: "#a7f070", s: "S", n: "Your skiff" });
  return o;
}
function jobHere() {
  return S.job && S.job.lvl === CUR.id && CUR.kind !== "inside" ? S.job : null;
}
function drawMini() {
  const c = $("mini"),
    show = MODE === "walk" && CUR && CUR.MAP && !onSkiff() && !MAPO;
  c.style.display = show ? "block" : "none";
  document.body.classList.toggle("hasmini", show);
  if (!show) return;
  const g = c.getContext("2d"),
    R = 68,
    k = CUR.kind === "inside" ? 5 : 3.2;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, 136, 136);
  g.save();
  g.beginPath();
  g.arc(R, R, R - 2, 0, 7);
  g.clip();
  g.fillStyle = "#0b0c14";
  g.fillRect(0, 0, 136, 136);
  g.imageSmoothingEnabled = false;
  const rot = -P.a - PI / 2;
  g.translate(R, R);
  g.rotate(rot);
  g.scale(k, k);
  g.translate(-P.x, -P.y);
  g.globalAlpha = 0.92;
  g.drawImage(mapBase(CUR), 0, 0);
  g.globalAlpha = 1;
  if (CUR.kind !== "inside")
    for (const m of CUR._mm || (CUR._mm = mapMarks(CUR))) {
      g.fillStyle = m.c;
      g.fillRect(m.x - 0.6, m.y - 0.6, 1.2, 1.2);
    }
  for (const n of NPCS)
    if (/Guard|Marshal/.test(n.name || "") && Math.hypot(n.x - P.x, n.y - P.y) < 26) {
      g.fillStyle = "#ff4060";
      g.fillRect(n.x - 0.35, n.y - 0.35, 0.7, 0.7);
    }
  // guards who have noticed you: yellow while unsure, red once they've seen you
  if (CUR.stealth)
    for (const e of ENEMIES) {
      if (e.dead || (!HOSTILE && !e.aggro && (e.sus || 0) < 0.03)) continue;
      g.fillStyle = HOSTILE || e.aggro || e.sus > 0.6 ? "#ef7d57" : "#ffcd75";
      g.fillRect(e.x - 0.4, e.y - 0.4, 0.8, 0.8);
    }
  const j = jobHere();
  g.restore();
  const toS = (x, y) => {
    const dx = x - P.x,
      dy = y - P.y,
      cs = Math.cos(rot),
      sn = Math.sin(rot);
    return [R + (dx * cs - dy * sn) * k, R + (dx * sn + dy * cs) * k];
  };
  if (j) {
    let [sx, sy] = toS(j.x, j.y);
    const dd = Math.hypot(sx - R, sy - R),
      out = dd > R - 10;
    if (out) {
      sx = R + ((sx - R) / dd) * (R - 10);
      sy = R + ((sy - R) / dd) * (R - 10);
    }
    const pul = 3 + Math.sin(TIME * 6) * 1.2;
    g.fillStyle = "#ffcd75";
    g.strokeStyle = "#1a1c2c";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(sx, sy, pul + 1, 0, 7);
    g.stroke();
    g.fill();
    if (!out) {
      g.fillStyle = "#1a1c2c";
      g.fillRect(sx - 1, sy - 1, 2, 2);
    }
  }
  {
    const [nx, ny] = toS(P.x, P.y - 1000),
      dd = Math.hypot(nx - R, ny - R),
      ax = R + ((nx - R) / dd) * (R - 8),
      ay = R + ((ny - R) / dd) * (R - 8);
    g.font = "9px Silkscreen";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#ffcd75";
    g.fillText("N", ax, ay);
  }
  g.fillStyle = "#fff";
  g.strokeStyle = "#1a1c2c";
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(R, R - 6);
  g.lineTo(R + 4.5, R + 5);
  g.lineTo(R, R + 2.5);
  g.lineTo(R - 4.5, R + 5);
  g.closePath();
  g.stroke();
  g.fill();
  g.strokeStyle = "#333c57";
  g.lineWidth = 3;
  g.beginPath();
  g.arc(R, R, R - 2, 0, 7);
  g.stroke();
  g.strokeStyle = "#73eff7";
  g.globalAlpha = 0.35;
  g.lineWidth = 1;
  g.beginPath();
  g.arc(R, R, R - 4, 0, 7);
  g.stroke();
  g.globalAlpha = 1;
}
let MAPO = false;
function toggleMap(open = !MAPO) {
  if (open && (MODE !== "walk" || DLG || INVO || !CUR || !CUR.MAP || CUR.nomap)) return;
  MAPO = open;
  $("bigmap").style.display = MAPO ? "flex" : "none";
  if (MAPO) {
    freeMouse();
    drawBigMap();
  }
}
function drawBigMap() {
  const L = CUR.kind === "inside" ? null : CUR,
    c = $("bmc"),
    g = c.getContext("2d");
  const Lm = L || CUR,
    W = Lm.MW,
    H = Lm.MH,
    k = Math.max(2, Math.floor(Math.min((innerWidth * 0.92) / W, (innerHeight * 0.72) / H)));
  c.width = W * k;
  c.height = H * k;
  g.imageSmoothingEnabled = false;
  g.drawImage(mapBase(Lm), 0, 0, W * k, H * k);
  g.textAlign = "center";
  g.textBaseline = "middle";
  if (L && L.kind === "arm" && L.stops) {
    g.font = Math.max(10, (k * 2.4) | 0) + "px Silkscreen";
    for (const id in L.stops) {
      const Z = ZONEDEF[id];
      if (!Z) continue;
      const x = L.stops[id].x * k,
        y = 33 * k,
        w = g.measureText(Z.n.toUpperCase()).width + 12;
      g.fillStyle = "#1a1c2cdd";
      g.fillRect(x - w / 2, y - k * 1.8, w, k * 3.6);
      g.fillStyle = "#f4f4f4";
      g.fillText(Z.n.toUpperCase(), x, y);
      g.font = Math.max(8, (k * 1.6) | 0) + "px Silkscreen";
      if (k >= 4) {
        g.fillStyle = "#94b0c2";
        g.fillText((Z.tag || "").toString().slice(0, 30), x, y + k * 2.6);
      }
      g.font = Math.max(10, (k * 2.4) | 0) + "px Silkscreen";
    }
  }
  const mk = Math.max(9, (k * 2.2) | 0);
  g.font = mk + "px Silkscreen";
  if (L)
    for (const m of L._mm || (L._mm = mapMarks(L))) {
      g.fillStyle = "#1a1c2c";
      g.fillRect(m.x * k - mk * 0.6, m.y * k - mk * 0.6, mk * 1.2, mk * 1.2);
      g.fillStyle = m.c;
      g.fillText(m.s, m.x * k, m.y * k + 1);
    }
  const j = S.job;
  if (j && j.lvl === CUR.id && L) {
    const x = j.x * k,
      y = j.y * k;
    g.strokeStyle = "#ffcd75";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x, y, mk, 0, 7);
    g.stroke();
    g.fillStyle = "#ffcd75";
    g.fillText(j.to, x, y - mk * 1.6);
  }
  const px = P.x * k,
    py = P.y * k;
  g.save();
  g.translate(px, py);
  g.rotate(P.a + PI / 2);
  g.fillStyle = "#fff";
  g.strokeStyle = "#1a1c2c";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(0, -mk);
  g.lineTo(mk * 0.7, mk * 0.8);
  g.lineTo(0, mk * 0.4);
  g.lineTo(-mk * 0.7, mk * 0.8);
  g.closePath();
  g.stroke();
  g.fill();
  g.restore();
  const lvN =
    { bay: "THE LOADING BAY", sun: "THE SUNWARD ARM", dark: "THE DARKWARD ARM", core: "THE CORE" }[CUR.id] ||
    (CUR.n || "").toUpperCase();
  $("bmhead").textContent = "THE CONCORD · " + lvN + (CUR.kind === "inside" && CUR.floor ? " · FLOOR " + CUR.floor : "");
  let f =
    '<span style="color:#73eff7">T</span> station &nbsp; <span style="color:#ffcd75">!</span> job board &nbsp; <span style="color:#ff6b6b">+</span> clinic &nbsp; <span style="color:#ef7d57">F</span> food &nbsp; <span style="color:#a7f070">$</span> scrap dealer &nbsp; <span style="color:#ffcd75">○</span> your delivery';
  if (j) {
    const there =
      j.lvl === CUR.id
        ? ""
        : " It is in the " + (j.lvl === "sun" ? "Sunward" : "Darkward") + " Arm: take the Spine Line to " + j.zone + ".";
    f +=
      '<br><span style="color:#ffcd75">Delivery: ' +
      j.what +
      " to " +
      j.to +
      ", " +
      j.zone +
      ". " +
      j.pay +
      " cr." +
      there +
      "</span>";
  }
  $("bmfoot").innerHTML = f + "<br>M or Esc to close";
}
const LOOP = {
  tram: [dt => TRAM && updTram(dt), renderTram],
  walk: [updWalk, renderWalk],
  fly: [updFly, renderFly],
  eva: [updEVA, renderEVA],
  cine: [updCine, renderCine],
};
let last = performance.now();
function frame(t) {
  const dt = clamp((t - last) / 1000, 0, 0.05);
  last = t;
  TIME += dt;
  FDT = dt;
  pollPad(dt);
  if (LAZY.length) warmModels(MODE === "title" ? 5 : 2);
  document.body.classList.toggle("cine", MODE === "walk" && DT > 0.3);
  document.body.classList.toggle("alarm", MODE === "walk" && CUR && CUR.id === "wreck");
  document.body.classList.toggle("aiming", MODE === "walk" && !TPV && P.ads > 0.5); // keep the interact prompt off the gun while aiming
  {
    const at =
      (MODE === "walk" && S && S.armed) || (MODE === "eva" && S && (S.armed || (S.evaAt === "pro" && S.f.proGun)))
        ? `<span class="${S.mag <= 3 ? "lo" : ""}">${S.mag}</span><small> / ${S.res}${MODE === "walk" && P.rel > 0 ? " · RELOADING" : S.mag === 0 && S.res === 0 ? " · EMPTY" : ""}</small>`
        : "";
    put("ammo", at, 1);
  }
  if (toastT > 0) {
    toastT -= dt;
    if (toastT <= 0) $("toast").style.display = "none";
  }
  const h = $("hit");
  if (+h.style.opacity > 0) h.style.opacity = Math.max(0, +h.style.opacity - dt * 1.5);
  const live = !DLG && !INVO && !MAPO && !PAUSEO && $("end").style.display !== "flex";
  if (MODE === "title") renderColony(dt);
  else if (MODE === "create") renderWalk();
  else {
    if (live) LOOP[MODE][0](dt);
    LOOP[MODE][1]();
    if (MODE === "walk") {
      stealthIcons();
      cyPost();
    } else $("fin").style.display = "none";
  } // an update can switch modes; draw whichever is now active
  if (MODE !== "fly" && MODE !== "eva") $("tag").style.display = $("tag2").style.display = "none";
  placeBubble();
  if (MODE !== "title" && MODE !== "create") {
    updHud();
    autoSaveTick(dt);
    qTick(dt);
    lifeTick(dt);
  }
  drawCompass();
  spinStation();
  drawMini();
  present();
  mdx = mdy = 0;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// ===== touch controls =====
if (TOUCH) {
  document.body.classList.add("touch");
  $("tctl").style.display = "block";
  $("kctl").style.display = "none";
}
addEventListener(
  "touchstart",
  () => {
    try {
      AC = AC || new AudioContext();
      AC.resume();
    } catch (e) {}
  },
  { passive: true },
);
const JOY = { x: 0, y: 0 };
let thrHeld = false,
  brkHeld = false;
(function () {
  let sid = null,
    sx = 0,
    sy = 0,
    lid = null,
    lx = 0,
    ly = 0;
  const ring = $("ring"),
    knob = $("knob");
  const setStick = (dx, dy) => {
    const m = Math.hypot(dx, dy),
      k = m > 50 ? 50 / m : 1;
    dx *= k;
    dy *= k;
    knob.style.left = 36 + dx + "px";
    knob.style.top = 36 + dy + "px";
    const x = dx / 50,
      y = dy / 50;
    JOY.x = x;
    JOY.y = y;
    if (MODE === "fly") {
      keys.KeyA = keys.KeyD = false;
      if (!thrHeld) keys.KeyW = false;
      if (!brkHeld) keys.KeyS = false;
      return;
    }
    keys.KeyW = y < -0.35;
    keys.KeyS = y > 0.35;
    keys.KeyA = x < -0.35;
    keys.KeyD = x > 0.35;
  };
  $("stickZone").addEventListener(
    "touchstart",
    e => {
      e.preventDefault();
      const t = e.changedTouches[0];
      sid = t.identifier;
      sx = t.clientX;
      sy = t.clientY;
      ring.style.display = "block";
      ring.style.left = sx - 60 + "px";
      ring.style.top = sy - 60 + "px";
      setStick(0, 0);
    },
    { passive: false },
  );
  $("look").addEventListener(
    "touchstart",
    e => {
      e.preventDefault();
      const t = e.changedTouches[0];
      lid = t.identifier;
      lx = t.clientX;
      ly = t.clientY;
    },
    { passive: false },
  );
  addEventListener(
    "touchmove",
    e => {
      for (const t of e.changedTouches) {
        if (t.identifier === sid) setStick(t.clientX - sx, t.clientY - sy);
        if (t.identifier === lid) {
          mdx += (t.clientX - lx) * 1.8;
          mdy += (t.clientY - ly) * 1.8;
          lx = t.clientX;
          ly = t.clientY;
        }
      }
    },
    { passive: false },
  );
  const endT = e => {
    for (const t of e.changedTouches) {
      if (t.identifier === sid) {
        sid = null;
        ring.style.display = "none";
        setStick(0, 0);
      }
      if (t.identifier === lid) lid = null;
    }
  };
  addEventListener("touchend", endT);
  addEventListener("touchcancel", endT);
  const hold = (id, code) => {
    const b = $(id);
    b.addEventListener(
      "touchstart",
      e => {
        e.preventDefault();
        keys[code] = true;
        b.classList.add("on");
      },
      { passive: false },
    );
    const up = e => {
      e.preventDefault();
      keys[code] = false;
      b.classList.remove("on");
    };
    b.addEventListener("touchend", up);
    b.addEventListener("touchcancel", up);
  };
  hold("tFire", "KeyJ");
  const hold2 = (id, fn) => {
    const b = $(id);
    b.addEventListener(
      "touchstart",
      e => {
        e.preventDefault();
        fn(true);
        b.classList.add("on");
      },
      { passive: false },
    );
    const up = e => {
      e.preventDefault();
      fn(false);
      b.classList.remove("on");
    };
    b.addEventListener("touchend", up);
    b.addEventListener("touchcancel", up);
  };
  hold2("tUp", on => {
    if (MODE === "fly") {
      thrHeld = on;
      keys.KeyW = on;
    } else keys.Space = on;
  });
  hold2("tDn", on => {
    if (MODE === "fly") {
      brkHeld = on;
      keys.KeyS = on;
    } else keys.KeyC = on;
  });
  $("tGun").addEventListener(
    "touchstart",
    e => {
      e.preventDefault();
      toggleGun();
    },
    { passive: false },
  );
  hold("tRel", "KeyR");
  $("tAim").addEventListener(
    "touchstart",
    e => {
      e.preventDefault();
      touchAds = !touchAds;
      $("tAim").classList.toggle("on", touchAds);
    },
    { passive: false },
  );
  $("tCr").addEventListener(
    "touchstart",
    e => {
      e.preventDefault();
      keys.KeyC = !keys.KeyC;
      $("tCr").classList.toggle("on", keys.KeyC);
    },
    { passive: false },
  );
  $("tView").addEventListener(
    "touchstart",
    e => {
      e.preventDefault();
      if (MODE === "walk") TPV = !TPV;
    },
    { passive: false },
  );
  $("tDash").addEventListener(
    "touchstart",
    e => {
      e.preventDefault();
      if (MODE === "walk" && P) P.dodgeReq = dodgeDir();
    },
    { passive: false },
  );
  $("tAct").addEventListener(
    "touchstart",
    e => {
      e.preventDefault();
      if (!DLG && promptCB) promptCB();
    },
    { passive: false },
  );
  setInterval(() => {
    const eva = MODE === "eva",
      fly = MODE === "fly";
    $("tGun").style.display = MODE === "walk" ? "block" : "none";
    for (const id of ["tAim", "tRel", "tCr", "tDash", "tView"]) $(id).style.display = MODE === "walk" ? "block" : "none";
    $("tGun").textContent = S && S.armed ? "HOLSTER" : "DRAW";
    $("tUp").style.display = eva || fly ? "block" : "none";
    $("tDn").style.display = eva || fly ? "block" : "none";
    $("tUp").textContent = fly ? "THRUST" : "UP";
    $("tDn").textContent = fly ? "BRAKE" : "DOWN";
    $("tUp").style.background = fly ? "#38b764" : "#257179";
    $("tFire").style.display = eva ? "none" : "block";
    const off = DLG || MODE === "title" || $("end").style.display === "flex";
    $("touch").style.pointerEvents = off ? "none" : "auto";
    $("touch").style.opacity = off ? 0 : 1;
  }, 200);
})();
window.__fp = {
  get CINE() {
    return CINE;
  },
  cineEnd,
  startPrologue,
  proPose,
  H0,
  get TITHE() {
    return TITHE;
  },
  VIGIL_HATCH,
  WRECK_HATCH,
  get S() {
    return S;
  },
  get MODE() {
    return MODE;
  },
  get P() {
    return P;
  },
  get CAM() {
    return CAM;
  },
  keys,
  talk,
  start,
  goFly,
  goEVA,
  goWalk,
  get DLG() {
    return DLG;
  },
  get RAIDERS() {
    return RAIDERS;
  },
  ENEMIES: () => ENEMIES,
  COURIER_POS,
  DOCK_PT,
  act: () => promptCB && promptCB(),
  look: (dx, dy) => {
    mdx += dx;
    mdy += dy;
  },
};

// losing the mouse mid-game (Esc pressed while it was captured) opens the pause menu, unless a menu already took it
document.addEventListener("pointerlockchange", () => {
  if (document.pointerLockElement || TOUCH) return;
  setTimeout(() => {
    const busy =
      PAUSEO ||
      INVO ||
      DLG ||
      MAPO ||
      MODE === "title" ||
      MODE === "create" ||
      MODE === "cine" ||
      $("end").style.display === "flex";
    if (!busy && !document.pointerLockElement) togglePause(true);
  }, 60);
});
