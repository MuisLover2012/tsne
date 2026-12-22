// ===== the finishing pass on the graphics card =====
// present() (01-core) does the same work per pixel on the CPU: palette colour, floor reflections, particle smoke and
// glow (05c-fx), fog, the warm wash (18r), lamp halos, bloom, the alarm tint, the roll-off, then the mood grade (vignette, film grain, muted
// colour, tone curve, cold shadows) and the dot dither. Here one shader does all of it for every screen pixel, and the
// CPU only hands over this frame's buffers. Any change to the look in present() must be made in GPU_FS too.
// The CPU path stays for browsers without WebGL2 or with only a software one (headless tools too: emulating a graphics
// card on the CPU is slower than the plain loop). localStorage drift.gpu = "0" forces the CPU, "1" the card.
let GPU = null;
const HALO_GPU = 32; // up to this many lamp halos are drawn by the shader; a frame with more has halos() (01-core) draw them all
const HALO_U = new Float32Array(HALO_GPU * 12); // the halos' uniforms: uH0, uH1 and uH2 one after the other
const LITK_GL = {
  from: LITK.from.toFixed(3),
  over: LITK.over.toFixed(3),
  own: LITK.own.toFixed(3),
  paint: LITK.paint.toFixed(3),
}; // LITK (01-core) as the shader wants its numbers
const GPU_VS = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;
const GPU_FS = `#version 300 es
precision highp float;
precision highp int;
precision highp usampler2D;
uniform highp usampler2D uFB, uRef, uDlut, uWashFB;
uniform sampler2D uPal, uWashL, uRefA, uSmoke, uGlow, uDep, uLut, uGlw, uBlm, uVig, uGrn, uDpr, uLamp;
uniform int uUpk, uW, uH, uBW, uBH, uRefl, uFx, uHal, uMood, uGo, uTn, uWash;
uniform int uLampOn, uLR; // the lamps' own colours on what they light: on, light-map texels a cell
uniform vec4 uCam; // the camera: its spot and the way it looks
uniform vec3 uPlane; // its sideways step, and how strong the lamps' colour is
uniform float uGrade;
uniform float uBk, uFog, uGk, uDith;
uniform vec3 uFc, uTint;
uniform float uDofs[16], uDoff[16];
// lamp halos worked out here (gpuHalos), the same as halos() in 01-core: per halo its spot, size and strength (uH0: x, y,
// r, i), colour and depth (uH1: rgb, z), and the cone of light under it (uH2: xb, yb, wt, wb; yb -1e9: none)
const int HALO_MAX = ${HALO_GPU};
uniform int uNh;
uniform vec4 uH0[HALO_MAX], uH1[HALO_MAX], uH2[HALO_MAX];
uniform float uTime;
out vec4 o;
// the glow of the first uNh halos at pixel (x, y), whose depth is pd
vec3 haloGlow(int x, int y, float pd) {
  vec3 c = vec3(0.0);
  float fx = float(x), fy = float(y);
  for (int k = 0; k < HALO_MAX; k++) {
    if (k >= uNh) break;
    vec4 a = uH0[k], b = uH1[k], C = uH2[k];
    float R0 = a.z, z = b.w;
    if (fx >= trunc(a.x - R0 * 2.7) && fx <= trunc(a.x + R0 * 2.7) && fy >= trunc(a.y - R0 * 2.4) && fy <= trunc(a.y + R0 * 2.4)) {
      float dx = fx - a.x, dy = (fy - a.y) * 1.15, q = (dx * dx + dy * dy) / (R0 * R0);
      if (q < 8.0) {
        float g = a.w * exp(-floor(q * 32.0) / 32.0);
        if (z > 0.0 && pd < z) g *= pow(max(0.0, 2.0 * pd / z - 1.0), 2.0);
        c += b.rgb * g;
      }
    }
    if (C.y > -1e8 && fy >= max(0.0, ceil(a.y)) && fy <= trunc(C.y)) {
      float t = (fy - a.y) / (C.y - a.y), cx = a.x + (C.x - a.x) * t, hw = C.z + (C.w - C.z) * t;
      if (hw >= 0.5 && fx >= trunc(cx - hw) && fx <= trunc(cx + hw)) {
        float e = 1.0 - abs(fx - cx) / hw;
        if (e > 0.0) {
          float g = a.w * 0.75 * (1.0 - t) * (1.0 - t * 0.3) * e * e * (0.85 + 0.15 * sin(fx * 0.7 + fy * 0.3 + uTime * 0.6));
          if (pd < z * 0.85) g *= pd / z;
          c += b.rgb * g;
        }
      }
    }
  }
  return c;
}
vec3 pal(uint v) { return texelFetch(uPal, ivec2(int(v), 0), 0).rgb; }
int q5(float q) { return q < 0.0 ? 0 : q > 255.0 ? 31 : int(q) >> 3; }
void main() {
  int x = int(gl_FragCoord.x) / uUpk, y = uH - 1 - int(gl_FragCoord.y) / uUpk, i = y * uW + x;
  ivec2 p = ivec2(x, y);
  vec3 c = pal(texelFetch(uFB, p, 0).r);
  if (uRefl == 1) {
    float a = texelFetch(uRefA, p, 0).r;
    if (a > 0.0) c = c * (1.0 - a * 0.45) + pal(texelFetch(uRef, p, 0).r) * a * 0.95;
  }
  if (uFx == 1) {
    vec4 s = texelFetch(uSmoke, p, 0);
    if (s.a > 0.0) c = c * (1.0 - s.a) + s.rgb;
  }
  if (uFog > 0.0) {
    int k = min(int(texelFetch(uDep, p, 0).r * 8.0), 1023);
    c += (uFc - c) * texelFetch(uLut, ivec2(k, 0), 0).r;
  }
  if (uFx == 1) c += texelFetch(uGlow, p, 0).rgb;
  if (uWash == 1) {
    uint wv = texelFetch(uWashFB, p, 0).r;
    vec3 w = texelFetch(uWashL, ivec2(int(wv), 0), 0).rgb; // the warm wash (18r washLight)
    c += w;
    if (uLampOn == 1 && int(wv) > 15 && (int(wv) < ${XE} || int(wv) >= ${XS} && int(wv) < ${XN})) {
      // where in the level this pixel is, and the lamps' light there
      float D = texelFetch(uDep, p, 0).r, u = (float(x) + 0.5) / float(uW) * 2.0 - 1.0;
      ivec2 t = ivec2(floor((uCam.xy + (uCam.zw + uPlane.xy * u) * D) * float(uLR) + vec2(uDoff[((y & 3) << 2) | (x & 3)], uDoff[((x & 3) << 2) | (y & 3)])));
      if (t.x >= 0 && t.y >= 0 && t.x < textureSize(uLamp, 0).x && t.y < textureSize(uLamp, 0).y) {
        vec4 h = texelFetch(uLamp, t, 0);
        vec3 s = pal(wv);
        float L = dot(s, vec3(0.3, 0.55, 0.15)), mx = max(max(s.r, s.g), max(s.b, 1.0)),
          own = min(0.82, ${LITK_GL.own} + (mx - min(s.r, min(s.g, s.b))) / mx),
          m = clamp((L - ${LITK_GL.from}) / ${LITK_GL.over}, 0.0, 1.0) * (1.0 - ${LITK_GL.paint} * max(0.0, (own - 0.45) / 0.37));
        if (m > 0.0) c += (mix(vec3(L), s, own) * h.rgb - s * h.a) * uPlane.z * m - w * h.a;
      }
    }
  }
  if (uHal == 1) c += texelFetch(uGlw, p, 0).rgb;
  if (uNh > 0) c += haloGlow(x, y, texelFetch(uDep, p, 0).r);
  if (uBk > 0.0) {
    float byf = min(float(uBH) - 1.001, max(0.0, (float(y) + 0.5) / 4.0 - 0.5)),
      bxf = min(float(uBW) - 1.001, max(0.0, (float(x) + 0.5) / 4.0 - 0.5));
    int by = int(byf), bx = int(bxf);
    float wy = byf - float(by), wx = bxf - float(bx);
    vec3 b00 = texelFetch(uBlm, ivec2(bx, by), 0).rgb, b10 = texelFetch(uBlm, ivec2(bx + 1, by), 0).rgb,
      b01 = texelFetch(uBlm, ivec2(bx, by + 1), 0).rgb, b11 = texelFetch(uBlm, ivec2(bx + 1, by + 1), 0).rgb;
    if (dot(b00 + b10 + b01 + b11, vec3(1.0)) > 0.5)
      c += uBk * (b00 * (1.0 - wx) * (1.0 - wy) + b10 * wx * (1.0 - wy) + b01 * (1.0 - wx) * wy + b11 * wx * wy);
  }
  if (uTn == 1) c += uTint;
  c = mix(c, 200.0 + (c - 200.0) * 0.5, vec3(greaterThan(c, vec3(200.0))));
  if (uMood == 1) {
    float vg = texelFetch(uVig, p, 0).r, L = c.r * 0.3 + c.g * 0.55 + c.b * 0.15;
    int gi = (i + uGo) & 65535;
    float n = texelFetch(uGrn, ivec2(gi & 255, gi >> 8), 0).r * (L < 24.0 ? L * 0.03 : L < 90.0 ? 0.72 : 0.72 - (L - 90.0) * 0.003) * uGk;
    float kw = uGrade > 0.0 ? clamp((c.r - c.b - 18.0) / 40.0, 0.0, 1.0) * clamp((L - 25.0) / 50.0, 0.0, 1.0) : 1.0; // the cold grade (GRADE in 01-core)
    c += (L - c) * (0.12 + uGrade * 0.5 * (1.0 - kw)) + vec3(-7.0, 0.0, 9.0) * uGrade * (1.0 - kw);
    ivec3 ci = min(ivec3(c * vg), ivec3(511));
    c = vec3(texelFetch(uLut, ivec2(ci.r, 1), 0).r, texelFetch(uLut, ivec2(ci.g, 1), 0).r, texelFetch(uLut, ivec2(ci.b, 1), 0).r) + n;
    c.b += L < 50.0 ? (50.0 - L) * 0.1 : 0.0;
    if (uDith > 0.0) {
      vec3 q = c + uDofs[((y & 3) << 2) | (x & 3)];
      int idx = (q5(q.r) << 10) | (q5(q.g) << 5) | q5(q.b);
      c += (texelFetch(uDpr, ivec2(int(texelFetch(uDlut, ivec2(idx & 1023, (idx >> 10) + 32 * uLampOn), 0).r), 0), 0).rgb - c) * uDith;
    }
  }
  o = vec4(floor(clamp(c, 0.0, 255.0)) / 255.0, 1.0);
}`;
// set up the shader and the textures on the screen canvas, or null where WebGL2 isn't there (or a test canvas can't
// build the shader: once the screen canvas has a WebGL context it can no longer fall back to drawing in 2D)
function gpuInit() {
  const want = localStorage.getItem("drift.gpu");
  if (want === "0") return null;
  try {
    const test = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: want !== "1" });
    if (!test || (want !== "1" && gpuSoftware(test)) || !gpuProgram(test)) return null;
    test.getExtension("WEBGL_lose_context")?.loseContext();
    const gl = cv.getContext("webgl2", { antialias: false, alpha: false, depth: false, preserveDrawingBuffer: true });
    return gl && gpuBuild(gl);
  } catch (err) {
    return null;
  }
}
// whether a WebGL context is only a graphics card emulated on the CPU
function gpuSoftware(gl) {
  const e = gl.getExtension("WEBGL_debug_renderer_info"),
    r = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(r);
}
// compile and link the finishing shader, or null if it won't build
function gpuProgram(gl) {
  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = sh(gl.VERTEX_SHADER, GPU_VS),
    fs = sh(gl.FRAGMENT_SHADER, GPU_FS);
  if (!vs || !fs) return null;
  const pr = gl.createProgram();
  gl.attachShader(pr, vs);
  gl.attachShader(pr, fs);
  gl.linkProgram(pr);
  return gl.getProgramParameter(pr, gl.LINK_STATUS) ? pr : null;
}
// the program, one big triangle over the screen, and a texture per buffer (the fixed tables filled once)
function gpuBuild(gl) {
  const pr = gpuProgram(gl);
  if (!pr) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const ap = gl.getAttribLocation(pr, "p");
  gl.enableVertexAttribArray(ap);
  gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const T = {},
    U = n => gl.getUniformLocation(pr, n);
  let unit = 0;
  // a texture of w x h texels in the given format, on its own unit, filled from data (or left empty)
  const tex = (name, w, h, ifmt, fmt, type, data = null) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data);
    gl.uniform1i(U(name), unit);
    T[name] = { t, unit: unit++, w, fmt, type };
  };
  const F = gl.FLOAT,
    lut = new Float32Array(1024 * 2);
  lut.set(CRV, 1024); // row 0: this frame's fog by depth; row 1: the tone curve
  tex("uFB", W, H, gl.R16UI, gl.RED_INTEGER, gl.UNSIGNED_SHORT);
  tex("uRef", W, H, gl.R16UI, gl.RED_INTEGER, gl.UNSIGNED_SHORT);
  tex("uWashFB", W, H, gl.R16UI, gl.RED_INTEGER, gl.UNSIGNED_SHORT);
  tex("uWashL", XN + 1, 1, gl.RGB32F, gl.RGB, F, WASHL);
  tex("uRefA", W, H, gl.R8, gl.RED, gl.UNSIGNED_BYTE);
  tex("uSmoke", W, H, gl.RGBA32F, gl.RGBA, F);
  tex("uGlow", W, H, gl.RGB32F, gl.RGB, F);
  tex("uDep", W, H, gl.R32F, gl.RED, F);
  tex("uGlw", W, H, gl.RGB32F, gl.RGB, F);
  tex("uBlm", BW, BH, gl.RGB32F, gl.RGB, F);
  tex("uLut", 1024, 2, gl.R32F, gl.RED, F, lut);
  tex("uPal", XN, 1, gl.RGB32F, gl.RGB, F, XRGB);
  tex("uVig", W, H, gl.R32F, gl.RED, F, VIG);
  tex("uGrn", 256, 256, gl.R32F, gl.RED, F, Float32Array.from(GRN));
  tex("uDlut", 1024, 64, gl.R8UI, gl.RED_INTEGER, gl.UNSIGNED_BYTE, DLUT);
  tex("uLamp", 1, 1, gl.RGBA32F, gl.RGBA, F);
  tex("uDpr", DPR.length / 3, 1, gl.RGB32F, gl.RGB, F, DPR);
  const g = { gl, T, U: {}, glw: [0, H - 1] }; // glw: the rows of the halo texture that may hold glow
  for (const n of "uUpk uW uH uBW uBH uRefl uFx uHal uMood uGo uTn uWash uGrade uBk uFog uGk uDith uFc uTint uDofs uNh uH0 uH1 uH2 uTime uLampOn uLR uCam uPlane uDoff".split(
    " ",
  ))
    g.U[n] = U(n);
  gl.uniform1i(g.U.uW, W);
  gl.uniform1i(g.U.uH, H);
  gl.uniform1i(g.U.uBW, BW);
  gl.uniform1i(g.U.uBH, BH);
  gl.uniform1fv(g.U.uDoff, DOFF);
  return g;
}
// copy rows y0..y1 of a buffer into its texture (n values per texel)
function gpuUpload(name, data, n, y0 = 0, y1 = H - 1) {
  const { gl, T } = GPU,
    t = T[name];
  if (y1 < y0) return;
  gl.activeTexture(gl.TEXTURE0 + t.unit);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y0, t.w, y1 - y0 + 1, t.fmt, t.type, data.subarray(y0 * t.w * n, (y1 + 1) * t.w * n));
}
// hand the shader this frame's halos (at most HALO_GPU), as halos() in 01-core reads them
function gpuHalos(list) {
  const { gl, U } = GPU,
    u = HALO_U,
    n = list.length;
  for (let k = 0; k < n; k++) {
    const h = list[k],
      C = h.cone,
      a = k * 4,
      b = (HALO_GPU + k) * 4,
      c = (HALO_GPU * 2 + k) * 4;
    [u[a], u[a + 1], u[a + 2], u[a + 3]] = [h.x, h.y, h.r, h.i];
    [u[b], u[b + 1], u[b + 2], u[b + 3]] = [h.c[0], h.c[1], h.c[2], h.z || 0];
    [u[c], u[c + 1], u[c + 2], u[c + 3]] = C ? [C.xb, C.yb, C.wt, C.wb] : [0, -1e9, 0, 0];
  }
  gl.uniform4fv(U.uH0, u, 0, n * 4);
  gl.uniform4fv(U.uH1, u, HALO_GPU * 4, n * 4);
  gl.uniform4fv(U.uH2, u, HALO_GPU * 8, n * 4);
  gl.uniform1f(U.uTime, TIME);
}
// the lamps' colours (04a-light lampHues) and the camera the frame was drawn with; the map is only sent again after a bake
function gpuLamps(lamp) {
  const { gl, T, U } = GPU,
    hue = lampHues(),
    [x, y, dx, dy, px, py] = lamp.cam;
  if (GPU.lampId !== LMC.id) {
    gl.activeTexture(gl.TEXTURE0 + T.uLamp.unit);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, LMW, LMH, 0, gl.RGBA, gl.FLOAT, hue);
    GPU.lampId = LMC.id;
  }
  gl.uniform1i(U.uLR, LR);
  gl.uniform4f(U.uCam, x, y, dx, dy);
  gl.uniform3f(U.uPlane, px, py, lamp.k);
}
// this frame's finish on the graphics card: hand over the buffers present() would read, set the switches, draw.
// go: the grain's offset this frame, gk: grain strength, tn: the alarm tint or null
function gpuPresent(go, gk, tn) {
  const { gl, U } = GPU,
    P2 = POST,
    hal = P2.halos.length > 0,
    gh = hal && P2.halos.length <= HALO_GPU, // the shader draws the halos (else halos() has filled GLW)
    mood = MOOD && P2.on !== false;
  if (gl.isContextLost()) return; // the browser took the card away for a moment: skip the frame
  gpuUpload("uFB", FB, 1);
  if (P2.refl) {
    gpuUpload("uRef", REF, 1);
    gpuUpload("uRefA", REFA, 1);
  }
  if (FXL.on) {
    // only the rows the particles drew on (outside them both layers are empty)
    let y0 = H,
      y1 = -1;
    for (let y = 0; y < H; y++)
      if (FXL.x1[y] >= FXL.x0[y]) {
        if (y < y0) y0 = y;
        y1 = y;
      }
    gpuUpload("uSmoke", FXL.smoke, 4, y0, y1);
    gpuUpload("uGlow", FXL.glow, 3, y0, y1);
  }
  const lamp = P2.wash && P2.lamp;
  if (P2.fog > 0 || gh || lamp) gpuUpload("uDep", DEP, 1);
  if (lamp) gpuLamps(lamp);
  if (P2.fog > 0) {
    const t = GPU.T.uLut;
    gl.activeTexture(gl.TEXTURE0 + t.unit);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 1024, 1, gl.RED, gl.FLOAT, FOGL);
  }
  if (gh) gpuHalos(P2.halos);
  else if (hal) {
    // the halo rows, and last time's (now cleared), so the texture is empty wherever GLW is
    const g = GPU.glw;
    gpuUpload("uGlw", GLW, 3, Math.min(g[0], GLWR[0]), Math.max(g[1], GLWR[1]));
    [g[0], g[1]] = GLWR;
  }
  if (P2.wash) {
    if (WASHL.dirty) {
      const t = GPU.T.uWashL;
      gl.activeTexture(gl.TEXTURE0 + t.unit);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, XN + 1, 1, gl.RGB, gl.FLOAT, WASHL);
      WASHL.dirty = false;
    }
    gpuUpload("uWashFB", WASHFB, 1);
  }
  if (P2.bloom > 0) gpuUpload("uBlm", BLM, 3, 0, BH - 1);
  gl.uniform1i(U.uUpk, UPK);
  gl.uniform1i(U.uRefl, P2.refl ? 1 : 0);
  gl.uniform1i(U.uFx, FXL.on ? 1 : 0);
  gl.uniform1i(U.uHal, hal && !gh ? 1 : 0);
  gl.uniform1i(U.uNh, gh ? P2.halos.length : 0);
  gl.uniform1i(U.uMood, mood ? 1 : 0);
  gl.uniform1f(U.uGrade, GRADE);
  gl.uniform1i(U.uGo, go);
  gl.uniform1i(U.uTn, tn ? 1 : 0);
  gl.uniform1i(U.uWash, P2.wash ? 1 : 0);
  gl.uniform1i(U.uLampOn, lamp ? 1 : 0);
  gl.uniform1f(U.uBk, P2.bloom * 1.15);
  gl.uniform1f(U.uFog, P2.fog);
  gl.uniform1f(U.uGk, gk);
  gl.uniform1f(U.uDith, DITH);
  gl.uniform3f(U.uFc, P2.fc[0], P2.fc[1], P2.fc[2]);
  if (tn) gl.uniform3f(U.uTint, tn[0], tn[1], tn[2]);
  gl.uniform1fv(U.uDofs, DOFS);
  gl.viewport(0, 0, cv.width, cv.height);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
GPU = gpuInit();
