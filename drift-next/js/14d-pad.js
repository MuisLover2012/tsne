// ===== pad: playing with a controller. One layout everywhere, the names of its buttons, and the Controls page of the menus =====
// The bottom, right, left and top button are always A talk (or jump, where there can be fighting), B crouch, X use (or reload), Y the other thing
// (or the other weapon); View is always what you carry. Words that name a
// button write it as {A}, {LB}, {VIEW}...: padSay turns that into what is printed on the controller you hold.
const PAD_AT = {
  A: 0,
  B: 1,
  X: 2,
  Y: 3,
  LB: 4,
  RB: 5,
  LT: 6,
  RT: 7,
  VIEW: 8,
  MENU: 9,
  L3: 10,
  R3: 11,
  UP: 12,
  DOWN: 13,
  LEFT: 14,
  RIGHT: 15,
};
const PADS = {
  xbox: { VIEW: "View", MENU: "Menu" },
  sony: { A: "✕", B: "○", X: "□", Y: "△", LB: "L1", RB: "R1", LT: "L2", RT: "R2", VIEW: "Create", MENU: "Options" },
  nintendo: { A: "B", B: "A", X: "Y", Y: "X", LB: "L", RB: "R", LT: "ZL", RT: "ZR", VIEW: "−", MENU: "+" },
  kind: "xbox",
  id: null,
  run: false, // you clicked the left stick: you run until you stop, crouch or aim
  cross: [0, 0], // how long left and right on the D-pad are down (under 0: already used)
  show: "", // what the Controls page shows: "" is what you play with
};
const padName = b => PADS[PADS.kind][b] || b;
const padSay = words => words.replace(/\{(\w+)\}/g, (_, b) => padName(b));
const padHeld = i => !!(PLAYWITH.pad.down && PLAYWITH.pad.down[i]);
// what you press in a menu, and the second thing there
const menuKey = second => (PLAYWITH.now === "pad" ? padName(second ? "X" : "A") : hudKey(second));
// whose controller it is, by the name the browser gives it
function padKind(id) {
  if (PADS.id === id) return;
  PADS.id = id;
  PADS.kind = /xbox|045e|x-?input/i.test(id) ? "xbox" : /dualsense|dualshock|playstation|0?54c|wireless controller/i.test(id) ? "sony" : /nintendo|joy-?con|0?57e|pro controller/i.test(id) ? "nintendo" : "xbox"; // prettier-ignore
}
addEventListener("gamepadconnected", () => (PLAYWITH.padSeen = true));
// ---- every frame: the sticks and the buttons ----
function padRead(dt) {
  const P = PLAYWITH.pad;
  let g = null;
  if (PLAYWITH.padSeen && navigator.getGamepads)
    for (const q of navigator.getGamepads()) if (q && q.connected && q.mapping === "standard") g ||= q;
  if (!g) return void ((P.f = P.s = 0), (P.run = PADS.run = false), (P.down = null));
  padKind(g.id || "");
  const dead = (x, y) => {
      const l = len2(x, y),
        k = l < 0.16 ? 0 : Math.min(1, (l - 0.16) / 0.8) / l;
      return [x * k, y * k];
    },
    [lx, ly] = dead(g.axes[0], g.axes[1]),
    [rx, ry] = dead(g.axes[2], g.axes[3]),
    was = P.down || [],
    down = g.buttons.map(b => b.pressed),
    hit = i => down[i] && !was[i];
  P.down = down;
  if (PLAYWITH.now !== "pad" && (down.some(Boolean) || lx || ly || rx || ry)) {
    PLAYWITH.now = "pad";
    if (["start", "pause", "controls"].includes(HUD.menu)) menuOpen(HUD.menu, 1); // (its words name the keys)
  }
  if (hit(10)) (PADS.run = !PADS.run || (PLAYWITH.low && !skill("silent"))) && !skill("silent") && lowSet(false);
  if (len2(lx, ly) < 0.4 || (GUN.ads && down[6])) PADS.run = false;
  Object.assign(P, { f: -ly, s: lx, run: PADS.run });
  if (WHO.on) return whoPad(hit, rx, dt, ry);
  if (TRADE.on && !HUD.menu) return tradePad(hit);
  if (HUD.menu) return padMenu(hit);
  if (!PLAYING) return;
  const curve = v => v * (0.35 + 0.65 * Math.abs(v)), // small moves of the stick are fine ones
    slow = GUN.ads ? 1 - aimSlow(0.5) : 1;
  lookBy(curve(rx) * 2.9 * dt * SET.look * slow, curve(ry) * 2.1 * dt * SET.look * slow);
  if (hit(9)) return playStop();
  if (HELM.on) return void (hit(8) && helmRise()); // (31-flight reads the rest itself)
  padTell();
  if (TALK.on) {
    if (hit(12) || hit(13)) talkTurn(hit(13) ? 1 : -1);
    if (hit(0) || hit(2)) pressUse();
    return;
  }
  if (FIGHT.on) return padFight(down, hit, dt);
  padCross(down, dt);
  if (hit(2) || (hit(0) && !(typeof ADR === "object" && ADR.float))) pressUse();
  if (hit(3)) pressUse(true);
  if (hit(1)) lowSet(!PLAYWITH.low);
  if (hit(8)) padThings();
}
// View: what you carry, wherever you are; while the card of a newly grown skill is up (it says so), the skills
const padThings = () => uiOpen(GROW.card ? "skills" : "items");
// A in a fight place: you look at somebody who isn't a foe, and nobody is after you: you talk. Anything else there is X's, or a jump would take it
function padTalks() {
  if (!USE || ACT) return false;
  for (let i = 0; i < FOES.list.length; i++) if (FOES.list[i].awake && !FOES.list[i].dead) return false;
  const at = val(USE.at);
  for (const p of PEOPLE)
    if (
      !p.hidden &&
      p.neck && // (a foe has only a stand-in in this list, without one)
      len2(p.neck.p[0] - at[0], p.neck.p[2] - at[2]) < 0.35
    )
      return true;
  return false;
}
function padMenu(hit) {
  if (BAG.on) {
    // (the bag: Y lifts and lays down, the right stick turns, X the second thing to do)
    if (hit(3)) bagLift();
    if (hit(11)) BAG.held ? bagTurnHeld() : bagKey("R");
    if (hit(2)) return void bagKey("F");
  }
  if (hit(12) || hit(13)) menuTurn(hit(13) ? 1 : -1);
  if (hit(14) || hit(15)) menuSide(hit(15) ? 1 : -1);
  if (hit(4) || hit(5)) uiTabGo(hit(5) ? 1 : -1);
  if (hit(2)) uiAct(1);
  if (hit(0)) menuPick();
  else if (hit(1) || hit(9)) menuBack();
}
// the buttons while there can be fighting
function padFight(down, hit, dt) {
  const M = MOVE;
  if (FIGHT.down) return void (FIGHT.down > 1.2 && [0, 1, 2, 3, 7].some(hit) && fightAgain());
  M.leapHeld = down[0];
  if (BODY.pose) return void ((hit(0) || hit(2)) && pressUse());
  inputRead(); // (which way you go, for the dodge, the leap and the slide)
  if (hit(0)) padTalks() ? pressUse() : (lowSet(false), askBody("leap"));
  if (hit(1)) padLow();
  if (hit(2) && !fightUse()) USE ? pressUse() : askHand("load");
  if (hit(3)) USE && USE.say2 && USE.say2() ? pressUse(true) : gunNext();
  if (hit(4)) askBody("dodge");
  if (hit(5)) ironKey(true);
  if (!down[5] && M.padIron) ironKey(false);
  M.padIron = down[5];
  if (hit(7)) fightMouse(0, true);
  if (!down[7] && GUN.padFire) fightMouse(0, false);
  GUN.padFire = down[7];
  if (hit(6)) fightMouse(2, true);
  if (!down[6] && GUN.padTrick) fightMouse(2, false);
  GUN.padTrick = down[6];
  if (hit(12)) cloudMake();
  padCross(down, dt);
  if (hit(8)) padThings();
}
// crouch, or get up again; while you run, or in the air: the slide, or the drop. After a slide you are still down
function padLow() {
  if (GRAB.f) return grabLoose();
  if ((INPUT.run || !BODY.ground) && moveSlide()) return lowSet(BODY.ground);
  if (BODY.ground) lowSet(!PLAYWITH.low);
}
// left and right on the D-pad: your voice and your great skill; on a scrap ship first what you found there, and held down the skill
function padCross(down, dt) {
  for (const i of [0, 1]) {
    const on = down[14 + i], t = PADS.cross[i], rig = TAILR.stage === "out" && TAIL.run && (TAIL.run.rigs || [])[i], skillDo = () => FIGHT.on && (i ? greatKey() : voiceKey()); // prettier-ignore
    if (on && t >= 0) {
      PADS.cross[i] = t + Math.max(dt, 0.001);
      if (!rig || t > 0.35) (skillDo(), (PADS.cross[i] = -1));
    } else if (!on) {
      if (t > 0 && rig) tailRigUse(i);
      PADS.cross[i] = 0;
    }
  }
}
// the first time you play with one, and the first time there can be shooting: what is where
function padTell() {
  const k = FIGHT.on ? "padFight" : "padWalk";
  if (SET[k] || HUD.told > 0) return;
  SET[k] = 1;
  saveSettings();
  hudTell(
    padSay(
      FIGHT.on
        ? "{A} jump · {B} crouch · {LB} dodge · {LT} aim · {RT} shoot · {X} use, reload"
        : "{X} use · {B} crouch · click the left stick to run · {MENU}: every button",
    ),
    8,
  );
}
// ---- the Controls page ----
const CONTROLS = {
  pad: [
    ["Everywhere", [["Left stick", "Walk"], ["Click it", "Run, until you stop"], ["Right stick", "Look"], ["Click it", "See yourself from outside"], ["{X}", "Use, talk, take"], ["{Y}", "The second thing you can do"], ["{B}", "Crouch, and up again"], ["{RT}", "Throw what you hold"], ["{VIEW}", "Your things and skills"], ["{MENU}", "Pause"]]],
    ["In a fight", [["{RT}", "Shoot, hit"], ["{LT}", "Aim, or the weapon's trick"], ["{A}", "Jump, or talk when it is quiet"], ["{B}", "Crouch"], ["Run, {B}", "Slide"], ["{LB}", "Dodge"], ["{X}", "Grab, use, reload"], ["{Y}", "Next weapon"], ["{RB}", "Iron, once you know it"], ["D-pad up", "Cloud of steam"], ["D-pad left, right", "Voice, great skill, or what you found"], ["D-pad down", "Throw, or your lamp"]]],
    ["Flying", [["Left stick", "Move her"], ["Right stick", "Turn her"], ["D-pad up, down", "Up and down"], ["{RT}", "Guns"], ["{LT}", "Heavy shot"], ["{A}", "Dash"], ["{B}", "Turn round"], ["{X}", "Catch, once you know it"], ["{Y}", "Hold on to a raider, next"], ["{LB} {RB}", "Roll"], ["{L3}", "Boost"], ["{R3}", "From inside, from outside"], ["{VIEW}", "Get up"]]],
  ],
  keys: [
    ["Everywhere", [["W A S D", "Walk"], ["Shift", "Run"], ["Mouse", "Look"], ["V", "See yourself from outside"], ["E", "Use, talk, take"], ["F", "The second thing you can do"], ["C", "Crouch"], ["T", "Throw what you hold"], ["Tab", "Your things"], ["K", "Skills"], ["Esc", "Pause"]]],
    ["In a fight", [["Left mouse", "Shoot, hit"], ["Right mouse", "Aim, or the weapon's trick"], ["Space", "Jump"], ["C", "Crouch"], ["Shift, C", "Slide"], ["Q", "Dodge"], ["E", "Grab, use"], ["R", "Reload"], ["1 to 4", "Weapons. 1 to 3 draw them among people too"], ["H", "Iron, once you know it"], ["G", "Cloud of steam"], ["X", "Voice"], ["T", "Great skill"]]],
    ["Flying", [["W A S D", "Move her"], ["Mouse", "Turn her"], ["E Q", "Up and down"], ["Left mouse", "Guns"], ["Right mouse", "Heavy shot"], ["Space", "Dash"], ["C", "Turn round"], ["R", "Catch, once you know it"], ["X, Tab", "Hold on to a raider, next"], ["Z B", "Roll"], ["Shift", "Boost"], ["V", "From inside, from outside"], ["F", "Get up"]]],
  ],
}; // prettier-ignore
function controlsWords(kind) {
  const row = ([k, w]) => `<li><b>${padSay(k)}</b><span>${w}</span></li>`;
  return `<div class="keylist">${CONTROLS[kind].map(([n, L]) => `<section><h3>${n}</h3><ul>${L.map(row).join("")}</ul></section>`).join("")}</div>`;
}
MENUS.controls = () => {
  const kind = PADS.show || (PLAYWITH.now === "pad" ? "pad" : "keys");
  return [
    ["Controls", kind === "pad" ? "Controller" : "Keyboard and mouse"],
    [[kind === "pad" ? "Show the keyboard" : "Show the controller", () => ((PADS.show = kind === "pad" ? "keys" : "pad"), menuOpen("controls", 1))], ["Back", () => MENUS.controls.back()]], // prettier-ignore
    controlsWords(kind),
  ];
};
MENUS.controls.back = () => ((PADS.show = ""), menuOpen(PLAYING || UI.playing ? "pause" : "start"));
addEventListener("DOMContentLoaded", () => {
  const foot = "Left stick walk · right stick look · {X} use · {Y} the second thing · {B} crouch · click the left stick to run";
  for (const id of ["start", "pause"]) {
    const was = MENUS[id];
    MENUS[id] = () => {
      const m = was(),
        i = m[1].findIndex(r => r[0] === "Settings");
      m[1].splice(i < 0 ? 1 : i, 0, ["Controls", () => menuOpen("controls")]);
      if (PLAYWITH.now === "pad" && !HELM.on) m[2] = padSay(foot);
      return m;
    };
  }
});
