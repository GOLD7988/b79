import sys, base64, json, time
from g import C, retry
P = {
 "N1": ("male","en-US","Narrator of a prestige mystery documentary. American man in his mid 50s, very deep baritone with natural chest resonance and a little gravel. Speaks close to the microphone, low and unhurried, as if telling a true story at night to one person. Thoughtful and restrained, with real human breath, small natural hesitations and a voice that quietly tightens when something is about to happen. Never announcer-like, never theatrical."),
 "N2": ("male","en-US","A seasoned American storyteller around 60 with a dark, warm, weathered bass voice. Intimate late-night radio delivery: calm, curious, slightly haunted by the story he is telling. Phrases rise and fall naturally with meaning, some words almost swallowed, others leaned on. Honest and human, not a commercial voice-over."),
 "N3": ("male","en-US","Very deep, dark, smooth American bass voice of a man in his late 40s, rich low resonance, calm and close to the microphone. A gifted documentary storyteller who sounds like he was there: natural conversational phrasing, quiet tension, honest feeling."),
 "N4": ("male","en-US","Deep, slightly gravelly American baritone in his 50s, understated investigative documentary narrator. Speaks like a thoughtful person discovering the story as he tells it, with natural pauses, warmth and a trace of unease."),
 "E2": ("male","en-US","Gentle American scientist, about 40, warm tenor with a light Midwestern accent, humble and a bit tired, speaking naturally in an interview, thoughtful pauses."),
 "E1": ("male","en-US","A quiet American radio astronomer in his late 30s in 1977 Ohio. Medium-pitched, slightly nasal, soft-spoken Midwestern voice. Modest, precise, a scientist thinking out loud at his desk, not a performer."),
}
def mk(k):
    g, l, t = P[k]; s = time.time(); v = retry(lambda: C.voices.create(store=True, voice={"model": "gemini-3.8-flash-tts", "type": "prompted", "display_name": "wow-" + k, "gender": g, "language_code": l, "prompted": {"input": t}}), 3)
    if v.sample_audio and v.sample_audio.data: open(f"gv/{k}-sample.wav", "wb").write(base64.b64decode(v.sample_audio.data))
    print(k, v.id, round(time.time() - s, 1), "s", flush=True); return k, v.id
if __name__ == "__main__":
    from concurrent.futures import ThreadPoolExecutor as T
    with T(3) as p: R = dict(p.map(mk, sys.argv[1:] or P))
    try: old = json.load(open("gv/ids.json"))
    except Exception: old = {}
    old.update(R); json.dump(old, open("gv/ids.json", "w")); print(old)
