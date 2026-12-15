// smoke checks, section "gpu": run by tools/smoke.js (node drift-game/tools/smoke.js --only gpu)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { URL, b, ctx, check } = SMK;
  // the graphics-card finish (01b-gpu) draws the same picture as the CPU one: one frame of a fight both ways
  {
    const gc = await ctx(480, 270);
    await gc.addInitScript(() => {
      localStorage.setItem("drift.quality", "1.5");
      localStorage.setItem("drift.gpu", "1");
      window.requestAnimationFrame = () => 0;
    });
    const gp = await gc.newPage();
    await gp.goto(URL);
    await gp.waitForTimeout(500);
    const gpu = await gp.evaluate(() => {
      if (!GPU) return { gpu: false };
      KC.off = true;
      resetRoom(4);
      Object.assign(P, { x: 15, y: 8, a: 0 });
      stealthAlert("test", [P.x, P.y]);
      for (let i = 0; i < 20; i++) updWalk(1 / 60);
      renderWalk();
      const post = { ...POST, halos: POST.halos.slice() },
        fx = FXL.on,
        R = Math.random,
        gl = GPU.gl,
        px = new Uint8Array(W * H * 4);
      Math.random = () => 0.37; // the same grain both times
      present();
      gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
      Object.assign(POST, post);
      FXL.on = fx;
      GPU = null;
      ctx = { drawImage() {} }; // the CPU pass fills U32; nothing to show it on here
      present();
      Math.random = R;
      let diff = 0;
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const o = ((H - 1 - y) * W + x) * 4,
            c = U32[y * W + x];
          if (Math.abs(px[o] - (c & 255)) + Math.abs(px[o + 1] - ((c >> 8) & 255)) + Math.abs(px[o + 2] - ((c >> 16) & 255)) > 3)
            diff++;
        }
      return { gpu: true, upk: UPK, differ: diff, of: W * H };
    });
    check(
      "the graphics-card finish draws the same frame as the CPU one",
      gpu.gpu && gpu.upk === 1 && gpu.differ < gpu.of * 0.002,
      gpu,
    );
    await gc.close();
  }
};
