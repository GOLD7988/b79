from g import *; import sys
def words(f):
    """word timings and what was really said"""
    r = retry(lambda: C.interactions.create(model="gemini-transcribe-1", store=False, input=[{"type": "audio", "data": b64(f), "mime_type": "audio/wav" if f.endswith("wav") else "audio/mp3"}], generation_config={"transcription_config": {"mode": {"type": "verbatim", "timestamp_granularities": ["word"]}, "language_codes": ["en-US"]}}))
    d = json.loads(r.model_dump_json()); out = []
    for s in d.get("steps", []):
        for c in s.get("content") or []:
            t = (c.get("text") or "").encode()
            for a in c.get("annotations") or []:
                if a.get("type") == "word_info": g = lambda k: float(str(a.get(k) or "0").rstrip("s")); out.append((t[a.get("start_index") or 0:a.get("end_index")].decode().strip(), round(g("start_offset"), 2), round(g("end_offset"), 2)))
    return out, r.output_text
if __name__ == "__main__":
    for f in sys.argv[1:]: w, t = words(f); print(f, "|", t); print(w[:200])
