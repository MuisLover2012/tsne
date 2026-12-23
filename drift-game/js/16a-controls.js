// ===== the controls screen (from the pause menu): a drawn controller with what every button does, and the keys =====
// what each pad button does on foot: [name, where it sits on the drawing (x, y), a tap, the rest]. Left column first
const PAD_SCHEME = {
  left: [
    ["LT", 268, 44, "Aim", "against the edge of cover: lean round it"],
    ["LB", 290, 78, "Throw a noise-maker", "hold: smoke bomb"],
    ["View", 354, 147, "Suit menu", "skills, gear, map, log"],
    ["Left stick", 300, 150, "Move", "click: sprint"],
    ["D-pad up", 340, 199, "Next weapon variant", ""],
    ["D-pad left", 324, 215, "Third person", "hold: lean left"],
    ["D-pad right", 356, 215, "Tag a guard", "twice: tag the room · hold: lean right"],
    ["D-pad down", 340, 231, "Stim", "hold: bandage (Patch up)"],
  ],
  right: [
    ["RT", 492, 44, "Fire", "gun away: punch"],
    ["RB", 470, 78, "Dodge", "with a direction on the left stick"],
    ["Y", 468, 123, "Swap gun", "hold: put the gun away"],
    ["B", 492, 150, "Punch", "hold behind a guard: takedown"],
    ["A", 468, 178, "Jump, vault", "at a prompt: use, talk, search, grab"],
    ["X", 440, 160, "Reload", ""],
    ["Menu", 406, 153, "Pause", ""],
    ["Right stick", 420, 215, "Look", "click: crouch (slide while sprinting)"],
  ],
  menus:
    "In menus: d-pad or left stick moves · A picks · B back · X and Y the other buttons shown · LB / RB next page · right stick scrolls",
};
// the same at the helm of your runner (17c shipPad); out on a spacewalk the buttons work as on foot
const SHIP_SCHEME = {
  left: [
    ["LT", 268, 44, "Heavy shot", "best on an open or staggered ship"],
    ["LB", 290, 78, "Roll left", "nothing hits you in it"],
    ["View", 354, 147, "Suit menu", ""],
    ["Left stick", 300, 150, "Move any way", "click: boost (uses EN)"],
    ["D-pad up", 340, 199, "Chase view or cockpit", ""],
    ["D-pad left", 324, 215, "Target to the left", ""],
    ["D-pad right", 356, 215, "Target to the right", ""],
    ["D-pad down", 340, 231, "Patch kit", "mends 3 plates"],
  ],
  right: [
    ["RT", 492, 44, "Guns", ""],
    ["RB", 470, 78, "Roll right", "nothing hits you in it"],
    ["Y", 468, 123, "Seeker", "Pilot perk: Seekers; stay locked on first"],
    ["B", 492, 150, "Use", "dock, board, stand up"],
    ["A", 468, 178, "Roll", "where the left stick points"],
    ["X", 440, 160, "Chaff", "Pilot perk: clears bolts near you"],
    ["Menu", 406, 153, "Pause", ""],
    ["Right stick", 420, 215, "Look", "click: lock on · locked: flick for the next, up / down to climb"],
  ],
  menus: PAD_SCHEME.menus,
};
// the keys on foot: [key, what it does]
const KEY_SCHEME = [
  ["W A S D", "Move"],
  ["Mouse", "Look"],
  ["Left click", "Fire (gun away: punch)"],
  ["Right click", "Aim"],
  ["Shift", "Sprint"],
  ["C", "Crouch (slide while sprinting)"],
  ["Space", "Jump, vault, wall jump"],
  ["Double-tap A / D / S, or Alt", "Dodge"],
  ["Z / X", "Lean left / right"],
  ["R", "Reload"],
  ["1 / 2 or Tab", "Swap gun"],
  ["T", "Next weapon variant"],
  ["H", "Put the gun away"],
  ["Q", "Punch (hold behind a guard: takedown)"],
  ["E", "Use, talk, search, grab"],
  ["G", "Throw a noise-maker"],
  ["N", "Smoke bomb"],
  ["Y", "Tag a guard (twice: tag the room)"],
  ["F", "Stim"],
  ["B", "Bandage (Patch up)"],
  ["V", "Third person"],
  ["I", "Suit menu (K skills, M map, L log)"],
  ["P or Esc", "Pause"],
  ["F5 / F9", "Save / load"],
  ["O", "Back to the level editor (in a play-test)"],
];
const CTL = { tab: "pad", rowH: 44, w: 760, colW: 218 }; // the tab on show; a label row's height; the drawing's size
// the controller, drawn: its body, triggers, bumpers, sticks, d-pad and buttons, and a line from each to its label
function padDrawing(sc) {
  const line = (rows, x0) =>
    rows
      .map(([, x, y], i) => `<path d="M${x0} ${CTL.rowH * (i + 0.5)} L${x} ${y}"/><circle cx="${x}" cy="${y}" r="2.5"/>`)
      .join("");
  const face = [
    ["Y", 460, 128],
    ["B", 482, 150],
    ["X", 438, 150],
    ["A", 460, 172],
  ]
    .map(([n, x, y]) => `<circle class="pb" cx="${x}" cy="${y}" r="10"/><text x="${x}" y="${y + 4}">${n}</text>`)
    .join("");
  return (
    `<svg viewBox="0 0 ${CTL.w} ${CTL.rowH * 8}" class="ctlPad">` +
    `<rect class="pb" x="250" y="30" width="36" height="28" rx="8"/><rect class="pb" x="474" y="30" width="36" height="28" rx="8"/>` +
    `<rect class="pb" x="254" y="68" width="72" height="18" rx="9"/><rect class="pb" x="434" y="68" width="72" height="18" rx="9"/>` +
    `<path class="body" d="M270 92 H490 Q528 96 540 150 L556 262 Q560 300 528 298 Q506 296 488 262 L474 240 H286 L272 262 Q254 296 232 298 Q200 300 204 262 L220 150 Q232 96 270 92 Z"/>` +
    `<circle class="pb" cx="300" cy="150" r="20"/><circle class="pb" cx="420" cy="215" r="20"/>` +
    `<path class="pb" d="M332 191 h16 v16 h16 v16 h-16 v16 h-16 v-16 h-16 v-16 h16 Z"/>` +
    `<rect class="pb" x="349" y="145" width="14" height="10" rx="5"/><rect class="pb" x="397" y="145" width="14" height="10" rx="5"/>` +
    face +
    `<g class="lead">${line(sc.left, CTL.colW + 8)}${line(sc.right, CTL.w - CTL.colW - 8)}</g></svg>`
  );
}
// one column of labels beside the drawing
const padLabels = (rows, side) =>
  `<div class="ctlCol ${side}">${rows.map(([n, , , tap, more]) => `<p><b>${n}</b> ${tap}${more ? `<small>${more}</small>` : ""}</p>`).join("")}</div>`;
// draw the screen for the tab on show
function drawControls() {
  const sc = CTL.tab === "ship" ? SHIP_SCHEME : PAD_SCHEME;
  const tab = (id, n) => `<button class="btn${CTL.tab === id ? " on" : ""}" data-tab="${id}">${n}</button>`;
  $("ctlBox").innerHTML =
    `<h2>Controls</h2><div class="ctlTabs">${tab("pad", "Controller")}${tab("ship", "Flying")}${tab("keys", "Keyboard and mouse")}<button class="btn" data-tab="">Back</button></div>` +
    (CTL.tab !== "keys"
      ? `<div class="ctlStage">${padDrawing(sc)}${padLabels(sc.left, "l")}${padLabels(sc.right, "r")}</div><p class="small ctl">${sc.menus}</p>`
      : `<div class="ctlKeys">${KEY_SCHEME.map(([k, d]) => `<p><b>${k}</b>${d}</p>`).join("")}</div>`) +
    `<p class="small ctl">How to use each skill is on its card in the Skills screen.</p>`;
  $("ctlBox").querySelector(".btn.on").classList.add("padfocus");
}
// open the controls screen in place of the pause menu's list (on the controller's tab when you hold one), or close it
function showControls(open) {
  $("ctlBox").style.display = open ? "block" : "none";
  $("pause").querySelector(".pbox").style.display = open ? "none" : "";
  if (!open) return;
  CTL.tab = padOn() ? "pad" : "keys";
  drawControls();
}
$("bCtl").onclick = () => showControls(true);
$("ctlBox").onclick = e => {
  const b = e.target.closest("button");
  if (!b) return;
  snd("blip");
  if (!b.dataset.tab) return showControls(false);
  CTL.tab = b.dataset.tab;
  drawControls();
};
