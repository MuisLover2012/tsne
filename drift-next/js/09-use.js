// ===== use: what E does with the thing you look at, and doors =====
// a thing to use: { at: [x, y, z], near, say: () => text or "", go: () => {} }, in PLACE.uses
let USE = null;
function useLook(cam) {
  const d = [Math.cos(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.sin(cam.yaw) * Math.cos(cam.pitch)];
  let best = 0.82;
  USE = null;
  for (const u of PLACE.uses) {
    const at = typeof u.at === "function" ? u.at() : u.at,
      v = at.map((q, i) => q - cam.eye[i]),
      l = Math.hypot(...v);
    if (l > (u.near || 1.7)) continue;
    const c = (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / (l || 1);
    if (c > best && u.say()) ((best = c), (USE = u));
  }
  const el = document.getElementById("ask");
  el.hidden = !USE;
  if (USE) el.innerHTML = "<b>E</b>" + USE.say();
}
// a sliding door goes to where it should be; it never shuts on you
function doorTick(d, dt) {
  const inWay = d.want < d.open && Math.abs(BODY.z - d.at[2]) < 0.5 && Math.abs(BODY.x - d.shut) < 0.8;
  if (!inWay) d.open += clamp(d.want - d.open, -dt * 1.7, dt * 1.7);
  d.at[0] = d.shut + smooth(d.open) * d.wide;
}
function doorUse(d) {
  PLACE.uses.push({
    at: [d.shut, 1.15, d.at[2]],
    near: 1.8,
    say: () => (d.locked ? "Locked" : d.want ? "Close" : "Open"),
    go: () => {
      if (d.locked) return sfx("locked", d.at);
      d.want = d.want ? 0 : 1;
      sfx(d.want ? "doorOpen" : "doorShut", d.at);
    },
  });
}
