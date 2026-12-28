# cuts the raw takes into lines and lays them out on the film's time line. Writes vo.wav (stereo, 48 kHz) and lines.json {id: [start, end, who, [[word, start, end], ...]]}
import json, re, subprocess, sys, numpy as np, os
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + "/.."); import script
SR = 48000; W = json.load(open(H + "/words.json")); F = script.flat()
def load(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{H}/raw/{f}.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).copy()[: int(1.9 * SR) if f == "cageman" else None]
n = lambda s: re.sub(r"[^a-z]", "", s.lower())
CH = {"c1": range(1, 4), "c2": range(4, 9), "c3": [9, 10, 12, 13, 14, 15, 16], "c4": [17, 18, 19, 20, 22, 23, 24], "c5": range(25, 32), "c6": range(32, 35), "c7": range(35, 42), "c8": range(42, 46), "n11": [11], "n21": [21], "n46": [46]}; EXTRA = {"d6d": "cageman2"}
SRC = {f"n{i:02d}": c for c, r in CH.items() for i in r}; ORD = {}
for i, who, _, _ in F: ORD.setdefault(EXTRA.get(i) or SRC.get(i, who), []).append(i)
TX = {i: t for i, _, _, t in F}; WHO = {i: w for i, w, _, _ in F}
GAP = dict(n01=.55, n02=.7, n03=5.2, n04=.7, n05=.9, n06=1.1, n07=.9, n08=1.0, d1a=.45, d1b=.7, d1c=.9, d1d=2.2, n09=.6, n10=.6, d2a=.35, d2b=.4, d2c=1.0, n11=1.0, n12=1.0, d3a=.55, d3b=.7, d3c=1.3, n13=.35, d4a=.9, n14=.9, n15=1.3, n16=1.6,
  n17=1.1, n18=.7, n19=1.1, n20=.6, d5a=.5, d5b=.9, d5c=.6, d5d=1.5, n21=1.7, n22=.6, d6a=.35, d6b=.45, d6c=.45, d6d=.8, d6e=1.6, n23=1.4, n24=2.2, n25=.9, n26=.7, n27=.6, d7a=1.5, n28=1.4, n29=3.2, n30=1.1, n31=2.8,
  n32=1.0, d8a=.3, d8b=.45, d8c=1.5, n33=2.6, n34=2.2, n35=.8, d9a=.4, d9b=.35, d9c=.4, d9d=.6, d9e=.7, d9f=1.4, n36=.8, n37=.8, n38=.7, n39=.9, n40=.9, n41=1.6, n42=.8, n43=2.2, n44=.9, n45=1.3, n46=0)
def env(x, w=480):
    c = np.concatenate([[0], np.cumsum(x.astype(np.float64) ** 2)]); i = np.arange(len(x)); p = (c[np.minimum(len(x), i + w // 2)] - c[np.maximum(0, i - w // 2)]) / w; return 10 * np.log10(p + 1e-12)
def words(c): return [w for w in W[c] if n(w[0]) or re.search(r"\d", w[0])]
def begins(c):
    ws, k, st, dg = words(c), 0, [], lambda q: re.search(r"\d", ws[q][0])
    for i in ORD[c]:
        t = TX[i].split(); a = n(t[0]); j = k
        while j < len(ws) and not ((n(ws[j][0]) == a or (re.match(r"1,?300", ws[j][0]) and a == "thirteen")) and (len(t) < 2 or j + 1 >= len(ws) or n(ws[j + 1][0])[:3] == n(t[1])[:3] or (dg(j + 1) and re.match(r"(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twel|thir|fif|twen)", t[1].lower())) or dg(j))): j += 1
        assert j < len(ws), (c, i, t[:3], ws[k:k + 4]); st.append(j); k = j + 1
    return st
def pieces(c):
    x = load(c); ws = words(c); e = env(x); starts = begins(c)
    out = {}
    for q, i in enumerate(ORD[c]):
        a, b = starts[q], starts[q + 1] if q + 1 < len(starts) else len(ws)
        s = 0 if a == 0 else GAPS[c][q - 1]; t = len(x) if b == len(ws) else GAPS[c][q]
        seg = x[s:t]; v = np.where(env(seg) > -52)[0]; s2, t2 = s + max(0, v[0] - 1400), min(t, s + v[-1] + 5500); y = x[s2:t2].copy(); f = min(480, len(y) // 4); y[:f] *= np.linspace(0, 1, f); f = min(2400, len(y) // 4); y[-f:] *= np.linspace(1, 0, f)
        out[i] = (y, [[w[0], round(w[1] - s2 / SR, 3), round(w[2] - s2 / SR, 3)] for w in ws[a:b]])
    return out
# cut points: the longest silence near each line change
GAPS = {}
def cuts(c):
    x = load(c); e = env(x); ws = words(c); st = begins(c)
    g = []
    for j in st[1:]:
        p0, p1 = int((ws[j - 1][1] + .1) * SR), int((ws[j][1] + .3) * SR); q = (e[p0:p1] < -46).astype(int); best = (0, (p0 + p1) // 2); a = None
        for m, u in enumerate(np.append(q, 0)):
            if u and a is None: a = m
            if not u and a is not None:
                if m - a > best[0]: best = (m - a, p0 + (a + m) // 2)
                a = None
        g.append(best[1])
        if best[0] < .15 * SR: print("short silence", c, ws[j][0], best[0] / SR)
    return g
def lufs(y):
    e = env(y, 19200)[::4800]; v = e[e > -45]; return 10 * np.log10(np.mean(10 ** (v / 10))) if len(v) else -60
if __name__ == "__main__":
    P = {}; R = {}
    for c in ORD: GAPS[c] = cuts(c); P.update(pieces(c))
    t = 0; L = {}; buf = []
    for i, who, _, _ in F:
        y, ws = P[i]; tgt = -20.5 if who is None else -20.0
        if i == "n46": tgt = -23.5
        if i == "d4a": tgt = -17.5
        if i in ("d3a",): tgt = -22
        y = y * 10 ** ((tgt - lufs(y)) / 20); buf.append((int(t * SR), y, who, i)); L[i] = [round(t, 3), round(t + len(y) / SR, 3), who, [[w, round(a + t, 2), round(b + t, 2)] for w, a, b in ws]]; t += len(y) / SR + GAP[i]
    T = int((t + .2) * SR); out = np.zeros((T, 2), np.float32); rng = np.random.default_rng(3)
    def room(sec, damp, seed):  # simple decaying noise tail
        r = np.random.default_rng(seed); m = int(sec * SR); h = r.normal(size=(m, 2)) * np.exp(-np.arange(m) / (sec * SR / 6.5))[:, None]; k = int(damp); h = np.stack([np.convolve(h[:, c], np.ones(k) / k, "same") for c in (0, 1)], 1); h[: int(.012 * SR)] = 0; return h / np.sqrt((h ** 2).sum(0))
    RM = {"d1": (1.5, 14, .13), "d5": (1.7, 14, .16), "d6": (1.3, 13, .13), "d9": (.5, 6, .1), "d8": (.25, 5, .1), "d2": (.18, 8, .05), "d3": (.18, 8, .05), "d4": (.5, 10, .08), "d7": (.3, 9, .05)}; PAN = {"visitor": -.25, "oldminer": .22, "driller": -.25, "hand": .25, "youngminer": -.25, "cageman": .28, "captain": -.2, "deckhand": .3, "inv1": -.25, "inv2": .25}
    for a, y, who, i in buf:
        p = PAN.get(who, 0); s = np.stack([y * np.cos((p + 1) * np.pi / 4), y * np.sin((p + 1) * np.pi / 4)], 1) * 2 ** .5
        out[a:a + len(y)] += s[: T - a]
        if who:
            sec, dm, g = RM[i[:2]]; h = room(sec, dm, 5); m = len(y) + len(h) - 1; nf = 1 << (m - 1).bit_length(); wet = np.stack([np.fft.irfft(np.fft.rfft(y, nf) * np.fft.rfft(h[:, c], nf), nf)[:m] for c in (0, 1)], 1) * g; b = min(T, a + m); out[a:b] += wet[: b - a]
    pk = np.abs(out).max(); print("length", round(T / SR, 2), "peak", round(20 * np.log10(pk), 1)); out *= min(1, .89 / pk)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", f"{H}/vo.wav"], input=out.astype(np.float32).tobytes()); M = {}
    for a, y, who, i in buf:
        if who: e = np.sqrt(np.maximum(1e-9, np.array([np.mean(y[k:k + 1600] ** 2) for k in range(0, len(y), 1600)]))); e = np.clip(e / np.percentile(e, 92), 0, 1.15); M[i] = [round(float(v), 2) for v in e]
    json.dump(M, open(H + "/mouth.json", "w"), separators=(",", ":")); json.dump(L, open(H + "/lines.json", "w"), separators=(",", ":"), ensure_ascii=False)
    print(" ".join(f"{k}:{v[0]:.1f}-{v[1]:.1f}" for k, v in L.items()))
