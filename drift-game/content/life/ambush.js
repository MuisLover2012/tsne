// ===== the ambush's people, acting round you in first person (life scenes, LIFE.md; the flow is js/18z-ambush.js) =====
// No cutscenes: you are the one standing in the ship. aboard: the Stranger meets you at the lock and walks up ahead of you to
// the helm. blast: the hit throws him aft, the boarders carry him out through the lock and four stay to strip her (they end on
// the guards' spots of content/ambush.js, which spawns them when this scene ends). Everyone keeps to the walkway (y 5.9 to 7.1).
const AMBUSH_MAN = `look "{'suit':15,'dark':0,'cowl':15,'acc':15,'coat':true,'mask':'wrap','maskc':15,'belt':0,'skin':13,'glove':0,'clasp':4}"`;
// the boarders who stay are the guards of content/ambush.js, in the same clothes
const AMBUSH_G = LEVELS["runner-boarded"].setups[0].foes.map(f => `look "${JSON.stringify(f.wear).replace(/"/g, "'")}"`);
const AMBUSH_SP = `'helmet':0,'visor':0,'bulk':false,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'glove':0`;
addLifeScene(`
scene ambush-aboard "Aboard Runner Seven"
cast man = ${AMBUSH_MAN} at 4.6 6.1 face W name "Stranger" voice muffled
cast pkg = item package at 4.6 6.1
0     door 3 6 open
0     door 8 6 open
0     door 14 6 open
0     door 18 6 open
0     man hold pkg cloak
0     man feel wary .5
0.2   man look at 2.4 6.5 1.45
0.7   say man "That's her?" for 1.4
2.4   man face E over .6
2.7   man walk to 6.0 6.5, 9.2 6.5 over 3.1 face E
5.8   man react lookaround for 2.2
6.2   say man "You live here." for 1.6
8.2   man walk to 13.0 6.5 over 2.9 face E
11.1  man look at 12.6 5.4 1.2 over .5
11.2  say man "Patches on patches." for 1.9
13.3  man look ahead over .4
13.4  man walk to 17.0 6.5 over 2.7 face E
16.4  say man "And it flies?" for 1.5
16.6  man react lookaround for 1.6
18.2  say man "It had better." for 1.5
19    man walk to 19.2 6.5, 20.6 6.45 over 2.2 face E
21.4  man face E over .5
22    door 3 6 auto
      door 8 6 auto
      door 14 6 auto
      door 18 6 auto
`);
addLifeScene(`
scene ambush-blast "Thrown apart"
cast man = ${AMBUSH_MAN} at 21.1 6.1 face E name "Stranger" voice muffled
cast pkg = item package at 21.1 6.1
cast c1 = look "{'suit':14,'dark':0,'acc':2,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':2,'glove':0,'collar':'high'}" at 2.5 6.5 face E hidden armed name "Spacer"
cast c2 = look "{'suit':15,'dark':0,'acc':2,'belt':14,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':1,'glove':0}" at 2.5 6.5 face E hidden name "Spacer"
cast c3 = look "{'suit':14,'dark':0,'acc':2,'belt':14,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':2,'glove':0}" at 2.5 6.5 face E hidden armed name "Spacer"
cast g1 = ${AMBUSH_G[0]} at 2.4 6.5 face E hidden armed torch name "Spacer"
cast g2 = ${AMBUSH_G[1]} at 2.4 6.5 face E hidden armed torch name "Spacer"
cast g3 = ${AMBUSH_G[2]} at 2.4 6.5 face E hidden armed name "Spacer"
cast g4 = ${AMBUSH_G[3]} at 2.4 6.5 face E hidden armed name "Spacer"
cast radio = look "{'suit':14}" at 18.5 6.8 hidden voice radio name "Radio"
# the helm, the alarm: he stands behind your seat with his package
0     door 3 6 shut
      door 8 6 open
      door 14 6 open
      door 18 6 open
      man hold pkg
      man feel afraid .6
0.2   sfx alert vol .7
0.4   man look at 23.4 6.5 1.4 over .5
1     say man "They are not here for the ship." for 2.2
3     say man "Brace." for .8
3     man look at 22.75 6.5 1.2 over .3
# the hit: thrown aft through the cockpit door, the package skidding ahead of him, and down in the machinery bay, in your sight
4     man react stumble
      man walk to 19.4 6.5, 18.4 6.5, 17.5 6.55 back ease stumble over 1.5
      man drop pkg to 16.6 6.5 over 1.1
      sfx boom vol 1.4
5.6   man pose crouch+down over .6
      man feel afraid .9
      focus man pkg zoom .45 slow 1 near 24
6.2   sfx knock vol .8
7.2   say man "...the package." for 1.6
7.6   sfx knock vol 1
      breach 3 6 for 2.0 from W
9.0   sfx hatch vol 1
# they come up the walkway: one runs ahead for the package, two for him; they appear in the bay from the aft door
9.1   c1 show
      c1 walk to 4.0 6.5, 13.6 6.5, 14.5 6.5, 15.9 6.5 over 3.0 face E
9.3   c2 show
      c2 walk to 6.0 6.4, 13.4 6.6, 14.5 6.5, 15.7 6.3, 17.0 6.4 over 5.0 face W
10.9  c3 show
      c3 walk to 6.0 6.6, 13.4 6.5, 14.5 6.5, 15.7 6.3, 16.3 6.5 over 3.4 face W
12.2  c1 take pkg over .8
13.1  c1 walk to 15.5 5.75 over .8 face S
14.0  man knock to 18.3 6.5
14.3  focus c2 man c3 zoom .4 slow 1 near 24
      c2 carry man over 1.6
15.6  say radio "We have him. Leave the courier. She's dead weight." off for 3.2
16.2  c3 walk to 15.7 6.3, 14.5 6.5, 9.6 6.5 over 3.4 face W
16.7  c2 walk to 15.6 6.55, 14.5 6.5, 10.6 6.5 over 3.6 face W
17.6  c1 walk to 15.3 6.5, 14.5 6.5, 11.6 6.5 over 2.6 face W
19.6  c1 hide
      c2 hide
      c3 hide
20.6  door 3 6 shut over .4
      focus off
# four stay: through the lock again, spread out, and end on the guards' spots
21.8  door 3 6 open over .4
      sfx hatch vol 1
22.0  g1 show
      g1 walk to 3.6 6.5, 8.9 6.5, 16.2 6.5, 17.3 6.5 over 10 face W
23.0  g2 show
      g2 walk to 3.6 6.5, 8.9 6.5, 11.2 6.3 over 6.4 face E
24.0  g3 show
      g3 walk to 3.6 6.5, 5.6 6.5 over 2.6 face E
25.0  g4 show
      g4 walk to 2.6 6.5 over 0.8 face E
30    say g1 "Strip her. All of it." for 1.8
34    door 3 6 auto
      door 8 6 auto
      door 14 6 auto
      door 18 6 auto
`);
addLife("runner-launch", [{ scene: "ambush-aboard", event: "ambush-aboard" }]);
addLife("runner-boarded", [{ scene: "ambush-blast", event: "ambush-blast" }]);
