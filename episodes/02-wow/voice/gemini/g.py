import base64, json, sys, time, os
from google import genai
C = genai.Client(api_key="placeholder", http_options={"api_version": "v1beta", "timeout": 180_000})
def b64(p): return base64.b64encode(open(p, "rb").read()).decode()
def retry(f, n=4):
    for i in range(n):
        try: return f()
        except Exception as e:
            m = str(e)[:300]; print("  retry:", m, file=sys.stderr)
            if i == n - 1: raise
            time.sleep(35 if "429" in m else 6)
def listen(prompt, *files, model="gemini-helium"):
    inp = [{"type": "text", "text": prompt}] + [{"type": "audio", "data": b64(f), "mime_type": "audio/mp3" if f.endswith("mp3") else "audio/wav"} for f in files]
    return retry(lambda: C.interactions.create(model=model, input=inp, store=False)).output_text
