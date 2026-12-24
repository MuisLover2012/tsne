// ===== tree: the screen where you see what you become. A body of light, and eight ways that grow out of it. What a skill is: 24-skills; looks: css/tree.css =====
// Pieces: ICONS (what a skill does, in one small drawing), DEMOS (the same as a short moving scene), the body (voxels), the ways, the panel, the keys.
// Below all that: what the Talker's skills do in talks (they hook on to 14-hud and 26-minds), your teachers, and the relics
// ---- icons: strokes on a field of 24 by 24 ----
const ICONS = {
  airstep: "M5 20h6M13 16h6M12 4a2 2 0 100 .1M12 7l-1 5 4 2-1 4M11 12l-4 3M12 8l4 1",
  wallkick: "M4 2v20M4 14l5-2 3-4 4 2M12 8l1-3M15 3a2 2 0 100 .1M9 12l1 5 4 3M18 6l3-3M18 3h3v3",
  slideload: "M3 20h18M4 17l6-1 5 1 4-2M10 16l-3-5M6 8a2 2 0 100 .1M14 6h6v4h-6zM17 10v3M14 4l3-2 3 2",
  through: "M2 12h7M15 12h7M19 9l3 3-3 3M12 4a2 2 0 100 .1M12 8v7M9 21l3-6 3 6M9 10l3-1 3 1",
  ghost: "M7 5a2 2 0 100 .1M7 8v6l-2 7M7 14l3 7M15 5a2 2 0 100 .1M15 8v2M15 12v2M14 16l-1 2M16 16l2 2M13 21h1M18 21h1",
  longslide: "M2 19c5 0 5-6 10-6s5 6 10 6M19 16l3 3-3 3M9 9l-4-2M12 8a2 2 0 100 .1M8 12l4-1 6 2",
  storm: "M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3M13 7l-4 6h6l-4 5",
  ram: "M3 20h18M3 16l6-1 5 2h4M9 15L7 10M6 7a2 2 0 100 .1M19 15l-2-6M17 6a2 2 0 100 .1M20 4l2-2",
  drop: "M12 2v11M8 9l4 5 4-5M3 20l4-3M21 20l-4-3M12 17v4M2 22h20",
  brace: "M8 7a2 2 0 100 .1M8 10l-1 5 4 1-1 5M9 12l5-1M15 5v14M22 8l-5 2M22 13h-5M22 18l-5-2",
  kickoff: "M12 3a2 2 0 100 .1M12 6v6l-3 3M12 12l3 3M5 18l2 3M12 17v5M19 18l-2 3M18 8l3-4M21 8V4h-4",
  ride: "M12 3a2 2 0 100 .1M12 6v6M9 9h6M10 12l-1 3M14 12l1 3M8 18v1M12 17v5M16 18v1M10 20v1M14 20v1",
  freight: "M2 8h5M1 12h5M2 16h5M12 5a2 2 0 100 .1M12 8l-1 5 4 2v5M11 13l-3 6M12 9l5 2M19 6l3-3M20 11h3M19 16l3 3",
  meteor: "M12 12a4 4 0 100 .1M15 9l6-7M12 8l3-6M16 12l6-4M2 21c4-4 16-4 20 0M5 17l-2-3M19 18l2-3",
  silent: "M7 13c-2-3-1-9 2-9s3 6 1 9zM7 15l3 0c0 3-3 3-3 0M15 17c-2-3-1-9 2-9s3 6 1 9zM15 19h3c0 3-3 3-3 0",
  cloud: "M6 17a4 4 0 010-8 5 5 0 019-2 4 4 0 013 10zM9 21h1M14 21h1",
  still: "M4 3v18M8 3v18M20 3v18M16 3v18M12 7a2 2 0 100 .1M12 10v5l-1 6M12 15l2 6M2 12h20",
  big: "M14 4a3 3 0 100 .1M9 10h10v7H9zM10 17v5M18 17v5M4 10a1.6 1.6 0 100 .1M4 13l1 4-1 5M4 13l6-1",
  hop: "M5 6a2 2 0 100 .1M5 9v6l-1 6M19 6a2 2 0 100 .1M19 9v6l1 6M8 10c2-4 6-4 8 0M16 6v4h-4",
  gone: "M7 6a2 2 0 100 .1M7 9v5M4 20c3-3 5 0 8-2s5 1 8-2M5 16c2-2 4 0 6-1M14 9h2M16 5h3M18 11h2",
  blind: "M2 12c5-7 15-7 20 0-5 7-15 7-20 0M12 9a3 3 0 100 6 3 3 0 000-6M4 21L20 3",
  door: "M13 3v18l-3-2V5zM22 7l-6 2M22 12h-6M22 17l-6-2M8 12H2M5 9l-3 3 3 3",
  skittle: "M2 12h5M5 9l3 3-3 3M11 7a2 2 0 100 .1M11 10l2 5-3 5M18 5a2 2 0 100 .1M18 8l2 5-2 6M14 12l3-1",
  giveback: "M20 7H9a5 5 0 000 10h11M17 14l3 3-3 3M20 7l-1-1M15 7h1",
  bowl: "M2 12h20M19 9l3 3-3 3M7 5l-2 4M7 19l-2-4M12 5l-2 4M12 19l-2-4M17 5l-2 4M17 19l-2-4",
  plate: "M7 3h10v18H7zM7 9h10M7 15h10M2 12h3M20 8l2-2M20 12h2M20 16l2 2",
  knock: "M11 3h3v18h-3zM2 12h5M5 9l3 3-3 3M17 12l4-5M17 12h5M17 12l4 5",
  wall: "M3 3h18v18H3zM3 9h6M15 9h6M3 15h5M16 15h5M9 3l2 6-3 4 3 4-1 4M15 3l-2 5 3 5-3 4 1 4",
  iron: "M4 20L15 9M15 9l5 1c1-4-1-7-5-6l1 5M4 20l-2-2M4 20l2 2",
  voice: "M3 10v4h4l5 4V6L7 10zM15 9c2 2 2 4 0 6M18 6c4 4 4 8 0 12",
  pull: "M20 6a2 2 0 100 .1M20 9v6l-1 6M17 12H4M8 8l-4 4 4 4M11 9l-2 3 2 3",
  feud: "M6 5a2 2 0 100 .1M6 8v7M18 5a2 2 0 100 .1M18 8v7M8 10h3M16 12h-3M12 8v6M4 21l2-6 2 6M16 21l2-6 2 6",
  swap: "M3 8h15M15 4l4 4-4 4M21 16H6M9 12l-4 4 4 4",
  dark: "M8 14a6 6 0 118 0v3H8zM9 20h6M3 3l18 18",
  mine: "M12 10a2 2 0 100 4 2 2 0 000-4M12 3a9 9 0 019 9M12 21a9 9 0 01-9-9M5 5a1 1 0 100 .1M19 19a1 1 0 100 .1M19 4a1 1 0 100 .1M4 19a1 1 0 100 .1",
  see: "M12 19C2 12 5 5 9 5c2 0 3 2 3 3 0-1 1-3 3-3 4 0 7 7-3 14M2 12h4l2-3 3 6 2-3h9",
  hang: "M12 2v4M6 2h12M12 8a2 2 0 100 .1M12 11v5l-2 5M12 16l2 5M12 12l7 0M12 13l-4 2",
  turn: "M4 12a8 8 0 0114-5M20 12a8 8 0 01-14 5M18 3v4h-4M6 21v-4h4",
  keep: "M2 12h5l2-6 4 12 3-9 1 3h5",
  chain: "M2 18l7-7M9 11l3 7M12 18l8-13M16 5h4v4M9 8v3h3M9 18h3",
  fuse: "M10 14a5 5 0 100 .1M12 9l3-3c2-2 4 0 5-2M20 1v2M23 4h-2M18 2l1 1",
  stop: "M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9M2 12h3M19 12h3",
  face: "M12 3c5 0 7 4 7 9s-3 9-7 9-7-4-7-9 2-9 7-9M8 11h2M14 11h2M9 16c2 1 4 1 6-1",
  fingers: "M7 21v-8L5 9M7 13V4M10 12V3M13 12V4M16 13V7M16 13c2 3-1 6-1 8M7 21h8",
  again: "M3 5h13v9H9l-4 4v-4H3zM19 8a6 6 0 01-4 11M17 16l-3 3 3 3",
  unload: "M3 7h15v4H9l-1 7H4l1-7H3zM14 14v6M11 17l3 3 3-3",
  friend: "M8 6a2.5 2.5 0 100 .1M16 6a2.5 2.5 0 100 .1M3 20c0-9 9-9 9 0M12 20c0-9 9-9 9 0M9 12h6",
  sleeve: "M3 6l9 2 9-2v6l-6 1v8H9v-8l-6-1zM10 17h4M12 21v-6",
  enough: "M8 21v-6l-3-4 2-1 2 2V5l2-1 1 6V3h2v7l1-6 2 1-1 8c0 3-2 4-2 8zM2 3l2 2M22 3l-2 2M12 1V0",
  steamstep: "M13 4a2 2 0 100 .1M13 7l-1 5 4 3 1 5M12 12l-3 4M2 20c2-3 4 0 6-2M2 15c2-3 4 0 5-2M3 10h3",
  hostage: "M10 5a2 2 0 100 .1M10 8v7l-2 6M10 15l2 6M14 7a2 2 0 100 .1M14 10l-5 1M14 10v11M19 6h3M19 10h3M19 14h3",
  doorfall: "M3 3l12 12M15 9v6H9M4 21h16M12 18v3M7 18l-2-2M17 18l3-2",
  ironclock: "M12 5a8 8 0 100 16 8 8 0 000-16M12 9v4l3 2M17 4l4-2v4z",
  blink: "M3 12h7M8 9l3 3-3 3M16 5a7 7 0 100 14 7 7 0 000-14M16 9v3l2 2",
  throw: "M5 5c-3 4-3 10 0 14M9 8c-2 3-2 5 0 8M12 12h9M18 9l3 3-3 3",
  sling: "M4 20c0-9 4-15 9-15s6 5 3 8-7 0-5-3M17 5l5-3M19 7l4-1",
}; // prettier-ignore
const ICON_PATH = {};
const iconPath = id => (ICON_PATH[id] ||= new Path2D(ICONS[id] || "M12 6v12M6 12h12"));
// ---- demos: small scenes seen from the side, 160 by 84, the floor at 74. You are amber, they are grey with a red eye ----
// pose: [height of the hips, lean, thigh, shin, thigh, shin, upper arm, forearm, upper arm, forearm] in degrees, from straight down, + ahead
const DEMO_POSE = {
  stand: [22, 3, 6, 0, -8, -6, 8, 22, -8, 14], aim: [21, 6, 22, 4, -16, -24, 80, 88, 62, 92], low: [13, 34, 78, -18, 30, -66, 30, 66, 10, 60],
  lowaim: [13, 14, 82, -14, 24, -72, 78, 90, 60, 94], air: [24, 14, 58, -34, -8, -70, 92, 120, -50, -10], dodge: [18, 38, 62, 10, -46, -74, 40, 84, -56, -20],
  slide: [6, -44, 88, 80, 70, 24, 60, 88, -70, -30], sliding: [6, -40, 92, 84, 64, 14, 82, 90, 60, 92], hit: [20, -26, 26, 12, -4, -30, 70, 40, -80, -60],
  lie: [4, -88, 84, 88, 78, 92, -96, -80, -120, -90], kneel: [12, 4, 8, -88, -2, -92, 150, 168, 152, 172], grab: [21, 10, 14, 0, -14, -20, 74, 98, 62, 110],
  held: [20, -16, 10, 0, -10, -22, 100, 150, 104, 146], talk: [22, 5, 8, 0, -8, -6, 58, 98, -4, 18], wait: [22, 0, 5, 0, -6, -4, 16, 100, 14, 104],
  smash: [12, 40, 84, -16, 40, -62, 40, 20, 30, 10], up: [26, 4, 34, -28, 4, -30, 164, 172, 150, 170], post: [14, 20, 84, -10, 0, -84, 70, 88, 66, 92],
  charge: [18, 34, 52, -8, -40, -62, 74, 92, 70, 96], sit: [22, 2, 4, 0, -6, -4, 60, 120, 60, 116], pocket: [21, 10, 14, 0, -12, -14, 52, 74, -6, 20],
}; // prettier-ignore
// a scene: s: seconds; you, a, b: [[when, x, up, pose, looks left], ...] ("run", "walk", "sneak" move their legs by themselves); fx: [kind, from, to, ...]
const DEMO_AIM = "aim";
const DEMOS = {
  airstep: { s: 2.2, you: [[0, 14, 0, "run"], [0.6, 50, 0, "run"], [0.95, 70, 24, "air"], [1.0, 72, 24, "dodge"], [1.3, 118, 26, "dodge"], [1.7, 138, 0, "low"], [2.2, 142, 0, "stand"]], fx: [["shot", 0.3, 1.3, 158, 34, 60, 34], ["puff", 1, 1.4, 70, 40]] },
  wallkick: { s: 2.2, wall: [122, 14, 74], you: [[0, 40, 0, "run"], [0.5, 84, 0, "run"], [0.85, 114, 22, "air"], [0.95, 115, 24, "dodge", 1], [1.3, 88, 48, "air", 1], [1.8, 54, 4, "air", 1], [2.2, 50, 0, "stand", 1]], fx: [["spark", 0.95, 1.25, 121, 44]] },
  slideload: { s: 2.2, you: [[0, 8, 0, "run"], [0.6, 48, 0, "run"], [0.75, 60, 0, "sliding"], [1.6, 120, 0, "sliding"], [2.2, 126, 0, DEMO_AIM]], fx: [["load", 0.7, 2.2, 0], ["line", 1.0, 1.1, 84, 60, 158, 50], ["line", 1.25, 1.35, 100, 60, 158, 52], ["line", 1.5, 1.6, 112, 60, 158, 48]] },
  through: { s: 2.4, you: [[0, 30, 0, "stand"], [0.5, 34, 0, "dodge"], [0.85, 112, 0, "dodge"], [1.1, 116, 0, "low", 1], [1.4, 116, 0, DEMO_AIM, 1], [2.4, 116, 0, DEMO_AIM, 1]], a: [[0, 78, 0, DEMO_AIM, 1], [0.7, 78, 0, DEMO_AIM, 1], [0.8, 78, 0, "hit", 1], [1.5, 78, 0, "hit", 1], [1.7, 74, 0, "lie", 1], [2.4, 74, 0, "lie", 1]], fx: [["spark", 0.68, 1, 78, 46], ["line", 1.5, 1.6, 106, 50, 82, 48]] },
  ghost: { s: 2.6, you: [[0, 60, 0, "stand"], [0.5, 60, 0, "dodge", 1], [0.8, 20, 0, "dodge", 1], [1.1, 18, 0, "low"], [2.6, 18, 0, "low"]], a: [[0, 140, 0, DEMO_AIM, 1], [2.6, 140, 0, DEMO_AIM, 1]], fx: [["ghost", 0.5, 2.2, 60, "stand"], ["shot", 0.9, 1.5, 132, 48, 60, 48], ["shot", 1.1, 1.7, 132, 48, 60, 52], ["shot", 1.3, 1.9, 132, 48, 60, 44]] },
  longslide: { s: 2.6, you: [[0, 6, 0, "run"], [0.4, 30, 0, "run"], [0.55, 40, 0, "slide"], [1.4, 142, 0, "slide"], [1.45, 142, 0, "slide", 1], [2.3, 30, 0, "slide", 1], [2.6, 24, 0, "low", 1]], fx: [["shot", 0.6, 1.4, 150, 44, 10, 44], ["shot", 1.3, 2.1, 8, 44, 150, 44]] },
  storm: { s: 3, slow: [0.4, 2.1], you: [[0, 12, 0, "stand"], [0.5, 14, 0, "dodge"], [0.75, 62, 12, "dodge"], [0.95, 64, 14, "air"], [1.15, 104, 26, "dodge"], [1.4, 106, 22, "air"], [1.6, 148, 4, "dodge"], [1.9, 150, 0, "low"], [3, 150, 0, "stand"]], a: [[0, 48, 0, DEMO_AIM, 1], [2.1, 48, 0, DEMO_AIM, 1], [2.3, 46, 0, "lie"], [3, 46, 0, "lie"]], b: [[0, 98, 0, DEMO_AIM, 1], [2.1, 98, 0, DEMO_AIM, 1], [2.35, 100, 0, "lie"], [3, 100, 0, "lie"]], fx: [["shot", 0, 4, 90, 48, 20, 48], ["shot", 0, 5, 76, 44, 20, 40], ["spark", 2.1, 2.5, 48, 46], ["spark", 2.15, 2.5, 98, 46]] },
  ram: { s: 2.2, you: [[0, 8, 0, "run"], [0.5, 44, 0, "run"], [0.65, 56, 0, "slide"], [1.4, 118, 0, "slide"], [2.2, 126, 0, "low", 1]], a: [[0, 92, 0, DEMO_AIM, 1], [0.95, 92, 0, DEMO_AIM, 1], [1.1, 88, 14, "hit", 1], [1.4, 84, 0, "lie", 1], [2.2, 84, 0, "lie", 1]], fx: [["spark", 0.98, 1.3, 88, 66]] },
  drop: { s: 2.4, you: [[0, 40, 0, "run"], [0.4, 60, 0, "run"], [0.8, 82, 36, "up"], [1.0, 84, 36, "up"], [1.15, 84, 0, "smash"], [1.8, 84, 0, "smash"], [2.4, 84, 0, "stand"]], a: [[0, 112, 0, DEMO_AIM, 1], [1.15, 112, 0, DEMO_AIM, 1], [1.4, 128, 6, "hit", 1], [1.7, 134, 0, "lie"], [2.4, 134, 0, "lie"]], fx: [["ring", 1.15, 1.6, 84], ["shot", 0.7, 1.15, 104, 48, 88, 48]] },
  brace: { s: 2.4, you: [[0, 40, 0, "stand"], [0.4, 40, 0, "post"], [2.4, 40, 0, "post"]], a: [[0, 138, 0, DEMO_AIM, 1], [2.4, 138, 0, DEMO_AIM, 1]], fx: [["shot", 0.5, 1.0, 130, 48, 60, 54], ["spark", 1, 1.3, 58, 54], ["shot", 0.9, 1.4, 130, 48, 60, 58], ["spark", 1.4, 1.7, 58, 58], ["shot", 1.3, 1.8, 130, 48, 60, 52], ["spark", 1.8, 2.1, 58, 52]] },
  kickoff: { s: 2.4, you: [[0, 20, 0, DEMO_AIM], [0.4, 20, 0, DEMO_AIM], [0.8, 50, 26, "air", 1], [1.0, 60, 26, DEMO_AIM, 1], [1.4, 108, 44, "air", 1], [1.9, 140, 0, "low", 1], [2.4, 142, 0, "stand", 1]], fx: [["boom", 0.4, 0.7, 10, 60], ["boom", 1.0, 1.3, 46, 46]] },
  ride: { s: 2.6, you: [[0, 14, 0, "run"], [0.35, 34, 0, "run"], [0.7, 50, 22, "up"], [2.0, 128, 26, "up"], [2.3, 140, 0, "low"], [2.6, 142, 0, "stand"]], fx: [["jet", 0.6, 2.0, 0], ["pit", 0, 3, 56, 112]] },
  freight: { s: 2.2, you: [[0, 4, 0, "run"], [1.7, 150, 0, "run"], [2.2, 150, 0, "stand"]], a: [[0, 72, 0, DEMO_AIM, 1], [0.75, 72, 0, DEMO_AIM, 1], [1.1, 96, 26, "hit"], [1.5, 116, 0, "lie"], [2.2, 116, 0, "lie"]], b: [[0, 112, 0, DEMO_AIM, 1], [1.2, 112, 0, DEMO_AIM, 1], [1.5, 136, 18, "hit"], [1.8, 146, 0, "lie"], [2.2, 146, 0, "lie"]], fx: [["spark", 0.75, 1.1, 74, 48], ["spark", 1.2, 1.5, 114, 48]] },
  meteor: { s: 2.8, you: [[0, 24, 0, "low"], [0.5, 24, 0, "low"], [0.9, 40, 50, "up"], [1.15, 52, 50, "up"], [1.35, 92, 0, "smash"], [2.2, 92, 0, "smash"], [2.8, 92, 0, "stand"]], a: [[0, 74, 0, DEMO_AIM, 1], [1.4, 74, 0, DEMO_AIM, 1], [1.7, 50, 30, "hit", 1], [2.1, 34, 0, "lie", 1], [2.8, 34, 0, "lie", 1]], b: [[0, 116, 0, DEMO_AIM, 1], [1.4, 116, 0, DEMO_AIM, 1], [1.7, 136, 30, "hit"], [2.1, 148, 0, "lie"], [2.8, 148, 0, "lie"]], fx: [["ring", 1.35, 2.1, 92], ["ring", 1.5, 2.2, 92], ["trail", 1.15, 1.5, 52, 24, 92, 70]] },
  silent: { s: 2.4, you: [[0, 6, 0, "run"], [1.7, 116, 0, "run"], [2.4, 118, 0, "low", 1]], a: [[0, 84, 0, "wait", 0], [2.4, 84, 0, "wait", 0]], fx: [["hush", 0.4, 1.8, 0]] },
  cloud: { s: 2.6, you: [[0, 50, 0, "stand"], [0.5, 50, 0, "low"], [2.6, 20, 0, "sneak", 1]], a: [[0, 136, 0, DEMO_AIM, 1], [0.8, 136, 0, DEMO_AIM, 1], [1.2, 136, 0, "wait", 1], [2.6, 120, 0, "walk", 1]], fx: [["steam", 0.45, 2.6, 50, 26], ["say", 1.2, 2.2, 134, 24, "?"]] },
  still: { s: 2.8, wall: [28, 18, 74], you: [[0, 52, 0, "low"], [2.8, 52, 0, "low"]], a: [[0, 154, 0, "walk", 1], [1.3, 84, 0, "walk", 1], [1.9, 84, 0, "wait", 1], [2.0, 84, 0, "walk"], [2.8, 124, 0, "walk"]], fx: [["fade", 0.4, 2.8, 0], ["cone", 0.2, 1.9, "a"]] },
  big: { s: 2.4, bigA: 1, you: [[0, 20, 0, "sneak"], [0.8, 62, 0, "sneak"], [1.0, 68, 0, "grab"], [1.9, 66, 0, "grab"], [2.4, 60, 0, "stand"]], a: [[0, 80, 0, "wait"], [0.95, 80, 0, "wait"], [1.1, 80, 0, "held"], [1.9, 78, -3, "held"], [2.2, 84, 0, "lie"], [2.4, 84, 0, "lie"]] },
  hop: { s: 2.6, you: [[0, 28, 0, "grab"], [0.5, 28, 0, "grab"], [0.7, 32, 0, "dodge"], [0.95, 106, 0, "dodge"], [1.05, 108, 0, "grab"], [1.7, 108, 0, "grab"], [2.6, 108, 0, "stand"]], a: [[0, 40, 0, "held"], [0.45, 40, 0, "held"], [0.7, 46, 0, "lie"], [2.6, 46, 0, "lie"]], b: [[0, 120, 0, "wait"], [1.05, 120, 0, "wait"], [1.15, 120, 0, "held"], [1.7, 120, 0, "held"], [1.95, 126, 0, "lie"], [2.6, 126, 0, "lie"]] },
  gone: { s: 2.6, you: [[0, 50, 0, "grab"], [0.7, 50, 0, "grab"], [1.2, 46, 0, "stand"], [2.6, 14, 0, "sneak", 1]], a: [[0, 62, 0, "held"], [0.7, 62, 0, "held"], [1.0, 74, 0, "lie"], [1.6, 74, -10, "lie"], [1.7, 74, -60, "lie"], [2.6, 74, -60, "lie"]], b: [[0, 154, 0, "walk", 1], [1.4, 154, 0, "walk", 1], [2.6, 104, 0, "walk", 1]], fx: [["steam", 0.9, 2.3, 74, 18]] },
  blind: { s: 3, lamps: [40, 118], you: [[0, 14, 0, "stand"], [0.5, 14, 0, "low"], [1.2, 52, 0, "dodge"], [1.3, 54, 0, "grab"], [1.7, 56, 0, "dodge"], [1.95, 108, 0, "dodge"], [2.0, 108, 0, "grab"], [3, 108, 0, "stand"]], a: [[0, 66, 0, DEMO_AIM, 1], [0.6, 66, 0, "wait"], [1.4, 66, 0, "held"], [1.7, 72, 0, "lie"], [3, 72, 0, "lie"]], b: [[0, 120, 0, DEMO_AIM, 1], [0.6, 120, 0, "wait"], [2.1, 120, 0, "held"], [2.4, 126, 0, "lie"], [3, 126, 0, "lie"]], fx: [["dark", 0.45, 2.7, 0], ["steam", 0.5, 2.8, 66, 22], ["steam", 0.5, 2.8, 122, 22]] },
  door: { s: 2.2, you: [[0, 10, 0, "stand"], [0.35, 14, 0, "charge"], [1.2, 104, 0, "charge"], [1.4, 104, 0, DEMO_AIM], [2.2, 104, 0, DEMO_AIM]], a: [[0, 118, 0, DEMO_AIM, 1], [1.2, 118, 0, DEMO_AIM, 1], [1.5, 142, 14, "hit"], [1.8, 148, 0, "lie"], [2.2, 148, 0, "lie"]], fx: [["plate", 0.3, 1.3, 0], ["shot", 0.3, 0.7, 110, 48, 58, 48], ["spark", 0.7, 1, 56, 48], ["shot", 0.5, 0.95, 110, 50, 86, 50], ["spark", 0.95, 1.2, 84, 50], ["boom", 1.2, 1.5, 116, 48]] },
  skittle: { s: 2.2, you: [[0, 30, 0, DEMO_AIM], [2.2, 30, 0, DEMO_AIM]], a: [[0, 60, 0, "wait", 1], [0.6, 60, 0, "hit", 1], [0.95, 100, 18, "hit"], [1.3, 118, 0, "lie"], [2.2, 118, 0, "lie"]], b: [[0, 112, 0, DEMO_AIM, 1], [0.95, 112, 0, DEMO_AIM, 1], [1.25, 134, 14, "hit"], [1.6, 144, 0, "lie"], [2.2, 144, 0, "lie"]], fx: [["boom", 0.55, 0.85, 50, 48]] },
  giveback: { s: 2.4, you: [[0, 30, 0, DEMO_AIM], [2.4, 30, 0, DEMO_AIM]], a: [[0, 138, 0, DEMO_AIM, 1], [1.5, 138, 0, DEMO_AIM, 1], [1.8, 144, 0, "hit", 1], [2.1, 146, 0, "lie"], [2.4, 146, 0, "lie"]], fx: [["shot", 0.2, 0.9, 130, 48, 66, 46], ["shot", 0.3, 0.95, 130, 48, 70, 54], ["boom", 0.9, 1.2, 50, 48], ["mine", 0.95, 1.5, 66, 46, 134, 48], ["mine", 1.0, 1.6, 70, 54, 134, 50]] },
  bowl: { s: 2.4, you: [[0, 6, 0, "charge"], [1.5, 148, 0, "charge"], [2.4, 150, 0, DEMO_AIM]], a: [[0, 56, 0, DEMO_AIM, 1], [0.45, 56, 0, DEMO_AIM, 1], [0.8, 70, 34, "hit"], [1.3, 84, 0, "lie"], [2.4, 84, 0, "lie"]], b: [[0, 104, 0, DEMO_AIM, 1], [0.95, 104, 0, DEMO_AIM, 1], [1.3, 116, 30, "hit"], [1.7, 126, 0, "lie"], [2.4, 126, 0, "lie"]], fx: [["plate", 0, 1.6, 0], ["spark", 0.45, 0.8, 58, 50], ["spark", 0.95, 1.3, 106, 50]] },
  plate: { s: 2.8, you: [[0, 10, 0, "charge"], [0.7, 74, 0, "charge"], [1.1, 40, 0, "stand"], [2.8, 34, 0, DEMO_AIM]], a: [[0, 140, 0, DEMO_AIM, 1], [2.8, 140, 0, DEMO_AIM, 1]], fx: [["plate", 0, 0.7, 0], ["shot", 0.9, 1.4, 132, 48, 84, 46], ["spark", 1.4, 1.7, 84, 46], ["shot", 1.5, 2.0, 132, 48, 84, 52], ["spark", 2.0, 2.3, 84, 52]] },
  knock: { s: 2.4, wall: [84, 14, 74], you: [[0, 40, 0, DEMO_AIM], [2.4, 40, 0, DEMO_AIM]], a: [[0, 112, 0, "wait"], [0.9, 112, 0, "wait"], [1.2, 132, 26, "hit"], [1.6, 146, 0, "lie"], [2.4, 146, 0, "lie"]], fx: [["boom", 0.85, 1.1, 58, 48], ["spark", 0.9, 1.3, 98, 48]] },
  wall: { s: 2.4, wall: [74, 16, 74], breaks: 0.8, you: [[0, 10, 0, "stand"], [0.4, 14, 0, "charge"], [1.3, 122, 0, "charge"], [1.6, 124, 0, "smash"], [2.4, 124, 0, "stand"]], a: [[0, 116, 0, "wait"], [1.1, 116, 0, "wait"], [1.4, 140, 24, "hit"], [1.8, 150, 0, "lie"], [2.4, 150, 0, "lie"]], fx: [["spark", 0.8, 1.3, 74, 48], ["spark", 0.95, 1.4, 92, 52], ["ring", 1.3, 1.8, 122]] },
  iron: { s: 2.4, you: [[0, 24, 0, "stand"], [0.4, 24, 0, DEMO_AIM], [2.4, 24, 0, DEMO_AIM]], a: [[0, 112, 0, DEMO_AIM, 1], [0.85, 112, 0, DEMO_AIM, 1], [1.0, 114, 0, "hit", 1], [1.5, 112, 0, "hit", 1], [1.8, 108, 0, "lie", 1], [2.4, 108, 0, "lie", 1]], fx: [["iron", 0.4, 2.0, 0, [[0.4, 36, 48], [0.85, 108, 48], [1.35, 110, 48], [2.0, 36, 48]]]] },
  voice: { s: 2.8, you: [[0, 20, 0, "low"], [2.8, 20, 0, "low"]], a: [[0, 72, 0, "wait"], [0.9, 72, 0, "wait"], [1.2, 72, 0, "walk"], [2.8, 128, 0, "walk"]], fx: [["waves", 0.4, 1.8, 144, 40], ["say", 0.9, 1.6, 72, 24, "?"]] },
  pull: { s: 2.4, you: [[0, 24, 0, DEMO_AIM], [1.1, 24, 0, DEMO_AIM], [1.4, 24, 0, "grab"], [2.4, 24, 0, "grab"]], a: [[0, 124, 0, DEMO_AIM, 1], [0.7, 124, 0, "hit", 1], [0.95, 124, 0, "hit", 1], [1.3, 44, 8, "hit", 1], [1.5, 38, 0, "held", 0], [2.4, 38, 0, "held", 0]], fx: [["iron", 0.2, 1.35, 0, [[0.2, 36, 48], [0.65, 120, 48], [0.95, 120, 48], [1.3, 44, 50]]]] },
  feud: { s: 2.8, you: [[0, 12, 0, "low"], [2.8, 12, 0, "low"]], a: [[0, 74, 0, DEMO_AIM, 1], [0.7, 74, 0, "wait", 1], [1.4, 74, 0, "hit", 1], [2.0, 70, 0, "lie"], [2.8, 70, 0, "lie"]], b: [[0, 138, 0, DEMO_AIM, 1], [2.8, 138, 0, DEMO_AIM, 1]], fx: [["say", 0.5, 1.3, 74, 22, "!"], ["shot", 0.8, 1.3, 130, 48, 80, 48], ["shot", 1.0, 1.5, 130, 48, 78, 50], ["shot", 1.2, 1.7, 130, 48, 78, 46]] },
  swap: { s: 2.4, you: [[0, 28, 0, DEMO_AIM], [0.95, 28, 0, DEMO_AIM], [1.0, 118, 0, "low", 1], [2.4, 118, 0, DEMO_AIM, 1]], a: [[0, 118, 0, DEMO_AIM, 1], [0.6, 118, 0, "hit", 1], [0.95, 118, 0, "hit", 1], [1.0, 28, 0, "hit"], [1.4, 28, 0, "hit"], [1.8, 24, 0, "lie"], [2.4, 24, 0, "lie"]], fx: [["iron", 0.2, 0.98, 0, [[0.2, 40, 48], [0.55, 114, 48], [0.98, 114, 48]]], ["shot", 0.4, 1.3, 110, 50, 34, 50], ["spark", 1, 1.4, 28, 48], ["spark", 1, 1.4, 118, 48]] },
  dark: { s: 2.6, lamps: [66, 100], you: [[0, 16, 0, "talk"], [0.7, 16, 0, "talk"], [1.0, 16, 0, "sneak"], [2.6, 88, 0, "sneak"]], a: [[0, 132, 0, DEMO_AIM, 1], [0.8, 132, 0, "wait", 1], [2.6, 132, 0, "wait", 1]], fx: [["dark", 0.6, 2.6, 0], ["say", 0.9, 1.7, 132, 22, "?"]] },
  mine: { s: 3, you: [[0, 40, 0, "stand"], [0.4, 40, 0, "up"], [1.6, 40, 0, "up"], [1.75, 40, 0, DEMO_AIM], [3, 40, 0, DEMO_AIM]], a: [[0, 118, 0, DEMO_AIM, 1], [2.0, 118, 0, DEMO_AIM, 1], [2.2, 128, 6, "hit"], [2.5, 134, 0, "lie"], [3, 134, 0, "lie"]], b: [[0, 144, 0, DEMO_AIM, 1], [2.1, 144, 0, DEMO_AIM, 1], [2.4, 150, 0, "lie"], [3, 150, 0, "lie"]], fx: [["orbit", 0.3, 1.75, 40, 44], ...[0, 1, 2, 3, 4, 5].map(i => ["mine", 1.75 + i * 0.04, 2.1 + i * 0.04, 48 + i * 3, 34 + i * 6, 120 + i * 5, 46])] },
  see: { s: 2.6, wall: [84, 14, 74], you: [[0, 26, 0, "lowaim"], [2.6, 26, 0, "lowaim"]], a: [[0, 122, 0, "walk", 1], [1.3, 108, 0, "walk", 1], [1.4, 108, 0, "walk"], [2.6, 126, 0, "walk"]], fx: [["heart", 0.4, 2.4, "a"]] },
  hang: { s: 2.6, slow: [0.7, 2], you: [[0, 20, 0, "run"], [0.4, 44, 0, "run"], [0.75, 60, 30, "air"], [0.9, 62, 31, DEMO_AIM], [2.0, 70, 28, DEMO_AIM], [2.4, 78, 0, "low"], [2.6, 78, 0, "stand"]], a: [[0, 140, 0, DEMO_AIM, 1], [1.5, 140, 0, DEMO_AIM, 1], [1.8, 146, 0, "lie"], [2.6, 146, 0, "lie"]], fx: [["line", 1.45, 1.6, 78, 20, 138, 44]] },
  turn: { s: 2.4, slow: [0.4, 1.3], you: [[0, 26, 0, DEMO_AIM], [2.4, 26, 0, DEMO_AIM]], a: [[0, 136, 0, DEMO_AIM, 1], [1.6, 136, 0, DEMO_AIM, 1], [1.9, 144, 0, "lie"], [2.4, 144, 0, "lie"]], fx: [["shot", 0, 1.0, 126, 48, 72, 44], ["shot", 0.1, 1.0, 126, 48, 78, 52], ["line", 1.0, 1.12, 36, 48, 130, 48], ["mine", 1.05, 1.6, 72, 44, 132, 46], ["mine", 1.05, 1.65, 78, 52, 132, 50]] },
  keep: { s: 3, slow: [0.3, 2.7], you: [[0, 20, 0, DEMO_AIM], [3, 20, 0, DEMO_AIM]], a: [[0, 90, 0, DEMO_AIM, 1], [0.9, 90, 0, DEMO_AIM, 1], [1.2, 94, 0, "lie"], [3, 94, 0, "lie"]], b: [[0, 136, 0, DEMO_AIM, 1], [1.8, 136, 0, DEMO_AIM, 1], [2.1, 142, 0, "lie"], [3, 142, 0, "lie"]], fx: [["line", 0.85, 1, 30, 48, 88, 48], ["say", 0.95, 1.5, 20, 18, "h"], ["line", 1.75, 1.9, 30, 48, 134, 48], ["say", 1.85, 2.4, 20, 18, "h"]] },
  chain: { s: 2.4, wall: [104, 10, 30], you: [[0, 16, 0, DEMO_AIM], [2.4, 16, 0, DEMO_AIM]], a: [[0, 74, 0, DEMO_AIM, 1], [0.7, 74, 0, DEMO_AIM, 1], [1.0, 78, 0, "lie"], [2.4, 78, 0, "lie"]], b: [[0, 138, 0, "wait"], [0.95, 138, 0, "wait"], [1.25, 142, 0, "lie"], [2.4, 142, 0, "lie"]], fx: [["line", 0.65, 0.85, 26, 48, 74, 48], ["line", 0.75, 0.95, 74, 48, 104, 24], ["line", 0.85, 1.1, 104, 24, 138, 46]] },
  fuse: { s: 2.4, you: [[0, 16, 0, DEMO_AIM], [2.4, 16, 0, DEMO_AIM]], a: [[0, 104, 0, DEMO_AIM, 1], [0.9, 104, 0, DEMO_AIM, 1], [1.2, 88, 20, "hit", 1], [1.6, 78, 0, "lie"], [2.4, 78, 0, "lie"]], b: [[0, 130, 0, DEMO_AIM, 1], [0.95, 130, 0, DEMO_AIM, 1], [1.25, 144, 16, "hit"], [1.6, 150, 0, "lie"], [2.4, 150, 0, "lie"]], fx: [["glow", 0.1, 0.9, 94, 48], ["line", 0.8, 0.95, 26, 48, 94, 48], ["boom", 0.9, 1.4, 96, 48], ["ring", 0.9, 1.4, 104]] },
  stop: { s: 3.2, slow: [0.4, 2.2], you: [[0, 18, 0, DEMO_AIM], [3.2, 18, 0, DEMO_AIM]], a: [[0, 74, 0, DEMO_AIM, 1], [2.3, 74, 0, DEMO_AIM, 1], [2.6, 78, 0, "lie"], [3.2, 78, 0, "lie"]], b: [[0, 134, 0, DEMO_AIM, 1], [2.3, 134, 0, DEMO_AIM, 1], [2.6, 138, 0, "lie"], [3.2, 138, 0, "lie"]], fx: [["shot", 0, 9, 120, 48, 60, 48], ["shot", 0, 9, 60, 46, 30, 46], ["mark", 0.8, 2.3, 74, 42], ["mark", 1.2, 2.3, 134, 42], ["mark", 1.6, 2.3, 134, 30], ["line", 2.25, 2.4, 28, 48, 74, 42], ["line", 2.3, 2.45, 28, 48, 134, 42]] },
  face: { s: 2.6, you: [[0, 40, 0, "talk"], [2.6, 40, 0, "stand"]], a: [[0, 100, 0, "wait", 1], [2.6, 100, 0, "wait", 1]], fx: [["say", 0.2, 0.9, 44, 22, "."], ["say", 1.0, 2.4, 100, 20, "h"], ["heart", 0.9, 2.5, "a"]] },
  fingers: { s: 2.6, you: [[0, 18, 0, "sneak"], [0.9, 72, 0, "sneak"], [1.1, 74, 0, "pocket"], [1.6, 74, 0, "pocket"], [2.6, 30, 0, "walk", 1]], a: [[0, 90, 0, "wait"], [2.6, 90, 0, "wait"]], fx: [["cell", 1.5, 2.6, "you"]] },
  again: { s: 2.8, you: [[0, 40, 0, "talk"], [2.8, 40, 0, "talk"]], a: [[0, 104, 0, "wait", 1], [2.8, 104, 0, "wait", 1]], fx: [["say", 0.2, 0.9, 46, 22, "."], ["say", 0.8, 1.3, 104, 20, "x"], ["say", 1.4, 2.0, 46, 22, "."], ["say", 2.0, 2.7, 104, 20, "h"]] },
  unload: { s: 2.8, you: [[0, 40, 0, "sneak"], [0.6, 66, 0, "pocket"], [1.0, 66, 0, "pocket"], [1.5, 30, 0, "stand"], [2.8, 30, 0, "wait"]], a: [[0, 82, 0, DEMO_AIM], [1.3, 82, 0, DEMO_AIM], [1.5, 82, 0, DEMO_AIM, 1], [2.8, 82, 0, DEMO_AIM, 1]], fx: [["cell", 0.9, 2.8, "you"], ["say", 1.8, 2.6, 82, 22, "?"], ["spark", 1.8, 1.9, 70, 48]] },
  friend: { s: 2.8, you: [[0, 60, 0, "pocket"], [0.6, 60, 0, "pocket"], [2.8, 20, 0, "walk", 1]], a: [[0, 76, 0, "wait"], [2.8, 76, 0, "wait"]], b: [[0, 132, 0, "wait", 1], [2.8, 132, 0, "wait", 1]], fx: [["cone", 0, 0.8, "b"], ["say", 1.0, 2.6, 132, 20, "h"]] },
  sleeve: { s: 2.8, you: [[0, 56, 0, "pocket"], [0.7, 56, 0, "pocket"], [1.0, 54, 0, "kneel"], [1.9, 54, 0, "kneel"], [2.8, 40, 0, "stand"]], a: [[0, 74, 0, "wait"], [0.7, 74, 0, "wait"], [0.8, 74, 0, "talk", 1], [2.0, 74, 0, "wait", 1], [2.8, 74, 0, "wait"]], fx: [["say", 0.8, 1.5, 76, 20, "!"], ["say", 1.6, 2.3, 76, 20, "?"], ["cell", 2.2, 2.8, "you"]] },
  enough: { s: 3, you: [[0, 26, 0, "stand"], [0.5, 26, 0, "up"], [1.6, 26, 0, "up"], [3, 26, 0, "stand"]], a: [[0, 90, 0, DEMO_AIM, 1], [0.9, 90, 0, DEMO_AIM, 1], [1.5, 90, 0, "kneel", 1], [3, 90, 0, "kneel", 1]], b: [[0, 130, 0, DEMO_AIM, 1], [1.1, 130, 0, DEMO_AIM, 1], [1.7, 130, 0, "kneel", 1], [3, 130, 0, "kneel", 1]], fx: [["shot", 0, 0.7, 80, 48, 48, 48], ["spark", 0.7, 1, 48, 48], ["waves", 0.5, 1.6, 30, 34], ["ring", 0.55, 1.3, 26]] },
  steamstep: { s: 2.4, you: [[0, 20, 0, "stand"], [0.4, 20, 0, "dodge"], [0.7, 66, 0, "dodge"], [0.9, 68, 0, "dodge"], [1.2, 118, 0, "dodge"], [1.4, 120, 0, "low"], [2.4, 122, 0, "low"]], fx: [["steam", 0.4, 2.4, 20, 20], ["steam", 0.9, 2.4, 68, 20]] },
  hostage: { s: 2.6, you: [[0, 30, 0, "grab"], [2.6, 40, 0, "grab"]], a: [[0, 42, 0, "held"], [2.6, 52, 0, "held"]], b: [[0, 134, 0, DEMO_AIM, 1], [0.8, 134, 0, DEMO_AIM, 1], [1.2, 134, 0, "wait", 1], [2.6, 134, 0, "wait", 1]] },
  doorfall: { s: 2.4, you: [[0, 10, 34, "air"], [0.3, 14, 38, "charge"], [0.9, 78, 34, "charge"], [1.1, 92, 0, "smash"], [2.4, 92, 0, "smash"]], a: [[0, 112, 0, DEMO_AIM, 1], [1.1, 112, 0, DEMO_AIM, 1], [1.4, 130, 20, "hit"], [1.8, 142, 0, "lie"], [2.4, 142, 0, "lie"]], fx: [["plate", 0.2, 1, 0], ["ring", 1.1, 1.7, 92]] },
  ironclock: { s: 2.8, slow: [0.3, 1.5], you: [[0, 20, 0, DEMO_AIM], [0.6, 20, 0, "dodge"], [1.2, 40, 0, "dodge"], [2.8, 44, 0, "stand"]], a: [[0, 132, 0, DEMO_AIM, 1], [1.5, 132, 0, DEMO_AIM, 1], [1.7, 134, 0, "hit", 1], [2.1, 134, 0, "lie"], [2.8, 134, 0, "lie"]], fx: [["iron", 0.3, 1.8, 0, [[0.3, 32, 48], [1.5, 128, 48], [1.8, 128, 48]]], ["shot", 0.2, 3, 120, 44, 40, 44]] },
  blink: { ship: 1, s: 2.4, slow: [0.8, 1.9], fx: [["ship", 0, 2.4, [[0, 30, 44], [0.8, 34, 44], [1.1, 40, 20], [2.4, 60, 22]]], ["shot", 0.1, 2.6, 156, 44, 0, 44]] },
  throw: { ship: 1, s: 2.4, fx: [["ship", 0, 2.4, [[0, 30, 42], [2.4, 34, 42]]], ["shot", 0.1, 0.9, 156, 42, 52, 42], ["orbit", 0.8, 1.3, 50, 42], ["mine", 1.3, 1.8, 54, 42, 158, 42]] },
  sling: { ship: 1, s: 2.4, wall: [60, 34, 40], fx: [["ship", 0, 2.4, [[0, 10, 20], [0.9, 70, 24], [1.3, 104, 34], [1.7, 150, 40], [2.4, 190, 44]]]] },
}; // prettier-ignore
const demoPose = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
// where an actor of a scene is at time t: { x, y, pose, left }
function demoAt(keys, t, out) {
  let i = 0;
  while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], u = b === a ? 0 : clamp((t - a[0]) / (b[0] - a[0] || 1), 0, 1), k = a[3] === b[3] ? u : smooth(u); // prettier-ignore
  out.x = lerp(a[1], b[1], u);
  out.y = lerp(a[2], b[2], u);
  out.left = u > 0.5 ? b[4] : a[4];
  const A = demoLegs(a[3], out.x), B = demoLegs(b[3], out.x); // prettier-ignore
  for (let j = 0; j < 10; j++) demoPose[j] = lerp(A[j], B[j], k);
  return out;
}
// legs that walk: the pose for this place on the way
function demoLegs(name, x) {
  if (DEMO_POSE[name]) return DEMO_POSE[name];
  const run = name === "run", w = x / (run ? 9.5 : 6.4), s = Math.sin(w), c = Math.cos(w); // prettier-ignore
  if (name === "sneak") return [15, 30, 46 + s * 28, -20 + c * 18, 46 - s * 28, -20 - c * 18, 30, 70, 16, 64];
  return run
    ? [20 + Math.abs(c) * 2, 16, s * 52 + 8, s * 52 - 34 + c * 26, -s * 52 + 8, -s * 52 - 34 - c * 26, -s * 50, -s * 50 + 78, s * 50, s * 50 + 78]
    : [22, 4, s * 26, s * 26 - 10 + c * 12, -s * 26, -s * 26 - 10 - c * 12, 30, 84, -s * 14, 16 - s * 14];
}
// one figure of light: col, how strong, facing, bigger
function demoBody(g, q, col, o, big = 1) {
  const P = demoPose, d = q.left ? -1 : 1, r = Math.PI / 180, floor = 74, hx = q.x, hy = floor - q.y - P[0] * big; // prettier-ignore
  const go = (x, y, a, l) => [x + Math.sin(a * r) * l * d * big, y + Math.cos(a * r) * l * big];
  const limb = (x, y, a, b, l1, l2, w) => {
    const [ex, ey] = go(x, y, a, l1), [ax, ay] = go(ex, ey, b, l2); // prettier-ignore
    g.lineWidth = w * big;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(ex, ey);
    g.lineTo(ax, Math.min(ay, floor));
    g.stroke();
    return [ax, ay];
  };
  g.strokeStyle = `rgb(${col} / ${o * 0.6})`;
  const sx = hx + Math.sin(P[1] * r) * 17 * d * big, sy = hy - Math.cos(P[1] * r) * 17 * big; // prettier-ignore
  limb(hx, hy, P[4], P[5], 11.5, 11.5, 3.4);
  limb(sx, sy + 1, P[8], P[9], 8.5, 8.5, 2.6);
  g.strokeStyle = `rgb(${col} / ${o})`;
  g.lineWidth = 6.4 * big;
  g.beginPath();
  g.moveTo(hx, hy - 1);
  g.lineTo(sx, sy + 1);
  g.stroke();
  limb(hx, hy, P[2], P[3], 11.5, 11.5, 3.8);
  q.hand = limb(sx, sy + 1, P[6], P[7], 8.5, 8.5, 2.8);
  g.fillStyle = g.strokeStyle;
  const nx = sx + Math.sin(P[1] * 1.1 * r) * 6.5 * d * big, ny = sy - Math.cos(P[1] * r) * 6 * big; // prettier-ignore
  g.beginPath();
  g.arc(nx, ny, 3.7 * big, 0, 7);
  g.fill();
  q.head = [nx, ny];
  return q;
}
const DQ = { you: {}, a: {}, b: {} };
// draw scene `id` at time t on the canvas c (160 x 84)
function demoDraw(c, id, t) {
  const D = DEMOS[id], g = (c.pen ||= c.getContext("2d")); // prettier-ignore
  if (!D) return;
  t = t % (D.s + 0.5);
  const you = "255 178 92", them = "134 142 160", on = f => t >= f[1] && t < f[2], u = f => (t - f[1]) / (f[2] - f[1]); // prettier-ignore
  const fx = D.fx || [], dark = fx.some(f => f[0] === "dark" && on(f)), slow = D.slow && t > D.slow[0] && t < D.slow[1]; // prettier-ignore
  g.globalCompositeOperation = "source-over";
  g.globalAlpha = 1;
  g.fillStyle = slow ? "#0b1626" : dark ? "#040509" : "#10101a";
  g.fillRect(0, 0, 160, 84);
  g.lineCap = "round";
  g.lineJoin = "round";
  // the place: back wall, floor, lamps
  if (!D.ship) {
    g.fillStyle = dark ? "#07080d" : slow ? "#12213a" : "#1b1a26";
    for (let i = 0; i < 6; i++) g.fillRect(i * 27 + 2, 6, 24, 62);
    g.fillStyle = dark ? "#0a0b11" : "#2a2530";
    g.fillRect(0, 74, 160, 10);
    g.fillStyle = dark ? "#10121a" : "#3c3238";
    g.fillRect(0, 74, 160, 1);
  } else for (let i = 0; i < 26; i++) ((g.fillStyle = `rgb(200 210 230 / ${0.2 + hash(i) * 0.5})`), g.fillRect((hash(i * 3) * 190 - t * 14 * (0.3 + hash(i)) + 380) % 160, hash(i * 7) * 84, 1, 1)); // prettier-ignore
  for (const x of D.lamps || []) {
    if (dark) continue;
    const l = g.createRadialGradient(x, 8, 1, x, 8, 60);
    l.addColorStop(0, "rgb(255 190 110 / .55)");
    l.addColorStop(1, "rgb(255 170 90 / 0)");
    g.fillStyle = l;
    g.fillRect(x - 60, 6, 120, 68);
    g.fillStyle = "#ffe0a8";
    g.fillRect(x - 6, 6, 12, 3);
  }
  for (const f of fx) if (f[0] === "pit") ((g.fillStyle = "#050609"), g.fillRect(f[3], 74, f[4] - f[3], 10));
  if (D.wall) {
    const [x, w, h] = D.wall, broke = D.breaks && t > D.breaks; // prettier-ignore
    g.fillStyle = D.ship ? "#3a3036" : "#4a3a38";
    g.fillRect(x, 74 - h, w, broke ? h - 48 : h);
    if (broke) for (let i = 0; i < 9; i++) (g.fillRect(x + hash(i) * w + (t - D.breaks) * 30 * hash(i + 3), 74 - 4 - hash(i * 5) * 5, 5, 4), 0);
    g.fillStyle = "#6a4c3c";
    g.fillRect(x, 74 - h, 2, broke ? h - 48 : h);
  }
  const q = {};
  for (const n of ["a", "b", "you"]) {
    if (!D[n]) continue;
    q[n] = demoAt(D[n], Math.min(t, D.s), DQ[n]);
    const fade = n === "you" && fx.some(f => f[0] === "fade" && on(f)) ? 0.32 : 1;
    if (n === "you") for (const f of fx) if (f[0] === "ghost" && on(f)) demoGhost(g, f, 1 - u(f));
    demoAt(D[n], Math.min(t, D.s), q[n]);
    if (q[n].y < -40) continue;
    demoBody(g, q[n], n === "you" ? you : them, fade * (dark && n !== "you" ? 0.35 : 1), n === "a" && D.bigA ? 1.22 : 1);
    if (n !== "you") ((g.fillStyle = "#ff5a38"), g.fillRect(q[n].head[0] + (q[n].left ? -3 : 1), q[n].head[1] - 1, 2, 2));
  }
  g.globalCompositeOperation = "lighter";
  for (const f of fx) if (on(f) && DEMO_FX[f[0]]) DEMO_FX[f[0]](g, f, u(f), t, q);
  if (slow) for (let i = 0; i < 8; i++) ((g.fillStyle = "rgb(120 200 255 / .13)"), g.fillRect(0, 8 + i * 9, 160, 1));
  g.globalCompositeOperation = "source-over";
}
function demoGhost(g, f, o) {
  const A = DEMO_POSE[f[4]];
  for (let j = 0; j < 10; j++) demoPose[j] = A[j];
  demoBody(g, { x: f[3], y: 0 }, "110 200 255", 0.6 * Math.min(1, o * 2));
}
const treeDot = (g, x, y, r, c) => ((g.fillStyle = c), g.beginPath(), g.arc(x, y, r, 0, 7), g.fill());
const DEMO_FX = {
  shot: (g, f, u) => (treeDot(g, lerp(f[3], f[5], u), lerp(f[4], f[6], u), 5, "rgb(255 110 40 / .3)"), treeDot(g, lerp(f[3], f[5], u), lerp(f[4], f[6], u), 2.4, "#ffe2b8")),
  mine: (g, f, u) => (treeDot(g, lerp(f[3], f[5], u), lerp(f[4], f[6], u), 5, "rgb(60 170 255 / .35)"), treeDot(g, lerp(f[3], f[5], u), lerp(f[4], f[6], u), 2.2, "#dff4ff")),
  line: (g, f, u) => ((g.strokeStyle = `rgb(255 226 170 / ${1 - u * 0.7})`), (g.lineWidth = 1.6), g.beginPath(), g.moveTo(f[3], f[4]), g.lineTo(f[5], f[6]), g.stroke(), treeDot(g, f[5], f[6], 4 * (1 - u), "#fff0cc")),
  spark: (g, f, u) => { for (let i = 0; i < 9; i++) { const a = i * 0.7 + f[3]; g.fillStyle = `rgb(255 190 110 / ${1 - u})`; g.fillRect(f[3] + Math.cos(a) * u * 20, f[4] + Math.sin(a) * u * 16 + u * u * 8, 2, 2); } },
  boom: (g, f, u) => (treeDot(g, f[3], f[4], 6 + u * 18, `rgb(255 170 80 / ${(1 - u) * 0.5})`), treeDot(g, f[3], f[4], 9 * (1 - u), "#fff0cc")),
  glow: (g, f, u) => (treeDot(g, f[3], f[4], 3 + u * 6, "rgb(255 110 40 / .5)"), treeDot(g, f[3], f[4], 1 + u * 3, "#ffe2b8")),
  ring: (g, f, u) => { g.strokeStyle = `rgb(255 190 110 / ${1 - u})`; g.lineWidth = 2.5; g.beginPath(); g.ellipse(f[3], 74, u * 62, u * 13, 0, Math.PI, 2 * Math.PI); g.stroke(); },
  steam: (g, f, u, t) => { const o = Math.min(1, u * 8, (1 - u) * 4); for (let i = 0; i < 12; i++) { const k = (t * 0.35 + hash(i)) % 1; treeDot(g, f[3] + (hash(i * 3) - 0.5) * f[4] * 1.7, 72 - k * 40, f[4] * (0.25 + k * 0.3), `rgb(150 160 180 / ${0.17 * o * (1 - k)})`); } },
  puff: (g, f, u) => { for (let i = 0; i < 6; i++) treeDot(g, f[3] - i * 2 + u * 3, f[4] + (hash(i) - 0.5) * 8, 3 * (1 - u), "rgb(140 200 255 / .35)"); },
  jet: (g, f, u, t, q) => { for (let i = 0; i < 6; i++) { const k = (t * 5 + i / 6) % 1; treeDot(g, q.you.x - k * 4, 74 - q.you.y - 6 + k * 24, 3 * (1 - k), "rgb(255 170 80 / .5)"); } },
  load: (g, f, u, t, q) => { const n = Math.min(8, Math.floor(u * 16)); for (let i = 0; i < n; i++) ((g.fillStyle = "#ffc478"), g.fillRect(q.you.x - 16 + i * 4, 16, 2.6, 6)); },
  iron: (g, f, u, t, q) => { const K = f[4]; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const k = clamp((t - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1), x = lerp(K[i][1], K[i + 1][1], k), y = lerp(K[i][2], K[i + 1][2], k); g.strokeStyle = "rgb(200 180 150 / .7)"; g.lineWidth = 0.8; g.beginPath(); g.moveTo(...(q.you.hand || [q.you.x, 48])); g.lineTo(x, y); g.stroke(); g.strokeStyle = "#ffd9a0"; g.lineWidth = 2.4; g.beginPath(); g.arc(x, y, 4, t * 14, t * 14 + 4); g.stroke(); },
  mark: (g, f, u, t) => { const r = 9 + Math.sin(t * 12) * 2; g.strokeStyle = "#ffc478"; g.lineWidth = 1.4; g.strokeRect(f[3] - r / 2, f[4] - r / 2, r, r); treeDot(g, f[3], f[4], 1.4, "#fff"); },
  orbit: (g, f, u, t) => { for (let i = 0; i < 9; i++) { const a = t * 5 + i * 0.7, r = (18 + (i % 3) * 5) * Math.min(1, u * 3); treeDot(g, f[3] + Math.cos(a) * r, f[4] + Math.sin(a) * r * 0.75, 4, "rgb(60 170 255 / .35)"); treeDot(g, f[3] + Math.cos(a) * r, f[4] + Math.sin(a) * r * 0.75, 1.8, "#dff4ff"); } },
  waves: (g, f, u, t) => { for (let i = 0; i < 3; i++) { const k = (u * 2 + i / 3) % 1; g.strokeStyle = `rgb(255 200 130 / ${(1 - k) * 0.8})`; g.lineWidth = 1.6; g.beginPath(); g.arc(f[3], f[4], 4 + k * 22, 0, 7); g.stroke(); } },
  hush: (g, f, u, t, q) => { g.strokeStyle = "rgb(120 200 255 / .5)"; g.lineWidth = 1; g.beginPath(); g.ellipse(q.you.x, 74, 9, 2.4, 0, Math.PI, 2 * Math.PI); g.stroke(); },
  plate: (g, f, u, t, q) => { g.fillStyle = "rgb(255 190 110 / .75)"; g.fillRect(q.you.x + 14, 74 - q.you.y - 40, 3, 28); },
  heart: (g, f, u, t, q) => { const p = q[f[3]], k = 1 + 0.35 * Math.max(0, Math.sin(t * 9)); treeDot(g, p.x, 40, 9 * k, "rgb(80 180 255 / .3)"); treeDot(g, p.x, 40, 3 * k, "#cfeeff"); },
  cone: (g, f, u, t, q) => { const p = q[f[3]], d = p.left ? -1 : 1; g.fillStyle = "rgb(255 120 70 / .16)"; g.beginPath(); g.moveTo(p.head[0], p.head[1]); g.lineTo(p.head[0] + d * 70, 30); g.lineTo(p.head[0] + d * 70, 74); g.fill(); },
  cell: (g, f, u, t, q) => (treeDot(g, ...q[f[3]].hand, 5, "rgb(255 170 70 / .5)"), (g.fillStyle = "#ffd9a0"), g.fillRect(q[f[3]].hand[0] - 1.5, q[f[3]].hand[1] - 3, 3, 6)),
  trail: (g, f, u) => { g.strokeStyle = `rgb(255 190 110 / ${1 - u})`; g.lineWidth = 7 * (1 - u); g.beginPath(); g.moveTo(f[3], f[4]); g.lineTo(f[5], f[6]); g.stroke(); },
  say: (g, f, u, t) => {
    const x = f[3], y = f[4], k = f[5]; // prettier-ignore
    g.globalCompositeOperation = "source-over";
    g.fillStyle = "#f0e8d8";
    g.fillRect(x - 9, y - 8, 18, 13);
    g.fillRect(x - 2, y + 5, 4, 3);
    g.fillStyle = k === "x" || k === "!" ? "#c23a1a" : "#1a1410";
    if (k === "h") { const b = "0110110111111111111101111100011100001000"; for (let i = 0; i < 35; i++) if ("01010111111111101110001000000000000"[i] === "1") g.fillRect(x - 5 + (i % 5) * 2, y - 6 + Math.floor(i / 5) * 2, 2, 2); }
    else if (k === ".") for (let i = 0; i < 3; i++) g.fillRect(x - 6 + i * 5, y - 3, 2.4, 2.4);
    else { g.font = "bold 11px sans-serif"; g.textAlign = "center"; g.fillText(k === "x" ? "×" : k, x, y + 2.5); }
    g.globalCompositeOperation = "lighter";
  },
  ship: (g, f, u, t) => { const K = f[3]; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const k = clamp((t - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1), x = lerp(K[i][1], K[i + 1][1], k), y = lerp(K[i][2], K[i + 1][2], k), r = clamp((K[i + 1][2] - K[i][2]) / 40, -0.5, 0.5); g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = "#ffb25c"; g.beginPath(); g.moveTo(18, 0); g.lineTo(-8, -9); g.lineTo(-5, 0); g.lineTo(-8, 9); g.fill(); treeDot(g, -9, 0, 4 + Math.sin(t * 30), "rgb(90 190 255 / .8)"); g.restore(); },
}; // prettier-ignore
// ---- the body: small cubes of light, made once from the shapes of a body, turned every frame ----
const TREE = {
  on: false, el: null, c: null, g: null, w: 0, h: 0, k: 1, sel: "you", at: {}, order: [], zoom: 1, cx: 0, cy: 0, wantZ: 1, wantX: 0, wantY: 0, t: 0, last: 0, event: null, vox: null, guide: 0, motes: [], demo: "", demoT: 0,
}; // prettier-ignore
// where each way takes hold of you (metres; x to its left as you look at it, y up, z to you) and where it goes on the screen (degrees, 0 right, counterclockwise)
const TREE_WAYS = {
  talker: { from: [0.03, 1.56, 0.1], a: 62, bones: ["head"], half: 1 },
  steamer: { from: [0.1, 1.3, 0.08], a: 25, bones: ["chest"] },
  runner: { from: [0.15, 0.5, 0.06], a: -20, bones: ["legR"] },
  rammer: { from: [0.1, 0.95, 0.08], a: -60, bones: ["belly", "shoulders"] },
  breacher: { from: [-0.47, 0.84, 0.1], a: 240, bones: ["armL"] },
  pilot: { from: [-0.13, 0.55, 0.05], a: 197, bones: ["legL"] },
  trickster: { from: [-0.42, 1.0, 0.1], a: 158, bones: ["armL2"] },
  slow: { from: [-0.03, 1.66, 0.1], a: 118, bones: ["eyes"], half: -1 },
}; // prettier-ignore
TREE_WAYS.breacher.from = [-0.12, 1.08, 0.08];
TREE_WAYS.trickster.from = [-0.5, 1.24, 0.18];
function treeBody() {
  // capsules: [part, x0,y0,z0, x1,y1,z1, r0, r1, flat]
  const C = [
    ["head", 0, 1.6, 0.015, 0, 1.7, 0.0, 0.082, 0.098], ["eyes", 0, 1.665, 0.07, 0, 1.68, 0.07, 0.045, 0.045], ["head", 0, 1.46, -0.01, 0, 1.56, 0, 0.052, 0.05],
    ["shoulders", -0.15, 1.4, -0.01, 0.15, 1.4, -0.01, 0.07, 0.07], ["chest", -0.075, 1.3, 0, 0.075, 1.3, 0, 0.115, 0.115], ["chest", -0.05, 1.16, 0, 0.05, 1.16, 0, 0.1, 0.1],
    ["belly", -0.05, 1.04, 0, 0.05, 1.04, 0, 0.092, 0.092], ["belly", -0.07, 0.93, -0.005, 0.07, 0.93, -0.005, 0.1, 0.1],
    ["armR", 0.21, 1.39, -0.01, 0.3, 1.13, -0.03, 0.05, 0.041], ["armR", 0.3, 1.13, -0.03, 0.36, 0.88, 0.05, 0.039, 0.028], ["armR", 0.365, 0.86, 0.055, 0.375, 0.77, 0.075, 0.031, 0.018],
    ["armL2", -0.21, 1.39, -0.01, -0.36, 1.17, 0, 0.05, 0.041], ["armL2", -0.36, 1.17, 0, -0.47, 1.3, 0.18, 0.038, 0.028], ["armL2", -0.475, 1.31, 0.19, -0.5, 1.37, 0.26, 0.032, 0.018],
    ["legR", 0.09, 0.9, 0, 0.125, 0.5, 0.02, 0.083, 0.055], ["legR", 0.125, 0.5, 0.02, 0.14, 0.09, -0.03, 0.054, 0.034], ["legR", 0.14, 0.045, -0.03, 0.16, 0.035, 0.12, 0.036, 0.03],
    ["legL", -0.09, 0.9, 0, -0.115, 0.5, 0.02, 0.083, 0.055], ["legL", -0.115, 0.5, 0.02, -0.12, 0.09, -0.03, 0.054, 0.034], ["legL", -0.12, 0.045, -0.03, -0.14, 0.035, 0.12, 0.036, 0.03],
  ], s = 0.021, out = []; // prettier-ignore
  const near = (x, y, z) => {
    let best = 9, part = "";
    for (const [p, a, b, c, d, e, f, r0, r1] of C) {
      const ux = d - a, uy = e - b, uz = f - c, u = clamp(((x - a) * ux + (y - b) * uy + (z - c) * uz) / (ux * ux + uy * uy + uz * uz), 0, 1); // prettier-ignore
      const q = Math.hypot(x - a - ux * u, y - b - uy * u, (z - c - uz * u) * (p === "chest" || p === "belly" ? 1.15 : 1)) - lerp(r0, r1, u);
      if (q < best) ((best = q), (part = p));
    }
    return [best, part];
  };
  for (let y = 0.01; y < 1.82; y += s)
    for (let x = -0.55; x < 0.45; x += s)
      for (let z = -0.15; z < 0.32; z += s) {
        const [d, part] = near(x, y, z);
        if (d > 0 || d < -s * 1.05) continue;
        const e = 0.012, nx = near(x + e, y, z)[0] - d, ny = near(x, y + e, z)[0] - d, nz = near(x, y, z + e)[0] - d, l = Math.hypot(nx, ny, nz) || 1; // prettier-ignore
        out.push({ x, y: y - 0.92, z, nx: nx / l, ny: ny / l, nz: nz / l, part, r: hash(x * 91 + y * 57 + z * 13) });
      }
  return out;
}
const PART_WAY = { head: "talker", eyes: "slow", chest: "steamer", shoulders: "rammer", belly: "breacher", armR: "rammer", armL2: "trickster", legR: "runner", legL: "pilot" };
// how much of a way is in you: 0 to 1
const wayLit = w => (SKILLED.lent ? 1 : Math.min(1, wayCount(w) / 4));
const TREE_BODY = 0.5, TREE_FAT = 1.16; // (how big the body is, and how wide)
// ---- where everything stands: in units of half the picture's height, the middle of your body is (0, 0) ----
const RING = [0.5, 0.72, 0.94, 1.17]; // how far out each tier is
function treeLay() {
  const T = TREE;
  T.at = { you: { x: 0, y: 0, r: 0 } };
  T.order = ["you"];
  const wide = 1.3;
  for (const w in WAYS) {
    const W = TREE_WAYS[w], a = (-W.a * Math.PI) / 180, X = Math.cos(a) * wide, Y = Math.sin(a) * 0.79, l = Math.hypot(X, Y), nx = -Y / l, ny = X / l; // prettier-ignore
    const tiers = [...new Set(WAYS[w].skills.map(k => k.tier))].sort();
    W.x = X;
    W.y = Y;
    W.joint = []; // where the way comes together again after a fork
    tiers.forEach((t, i) => {
      const L = WAYS[w].skills.filter(k => k.tier === t), r = RING[i]; // prettier-ignore
      L.forEach((k, j) => {
        const off = L.length > 1 ? (j ? 0.085 : -0.085) : 0;
        T.at[k.id] = { x: X * r + nx * off, y: Y * r + ny * off, r: k.tier === 4 ? 0.066 : 0.047, way: w, i };
        T.order.push(k.id);
      });
      W.joint[i] = [X * (r + 0.11), Y * (r + 0.11)];
      W.end = r;
    });
    W.tiers = tiers;
  }
  for (const b of BRIDGES) {
    const [p, q] = b.of.map(w => TREE_WAYS[w]), r = 0.735; // prettier-ignore
    T.at[b.id] = { x: ((p.x + q.x) / 2) * r * 1.1, y: ((p.y + q.y) / 2) * r * 1.1, r: 0.043, bridge: b };
    T.order.push(b.id);
  }
  uiHook("treeLay", T);
}
// how big it is on this screen, and where the middle is
function treeSize() {
  const T = TREE,
    small = innerHeight < 500,
    tall = innerWidth < innerHeight,
    k = Math.min(2, window.devicePixelRatio || 1);
  T.small = small || tall;
  T.w = innerWidth;
  T.h = innerHeight;
  T.k = k;
  T.c.width = Math.round(T.w * k);
  T.c.height = Math.round(T.h * k);
  T.field = tall ? [0, 0, T.w, T.h * 0.56] : [0, 0, T.w * (small ? 0.6 : 0.7), T.h]; // (the rest is the panel's)
  const fw = T.field[2], fh = T.field[3]; // prettier-ignore
  T.unit = Math.min(fw / 3.5, fh / (small ? 2.42 : 2.28));
  T.mx = fw / 2;
  T.my = fh * (small ? 0.545 : 0.535);
  uiHook("treeSize", T);
  T.zoom = T.wantZ = treeZoom();
}
const treeZoom = () => (TREE.small && TREE.sel !== "you" ? 2.1 : 1);
const treeX = x => TREE.mx + (x - TREE.cx) * TREE.unit * TREE.zoom;
const treeY = y => TREE.my + (y - TREE.cy) * TREE.unit * TREE.zoom;
// where a way leaves the body now (the body turns): units
const TA = [0, 0];
function treeFrom(w) {
  const [x, y, z] = TREE_WAYS[w].from, c = Math.cos(TREE.turn), s = Math.sin(TREE.turn); // prettier-ignore
  TA[0] = (x * c + z * s) * TREE_BODY * TREE_FAT;
  TA[1] = -(y - 0.92) * TREE_BODY;
  return TA;
}
const T_HOT = [255, 176, 96], T_COLD = [118, 150, 196], T_DIM = [92, 96, 112], T_WHITE = [255, 238, 208]; // prettier-ignore
const rgb = (c, o) => `rgb(${c[0]} ${c[1]} ${c[2]} / ${o})`;
function treeDraw(now) {
  const T = TREE, g = T.g, k = T.k, dt = Math.min(0.05, (now - T.last) / 1000); // prettier-ignore
  T.last = now;
  T.t += dt;
  T.turn = Math.sin(T.t * 0.42) * 0.38;
  // the eye goes to the way you look at, on small screens
  const at = T.at[T.sel] || T.at.you, u = 1 - Math.exp(-dt * 7); // prettier-ignore
  const wantX = T.zoom > 1.01 || T.wantZ > 1 ? at.x * (T.wantZ > 1 ? 0.96 : 0) : 0, wantY = T.wantZ > 1 ? at.y * 0.96 : 0; // prettier-ignore
  T.zoom += (T.wantZ - T.zoom) * u;
  T.cx += (wantX - T.cx) * u;
  T.cy += (wantY - T.cy) * u;
  const E = T.event, e = E ? (T.t - E.t0) / E.len : 0, U = T.unit * T.zoom; // prettier-ignore
  if (E && e >= 1) T.event = null;
  g.setTransform(k, 0, 0, k, 0, 0);
  g.globalCompositeOperation = "source-over";
  g.clearRect(0, 0, T.w, T.h);
  const own = UI_LOOKS[UI.look] && UI_LOOKS[UI.look].treeDraw; // (a look may draw all of it itself)
  if (own) {
    own(g, U, E, e, now);
    if (T.demo && T.pc) demoDraw(T.pc, T.demo, (now - T.demoT) / 1000);
    return;
  }
  // the dark it stands in, and a breath of light behind it
  const bx = treeX(0), by = treeY(0), stage = skillStage(), flare = E ? Math.max(0, 1 - Math.abs(e - 0.12) * 7) + (E.stage ? Math.max(0, 1 - Math.abs(e - 0.62) * 4) : 0) : 0; // prettier-ignore
  const bg = g.createRadialGradient(bx, by, 0, bx, by, U * 1.5);
  bg.addColorStop(0, rgb([64, 44, 38], 0.32 + stage * 0.12 + flare * 0.4));
  bg.addColorStop(0.45, rgb([28, 24, 38], 0.5));
  bg.addColorStop(1, rgb([10, 10, 18], 0));
  g.fillStyle = bg;
  g.fillRect(0, 0, T.w, T.h);
  // rings: how far out the tiers lie
  g.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    g.strokeStyle = rgb(T_COLD, 0.055);
    g.beginPath();
    g.ellipse(bx, by, RING[i] * 1.3 * U, RING[i] * 0.79 * U, 0, 0, 7);
    g.stroke();
  }
  g.globalCompositeOperation = "lighter";
  treeWays(g, U, e);
  treeVox(g, U, stage, flare);
  g.globalCompositeOperation = "source-over";
  for (const id of T.order) if (id !== "you") treeNode(g, id, U, e);
  treeNames(g, U);
  if (E) treeEvent(g, U, E, e);
  if (T.demo && T.pc) demoDraw(T.pc, T.demo, (now - T.demoT) / 1000);
}
// a curved line in units, as a run of light: from 0 to `to` of its length
function treeCurve(g, p, q, m, col, o, w, to = 1, broken) {
  g.strokeStyle = rgb(col, o);
  g.lineWidth = w;
  g.setLineDash(broken ? [w * 2.2, w * 3.4] : []);
  g.beginPath();
  g.moveTo(treeX(p[0]), treeY(p[1]));
  const n = 12;
  for (let i = 1; i <= n; i++) {
    const t = (i / n) * to, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; // prettier-ignore
    g.lineTo(treeX(a * p[0] + b * m[0] + c * q[0]), treeY(a * p[1] + b * m[1] + c * q[1]));
  }
  g.stroke();
  g.setLineDash([]);
}
const mid2 = (p, q, k = 0.5) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
// the ways themselves: out of the body, apart at each fork and together again
function treeWays(g, U, e) {
  const T = TREE, focus = T.at[T.sel] && T.at[T.sel].way; // prettier-ignore
  for (const w in WAYS) {
    const W = TREE_WAYS[w], from = [...treeFrom(w)], has = wayCount(w) > 0 || SKILLED.lent, near = w === focus ? 1 : 0; // prettier-ignore
    let p = [W.x * 0.4, W.y * 0.4];
    const bend = [lerp(from[0], p[0], 0.45), from[1] * 0.75 + p[1] * 0.1];
    const base = has ? T_HOT : T_COLD, o0 = has ? 0.8 : 0.16 + near * 0.25; // prettier-ignore
    if (has) treeCurve(g, from, p, bend, base, 0.13, U * 0.034);
    treeCurve(g, from, p, bend, base, o0, U * 0.0085);
    // light that runs out along it
    if (has) treePulse(g, from, p, bend, w, U);
    W.tiers.forEach((t, i) => {
      const L = WAYS[w].skills.filter(k => k.tier === t), j = W.joint[i], got = L.some(k => skill(k.id)); // prettier-ignore
      for (const k of L) {
        const n = T.at[k.id], q = [n.x, n.y], st = SKILLED.lent ? "got" : skillState(k.id), mine = st === "got", shut = st === "shut"; // prettier-ignore
        const side = [q[0] - W.x * RING[i], q[1] - W.y * RING[i]], c = [p[0] + (q[0] - p[0]) * 0.45 + side[0] * 0.75, p[1] + (q[1] - p[1]) * 0.45 + side[1] * 0.75]; // prettier-ignore
        const going = T.event && T.event.id === k.id, to = going ? clamp((e - 0.1) / 0.16, 0, 1) : 1; // prettier-ignore
        if (mine) treeCurve(g, p, q, c, T_HOT, 0.14, U * 0.034, to);
        treeCurve(g, p, q, c, mine ? T_HOT : shut ? [110, 60, 48] : T_COLD, mine ? 0.9 : shut ? 0.55 : st === "yes" ? 0.6 : 0.17 + near * 0.2, U * (mine ? 0.0095 : 0.007), mine ? to : shut ? 0.62 : 1, shut);
        if (i < W.tiers.length - 1 && !shut) treeCurve(g, q, j, [q[0] * 0.5 + j[0] * 0.5 + side[0] * 0.4, q[1] * 0.5 + j[1] * 0.5 + side[1] * 0.4], mine ? T_HOT : T_COLD, mine ? 0.75 : 0.12 + near * 0.12, U * 0.007, mine && going ? clamp((e - 0.28) / 0.1, 0, 1) : 1);
      }
      p = j;
      if (got && i < W.tiers.length - 1) ((g.fillStyle = rgb(T_HOT, 0.8)), g.fillRect(treeX(j[0]) - 2, treeY(j[1]) - 2, 4, 4));
    });
  }
  // the bridges: from the second tier of one way to the second tier of the other
  for (const b of BRIDGES) {
    const n = T.at[b.id], st = SKILLED.lent ? "got" : skillState(b.id), mine = st === "got"; // prettier-ignore
    for (const w of b.of) {
      const W = TREE_WAYS[w], j = [W.x * 0.72, W.y * 0.72], lit = mine || wayCount(w) >= 2; // prettier-ignore
      treeCurve(g, j, [n.x, n.y], mid2(j, [n.x * 1.12, n.y * 1.12], 0.6), lit ? T_HOT : T_COLD, mine ? 0.7 : lit ? 0.4 : 0.1, U * 0.006, 1, !mine);
    }
  }
}
function treePulse(g, p, q, m, w, U) {
  for (let i = 0; i < 2; i++) {
    const t = (TREE.t * 0.55 + i * 0.5 + TREE_WAYS[w].a * 0.01 + 9) % 1, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; // prettier-ignore
    g.fillStyle = rgb(T_WHITE, 0.9 * Math.sin(t * Math.PI));
    const s = U * 0.012;
    g.fillRect(treeX(a * p[0] + b * m[0] + c * q[0]) - s / 2, treeY(a * p[1] + b * m[1] + c * q[1]) - s / 2, s, s);
  }
}
// the body in cubes: its edges glow, and the parts whose way you go burn from inside
function treeVox(g, U, stage, flare) {
  const T = TREE, c = Math.cos(T.turn), s = Math.sin(T.turn), S = U * TREE_BODY, size = Math.max(1.6, 0.021 * S * 1.16), lit = {}; // prettier-ignore
  T.vox ||= treeBody();
  for (const p in PART_WAY) lit[p] = Math.max(wayLit(PART_WAY[p]), flare * 0.8);
  const pulse = 0.5 + 0.5 * Math.sin(T.t * 1.7), x0 = treeX(0), y0 = treeY(0); // prettier-ignore
  for (const v of T.vox) {
    const nz = v.nz * c - v.nx * s;
    if (nz < -0.12) continue;
    const l = lit[v.part], rim = (1 - Math.max(0, nz)) ** 1.6, wave = Math.max(0, Math.sin(v.y * 9 - T.t * 2.2 + v.r * 0.8)) ** 6; // prettier-ignore
    const o = 0.2 + rim * 0.5 + Math.max(0, v.ny * 0.5 - v.nx * 0.35) * 0.3 + l * (0.3 + 0.2 * pulse * v.r) + wave * (0.1 + stage * 0.09), h = Math.min(1, l * 1.25 + (v.part === "eyes" ? 0.4 * (l > 0) : 0)); // prettier-ignore
    const R = lerp(104, 255, h), G = lerp(140, 178, h), B = lerp(190, 98, h); // prettier-ignore
    g.fillStyle = `rgb(${R | 0} ${G | 0} ${B | 0} / ${Math.min(1, o).toFixed(2)})`;
    const x = x0 + (v.x * c + v.z * s) * S * TREE_FAT, y = y0 - v.y * S; // prettier-ignore
    g.fillRect(x - size / 2, y - size / 2, size, size);
  }
  // what rises off you: more, the further you are
  const n = 10 + stage * 22;
  for (let i = 0; i < n; i++) {
    const u = (T.t * (0.08 + hash(i) * 0.1) + hash(i * 3.1)) % 1, x = (hash(i * 7.3) - 0.5) * (0.5 + stage * 0.12) + Math.sin(u * 7 + i) * 0.03, y = 0.75 - u * 1.7; // prettier-ignore
    g.fillStyle = rgb(stage ? T_HOT : T_COLD, 0.7 * Math.sin(u * Math.PI) * (0.4 + 0.6 * hash(i * 5)));
    g.fillRect(x0 + x * S * TREE_FAT, y0 + y * S, size * 0.6, size * 0.6);
  }
  if (T.sel === "you") {
    g.strokeStyle = rgb(T_WHITE, 0.4 + 0.2 * pulse);
    g.lineWidth = 1.5;
    g.beginPath();
    g.ellipse(x0, y0 + S * 0.93, S * 0.5, S * 0.08, 0, 0, 7);
    g.stroke();
  }
}
// one skill: a plate with its drawing. Yours burns, what you may learn is lit at its edge, what you turned away from is broken
function treeNode(g, id, U, e) {
  const T = TREE, n = T.at[id], K = SKILL_AT[id], going = T.event && T.event.id === id && e < 0.27, st = SKILLED.lent && !SKILLED.got[id] ? "lent" : going ? "yes" : skillState(id), on = T.sel === id, great = K.tier === 4; // prettier-ignore
  const x = treeX(n.x), y = treeY(n.y), pop = T.event && T.event.id === id && e > 0.27 ? Math.max(0, 1 - (e - 0.27) * 5) : 0, r = n.r * U * (1 + (on ? 0.12 : 0) + pop * 0.7); // prettier-ignore
  if (x < -40 || y < -40 || x > T.w + 40 || y > T.h + 40) return;
  const mine = st === "got", can = st === "yes", shut = st === "shut"; // prettier-ignore
  const shape = q => {
    g.beginPath();
    if (great) for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + Math.PI / 8, f = i % 2 ? q : q; g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * f, y + Math.sin(a) * f); } // prettier-ignore
    else if (K.bridge) (g.moveTo(x, y - q * 1.15), g.lineTo(x + q * 1.15, y), g.lineTo(x, y + q * 1.15), g.lineTo(x - q * 1.15, y));
    else g.rect(x - q * 0.9, y - q * 0.9, q * 1.8, q * 1.8);
    g.closePath();
  };
  if (mine || pop) {
    g.globalCompositeOperation = "lighter";
    const h = g.createRadialGradient(x, y, 0, x, y, r * (great ? 3 : 2.2));
    h.addColorStop(0, rgb(T_HOT, 0.42 + pop * 0.5));
    h.addColorStop(1, rgb(T_HOT, 0));
    g.fillStyle = h;
    g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
    g.globalCompositeOperation = "source-over";
  }
  shape(r);
  g.fillStyle = mine ? (great ? "#ffe9c4" : "#ffb35e") : st === "lent" ? "#6a5a48" : can ? "#1d2230" : shut ? "#150d0d" : "#10121b";
  g.fill();
  g.lineWidth = can ? 2 : 1.3;
  g.strokeStyle = mine ? "#ffe2b4" : can ? rgb(T_WHITE, 0.65 + 0.35 * Math.sin(T.t * 4)) : shut ? "#5a2f26" : st === "lent" ? "#b99a70" : "#3d4559";
  g.stroke();
  if (great) (shape(r * 1.2), (g.lineWidth = 1), (g.strokeStyle = mine ? rgb(T_HOT, 0.8) : "#333a4c"), g.stroke());
  if (on) (shape(r * (great ? 1.42 : 1.3)), (g.lineWidth = 2), (g.strokeStyle = "#f0e8d8"), g.stroke());
  // its drawing
  const s = (r * 1.36) / 24;
  g.save();
  g.translate(x - 12 * s, y - 12 * s);
  g.scale(s, s);
  g.lineWidth = Math.max(1.7, 1.1 / s);
  g.lineCap = g.lineJoin = "round";
  g.strokeStyle = mine ? "#20130a" : can || st === "lent" ? "#f0e8d8" : shut ? "#7a4a3e" : "#79829a";
  g.stroke(iconPath(id));
  g.restore();
  if (shut) ((g.strokeStyle = "#a4452e"), (g.lineWidth = 1.6), g.beginPath(), g.moveTo(x - r * 0.9, y + r * 0.9), g.lineTo(x + r * 0.9, y - r * 0.9), g.stroke());
  if (great && mine && SKILLED.great === id) treeDot(g, x, y + r * 1.75, 2.6, "#fff0cc");
}
// the names of the ways, at their ends
function treeNames(g, U) {
  const T = TREE, focus = T.at[T.sel].way; // prettier-ignore
  g.textBaseline = "middle";
  for (const w in WAYS) {
    const W = TREE_WAYS[w], small = T.small, far = small && T.zoom < 1.4 ? W.end + 0.02 : W.end, on = w === focus, got = wayCount(w) > 0; // prettier-ignore
    const px = small ? 13 : Math.max(13, T.h * 0.0185), right = W.x > 0, steep = Math.abs(W.a % 180 - 90) < 45 || Math.abs((W.a % 180) + 90) < 45; // prettier-ignore
    let x = treeX(W.x * far) + (right ? 1 : -1) * U * (steep ? 0.115 : 0.1), y = treeY(W.y * far); // prettier-ignore
    if (!steep) ((x = treeX(W.x * far)), (y += U * 0.135 * (W.y < 0 ? -1 : 1)));
    g.font = `${on ? 600 : 400} ${px}px ${T.font}`;
    g.textAlign = steep ? (right ? "left" : "right") : "center";
    g.fillStyle = on ? "#f0e8d8" : got ? "rgb(255 190 120 / .9)" : "rgb(178 168 152 / .72)";
    g.fillText(WAYS[w].name, x, y);
  }
}
// learning: light runs out of the chest along the way, the plate takes fire, the other side of the fork breaks off
function treeEvent(g, U, E, e) {
  const T = TREE, n = T.at[E.id], K = SKILL_AT[E.id], w = K.way || K.of[0], from = [...treeFrom(w)], W = TREE_WAYS[w], q = [n.x, n.y]; // prettier-ignore
  g.globalCompositeOperation = "lighter";
  const u = clamp(e / 0.26, 0, 1), m = [W.x * 0.36, from[1] * 0.5 + W.y * 0.2]; // prettier-ignore
  if (u < 1)
    for (let i = 0; i < 46; i++) {
      const t = clamp(u * 1.35 - hash(i) * 0.35, 0, 1) ** 1.4, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t, j = (1 - t) * 0.05; // prettier-ignore
      const x = a * from[0] + b * m[0] + c * q[0] + (hash(i * 3) - 0.5) * j * 2, y = a * from[1] + b * m[1] + c * q[1] + (hash(i * 7) - 0.5) * j * 2, s = U * (0.006 + hash(i * 5) * 0.012); // prettier-ignore
      g.fillStyle = rgb(i % 3 ? T_HOT : T_WHITE, 0.9);
      g.fillRect(treeX(x) - s / 2, treeY(y) - s / 2, s, s);
    }
  const v = clamp((e - 0.26) / 0.4, 0, 1);
  if (v > 0 && v < 1) {
    const x = treeX(n.x), y = treeY(n.y); // prettier-ignore
    for (const f of [0, 0.18]) {
      const z = clamp(v - f, 0, 1);
      g.strokeStyle = rgb(T_HOT, (1 - z) * 0.9);
      g.lineWidth = 3 * (1 - z) + 0.5;
      g.beginPath();
      g.arc(x, y, U * (0.05 + z * 0.42), 0, 7);
      g.stroke();
    }
    for (let i = 0; i < 40; i++) {
      const a = hash(i) * 6.283, d = U * (0.05 + (1 - (1 - v) ** 2) * (0.1 + hash(i * 3) * 0.34)), s = U * 0.012 * (1 - v); // prettier-ignore
      g.fillStyle = rgb(i % 2 ? T_HOT : T_WHITE, 1 - v);
      g.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, s, s);
    }
    // what you turned away from falls off in pieces
    for (const o of E.lost)
      for (let i = 0; i < 14; i++) {
        const p = T.at[o], s = U * 0.011; // prettier-ignore
        g.fillStyle = rgb([170, 80, 56], (1 - v) * 0.9);
        g.fillRect(treeX(p.x) + (hash(i * 9) - 0.5) * U * 0.12 * (1 + v), treeY(p.y) + (hash(i * 4) - 0.5) * U * 0.1 + v * v * U * 0.22, s, s);
      }
  }
  g.globalCompositeOperation = "source-over";
}
// the paths as the list shows them: guns first, then the quiet ones, then the ship
const WAY_ORDER = ["rammer", "breacher", "runner", "slow", "steamer", "talker", "trickster", "pilot"];
// what earns the next skill point on a path, and how far you are with it
function wayNext(w) {
  const W = WAYS[w];
  if (!W) return "Follow any path to earn one.";
  const have = SKILLED.deeds[w] || 0, most = W.at.find(a => a > have + 1e-6); // prettier-ignore
  return most ? `Next point here: ${Math.floor(have)} of ${most} ${W.deed}.` : "You earned every point this path gives.";
}
// ---- the panel: what the chosen one is, in words and as a scene ----
const TREE_WHY = {
  first: "First learn the skill before it on this path.",
  stage: "The strongest skills open when you have 9 skills.",
  points: k => `You have no skill point now. ${wayNext(k.way)}`,
  shut: k => `You chose the other one here. This one opens again when you have 15 skills.`,
  bridge: k => `Two skills of the ${k.of.map(w => WAYS[w].name).join(" and two of the ")}.`,
  needs: k => `It needs ${SKILL_AT[k.needs].name}.`,
};
function treePanel() {
  const T = TREE, id = T.sel, K = SKILL_AT[id], P = T.panel, n = skillPoints(), S = stageNow(), with_ = T.small ? "" : " to spend"; // prettier-ignore
  hudText(T.top, `<h1>${S.name}</h1><div class="sparks">${n > 0 ? "<i></i>".repeat(Math.min(n, 8)) : ""}<span>${SKILLED.lent ? (T.small ? "All lent" : "All of them are lent to you") : n === 1 ? (T.small ? "1 point" : "One skill point" + with_) : n > 0 ? n + (T.small ? " points" : " skill points") + with_ : (T.small ? "No points" : "No skill point now")}</span></div>`);
  hudText(T.lend, SKILLED.lent ? "Give them all back" : "Try them all");
  hudShow(T.lend, !QUEST.on);
  T.demo = K && DEMOS[id] ? id : "";
  hudShow(T.pc, !!T.demo);
  if (!K) {
    // you: the eight paths, how far you are on each and what earns the next point there
    const next = STAGES[skillStage() + 1], left = Object.keys(DARES).filter(k => !SKILLED.dares[k]); // prettier-ignore
    const row = w => `<button data-way="${w}"><b>${WAYS[w].name}</b><i>${wayCount(w)} of ${WAYS[w].skills.length}</i><span>${WAYS[w].use}</span></button>`;
    hudText(
      T.words,
      `<h2>Your paths</h2><p>Play a path and you earn its skill points. Spend a point on any path you like.${next ? ` ${next.at - skillCount()} more skills and you are ${next.name}.` : ""}</p>
<div class="ways">${WAY_ORDER.map(row).join("")}</div>${left.length ? `<p class="deed">Also worth a point: ${left.slice(0, 2).map(k => DARES[k].charAt(0).toLowerCase() + DARES[k].slice(1)).join("; ")}.</p>` : ""}`,
    );
    hudText(T.acts, "");
    return uiHook("tree", T);
  }
  const st = skillState(id), lent = SKILLED.lent && st !== "got", W = WAYS[K.way], key = skillKey(K), cost = skillUndoCost(id); // prettier-ignore
  const W2 = W && W.at.find(a => a > (SKILLED.deeds[K.way] || 0) + 1e-6),
    other = !K.bridge && W.skills.find(q => q.tier === K.tier && q !== K),
    why = TREE_WHY[st];
  hudText(
    T.words,
    `<h4>${K.bridge ? K.of.map(w => WAYS[w].name).join(" and ") : `${W.name}<s>${K.tier === 4 ? "the strongest" : other ? "choose one of two" : ""}</s>`}</h4><h2>${K.name}</h2><p>${K.say}</p>${key ? `<p class="key"><b>${key}</b></p>` : ""}${K.price ? `<p class="price">${K.price}</p>` : ""}${st === "yes" && other && !SKILLED.got[other.id] && skillStage() < 3 ? `<p class="fork">Take this, and <b>${other.name}</b> stays closed until you have 15 skills.</p>` : ""}${W && !T.small ? `<p class="deed">${W.use}<br>${wayNext(K.way)}</p>` : ""}`,
  );
  hudText(
    T.acts,
    st === "yes"
      ? `<button data-do="learn" class="main">${hudTouch() ? "" : `<b>${menuKey()}</b>`}Learn it</button>`
      : st === "got"
        ? `<span>${SKILLED.free[id] ? "Yours. Nobody can take it back" : "Yours"}</span>${K.tier === 4 && SKILLED.great !== id ? `<button data-do="carry" class="main">Carry this one</button>` : ""}${cost ? `<button data-do="undo"${QUEST.cells < cost ? ' class="off"' : ""}>${hudTouch() ? "" : `<b>${hudKey(1)}</b>`}Let it go: ${cost} cells</button>` : ""}`
        : `<span>${lent ? "Lent to you" : typeof why === "function" ? why(K) : why || ""}</span>`,
  );
  uiHook("tree", T);
}
const hudTouch = () => PLAYWITH.now === "touch";
function treePick(id, quiet) {
  const T = TREE;
  if (!T.at[id]) return;
  if (T.sel !== id) ((T.demoT = performance.now()), quiet || sfx("switch", null, 0.15));
  T.sel = id;
  T.wantZ = treeZoom();
  treePanel();
}
function treeDo(what) {
  const T = TREE, id = T.sel; // prettier-ignore
  if (T.event && T.t - T.event.t0 < 0.5) return;
  if (what === "lend") ((SKILLED.lent = !SKILLED.lent), (FIGHT.most = stageNow().most), sfx("earned", null, 0.5));
  else if (id === "you") return treeBest();
  else if (what === "undo") {
    if (!skillUndo(id)) return;
  } else if (SKILLED.got[id]) {
    if (SKILL_AT[id].tier === 4) ((SKILLED.great = id), skillsKeep(), sfx("switch", null, 0.4));
  } else {
    const K = SKILL_AT[id], lost = K.bridge ? [] : WAYS[K.way].skills.filter(q => q.tier === K.tier && q !== K && !SKILLED.got[q.id] && skillStage() < 3).map(q => q.id), ok = skillLearn(id); // prettier-ignore
    if (!ok) return void treePanel();
    T.guide = 0;
    if (SKILLED.told < 2) ((SKILLED.told = 2), skillsKeep());
    if (skillStage() === 3) lost.length = 0;
    T.event = { id, t0: T.t, len: ok === "stage" ? 4.2 : 3, lost, stage: ok === "stage" };
    hudText(T.big, `<i>${ok === "stage" ? stageNow().name : K.tier === 4 ? "Nobody else can do this" : "Yours"}</i><b>${K.name}</b>`);
    T.big.classList.remove("on");
    void T.big.offsetWidth;
    T.big.classList.add("on");
  }
  treePanel();
}
// go to a path: the first skill you can learn there, or the last you have
function treeWay(w) {
  const L = WAYS[w].skills;
  treePick((L.find(k => skillState(k.id) === "yes") || L.filter(k => SKILLED.got[k.id]).pop() || L[0]).id);
}
// from the body: to the first one you may learn
function treeBest() {
  const id = TREE.order.find(k => k !== "you" && skillState(k) === "yes") || TREE.order.find(k => SKILLED.got[k]) || "airstep";
  treePick(id);
}
// the arrows: the nearest one that way
function treeGo(dx, dy) {
  if (TREE.sel === "you" && UI.look === 13) return treeBest(); // (all eight stand before you: any arrow steps in)
  const T = TREE, p = T.at[T.sel]; // prettier-ignore
  let best = null, bd = 1e9; // prettier-ignore
  for (const id of T.order) {
    const q = T.at[id], x = q.x - p.x, y = (q.y - p.y) * 1.25, along = x * dx + y * dy, off = Math.abs(x * dy - y * dx); // prettier-ignore
    if (id === T.sel || along < 0.03) continue;
    const d = along + off * 2.1 + (id === "you" ? 0.25 : 0);
    if (d < bd && off < along * 2.4) ((bd = d), (best = id));
  }
  if (best) treePick(best);
}
function treeMake() {
  const T = TREE,
    e = (T.el = uiMake("section", "", null));
  e.id = "tree";
  $("start").prepend(e);
  T.c = uiMake("canvas", "field", e);
  T.g = T.c.getContext("2d");
  T.top = uiMake("header", "", e);
  T.lend = uiMake("button", "lend", e);
  T.panel = uiMake("aside", "", e);
  T.pc = uiMake("canvas", "demo", T.panel);
  T.pc.width = 160;
  T.pc.height = 84;
  T.words = uiMake("div", "words", T.panel);
  T.acts = uiMake("div", "acts", T.panel);
  T.big = uiMake("div", "big", e);
  T.lend.onclick = () => treeDo("lend");
  T.words.onclick = q => (q = q.target.closest("[data-way]")) && treeWay(q.dataset.way);
  T.acts.onclick = q => (q = q.target.closest("button")) && treeDo(q.dataset.do);
  const find = q => {
    let best = null, bd = hudTouch() ? 34 : 24; // prettier-ignore
    for (const id of T.order) {
      if (id === "you" || T.at[id].hid) continue;
      const n = T.at[id], d = len2(treeX(n.x) - q.clientX, treeY(n.y) - q.clientY) - n.r * T.unit * T.zoom * 0.6; // prettier-ignore
      if (d < bd) ((bd = d), (best = id));
    }
    return best || (len2((treeX(0) - q.clientX) * 1.3, (treeY(0) - q.clientY) * 0.6) < T.unit * T.zoom * 0.28 ? "you" : null);
  };
  T.c.addEventListener("pointermove", q => {
    if (q.pointerType !== "mouse") return;
    const id = find(q);
    T.c.style.cursor = id ? "pointer" : "";
    const own = UI_LOOKS[UI.look] && UI_LOOKS[UI.look].treeHover; // (a look that turns to what you choose: not under your mouse)
    if (id && id !== "you" && (!own || own(id))) treePick(id);
  });
  T.c.addEventListener("pointerdown", q => {
    PLAYWITH.now = q.pointerType === "touch" ? "touch" : "keys";
    if (T.small && T.zoom < 1.4) {
      // from far off a finger chooses a way; then you are close enough to choose a skill
      const a = Math.atan2(-(q.clientY - treeY(0)) / 0.79, (q.clientX - treeX(0)) / 1.3), d = len2(q.clientX - treeX(0), q.clientY - treeY(0)); // prettier-ignore
      const own = UI_LOOKS[UI.look] && UI_LOOKS[UI.look].treeWayAt;
      if (own ? !own(q.clientX, q.clientY) : d < T.unit * 0.24 || q.clientX > T.field[2]) return;
      let w = null, least = 9; // prettier-ignore
      for (const n in TREE_WAYS) ((o => o < least && ((least = o), (w = n)))(Math.abs(turnTo(a, (TREE_WAYS[n].a * Math.PI) / 180))));
      if (own) w = own(q.clientX, q.clientY);
      return treeWay(w);
    }
    const id = find(q);
    if (!id) return void (T.small && treePick("you"));
    if (id === T.sel && q.pointerType === "mouse" && skillState(id) === "yes") return treeDo("learn");
    treePick(id);
  });
  addEventListener("resize", () => T.on && treeSize());
}
function treeShow() {
  const T = TREE;
  if (!T.el) treeMake();
  if (T.on) return treePanel();
  T.on = true;
  T.font = getComputedStyle(document.body).fontFamily;
  treeLay();
  T.guide = SKILLED.told < 2 && skillPoints() > 0 && !SKILLED.lent ? 1 : 0;
  T.sel = "you";
  treeSize();
  T.cx = T.cy = 0;
  T.event = null;
  T.big.classList.remove("on");
  $("start").classList.add("tree");
  T.el.hidden = false;
  treePanel();
  T.last = performance.now();
  const go = now => {
    if (!T.on) return;
    callSafe("tree", treeDraw, now);
    requestAnimationFrame(go);
  };
  requestAnimationFrame(go);
}
function treeHide() {
  if (!TREE.on) return;
  TREE.on = false;
  TREE.el.hidden = true;
  $("start").classList.remove("tree");
}
// it is one of the menus: its row of tabs, its keys and Back work as they do everywhere
MENUS.skills = () => [["", ""], [["", () => treeDo("learn")]], ""];
MENUS.skills.back = () => (TREE.small && TREE.sel !== "you" ? treePick("you") : playGo());
addEventListener("DOMContentLoaded", () => {
  const open = menuOpen, shut = menuShut, turn = menuTurn, side = menuSide, pick = menuPick, want = WRIST.want, was = MENUS.pause; // prettier-ignore
  menuOpen = (id, keep) => {
    if (id !== "skills") treeHide();
    open(id, keep);
    if (id !== "skills") return;
    UI.page = { now: [{ acts: [["", () => treeDo("learn")], ["", () => treeDo("undo")]] }] }; // (what E and F do in every page)
    $("start").classList.add("tree");
    treeShow();
  };
  menuShut = () => (treeHide(), shut());
  menuTurn = d => (TREE.on ? treeGo(0, d) : turn(d));
  menuSide = d => (TREE.on ? treeGo(d, 0) : side(d));
  menuPick = (i, d) => (TREE.on ? treeDo("learn") : pick(i, d));
  WRIST.want = () => !TREE.on && HUD.menu !== "skills" && want();
  // (a part played by itself has no row of tabs)
  MENUS.pause = () => {
    const m = was();
    if (!QUEST.on) m[1].splice(1, 0, ["Skills", () => menuOpen("skills")]);
    return m;
  };
});
// ===== the Talker in talks: what a face says, what is forgotten, who tells =====
{
  const choices = talkChoices, push = mindPush, tells = mindTells, did = mindDid; // prettier-ignore
  const FEEL = { afraid: "Afraid of you", angry: "Angry with you", cold: "Doesn't trust you", warm: "Likes you", calm: "Has nothing against you" };
  // under their words, while you choose: how they feel, and what would move them
  talkChoices = all => {
    choices(teachOption(all));
    const p = TALK.person;
    if (!skill("face") || !p.id || !p.feet) return;
    const T = mindTemper(p.id), L = [["greed", "cells and gain"], ["loyal", "what is owed to others"], ["pride", "being thought well of"]].sort((a, b) => T[b[0]] - T[a[0]]); // prettier-ignore
    const line = `${FEEL[mindMood(p.id)]}. Listens to ${L[0][1]}${T.nerve < 45 ? ", and scares easily" : T.nerve > 66 ? ". Threats won't do" : ""}.`;
    hudText(el("said"), el("said").innerHTML.replace(/<em class="face">.*?<\/em>/, "") + `<em class="face">${line}</em>`);
  };
  // the first wrong word is forgotten
  mindPush = (id, way, o) => {
    const s = mindOf(id), was = { anger: s.anger, fear: s.fear, trust: s.trust, pat: s.pat, mem: s.mem.slice() }, ok = push(id, way, o); // prettier-ignore
    if (ok) (deed("talker"), dare("words"));
    else if (skill("again") && !MINDS.keep["again." + id]) {
      MINDS.keep["again." + id] = 1;
      Object.assign(s, was);
      hudTell("Never mind that. They still listen.", 3);
    }
    return ok;
  };
  // who saw it keeps it to themselves (not blood, not a robbery of their own)
  mindTells = (id, of, kind, sure) => !(skill("friend") && mindOf(id).anger < 40) && tells(id, of, kind, sure);
  // caught taking: the first time in a place there is nothing to see
  mindDid = (kind, of, o) => {
    if (skill("sleeve") && !(o && o.unseen) && (kind === "caught" || kind === "robbed") && !fact("skills.sleeve." + PLACE.id)) {
      factSet("skills.sleeve." + PLACE.id);
      hudTell("Your hands are empty before they look.", 3);
      sfx("cloth", null, 0.4);
      return [];
    }
    return did(kind, of, o);
  };
}
// ===== teachers: people who show you a move for a favour (24: TEACHERS). It costs no spark, and it may be the side you shut =====
const teachLeft = t => !fact("skills.taught." + t.key) && t.learn.some(id => !SKILLED.got[id]);
function teachTree(t) {
  const free = t.free && isFrom(t.free), fee = free ? 0 : t.cells; // prettier-ignore
  const nodes = { a: { say: free ? ["You of all people ask me that? Watch, then."] : t.say, opts: [
    ...t.learn.filter(id => !SKILLED.got[id]).map(id => [t.ask[id] + (fee ? ` (${fee} cells)` : ""), "done", () => {
      QUEST.cells -= fee;
      QUEST.showCells = 4;
      factSet("skills.taught." + t.key, id);
      skillLearn(id, true);
      hudTell(`${SKILL_AT[id].name}. ${skillKey(SKILL_AT[id])}`, 6);
    }, { need: () => QUEST.cells >= fee }]),
    ["Not now", "no"],
  ] }, done: { say: [t.done] }, no: { say: ["As you like. I'm here."] } }; // prettier-ignore
  return { start: "a", nodes };
}
// (in a talk that is there already, it is one more thing to ask)
function teachOption(all) {
  const t = QUEST.on && TALK.person && TEACHERS.find(q => q.id === TALK.person.id && teachLeft(q));
  if (!t || TALK.on.teach || !all.length || TALK.id !== TALK.on.start) return all;
  const p = TALK.person;
  return [...all.slice(0, -1), [t.name, null, () => setTimeout(() => talkOpen(p, { ...teachTree(t), teach: true }), 0)], all[all.length - 1]];
}
const TEACH = { place: null };
{
  const tick = sceneTick;
  sceneTick = dt => {
    tick(dt);
    if (TEACH.place === PLACE || SCENES.place !== PLACE) return;
    TEACH.place = PLACE;
    if (!QUEST.on) return;
    for (const t of TEACHERS) {
      const p = t.at === PLACE.id && PEOPLE.find(q => q.id === t.id && q.feet);
      if (p) PLACE.uses.push({ at: () => [p.pos[0], p.neck.p[1] - 0.16, p.pos[2]], near: 2.1, name: p.name, say: () => (teachLeft(t) && !p.hidden && !TALK.on ? t.name : ""), go: () => (personLook(p, "you"), talkOpen(p, { ...teachTree(t), teach: true }, () => personLook(p, null))) }); // prettier-ignore
    }
  };
}
// ===== relics: a thing older than the ship, held against your chest, leaves a spark in you. Once each =====
addEventListener("load", () => {
  for (const id in THINGS)
    if (THINGS[id].kind === "relic")
      (THINGS[id].use ||= []).push({
        say: "Hold it against your chest",
        keep: true,
        when: () => !fact("skills.relic." + id),
        go: () => {
          factSet("skills.relic." + id);
          SKILLED.relics++;
          GREAT.pulse = 1;
          sparkTell("It goes on in you");
        },
      });
});
