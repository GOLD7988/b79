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
def main():
    out = np.zeros(ns(L[-1]["end"] + 3)); info = []; notes = []; cur = -9.
    LV = {}; K = []
    for k, P in C.items():
        if not os.path.exists(f"{T}{k}.wav"): notes.append(f"take {k} missing"); continue
        pick = json.load(open(T + "pick.json")).get(k, k) if os.path.exists(T + "pick.json") else k; f = f"{T}{pick}.wav"; x = load(f); x *= dbg(-16 - integrated(st(x)))
        beats = {b for b, *_ in P}; idx = [i for i, l in enumerate(L) if l["beat"] in beats and not skip(i)]; txt = [spoken(i) for i in idx]; S, bad = spans(f, txt); notes += [f"{k}: {b}" for b in bad]
        for n, (i, s) in enumerate(zip(idx, S)):
            if not s: notes.append(f"{k}: line {i} not found: {txt[n]}"); continue
            nx = next((q for q in S[n + 1:] if q), None); y = cut(x, s[0], min(s[1], nx[0]) if nx else s[1] + .1); K.append((i, y, momentary_max(st(np.r_[np.zeros(ns(.2)), y, np.zeros(ns(.2))]))))
    K += [(i, None, 0) for i in EHI]; K.sort(key=lambda z: z[0]); med = np.median([v for _, y, v in K if y is not None])
    for n, (i, y, v) in enumerate(K):
        s0 = L[i]["start"]; nxt = next((L[q]["start"] for q, *_ in K[n + 1:]), L[-1]["end"] + 1.5)
        if y is None: cur = eh(out, i, info); continue
        exact = bool(NUM.match(L[i]["text"])); t = s0 if exact else max(s0, cur + .16); nex = n + 1 < len(K) and (K[n + 1][1] is None or NUM.match(L[K[n + 1][0]]["text"])); slot = nxt + (0 if nex else .30) - t - .16; y, how = fit(y, slot)
        y = y * dbg(np.clip(v, med - 6, med + 3) - v); y = fades(y, .006, .04); a = ns(t); m = min(len(y), len(out) - a); out[a:a + m] += y[:m]; cur = t + len(y) / SR; info.append([i, "N", round(t, 2), round(cur, 2), how, L[i]["text"]])
        if len(how) > 2 or t - s0 > .32: notes.append(f"tight {t:.1f} (+{t - s0:.2f}) {how} {L[i]['text'][:40]}")
    write_wav(V + "vo_final.wav", out, 16); json.dump(info, open(V + "vo_directed.json", "w")); print(len(info), "lines placed"); print("\n".join(notes))
# lines that Ehman speaks, or that the narrator no longer says
FT = {i for i, l in enumerate(L) if l["text"].startswith('"We should')}; WOW = {i for i, l in enumerate(L) if l["text"] == "Wow."}; LET = [i for i, l in enumerate(L) if l["beat"] == 6][:6]; SPEC = {i for i, l in enumerate(L) if l["text"].startswith("He would not build")}
EHI = sorted(FT | WOW | set(LET) | SPEC); skip = lambda i: i in EHI
spoken = lambda i: L[i]["text"].replace("mega hertz", "megahertz").replace("Ahbel Mendez", "Abel Mendez")
room = make_ir(.42, 21, pre=.006, hf=2.2, early=[(.011, .5, 0), (.019, .35, 0)])[0]
def put(out, e, t, lv, info, i, tx): e = np.r_[e, np.zeros(ns(.35))]; e = e + .13 * signal.fftconvolve(e, room)[:len(e)]; e *= dbg(lv - momentary_max(st(np.r_[np.zeros(ns(.3)), e, np.zeros(ns(.3))]))); a = ns(t); out[a:a + len(e)] += e; info.append([i, "E", round(t, 2), round(t + len(e) / SR - .3, 2), [], tx]); return t + len(e) / SR - .35
def eh(out, i, info):
    s = L[i]["start"]
    if i in WOW: return put(out, trim(load("t1-E1-wow.wav")), s + .03, -15, info, i, "Wow.")
    if i in SPEC: return put(out, fit(trim(load("t1-E1-k.wav")), 3.35)[0], s + .1, -17, info, i, "I can speculate")
    if i in FT: q = load("t1-E1-q.wav"); put(out, fit(cut(q, .28, 2.0), 1.95)[0], 331.35, -17, info, i, "We should have seen it again,"); return put(out, fit(cut(q, 2.1, 4.75), 2.05)[0], 334.5, -17, info, i, "when we looked for it fifty times.")
    f = T + "letters.wav"
    if not os.path.exists(f): return s
    sp, _ = spans(f, ["Six.", "E.", "Q.", "U.", "J.", "Five."]); n = LET.index(i); x = load(f)
    if sp[n] is None: print("letter missing", n); return s
    nx = next((q for q in sp[n + 1:] if q), None); return put(out, fit(cut(x, sp[n][0], min(sp[n][1], nx[0]) if nx else sp[n][1] + .1), .85)[0], s, -18.5, info, i, L[i]["text"])
if __name__ == "__main__": main()
