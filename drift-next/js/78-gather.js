// ===== gather: how Orsa Toll's yard works: the hours, what everybody does through the day, the Whole growing, the step `gather`, the returns (Yard) =====
// The place and its plan: content/grand/gather.js. What others may call: GRAND-NOTES.md, "Yard".
//   gatherGo(why, then)   come into the yard ("first" "lung" "quota" "eye" "last"), see what changed, then `then`
//   wholeStage(n, film)   how far her ship is · wholeLit(k) · gatherHour(h) · gatherAt(name) · gatherDay(id) · gatherRide(from, id, x, z, then) · gatherDeaf(x, z) · gatherSend(piece)
const GATHER = { place: null, why: "", hour: 7, night: false, phase: "", beat: "", t: 0, crane: { a: 2.4, y: 21, r: 9, to: null, job: 0 }, folk: {}, doors: {}, ride: null, went: 0, k: {}, car: [65, 14], hot: 0, hang: null, look: null, said: {}, lamps: null }; // prettier-ignore
const gatherL = () => PLACE.L;
const GAT_YAW = -1.17; // (how the yard lies in the dead fleet: the light far behind the hulls stands in her big window)
const gatherIn = () => !!PLACE && PLACE.id === "gather";
const gatherWho = id => PEOPLE.find(p => p.id === id && !p.gone);
const gatherOwn = () => gatherIn() && (QUEST.step !== "breakout" || GATHER.why === "eye") && QUEST.step !== "taken"; // (the last night and the waking belong to others: they place the people)

// ---------- spots: [x, z, yaw, y] ----------
const GAT_N0 = -Math.PI / 2, GAT_S0 = Math.PI / 2; // looking north, looking south // prettier-ignore
const GAT_AT = {
  "table.toll": [19.7, 26.7, GAT_S0], "table.you": [19.6, 29, 0], "gallery.toll": [29.4, 26, Math.PI], "desk.toll": [50.1, 26.6, GAT_S0], "whole.toll": [38.2, 10.4, GAT_N0], "crane.toll": [31.4, 5.8, -0.6],
  "quay.hadek": [16.1, -3.0, GAT_N0], "scales.you": [13, 0, Math.PI], "hall.hadek": [41.4, 10.3, GAT_S0], "ammet.ammet": [61.6, -19.1, GAT_N0], "mess.stove": [23.3, -31.5, Math.PI], "still.a": [60.9, -28.7, 0], "still.b": [63.4, -28.4, Math.PI],
  "hall.oru": [22.9, -7.9, 0], "hall.lisk": [29, 18.5, GAT_N0], "line.a": [30.2, -4.4, 0], "line.b": [47.6, -5, Math.PI], "quay.bett": [2.2, 1.6, 0], "tug.door": [0.9, 0, Math.PI], "mast.door": [55.9, 0, 0], "bridge.gate": [23.6, 0, 0, 5], "car.you": [66.3, 14, Math.PI], "lines.quill": [58.2, 17.3, Math.PI],
}; // prettier-ignore
for (let i = 0; i < 10; i++) {
  GAT_AT["mess." + (i + 1)] = i < 5 ? [25 + i * 2, -30.6, GAT_S0] : [25 + (i - 5) * 2, -27.3, GAT_N0]; // (seats 1..5 north of the table, 6..10 south of it; yours is 9)
  GAT_AT["rack." + (i + 1)] = [38.5 + (i % 5) * 3.45 + 2.4, -31.7, GAT_N0];
}
const gatherSeat = n => (n <= 5 ? { x: 25 + (n - 1) * 2, z: -30.18, h: 0.46, yaw: GAT_S0 } : { x: 25 + (n - 6) * 2, z: -27.82, h: 0.46, yaw: GAT_N0 });
const gatherAt = name => GAT_AT[name] || null;
// the places in space others hang things on (Folk, Breakout): [x, y, z]
const GAT_POINTS = {
  cock: [56.2, 1.1, -28.2], brake: [22.75, 6.1, -12.4], high: [22.4, 6.6, 19.6], labels: [50.98, 0.6, 29.64], panel: [35.5, 6.2, 2.4], pin: [0.6, 1.2, -1.3], pipe: [20.75, 1.3, -10.9], hole: [57.8, 1, -25], keys: [50.03, 1.8, 22.7], // prettier-ignore
};
// where the ring hears nothing
function gatherDeaf(x, z) {
  for (const d of (PLACE.id === "gather" && PLACE.ringDeaf) || []) if (x > d.box[0] && z > d.box[1] && x < d.box[2] && z < d.box[3]) return d.why;
  return "";
}
const gatherFar = (x, z) => len2(x - 62, z);

// ---------- the ways people walk: points, and which lie next to each other ----------
const GAT_WAY = {
  tug: [1.6, 0.4], quay: [9, 2.0], scale: [16, 1.2], gateq: [19.2, 0.6], gateh: [22.4, 0.6], r4: [29, 0.2], r5: [31.9, -7.1], r6: [39, -10], r7: [46.1, -7.1], r0: [49, 0], r1: [46.1, 7.1], r2: [39, 10], r3: [31.9, 7.1],
  messh: [29, -21], messm: [29, -23.5], messe: [35.3, -26.9], messn: [35.3, -31.2], messw: [23.4, -30.9], messv: [23.1, -27], rackh: [47, -21], rackm: [47, -23.6], rackw: [41.6, -27], racke: [51.2, -27], rackn: [47, -31], rackn1: [42, -31.2], rackn2: [53.6, -31.4], arch: [37.75, -28],
  tollh: [41, 21], hood: [41, 14.8], hoodw: [38.3, 14.4], hoode: [43.6, 14.6], tollm: [41, 23.6], galw: [30, 26], galm: [41, 26], gale: [47.6, 26.3], tabd: [27.6, 28], tabi: [24.4, 28], tab: [21.4, 27], ammeth: [55.7, -14], ammetm: [58, -14], bench: [61.6, -18], linesh: [55.7, 14], linesm: [58, 14], lines: [60, 14.4], oru: [23.2, -8.2], rail: [29.4, 17.8], west: [25.4, -10.6], still: [59, -30.6],
}; // prettier-ignore
const GAT_NEXT = "tug-quay quay-scale scale-gateq gateq-gateh gateh-r4 r4-r5 r5-r6 r6-r7 r7-r0 r0-r1 r1-r2 r2-r3 r3-r4 r5-messh messh-messm messm-messe messe-messn messm-messv messv-messw messn-messw messe-arch arch-rackw rackw-rackm rackm-racke rackm-rackh rackw-rackn1 racke-rackn2 rackn1-rackn rackn-rackn2 rackh-r7 tollh-hood hood-hoodw hood-hoode hoodw-r2 hoode-r1 tollh-tollm tollm-galm galm-galw galm-gale galw-tabd tabd-tabi tabi-tab r7-ammeth ammeth-ammetm ammetm-bench r1-linesh linesh-linesm linesm-lines west-r5 west-oru west-gateh r3-rail rail-hoodw rackn2-still".split(" ").map(s => s.split("-")); // prettier-ignore
const gatherRoomOf = (x, z) => { const r = PLACE.rooms.find(r => r.name !== "inside" && x > r.bounds[0] && x < r.bounds[2] && z > r.bounds[1] && z < r.bounds[3]); return r ? r.name : ""; }; // prettier-ignore
function gatherNear(x, z) {
  const room = gatherRoomOf(x, z);
  let best = null, d = 1e9; // prettier-ignore
  for (const k in GAT_WAY) { const [a, b] = GAT_WAY[k], l = len2(a - x, b - z) + (gatherRoomOf(a, b) === room ? 0 : 60); if (l < d) ((d = l), (best = k)); } // prettier-ignore
  return best;
}
// at the long table one goes in and out between the seats: the two points for that (n: where they stand at the table)
const gatherGap = (x, z) => (z > -30.45 && z < -27.55 && x > 24 && x < 34.5 && PLACE.id === "gather" ? [[x + (x > 32 ? -1 : 1), z < -29 ? -30.0 : -28.0], [x + (x > 32 ? -1 : 1), z < -29 ? -31.05 : -26.95]] : null); // prettier-ignore
function gatherPath(x, z, X, Z) {
  const a = gatherGap(x, z), b = gatherGap(X, Z); // prettier-ignore
  if (!a && !b) return gatherRoad(x, z, X, Z);
  return [...(a || []), ...gatherRoad(...(a ? a[1] : [x, z]), ...(b ? b[1] : [X, Z])), ...(b ? [b[0], [X, Z]] : [])];
}
// the points from (x, z) to (X, Z), by the doors
function gatherRoad(x, z, X, Z) {
  const from = gatherNear(x, z), to = gatherNear(X, Z), was = { [from]: null }, open = [from]; // prettier-ignore
  if (from === to || len2(X - x, Z - z) < 2.5) return [[X, Z]];
  const far = { [from]: 0 };
  while (open.length) {
    open.sort((a, b) => far[a] - far[b]);
    const k = open.shift();
    if (k === to) break;
    for (const [a, b] of GAT_NEXT) { const n = a === k ? b : b === k ? a : null; if (!n) continue; const l = far[k] + len2(GAT_WAY[n][0] - GAT_WAY[k][0], GAT_WAY[n][1] - GAT_WAY[k][1]); if (far[n] === undefined || l < far[n]) ((far[n] = l), (was[n] = k), open.includes(n) || open.push(n)); } // prettier-ignore
  }
  const out = [[X, Z]];
  for (let k = to; k; k = was[k]) out.unshift(GAT_WAY[k]);
  // (do not go back for a first or a last point that lies behind you)
  if (gatherRoomOf(x, z) !== "mess" && out.length > 2 && len2(out[1][0] - x, out[1][1] - z) < len2(out[0][0] - out[1][0], out[0][1] - out[1][1])) out.shift();
  return out;
}

// ---------- what everybody does through the day ----------
const gatherPhase = h => (h >= 22 || h < 5.5 ? "night" : h < 7.4 || (h >= 18 && h < 19.6) ? "meal" : h < 18 ? "work" : "eve");
const GAT_DOWN = [0, -1, 0];
// one row: { at: spot or [x, z, yaw], sit: a seat, do: steps over and over, bed: true (in the bunk), gone: not to be seen }
const GAT_EAT = (n, k) => { const s = gatherSeat(n), z = n <= 5 ? -29.32 : -28.68, i = [1, 0][k % 2]; return { sit: s, do: [["wait", 1 + k], ["touch", i, [s.x + (n <= 5 ? 0.02 : -0.02), 0.9, z + (n <= 5 ? 0.12 : -0.12) * -1], GAT_DOWN, 0.6, 0.6, "palm"], ["look", [s.x, 0.8, z]], ["wait", 1.4], ["hold", i, [0.02, 0.44, 0.24], [0, 0.3, 0.95], [0, -0.2, -1], 0.7, 0.6], ["wait", 0.6], ["rest", i, 0.6], ["look", [s.x + (k % 2 ? 2 : -2), 1.2, n <= 5 ? -27.8 : -30.2]], ["wait", 2 + (k % 3)], ["look", null], ["wait", 1]] }; }; // prettier-ignore
const GAT_DAY = {
  toll: {
    work: () => (GATHER.hour < 12 ? { at: "whole.toll", do: [["look", [39, 9, 0]], ["wait", 6], ["look", [35, 13, 2]], ["wait", 5], ["walk", [[33.4, 8.6]], 0.6, -0.8], ["look", [38, 7, 2]], ["wait", 7], ["walk", [[38.2, 10.4]], 0.6, GAT_N0]] } : { sit: { x: 50.1, z: 27.85, h: 0.5, yaw: GAT_S0 }, do: [["touch", 1, [50.3, 0.87, 28.95], GAT_DOWN, 0.7, 0.5, "pinch"], ["look", [50.1, 0.85, 29]], ["wait", 6], ["rest", 1, 0.6], ["look", [44, 1.4, 33]], ["wait", 4]] }), // prettier-ignore
    meal: () => ({ at: [34.9, -25.6, 2.6], do: [["look", [29, 1, -29]], ["wait", 8], ["look", [33, 1.2, -28]], ["wait", 5], ["look", [25, 1.2, -29]], ["wait", 6]] }),
    eve: () => ({ at: "gallery.toll", do: [["touch", 1, [26.95, 2.1, 25.2], [-1, 0, 0], 0.8, 0.3, "palm", [0, 1, 0]], ["look", [26.6, 2.2, 25.2]], ["wait", 2], ["call", () => gatherBellHit(13, 0.25)], ["rest", 1, 0.8], ["wait", 7], ["look", [27, 4, 23.6]], ["wait", 5]] }), // prettier-ignore
    night: () => ({ sit: { x: 50.1, z: 27.85, h: 0.5, yaw: GAT_S0 }, do: [["touch", 1, [50.3, 0.87, 28.95], GAT_DOWN, 0.7, 0.5, "pinch"], ["wait", 9], ["rest", 1, 0.6], ["look", [49.99, 1.5, 24]], ["wait", 8], ["look", [50, 0.8, 29]], ["wait", 6]] }),
  },
  hadek: {
    work: () => ({ at: "quay.hadek", do: [["touch", 1, [15.95, 1.09, -4.05], GAT_DOWN, 0.7, 0.4, "pinch"], ["look", [15.95, 1, -4.05]], ["wait", 5], ["rest", 1, 0.6], ["walk", [[14.6, -2.6], [13.6, -2.7]], 0.8, 2.3], ["look", [13, 2.5, -2]], ["wait", 4], ["walk", [[16.1, -3.0]], 0.8, GAT_N0]] }), // prettier-ignore
    meal: () => GAT_EAT(1, 0),
    eve: () => ({ at: "hall.hadek", do: [["walk", [[46.1, 7.1], [49, 0], [46.1, -7.1]], 0.8, 0], ["look", [39, 8, 0]], ["wait", 4], ["walk", [[39, -10], [31.9, -7.1], [29, 0]], 0.8, 0], ["wait", 4], ["walk", [[31.9, 7.1], [39, 10]], 0.8, GAT_S0], ["wait", 5]] }),
    night: () => ({ at: [39, 10, 0], walk: true, do: [["walk", [[46.1, 7.1], [49, 0]], 0.62, 0], ["wait", 5], ["walk", [[46.1, -7.1], [47, -19.6]], 0.62, GAT_N0], ["wait", 7], ["walk", [[46.1, -7.1], [39, -10], [31.9, -7.1]], 0.62, 2.6], ["wait", 5], ["walk", [[29, 0], [31.9, 7.1], [39, 10]], 0.62, GAT_S0], ["wait", 6]] }), // prettier-ignore
  },
  oru: {
    work: () => ({ sit: { x: 22.2, z: -8.22, h: 0.5, yaw: 0 }, do: [["look", [39, 14, 0]], ["wait", 7], ["touch", 0, [22.35, 0.86, -7.92], GAT_DOWN, 0.8, 0.4, "palm"], ["wait", 2], ["rest", 0, 0.7], ["look", [30, 1.4, -4]], ["wait", 5]] }),
    meal: () => GAT_EAT(2, 1),
    eve: () => ({ at: [22.1, -10.2, Math.PI], do: [["touch", 1, [20.62, 1.36, -10.1], [-1, 0, 0], 0.9, 0.4, "pinch", [0, 1, 0]], ["look", [20.6, 1.4, -10.1]], ["wait", 2.5], ["call", p => sfx("gatscratch", p.pos, 0.5)], ["wait", 2], ["rest", 1, 0.8], ["wait", 6]] }),
    night: () => ({ at: "still.a", do: [["look", [63.4, 1.6, -28.4]], ["wait", 6], ["look", [66.6, 1.5, -29.6]], ["wait", 5]] }),
  },
  ammet: {
    work: () => ({ sit: { x: 61.6, z: -18.68, h: 0.45, yaw: GAT_N0 }, do: [["touch", 1, [61.8, 0.95, -19.86], GAT_DOWN, 0.6, 0.6, "pinch"], ["touch", 0, [61.4, 0.95, -19.86], GAT_DOWN, 0.6, 0.4, "palm"], ["look", [61.6, 0.95, -20]], ["wait", 7], ["rest", 1, 0.6], ["look", [62.8, 1.2, -20]], ["wait", 4]] }),
    meal: () => GAT_EAT(3, 2),
    eve: () => ({ sit: { x: 61.6, z: -18.68, h: 0.45, yaw: GAT_N0 }, do: [["look", [62, 1.85, -21]], ["wait", 12], ["look", [61.6, 0.95, -20]], ["wait", 6]] }),
    night: () => ({ at: "still.b", do: [["look", [60.9, 1.6, -28.7]], ["wait", 7], ["look", [62, 0.3, -29.4]], ["wait", 4]] }),
  },
  lisk: {
    work: () => ({ at: [35.6, -18.6, GAT_N0], do: [["touch", 0, [35.4, 0.98, -19.42], GAT_DOWN, 0.7, 0.4, "palm"], ["touch", 1, [35.9, 0.98, -19.42], GAT_DOWN, 0.7, 0.4, "palm"], ["look", [35.6, 0.9, -19.8]], ["wait", 5], ["rest", 0, 0.6], ["rest", 1, 0.6], ["walk", [[39.2, -18.6]], 0.7, GAT_N0], ["look", [40.4, 0.8, -19.6]], ["wait", 4], ["walk", [[35.6, -18.6]], 0.7, GAT_N0]] }), // prettier-ignore
    meal: () => GAT_EAT(6, 3),
    eve: () => ({ at: "hall.lisk", do: [["touch", 0, [28.8, 0.96, 19], GAT_DOWN, 0.8, 0.5, "palm"], ["look", [39, 22, 22]], ["wait", 12], ["look", [32, 2, 12]], ["wait", 6]] }),
    night: () => ({ sit: { x: 44.6, z: -28.0, h: 0.48, yaw: GAT_N0 }, sing: true, do: [["look", [44, 1.2, -33]], ["wait", 9], ["look", [47, 1, -32]], ["wait", 8]] }),
  },
  nell: {
    work: () => ({ at: "mess.stove", do: [["hold", 1, [-0.12, 0.3, 0.42], [0.2, -0.5, 0.8], [0, -1, 0], 0.8, 0.6], ["look", [21.6, 1.1, -31.8]], ["wait", 3], ["hold", 1, [0.1, 0.3, 0.4], [-0.2, -0.5, 0.8], [0, -1, 0], 1.2, 0.6], ["wait", 2], ["rest", 1, 0.7], ["walk", [[23.0, -28.6]], 0.8, Math.PI], ["touch", 0, [21.5, 1.0, -28.4], GAT_DOWN, 0.7, 0.3, "palm"], ["wait", 4], ["rest", 0, 0.5], ["walk", [[23.3, -31.5]], 0.8, Math.PI]] }), // prettier-ignore
    meal: () => ({ at: [22.7, -28.2, 0], do: [["look", [29, 1.2, -29]], ["wait", 6], ["look", [33, 1.2, -28]], ["wait", 5]] }),
    eve: () => ({ at: "mess.stove", do: [["look", [21.6, 1.0, -31.8]], ["wait", 5], ["look", [25, 1, -29]], ["wait", 5]] }),
    night: () => ({ bed: 6 }),
  },
  quill: {
    work: () => (GATHER.hour < 12 ? { at: "lines.quill", do: [["touch", 1, [57.14, 1.55, 17.3], [-1, 0, 0], 0.7, 0.4, "pinch", [0, 1, 0]], ["look", [57.1, 1.6, 17.3]], ["wait", 4], ["rest", 1, 0.6], ["wait", 3]] } : { at: [44.6, 32.1, GAT_S0], do: [["touch", 1, [44.7, 1.4, 33.76], [0, 0, 1], 0.8, 0.4, "pinch", [0, 1, 0]], ["look", [44.7, 1.4, 33.8]], ["wait", 4], ["rest", 1, 0.6], ["walk", [[38.8, 32.1]], 0.7, GAT_S0], ["look", [38.8, 1.5, 33.8]], ["wait", 5], ["walk", [[44.6, 32.1]], 0.7, GAT_S0]] }), // prettier-ignore
    meal: () => GAT_EAT(7, 4),
    eve: () => ({ at: [33, 27.4, GAT_S0], do: [["touch", 1, [33, 0.86, 28.2], GAT_DOWN, 0.7, 0.4, "pinch"], ["look", [33, 0.8, 28.4]], ["wait", 6], ["rest", 1, 0.6], ["wait", 3]] }),
    night: () => ({ bed: 7 }),
  },
  jory: {
    work: () => ({ at: [18.4, 1.6, 0], walk: true, do: [["walk", [[22.4, 0.6], [29, 0.2], [31.9, 7.1], [32.4, 9.2]], 0.62, 1.2], ["look", [33.9, 0.7, 11.1]], ["wait", 5], ["walk", [[31.9, 7.1], [29, 0.2], [22.4, 0.6], [16, 1.2], [8.4, 2.4]], 0.62, 2.4], ["look", [7, 1, 3.6]], ["wait", 6], ["walk", [[16, 1.2]], 0.62, 0]] }), // prettier-ignore
    meal: () => GAT_EAT(4, 5),
    eve: () => ({ sit: { x: 48.6, z: -28.0, h: 0.48, yaw: GAT_N0 }, do: [["touch", 0, [48.5, 0.62, -28.5], GAT_DOWN, 0.8, 0.5, "palm"], ["wait", 6], ["rest", 0, 0.6], ["wait", 5]] }),
    night: () => ({ bed: 4 }),
  },
  bett: {
    work: () => ({ at: "quay.bett", do: [["look", [5.4, 0.6, -3.6]], ["wait", 6], ["walk", [[4.8, -2.2]], 0.7, GAT_N0], ["look", [5.2, 0.5, -3.4]], ["wait", 6], ["walk", [[2.2, 1.6]], 0.7, 0], ["wait", 3]] }),
    meal: () => GAT_EAT(5, 6),
    eve: () => ({ at: "quay.bett", do: [["look", [13, 2.5, -2]], ["wait", 8], ["look", null], ["wait", 6]] }),
    night: () => ({ gone: true }),
  },
  sethe: {
    work: () => ({ at: [49.6, -11.4, 2.4], do: [["look", [39, 10, 0]], ["wait", 6], ["walk", [[45, -10.8]], 0.9, -2], ["look", [42, 0.7, -19.6]], ["wait", 5], ["walk", [[49.6, -11.4]], 0.9, 2.4]] }),
    meal: () => GAT_EAT(8, 7),
    eve: () => ({ at: [24.4, -13.4, 0], do: [["look", [39, 16, 0]], ["wait", 9], ["look", [22, 5.4, -10]], ["wait", 6]] }),
    night: () => ({ bed: 8 }),
  },
};
const gatherHere = id => id !== "sethe" || (typeof folkSetheHere === "function" && folkSetheHere());
const gatherDay = id => (GATHER.folk[id] ? GATHER.folk[id].duty : null);
const gatherSpotOf = d => (d.sit ? null : typeof d.at === "string" ? GAT_AT[d.at] : d.at);
// give somebody what belongs to this hour. now: they are there at once; else they walk (when anybody could see it)
function gatherSet(id, now) {
  const p = gatherWho(id), F = (GATHER.folk[id] ||= {}); // prettier-ignore
  if (!p || F.mine) return;
  const d = GAT_DAY[id][GATHER.phase](), L = gatherL(), bed = d.bed || 0; // prettier-ignore
  F.duty = d;
  F.phase = GATHER.phase;
  if (F.bed) (L.sleep[F.bed - 1].hidden = true), (F.bed = 0);
  const away = d.gone || bed || !gatherHere(id);
  delete SCENES.actors[id];
  if (away) {
    if (p.sitting) personStand(p);
    p.hidden = true;
    if (bed) ((L.sleep[bed - 1].hidden = false), (F.bed = bed));
    return;
  }
  const s = d.sit ? seatFront(p, d.sit) : null, at = s ? [s[0], s[2], d.sit.yaw] : gatherSpotOf(d); // prettier-ignore
  if (p.hidden) ((p.hidden = false), (now = true));
  for (let i = 0; i < 2; i++) armRest(p, i, 0.4);
  p.look_ = null;
  if (now) {
    p.sitting = false;
    p.sit = 0;
    personPlace(p, at[0], at[1], at[2] ?? 0);
    if (d.sit) personSeated(p, d.sit);
    return actorRun(id, d.do || [["wait", 5]], true);
  }
  const way = gatherPath(p.x, p.z, at[0], at[1]);
  actorRun(id, [["stand"], ["walk", way, id === "jory" ? 0.72 : 1.0, at[2] ?? null], ...(d.sit ? [["sit", d.sit]] : [])], false, () => actorRun(id, d.do || [["wait", 5]], true));
}
// you want somebody for yourself (a scene); gatherBack gives them back to their day
const gatherTake = id => { const p = gatherWho(id), F = (GATHER.folk[id] ||= {}); F.mine = true; delete SCENES.actors[id]; if (p) { if (p.hidden) p.hidden = false; if (F.bed) ((gatherL().sleep[F.bed - 1].hidden = true), (F.bed = 0)); } return p; }; // prettier-ignore
const gatherBack = (id, now) => { const F = (GATHER.folk[id] ||= {}); if (!F.mine && !now && F.duty && F.phase === GATHER.phase && SCENES.actors[id]) return; F.mine = false; gatherSet(id, now); }; // (who is at it already stays at it)
// a person of mine goes somewhere by the doors
const gatherWalk = (p, x, z, yaw = null, pace = 1.05) => (p.sitting && personStand(p), personWalk(p, gatherPath(p.x, p.z, x, z), pace, yaw));

// ---------- the hour ----------
function gatherHour(h, now = true) {
  const G = GATHER;
  G.hour = ((h % 24) + 24) % 24;
  const ph = gatherPhase(G.hour), was = G.phase; // prettier-ignore
  G.phase = ph;
  G.night = ph === "night";
  if (!gatherIn()) return;
  if (now) gatherLamps(1e3);
  const L = gatherL();
  const wind = fact("lung.folk") === "out";
  L.nineteen.hidden = !wind;
  L.nineteenLie.hidden = !(wind && G.night);
  L.bowls.forEach((m, i) => (m.hidden = G.empty ? true : ph !== "meal" && i % 3 !== 0));
  if ((ph !== was || now) && gatherOwn()) for (const id in GAT_DAY) gatherSet(id, now);
}
// how bright each group of lamps is at this hour
const GAT_LAMPS = { hung: [1, 0.72, 0.14], floods: [1, 0.8, 0.07], high: [0.75, 0.9, 0.8], shaft: [0.85, 0.9, 1], star: [0.9, 1, 1], core: [1, 0.5, 0.12], bellow: [1, 0.8, 0.35], mess: [1, 1, 0.12], fire: [1, 1, 0.5], rack: [0.7, 1, 0.05], rackn: [0.6, 0.9, 1.4], moon: [0.12, 0.25, 1], gal: [1, 0.9, 0.12], desk: [1, 1, 0.9], frost: [0.8, 0.9, 1], quay: [1, 0.8, 0.3], ammet: [1, 0.9, 0.3] }; // prettier-ignore
function gatherLamps(dt) {
  const L = gatherL(), G = GATHER, i = G.phase === "night" ? 2 : G.phase === "work" ? 0 : 1, k = G.lamps || (G.lamps = {}), all = { hung: L.hung, floods: L.floods, high: L.high, shaft: [L.shaft], star: [L.star], core: L.core, bellow: [L.bellow], mess: L.m, fire: [L.fire], rack: L.r, rackn: L.rn, moon: L.moon, gal: L.g.slice(1), desk: [L.g[0]], frost: L.frost, quay: [L.q1, L.q2, L.q3], ammet: L.am }; // prettier-ignore
  for (const n in all) {
    const to = GAT_LAMPS[n][i] * (G.dim ?? 1) * (G.flare && n === "floods" ? 0.35 : 1), was = k[n] ?? to; // prettier-ignore
    const more = n === "rack" && fact("gather.price") === "food" ? 1.4 : 1; // (the second lamp you asked for)
    k[n] = was + clamp(to - was, -dt * 0.35, dt * 0.35);
    for (const l of all[n]) if (l) l.on = k[n] * more;
  }
  if (!G.hang) L.setlamp.on = G.small || 0;
  if (G.flare) for (const l of L.core) l.on = Math.max(l.on, 1.2);
  if (G.lit > 0) for (const l of L.core) l.on = Math.max(l.on, G.lit * 1);
}

// ---------- the Whole ----------
const wholeNow = () => fact("gather.whole") || 0;
const GAT_HALF = 0.72; // (where the first window of the list goes, beside the second)
// how each part goes in: its middle (the pane: its top) at y, r from her middle; where it lies first (a0) and hangs; pin: the end of the bar, home; low: how high it hangs while you walk with it
const GAT_PIECE = {
  1: { of: "valve", y: 12.4, r: 5.55, a0: 2.0, hang: 2.0, rest: 2.65, low: 3.2, pin: [37.05, 12.4, 6.7], under: 1.9, wide: 1.8 },
  2: { of: "pane", y: 20.5, r: 5.3, a0: 1.0, hang: 0.4, rest: 3.05, low: 3.5, pin: [37.36, 19.35, 6.7], under: 2.3, wide: 1.7 },
  3: { of: "lens", y: 30.95, r: 0, a0: 0.35, hang: 2.0, rest: 2.3, low: 2.9, pin: [37.38, 30.95, 0.42], under: 1.65, wide: 1.6 },
  half: { of: "half", y: 19.6, r: 5.2, a0: -0.5, a1: GAT_HALF, hang: 0.4, rest: 3.0, low: 3.4, under: 2.3, wide: 1.7 },
}; // prettier-ignore
// how she stands there at stage n. skin: so much of her plate is on already (they worked while you were away; only the great part is missing)
function wholeShow(n, skin = n) {
  const L = PLACE.L;
  if (!gatherIn() || !L || !L.pieces || !L.crane) return;
  const C = L.crane, half = n >= 1 && n < 4 && !!fact("gather.half"), Q = GAT_PIECE[Math.min(n, 3)]; // prettier-ignore
  L.pieces.forEach((m, i) => (m.hidden = i > skin));
  ((L.valve.hidden = n < 1), (L.pane.hidden = n < 2), (L.lens.hidden = n < 3), (L.half.hidden = !half), (L.sheet.hidden = true), (L.pin.hidden = n < 1 || n > 3));
  C.put(L.valve, GAT_X, 12.4, 5.55, 0), C.put(L.pane, GAT_X, 20.5, 5.3, 0), C.put(L.lens, GAT_X, 30.95, 0, 0);
  if (half) C.put(L.half, GAT_X + Math.cos(GAT_HALF) * 5.2, 19.6, Math.sin(GAT_HALF) * 5.2, GAT_HALF - Math.PI / 2);
  if (Q) (C.put(L.pin, ...Q.pin, 0), vset(L.setlamp.at, GAT_X - 0.6, Q.y - (n === 2 ? 1.2 : 0), Q.r + 2.2));
  GATHER.small = n >= 1 && n <= 3 ? 0.3 : 0;
  L.lit.hidden = !(GATHER.lit > 0);
  L.gate.hidden = n >= 4;
  L.gate.hard = null;
  L.inside.forEach(l => (l.on = n >= 4 ? 1 : 0.15));
  GATHER.stops && GATHER.stops(n < 4);
}
// event: you are there and have a hand in it; `then` when it is over
function wholeStage(n, event, then) {
  const was = wholeNow();
  if (gatherIn() && event && n > was && n < 4) return wholeHang(n, then);
  factSet("gather.whole", n);
  wholeShow(n);
  if (then) then();
}
// her own light, 0..1: her windows, and what comes out of her seams
function wholeLit(k) {
  GATHER.lit = k;
  if (!gatherIn()) return;
  gatherL().lit.hidden = !(k > 0.02);
}

// ---------- her pieces: you bring them in ----------
// GATHER.hang while it lasts. ph: "line" it lies there, its guide line waits for a hand · "carry" you walk, and it comes along overhead · "board" the cradle ·
// "ride" up with it, as long as you hold the lever · "push" · "pin" · "look" it is in, her lamps come on · "down" · "horn", "winch", "brake" (the half: from the floor) · "alone" nobody does it, so they do it
const GAT_CAGE = [36.15, 7.45];
const gatherActOff = () => STAGE.act && STAGE.act.gather && (STAGE.act.tick && STAGE.act.tick(0, false), stageActStop());
const gatherAct = o => (!STAGE.act || STAGE.act.gather) && !TALK.on && stageAct({ gather: true, ...o });
const gatherActIs = id => !!STAGE.act && STAGE.act.gather === id;
function wholeHang(n, then, half) {
  const L = gatherL(), G = GATHER, C = L.crane, Q = GAT_PIECE[half ? "half" : n], H = (G.hang = { n, half: !!half, Q, m: L[Q.of], then, ph: "", t: 0, idle: 0, said: {}, at: [0, 0, 0], a: Q.a0, y: Q.rest, r: 12.2, q: 0, push: 0, cage: 0, cz: GAT_CAGE[1], pin: 0, sway: 0, w: 0 }); // prettier-ignore
  wholeShow(half ? 1 : n - 1, half ? 1 : n);
  L.pin.hidden = true;
  H.m.hidden = false;
  L.setlamp.on = 0;
  C.load = null;
  G.crane.to = null;
  gatherHangPut();
  gatherHangTo(half ? "horn" : "line");
  if (half) (gatherSay("hadek", "Her first window. Everybody back. Nine, you're on the winch.", 3.4), hudLine("The winch, by the third stand: the horn first"));
  else (gatherSay("hadek", { 1: "That's the line on it, there. Take it, Nine. She turns if nobody holds her.", 2: "The line, Nine. It's you or the wind from the vents.", 3: "Slowly with this one. Take the line. Nobody talks." }[n], 3.6), hudLine("Take the guide line"));
}
function gatherHangTo(ph) {
  const H = GATHER.hang;
  gatherActOff();
  Object.assign(H, { ph, t: 0, idle: 0 });
}
// where the part hangs now
function gatherHangPut() {
  const G = GATHER, H = G.hang, L = gatherL(), C = L.crane, Q = H.Q, sway = H.sway * Math.sin(time * 1.7), a = H.a + sway * 0.03; // prettier-ignore
  let x = GAT_X + Math.cos(a) * H.r, y = H.y, z = Math.sin(a) * H.r; // prettier-ignore
  const own = Q.of === "lens" && H.q > 0; // (the last way up the lens goes on two lines of its own: the crane's arm is in the way)
  if (own) {
    const q = H.q, u = smooth(clamp(q / 0.15, 0, 1)), v = smooth(clamp((q - 0.12) / 0.5, 0, 1)), w = smooth(clamp((q - 0.6) / 0.4, 0, 1)); // prettier-ignore
    (x = GAT_X), (y = lerp(27.6, Q.y, v)), (z = lerp(lerp(5.4, 4.4, u), 0, w));
    C.set(Math.PI / 2, lerp(29.9, 29, u), 5.4 + 4 * u);
  } else C.set(a, y + Q.hang + 0.4, H.r);
  vset(H.at, x, y, z);
  C.put(H.m, x, y, z, a - Math.PI / 2 + sway * 0.12);
  L.cageline.hidden = L.cage.hidden;
  C.put(L.cage, GAT_CAGE[0], H.cage, H.cz, 0);
  C.put(L.cageline, GAT_CAGE[0], 35.9, H.cz, 0, 35.9 - H.cage - 2.2);
}
// the cradle's walls (taller than what you see: nobody goes over the side), its south side shut as soon as it is off the floor
function gatherCageWalls(shut) {
  const m = gatherL().cage;
  if (m.hard && m.hard.gather === shut) return;
  const h = moverHard(m), wall = (...o) => h.push({ o: new Float64Array(o), s: new Float64Array(6) }); // prettier-ignore
  wall(-0.76, 0, -0.71, 0.76, 2.2, -0.65), wall(-0.76, 0, -0.71, -0.7, 2.2, 0.71), wall(0.7, 0, -0.71, 0.76, 2.2, 0.71);
  if (shut) wall(-0.76, 0, 0.65, 0.76, 2.2, 0.71);
  h.gather = shut;
}
const gatherCaged = () => Math.abs(BODY.x - GAT_CAGE[0]) < 0.72 && Math.abs(BODY.z - (GATHER.hang ? GATHER.hang.cz : GAT_CAGE[1])) < 0.7;
// the guide line: from its corner to a hand, hanging through a little. to: null puts it away
const GATB = [0, 0, 0], GATQ = [0, 0, 0], GATP = [0, 0, 0], GATM = [0, 0, 0]; // prettier-ignore
function gatherRope(from, to) {
  const R = gatherL().rope;
  R[0].hidden = R[1].hidden = !to;
  if (!to) return;
  const l = len3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  vset(GATM, (from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - Math.min(0.5, 0.06 * l), (from[2] + to[2]) / 2);
  for (let i = 0; i < 2; i++) {
    const p = i ? GATM : from, q = i ? to : GATM, M = R[i].mat, x = q[0] - p[0], y = q[1] - p[1], z = q[2] - p[2], h = len2(x, z) || 1e-6, d = len3(x, y, z) || 1e-6, a = h < 1e-4 ? 1 : z / h, b = h < 1e-4 ? 0 : -x / h; // prettier-ignore
    // (its own y along the line; the other two square to it)
    M[0] = a, M[1] = 0, M[2] = b, M[4] = x, M[5] = y, M[6] = z, M[8] = (0 * z - b * y) / d, M[9] = (b * x - a * z) / d, M[10] = (a * y) / d; // prettier-ignore
    for (let k = 0; k < 3; k++) M[12 + k] = R[i].at[k] = p[k];
  }
}
// in front of your chest, where the line lies in your fist
const gatherFist = (side = 1) => vset(GATQ, BODY.x + Math.cos(BODY.yaw) * 0.42 - Math.sin(BODY.yaw) * 0.14 * side, BODY.y + 1.12, BODY.z + Math.sin(BODY.yaw) * 0.42 + Math.cos(BODY.yaw) * 0.14 * side);
// a point straight before your eyes: what you hold, you hold wherever you look
const gatherAhead = () => vset(GATP, USE_CAM.eye[0] + Math.cos(USE_CAM.yaw) * Math.cos(USE_CAM.pitch), USE_CAM.eye[1] + Math.sin(USE_CAM.pitch), USE_CAM.eye[2] + Math.sin(USE_CAM.yaw) * Math.cos(USE_CAM.pitch));
function gatherHandLine(on) {
  const G = GATHER;
  if (!!G.fist === on) return;
  G.fist = on;
  on ? handTouch(1, { at: () => gatherFist(1), n: [0, 0, 1], along: [0, 1, 0], form: "grip" }, 0.3) : handFree(1);
}
// one hand on a thing that may move
function gatherHandOn(at, n = [0, 0, 1], form = "flat", s = 1) {
  const G = GATHER;
  if (G.handOn === at) return;
  G.handOn = at;
  at ? handTouch(s, { at, n, form, ...(form === "grip" ? { along: [1, 0, 0] } : {}) }, 0.3) : (handFree(1), handFree(-1));
}
// sparks: thirty small ones of the yard's own (the fights' are not in this place)
let gatBit = 0;
function gatherSpark(p, d, n) {
  const B = gatherL().bits;
  for (let i = 0; i < n; i++) { const b = B[(gatBit = (gatBit + 1) % B.length)], r = Math.random; vset(b.at, p[0], p[1], p[2]), vset(b.v, d[0] * 1.6 + (r() - 0.5) * 3.4, d[1] * 1.6 + r() * 2.4, d[2] * 1.6 + (r() - 0.5) * 3.4), (b.t = 0.5 + 0.9 * r()), (b.hidden = false); } // prettier-ignore
}
function gatherBits(dt) {
  for (const b of gatherL().bits) {
    if (b.hidden) continue;
    b.v[1] -= 9 * dt;
    for (let i = 0; i < 3; i++) b.at[i] += b.v[i] * dt;
    if (b.at[1] < 0.02 && b.v[1] < 0) ((b.at[1] = 0.02), (b.v[1] *= -0.35), (b.v[0] *= 0.6), (b.v[2] *= 0.6));
    if ((b.t -= dt) <= 0) b.hidden = true;
  }
}
const gatherShout = (key, id, words, secs) => { const H = GATHER.hang || GATHER.look; if (!H || H.said[key]) return; H.said[key] = true; id === "toll" && BODY.y > 6 ? gatherToll(words, secs) : gatherSay(id, words, secs); }; // prettier-ignore
// the way it takes when nobody has a hand on it, or only one on a winch: up, round, in. True when it is home. The lens needs more
function gatherHaul(dt, k = 1) {
  const H = GATHER.hang, Q = H.Q, a1 = Q.a1 ?? Math.PI / 2, top = Q.of === "lens" ? 27.6 : Q.y, to = (v, w, s) => v + clamp(w - v, -s * dt * k, s * dt * k); // prettier-ignore
  if (H.q > 0 || (Q.of === "lens" && H.r <= 5.41 && H.y > 27.5)) return ((H.q = Math.min(1, H.q + (dt * k) / 7)), H.q >= 1);
  if (H.y < top - 0.02 || Math.abs(H.a - a1) > 0.01) {
    H.r = to(H.r, 10, 0.8);
    H.y = to(H.y, top, 2.1);
    if (H.y > 7) H.a = to(H.a, a1, 0.16);
  } else H.r = to(H.r, Math.max(Q.r, Q.of === "lens" ? 5.4 : 0), 1.3);
  return Q.of !== "lens" && H.r <= Q.r + 0.005;
}
// it is in
function gatherIsIn(hand) {
  const G = GATHER, H = G.hang, L = gatherL(), n = H.n; // prettier-ignore
  gatherRope([0, 0, 0], null), gatherHandLine(false);
  if (H.half) (factSet("gather.half"), wholeShow(1), vset(L.setlamp.at, 44.8, 18.8, 5.2));
  else (factSet("gather.whole", n), wholeShow(n));
  if (hand) factSet("gather.pinned", n);
  L.crane.load = null;
  const y = H.half ? 18.4 : H.Q.y;
  (sfx("gatseat", [GAT_X, y, 6], 1), stageShake(hand ? 0.35 : 0.2, 1.2), gatherSpark([H.at[0], y, H.at[2] + 0.4], [0, 0, 1], 12), scoreHit("reveal"), score("wonder", 1));
  Object.assign(H, { flare: 0, hand });
  gatherHangTo("look");
  hudLine("");
}
// what she shows for it: the lamps behind the plate you closed come on, window after window, and go out again: nothing feeds them yet
function gatherFlare(dt) {
  const G = GATHER, H = G.hang, L = gatherL(), t = (H.flare += dt), g = L.glow[H.half ? 1 : H.n]; // prettier-ignore
  const on = t < 0.5 ? 0 : t < 1.6 ? +(hash(Math.floor(t * 14)) > 0.45) : t < 17 ? 1 : t < 18.4 ? +(hash(Math.floor(t * 12)) > 0.5) : 0; // prettier-ignore
  if (on !== H.on) ((H.on = on), t < 2 && sfx("spark", H.at, 0.4), on && t < 2 && sfx("lightsOn", H.at, 0.5));
  g.hidden = !on;
  L.setlamp.on = on ? 1.1 : G.small;
  G.flare = on;
}
function gatherHangTick(dt) {
  const G = GATHER, H = G.hang, L = gatherL(), Q = H.Q; // prettier-ignore
  H.t += dt;
  H.idle += dt;
  const caged = gatherCaged() && Math.abs(BODY.y - H.cage) < 0.6, up = H.cage > 0.05, yf = Q.pin ? Q.pin[1] - 1.2 : 0, near = len2(BODY.x - H.at[0], BODY.z - H.at[2]); // prettier-ignore
  const tail = () => vset(GATP, H.at[0] + Math.cos(H.a) * 0.15, H.at[1] - Q.under + 0.1, H.at[2] + Math.sin(H.a) * 0.15); // (the corner the line is tied to)
  H.sway += ((H.ph === "alone" || H.ph === "line" ? 0.5 : G.fist ? 0.25 : 0.7) * (H.y > Q.rest + 0.2 ? 1 : 0) * (H.r < 9 ? clamp((H.r - Q.r) / 4, 0, 1) : 1) - H.sway) * Math.min(1, dt * 1.5);
  const alone = (id, words) => (gatherShout("alone", id, words, 3), gatherHandLine(false), gatherHangTo("alone"), hudLine(""));
  gatherCageWalls(up || (H.ph === "look" && caged && H.cage > 0.05));
  if (H.ph === "line") {
    // it waits: the end of the line hangs at the height of a hand
    const e = [GAT_X + Math.cos(H.a) * 13.7, 1.15, Math.sin(H.a) * 13.7];
    gatherRope(tail(), e);
    if (!gatherActIs("line")) gatherAct({ gather: "line", say: "Take the guide line", at: e, near: 2.3, secs: 0, done: k => k && (gatherHandLine(true), sfx("gatwinch", H.at, 0.8), gatherHangTo("carry"), hudLine("Walk ahead of it, round to her south side"), gatherShout("clear", "jory", "Stand clear! Over your heads!", 2.2)) }); // prettier-ignore
    if (H.t > 9) gatherShout("call", "hadek", "The rope, Nine. It doesn't come to you.", 2.6);
    if (H.t > 20 || near > 26) alone("hadek", "Then I'll do it. Quill! The line!");
  } else if (H.ph === "carry") {
    H.y += clamp(Q.low - H.y, -dt, dt * 0.7);
    const me = Math.atan2(BODY.z, BODY.x - GAT_X), a1 = Math.PI / 2, dir = Math.sign(a1 - H.a) || 1, lead = turnTo(H.a, me) * dir, da = clamp((lead + 0.03) * 1.1, 0, 0.17) * (H.y > Q.low - 0.25 ? 1 : 0); // prettier-ignore
    H.w += (da - H.w) * Math.min(1, dt * 2);
    if (H.w > 0.02) H.idle = 0;
    H.a = dir > 0 ? Math.min(a1, H.a + H.w * dt) : Math.max(a1, H.a - H.w * dt);
    H.r += (10.6 - H.r) * Math.min(1, dt * 0.25);
    gatherRope(tail(), gatherFist(1));
    if (H.idle > 6) gatherShout("walk", "hadek", "Walk. It follows you. The other way, round to the south.", 3);
    if (near > 7.5) return (gatherHandLine(false), gatherShout("lost", "hadek", "Line's loose! Head!", 2), gatherHangTo("line"));
    if (H.idle > 15) return alone("hadek", "Give it here. I've got it.");
    if (Math.abs(H.a - a1) < 0.012) (gatherHandLine(false), sfx("gatseat", H.at, 0.35), gatherHangTo("board"), hudLine("Into the cradle"), gatherShout("nine", "toll", "Nine. Inside the line, please. You go up with her.", 3.4)); // prettier-ignore
  } else if (H.ph === "board") {
    gatherRope([0, 0, 0], null);
    if (caged && BODY.z < GAT_CAGE[1] + 0.42) (gatherHangTo("ride"), hudLine("Hold the lever: up"), gatherShout("up", "hadek", "Up is up. Let go and it stops. Don't lean.", 3));
    else if (H.t > 9) gatherShout("board", "hadek", "The cradle. That thing with the ropes. It has held me.", 3);
    if (H.t > 22) alone("toll", "No? Then let her go up by herself.");
  } else if (H.ph === "ride") {
    const top = H.n === 3 ? 26.4 : yf, k = H.cage / top; // prettier-ignore
    if (!gatherActIs("ride")) gatherAct({ gather: "ride", say: "Up", secs: 1e5, tick: (k, on) => (H.go = on) });
    if (!caged && !up && H.t > 3) return gatherHangTo("board");
    if (H.go || H.idle > 11) ((H.v = Math.min(1.75, (H.v || 0) + dt * 1.6)), H.go && (H.idle = 0));
    else H.v = Math.max(0, (H.v || 0) - dt * 4);
    if (H.idle > 11) gatherShout("wind", "hadek", "I'm winding you up. Keep your hands in.", 2.6);
    const v = H.v * clamp((top - H.cage) * 1.2 + 0.1, 0.1, 1);
    H.cage = Math.min(top, H.cage + v * dt);
    H.y = lerp(Q.low, H.n === 3 ? 27.6 : Q.y, H.cage / top);
    H.r += (10 - H.r) * Math.min(1, dt);
    gatherHandOn(H.go && len2(BODY.x - 35.57, BODY.z - H.cz + 0.5) < 1.0 ? (H.lever ||= () => vset(H.lv || (H.lv = [0, 0, 0]), 35.57, H.cage + 1.26, H.cz - 0.5)) : null, [0, 0, 1], "grip", -1);
    if (v > 0.2 && (H.rat = (H.rat || 0) - dt) < 0) ((H.rat = 3), sfx("gatwinch", [36, H.cage + 3, 7], 0.5));
    // half way a link jumps on the drum above you: she drops as far as an arm is long, and you with her
    if (k > 0.52 && !H.said.slip) {
      H.said.slip = true;
      ((H.cage -= 0.35), (H.v = 0), stageShake(0.7, 0.9), sfx("gatseat", [36, H.cage + 5, 7], 0.9), sfx("spark", [36, H.cage + 2.3, 7], 0.7));
      for (const x of [35.43, 36.87]) gatherSpark([x, H.cage + 2.3, H.cz], [0, 1, 0], 9);
      H.sway = 1.6;
      worldAfter(0.9, () => GATHER.hang === H && gatherShout("slip", "jory", "It does that! It does that!", 2));
      worldAfter(3, () => GATHER.hang === H && gatherShout("slip2", "toll", "Don't look at your feet. Look at her.", 2.8));
    }
    if (H.cage >= top - 0.01) (gatherHandOn(null), gatherHangTo("push"), hudLine(""), gatherShout("in", "hadek", H.n === 3 ? "Off the crane! She's on her own lines now! Bring her over!" : "Swing her in! She weighs nothing, up there!", 3)); // prettier-ignore
  } else if (H.ph === "push") {
    const lens = H.n === 3, r1 = lens ? 5.4 : Q.r + 1.5; // prettier-ignore
    if (H.r > r1 + 0.01) return void ((H.r = Math.max(r1, H.r - dt * 1.5)), (H.idle = 0));
    const edge = (H.edge ||= () => vset(H.ev || (H.ev = [0, 0, 0]), H.at[0] - Q.wide, H.at[1] - (H.n === 2 ? 1.15 : 0), H.at[2] + 0.12)); // prettier-ignore
    if (!gatherActIs("push")) gatherAct({ gather: "push", say: lens ? "Bring her over" : "Push her in", at: edge, near: 3.4, secs: 1e5, tick: (k, on) => (H.go = on) });
    if (H.go) H.idle = 0;
    H.push = Math.min(1, H.push + (H.go ? dt / (lens ? 7 : 2.6) : H.idle > 11 ? dt / 9 : 0));
    if (lens) {
      H.q = Math.max(0.001, H.push);
      const was = [H.cage, H.cz];
      H.cage = lerp(26.4, yf, smooth(clamp((H.push - 0.12) / 0.5, 0, 1)));
      H.cz = lerp(GAT_CAGE[1], 1.3, smooth(H.push));
      if (caged) ((BODY.z += H.cz - was[1]), BODY.fine && (BODY.fine[2] += H.cz - was[1]));
    } else H.r = lerp(r1, Q.r, smooth(H.push));
    gatherHandOn(H.go && (lens ? H.push > 0.75 : true) ? edge : null, [-1, 0, 0], "flat");
    if (H.push >= 1) (gatherHandOn(null), (L.pin.hidden = false), sfx("rattle", H.at, 0.6), gatherHangTo("pin"), gatherShout("pin", "toll", "Now the pin. Your hand, Nine. I want it to have been a hand.", 3.6));
  } else if (H.ph === "pin") {
    const P = Q.pin, grip = (H.grip ||= () => vset(H.gv || (H.gv = [0, 0, 0]), P[0], P[1], P[2] + 0.42 * (1 - H.pin))); // prettier-ignore
    if (!gatherActIs("pin")) gatherAct({ gather: "pin", say: "Drive the pin home", at: grip, near: 3.2, secs: 1e5, tick: (k, on) => (H.go = on) });
    if (H.go) H.idle = 0;
    const was = Math.floor(H.pin * 3);
    H.pin = Math.min(1, H.pin + (H.go || H.idle > 11 ? dt / 1.5 : 0));
    if (Math.floor(H.pin * 3) > was) sfx("gatplate", P, 0.8);
    L.crane.put(L.pin, P[0], P[1], P[2] + 0.42 * (1 - smooth(H.pin)), 0);
    gatherHandOn(H.go ? grip : null, [0, 0, 1], "flat");
    if (H.pin >= 1) (gatherHandOn(null), gatherIsIn(H.idle < 11));
  } else if (H.ph === "horn") {
    if (!gatherActIs("horn")) gatherAct({ gather: "horn", say: "Sound the horn", at: [49.33, 1.4, 12.32], near: 2.4, secs: 0, done: k => k && gatherHorn() });
    if (H.t > 10) gatherShout("horn", "hadek", "The horn, Nine. Then they know to look up.", 2.8);
    if (H.t > 21 || near > 28) alone("hadek", "Quill! Take the winch!");
  } else if (H.ph === "winch" || H.ph === "brake") {
    const grip = (H.grip ||= () => vset(H.gv || (H.gv = [0, 0, 0]), 50.4, 0.86 + 0.0, 12.9)); // prettier-ignore
    if (H.ph === "winch") {
      if (!gatherActIs("winch")) gatherAct({ gather: "winch", say: "Wind her up", secs: 1e5, tick: (k, on) => (H.go = on && len2(BODY.x - 49.8, BODY.z - 12.6) < 2) });
      const v = (H.v = (H.v || 0) + ((H.go ? 1 : 0) - (H.v || 0)) * Math.min(1, dt * 3)); // prettier-ignore
      if (H.go) H.idle = 0;
      H.wind = (H.wind || 0) + v * dt * 5;
      if (v > 0.3 && (H.rat = (H.rat || 0) - dt) < 0) ((H.rat = 3.2), sfx("gatwinch", [49.8, 1, 12.6], 0.7));
      if (gatherHaul(dt, v * 1.15)) return (gatherHandOn(null), gatherIsIn(true));
      if (H.y > 13 && !H.said.drop) ((H.said.drop = true), (H.fall = 0), sfx("spark", [49.8, 0.8, 12.6], 0.9), gatherSpark([49.8, 0.95, 12.6], [0, 1, 0], 14), stageShake(0.4, 0.8), gatherHangTo("brake"), gatherShout("brake", "hadek", "Brake! Hold it! Hold it!", 2)); // prettier-ignore
    } else {
      // the pawl is out: the drum runs, and she comes down over their heads until you hold it
      if (!gatherActIs("brake")) gatherAct({ gather: "brake", say: "Hold it", secs: 1e5, tick: (k, on) => (H.go = on && len2(BODY.x - 49.8, BODY.z - 12.6) < 2) });
      H.fall += ((H.go && H.t > 0.35 ? 0 : 4.4) - H.fall) * Math.min(1, dt * (H.go ? 2.6 : 4));
      H.y = Math.max(5, H.y - H.fall * dt);
      H.wind = (H.wind || 0) - H.fall * dt * 4;
      if ((H.rat = (H.rat || 0) - dt) < 0) ((H.rat = 0.16), gatherSpark([49.8, 0.95, 12.6], [0, 1, 0], 3));
      if (H.t > 0.6 && H.go && H.fall < 0.15) (gatherShout("held", "jory", "...It stopped. It stopped over me.", 2.6), gatherHangTo("winch"));
      else if (H.t > 3.2 && !H.go) (stageShake(0.6, 1), sfx("gatseat", H.at, 1), alone("hadek", "I've got it! I've got the brake. Leave it, Nine."));
    }
    L.crane.put(L.crank, 50.27, 0.86, 12.6, 0);
    const c = Math.cos(H.wind || 0), s = Math.sin(H.wind || 0), M = L.crank.mat; // prettier-ignore
    M[0] = c, M[1] = s, M[4] = -s, M[5] = c; // prettier-ignore
    grip && vset(H.gv || (H.gv = [0, 0, 0]), 50.27 + c * 0.12, 0.86 + s * 0.12, 12.9);
    if (H.ph === "winch" || H.ph === "brake") gatherHandOn(H.go ? (H.turn ||= () => H.gv) : null, [0, 1, 0], "grip");
    if (H.ph !== "look" && H.idle > 16) (gatherHandOn(null), alone("hadek", "My turn. Go and look at it."));
  } else if (H.ph === "alone") {
    // (whoever has climbed into the cradle by now stays on the floor with it)
    gatherRope([0, 0, 0], null);
    if ((H.rat = (H.rat || 0) - dt) < 0) ((H.rat = 3.4), sfx("gatwinch", [H.at[0], H.y + 6, H.at[2]], 0.6));
    if (gatherHaul(dt, 1.25)) gatherIsIn(false);
  } else if (H.ph === "look" || H.ph === "down") {
    gatherFlare(dt);
    if (H.ph === "look" && H.t > 1.6 && !H.words) ((H.words = true), gatherHangWords());
    if (H.cage > 0.02) {
      // down again: hold the lever, or they let you down
      if (H.t > 4 && !gatherActIs("down")) gatherAct({ gather: "down", say: "Down", secs: 1e5, tick: (k, on) => (H.go = on) });
      if (H.t > 4 && H.go) H.idle = 0;
      const go = H.t > 4 && (H.go || H.idle > 13);
      H.v = go ? Math.min(2.4, (H.v || 0) + dt * 1.2) : Math.max(0, (H.v || 0) - dt * 4);
      const was = H.cz, d = H.v * clamp(H.cage + 0.15, 0.15, 1) * dt; // prettier-ignore
      // (off her head it goes out first, then down)
      if (H.cz < GAT_CAGE[1] - 0.01) ((H.cz = Math.min(GAT_CAGE[1], H.cz + d)), caged && ((BODY.z += H.cz - was), BODY.fine && (BODY.fine[2] += H.cz - was)));
      else H.cage = Math.max(0, H.cage - d);
      gatherHandOn(H.go && caged && len2(BODY.x - 35.57, BODY.z - H.cz + 0.5) < 1.0 ? (H.lever ||= () => vset(H.lv || (H.lv = [0, 0, 0]), 35.57, H.cage + 1.26, H.cz - 0.5)) : null, [0, 0, 1], "grip", -1);
      if (H.cage < 0.02) ((H.cage = 0), gatherHandOn(null), gatherActOff());
      L.crane.put(L.cage, GAT_CAGE[0], H.cage, H.cz, 0), L.crane.put(L.cageline, GAT_CAGE[0], 35.9, H.cz, 0, 35.9 - H.cage - 2.2);
    } else if (H.t > 13 && H.flare > 18.6) return gatherHangEnd();
    return;
  }
  gatherHangPut();
}
function gatherHorn() {
  sfx("gathorn", [49.33, 1.7, 12.3], 1);
  score("dread", 2);
  handTouch(1, { at: [49.33, 1.3, 12.33], n: [0, 1, 0], form: "grip" }, 0.2), worldAfter(0.7, () => handFree(1));
  for (const id of GAT_CROWD) { const p = gatherWho(id); if (p) personLook(p, GATHER.hang.at); } // prettier-ignore
  gatherHangTo("winch");
  hudLine("Wind her up");
  gatherShout("wind", "hadek", "Now wind. Evenly. She doesn't like a jerk.", 3);
}
// what is said when it is in
function gatherHangWords() {
  const G = GATHER, H = G.hang, n = H.half ? 0 : H.n; // prettier-ignore
  const W = { 0: [["toll", "One. She wants the one beside it as well.", 3], ["oru", "That's a window from a ship I counted in. I was thirty.", 3.4]], 1: [["toll", "Shh. Listen to her. ...In.", 3.4], ["lisk", fact("lung.third") === "half" ? "...And half out." : "...And out.", 2]], 2: [["toll", "There. Now she can be looked out of.", 3.2], ["oru", "Two hundred and eleven. Panes. I counted while it hung.", 3.4]], 3: [["toll", "She's looking at you. Don't move. ...No, it's all right. She's looking past you.", 4.6], ["ammet", "Everybody's looked at now.", 2.4]] }[n]; // prettier-ignore
  const tell = w => (w[0] === "toll" && BODY.y > 6 ? gatherToll(w[1], w[2]) : gatherSay(...w));
  if (n === 1) sfx("gatbreath", [GAT_X, 12, 5], 1), (L => (L.valveAt = time))(gatherL());
  tell(W[0]);
  gatherAfter(5, () => tell(W[1]));
  gatherAfter(9.4, () => tell(H.hand ? ["hadek", "Nine did that. I'm writing it down.", 2.8] : ["hadek", "It's in. Back to work.", 2]));
  gatherAfter(14.6, () => tell(["toll", "Lamps off again. She'll have her own, one day.", 3.2]));
}
function gatherHangEnd(gone) {
  const G = GATHER, H = G.hang, L = !gone && gatherL(); // prettier-ignore
  G.hang = null;
  G.skin = G.flare = 0;
  G.fist = G.handOn = null;
  if (gone) ((!H.half && wholeNow() < H.n && factSet("gather.whole", H.n)), H.half && factSet("gather.half"), gatherActOff());
  else {
    gatherActOff();
    for (const g of L.glow) if (g) g.hidden = true;
    Object.assign(G.crane, { a: L.crane.a, y: L.crane.y, r: L.crane.r, to: null });
    for (const id of [...GAT_CROWD, "toll"]) gatherBack(id);
  }
  G.half = false;
  if (!H.half && H.n === 2 && !gone) hudLine("The car, door 6: the Long Look");
  if (H.then) H.then();
}
// everybody comes to look: they always do, when she gets something. Whoever you can see walks there; the others are there when you come in
const GAT_CROWD = ["oru", "lisk", "jory", "ammet", "nell", "quill", "hadek", "lungsefa", "lungdan", "lungmiri"];
const GAT_LOOK = { oru: [31.4, 14.4], lisk: [33.0, 15.4], jory: [44.6, 14.6], ammet: [46.4, 15.6], nell: [37.2, 16.6], quill: [48.2, 14.6], hadek: [34.4, 8.7], lungsefa: [36.4, 14.4], lungdan: [44.0, 16.6], lungmiri: [37.0, 13.3], toll: [32.6, 11.6] }; // prettier-ignore
function gatherCrowd() {
  for (const id in GAT_LOOK) {
    const [x, z] = GAT_LOOK[id], p = gatherTake(id); // prettier-ignore
    if (!p) continue;
    const yaw = Math.atan2(-z, GAT_X - x), seen = gatherRoomOf(BODY.x, BODY.z) === "hall" || stageSeen(p.head, 0.8) || stageSeen([x, 1.4, z], 0.8); // prettier-ignore
    for (const i of [0, 1]) armRest(p, i, 0.1);
    personLook(p, GATHER.hang ? GATHER.hang.at : [39, 14, 2]);
    if (seen && len2(p.x - x, p.z - z) > 0.4) gatherWalk(p, x, z, yaw, 1.25);
    else if (!seen) (personStand(p), (p.sitting = false), (p.sit = 0), personPlace(p, x, z, yaw));
  }
}
// the crane by itself: every now and then it takes a sheet from here to there, all day
function gatherCraneTick(dt) {
  const G = GATHER, K = G.crane, C = gatherL().crane, S = gatherL().sheet; // prettier-ignore
  if (G.hang || G.look) return;
  if (G.phase !== "work" && !K.to) return void (S.hidden = true);
  if (!K.to) {
    K.job++;
    const h = hash(K.job * 3.7), n = wholeNow(); // prettier-ignore
    K.from = [C.a, C.y, C.r];
    K.to = [lerp(-3.0, 3.0, h), 6 + 15 * hash(K.job * 5.1), 8.8 + 3 * hash(K.job * 1.9)];
    K.t = -3 - 4 * h;
    K.long = 9 + Math.abs(K.to[0] - K.from[0]) * 4 + Math.abs(K.to[1] - K.from[1]) * 0.35;
    K.has = n < 4 && K.job % 2 === 0;
    if (K.has) sfx("gatwinch", [GAT_X, 22, 0], 0.35);
  }
  K.t += dt;
  const k = smooth(clamp(K.t / K.long, 0, 1));
  C.load = K.has ? (at, a) => C.put(S, at[0], at[1] - 0.4, at[2], a - Math.PI / 2 + 0.1 * Math.sin(time * 0.7)) : null;
  S.hidden = !K.has;
  C.set(lerp(K.from[0], K.to[0], k), lerp(K.from[1], K.to[1], k), lerp(K.from[2], K.to[2], k));
  if (K.t > K.long) K.to = null;
}

// ---------- bells, scales, doors: small things that answer ----------
function gatherBellHit(i, v = 0.6) {
  const b = gatherL().bells[i];
  if (!b) return;
  b.swing = Math.min(1, b.swing + v);
  GATHER.bell = b.R;
  sfx("gatbell", b.at, v * 0.9);
}
function gatherBells(dt) {
  const T = time;
  for (const b of gatherL().bells) {
    if (b.swing <= 0.002) continue;
    b.swing *= Math.exp(-dt * 0.42);
    const a = Math.sin(T * (5.2 - b.R * 2.6)) * b.swing * 0.22, c = Math.cos(a), s = Math.sin(a), M = b.mat; // prettier-ignore
    M[0] = c; M[1] = s; M[4] = -s; M[5] = c; // prettier-ignore
  }
}
// what the scales say: you, and whoever else stands on them
function gatherScales(dt) {
  const L = gatherL(), on = (x, z) => x > 11.7 && x < 14.3 && Math.abs(z) < 1.4; // prettier-ignore
  let kg = on(BODY.x, BODY.z) && BODY.y < 0.4 ? gatherWeight() : 0;
  for (const p of PEOPLE) if (!p.hidden && on(p.pos[0], p.pos[2])) kg += 62 + 14 * (p.fat || 0);
  const G = GATHER;
  G.kgV = (G.kgV || 0) + ((kg - (G.kg || 0)) * 30 - (G.kgV || 0) * 5) * dt;
  G.kg = (G.kg || 0) + G.kgV * dt;
  const a = -(-2.2 + (clamp(G.kg, -2, 104) / 100) * 4.4), M = L.hand.mat, c = Math.cos(a), s = Math.sin(a); // prettier-ignore
  M[0] = c; M[1] = s; M[4] = -s; M[5] = c; // prettier-ignore
  L.scale.at[1] = 0.035 - Math.min(0.022, G.kg * 0.0003);
  if (kg > 0 && !G.onScale) sfx("gatplate", L.scale.at, 0.6);
  G.onScale = kg > 0;
}
const gatherWeight = () => { const l = typeof whoLook === "function" ? whoLook("day") : {}; return Math.round(64 + ((l.h || 1.74) - 1.74) * 60 + (l.fat || 0) * 14 - Math.min(6, (fact("gather.day") || 0) * 2)); }; // prettier-ignore
// the folk open the doors on their way, and shut them (it is that kind of house)
function gatherDoorsTick(dt) {
  const G = GATHER, D = PLACE.doors; // prettier-ignore
  if ((G.doorT = (G.doorT || 0) - dt) > 0) return;
  G.doorT = 0.15;
  for (const k of ["mess", "rack", "toll", "ammet", "lines", "table"]) {
    const d = D[k], x = d.axis === 2 ? d.at[0] : d.shut, z = d.axis === 2 ? d.shut : d.at[2]; // prettier-ignore
    let near = false;
    for (const p of PEOPLE) if (!p.hidden && p.path && len2(p.x - x, p.z - z) < 1.5) near = true;
    if (near && !d.want && !d.locked) (doorSet(d, true), (d.theirs = true));
    else if (!near && d.theirs && d.want && len2(BODY.x - x, BODY.z - z) > 2.2) (doorSet(d, false), (d.theirs = false));
  }
}

// ---------- the car on the line ----------
// from: { door, in } of the car you stand in (null: the one here); you come out in place `id`, whose car's middle of the west side is (x, z)
function gatherRide(from, id, x, z, then) {
  const G = GATHER, c = from || (gatherIn() ? gatherL().car : null); // prettier-ignore
  if (G.ride) return;
  if (!c) return void (stageFade(0, 0.8), worldNear(id, true), worldJoin(id, { then: () => (bodyPlace(x + 1.4, z, Math.PI), stageFade(1, 1.2), then && then()) }));
  G.ride = { c, id, move: [x - c.at[0], 0, z - c.at[1]], then, t: 0, st: "shut" };
  doorSet(c.door, false);
  worldNear(id, true);
}
function gatherRideTick(dt) {
  const R = GATHER.ride;
  if (!R) return;
  R.t += dt;
  if (R.c.lever && R.st !== "out") R.c.lever.at[1] = 1.15 - 0.12 * smooth(clamp(R.t / 0.5, 0, 1));
  if (R.st === "shut" && R.c.door.open < 0.01) ((R.st = "go"), (R.t = 0), stageFade(1, 1.6), sfx("gatcar", null, 0.8), stageShake(0.4, 1));
  else if (R.st === "go") {
    if ((R.shake = (R.shake || 0) - dt) < 0) ((R.shake = 1.1 + hash(R.t)), stageShake(0.09 + 0.06 * hash(R.t * 3), 0.9));
    if (R.c.lamp) R.c.lamp.on = 0.75 + 0.25 * Math.sin(R.t * 9) * Math.sin(R.t * 2.3);
    if (R.t > 9 && worldReady(R.id)) {
      R.st = "out";
      worldJoin(R.id, { move: R.move, then: () => { GATHER.ride = null; stageFade(1, 0.6); stageShake(0.5, 1); sfx("gatseat", null, 0.6); if (R.then) R.then(); } }); // prettier-ignore
    }
  }
}

// ---------- the step `gather`: your first day. Beats, one after the other; the fact gather.beat keeps where you are ----------
const gatherSay = (id, words, secs) => { const p = gatherWho(id); return p && !p.hidden ? say(p, words, secs) || 0 : 0; }; // prettier-ignore
const gatherNearTo = (id, d) => { const p = gatherWho(id); return p && !p.hidden && len2(p.pos[0] - BODY.x, p.pos[2] - BODY.z) < d; }; // prettier-ignore
const gatherAfter = (secs, fn) => worldAfter(secs, () => gatherIn() && fn());
const gatherOnce = key => !GATHER.said[key] && (GATHER.said[key] = true);
const gatherRing = k => typeof ringTone === "function" && ringTone(k);
const gatherToll = (text, secs) => (typeof ringSay === "function" ? ringSay(text, secs, { must: true }) : stageSub(text, FOLK.toll, secs));
// a talk of mine with one of them; they stop what they do and turn to you
function gatherTalk(id, tree, done) {
  const p = gatherTake(id);
  if (!p) return done && done();
  for (const b of HUD.bubbles) if (b.person === p) b.t = 0;
  if (!p.sitting) p.face = Math.atan2(BODY.z - p.z, BODY.x - p.x);
  personLook(p, "you");
  if (TALK.on) talkShut();
  talkOpen(p, tree, done);
}
const GAT_BEATS = {
  // out of the room with the table, along her bells and her doors
  walk: {
    hold: "toll",
    line: "Go with her",
    mark: () => { const p = gatherWho("toll"); return p && p.head ? p.head() : null; }, // prettier-ignore
    begin() {
      const p = gatherTake("toll"), G = GATHER; // prettier-ignore
      if (!p) return gatherBeat("whole");
      G.leg = 0;
      if (gatherRoomOf(p.x, p.z) !== "table" || p.hidden) personPlace(p, 21.4, 27.0, 0);
      personLook(p, "you");
      gatherAfter(0.8, () => gatherSay("toll", "Can you walk? Walk with me, then. It's warm out there.", 3.4));
      gatherAfter(2.6, () => (personLook(p, null), gatherWalk(p, 28.5, 26.4, Math.PI)));
    },
    tick() {
      const G = GATHER, p = gatherWho("toll"), near = gatherNearTo("toll", 4.2), still = p && !p.path; // prettier-ignore
      if (!p) return;
      if (BODY.z < 21.6 && BODY.x > 26) return gatherBeat("first");
      if (G.leg === 0 && still && near && gatherRoomOf(p.x, p.z) === "gallery") {
        G.leg = 1;
        const b = gatherL().bells[13];
        gatherSay("toll", "Two hundred and six ships in this yard. These are the ones that had a bell.", 4.2);
        gatherAfter(3.6, () => armTouch(p, 1, [b.at[0] + 0.3, b.at[1] - 0.35, b.at[2]], [-1, 0, 0], 0.8, 0.3, "pinch", [-0.4, 1, 0]));
        gatherAfter(4.5, () => (gatherBellHit(13, 0.9), personLook(p, b.at)));
        gatherAfter(5.6, () => gatherRing(0.8));
        gatherAfter(6.2, () => (personLook(p, "you"), gatherSay("toll", "Now it answers. You feel that? It's the same steel, round your neck. I like that.", 4.4)));
        gatherAfter(7.4, () => armRest(p, 1, 0.8));
        gatherAfter(10.4, () => (personLook(p, null), (G.leg = 2), gatherWalk(p, 39.4, 30.8, GAT_S0)));
      } else if (G.leg === 2 && still && gatherNearTo("toll", 4.6)) {
        G.leg = 3;
        gatherSay("toll", "And forty doors. Every one of them was shut from the inside when I got there.", 4.2);
        gatherAfter(4.6, () => (personLook(p, "you"), gatherSay("toll", "I knocked. I always knock.", 2.6)));
        gatherAfter(7.2, () => (personLook(p, null), (G.leg = 4), gatherWalk(p, 42.5, 23.9, 2.4)));
      } else if (G.leg === 4 && still && gatherNearTo("toll", 4)) {
        G.leg = 5;
        personLook(p, "you");
        gatherSay("toll", "Mind the step. Everybody stops there the first time.", 3.4);
        gatherAfter(0.6, () => doorSet(PLACE.doors.toll, true));
      }
    },
  },
  // the first look at the Whole
  first: { hold: "toll", line: "", begin: () => gatherFirst() },
  whole: {
    hold: "toll",
    line: "Walk under her, to Toll",
    mark: () => [38.2, 1.7, 10.4],
    begin() {
      const p = gatherTake("toll");
      if (!p) return gatherBeat("line");
      gatherWalk(p, 38.2, 11.2, GAT_S0, 1.15);
    },
    tick() {
      const p = gatherWho("toll");
      if (!p.path && !TALK.on && !GATHER.talked && gatherNearTo("toll", 3)) ((GATHER.talked = true), gatherTalk("toll", gatherTollFirst(), () => gatherBeat("line")));
    },
  },
  // Hadek, and the line on the floor
  line: {
    hold: "hadek",
    line: () => (fact("gather.line") === undefined ? "Hadek stands by the yellow line" : ""),
    mark: () => [38.6, 1.6, 10.3],
    begin() {
      gatherBack("toll");
      const p = gatherTake("hadek"), G = GATHER; // prettier-ignore
      if (!p) return gatherBeat("eat");
      personStand(p), gatherWalk(p, 38.6, 10.3, GAT_S0, 1.2);
      Object.assign(G, { lt: 0, over: false });
      G.talkT = 0;
    },
    tick(dt) {
      const G = GATHER, r = len2(BODY.x - GAT_X, BODY.z), over = r < GAT_LINE - 0.55 && BODY.y < 3; // prettier-ignore
      G.lt += dt;
      if (gatherNearTo("hadek", 4.4) && gatherOnce("line1")) {
        personLook(gatherWho("hadek"), "you");
        gatherSay("hadek", "Stand there. Look at your feet. That's the line.", 3.4);
        gatherAfter(3.8, () => gatherSay("hadek", "Inside it, only when she says your number. Step over once, now, while I'm here. Then you know.", 5.4));
        G.lt = 0;
        G.asked = true;
      }
      if (over && !G.over) {
        G.over = true;
        if (typeof ringHold === "function" && ringOn()) ringHold({ secs: 9, line: "", done: () => len2(BODY.x - GAT_X, BODY.z) > GAT_LINE + 0.1 });
        else gatherRing(1);
        gatherSay("hadek", "Hear it? Now back. Don't run. It doesn't like running.", 3.2);
      } else if (G.over && !over && r > GAT_LINE) {
        if (typeof ringCalm === "function") ringCalm();
        factSet("gather.line", true);
        gatherSay("hadek", "Good. Most people only need that once. Door two. Eat.", 3.4);
        gatherBeat("eat");
      } else if (!G.over && G.asked && (G.lt > 17 || r > GAT_LINE + 9)) {
        factSet("gather.line", false);
        gatherSay("hadek", "No? Fine. You'll find out on a worse day. Door two. Eat.", 3.4);
        gatherBeat("eat");
      }
    },
  },
  // breakfast. Nine is yours
  eat: {
    line: "Door 2: sit down at nine",
    mark: () => (BODY.z > -22 ? [29, 1.5, -22.2] : [31, 1, -28.6]),
    begin() {
      gatherHour(6.5, false);
      for (const id of ["oru", "ammet", "lisk", "jory", "quill", "bett", "nell"]) gatherBack(id);
      gatherAfter(2, () => gatherBack("hadek"));
      GATHER.eating = false;
      GATHER.ask = null;
    },
    tick: dt => gatherAskTick(dt),
  },
  pump: {
    hold: "jory",
    line: "With Jory: the cock on the steam main, in the rack",
    mark: () => [56.1, 1.1, -28.2],
    begin() { const p = gatherTake("jory"); if (p) gatherWalk(p, 54.9, -27.2, 0, 1.0); }, // prettier-ignore
  },
  work: {
    hold: "hadek",
    line: () => (GATHER.job && GATHER.job.on ? "Set it on the second stand" : "Plate: from the heap by the south wall"),
    mark: () => (GATHER.job && GATHER.job.on ? [45.6, 1, 10.3] : [47.8, 1.1, 20.2]),
    begin: () => gatherWork(),
    tick: dt => gatherWorkTick(dt),
  },
  rack: {
    line: "Nine is yours too: door 3, the upper one",
    mark: () => [49.6, 2.8, -33.4],
    begin() { if (GATHER.phase !== "eve") gatherHour(20.4, true); }, // prettier-ignore
  },
  night: { line: () => (GATHER.nightT > 14 && !GATHER.slept ? (GATHER.lying ? "Shut your eyes, or get up" : "Look round, or lie down again") : ""), begin: () => gatherNight(), tick: dt => gatherNightTick(dt) },
  order: {
    hold: "toll",
    line: "Toll wants you in the gallery",
    mark: () => [50.1, 1.6, 26.6],
    begin() {
      gatherHour(8.2, true);
      const p = gatherTake("toll");
      GATHER.asked = fact("gather.refused") ? 1 : 0;
      if (p) (personPlace(p, 50.1, 26.6, GAT_N0), (p.sitting = false));
    },
    tick() { if (!TALK.on && !GATHER.ordered && gatherNearTo("toll", 3)) ((GATHER.ordered = true), gatherOrder()); }, // prettier-ignore
  },
  car: {
    line: "The car, door 6: to the Old Wind, for the valve",
    mark: () => (BODY.x < 56.6 ? [56.7, 1.4, 14] : [66, 1.3, 14]),
    begin() {
      const D = PLACE.doors;
      if (gatherWho("toll")) gatherBack("toll");
      doorSet(D.car, true);
    },
  },
};
const gatherOnBeat = () => GAT_BEATS[GATHER.beat];
function gatherBeat(name) {
  const G = GATHER, B = GAT_BEATS[name]; // prettier-ignore
  Object.assign(G, { beat: name, t: 0 });
  factSet("gather.beat", name);
  if (!B) return hudLine("");
  hudLine(val(B.line));
  if (B.begin) callSafe("gather " + name, B.begin.bind(B));
  if (QUEST.on) saveNow();
}

// the first look: a low covered way, dark, and at its end the rail. You walk out on your own feet, and she hangs there; and they are at work.
// GATHER.look while it lasts: "way" (you are under the plate still) "see" "swing" (a plate comes over your head) "line" (its line lies across your rail) "up"
function gatherFirst() {
  const G = GATHER, L = gatherL(), put = (id, x, z, at) => { const p = gatherTake(id); if (p) (personStand(p), (p.sitting = false), (p.sit = 0), personPlace(p, x, z, Math.atan2(13 - z, 41 - x)), personLook(p, at)); }; // prettier-ignore
  const K = (G.look = { ph: "way", t: 0, a: 0.75, y: 9, r: 11.4, sway: 0.4, said: {}, at: [0, 0, 0], drop: 0 }); // prettier-ignore
  put("hadek", 36.2, 11.4, K.at), put("quill", 45.4, 13.2, K.at), put("lisk", 47.2, 15.8, [39, 14, 0]);
  L.sheet.hidden = false;
  gatherLookPut();
  hudLine("");
  score("none", 1.5);
  sfx("gatwinch", [GAT_X, 20, 8], 0.5);
}
function gatherLookPut() {
  const K = GATHER.look, C = gatherL().crane, a = K.a + 0.05 * K.sway * Math.sin(time * 1.9), r = K.r + 0.3 * K.sway * Math.sin(time * 1.3); // prettier-ignore
  C.load = null;
  C.set(a, K.y + 0.8, r);
  vset(K.at, GAT_X + Math.cos(a) * r, K.y, Math.sin(a) * r);
  C.put(gatherL().sheet, K.at[0], K.y, K.at[2], a - Math.PI / 2 + 0.22 * K.sway * Math.sin(time * 1.1));
}
function gatherFirstTick(dt) {
  const G = GATHER, K = G.look, L = gatherL(), go = (k, v, s) => (K[k] += clamp(v - K[k], -s * dt, s * dt)), to = ph => ((K.ph = ph), (K.t = 0)); // prettier-ignore
  if (!K) return;
  K.t += dt;
  const out = BODY.z < 15.5 || ((BODY.x < 39.9 || BODY.x > 42.1) && BODY.z < 22) || BODY.z > 45, UP = [39, 13, 0]; // prettier-ignore
  if (K.ph === "way") {
    if (K.t > 1.2) gatherShout("way", "toll", "Go on. It's only dark because of what falls.", 2.8);
    if (K.t > 14) gatherShout("way2", "toll", "Go on out. I've seen it.", 2);
    if (!out) return;
    to("see");
    (score("wonder", 1), scoreHit("reveal"), sfx("gathall", null, 0.9), gatherBellHit(2, 0.3));
    const p = gatherWho("toll");
    if (p) gatherWalk(p, 43.7, 15.2, GAT_N0, 1.1);
  } else if (K.ph === "see") {
    // it waits until you have looked up, but not for ever
    go("y", 6.6, 0.5), go("a", 0.95, 0.03);
    K.seen = (K.seen || 0) + (stageSeen(UP, 0.7) ? dt : 0);
    if ((K.seen > 0.8 || K.t > 4) && !K.said.title) ((K.said.title = true), stageTitle("The Gather", "", 5));
    if (K.t > 3 && !K.seen) gatherShout("look", "toll", "Up. Everybody looks at the floor first.", 2.6);
    if (K.seen > 4 || K.t > 11) (to("swing"), sfx("gatwinch", K.at, 1), gatherShout("head", "quill", "Head! Coming over!", 2));
  } else if (K.ph === "swing") {
    go("a", 1.49, 0.13), go("r", 14.2, 0.75), go("y", 4.75, 0.5);
    K.sway += (1.3 - K.sway) * dt * 0.6;
    if (K.t > 1.6) gatherShout("rail", "hadek", "You, at the rail! Stand clear, or hold something!", 2.6);
    if (K.t > 2.4 && !K.said.spark) ((K.said.spark = true), sfx("spark", [K.at[0], 5, K.at[2]], 0.8), gatherSpark([K.at[0] + 0.6, 4.8, K.at[2]], [0, 0, 1], 14), stageShake(0.12, 0.6)); // prettier-ignore
    if (Math.abs(K.a - 1.49) < 0.01) (to("line"), gatherShout("line", "hadek", "The line! Take the line!", 2));
  } else if (K.ph === "line") {
    const e = (K.end ||= [0, 0, 0]);
    G.fist ? vcopy(e, gatherFist(1)) : vset(e, K.at[0] + 0.3 + 0.25 * K.sway * Math.sin(time * 1.9), 1.3, 14.2 + 0.15 * K.sway * Math.sin(time * 1.3));
    gatherRope([K.at[0] + 0.3, K.at[1] - 2.25, K.at[2]], e);
    if (!K.act) K.act = gatherAct({ gather: "hold", say: "Take the line and hold her", at: () => (G.fist ? gatherAhead() : e), near: 2.6, secs: 2.4, most: 8, tick: (k, on) => (on && !G.fist && len2(BODY.x - e[0], BODY.z - e[2]) > 2 ? 0 : gatherHandLine(on)), done: k => ((K.done = k ? 1 : -1), gatherHandLine(false)) }) || null; // prettier-ignore
    if (G.fist) K.sway += (0.12 - K.sway) * dt * 1.4;
    else K.sway = Math.min(1.5, K.sway + dt * 0.12);
    if (K.t > 9 && !K.done) (gatherActOff(), gatherHandLine(false), (K.done = -1));
    if (K.done === 1) (factSet("gather.held", true), gatherShout("good", "hadek", "...Good. Now let go. Up!", 2.4), to("up"));
    if (K.done === -1) {
      // nobody has it: it comes down against the rail
      K.drop += dt * 5;
      go("y", 3.2, K.drop), go("r", 13.8, 1.4);
      if (K.y > 3.21) return void gatherLookPut();
      (sfx("gatseat", K.at, 1), sfx("spark", K.at, 0.9), stageShake(0.65, 0.9), gatherSpark([41.4, 1.1, 13.95], [0, 0, 1], 22));
      L.bent.hidden = false;
      const d = len2(BODY.x - K.at[0], BODY.z - 14.3);
      if (d < 1.9) ((BODY.vz += 3.2), sfx("cloth", null, 0.8));
      factSet("gather.held", false);
      gatherShout("bang", "hadek", "That's why we shout.", 2.2);
      to("up");
    }
  } else if (K.ph === "up") {
    if (!K.roped) ((K.roped = true), gatherRope([0, 0, 0], null), sfx("gatwinch", K.at, 0.9));
    if (K.t > 0.5) (go("y", 17, 1.9), K.y > 6 && (go("a", 1.15, 0.1), go("r", 9.4, 0.7)));
    K.sway += (0.3 - K.sway) * dt;
    if (K.t > 3.4 && G.beat === "first") (factSet("gather.seen"), score("warm", 6), gatherBack("quill"), gatherBack("lisk"), gatherBeat("whole"));
    if (K.y >= 16.9) return void ((G.look = null), (L.sheet.hidden = true), Object.assign(G.crane, { a: K.a, y: K.y, r: K.r, to: null })); // (she takes it: it is on her other side now)
  }
  gatherLookPut();
}
// both hands on a rail you stand at: before Toll's door
function gatherRailTick() {
  const G = GATHER, on = !gatherL().hood.hidden && !G.fist && !G.handOn && !BODY.pose && !TALK.on && BODY.y < 0.3 && BODY.x > 39.55 && BODY.x < 42.45 && BODY.z > 13.9 && BODY.z < 14.5 && Math.abs(turnTo(BODY.yaw, GAT_N0)) < 0.7 && len2(BODY.vx, BODY.vz) < 0.7; // prettier-ignore
  if (on === !!G.onRail) return;
  G.onRail = on;
  for (const s of [-1, 1]) on ? handTouch(s, { at: [clamp(BODY.x + 0.24 * s, 39.35, 42.65), 1.075, 13.955], n: [0, 1, 0], form: "flat" }, 0.4) : handFree(s);
}
// what she says under it
function gatherTollFirst() {
  return {
    start: "look",
    nodes: {
      look: {
        say: [fact("gather.held") ? "You took the line. Nobody told you what it was, and you held it." : "Look as long as you like. I did nothing else, the first year.", "No two pieces from one ship. A window from here, a door from there. Always the one that held longest."],
        opts: [
          ["What is she for?", "forwhat"],
          ["Does she fly?", "fly"],
          ["And what am I for?", "me"],
          ["The white against the red, up there. That seam is cold", "tinker", () => factAdd("folk.toll", 1), folkIfHas("tinker", "Tinker")],
          ["Six chains, and four of them do nothing", "hauler", () => factAdd("folk.toll", 1), folkIfHas("hauler", "Dock hauler")],
          ["(Hum one low note at her, and listen)", "choir", () => (gatherRing(0.7), sfx("gathull", [GAT_X, 8, 4], 1)), folkIfHas("choir", "Child of the choir")],
        ],
      },
      forwhat: { say: ["For never needing anybody.", "A lamp goes out somewhere, and the others look the other way. I've seen how they do it. She won't have to ask them."], next: "need" },
      fly: { say: ["She hangs. I'd not ask more of her yet.", "When she's closed she'll go where I go. That's flying enough."], next: "need" },
      me: { say: ["You go where Hadek is too heavy and I'm too old.", "You came through a fight with a torn ship and you didn't scream when it shut. I'd put that on a label."], next: "need" },
      tinker: { say: ["Where? ...The white. Yes. That's been keeping me awake, and I thought it was my knees.", "Tomorrow you show me how you saw that from the floor."], next: "need" },
      hauler: { say: ["Which four? ...No, don't tell me. Tell Hadek, and stand where I can see his face.", "I've had wrights in here who couldn't count to six."], next: "need" },
      choir: { say: ["...Again. No. Once is better.", "She's never been sung to. She gave it back a little flat. That's the hole in her side."], next: "need" },
      need: {
        say: ["There are three stands on this floor, and there's nothing on them. You'll have seen.", "A lung. A heavier door for her head, when I've found it. And an eye. You'll bring me the lung."],
        opts: [["And then?", "then"], ["You could have asked somebody", "asked"], ["No", "no"]],
      },
      then: { say: ["Then she's whole, and nobody has to go out any more. You neither.", "But eat first. Hadek shows you the line. It isn't unkindness, it's paint."] },
      asked: { say: ["I asked for eleven years. On every lamp and every line. They said they'd think about it.", "Eat something. Hadek shows you the line first. Everybody eats here."] },
      no: { say: ["That's all right. You say that today.", "Go and see the line with Hadek, and then eat. It's easier to say no to me on a full stomach. I mean that."] },
    },
  }; // prettier-ignore
}
const folkIfHas = (id, tag) => ({ need: () => isFrom(id), tag });

// ---- breakfast ----
function gatherSit() {
  const G = GATHER, x = 31, z = -27.98, f = BODY.y, e = bodyCam(1).eye, yaw = BODY.yaw + turnTo(BODY.yaw, GAT_N0), leg = (t, a, h, b) => [t, a[0], f + h, a[1], b[0], f + SELF.ankle, b[1], 0], out = [31.0, -27.1], back = [x, z + 0.13], foot = [x, z - 0.32]; // prettier-ignore
  G.sat = 0;
  bodyPose([[0, e[0], e[1], e[2], BODY.yaw, BODY.pitch, 0], [0.9, out[0], f + 1.6, out[1], yaw, -0.3, 0], [1.8, x, f + 1.38, z + 0.05, yaw, -0.4, 0], [2.4, x, f + 1.2, z, yaw, -0.12, 0], [1e6, x, f + 1.2, z, yaw, -0.12, 0]], null); // prettier-ignore
  BODY.pose.legs = [leg(0, [e[0], e[2]], 0.93, [e[0], e[2]]), leg(0.9, out, 0.92, out), leg(1.8, back, 0.6, foot), leg(2.4, back, 0.53, foot), leg(1e6, back, 0.53, foot)];
  sfx("cloth", null, 0.7);
  G.meal = 0;
  gatherL().bowls[8].hidden = false;
  BODY.pose.up = gatherRise;
  gatherAfter(2.4, () => BODY.pose && BODY.pose.up === gatherRise && (G.sat = 1));
  if (G.beat === "eat" && !G.eating) gatherMeal();
}
function gatherRise() {
  if (!BODY.pose || !GATHER.sat || (STAGE.act && STAGE.act.gather && !INPUT.f && !INPUT.s)) return; // (E on something to do is not getting up)
  gatherActOff();
  handFree(1);
  GATHER.sat = 0;
  const f = BODY.y, e = bodyCam(1).eye, y = BODY.yaw, x = 31, z = -27.98, foot = [x, f + SELF.ankle, z - 0.3, 0]; // prettier-ignore
  sfx("cloth", null, 0.7);
  bodyPose([[0, e[0], e[1], e[2], y, BODY.pitch, 0], [0.7, x, f + 1.42, z + 0.25, y, -0.25, 0], [1.4, x, f + WALK.eye, z + 0.95, y, -0.05, 0]], null);
  BODY.pose.legs = [[0, x, f + 0.53, z + 0.13, ...foot], [0.7, x, f + 0.68, z + 0.1, ...foot], [1.4, x, f + 0.92, z + 0.95, x, f + SELF.ankle, z + 0.95, 0]];
}
function gatherMeal() {
  const G = GATHER, at = (t, fn) => gatherAfter(t, () => G.beat === "eat" && fn()), jory = gatherWho("jory"); // prettier-ignore
  const eyes = to => { for (const id of ["oru", "ammet", "lisk", "quill", "bett", "hadek", "nell"]) { const p = gatherWho(id); if (p && !p.hidden) personLook(p, to); } }; // prettier-ignore
  G.eating = true;
  hudLine("");
  at(2.4, () => (BODY.pose && handTouch(1, { at: [31.06, 0.87, -28.62], n: [0, 1, 0], form: "flat", lift: 0 }, 0.6), gatherSay("nell", "Nine eats. Good. There's more if there's more.", 3)));
  at(5.6, () => gatherSay("oru", "Quiet night. One bang, far off. I've got it down.", 3.4));
  at(9.2, () => gatherSay("lisk", "Not at the table, Oru.", 2.2));
  at(10.4, () => handFree(1));
  at(12.4, () => { if (jory && jory.ring) jory.ring.fast = 0.75; gatherRing(0.9); eyes(jory ? jory.head() : null); score("dread", 1.5); }); // prettier-ignore
  at(13.6, () => stageSub("Jory. The cock on the steam main. You told me it was shut.", FOLK.toll, 4));
  at(17.8, () => { gatherSay("jory", "...After this.", 1.6); }); // prettier-ignore
  at(19.6, () => (stageSub("Before.", FOLK.toll, 1.8), jory && jory.ring && (jory.ring.fast = 0.45)));
  at(21.4, () => {
    eyes("you");
    // his chair scrapes. Eight seconds in which nobody moves: you may get up, push your bread over to him, speak for him, or look at your bowl
    G.ask = { t: 0, up: !BODY.pose };
    gatherSay("nell", "...", 1);
    hudLine("He has to go. Nobody at the table moves");
  });
}
// what your eyes are on is what you can do; your legs are the fourth way
function gatherAskTick(dt) {
  const G = GATHER, A = G.ask, jory = gatherWho("jory"), toll = gatherWho("toll"); // prettier-ignore
  if (!A) return;
  A.t += dt;
  const end = how => ((G.ask = null), gatherActOff(), hudLine(""), gatherMealDone(how));
  if (!jory) return end("still");
  if (A.t > 1.6 && !A.stood) ((A.stood = true), gatherTake("jory"), gatherWalk(jory, 34.9, -29.4, 0, 0.55), sfx("cloth", jory.pos, 0.6));
  if (!BODY.pose && !A.up) return end("help");
  const all = [["bread", () => jory.head(), BODY.pose ? "Give him your bread" : "Go with him", BODY.pose ? 4.2 : 3], ["spoke", () => (toll && !toll.hidden ? toll.head() : [34.9, 1.6, -25.6]), "He hasn't eaten yet: tell her", 12]]; // prettier-ignore
  const w = all.find(q => stageSeen(q[1], 0.24, q[3])), now = STAGE.act && STAGE.act.gather; // prettier-ignore
  if (now && !STAGE.act.on && (!w || now !== w[0])) gatherActOff();
  if (w && !STAGE.act) gatherAct({ gather: w[0], say: w[2], at: w[1], near: w[3] + 0.5, secs: 0.45, tick: (k, on) => { if (w[0] === "bread" && BODY.pose) on ? gatherHandOn((A.give ||= () => { const h = jory.head(); return vset(A.gv || (A.gv = [0, 0, 0]), clamp(h[0], 30.8, 31.4), 0.98, -28.75); }), [0, 1, 0]) : gatherHandOn(null); }, done: k => k && (gatherHandOn(null),  end(w[0] === "bread" && !BODY.pose ? "help" : w[0])) }); // prettier-ignore
  if (A.t > 10) end("still");
}
function gatherMealDone(how) {
  const G = GATHER, jory = gatherWho("jory"), calm = () => jory && jory.ring && (jory.ring.fast = 0), T = typeof folkTrust === "function" ? folkTrust : () => {}; // prettier-ignore
  factSet("gather.jory", how);
  score("warm", 4);
  G.eating = false;
  const on = b => gatherAfter(1.6, () => gatherBeat(b)), look = to => { for (const id in GAT_DAY) { const p = gatherWho(id); if (p && !p.hidden) personLook(p, to); } }; // prettier-ignore
  if (how === "spoke") {
    // it was quiet at the other end as well
    gatherAfter(1.2, () => stageSub("...No. He hasn't.", FOLK.toll, 2.2));
    gatherAfter(3.8, () => (stageSub("Sit, Jory. Finish it. The pipe can wait for a bowl.", FOLK.toll, 3.4), calm()));
    gatherAfter(5.2, () => (T("jory", 1), T("nell", 1), look("you")));
    gatherAfter(8, () => (gatherSay("hadek", "Nobody's ever done that.", 2.4), look(null)));
    gatherAfter(11, () => (gatherSay("jory", "Thanks.", 1.4), gatherBeat("work")));
    return;
  }
  if (jory) { gatherTake("jory"); if (how !== "help") gatherWalk(jory, 54.9, -27.2, 0, 1.15); } // prettier-ignore
  if (how === "help") return gatherAfter(0.6, () => (gatherSay("jory", "You don't have to.", 1.6), T("jory", 1), on("pump")));
  if (how === "bread") gatherAfter(2.2, () => (T("jory", 1), sfx("cloth", null, 0.5), gatherSay("jory", "...Mm.", 1.2)));
  gatherAfter(how === "bread" ? 4.5 : 3, () => (calm(), gatherSay("oru", how === "bread" ? "I saw that. I'm not writing it down." : "He'll be back before it's cold. He never is.", 3)));
  gatherAfter(8, () => (look(null), gatherBeat("work")));
}
// the day goes by with a plate in your hands: twice from the heap to the second stand, and each time the lamps are lower. Who only stands about is written down, and the day goes by all the same
const GAT_HEAP = [47.8, 19.5], GAT_DOWNAT = [45.6, 11.9]; // prettier-ignore
function gatherWork() {
  const G = GATHER, h = gatherTake("hadek"); // prettier-ignore
  G.job = { n: 0, t: 0, on: false };
  gatherBack("jory");
  if (h) gatherWalk(h, 43.2, 12.2, GAT_S0, 1.2);
  gatherAfter(1.5, () => gatherSay("hadek", "Nine. Plate. From the heap by the south wall to the second stand. Flat, not on edge.", 4.2));
}
function gatherWorkTick(dt) {
  const G = GATHER, J = G.job, L = gatherL(); // prettier-ignore
  if (!J) return;
  J.t += dt;
  if (J.on) {
    const c = Math.cos(BODY.yaw), s = Math.sin(BODY.yaw), at = [BODY.see.x + c * 0.54, BODY.see.y + 1.25 - 0.1 * BODY.low, BODY.see.z + s * 0.54]; // prettier-ignore
    L.crane.put(L.carry, ...at, BODY.yaw);
    if (!J.hands) ((J.hands = true), [-1, 1].forEach(k => handTouch(k, { at: () => [BODY.see.x + Math.cos(BODY.yaw) * 0.46 - Math.sin(BODY.yaw) * 0.27 * k, BODY.see.y + 1.225 - 0.1 * BODY.low, BODY.see.z + Math.sin(BODY.yaw) * 0.46 + Math.cos(BODY.yaw) * 0.27 * k], n: [0, -1, 0], form: "flat" }, 0.3))); // prettier-ignore
    // (it is heavy: no running with it)
    const v = len2(BODY.vx, BODY.vz);
    if (v > 1.05) ((BODY.vx *= 1.05 / v), (BODY.vz *= 1.05 / v));
  }
  if (J.t > 32) {
    // you did not: the hour goes on, and somebody else carries it
    gatherSay("hadek", J.n ? "Quill does the last one. Stand where you're not in the way." : "Then Quill carries it. I'm writing down that you stood.", 3.4);
    gatherWorkOn(false);
  }
}
function gatherPlateUp() {
  const G = GATHER, J = G.job, L = gatherL(); // prettier-ignore
  Object.assign(J, { on: true, hands: false, t: Math.min(J.t, 4) });
  L.carry.hidden = false;
  sfx("gatplate", null, 0.7);
}
function gatherPlateDown() {
  const G = GATHER, L = gatherL(); // prettier-ignore
  handFree(-1), handFree(1);
  L.stack[G.job.n].hidden = false;
  L.carry.hidden = true;
  sfx("gatplate", L.stack[G.job.n].at, 1);
  factAdd("gather.carried", 1);
  gatherWorkOn(true);
}
function gatherWorkOn(you) {
  const G = GATHER, J = G.job, L = gatherL(); // prettier-ignore
  if (J.on && !you) (handFree(-1), handFree(1), (L.carry.hidden = true));
  Object.assign(J, { n: J.n + 1, on: false, t: 0 });
  if (J.n === 1) {
    gatherHour(16.5, false);
    if (you) gatherSay("hadek", "Good. That's the morning. One more, and mind the hose.", 3.2);
    gatherToll("Hadek, the lamps can go down on the west side.", 3);
    return;
  }
  G.job = null;
  gatherBack("hadek");
  gatherHour(20.4, false);
  factAdd("gather.day", 1);
  gatherSay("hadek", fact("gather.carried") ? "That's the day. You didn't drop anything. Door three." : "That's the day. You stood well. Door three.", 3.6);
  gatherBeat("rack");
}

// ---- the night ----
function gatherLie() {
  const G = GATHER, x = 38.5 + 3 * 3.45, f = BODY.y, e = bodyCam(1).eye, y = 2.62; // prettier-ignore
  sfx("cloth", null, 0.8);
  bodyPose([[0, e[0], e[1], e[2], BODY.yaw, BODY.pitch, 0], [1, x + 2.25, f + 1.9, -31.9, -2.2, 0.1, 0], [2, x + 1.5, y + 0.35, -33.6, -2.7, 0, 0], [2.9, x + 0.42, y, -34.45, 0.4, 0.15, 0], [1e6, x + 0.42, y, -34.45, 0.4, 0.15, 0]], null); // prettier-ignore
  BODY.pose.legs = [[0, e[0], f + 0.93, e[2], e[0], f + SELF.ankle, e[2], 0], [1, x + 2.25, f + 1.1, -31.9, x + 2.25, f + 0.4, -32.1, 0], [2, x + 1.7, 2.45, -33.9, x + 2.0, 2.4, -33.2, 0], [2.9, x + 1.3, 2.42, -34.45, x + 1.98, 2.42, -34.45, 0], [1e6, x + 1.3, 2.42, -34.45, x + 1.98, 2.42, -34.45, 0]];
  G.lying = true;
  BODY.pose.up = gatherUp;
  gatherAfter(3, () => G.lying && gatherBeat(fact("gather.slept") ? "order" : "night"));
}
function gatherUp() {
  if (!GATHER.lying || !BODY.pose || BODY.pose.t < 2.9 || (STAGE.act && STAGE.act.gather && !INPUT.f && !INPUT.s)) return; // (E on something to do is not getting up)
  gatherActOff();
  GATHER.lying = false;
  const x = 38.5 + 3 * 3.45, e = bodyCam(1).eye; // prettier-ignore
  sfx("cloth", null, 0.6);
  bodyPose([[0, e[0], e[1], e[2], BODY.yaw, BODY.pitch, 0], [1, x + 1.6, 2.9, -33.5, 1.2, -0.5, 0], [2.2, x + 2.4, WALK.eye, -31.5, 1.57, -0.1, 0]], null);
  BODY.pose.legs = [[0, x + 1.3, 2.42, -34.45, x + 1.98, 2.42, -34.45, 0], [1, x + 1.9, 2.0, -33, x + 2.2, 1.2, -32.4, 0], [2.2, x + 2.4, 0.92, -31.5, x + 2.4, SELF.ankle, -31.5, 0]];
}
function gatherNight() {
  const G = GATHER, L = gatherL(), at = (t, fn) => gatherAfter(t, () => G.beat === "night" && fn()); // prettier-ignore
  G.nightT = 0;
  G.slept = false;
  if (!G.lying) { bodyPlace(51.2, -31.5, -2.2); } // prettier-ignore
  // the lamps go out one after the other, each with its switch
  L.r.forEach((l, i) => at(1.2 + i * 1.3, () => (sfx("switch", l.at, 0.9), (l.on = 0))));
  at(1, () => sfx("switch", [47, 3, -23], 0.6));
  gatherAfter(3.4, () => ((G.lamps ||= {}).rack = 0.05, gatherHour(23, true), sfx("switch", [29, 3, -23], 0.4)));
  score("grief", 4);
  at(5.2, () => ((G.sing = true), stageSub("Somebody sings, very low, no words. It has the pitch of the pipes.", null, 4.6)));
  at(11, () => stageSub("Under it, two voices, going away. Something heavy is lifted aside, and hangs back.", null, 5));
  at(16, () => stageSub("Lisk sees that you are awake. She doesn't stop singing.", null, 3.6));
}
// lying there: shut your eyes when you want to; or your legs over the edge. Who only lies there falls asleep
function gatherNightTick(dt) {
  const G = GATHER, choir = isFrom("choir") && !G.sung && stageSeen([44.6, 1.2, -28], 0.4, 20), want = !G.lying || !BODY.pose || BODY.pose.t < 3 ? "" : choir ? "sing" : "sleep"; // prettier-ignore
  G.nightT = (G.nightT || 0) + (G.lying ? dt : 0);
  if (STAGE.act && STAGE.act.gather && STAGE.act.gather !== want && !STAGE.act.on) gatherActOff();
  if (!want || G.slept || STAGE.act || G.nightT < 12) return;
  if (G.nightT > 55) return void ((G.slept = true), gatherSleep());
  if (want === "sing") gatherAct({ gather: "sing", say: "Sing under her, a third lower", secs: 1.5, done: k => { if (!k) return; G.sung = true; if (typeof folkTrust === "function") folkTrust("lisk", 1); stageSub("She opens her eyes. Then she leaves the low part to you, and breathes for once.", null, 4.6); } }); // prettier-ignore
  else gatherAct({ gather: "sleep", say: "Shut your eyes", secs: 1.6, done: k => k && ((G.slept = true), gatherSleep()) });
}
function gatherSleep() {
  const G = GATHER;
  G.lying = true;
  stageFade(0, 1.6);
  gatherAfter(2.4, () => {
    factSet("gather.slept");
    G.sing = false;
    gatherHour(7.6, true);
    gatherToll("Nine. Good morning. My gallery, when you've washed.", 3.6);
    gatherAfter(1.6, () => (stageFade(1, 2.4), (G.lying = true), BODY.pose || bodyPlace(51.2, -31.5, GAT_S0), gatherAfter(1, () => (BODY.pose && (BODY.pose.t = Math.max(BODY.pose.t, 3)), gatherActOff(), gatherUp(), gatherBeat("order")))));
  });
}
// in the still, behind the blanket: two people who thought nobody would come
function gatherStillTalk() {
  const T = typeof folkTrust === "function" ? folkTrust : () => {}, both = n => (T("oru", n), T("ammet", n)); // prettier-ignore
  factSet("gather.duct");
  gatherTalk("oru", {
    start: "a",
    nodes: {
      a: {
        say: ["...It's nine. Let it in, or let it out, but shut the blanket.", "Say something, Nine. Say it loudly. Go on."],
        opts: [["Toll!", "loud"], ["(Whisper) Why?", "why"], ["I didn't see anybody here", "blind", () => both(1)], ["The count at the lane guard changes at four. Yours doesn't change at all", "guard", () => both(1), folkIfHas("guard", "Guard")], ["You left the grate wet. Anybody can see where you go", "thief", () => both(1), folkIfHas("thief", "Thief")]],
      },
      loud: { say: ["(Nothing. No tone, no voice. Ammet has stopped breathing.)", "...You've got a nerve. Now you know, too. The steam sits on it, and the iron does the rest. In here you've got no number."], next: "b", run: () => both(1) },
      why: { say: ["Because nothing happens. That's why. Steam on the ring and iron all round. She hears a pot boiling.", "We come here to say things out loud. Mostly it's about food."], next: "b" },
      blind: { say: ["Good answer. It's the one I'd have given.", "The steam sits on it, and the iron does the rest. In here you've got no number."], next: "b" },
      guard: { say: ["...No. It doesn't. Hadek walks it in the same order every night. I've got it down.", "You'd better sit. In here you've got no number. Steam and iron, she hears a pot boiling."], next: "b" },
      thief: { say: ["(Ammet looks at Oru. Oru looks at his feet.)", "Forty years I've been careful. Wipe it when you go. In here you've got no number, that's what it's for: steam and iron."], next: "b" },
      b: { say: ["I'll say one thing and then you go to bed. Look at the wall behind you. Somebody drew it before my time.", "That line on top. We don't know what it's for. We only know it never gets any shorter."], opts: [["I'll look at it", null], ["Which of you made these?", "made"]] },
      made: { say: ["(Ammet lifts her hand, as if somebody had called her number.)", "And then she put one on me, with the first one I got right. Go to bed, Nine."] },
    },
  }, () => { if (typeof ringLearn === "function") ringLearn("steam"); gatherBack("oru"); gatherBack("ammet"); }); // prettier-ignore
}
// Hadek walks his round at night with a lamp; he sees what is in front of him
function gatherWatch(dt) {
  const G = GATHER, p = gatherWho("hadek"); // prettier-ignore
  if (!G.night || !p || p.hidden || BODY.pose || TALK.on || STAGE.on || !["night", ""].includes(G.beat)) return void (G.seenT = 0);
  const x = BODY.x - p.pos[0], z = BODY.z - p.pos[2], d = len2(x, z), ahead = Math.abs(turnTo(p.yaw, Math.atan2(z, x))) < 0.8, low = BODY.low > 0.5; // prettier-ignore
  const sees = BODY.y < 3 && ((ahead && d < (low ? 5 : 11)) || d < 1.6) && seesYou(p.pos[0], 1.6, p.pos[2]);
  if ((G.spare = (G.spare || 0) - dt) > 0) return;
  G.seenT = clamp((G.seenT || 0) + (sees ? dt : -dt * 0.5), 0, 2);
  if (sees && G.seenT > 0.3 && gatherOnce("who" + Math.floor(time / 9))) gatherSay("hadek", "Who's that?", 1.4);
  if (G.seenT > 1.3) {
    G.seenT = 0;
    factAdd("gather.caught", 1);
    const n = fact("gather.caught");
    gatherTalk("hadek", { start: "a", nodes: { a: { say: [n > 1 ? "Nine. Again." : "Nine. It's night.", n > 1 ? "I write it down the third time. That's not a threat, it's how many lines the page has." : "I didn't see you. I see you the second time."], opts: [["I couldn't sleep", "b"], ["(Go to bed)", null]] }, b: { say: ["Nobody can. We lie down anyway."] } } }, () => { // prettier-ignore
      // he walks behind you with his lamp till you are through the door. Not going costs you a line in the book, no more
      gatherSay("hadek", "Door three. I'm behind you.", 2);
      G.spare = 26;
      const p = gatherTake("hadek");
      if (p) gatherWalk(p, 47, -20.2, GAT_N0, 0.9);
      gatherAfter(16, () => (gatherBack("hadek"), gatherRoomOf(BODY.x, BODY.z) === "rack" && gatherSay("hadek", "Lie down.", 1.4)));
    });
  }
}

// ---- her first order ----
function gatherOrder() {
  const G = GATHER, done = how => () => (factSet("gather.first", how), gatherBeat("car")); // prettier-ignore
  const say1 = G.asked ? ["You've had a day to look at it. So have I.", "The Old Wind. One valve, as wide as a room. Will you go?"] : ["Come round here, where the light is. This is a page from a ship that was already old when I was small. The Old Wind.", "She breathes. In and out, three times a minute, for nobody. There's one valve that does it. I want it in there, in that hole in her side."];
  let ended = "";
  gatherTalk("toll", {
    start: "a",
    nodes: {
      a: { say: say1, opts: [["I'll fetch it", "yes", () => (ended = "yes")], ["What do I get for it?", "price"], ["What if somebody lives there?", "who"], ["No", "no", () => (ended = "no")]] },
      who: { say: ["Nobody lives there. She's been off the count for sixty years.", "If I'm wrong you'll hear it before I do. Then tell me. I'd rather know."], opts: [["I'll fetch it", "yes", () => (ended = "yes")], ["What do I get for it?", "price"], ["No", "no", () => (ended = "no")]] },
      price: { say: ["That's a fair thing to ask. Hadek never did.", "Not the ring. Something I can give."], opts: [
        ["A second lamp in the rack, and more in the pot", "food", () => ((ended = "price"), factSet("gather.price", "food"), typeof folkTrust === "function" && ["nell", "jory", "lisk"].forEach(i => folkTrust(i, 1)))],
        ["Longer out there. Half as long again", "time", () => ((ended = "price"), factSet("gather.price", "time"))],
        ["Let Bett work on my ship", "ship", () => ((ended = "price"), factSet("gather.price", "ship"), typeof folkTrust === "function" && folkTrust("bett", 1))],
      ] },
      food: { say: ["For them. Not for you.", "Nell! ...It's done. You'll see it tonight. I'm putting that on your label."] },
      time: { say: ["I'll let the string out. Half as much again.", "It's not kindness. I'd like you to come back without having hurried."] },
      ship: { say: ["She's yours. She's only standing on my floor.", "Bett may have her at night. I won't ask what for, and you won't think I didn't notice."] },
      yes: { say: ["Good. Door six, and Quill puts you down as out.", "The ring will tell you when it's time. Do listen to it. I only have the one of you."] },
      no: { say: G.asked ? ["No. All right. I count to three, and then I put my thumb on it. I don't enjoy that. One."] : ["No.", "Then nobody goes, and nobody eats at noon. I don't take it out on you. I take it out on the pot. Come back when you've looked at them."] },
    },
  }, () => {
    if (ended === "yes" || ended === "price") return done(ended)();
    if (!ended) return void ((G.ordered = false), gatherBack("toll", true), gatherTake("toll"));
    // no. Nobody eats; you see it
    G.asked++;
    if (G.asked > 1) {
      factSet("gather.first", "no");
      if (typeof ringHold === "function") ringHold({ secs: 6, done: () => G.beat === "car", say: "" });
      hudTell("Three breaths. The whole gallery hums with it.", 3);
      return gatherAfter(4.6, () => { if (typeof ringCalm === "function") ringCalm(); gatherToll("...No. I don't do that one. Go and stand in the car, please. Look at it from there.", 5); factAdd("folk.toll", -1); gatherBeat("car"); }); // prettier-ignore
    }
    factSet("gather.refused");
    // (a moment later: Folk gives whoever talked back to their day first)
    gatherAfter(0.4, () => {
    G.empty = true;
    gatherHour(12.2, false);
    G.phase = "meal";
    for (const id of ["oru", "ammet", "lisk", "jory", "quill", "bett", "hadek"]) gatherSet(id);
    hudLine("Door 2: noon");
    G.noon = 1;
    });
  }); // prettier-ignore
}
// noon with nothing in the bowls
function gatherNoon() {
  const G = GATHER;
  if (G.noon !== 1 || gatherRoomOf(BODY.x, BODY.z) !== "mess") return;
  G.noon = 2;
  gatherL().bowls.forEach(m => (m.hidden = true));
  for (const id in GAT_DAY) { const p = gatherWho(id); if (p && !p.hidden && !p.sitting) continue; if (p && !p.hidden) personLook(p, "you"); } // prettier-ignore
  gatherAfter(1.4, () => gatherSay("nell", "Pot's shut. ...I've been told.", 2.6));
  gatherAfter(5, () => gatherSay("lisk", "It's all right. It's happened before. Sit, or go, but don't stand there.", 4));
  gatherAfter(9.6, () => (gatherSay("jory", "...What was it, that she wanted?", 2.4), hudLine("Toll is still in the gallery"), (G.empty = false), (G.ordered = false), (G.noon = 0), (G.asked = 1))); // prettier-ignore
}

// ---------- coming home ----------
// why: "first" "lung" "quota" "eye" "last". then: called when what changed has been seen
function gatherGo(why = "first", then = null) {
  const G = GATHER;
  if (G.going === why && (G.join > 0 || (WORLD.next && WORLD.next.id === "gather" && WORLD.next.wait))) return void (then && (G.then = then)); // (you are on the way already)
  G.join = 0;
  WORLD.hurry = GAT_HURRY;
  Object.assign(G, { why, then, said: {}, ordered: false, talked: false, noon: 0, empty: false, shown: false, plain: false, give: false, lying: false, sing: false });
  if (!fact("ring.on") && typeof ringPut === "function" && !fact("break.free") && why !== "last") ringPut({ quiet: true });
  if (gatherIn()) return gatherCome();
  G.going = why; // (what the place remembers of the last time must not come over it)
  // it stands ready: over at once, and no black in between
  if (worldReady("gather")) return void worldJoin("gather", { then: () => gatherCome(true) });
  stageFade(0, 0.4);
  worldNear("gather", true);
  G.join = 0.6;
  // (it has to be made first: something to look at and to hear while you wait)
  worldAfter(0.5, () => {
    if (gatherIn()) return;
    if (why === "first") return stageSub("Warm air. A lamp, through your eyelids. Close by, somebody lays a fork down.", null, 5);
    stageTitle("The Gather", "", 5);
    if (why === "lung" || why === "eye") gatherToll(why === "eye" ? "I've got you on the line. Sit still, it swings a bit." : "There's your lamp. I've got you. Hands off the door till it stops.", 4);
  });
}
// (called every frame, in any place, while you wait in the black: nobody sees a frame there, so the making gets nearly all of it)
const GAT_HURRY = WORLD.hurry;
function gatherJoinTick(dt) {
  const G = GATHER;
  if (!(G.join > 0)) return;
  STAGE.fadeTo = 0;
  const go = () => ((G.join = 0), (WORLD.hurry = GAT_HURRY));
  if (gatherIn()) return go(), void gatherCome(true);
  if (STAGE.fade < 0.03) WORLD.hurry = 45;
  if ((G.join -= dt) > 0.05 || !worldReady("gather")) return void ((G.join = Math.max(0.05, G.join)), worldNear("gather", true));
  go();
  worldJoin("gather", { then: () => gatherCome(true) });
}
function gatherCome(black) {
  const G = GATHER;
  if (G.going) ((G.why = G.going), (G.shown = false));
  G.going = null;
  const why = G.why, beat = fact("gather.beat"), back = why === "first" && beat && beat !== "done"; // prettier-ignore
  if (G.place !== PLACE) gatherReady();
  if (STAGE.fade < 0.99 || STAGE.fadeTo < 1) stageFade(1, STAGE.fade < 0.3 ? 2.2 : 0.5);
  score("warm", 4);
  if (why === "first") {
    wholeStage(0);
    // (from the start again: what you did the last time is forgotten)
    if (!back) for (const k of ["jory", "cock", "slept", "line", "price", "first", "refused", "duct", "caught", "gift", "half", "day"]) delete LEDGER.facts["gather." + k];
    if (!back && black) (bodyPlace(19.6, 29, 0), gatherHour(6.5, true));
    else gatherHour({ work: 7.6, rack: 20.4, night: 23, order: 8.2, car: 8.6 }[beat] ?? 6.5, true);
    if (beat === "first") return gatherBeat("whole");
    // (breakfast is behind you as soon as you have chosen)
    if ((beat === "eat" || beat === "pump") && fact("gather.jory")) return gatherBeat(fact("gather.jory") === "help" && !fact("gather.cock") ? "pump" : "work");
    if (beat === "eat" || beat === "pump") return gatherBeat("eat");
    return gatherBeat(back ? beat : "walk");
  }
  const n = { lung: 1, quota: 2, eye: 3, last: 4 }[why];
  // out of a save, and she has it already: nothing happens twice
  if (!black && why === "eye" && G.beat === "home" && wholeNow() >= n) return (G.shown = true), (G.goal = n), then_();
  factAdd("gather.day", 1);
  if (black) {
    const car = why !== "quota";
    car ? bodyPlace(66.3, 14, Math.PI) : bodyPlace(2, 0.3, 0);
    if (car) gatherAfter(1.2, () => doorSet(PLACE.doors.car, true));
    sfx("gatseat", null, 0.7);
  }
  G.beat = "home";
  gatherHour({ lung: 16.5, quota: 9, eye: 17.4, last: 19.7 }[why], true);
  G.goal = n;
  if (why === "last") return wholeStage(4), (G.shown = true), then_(); // (Breakout films it)
  if (why === "lung" && fact("lung.end") === "left") return void ((G.empty = false), (G.shown = true), gatherToll("Come in. Eat. We don't talk about it tonight.", 3.6), (G.short = true), then_());
  if (why === "eye" && (fact("eye.end") === "burnt" || fact("eye.lens") === "none")) return void ((G.plain = true), gatherCrowd(), gatherToll("I put a plain pane in it. Come in. It's late.", 3.6));
  if (wholeNow() < n - 1) wholeStage(n - 1);
  if (wholeNow() < n) (wholeShow(n - 1, n), gatherCrowd());
  G.give = why === "lung" && gearHas("lungvalve") + gearHas("lungleaf") > 0;
  if (G.give) gatherGiveBegin();
}
const then_ = () => { const t = GATHER.then; GATHER.then = null; if (t) t(); }; // prettier-ignore
// what you carry out of the Old Wind: Hadek waits with it at the first stand, and you put it down yourself
function gatherGiveBegin() {
  const h = gatherTake("hadek");
  if (h) (personStand(h), (h.sitting = false), (h.sit = 0), armRest(h, 0, 0.1), armRest(h, 1, 0.1), personPlace(h, 36.5, 12.7, 1.9), personLook(h, "you"));
  hudLine("Hadek waits at the first stand");
}
function gatherGive() {
  const G = GATHER, leaf = !gearHas("lungvalve"); // prettier-ignore
  if (!G.give) return;
  G.give = false;
  for (const id of ["lungvalve", "lungleaf"]) gearHas(id) && gearTake(id, gearHas(id));
  const m = gatherL().part;
  m.hidden = false;
  sfx("gatplate", m.at, 1);
  hudLine("");
  gatherSay("hadek", leaf ? "Five and a half kilos. The paper says eleven." : "Eleven kilos. The frame came in on the line, an hour before you. This is the part that moves.", 4.2);
  gatherAfter(4.6, () => gatherToll(leaf ? "Then she breathes with one. Hang it, Hadek." : "Carefully. Both hands.", 2.8));
  gatherAfter(6.4, () => ((m.hidden = true), gatherShow()));
}
// what is new is shown when you walk into the hall
function gatherHomeTick() {
  const G = GATHER;
  if (G.beat !== "home" || G.shown || STAGE.on || TALK.on || BODY.pose) return;
  if (gatherRoomOf(BODY.x, BODY.z) !== "hall" || G.give || !gatherL().part.hidden || G.hang) return;
  gatherShow();
}
function gatherShow() {
  const G = GATHER;
  G.shown = true;
  if (G.plain) {
    // nothing goes in tonight. They stand there all the same, and look at the pane; and so do you, or not
    gatherCrowd();
    hudLine("Look up at her");
    const seen = () => stageSeen([GAT_X, 26, 0], 0.6);
    return worldWhen(t => (t > 1.5 && seen()) || t > 12, () => (hudLine(""), gatherSay("oru", "She's got one eye shut.", 2.4), gatherAfter(3.4, () => gatherSay("lisk", "Then she can sleep.", 2)), gatherAfter(6, () => { for (const id in GAT_LOOK) gatherBack(id); then_(); }))); // prettier-ignore
  }
  G.half ? wholeHang(1, then_, true) : wholeStage(G.goal, true, then_);
  gatherCrowd();
}
// she names a piece, you go to the car (for whoever wants to send you out again)
const gatherSend = () => (hudLine("The line room, door 6: the car"), doorSet(PLACE.doors.car, true));

// ---------- the place has just been opened ----------
function gatherReady() {
  const G = GATHER, P = PLACE, L = P.L, D = P.doors, U = P.uses; // prettier-ignore
  Object.assign(G, { place: P, turned: false, hang: null, look: null, fist: null, handOn: null, flare: 0, small: 0, ride: null, lamps: null, k: {} });
  for (const id in G.folk) G.folk[id] = {};
  for (const k in D) if (!U.some(u => u.door === D[k])) doorUse(D[k]);
  G.stops = raidStop(24.0, GAT_G, -0.85, 24.4, GAT_G + 1.1, 0.85);
  const use = (at, near, say, go, touch, more = {}) => U.push({ at, near, say: () => (TALK.on || stageHolds() ? "" : val(say) || ""), go, ...(touch ? { touch: { at: touch[0], n: touch[1], form: touch[2] || "flat", hold: touch[3] || 0.35 } } : {}), ...more }); // prettier-ignore
  G.use = use;
  // the doors that are not yours
  const lock = d => U.find(u => u.door === d);
  Object.assign(lock(D.mast), { say: () => (fact("gather.mast") ? (D.mast.want ? "Close" : "Open") : "Try the door") });
  const tug = lock(D.ship), mayTug = () => !QUEST.on || (typeof quotaMoored === "function" ? quotaMoored() : !!fact("grand.lung")); // prettier-ignore
  D.ship.leads = true;
  tug.say = () => (TALK.on ? "" : mayTug() ? "Aboard the Marrow" : "Try the door");
  tug.say2 = null;
  tug.go = () => {
    if (!mayTug()) return ((D.ship.shake = 0.45), sfx("locked", D.ship.at), hudTell("Bett's boat. Shut."));
    if (G.toTug || BODY.x > 0) return;
    G.toTug = true;
    doorSet(D.tail, false), worldNear("tug", true);
    worldWhen(() => D.tail.open === 0 && worldReady("tug"), () => worldJoin("tug", { move: [0, 0, 0], then: () => ((G.toTug = false), PLACE.doors && doorSet(PLACE.doors.ship, true)) }));
  };
  const car = lock(D.car), carMay = () => !QUEST.on || (G.beat === "car" && QUEST.step === "gather") || !!fact("quota.done"); // prettier-ignore
  D.car.guard = () => (carMay() ? "" : "Not without a number on the board.");
  void car;
  use([66.9, 1.4, 12.85], 2.2, () => (G.ride || G.leaving || !L.car.in() ? "" : G.beat === "car" && QUEST.step === "gather" ? "Pull the lever" : ""), gatherLeave, [[66.9, 1.5, 12.84], [0, 0, 1], "hook", 0.6]);
  // the people
  for (const id in GAT_DAY) {
    const face = [0, 0, 0];
    U.push({ who: id, near: 2.5, off: () => { const p = gatherWho(id); return !p || p.hidden || QUEST.step === "breakout"; }, at: () => { const p = gatherWho(id); return p ? vset(face, p.neck.p[0], p.neck.p[1] + 0.08, p.neck.p[2]) : [0, -50, 0]; }, say: () => gatherTalkWords(id), go: () => gatherTalkGo(id) }); // prettier-ignore
  }
  use([35.6, 0.75, 11.8], 2.4, () => (G.give && G.beat === "home" && !BODY.pose ? (gearHas("lungvalve") ? "Set the valve down" : "Set the leaf down") : ""), gatherGive, [[35.6, 0.66, 11.8], [0, 1, 0], "flat", 0.6]);
  use([45.6, 1.5, 33.6], 2.3, () => (fact("lung.end") && fact("lung.end") !== "left" ? "Read the label: the Old Wind" : ""), () => { gatherFind("wind"); hudTell({ out: "One valve, from the Old Wind. Aboard: nineteen. Behind it somebody has written, in another hand: here.", stay: "One valve, from the Old Wind. Aboard: nineteen, breathing. The word breathing has a line under it.", thin: "One leaf of a valve, from the Old Wind. Aboard: nineteen. There is room left for a second number, and it is empty.", lost: "One valve, from the Old Wind. Aboard: nobody. The word nobody is written over another word, and you can still feel that one with your thumb." }[fact("lung.folk")] || "One valve, from the Old Wind.", 6); }); // prettier-ignore
  // a plate to carry, and where it goes
  use([47.8, 0.95, 20.2], 2.4, () => (G.beat === "work" && G.job && !G.job.on ? "Take a plate" : ""), gatherPlateUp);
  use([45.6, 0.8, 10.6], 2.4, () => (G.beat === "work" && G.job && G.job.on ? "Set it down" : ""), gatherPlateDown);
  // seat nine, bunk nine
  use([31, 0.8, -28.6], 2.3, () => (BODY.pose || BODY.z < -28.4 || G.empty ? "" : G.beat === "eat" || G.phase === "meal" ? "Sit down at nine" : ""), gatherSit);
  use(() => vset(GATB, clamp(BODY.x, 50, 51.9), 2.0, -32.75), 2.9, () => (BODY.pose ? "" : G.beat === "rack" || G.beat === "night" ? "Lie down" : G.phase === "night" || G.phase === "eve" ? "Sleep till morning" : ""), () => (G.beat === "rack" ? gatherLie() : G.beat === "night" ? (gatherLie2(), 0) : gatherNap()));
  // the cock on the steam main
  use([56.1, 1.1, -28.2], 2, () => (G.beat === "pump" ? "Shut the cock with him" : ""), () => {
    sfx("gatvalve", [56.2, 1.1, -28.2], 1);
    const p = gatherWho("jory");
    gatherAfter(0.8, () => (p && p.ring && (p.ring.fast = 0), sfx("gatvalve", [56.2, 1.2, -28.2], 0.5), gatherSay("jory", "Every morning I shut it. Every morning it's open.", 3.4)));
    gatherAfter(4.8, () => (gatherSay("jory", "Something back there wants it open.", 2.4), factSet("gather.cock"), gatherBeat("work")));
  }, [[56.15, 1.2, -28.2], [-1, 0, 0], "hook", 0.8]);
  // blanket and grates
  G.aside = [];
  const away = (m, to, stop) => () => ((m.aside = true), G.aside.push(m.name), sfx("rattle", m.at, 0.7), vset(m.at, ...to), stop && stop(false));
  G.gates = { grate: raidStop(56.3, 0, -31.6, 56.46, 1.22, -30.4), grate2: raidStop(64.4, 0, -21.0, 65.6, 1.22, -20.86), grate3: raidStop(64.4, 0, -8.14, 65.6, 1.22, -8.0) };
  use([56.2, 1.1, -31], 1.9, () => (L.rug.aside ? (L.grate.aside ? "Let the blanket hang" : "Take the grate off") : "Lift the blanket"), () => {
    if (!L.rug.aside) ((L.rug.aside = true), sfx("cloth", L.rug.at, 0.8), (L.rug.hidden = true));
    else if (!L.grate.aside) away(L.grate, [56.3, 0, -32.6], G.gates.grate)();
    else ((L.rug.aside = false), (L.rug.hidden = false), sfx("cloth", L.rug.at, 0.7));
  }, [[56.25, 1.05, -31.2], [-1, 0, 0], "hook", 0.4]);
  use([65, 0.7, -21.2], 1.9, () => (L.grate2.aside ? "" : "Push the grate out"), away(L.grate2, [63.6, 0, -20.86], G.gates.grate2), null);
  use([65, 0.7, -20.7], 1.9, () => (L.grate2.aside ? "" : "Take the grate off"), away(L.grate2, [63.6, 0, -20.86], G.gates.grate2), null);
  use([65, 0.7, -8.3], 1.9, () => (L.grate3.aside ? "" : fact("eye.saw") || G.way ? "Take the grate off" : "Look through the grate"), () => {
    if (fact("eye.saw") || G.way) return away(L.grate3, [66.3, 0, -8.14], G.gates.grate3)();
    hudTell("A thick mast of lattice, straight up through the roof. A fork stands in it as tall as you are. It hums the note in your neck. The grate is welded at one corner.", 6);
    gatherFind("mast");
  }, null);
  // the bells answer
  for (const i of [2, 9, 13, L.bells.length - 1]) { const b = L.bells[i]; if (b.at[1] - b.R * 1.2 > 2.7) continue; use([b.at[0], b.at[1] - b.R * 1.2, b.at[2]], 2.2, "Ring it", () => (gatherBellHit(i, 0.9), factSet("gather.bell"), gatherAfter(0.9, () => gatherRing(0.6)), G.phase !== "night" && gatherOnce("bell") && gatherAfter(2, () => gatherToll(["That one's the Lantern Kay. Eleven people. I found the bell first.", "They all ring. I wouldn't keep one that didn't."][Math.floor(2 * Math.random()) % 2], 4))), [[b.at[0] + b.R, b.at[1] - b.R * 1.2, b.at[2]], [1, 0, 0], "flat", 0.2]); } // prettier-ignore
  // what there is to find
  for (const [id, at, near, words, tell] of GAT_FINDS) use(at, near, () => (fact("gather.found." + id) ? "" : words), () => (gatherFind(id), hudTell(val(tell), 6)));
  // Jory does not forget it
  const owed = () => ["help", "spoke", "bread"].includes(fact("gather.jory")) && fact("gather.day") > 1 && !fact("gather.gift");
  L.gift.hidden = !owed();
  use([50.1, 2.0, -33.3], 3, () => (owed() && !BODY.pose ? ((L.gift.hidden = false), "Look what lies on your bunk") : ""), () => (factSet("gather.gift"), (L.gift.hidden = true), sfx("cloth", null, 0.5), hudTell("Half a heel of bread, saved from somebody's own bowl, wrapped in an old label. On the label is an 8, crossed out, and a 9.", 6)));
  for (const m of [L.hood, L.cage, L.winch, L.crank]) m.hidden = false;
  L.cageline.hidden = false;
  L.bent.hidden = fact("gather.held") !== false;
  L.crane.put(L.cage, ...[GAT_CAGE[0], 0, GAT_CAGE[1]], 0), L.crane.put(L.cageline, GAT_CAGE[0], 35.9, GAT_CAGE[1], 0, 33.7);
  gatherCageWalls(false);
  wholeShow(wholeNow());
  gatherHour(G.hour, true);
}
// the lever: the step is over, and you stand in the car: whoever comes next takes it from there
function gatherLeave() {
  const G = GATHER;
  G.leaving = true;
  sfx("switch", null, 0.8);
  doorSet(PLACE.doors.car, false);
  gatherAfter(1, () => (sfx("gatcar", null, 0.9), stageShake(0.4, 1.4), hudLine("")));
  gatherAfter(3.2, () => stageShake(0.15, 1.6));
  gatherAfter(2.4, () => gatherToll(fact("gather.first") === "no" ? "Thank you. I know what that cost." : "Don't hurry. Hurry is how I lose people.", 3.4));
  gatherAfter(6.4, () => ((G.leaving = false), factSet("gather.beat", "done"), (G.beat = "done"), grandDone("gather")));
}
const GAT_FINDS = [
  ["nine", [51.7, 1.95, -33.3], 2.3, "Look at the frame", "Nine strokes in the steel, very neat, and under them a small ring with a line through it. The one who slept here before you pulled the plate up to the bunk on every side. All that iron, close round the head."],
  ["handle", [50.1, 1.6, 22.7], 2.1, "Look at the door handle", "A plain handle on a nail. It is the only thing in the whole gallery without a label."],
  ["mine", [52.4, 1.55, 33.6], 2.3, "Read the newest label", () => "The ink is still wet. It is off your own ship: your own lock door, the paint you put on yourself. It says a number, and under it, small: " + (fact("gather.price") === "ship" ? "Bett has it, nights." : "runs well.")],
  ["wall", [66.8, 1.6, -29.8], 2.4, "Look at the scratches", "The yard, seen from the side, by somebody who can't have seen it from there. On top of it one thin line, struck through twice, so deep that it nearly goes through the plate."],
  ["strokes", [20.7, 1.5, -9.2], 2.3, "Look at the strokes", "Bangs. Every one he has heard, in fives. Two of them have a small circle round them. Dace is the last one."],
  ["window", [22.6, 6.4, 19.9], 2.4, "Look out over the dead", "From up here you see past them. Very far off, where the dark is a little less dark, there is a grain of light, and it is moving with you. That is everybody."],
  ["board", [57.2, 1.6, 16.8], 2.2, "Read the board", "Numbers down the side, strokes behind them: how often out, how often back. Behind seven is one stroke in red chalk, and nothing after it. Your nine is written there already."],
  ["dummy", [65.9, 1.5, -12.3], 2.2, "Look at what is left of it", "It was a trial. The bolts went into the wall behind it as far as a finger is long. The first ring she made, it says, was meant to find people who got lost."],
]; // prettier-ignore
const gatherFind = id => fact("gather.found." + id) || (factSet("gather.found." + id), sfx("pickup", null, 0.3));
// what stands at the dot, and what then happens
function gatherTalkWords(id) {
  const G = GATHER, p = gatherWho(id); // prettier-ignore
  if (TALK.on || BODY.pose || stageHolds() || (G.folk[id] || {}).mine && G.beat !== "order") return "";
  if (G.beat === "night" && (id === "oru" || id === "ammet") && !fact("gather.duct")) return "Go closer";
  if (["walk", "first", "whole", "line", "order", "pump"].includes(G.beat) && (id === "toll" || id === "hadek" || id === "jory")) return "";
  void p;
  return typeof folkSayUse === "function" ? folkSayUse(id) : "Talk to " + (FOLK[id] ? FOLK[id].name : id);
}
function gatherTalkGo(id) {
  const G = GATHER;
  if (G.beat === "night" && (id === "oru" || id === "ammet") && !fact("gather.duct")) return gatherStillTalk();
  if (typeof folkTalk !== "function") return;
  const p = gatherWho(id), a = SCENES.actors[id], d = G.folk[id]; // prettier-ignore
  if (!p) return;
  d.mine = true;
  delete SCENES.actors[id];
  if (!folkTalk(id, () => { d.mine = false; if (a && gatherWho(id) === p && !SCENES.actors[id]) { SCENES.actors[id] = a; a.A.fresh = true; if (a.loop) a.i = 0; } })) ((d.mine = false), (SCENES.actors[id] = a)); // prettier-ignore
}
// lie down again in the first night: it ends it
function gatherLie2() {
  gatherLie();
  GATHER.beat = "nap"; // (so that lying down does not begin the night again)
  gatherAfter(3.2, () => ((GATHER.beat = "night"), gatherSleep()));
}
function gatherNap() {
  stageFade(0, 1.2);
  gatherAfter(1.8, () => (gatherHour(7.6, true), bodyPlace(51.2, -31.5, GAT_S0), factAdd("gather.day", 1), stageFade(1, 2)));
}

// ---------- every frame in the yard ----------
function gatherTick(dt) {
  const G = GATHER, L = gatherL(); // prettier-ignore
  if (G.place !== PLACE) return;
  G.t += dt;
  if (!G.turned) ((G.turned = true), (SPACE.ship.yaw = GAT_YAW));
  // the hours go by themselves, slowly, but not in the first day: there they go with what happens
  if (G.beat === "home" || !QUEST.on || QUEST.step === "quota") { const was = G.phase; G.hour = (G.hour + dt / 75) % 24; if (gatherPhase(G.hour) !== was && !STAGE.on) gatherHour(G.hour, false); } // prettier-ignore
  gatherLamps(dt);
  gatherCraneTick(dt);
  gatherBells(dt);
  gatherScales(dt);
  gatherDoorsTick(dt);
  gatherWatch(dt);
  gatherNoon();
  gatherRailTick();
  gatherBits(dt);
  if (G.look) gatherFirstTick(dt);
  if (G.hang) gatherHangTick(dt);
  gatherHomeTick();
  if (QUEST.step === "quota" && fact("quota.runs") === 1 && !fact("gather.half") && wholeNow() === 1 && G.shown && !G.hang) Object.assign(G, { half: true, beat: "home", shown: false, goal: 1 });
  if (fact("quota.done") && wholeNow() < 2 && G.why !== "quota" && G.beat !== "quota" && QUEST.step === "quota") (Object.assign(G, { why: "quota", beat: "home", shown: false, goal: 2 }), wholeNow() < 1 && wholeStage(1));
  // the valve breathes once she has it: her petals turn a little, and her side goes warm
  const n = wholeNow(), T = G.t; // prettier-ignore
  if (n >= 1) { const b = 0.5 - 0.5 * Math.cos(T * 0.314 * 2), a = b * 0.5, M = L.valve.mat; M[0] = Math.cos(a), M[1] = Math.sin(a), M[4] = -Math.sin(a), M[5] = Math.cos(a), (L.core[0].on *= 0.8 + 0.35 * b); if (b > 0.98 && !G.breath && len2(BODY.x - GAT_X, BODY.z) < 26) ((G.breath = true), sfx("gatbreath", [GAT_X, 12, 5], 0.4)); if (b < 0.1) G.breath = false; } // prettier-ignore
  // ten small lamps at the mast's foot blink with the rings
  L.ringLamps.forEach((m, i) => (m.hidden = (T * 0.9 + i * 0.37) % 3 < 0.14 || (typeof ringOn === "function" && fact("ring.dead"))));
  L.mast.on = fact("gather.mastdown") ? 0 : 0.7 + 0.3 * Math.max(0, Math.sin(T * 2));
  L.fire.on *= 0.85 + 0.15 * Math.sin(T * 7.3) * Math.sin(T * 3.1);
  // Lisk sings
  if (G.night && (G.singT = (G.singT || 0) - dt) < 0 && gatherWho("lisk") && !gatherWho("lisk").hidden) ((G.singT = 7.6), (G.verse = ((G.verse || 0) + 1) % 4), sfx("gatsing", gatherWho("lisk").head(), 0.8)); // prettier-ignore
  if (G.beat === "night" && gatherWho("oru") && fact("gather.duct") === undefined && gatherNearTo("oru", 2.2) && gatherOnce("still")) gatherSay("ammet", "Oru. Behind you.", 1.4);
  // (Folk's overheard scenes wait until the first day is over, and while everybody looks up)
  if ((QUEST.step === "gather" || (G.beat === "home" && !G.shown) || G.hang) && typeof FOLKG === "object") { if (FOLKG.scene) folkSceneStop(); FOLKG.sceneWait = Math.max(FOLKG.sceneWait || 0, 14); } // prettier-ignore
  if (QUEST.step === "gather") { const B = gatherOnBeat(); if (B) { if (B.hold && !TALK.on && G.folk[B.hold]) G.folk[B.hold].mine = true; if (B.tick && !STAGE.on) callSafe("gather " + G.beat, () => B.tick(dt)); if (typeof B.line === "function") hudLine(B.line()); } } // prettier-ignore
}
addEventListener("DOMContentLoaded", () => {
  const tick = worldTick;
  worldTick = dt => (GATHER.hang && !gatherIn() && gatherHangEnd(true), GATHER.turned && !gatherIn() && ((GATHER.turned = false), SPACE.ship.yaw === GAT_YAW && (SPACE.ship.yaw = 0)), gatherJoinTick(dt), gatherRideTick(dt), tick(dt));
  // home from the Long Look: the lens goes into her head (or a plain pane), and then it is the last night
  const night = breakGo;
  breakGo = () => {
    if (QUEST.step !== "breakout" || !fact("eye.end") || fact("gather.eyed") || breakOn()) return night();
    gatherGo("eye", () => worldAfter(wholeNow() > 2 ? 2 : 9, () => (factSet("gather.eyed", true), night())));
  };
  // longer out there, if that is what you asked for
  const rule = ringRule;
  ringRule = (o = {}) => rule(o.secs && (o.id === "quota" || o.id === "lung") && fact("gather.price") === "time" ? { ...o, secs: o.secs * 1.5 } : o);
  const s = STORY.find(s => s.id === "gather");
  if (s) Object.assign(s, { line: "", mark: () => { const B = gatherIn() && gatherOnBeat(); return B && B.mark && !STAGE.on ? B.mark() : null; } }); // prettier-ignore
});

// ---------- who is there; what the save keeps ----------
addLife("gather", () => {
  const G = GATHER, more = []; // prettier-ignore
  if (fact("lung.folk") === "out") for (const id of ["lungsefa", "lungdan", "lungmiri", "lungbo"]) if (FOLK[id]) more.push(id);
  if (fact("eye.senn") === "out" && FOLK.senn) more.push("senn");
  GAT_DAY.lungsefa ||= { work: () => ({ at: [24.6, -24.6, 0.8], do: [["look", [29, 1.4, -35]], ["wait", 9], ["look", null], ["wait", 4]] }), meal: () => GAT_EAT(10, 2), eve: () => ({ at: [36.4, 12.2, GAT_N0], do: [["look", [39, 12, 5]], ["wait", 12]] }), night: () => ({ gone: true }) };
  GAT_DAY.lungdan ||= { work: () => ({ at: [43, 14.6, GAT_N0], do: [["look", [39, 20, 0]], ["wait", 8], ["look", [39, 18, 22]], ["wait", 6]] }), meal: () => ({ at: [23.4, -28.2, 0], do: [['look', [29, 1.2, -29]], ['wait', 9]] }), eve: () => ({ at: [30.6, 18.3, GAT_S0], do: [["look", [36, 16, 22]], ["wait", 12]] }), night: () => ({ gone: true }) };
  GAT_DAY.senn ||= { work: () => ({ at: [36, 32, GAT_S0], do: [["touch", 1, [36, 1.3, 33.8], [0, 0, 1], 0.9, 0.2, "palm", [0, 1, 0]], ["wait", 5], ["rest", 1, 0.8], ["walk", [[33.6, 32]], 0.4, GAT_S0], ["wait", 4], ["walk", [[36, 32]], 0.4, GAT_S0]] }), meal: () => GAT_DAY.senn.work(), eve: () => ({ at: [36, 32, GAT_S0], do: [["wait", 5]] }), night: () => ({ at: [33.6, 32, GAT_S0], do: [["look", [33.6, 1.4, 33.8]], ["wait", 14]] }) };
  // (the child listens to the valve: she counts its breath, and Bo keeps the beds in order)
  GAT_DAY.lungmiri ||= { work: () => ({ at: [36.4, 13.2, GAT_N0], do: [["look", [39, 12.4, 5]], ["wait", 7], ["touch", 1, [36.55, 0.86, 12.9], [0, 0, -1], 0.5, 0.2, "pinch"], ["wait", 1], ["rest", 1, 0.5], ["wait", 4], ["walk", [[34.6, 14.2]], 0.7, GAT_N0], ["wait", 5], ["walk", [[36.4, 13.2]], 0.7, GAT_N0]] }), meal: () => ({ at: [33.9, -25.9, GAT_N0], do: [["look", [31, 1, -29]], ["wait", 6], ["look", [33, 1.2, -27.8]], ["wait", 5]] }), eve: () => ({ at: [23.6, 7.4, Math.PI], do: [["look", [21.4, 0.3, 7]], ["wait", 9]] }), night: () => ({ gone: true }) };
  GAT_DAY.lungbo ||= { work: () => ({ at: [23.2, 5.2, Math.PI], do: [["look", [21.2, 0.2, 5]], ["wait", 5], ["walk", [[23.2, 9.6]], 0.6, Math.PI], ["look", [21.2, 0.2, 9.4]], ["wait", 6], ["walk", [[23.2, 14.6]], 0.6, Math.PI], ["wait", 5], ["walk", [[23.2, 5.2]], 0.7, Math.PI]] }), meal: () => ({ at: [35.6, -28.4, 2.8], do: [["look", [30, 1, -29]], ["wait", 8]] }), eve: () => ({ at: [23.4, 4.4, 0], do: [["look", [30, 8, 1]], ["wait", 9]] }), night: () => ({ gone: true }) };
  const ids = ["toll", "hadek", "oru", "ammet", "lisk", "nell", "quill", "jory", "bett", "sethe", ...more].filter(id => FOLK[id]);
  void G;
  return {
    people: ids.map(id => ({ id, ...(typeof folkLook === "function" && id === "sethe" ? folkLook("sethe") : FOLK[id]), x: (GAT_AT[{ toll: "whole.toll", hadek: "quay.hadek" }[id]] || GAT_AT["rack." + (1 + (ids.indexOf(id) % 10))])[0], z: (GAT_AT[{ toll: "whole.toll", hadek: "quay.hadek" }[id]] || GAT_AT["rack." + (1 + (ids.indexOf(id) % 10))])[1], yaw: 0, ring: !["toll", "lungsefa", "lungdan", "lungmiri", "lungbo", "senn"].includes(id) })),
    items: [], furniture: [], scenes: {},
    keeps: { gather: { save: () => ({ hour: +GATHER.hour.toFixed(2), beat: GATHER.beat, why: GATHER.why, shown: GATHER.shown && !GATHER.hang, goal: GATHER.goal, half: !!(GATHER.half && GATHER.hang), aside: GATHER.aside || [] }), load: s => gatherLoad(s) } },
  }; // prettier-ignore
});
function gatherLoad(s) {
  if (!s || !gatherIn()) return;
  const G = GATHER, L = gatherL(), at = { grate: [56.3, 0, -32.6], grate2: [63.6, 0, -20.86], grate3: [66.3, 0, -8.14] }; // prettier-ignore
  for (const k of s.aside || []) {
    if (!L[k] || !at[k]) continue;
    if (!G.aside.includes(k)) G.aside.push(k);
    ((L[k].aside = true), vset(L[k].at, ...at[k]), G.gates && G.gates[k](false));
  }
  if (QUEST.step === "gather" || G.going) return; // (its own beat has set the rest)
  Object.assign(G, { beat: s.beat === "home" ? "home" : "", why: s.why, shown: s.shown, goal: s.goal, half: !!s.half });
  // (saved up in the cradle: you stand beside it, and it is to be done yet)
  if (BODY.y > 0.4 && len2(BODY.x - GAT_CAGE[0], BODY.z - 5) < 5) bodyPlace(41, 12.4, GAT_N0, 0);
  gatherHour(s.hour, true);
}
PARTS.push(["The Gather, to walk about in", "gather", "Toll's yard, and nobody to tell you what to do · E use, talk · C crouch"]);
BEDS.gather = { tones: [65.4, 98, 130.8], air: 0.9, dark: 230, people: 0.12, loud: 1 };
Object.assign(SFX, {
  gatbell: (k, v) => { const f = 150 + 70 / Math.max(0.1, GATHER.bell || 0.3); for (const [m, a, d] of [[1, 0.22, 3.4], [2.01, 0.09, 2.2], [2.74, 0.06, 1.5], [0.5, 0.1, 4]]) k.tone("sine", f * m, f * m * 0.998, d, a, 0, 0.003); k.nz(0.03, 3000, 900, 0.1); }, // prettier-ignore
  gatscratch: k => { for (let i = 0; i < 3; i++) k.nz(0.09, 2600, 1500, 0.09, "bandpass", 3, i * 0.16, 0.01); },
  gatplate: k => (k.tone("sine", 78, 60, 0.3, 0.3), k.nz(0.09, 600, 200, 0.2)),
  gatwinch: k => { k.tone("sawtooth", 47, 58, 3.4, 0.05, 0, 0.5, 300); for (let i = 0; i < 15; i++) k.nz(0.03, 1500, 700, 0.07, "bandpass", 4, 0.2 + i * 0.21, 0.002); }, // prettier-ignore
  gathorn: k => (k.tone("sawtooth", 98, 96, 1.5, 0.16, 0, 0.06, 620), k.tone("sawtooth", 147, 145, 1.4, 0.1, 0.03, 0.06, 700), k.tone("sine", 49, 48, 1.6, 0.25, 0, 0.05)),
  gatseat: k => (k.tone("sine", 52, 26, 1.6, 0.7), k.nz(0.3, 900, 120, 0.4), k.tone("triangle", 143, 139, 2.6, 0.09), k.nz(1.2, 400, 100, 0.12, "lowpass", 0.7, 0.2)),
  gatcar: k => (k.tone("sawtooth", 38, 61, 5, 0.06, 0, 1, 260), k.nz(5, 180, 420, 0.13, "lowpass", 0.8, 0, 0.9), k.tone("sine", 55, 82, 4.6, 0.12, 0.2, 1)),
  gatvalve: k => { for (let i = 0; i < 4; i++) k.tone("sawtooth", 210 - i * 14, 180 - i * 12, 0.2, 0.05, i * 0.24, 0.02, 900); k.nz(1.1, 3200, 700, 0.12, "highpass", 0.6, 0.1, 0.1); }, // prettier-ignore
  gatbreath: k => (k.nz(2.6, 240, 900, 0.16, "bandpass", 0.9, 0, 1.3), k.nz(3, 900, 200, 0.13, "bandpass", 0.9, 2.6, 0.5), k.tone("sine", 49, 46, 4.6, 0.12, 0, 1.6)),
  gathall: k => (k.nz(5.5, 110, 300, 0.22, "lowpass", 0.7, 0, 2), k.tone("sine", 43.6, 43, 6, 0.24, 0, 2.2), k.tone("triangle", 130.8, 130, 5, 0.03, 0.6, 2)),
  gathull: k => { for (const [f, a] of [[98, 0.2], [146.4, 0.08], [195, 0.05]]) k.tone("sine", f, f * 0.996, 3.6, a, 0.2, 0.9); }, // prettier-ignore
  gatsing: k => { const V = [[220, 246.9, 261.6, 220], [196, 220, 246.9, 196], [220, 196, 174.6, 196], [174.6, 196, 220, 220]][GATHER.verse || 0]; V.forEach((f, i) => { k.tone("triangle", f, f * (i % 2 ? 0.985 : 1.012), 1.75, 0.045, i * 1.65, 0.5, 900); k.tone("sine", f * 2.003, f * 2, 1.6, 0.007, i * 1.65, 0.6); k.nz(1.4, 700, 500, 0.007, "bandpass", 2, i * 1.65, 0.5); }); }, // prettier-ignore
}); // prettier-ignore
Object.assign(SFX_WET, { gatbell: 0.7, gatseat: 0.9, gatwinch: 0.6, gatbreath: 0.7, gatsing: 0.5, gathull: 0.9, gatvalve: 0.4 });
