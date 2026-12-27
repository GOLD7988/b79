from g import *; import random, re, sys, statistics as S
from concurrent.futures import ThreadPoolExecutor as T
Q = """You hear {n} voice-over takes of the same scene from a serious mystery documentary. Rank them from best to worst as the narrator of a prestige documentary. What matters: sounds like a real human telling a true story; pace, pitch and weight change with the meaning instead of staying on one rhythm; mysterious and serious; NOT overacted, no exaggerated whispering. Listen to all of them fully first. Answer ONLY with JSON: {{"ranking":["X",...],"why_worst":"max 12 words","why_best":"max 12 words"}}"""
def once(a):
    k, F, model = a; r = random.Random(k); o = list(F); r.shuffle(o); parts = [{"text": Q.format(n=len(o))}]
    for i, f in enumerate(o): parts += [{"text": f"Take {'ABCDEFGH'[i]}:"}, {"inline_data": {"mime_type": "audio/mp3", "data": b64(f)}}]
    for _ in range(3):
        try: j = json.loads(re.search(r"\{.*\}", C.models.generate_content(model=model, contents=[{"role": "user", "parts": parts}]).text, re.S)[0]); x = [o["ABCDEFGH".index(c[-1])] for c in j["ranking"]]; return (x, j) if len(set(x)) == len(o) else None
        except Exception as e: time.sleep(4)
def rank(F, n=14, model="gemini-3.5-flash-lite", show=3):
    with T(5) as p: R = [x for x in p.map(once, [(k, F, model) for k in range(n)]) if x]
    for f in sorted(F, key=lambda f: S.mean(x.index(f) for x, _ in R)): v = [x.index(f) + 1 for x, _ in R]; print(f"{f:24s} avg place {S.mean(v):.2f}  first {v.count(1)}x  last {v.count(len(F))}x of {len(R)}")
    for x, j in R[:show]: print("   best", x[0], "-", j.get("why_best"), "| worst", x[-1], "-", j.get("why_worst"))
if __name__ == "__main__": rank(sys.argv[1:])
