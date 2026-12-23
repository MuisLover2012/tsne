// ===== who lives on Berth Row, and how they look. Colours are numbers of the palette (PAL, 04); skin: 2, 3, 4, 12, 13; h in metres =====
const FOLK = {
  maret: { voice: "woman", name: "Maret", look: { h: 1.68, skin: 4, hair: 15, style: "bun", suit: 2, dark: 15, acc: 3, brow: "thin" }, lines: ["He's in there. I can hear him breathing.", "Enough that I'm standing here."] },
  ilse: { voice: "old", name: "Ilse", look: { h: 1.62, skin: 13, hair: 13, style: "bun", suit: 6, dark: 15, acc: 4, brow: "thin", build: 0 }, lines: ["Ninth sole this month.", "Boots outlast everyone."] },
  ketch: { voice: "deep", name: "Ketch", look: { h: 1.83, skin: 3, hair: 15, style: "bald", suit: 9, dark: 15, acc: 13, coat: true, chin: "square" }, lines: ["Mind your own.", "Just passing? Then pass."] },
  hob: { voice: "old", name: "Hob", look: { h: 1.74, skin: 4, hair: 13, style: "monk", suit: 14, dark: 15, acc: 12, belt: 15, build: 2, belly: 2, brow: "thin", coat: true, chin: "round" } },
  w1: { voice: "mid", name: "Runner", look: { h: 1.78, skin: 3, hair: 0, style: "short", suit: 13, dark: 14, acc: 12 }, lines: ["Pump's out again. Wait your turn."] },
  w2: { voice: "woman", name: "Runner", look: { h: 1.66, skin: 12, hair: 15, style: "ponytail", suit: 3, dark: 0, acc: 4, coat: true }, lines: ["Water's rationed anyway.", "Why am I even in this line?"] },
  w3: { voice: "high", name: "Runner", look: { h: 1.85, skin: 4, hair: 8, style: "mohawk", suit: 8, dark: 15, acc: 10, strap: 4 }, lines: ["Not my pump. Don't look at me."] },
  d1: { voice: "mid", name: "Runner", look: { h: 1.79, skin: 3, hair: 15, style: "afro", suit: 7, dark: 15, acc: 13, build: 2 }, lines: ["Double or nothing. You in?"] },
  d2: { voice: "woman", name: "Runner", look: { h: 1.69, skin: 4, hair: 0, style: "crest", suit: 1, dark: 0, acc: 4 }, lines: ["He's got nothing. He still rolls."] },
  sleeper: { voice: "muffled", name: "Runner", look: { h: 1.73, skin: 12, hair: 8, style: "long", suit: 14, dark: 15, acc: 14, coat: true, hood: 13 }, lines: ["...five more minutes."] },
};
// a bare, evenly lit floor to look people over on (tools/people.js)
addPlace("people-test", () => {
  const r = new Room("floor", [-20, -20, 20, 20], [0.42, 0.42, 0.45]);
  r.box(-8, -0.2, -8, 8, 0, 8, [0.3, 0.31, 0.36], { kind: "rubber", wear: 0.2 });
  for (const [x, z] of [[2.6, 2.6], [2.6, -2.6], [-2.6, 2.6], [-2.6, -2.6]]) r.lamp(x, 3.4, z, { dir: [-x * 0.3, -1, -z * 0.3], power: 6, reach: 9, c: [1, 0.95, 0.9], cone: 140, fill: 0.2 }); // prettier-ignore
  return { name: "people", rooms: [r], movers: [], uses: [], spawn: [0, 2, -Math.PI / 2] };
});
