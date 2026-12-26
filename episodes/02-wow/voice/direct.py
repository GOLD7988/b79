"""Directed narration. Same narrator (am_onyx), but speed, pitch, melody and level follow the scene; Jerry Ehman's own words are spoken by a second voice.
Every line keeps its start time, so the picture does not change.  python3 direct.py  ->  vo_directed.wav + vo_directed.json"""
import os, sys, json, hashlib, numpy as np
from multiprocessing import Pool
sys.path.insert(0, "/home/user/b79/audio"); from dsp import *; from scipy import signal
import parselmouth; from parselmouth.praat import call; from kokoro_onnx import Kokoro
H = os.path.expanduser("~/.cache/stickman-voice/"); K = Kokoro(H + "kokoro-v1.0.onnx", H + "voices-v1.0.bin"); L = json.load(open("vo_lines.json"))
# scene mood: speed, pitch (semitones), melody (1 = as generated), level dB
MOOD = {0: (.84, 0, 1.1, 0), 1: (.86, .3, 1.15, 0), 2: (.90, .4, 1.2, 0), 3: (.85, -.3, 1.1, -.5), 4: (.81, -.5, .95, -1), 5: (.90, .7, 1.25, .5), 6: (.86, .2, 1.15, 0), 7: (.92, .3, 1.2, 0), 8: (.86, .1, 1.1, 0), 9: (.85, .2, 1.1, 0), 10: (.89, .3, 1.2, 0),
        11: (.92, .5, 1.25, .5), 12: (.88, .3, 1.2, 0), 13: (.84, -.2, 1.1, -.5), 14: (.88, .2, 1.15, 0), 15: (.86, 0, 1.1, 0), 16: (.80, -.5, .95, -1), 17: (.87, .5, 1.3, .3), 18: (.92, .3, 1.2, 0), 19: (.92, .3, 1.2, 0), 20: (.90, .2, 1.2, 0), 21: (.84, -.2, 1.05, -.5),
        22: (.87, 0, 1.15, 0), 23: (.81, -.8, .9, -1.3), 24: (.93, .5, 1.25, .3), 25: (.84, -.3, 1.05, -.5), 26: (.83, -.6, .95, -.8), 27: (.79, -.9, .9, -1.6), 28: (.90, .7, 1.3, .5), 29: (.84, -.3, 1.0, -.5), 30: (.81, -.8, .9, -1), 31: (.90, .5, 1.25, .3), 32: (.88, .2, 1.2, 0),
        33: (.89, .3, 1.15, 0), 34: (.85, .1, 1.1, 0), 35: (.83, 0, 1.15, -.4), 36: (.83, -.3, 1.05, -.6), 37: (.82, -.4, .95, -1)}
# lines that turn the scene: speed, pitch, melody, level (None = keep the mood), extra delay s
KEY = {"No one is in the room.": (.80, -.8, .9, -1.8), "For seventy-two seconds, something": (.85, .3, 1.2, 0), "It grows stronger.": (.90, .9, 1.2, .8), "It peaks.": (.92, 1.5, 1.35, 1.6), "And then it fades": (.80, -.6, 1.0, -1.4), "The signal never comes back.": (.77, -1.0, .9, -1.6),
       "They have heard nothing.": (.80, -.8, .9, -1.2), "The telescope that found it": (.84, -.4, 1, -.6), "What was there, for": (.83, .6, 1.35, 0), "And it was made to hear": (.82, -.2, 1.15, -.3), "In nineteen seventy-two, its": (.84, -.6, 1, -.6), "But the telescope still": (.90, .7, 1.2, .4), "They would listen for": (.82, 0, 1.2, 0), "And Jerry Ehman came back": (.86, .4, 1.2, 0),
       "In one narrow column": (.86, 1.0, 1.25, .6), "He circled them": (.90, 1.1, 1.25, .8), "And in the margin": (.82, .2, 1.15, -.2), "It is not a message.": (.82, -.5, 1.1, 0), "It is a measurement.": (.80, -.1, 1.25, .5),
       "Fourteen.": (.86, .4, 1.1, .3), "Twenty-six.": (.88, 1.0, 1.15, 1.0), "Thirty.": (.84, 1.6, 1.25, 1.7), "Nineteen.": (.86, .3, 1.1, .2), "A slow rise.": (.80, .4, 1.2, -.2), "A peak, thirty": (.88, 1.2, 1.3, 1.2), "And a slow fall.": (.78, -.8, .95, -1.2), "No one there had": (.86, .7, 1.25, .5),
       "That number is": (.84, .4, 1.2, .2), "Rising for": (.88, .9, 1.2, .6), "Falling for": (.80, -.8, .95, -1), "Something fixed": (.85, .9, 1.3, .6), "And when the recorded": (.88, .7, 1.25, .6), "The natural frequency": (.86, .5, 1.25, .2), "Because anyone, anywhere": (.85, .7, 1.25, .3), "No one is permitted": (.83, -.4, 1.05, -.4), "But on that night": (.78, -.7, .95, -1.4), "it was not silent.": (.88, 1.2, 1.3, 1.5),
       "But something was wrong.": (.83, -.3, 1.15, .2), "Anything out there": (.86, .8, 1.25, .6), "It was not there.": (.78, -1.0, .9, -1.2), "One receiver had": (.86, .3, 1.2, .2), "The other heard nothing.": (.80, -.8, .95, -.8), "or ended.": (.76, -1.0, .95, -1.2), "Again, and again.": (.78, -.6, 1, -1), "They never did.": (.74, -1.3, .85, -1.9),
       "On board was": (.84, .8, 1.35, .4), "And, perhaps, failed": (.79, -.6, 1.05, -1), "The same objection.": (.92, -.3, 1, -.3), "But that fragment": (.86, .4, 1.25, .3), "Not drifting.": (.82, -.1, 1.05, -.3), "Not turning.": (.78, -.6, .95, -.8), "In the end, he came": (.80, -.7, .95, -.8), "What remained was": (.84, .3, 1.25, .2), "It can only be": (.76, -1.0, .9, -1.6),
       "Twenty-seven antennas.": (.86, .8, 1.25, .6), "More than a hundred": (.90, .9, 1.25, .7), "He aimed them": (.82, .3, 1.15, 0), "There was nothing there.": (.76, -1.3, .85, -1.9), "He died in": (.74, -1.4, .85, -2.0), "The following year": (.86, 0, 1.15, -.2), "Again, silence.": (.76, -1.2, .85, -1.8), "The claim went": (.95, .9, 1.25, .7), "And the second receiver": (.86, .2, 1.2, .2), "That was no longer": (.77, -1.1, .9, -1.4),
       "The ground was cleared": (.80, -.8, .95, -1), "Only grass": (.76, -.7, 1, -1.6), "If the signal returned": (.82, -.2, 1.15, -.8), "No one knows how": (.84, -.2, 1.1, -.3), "It will be, long": (.77, -.8, 1, -1.2), "Only the question": (.76, -.6, 1.05, -1.2), "A team led by": (.88, .8, 1.3, .5), "They came from clouds": (.84, .3, 1.25, 0),
       "Without warning": (.95, 1.1, 1.3, 1.3), "The burst reaches": (.90, .8, 1.2, .8), "And for a moment": (.84, .3, 1.15, 0), "They release their": (.86, 1.1, 1.3, 1.1), "A single flash": (.84, .8, 1.25, .8), "And then...": (.78, -.6, 1, -1.2), "darkness.": (.74, -1.5, .85, -2.2), "It may be the best": (.86, .5, 1.2, .3), "But it has not been proven.": (.81, -.6, 1.05, -.4),
       "It was strong.": (.86, .7, 1.2, .7), "It was narrow.": (.86, .4, 1.15, .4), "It crossed the sky": (.89, .6, 1.25, .5), "And it has not been heard": (.77, -1.0, .9, -1.4), "Or perhaps it was meant": (.80, .5, 1.3, -.2), "And it came only once": (.83, .1, 1.15, -.4), "was a machine.": (.76, -.9, .95, -1.4), "And never know.": (.73, -1.2, .85, -2), "If it calls once": (.86, .4, 1.25, 0)}
NOTHING = [(.80, -.3, 1, -.8), (.76, -.9, .9, -1.8), (.71, -1.5, .8, -3.0)]
# Ehman, in his own documented words or reading what is on the page: line index -> [(offset s, speaker, text, speed, pitch, melody, level)]
EH = {40: [(0, "E", "Wow.", .74, -.2, 1.15, -1.0)], 41: [(0, "E", "Six.", .80, -.6, .9, -2.4)], 42: [(0, "E", "E.", .80, -.4, .9, -2.4)], 43: [(0, "E", "Q.", .80, -.2, .95, -2.2)], 44: [(0, "E", "U.", .80, 0, 1, -2.0)], 45: [(0, "E", "J.", .80, -.2, .95, -2.2)], 46: [(0, "E", "Five.", .76, -.7, .9, -2.6)],
      102: [(.06, "E", "We should have seen it again,", .76, -.1, 1.1, -.6), (2.1, "N", "Ehman said,", .95, -.2, 1, -.8), (3.24, "E", "when we looked for it fifty times.", .95, -.4, 1.05, -.9)]}
sp = next(i for i, l in enumerate(L) if l["text"].startswith("He would not build")); EH[sp] = [(0, "E", "I can speculate, too, but there's nothing to back it up.", .93, -.3, 1.05, -.9)]
VOICE = {"N": "am_onyx", "E": "am_michael"}; STYLE = {k: np.array(K.get_voice_style(v)) for k, v in VOICE.items()}; room = make_ir(.42, 21, pre=.006, hf=2.2, early=[(.011, .5, 0), (.019, .35, 0)])[0]
def tts(text, who, speed):
    key = os.path.expanduser("~/.cache/directed/") + hashlib.sha1(f"{VOICE[who]}|{speed:.4f}|{text}".encode()).hexdigest() + ".npy"
    if os.path.exists(key): return np.load(key), 24000
    a, sr = K.create(text, voice=STYLE[who], speed=float(np.clip(speed, .55, 1.4)), lang="en-us"); i = np.where(np.abs(a) > .004)[0]; a = a[max(0, i[0] - 480):i[-1] + 720].astype(float); np.save(key, a); return a, sr
BASE = {"N": 88., "E": 116.}
def melody(a, sr, st_, rg, rise=0., base=88.):
    """PSOLA: move the pitch and widen or flatten the melody, timing untouched"""
    s = parselmouth.Sound(a, sr); m = call(s, "To Manipulation", .01, 60, 260); t = call(m, "Extract pitch tier"); n = int(call(t, "Get number of points"))
    if n < 4: return a
    P = [(call(t, "Get time from index", i), call(t, "Get value at index", i)) for i in range(1, n + 1)]; med = float(np.median([f for _, f in P])); end = P[-1][0]; own = np.clip(.3 * 12 * np.log2(med / base), -.5, .5); call(t, "Remove points between", 0, s.duration)
    for x, f in P: q = np.clip(12 * np.log2(f / med), -7, 7); call(t, "Add point", x, base * 2 ** ((q * rg + own + 2.4 * np.tanh(1.75 * st_ / 2.4) + rise * np.clip((x - end + .45) / .45, 0, 1)) / 12))
    call([m, t], "Replace pitch tier"); return call(m, "Get resynthesis (overlap-add)").values[0]
def line(text, who, speed, st_, rg, db, limit):
    a, sr = tts(text, who, speed)
    for _ in range(3):
        if len(a) / sr <= limit: break
        speed *= len(a) / sr / limit * 1.015; a, sr = tts(text, who, speed)
    a = melody(a, sr, st_, rg, 1.6 if text.endswith("?") else 0, BASE[who]); y = signal.resample_poly(a, SR, sr)
    if who == "E": y = peq(shelf(hp(y, 95), 6500, -3.5, "high"), 420, 1.8, .8); y = np.r_[y, np.zeros(ns(.35))]; y = y + .20 * signal.fftconvolve(y, room)[:len(y)]  # a man in his study, not a narrator in a booth
    y = y * dbg(-16 - momentary_max(st(np.r_[np.zeros(ns(.2)), y, np.zeros(ns(.2))])) + db); return fades(y, .004, .03), speed
os.makedirs(os.path.expanduser("~/.cache/directed"), exist_ok=True)
N = ns(L[-1]["end"] + 2.5); out = np.zeros(N); info = []; used = set(); k0 = 0
jobs = []
for i, l in enumerate(L):
    nxt = L[i + 1]["start"] if i + 1 < len(L) else l["end"] + 1.2; t0 = l["start"]
    if i in EH:
        for j, (o, who, tx, s, p, r, d) in enumerate(EH[i]): lim = (EH[i][j + 1][0] if j + 1 < len(EH[i]) else nxt - t0) - o - .08; jobs.append((i, t0 + o, tx, who, s, p, r, d, lim))
        continue
    if l["text"] == "Nothing.": m = NOTHING[k0]; k0 += 1
    else:
        m = MOOD[l["beat"]]
        for k, v in KEY.items():
            if l["text"].startswith(k): m = v; used.add(k)
    jobs.append((i, t0, l["text"], "N", *m, nxt - t0 - .17))
def run(j): return line(j[2], j[3], *j[4:])
if __name__ == "__main__":
    with Pool(4) as P: res = P.map(run, jobs, chunksize=3)
    for j, (y, s2) in zip(jobs, res): a = ns(j[1]); out[a:a + len(y)] += y[:N - a]; info.append([j[0], j[3], round(j[1], 2), round(j[1] + len(y) / SR, 2), round(s2, 2), j[2]])
    print("unused keys", set(KEY) - used)
    print("sped up to fit", [(x[0], x[4], x[5][:28]) for x in info if x[1] == "N" and x[4] > 1.0]); print("Ehman", [x[1:] for x in info if x[0] in EH])
    write_wav("vo_directed.wav", out, 16); json.dump(info, open("vo_directed.json", "w"))
