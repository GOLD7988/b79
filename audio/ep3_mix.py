# Episode 3 (Lake Peigneur): original score + synthesised sound effects + narration. python3 audio/ep3_mix.py -> episodes/03-lake/audio/mix.wav
# dsp.py / instruments.py: MIT, from github.com/mromidev/claude-animated-shorts. Score and cues are ours.
import os, sys, json, time
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from dsp import *
from instruments import pad, m2f, timpani
from scipy import signal
from multiprocessing import Pool
LEAD = 1.2; DUR = 544.4; N = ns(DUR); EP = "episodes/03-lake"; B = "/tmp/claude-0/s/427650275901/scratchpad"
L = json.load(open(f"{EP}/voice/lines.json")); SHOT = json.load(open(f"{EP}/shots.json"))
S = lambda i: L[i][0]; E_ = lambda i: L[i][1]; T = {t: a for t, a, b in SHOT}
def W(i, w, k=1):
    c = 0
    for q, a, b in L[i][3]:
        if "".join(x for x in q.lower() if x.isalnum()).startswith(w):
            c += 1
            if c == k: return a
    raise KeyError((i, w, k))
E = lambda d, a, tau: np.minimum(1, tt(d) / max(a, 1e-4)) * np.exp(-np.maximum(0, tt(d) - a) / tau)
nz = lambda d, s=1: rng(int(abs(s) * 977) % 99991).standard_normal(ns(d))
hump = lambda d, a, b: np.minimum(1, np.minimum(tt(d) / a, (d - tt(d)) / b)).clip(0, 1)

# ---------------------------------------------------------------- instruments
def felt(f, vel=.6, d=5., seed=1):
    t = tt(d); r = rng(seed); y = np.zeros_like(t)
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + .0004 * k * k)
        if fk > 9000: break
        for dt in (-.5, .5): y += vel ** (1 + .22 * k) / k ** 1.5 * .5 * np.sin(TAU * fk * 2 ** (dt * 1.3 / 1200) * t + r.uniform(0, 6.28)) * np.exp(-t * (.5 + .32 * k) * (f / 220) ** .45)
    y *= np.minimum(1, t / .006); th = bp(r.standard_normal(ns(.09)), 90, 700) * E(.09, .002, .02) * .10 * vel; y[:len(th)] += th
    return fades(y, .001, .3)
def cello(f, d, v=.5, seed=3):
    """slow bowed low string: saw stack with vibrato that grows, soft bow noise"""
    t = tt(d); r = rng(seed); c = 9 * np.minimum(1, t / 1.4) * np.sin(TAU * 4.9 * t + r.uniform(0, 6)) + 4 * smooth_noise(len(t), r, 1.2); ph = phase(f * 2 ** (c / 1200)); y = np.zeros_like(t)
    for k in range(1, 22):
        if k * f > 5200: break
        y += np.sin(k * ph + r.uniform(0, 6)) / k ** 1.05 / (1 + (k * f / 1300) ** 2) * (1.5 if 180 < k * f < 420 else 1)
    return (y + bp(r.standard_normal(len(t)), 700, 3000) * .03) * hump(d, min(.7, d * .3), min(1.1, d * .35)) ** 1.3 * v * .5
def boom(d=3.5, f0=78, f1=31, g=1.):
    t = tt(d); f = f1 + (f0 - f1) * np.exp(-t * 7); return (np.sin(phase(f)) * np.exp(-t * 1.35) * np.minimum(1, t / .004) + lp(nz(d, f0), 140) * .5 * np.exp(-t * 3)) * g
def riser(d, lo=120, hi=2600):
    u = np.linspace(0, 1, ns(d)); x = nz(d, lo); return (bp(x, lo, lo * 3) * (1 - u) + bp(x, hi * .5, hi) * u) * u ** 2.4
def whoosh(d, lo=250, hi=1600): return bp(nz(d, lo + d), lo, hi) * np.sin(np.pi * np.linspace(0, 1, ns(d))) ** 2
def groan(d, f=90, seed=1, rate=17, bend=.12):
    """big steel under load: stick-slip pulses through plate resonances, pitch sagging"""
    r = rng(seed); n = ns(d); u = np.linspace(0, 1, n); q = rate * (1 + .5 * smooth_noise(n, r, 1.5)) * (1 - bend * 2 * u); s = np.diff(np.floor(np.cumsum(q) / SR), prepend=0) * r.uniform(.4, 1, n); x = lp(s * 30 + r.standard_normal(n) * .05, 2600)
    y = resbank(x, [(f, 14, 1.), (f * 1.52, 22, .8), (f * 2.37, 28, .7), (f * 3.71, 30, .5), (f * 5.9, 34, .3)]); g = np.sin(phase(f * 2.0 * (1 + bend * np.sin(TAU * .37 * tt(d) + seed) - bend * u))) * (.5 + .5 * smooth_noise(n, r, 4)); y = y / (np.abs(y).max() + 1e-9) + .22 * g * (np.abs(lp(y, 30)) / (np.abs(lp(y, 30)).max() + 1e-9))
    return y * hump(d, d * .25, d * .35)
def splash(d=3., size=1., seed=5): return (lp(nz(d, seed), 1500 / size ** .5) * E(d, .03 * size, .5 * size) + bp(nz(d, seed + 1), 1800, 7500) * E(d, .10 * size, .75 * size) * .45) + boom(d, 100 / size, 42 / size ** .5) * .7
def clang(f=300, d=1.6, v=1., seed=1): r = rng(seed); return (modal(d, [(f * q, a, t) for q, a, t in ((1, .6, .5), (1.47, .4, .35), (2.09, .35, .3), (2.94, .25, .2), (4.3, .18, .12), (6.1, .1, .08))], r) + np.pad(bp(r.standard_normal(ns(.03)), 1500, 7000) * E(.03, .0005, .006) * .7, (0, ns(d) - ns(.03)))) * v
def thud(f=80, d=.5): return modal(d, [(f, .8, .07), (f * 2.2, .35, .04), (f * 4.6, .15, .02)]) + lp(nz(d, f), 700) * E(d, .002, .03) * .4
def clunk(f=130): return modal(.3, [(f, .6, .05), (f * 2.3, .4, .03), (f * 5.1, .2, .015)]) + bp(nz(.3, 4), 1200, 4500) * E(.3, .0005, .008) * .5
def crackle(d, rate, lo=900, hi=6000, seed=2):
    r = rng(seed); q = np.sort(r.uniform(0, d, max(1, int(rate * d)))); return np.convolve(impulse_train(q, d, r.uniform(.15, 1, len(q)) ** 2), bp(r.standard_normal(ns(.02)), lo, hi) * E(.02, .0004, .004), "full")[:ns(d)]
def bubbles(d, rate, lo=220, hi=900, seed=3):
    r = rng(seed); y = np.zeros(ns(d) + ns(.4))
    for a in r.uniform(0, d, int(rate * d)):
        q = r.uniform(.05, .16); f = np.exp(r.uniform(np.log(lo), np.log(hi))); t = tt(q); c = np.sin(phase(f * (1 + .5 * t / q))) * np.exp(-t * 26) * np.minimum(1, t / .004) * r.uniform(.2, 1) ** 2; i = ns(a); y[i:i + len(c)] += c
    return y[:ns(d)]

# ---------------------------------------------------------------- beds: 24 s stereo loops
LOOPS = ["lake", "dusk", "night", "rig", "mine", "flood", "roar", "whirl", "wind", "shaft", "canal", "engine", "falls", "desk", "proj", "under", "salt"]
def bedgen(kind, D=24.):
    r = rng(sum(ord(c) * (i + 3) for i, c in enumerate(kind))); n = ns(D); t = tt(D); w = lambda s=1.: colored(n, r, s); two = lambda f: np.stack([f(), f()]); sl = lambda q, a=.5: 1 + a * smooth_noise(n, r, q)
    lap = lambda rate, g: two(lambda: bubbles(D, rate, 180, 700, int(r.integers(1e6)))) * g
    birds = np.zeros((2, n))
    if kind in ("lake", "dusk"):
        for i in range(12 if kind == "lake" else 5):
            a = r.uniform(0, D - 1.2); f = r.uniform(2300, 4000)
            for j in range(int(r.integers(2, 5))): c = np.sin(phase(f * (1 + .18 * np.sin(np.pi * np.linspace(0, 1, ns(.1))) * r.uniform(-1, 1)))) * np.sin(np.pi * np.linspace(0, 1, ns(.1))) ** 2; place(birds, pan(c, r.uniform(-.8, .8)), a + j * .16, .5)
    def cricket(k, g):
        y = np.zeros((2, n))
        for i in range(k): f = r.uniform(3900, 5200); per = r.uniform(.55, 1.4); q = (signal.square(TAU * t / per, .38) > 0) * (.5 + .5 * np.sin(TAU * r.uniform(26, 34) * t)); y += pan(np.sin(TAU * f * t) * lp(q * 1., 160), r.uniform(-.9, .9)) * g
        return y
    dies = lambda f, g: (lp(signal.sawtooth(TAU * f * t + .5 * np.sin(TAU * 1.1 * t)), f * 8) + lp(w(.5), 220) * .5 * (1 + .6 * np.sin(TAU * f / 2 * t))) * g
    if kind == "lake": y = two(lambda: bp(w(), 150, 1100) * .45 * sl(.25, .6)) + lap(5, .7) + birds
    elif kind == "dusk": y = two(lambda: bp(w(), 150, 900) * .4 * sl(.22, .6)) + lap(6, .7) + cricket(4, .05) + birds * .5
    elif kind == "night": y = two(lambda: bp(w(), 120, 700) * .34 * sl(.25)) + lap(4, .6) + cricket(7, .06)
    elif kind == "rig":
        y = two(lambda: bp(w(), 120, 900) * .22 * sl(.3)) + dies(27, .55) + cricket(3, .03)
        for a in np.arange(.3, D - .5, 1.37): place(y, pan(clang(420, .8, .10, int(a * 9)), .4), a + r.uniform(0, .1))
    elif kind == "mine":
        y = two(lambda: lp(w(), 240) * .55 + bp(w(), 500, 2200) * .06) + sum(a * np.sin(TAU * f * t) for f, a in ((60, .22), (90, .10), (120, .12)))
        for a in r.uniform(0, D - 1, 7): place(y, pan(modal(.5, [(r.uniform(900, 1700), .5, .05)], glide=.3, glide_tau=.02), r.uniform(-.8, .8)), a, .35)
    elif kind == "flood": y = two(lambda: bp(w(), 90, 1700) * .75 * sl(.6, .4) + bp(w(.4), 1800, 6500) * .10) + lap(26, .5) + np.sin(TAU * 60 * t) * .12
    elif kind == "roar": y = two(lambda: lp(w(1.4), 420) * .8 * sl(.5, .3) + bp(w(), 500, 3800) * .28 * sl(.8, .4)) + lap(18, .4)
    elif kind == "whirl": a = two(lambda: lp(w(1.5), 380) + bp(w(), 400, 3400) * .42 * sl(.9, .4)); q = .5 + .5 * np.sin(TAU * t / 6); y = np.stack([a[0] * (.45 + .75 * q) + a[1] * .3, a[1] * (1.2 - .75 * q) + a[0] * .3]) + np.sin(TAU * 36 * t) * .22 * sl(.4)
    elif kind == "wind": y = two(lambda: bp(w(), 140, 900) * .6 * sl(.22, .8) + bp(w(), 1200, 4200) * .10 * sl(.3, 1.)) + reson(w(), 520, 18) * .5 * np.maximum(0, smooth_noise(n, r, .3))
    elif kind == "shaft": x = two(lambda: bp(w(), 60, 2600) * sl(1.4, .4)); y = x * .45 + np.stack([resbank(c, [(74, 12, 1.4), (148, 14, 1.1), (221, 16, .9), (372, 18, .5)]) for c in x]) * 1.1
    elif kind == "canal": y = two(lambda: bp(w(), 180, 2400) * .5 * sl(.5, .4)) + lap(14, .7)
    elif kind == "engine": y = two(lambda: bp(w(), 150, 1500) * .25) + dies(19, 1.) + dies(38, .3) + lap(9, .3)
    elif kind == "falls": y = two(lambda: lp(w(1.2), 500) * .8 + bp(w(.6), 500, 7000) * .55 * sl(1.2, .15))
    elif kind == "desk": y = two(lambda: lp(w(), 300) * .4 + bp(w(), 900, 2400) * .05) + sum(a * np.sin(TAU * f * t) for f, a in ((60, .16), (120, .18))); c = np.convolve(impulse_train(np.arange(.2, D, 1.), D)[:n], bp(nz(.03, 5), 1800, 5200) * E(.03, .0005, .004), "full")[:n]; y = y + pan(c, .4) * .6
    elif kind == "proj": c = np.convolve(impulse_train(np.arange(0, D, 1 / 18), D, .8 + .2 * r.random(int(D * 18) + 1))[:n], bp(nz(.03, 6), 700, 4800) * E(.03, .001, .006), "full")[:n]; y = two(lambda: lp(w(), 260) * .3) + pan(c, -.2) * 1.2 + np.sin(TAU * 110 * t) * .10
    elif kind == "under": y = two(lambda: lp(w(1.6), 190, 3) * 1.) + lap(3, .35) + np.sin(TAU * 41 * t) * .2 * sl(.2)
    elif kind == "salt": y = two(lambda: lp(w(1.8), 150) * .9) + pan(crackle(D, 3, 500, 3000, 9), .2) * .4
    y = y / (y.std() + 1e-9); x = ns(2.); f = np.linspace(0, 1, x); z = y[:, :-x].copy(); z[:, :x] = z[:, :x] * np.sqrt(f) + y[:, -x:] * np.sqrt(1 - f); return kind, z

# ---------------------------------------------------------------- score, narration seconds. C minor; the motif sinks: G Ab G Eb C B
MOTIF = [67, 68, 67, 63, 60, 59]
Cm, Ab, Fm, G_, Eb, Bb, CmA = [36, 48, 55, 60, 63], [32, 44, 51, 60, 63], [41, 48, 53, 56, 60], [31, 43, 50, 55, 59], [39, 46, 51, 55, 58], [34, 46, 53, 58, 62], [36, 48, 55, 58, 62]
LOW, OPEN, RUB, DROP = [24, 36, 43], [36, 48, 55], [36, 43, 48, 49], [36, 42, 48, 54]
# (start, end, chords, seconds per chord, level, warmth)
PADS = [(-1.2, 9.8, [LOW, RUB], 5.5, .75, 420), (9.8, 19.4, [RUB, DROP], 4.8, .85, 520), (19.4, 25.6, [LOW], 6.2, .5, 380), (25.8, 30.3, [Cm], 4.5, 1., 900), (30.4, 47.8, [CmA, Ab, Eb, Bb], 4.35, .55, 760), (47.8, 65, [Fm, Cm, Ab], 5.75, .6, 620), (65, 86.4, [Eb, CmA, Ab, G_], 5.35, .6, 820), (86.6, 95.6, [OPEN], 9, .22, 420), (95.9, 105.2, [LOW, RUB], 4.7, .6, 440),
        (105.2, 116.9, [Cm, Fm], 5.9, .45, 480), (116.9, 123.2, [LOW], 6.3, .3, 380), (123.3, 139.4, [RUB, DROP], 4.05, .6, 560), (139.5, 146.4, [DROP], 6.9, .75, 520), (146.4, 152.4, [LOW], 6, .28, 360), (152.6, 161.4, [Cm, Fm, G_], 2.95, .7, 700), (161.5, 168.7, [Cm, Ab], 3.6, .8, 820), (168.8, 176.2, [Fm, RUB], 3.7, .85, 760), (178.0, 193.4, [LOW, RUB], 5.1, .5, 420),
        (193.5, 209.4, [Fm, Cm, DROP], 5.3, .6, 560), (209.6, 216.9, [Ab, Fm], 3.65, .5, 560), (217, 224.6, [LOW], 7.6, .25, 360), (225, 240.8, [RUB, DROP, G_], 5.3, .65, 640), (240.9, 252.2, [Cm, Fm, Ab], 3.8, .55, 600), (252.3, 261.6, [LOW], 9.3, .25, 360), (261.9, 273.8, [Cm, Ab, Fm, G_], 2.97, .75, 860), (274, 284.6, [Eb, Bb, Ab], 3.55, .85, 1200),
        (285.1, 294.2, [RUB, DROP], 4.55, .8, 620), (294.3, 306.4, [Cm, Fm, DROP], 4.05, .7, 720), (306.6, 315.6, [Ab, OPEN], 4.5, .4, 520), (315.9, 329.2, [Cm, Ab, Fm, G_], 3.33, 1.1, 1300), (336.4, 345.8, [OPEN, [36, 48, 51, 58]], 4.7, .32, 420), (346, 353.6, [LOW, RUB], 3.8, .75, 520), (353.7, 358.4, [Cm], 4.7, 1.1, 1300), (358.9, 370.2, [CmA, Ab, DROP], 3.8, .55, 640),
        (370.4, 377, [LOW], 6.6, .35, 380), (377.1, 380.2, [G_], 3.1, .8, 900), (380.3, 389.8, [Cm, Ab, Eb, Bb], 2.4, 1.1, 1400), (390, 402.2, [Fm, Cm, Eb, Ab], 3.05, .7, 1000), (402.6, 410, [LOW, RUB], 3.7, .5, 420), (410.1, 419.4, [LOW], 9.3, .2, 340), (419.5, 423.3, [RUB], 3.8, .5, 420), (423.4, 436.8, [Cm, Fm], 6.7, .45, 520), (436.8, 446.8, [Ab, G_], 5, .5, 560),
        (446.9, 454.4, [Fm, DROP], 3.75, .6, 600), (454.5, 460.8, [LOW], 6.3, .5, 420), (461, 476, [Cm, Eb, Fm, G_], 3.75, .45, 640), (476.2, 487.2, [RUB, Ab, DROP], 3.67, .55, 560), (487.7, 498.6, [CmA, Ab], 5.45, .5, 760), (498.7, 506.6, [Eb, Bb], 3.95, .65, 980), (506.8, 514.8, [RUB, DROP], 4., .6, 520), (514.9, 521, [Fm, Ab], 3.05, .65, 760), (521, 528.3, [G_, LOW], 3.65, .6, 520), (528.4, 533.5, [LOW], 5.1, .55, 380), (535, 541.2, [Cm], 6.2, .8, 900)]
NOTES = []
def seq(t0, items, v=.5, d=5): [NOTES.append((t0 + a, m, v, .25 * np.sin(a * 3), d)) for a, m in items]
def mot(t0, step, v=.55, o=0): seq(t0, [(i * step, m + o) for i, m in enumerate(MOTIF)], v, 6)
mot(26.2, .62, .75); seq(31, [(0, 67), (2.2, 63), (4.3, 60), (8.7, 62), (10.9, 58), (13, 63)], .42); seq(48.4, [(0, 60), (2.9, 56), (5.7, 55), (8.6, 51), (11.5, 48), (14.4, 43)], .46); seq(65.4, [(0, 70), (2.7, 67), (5.3, 62), (8, 63), (10.7, 60), (13.4, 67), (16, 59)], .42)
seq(95.6, [(0, 36)], .7, 7); seq(152.8, [(0, 60), (1.5, 63), (3, 60), (4.4, 56), (5.9, 59), (7.4, 62)], .42); seq(176.6, [(0, 60), (1.5, 59)], .3, 6); seq(210, [(0, 63), (1.8, 60), (3.6, 56), (5.4, 53)], .4); seq(274.6, [(0, 67), (1.8, 70), (3.5, 74), (5.3, 70), (7, 72), (8.6, 75)], .5)
seq(307, [(0, 60), (2.2, 63), (4.4, 55), (6.6, 60)], .36); mot(331.6, .85, .34); seq(337.2, [(0, 67), (2.4, 63), (4.7, 60), (7, 59)], .34, 7); seq(359.2, [(0, 63), (2, 60), (3.8, 62), (5.7, 59), (7.6, 56), (9.6, 54)], .4); seq(390.4, [(0, 72), (1.5, 75), (3.05, 72), (4.6, 67), (6.1, 70), (7.6, 75), (9.15, 68), (10.7, 60)], .5)
seq(426.4, [(0, 60), (3.9, 59), (7.5, 55)], .42, 6); seq(455.4, [(0, 60), (2.8, 59)], .4, 7); seq(488, [(0, 67), (2.7, 63), (5.4, 60), (8, 48)], .42, 6); mot(499.2, 1.1, .5); seq(515.4, [(0, 72), (1.5, 68), (3.05, 67), (4.6, 63)], .46); mot(535.6, .8, .6, -12)
CEL = [(98, 7, 36), (125.4, 6.4, 37), (132.2, 6.6, 42), (140, 6, 36), (169, 7, 44), (182.4, 8, 36), (193.8, 5, 41), (199, 5.4, 36), (204.8, 4.4, 42), (286, 8, 37), (302, 4.4, 42), (307, 8, 44), (316.2, 6.4, 36), (322.8, 6, 32), (366.6, 3.6, 42), (380.6, 4.6, 36), (385.3, 4.4, 39), (420, 3.2, 37), (430, 6, 41), (448.6, 5.6, 42), (476.8, 5, 44), (484.2, 3, 42), (500, 6, 39), (510.4, 4.2, 42), (521.4, 6.4, 31), (528.6, 5, 36)]
PULSE = [(10.2, 19.2, .9, .35, .6), (123.4, 138.8, 1., .3, .55), (152.6, 161.2, .7, .4, .6), (193.6, 209, .85, .3, .5), (225, 240.6, .75, .45, .7), (241, 252.2, .75, .35, .45), (262, 273.6, .5, .5, .75), (285.4, 294, .8, .4, .7), (299.6, 306.2, .5, .5, .8), (316, 328.8, .625, .5, .95), (380.4, 389.6, .8, .4, .7), (424, 452, 1.5, .3, .32), (461.4, 475.6, 1.25, .28, .3), (507, 514.6, 1., .3, .5), (521, 528, 1.5, .3, .5)]
OST = [(123.4, 139, .5, [36, 48, 36, 49], .12, .26), (193.6, 209, .425, [41, 48, 53, 48], .10, .2), (225, 240.6, .375, [36, 43, 48, 43, 49, 43], .14, .26), (262, 273.6, .25, [36, 48, 43, 48, 39, 48, 43, 48], .16, .3), (299.6, 306.2, .25, [36, 48, 42, 48], .16, .3), (316, 329, .3125, [36, 48, 43, 51, 48, 43], .2, .34), (380.4, 389.6, .4, [36, 48, 51, 55, 51, 48], .16, .28), (424, 452, .75, [48, 55, 60, 51], .09, .12), (461.4, 475.6, .625, [48, 51, 55, 51], .08, .11)]

def job(a):
    k, q = a
    if k == "pad": t0, ch, d, v, w = q; return t0, pad([m2f(n) for n in ch], d + .6, .5, rng(int(abs(t0) * 10 + 99)), min(1.8, d * .35), 2.2, w) * v
    return bedgen(q)

if __name__ == "__main__":
    T0 = time.time(); mus = np.zeros((2, N)); fx = np.zeros((2, N)); beds = np.zeros((2, N)); R = rng(79)
    M = lambda x, v, g=1., p=0.: place(mus, pan(x, p) if np.ndim(x) == 1 else x, max(0, v + LEAD), g)
    F = lambda x, v, g=1., p=0.: place(fx, pan(x, p) if np.ndim(x) == 1 else x, max(0, v + LEAD), g)
    jobs = [("bed", k) for k in LOOPS]
    for a, b, ch, step, v, w in PADS:
        k = 0; t0 = a
        while t0 < b - .3: jobs.append(("pad", (t0, ch[k % len(ch)], min(step, b - t0), v, w))); t0 += step; k += 1
    # beds and pads are slow to make and rarely change: keep them between runs
    import hashlib, inspect
    H = hashlib.md5((repr(jobs) + inspect.getsource(bedgen) + inspect.getsource(pad) + inspect.getsource(bubbles)).encode()).hexdigest()[:10]; C = f"{B}/ep3pads_{H}.npz"
    if os.path.exists(C): z = np.load(C, allow_pickle=True); out = [(k, y) for k, y in zip(z["k"].tolist(), [z[f"y{i}"].astype(float) for i in range(len(jobs))])]
    else:
        with Pool(int(os.environ.get("CPU", 4))) as P: out = P.map(job, jobs, chunksize=1)
        np.savez(C, k=np.array([k for k, _ in out], object), **{f"y{i}": y.astype(np.float32) for i, (_, y) in enumerate(out)})
    loops = {}
    for (k, q), (key, y) in zip(jobs, out):
        if k == "pad": M(y, key, .55)
        else: loops[key] = y
    print("pads", round(time.time() - T0))
    for t0, m, v, p, d in NOTES: M(felt(m2f(m), v, d, int(t0 * 7)), t0, .66, p)
    for a, d, m in CEL: M(cello(m2f(m), d, .55, int(a)), a, .5, -.15)
    n = ns(.6); u = np.arange(n) / SR; th = np.sin(phase(44 + 42 * np.exp(-u * 32))) * np.exp(-u * 8) * np.minimum(1, u / .003)
    for a, b, per, dk, g in PULSE:
        x = a; k = 0
        while x < b - .05: M(th, x, g * .6 * (1 if k % 2 == 0 else dk + .3) * min(1, (x - a) / 3 + .4)); x += per; k += 1
    def ost(f, d=.42): t = tt(d); return fades(sum(np.sin(TAU * f * k * t) / k ** 1.2 / (1 + (k * f / 900) ** 2) for k in range(1, 12)) * np.minimum(1, t / .012) * np.exp(-t * 6), .001, .05)
    for a, b, per, ns_, v0, v1 in OST:
        x = a; k = 0
        while x < b - .05: q = (x - a) / (b - a); M(ost(m2f(ns_[k % len(ns_)])), x, (v0 + (v1 - v0) * q) * (1.3 if k % len(ns_) == 0 else 1), .3 * np.sin(k * 1.7)); x += per; k += 1

    # ------------------------------------------------------------ chapter hits, risers
    for v, g in ((-1.1, .6), (25.8, 1.2), (30.4, .4), (65.0, .5), (95.9, .8), (123.3, .5), (139.5, .5), (161.4, .6), (178.0, .4), (193.5, .5), (225.0, .5), (261.9, .6), (285.1, .7), (315.9, 1.1), (346.0, .5), (358.9, .4), (402.5, .5), (423.4, .35), (454.5, .5), (476.1, .4), (487.7, .35), (506.8, .36), (521.0, .4), (533.55, .85), (535.0, .4)): F(boom(), v, .42 * g)
    for a, b, g in ((22.4, 25.7, .5), (93.4, 95.8, .25), (136.6, 139.4, .45), (283.0, 285.1, .3), (312.8, 315.9, .5), (343.4, 346, .4), (377.4, 380.2, .6), (451.8, 454.4, .35), (530.6, 533.5, .2)): F(riser(b - a), a, .30 * g)
    # ------------------------------------------------------------ 1: the platform goes under
    for a, d, f, g, p, s in ((-1.1, 3.6, 74, .5, .2, 1), (2.2, 3.4, 92, .45, -.2, 2), (4.6, 4.2, 66, .6, .1, 3), (8.4, 3.2, 104, .45, .3, 4), (10.6, 4.4, 58, .6, -.1, 5), (14.4, 3.6, 82, .5, .15, 6)): F(groan(d, f, s), a, .62 * g, p)
    cr = E_("n01") + .35 + 2.3; F(splash(4.6, 1.8, 7), cr, .62); F(clang(150, 2.4, .5, 3), cr + .05, .3); F(crackle(3, 40, 500, 4000, 4), cr + .2, .12)
    for v, f in ((1.6, 260), (3.4, 190), (7.6, 330), (12.9, 210), (15.3, 170)): F(clang(f, 1.8, .6, int(f)), v, .10, R.uniform(-.6, .6))
    F(splash(3, .8, 11), W("n02", "into") - .1, .35); F(bubbles(9, 24, 160, 800, 5), 16.5, .22); F(bubbles(6, 14, 120, 500, 6), 25.2, .22); F(whoosh(2.2, 90, 500), 24.6, .4)
    # 1b: down through the lake, the clay and the salt
    F(splash(2.2, .7, 13), W("n06", "under") + .1, .28); F(bubbles(3, 22, 200, 900, 8), S("n06") + .5, .2); F(lp(nz(9, 9), 160) * hump(9, 2, 2), 51.5, .5); F(crackle(9, 26, 200, 1500, 10) * hump(9, 2, 2), 51.5, .22); F(boom(4, 60, 28), W("n06", "mountain"), .4)
    F(whoosh(3, 80, 600), 63.6, .3); [F(thud(70 + 9 * (k % 3), .4), 66.2 + k * .62, .06, .3 * (-1) ** k) for k in range(18)]
    # ------------------------------------------------------------ 2: the rig
    F(clang(180, 2.6, .8, 21), W("n10", "stopped") - .12, .36); F(groan(2.4, 120, 22, 26), W("n10", "stuck") - .2, .26, .2); F(groan(1.6, 150, 23, 30), 119.4, .22, .2); F(clunk(110), 121.1, .3, -.3)
    F(groan(5.2, 88, 24, 14, .05), 127.2, .30); F(groan(5, 112, 25, 20, -.05), 132.4, .34); [F(modal(.05, [(2600, .5, .006), (4100, .3, .004)]), v, .12) for v in np.cumsum(np.linspace(.34, .10, 46)) + 126.4]
    F(crackle(3, 30, 700, 4500, 26) * np.linspace(.2, 1, ns(3)), 135.2, .3); F(clang(95, 2.2, 1, 27), 138.4, .4)
    for k, v in enumerate((W("n12", "popping"), W("n12", "popping") + .55, W("n12", "popping") + .85, 144.6, 145.4, 146.1, 147.75)): F(thud(54 + 6 * (k % 3), 1.1) + boom(1.1, 110, 44) * .5 + lp(crackle(1.1, 14, 200, 1500, 28 + k) * E(1.1, .004, .16), 1600) * .35, v, .55 if k < 6 else .75, .25 * (-1) ** k)
    F(groan(4.4, 70, 31, 13), 143.2, .5); F(groan(3.4, 62, 33, 11), 149.6, .28); F(groan(4.2, 84, 32, 16), 153.6, .4); [F(modal(.35, [(1500, .3, .09), (2310, .2, .05)]), 154 + k * .31, .05, R.uniform(-.5, .5)) for k in range(9)]
    [F(thud(110, .25), 158.4 + k * .27 + R.uniform(-.03, .03), .20, R.uniform(-.5, .5)) for k in range(12)]
    for v in (W("n14", "cut"), W("n14", "barges")): F(thud(150, .6) + clang(520, .6, .3, 34), v + .05, .5)
    d = 5.6; t = tt(d); F((lp(signal.sawtooth(TAU * 21 * t), 200) + lp(nz(d, 2), 240) * .7) * hump(d, .7, 1.4), 163.2, .22, -.2)
    # the derrick goes over
    fo = W("n15", "derrick"); F(groan(5, 56, 35, 10, .2), fo - .8, .85); F(groan(3.4, 128, 36, 22, .2), fo + .3, .4, .3); F(splash(5, 2., 37), fo + 2.3, .7); F(clang(120, 3, 1, 38), fo + 2.35, .35); F(crackle(3.5, 60, 600, 5000, 39) * E(3.5, .02, 1.), fo + 2.4, .22); F(bubbles(6, 26, 130, 700, 40), 170.4, .24); F(bubbles(3.4, 10, 130, 500, 41), 174, .18)
    # ------------------------------------------------------------ 3: the mine floods
    ban = W("n17", "banging")
    for k, v in enumerate((ban - 1.05, ban - .15, ban + .45, ban + 1.2, ban + 1.9, 193.6, 194.5, 195.1, 196.0, 196.5, 197.2, 197.8, 198.9)): F(np.sum([modal(1., [(f, a, q) for f, a, q in ((108, .6, .16), (187, .5, .2), (301, .35, .14), (522, .2, .08))], rng(k))], axis=0) + thud(74, 1.), v, (.16 + .22 * min(1, k / 7)), .4 * np.sin(k * 2))
    F(whoosh(4, 90, 900), 198.2, .3); F(crackle(4, 34, 400, 2600, 45) * hump(4, .5, 1.5), 205.2, .3); F(thud(52, 1.2), 207.6, .4)
    # lights out and back, three times
    tk = lambda v, on: (F(clunk(90 if on else 70), v, .55), F(fades(lp(signal.square(TAU * 120 * tt(.35)), 2400) * E(.35, .003, .09), .002, .05), v, .10 if on else .05))
    ou = [W("n21", "out", k) for k in (1, 2, 3)] if sum(q[0].lower().startswith("out") for q in L["n21"][3]) >= 3 else [229.2, 230.9, 232.7]; ba = [W("n21", "back", k) for k in (1, 2, 3)]
    for a, b in zip(ou, ba): tk(a, 0); tk(b, 1); F(boom(1.8, 70, 34), a, .4)
    F(boom(3.5, 70, 28), W("n21", "leave") - .05, .5)
    # cage and hoist
    def cage(a, d, g=1.): t = tt(d); F((lp(signal.sawtooth(TAU * 46 * t), 420) * .35 + bp(nz(d, a), 200, 1200) * .3) * hump(d, .5, .6), a, .20 * g); [F(clang(330 + 40 * (k % 3), .5, .3, k), a + k * .29, .13 * g, .3 * (-1) ** k) for k in range(int(d / .29))]
    cage(249.6, 2.6, .7); cage(256.8, 1., .6); F(clang(260, 1.2, .8, 51), 257.3, .3); cage(274.1, 2., 1.); cage(276.2, 2.6, 1.2); F(clang(240, 1.6, .8, 52), 278.6, .3)
    # truck into the water
    d = 10.6; t = tt(d); f = 34 + 16 * np.minimum(1, t / 5) + 5 * np.sin(TAU * .35 * t); F((lp(signal.sawtooth(phase(f)), 340) + lp(nz(d, 53), 300) * .5) * hump(d, .8, 1.), 263.4, .28); F(bp(nz(8.6, 54), 300, 4200) * hump(8.6, 1, 1) * (1 + .5 * np.sin(TAU * 1.7 * tt(8.6))), 265.6, .14); F(modal(.9, [(330, .4, .5), (415, .4, .5), (660, .2, .3)]) * hump(.9, .02, .1), 270.7, .10)
    # ------------------------------------------------------------ 4: the lake goes down the hole
    F(lp(nz(9.2, 55), 420) * np.linspace(.3, 1, ns(9.2)) * hump(9.2, .6, .5), 285.1, .7); [F(thud(48, 1.4) + crackle(1.4, 40, 200, 2200, 56 + k) * E(1.4, .02, .4), v, .7) for k, v in enumerate((W("n25", "growing"), W("n25", "salt", 2) + .3, W("n25", "way") - .1, 293.2))]
    d = 5.4; t = tt(d); F(lp(signal.sawtooth(phase(52 + 4 * np.sin(TAU * .4 * t))), 700) * hump(d, .4, .6), 294.4, .10, .1)
    F(thud(130, .5), 299.3, .5); [F(brush_, 300.2 + k * .34, .12) for k, brush_ in enumerate([whoosh(.3, 700, 3000)] * 3)]; [F(thud(120, .2), 301.9 + k * .19, .22, R.uniform(-.3, .3)) for k in range(9)]
    tr = W("n26", "tree", 2) if sum(q[0].lower().startswith("tree") for q in L["n26"][3]) > 1 else 304.4; F(groan(2.8, 140, 61, 24, .2), tr - .7, .45); F(crackle(2.4, 60, 600, 4200, 62) * hump(2.4, .3, .8), tr - .4, .5); F(splash(2.8, 1.1, 63) * np.minimum(1, tt(2.8) / .25), tr + 1.25, .34)
    for v, s in ((W("n28", "11"), 1.2), (W("n28", "second"), 1.5), (W("n28", "trucks"), .9), (W("n28", "trees"), 1.), (W("n28", "65"), 1.9)): F(groan(2.6, 60 + 20 * s, int(v), 12, .2), v - .5, .55); F(splash(3.4, s, int(v) + 2), v + .7, .5); F(thud(50, 1.2), v + .7, .5)
    F(lp(nz(4, 66), 300) * hump(4, .4, 2), 325.4, .9); F(bubbles(3.4, 9, 90, 340, 67), 329.2, .4); F(boom(5, 52, 24), W("n29", "gone") - .02, .8)
    [F(modal(.6, [(r_, .4, .06)], glide=.3, glide_tau=.02), v, .12, p) for v, r_, p in ((334.4, 760, -.4), (335.9, 920, .5), (340.2, 700, .2), (344.6, 860, -.3))]; [F(bubbles(.5, 12, 90, 300, 70 + k) + thud(90, .5) * .2, v, .3) for k, v in enumerate((338.8, 339.5, 341.1, 341.9))]
    # the mine breathes out, then throws the water back
    x = nz(8.2, 71); F(resbank(bp(x, 50, 3000), [(68, 10, 2.), (137, 12, 1.6), (205, 14, 1.2), (410, 16, .6)]) * np.linspace(.15, 1, ns(8.2)) ** 1.5 * hump(8.2, .5, .3), 345.6, .8); F(whoosh(3, 200, 2200), 348.2, .35)
    bl = W("n31", "threw") - .1; F(boom(5, 92, 22), bl, 1.5); F(lp(nz(5, 72), 900) * E(5, .03, 1.7), bl, .9); F(bp(nz(5, 73), 900, 6000) * E(5, .08, 1.3), bl, .30); F(crackle(4, 50, 300, 3000, 74) * hump(4, .6, 2), bl + .8, .45); [F(thud(60 + 9 * k, .7), bl + 1.6 + k * .43, .4, R.uniform(-.7, .7)) for k in range(6)]
    x = nz(3.4, 75); F(lp(x, 700) * hump(3.4, 1.1, 1.6) + bp(x, 900, 5000) * .22 * hump(3.4, 1.1, 1.8), E_("n31") - .25, .42); F(boom(3, 74, 26), E_("n31") + .15, .38)
    x = nz(2.6, 76); F((lp(x, 500) + bp(x, 600, 3200) * .22) * hump(2.6, 1.1, 1.1), 327.5, .5)
    # ------------------------------------------------------------ 5: the canal turns round
    F(whoosh(2.6, 120, 800), W("n32", "then") - .2, .4); F(boom(3, 64, 30), W("n32", "turned"), .55); F(clunk(320), 371.2, .4, .2); F(modal(1.4, [(1190, .5, .5), (2380, .25, .3)]), 371.22, .14, .2); F(modal(1.4, [(1190, .5, .5), (2380, .25, .3)]), 371.55, .12, .2)
    F(groan(3, 96, 81, 18), 374.4, .35); F(groan(3.2, 74, 82, 14), 377, .55); F(splash(3, 1.2, 83), 378.2, .4); F(boom(4.5, 70, 26), 380.4, .9)
    F(bubbles(3, 14, 90, 420, 84), 389.9, .35)
    for k, v in enumerate((392.3, 394.05, 394.85, 395.5, 396.2)): F(splash(3.2, 1.5 - .1 * k, 85 + k), v, .55, (0, -.4, .4, -.2, .3)[k]); F(groan(1.6, 70 + 12 * k, 90 + k, 16, -.2), v - .1, .3); F(splash(2.6, 1.2, 95 + k), v + 1.55, .35, (0, -.4, .4, -.2, .3)[k]); F(clang(130 + 20 * k, 1.8, .7, 99 + k), v + 1.55, .16)
    F(bubbles(4, 3, 90, 260, 103), 398.6, .3)
    # ------------------------------------------------------------ 6: the investigators
    F(groan(1.8, 170, 104, 34), 404.6, .3); F(crackle(1.6, 70, 400, 4000, 105) * E(1.6, .01, .4) + thud(58, 1.6), W("n35", "hit") + .1, .8)
    [F(bp(nz(.35, 110 + k), 900, 5200) * hump(.35, .05, .2), v, .10, R.uniform(-.4, .4)) for k, v in enumerate((407.2, 409.9, 412.2, 423.3, 440.4, 447.0, 454.6, 461.2))]
    sc = lambda a, b, g=1.: F(bp(nz(b - a, a), 1700, 5200) * np.clip(.55 + .45 * np.sin(TAU * 6 * tt(b - a)), 0, 1) * hump(b - a, .05, .08), a, .07 * g)
    sc(426.5, 427.4); sc(430.3, 432.2); sc(434.0, 435.2); sc(441.0, 443.1); F(clunk(420), W("n38", "just") - .1, .35); F(crackle(2.2, 40, 500, 3600, 118) * hump(2.2, .2, .8), 452.3, .45); F(boom(2.4, 60, 32), 453.2, .4)
    F(clunk(210), W("n39", "not", 2) if sum(q[0].lower() == "not" for q in L["n39"][3]) > 1 else 456.8, .22); F(thud(95, .5), W("n40", "32"), .45); F(clunk(160), W("n40", "agreement") + .1, .25); F(clunk(500), 481.25, .4); F(clunk(300), 484.5, .5); F(boom(3, 58, 30), W("n41", "never"), .45)
    # ------------------------------------------------------------ 7: today
    F(splash(1.2, .45, 121), 495.6, .30); F(bubbles(3, 26, 220, 950, 122), 495.7, .24); F(boom(3.6, 58, 27), W("n42", "200"), .5); [F(modal(2.6, [(m2f(m), .4, .9), (m2f(m) * 2.76, .1, .4)]), 503 + k * .16, .08, (-.6, .4, -.2, .6, 0)[k]) for k, m in enumerate((75, 79, 82, 87, 91))]; F(whoosh(1.4, 400, 2600), 505.1, .10)
    F(groan(3., 150, 123, 30), 506.9, .3); F(thud(56, 1.2), W("n44", "open"), .4); F(crackle(4.2, 24, 300, 2600, 124) * hump(4.2, 1, 1), 510.4, .4); F(groan(3, 52, 125, 9), 511.8, .4)
    F(clang(140, 2.4, .7, 126), W("n45", "one"), .22)
    for k, v in enumerate((524.1, 524.85, 525.9, 527.1)): F(clunk(120 - 10 * k), v, .6, (-.3, .3, -.1, .1)[k]); F(boom(1.8, 60 - 4 * k, 32), v, .35)
    F(bubbles(5, 4, 90, 320, 127), 528.6, .3); F(groan(3.4, 48, 128, 8), 529.4, .35); F(modal(1.8, [(m2f(79), .4, .5), (m2f(79) * 2.76, .08, .2)]), 531.65, .16)
    print("fx", round(time.time() - T0))

    # ------------------------------------------------------------ beds follow the pictures
    BED = dict(open="roar .55", drop="lake .5", above="mine .7", night="night .7", gauge="rig .75", lean="rig .8", fall="falls 1.1", drums="flood .7", nine="flood .7", alarm="flood .55", deep="flood .7", truck="flood .8", up="mine .7", hole="roar 1.2", shore="roar .8", circle="whirl 1.5", empty="wind .7", blow="shaft 1.1", canal="canal .7", wheel="engine .9", back="canal .7", room="desk .5", report="desk .5", two="desk .45", reel="proj .38", today="lake .55", chimney="dusk .55", which="salt .6", both="dusk .6", end="under .8")
    ONE = dict(open7="whirl .8", open8="under .9", drop2="under .7", drop3="mine .7", night3="rig .8", night4="under .7", night5="rig .75", night6="rig .75", night7="rig .7", night8="rig .7", night9="rig .7", drums1="mine .7", drums2="mine .7", drums3="mine .7", up3="lake .5", up4="lake .45", shore1="roar .5", shore8="dusk .5", shore9="dusk .45", empty1="whirl .5", empty2="wind .35", room7="under .7", room10="under .7", reel1="whirl .5", reel2="whirl .4", today3="under .7", both2="mine .7", both1="lake .5", blow4="roar .8")
    for q in ("fall1", "fall2", "fall3"): ONE[q] = None
    segs = []; fc = 0
    for tag, a, b in SHOT:
        base = tag.rstrip("0123456789"); k = ONE.get(tag) or BED[base]
        if base == "fall" and a < 200: k = "roar .8" if a < 176.2 else ("mine .7" if a >= 178 else "dusk .35")
        if tag == "end2": continue
        k, lv = k.split(); lv = float(lv)
        if segs and segs[-1][0] == k and segs[-1][3] == lv: segs[-1][2] = b
        else: segs.append([k, a, b, lv])
    for k, a, b, lv in segs:
        z = loops[k]; d = b - a + .5; n = ns(d); off = int(R.integers(0, z.shape[1])); y = np.take(z, np.arange(off, off + n), axis=1, mode="wrap"); f = np.minimum(1, np.minimum(np.arange(n), np.arange(n)[::-1]) / ns(.4)); place(beds, y * f, max(0, a - .25 + LEAD), .02 * lv)
    q = np.arange(N) / SR - LEAD; gone = W("n29", "gone")
    AU = lambda pts: np.interp(q, [p[0] for p in pts], [p[1] for p in pts])
    beds *= AU([(-1.2, 0), (-.6, 1), (gone - .1, 1), (gone + 1.2, .10), (335.6, .12), (337, 1), (533.5, 1), (533.56, 0)]); mus *= AU([(gone - .1, 1), (gone + .9, .0), (331.3, .0), (331.5, .8), (336.5, 1), (358, 1), (358.7, .2), (359, 1), (533.5, 1), (533.58, 0), (534.8, 0), (535, 1), (540.6, 1), (543, 0)]); fx *= AU([(533.5, 1), (533.51, 1), (541, 1), (543, 0)])

    # ------------------------------------------------------------ voice, ducking, master
    vo, sr = read_wav(f"{EP}/voice/vo.wav"); vo = st(vo) if vo.shape[0] == 1 else vo; vo = vo if sr == SR else signal.resample_poly(vo, SR, sr, axis=1); y = np.zeros((2, N)); i0 = ns(LEAD); m = min(vo.shape[1], N - i0); y[:, i0:i0 + m] = vo[:, :m]; vo = y
    vo[:, ns(S("d4a") + LEAD - .05):ns(E_("d4a") + LEAD + .1)] *= dbg(-1.8); vo = peq(peq(hp(vo, 66), 170, 1.2, .8), 3400, 1.8, .9); vo = vo * dbg(-16.0 - integrated(vo)); mono = vo.mean(0)
    env = np.sqrt(np.convolve(mono ** 2, np.ones(ns(.05)) / ns(.05), "same")); key = np.clip(env / .03, 0, 1); a1 = np.exp(-1 / (.35 * SR / 64)); k64 = key[::64]; sm = np.zeros_like(k64); acc = 0.
    for i, v in enumerate(k64): acc = max(v, a1 * acc + (1 - a1) * v); sm[i] = acc
    duck = np.interp(np.arange(N), np.arange(len(sm)) * 64, sm)
    ir = make_ir(3.0, 5); mus = hp(mus + .28 * convolve_st(mus, ir)[:, :N], 28); fx = hp(fx + .16 * convolve_st(fx, ir)[:, :N], 26)
    print("levels raw", [round(integrated(x), 1) for x in (mus, fx, beds)])
    mus *= dbg(-25.0 - integrated(mus)); fx *= dbg(-22.0 - integrated(fx)); beds *= dbg(-32.5 - integrated(beds))
    mus *= dbg(-4.5) ** duck; fx *= dbg(-4.5) ** duck; beds *= dbg(-3.) ** duck
    # speech guard: wherever music + effects come within 10 dB of a line, step them back for that line only
    # (measured where speech lives, 300-4000 Hz, half a second at a time)
    guard = np.zeros(N // 480 + 2); sp = lambda x: signal.sosfilt(signal.butter(2, [300, 4000], "band", fs=SR, output="sos"), x); vb, nb = sp(mono), sp((mus + fx + beds).mean(0)); rms = lambda v: 20 * np.log10(np.sqrt((v ** 2).mean()) + 1e-9)
    for i, (a, b, *_r) in L.items():
        lv = rms(vb[ns(a + LEAD):ns(b + LEAD)])
        for c in np.arange(a, b, .25):
            cut = 11 - (lv - rms(nb[ns(c + LEAD):ns(c + LEAD + .5)]))
            if cut > 0: q = slice(int((c + LEAD - .05) * 100), int((min(c + .5, b) + LEAD) * 100)); guard[q] = np.minimum(guard[q], -min(cut, 11))
    guard = np.convolve(np.pad(guard, 15, "edge"), np.hanning(31) / np.hanning(31).sum(), "valid")[:len(guard)]; g_ = dbg(1) ** np.interp(np.arange(N), np.arange(len(guard)) * 480, guard); mus *= g_; fx *= g_; beds *= g_; print("guarded seconds", round(float((guard < -1).sum() / 100), 1), "deepest", round(float(guard.min()), 1))
    mix = vo + mus + fx + beds; mix *= np.clip((DUR - np.arange(N) / SR) / .8, 0, 1); mix = np.tanh(mix * 1.1) / 1.1; mix *= dbg(-14.3 - integrated(mix)); lim = dbg(-2.6)
    if np.abs(mix).max() > lim:
        from scipy.ndimage import minimum_filter1d, uniform_filter1d
        g = np.minimum(1, lim / np.maximum(np.abs(mix).max(0), 1e-9)); w = ns(.004); mix = mix * uniform_filter1d(minimum_filter1d(g, 2 * w + 1), 2 * w + 1)
    os.makedirs(f"{EP}/audio", exist_ok=True); write_wav(f"{EP}/audio/mix.wav", mix, 16); os.environ.get("MUSIC") and write_wav(os.environ["MUSIC"], mus, 16); np.save(f"{B}/ep3bus.npy", np.stack([x.mean(0)[::4] for x in (vo, mus, fx, beds, mix)]).astype(np.float32))
    print("LUFS %.1f peak %.1f | voice %.1f music %.1f fx %.1f beds %.1f | %ds" % (integrated(mix), true_peak(mix), integrated(vo), integrated(mus), integrated(fx), integrated(beds), time.time() - T0))
