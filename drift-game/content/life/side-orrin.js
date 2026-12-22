// ===== Orrin's thirty, played out (content/quests/intro-side.js): what comes of each answer. Orrin at the bar (the loop is `drinker`,
// content/life/dry-cell.js): two cells for your legs, ten put down in front of him, or nothing. Dace by the parts shop (`dace`,
// content/life/well-talk.js): ten counted out, or five and gone for good. Every scene begins as his loop stands.
(() => {
  const orrin = `cast bd = look "{'belt':14,'suit':2,'dark':0,'acc':4,'skin':4,'hair':0,'style':'buzz','hand':'glass','coat':true}" at 6.75 5.5 face E pose perch+bar name "Orrin" voice mid`;
  // two for your legs: out of his coat, onto the bar, pushed along it with one finger
  addLifeScene(`
scene orrintwo "Two for your legs"
${orrin}
cast c = item cells2 at 6.85 5.45 0.5 hidden
0     bd feel drunk .6
0     bd pose perch
0     bd look at you over .4
0.2   say bd "Good. Two for your legs." for 2
1.0   bd touch L bd.chest flat over .5
1.8   bd release L over .15
1.95  c show
1.95  bd hold c cloak left
2.0   bd hold c offer left over .7
2.0   bd look at 7.06 5.5 0.52 over .5
2.8   bd put c at 7.07 5.45 0.516 over .9
3.6   bd lean right .5 over .6
4.1   bd push c to 7.04 5.64 0.516 left over .9
5.2   bd lean straight over .6
5.4   bd look at you over .6
5.6   say bd "Mine don't do ramps any more." for 2.2
5.9   gate take-c
5.91  c hide
6.2   bd touch L bd.kneeL flat over .5
6.2   bd look down over .5
6.85  bd release L over .25
7.1   bd touch L bd.kneeL flat over .25
7.35  bd look at you over .5
7.9   bd release L over .6
8.2   bd pose perch+bar
8.4   bd look free over .5
9.2   wait 0.1
`);
  // every cell Dace sent: he looks at them, pulls them in, and drinks to you
  addLifeScene(`
scene orrinten "Ten's ten"
${orrin}
cast a = item cells at 7.1 5.44 0.516 hidden
cast b = item cells at 7.1 5.6 0.516 hidden
0     bd feel drunk .6
0     bd pose perch
0     bd look at 7.1 5.52 0.52 over .5
0.9   gate give-a-b
0.91  a show
0.91  b show
2.4   bd look at you over .5
3.6   bd look at 7.1 5.52 0.52 over .5
4.0   say bd "Ten. ...Ten's ten." for 2
6.0   bd push a to 7.02 5.4 0.516 left over .8
7.6   bd hold a cloak left over .6
8.3   a hide
8.4   bd push b to 7.02 5.46 0.516 left over .9
10.0  bd hold b cloak left over .6
10.7  b hide
8.0   say bd "You could've kept it and I'd never know. Huh." for 3
10.9  bd pose perch+bar
11.0  bd look at you over .6
12.0  bd pose perch+drink
14.2  bd pose perch+bar
14.2  bd react nod
15.0  bd look free over .5
15.8  wait 0.1
`);
  // "broke": the cup turned round once, two pats on the bar where your hand would be
  addLifeScene(`
scene orrinbroke "Thanks for the walk"
${orrin}
0     bd feel drunk .6
0     bd look at you over .5
0.3   bd feel sad .7 over 1
0.4   say bd "Broke. Always broke when it's my turn." for 2.8
1.2   bd look at 7.08 5.66 0.52 over .8
2.8   bd lean right .25 over .7
3.3   bd touch R 7.08 5.62 0.54 flat over .4
3.8   bd touch R 7.15 5.68 0.54 flat over .3
4.2   bd touch R 7.11 5.76 0.54 flat over .3
4.6   bd touch R 7.05 5.69 0.54 flat over .3
5.0   bd touch R 7.08 5.62 0.54 flat over .3
5.6   bd release R over .4
5.6   bd pose perch
5.8   say bd "...Thanks for the walk." for 2
6.0   bd look at 7.06 5.62 0.52 over .4
6.2   bd touch L 7.05 5.66 0.53 flat over .4
6.75  bd touch L 7.05 5.66 0.62 flat over .2
7.0   bd touch L 7.05 5.66 0.53 flat over .18
7.3   bd touch L 7.05 5.66 0.62 flat over .2
7.55  bd touch L 7.05 5.66 0.53 flat over .18
8.3   bd release L over .6
8.4   bd lean straight over .7
9.0   bd pose perch+bar
8.6   bd look down over .7
9.6   bd feel drunk .6 over .8
9.6   bd look free over .6
10.4  wait 0.1
`);
  const dace = `cast dc = look "{'belt':14,'skin':13,'hair':13,'style':'long','suit':1,'dark':15,'acc':11,'coat':true,'collar':'high','beard':13,'bst':'stubble'}" at 21.3 10.2 face W pose cross name "Dace" voice low`;
  // ten, counted with his back half to you, held out without looking
  addLifeScene(`
scene daceten "Ten, counted out"
${dace}
cast a = item cells at 21.3 10.2 0.4 hidden
cast b = item cells at 21.3 10.2 0.4 hidden
0     dc feel wary .7
0     dc look at you over .3
0.1   dc pose idle
0.2   dc walk to 21.3 10.2 face N
0.2   say dc "Go. Before I change my mind." for 2.2
0.9   dc look down over .5
1.0   a show
1.0   dc hold a cloak left
1.05  dc hold a offer left over .7
1.9   dc touch R a top over .35
2.45  dc touch R dc.chest flat over .35
3.0   dc touch R a top over .35
3.55  dc release R over .3
3.9   b show
3.9   dc hold b cloak
3.95  dc hold b offer over .7
4.7   dc walk to 21.3 10.2 face W
4.8   dc look at 21.0 9.0 0.3 over .5
6.2   gate ten
6.21  a hide
6.21  b hide
7.6   dc release L over .5
7.6   dc release R over .5
8.0   dc look at 16.0 2.3 0.7 over .7
8.4   dc pose cross
9.6   wait 0.1
`);
  // five for never being found: pushed into your hand, collar up, up the stair to the lift and gone
  addLifeScene(`
scene dacefive "The plaza was empty"
${dace}
cast a = item cells at 21.3 10.2 0.4 hidden
0     dc feel afraid .6
0     dc look at you over .3
0.1   dc pose idle
0.3   say dc "Good. I'm gone." for 1.6
0.4   a show
0.4   dc hold a cloak
0.45  dc hold a offer over .6
1.4   gate take-a
1.41  a hide
1.8   dc release R over .4
2.0   say dc "The plaza was empty." for 1.8
2.3   dc touch both dc.collar flat over .6
3.4   dc release both over .5
4.0   dc walk to 21.3 9.2, 20.6 8.8, 19.4 8.7, 17.4 8.4, 16.6 9.7, 16.6 15.4 speed 1.35
8.6   dc glance at 16.0 2.3 0.7 for 1.4
>0    dc walk to 16.6 23.4, 16.0 25.4, 16.0 28.0 speed 1.35
>0.1  dc hide
>0.1  wait 0.1
`);
  const ev = id => ({ scene: id, event: id, story: true, acted: true });
  addLife("dry-cell", ["orrintwo", "orrinten", "orrinbroke"].map(ev));
  addLife("well", ["daceten", "dacefive"].map(ev));
})();
