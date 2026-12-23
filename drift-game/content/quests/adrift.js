// ===== The quest that opens once you are adrift (js/18zi-stranded.js starts it): a place nobody comes to, and a way to live in it =====
addQuest({
  id: "nobody",
  main: true,
  n: "Nobody comes here",
  d: "A piece of a ship, one warm room, and more dead hulls than you can count. The old crews call it the Quiet. Whatever you need now is in one of them.",
  steps: [
    ["Find something out there that still works", () => adrHint()],
    ["Someone tied a rope to the nearest hull, and left a light on. Get across to it", () => adrHookMark(), "adrift"],
  ],
  outs: {},
});
