import sys, numpy as np; sys.path.insert(0, "/home/user/b79/audio"); from dsp import *; from scipy import signal
import subprocess, tempfile, os
def load(f): x, sr = read_wav(f); return signal.resample_poly(np.atleast_2d(x)[0], SR, sr)
def level(x, hop=.01): n = ns(hop); k = len(x) // n; return 20 * np.log10(np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(1)) + 1e-7)
def trim(x, th=-46, pre=.05, post=.12): r = level(x); i = np.where(r > r.max() - 40 if r.max() < -6 else r > th)[0]; return x[max(0, ns(i[0] * .01 - pre)):ns(i[-1] * .01 + .01 + post)] if len(i) else x
def cut(x, a, b):
    """cut between a and b, moved to the quietest point nearby so no word is clipped"""
    r = level(x); q = lambda t, lo, hi: (lambda i0, i1: (i0 + int(np.argmin(r[i0:i1]))) * .01 if i1 > i0 else t)(max(0, int((t + lo) * 100)), min(len(r), int((t + hi) * 100))); return trim(x[ns(q(a, -.35, .04)):ns(q(b, -.04, .4))])
def tempo(x, k):
    if abs(k - 1) < .012: return x
    d = tempfile.mkdtemp(); write_wav(d + "/a.wav", x, 24); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", d + "/a.wav", "-af", f"rubberband=tempo={k:.4f}:pitchq=quality:transients=smooth", "-ar", str(SR), "-ac", "1", d + "/b.wav"], check=False)
    if not os.path.exists(d + "/b.wav"): subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", d + "/a.wav", "-af", f"atempo={k:.4f}", "-ar", str(SR), "-ac", "1", d + "/b.wav"], check=True)
    return read_wav(d + "/b.wav")[0][0]
def fit(x, slot, keep=.17, kmax=1.12):
    """shorten a reading to its slot: first the silences inside it, then (at most 12 %) the tempo"""
    over = len(x) / SR - slot; info = [round(len(x) / SR, 2)]
    if over > 0:
        r = level(x); s = r < r.max() - 30; P = []; i = 0
        while i < len(s):
            if s[i]:
                j = i
                while j < len(s) and s[j]: j += 1
                if (j - i) * .01 > keep + .06 and i > 5 and j < len(s) - 5: P.append((i * .01, j * .01))
                i = j
            else: i += 1
        room = sum(b - a - keep for a, b in P); k = min(1, over / room) if room > 0 else 0; o = []; p = 0
        for a, b in P: c = (b - a - keep) * k; m = (a + b) / 2; u, v = ns(m - c / 2), ns(m + c / 2); w = ns(.02); seg = x[p:u].copy(); seg[-w:] *= np.linspace(1, 0, w); o.append(seg); x = x.copy(); x[v:v + w] *= np.linspace(0, 1, w); p = v
        x = np.concatenate(o + [x[p:]]); info.append(round(len(x) / SR, 2)); q = len(x) / SR / slot
        if q > 1.0: x = tempo(x, min(q, kmax)); info.append(f"x{min(q, kmax):.2f}")
    return x, info
