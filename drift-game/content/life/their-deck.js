// ===== On foot over their open deck: what you hear on the radio (the flow is js/18ze-crossing.js, its places and times AMBUSH_DATA.cross) =====
// You wear one of their suits, so you hear their radio: the deck boss, the crew at work, and Oru, whose ship it is and whom you have not met yet.
// The patrol that comes speaks on the open channel, so everyone hears that too. Each scene is only words; the people you see are the level's guards.
(() => {
  const V = {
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
6     say oru "Patrol, there are forty-one people in this hull who can't fight!" off for 2.8
9.4   say patrol "You're not on any list we have." off for 1.7
11.6  wait .1`,
      "deck-crash": `
0     say a "One's coming down! Off the deck! Off the DECK!" off now for 2
2.6   wait .1`,
      // their airlock has shut before you
      "deck-shut": `
0.3   say b "Door's sealed. Whoever's out there is out there." off for 2.2
3     wait .1`,
    };
  for (const [name, body] of Object.entries(scenes)) {
    const cast = Object.keys(V).filter(k => new RegExp("say " + k + " ").test(body));
    addLifeScene(`\nscene ${name} "Their deck"\n${cast.map(k => V[k]).join("\n")}${body}\n`);
  }
  addLife(
    "their-deck",
    Object.keys(scenes).map(scene => ({ scene, event: scene, story: true })),
  );
})();
