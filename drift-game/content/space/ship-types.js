// Enemy ship types: how each flies and what it fires. A ship fight (cutter-raid.js and the rest) names a type for each
// ship and may change any number for that one ship. Read by js/17c-flight.js (shipFightArrive) and js/17k-volleys.js.
// n: its name · model: a model in SHIPS (js/18p-cutspace.js) · hull · speed / turn: times a cutter's · stag: how much stagger fills
// it · boom: how big it breaks up · temper: its job in a wing (push, flank, hang: js/13o-temper.js) · skill 0..1 ·
// chaff · guns: a list of patterns (js/17k-volleys.js PATTERNS), each with cd: [shortest, longest]
// seconds between shots and its own numbers; nose: only while you're in its nose cone; turret: fires from its turret;
// charge: seconds winding up, open: seconds spent after it (both have defaults per pattern, 17k VOLLEY.heavy); burst: shots a beat apart; locked: fires faster under half its hull; dmg.
// fan n (n2 under half its hull) gap speed · sweep n len arc · wall n hole gap speed · ring n:[..] r:[..] speed · spiral len rate
// arms:[..] r:[..] spin:[..] speed · lance n len speed · mines n spread speed life · flak n pop bits speed · homing n
// speed turn life · salvo n (seekers)
addShipType({
  id: "dart",
  n: "Dart",
  model: "dart",
  hull: 200,
  stag: 140,
  speed: 1.1,
  turn: 1.4,
  boom: 0.6,
  temper: "reckless",
  skill: 0.4,
  chaff: 0,
  guns: [{ p: "fan", nose: true, n: 3, n2: 5, gap: 0.055, cd: [1.2, 2], burst: 2, locked: true }],
});
addShipType({
  id: "cutter",
  n: "Cutter",
  model: "cutter",
  hull: 650,
  stag: 320,
  temper: "steady",
  skill: 0.6,
  chaff: 1,
  guns: [
    { p: "fan", nose: true, n: 7, n2: 9, gap: 0.05, cd: [0.8, 1.3], burst: 3, locked: true },
    { p: "sweep", nose: true, n: 34, len: 1.1, arc: 0.45, cd: [5, 8], range: 160 },
    { p: "wall", nose: true, n: 9, hole: 3, gap: 0.042, speed: 38, cd: [7, 11], range: 160 },
  ],
});
addShipType({
  id: "lancer",
  n: "Lancer",
  model: "lancer",
  hull: 480,
  stag: 260,
  speed: 0.8,
  turn: 0.8,
  temper: "timid", // hangs back and snipes
  skill: 0.7,
  chaff: 1,
  guns: [
    { p: "lance", nose: true, n: 12, len: 0.35, speed: 170, charge: 1.1, cd: [3.5, 5], range: 260, dmg: 16 },
    { p: "fan", nose: true, n: 3, gap: 0.03, cd: [2, 3], range: 120 },
  ],
});
addShipType({
  id: "hornet",
  n: "Hornet",
  model: "hornet",
  hull: 800,
  stag: 420,
  speed: 0.9,
  turn: 0.9,
  boom: 1.2,
  temper: "steady",
  skill: 0.5,
  chaff: 2,
  guns: [
    { p: "mines", n: 10, spread: 0.5, speed: 22, life: 10, cd: [5, 7], range: 170, dmg: 14 },
    { p: "flak", n: 3, pop: 1.4, bits: 10, speed: 40, cd: [3, 4.5], range: 180 },
  ],
});
addShipType({
  id: "reaver",
  n: "Reaver",
  model: "reaver",
  hull: 1700,
  stag: 700,
  boom: 1.4,
  temper: "steady",
  skill: 0.8,
  chaff: 3,
  guns: [
    { p: "fan", turret: true, n: 5, n2: 7, gap: 0.05, cd: [0.6, 1.4], locked: true },
    { p: "ring", turret: true, n: [16, 24], r: [0.09, 0.18], speed: 42, charge: 0.6, cd: [5, 7], range: 200 },
    { p: "spiral", turret: true, len: 2.2, rate: 14, arms: [3, 4], r: [0.06, 0.16], spin: [3.2, -2.4], speed: 42, cd: [6, 9] },
    { p: "salvo", n: 3, cd: [11, 15], range: 200 },
  ],
});
addShipType({
  id: "warden",
  n: "Warden",
  model: "warden",
  hull: 4200,
  stag: 1400,
  speed: 0.55,
  turn: 0.5,
  boom: 2.6,
  temper: "steady",
  skill: 0.9,
  chaff: 4,
  guns: [
    { p: "fan", turret: true, n: 5, n2: 7, gap: 0.035, cd: [1, 1.6], burst: 2, locked: true },
    { p: "spiral", turret: true, len: 3, rate: 12, arms: [4, 4], r: [0.09, 0.2], spin: [1.4, -1], speed: 38, cd: [7, 10] },
    { p: "ring", turret: true, n: [20, 28, 36], r: [0.07, 0.14, 0.21], speed: 40, charge: 0.8, cd: [6, 9], range: 220 },
    { p: "homing", n: 4, speed: 26, turn: 1.1, life: 7, cd: [6, 8], range: 200, dmg: 14 },
    { p: "salvo", n: 4, cd: [12, 16], range: 200 },
    { p: "flak", n: 4, pop: 1.2, bits: 12, speed: 40, cd: [4, 6], range: 200 },
  ],
});
