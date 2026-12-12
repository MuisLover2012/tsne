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

// the opening, part three: inside your runner the hit lands, the lights die to red, the stranger is knocked cold; you
// hide in the gear closet and watch through its louvres as the Unchained cut in, carry him and the package off, search,
// and leave the ship sealed to drift. The end of the opening (the bar is opening1, the ambush in space opening2)
addScene(`
scene opening3 "Boarded"
level runner
grade cold .7
hide guards
cast you      = you at 15.2 3.5 face E pose sit name "Runner"
cast stranger = look "{'suit':0,'dark':15,'hood':15,'acc':15,'coat':true,'mask':'wrap','maskc':15,'belt':0,'skin':13,'glove':0}" at 11.9 3.5 face W name "Stranger"
cast pkg      = item package at 11.9 3.5
cast sp1 = look "{'suit':14,'dark':0,'acc':2,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':2,'glove':0,'collar':'high'}" at 2.6 3.4 face E armed hidden torch name "Spacer"
cast sp2 = look "{'suit':15,'dark':0,'acc':2,'belt':14,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':1,'glove':0}" at 2.0 3.3 face E armed hidden torch name "Spacer"
cast sp3 = look "{'suit':14,'dark':15,'acc':2,'mask':'breather','maskc':15,'goggles':0,'goggleGlow':2,'build':2,'glove':0,'collar':'high','hood':15}" at 2.0 4.2 face E armed hidden name "Spacer"
cast sp4 = look "{'suit':15,'dark':0,'acc':2,'belt':0,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':1,'glove':0,'collar':'high'}" at 2.2 4.6 face E armed hidden name "Spacer"
cast sp5 = look "{'suit':14,'dark':0,'acc':2,'belt':14,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':2,'glove':0}" at 2.6 4.0 face E armed hidden torch name "Spacer"
cast radio = look "{'suit':14}" at 12 4.4 hidden voice radio name "Radio"

0     fade in 1.4
0     bars on 0
0     door 13 3 open
0     stranger hold pkg
0     lamp 11.2 4.2 .7 radius 1.8 power .45 cold unseen
0     lamp 12.2 3.9 .4 radius 1.6 power .8 red unseen
0     lamp 12.0 4.7 .6 radius 1.4 power .6 red unseen
0     lamp 15.0 3.5 .9 radius 3 power .5 cold
0     cam at 10.3 4.15 h .5 look 13.4 3.4 push .03
0.6   cam shake .3 for .7
0.6   sfx knock vol 1.2
1.6   stranger face SW over .9
2.4   stranger face W over .7
2.8   say you "Brace!" for 1.1
4.0   hit 1.4 from W
      lights red over 1.8
      sparks 9.05 2.6 .62
      stranger knock toward E
      stranger drop pkg to 11.3 4.35 over .7
5.6   cam at 10.3 4.75 h .24 look 12.3 3.5
8.0   you pose idle
8.3   cam at 10.4 2.6 h .5 look you
8.4   you run to 13.6 3.5, 12.95 3.78, 12.3 4.0 speed 1.6
>     you face stranger over .3
>     you pose crouch
11.0  sfx knock vol 1.6
      cam shake .7 for 1
11.6  you face W over .5
12.1  cam at 7.6 3.0 h .45 look 3.4 3.6
12.3  breach 3 3 for 6.2
14.6  cam at 10.2 3.0 h .55 look 12.5 4.5
14.7  you pose idle
14.9  door closet open over .45
15.0  you run to 12.35 4.65, 12.78 5.0 speed 1.2
>     you face W over .45
>     door closet shut over .8
>     you hide
17.8  cam at 12.86 5.0 h .6 look 8.6 3.5 slats
18.5  sp1 show
      sp2 show
      sp3 show
      sp4 show
      sp5 show
      door 8 3 shut
18.9  sp1 walk to 4.4 3.35, 6.9 3.4 speed .9
19.0  cam at 7.6 3.0 h .45 look 3.4 3.6
19.2  sp5 walk to 3.6 3.6, 4.4 3.75, 5.3 4.2 speed .9
19.5  sp2 walk to 4.2 3.3, 6.2 3.1 speed .9
19.9  sp3 walk to 2.8 3.6, 4.0 3.6, 6.0 3.9 speed .9
20.4  sp4 walk to 2.9 3.7, 4.6 3.5 speed .9
23.8  cam at 12.86 5.0 h .6 look 10.86 3.0 slats
24.0  door 8 3 auto
      sp1 walk to 8.5 3.4, 10.6 3.35, 12.2 3.0 face S
24.6  sp2 walk to 8.5 3.5, 11.6 3.5 face W
25.0  sp3 walk to 8.5 3.6, 10.2 4.0, 12.2 4.15, 12.85 3.55 face W
25.4  sp4 walk to 8.5 3.5, 10.95 4.35 face pkg
26.4  sp5 walk to 6.2 3.75, 8.5 3.5, 9.4 3.12
29.6  sp1 pose crouch
31.4  sp1 pose idle
31.6  say sp1 "That's him. Lift." for 1.8
32.2  sp4 take pkg
32.9  cam at 10.9 2.25 h .78 look 12.0 3.7
33.0  sp2 carry stranger with sp3 over 1
34.1  sp2 walk to 10.4 3.5, 8.5 3.5, 5.5 3.5, 3.5 3.5, 2.0 3.5
36.4  cam at 12.86 5.0 h .6 look 9.8 3.5 slats
39.3  cam at 7.3 2.3 h .5 look 3.2 3.6
36.3  sp4 walk to 10.4 3.6, 8.5 3.5, 5.5 3.5, 3.5 3.5, 2.6 3.5
36.5  sp1 torch sweep
      sp1 walk to 13.6 3.5, 14.5 2.75 speed .5
36.9  sp5 torch sweep
39.6  sp5 walk to 9.5 3.5, 10.4 3.6, 11.7 4.6, 12.05 4.95 speed .6 face E
43.0  cam at 12.86 5.0 h .6 look 10.6 3.8 slats
44.4  cam at 11.25 3.75 h .5 look 12.6 5.0
44.6  sp2 hide
      sp3 hide
      stranger hide
45.4  sp5 torch on
      lamp 12.35 5.0 .5 radius .9 power .9 cold unseen
46.0  say radio "We have him. Pull back." off
>0.4  say sp5 "Nothing here." for 1.6
>0.2  say radio "Then seal it. Let it drift." off
>     sp4 hide
      pkg hide
>0.5  cam at 12.86 5.0 h .6 look 10 3.4 slats
      sp5 walk to 10.4 3.5, 8.5 3.5, 5.6 3.4 speed .8
+0.8  sp1 walk to 13.6 3.5, 8.5 3.5, 6.4 3.6 speed .8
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
