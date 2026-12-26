#!/usr/bin/env python3
"""Turns the public-domain (CC0) instrument recordings into the small web samples the music maker plays.

Usage: python3 -I build_samples.py SRC_DIR OUT_DIR [instrument ids...]
SRC_DIR holds the source repos (fetched here when missing). OUT_DIR gets a folder of MP3s per
instrument plus web/: one joined MP3 per instrument, and samples.json with every sample's measured pitch and place in it.
Needs git, ffmpeg, numpy, scipy, soundfile.
"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
from math import gcd

VCSL, VSCO = "sgossner/VCSL", "sgossner/VSCO-2-CE"
KARO = "sfzinstruments/karoryfer."
NOTE = r"(?P<n>[A-Ga-g][#b]?-?\d)"
SR = 44100
Z = "Chordophones/Zithers/"
SI = "Idiophones/Struck Idiophones/"
SM = "Membranophones/Struck Membranophones/"

# id: name, family, repo, folder, file pattern, layers (soft to loud), smallest step between kept notes, seconds kept,
#     lo-hi = the range the instrument is used in, plus flags: st (stereo), sus (bowed or blown: can be re-struck to hold)
P = {
 "grand": dict(name="Grand piano", fam="Keys", repo=VCSL, dir=Z+"Grand Piano, Steinway B/Sus", pat="JHPiano_Sus_Close_"+NOTE+"_{L}_rr1", layers=["vl2","vl3","vl4"], step=3, sec=9, lo=26, hi=100, st=1),
 "upright": dict(name="Old upright piano", fam="Keys", repo=VCSL, dir=Z+"Upright Piano, Knight/Sustains", pat="Player_{L}_rr1_"+NOTE, layers=["vl1","vl2"], step=3, sec=8, lo=28, hi=96, st=1),
 "parlour": dict(name="Parlour piano", fam="Keys", repo=VCSL, dir=Z+"Upright Piano, Yamaha/Sustains", pat="Upright1_Sus_"+NOTE+"_{L}_rr1", layers=["vl1","vl2","vl3"], step=3, sec=7, lo=28, hi=96, st=1),
 "harpsichord": dict(name="Harpsichord", fam="Keys", repo=VCSL, dir=Z+"Harpsichord, French/Sustains", pat="Harpsi2_Normal_"+NOTE+"_rr1_Main", layers=[""], step=3, sec=6, lo=34, hi=86),
 "organ": dict(name="Pipe organ", fam="Keys", repo=VCSL, dir="Aerophones/Edge-blown Aerophones/Pipe Organ/Quiet", pat="NT5_Man3Quiet_"+NOTE+"_rr1", layers=[""], step=3, sec=7, lo=36, hi=88, st=1, sus=1),
 "nylon": dict(name="Classical guitar", fam="Guitars", repo="freepats/spanish-classical-guitar", dir="samples", pat=NOTE, layers=[""], step=1, sec=6, lo=40, hi=83),
 "steel": dict(name="Archtop guitar, by mic", fam="Guitars", repo=KARO+"shinyguitar", dir="Samples/acoustic", pat=NOTE+"_{L}_{R}_1", layers=["vl1","vl2","vl3"], rr=2, step=3, sec=6, lo=40, hi=84),
 "clean": dict(name="Hollow-body electric", fam="Guitars", repo=KARO+"black-and-green-guitars", dir="Samples/green/ord", pat="twang_"+NOTE+"_{L}_{R}", layers=["p","mf","f"], rr=2, step=3, sec=6, lo=40, hi=84),
 "emily": dict(name="Rock electric guitar", fam="Guitars", repo=KARO+"emilyguitar", dir="notes", pat=NOTE+"_{L}_{R}", layers=["p","mp","f"], rr=3, step=3, sec=7, lo=35, hi=84),
 "estac": dict(name="Electric guitar, short notes", fam="Guitars", repo=KARO+"black-and-green-guitars", dir="Samples/green/stac", pat="staccato_"+NOTE+"_{R}", layers=[""], rr=4, step=2, sec=1.5, lo=35, hi=80),
 "strumstick": dict(name="Strumstick", fam="Guitars", repo=VCSL, dir="Chordophones/Composite Chordophones/Strumstick/Finger", pat=r"Strumstick_Finger_Str\d_Main_"+NOTE+"_{L}_rr1", layers=["vl1","vl2","vl3"], step=2, sec=4, lo=43, hi=79),
 "ubass": dict(name="Upright bass, plucked", fam="Basses", repo=KARO+"meatbass", dir="Samples/pizz", pat=NOTE+"_{L}_{R}", layers=["vl1","vl2","vl3"], rr=2, step=3, sec=4, lo=28, hi=60),
 "ebass": dict(name="Electric bass", fam="Basses", repo=KARO+"black-and-blue-basses", dir="Samples/darkblack/reg", pat="darkblack_"+NOTE+"_{L}_{R}", layers=["p","mf","f"], rr=1, step=3, sec=5, lo=28, hi=60),
 "growl": dict(name="Growling bass", fam="Basses", repo=KARO+"growlybass", dir="sustain", pat=NOTE+"_{L}_{R}", layers=["p","f","ff"], rr=2, step=3, sec=5, lo=25, hi=60),
 "cello": dict(name="Cello section", fam="Strings", repo=VSCO, dir="Strings/Cello Section/susvib", pat="susvib_"+NOTE+"_{L}_1", layers=["v1","v3"], step=3, sec=7, lo=36, hi=72, st=1, sus=1),
 "viola": dict(name="Viola section", fam="Strings", repo=VSCO, dir="Strings/Viola Section/susvib", pat="ViolaEns_susvib_"+NOTE+"_{L}_1", layers=["v1","v2"], step=3, sec=7, lo=48, hi=81, st=1, sus=1),
 "violins": dict(name="Violin section", fam="Strings", repo=VSCO, dir="Strings/Violin Section/susVib", pat="VlnEns_susVib_"+NOTE+"_{L}", layers=["v1","v2"], step=3, sec=7, lo=55, hi=93, st=1, sus=1),
 "violin": dict(name="Solo violin", fam="Strings", repo=VSCO, dir="Strings/Solo Violin/Arco Vib", pat="LLVln_ArcoVib_"+NOTE+"_{L}", layers=["p","f"], step=3, sec=6, lo=55, hi=93, sus=1),
 "dbass": dict(name="Double bass, bowed", fam="Strings", repo=VSCO, dir="Strings/Solo Contrabass/SusVib", pat="BKCtbss_SusVib_"+NOTE+"_{L}_rr1", layers=["v1","v3"], step=3, sec=7, lo=28, hi=55, sus=1),
 "pizz": dict(name="Plucked strings", fam="Strings", repo=VSCO, dir="Strings/Violin Section/Pizz", pat="VlnEns_Pizz_"+NOTE+"_{L}_{R}", layers=["v1","v2"], rr=2, step=3, sec=2, lo=55, hi=88, st=1),
 "pizzlow": dict(name="Plucked cellos", fam="Strings", repo=VSCO, dir="Strings/Cello Section/pizzT", pat="pizzT_"+NOTE+"_{L}_{R}", layers=["v1","v2"], rr=2, step=3, sec=2.5, lo=36, hi=69, st=1),
 "spic": dict(name="Short bowed strings", fam="Strings", repo=VSCO, dir="Strings/Cello Section/spic", pat="spic_"+NOTE+"_{L}_{R}", layers=["v1","v2"], rr=2, step=3, sec=1.6, lo=36, hi=69, st=1),
 "trem": dict(name="Shivering strings", fam="Strings", repo=VSCO, dir="Strings/Violin Section/Trem", pat="VlnEns_Trem_"+NOTE+"_{L}", layers=["v1","v2"], step=3, sec=6, lo=55, hi=88, st=1, sus=1),
 "harp": dict(name="Concert harp", fam="Plucked", repo=VCSL, dir="Chordophones/Composite Chordophones/Concert Harp", pat="KSHarp_"+NOTE+"_{L}1", layers=["mf","f"], step=3, sec=6, lo=31, hi=96, st=1),
 "folkharp": dict(name="Folk harp", fam="Plucked", repo=VCSL, dir="Chordophones/Composite Chordophones/Folk Harp", pat="EWHarp_Normal_"+NOTE+"_{L}_RR1", layers=["v2","v3"], step=3, sec=5, lo=40, hi=91, st=1),
 "dantranh": dict(name="Steel-string zither", fam="Plucked", repo=VCSL, dir=Z+"Dan Tranh/Normal", pat=NOTE+"_{L}_1", layers=["mf","ff"], step=2, sec=5, lo=43, hi=86),
 "kalimba": dict(name="Thumb piano", tune="peak", fam="Plucked", repo=VCSL, dir="Idiophones/Plucked Idiophones/Kalimba, Tanzania", pat="MBira3_pluck_Main_"+NOTE+r"_k\d+_50_100_rr2", layers=[""], step=2, sec=3, lo=48, hi=88),
 "flute": dict(name="Flute", fam="Wind", repo=VSCO, dir="Woodwinds/Flute/susvib", pat="LDFlute_susvib_"+NOTE+"_v1_1", layers=[""], step=2, sec=6, lo=60, hi=93, sus=1),
 "clarinet": dict(name="Clarinet", fam="Wind", repo=VSCO, dir="Woodwinds/Clarinet/susLong", pat="DCClar_susLong_"+NOTE+"_{L}_rr1_sum", layers=["v1","v3"], step=3, sec=6, lo=50, hi=86, sus=1),
 "oboe": dict(name="Oboe", fam="Wind", repo=VSCO, dir="Woodwinds/Oboe/Vib", pat="Oboe_Vib_"+NOTE+"_{L}_Main", layers=["v1","v3"], step=3, sec=6, lo=58, hi=88, sus=1),
 "sax": dict(name="Tenor saxophone", fam="Wind", repo=VCSL, dir="Aerophones/Reed Aerophones/Tenor Saxophone/Vibrato", pat="BrettTenor_Vib_Main_"+NOTE+r"_var\d", layers=[""], step=2, sec=6, lo=46, hi=74, sus=1),
 "harmonica": dict(name="Harmonica", fam="Wind", repo=VCSL, dir="Aerophones/Free Aerophones/Harmonica-Hohner-Special20-C/Sustains/Vib", pat="Hohner-Special20_Vib_"+NOTE, layers=[""], step=2, sec=5, lo=60, hi=93, sus=1),
 "recorder": dict(name="Wooden recorder", fam="Wind", repo=VCSL, dir="Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib", pat="TenRecorder_SusVib_"+NOTE+"_rr1_Main", layers=[""], step=2, sec=5, lo=60, hi=86, sus=1),
 "horn": dict(name="French horn", fam="Brass", repo=VSCO, dir="Brass/F Horn/sus", pat="MOHorn_sus_"+NOTE+"_{L}_1", layers=["v1","v2"], step=3, sec=6, lo=41, hi=74, sus=1),
 "mutetrumpet": dict(name="Muted trumpet", fam="Brass", repo=VSCO, dir="Brass/Trumpet/harmonM-sus", pat="Sum_SHTrumpet_harmonM-sus_"+NOTE+"_{L}_rr1", layers=["v1","v3"], step=3, sec=5, lo=55, hi=82, sus=1),
 "trumpet": dict(name="Trumpet", fam="Brass", repo=VSCO, dir="Brass/Trumpet/susvib", pat="Sum_SHTrumpet_susvib_"+NOTE+"_{L}_rr1", layers=["v1","v2"], step=3, sec=5, lo=55, hi=82, sus=1),
 "trombone": dict(name="Trombone", fam="Brass", repo=VSCO, dir="Brass/Tenor Trombone/sus", pat="tenortbn_sus_"+NOTE+"_{L}_1", layers=["v1","v3"], step=3, sec=5, lo=36, hi=67, sus=1),
 "vibes": dict(name="Vibraphone", tune="peak", fam="Bells and bars", repo=VCSL, dir=SI+"Vibraphone/Soft Mallets", pat="Vibes_soft_"+NOTE+r"_{L}_rr\d_Main", layers=["v1","v2"], step=2, sec=7, lo=53, hi=89, st=1),
 "marimba": dict(name="Marimba", tune="peak", fam="Bells and bars", repo=VCSL, dir=SI+"Marimba", pat="Marimba_hit_Outrigger_"+NOTE+"_{L}_01", layers=["soft","med","loud"], step=3, sec=2.5, lo=45, hi=91, st=1),
 "glock": dict(name="Glockenspiel", tune="peak", fam="Bells and bars", repo=VCSL, dir=SI+"Glockenspiel", pat="glock_{L}_"+NOTE+"_01", layers=["soft","loud"], step=3, sec=5, lo=79, hi=106, st=1),
 "chimes": dict(name="Tubular bells", tune="name", fam="Bells and bars", repo=VCSL, dir=SI+"Tubular Bells 1", pat="chimes_"+NOTE+r"_{L}_rr\d", layers=["(?:p|pp)","(?:f|ff)"], step=2, sec=8, lo=58, hi=79, st=1),
 "glasses": dict(name="Wine glasses", tune="peak", fam="Bells and bars", repo=VCSL, dir="Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow", pat=r"glass\d_"+NOTE+r"_Slow_\d_Main", layers=[""], step=1, sec=8, lo=70, hi=93, st=1, sus=1),
 "bowedvibes": dict(name="Bowed vibraphone", tune="peak", fam="Bells and bars", repo=VCSL, dir=SI+"Vibraphone/Bowed", pat="Vibes_bowed_"+NOTE+"_rr1_Main", layers=[""], step=1, sec=8, lo=53, hi=89, st=1, sus=1),
}

VD, SW, RU = "sfzinstruments/virtuosity_drums", KARO+"swirly-drums", KARO+"big-rusty-drums"
# drum kits: piece -> (repo, file pattern from the repo root, layer names soft to loud, takes per layer, seconds)
D = {
 "kit": dict(name="Jazz drum kit", pieces={
  "kick": (VD, r"Samples/mid/kick/mid_kick_snoff_{L}_{R}", ["vl1","vl2","vl3","vl4"], 2, 1.2),
  "snare": (VD, r"Samples/mid/snare/mid_snare_center_{L}", ["vl6","vl14","vl22","vl30"], 1, 1.2),
  "rim": (VD, r"Samples/mid/snare/mid_snare_crossstick_{L}", ["vl4","vl8","vl9","vl13"], 1, .8),
  "hat": (VD, r"Samples/mid/hh/mid_hh_closed_{L}_{R}", ["vl1","vl2","vl3","vl4"], 3, .7),
  "hatfoot": (VD, r"Samples/mid/hh/mid_hh_pedal_{L}_{R}", ["vl1","vl2","vl3"], 2, .7),
  "hatopen": (VD, r"Samples/mid/hh/mid_hh_open_{L}_{R}", ["vl1","vl2","vl3"], 1, 2.5),
  "ride": (VD, r"Samples/mid/ride/mid_ride_ride_{L}_{R}", ["vl1","vl2","vl3"], 3, 4),
  "crash": (VD, r"Samples/mid/crash/mid_crash_crash_{L}_{R}", ["vl1","vl2","vl3"], 1, 5),
  "tomhi": (VD, r"Samples/mid/htom/mid_htom_center_{L}", ["vl4","vl9","vl14"], 1, 1.6),
  "tomlo": (VD, r"Samples/mid/ltom/mid_ltom_center_{L}", ["vl4","vl9","vl14"], 1, 2)}),
 "brushes": dict(name="Drum kit with brushes", pieces={
  "kick": (SW, r"Samples/marching_kick/marching_kick_{L}_{R}_reso", ["vl2","vl5","vl9"], 2, 1.4),
  "snare": (SW, r"Samples/snare_main/snare_hit_{L}_{R}_top", ["vl2","vl5","vl8","vl11"], 2, 1),
  "rim": (SW, r"Samples/snare_edge/snare_edge_{L}_{R}_top", ["vl3","vl8"], 2, 1),
  "stir": (SW, r"Samples/snare_stir/stir_{L}_{R}", ["dl1","dl2","dl3"], 2, 2.2),
  "hat": (SW, r"Samples/hat_closed/hh_closed_{L}_{R}", ["vl3","vl7","vl11"], 3, .7),
  "hatfoot": (SW, r"Samples/hat_foot/hh_foot_{L}_{R}", ["vl2","vl5","vl8"], 2, .7),
  "hatopen": (SW, r"Samples/hat_open/hh_open_{L}_{R}", ["vl4","vl10"], 1, 2.5),
  "ride": (SW, r"Samples/ride/ride_{L}_{R}", ["vl3","vl7","vl12"], 3, 4),
  "crash": (SW, r"Samples/crash/crash_{L}_{R}", ["vl4","vl10"], 1, 5),
  "tomhi": (SW, r"Samples/tom_mhi/tom_mhi_{L}_{R}", ["vl3","vl8"], 1, 1.6),
  "tomlo": (SW, r"Samples/tom_floor/tom_floor_{L}_{R}", ["vl3","vl9"], 1, 2)}),
 "hand": dict(name="Hand drums and shakers", pieces={
  "kick": (VCSL, SM+r"Frame Drum/HDrumL_Hit_{L}_{R}_Sum", ["v2","v3"], 2, 2),
  "snare": (VCSL, SM+r"Frame Drum/HDrumS_Hit_{L}_{R}_Sum", ["v2","v3"], 2, 1.5),
  "rim": (VCSL, SI+r"Claves/Claves1_Hit_{L}_{R}_Mid", ["v1","v2","v3"], 1, .8),
  "hat": (VCSL, SI+r"Shaker, Small/Mid_ShakerHighFaster_{L}_{R}", ["Down","Up"], 2, .5),
  "hatopen": (VCSL, SI+r"Tambourine 1/Tamb1_Hit_{L}_{R}_Mid", ["v1","v2"], 1, 1),
  "tomhi": (VCSL, SM+r"Bongos/BongoH_Hit1_{L}_{R}_Mid", ["v1","v2","v3"], 2, 1),
  "tomlo": (VCSL, SM+r"Conga/Tumba_HitN_{L}_{R}_Sum", ["v2","v3","v4"], 2, 1.2),
  "clap": (VCSL, SI+r"Claps/Clap_{R}", [""], 3, 1),
  "cajon": (VCSL, SI+r"Cajon/Cajon_hit1_{L}_{R}", ["mp","f","fff"], 2, 1),
  "slap": (VCSL, SI+r"Cajon/Cajon_hit3_{L}_{R}", ["p","mp","f"], 2, 1)}),
 "orch": dict(name="Orchestra percussion", pieces={
  "kick": (VCSL, SM+r"Bass Drum 1/BDrumNew_hit_{L}_{R}_Sum", ["v2","v3","v5","v7"], 1, 4),
  "snare": (VCSL, SM+r"Snare Drum, Rope Tension/Low/RopeSnare_low_sn_Main_{L}_{R}", ["v1","v2","v3"], 2, 1.5),
  "swell": (VCSL, SI+r"Suspended Cymbal 1/susCymb1_cresc_{L}", ["4s"], 1, 9),
  "crash": (VCSL, SI+r"Suspended Cymbal 1/susCymb1_hit_{L}1", ["mp","f","fff"], 1, 6),
  "ride": (VCSL, SI+r"Suspended Cymbal 1/susCymb1_hit_stick_{L}1", ["pp","mp","f"], 1, 3),
  "gong": (VCSL, SI+r"Gong 1/gong_{L}", ["p","mf","f"], 1, 9),
  "tomlo": (VCSL, SM+r"Timpani 1/Hit/Timpani1_Hit_{L}_{R}_Sum", ["v2","v3","v4"], 1, 3),
  "rim": (VCSL, SI+r"Brake Drum/BrakeDrum1_YarnM_{L}_{R}_Mid", ["v1","v2","v3"], 1, 3)}),
 "rock": dict(name="Big old drum kit", pieces={}),
}
# Big Rusty Drums keeps each stroke in its own folder; see rusty() for how takes are picked.
RUSTY = {"kick": ("kick_24/kick", 1.2), "snare": ("snare_14/center", 1.4), "rim": ("snare_14/sidestick", .8), "hat": ("hihat_14/tc", .7), "hatopen": ("hihat_14/open", 2.5),
         "ride": ("ride_22/rd", 4), "crash": ("crash_17/cr", 5), "tomhi": ("tom_14/center", 1.8), "tomlo": ("tom_18/center", 2.2)}

SEMI = {"c":0,"d":2,"e":4,"f":5,"g":7,"a":9,"b":11}
def midi(n):
    m = re.fullmatch(r"([A-Ga-g])([#b]?)(-?\d)", n)
    return 12*(int(m[3])+1) + SEMI[m[1].lower()] + {"#":1,"b":-1,"":0}[m[2]]

def repo_dir(src, repo): return os.path.join(src, repo.replace("/", "_"))

def tree(src, repo, cache={}):
    if repo not in cache:
        d = repo_dir(src, repo)
        if not os.path.isdir(d):
            subprocess.run(["git","clone","-q","--depth","1","--filter=blob:none","--no-checkout","https://github.com/"+repo,d], check=True)
        cache[repo] = [p for p in subprocess.run(["git","-C",d,"ls-tree","-r","-z","--name-only","HEAD"],capture_output=True,text=True,check=True).stdout.split("\0") if p.lower().endswith((".wav",".flac"))]
    return cache[repo]

def pick(src, repo, pattern):
    rx = re.compile(pattern + r"\.(wav|flac)", re.I)
    return [(m, p) for p in tree(src, repo) if (m := rx.fullmatch(p))]

def plan_pitched(src, c):
    """The source files of one pitched instrument: [(named note, layer, take, path)]."""
    out = []
    for li, L in enumerate(c["layers"]):
        for r in range(c.get("rr", 1)):
            pat = re.escape(c["dir"]) + "/" + c["pat"].replace("{L}", L).replace("{R}", f"rr{r+1}")
            last = None
            for n, p in sorted({midi(m["n"]): p for m, p in pick(src, c["repo"], pat)}.items()):
                if last is None or n - last >= c["step"]:
                    out.append((n, li, r, p)); last = n
    return out

def plan_drum(src, piece):
    repo, pat, layers, rr, sec = piece
    out = []
    for li, L in enumerate(layers):
        for r in range(rr):
            f = pick(src, repo, pat.replace("{L}", L).replace("{R}", f"rr{r+1}"))
            if f: out.append((li, r, f[0][1]))
    return out

def rusty(src, folder):
    """Three loudness layers with two takes each, spread over the folder's velocity layers."""
    fs = [(int(m[1]), int(m[2] or 1), p) for p in tree(src, RU) if p.startswith("Samples/"+folder+"/") and (m := re.search(r"_vl(\d+)(?:_rr(\d+))?[^/]*$", p)) and "/btm/" not in p]
    first = {}
    for v, r, p in sorted(fs): first.setdefault((v, r), p)
    vs = sorted({v for v, _ in first}); out = []
    for li, q in enumerate((.25, .6, .92)):
        v = vs[min(len(vs)-1, int(q*len(vs)))]
        for r in (1, 2):
            if (v, r) in first: out.append((li, r-1, first[(v, r)]))
    return out

def fetch(src, want):
    for repo, ps in want.items():
        d = repo_dir(src, repo)
        ps = [p for p in sorted(set(ps)) if not os.path.exists(os.path.join(d, p))]
        for i in range(0, len(ps), 200):
            subprocess.run(["git","-C",d,"--literal-pathspecs","checkout","-q","HEAD","--pathspec-from-file=-","--pathspec-file-nul"], input="\0".join(ps[i:i+200]), text=True, check=True)

def load(path):
    x, sr = sf.read(path, dtype="float32", always_2d=True)
    if sr != SR:
        g = gcd(sr, SR); x = resample_poly(x, SR//g, sr//g, axis=0).astype("float32")
    return x[:, :2]

def trim(x, sec, attack):
    """Cut the silence before the note, so every sample starts on the beat."""
    m = np.abs(x).max(1); top = m[: SR*3].max()
    on = int(np.argmax(m > top*attack)); a = max(0, on - int(.004*SR)); y = x[a: a+int(sec*SR)].copy()
    n = int(.002*SR); y[:n] *= np.linspace(0, 1, n)[:, None]
    fade = min(len(y)//3, int(.8*SR)); y[-fade:] *= (np.cos(np.linspace(0, np.pi, fade))*.5+.5)[:, None]
    return y

def pitch(x, near=None):
    """Fundamental in (fractional) MIDI by YIN on a steady stretch. near limits the search to that note, give or take."""
    m = x.mean(1); a = int(.12*SR); w = m[a:a+int(.6*SR)]
    if len(w) < 8000: w = m[int(.02*SR):]
    lo, hi = (25, 4500) if near is None else [440*2**((near+d-69)/12) for d in (-1.6, 1.6)]
    tmin, tmax = max(2, int(SR/hi)), min(int(SR/lo)+2, len(w)//2)
    if tmax <= tmin+2: return None
    W = len(w)-tmax
    n = 1 << int(np.ceil(np.log2(len(w)+W))); F = np.fft.rfft(w, n); G = np.fft.rfft(w[:W], n)
    ac = np.fft.irfft(F*np.conj(G), n)[:tmax+1]; e = np.concatenate(([0], np.cumsum(w.astype("float64")**2)))
    d = e[W] + (e[np.arange(tmax+1)+W]-e[np.arange(tmax+1)]) - 2*ac; d[0] = 0
    cm = d[1:]*np.arange(1, tmax+1)/np.maximum(np.cumsum(d[1:]), 1e-12); cm = np.concatenate(([1], cm))
    seg = cm[tmin:tmax]; t = tmin+int(np.argmin(seg))
    if near is None:
        good = np.where(seg < max(.12, seg.min()*1.6))[0]
        if len(good):
            t = tmin+good[0]
            while t+1 < tmax and cm[t+1] < cm[t]: t += 1
    if 1 < t < tmax-1:
        p, q, r = d[t-1], d[t], d[t+1]; den = p-2*q+r
        if den > 0: t = t+.5*(p-r)/den
    return 69+12*np.log2(SR/t/440)

def peak_pitch(x, near, width):
    """Strongest partial within width semitones of a note: what bars, tines and glasses are heard as."""
    m = x.mean(1)[int(.03*SR):int(1.5*SR)]; n = 1 << 18
    F = np.abs(np.fft.rfft(m*np.hanning(len(m)), n)); f = np.arange(len(F))*SR/n
    lo, hi = [440*2**((near+d-69)/12) for d in (-width, width)]; w = np.where((f > lo) & (f < hi))[0]
    i = w[int(np.argmax(F[w]))]; strong = F[i] > F.max()*.03
    return (69+12*np.log2(f[i]/440)) if strong else None

def true_pitch(x, n, how):
    """Cents a sample sits away from its named note, or None when it can't be measured with confidence."""
    if how == "name": return 0
    if how == "peak":
        f = peak_pitch(x, n, 2.4); return None if f is None else (f-n)*100
    f = pitch(x, n)
    if f is None: return None
    c = (f-n)*100
    if abs(c) <= 60: return c
    g = peak_pitch(x, n, 1.6)
    return c if g is not None and abs(g-f) < .25 else None

def loud(x):
    m = x.mean(1); m = sosfilt(butter(2, 120, "hp", fs=SR, output="sos"), m); k = int(.05*SR)
    e = np.sqrt(np.convolve(m[:int(1.5*SR)]**2, np.ones(k)/k, "same")); return 20*np.log10(e.max()+1e-9)

def encode(x, out, stereo):
    os.makedirs(os.path.dirname(out), exist_ok=True)
    if not stereo: x = x.mean(1, keepdims=True)
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac",str(x.shape[1]),"-i","-","-c:a","libmp3lame","-b:a","112k" if stereo else "80k",out], input=x.astype("<f4").tobytes(), check=True)

def build_pitched(src, out, k, c):
    plan = plan_pitched(src, c); d = repo_dir(src, c["repo"])
    xs = [trim(load(os.path.join(d, p)), c["sec"], .06 if c.get("sus") else .04) for *_, p in plan]
    free = [pitch(x) for x in xs]
    votes = [round((f-n)/12)*12 for (n, *_), f in zip(plan, free) if f and abs((f-n)-round((f-n)/12)*12) < .8]
    shift = max(set(votes), key=votes.count) if votes else 0
    res, rows = [], []
    for (n, li, r, p), x in zip(plan, xs):
        n += shift; cents = true_pitch(x, n, c.get("tune"))
        if cents is None: print("   dropped", k, p.split("/")[-1], "(no clear pitch)"); continue
        rows.append((n, li, r, cents, x, loud(x)))
    for li in range(len(c["layers"])):          # even out single notes that were recorded louder or softer than their neighbours
        L = [q for q in rows if q[1] == li]
        if not L: continue
        fit = np.polyfit([q[0] for q in L], [q[5] for q in L], min(2, len(L)-1))
        for n, _, r, cents, x, l in L:
            g = 10**((np.polyval(fit, n)-l)*.75/20)
            peak = np.abs(x).max()*g; norm = .85/peak
            f = f"{k}/{n}_{li}_{r}.mp3"; encode(x*g*norm, os.path.join(out, f), c.get("st"))
            res.append([n, li, r, round(float(cents), 1), round(float(-20 - (l + 20*np.log10(g*norm))), 1), round(len(x)/SR, 2)])
    print(f"{k:12} {len(res):3} samples, {min(q[0] for q in res)}-{max(q[0] for q in res)}, octave shift {shift}, votes {len(votes)}/{len(plan)}, worst tuning {max(abs(q[3]) for q in res):.0f} cents")
    return dict(name=c["name"], fam=c["fam"], lo=c["lo"], hi=c["hi"], sus=c.get("sus", 0), layers=len(c["layers"]), src=c["repo"], s=res)

def build_kit(src, out, k, plans):
    res = {}; name = D[k]["name"]; repos = set()
    for piece, (repo, sec, plan) in plans.items():
        xs = [(li, r, trim(load(os.path.join(repo_dir(src, repo), p)), sec, .5 if piece in ("swell","stir") and 0 else .05)) for li, r, p in plan]
        repos.add(repo); rows = []
        for li, r, x in xs:
            g = .85/np.abs(x).max(); f = f"{k}/{piece}_{li}_{r}.mp3"; encode(x*g, os.path.join(out, f), False)
            rows.append([li, r, round(len(x)/SR, 2)])
        res[piece] = rows
    print(f"{k:12} " + ", ".join(f"{p} {len(r)}" for p, r in res.items()))
    return dict(name=name, fam="Drums", kit=1, src=sorted(repos), p=res)

def main():
    src, out, only = sys.argv[1], sys.argv[2], sys.argv[3:]
    man = os.path.join(out, "samples.json"); data = json.load(open(man)) if only and os.path.exists(man) else {}
    want, jobs = {}, []
    for k, c in P.items():
        if only and k not in only: continue
        pl = plan_pitched(src, c)
        if not pl: print("NOTHING FOUND", k); continue
        want.setdefault(c["repo"], []).extend(p for *_, p in pl); jobs.append((k, lambda k=k, c=c: build_pitched(src, out, k, c)))
    for k, c in D.items():
        if only and k not in only: continue
        plans = {q: (RU, sec, rusty(src, f)) for q, (f, sec) in RUSTY.items()} if k == "rock" else {q: (v[0], v[4], plan_drum(src, v)) for q, v in c["pieces"].items()}
        for q in [q for q, v in plans.items() if not v[2]]: print("NOTHING FOUND", k, q); del plans[q]
        for repo, _, pl in plans.values(): want.setdefault(repo, []).extend(p for *_, p in pl)
        jobs.append((k, lambda k=k, plans=plans: build_kit(src, out, k, plans)))
    print("files wanted", {r: len(set(p)) for r, p in want.items()}, flush=True)
    fetch(src, want); print("fetched", flush=True)
    with ThreadPoolExecutor(4) as ex:
        for k, r in zip([j[0] for j in jobs], ex.map(lambda j: j[1](), jobs)): data[k] = r
    order = list(P)+list(D); data = {k: data[k] for k in order if k in data}
    json.dump(data, open(man, "w"), separators=(",", ":"))
    pack(out, data)

def swell(path):
    """Seconds a bowed or blown note takes to speak; the player starts it that much early."""
    x, _ = sf.read(path, dtype="float32", always_2d=True); e = np.convolve(np.abs(x.mean(1))[:SR], np.ones(220)/220, "same"); return np.argmax(e > .4*e.max())/SR

def pack(out, data):
    """Join each instrument's samples into one file; samples.json then holds [byte offset, byte length] at the end of each row."""
    web = os.path.join(out, "web"); os.makedirs(web, exist_ok=True); total = 0
    for k, c in data.items():
        blob = bytearray()
        rows = [(r, f"{k}/{r[0]}_{r[1]}_{r[2]}.mp3") for r in c["s"]] if "s" in c else [(r, f"{k}/{q}_{r[0]}_{r[1]}.mp3") for q, rs in c["p"].items() for r in rs]
        for r, f in rows:
            b = open(os.path.join(out, f), "rb").read(); r += [len(blob), len(b)]; blob += b
        if c.get("sus"): c["lag"] = round(float(np.median([swell(os.path.join(out, f)) for _, f in rows])), 3)
        open(os.path.join(web, k+".mp3"), "wb").write(blob); c["bytes"] = len(blob); total += len(blob)
    json.dump(data, open(os.path.join(web, "samples.json"), "w"), separators=(",", ":")); print(f"web pack: {len(data)} instruments, {total/1e6:.1f} MB")

if __name__ == "__main__": main()
