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
