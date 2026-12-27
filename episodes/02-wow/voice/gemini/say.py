import os, re, sys, time, threading
from tts_raw import raw
lock = threading.Lock(); last = [0.0]; GAP = 6.5
def say(parts, voice, out, tries=8):
    if os.path.exists(out): return out
    for i in range(tries):
        with lock: w = max(0, last[0] + GAP - time.time()); time.sleep(w); last[0] = time.time()
        a, e = raw(parts, voice)
        if a: open(out, "wb").write(a); print("ok", os.path.basename(out), flush=True); return out
        m = re.search(r"retry in ([0-9.]+)s", e); q = re.search(r"quota[^\"]{0,160}", e); print("  wait", os.path.basename(out), e[:60].replace("\n", " "), (q[0][:120] if q else ""), flush=True)
        if "PerDay" in e: print("DAILY LIMIT", e[:500]); return None
        time.sleep(float(m[1]) + 1 if m else 12)
