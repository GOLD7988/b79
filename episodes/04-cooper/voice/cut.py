# cuts the raw takes into lines and lays them out on the film's time line. Writes vo.wav (stereo, 48 kHz), mouth.json and lines.json {id: [start, end, who, [[word, start, end], ...]]}
import json, re, subprocess, sys, numpy as np, os, difflib
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + "/.."); import script
SR = 48000; W = json.load(open(H + "/words.json")); F = script.flat()
CH = {"c1": (1, 7), "c2": (8, 13), "c3": (14, 20), "c4": (21, 27), "c5": (28, 33), "c6": (34, 38), "c7": (39, 44), "c8": (45, 48), "c9": (49, 53)}
SRC = {f"n{i:02d}": c for c, (a, b) in CH.items() for i in range(a, b + 1)}; ORD = {}
for i, who, _, _ in F: ORD.setdefault(SRC.get(i, who), []).append(i)
TX = {i: t for i, _, _, t in F}
# silence after each line, in seconds. n27 keeps room for the three flashes: only the storm, no voice and no music
GAP = dict(n01=.45, n02=.9, n03=.7, n04=2.2, n05=.7, n06=.9, n07=1.3, n08=.9, d1a=1.1, n09=1.1, n10=.7, d2a=.9, n11=.8, n12=1.4, n13=1.4, n14=1.2, d3a=.7, d3b=1.1, n15=2.0, n16=.8, n17=.8, n18=1.4, n19=.7, n20=1.8, d4a=1.0,
  n21=2.2, n22=.7, n23=.9, n24=2.6, n25=1.0, n26=2.4, d5a=1.7, d5b=1.3, n27=8.6, n28=.7, n29=1.6, d6a=3.0, n30=2.2, n31=.8, n32=2.0, n33=1.9, n34=.7, n35=.8, n36=1.6, n37=.8, n38=3.2,
  n39=.6, n40=1.6, n41=.7, n42=1.0, n43=.7, n44=1.6, n45=.6, n46=.7, n47=.9, n48=2.8, n49=1.0, n50=1.8, n51=1.2, n52=2.2, n53=0)
KEEP = 1.05                                                # no pause inside a line is longer than this
WIRE = ("d5a", "d5b", "d6a")                               # heard from the loudspeaker of the plane
PAN = {"cooper": -.12, "tina": .18, "pilot": .05}
def load(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{H}/raw/{f}.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).copy()
def env(x, w=480):
    c = np.concatenate([[0], np.cumsum(x.astype(np.float64) ** 2)]); i = np.arange(len(x)); return 10 * np.log10((c[np.minimum(len(x), i + w // 2)] - c[np.maximum(0, i - w // 2)]) / w + 1e-12)
nz = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
def begins(c):
    """index in the transcript of the first word of each line"""
    S = [(nz(w), i, k) for i in ORD[c] for k, w in enumerate(TX[i].split())]; T = [nz(w[0]) for w in W[c]]; m = {}
    for a, b, n in difflib.SequenceMatcher(None, [s[0] for s in S], T, False).get_matching_blocks():
        for q in range(n): m[a + q] = b + q
    out = []
    for q, (w, i, k) in enumerate(S):
        if k: continue
        if q in m: out.append(m[q]); continue
        p = q - 1                                          # a number written with digits: the word after the last matched one, or 0
        while p >= 0 and p not in m: p -= 1
        assert q - p == 1, (c, i, w); out.append(m[p] + 1 if p >= 0 else 0)
    return out
def runs(q):
    d = np.flatnonzero(np.diff(np.concatenate([[0], q.astype(int), [0]]))); return list(zip(d[::2], d[1::2]))
def pieces(c):
    x = load(c); e = env(x); ws = W[c]; st = begins(c); out = {}; floor = np.percentile(e, 4); q = e < max(-50, floor + 8); cut = [0]
    for j in st[1:]:                                       # the longest silence near each change of line
        a, b = int((ws[j - 1][1] + .1) * SR), int((ws[j][1] + .35) * SR); r = max(runs(q[a:b]), key=lambda u: u[1] - u[0], default=(0, 0))
        if r[1] - r[0] < .2 * SR: print("short silence", c, ws[j][0], (r[1] - r[0]) / SR)
        cut.append(a + (r[0] + r[1]) // 2)
    cut.append(len(x))
    for n, i in enumerate(ORD[c]):
        y = x[cut[n]:cut[n + 1]]; v = np.flatnonzero(env(y) > -50); s = max(0, v[0] - 1400); t = min(len(y), v[-1] + 7000); y = y[s:t].copy(); off = (cut[n] + s) / SR
        w = [[u[0], u[1] - off, u[2] - off] for u in ws[st[n]:st[n + 1] if n + 1 < len(st) else None]]
        for a, b in reversed([r for r in runs(env(y) < max(-50, floor + 8)) if r[1] - r[0] > KEEP * SR and r[0] > 0 and r[1] < len(y)]):   # shorten a pause that is too long
            k = b - a - int(KEEP * SR); m = (a + b) // 2; l, h = m - k // 2, m - k // 2 + k; f = 960; z = np.concatenate([y[:l], y[h:]]); z[l - f:l] = y[l - f:l] * np.linspace(1, 0, f) + y[h - f:h] * np.linspace(0, 1, f); y = z; print("pause", i, round((b - a) / SR, 2), "->", KEEP)
            for u in w:
                for g in (1, 2):
                    if u[g] * SR > m: u[g] -= k / SR
        f = 480; y[:f] *= np.linspace(0, 1, f); y[-2400:] *= np.linspace(1, 0, 2400); out[i] = (y, w)
    return out
def loud(y): e = env(y, min(19200, len(y) // 3))[::2400]; v = e[e > e.max() - 18]; return 10 * np.log10(np.mean(10 ** (v / 10)))
def calmer(y, w, f0=86, flat=.55, slow=1.06):
    """Cooper gives his orders in the same low voice as his other lines: lower, flatter and a little slower"""
    import parselmouth; from parselmouth.praat import call
    s = parselmouth.Sound(y.astype(np.float64), SR); m = call(s, "To Manipulation", .01, 60, 260); t = call(m, "Extract pitch tier"); n = call(t, "Get number of points"); P = [(call(t, "Get time from index", k), call(t, "Get value at index", k)) for k in range(1, n + 1)]; md = np.median([v for _, v in P])
    call(t, "Remove points between", 0, s.duration)
    for a, v in P: call(t, "Add point", a, f0 * (v / md) ** flat)
    call([t, m], "Replace pitch tier"); d = call(m, "Extract duration tier"); call(d, "Add point", 0, slow); call([d, m], "Replace duration tier"); z = call(m, "Get resynthesis (overlap-add)").values[0]
    e = env(z, 9600); g = np.convolve(np.clip(-.35 * (e - np.percentile(e, 85)), -4, 3), np.ones(4800) / 4800, "same"); return (z * 10 ** (g / 20)).astype(np.float32), [[a, b * slow, c * slow] for a, b, c in w]
def wire(y):
    n = len(y); s = np.fft.rfft(y); f = np.fft.rfftfreq(n, 1 / SR); s *= 1 / (1 + (330 / np.maximum(f, 1)) ** 6) / (1 + (f / 3100) ** 8) * (1 + .9 * np.exp(-((f - 1700) / 600) ** 2)); y = np.fft.irfft(s, n); y = np.tanh(y / np.abs(y).max() * 2.6); s = np.fft.rfft(y); s *= 1 / (1 + (f / 4200) ** 8) / (1 + (260 / np.maximum(f, 1)) ** 4); return np.fft.irfft(s, n).astype(np.float32)
def room(sec, damp, seed=5):
    r = np.random.default_rng(seed); m = int(sec * SR); h = r.normal(size=(m, 2)) * np.exp(-np.arange(m) / (sec * SR / 6.5))[:, None]; h = np.stack([np.convolve(h[:, c], np.ones(damp) / damp, "same") for c in (0, 1)], 1); h[: int(.009 * SR)] = 0; return h / np.sqrt((h ** 2).sum(0))
if __name__ == "__main__":
    P = {}; t = 0; L = {}; buf = []; M = {}
    for c in ORD: P.update(pieces(c))
    for i, who, _, _ in F:
        y, w = P[i]
        if i in WIRE: y = wire(y)
        if i == "d4a": y, w = calmer(y, w)
        tgt = -20.5 if not who else -21.5 if i in WIRE else -20.2; y = y * 10 ** ((tgt - loud(y)) / 20); buf.append((int(t * SR), y, who, i)); L[i] = [round(t, 3), round(t + len(y) / SR, 3), who, [[a, round(b + t, 2), round(d + t, 2)] for a, b, d in w]]; t += len(y) / SR + GAP[i]
    T = int((t + .3) * SR); out = np.zeros((T, 2), np.float32); near, far = room(.22, 7), room(.5, 9)
    for a, y, who, i in buf:
        p = PAN.get(who, 0); out[a:a + len(y)] += (np.stack([y * np.cos((p + 1) * np.pi / 4), y * np.sin((p + 1) * np.pi / 4)], 1) * 2 ** .5)[: T - a]
        if who:
            h, g = (far, .16) if i in WIRE else (near, .06); m = len(y) + len(h) - 1; nf = 1 << (m - 1).bit_length(); wet = np.stack([np.fft.irfft(np.fft.rfft(y, nf) * np.fft.rfft(h[:, c], nf), nf)[:m] for c in (0, 1)], 1) * g; b = min(T, a + m); out[a:b] += wet[: b - a]
            e = np.sqrt(np.maximum(1e-9, np.array([np.mean(y[k:k + 1600] ** 2) for k in range(0, len(y), 1600)]))); M[i] = [round(float(v), 2) for v in np.clip(e / np.percentile(e, 92), 0, 1.15)]
    print("loudest peaks", sorted(((round(20 * np.log10(np.abs(y).max()), 1), i) for _, y, _, i in buf), reverse=True)[:6])
    pk = np.abs(out).max(); print("length", round(T / SR, 2), "peak", round(20 * np.log10(pk), 1)); out *= min(1, .89 / pk)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", f"{H}/vo.wav"], input=out.astype(np.float32).tobytes())
    json.dump(M, open(H + "/mouth.json", "w"), separators=(",", ":")); json.dump(L, open(H + "/lines.json", "w"), separators=(",", ":"), ensure_ascii=False)
    print(" ".join(f"{k}:{v[0]:.1f}-{v[1]:.1f}" for k, v in L.items()))
