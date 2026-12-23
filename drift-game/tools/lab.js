// Shared by acting.js and smoke.js: runs inside the game's page (sent over as text).
// A plain, evenly lit picture of posed bodies and things, to judge a pose or a touch without the deck's darkness:
// every solid voxel of each item (drawn as b = { m, x, y, fa, oz, lean }) is splatted through a camera that looks
// from far away (no perspective): cam = { yaw, pitch, at: [x, y, z], px: pixels a cell, w, h }. tint: hands in orange.
// Returns a PNG data URL.
function labRender(items, cam, tint) {
  const w = cam.w || 480,
    h = cam.h || 480,
    cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext("2d"),
    img = ctx.createImageData(w, h),
    zb = new Float32Array(w * h).fill(1e9),
    cy = Math.cos(cam.yaw),
    sy = Math.sin(cam.yaw),
    cp = Math.cos(cam.pitch),
    sp = Math.sin(cam.pitch),
    // the camera looks along fw; right and up span the picture
    fw = [cy * cp, sy * cp, -sp],
    rt = [-sy, cy, 0],
    up = [cy * sp, sy * sp, cp],
    L = unit3([0.4, -0.5, 0.75]),
    rgb = c => {
      if (c >= 32 && FLESH.rgb[c - 32]) return FLESH.rgb[c - 32]; // skin
      const s = PAL[c & 15] || "ff00ff";
      return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
    };
  for (let i = 0; i < w * h; i++) {
    img.data[i * 4] = 38;
    img.data[i * 4 + 1] = 40;
    img.data[i * 4 + 2] = 48;
    img.data[i * 4 + 3] = 255;
  }
  for (const it of items) {
    const F = rigFrame(it.b),
      G = F.G,
      sz = Math.max(1, Math.ceil(F.s * cam.px * 1.25)),
      hands = new Set(
        tint && it.b.m.limbs && it.b.m.limbs.hands ? it.b.m.limbs.hands.flatMap(q => (q ? q.cells.map(c => c.join()) : [])) : [],
      ),
      occ = (x, y, z) => frameCell(F, x, y, z);
    for (let z = 0; z < G.Z; z++)
      for (let y = -F.py; y < G.Y - F.py; y++)
        for (let x = -F.px; x < G.X - F.px; x++) {
          const c = G.g[(z * G.Y + y + F.py) * G.X + x + F.px];
          if (c === 255) continue;
          // only the skin of the solid, shaded by which way it faces
          let nx = 0,
            ny = 0,
            nz = 0,
            open = 0;
          for (const [dx, dy, dz] of [
            [1, 0, 0],
            [-1, 0, 0],
            [0, 1, 0],
            [0, -1, 0],
            [0, 0, 1],
            [0, 0, -1],
          ])
            if (!occ(x + dx, y + dy, z + dz)) {
              nx += dx;
              ny += dy;
              nz += dz;
              open++;
            }
          if (!open) continue;
          const wp = frameWorld(F, [x + 0.5, y + 0.5, z + 0.5]),
            n = frameDir(F, nx || ny || nz ? [nx, ny, nz] : [0, 0, 1]),
            lit = 0.55 + 0.45 * Math.max(0, dot3(n, L)),
            d = sub3(wp, cam.at),
            sx = Math.round(w / 2 + dot3(d, rt) * cam.px - sz / 2),
            sy2 = Math.round(h / 2 - dot3(d, up) * cam.px - sz / 2),
            dep = dot3(d, fw),
            col = hands.has(x + "," + y + "," + z) ? [255, 150, 40] : rgb(c);
          for (let py = sy2; py < sy2 + sz; py++)
            for (let px = sx; px < sx + sz; px++) {
              if (px < 0 || py < 0 || px >= w || py >= h) continue;
              const k = py * w + px;
              if (dep >= zb[k]) continue;
              zb[k] = dep;
              img.data[k * 4] = col[0] * lit;
              img.data[k * 4 + 1] = col[1] * lit;
              img.data[k * 4 + 2] = col[2] * lit;
            }
        }
  }
  ctx.putImageData(img, 0, 0);
  return cv.toDataURL("image/png");
}
module.exports = { labRender };
