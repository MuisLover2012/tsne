// ===== smooth: work that would stall the moment it is needed, done before it: a little in every frame of play, more behind a menu. Test: tools/firsts.js =====
// jobs: work still to do, each { place (null: any), menu (only behind one), work (a generator, or a function that is done in one go) }
// ms: how much of a frame of play may go into it; place, fight: the place whose jobs are on the list already
const SMOOTH = { jobs: [], ms: 0.8, place: null, fight: null, menu: false };
// put work on the list
const smoothLater = (work, place = null, menu = false) => SMOOTH.jobs.push({ work, place, menu });
// do what is on the list for `ms`; in play only what isn't for the menu
function smoothWork(ms, menu) {
  const J = SMOOTH.jobs,
    t0 = performance.now();
  for (let i = 0; i < J.length; ) {
    const j = J[i];
    let done = !!j.place && j.place !== PLACE;
    if (!done && j.menu && !menu) {
      i++;
      continue;
    }
    if (!done) {
      try {
        const step = j.work.next ? j.work.next() : j.work();
        done = j.work.next ? step.done : true;
      } catch (e) {
        // (made ahead or not, it is made when it is needed)
        console.error("fault in work done ahead: " + e.message + "\n" + e.stack);
        done = true;
      }
    }
    if (done) J.splice(i, 1);
    if (performance.now() - t0 > ms) return;
  }
}
// every frame of play
function smoothTick() {
  if (DRAW.lost) return;
  if (SMOOTH.place !== PLACE && SOUND.g) ((SMOOTH.place = PLACE), smoothLater(echoesAhead(PLACE), PLACE));
  if (SMOOTH.fight !== PLACE && FIGHT.on && FIGHT.place === PLACE && GUN.id) ((SMOOTH.fight = PLACE), smoothLater(gunsAhead(), PLACE));
  if (SMOOTH.jobs.length && !(WORLD.next && !WORLD.next.ready)) smoothWork(SMOOTH.ms, false); // (while the next place is being made, that comes first)
}
// every frame behind a menu: everybody's body first (12), then what is on the list
function menuIdle(ms) {
  if (!SMOOTH.menu && READY.work && READY.done >= READY.all && !DRAW.lost) {
    SMOOTH.menu = true;
    smoothLater(cardAhead(), null, true);
    smoothLater(() => typeof prmGl === "function" && prmGl(), null, true); // (the small picture of a thing you find has a program of its own: 14h)
    smoothLater(bagAhead(), null, true);
  }
  if (bagFill()) return;
  if (!READY.work || READY.done < READY.all) peopleReady(ms);
  else if (SMOOTH.jobs.length) smoothWork(ms, true);
}
// the echoes of all rooms of a place that was opened at once (one that was made while you walked has them: 17), or the first sound in each stalls
function* echoesAhead(P) {
  const g = SOUND.g;
  yield* soundRoomSteps(...soundEchoOf(g, null)); // (and that of nowhere: a doorway)
  for (const r of P.rooms) (yield* soundRoomSteps(...soundEchoOf(g, r)), yield);
}
// the weapons you carry, so that the first time you take one of them it is there (06 makes them ready while nobody sees them)
function* gunsAhead() {
  yield;
  for (const id of new Set([...GUN.belt, GUN.arm, GUN.bag, ...GUN.have.filter(id => GUNS[id].slot && (GUNS[id].slot === "hand" || ARMS.stock[id] > 0))])) {
    if (!id || !GUNS[id] || GUN.kits[id]) continue;
    gunKit(id);
    yield;
  }
}
// the pictures of the things you have, for the bag (49)
function* bagAhead() {
  for (const id of new Set([...gearData().have.map(h => h.id), ...Object.values(gearData().worn)])) if (THINGS[id]) (bagBig(id), yield);
}
// every program that the menu's picture does not use draws one point of nothing, one program a frame: a card's driver makes the last of a program
// at its first use, and that would be the first shot, the first mirror, the first look into space. (Drawn where the next picture wipes it away)
function* cardAhead() {
  const box = PLACE.rooms.find(r => r.gpu && r.gpu.chunks.length).gpu.chunks[0].vao,
    add = [gl.ONE, gl.ONE, gl.ZERO, gl.ONE],
    over = [gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE],
    rows = [
      [() => progScene, () => box, over, () => gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, 1)],
      [() => PUFF.prog, () => PUFF.vao, over, () => gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1)],
      [() => mirrorProg(), () => emptyVao, null, () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)],
      [() => progSky, () => emptyVao, null, () => gl.drawArrays(gl.TRIANGLES, 0, 3)],
      [() => progStar, () => emptyVao, add, () => gl.drawArrays(gl.POINTS, 0, 1)],
      [() => progSpace, () => box, null, () => gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, 1)],
      [() => progDrift, () => emptyVao, add, () => gl.drawArrays(gl.LINES, 0, 2)],
      [() => progSprite, () => spriteVao, over, () => gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, 1)],
    ];
  for (const [prog, vao, blend, draw] of rows) {
    const p = prog(),
      { main } = DRAW;
    gl.bindFramebuffer(gl.FRAMEBUFFER, main.fb);
    gl.viewport(0, 0, main.w, main.h);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, 1, 1);
    p === progScene ? sceneProg(p, 0) : gl.useProgram(p.p);
    glMarks(p === progScene || p === progSky || p === progSpace);
    if (p === progSpace) glUse(p.u.uSunMap, 0, spaceSunMap.tex);
    if (p === MIRROR.p) glUse(p.u.uTex, 5, DRAW.air2.tex);
    if (blend) (gl.enable(gl.BLEND), gl.blendFuncSeparate(...blend), gl.depthMask(false));
    else gl.disable(gl.BLEND);
    p === progSky ? gl.disable(gl.DEPTH_TEST) : gl.enable(gl.DEPTH_TEST);
    gl.bindVertexArray(vao());
    draw();
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.disable(gl.SCISSOR_TEST);
    glMarks(true);
    yield;
  }
}
