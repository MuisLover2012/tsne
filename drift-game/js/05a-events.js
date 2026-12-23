// ===== events: how the core game tells the systems what happened, without calling them directly =====
// Core play (moving, shooting, the AI) emits an event when something happens; any system that cares listens with on().
// So a new system (skills, quests, achievements, the map) hooks in by listening, and the core never needs to know it
// exists. Events in use (data in braces):
//   shot      { x, y, quiet, hit, who, ax, ay, bx, by }  you fired a round (from ax,ay to bx,by; quiet = silenced)
//   kill      { who, how }       you put someone down ("shot", "takedown", "strike")
//   hurt      { who, dmg, how }  you hurt someone and they're still up
//   buy       { item, cr }       you bought something
//   talk      { who }            a talk opened (13k)
//   talkline  { who, part, at }  they say a line of it, from the clock time `at`; part: the talk's node, or the name it gives (18w)
//   talkend   { who }            the talk is over
//   lifeat    { scene, name }    a life scene has come to its gate `name` and waits there (18v)
//   youhurt   { dmg, how }       something is about to hurt you ("bolt", "blast"); listeners may lower dmg (armour)
//   tick      { dt }             once a frame while you play (13-walk healTick): for systems that run over time
//   dodged    { bolt }           a guard's bolt went through you mid-dodge
//   slide     {}                 you started a slide
//   dodge     {}                 you started a dodge
//   bandage   {}                 you pressed B (or held d-pad down): bandage yourself (15i-tough)
//   viewmodel (none)             the first-person gun is drawn: draw what your hands do over it (15i-tough)
//   spacehurt / spacekill { who, dmg, how }  you hurt or killed someone outside (a raider on a spacewalk, a ship)
//   shiptick  { dt }             once a frame at the helm (17c updFlight)
//   shipdodged { at }            a cutter's bolt went through your runner mid-dodge: a perfect dodge (17c)
//   raiderpass { e }            a raider came past your ship close by, before it fights (17s passTick)
//   shipshed  { part }          a hit tore a part off your runner: gunL, gunR, engineL, engineR (17g shipShed)
//   snare     { st, n }         the big ship catches her (17o): "line" one bites, "haul" the winches pull, "down" she strikes its deck
//   suitbreach { id }          your space suit tore open
//   broke     { prop, by }       a prop fell apart (13p-break); by: "you" or the guard whose shot or charge did it
//   blast     { x, y, r, by }    a pillar blew (13p-break)
//   reset     {}                 the room was put back (after you go down, or a new setup)
//   newgame   {}                 Start over: a fresh game (after its reset)
//   save / load { data }         a save was written or read (20-save)
//   cutscene  { name }           a cutscene started (18m-cutscene)
//   cutend    { name, skipped }  it ended, or was skipped
//   killcam   { who, how }       a kill is being replayed in slow motion (18q-killcam)
//   disguise  { on, blown, who } you put on a guard's uniform, or it was seen through (13m-disguise)
//   bodyhidden { who }           you hid a body in a stash spot (13m)
//   search    { who }            you search a body (13m prompt; 18e-loot opens it)
//   netalert  { net, body }      a body was found: that radio net is on a long alert (13n-alert)
//   trace     { kind, who, t, zAt, dx, dy, body }  a round's path was followed (13-walk traceShot); listeners may change what it
//                                hits (body(kind, o, low) tests one more body against h.t)
//   shotroll  { who, loc, ch, mul, kill, dmg }  a round hit someone (13-walk shotDamage): listeners may raise the crit
//                                chance (ch: the highest chance wins, chances never add up), a crit's weight (mul), the
//                                chance a crit kills outright (kill) or the damage (dmg); crit is set after the roll
//   draw      {}                 the world is drawn, before your gun and sights (13-walkview renderWalk): overlays
//   lit       { hands }          the inside of a ship is painted, or (hands) your own two over it: a system may throw a light on it (17y hullLight)
//   tagkey    {}                 the tag button was pressed (Y, or a tap of the pad's d-pad right)
//   ui        { dt }             every frame, in every mode (09 fadeUi): what stands over the picture keeps its clock here
//   rammed    { who, r }         your shoulder charge hit a guard (15c; r: the perk's rank)
//   shieldhit { who, bolt }      a guard's bolt hit the guard you hold up as a shield (13c; 15g takes it)
//   padkeys   { used }           the pad's buttons, walking about, before the game takes them: a system that has them for itself sets used (09)
//   cardhit   {}                 a table scene's hand has touched the table: what it does on it happens now (18wh)
//   prompt    { t, cb }          nothing else is on E: a system may fill in words and what E does (13a)
//   takedown  { who, how }       a takedown from behind starts (13b): how "choke" or "quick"; a listener may change it
//   bodyprompt { who, n, act }   you're by a body (13m): a listener may set the prompt's words and what E does
//   took      { who, id }        you took something off a body (18e): id is the loot kind, or "uniform"
//   lockout   { no, go }         you want out of an airlock (17-eva startEVA): a listener may keep it shut by giving the reason, or
//                                take you somewhere else than out on a spacewalk (go: a function)
//   leaving   { to, stop }       you use a way out of a level (18xb): a listener keeps you here by giving `stop` a line to show
//   exit      { to, from, lock } you came through it into the next level (18xb; lock: by an airlock)
//   shown     {}                 this frame is on the screen (19-main)
//   introend  { held }           the intro's last line is out (18u): a listener that goes on from there sets `held` (18zc)
//   lifegate / lifedone { ... }  a life scene's gate opened ({ scene, name, timeout }); a scene ran to its end ({ name }) (18v)
//   berth     { st }             your ship in her berth (17q): cold, warm, ready, loose, free, out, and "door" as it starts to move
//   berthout  {}                 you have flown her out of it
//   lane      { st }             the long burn (17n): "burn" lit, "lamps" the last lit buoys are behind you, "done"
//   rob       { who, cr }        you emptied a vendor's till (13j robTill)
//   hudbits   [bits]             the line under the stealth meter is being written: push your own words (13n alertHud)
//   crime     { kind, sev, x, y, victim }  something you did that the law cares about (any system; 18wf listens)
//   report / wanted  { who, f, heat, kind } / { f, lv, was }  a witness reported you; your wanted level with a faction changed (18wf)
//   story     { at, part }       the story reached a point that changes what you own (18za-kit): "start" you wake with
//                                nothing, "aboard" your sidearm goes into the footlocker, "gun" you take it out, "later" a test
//                                start past the boarded ship
const BUS = {};
// listen for an event; returns a function that stops listening
function on(ev, fn) {
  (BUS[ev] = BUS[ev] || []).push(fn);
  return () => (BUS[ev] = BUS[ev].filter(f => f !== fn));
}
// tell every listener that something happened
function emit(ev, data) {
  const l = BUS[ev];
  if (l) for (let i = 0; i < l.length; i++) l[i](data);
}
