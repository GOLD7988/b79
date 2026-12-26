# tighten the pauses of voice/vo.wav: writes voice/final.wav and voice/lines.json / words.json on the film clock
import json, numpy as np
from scipy.io import wavfile
sr, x = wavfile.read('voice/vo.wav'); x = (x if x.ndim == 1 else x.mean(1)).astype(float); x /= 32768 if np.abs(x).max() > 2 else 1
L = json.load(open('voice/vo_lines.json')); A = json.load(open('voice/align.json'))
LEAD, SENT, BEAT = 0.12, 0.13, 0.3
HOLD = {10: 0.42, 11: 0.75, 12: 0.42}  # extra air before "And it stops." / the survivors / the last line
out, lines, words, t = [np.zeros(int(LEAD * sr))], [], [], LEAD
for i, l in enumerate(L):
    if i:
        g = SENT if l['beat'] == L[i - 1]['beat'] else HOLD.get(l['beat'], BEAT); out.append(np.zeros(int(g * sr))); t += g
    a, b = max(0, l['start'] - 0.02), l['end'] + 0.05; seg = x[int(a * sr):int(b * sr)].copy(); n = int(0.008 * sr); seg[:n] *= np.linspace(0, 1, n); seg[-n:] *= np.linspace(1, 0, n); out.append(seg)
    lines.append(dict(beat=l['beat'], start=round(t + 0.02, 3), end=round(t + l['end'] - a, 3), text=l['text']))
    for w, s, e in A:
        if l['start'] - 0.05 <= s < l['end'] + 0.02: words.append([w, round(t + s - a, 3), round(t + e - a, 3)])
    t += len(seg) / sr
TAIL = 1.3; out.append(np.zeros(int(TAIL * sr))); y = np.concatenate(out)
wavfile.write('voice/final.wav', sr, (np.clip(y, -1, 1) * 32767).astype(np.int16)); json.dump(lines, open('voice/lines.json', 'w'), indent=1); json.dump(words, open('voice/words.json', 'w'))
print('film', round(len(y) / sr, 2), 'sr', sr)
for l in lines: print(l['beat'], l['start'], l['end'], l['text'])
