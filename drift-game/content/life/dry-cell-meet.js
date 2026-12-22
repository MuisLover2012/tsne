// ===== The man in the cloak at the counter before you meet him (js/18uc-meet.js plays it; LIFE.md, the intro's staging) =====
// He is not standing about waiting for you: a runner with a crew patch is at the counter with him, and he turns them away. The
// scene stands in for the man (a person of the level, `stranger`, is hidden while it does, same spot, same look) so that his hand
// can rest on the brown package on the counter. It starts when you come in from the vestibule, the runner leaves (`busyfree` two
// seconds into his walk: the man is free to talk from then), and then the
// clock waits at the gate `tuck` (the man at the counter, hand on the package) until your talk is over: he takes the package
// under his cloak (the same `hold pkg cloak` as in the ambush) and the scene ends. Who is where, and the gate, are in 18uc.
(() => {
  const L = o => 'look "' + JSON.stringify({ belt: 14, ...o }).replace(/"/g, "'") + '"';
  // the man's own look (his `wear` in content/levels/dry-cell.js), the runner with a crew patch on the chest (`acc`)
  const man = L({
    suit: 14,
    dark: 0,
    cowl: 15,
    acc: 15,
    coat: true,
    mask: "wrap",
    maskc: 15,
    belt: 0,
    skin: 13,
    glove: 0,
    clasp: 4,
  });
  const runner = L({ skin: 12, hair: 15, style: "short", suit: 7, dark: 14, acc: 9, strap: 9, brow: "heavy" });
  addLifeScene(`
scene barbusy "A runner turned away"
cast man = ${man} at 8.79 6.29 face NW name "Stranger" voice muffled
cast rn = ${runner} at 9.3 5.5 face W name "Runner" voice mid
cast pkg = item package at 8.62 6.12 0.5
0     man touch R pkg top over .01
0     rn feel tense .6
0.3   say rn "A thousand. For three lanes." for 1.9
3.0   say man "Yes." for 0.8
4.3   say rn "Nobody pays that for a clean box." for 2.2
7.2   say man "Then go." for 1
8.6   say rn "My crew would ask who's behind it." for 2.2
11.4  say man "That is why not you." for 1.6
13.2  rn walk to 9.5 4.3, 6.9 3.8, 6.2 5.5, 4.2 6.5, 2.4 6.5, 1.2 6.5 speed 1.6
15.2  emit busyfree
21.3  rn hide
21.8  gate tuck
21.90 part hello
21.90 man look at pkg over .25
22.65 man look at you over .7
23.40 man look free over .3
23.80 part asking
24.30 man look at pkg over .3
24.60 man touch R 8.62 6.12 0.62 flat over .35
25.00 man touch R pkg top over .25
25.40 man look free over .4
26.40 man react shrug
29.00 part alone
29.10 man look at you-feet over .7
30.30 man look at you over 1.1
31.60 man lean back .7 over .7
32.30 man lean straight over .5
32.30 man look free over .4
33.40 part why
34.20 man glance at 1.2 6.5 0.6 for 1.5
37.00 man react nod
37.90 man look free over .3
38.70 part whyHob
40.80 man react scoff
41.80 man glance at 1.2 6.5 0.6 for 1.5
44.50 man react nod
45.50 man look free over .3
46.10 part job
46.10 man look at pkg over .3
46.20 man touch L pkg top over .45
47.40 man lean in .8 over .8
47.50 man look down over .5
49.40 man glance at 3.0 6.0 0.5 for 1.1
49.50 man lean straight over .8
50.50 man look free over .35
50.70 man release L over .6
51.90 part price
53.90 man react shake
55.50 man lean back .8 over .7
55.60 man feel curious .8 over .6
57.10 man lean straight over .6
57.10 man feel calm over .5
57.90 part who
57.90 man look at 4.5 6.8 0.45 over .6
59.30 man look at 6.0 5.2 0.45 over .9
60.50 man lean in .8 over .7
60.50 man look free over .5
63.10 man react nod
63.50 man lean straight over .7
64.30 part whoNo
64.40 man react shake
65.30 man look at pkg over .4
66.00 man look free over .4
66.60 part inIt
66.60 man touch L pkg top over .25
67.80 man release L over .5
68.40 part arm
68.40 man touch R 8.6 6.39 0.7 point over .45
69.40 man look at you-belt over .5
70.20 man touch R pkg top over .5
70.60 man look free over .4
71.60 man touch L man.chest flat over .5
71.70 man lean left .7 over .4
71.80 man react wince
72.70 man release L over .6
72.70 man lean straight over .6
72.90 man look at pkg over .6
74.10 man look free over .4
74.60 part armBody
74.70 man look at you over .5
75.70 man react shake
77.00 man look free over .5
78.30 part armNo
78.30 man look at you-feet over .5
79.20 man look free over .7
80.10 man react shake
81.70 part wait
81.70 man look at pkg over .3
82.20 man react shake for .8
83.10 man look at you over .3
83.70 man look free over .25
84.00 part well
84.00 man look at pkg over .01
84.10 man look at you over .7
84.60 man feel curious 1 over .6
86.90 man react nod
87.50 man feel calm over .6
87.80 man look free over .4
89.20 part back
89.30 man lean in 1 over .7
89.40 man look at you-belt over .5
91.90 man react scoff
92.90 man react nod
93.80 man lean straight over .7
93.80 man glance at 1.2 6.5 0.6 for 1.1
94.70 man look free over .3
95.20 part backStolen
95.30 man lean in .6 over .5
95.40 man look at you-belt over .4
96.30 man lean back .8 over .25
96.30 man react startle
97.20 man look at 4.0 6.5 0.5 over .35
97.80 man look at 9.8 4.6 0.5 over .45
98.30 man look free over .35
98.40 man touch L 8.55 6.47 0.72 flat over .4
99.00 man touch L 8.55 6.47 0.56 flat over .3
99.10 man lean in .8 over .6
100.10 man release L over .5
101.00 man glance at 1.2 6.5 0.6 for 1.1
101.50 man lean straight over .7
102.50 part
102.60 man hold pkg cradle over .8
102.70 man walk to 8.9 6.4 face NW speed .4
103.40 man hold pkg cloak over .5
104.00 wait 0.05
`);
  // it starts as you come in from the vestibule (js/18uc-meet.js lets it, only while the meeting is still ahead)
  addLife("dry-cell", [{ scene: "barbusy", near: [3.0, 6.5, 2.4], swing: { man: [-112, 50, 0.045] } }]); // swing: his hand stays on the package
})();
