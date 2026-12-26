// ===== gl: the graphics card. Programs, buffers and pictures to draw into =====
const cv = document.getElementById("c"),
  gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
if (!gl) document.getElementById("go").textContent = "This browser has no WebGL 2, which the new build needs.";
// can the card draw into soft pictures (half floats)? Some phones only name the smaller of the two rights. Asked by trying it
const FLOAT_OK = gl && floatAsk();
function floatAsk() {
  gl.getExtension("EXT_color_buffer_float");
  gl.getExtension("EXT_color_buffer_half_float");
  const tex = gl.createTexture(),
    fb = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, 4, 4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(fb);
  gl.deleteTexture(tex);
  while (gl.getError()); // (a card that cannot says so here, once)
  // what is the same for a whole triangle may be read from its first corner: without this, Apple's and Microsoft's cards turn every
  // triangle round before each call
  const first = gl.getExtension("WEBGL_provoking_vertex");
  if (first) first.provokingVertexWEBGL(first.FIRST_VERTEX_CONVENTION_WEBGL);
  return ok;
}
// how exact the numbers of a shader are: without saying so, a phone may read a depth or a bright light coarsely
const EXACT = ["float", "int", "sampler2D", "sampler2DShadow", "sampler2DArrayShadow", "usampler2D", "sampler2DArray", "samplerCube"]
  .map(t => `precision highp ${t};\n`)
  .join("");
// programs from pairs of shaders, with their uniforms by name in `u`. All are started before any is asked for, so the card
// can compile them side by side
function glPrograms(...pairs) {
  const started = pairs.map(pair => {
    const p = gl.createProgram(),
      sh = pair.map((src, i) => {
        const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
        gl.shaderSource(s, "#version 300 es\n" + EXACT + src);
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
// more: the kinds of further pictures written in the same go (t.more)
function glTarget(w, h, depth, more = []) {
  const t = { w, h, fb: gl.createFramebuffer(), tex: gl.createTexture(), more: [], all: [gl.COLOR_ATTACHMENT0], one: [gl.COLOR_ATTACHMENT0] };
  gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
  gl.bindTexture(gl.TEXTURE_2D, t.tex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, FLOAT_OK ? gl.RGBA16F : gl.RGBA8, w, h);
  glSampling(gl.TEXTURE_2D, gl.LINEAR);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
  more.forEach((kind, i) => {
    const tex = (t.more[i] = gl.createTexture());
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, FLOAT_OK ? kind : gl.RGBA8, w, h);
    glSampling(gl.TEXTURE_2D, kind === gl.RGBA16F ? gl.LINEAR : gl.NEAREST);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1 + i, gl.TEXTURE_2D, tex, 0);
    t.all.push(gl.COLOR_ATTACHMENT1 + i);
    t.one.push(gl.NONE);
  });
  gl.drawBuffers(t.all);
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
  for (const tex of t.more) gl.deleteTexture(tex);
  if (t.depth) gl.deleteTexture(t.depth);
}
// put texture `tex` on slot `n` for the uniform at `loc`
function glUse(loc, n, tex, kind = gl.TEXTURE_2D) {
  gl.activeTexture(gl.TEXTURE0 + n);
  gl.bindTexture(kind, tex);
  gl.uniform1i(loc, n);
}
// from now on draw into all pictures of the target that is bound (surfaces), or only into its colours (glass, dust, steam: what is behind stays marked)
const glMarks = all => gl.drawBuffers(all ? DRAW.main.all : DRAW.main.one);
