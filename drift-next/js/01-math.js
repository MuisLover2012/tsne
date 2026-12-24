// while the page loads: how many of its files are here, in the line at the foot of the menu
{
  const all = +(document.currentScript?.dataset.files || 0);
  let n = 0;
  const one = e => {
    if (e.target.tagName !== "SCRIPT") return;
    n++;
    const line = document.getElementById("mfoot");
    if (n < all && line) line.textContent = `Loading, ${n} of ${all} files`;
    else document.removeEventListener("load", one, true);
  };
  document.addEventListener("load", one, true);
}
// ===== math: column-major 4x4 matrices and small helpers. Units are metres; x runs east, y up, z south =====
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
  lerp = (a, b, t) => a + (b - a) * t,
  smooth = t => t * t * (3 - 2 * t);
// the same number between 0 and 1 for the same input, every time
const hash = n => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};
// a times b; pass `o` to fill it instead of making a new one (never a or b themselves)
function matMul(a, b, o = new Float32Array(16)) {
  for (let c = 0; c < 16; c += 4)
    for (let r = 0; r < 4; r++) o[c + r] = a[r] * b[c] + a[4 + r] * b[c + 1] + a[8 + r] * b[c + 2] + a[12 + r] * b[c + 3];
  return o;
}
// what a lens with this height angle (radians) sees
function matLens(fov, aspect, near, far, o = new Float32Array(16)) {
  const f = 1 / Math.tan(fov / 2),
    k = 1 / (near - far);
  o.fill(0);
  o[0] = f / aspect;
  o[5] = f;
  o[10] = (far + near) * k;
  o[11] = -1;
  o[14] = 2 * far * near * k;
  return o;
}
// a camera at `eye` with the right, up and back directions given
function matView(eye, r, u, b, o = new Float32Array(16)) {
  for (let i = 0; i < 3; i++) {
    o[i * 4] = r[i];
    o[i * 4 + 1] = u[i];
    o[i * 4 + 2] = b[i];
    o[i * 4 + 3] = 0;
  }
  o[12] = -(r[0] * eye[0] + r[1] * eye[1] + r[2] * eye[2]);
  o[13] = -(u[0] * eye[0] + u[1] * eye[1] + u[2] * eye[2]);
  o[14] = -(b[0] * eye[0] + b[1] * eye[1] + b[2] * eye[2]);
  o[15] = 1;
  return o;
}
const matMove = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
// where the point (x, y, z) of the world is for a thing placed by `m` (any turn, size or slant)
function matBack(m, x, y, z, o) {
  const a = m[0],
    b = m[4],
    c = m[8],
    d = m[1],
    e = m[5],
    f = m[9],
    g = m[2],
    h = m[6],
    i = m[10], // prettier-ignore
    p = x - m[12],
    q = y - m[13],
    r = z - m[14],
    k = 1 / (a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g));
  o[0] = (p * (e * i - f * h) - b * (q * i - f * r) + c * (q * h - e * r)) * k;
  o[1] = (a * (q * i - f * r) - p * (d * i - f * g) + c * (d * r - q * g)) * k;
  o[2] = (a * (e * r - q * h) - b * (d * r - q * g) + p * (d * h - e * g)) * k;
  return o;
}
// a turn of rx, ry, rz radians (x first, then y, then z) as a quaternion
function quatTurn([rx, ry, rz]) {
  const [a, b, c, d, e, f] = [rx, ry, rz].flatMap(v => [Math.sin(v / 2), Math.cos(v / 2)]);
  return [a * d * f - b * c * e, b * c * f + a * d * e, b * d * e - a * c * f, b * d * f + a * c * e];
}
// the vector v turned by the quaternion q
function quatPut(q, v) {
  const [x, y, z, w] = q,
    a = 2 * (y * v[2] - z * v[1]),
    b = 2 * (z * v[0] - x * v[2]),
    c = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a];
}
