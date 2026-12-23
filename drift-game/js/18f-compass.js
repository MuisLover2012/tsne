// ---- the compass: a strip along the top of the screen showing what lies which way. Ticks every 15°, the four
// headings, the step of the quest you're on (a bright mark with how far it is), and points of interest: the deck's
// areas (named once you've been there) and the people who trade. Only the mark nearest the middle shows its name;
// the quest mark always shows how far it is.
// Quest steps say where they lead with where() in QUEST_LOG (18b), and which level that is in (`at`: elsewhere the mark is on the door
// that goes there); areas come from MAP_AREAS.
const CSTRIP = {
  half: 1.35, // radians from the middle to each end of the strip
  w: 560, // the strip's width in CSS pixels
  name: 0.3, // a mark this close to the middle (radians) shows its name
  heads: ["E", "SE", "S", "SW", "W", "NW", "N", "NE"], // the eight headings, from angle 0 (east) clockwise
};
const CMP = { el: null, ticks: [], marks: [] };
// build the strip's elements once: 24 ticks (every 15°) and a pool of marks
function compassBuild() {
  const el = document.createElement("div");
  el.id = "compass";
  el.className = "ui";
  el.innerHTML = `<i class="cLine"></i><i class="cMid"></i>`;
  for (let k = 0; k < 24; k++) {
    const t = document.createElement("b");
    t.className = k % 3 ? "cTick" : "cTick cHead";
    if (k % 3 === 0) t.textContent = CSTRIP.heads[k / 3];
    el.appendChild(t);
    CMP.ticks.push(t);
  }
  document.body.appendChild(el);
  CMP.el = el;
}
// place one element on the strip by its angle from where you look; hidden past the ends
function compassPlace(node, rel) {
  const off = Math.abs(rel) > CSTRIP.half;
  node.style.display = off ? "none" : "";
  if (!off) node.style.transform = `translateX(${((rel / CSTRIP.half) * CSTRIP.w) / 2}px)`;
  return !off;
}
// a mark from the pool, made on first use
function compassMark(i) {
  if (!CMP.marks[i]) {
    const m = document.createElement("span");
    CMP.el.appendChild(m);
    CMP.marks[i] = m;
  }
  return CMP.marks[i];
}
// the quest you're on (the first main one not done, else the first not done) and its next step; while that step waits for a job of its
// own (`by`: a side quest's id), the job's
function trackedStep() {
  const here = QUEST_LOG.filter(q => (!q.level || q.level === LEVEL.id) && !questDone(q)), // the training deck's own stay on it
    next = q => q && q.steps.find(s => !s.done()),
    st = next(here.find(q => q.main) || here[0]);
  return (st && st.by && next(here.find(q => q.id === st.by))) || st;
}
// where a step leads you from here: its own spot, or the way to the level it is in (`at`)
const stepSpot = st => (st.where && st.where()) || (st.at && st.at !== LEVEL.id ? wayTo(st.at) : null);
// the way from this level to another: the exit (or the lift) here that leads there through as few doors as it takes, or null
const WAY = { from: null, to: null, door: null };
function wayTo(id) {
  if (WAY.from === LEVEL && WAY.to === id) return WAY.door;
  const first = { [LEVEL.id]: null },
    line = [LEVEL.id];
  for (const at of line) {
    const { exits = [], lift } = LEVELS[at] || {};
    for (const e of lift && lift.to ? [...exits, { to: lift.to, x: lift.at[0], y: lift.at[1] }] : exits)
      if (!(e.to in first)) ((first[e.to] = at === LEVEL.id ? e : first[at]), line.push(e.to));
  }
  return Object.assign(WAY, { from: LEVEL, to: id, door: first[id] || null }).door;
}
// what the compass shows now: [{x, y, n, kind}]
function compassPoints() {
  const pts = [],
    here = areaAt(P.x, P.y),
    st = trackedStep(),
    to = st && stepSpot(st);
  if (to) pts.push({ x: to.x, y: to.y, n: typeof st.t === "function" ? st.t() : st.t, kind: "quest" });
  for (const a of LEVEL.id === "training" ? MAP_AREAS : [])
    if (a !== here) pts.push({ ...areaMid(a), n: SEEN.has(a.n) ? a.n : "", kind: "area" });
  for (const p of PEOPLE) if (p.role === "vendor" && !p.dead) pts.push({ x: p.x, y: p.y, n: p.name, kind: "trade" });
  return pts;
}
// each frame: turn the strip with your view and place the marks
function compassTick() {
  if (!CMP.el) compassBuild();
  CMP.el.style.display = MENUO || !P ? "none" : "";
  if (MENUO || !P) return;
  CMP.ticks.forEach((t, k) => compassPlace(t, angDiff(P.a, (k * Math.PI) / 12)));
  const pts = compassPoints();
  for (const p of pts) p.rel = angDiff(P.a, Math.atan2(p.y - P.y, p.x - P.x));
  // only the one point nearest the middle is named, so names never pile up; the quest step's name wins when it's near
  const q = pts.find(p => p.kind === "quest" && Math.abs(p.rel) < CSTRIP.name),
    named = q || pts.reduce((b, p) => (p.kind !== "quest" && Math.abs(p.rel) < Math.abs(b ? b.rel : CSTRIP.name) ? p : b), null);
  pts.forEach((p, i) => {
    const m = compassMark(i),
      d = Math.hypot(p.x - P.x, p.y - P.y),
      cls = "cMark " + p.kind;
    if (m.className !== cls) m.className = cls;
    if (!compassPlace(m, p.rel)) return;
    const name = p === named,
      h = `<em>${name ? p.n : ""}</em>${p.kind === "quest" || (name && p.n) ? `<small>${Math.round(d)} m</small>` : ""}`;
    if (m.dataset.h !== h) ((m.innerHTML = h), (m.dataset.h = h)); // only touch the page when the text changes
  });
  for (let i = pts.length; i < CMP.marks.length; i++) CMP.marks[i].style.display = "none";
}
on("tick", compassTick);
