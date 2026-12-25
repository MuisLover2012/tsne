// ===== the end of a fight: the last of them falls, it goes quiet, you get your breath, and the last one has something on them =====
// 49 says how a fight goes; this only waits for the moment that nobody is left who is after you. Nothing here stops you from walking on.
const FIGHTEND = { woke: 0, fell: 0, last: null };
const FEP = v3();

// is anybody still after you, or looking for you?
function fightGoesOn() {
  if (PLACE.coming && PLACE.coming()) return true; // (the place sends more)
  if (PLACE.waves && !FOES.noWaves && FOES.wave < PLACE.waves.length) return true;
  for (const f of FOES.list) if (!f.dead && !f.off && (f.awake || f.state === "search" || f.state === "held")) return true;
  return false;
}
// the last one is down
function fightEnds() {
  const E = FIGHTEND;
  // (a great skill that ended it has its price first: your breath comes back by itself)
  if (!(GREAT.rest > GREATS.rest - 1)) FIGHT.breath = FIGHT.most;
  // (what is left of a mark is whole again; a mark that is gone stays gone)
  const part = FIGHT.hp % 1;
  if (part > 0.001) FIGHT.hp = Math.ceil(FIGHT.hp);
  sfx("fightQuiet", null, 1);
  if (E.last && E.last.rag && !E.last.yield && PLACE.arms !== false && QUEST.on) fightPockets(E.last, Math.min(4, E.fell));
}
// n cells in the pockets of whoever fell last: what the others gave them to hold, or took
function fightPockets(f, n) {
  let left = n;
  PLACE.uses.push({
    at: () => (f.off || !f.dead || !f.rag ? vset(FEP, 0, -99, 0) : vset(FEP, f.rag.a[0], f.rag.a[1] + 0.08, f.rag.a[2])),
    near: 2.4,
    floor: true,
    off: () => !left || f.off,
    say: () => (fightGoesOn() ? "" : "Go through the pockets"),
    go() {
      QUEST.cells += left;
      hudTell(left > 1 ? `${left} cells.` : "One cell.", 2.4);
      left = 0;
      sfx("pickup", null, 1);
    },
  });
}
{
  const open = foesOpen, fall = foeFall, wake = foeWake, tick = foesTick; // prettier-ignore
  foesOpen = () => (Object.assign(FIGHTEND, { woke: 0, fell: 0, last: null }), open());
  foeWake = (f, call = true) => {
    const was = f.awake;
    wake(f, call);
    if (!was && f.awake) FIGHTEND.woke++;
  };
  foeFall = (f, ...r) => {
    const was = f.awake;
    fall(f, ...r);
    if (was) (FIGHTEND.fell++, f.K.fly || (FIGHTEND.last = f));
  };
  foesTick = dt => {
    tick(dt);
    const E = FIGHTEND;
    if (!E.woke || fightGoesOn()) return;
    // (two or more is a fight; and they must have fallen, not lost you)
    if (E.fell > 1 && !FIGHT.down) fightEnds();
    E.woke = E.fell = 0;
    E.last = null;
  };
}
Object.assign(SFX, {
  // the ringing in your ears goes, the room comes back, and you let your breath out
  fightQuiet: k => {
    k.tone("sine", 2100, 1950, 0.9, 0.035, 0.25, 0.3);
    k.tone("sine", 98, 65, 1.5, 0.26, 0.1, 0.12);
    k.nz(1.9, 420, 110, 0.13, "lowpass", 0.7, 0.2, 0.35);
    k.nz(0.55, 1200, 400, 0.13, "bandpass", 1.4, 1.0, 0.09);
  },
});
