// The wreck: Runner Seven, your courier ship, cut in half in the Long Dark. Where the game begins.
// A place file: the layout as data, and the things you can use in it. See content/README.md for the format.
addPlace({
  id: "wreck",
  name: "Runner Seven",
  w: 18,
  h: 8,
  rooms: [
    [1, 2, 3, 5],
    [5, 1, 11, 6],
    [13, 2, 15, 5],
    [4, 3, 4, 4],
    [12, 3, 12, 4],
  ],
  // special tiles: H the breach (a hatch you can step out of), W windows
  tiles: {
    H: [
      [0, 3],
      [0, 4],
    ],
    W: [
      [16, 2],
      [16, 3],
      [16, 4],
      [16, 5],
      [6, 0],
      [7, 0],
      [8, 0],
      [9, 0],
      [10, 0],
    ],
  },
  props: [
    ["lockers", 8, 1.35, PI / 2],
    ["lockers", 10.2, 1.35, PI / 2],
    ["bunk", 6, 6.1, 0],
    ["console", 15.2, 3.5, PI],
    ["crate", 2.2, 2.6, 0.4],
    ["spool", 10.5, 5.6, 0],
    ["crateM", 6.6, 3.2, 1.2],
    ["pipes", 2.6, 5.4, 0],
    ["crate", 9.4, 4.6, 0.7],
    ["crate", 14.2, 2.4, 0.3],
  ],
  lamps: [
    { x: 8, y: 3.5, r: 4.5, i: 0.32, fl: 1 },
    { x: 14, y: 3.5, r: 3.5, i: 0.3, fl: 0 },
    { x: 2, y: 4, r: 3, i: 0.38, fl: 1 },
  ],
  // things you can use: where, a name, the prompt (a) and what happens (f)
  things: [
    {
      x: 8,
      y: 1.9,
      n: "Weapons locker",
      a: () => (S.f.proGun ? "Empty" : "Take your sidearm"),
      f: () => {
        if (S.f.proGun) return toast("Empty. You already took everything.", 2);
        S.f.proGun = 1;
        S.supp = 1;
        GUNM = gunModel(LOOK, S.supp);
        S.res = Math.max(S.res, 36);
        S.mag = MAGN();
        if (!S.armed) toggleGun();
        sfx("reload");
        toast(
          "<b>Pulse pistol, suppressed</b><br><small>Courier Office issue, with a suppressor screwed on: a soft cough instead of a crack, and a small flash. Three cell packs. H holsters it; Q strikes with it. Take the suppressor off in your pack (I) for full damage.</small>",
          5,
        );
      },
    },
    {
      x: 10.2,
      y: 1.9,
      n: "Suit locker",
      a: () => (S.f.proSuit ? "Empty" : "Put on the vacuum suit"),
      f: () => {
        if (S.f.proSuit) return toast("Empty.", 2);
        S.f.proSuit = 1;
        snd("door");
        toast(
          "<b>Vacuum suit</b><br><small>Ninety seconds of air in the pack, and a cracked visor. It will have to do.</small>",
          3.5,
        );
      },
    },
    {
      x: 6,
      y: 5.5,
      n: "Emergency kit",
      a: () => (S.f.proKit ? "Empty" : "Patch yourself up"),
      f: () => {
        if (S.f.proKit) return toast("Nothing left in it.", 2);
        S.f.proKit = 1;
        S.hp = S.maxHp;
        snd("blip");
        toast("Foam on the cuts, a stim in the thigh. You can stand straight again.", 3);
      },
    },
    {
      x: 14.6,
      y: 3.5,
      n: "Flight console",
      a: () => "Read the last log",
      f: () =>
        say(
          { name: "Flight console", spr: portraitTram },
          "RUNNER SEVEN · COURIER OFFICE OF THE CONCORD. VAULT COUPLING: SEVERED. DRIVE: GONE WITH THE VAULT. BEACON: CUT. CABIN AIR: " +
            Math.max(0, Math.ceil(S.f.proAir || 0)) +
            " S. Last contact: a cutter, call sign RED TITHE, holding forty metres off the breach.",
          [bye("Close the log.")],
        ),
    },
  ],
  // anything else the level needs: its regions, what happens when you go down, a tick each frame, special tiles
  extra: {
    n: "Runner Seven",
    region: x => (x < 4 ? "The breach" : x < 12 ? "Cabin" : "Cockpit"),
    onDown: () => {
      toast("You black out... and come to on the deck, gasping. The scrubbers found one more breath for you.", 4);
      proWake(true);
    },
    tick: dt => {
      DARK = 0.18 - BRIGHT * 0.5;
      if (MODE !== "walk") return;
      if (CUR.wake > 0) {
        CUR.wake -= dt;
        if (CUR.wake < 2.2) P.pitch += (-8 - P.pitch) * Math.min(1, dt * 1.3);
      }
      S.f.proAir = (S.f.proAir ?? PRO_AIR) - dt;
      if (TIME % 2.6 < dt) alarmBeep();
      if (S.f.proAir <= 0) {
        S.f.proAir = PRO_AIR;
        playerDown();
      }
    },
    useTile: t => {
      if (t === "H") {
        setPrompt(S.f.proSuit ? "Step out through the breach" : "The breach (you need a suit first)", () => {
          if (!S.f.proSuit) return toast("Torn plastic, and vacuum behind it. Not without a suit.", 2.5);
          goEVA("pro");
        });
        return true;
      }
      if (t === "W") {
        setPrompt("Look out", () =>
          toast(
            CUR.MAP[3][16] === "W" && P.x > 12
              ? "Stars, slowly turning. Forty metres off: a small red cutter, its airlock lit green. Someone left the door on."
              : "Dead hulls in every direction. No lights but one: the cutter they left behind.",
            3.5,
          ),
        );
        return true;
      }
      return false;
    },
  },
});
