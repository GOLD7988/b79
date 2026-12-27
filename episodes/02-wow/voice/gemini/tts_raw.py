import json, base64, sys, urllib.request, urllib.error, os, time
ID = json.load(open(os.path.dirname(os.path.abspath(__file__)) + "/gv/ids.json"))
def raw(parts, voice, model="gemini-3.8-flash-tts", timeout=75):
    b = {"model": model, "store": False, "input": [{"type": "user_input", "content": [{"type": "text", "text": x, "annotations": [{"type": "speech_metadata", "style": s}]} for s, x in parts]}], "response_format": {"type": "audio"}, "generation_config": {"speech_config": [{"voice": ID.get(voice, voice)}]}}
    q = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/interactions", json.dumps(b).encode(), {"Content-Type": "application/json", "x-goog-api-key": "placeholder"})
    try: d = json.load(urllib.request.urlopen(q, timeout=timeout))
    except urllib.error.HTTPError as e: return None, f"{e.code} {e.read().decode()[:700]}"
    except Exception as e: return None, repr(e)[:200]
    for s in d.get("steps", []):
        for c in s.get("content", []) or []:
            if c.get("type") == "audio": return base64.b64decode(c["data"]), "ok"
    return None, json.dumps(d)[:300]
if __name__ == "__main__":
    for m in ("gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"): t = time.time(); a, e = raw([("honest, matter-of-fact, in an interview", "I can speculate, too, but there's nothing to back it up.")], "E1", m, 45); print(m, len(a) if a else 0, round(time.time() - t, 1), e)
