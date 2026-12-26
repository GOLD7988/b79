# voice samples with the episode's sound world: deep, close narrator + low drone + a signal that rises and fades
import sys, os; sys.path.insert(0, "../../../audio")
import numpy as np
from dsp import *
from instruments import pad, musicbox, vibes, m2f
from scipy import signal
R = rng(5)
def make(src, out):
    x, sr = read_wav(src); x = signal.resample_poly(x[0], SR, sr); x = peq(hp(x, 65), 130, 2.5, .9); x = peq(x, 3400, 1.5, .9); x = shelf(x, 9000, -2, "high")
    x = x * dbg(-17 - integrated(st(x))); LEAD, TAIL = 2.2, 3.2; N = ns(LEAD + TAIL) + len(x); v = np.zeros(N); v[ns(LEAD):ns(LEAD) + len(x)] = x; t = np.arange(N) / SR; D = N / SR
    ir = make_ir(1.9, 9, pre=.03, hf=1.6); vo = st(v) + .075 * convolve_st(v, ir)[:, :N]
    bed = np.zeros((2, N)); place(bed, pad([m2f(n) for n in (33, 40, 45, 52)], D - 3, .5, R, 2.2, 3, 420, 9), 0, .9)
    place(bed, pad([m2f(n) for n in (57, 60, 64)], D - 8, .5, R, 5, 4, 700, 8), 5, .16)
    air = np.stack([bp(R.standard_normal(N), 300, 2600), bp(R.standard_normal(N), 300, 2600)]) * (.6 + .4 * np.sin(t * .7)); bed += .022 * air
    for a, n in ((1.0, 76), (7.5, 81), (14.0, 79), (D - 3.4, 76)): place(bed, pan(vibes(m2f(n), .4, R, 3.2), .3), a, .14)
    c, w = D * .52, 4.2; g = np.exp(-((t - c) / w) ** 2); bed += pan(np.sin(TAU * 740 * t + 2.2 * np.sin(TAU * .31 * t)) * g * .012, -.2)  # the signal
    bed += .5 * convolve_st(bed, ir)[:, :N]; bed *= dbg(-31 - integrated(bed)); e = np.clip(t / 1.5, 0, 1) * np.clip((D - t) / 2.2, 0, 1)
    y = (vo + bed) * e; y *= dbg(-15 - integrated(y)); p = np.abs(y).max(); y = y if p < .8 else np.tanh(y / p * 1.2) / np.tanh(1.2) * .8; write_wav(out, y, 16); print(out, round(D, 1), round(integrated(y), 1))
os.makedirs("samples", exist_ok=True)
for k, f in (("A-deep-american", "am_onyx"), ("B-calm-british", "bm_george"), ("C-blend", "am_onyx-0.55_bm_george-0.45")): make(f"audition/{f}.wav", f"samples/{k}.wav")
