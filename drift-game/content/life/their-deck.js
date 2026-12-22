// ===== On foot over their open deck: what you hear on the radio (the flow is js/18ze-crossing.js, its places and times AMBUSH_DATA.cross) =====
// You wear one of their suits, so you hear their radio: the deck boss, the crew at work, and Oru, whose ship it is and whom you have not met yet.
// The patrol that comes speaks on the open channel, so everyone hears that too. Each scene is only words; the people you see are the level's guards.
(() => {
  // the wreck as it lies (`cross.crash`), and a place in its own frame on the deck: cells ahead of its middle, cells to its right (`cross.wreck`)
  const { crash: K, wreck: W, sled: SL } = AMBUSH_DATA.cross,
    lies = Math.atan2(K.rest[1] - K.at[1], K.rest[0] - K.at[0]) + (K.turn * Math.PI) / 180,
    by = (f, r) => [K.rest[0] + Math.cos(lies) * f - Math.sin(lies) * r, K.rest[1] + Math.sin(lies) * f + Math.cos(lies) * r],
    txt = p => p.map(v => +v.toFixed(2)).join(" "),
    deg = a => Math.round(((a * 180) / Math.PI + 720) % 360);
  const V = {
      hand: `cast hand = look "{'suit':14,'acc':20,'dark':0,'belt':14,'pack':15,'helmet':14,'visor':19}" at ${txt(by(...W.stand))} hidden voice woman name "Deck hand"`,
      boss: 'cast boss = look "{\'suit\':14}" at 60 30 hidden voice radio name "Deck radio"',
      a: 'cast a = look "{\'suit\':14}" at 60 30 hidden voice woman name "Radio"',
      b: 'cast b = look "{\'suit\':14}" at 60 30 hidden voice radio name "Radio"',
      oru: 'cast oru = look "{\'suit\':14}" at 60 30 hidden voice low name "Radio, a low voice"',
      patrol: 'cast patrol = look "{\'suit\':14}" at 60 30 hidden voice deep name "Concord patrol"',
      you: 'cast you = look "{\'suit\':14}" at 60 30 hidden name "You"',
    },
    scenes = {
      // you have come down onto the deck: somebody up there has seen a suit at your lock
      "deck-ask": `
0.1   say boss "Strip crew, your radio's been dead for an hour." off for 2.4
2.8   say boss "That you at the lock? Wave, so I know you're breathing." off for 2.8
5.8   wait .1`,
      // you waved
      "deck-waved": `
0.1   say boss "There you are. Relief's walking over." off now for 2.2
2.4   wait .1`,
      // you did not
      "deck-silent": `
0.1   say boss "Nobody waves." off now for 1
2.4   say boss "You two. Go and look." off for 1.4
4.4   wait .1`,
      // the crew, among themselves
      "deck-talk-man": `
0.1   say a "Is it true he carried it himself? In his arms?" off for 2.4
2.9   say b "Like a baby. It took three of us to get him to let go." off for 2.6
5.9   wait .1`,
      "deck-talk-box": `
0.1   say a "And what's in it?" off for 1.1
1.6   say b "Oru has it. In the hold, by the lamp. Nobody touches it." off for 2.8
4.8   say a "They say it's warm. By itself." off for 1.7
6.8   wait .1`,
      "deck-talk-below": `
0.1   say b "Forty-one people below, and one lamp." off for 2
2.5   say b "It had better be worth it." off for 1.5
4.4   wait .1`,
      // they have opened your ship: with a wave, and without
      "deck-found": `
0.1   say a "Deck? The strip crew's down. All four of them." off now for 2.4
2.6   say boss "Then who waved?" off for 1.1
4     say boss "Lights! Find that suit!" off for 1.5
5.6   wait .1`,
      "deck-found-quiet": `
0.1   say a "Deck? The strip crew's down. All four of them." off now for 2.4
2.6   say boss "Then somebody is walking on my deck." off for 1.7
4.4   say boss "Lights! Find that suit!" off for 1.5
6     wait .1`,
      // the two who went over do not answer
      "deck-gone": `
0.1   say boss "Relief? You there yet?" off for 1.3
2.2   say boss "...Relief. Answer me." off for 1.3
4     say boss "Lights! Lights on the deck. Now!" off for 1.7
5.8   wait .1`,
      // you gave yourself away before they looked
      "deck-shots": `
0.1   say boss "Shots on the deck! That's no strip crew!" off now for 2
2.6   say boss "Lights! Find that suit!" off for 1.4
4.4   wait .1`,
      // or they saw it by how you moved
      "deck-seen": `
0.1   say boss "Who runs like that? ...That's not strip crew." off now for 2.2
2.6   say boss "That is NOT strip crew! Lights!" off for 1.7
4.6   wait .1`,
      // a patrol of the Concord's has found the big ship
      "deck-hail": `
0     say patrol "Dark hull, this is Concord lane patrol. Show your lamps and hold still." off now for 3.2
3.3   say oru "Lamps off. All of them. Lamps OFF!" off now for 1.8
5.3   say patrol "Last warning." off now for .8
6.2   wait .1`,
      // it opens fire
      "deck-battle": `
0.6   say oru "Forget the runner! Get inside! Everybody inside!" off now for 2.4
4.2   say oru "Patrol, there are forty-one people in this hull who can't fight!" off for 2.8
7.3   say patrol "You're not on any list we have." off for 1.7
9.2   wait .1`,
      "deck-crash": `
0     say a "One's coming down! Off the deck! Off the DECK!" off now for 2
2.6   wait .1`,
      // somebody at the wreck, calling: whoever hears it, and then you
      "deck-help": `
0     say hand "Help me! He's still in there!" for 1.9
2.3   wait .1`,
      "deck-help-near": `
0     say hand "He's Concord. I don't care. Pull!" for 2
2.4   wait .1`,
      // their airlock has shut before you
      "deck-shut": `
0.3   say b "Door's sealed. Whoever's out there is out there." off for 2.2
3     wait .1`,
    };
  // ---- the one at the wreck's canopy (js/18ze-crossing.js crossWreck): they pull and pull; once you have pulled with them (part `free`) it comes, the
  // pilot falls out over the edge, another comes out of cover, and the two drag him off to the airlock. The words are the scenes above
  const [f0, r0, z0] = W.frame,
    down = by(f0 + 0.45, r0 + 1.35), // where he falls
    go = Math.atan2(W.off[0][1] - down[1], W.off[0][0] - down[0]), // which way they go with him
    beside = (p, a, s) => [p[0] - Math.sin(a) * s, p[1] + Math.cos(a) * s], // (s cells to the right of p for who goes that way)
    way = [down, ...W.off],
    // corner i of the way for one of the two, s cells to its right (as far from the next leg as from the last)
    corner = (i, s) => {
      const leg = j => Math.atan2(way[j][1] - way[j - 1][1], way[j][0] - way[j - 1][0]),
        a = leg(i),
        turn = i + 1 < way.length ? Math.atan2(Math.sin(leg(i + 1) - a), Math.cos(leg(i + 1) - a)) : 0;
      return txt(beside(way[i], a + turn / 2, s / Math.cos(turn / 2)));
    },
    // when they are at each corner: they go from one to the next, so that neither gets ahead of the other round it
    when = way.map(
      (_, i) => 11.5 + way.slice(1, i + 1).reduce((n, p, j) => n + Math.hypot(p[0] - way[j][0], p[1] - way[j][1]), 0) / 1.75,
    ),
    drag = way
      .slice(1)
      .map((_, i) => [when[i].toFixed(2), `over ${(when[i + 1] - when[i]).toFixed(2)} ease linear`, i + 1])
      .map(([t, how, i]) => `${t}  hand walk to ${corner(i, -0.22)} ${how}\n      mate walk to ${corner(i, 0.22)} ${how}`)
      .join("\n"),
    gone = when[when.length - 1],
    toHull = deg(lies - Math.PI / 2),
    away = deg(go + Math.PI),
    grip = (o, s) => `${txt(by(f0 + o, r0 + s))} ${z0}`;
  addLifeScene(`
scene deck-wreck "Their deck"
cast hand = look "{'suit':14,'acc':20,'dark':0,'belt':14,'pack':15,'helmet':14,'visor':19}" at ${txt(by(...W.stand))} face ${toHull} name "Deck hand"
cast mate = look "{'suit':15,'acc':3,'dark':0,'belt':14,'pack':15,'helmet':15,'visor':19}" at ${txt(W.from)} hidden name "Deck hand"
cast pilot = look "{'suit':13,'dark':14,'acc':20,'belt':0,'pack':14,'helmet':12,'visor':19}" at ${txt(by(f0, r0 + 0.32))} face ${deg(lies + Math.PI / 2)} hidden name "Pilot"
0     hand touch R ${grip(0.16, 0.02)} grip over .01
      hand touch L ${grip(-0.16, 0.02)} grip over .01
      hand look at ${grip(0, -0.3)} over .01
0.1   hand lean back .9 over .5
1     hand lean in .5 over .5
1.9   hand lean back .9 over .5
2.8   hand lean in .5 over .5
3.7   hand lean back .9 over .5
4.7   hand lean in .5 over .5
6     hand lean straight over .1
6.2   part free
6.2   hand lean back 1 over .3
6.5   hand release both over .3
      sfx clank at ${txt(by(f0, r0))}
6.6   hand walk to ${txt(by(W.stand[0] - 0.25, W.stand[1] + 0.35))} back over .5 face ${toHull}
      pilot at ${txt(by(f0 + 0.05, r0 + 0.32))} face ${deg(lies + Math.PI / 2)}
      pilot show
      pilot body pitched over .01 up .45
6.7   pilot body pitched at ${txt(down)} face ${away} over .5 ease fall up .1
7.2   pilot body prone at ${txt(down)} face ${away} over .25 ease linear
      sfx thud vol .9 at ${txt(down)}
6.4   mate show
      mate walk to ${txt(beside(down, go, 0.62))} over 2 face ${deg(go - Math.PI / 2)}
7.5   hand walk to ${txt(beside(down, go, -0.6))} over .9 face ${deg(go + Math.PI / 2)}
8.5   hand walk to ${txt(beside(down, go, -0.24))} over .5 face ${deg(go)}
      mate walk to ${txt(beside(down, go, 0.24))} over .5 face ${deg(go)}
9     hand touch R pilot.armR flat over .5
      mate touch L pilot.armL flat over .5
9.25  pilot body hauled at ${txt(down)} face ${away} over .75
10.05 pilot body dragged by mate hand over .9
10.3  hand look at you over .35
10.6  say hand "Go. Go!" for .9
11.4  hand look ahead over .3
${drag}
${gone.toFixed(1)}  hand hide
      mate hide
      pilot hide
${(gone + 0.2).toFixed(1)}  part
      wait .05
`);
  // a sled of crates over the middle way (js/18ze-crossing.js crossSled): one goes backwards before it, one pushes. They stop to let you pass, a nod, and
  // on. When the alarm goes they leave it where it stands and run (scene sled-left)
  const X = SL.x,
    hauler = (id, look, y, face) =>
      `cast ${id} = look "{${look},'dark':0,'belt':14,'pack':15}" at ${X} ${y.toFixed(2)} face ${face} name "Hauler"`,
    crew = y => `${hauler("pull", "'suit':14,'acc':3,'helmet':15,'visor':18", y - SL.gap[0], "S")}
${hauler("push", "'suit':15,'acc':20,'helmet':14,'visor':19", y + SL.gap[1], "N")}
cast sled = prop trolley at ${X} ${y} 0`,
    sledTo = (y, over) => `sled slide to ${X} ${y} 0 over ${over} ease inout
      pull walk to ${X} ${(y - SL.gap[0]).toFixed(2)} back over ${over} ease inout hold lift
      push walk to ${X} ${(y + SL.gap[1]).toFixed(2)} over ${over} ease inout hold lift`;
  addLifeScene(`
scene sled-over "Their deck"
${crew(SL.from)}
0     pull pose lift over .1
      push pose lift over .1
0.1   ${sledTo(SL.stop, 5)}
4.4   pull look at you over .5
5     push look at you over .5
5.8   say pull "Go on. We've got it." for 1.2
6     pull nod
9     pull look ahead over .4
      push look ahead over .4
9.4   ${sledTo(SL.to, 8.6)}
18.1  pull pose idle over .5
      push pose idle over .5
18.7  wait .1
`);
  addLifeScene(`
scene sled-left "Their deck"
${crew(SL.to)}
0.3   pull look at 60 30 1 over .3
0.6   push run to ${[[X + 0.75, SL.to + 0.5], [X + 0.6, SL.to - 1.2], ...SL.off].map(txt).join(", ")} over 6.4
0.9   pull run to ${SL.off.map(([x, y]) => txt([x - 0.9, y])).join(", ")} over 6.2
7     push hide
7.1   pull hide
7.3   wait .1
`);
  // the airlock, held open: one at its wheel, who waves you in as you come
  const { wheel: WH } = AMBUSH_DATA.cross.door,
    hold = [WH.at[0] - 0.38, WH.at[1] + 0.04];
  addLifeScene(`
scene deck-held "Their deck"
cast keep = look "{'suit':15,'acc':20,'dark':0,'belt':14,'pack':15,'helmet':14,'visor':19}" at ${txt(hold)} face E voice radio name "Deck hand"
cast a = look "{'suit':14}" at 100 38 hidden voice woman name "Radio"
0     keep touch R ${WH.at[0]} ${WH.at[1]} ${(WH.at[2] - 1 - WH.r).toFixed(2)} grip over .01
      keep look at you over .3
1.6   say a "Hold that door. There's one more coming." off for 2.1
4     say keep "Who?" off for .5
4.9   say a "I didn't ask." off for 1
6     gate near
6.1   say keep "In! In!" for .8
      keep pose wave
7.6   say keep "In! Go!" for .8
9     wait .1
`);
  for (const [name, body] of Object.entries(scenes)) {
    const cast = Object.keys(V).filter(k => new RegExp("say " + k + " ").test(body));
    addLifeScene(`\nscene ${name} "Their deck"\n${cast.map(k => V[k]).join("\n")}${body}\n`);
  }
  addLife("their-deck", [
    ...Object.keys(scenes).map(scene => ({ scene, event: scene, story: true, ear: 24 })),
    { scene: "deck-wreck", event: "deck-wreck", loop: true, story: true, acted: true },
    { scene: "deck-held", event: "deck-held", story: true, ear: 40 },
    { scene: "sled-over", event: "sled-over", story: true, acted: true },
    { scene: "sled-left", event: "sled-left", story: true },
  ]);
})();
