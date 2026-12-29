# Episode 4 (D.B. Cooper): original score + synthesised sound effects + narration. python3 audio/ep4_mix.py -> episodes/04-cooper/audio/mix.wav
# dsp.py / instruments.py: MIT, from github.com/mromidev/claude-animated-shorts. Score and cues are ours.
import os, sys, json, time, hashlib, inspect
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from dsp import *
from instruments import pad, m2f, vibes, pluck
from scipy import signal
from multiprocessing import Pool
import ep3_mix as e3
from ep3_mix import E, nz, hump, felt, cello, boom, riser, whoosh, groan, splash, clang, thud, clunk, crackle, bubbles
LEAD = 1.2; DUR = 571.0; N = ns(DUR); EP = "episodes/04-cooper"; B = os.environ.get("SCR", "/tmp/claude-0/s/427650275901/scratchpad")
L = json.load(open(f"{EP}/voice/lines.json")); SHOT = json.load(open(f"{EP}/shots.json")); T = {t: a for t, a, b in SHOT}
S = lambda i: L[i][0]; E_ = lambda i: L[i][1]
def W(i, w, k=1):
    c = 0
    for q, a, b in L[i][3]:
        if "".join(x for x in q.lower() if x.isalnum()).startswith(w):
            c += 1
            if c == k: return a
    raise KeyError((i, w, k))

# ---------------------------------------------------------------- beds: 24 s stereo loops
def bedgen(kind, D=24.):
    if kind in ("lake", "night", "under", "dusk"): return e3.bedgen(kind, D)
    r = rng(sum(ord(c) * (i + 5) for i, c in enumerate(kind))); n = ns(D); t = tt(D); w = lambda s=1.: colored(n, r, s); two = lambda f: np.stack([f(), f()]); sl = lambda q, a=.5: 1 + a * smooth_noise(n, r, q); hum = lambda *q: sum(a * np.sin(TAU * f * t + i) for i, (f, a) in enumerate(q))
    drops = lambda rate, g: two(lambda: crackle(D, rate, 1800, 8000, int(r.integers(1e6)))) * g
    if kind == "cabin": y = two(lambda: lp(w(1.5), 260) * .8 + bp(w(), 300, 1700) * .28 * sl(.3, .15)) + hum((117, .10), (234, .05), (351, .02))
    elif kind == "cockpit": y = two(lambda: lp(w(1.3), 320) * .6 + bp(w(), 400, 2600) * .34 * sl(.4, .12)) + hum((117, .08), (234, .03), (400, .008))
    elif kind == "gale": y = two(lambda: bp(w(), 70, 700) * .9 * sl(.7, .5) + bp(w(), 700, 4200) * .30 * sl(1.1, .6)) + reson(w(), 430, 16) * .5 * np.maximum(0, smooth_noise(n, r, .5))
    elif kind == "fall": y = two(lambda: bp(w(), 90, 900) * .9 * sl(1.6, .4) + bp(w(), 900, 6000) * .30 * sl(2.2, .5)) * (1 + .18 * np.sin(TAU * 10.5 * t) * (.5 + .5 * smooth_noise(n, r, .8)))
    elif kind == "storm": y = two(lambda: bp(w(), 90, 800) * .7 * sl(.4, .6) + bp(w(.4), 2200, 9000) * .22 * sl(.8, .3)) + two(lambda: lp(w(1.6), 130)) * .7 * sl(.2, .7) + drops(30, .3)
    elif kind == "rain": y = two(lambda: bp(w(.5), 1500, 9000) * .42 * sl(.5, .15) + lp(w(), 300) * .30) + drops(70, .7)
    elif kind == "tarmac": y = two(lambda: bp(w(.5), 1600, 9000) * .34 * sl(.5, .15) + lp(w(1.4), 340) * .7) + drops(60, .6) + (reson(w(), 1240, 60) * .5 + reson(w(), 2480, 80) * .25)
    elif kind == "jetair": y = two(lambda: lp(w(1.4), 400) * .9 * sl(.5, .2) + bp(w(), 400, 2600) * .32 * sl(.7, .25)) + reson(w(), 1850, 70) * .30
    elif kind == "hall":
        y = two(lambda: lp(w(), 320) * .45); m = np.zeros((2, n))
        for k in range(9): q = np.maximum(0, smooth_noise(n, r, 3.2)) * np.maximum(0, smooth_noise(n, r, .35) + .25); f = r.uniform(110, 230); v = lp(signal.sawtooth(phase(f * (1 + .06 * smooth_noise(n, r, 2.2)))), 900); m += pan(resbank(v, [(r.uniform(420, 640), 5, 1.), (r.uniform(1000, 1500), 7, .5)]) * q, r.uniform(-.8, .8))
        y = y + lp(m, 1500) * 1.3
        for a in r.uniform(0, D - .4, 16): place(y, pan(thud(r.uniform(90, 150), .18), r.uniform(-.8, .8)), a, .5)
    elif kind == "woods":
        y = two(lambda: bp(w(), 220, 1500) * .5 * sl(.25, .7))
        for i in range(5):
            a = r.uniform(0, D - 1.2); f = r.uniform(2600, 3900)
            for j in range(int(r.integers(2, 4))): c = np.sin(phase(f * (1 + .12 * np.linspace(0, 1, ns(.11)) * r.uniform(-1, 1)))) * np.sin(np.pi * np.linspace(0, 1, ns(.11))) ** 2; place(y, pan(c, r.uniform(-.8, .8)), a + j * .19, .16)
    elif kind == "deepwoods": y = two(lambda: bp(w(), 160, 1000) * .5 * sl(.2, .8)) + reson(w(), 310, 20) * .6 * np.maximum(0, smooth_noise(n, r, .3))
    elif kind == "rainlake": y = two(lambda: bp(w(.7), 900, 6500) * .40 * sl(.4, .15) + lp(w(), 260) * .4) + two(lambda: bubbles(D, 26, 500, 1900, int(r.integers(1e6)))) * .5
    elif kind == "lab": y = two(lambda: lp(w(), 420) * .5 + bp(w(), 600, 2200) * .06) + hum((60, .06), (120, .06))
    elif kind == "attic":
        y = two(lambda: lp(w(1.6), 170) * .9 + bp(w(), 250, 900) * .12 * sl(.2, .9))
        for a in r.uniform(0, D - 3, 4): place(y, pan(groan(2.2, r.uniform(180, 330), int(a * 10), 22), r.uniform(-.6, .6)), a, .35)
    y = y / (y.std() + 1e-9); x = ns(2.); f = np.linspace(0, 1, x); z = y[:, :-x].copy(); z[:, :x] = z[:, :x] * np.sqrt(f) + y[:, -x:] * np.sqrt(1 - f); return kind, z

# ---------------------------------------------------------------- score, narration seconds. D minor; the theme climbs a third and falls past where it began: D F E Bb A
MOTIF = [62, 65, 64, 58, 57]
Dm, Bb, Gm, A_, F_, C_, Dm9 = [38, 50, 57, 62, 65], [34, 46, 53, 58, 62], [31, 43, 50, 58, 62], [33, 45, 52, 57, 61], [41, 48, 53, 57, 60], [36, 48, 55, 60, 64], [38, 50, 57, 60, 64]
LOW, OPEN, RUB, DROP = [26, 38, 45], [38, 50, 57], [38, 45, 50, 51], [38, 44, 50, 56]
# (start, end, chords, seconds per chord, level, warmth)
PADS = [(-1.2, 7.8, [LOW, RUB, DROP], 3., .95, 560), (8.0, 12.2, [LOW], 4.2, .6, 380), (12.6, 20.2, [OPEN, Dm9], 3.8, .55, 760), (20.6, 25.2, [Bb, Gm], 2.4, .7, 780), (25.3, 28.0, [Dm], 2.7, 1.25, 1100),
        (28.3, 45.8, [Dm9, Bb, F_, Gm], 4.4, .5, 720), (46.2, 57.0, [Dm, Gm, RUB], 3.6, .55, 620), (57.2, 66.7, [Dm9, Bb], 4.75, .42, 620), (69.8, 72.2, [DROP], 2.4, .6, 460), (72.3, 82.2, [LOW, RUB, DROP], 3.35, .7, 480),
        (82.6, 94.2, [F_, Bb, Gm, A_], 2.95, .6, 820), (94.3, 99.4, [RUB], 5.1, .55, 500), (99.6, 110.4, [Dm, Gm, Bb], 3.6, .6, 700), (110.6, 119.0, [RUB, DROP], 4.2, .6, 520), (119.4, 129.4, [Dm9, Bb, Gm], 3.35, .6, 860), (129.8, 137.1, [Dm, A_], 3.7, .55, 640), (137.3, 146.8, [LOW, OPEN], 4.75, .4, 440),
        (147, 151.1, [Dm9], 4.1, .4, 560), (151.2, 160.2, [RUB, Bb, Gm], 3., .6, 640), (160.5, 167.0, [Dm, Bb], 3.3, .7, 900), (167.2, 176.8, [Gm, Dm, RUB], 3.2, .55, 620), (177, 181.5, [Dm9, F_], 2.25, .6, 800), (181.8, 188.8, [LOW, OPEN], 3.5, .4, 460), (188.9, 197.7, [RUB, DROP], 4.4, .65, 520),
        (198.2, 209.8, [Dm, Gm, Bb, A_], 2.9, .55, 640), (210, 218.8, [RUB, Bb], 4.4, .6, 700), (219.2, 225.2, [LOW, DROP], 3., .6, 480), (225.6, 234.2, [Dm, Bb, F_, A_], 2.15, .9, 1150), (234.5, 242.2, [Gm, RUB], 3.85, .55, 620), (242.4, 253.0, [Dm9, Bb, Gm, DROP], 2.65, .6, 700), (253.5, 265.8, [LOW, RUB, DROP], 4.1, .7, 520),
        (266.2, 271.4, [DROP], 5.2, .65, 480), (271.6, 277.4, [LOW], 5.8, .35, 360), (278.6, 283.4, [RUB], 4.8, .6, 440), (291.4, 300.4, [LOW, RUB, DROP], 3., .6, 500), (300.6, 311.4, [Dm, Gm, RUB], 3.6, .5, 540), (311.7, 316.4, [LOW], 4.7, .3, 360), (316.8, 324.6, [RUB, DROP], 3.9, .6, 520),
        (325, 334.8, [Dm9, Gm, Bb], 3.3, .5, 640), (335, 343.6, [LOW, DROP], 4.3, .6, 480), (344.4, 355.6, [Dm, Bb, Gm, A_], 2.8, 1.1, 1250), (356.6, 365.4, [Dm, F_, Gm], 2.95, .6, 860), (365.8, 377, [Dm9, Bb, RUB], 3.75, .55, 700), (377.4, 387.3, [LOW, OPEN], 4.95, .45, 460), (387.7, 397.4, [Gm, Bb, F_, C_], 2.45, .75, 1050), (397.7, 404.8, [OPEN, RUB], 3.5, .4, 500),
        (405.1, 411, [Dm9, Bb], 3., .8, 1000), (411.2, 418.8, [F_, C_], 3.8, .55, 960), (420.5, 430.2, [Dm, Bb, Gm], 3.25, .75, 860), (430.5, 438.5, [RUB, A_], 4., .6, 700), (438.9, 444.9, [LOW, RUB], 3., .5, 500), (445.2, 456.4, [Dm9, Gm, Bb, RUB], 2.8, .5, 700), (456.8, 463, [OPEN], 6.2, .4, 460),
        (463.7, 475.9, [Dm, Gm, Bb, A_], 3.05, .55, 720), (476.2, 483.9, [RUB, Bb], 3.85, .55, 620), (484.3, 497.2, [Dm9, F_, Bb, A_], 3.2, .6, 980), (497.6, 506.9, [LOW, DROP], 4.65, .7, 460), (508, 521.8, [Gm, Dm, RUB, LOW], 3.45, .5, 580), (522.2, 532.3, [Dm9, Bb, Gm], 3.35, .55, 760),
        (532.8, 540, [LOW, RUB], 3.6, .5, 460), (541.1, 548.8, [Gm, Bb], 3.85, .6, 780), (549.2, 556.8, [Dm, Bb, F_, A_], 1.9, 1., 1300), (556.9, 561.4, [Gm], 4.5, .7, 900), (561.5, 567.4, [Dm], 5.9, 1.2, 1100)]
NOTES = []
def seq(t0, items, v=.5, d=5): [NOTES.append((t0 + a, m, v, .25 * np.sin(a * 3), d)) for a, m in items]
def mot(t0, step, v=.55, o=0): seq(t0, [(i * step, m + o) for i, m in enumerate(MOTIF)], v, 6)
mot(12.9, 1.45, .42, 12); mot(25.4, .5, .72); seq(28.8, [(0, 69), (2.4, 65), (4.6, 62), (8.8, 64), (11, 60), (13.4, 65)], .40); seq(46.6, [(0, 62), (3.6, 58), (7.2, 57)], .42); mot(57.6, 1.7, .36); seq(82.9, [(0, 72), (2.9, 70), (5.8, 67), (8.7, 64)], .42); seq(99.9, [(0, 62), (3.6, 67), (7.2, 65)], .36)
seq(119.8, [(0, 76), (1.7, 72), (3.4, 70), (5.0, 65), (6.7, 67), (8.3, 62)], .38, 6); mot(147.4, .85, .34); seq(153.4, [(0, 65), (1.6, 62), (3.1, 58), (4.6, 57)], .4); seq(161, [(0, 74), (1.6, 70), (3.3, 69)], .4); seq(177.2, [(0, 64), (1.2, 65), (2.3, 60)], .36); seq(234.8, [(0, 67), (1.9, 62), (3.9, 63), (5.8, 57)], .4); mot(242.8, 1.32, .42); seq(249.4, [(0, 57), (1.3, 56)], .4, 6)
seq(325.4, [(0, 64), (1.65, 60), (3.3, 62), (4.95, 58), (6.6, 57)], .38); mot(344.7, .9, .5, 12); seq(356.8, [(0, 65), (1.5, 62), (3, 60), (4.4, 58), (5.9, 62)], .36); seq(377.9, [(0, 57), (1, 56), (2, 55)], .4, 6); seq(388, [(0, 70), (1.2, 74), (2.45, 77), (3.7, 74), (4.9, 72), (6.1, 76)], .42)
mot(405.4, .85, .5, 12); seq(411.6, [(0, 72), (1.9, 69), (3.8, 67), (5.7, 64)], .40, 6); seq(421.7, [(0, 62), (1.6, 58), (3.25, 57), (4.9, 55), (6.5, 50)], .46, 6); seq(445.6, [(0, 64), (1.4, 60), (2.8, 62), (4.2, 58), (5.6, 58), (8.4, 57)], .34); seq(464, [(0, 69), (3.05, 67), (6.1, 65), (9.1, 64)], .36); seq(484.8, [(0, 76), (1.6, 72), (3.2, 69), (6.4, 77), (8, 74), (9.6, 73)], .38, 6)
seq(508.4, [(0, 58), (3.45, 57), (6.9, 51), (10.3, 50)], .38, 7); seq(522.6, [(0, 64), (1.7, 60), (3.35, 62), (5, 58), (6.7, 58)], .36); seq(541.4, [(0, 70), (1.9, 67), (3.85, 65), (5.7, 62)], .42, 6); mot(549.4, .95, .5, 12); mot(561.6, .75, .66)
CEL = [(-1, 8.6, 38), (20.8, 4.4, 34), (25.4, 3.4, 38), (72.4, 9.4, 38), (111, 7.6, 39), (131, 5.8, 38), (151.2, 4.4, 39), (170, 6.4, 43), (189.4, 7.8, 44), (210.4, 8, 38), (226, 7.6, 38), (246, 6.4, 34), (254, 11, 38), (300.8, 10, 38), (317, 7, 44), (330.6, 5, 43), (345, 5.4, 50), (350.4, 5, 46), (368, 8, 38), (378, 8.6, 38), (398, 6.4, 43), (421.6, 8, 38), (434.2, 4, 45), (446, 9, 38), (457, 5.8, 43), (464.6, 5.6, 38), (470.4, 5.2, 34), (498, 8.6, 38), (510, 5.4, 43), (516.6, 5, 39), (526, 5.8, 34), (533.2, 6.4, 38), (542, 6.4, 43), (549.6, 7, 38), (557, 4.2, 43), (561.6, 6.2, 38)]
PULSE = [(-1., 7.4, .8, .4, .62), (70.9, 81.8, 1., .4, .6), (99.8, 109.6, .8, .35, .5), (111, 118.6, 1., .35, .5), (189.6, 196.2, .9, .35, .55), (198.6, 209.2, .75, .35, .5), (225.8, 233.8, .6, .5, .75), (253.8, 265.4, .9, .4, .7), (266.4, 270.8, .7, .45, .7), (291.6, 299.8, .8, .4, .6), (301, 310, 1.2, .35, .5), (344.6, 355.2, .6, .5, .85), (388, 396.8, .625, .4, .6), (430.8, 438, .8, .35, .5), (445.4, 456, 1.4, .3, .4), (476.6, 483.4, 1.2, .3, .45), (498, 506.4, 1.5, .35, .5), (549.4, 556.4, .95, .4, .7)]
# the walking bass of a thriller of its time: plucked, dry
BASS = [(30.4, 45.4, .55, [38, 45, 50, 45, 36, 43, 48, 43], .16, .22), (99.8, 110, .4, [38, 38, 45, 38, 41, 38, 45, 39], .16, .24), (129.8, 137, .465, [38, 45, 50, 49, 48, 45, 43, 45], .18, .22), (161, 166.8, .5, [38, 50, 45, 50], .14, .18), (198.6, 209.4, .375, [38, 38, 45, 38, 44, 38, 45, 50], .15, .22), (225.8, 233.6, .3, [38, 45, 50, 45, 39, 45, 50, 45], .2, .3), (356.6, 365.2, .36, [38, 45, 50, 53, 50, 45, 43, 45], .16, .22), (388, 397, .3125, [43, 50, 55, 50, 41, 48, 53, 48], .18, .26), (430.8, 438.2, .4, [38, 45, 39, 45], .16, .22), (484.8, 496.8, .4, [38, 50, 57, 50, 41, 48, 57, 48], .12, .17), (549.4, 556.6, .475, [38, 45, 50, 57], .2, .26)]

def job(a):
    k, q = a
    if k == "pad": t0, ch, d, v, w = q; return t0, pad([m2f(n) for n in ch], d + .6, .5, rng(int(abs(t0) * 10 + 177)), min(1.6, d * .35), 2.2, w) * v
    return bedgen(q)

# ---------------------------------------------------------------- effects of this film
def thunder(d=5., near=1., seed=1):
    """the crack, then the sky rolling away"""
    r = rng(seed); t = tt(d); n = len(t); y = crackle(d, 220, 500, 6500, seed) * np.exp(-t * 9) * 1.6 * near + bp(r.standard_normal(n), 200, 3800) * np.exp(-t * 11) * .7 * near
    roll = lp(colored(n, r, 1.4), 170) * (.35 + .65 * np.maximum(0, smooth_noise(n, r, 2.4))) * np.minimum(1, t / (.02 + .3 * (1 - near))) * np.exp(-t * 3.4 / d)
    return y + roll * 1.1 + boom(d, 90, 30) * .8
def step_(kind="hall", seed=1):
    r = rng(seed); f = r.uniform(.92, 1.08)
    if kind == "metal": return clang(230 * f, .5, .35, seed) + np.pad(thud(120 * f, .3), (0, ns(.5) - ns(.3))) * .8
    if kind == "leaf": return bp(nz(.24, seed), 900, 6000) * E(.24, .03, .06) * .8 + thud(85 * f, .24) * .4
    if kind == "sand": return bp(nz(.28, seed), 500, 3200) * hump(.28, .06, .16) * .8 + thud(70 * f, .28) * .3
    if kind == "carpet": return thud(82 * f, .22) * .8
    return thud(135 * f, .2) + bp(nz(.2, seed), 1500, 5000) * E(.2, .001, .008) * .5
def shutter(seed=1): y = np.zeros(ns(.3)); a = clunk(620)[:ns(.2)]; b = clunk(470)[:ns(.2)]; y[:len(a)] += a; y[ns(.075):ns(.075) + len(b)] += b * .8; return y
def paper(d=.5, seed=1): r = rng(seed); return bp(r.standard_normal(ns(d)), 1400, 7500) * np.clip(.35 + .9 * smooth_noise(ns(d), r, 14), 0, 1) * hump(d, .05, d * .4)
def chime(v=1.): y = np.zeros(ns(3.2)); [np.add.at(y, slice(ns(a), ns(a) + ns(2.4)), modal(2.4, [(f, .6, .8), (f * 2, .15, .5), (f * 3.01, .06, .3)])) for a, f in ((0, 659.3), (.42, 523.3))]; return y * v
def jetpass(d, peak=.5, lo=70, hi=1500, whine=2300, seed=1):
    u = np.linspace(0, 1, ns(d)); g = 1 / (1 + ((u - peak) / .11) ** 2); dop = 1.12 - .26 / (1 + np.exp(-(u - peak) * 22)); return (lp(nz(d, seed), 420) * 1.1 + bp(nz(d, seed + 1), lo, hi) * .8) * g + reson(nz(d, seed + 2), whine * .9, 30) * g ** 1.4 * .8 + np.sin(phase(whine * dop * .5)) * g ** 2 * .04
def snap(f=520, seed=1): return modal(.35, [(f, .7, .05), (f * 1.9, .4, .03), (f * 3.3, .2, .015)], rng(seed), .35, .03) + bp(nz(.35, seed), 1200, 6000) * E(.35, .0005, .006)
def canopy(seed=1): return lp(nz(1.2, seed), 900) * E(1.2, .02, .14) * 1.2 + bp(nz(1.2, seed + 1), 500, 3500) * E(1.2, .05, .22) * .5 + boom(1.2, 95, 48) * .5
def drawer(d=.9, seed=1): return bp(nz(d, seed), 180, 1500) * hump(d, .1, .12) * (.7 + .3 * np.sin(TAU * 23 * tt(d))) + lp(nz(d, seed + 2), 160) * hump(d, .1, .1) * .8
def ping(f=1180, d=3.4): return modal(d, [(f, .7, .55), (f * 1.004, .4, .8), (f * 2.01, .06, .3)]) * np.minimum(1, tt(d) / .012)
def tick(v=1., f=2400): return modal(.06, [(f, .5, .006), (f * 1.6, .3, .004)]) * v
def bell(m, d=2.6, v=.6): return modal(d, [(m2f(m), .5, .9), (m2f(m) * 2.76, .12, .35), (m2f(m) * 5.4, .04, .12)]) * v
def flap(d, seed=1, rate=13): r = rng(seed); t = tt(d); return bp(r.standard_normal(ns(d)), 250, 2400) * np.maximum(0, np.sin(phase(rate * (1 + .3 * smooth_noise(ns(d), r, 2))))) ** 3 * hump(d, .2, .3)

if __name__ == "__main__":
    T0 = time.time(); mus = np.zeros((2, N)); fx = np.zeros((2, N)); beds = np.zeros((2, N)); R = rng(47)
    M = lambda x, v, g=1., p=0.: place(mus, pan(x, p) if np.ndim(x) == 1 else x, max(0, v + LEAD), g)
    F = lambda x, v, g=1., p=0.: place(fx, pan(x, p) if np.ndim(x) == 1 else x, max(0, v + LEAD), g)
    OWN = ["cabin", "cockpit", "gale", "fall", "storm", "rain", "tarmac", "jetair", "hall", "woods", "deepwoods", "rainlake", "lab", "attic", "lake", "night", "under"]
    jobs = [("bed", k) for k in OWN]
    for a, b, ch, st_, v, w in PADS:
        k = 0; t0 = a
        while t0 < b - .3: jobs.append(("pad", (t0, ch[k % len(ch)], min(st_, b - t0), v, w))); t0 += st_; k += 1
    # every pad and loop is kept on its own, so a change only makes the changed ones again
    CD = f"{B}/ep4cache"; os.makedirs(CD, exist_ok=True); src = {"bed": inspect.getsource(bedgen), "pad": inspect.getsource(pad)}
    name = lambda a: f"{CD}/{a[0]}_{hashlib.md5((repr(a) + src[a[0]]).encode()).hexdigest()[:12]}.npy"
    todo = [a for a in jobs if not os.path.exists(name(a))]
    if todo:
        with Pool(int(os.environ.get("CPU", 3))) as P:
            for a, (_, y) in zip(todo, P.imap(job, todo)): np.save(name(a), y.astype(np.float32))
    loops = {}
    for a in jobs:
        y = np.load(name(a)).astype(float)
        if a[0] == "pad": M(y, a[1][0], .55)
        else: loops[a[1]] = y
    print("pads", round(time.time() - T0), flush=True)
    for t0, m, v, p, d in NOTES: M(felt(m2f(m), v, d, int(abs(t0) * 7)), t0, .66, p); m > 60 and M(vibes(m2f(m), v * .5, rng(int(abs(t0) * 9)), 2.6, trem=4.2), t0, .16, -p)
    for a, d, m in CEL: M(cello(m2f(m), d, .55, int(abs(a))), a, .5, -.15)
    n = ns(.6); u = np.arange(n) / SR; th = np.sin(phase(44 + 42 * np.exp(-u * 32))) * np.exp(-u * 8) * np.minimum(1, u / .003)
    for a, b, per, dk, g in PULSE:
        x = a; k = 0
        while x < b - .05: M(th, x, g * .6 * (1 if k % 2 == 0 else dk + .3) * min(1, (x - a) / 3 + .4)); x += per; k += 1
    for a, b, per, ns_, v0, v1 in BASS:
        x = a; k = 0
        while x < b - .05: q = (x - a) / (b - a); M(pluck(m2f(ns_[k % len(ns_)]), .8, rng(int(x * 31)), .8, .3), x, (v0 + (v1 - v0) * q) * 1.5 * (1.25 if k % 4 == 0 else 1), .12 * np.sin(k * 1.7)); x += per; k += 1

    # ------------------------------------------------------------ chapter hits, risers
    for v, g in ((-1.1, 1.), (25.3, 1.1), (28.0, .3), (W("d1a", "bomb") - .02, 1.), (82.5, .4), (99.6, .4), (110.5, .5), (151.2, .6), (160.5, .5), (177, .4), (W("n20", "never") - .05, .8), (W("n21", "is", 2) if sum(q[0].lower().startswith("is.") for q in L["n21"][3]) else 223.2, .6), (252.1, .7), (253.4, .5), (267.1, .7), (S("d5b"), .5), (317, .4), (342.5, .7), (344.3, .7), (376.2, .4), (385.9, .4), (404.9, .5), (420.75, .7), (W("n41", "coopers"), .6), (434.2, .7), (462.2, .5), (475.2, .4), (481.6, .4), (496.2, .6), (505.6, .7), (516.8, .5), (531.2, .5), (549.8, .7), (561.5, 1.)): F(boom(), v, .42 * g)
    for a, b, g in ((9.2, 12.2, .28), (23.6, 25.3, .4), (68.6, 70.7, .4), (194.6, 196.0, .35), (264.6, 267.05, .4), (281.2, 284.25, .5), (353.4, 355.9, .4), (418.6, 420.0, .3), (503.6, 505.6, .4), (547.6, 549.7, .4)): F(riser(b - a), a, .30 * g)
    # ------------------------------------------------------------ 1: the jump, the money, the airport, the note
    F(thunder(6, .8, 3), -.95, .55, .3); F(thunder(6, .6, 5), 1.95, .5, -.3); F(step_("metal", 2), -.4, .3); F(step_("metal", 3), .35, .35)
    F(whoosh(2.4, 120, 1500), .5, .8); F(jetpass(6., .12, 70, 1700, 2600, 11), .5, .5, .2); F(flap(7.2, 12, 14), 1.4, .35, .15); F(lp(nz(3, 14), 240) * np.linspace(1, 0, ns(3)) ** 2, 9.4, .4)
    F(modal(2.6, [(m2f(86), .3, .7), (m2f(86) * 2.76, .08, .3)]), 12.0, .16); F(boom(2.4, 58, 30), 12.4, .35)
    F(paper(.7, 15), 13.3, .10); [F(step_("sand", 16 + k) * .9, v, .25, .2 * (-1) ** k) for k, v in enumerate((16.7, 17.3, 17.9))]; F(paper(.6, 19), W("n03", "touch"), .22); F(thud(70, .5), W("n03", "touch"), .3)
    F(chime(.8), 28.35, .16, -.3); [F(step_("hall", 30 + k), 28.2 + k * .52, .10 + .012 * k, .1 * (-1) ** k) for k in range(9)]; F(jetpass(5, .5, 80, 700, 1300, 31), 30.2, .10, .4)
    F(paper(.5, 32), W("n05", "20") - .1, .3); F(paper(.6, 33), 38.1, .3, -.2); F(thud(120, .3), 38.75, .12)
    pen = lambda a, b, g=.07, s=0: F(bp(nz(b - a, a + s), 1700, 5200) * np.clip(.55 + .45 * np.sin(TAU * 6.4 * tt(b - a)), 0, 1) * hump(b - a, .05, .08), a, g)
    pen(41.0, 42.95); [F(step_("carpet", 40 + k), 46.0 + k * .5, .22, .1 * (-1) ** k) for k in range(5)]; F(thud(74, .6), 48.75, .35); F(clunk(260), 49.35, .16)
    F(clunk(420), 54.7, .12); F(jetpass(4.2, .35, 70, 1600, 2300, 41), 57.0, .8); F(paper(.7, 42), W("n08", "note") - .3, .3); F(paper(.45, 43), W("n08", "drops"), .34); F(thud(150, .25), W("n08", "her") - .05, .16)
    for k in range(2): F(clunk(330 + 60 * k), W("n09", "briefcase") - .25 + .22 * k, .42)
    F(groan(1.3, 320, 44, 34), W("n09", "briefcase") + .3, .10); d = 5.5; F((np.sin(TAU * 120 * tt(d)) * .5 + np.sin(TAU * 240 * tt(d)) * .2) * hump(d, .8, .6), 77.0, .05); F(crackle(.9, 22, 1800, 7000, 45), W("n09", "wire"), .12)
    # ------------------------------------------------------------ 2: Tina, the demands, the circling
    [F(step_("carpet", 50 + k), 82.4 + k * .48, .2, .1 * (-1) ** k) for k in range(7)]; F(thud(90, .4), 85.7, .2); F(clunk(380), 91.3, .3, .3); F(clunk(500), 97.35, .2)
    for k, w_ in enumerate((102.0, 104.15, 104.45, 105.5, 105.85)): F(thud(62 + 9 * k, .7), w_, .5 if k == 0 else .36, (-.5, -.1, .1, .3, .5)[k])
    F(thunder(5, .25, 55), 106.9, .35); F(thunder(5, .3, 56), 113.0, .25, .4); F(jetpass(6.4, .45, 70, 1100, 1900, 57), 119.0, .6); F(jetpass(4, .5, 70, 900, 1700, 58), 122.8, .5, -.3)
    b0 = S("n14") - .4 - .3
    for k in range(5): v = b0 + k * .95; F(thud(110, .3), v + .14, .16, -.3); F(paper(.3, 60 + k), v + .35, .14); F(thud(80, .35), v + .95 * .74, .3, .1)
    b2 = W("n14", "and") - .15
    for k in range(3): F(shutter(65 + k), b2 + k * .62 + .62 * .42, .45); F(paper(.2, 70 + k), b2 + k * .62 + .05, .12)
    d = 2.7; F(np.convolve(impulse_train(np.arange(0, d, 1 / 18), d)[:ns(d)], bp(nz(.03, 6), 700, 4800) * E(.03, .001, .006), "full")[:ns(d)] * hump(d, .1, .2), W("n14", "single") - .2, .35)
    F(clunk(520), 137.45, .3); F(bp(nz(1.4, 71), 300, 2400) * E(1.4, .12, .25), 137.55, .25); F(whoosh(1.6, 300, 1400), 139.9, .08); F(thud(60, .8), W("n15", "angry"), .5)
    # ------------------------------------------------------------ 3: on the ground
    F(jetpass(4.6, .35, 60, 1500, 2100, 75), 160.3, .8); F(bp(nz(.9, 76), 900, 3600) * E(.9, .02, .2), 161.45, .35, .1); F(thud(48, 1.2), 161.4, .6); F(whoosh(2.4, 90, 900), 161.8, .4)
    [F(step_("metal", 80 + k), 167.25 + k * .33, .24, .25) for k in range(6)]; F(thunder(5, .2, 81), 165.2, .25)
    for k in range(12): v = 169.2 + k * .6; F(bp(nz(.46, 82 + k), 220, 1900) * hump(.46, .1, .2), v, .30, .1 * (-1) ** k); F(step_("carpet", 90 + k), v + .28, .16)
    F(paper(.9, 95), 177.0, .28); F(thud(74, .5), 177.7, .28); [F(step_("metal", 100 + k), 178.8 + k * .21 + R.uniform(-.03, .03), .13, R.uniform(-.2, .3)) for k in range(13)]
    for k, v in enumerate((183.75, 184.5, 184.95)): F(thud(66, .7), v, .45, (-.2, .1, .3)[k]); F(clunk(170), v + .03, .2, (-.2, .1, .3)[k])
    F(paper(.6, 103), W("n19", "sheet") - .1, .3); F(paper(.4, 104), W("n19", "need"), .2)
    for k, v in enumerate((W("n20", "sewn"), W("n20", "sewn") + .3, W("n20", "shut"))): F(groan(.4, 420, 105 + k, 60), v, .22); F(snap(260 + 30 * k, k), v + .1, .10)
    pen(200.4, 201.0); pen(201.4, 202.2); pen(202.6, 204.0); pen(204.2, 204.65); F(clunk(300), 205.75, .3); F(bp(nz(1.4, 108), 500, 4200) * hump(1.4, .15, .3), 207.9, .22)
    F(groan(3.4, 86, 109, 15, .05), W("n21", "rear") - .3, .5); F(clang(120, 2.4, .7, 110), 214.7, .3); F(whoosh(3, 100, 900), 213.4, .35)
    F(jetpass(6.6, .43, 60, 2000, 2500, 111), 225.3, .8); F(thunder(6, .8, 112), W("n22", "storm"), .55); F(thunder(5, .4, 113), S("n22") + .95, .4, -.4)
    # ------------------------------------------------------------ 4: the last person who saw him; the cut-open plane
    F(crackle(2.4, 6, 600, 3000, 120), 240.2, .06); [F(step_("carpet", 121 + k), 242.4 + k * .5, .18, .1 * (-1) ** k) for k in range(5)]; F(bp(nz(.8, 126), 500, 4200) * hump(.8, .1, .2), 245.0, .16)
    F(groan(1.1, 260, 127, 40), W("n24", "tied"), .16); F(bp(nz(1.6, 128), 450, 4000) * hump(1.6, .2, .3), 249.7, .3); F(clunk(90), 252.05, .5)
    F(whoosh(2.4, 100, 1200), 253.2, .5); F(clunk(140), W("n25", "locked"), .5); F(whoosh(3.4, 80, 800), 259.8, .4); F(flap(3.4, 130, 9), 262.4, .16, .2)
    F(clunk(620), W("n26", "red") + .95, .5); d = .9; F(np.sign(np.sin(TAU * 520 * tt(d))) * .3 * hump(d, .01, .05), W("n26", "red") + 1.0, .10); F(groan(2.4, 74, 131, 12, .05), W("n26", "stairs") - .1, .5)
    for v in (S("d5a") - .3, E_("d5a") + .1, S("d5b") - .22, E_("d5b") + .12): F(bp(nz(.12, v), 900, 3600) * hump(.12, .005, .03), v, .25); F(clunk(700), v, .14)
    F(clunk(240), 279.15, .55); [F(groan(.35, 520, 135 + k, 45), 279.5 + k * .95, .10 * .8 ** k, .3 * (-1) ** k) for k in range(4)]; F(thud(130, .3), 279.4, .2)
    # three flashes: he is there, he turns, he is gone. Nothing else sounds
    for k, v in enumerate((284.3, 286.8, 289.4)): F(thunder(6. if k == 2 else 3.4, 1., 140 + k), v + .02, (1.05, 1.1, 1.35)[k], (-.15, .15, 0)[k])
    [F(tick(1., 2100 if k % 2 else 2500), 291.3 + k * .5, .30) for k in range(4)]; kick = W("n28", "kicks")
    F(boom(4, 92, 30), kick - .02, 1.1); F(groan(3.4, 64, 145, 12, .15), kick, .9); F(crackle(1.8, 60, 300, 3200, 146) * E(1.8, .01, .5), kick, .5); [F(clang(300 + 90 * k, .5, .3, 147 + k), kick + .12 + k * .11, .10, R.uniform(-.5, .5)) for k in range(6)]; F(groan(2.6, 96, 153, 18), 295.3, .35)
    F(thud(66, .8), W("n29", "door") + .1, .3); x = 307.0; k = 0
    while x < 311.2: F(tick(1., 2100 if k % 2 else 2500), x, .26); x += max(.09, .5 - (x - 307.0) * .1); k += 1
    d = 4.4; F(clang(170, 2.4, 1, 160), 316.75, .4); F((resbank(nz(d, 161), [(310, 9, 1.), (640, 11, .8), (1180, 12, .4)]) * 2.4 + crackle(d, 90, 700, 4200, 162) * .7) * hump(d, .1, 1.6), 316.7, .36, -.2)
    F(bp(nz(.9, 163), 500, 4200) * hump(.9, .1, .2), W("n30", "open") - .1, .3); [F(clunk(330 - 20 * k), 321.7 + k * .55, .22, (-.2, .2, -.1, .1, 0)[k]) for k in range(5)]
    F(paper(.6, 165), W("n31", "note"), .24); F(paper(.3, 166), W("n31", "match"), .2); F(thud(120, .4), W("n31", "tie"), .2); F(snap(900, 7), W("n31", "clip"), .16); F(paper(.9, 167), W("n31", "cut"), .3)
    # ------------------------------------------------------------ 5: the fall; the search
    F(whoosh(3, 160, 2200), 344.1, .7); F(flap(11, 170, 15), 344.4, .24, .1); F(thunder(6, .5, 171), W("n33", "cloud"), .5, .3); F(whoosh(3.4, 100, 900), 350.2, .5); F(modal(3, [(m2f(50), .4, 1.2), (m2f(57), .2, .9)]), 355.9, .2)
    [F(step_("leaf", 180 + k), 356.5 + k * .23 + R.uniform(-.05, .05), .16, R.uniform(-.6, .6)) for k in range(10)]; F(splash(2.4, .8, 190), 358.75, .3); F(bubbles(3, 20, 160, 800, 191), 358.9, .3); [F(ping(860, 3.4), v, .10, p) for v, p in ((359.5, -.2), (361.0, .2))]; F(lp(signal.sawtooth(TAU * 47 * tt(3)), 260) * hump(3, .4, .4), 358.8, .14)
    F(jetpass(4.4, .3, 60, 2600, 3000, 192), 361.6, 1.1); F(shutter(193), W("n34", "photograph"), .4); F(shutter(194), W("n34", "route") + .1, .35)
    F(bp(nz(1.6, 195), 150, 1400) * hump(1.6, .2, .3) + 0, W("n35", "push"), .5); F(groan(1.6, 150, 196, 26), W("n35", "heavy") - .2, .3); F(whoosh(1.4, 150, 1500), W("n35", "stairs") - .1, .4); k2 = W("n35", "kicks"); F(boom(3.4, 92, 30), k2, 1.); F(groan(2.6, 64, 197, 12, .15), k2, .7); F(whoosh(2.6, 90, 700), 374.3, .3)
    for k, v in enumerate((W("n36", "body"), W("n36", "parachute"), W("n36", "briefcase"))): F(bell(74 - 3 * k, 2.4), v, .10); F(whoosh(.7, 300, 1500), v - .3, .10)
    F(paper(.6, 198), 380.7, .25); F(modal(.6, [(1900, .2, .1), (3100, .1, .06)]), 382.4, .10); F(paper(.4, 199), 384.7, .2)
    for k, v in enumerate((390.7, 391.6, 392.45, 393.3, 394.1)): F(whoosh(.6, 200, 1800), v - .5, .14, (-.6, -.3, 0, .3, .6)[k]); F(canopy(200 + k * 2), v + .1, .45, (-.6, -.3, 0, .3, .6)[k])
    [F(step_("leaf", 211 + k), 395.5 + k * .28, .14, R.uniform(-.5, .5)) for k in range(6)]; F(paper(.7, 215), 398.2, .2)
    a, d = 402.0, 2.95; t = tt(d); u = t / d; F(modal(d, [(3150, .5, 1.6), (4870, .3, 1.1), (6420, .15, .7)]) * (.35 + .65 * np.abs(np.sin(phase(5 + 24 * u ** 2.2)))) * (1 - u) ** .5, a, .16)
    # ------------------------------------------------------------ 6: the beach
    [F(whoosh(.62, 160, 700), 405.25 + k * .465, .12, .4 * (-1) ** k) for k in range(8)]; [F(tick(1., 2300), 405.25 + k * .465, .16) for k in range(8)]; F(bell(74, 2.6), 409.05, .14)
    [F(step_("sand", 220 + k), 411.3 + k * .27, .15, R.uniform(-.4, .3)) for k in range(9)]; F(thud(110, .4) + clunk(190)[:ns(.3)].sum() * 0, 413.6, .2, .3)
    for k, v in enumerate((416.0, 416.9, 417.7, 418.4)): F(bp(nz(.6, 230 + k), 700, 4600) * hump(.6, .2, .3), v, .16, .15 * (-1) ** k)
    c_ = W("n40", "catches") + .05; F(bp(nz(.75, 235), 700, 4600) * hump(.75, .3, .05), c_ - .75, .3); F(thud(64, .7), c_, .6); F(paper(.5, 236), c_ + .02, .4); F(crackle(3, 9, 400, 2600, 237), 421.8, .14); F(snap(300, 9), W("n40", "rubber"), .14)
    # ------------------------------------------------------------ 7: the numbers, the map
    a1, b1 = T["numbers1"], W("n41", "its") - .1
    [F(tick(1., 2600), a1 + k / 9, .14) for k in range(int((b1 - a1) * 9))]; F(bell(81, 2.2), b1 + .02, .16); F(thud(80, .5), b1, .3)
    a2, b2_ = W("n41", "still") - .2, W("n41", "it", 2) + .2; [F(tick(1., 2300 + 8 * k), a2 + (b2_ - a2) * k / 40, .08) for k in range(40)]
    for k, v in enumerate((W("n42", "complete") - .15, W("n42", "complete") + .3, W("n42", "10") - .3)): F(thud(78 - 12 * (k == 2), .7), v, .5); F(paper(.25, 240 + k), v, .18)
    F(whoosh(1.4, 150, 1300), 446.5, .22); F(jetpass(3.4, .5, 90, 900, 2100, 243), W("n43", "this") - .25, .28); F(whoosh(1.2, 200, 1600), 450.3, .18); F(splash(1.6, .5, 244), W("n43", "here"), .16); F(bubbles(3.6, 16, 200, 900, 245), 453.6, .2)
    [F(whoosh(.8, 120, 700), 454.4 + k * 1.0, .2) for k in range(2)]; F(whoosh(2.2, 150, 1200), 457.6, .2); [F(step_("leaf", 250 + k), 459.3 + k * .42, .15, .2 * (-1) ** k) for k in range(7)]
    F(crackle(2.4, 5, 400, 2200, 258), 464.6, .12); F(splash(1.8, .5, 260), T["clues2"] - .05, .3); F(bubbles(4.6, 18, 180, 900, 261), T["clues2"], .3); r0 = W("n45", "rotted") - .5; F(snap(240, 11), r0 + .05, .5, -.2); F(snap(290, 12), r0 + .42, .5, .2); F(paper(1., 262) * .6, r0 + .8, .12)
    F(bp(nz(.7, 263), 500, 3200) * hump(.7, .1, .3), 476.9, .22); F(thud(80, .5), 477.5, .2)
    # ------------------------------------------------------------ 8: the microscope, the unknown place, the lost evidence
    F(clunk(520), 485.2, .14); [F(tick(1., 1500), 487.6 + k * .13, .16) for k in range(6)]; F(clunk(640), 489.2, .16); F(riser(1.2, 200, 1600), 489.3, .10); F(whoosh(1.6, 200, 2400), 490.0, .3)
    [F(bell((86, 89, 93, 84, 88, 91)[k % 6], 2.4), 490.8 + k * .52, .035, .6 * np.sin(k * 2.1)) for k in range(9)]; F(bell(77, 2.6), W("n47", "may"), .16); F(bell(81, 2.6), W("n47", "june"), .16); F(thud(58, 1.2), W("n47", "november"), .5)
    F(groan(1.7, 240, 270, 24), 499.6, .16, .4); F(groan(1.3, 310, 271, 28), 502.6, .12, -.4); [F(thud(56, .5) + groan(.5, 280, 272 + k, 34) * .3, 504.75 + k * .62, .34, .5 - .3 * k) for k in range(2)]
    o_ = T["evidence2"]; F(clunk(220), o_ + .1, .35); F(drawer(.95, 280), o_ + .15, .5); q_ = W("n49", "own"); F(drawer(1.35, 281), q_ - .1, .45); F(clang(150, 1.6, .7, 282) + np.pad(thud(70, .7), (0, ns(1.6) - ns(.7))), q_ + 1.25, .28); [F(bell(69 - k, 1.6), W("n49", "no") + k * .07, .03, .5 * np.sin(k)) for k in range(8)]
    st_ = W("n50", "stopped") - .15; [F(clunk(150 - 8 * k) + 0, st_ + .04 + k * .3, .55, (.1, -.1, .1, -.1, .1, 0)[k]) for k in range(6)]; [F(thud(60, .9), st_ + .04 + k * .3, .3) for k in range(6)]
    F(thunder(6, .3, 290), 532.9, .4, .3); F(clunk(560), W("n51", "night") - .02, .5); F(boom(2.6, 52, 28), W("n51", "night"), .4); F(splash(1.6, .35, 291), 541.0, .12); F(bubbles(3.4, 10, 260, 900, 292), 541.2, .16); [F(step_("sand", 293 + k), 545.0 + k * .5, .12, -.4 + .14 * k) for k in range(6)]
    F(flap(5.4, 300, 9), 549.1, .22); [F(tick(1., 2500), 549.58 + 1.45 * (1 - (1 - k / 34) ** 1.6), .12) for k in range(34)]; F(thud(60, 1.), 551.1, .4); F(paper(.6, 301), 554.5, .18)
    F(drawer(.8, 302), 556.6, .35); [F(modal(.5, [(R.uniform(3200, 5200), .4, .09), (R.uniform(6000, 8000), .2, .05)]), 556.95 + k * .06 + R.uniform(0, .04), .09, R.uniform(-.6, .4)) for k in range(12)]; F(paper(.4, 303), 559.2, .14)
    print("fx", round(time.time() - T0), flush=True)

    # ------------------------------------------------------------ beds follow the pictures
    BED = dict(open="lake .5", portland="hall .6", seat="cabin .4", note="cabin .55", case="cabin .5", tina="cabin .55", ransom="tarmac .6", circle="cabin .6", bank="lab .45", grudge="cabin .5", land="tarmac .8", bag="cabin .35", chutes="cabin .35", orders="cabin .35", plan="cabin .4", storm="cockpit .6", sent="cabin .55", curtain="cabin .55", plane="jetair .8", red="cockpit .65", flash="gale .9", bump="cockpit .65", reno="cabin .22", fall="fall .8", search="woods .6", test="jetair .7", nothing="deepwoods .5", five="woods .5", odds="deepwoods .5", beach="lake .55", numbers="lab .4", map="lab .4", clues="lake .45", algae="lab .5", unknown="attic .8", evidence="lab .45", closed="lab .6", ends="rainlake .75", questions="lake .55", last="lab .3")
    ONE = dict(open1="storm 1.1", note1="jetair .9", tina6="cockpit .6", ransom1="rain .5", ransom5="cabin .5", circle1="jetair .7", circle2="rain .7", bag3="tarmac .8", orders2="cockpit .5", orders3="cabin .35", plan1="jetair .8", plan2="cockpit .55", storm1="tarmac 1.", storm3="cockpit .55", plane1="jetair .85", red2="cockpit .65", red4="gale .8", red5="gale .7", red6="gale .75", bump2="jetair 1.", bump8="cockpit .5", reno1="tarmac .75", search2="under .9", search3="jetair .9", test2="jetair .9", test3="cockpit .6", test4="deepwoods .5", nothing2="lab .35", nothing3="lab .3", five2="woods .55", odds2="deepwoods .4", map3="deepwoods .5", clues2="under 1.", ends2="night .6", questions1="lake .7", last2="lab .3", last3="lab .28")
    segs = []
    for tag, a, b in SHOT:
        k = ONE.get(tag) or BED[tag.rstrip("0123456789")]; k, lv = k.split(); lv = float(lv)
        if segs and segs[-1][0] == k and segs[-1][3] == lv: segs[-1][2] = b
        else: segs.append([k, a, b, lv])
    for k, a, b, lv in segs:
        z = loops[k]; d = b - a + .5; n = ns(d); off = int(R.integers(0, z.shape[1])); y = np.take(z, np.arange(off, off + n), axis=1, mode="wrap"); f = np.minimum(1, np.minimum(np.arange(n), np.arange(n)[::-1]) / ns(.35)); place(beds, y * f, max(0, a - .25 + LEAD), .02 * lv)
    q = np.arange(N) / SR - LEAD; AU = lambda pts: np.interp(q, [p[0] for p in pts], [p[1] for p in pts])
    beds *= AU([(-1.2, 0), (-.9, 1), (8.4, 1), (11.9, .15), (12.4, .2), (13.4, 1), (283, 1), (284.2, .45), (290.6, .4), (291.4, 1), (355.4, 1), (355.95, .1), (356.4, 1), (560.5, 1), (562, .5), (567, .3), (569.6, 0)])
    mus *= AU([(283.2, 1), (284.0, .0), (291.2, 0), (291.4, 1), (567.5, 1), (569.7, 0)]); fx *= AU([(568, 1), (569.6, 0)])

    # ------------------------------------------------------------ voice, ducking, master
    vo, sr = read_wav(f"{EP}/voice/vo.wav"); vo = st(vo) if vo.shape[0] == 1 else vo; vo = vo if sr == SR else signal.resample_poly(vo, SR, sr, axis=1); y = np.zeros((2, N)); i0 = ns(LEAD); m = min(vo.shape[1], N - i0); y[:, i0:i0 + m] = vo[:, :m]; vo = y
    vo = peq(peq(hp(vo, 66), 170, 1.2, .8), 3400, 1.8, .9); vo = vo * dbg(-16.0 - integrated(vo)); mono = vo.mean(0)
    env = np.sqrt(np.maximum(0, signal.oaconvolve(mono ** 2, np.ones(ns(.05)) / ns(.05), "same"))); key = np.clip(env / .03, 0, 1); a1 = np.exp(-1 / (.35 * SR / 64)); k64 = key[::64]; sm = np.zeros_like(k64); acc = 0.
    for i, v in enumerate(k64): acc = max(v, a1 * acc + (1 - a1) * v); sm[i] = acc
    duck = np.interp(np.arange(N), np.arange(len(sm)) * 64, sm)
    ir = make_ir(3.0, 5); wet = lambda x: np.stack([signal.oaconvolve(x[c], ir[c])[:N] for c in range(2)]); mus = hp(mus + .28 * wet(mus), 28); fx = hp(fx + .16 * wet(fx), 26)
    loops.clear(); print("levels raw", [round(integrated(x), 1) for x in (mus, fx, beds)], flush=True)
    mus *= dbg(-24.5 - integrated(mus)); fx *= dbg(-21.5 - integrated(fx)); beds *= dbg(-31.0 - integrated(beds)); mus *= dbg(-4.5) ** duck; fx *= dbg(-4.5) ** duck; beds *= dbg(-3.) ** duck
    # speech guard: wherever music + effects come within 11 dB of a line (300-4000 Hz, half a second at a time), step them back for that line only
    guard = np.zeros(N // 480 + 2); sp = lambda x: signal.sosfilt(signal.butter(2, [300, 4000], "band", fs=SR, output="sos"), x); vb, nb = sp(mono), sp(mus.mean(0) + fx.mean(0) + beds.mean(0)); rms = lambda v: 20 * np.log10(np.sqrt((v ** 2).mean()) + 1e-9)
    for i, (a, b, *_r) in L.items():
        lv = rms(vb[ns(a + LEAD):ns(b + LEAD)])
        for c in np.arange(a, b, .25):
            cut = 11 - (lv - rms(nb[ns(c + LEAD):ns(c + LEAD + .5)]))
            if cut > 0: q = slice(int((c + LEAD - .05) * 100), int((min(c + .5, b) + LEAD) * 100)); guard[q] = np.minimum(guard[q], -min(cut, 11))
    guard = np.convolve(np.pad(guard, 15, "edge"), np.hanning(31) / np.hanning(31).sum(), "valid")[:len(guard)]; g_ = dbg(1) ** np.interp(np.arange(N), np.arange(len(guard)) * 480, guard); mus *= g_; fx *= g_; beds *= g_; del vb, nb; print("guarded seconds", round(float((guard < -1).sum() / 100), 1), "deepest", round(float(guard.min()), 1))
    mix = vo + mus + fx + beds; mix *= np.clip((DUR - np.arange(N) / SR) / .8, 0, 1); mix = np.tanh(mix * 1.1) / 1.1; mix *= dbg(-14.3 - integrated(mix)); lim = dbg(-2.6)
    if np.abs(mix).max() > lim:
        from scipy.ndimage import minimum_filter1d, uniform_filter1d
        g = np.minimum(1, lim / np.maximum(np.abs(mix).max(0), 1e-9)); w = ns(.004); mix = mix * uniform_filter1d(minimum_filter1d(g, 2 * w + 1), 2 * w + 1)
    write_wav(f"{B}/ep4music.wav", mus * dbg(3), 16); os.makedirs(f"{EP}/audio", exist_ok=True); write_wav(f"{EP}/audio/mix.wav", mix, 16); np.save(f"{B}/ep4bus.npy", np.stack([x.mean(0)[::4] for x in (vo, mus, fx, beds, mix)]).astype(np.float32))
    lv = [integrated(x) for x in (vo, mus, fx, beds)]; del vo, mus, fx, beds
    import resource; print("peak memory MB", resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024); print("LUFS %.1f peak %.1f | voice %.1f music %.1f fx %.1f beds %.1f | %ds" % (integrated(mix), true_peak(mix), *lv, time.time() - T0))
