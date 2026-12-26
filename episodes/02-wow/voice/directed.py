"""Free voice, directed: the same Kokoro voice, but every phrase gets its own speed, pitch, level, pause and breath.
python3 directed.py <out.wav>   (short test line)"""
import sys, os, numpy as np
sys.path.insert(0, "/home/user/b79/audio"); from dsp import *; from scipy import signal
from kokoro_onnx import Kokoro
D = os.path.expanduser("~/.cache/stickman-voice/"); K = Kokoro(D + "kokoro-v1.0.onnx", D + "voices-v1.0.bin")
def say(text, speed, voice="am_onyx", breathy=0.):
    st_ = K.get_voice_style(voice) * (1 - breathy) + (K.get_voice_style("af_nicole") * breathy if breathy else 0); a, sr = K.create(text, voice=st_, speed=speed, lang="en-us"); i = np.where(np.abs(a) > .004)[0]; return signal.resample_poly(a[max(0, i[0] - 480):i[-1] + 480].astype(float), SR, sr)
def pitch(x, semis):
    """shift by resampling, then restore the length with overlap-add aligned on the waveform (WSOLA)"""
    if abs(semis) < .05: return x
    r = 2 ** (semis / 12); n = int(len(x) / r); y = np.interp(np.arange(n) * r, np.arange(len(x)), x); L, H, S = ns(.046), ns(.0115), ns(.010); w = np.hanning(L); out = np.zeros(len(x) + L * 2); nr = np.zeros_like(out); pos = 0; k = 0
    while k + L < len(x):
        t = int(k / r); c = t
        if pos and t + S + L < len(y) and t - S >= 0:
            ref = y[pos + H:pos + H + L]
            if len(ref) == L: seg = y[t - S:t + S + L]; c = t - S + int(np.argmax(signal.correlate(seg, ref, "valid")))
        s = y[c:c + L]
        if len(s) < L: break
        out[k:k + L] += s * w; nr[k:k + L] += w; pos = c; k += H
    return out[:len(x)] / np.maximum(nr[:len(x)], .25)
def husk(x, amt):
    """breath: the same vocal-tract filter (LPC) driven by noise, mixed under or over the voice"""
    if amt <= 0: return x
    L, H, P = ns(.03), ns(.0075), 44; w = np.hanning(L); r = rng(4); o = np.zeros(len(x) + L); pe = signal.lfilter([1, -.94], 1, x)
    for i in range(0, len(x) - L, H):
        s = pe[i:i + L] * w; a = np.correlate(s, s, "full")[L - 1:L + P]
        if a[0] < 1e-7: continue
        from scipy.linalg import solve_toeplitz
        a[0] *= 1.001; c = solve_toeplitz(a[:P], a[1:P + 1]); g = np.sqrt(max(1e-12, a[0] - c @ a[1:P + 1]) / (w ** 2).sum()); e = signal.lfilter([g], np.r_[1, -c], r.standard_normal(L)); o[i:i + L] += e * w * .5
    b = shelf(hp(signal.lfilter([1], [1, -.80], o[:len(x)]), 180), 5000, -3, "high"); b *= np.sqrt((x ** 2).mean() / ((b ** 2).mean() + 1e-12)); return x * np.cos(amt * np.pi / 2) + b * np.sin(amt * np.pi / 2) * .8
def swell(x, a, b): return x * np.linspace(dbg(a), dbg(b), len(x))
# phrase, speed, semitones, level dB (start, end), breath, pause after
TEST = [("It grows stronger.", .86, -.4, (-7, -3), .12, .42), ("It peaks!", .92, 2.4, (0, 2.5), 0., .75), ("And then, it fades.", .76, -1.0, (-5, -9), .42, .45), ("Back into the dark.", .72, -1.8, (-9, -14), .72, .3)]
def build(T):
    out = [np.zeros(ns(.25))]
    for t, sp, se, (a, b), h, p in T: x = husk(pitch(say(t, sp), se), h); x = x * dbg(-16 - momentary_max(st(x))); out += [fades(swell(x, a, b), .004, .03), np.zeros(ns(p))]
    y = np.concatenate(out + [np.zeros(ns(.8))]); y = peq(peq(hp(y, 60), 130, 2, .9), 3400, 1.5, .9); ir = make_ir(.9, 9); return st(y) + .05 * convolve_st(y, ir)[:, :len(y)]
def flat(): x = np.concatenate([np.r_[say(t, .84), np.zeros(ns(.45))] for t in ("It grows stronger.", "It peaks.", "And then it fades, back into the dark.")]); return x
if __name__ == "__main__": y = build(TEST); y *= dbg(-17 - integrated(y)); write_wav(sys.argv[1], y, 16); print(round(y.shape[1] / SR, 1), "s")
