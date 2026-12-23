// ===== gl: the graphics card. Programs, buffers and pictures to draw into =====
const cv = document.getElementById("c"),
  gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
if (!gl) document.getElementById("go").textContent = "This browser has no WebGL 2, which the new build needs.";
const FLOAT_OK = gl && !!gl.getExtension("EXT_color_buffer_float");
// programs from pairs of shaders, with their uniforms by name in `u`. All are started before any is asked for, so the card
// can compile them side by side
function glPrograms(...pairs) {
  const started = pairs.map(pair => {
    const p = gl.createProgram(),
      sh = pair.map((src, i) => {
        const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
        gl.shaderSource(s, "#version 300 es\nprecision highp float;\nprecision highp int;\n" + src);
        gl.compileShader(s);
        gl.attachShader(p, s);
        return s;
      });
    gl.linkProgram(p);
    return { p, sh };
  });
  return started.map(({ p, sh }) => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost())
      throw new Error([...sh.map(s => gl.getShaderInfoLog(s)), gl.getProgramInfoLog(p)].join("\n"));
    const u = {};
    for (let i = (gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0) - 1; i >= 0; i--) {
      const n = gl.getActiveUniform(p, i).name;
      u[n.replace("[0]", "")] = gl.getUniformLocation(p, n);
    }
    sh.forEach(s => gl.deleteShader(s));
    return { p, u };
  });
}
// a picture of w x h to draw into: soft colours that may be brighter than white, with depth if asked
function glTarget(w, h, depth) {
  const t = { w, h, fb: gl.createFramebuffer(), tex: gl.createTexture() };
  gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
  gl.bindTexture(gl.TEXTURE_2D, t.tex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, FLOAT_OK ? gl.RGBA16F : gl.RGBA8, w, h);
  glSampling(gl.TEXTURE_2D, gl.LINEAR);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
  if (depth) {
    t.depth = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t.depth);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, w, h);
    glSampling(gl.TEXTURE_2D, gl.NEAREST);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t.depth, 0);
  }
  return t;
}
function glSampling(kind, how) {
  gl.texParameteri(kind, gl.TEXTURE_MIN_FILTER, how);
  gl.texParameteri(kind, gl.TEXTURE_MAG_FILTER, how);
  gl.texParameteri(kind, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(kind, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}
function glFreeTarget(t) {
  gl.deleteFramebuffer(t.fb);
  gl.deleteTexture(t.tex);
  if (t.depth) gl.deleteTexture(t.depth);
}
// put texture `tex` on slot `n` for the uniform at `loc`
function glUse(loc, n, tex, kind = gl.TEXTURE_2D) {
  gl.activeTexture(gl.TEXTURE0 + n);
  gl.bindTexture(kind, tex);
  gl.uniform1i(loc, n);
}
