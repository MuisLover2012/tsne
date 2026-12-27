// ===== boxes: what stands about that opens, and what is in it (js/49b-boxes.js says how) =====
addThing("satchel", {
  name: "Big satchel", say: "Two straps and a flap. Somebody carried a whole life in it.", kind: "clothes", slot: "back", rows: 2, worth: 14, bulk: 2, cells: [2, 2], grip: ["palm"],
  make: m => {
    const c = [0.36, 0.25, 0.15], d = [0.27, 0.18, 0.11]; // prettier-ignore
    m.box(-0.15, 0, -0.055, 0.15, 0.21, 0.055, c, { kind: "cloth" });
    m.box(-0.157, 0.1, 0.05, 0.157, 0.222, 0.066, d, { kind: "cloth" });
    m.box(-0.157, 0.206, -0.06, 0.157, 0.224, 0.064, d, { kind: "cloth" });
    for (const s of [-1, 1]) (m.box(s * 0.08 - 0.014, 0.06, 0.06, s * 0.08 + 0.014, 0.215, 0.072, [0.2, 0.14, 0.1], { kind: "cloth" }), m.box(s * 0.08 - 0.018, 0.085, 0.07, s * 0.08 + 0.018, 0.115, 0.078, [0.62, 0.46, 0.22], { wear: 0.8 }));
    m.box(-0.1, 0.03, 0.052, 0.1, 0.095, 0.064, c.map(v => v * 1.15), { kind: "cloth" });
  },
}); // prettier-ignore
for (const id of ["coat", "dockcoat", "guardcoat"]) THINGS[id].rows = 1; // (a coat has pockets)

// ---------- Berth Row: the chest at the foot of your bed, and the neighbours' ----------
boxHolds("berth-row:chest:3", { name: "Your chest", grid: [8, 5], holds: [["satchel"], ["ration", 3], ["bandage", 1], ["lampstick", 2], ["mug1"]], cells: 6 });
boxHolds("berth-row:locker:29", { holds: [["coat"], ["tape"], ["can0", 2]], cells: 3 });
boxHolds("berth-row:locker:33", { holds: [["wrench"], ["fuse", 2], ["coil"]], lock: true, cells: 5 });
boxHolds("berth-row:locker:35", { holds: [["grog", 2], ["cap"]], cells: 2 });

// ---------- the Well ----------
addBox("well", { id: "tamo", kind: "case", at: [30.9, -3.6, -34.1], side: "E", name: "Tamo's strongbox", owner: "tamo", lock: true, cells: 14, holds: [["dust", 2], ["eye"], ["pass"]] });
addBox("well", { id: "steps", kind: "crate", at: [6.03, 0, 6.9], side: "W", holds: [["scrap", 3], ["tape"], ["valve"]] });
addBox("well", { id: "lock", kind: "locker", at: [33.35, 0, -4.6], side: "N", n: 7, holds: [["gloves"], ["lampstick", 2], ["bandage"]], cells: 2 });
addBox("well", { id: "porch", kind: "drawers", at: [3.94, 0, 0.95], side: "W", holds: [["book2"], ["fuse"], ["ration", 2]], cells: 1 });
// ---------- the bar ----------
boxHolds("bar:chest:0", { name: "The keeper's chest", owner: "keeper", grid: [7, 4], holds: [["grog", 3], ["tin", 2], ["flatbread"]], cells: 4 });
addBox("bar", { id: "strong", kind: "case", at: [4.75, 0, 8.37], side: "S", owner: "keeper", lock: true, cells: 11, holds: [["figure"], ["tonic"]] });
// ---------- the docks ----------
addBox("docks", { id: "tally", kind: "drawers", at: [-3.44, 0, 18.85], side: "W", name: "The tally clerk's drawer", holds: [["pass"], ["book4"], ["tape"]], cells: 3 });
addBox("docks", { id: "bay", kind: "chest", at: [-45.84, 0, 10.7], side: "W", name: "Docker's chest", holds: [["dockcoat"], ["hook"], ["water", 2]], cells: 2 });
addBox("docks", { id: "far", kind: "crate", at: [-43.7, 0, 21.84], side: "S", lock: true, holds: [["coil", 3], ["fuse", 2], ["tonic"]], cells: 6 });
// ---------- your ship ----------
for (const id of ["ship", "flight"]) addBox(id, { id: "hold", kind: "chest", at: [-1.75, 0, -1.9], side: "N", name: "Ship's chest", grid: [9, 5], holds: [["bandage", 2], ["tape", 2], ["wrench"], ["lampstick", 3], ["water", 1]] });
// ---------- the raid on the lane ----------
addBox("raid", { id: "store", kind: "crate", at: [2.7, 0, 0.05], side: "N", holds: [["bandage", 2], ["ration", 4], ["lampstick", 2]] });
addBox("raid", { id: "coats", kind: "locker", at: [4.05, 0, 20.33], side: "S", n: 4, holds: [["guardcap"], ["gloves"], ["tin"]], cells: 3 });
addBox("raid", { id: "bunk", kind: "chest", at: [21.85, 0, 20.95], side: "N", name: "A guard's chest", lock: true, holds: [["tonic", 2], ["arm.flash", 2], ["ring"]], cells: 12 });
addBox("raid", { id: "load", kind: "crate", at: [28.4, 0, 17], side: "S", holds: [["arm.steam", 2], ["scrap", 2]] });
// ---------- the big ship: nobody has opened these for a very long time ----------
addBox("bigship", { id: "cold", kind: "crate", at: [1.05, 0, 3.85], side: "W", holds: [["tin", 3], ["bandage", 2]] });
addBox("bigship", { id: "loft", kind: "chest", at: [42.55, 0, 29.75], side: "W", c: [0.16, 0.2, 0.3], holds: [["figure"], ["shard"], ["tonic"]], cells: 9 });
addBox("bigship", { id: "holding", kind: "locker", at: [47.45, 0, 33], side: "W", n: 40, holds: [["coat"], ["arm.magnet", 2]] });
addBox("bigship", { id: "deck", kind: "case", at: [16.03, 0, 4.9], side: "W", lock: true, holds: [["singer"], ["sealed"]], cells: 20 });
