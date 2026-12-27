// Hands, feet and eyes for the scripts that play the story (journey.js, journey-b.js): J in the page. What it watches: J.log, J.frames
// ---------- in the page: hands, feet and eyes ----------
function TOOLS() {
  const J = (window.J = { log: [], frames: [], steps: {}, on: "", clock: 0, busy: {} }), P = PLAYTEST; // prettier-ignore
  const note = (kind, words) => J.log.push(`${kind}: ${words} [${PLACE.id} ${BODY.x.toFixed(1)}, ${BODY.z.toFixed(1)}, ${QUEST.step}, ${J.clock.toFixed(0)} s]`); // prettier-ignore
  J.note = note;
  cv.requestPointerLock = null; // (the script has no mouse to lock)
  // one step of the game, timed; what took long is named by the part of the loop that took it
  const parts = ["bodyStep", "useTick", "sceneTick", "questTick", "hudTick", "saveTick", "useLook", "handsPlace", "selfPlace", "worldTick", "mateTick", "gearTick", "jobsTick", "helmTick", "fightTick", "saveNow", "saveLoad", "changesRun", "sceneOpen", "handsBuild", "selfBuild", "talkOpen", "questGo", "worldSwap", "moversLook", "voiceSay", "raidTick", "navBuild", "personMake", "adDress", "adReady"]; // prettier-ignore
  let now = {};
  for (const n of parts) {
    let f; try { f = (0, eval)(n); } catch { continue; } // prettier-ignore
    if (typeof f !== "function") continue;
    const g = function (...a) { const t = performance.now(); try { return f.apply(this, a); } finally { now[n] = (now[n] || 0) + performance.now() - t; } }; // prettier-ignore
    try { (0, eval)(`(g => { ${n} = g; })`)(g); } catch {} // prettier-ignore
  }
  J.s = (secs, until) => {
    for (let i = 0; i < secs * 60; i++) {
      if (until && until()) return true;
      now = {};
      const t = performance.now(), was = PLACE.id, next = WORLD.next; // prettier-ignore
      if (!PLAYING) return !!(until && until());
      P.step(1 / 60);
      const ms = performance.now() - t;
      J.clock += 1 / 60;
      if (ms > 9) J.frames.push({ ms, at: `${was}${PLACE.id !== was ? " to " + PLACE.id : ""}`, step: QUEST.step, why: Object.entries(now).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n, v]) => `${n} ${v.toFixed(0)}`).join(", ") + (next ? ` (making ${next.id})` : "") }); // prettier-ignore
      J.n = (J.n || 0) + 1;
      watch();
    }
    return !!(until && until());
  };
  // ---- what is watched ----
  let step = "", mark = null, spoke = null; // prettier-ignore
  const watch = () => {
    if (QUEST.step !== step) {
      if (mark && len2(mark[0] - BODY.x, mark[2] - BODY.z) > 4 && mark[3] === PLACE.id) note("MARK", `"${step}" ended ${len2(mark[0] - BODY.x, mark[2] - BODY.z).toFixed(1)} m from its mark ${mark.slice(0, 3).map(v => v.toFixed(1))}`); // prettier-ignore
      J.steps[QUEST.step] = (J.steps[QUEST.step] || 0) + 1;
      if (J.steps[QUEST.step] > 1 && !J.loading) note("AGAIN", `the step "${QUEST.step}" begins for the ${J.steps[QUEST.step]}. time, after "${step}"`);
      step = QUEST.step;
    }
    const m = QUEST.on && questMark();
    if (m && !m.every(v => Number.isFinite(v))) mark || note("MARK", "is no place");
    mark = m ? [m[0], m[1], m[2], PLACE.id] : null;
    if (!Number.isFinite(BODY.x + BODY.y + BODY.z)) throw new Error("your body is lost");
    if (BODY.y < (PLACE.id === "well" ? -4.5 : -3) && !ADR.on && !FIGHT.down) throw new Error("you fell out of the place");
  };
  // two voices near you at once, or somebody in the middle of your talk
  const say0 = window.say;
  window.say = (who, text, secs, now) => {
    const at = q => (q.head ? q.head() : q.at) || [0, 0, 0], d = q => { const a = at(q); return len3(a[0] - BODY.x, a[1] - BODY.y - 1.6, a[2] - BODY.z); }; // prettier-ignore
    const near = d(who) < 5;
    if (TALK.on && TALK.person !== who && near) note("OVER", `"${text}" (${who.id || who.name}) in the middle of a talk with ${TALK.person.id || TALK.person.name}`);
    else if (near && (now || !sayWait(who))) for (const b of HUD.bubbles) if (!b.gone && b.person !== who && b.t > 0.7 && d(b.person) < 5) note("OVER", `"${text}" (${who.id || who.name}) over "${b.text}" (${b.person.id || b.person.name})`); // prettier-ignore
    return say0(who, text, secs, now);
  };
  const talk0 = talkOpen;
  talkOpen = (p, tree, done) => {
    if (TALK.on) note("OVER", `a talk with ${p.id || p.name} opens while you talk with ${TALK.person.id || TALK.person.name}`);
    for (const b of HUD.bubbles) if (!b.gone && b.t > 0.8 && b.person !== p && b.person.head && len2(b.person.head()[0] - BODY.x, b.person.head()[2] - BODY.z) < 4) note("OVER", `the talk with ${p.id || p.name} opens over "${b.text}" (${b.person.id || b.person.name})`); // prettier-ignore
    return talk0(p, tree, done);
  };
  // ---- feet: a way over the floor round things and people, then walk it ----
  const free = (x, z, low) => {
    const top = BODY.y + (low ? 1.15 : BODY.tall);
    for (const s of solidNear(x, z)) if (s[4] > BODY.y + WALK.stepUp + 0.01 && s[1] < top - 0.01 && Math.hypot(x - clamp(x, s[0], s[3]), z - clamp(z, s[2], s[5])) < BODY.r + (len2(x - BODY.x, z - BODY.z) < 0.4 ? -0.03 : 0.02)) return false; // prettier-ignore
    return true;
  };
  const near = d => bodyPeople().filter(q => q.at && !q.hidden && len2(q.at[0] - BODY.x, q.at[q.at.length - 1] - BODY.z) < d).map(q => q.id); // prettier-ignore
  J.path = (x, z, tol, low) => {
    const G = 0.12, sx = BODY.x, sz = BODY.z, from = new Map([[0, null]]), todo = [[0, 0]], folk = bodyPeople().filter(q => q.at && !q.hidden && !(MATE.p && q === MATE.p)); // prettier-ignore
    let end = null;
    for (let h = 0; h < todo.length && h < 50000 && end === null; h++) {
      const [i, k] = todo[h];
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { // prettier-ignore
        const n = [i + a, k + b], key = n[0] * 100000 + n[1], px = sx + n[0] * G, pz = sz + n[1] * G; // prettier-ignore
        if (from.has(key) || !free(px, pz, low) || folk.some(q => Math.hypot(px - q.at[0], pz - q.at[q.at.length - 1]) < BODY.r + (q.r || 0.24))) continue;
        from.set(key, i * 100000 + k);
        todo.push(n);
        if (Math.hypot(px - x, pz - z) <= tol) { end = key; break; } // prettier-ignore
      }
    }
    if (end === null) return null;
    const out = [];
    for (let k = end; k; k = from.get(k)) { const n = Math.round(k / 100000); out.unshift([sx + n * G, sz + (k - n * 100000) * G]); } // prettier-ignore
    return out;
  };
  J.to = (x, z, o = {}) => {
    const tol = o.tol || 0.2;
    for (let tries = 0; tries < 6; tries++) {
      if (len2(x - BODY.x, z - BODY.z) <= tol) return true;
      const way = J.path(x, z, tol, o.low);
      if (!way) { if (tries > 1) note("WAY", `no way to ${x}, ${z}; near you: ${near(2)}`); J.s(2); continue; } // prettier-ignore
      let stuck = 0;
      for (let j = 0; j < way.length && !stuck; j += 3) {
        const [px, pz] = way[Math.min(way.length - 1, j + 2)];
        for (let n = 0; Math.hypot(px - BODY.x, pz - BODY.z) > (o.run ? 0.4 : 0.1); n++) {
          if (o.until && o.until()) return (P.hold(), true);
          if (TALK.on && !o.talking) return (P.hold(), "talk");
          if (STAGE.on && !STAGE.on.free) { P.hold(); J.until("the scene to end", 90, () => !STAGE.on); n = 0; } // prettier-ignore
          BODY.yaw = Math.atan2(pz - BODY.z, px - BODY.x);
          BODY.pitch = 0;
          P.hold("KeyW" + (o.run ? " ShiftLeft" : "") + (o.low ? " KeyC" : ""));
          J.s(1 / 60);
          if (n > 100) { stuck = 1; break; } // prettier-ignore
        }
      }
      if (!stuck) return (P.hold(), true);
      note("STUCK", `on the way to ${x}, ${z}; near you: ${near(1.2)}`);
      BODY.yaw += 2.4; P.hold("KeyW"); J.s(0.4); P.hold(); J.s(0.8); // prettier-ignore
    }
    throw new Error(`stuck in ${PLACE.id} on the way to ${x}, ${z} at ${BODY.x.toFixed(1)}, ${BODY.y.toFixed(1)}, ${BODY.z.toFixed(1)}; near: ${near(2)}; down ${FIGHT.down}, held ${!!GRAB.f}, pose ${!!BODY.pose}, menu ${HUD.menu}, act ${!!ACT}, him ${MATE.p ? [MATE.p.pos[0].toFixed(2), MATE.p.pos[2].toFixed(2), MATE.go, MATE.mode, MATE.stuck.toFixed(1)] : ""}, talk ${TALK.id}, v ${BODY.vx.toFixed(2)} ${BODY.vz.toFixed(2)}, foes ${FOES.list.filter(f => len2(f.p.x - BODY.x, f.p.z - BODY.z) < 2).map(f => [f.p.id, f.state, f.dead, f.p.x.toFixed(1), f.p.z.toFixed(1)])}`);
  };
  // straight on, as over stairs
  J.on_ = (...pts) => { for (const [x, z] of pts) { for (let t = 0, n = 0; len2(x - BODY.x, z - BODY.z) > 0.15; t++) { BODY.yaw = Math.atan2(z - BODY.z, x - BODY.x); BODY.pitch = 0; P.hold("KeyW"); J.s(1 / 60); if (t > 1500) { if (n++ > 1) throw new Error(`stuck on the way to ${x}, ${z} at ${BODY.x.toFixed(1)}, ${BODY.z.toFixed(1)}; near: ${near(2)}`); note("STUCK", `going to ${x}, ${z}; near you: ${near(1.2)}`); BODY.yaw += 1.6; J.s(0.6); t = 0; } } P.hold(); } J.s(0.2); return true; }; // prettier-ignore
  // ---- eyes and hands: look at the thing that says these words, go to it, use it with the key's own function
  J.use = (words, o = {}) => {
    const row = () => PLACE.uses.filter(u => (!o.who || u.who === o.who) && (!o.name || val(u.name) === o.name) && !(u.off && u.off()) && ((u.say && String(val(u.say) || "").startsWith(words)) || (u.say2 && String(val(u.say2) || "").startsWith(words)))).sort((a, b) => far(a) - far(b))[0], far = u => { const q = val(u.at); return len3(q[0] - BODY.x, q[1] - BODY.y - 1.2, q[2] - BODY.z); }; // prettier-ignore
    if (!J.s(o.wait || 6, row)) throw new Error(`nothing says "${words}" in ${PLACE.id} at ${BODY.x.toFixed(1)}, ${BODY.z.toFixed(1)}`);
    let seen = "";
    for (let tries = 0; tries < 24; tries++) {
      const u = row();
      if (!u) { J.s(0.5); continue; } // prettier-ignore
      const q = val(u.at);
      for (const [dy, da] of [[0, 0], [0.12, 0], [-0.15, 0], [0, 0.07], [0, -0.07]]) { // prettier-ignore
        P.look(q[0], q[1] + dy, q[2]);
        BODY.yaw += da;
        J.s(1 / 60);
        useLook(bodyCam(1));
        const a = USE && String(val(USE.say) || ""), b = USE && String(val(USE.say2) || ""); // prettier-ignore
        if (a && a.startsWith(words) && (!o.name || USE === u)) return (pressUse(), J.s(o.then ?? 0.3), true);
        if (b && b.startsWith(words)) return (pressUse(true), J.s(o.then ?? 0.3), true);
        if (a) seen = a;
      }
      // not yet: a step nearer, or to the side
      if (far(u) > 1.0 && !o.still) { P.look(q[0], q[1], q[2]); BODY.pitch = 0; P.hold(tries % 5 === 4 ? "KeyW KeyD" : tries % 5 === 3 ? "KeyW KeyA" : "KeyW"); J.s(0.22); P.hold(); } // prettier-ignore
      J.s(0.25);
    }
    const u = row(), q = u ? val(u.at) : [0, 0, 0]; // prettier-ignore
    throw new Error(`"${words}" at ${q.map(v => v.toFixed(1))} is never offered at the dot, from ${BODY.x.toFixed(1)}, ${BODY.z.toFixed(1)} (seen: "${seen}"); near: ${near(2)}`);
  };
  // answer by the first words of a choice; "" is the last one. Ends when the talk is over
  J.talk = (...picks) => {
    if (!J.s(14, () => TALK.on)) throw new Error(`no talk begins (for "${picks[0]}")`);
    let n = 0;
    for (let t = 0; t < 900 && TALK.on && !TRADE.on && !CARDS.on; t++) {
      if (!J.s(30, () => TALK.ready || !TALK.on)) throw new Error("the talk hangs at " + TALK.id + JSON.stringify([TALK.on, TALK.ready, TALK.t, TALK.i, TALK.opts && TALK.opts.map(o => o[0]), HUD.bubbles.map(b => [b.text, b.t, b.gone])]));
      if (!TALK.on) break;
      const w = picks[n++], i = w === undefined || w === "" ? TALK.opts.length - 1 : w[0] === "#" ? +w.slice(1) : TALK.opts.findIndex(o => o[0].startsWith(w)); // prettier-ignore
      if (i < 0) throw new Error(`"${w}" is not offered: ${TALK.opts.map(o => o[0]).join(" / ")}`);
      J.s(0.4);
      talkPick(i);
      J.s(0.1);
    }
    if (n < picks.length) note("TALK", `ended before "${picks[n]}"`);
    J.s(0.3);
    return true;
  };
  J.until = (what, secs, f) => { if (!J.s(secs, f)) throw new Error(`waited ${secs} s for ${what}, in ${PLACE.id} at ${BODY.x.toFixed(1)}, ${BODY.z.toFixed(1)}, step ${QUEST.step}${TALK.on ? ", talk " + TALK.id : ""}`); return true; }; // prettier-ignore
  J.state = () => ({ place: PLACE.id, step: QUEST.step, at: [BODY.x, BODY.y, BODY.z].map(v => +v.toFixed(1)), cells: QUEST.cells, wear: HANDS.wear, man: WITH.on, facts: Object.keys(LEDGER.facts).length, line: HUD.line }); // prettier-ignore
  J.save = () => { const was = localStorage.getItem(SAVE_KEY); saveNow(); return { text: localStorage.getItem(SAVE_KEY), kept: localStorage.getItem(SAVE_KEY) !== was || !BODY.pose }; }; // prettier-ignore
}
module.exports = TOOLS;
