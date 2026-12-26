# Episode 2: original dark score + synthesised sound effects + narration. python3 audio/ep2_mix.py -> episodes/02-wow/audio/mix.wav
# dsp.py / instruments.py: MIT, from github.com/mromidev/claude-animated-shorts. Score and cues are ours.
import os, sys, json, time
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from dsp import *
from instruments import pad, m2f, timpani
from scipy import signal
from multiprocessing import Pool
LEAD = 1.2; DUR = 741.4; N = ns(DUR); EP = "episodes/02-wow"
MOTIF = [62, 65, 69, 70, 67, 61]   # contour of 6 E Q U J 5: rise, peak, fall
E = lambda d, a, tau: np.minimum(1, tt(d) / max(a, 1e-4)) * np.exp(-np.maximum(0, tt(d) - a) / tau)
nz = lambda d, s=1: rng(int(s * 977) % 99991).standard_normal(ns(d))

def felt(f, vel=.6, d=4.5, seed=1):
    """soft felt piano"""
    t = tt(d); r = rng(seed); y = np.zeros_like(t)
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + .0004 * k * k)
        if fk > 9000: break
        a = vel ** (1 + .22 * k) / k ** 1.5
        for dt in (-.5, .5): y += a * .5 * np.sin(TAU * fk * 2 ** (dt * 1.3 / 1200) * t + r.uniform(0, 6.28)) * np.exp(-t * (.55 + .32 * k) * (f / 220) ** .45)
    y *= np.minimum(1, t / .006); th = bp(r.standard_normal(ns(.09)), 90, 700) * E(.09, .002, .02) * .10 * vel; y[:len(th)] += th
    return fades(y, .001, .3)
def pluckS(f, d=.5, v=.5):
    t = tt(d); return fades((np.sin(TAU * f * t) + .35 * np.sin(TAU * 2 * f * t) * np.exp(-t * 14) + .12 * np.sin(TAU * 3 * f * t) * np.exp(-t * 24)) * np.exp(-t * 7) * v * np.minimum(1, t / .004), .001, .05)
def glass(f, d=3., v=.5):
    x = modal(d, [(f, v, 1.1), (f * 2.76, v * .3, .5), (f * 5.4, v * .12, .22), (f * 1.003, v * .5, 1.0)]); return fades(x, .002, .2)
def boom(d=3.5, f0=78, f1=31, g=1.):
    t = tt(d); f = f1 + (f0 - f1) * np.exp(-t * 7); return (np.sin(phase(f)) * np.exp(-t * 1.35) * np.minimum(1, t / .004) + lp(nz(d, f0), 140) * .5 * np.exp(-t * 3)) * g
def riser(d, lo=200, hi=3500, g=1.):
    n = ns(d); u = np.linspace(0, 1, n); x = nz(d, lo)
    lo1, hi1 = bp(x, lo, lo * 3), bp(x, hi * .5, hi); return (lo1 * (1 - u) + hi1 * u) * u ** 2.4 * g
def whoosh(d, lo=250, hi=1600, g=1.): x = bp(nz(d, lo + d), lo, hi); return x * np.sin(np.pi * np.linspace(0, 1, ns(d))) ** 2 * g

# ---------------------------------------------------------------- score (times in narration seconds)
Dm, Dm9, Bb, Gm, A, F_, C_, Eb, Am, D5 = [38, 50, 57, 62, 65], [38, 50, 57, 64, 65], [34, 46, 53, 62, 65], [43, 50, 55, 58, 62], [33, 45, 52, 57, 61], [41, 48, 53, 57, 64], [36, 48, 55, 60, 64], [39, 46, 51, 58, 62], [33, 45, 52, 57, 60], [38, 45, 50, 57]
DARK, NOTE, TENS = [38, 45, 50, 53], [38, 50, 57], [38, 50, 56, 57]
# (start, end, chords, seconds per chord, level, warmth)
PADS = [(-1.2, 32.2, [DARK, TENS], 8.4, .55, 520), (32.2, 53.3, [Dm9, Bb, Gm, A], 5.3, .7, 700), (53.3, 76.7, [F_, C_, Dm9, Bb], 5.85, .62, 900), (76.7, 102.4, [Gm, Dm, Bb, F_], 6.45, .55, 700), (102.4, 120.8, [NOTE, DARK], 9.2, .5, 480),
        (120.8, 134.9, [TENS, DARK], 7.05, .55, 520), (134.9, 139.6, [Dm9], 4.8, .9, 1100), (139.6, 154.1, [D5, NOTE], 7.3, .45, 600), (154.1, 178, [Dm, Am, Bb, Gm], 6, .45, 600), (178, 190.1, [Dm, F_], 6.05, .55, 760), (190.1, 200.2, [Bb, A], 5.05, .8, 1000),
        (200.2, 227.8, [Dm, Dm9, Gm, Am], 6.9, .45, 560), (227.8, 243.4, [Bb, C_, Dm9], 5.2, .6, 800), (243.4, 270.3, [F_, C_, Dm9, Bb], 6.7, .68, 1050), (270.3, 281.0, [Gm, DARK], 5.35, .45, 480), (283.0, 286.8, [TENS], 3.9, .95, 1200),
        (286.8, 304.4, [Dm, Eb, Gm], 5.9, .5, 560), (304.4, 325.3, [DARK, Eb, TENS], 7, .5, 500), (325.3, 338.9, [Gm, Dm], 6.8, .6, 640), (338.9, 360.4, [Bb, F_, C_, Dm9], 5.4, .85, 1150), (360.4, 382.8, [Dm, Gm], 7.5, .42, 480), (382.8, 403.4, [Dm, Eb, A], 6.9, .48, 520),
        (403.4, 424.2, [Gm, Bb, Dm], 7, .55, 620), (424.2, 456.8, [Gm, Eb, Bb, F_], 8.15, .52, 640), (456.8, 471.4, [Eb, Gm], 7.3, .62, 600), (471.4, 495.9, [Dm, Am, Bb], 8.2, .42, 540), (495.9, 523.5, [Bb, F_, Gm, Dm], 6.9, .66, 720), (527.3, 539.0, [NOTE], 11.7, .4, 420),
        (539.0, 558.0, [Dm9, F_, C_, Bb], 4.75, .8, 1150), (560.2, 570.9, [Gm, Dm], 5.35, .6, 700), (575.4, 586.4, [Eb, Dm], 5.5, .5, 520), (586.4, 609.2, [Dm, Bb, F_, C_], 5.7, .5, 700), (609.2, 621.9, [Dm, Eb], 6.35, .6, 640), (624.3, 635.4, [Bb, C_], 5.55, .85, 1200), (635.4, 638.9, [Dm9], 3.5, 1.0, 1500),
        (642.4, 670.9, [Gm, Bb, F_, Dm], 7.1, .5, 640), (670.9, 689.0, [Dm9, Bb, Gm, A], 4.55, .7, 800), (689.0, 703.6, [F_, C_, Dm9], 4.9, .72, 950), (703.6, 718.7, [Gm, Dm], 7.5, .55, 600), (718.7, 737.2, [DARK, TENS], 9.2, .6, 460)]
NOTES = []  # (time, midi, velocity, pan, length)
def mot(t0, step, v=.55, o=0, p=0): [NOTES.append((t0 + i * step, m + o, v * (1, 1.05, 1.15, 1.25, 1, .85)[i], p + (i - 2.5) * .08, 5)) for i, m in enumerate(MOTIF)]
def seq(t0, items, v=.5): [NOTES.append((t0 + a, m, v, .15 * np.sin(a * 3), 5)) for a, m in items]
mot(21.8, .9, .42); seq(33, [(0, 74), (2.6, 69), (5.3, 70), (7.9, 65), (10.6, 67), (13.3, 62)], .42); mot(48.6, .75, .5)
seq(54, [(0, 72), (2.9, 69), (5.8, 67), (8.7, 64), (11.7, 65), (14.6, 69), (17.5, 70), (20.4, 65)], .42); seq(77, [(0, 67), (1.6, 62), (6.4, 65), (8, 57), (12.9, 58), (14.5, 65), (19.3, 69), (21, 72), (22.6, 74)], .42)
seq(121.4, [(0, 81), (4.6, 81), (9, 80)], .22); mot(135.2, .55, .7); mot(181.25 - .05, 1.2, .0)
seq(227.9, [(0, 70), (2.6, 74), (5.2, 72), (7.8, 67), (10.4, 69), (13, 76)], .42); seq(243.6, [(0, 72), (3.3, 76), (6.7, 79), (10, 72), (13.4, 74), (16.8, 81), (20.1, 77), (23.5, 74)], .46)
seq(325.6, [(0, 67), (3.4, 70), (6.8, 65), (10.2, 62)], .45); seq(343, [(0, 65), (2.7, 70), (5.4, 72), (8.1, 69), (10.8, 67), (13.5, 74)], .5); seq(403.6, [(0, 62), (3.5, 67), (7, 70), (10.5, 65), (14, 69), (17.4, 62)], .42)
seq(424.6, [(0, 67), (1.4, 70), (4.1, 74), (8.2, 70), (9.6, 67), (12.3, 63), (16.3, 65), (17.7, 70), (20.4, 77), (24.5, 72), (25.9, 69), (30.3, 62)], .5); seq(457.2, [(0, 70), (2.6, 67), (7.3, 62), (9.6, 58)], .48)
seq(496.2, [(0, 74), (3.4, 70), (6.9, 72), (10.3, 69), (13.8, 70), (17.2, 67), (20.7, 65), (24, 62)], .46); mot(532.4, 1.05, .34); seq(560.6, [(0, 74), (2.6, 70), (5.3, 69), (8, 65)], .4); seq(578.9, [(0, 63), (3.7, 62)], .45)
seq(642.8, [(0, 62), (3.6, 67), (7.1, 70), (10.7, 74), (14.2, 72), (17.8, 69), (21.3, 65), (24.9, 62)], .4); mot(673.5, 1.95, .5); seq(689.4, [(0, 69), (2.4, 72), (4.9, 76), (7.3, 72), (9.8, 74), (12.1, 81)], .5); seq(703.9, [(0, 67), (3.7, 62), (8.6, 74), (12.9, 57)], .4); mot(719.4, 1.25, .3)
PULSE = [(10.7, 18.2, .86, .35, .95), (121, 134.6, 1.1, .3, .7), (154.1, 178, 1.5, .28, .3), (200.2, 243.0, .8333, .32, .42), (286.8, 325.2, 1.6667, .34, .42), (360.4, 402.6, .8333, .4, .4), (471.4, 495.5, 1.25, .28, .32), (586.5, 609, 1.25, .2, .34), (609.2, 621.6, .625, .3, .7), (624.4, 635.2, .4167, .3, .8), (703.8, 716, 1.6667, .3, .3)]
ARPS = [(102.6, 120.4, .46, [50, 57, 62, 57, 53, 57], .16, .16), (139.6, 154, .25, [74, 81, 77, 86, 81, 77], .06, .09), (154.1, 178, .375, [62, 69, 65, 74, 69, 65, 77, 69], .10, .10), (205, 227.6, .4167, [50, 57, 53, 62, 57, 53], .14, .17), (243.6, 270, .335, [65, 72, 76, 81, 76, 72], .08, .12), (360.6, 382.6, .4167, [50, 50, 57, 50, 53, 50], .18, .2), (382.8, 402, .4167, [50, 57, 50, 53], .16, .12), (539.2, 557.9, .2375, [62, 69, 74, 77, 81, 77, 74, 69], .07, .17), (586.6, 609, .3125, [62, 65, 69, 74, 69, 65], .09, .14), (624.4, 635.3, .2083, [62, 65, 69, 74, 77, 81, 86, 81], .10, .22), (671, 688.8, .38, [62, 69, 65, 74], .08, .1)]

def job(a):
    k, q = a
    if k == "pad": t0, ch, d, v, w = q; return t0, pad([m2f(n) for n in ch], d + .6, .5, rng(int(t0 * 10 + 99)), min(1.8, d * .35), 2.2, w) * v
    if k == "bed": return bedgen(q)

# ---------------------------------------------------------------- ambience beds
def bedgen(kind, L=24.):
    r = rng(hash_(kind)); n = ns(L); t = tt(L); w = lambda: colored(n, r, 1.0)
    st2 = lambda f: np.stack([f(), f()])
    if kind == "room": y = st2(lambda: lp(w(), 420) * .5 + bp(w(), 900, 2600) * .10); h = sum(a * np.sin(TAU * f * t + p) for f, a, p in ((60, .25, 0), (120, .32, 1), (180, .1, 2), (240, .07, 3))); y = y + h * .55
    elif kind == "desk": y = st2(lambda: lp(w(), 260) * .32); tick = impulse_train(np.arange(.2, L, 1.0), L)[:n]; c = np.convolve(tick, bp(nz(.03, 5), 1800, 5200) * E(.03, .0005, .004), "full")[:n]; y = y + pan(c, .4) * .5
    elif kind == "night":
        y = st2(lambda: bp(w(), 120, 700) * .34 * (1 + .5 * smooth_noise(n, r, .25)))
        for i in range(7):
            f = r.uniform(3900, 5200); per = r.uniform(.55, 1.4); g = (signal.square(TAU * t / per, .38) > 0) * (.5 + .5 * np.sin(TAU * r.uniform(26, 34) * t)); y = y + pan(np.sin(TAU * f * t) * lp(g * 1., 160), r.uniform(-.9, .9)) * .05
    elif kind == "wind": y = st2(lambda: bp(w(), 140, 900) * .6 * (1 + .8 * smooth_noise(n, r, .22)) + bp(w(), 1200, 4200) * .12 * (1 + smooth_noise(n, r, .3)))
    elif kind == "dawn":
        y = st2(lambda: bp(w(), 150, 900) * .42 * (1 + .6 * smooth_noise(n, r, .25)))
        for i in range(16):
            a = r.uniform(0, L - 1.2); f = r.uniform(2600, 4300)
            for j in range(int(r.integers(2, 5))): d = .1; c = np.sin(phase(f * (1 + .18 * np.sin(np.pi * np.linspace(0, 1, ns(d))) * r.uniform(-1, 1)))) * np.sin(np.pi * np.linspace(0, 1, ns(d))) ** 2; b = np.zeros(n); i0 = ns(a + j * .16); b[i0:i0 + len(c)] = c[:n - i0]; y = y + pan(b, r.uniform(-.8, .8)) * .07
    elif kind == "jungle":
        y = st2(lambda: bp(w(), 200, 1200) * .3)
        for i in range(5):
            p = r.uniform(-.9, .9); per = r.uniform(1.6, 2.6); a = r.uniform(0, 1.5); f = r.uniform(.96, 1.05); b = np.zeros(n)
            while a < L - .5:
                for f0, d, o in ((1160, .1, 0), (2090, .16, .15)): c = np.sin(phase(np.linspace(f0, f0 * 1.09, ns(d)) * f)) * np.sin(np.pi * np.linspace(0, 1, ns(d))) ** 1.2; i0 = ns(a + o); b[i0:i0 + len(c)] += c
                a += per
            y = y + pan(b, p) * .10
    elif kind == "space": y = st2(lambda: lp(w(), 110, 3) * 1.1) + st2(lambda: bp(w(), 2400, 6000) * .05 * (1 + .7 * smooth_noise(n, r, .2))); y = y + np.sin(TAU * 41.2 * t) * .18 * (1 + .4 * np.sin(TAU * t / 8))
    elif kind == "void": y = st2(lambda: lp(w(), 180) * .4 + bp(w(), 3200, 7000) * .035); y = y + sum(a * np.sin(TAU * f * t) for f, a in ((73.4, .16), (146.8, .05))) * (1 + .3 * np.sin(TAU * t / 6))
    y = y / (y.std() + 1e-9); x = ns(2.0); f = np.linspace(0, 1, x); z = y[:, :-x].copy(); z[:, :x] = z[:, :x] * np.sqrt(f) + y[:, -x:] * np.sqrt(1 - f); return kind, z
def hash_(s): return sum(ord(c) * (i + 3) for i, c in enumerate(s))
BED = {"open": "room", "ear": "dawn", "ehman": "night", "work": "desk", "page": "desk", "code": "void", "scale": "void", "shape": "void", "seventy": "void", "fixed": "night", "hydrogen": "space", "quiet": "void", "horns": "night", "second": "desk", "again": "night", "voyager": "space", "ordinary": "desk", "reflect": "space", "fell": "desk", "gray": "desk", "comet": "desk", "lost": "dawn", "empty": "wind", "reply": "jungle", "collapse": "jungle", "archive": "room", "idea": "space", "proof": "desk", "know": "void", "perhaps": "space", "rarely": "wind", "tonight": "room"}
ONE = {"open2": "night", "open11": "wind", "open12": "jungle", "open13": "desk", "open14": "wind", "open15": "desk", "open16": "desk", "ear6": "night", "ehman1": "room", "ehman2": "room", "ehman7": "desk", "work3": "void", "work7": "room", "scale1": "room", "scale2": "night", "seventy2": "desk", "seventy3": "night", "seventy4": "space", "seventy5": "night", "seventy6": "night", "seventy7": "night", "fixed4": "void", "fixed5": "void", "hydrogen1": "void", "hydrogen2": "void", "hydrogen5": "desk", "hydrogen6": "desk", "quiet2": "wind", "quiet3": "wind", "quiet4": "room", "horns1": "desk", "horns5": "void", "second3": "night", "second4": "night", "second5": "night", "second6": "room", "again2": "room", "voyager1": "dawn", "voyager5": "night", "ordinary2": "space", "ordinary3": "night", "ordinary4": "void", "ordinary5": "wind", "ordinary6": "night", "reflect3": "desk", "reflect6": "desk", "fell1": "space", "fell2": "night", "fell5": "void", "gray4": "wind", "gray5": "wind", "gray6": "wind", "gray7": "wind", "gray8": "wind", "gray12": "night", "gray13": "space", "gray14": "void", "comet2": "space", "comet3": "space", "comet5": "space", "comet6": "void", "lost1": "night", "lost2": "night", "lost3": "wind", "reply2": "night", "reply4": "room", "reply6": "space", "reply7": "space", "reply8": "space", "collapse2": "wind", "collapse4": "night", "archive4": "void", "archive5": "void", "archive6": "space", "proof2": "void", "proof3": "void", "proof4": "night", "proof6": "space", "proof7": "space", "know1": "night", "know2": "room", "know5": "night", "perhaps3": "night", "perhaps4": "room", "rarely2": "desk", "rarely4": "space", "tonight1": "wind"}

if __name__ == "__main__":
    T0 = time.time(); mus = np.zeros((2, N)); fx = np.zeros((2, N)); beds = np.zeros((2, N)); R = rng(77)
    M = lambda x, v, g=1., p=0.: place(mus, pan(x, p) if np.ndim(x) == 1 else x, max(0, v + LEAD), g)
    F = lambda x, v, g=1., p=0.: place(fx, pan(x, p) if np.ndim(x) == 1 else x, max(0, v + LEAD), g)
    jobs = []
    for a, b, ch, step, v, w in PADS:
        k = 0; t0 = a
        while t0 < b - .3: d = min(step, b - t0); jobs.append(("pad", (t0, ch[k % len(ch)], d, v, w))); t0 += step; k += 1
    kinds = sorted(set(BED.values()) | set(ONE.values())); jobs += [("bed", k) for k in kinds]
    with Pool(int(os.environ.get("CPU", 3))) as P: out = P.map(job, jobs, chunksize=2)
    beds_ = {}
    for (k, q), (key, y) in zip(jobs, out):
        if k == "pad": M(y, key, .55)
        else: beds_[key] = y
    print("pads", round(time.time() - T0)); 
    for t0, m, v, p, d in NOTES:
        if v > 0: M(felt(m2f(m), min(.95, v), d, int(t0 * 7)), t0, .62, float(np.clip(p, -.6, .6)))
    for a, b, per, dk, g in PULSE:
        x = a; k = 0; n = ns(.6); u = np.arange(n) / SR; th = np.sin(phase(44 + 42 * np.exp(-u * 32))) * np.exp(-u * 8) * np.minimum(1, u / .003)
        while x < b - .05: M(th, x, g * .55 * (1 if k % 2 == 0 else dk + .3) * min(1, (x - a) / 3 + .4)); x += per; k += 1
    for a, b, per, ns_, v0, v1 in ARPS:
        x = a; k = 0
        while x < b - .05: u = (x - a) / (b - a); M(pluckS(m2f(ns_[k % len(ns_)]), .7), x, (v0 + (v1 - v0) * u) * (1.25 if k % len(ns_) == 0 else 1), .5 * np.sin(k * 1.7)); x += per; k += 1
    # the six values as six tones, heard whenever the shape is drawn
    for i, (q, h) in enumerate(zip([181.25, 182.25, 183.45, 184.95, 186.05, 187.25], [6, 14, 26, 30, 19, 5])): M(felt(m2f(MOTIF[i]), .75, 5, i), q, .8); M(felt(m2f(MOTIF[i] - 24), .7, 5, i + 9), q, .6); F(whoosh(.9, 180, 500 + h * 40), q, .10)
    # ------------------------------------------------------------ hits, risers
    for v, g in ((-1.0, .5), (18.4, .9), (53.35, .5), (76.7, .45), (120.8, .4), (136.78, .85), (139.15, .4), (190.15, .95), (200.2, .4), (227.8, .4), (243.4, .5), (283.05, 1.1), (286.7, .4), (313.1, .4), (338.9, .5), (360.45, .4), (403.45, .45), (424.25, .4), (454.6, .4), (471.45, .35), (495.9, .5), (506.7, .35), (539.0, .45), (586.45, .4), (621.9, 1.3), (635.4, 1.4), (642.4, .4), (670.9, .5), (689.0, .4), (690.95, .7), (703.65, .4), (718.7, .45), (734.68, .35), (735.42, 1.15)): F(boom(), v, .42 * g)
    for a, b, g in ((14.6, 18.35, .5), (131.9, 135.95, .45), (187.6, 190.1, .4), (281.4, 283.0, .5), (239.9, 243.2, .3), (618.6, 621.9, .55), (631.6, 635.35, .75), (572.0, 572.6, .2), (732.4, 734.66, .5)): F(riser(b - a), a, .30 * g)
    # ------------------------------------------------------------ printer rows: start, period, count, level
    def row(v, g=1.):
        d = .2; imp = impulse_train(np.arange(0, .15, .0105), d, R.uniform(.5, 1, 15)); c = np.convolve(imp, bp(nz(.012, 3), 900, 5200) * E(.012, .0003, .003), "full")[:ns(d)]; F(c, v + .03, .32 * g, -.05); F(modal(.12, [(190, .5, .03), (410, .3, .02)]), v, .10 * g); F(bp(nz(.13, 9), 600, 3000) * E(.13, .03, .03), v + .14, .05 * g)
    for a, per, n_, g in ((10.7, .62, 7, .8), (15.0, 1.05, 2, 1.1), (17.1, .8, 2, 1.3), (18.4, .85, 3, .9), (28.8, .85, 4, .45), (119.1, .7, 3, .7), (154.1, 1.6, 3, .8), (328.9, .42, 6, .8), (673.4, .75, 5, .9)): [row(a + k * per, g) for k in range(n_)]
    # pens, chalk
    def scratch(a, b, lo, hi, g, rate=9):
        d = b - a; n = ns(d); e = np.clip(.55 + .45 * np.sin(TAU * rate * tt(d) + 2 * smooth_noise(n, R, 2)), 0, 1); F(bp(nz(d, a), lo, hi) * lp(e, 40) * np.minimum(1, np.minimum(tt(d), d - tt(d)) / .05), a, g)
    scratch(44.9, 47.1, 1800, 5200, .055, 3); scratch(49.8, 51.0, 1800, 5200, .06, 6); scratch(129.5, 131.25, 1800, 5200, .07, 3); scratch(135.1, 136.85, 1800, 5200, .08, 6); scratch(257.8, 260.6, 1400, 4200, .07, 5); scratch(102.6, 105.4, 2400, 6000, .03, 4); scratch(206.4, 209, 2400, 6000, .025, 4)
    for k in range(9): F(modal(.06, [(1900, .4, .008), (3200, .2, .005)]), 257.8 + k * .32, .08)
    # objects
    clunk = lambda v, g=1., f=130: (F(modal(.3, [(f, .6, .05), (f * 2.3, .4, .03), (f * 5.1, .2, .015)]), v, .3 * g), F(bp(nz(.05, 4), 1200, 4500) * E(.05, .0005, .008), v, .18 * g))
    [clunk(77.2 + k * 2.9 / 6, .9) for k in range(6)]; clunk(99.5, .6, 420); clunk(421.95, .6, 420)
    [F(boom(.5, 120, 70) + lp(nz(.5, 8), 900) * E(.5, .002, .05) * .5, 105.6 + q, .30) for q in (.34, 1.29, 2.24)]
    [F(modal(.16, [(95, .6, .035), (240, .3, .02)]) + .2 * bp(nz(.16, 2), 500, 2600) * E(.16, .002, .02), v, .22) for v in np.arange(80.78, 84.2, np.pi / 4.2)]
    [F(modal(.14, [(120, .5, .03), (300, .2, .015)]), v, .10) for v in np.arange(69.3, 72.8, np.pi / 3)]
    tick = lambda v, g=1.: F(modal(.05, [(2600, .5, .006), (4100, .3, .004)]), v, .16 * g)
    [tick(200.45 + k * .115, .8) for k in range(26)]; [tick(707.7 + k * .11, .6) for k in range(20)]; [tick(209.4 + k * .8333, .45) for k in range(22)]
    [F(glass(m2f(74 + (0, 7, 3, 12, 7, 3)[i]), 3.2, .5), v, .22, (i - 2.5) * .2) for i, v in enumerate([139.2, 140.2, 141.2, 142.1, 143.1, 144.0])]
    [F(glass(m2f(81 - i * 2), 1.4, .4), 149.9 + i * .1, .08) for i in range(6)]
    for i in range(6): F(whoosh(.8, 160, 700), 166.1 + i * .28, .07); F(whoosh(.9, 160, 900), 169.2 + i * .36, .08); F(whoosh(1., 140, 600), 151.55 + i * .12, .06)
    # the hydrogen line: a faint 1420 Hz tone whenever the narrow channel lights up
    def line(a, b, g=1.): d = b - a; t = tt(d); e = np.minimum(1, t / .25) * np.minimum(1, (d - t) / .5); F((np.sin(TAU * 1420 * t) + .5 * np.sin(TAU * 710 * t) + .5 * np.sin(TAU * 355 * t)) * e * (1 + .12 * np.sin(TAU * 5 * t)), a, .022 * g)
    line(246.7, 252.2); line(283.05, 286.4, 1.5); line(597.0, 600.1, .5); line(646.7, 649.6, .8); line(678.8, 680.5, .8); line(734.68, 737.0, 1.3)
    [F(glass(m2f(n), 2.6, .4), 251.9 + i * .62, .07, R.uniform(-.8, .8)) for i, n in enumerate([84, 88, 91, 86, 93, 89, 84, 96])]; [F(glass(m2f(86 + (0, 5, 3, 10, 7, 12, 8)[i]), 2.8, .4), 265.05 + i * .42, .10, (-.7, .3, -.2, .8, -.8, .1, .7)[i]) for i in range(7)]
    [F(glass(m2f(93), 3, .35), v, .10, p) for v, p in ((234.0, .1), (294.6, .3), (298.4, -.3), (317.1, 0), (223.9, .2), (533.9, 0), (699.2, 0), (714.7, -.3), (682.4, .1))]
    # vehicles
    def roar(a, b, lo, hi, g, peak=.5, p0=0, p1=0):
        d = b - a; u = np.linspace(0, 1, ns(d)); e = np.exp(-((u - peak) / .28) ** 2); x = bp(colored(ns(d), rng(int(a)), 1), lo, hi) * e; th = np.linspace(p0, p1, len(x)); F(np.stack([x * np.cos((th + 1) * np.pi / 4), x * np.sin((th + 1) * np.pi / 4)]), a, g)
    roar(230.6, 234.6, 70, 900, .5, .4, .7, -.7); roar(373.9, 378.0, 60, 700, .5, .5); roar(377.6, 383.2, 70, 500, .28, .45, .6, -.6); roar(338.7, 346.5, 28, 420, .7, .42); roar(339.0, 345, 400, 2600, .2, .4); roar(365.8, 370.2, 500, 1500, .05, .5, -.8, .8)
    for k in range(4): F(pluckS(1050, .3), 363.2 + k * .7, .05); F(pluckS(1050, .3), 363.2 + k * .7 + .16, .03)
    [F(modal(1.6, [(f, .4, .5), (f * 1.47, .3, .35), (f * 2.61, .2, .2)], glide=.02, glide_tau=.4), v, .10) for v, f in ((393.4, 210), (397.3, 170), (398.9, 230), (385.8, 260))]; line(386.0, 389.6, .4); F(boom(1.5, 110, 60), 386.4, .2)
    d = 4.4; t = tt(d); F((lp(signal.sawtooth(TAU * 31 * t + .6 * np.sin(TAU * 1.3 * t)), 260) + lp(nz(d, 2), 200) * .7) * np.minimum(1, np.minimum(t, d - t) / .4), 510.3, .20)
    for v in (511.0 + 1.5, 512.07 + 1.5, 513.13 + 1.4): F(boom(1.2, 95, 45), v, .3); F(bp(nz(.7, v), 700, 5000) * E(.7, .002, .13), v, .12); F(modal(1.2, [(310, .4, .25), (522, .3, .2), (930, .2, .12)]), v, .12)
    # Arecibo: carrier hum, alarm, cut-off
    d = 558.0 - 541.2; t = tt(d); F(sum(a * np.sin(TAU * f * t) for f, a in ((55, .5), (110, .35), (165, .2), (220, .12))) * np.minimum(1, t / 2.4) * (1 + .15 * np.sin(TAU * 3 * t)), 541.2, .11); clunk(558.0, 1.3, 90); F(boom(2.5, 90, 28), 558.0, .35)
    [F(fades(np.sin(TAU * 620 * tt(.28)) + .3 * np.sin(TAU * 1240 * tt(.28)), .01, .05), 555.3 + k * .62, .035) for k in range(4)]; F(whoosh(2.4, 900, 4500), 555.2, .05)
    [F(modal(.03, [(2300, .3, .004)]), v, .05, R.uniform(-.7, .7)) for v in np.sort(R.uniform(544.6, 549.4, 46))]
    d = 9.5; F(bp(nz(d, 12), 1500, 6500) * np.minimum(1, np.minimum(tt(d), d - tt(d)) / 1.5) * (.6 + .4 * np.sin(TAU * .7 * tt(d))), 560.3, .025)
    # collapse
    for v, g in ((572.6, 1.0), (573.3, .8), (573.7, .8)): F(modal(1.1, [(240, .5, .2), (610, .4, .12), (1370, .3, .06)], glide=.3, glide_tau=.05), v, .35 * g); F(bp(nz(.12, v), 900, 7000) * E(.12, .0005, .02), v, .35 * g)
    F(boom(4.5, 90, 24), 574.75, 1.0); F(lp(nz(4, 21), 700) * E(4, .01, .9), 574.75, .40); F(bp(nz(2.5, 22), 900, 5000) * E(2.5, .005, .35), 574.75, .16); [F(modal(.9, [(f, .4, .2), (f * 1.9, .2, .1)]), 574.8 + i * .16, .12, R.uniform(-.7, .7)) for i, f in enumerate((180, 320, 260, 410, 230, 150, 290))]
    # magnetar, wave, atoms, flash
    d = 9.3; t = tt(d); F(np.stack([np.sin(TAU * 52 * t) * (.6 + .4 * np.sin(TAU * 1.4 / 6.283 * 6.283 * t + p)) + .4 * bp(nz(d, 31 + p), 200, 800) * (.5 + .5 * np.sin(TAU * 1.4 * t + p)) for p in (0, 1.5)]) * np.minimum(1, np.minimum(t, d - t) / 1.2), 611.7, .16)
    F(lp(nz(5, 41), 1600) * E(5, .01, 1.2), 621.9, .30); F(whoosh(2.8, 160, 1200), 624.4, .30)
    [F(glass(m2f(74 + (0, 3, 7, 10, 12, 15, 19)[i % 7]) * (1 + (.03 * (1 - i / 34)) * R.uniform(-1, 1)), 2., .4), 627.3 + 4.2 * (i / 34) ** .8, .05, R.uniform(-.8, .8)) for i in range(34)]
    for n in (62, 69, 74, 81, 86, 93): F(glass(m2f(n), 5, .5), 635.4, .16, R.uniform(-.6, .6)); F(glass(m2f(n), 5, .5), 690.9, .09, R.uniform(-.6, .6))
    F(lp(nz(4, 51), 3000) * E(4, .01, .9), 635.4, .20); [F(glass(m2f(m), 2.4, .5), 694.5 + i * .98, .10) for i, m in enumerate((69, 76, 81))]; F(whoosh(3.6, 300, 1200), 693.9, .10)
    # last page
    for v, g, n in ((727.7, 1., 74), (730.8, 1., 76), (732.25, 1., 74)): F(pluckS(m2f(n), .8), v, .16 * g); F(glass(m2f(n + 12), 1.6, .4), v, .07)
    [M(felt(m2f(n), .85, 7, n), 735.42, .85) for n in (38, 50, 62)]
    print("fx", round(time.time() - T0))
    # ------------------------------------------------------------ beds follow the pictures
    shots = json.load(open(f"{EP}/shots.json")); segs = []
    for tag, a, b in shots:
        k = ONE.get(tag, BED[tag.rstrip("0123456789")])
        if segs and segs[-1][0] == k: segs[-1][2] = b
        else: segs.append([k, a, b])
    LV = {"room": .9, "desk": .55, "night": .8, "wind": 1.0, "dawn": .75, "jungle": .8, "space": .85, "void": .6}
    for k, a, b in segs:
        z = beds_[k]; d = b - a + .5; n = ns(d); off = int(R.integers(0, z.shape[1])); y = np.take(z, np.arange(off, off + n), axis=1, mode="wrap"); f = np.minimum(1, np.minimum(np.arange(n), np.arange(n)[::-1]) / ns(.45)); place(beds, y * f, max(0, a - .25 + LEAD), .02 * LV[k])
    q = np.arange(N) / SR - LEAD; hush = np.interp(q, [-1.2, 1.2, 280.8, 281.6, 282.9, 283.05, 638.9, 640.6, 641.8, 642.6, 736.95, 737.02], [0, 1, 1, .15, .15, 1, 1, .1, .1, 1, 1, 0]); beds *= hush; mus *= np.interp(q, [280.8, 281.6, 282.95, 283.05, 638.9, 640.4, 642.0, 642.6], [1, .1, .1, 1, 1, .12, .12, 1])
    # ------------------------------------------------------------ voice, ducking, master
    vo, sr = read_wav(f"{EP}/voice/{os.environ.get('VO', 'vo_directed.wav')}"); vo = signal.resample_poly(vo[0], SR, sr); y = np.zeros(N); i0 = ns(LEAD); m = min(len(vo), N - i0); y[i0:i0 + m] = vo[:m]; vo = y
    vo = peq(peq(hp(vo, 68), 160, 1.6, .8), 3400, 2.2, .9); vo = vo * dbg(-16.0 - integrated(st(vo))); ir0 = make_ir(.7, 9); vo2 = st(vo) + .035 * convolve_st(vo, ir0)[:, :N]
    env = np.sqrt(np.convolve(vo ** 2, np.ones(ns(.05)) / ns(.05), "same")); key = np.clip(env / .03, 0, 1); a1 = np.exp(-1 / (.35 * SR / 64)); k64 = key[::64]; sm = np.zeros_like(k64); acc = 0.
    for i, v in enumerate(k64): acc = max(v, a1 * acc + (1 - a1) * v); sm[i] = acc
    duck = np.interp(np.arange(N), np.arange(len(sm)) * 64, sm)
    ir = make_ir(3.2, 5); mus = hp(mus + .30 * convolve_st(mus, ir)[:, :N], 30); fx = hp(fx + .16 * convolve_st(fx, ir)[:, :N], 26)
    print("levels raw", [round(integrated(x), 1) for x in (mus, fx, beds)])
    mus *= dbg(-25.0 - integrated(mus)); fx *= dbg(-25.5 - integrated(fx)); beds *= dbg(-38.0 - integrated(beds))
    mus *= dbg(-4.5) ** duck; fx *= dbg(-3.5) ** duck
    # speech guard: wherever music + effects come within 9 dB of a line, step them back for that line only
    guard = np.zeros(N // 480 + 2); rms = lambda v: 20 * np.log10(np.sqrt((v ** 2).mean()) + 1e-9); J = f"{EP}/voice/vo_directed.json"
    for _, who, a, b, *_r in (json.load(open(J)) if os.path.exists(J) else []):
        i, j = ns(a + LEAD), ns(min(b, DUR - LEAD - .1) + LEAD - .05); cut = 9 - (rms(vo[i:j]) - rms((mus + fx)[:, i:j].mean(0)))
        if cut > 0: q = slice(int((a + LEAD - .12) * 100), int((b + LEAD) * 100)); guard[q] = np.minimum(guard[q], -min(cut, 9.5))
    guard = np.convolve(np.pad(guard, 12, "edge"), np.hanning(25) / np.hanning(25).sum(), "valid")[:len(guard)]; g_ = dbg(1) ** np.interp(np.arange(N), np.arange(len(guard)) * 480, guard); mus *= g_; fx *= g_; print("guarded seconds", round(float((guard < -1).sum() / 100), 1))
    mix = vo2 + mus + fx + beds; mix *= np.clip((DUR - np.arange(N) / SR) / .8, 0, 1); mix = np.tanh(mix * 1.1) / 1.1; mix *= dbg(-14.3 - integrated(mix)); lim = dbg(-2.6); pk = np.abs(mix).max()
    if pk > lim:
        from scipy.ndimage import minimum_filter1d, uniform_filter1d
        g = np.minimum(1, lim / np.maximum(np.abs(mix).max(0), 1e-9)); w = ns(.004); g = uniform_filter1d(minimum_filter1d(g, 2 * w + 1), 2 * w + 1); mix = mix * g
    os.makedirs(f"{EP}/audio", exist_ok=True); write_wav(f"{EP}/audio/mix.wav", mix, 16)
    for n_, x in (("mus", mus), ("fx", fx + beds)): np.save(f"/tmp/claude-0/s/427650275901/scratchpad/{n_}.npy", x[:, ::8].astype(np.float32))
    print("LUFS %.1f peak %.1f | voice %.1f music %.1f fx %.1f beds %.1f | %ds" % (integrated(mix), true_peak(mix), integrated(vo2), integrated(mus), integrated(fx), integrated(beds), time.time() - T0))
