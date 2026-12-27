"""Takes -> narration on the picture's clock.  python3 assemble.py  ->  ../vo_final.wav + ../vo_directed.json (used by the mix)"""
import json, os, re, sys, difflib, numpy as np
from fit import *; from words import words; from chunks import C; from num2words import num2words
V = "../"; L = json.load(open(V + "vo_lines.json")); T = "takes/"
def norm(w):
    w = w.lower().replace("é", "e").replace("’", "'"); m = re.fullmatch(r"([\d,]+)(st|nd|rd|th)?[.,!?]*", w)
    if m: n = int(m[1].replace(",", "")); s = num2words(n, to="ordinal") if m[2] else (num2words(n, to="year") if 1900 <= n < 2100 else num2words(n)); return re.findall(r"[a-z']+", s)
    return re.findall(r"[a-z']+", w)
def spans(f, lines):
    """start / end of every line inside the take, plus the words that differ from the script"""
    c = f + ".json"
    if not os.path.exists(c): json.dump(words(f)[0], open(c, "w"))
    W = [(t, a, b) for w, a, b in json.load(open(c)) for t in norm(w)]; tgt = [(t, i) for i, l in enumerate(lines) for w in l.replace("...", " ").replace("-", " ").split() for t in norm(w)]
    sm = difflib.SequenceMatcher(None, [t for t, _ in tgt], [t for t, *_ in W], autojunk=False); M = {}; bad = []
    for op, a, b, c_, d in sm.get_opcodes():
        if op == "equal": M.update({a + k: c_ + k for k in range(b - a)})
        else: bad.append((" ".join(t for t, _ in tgt[a:b]), "->", " ".join(t for t, *_ in W[c_:d])))
        if op == "replace":
            for k in range(b - a): M[a + k] = min(d - 1, c_ + k)
    out = []
    for i in range(len(lines)): k = [M[j] for j, (_, q) in enumerate(tgt) if q == i and j in M]; out.append((W[min(k)][1], W[max(k)][2]) if k else None)
    return out, bad
NUM = re.compile(r"^(it peaks|six\.|fourteen|twenty-six|thirty|nineteen\.|five\.|it was not silent|darkness|one\.|two\.|silence|a single flash|without warning)", re.I)
def silences(x, db=32):
    r = level(x); r = np.convolve(r, np.ones(3) / 3, "same"); s = r < np.percentile(r, 95) - db; o = []; i = 0
    while i < len(s):
        j = i
        while j < len(s) and s[j]: j += 1
        if j - i >= 4: o.append((i * .01, j * .01))
        i = max(j, i + 1)
    return o
def bounds(G, sp):
    """one shared cut between neighbouring lines, always inside a real silence and never the same silence twice (best path over all lines)"""
    best = {-1: (0., [])}
    for p, q in zip(sp, sp[1:]):
        m, M = min(p[1], q[0]), max(p[1], q[0]); new = {}
        for k, g in enumerate(G):
            if g[1] < m - .6 or g[0] > M + .5: continue
            far = max(0, m - g[1], g[0] - M); v = min(g[1] - g[0], .7) - 1.2 * far; prev = [(b[0], key) for key, b in best.items() if key < k]
            if prev: w, key = max(prev); new[k] = (w + v, best[key][1] + [(g[0] + g[1]) / 2])
        if not new: raise SystemExit(f"no silence near {m:.2f}")
        best = new
    return max(best.values())[1]
LEV = [(9, 1.0), (.5, 1.0), (.36, 1.0), (.28, 1.02), (.24, 1.04), (.2, 1.06), (.18, 1.08), (.16, 1.10), (.15, 1.13)]  # longest silence kept inside a line, tempo
_C = {}
def shape(key, x, lv):
    """one line at a tightness level: long silences inside it are shortened first, the tempo changes last and stays the same for a whole paragraph"""
    if (key, lv) not in _C:
        cap, k = LEV[lv]; r = level(x); s = r < r.max() - 30; o = []; p = i = 0; w = ns(.02)
        while i < len(s):
            j = i
            while j < len(s) and s[j]: j += 1
            if i > 5 and j < len(s) - 5 and (j - i) * .01 > cap + .03: m = (i + j) * .005; u, v = ns(m - cap / 2), ns(m + cap / 2); a = x[p:u].copy(); a[-w:] *= np.linspace(1, 0, w); o.append(a); x = x.copy(); x[v:v + w] *= np.linspace(0, 1, w); p = v
            i = max(j, i + 1)
        _C[key, lv] = tempo(np.concatenate(o + [x[p:]]), k)
    return _C[key, lv]
def pava(y, w):
    B = []
    for v, q in zip(y, w):
        B.append([v, q, 1])
        while len(B) > 1 and B[-2][0] > B[-1][0]: a, b = B[-2:]; B[-2:] = [[(a[0] * a[1] + b[0] * b[1]) / (a[1] + b[1]), a[1] + b[1], a[2] + b[2]]]
    return np.concatenate([[b[0]] * b[2] for b in B]), [b[2] for b in B]
def main():
    out = np.zeros(ns(L[-1]["end"] + 4)); info = []; notes = []; K = []; pk = json.load(open(T + "pick.json")) if os.path.exists(T + "pick.json") else {}
    for k, P in C.items():
        f = f"{T}{pk.get(k, k)}.wav"
        if not os.path.exists(f): notes.append(f"take {k} missing"); continue
        x = load(f); x *= dbg(-16 - integrated(st(x))); beats = {b for b, *_ in P}; idx = [i for i, l in enumerate(L) if l["beat"] in beats and not skip(i)]; S, bad = spans(f, [spoken(i) for i in idx]); notes += [f"{k}: {b}" for b in bad]
        ok = [(i, s) for i, s in zip(idx, S) if s]; notes += [f"{k}: line {i} not found: {L[i]['text']}" for i, s in zip(idx, S) if not s]; G = silences(x); pts = [max(0, ok[0][1][0] - .3)] + bounds(G, [q for _, q in ok]) + [len(x) / SR]
        for (i, _), a, b in zip(ok, pts, pts[1:]): K.append((i, trim(x[ns(a):ns(b)])))
    E = [(i, None) for i in EHI if any(abs(i - q) < 9 for q, _ in K)]; K = sorted(K + E, key=lambda z: z[0]); lv = {L[i]["beat"]: 0 for i, _ in K}; ex = [y is None or bool(NUM.match(L[i]["text"])) for i, y in K]
    s0 = np.array([L[i]["start"] for i, _ in K]); wt = np.array([400. if e else 1. for e in ex]); W = np.array([.08 if e else .5 for e in ex])
    for _ in range(80):
        ln = np.array([eh_len(i) if y is None else len(shape(i, y, lv[L[i]["beat"]])) / SR for i, y in K]); gap = np.array([.13 if L[i]["beat"] == L[min(i + 1, len(L) - 1)]["beat"] else .3 for i, _ in K]); c = np.r_[0, np.cumsum(ln + gap)[:-1]]; q, B = pava(s0 - c, wt); t = q + c; bad = set(); p = 0
        for n in B: bad |= {L[K[m][0]]["beat"] for m in range(p, p + n)} if (np.abs(t - s0)[p:p + n] > W[p:p + n]).any() else set(); p += n
        up = [b for b in bad if lv[b] < len(LEV) - 1]
        if not up: break
        for b in up: lv[b] += 1
    mm = [0 if y is None else momentary_max(st(np.r_[np.zeros(ns(.2)), y, np.zeros(ns(.2))])) for _, y in K]; med = np.median([v for v in mm if v])
    for (i, y), a0, v in zip(K, t, mm):
        if y is None: eh(out, i, info); continue
        y = shape(i, y, lv[L[i]["beat"]]); y = fades(y * dbg(np.clip(v, med - 6, med + 3) - v), .006, .04); a = ns(max(0, a0)); m = min(len(y), len(out) - a); out[a:a + m] += y[:m]; info.append([i, "N", round(float(a0), 2), round(float(a0) + len(y) / SR, 2), lv[L[i]["beat"]], L[i]["text"]])
        if abs(a0 - L[i]["start"]) > .5: notes.append(f"off {a0 - L[i]['start']:+.2f}s at {L[i]['start']:.1f}: {L[i]['text'][:44]}")
    write_wav(V + "vo_final.wav", out, 16); json.dump(sorted(info, key=lambda z: z[2]), open(V + "vo_directed.json", "w")); d = [abs(x[2] - L[x[0]]["start"]) for x in info if x[1] == "N"]; print(len(info), "lines placed | moved: median %.2f s, max %.2f s" % (np.median(d), max(d)), "| tightness per paragraph", lv); print("\n".join(notes))
# lines that Ehman speaks, or that the narrator no longer says
FT = {i for i, l in enumerate(L) if l["text"].startswith('"We should')}; WOW = {i for i, l in enumerate(L) if l["text"] == "Wow."}; LET = [i for i, l in enumerate(L) if l["beat"] == 6][:6]; SPEC = {i for i, l in enumerate(L) if l["text"].startswith("He would not build")}
EHI = sorted(FT | WOW | set(LET) | SPEC); skip = lambda i: i in EHI
spoken = lambda i: L[i]["text"].replace("mega hertz", "megahertz").replace("Ahbel Mendez", "Abel Mendez")
room = make_ir(.42, 21, pre=.006, hf=2.2, early=[(.011, .5, 0), (.019, .35, 0)])[0]
def put(out, e, t, lv, info, i, tx): e = np.r_[e, np.zeros(ns(.35))]; e = e + .13 * signal.fftconvolve(e, room)[:len(e)]; e *= dbg(lv - momentary_max(st(np.r_[np.zeros(ns(.3)), e, np.zeros(ns(.3))]))); a = ns(t); out[a:a + len(e)] += e; info.append([i, "E", round(t, 2), round(t + len(e) / SR - .3, 2), [], tx]); return t + len(e) / SR - .35
def eh_len(i): return {True: L[i]["end"] - L[i]["start"]}[True] if i in LET else (.75 if i in WOW else 2.9 if i in SPEC else 5.3)
def eh(out, i, info):
    s = L[i]["start"]
    if i in WOW: return put(out, trim(load("t1-E1-wow.wav")), s + .03, -15, info, i, "Wow.")
    if i in SPEC: return put(out, fit(trim(load("t1-E1-k.wav")), 3.35)[0], s + .1, -17, info, i, "I can speculate")
    if i in FT: q = load("t1-E1-q.wav"); put(out, fit(cut(q, .28, 2.0), 1.95)[0], 331.35, -17, info, i, "We should have seen it again,"); return put(out, fit(cut(q, 2.1, 4.75), 2.05)[0], 334.5, -17, info, i, "when we looked for it fifty times.")
    f = T + "letters.wav"
    if not os.path.exists(f): return s
    n = LET.index(i); x = trim(load(f)); g = sorted(sorted(silences(x), key=lambda g: g[0] - g[1])[:5]); p = [0] + [(a + b) / 2 for a, b in g] + [len(x) / SR]
    return put(out, fit(trim(x[ns(p[n]):ns(p[n + 1])]), .85)[0], s, -18.5, info, i, L[i]["text"])
if __name__ == "__main__": main()
