# measures the finished mix of episode 4 against the voice: python3 audio/ep4_check.py
import json, os, numpy as np
from scipy import signal
B = os.environ.get("SCR", "/tmp/claude-0/s/427650275901/scratchpad"); L = json.load(open("episodes/04-cooper/voice/lines.json")); X = np.load(f"{B}/ep4bus.npy"); SR = 12000; LEAD = 1.2
vo, mu, fx, be, mix = X; sos = signal.butter(2, [300, 4000], "band", fs=SR, output="sos"); band = lambda x: signal.sosfilt(sos, x)
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); at = lambda x, a, b: x[int((a + LEAD) * SR):int((b + LEAD) * SR)]
bv, bn = band(vo), band(mu + fx + be); low = []
for i, q in L.items():
    a, b = q[0], q[1]; m = r(at(bv, a, b)) - r(at(bn, a, b)); w = min((r(at(bv, a, b)) - r(at(bn, c, c + .5)), c) for c in np.arange(a, b - .4, .25)); low.append((round(m, 1), i, round(w[0], 1), round(float(w[1]), 1)))
low.sort(); print("voice above the rest, dB (mean, line, worst half second, when):"); print(*low[:12], sep="\n"); print("median", np.median([q[0] for q in low]))
print("stretches between lines, level of the whole mix (dBFS):")
ks = sorted(L.values(), key=lambda q: q[0]); g = [(a[1], b[0]) for a, b in zip(ks, ks[1:]) if b[0] - a[1] > 1.2]; print([(round(a, 1), round(b - a, 1), round(r(at(mix, a + .2, b - .1)), 1)) for a, b in g])
s = [(round(r(at(mix, c, c + 1)), 1), c) for c in np.arange(-1, 568, 1)]; s.sort(); print("quietest seconds", s[:12]); print("loudest seconds", s[-12:])
for n, a, b in (("opening jump", -1.2, 3), ("title", 25.2, 27.8), ("No.", 277, 279), ("flash 1", 284.2, 285.2), ("dark after 1", 285.8, 286.7), ("flash 3", 289.3, 290.3), ("kick", 294.1, 295), ("end card", 562, 568)): print(n, {k: round(r(at(x, a, b)), 1) for k, x in zip(("vo", "mus", "fx", "beds", "mix"), X)})
