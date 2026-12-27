from g import *; import sys
from concurrent.futures import ThreadPoolExecutor as T
Q = {"natural": ("How natural and human does this voice sound?", ["Clearly synthetic or robotic.", "Mostly synthetic, some human moments.", "Good synthetic voice, a careful listener would notice.", "Nearly human, rare tells.", "Indistinguishable from a professional human narrator."]),
     "acting": ("How well does the delivery follow the meaning and mood of the words (changes in pace, pitch, weight and silence)?", ["Flat, one rhythm throughout.", "Slight variation, not tied to meaning.", "Some lines are shaped by meaning.", "Clearly directed, mood changes with the story.", "Masterful, subtle and moving."]),
     "mystery": ("How well does the voice suit a serious, mysterious prestige documentary?", ["Wrong for it.", "Weak fit.", "Acceptable.", "Strong fit.", "Perfect fit."]),
     "over": ("Is the performance overacted or theatrical?", ["Not at all, restrained.", "A touch too much.", "Noticeably overacted.", "Very theatrical."])}
def score(f):
    r = retry(lambda: C.decisions.create(model="gemini-decision-2", input=[{"type": "audio", "data": b64(f), "mime_type": "audio/mp3" if f.endswith("mp3") else "audio/wav"}], questions={k: {"type": "score", "instructions": i, "criteria": c} for k, (i, c) in Q.items()}))
    return f, {k: (round(float(r.answers[k].score), 2), round(float(r.answers[k].confidence), 2)) for k in Q}
if __name__ == "__main__":
    with T(3) as p:
        for f, s in p.map(score, sys.argv[1:]): print(f, s, flush=True)
