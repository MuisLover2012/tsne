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
21.9  man hold pkg cradle over .8
22.0  man walk to 8.9 6.4 face NW speed .4
22.7  man hold pkg cloak over .5
23.3  wait 0.05
`);
  // it starts as you come in from the vestibule (js/18uc-meet.js lets it, only while the meeting is still ahead)
  addLife("dry-cell", [{ scene: "barbusy", near: [3.0, 6.5, 2.4] }]);
})();
