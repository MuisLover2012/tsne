// ===== Levels: the hangar as it comes apart (`loose`) and adrift, long after (`adrift`) =====
(() => {
  // what both share: the hall is all yard (`shell`), its floor one cell up, and what is left of the weight
  const base = (w, h) => ({
      w,
      h,
      floorh: Array.from({ length: h }, () => Array(w).fill(0)),
      shell: true,
      walls: "ship",
      ceil: 14,
      amb: 2.3,
      gain: 3,
      fog: 0.018,
      air: { fog: 0.1, dens: 0.04, fc: [16, 20, 32], hi: 0.35, hr: 0.5, lc: [255, 172, 92] },
      dress: 0,
      noVault: true,
      setups: [{ name: "The hangar", foes: [] }],
    }),
    floor = (L, z, ...boxes) => {
      for (const [x0, y0, x1, y1] of boxes) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) L.floorh[y][x] = z;
      return L;
    };
  // ---- as it comes apart ----
  const OX = 8,
    OY = 3,
    A = floor(base(44, 30), 1, [OX, OY, OX + 29, OY + 21], [1, OY + 9, OX - 1, OY + 11]);
  addLevel(
    withHangar(
      {
        ...A,
        id: "loose",
        name: "The launch hangar",
        rects: [[1, OY + 9, OX - 2, OY + 11]],
        props: [["package", OX + 17.7, OY + 12.95, 2.2]],
        lamps: [{ x: OX + 11.6, y: OY + 18.6, z: 2.5, r: 6.5, i: 3, c: [255, 196, 130], hang: true, cone: false, fl: "hangar", seed: 7 }], // comes on as the others fail
        hangarShut: true,
        life: "loose",
        spawn: [OX + 18.2, OY + 13.6, -1.2],
        dust: 260,
        seed: 6107,
        acoustics: { room: "metal", floor: "metal" },
      },
      OX,
      OY,
      1,
    ),
  );
})();
