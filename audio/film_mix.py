# Original score + synthesised sound effects + narration for the film. python3 audio/film_mix.py -> audio/out/mix.wav (48 kHz)
# dsp.py / instruments.py: MIT, from github.com/mromidev/claude-animated-shorts. The music and the cues are ours.
import os, sys, json
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from dsp import *
from instruments import *
from scipy import signal
DUR = 70.05; N = ns(DUR); R = rng(77); t = np.arange(N) / SR
mus = np.zeros((2, N)); fx = np.zeros((2, N))

# ------------------------------------------------ music: (time, note, length) helpers
def M(x, at, g=1.0, p=0.0): place(mus, pan(x, p) if np.ndim(x) == 1 else x, at, g)
def arp(t0, t1, step, notes, inst, g, p=0.0, acc=None):
    k = 0; a = t0
    while a < t1 - 0.02:
        n = notes[k % len(notes)]
        if n is not None: M(inst(m2f(n)), a, g * (1.0 if acc is None or k % acc == 0 else 0.72), p)
        a += step; k += 1
pl = lambda v=.7, d=.7, b=.45: (lambda f: pluck(f, v, R, d, b))
vb = lambda v=.6: (lambda f: vibes(f, v, R, 1.4)); mb = lambda v=.6: (lambda f: musicbox(f, v, R, 1.4)); gl = lambda v=.6: (lambda f: glock(f, v, R, 1.3))
tb = lambda v=.7, d=.2: (lambda f: brass(f, d, v, R, "tuba")); hn = lambda v=.6, d=.15: (lambda f: brass(f, d, v, R, "horn"))
def chord(ns_, at, d, g, kind="soft", v=.6):
    for i, n in enumerate(ns_): M(brass(m2f(n), d, v, R, kind), at, g, (i / max(1, len(ns_) - 1) - .5) * .9)
def pd(ns_, at, d, g, att=.5, rel=.8, warm=900): M(pad([m2f(n) for n in ns_], d, .5, R, att, rel, warm), at, g)
def hit(at, g=1, f=50): M(timpani(f, .9, R), at, g); M(cymbal(.6, R, 1.8), at, g * .35)

# A  hook: sneaky plucks in D minor
arp(0, 3.2, .25, [38, None, 45, 50, 41, None, 45, 53], pl(.8), .62, -.2); arp(.5, 3.2, .5, [74, 77, 76, 69], mb(.5), .34, .35); pd([50, 57, 65], 0, 3, .16)
arp(3.2, 4.95, .25, [43, 55, 50, 55, 47, 59], pl(.7), .55); M(glock(m2f(83), .6, R), 4.72, .3)
# B  calm cabin
for a, c in ((5.05, [48, 55, 64, 71]), (7.0, [53, 57, 64, 72])): pd(c, a, 1.8, .22); arp(a, a + 1.95, .325, [c[1] + 12, c[2] + 12, c[3], c[2] + 12, c[3] + 5, c[3]], vb(.5), .33, .2)
# C  alarms: low pulse, everything stops when the screens die
pd([38, 45, 50, 51], 8.95, 4.9, .26, .1, .3, 500)
for k in range(20):
    a = 8.95 + k * .25
    if a < 13.9: M(timpani(m2f(38), .35 + .03 * k, R, .6), a, .34 * (1 if k % 2 == 0 else .6))
arp(11.25, 13.9, .125, [74, 75, 74, 75, 77, 75], pl(.45, .3), .2, .4); hit(14.24, .9, m2f(38)); pd([38, 44, 50], 14.24, .8, .3, .02, .5, 700)
# D  comedy two-step
def oom(t0, t1, seq, st=.25):
    a = t0; k = 0
    while a < t1 - .05:
        b, c = seq[(k // 4) % len(seq)]
        if k % 2 == 0: M(tb(.65, .17)(m2f(b if k % 4 == 0 else b + 7 - (12 if b > 45 else 0))), a, .3)
        else:
            for i, n in enumerate(c): M(hn(.4, .1)(m2f(n)), a, .115, .3 * (i - 1))
        a += st; k += 1
oom(15.05, 19.8, [(43, [59, 62, 67]), (43, [59, 62, 67]), (45, [60, 64, 69]), (50, [60, 66, 69])]); arp(15.3, 19.8, .5, [79, 78, 79, 83, 81, 79, 78, 74], gl(.45), .2, .3)
oom(19.85, 21.2, [(48, [60, 64, 67]), (43, [59, 62, 67])])
for i, n in enumerate((67, 66, 65, 64)): M(brass(m2f(n - 12), .26 if i < 3 else .8, .6, R, "horn", fall=(2.5 if i == 3 else 0)), 21.2 + i * .28, .22)
# E  worry, then the idea, then the memory
pd([45, 52, 57, 60], 22.5, 2.0, .24, .2); arp(22.6, 24.4, .4, [57, 60, 59, 56], pl(.5), .4)
for i, n in enumerate((67, 71, 74, 79)): M(glock(m2f(n + 5), .6, R), 25.22 + i * .07, .3, .2)
pd([48, 55, 64, 67], 25.25, 1.0, .24, .05)
for a, n, d in ((26.3, 67, .5), (26.8, 72, .4), (27.2, 76, .75), (28.0, 74, .35), (28.4, 72, .75)): M(brass(m2f(n - 12), d, .5, R, "soft"), a, .32, -.2)
pd([48, 55, 60, 64], 26.25, 2.9, .2, .3); [M(snare(.22, R), 26.3 + k * .25, .14 if k % 4 else .24, .2) for k in range(12)]
# F  race day
for k in range(27):
    a = 29.6 + k * .125
    M(snare(.5 if k % 4 == 0 else .28, R), a, .26, .15)
oom(29.6, 33.0, [(48, [64, 67, 72]), (53, [65, 69, 72]), (55, [65, 71, 74]), (48, [64, 67, 72])], .125)
for a, n, d in ((29.6, 84, .22), (29.85, 88, .22), (30.1, 91, .35), (30.6, 89, .2), (30.85, 86, .35), (31.35, 88, .22), (31.6, 91, .22), (31.85, 96, .5), (32.4, 95, .2), (32.6, 91, .35)): M(fife(m2f(n - 12), d, .6, R), a, .17, -.3)
# G  silence with a pulse
pd([45, 52, 60, 64], 33.05, 2.6, .17, .5); arp(33.1, 36.6, .5, [69, 72, 76, 72, 68, 71, 76, 71], mb(.4), .26, .3)
pd([40, 47, 55, 56], 36.2, 2.6, .24, 1.0, .2, 600)
for k in range(9): M(timpani(m2f(40), .3 + .06 * k, R, .5), 36.3 + k * .28, .42)
hit(37.78, .55, m2f(40)); pd([39, 46, 51, 54], 38.8, 3.6, .27, .1, .2, 650)
for k in range(15): M(timpani(m2f(39 if k % 4 < 2 else 42), .5, R, .5), 38.8 + k * .25, .36)
arp(38.8, 42.5, .125, [63, 66, 69, 66, 63, 66, 70, 66], pl(.5, .3), .24, .3)
# H  the hobby: a slow waltz above the clouds
pd([50, 57, 62, 66], 42.6, 1.4, .2, .4)
for b in range(6):
    a = 43.95 + b * .58; r0, c = [(50, [66, 69, 74]), (47, [62, 66, 71]), (43, [62, 67, 71]), (45, [61, 64, 69]), (50, [66, 69, 74]), (50, [66, 69, 74])][b]
    M(pluck(m2f(r0), .8, R, 1.0, .3), a, .55)
    for j in (1, 2): [M(vibes(m2f(n), .45, R, .8), a + j * .193, .16, .25 * (i - 1)) for i, n in enumerate(c)]
pd([50, 57, 66, 74], 43.95, 3.2, .2, .4)
_, w = whistle([(44.0, .56, 81, .8), (44.58, .37, 78, .7), (44.96, .2, 79, .7), (45.16, .56, 81, .85), (45.74, .37, 83, .8), (46.11, .2, 81, .7), (46.32, .85, 78, .8)], R); M(w, _, .15, -.15)
# I  the slip: build
def drive(t0, t1, root, g0, g1):
    a = t0; k = 0
    while a < t1 - .02:
        g = g0 + (g1 - g0) * (a - t0) / (t1 - t0); n = root + [0, 0, 7, 0, 10, 0, 7, 5][k % 8]
        M(brass(m2f(n), .09, .55, R, "horn"), a, .3 * g, -.2); 
        if k % 2 == 0: M(timpani(m2f(root - 12 if root > 45 else root), .55, R, .6), a, .5 * g)
        M(snare(.28 + .25 * g, R), a, .22 * g, .2); a += .125; k += 1
pd([50, 57, 62, 65], 47.35, 2.8, .22, .5, .3); arp(47.5, 49.4, .25, [50, 57, 62, 57], pl(.7), .45)
drive(49.5, 53.6, 50, .45, .8); chord([50, 57, 62, 65], 50.25, 1.35, .17, "stab", .7); chord([46, 53, 58, 65], 51.75, 1.7, .17, "stab", .7)
drive(53.6, 55.7, 53, .7, 1.05); chord([53, 60, 65, 69], 53.6, .95, .18, "stab", .8); chord([55, 62, 67, 71], 54.6, 1.05, .19, "stab", .85)
for a, v in snare_roll(54.9, 55.75, .2, .75, R): M(snare(v, R, buzz=True), a, .28)
hit(55.86, 1.1, m2f(36)); pd([36, 43, 48, 51], 56.0, 3.5, .24, .1, .2, 420)
for k in range(12): M(timpani(m2f(36), .5, R, .5), 56.65 + k * .25, .34)
# L  everybody lives
oom(61.25, 64.3, [(48, [64, 67, 72]), (53, [65, 69, 72]), (55, [65, 71, 74]), (48, [64, 67, 72])], .25)
hit(61.25, .6, m2f(48)); chord([48, 60, 64, 67, 72], 61.25, .9, .14, "stab", .75); chord([53, 60, 65, 69, 77], 62.25, .9, .14, "stab", .75); chord([55, 62, 65, 71, 79], 63.25, .9, .14, "stab", .75)
arp(61.25, 64.3, .25, [84, 88, 91, 88, 89, 93, 96, 93, 91, 95, 98, 95], gl(.5), .19, .3)
arp(64.4, 67.3, .25, [43, None, 50, 55, 42, None, 50, 54], pl(.7), .5, -.2); [M(brass(m2f(n - 12), .22, .5, R, "horn", fall=(1.5 if n == 58 else 0)), a, .18) for a, n in ((65.9, 63), (66.15, 62), (66.4, 58))]
pd([48, 55, 64, 71], 67.45, 1.6, .24, .3, .6); arp(67.5, 68.6, .1875, [72, 76, 79, 83, 84, 88], mb(.5), .32, .2)
for i, n in enumerate((60, 64, 67, 72, 76)): M(vibes(m2f(n), .7, R, 1.4), 69.0 + i * .02, .2)
M(pluck(m2f(36), .9, R, 1.0), 69.0, .7); M(glock(m2f(96), .6, R, 1.0), 69.0, .3)

# ------------------------------------------------ sound effects
def F(x, at, g=1.0, p=0.0): place(fx, pan(x, p) if np.ndim(x) == 1 else x, at, g)
def nz(d): return R.standard_normal(ns(d))
def E(d, a, dec): q = tt(d); return np.minimum(1, q / a) * np.exp(-np.maximum(0, q - a) / dec)
def bed(a, b, lo, hi, g, fi=.12, fo=.12, p=0.0, trem=None):
    n = ns(b - a); x = widen(bp(R.standard_normal(n), lo, hi), R, 9, .8); q = np.arange(n) / SR; e = np.clip(q / fi, 0, 1) * np.clip((b - a - q) / fo, 0, 1)
    if trem is not None: e = e * trem(q)
    F(x * e, a, g, p) if x.ndim == 1 else place(fx, x * e, a, g)
def whoosh(at, d, g, f0=400, f1=2500, p=0.0): q = tt(d); x = nz(d); y = bp(x, f0, f1) * np.sin(np.pi * np.clip(q / d, 0, 1)) ** 2; F(y, at, g, p)
def thud(at, g, f=55): q = tt(.8); F(np.sin(TAU * (f * q + 1.6 * (1 - np.exp(-q * 14)))) * np.exp(-q * 7) + lp(nz(.8), 180) * np.exp(-q * 9) * 2, at, g)
def screech(at, d, g, f, p=0.0): n = ns(d); q = np.arange(n) / SR; ph = TAU * np.cumsum(f * (1 - .25 * q / d) * (1 + .012 * smooth_noise(n, R, 30))) / SR; F((np.sign(np.sin(ph)) * .3 + np.sin(ph * 2.02) * .3 + bp(nz(d), 1200, 4200)[:n] * .7) * np.minimum(1, q / .01) * np.exp(-q * 3 / d), at, g, p)
def tone(at, f, d, g, p=0.0, k=3.0): q = tt(d); F((np.sin(TAU * f * q) + .3 * np.sin(TAU * 2 * f * q)) * np.minimum(1, q / .004) * np.exp(-q * k), at, g, p)
def motor(a, b, f0, f1, g, p0=0.0, p1=0.0):
    n = ns(b - a); q = np.arange(n) / SR; f = np.interp(q, [0, (b - a) * .5, b - a], [f0, (f0 + f1) / 2, f1]) * (1 + .02 * smooth_noise(n, R, 9)); ph = TAU * np.cumsum(f) / SR
    y = lp(np.tanh(2.2 * (np.sin(ph) + .7 * np.sin(2 * ph + 1) + .5 * np.sin(3 * ph) + .3 * np.sin(.5 * ph))), 2600); e = np.sin(np.pi * np.clip(q / (b - a), 0, 1)) ** .8; P = np.interp(q, [0, b - a], [p0, p1]); place(fx, np.stack([y * e * np.sqrt((1 - P) / 2), y * e * np.sqrt((1 + P) / 2)]) * 1.4, a, g)
def crowd(a, b, g, hype=1.0):
    n = ns(b - a); q = np.arange(n) / SR; y = np.zeros((2, n))
    for k, (f, w_) in enumerate([(320, 3.1), (480, 4.3), (700, 5.2), (1000, 6.1), (1500, 7.3), (2200, 8.2)]):
        for c in (0, 1): y[c] += bp(R.standard_normal(n), f * .85, f * 1.2) * (.6 + .4 * np.sin(q * w_ * hype + k + c)) * (1 if f < 1600 else .6)
    place(fx, y * np.clip(q / .15, 0, 1) * np.clip((b - a - q) / .25, 0, 1), a, g)
def cheer(at, f0, g, p): d = .55; q = tt(d); f = f0 * (1 + .35 * np.sin(np.pi * np.clip(q / d, 0, 1))); ph = TAU * np.cumsum(f) / SR; v = sum(np.sin(ph * h) / h for h in range(1, 10)); F((bp(v, 600, 1400) + .7 * bp(v, 1800, 3000)) * E(d, .06, .2), at, g, p)

# 1 the jet: air, coughing engines, spool-down
bed(0, 3.2, 90, 900, .10); motor(0, 1.5, 95, 60, .10); motor(1.3, 3.1, 58, 22, .09)
for a, p in ((.45, -.4), (.95, .4), (1.35, -.4), (1.7, .4), (1.95, -.4)): F(lp(nz(.4), 700) * E(.4, .008, .07) * 2 + bp(nz(.4), 900, 3500) * E(.4, .002, .02), a, .34, p)
whoosh(2.7, .7, .12)
for k, f in enumerate((1200, 1500, 1800)): tone(3.75 + k * .11, f, .09, .07, -.3, 25)
tone(4.35, 1050, .5, .10, .2, 7); tone(4.45, 1400, .6, .10, .2, 7)
# 2 cabin hum, two alarms, engine death, screens
bed(5.05, 8.95, 70, 420, .10); tone(6.3, 784, .8, .05, .2, 4); tone(6.55, 622, .9, .05, .2, 4)
bed(8.95, 14.2, 70, 380, .075)
for a in np.arange(9.27, 11.2, .285): tone(a, 880, .16, .085, .35, 14); 
for a in np.arange(10.45, 11.2, .285): tone(a + .14, 660, .16, .085, -.35, 14)
for a in (11.5, 11.68, 11.9): F(lp(nz(.5), 600) * E(.5, .008, .09) * 2, a, .32, -.2)
q = tt(2.0); f = 1900 * np.exp(-q * 1.7) + 70; F(np.sin(TAU * np.cumsum(f) / SR) * np.exp(-q * 1.1) * .5 + bp(nz(2.0), 200, 1800) * np.exp(-q * 2.2) * .5, 11.25, .15, -.15)
for a in (13.5, 13.62, 13.74, 13.86, 13.95, 14.1): F(bp(nz(.09), 1800, 7500) * E(.09, .001, .02), a, .16); q = tt(.22); F(np.sin(TAU * np.cumsum(1500 * np.exp(-q * 14) + 60) / SR) * np.exp(-q * 12), a, .11)
bed(14.24, 15.05, 60, 240, .08)
# 3 the maths
bed(15.05, 22.5, 200, 1200, .012); whoosh(15.75, .42, .10, 300, 1600, -.4); thud(16.15, .62, 62); [F(modal(.5, [(f_, 1, .16), (f_ * 2.7, .5, .08)], R), 16.17 + k * .16, .13 / (k + 1), .3) for k, f_ in enumerate((620, 700, 660))]
whoosh(17.95, .3, .06, 600, 2600, .4); F(modal(.5, [(1300, 1, .2), (3500, .5, .1)], R), 18.27, .14, .4)
for a in (18.6, 18.7, 18.8): tone(a, 1500, .08, .05, 0, 28)
tone(19.0, 1050, .4, .08, 0, 8); tone(19.1, 1400, .5, .08, 0, 8)
q = tt(.6); F(bp(nz(.6), 300, 900) * (1 + np.sin(TAU * 11 * q)) * np.clip(1 - q / .6, 0, 1), 19.85, .10, -.4); motor(19.9, 22.4, 70, 150, .10, .1, .3); bed(20.0, 22.4, 150, 2200, .05, .8, .6)
for a, f_ in ((21.25, 500), (21.4, 420)): tone(a, f_, .25, .07, .2, 9)
# 4 cockpit again, idea, memory
bed(22.5, 26.25, 70, 380, .07); [tone(a, 880, .16, .035, .35, 14) for a in np.arange(22.6, 24.4, .57)]
tone(25.27, 1568, .7, .08, -.2, 6); bed(26.25, 29.5, 250, 1500, .018); [tone(a, f_, .12, .02, .5, 20) for a, f_ in ((26.6, 3100), (26.75, 3500), (27.7, 3300), (27.82, 3000))]
F(bp(nz(.06), 800, 4000) * E(.06, .001, .015), 26.74, .12)
# 5 karts
motor(28.7, 29.75, 120, 210, .17, -.9, -.4); crowd(29.6, 33.05, .10)
for a, b, f0, f1, p0, p1 in ((29.6, 30.5, 190, 120, .2, .9), (30.0, 30.95, 180, 110, -.2, -.9), (30.6, 31.7, 200, 130, 0, .5)): motor(a, b, f0, f1, .19, p0, p1)
motor(31.35, 33.1, 150, 175, .13); [cheer(a, f_, .05, p) for a, f_, p in ((30.2, 420, .5), (31.0, 520, -.5), (31.7, 380, .3), (32.3, 480, -.3))]
for a in (32.15, 32.3, 32.45, 32.6): q = tt(.13); F(bp(sum(np.sin(TAU * 230 * h * q) / h for h in range(1, 9)), 500, 2400) * E(.13, .01, .05), a, .16)
# 6 bikes: ticking freewheel, bell, a gasp each
crowd(33.05, 38.6, .035, .6); bed(33.05, 38.8, 150, 700, .03)
for k in range(130):
    a = 33.05 + k / 23
    if a < 38.75: F(bp(nz(.012), 2500, 6500) * E(.012, .001, .003), a, .10 + (.05 if a > 37.6 else 0), -.1)
for a in (33.7, 33.9): q = tt(1.0); F(sum(v * np.sin(TAU * f_ * q) for f_, v in ((2350, 1), (4720, .5), (6900, .25))) * np.exp(-q * 5), a, .055, -.3)
def gasp(at, f0, g, p): q = tt(.42); f_ = f0 * (1 + .55 * np.clip(q / .16, 0, 1)); ph = TAU * np.cumsum(f_) / SR; v = sum(np.sin(ph * h) / h ** 1.1 for h in range(1, 9)); F((bp(v, 600, 2600) * 1.2 + bp(nz(.42), 1500, 5000) * .25) * E(.42, .03, .13), at, g, p)
gasp(37.7, 430, .16, .3); gasp(38.2, 520, .16, -.2); n = ns(3.2); q = np.arange(n) / SR; place(fx, widen(bp(R.standard_normal(n), 90, 900), R) * (q / 3.2) ** 2.5 * np.clip((3.2 - q) / .06, 0, 1), 35.6, .34)
# 7 too high
bed(38.8, 40.95, 150, 1800, .11); bed(40.95, 42.55, 80, 500, .10); [tone(a, 880, .14, .06, .35, 14) for a in np.arange(41.0, 42.5, .285)]; [gasp(a, f_, .10, -.3) for a, f_ in ((41.1, 560), (41.65, 620))]
# 8 glider
bed(42.55, 44.05, 80, 400, .05); bed(44.05, 47.35, 250, 1600, .06, .3, .3, trem=lambda q: .75 + .25 * np.sin(q * 2.2)); [tone(a, f_, .1, .028, p, 22) for a, f_, p in ((44.5, 3300, .5), (44.62, 3700, .5), (45.5, 3100, -.5), (45.62, 3500, -.5), (46.7, 3600, .4), (46.82, 3200, .4))]
# 9 the slip: creak, rush, rattling cabin
bed(47.35, 50.25, 80, 500, .08); q = tt(.7); F(bp(nz(.7), 200, 700) * np.sign(np.sin(TAU * np.interp(q, [0, .7], [26, 60]) * q)) * E(.7, .1, .35), 49.45, .16); F(modal(.4, [(1900, 1, .1), (4100, .5, .06)], R), 50.0, .10, -.5)
whoosh(49.9, .9, .28, 150, 1400); bed(50.25, 51.75, 120, 2600, .26, .15, .1); bed(51.75, 53.6, 90, 700, .16)
for k in range(34): F(bp(nz(.03), 900, 5200) * E(.03, .001, .008), 51.8 + k * .053, .10 * R.uniform(.4, 1), R.uniform(-.8, .8))
for a, f_, p in ((51.85, 520, -.5), (52.0, 640, .4), (52.3, 430, 0), (52.7, 700, .6), (53.0, 560, -.4)): cheer(a, f_, .085, p)
# 10 pass, slam, tyres, nose
n = ns(3.05); q = np.arange(n) / SR; e = np.exp(-np.abs(q - 1.35) / np.where(q < 1.35, .5, .35)); w = R.standard_normal(n); air = sum(bp(w, lo, hi) * e ** sh * a_ for lo, hi, sh, a_ in ((60, 240, 1, 1.4), (240, 900, 1.4, 1.0), (900, 3800, 2.2, .6))); P = np.clip((q - 1.3) * 1.2, -.5, .5); place(fx, np.stack([air * np.sqrt((1 - P) / 2), air * np.sqrt((1 + P) / 2)]) * 1.4, 53.6, .62)
thud(55.52, .95); screech(55.54, .85, .15, 1250); screech(55.58, .6, .10, 1620); gasp(54.7, 520, .10, -.2)
bed(55.6, 57.98, 60, 420, .20)
for a in (56.98, 57.36): F(nz(.35) * E(.35, .001, .04), a, .62, .1); thud(a, .5, 80)
[F(lp(nz(.09), 500) * E(.09, .002, .03) * 2, a, .24) for a in np.arange(57.1, 57.98, .075)]
thud(58.5, .95, 46); n = ns(1.75); q = np.arange(n) / SR; s = np.clip(q / .03, 0, 1) * np.interp(q, [0, .7, 1.25, 1.75], [1, .75, .3, 0]); place(fx, widen(((bp(R.standard_normal(n), 500, 1500) * .6 + bp(R.standard_normal(n), 2600, 5200) * .35) * (.7 + .3 * np.sign(np.sin(TAU * 31 * q)))) * s, R), 58.5, .55)
bed(57.98, 60.0, 60, 400, .14, .1, .5)
# 11 it stops: sizzle, a plop, one chirp
bed(59.9, 61.25, 3500, 9000, .016, .2, .1); F(modal(.5, [(240, 1, .12), (610, .4, .06)], R), 60.42, .14); tone(60.75, 3300, .1, .03, .5, 22); tone(60.86, 3700, .1, .03, .5, 22)
for a in (60.9,): [tone(a + k * .1, 900 + 500 * k, .05, .05, 0, 40) for k in (0, 1)]
# 12 joy
crowd(61.25, 64.38, .20, 1.4); [cheer(a, f_, .075, p) for a, f_, p in ((61.3, 420, -.4), (61.45, 560, .4), (61.8, 480, .1), (62.2, 620, -.6), (62.6, 450, .5), (63.2, 660, -.2), (63.35, 720, .3), (63.8, 600, 0))]
[F(bp(nz(.03), 900, 4500) * E(.03, .001, .008), 61.3 + k * .043 + R.uniform(0, .03), .08 * R.uniform(.4, 1), R.uniform(-.9, .9)) for k in range(72)]
F(bp(nz(.05), 700, 4500) * E(.05, .001, .012), 63.42, .38)
# 13 calculator says no, wink
for a, f_ in ((64.75, 1200), (64.95, 1500), (65.15, 1350)): tone(a, f_, .09, .06, -.3, 25)
[tone(65.7 + k * .17, 300 - 60 * k, .16, .09, -.3, 5) for k in (0, 1)]; F(bp(nz(.3), 500, 2500) * E(.3, .05, .1), 66.7, .05)
bed(67.45, 70.0, 250, 1500, .02, .3, .6); tone(68.5, 2637, .8, .07, .2, 6); tone(68.56, 3951, .7, .035, .2, 7)

# ------------------------------------------------ narration + mix
vo, sr = read_wav("voice/final.wav"); vo = signal.resample_poly(vo[0], SR, sr); vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
vo = peq(hp(vo, 75), 3200, 2.0, .9); vo = vo * dbg(-16.0 - integrated(st(vo)))
env = np.sqrt(np.convolve(vo ** 2, np.ones(ns(.05)) / ns(.05), "same")); key = np.clip(env / .03, 0, 1); a1 = np.exp(-1 / (.18 * SR / 64)); k64 = key[::64]; sm = np.zeros_like(k64); acc = 0
for i, v in enumerate(k64): acc = max(v, a1 * acc + (1 - a1) * v); sm[i] = acc
duck = np.interp(np.arange(N), np.arange(len(sm)) * 64, sm)
ir = make_ir(1.1, 5); mus = mus + .16 * convolve_st(mus, ir)[:, :N]; fx = fx + .06 * convolve_st(fx, ir)[:, :N]
mus = hp(mus, 35); fx = hp(fx, 35)
mus *= dbg(-23.5 - integrated(mus)); fx *= dbg(-23.0 - integrated(fx))
loud = np.interp(t, [29.3, 29.6, 32.7, 33.0, 53.4, 53.7, 59.2, 59.5], [0, .5, .5, 0, 0, 1, 1, 0]); mus *= dbg(-4.5) ** duck * dbg(-2.5) ** (duck * loud); fx *= dbg(-4.5) ** duck * dbg(-2.5) ** (duck * loud)
fade = np.clip((DUR - t) / .35, 0, 1); y = (st(vo) + mus + fx) * fade
y = np.tanh(y * 1.15) / 1.15; y *= dbg(-14.3 - integrated(y)); 
pk = np.abs(y).max(); lim = dbg(-3.6)
if pk > lim:  # look-ahead peak limiter
    g = np.minimum(1, lim / np.maximum(np.abs(y).max(0), 1e-9)); w = ns(.004); from scipy.ndimage import minimum_filter1d, uniform_filter1d
    g = uniform_filter1d(minimum_filter1d(g, 2 * w + 1), 2 * w + 1); y = y * g
os.makedirs("audio/out", exist_ok=True); write_wav("audio/out/mix.wav", y)
print("mix LUFS %.1f  peak %.1f dBTP | voice %.1f music %.1f fx %.1f" % (integrated(y), true_peak(y), integrated(st(vo)), integrated(mus), integrated(fx)))
