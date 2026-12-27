#!/usr/bin/env python3
"""python3 scripts/review.py <video.mp4> <work folder> [runs]  : a finished film is watched with its sound by two Gemini models that know nothing about how it was made.
Prints every remark with its time in the film, remarks heard from several viewings first. Remarks are leads: look at the frames before fixing anything.
Needs the Gemini key as a network secret (header x-goog-api-key) and pip install google-genai."""
import json, os, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from google import genai
C = genai.Client(api_key="placeholder", http_options={"api_version": "v1beta", "timeout": 180_000}); V, D = sys.argv[1:3]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 2; os.makedirs(D, exist_ok=True); STEP, OVER = 150, 10
Q = """You are an experienced film editor and animation director watching a part of a finished YouTube mystery documentary (about 12 minutes in all) for adults who like science mysteries. Its look is intended: flat 2D ink characters inside a painted 3D world. You know nothing about how it was made. The story and the facts are fixed; judge only how well it is made.
Watch and listen to the whole clip. Report only problems you really see or hear, with the time in this clip as MM:SS. If a moment is fine, do not list it. Never guess.
Look for: drawing or animation errors (limbs, hands, faces, objects passing through each other, floating or popping things, flicker, empty or broken frames), shots where a viewer cannot tell what is shown, a picture that does not match the words, weak composition, shots held too long, abrupt cuts, unreadable text, and for sound: flat or unnatural voice, words masked by music or effects, missing or odd effects, sudden loudness changes, repeated or cut words.
Return only JSON: {"issues": [{"t": "MM:SS", "kind": "animation|composition|clarity|mismatch|pacing|text|voice|mix|effects", "severity": "major|minor", "what": "what exactly you saw or heard"}]}"""
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", V], capture_output=True, text=True).stdout); P = [(i, max(0, i * STEP - (OVER if i else 0))) for i in range(int(-(-dur // STEP)))]
def part(a):
    i, s = a; f = f"{D}/p{i}.mp4"
    if not os.path.exists(f): subprocess.run(["ffmpeg", "-v", "error", "-y", "-threads", "2", "-ss", str(s), "-t", str(STEP + OVER), "-i", V, "-vf", "scale=640:-2,fps=10", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "27", "-c:a", "aac", "-b:a", "96k", f], check=True)
    u = C.files.upload(file=f, config={"mime_type": "video/mp4"})
    while "PROCESSING" in str(u.state): time.sleep(2); u = C.files.get(name=u.name)
    return u.uri
def watch(a):
    (i, s), m, k, uri = a; e = ""; f = f"{D}/w{i}-{m}-{k}.json"  # every finished viewing is kept, a second start only does the missing ones
    for _ in range(4):
        try:
            if not os.path.exists(f):
                r = C.interactions.create(model=m, store=False, timeout=100, input=[{"type": "text", "text": Q}, {"type": "video", "uri": uri, "mime_type": "video/mp4", "processing": {"type": "static", "fps": 2}}])
                q = json.loads(re.search(r"\{.*\}", r.output_text, re.S)[0])["issues"]; json.dump(q, open(f, "w"), indent=1)
            o = []
            for q in json.load(open(f)):
                t = re.findall(r"\d+", str(q["t"]))
                if len(t) > 1: o.append((int(t[0]) * 60 + int(t[1]) + s, f"{m[7:10]}-{k}", q["kind"], q["severity"], q["what"]))
            return o
        except Exception as x: e = str(x)[:160]; time.sleep(12 if "429" in e else 3)
    print("not watched:", i, m, k, e); return []
with ThreadPoolExecutor(2) as ex: U = list(ex.map(part, P))
with ThreadPoolExecutor(5) as ex: A = sorted(q for r in ex.map(watch, [(p, m, k, u) for k in range(N) for m in ("gemini-3.5-flash-lite", "gemini-3.1-flash-lite") for p, u in zip(P, U)]) for q in r)
json.dump(A, open(f"{D}/remarks.json", "w"), indent=1); near = lambda a: len({b[1] for b in A if abs(b[0] - a[0]) <= 3})
for a in sorted(A, key=lambda a: (-near(a), a[0])): print(f"{a[0] // 60:02d}:{a[0] % 60:02d} x{near(a)} [{a[1]}] {a[2]}/{a[3]}: {a[4][:190]}")
