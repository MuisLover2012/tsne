// ===== the cutscenes themselves: one addScene per scene, in the script format of CUTSCENES.md =====
// Play one with playScene("name") or open index.html#cut=name. Check one without playing it:
//   node drift-game/tools/cutscene.js name        (timeline, warnings and a contact sheet in /tmp)
// The tool calls cutTimeline, cutCheck and cutSeek (18m) in the page; smoke plays this scene through.

// the demo: you come into the market, and Pell hands you a sealed parcel to carry to the Loading Bay
addScene(`
scene parcel "A parcel for the courier"
cast you  = you  at 7.9 20.5 face W name "Courier"
cast pell = pell at 1.95 25.6 face E pose sit
cast dace = dace at 5.6 19.6 face S
cast quay = quay at stall
mark inside 5.3 21.3
mark meet   3.8 23.6
mark out    8.6 20.5
hide guards
ambience market

0     fade in 1.5
0     bars on 0
0     title "Drift" "a parcel for the courier" for 3.4
0     cam at 3.6 23.4 h .68 look you
0.4   you walk to inside, meet speed 1.1
3.6   cam medium dace left over 1
3.7   dace face you over .5
4.4   say dace "Courier. Pell's been waiting since second shift."
>0.1  cam two you pell over 1.2
      dace pose cross
      pell walk to you
>     say pell "You're the one who runs to the Loading Bay?"
>0.1  cam over pell you
      say you "If the fare's right."
>0.2  cam close pell
      pell pose parcel
      say pell "Then take this. It's sealed. Nobody opens it, not even you."
>     cam over you pell dist .8 over .6
      say pell "Not the Unvoted. Not the Council's runners. Nobody."
>0.2  cam close you left push .05
      say you "Sealed costs extra."
>     cam over you pell dist .8
      you pose give
      pell pose shrug for 1.6
      say pell "It's paid. Twice."
>0.1  cam two pell you left zoom 1.4
      you pose parcel
      pell pose idle
+1    dace face E over .6
+0.4  cam medium dace over 1
+0.6  dace pose point for 2.6
      say dace "Back way's clear. Go, before the roll call."
>     cam over pell you left dist 1 over 1.5
      you walk to inside, 7.5 20.5, out speed 1
+0.8  pell pose wave for 2.4
+1.2  fade out 1.6
>     end
`);

// a ship going by: a courier's runner sweeps past the station's hull while a hauler crawls along far off
addScene(`
scene flyby "A ship going by"
place space
cast hauler = ship hauler at 40 125 -60 face E
cast runner = ship runner at 95 10 14 face W
mark eye 23 40 40

0     fade in 2
0     bars on 0
0     hauler fly to 130 105 -70 over 20
0     cam at eye look runner
0     runner fly to 32 50 4, -25 92 -14, -70 130 -40 speed 11
5.6   cam follow runner over 1.4
9.6   cam at eye look runner zoom 1.6 over 1.5
13.5  fade out 1.8
>     end
`);

// the opening, scene 1: a small, smoky club on the runners' deck, a band playing under the lamps on its low stage; a
// runner slumped at the bar takes a hooded stranger's package for the Concord
addScene(`
scene opening1 "Drift: the club on the runners' deck"
level runners-deck
grade cold .4
grade warm .75
then opening2
hide guards
ambience club
music smoky at 11.8 6.1
cast you  = you at 5 3.62 face N pose perch+slump name "Runner"
cast hood = look "{'suit':15,'dark':0,'cowl':15,'acc':15,'coat':true,'mask':'wrap','maskc':15,'belt':0,'skin':13,'glove':0,'clasp':4}" at 0.4 6.5 face E hidden name "Stranger" voice muffled
cast pkg  = prop package at 0.4 6.5 0.4 hidden
mark stand 4.45 3.7
mark spot 4.876 3.487
mark deal 4.62 3.74
# behind the bar
cast keep = look "{'suit':9,'dark':15,'acc':13,'skin':3,'hair':0,'style':'buzz','belt':14,'hand':'rag'}" at 6.35 2.62 face S name "Barkeep"
# the band, up on the stage under the lamps
cast keyp = look "{'suit':1,'dark':0,'acc':4,'skin':3,'hair':0,'style':'bald','collar':'high'}" at 12.3 4.8 face 190 pose sit up .125
cast horn = look "{'suit':15,'dark':0,'acc':2,'skin':12,'hair':0,'style':'buzz','hand':'horn','coat':true}" at 11.5 6.15 face W up .125
cast bassp = look "{'suit':0,'dark':15,'acc':3,'skin':4,'hair':15,'style':'long'}" at 12.35 7.3 face W up .125
cast drum = look "{'suit':14,'dark':0,'acc':13,'skin':4,'hair':0,'style':'ponytail','hand':'brushes'}" at 12.75 6.3 face W pose sit up .125
# the room: at the bar, at the tables, in the booths, by the stage
cast p1   = look "{'suit':14,'dark':0,'acc':3,'skin':12,'hair':15,'style':'long','coat':true,'hand':'glass'}" at 8.5 3.62 face N pose perch+bar
cast p2   = look "{'suit':7,'dark':15,'acc':13,'skin':4,'hair':0,'style':'bald','collar':'high'}" at 9.45 3.62 face NW pose perch+bar
cast smk  = look "{'suit':2,'dark':0,'acc':13,'skin':12,'hair':0,'style':'bun','hand':'cig'}" at 7.5 5.5 face W pose sit
cast p3   = look "{'suit':15,'dark':14,'acc':2,'skin':13,'hair':14,'style':'buzz','hood':14,'hand':'glass'}" at 3.75 5.65 face E pose sit
cast p4   = look "{'suit':8,'dark':0,'acc':14,'skin':3,'hair':0,'style':'crest','strap':0}" at 9.45 5.8 face W pose sit+table
cast b1   = look "{'suit':3,'dark':0,'acc':15,'skin':4,'hair':0,'style':'long','hand':'cig'}" at 3.45 8.45 face N pose sit
cast b2   = look "{'suit':14,'dark':15,'acc':1,'skin':12,'hair':15,'style':'buzz'}" at 3.95 8.45 face N pose sit+table
cast b3   = look "{'suit':0,'dark':14,'acc':7,'skin':13,'hair':0,'style':'bald','coat':true,'hand':'glass'}" at 8.5 8.45 face N pose sit
cast lean = look "{'suit':15,'dark':0,'acc':3,'skin':4,'hair':0,'style':'buzz','coat':true,'collar':'high'}" at 10.35 7.55 face NE pose cross

# everyone's life, from the start: the band playing, heads going with it, glasses and cigarettes
0     keyp loop sit+keysA sit+keysB sit+keysA sit+keysA every .55 bob .015
0     horn loop hornA hornB hornA hornB every .44 bob .045
0     bassp loop bassA bassB every .55 bob .02
0     drum loop sit+drumA sit+drumB every .275 bob .02
0     keep loop polishA polishB every .5
0     p1 loop perch+bar perch+bar perch+drink perch+bar every 1.9
0     p2 loop perch+bar perch+bar every 1.1 bob .02
0     smk loop sit+rest sit+lips sit+rest sit+rest sit+rest every 1.6
0     p3 loop sit+table sit+lips sit+table sit+table every 2.3
0     p4 loop sit+table sit+table every .55 bob .03
0     b1 loop sit+rest sit+rest sit+lips sit+rest every 1.4
0     b2 loop sit+table sit+table every 1.1 bob .02
0     b3 loop sit+table sit+lips sit+table sit+table sit+table every 2
0     lean loop cross cross every .55 bob .025
0     lamp 4.75 4.3 0.95 radius 1.5 power .45 unseen keep
0     lamp 6.3 2.95 0.95 radius 1.3 power .35 unseen keep
0     smoke smk
0     smoke b1
0     smoke 11.5 6.1 1.05 haze
0     smoke 6.6 5.4 1.1 haze
0     smoke 6 3.4 1.1 haze
0     smoke 3.8 8.1 0.95 haze

0     fade in 3
0     bars on 0
0     cam at 3.6 6.8 h .5 look 10 2.6 .7 push .04
0.5   title "Drift" for 4.4
# the band under the lamps
4.8   cam at 8.3 7.2 h .45 look 11.5 5.6 .6 push .05

# panel 1: over the slumped runner, out at the fleet and the Concord
8.4   cam at 5.25 4.4 h .78 look 5.51 1.4 .9 push .03
# smoke curling up off a cigarette at a table, the band beyond
12.8  cam at 6.55 4.7 h .55 look 7.5 5.6 .48 zoom 1.25 push .03

# panel 2: bored at the bar; the stranger comes in past the tables
16    cam at 5.5 2.68 h .74 look 4.7 4.6 .5 zoom 1.2 push .03
16.6  you pose perch+bar
18.2  you pose perch+slump
# through the door and past the tables
19.3  cam at 4.9 7.5 h .5 look hood zoom 1.1
16.5  hood show
16.5  pkg with hood
16.5  pkg show
16.5  hood walk to 2.3 6.5, 3.3 4.6, stand speed .8 hold package
22.6  you face stand over .9
23.3  hood face you over .5

# over the runner's shoulder onto the hood
22.7  cam at 5.3 4.25 h .84 look hood zoom 1.5
23.5  say hood "You're a runner, yeah?" for 2.6
26.3  cam over hood you dist .7
26.8  you nod

# the package on the bar
28.5  hood face N over .5
28.5  cam at 5.15 4.5 h .74 look 4.68 3.42 .5 zoom 1.05
28.8  hood pose reachLow
29.6  pkg down
29.7  hood pose nudge
29.8  pkg slide to 4.876 3.487 .468 over 1
29.7  say hood "I need to get this to the Concord..." for 3.6
31.1  hood pose idle
30.9  hood face you over .5
31.2  cam at 4.95 4.35 h .72 look hood zoom 1.4
# panel 3: the runner doesn't know what to make of it
33.9  cam at 4.5 3.98 h .62 look you zoom 1.3
34.4  you tilt for 2.2
37.1  cam at 5.2 4.1 h .76 look hood zoom 1.5
37.3  say hood "I'll pay 1000 cells..." for 2.8
40.4  cam over hood you dist .7
# panel 5: the deal
42.1  hood walk to deal speed .5 face you
42.5  cam at 5.5 4.1 h .66 look 4.8 3.62 .5
42.9  you pose perch+deal
43    hood pose deal
45.5  you pose perch
45.5  hood pose idle
# the runner takes it up
46.1  you face spot over .6
46.5  cam at 5.55 3.98 h .7 look 4.9 3.5 .5 zoom 1.2
46.9  you pose perch+reachBar
47.6  pkg with you
47.7  you pose perch+hug
47.9  you face hood over 1
# the club goes on playing round them
48.9  cam at 12.15 6.25 h .86 look 5 3.1 .45 push .05
49.5  hood face spot over .6
52.6  fade out 3.4
>     end
`);

// the opening, part two (sem's storyboard panels 6 to 8): the runner leaves the runners' deck and runs for the
// Concord through the fleet; two Unchained raiders dive on it, their big ship slides out of the dark across the way,
// and the runner's drives and guns are shot out. It drifts dead under the big ship. Then the boarding (opening3)
addScene(`
scene opening2 "The run to the Concord"
place space
grade cold .7
fleet seed 3
concord at 6500 300 650 radius 520
then opening3
cast deck    = ship deckship at 0 0 0 face E
cast runner  = ship runner at -24 0 -4.8 face E
cast hulkA   = ship hulkA at 300 22 74 face 8
cast hulkB   = ship hulkB at 440 -70 36 face 352
cast hulkC   = ship hulkC at 170 95 6 face 4
cast raider  = ship raider at 390 -135 168 face W name "Raider" voice radio hidden
cast raider2 = ship raider2 at 398 -141 174 face W hidden
cast big     = ship spacer at 750 330 94 face N
mark pend 726 30 80

# out of the dock mouth, then the calm: the fleet's lights sliding past, the Concord ahead
0     fade in 2.5
0     bars on 0
0     cam at 30 -24 1 look runner zoom 1.25
1     runner fly to -2 0 -3.6, 40 1.8 4 over 5.4 ease in
6.2   cam follow runner dist 13 up 1.6
6.4   runner fly to 300 13.8 30, 440 20.2 44, 520 28 50, 600 22 60 speed 24
11.5  cam orbit runner radius 20 from N turn 4 up 1.5
17    cam at 335 8 24 look runner zoom 1.15
# two raiders dive out of the dark (panel 8)
20.2  raider show
      raider2 show
20.3  raider fly to 451 19 45 over 4.2
20.5  raider2 fly to 447 27 49 over 4.2
22.4  cam at 449 -26 77 look raider zoom 1.2
24.5  raider fly to 654 19 71 over 8.5
24.6  raider2 fly to 652 35 66 over 8.4
      cam follow runner dist -10 up 1.6 zoom 1.05
25    raider fire at runner for 1.4 miss
25.4  say raider "Kill her drives. Leave the hull whole." for 2.8
26.5  big fly to 750 32 94 over 8 ease out
26.6  raider2 fire at runner for 1.2 miss
# the big ship slides out of the dark across the way (panel 7)
29.8  cam at 700 -24 124 look big
29.9  runner fly to 700 28 72, 720 29 73 over 10 ease out
31.2  cam at 712 -14 116 look big zoom 1.15 over 1.2 ease out
31.5  big fire at runner for 3 rate 6 flak
# the hit (panel 6): looking up at its nose, flak bursting all round, drives and guns shot out
32.4  cam follow runner dist -13 up -3.5
      raider fire at runner part engine for 1.2 rate 6
33.2  raider fly to 700 -10 95, 740 0 105, 760 50 95 over 10
33.4  runner blast part engineL off
      cam shake .8 for .5
      raider2 fly to 700 70 70, 740 60 60, 770 10 80 over 10
33.6  raider2 fire at runner part gun for 1 rate 6
33.9  runner blast part engineR off size 1.2
      cam shake 1 for .6
34.4  runner blast part gunL size .7
34.7  runner blast part gunR size .7
      cam shake .6 for .4
34.9  runner dead over 1.4 tumble 9
# dead in the water, the big ship over it, the Concord beyond
36.4  cam at 702 2 63 look pend zoom 1.05
38    cam at 706 6 64 look pend zoom 1.15 over 6
42.5  fade out 2
>     end
`);

// the opening, part three: inside your runner the hit lands, the lights die to red, the stranger is knocked cold; you
// hide in the gear closet and watch through its louvres as the Unchained cut in, carry him and the package off, search,
// and leave the ship sealed to drift. The end of the opening (the bar is opening1, the ambush in space opening2)
addScene(`
scene opening3 "Boarded"
level runner
grade cold .7
hide guards
cast you      = you at 26.3 6.5 face E pose sit name "Runner"
cast stranger = look "{'suit':0,'dark':15,'hood':15,'acc':15,'coat':true,'mask':'wrap','maskc':15,'belt':0,'skin':13,'glove':0}" at 15.29 6.5 face W name "Stranger"
cast pkg      = item package at 15.29 6.5
cast sp1 = look "{'suit':14,'dark':0,'acc':2,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':2,'glove':0,'collar':'high'}" at 2.7 6.4 face E armed hidden torch name "Spacer"
cast sp2 = look "{'suit':15,'dark':0,'acc':2,'belt':14,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':1,'glove':0}" at 2.25 6.3 face E armed hidden torch name "Spacer"
cast sp3 = look "{'suit':14,'dark':15,'acc':2,'mask':'breather','maskc':15,'goggles':0,'goggleGlow':2,'build':2,'glove':0,'collar':'high','hood':15}" at 2.25 7.2 face E armed hidden name "Spacer"
cast sp4 = look "{'suit':15,'dark':0,'acc':2,'belt':0,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':1,'glove':0,'collar':'high'}" at 2.5 7.6 face E armed hidden name "Spacer"
cast sp5 = look "{'suit':14,'dark':0,'acc':2,'belt':14,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':2,'glove':0}" at 2.6 7 face E armed hidden torch name "Spacer"
cast radio = look "{'suit':14}" at 15.46 7.97 hidden voice radio name "Radio"

0     fade in 1.4
0     bars on 0
0     door 17 6 open
0     door 22 6 open
0     stranger hold pkg
0     lamp 14.11 7.64 .7 radius 1.8 power .45 cold unseen
0     lamp 15.8 7.15 .4 radius 1.6 power .8 red unseen
0     lamp 15.46 8.46 .6 radius 1.4 power .6 red unseen
0     lamp 25.76 6.5 .9 radius 3 power .5 cold
0     cam at 12.6 6.6 h .5 look 20.8 6.5 push .03
0.6   cam shake .3 for .7
0.6   sfx knock vol 1.2
1.6   stranger face SW over .9
2.4   stranger face W over .7
2.8   say you "Brace!" for 1.1
4.0   hit 1.4 from W
      lights red over 1.8
      sparks 10.48 5.03 .62
      stranger knock toward E
      stranger drop pkg to 14.6 7.6 over .7
5.6   cam at 12.59 8.54 h .24 look 15.97 6.5
8.0   you pose idle
8.3   cam at 12.76 5.03 h .5 look you
8.4   you run to 22.4 6.5, 17.5 6.5, 15.97 7.0 speed 1.6
>     you face stranger over .3
>     you pose crouch
11.0  sfx knock vol 1.6
      cam shake .7 for 1
11.6  you face W over .5
12.1  cam at 9.06 6.35 h .45 look 4.22 6.53
12.3  breach 3 6 for 6.2
14.6  cam at 12.42 5.69 h .55 look 16.32 8.13
14.7  you pose idle
14.9  door closet open over .45
15.0  you run to 16.05 8.37, 16.8 7.8 speed 1.2
>     you face W over .45
>     door closet shut over .8
>     you hide
17.8  cam at 16.88 7.8 h .6 look 10.04 6.5 slats
18.5  sp1 show
      sp2 show
      sp3 show
      sp4 show
      sp5 show
      door 9 6 shut
18.9  sp1 walk to 5.43 6.5, 8.4 6.5 speed .9
19.0  cam at 9.06 6.35 h .45 look 4.22 6.53
19.2  sp5 walk to 3.5 6.5, 4.51 6.5, 7.6 6.5 speed .9
19.5  sp2 walk to 5.2 6.5, 6.8 6.5 speed .9
19.9  sp3 walk to 3.5 6.5, 4.97 6.5, 6.0 6.5 speed .9
20.4  sp4 walk to 2.5 6.5, 3.5 6.5, 5.0 6.5 speed .9
23.8  cam at 16.88 7.8 h .6 look 13.54 5.69 slats
24.0  door 9 6 auto
      sp1 walk to 9.95 6.47, 13.1 6.26, 15.8 5.69 speed 1.3 face S
24.6  sp2 walk to 9.95 6.5, 14.79 6.5 speed 1.3 face W
25.0  sp3 walk to 9.95 6.5, 12.4 6.5, 15.5 6.9, 16.3 6.4 speed 1.4 face W
25.4  sp4 walk to 9.95 6.5, 13.9 6.6, 14.3 7.15 speed 1.3 face pkg
24.3  sp5 walk to 9.95 6.5, 11.07 5.88 speed 1.4
29.6  sp1 pose crouch
31.4  sp1 pose idle
31.6  say sp1 "That's him. Lift." for 1.8
32.2  sp4 take pkg
32.9  cam at 13.6 4.46 h .78 look 15.46 6.83
33.0  sp2 carry stranger with sp3 over 1
34.1  sp2 walk to 12.76 6.5, 9.95 6.5, 6.69 6.5, 4.4 6.5, 2.25 6.5
36.4  cam at 16.88 7.8 h .6 look 11.75 6.5 slats
39.3  cam at 8.73 6.14 h .5 look 3.86 6.53
37.4  sp4 walk to 13.9 6.5, 9.95 6.5, 6.69 6.5, 4.4 6.5, 3 6.5
36.5  sp1 torch sweep
      sp1 walk to 17.5 6.5, 22.4 6.5, 24.4 5.3 speed .5
36.9  sp5 torch sweep
41.2  sp5 walk to 11.6 5.6, 14.5 5.8, 15.8 7.3, 16.1 7.8 speed 1.1 face E
43.0  cam at 16.88 7.8 h .6 look 13.1 6.99 slats
44.4  cam at 14.19 6.91 h .5 look 16.62 7.8
44.6  sp2 hide
      sp3 hide
      stranger hide
45.4  sp5 torch on
      lamp 16.3 7.8 .5 radius .9 power .9 cold unseen
46.0  say radio "We have him. Pull back." off
>0.4  say sp5 "Nothing here." for 1.6
>0.2  say radio "Then seal it. Let it drift." off
>     sp4 hide
      pkg hide
>0.5  cam at 16.88 7.8 h .6 look 12.09 6.34 slats
      sp5 walk to 15 6.5, 9.95 6.5, 6.8 6.47 speed .8
+0.8  sp1 walk to 22.4 6.5, 9.95 6.5, 7.71 6.53 speed .8
+3.0  sfx hatch vol 1.4
+1.1  cam shake .45 for 1.4
      sfx knock vol 1.4
+1.3  sfx breath vol 1
+1.4  fade out 2.4
      sp5 hide
      sp1 hide
>0.2  title "Drift" "to be continued" for 3.4
>     end
`);
