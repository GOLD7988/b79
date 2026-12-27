"""Records every take as soon as the free daily allowance lets it; safe to stop and start again. python3 queue_takes.py [take ...]"""
import os, re, sys, time, wave, io
from tts_raw import raw; from chunks import C, EH
D = "takes/"; os.makedirs(D, exist_ok=True); W = sys.argv[1:] or list(C) + list(EH)
for k in W:
    f = f"{D}{k}.wav"; k0 = re.sub(r"\d+$", "", k)
    while not os.path.exists(f):
        t = time.time(); a, e = raw([(s, x) for _, s, x in C[k0]] if k0 in C else EH[k0], "N4" if k0 in C else "E1", timeout=400)
        if a: open(f, "wb").write(a); print(time.strftime("%H:%M:%S"), k, round(wave.open(io.BytesIO(a)).getnframes() / 24000, 1), "s of audio in", round(time.time() - t), "s", flush=True); break
        m = re.search(r"retry in (?:(\d+)h)?(?:(\d+)m)?(?:([\d.]+)s)?", e); w = 60 if not m else int(m[1] or 0) * 3600 + int(m[2] or 0) * 60 + float(m[3] or 0) + 3; print(time.strftime("%H:%M:%S"), k, e[:260].replace("\n", " "), "-> wait", round(w), flush=True); time.sleep(min(w, 1800))
print("ALL DONE", flush=True)
