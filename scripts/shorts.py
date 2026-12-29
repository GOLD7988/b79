#!/usr/bin/env python3
"""Cut the Shorts of an episode out of the finished film (EP=02-wow by default, EP=03-lake for the lake, EP=04-cooper for Cooper): python3 scripts/shorts.py <film.mp4> <words.json> <Anton.ttf> <outDir> [clip numbers] [--stills] [--music=<music only.wav>]
Every shot has its own crop. A square crop keeps the film's own pixels (no enlarging); wide shots are zoomed out until everything fits."""
import json, os, subprocess, sys
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS, TOP, SQ = 1080, 1920, 30, 350, 1080          # the picture lives between y=350 and y=1430: clear of the phone's own buttons and text
RED, WHITE = (255, 59, 48), (255, 255, 255)
# name: film start, film end, title lines (words between * are red), {shot: (centre across the frame, share of the frame's width)}
CLIPS = {
    1: ("one-word", 106.8, 155.2, ["HE CIRCLED SIX CHARACTERS", "AND WROTE *ONE WORD*"], dict(work6=(.48, 0), page3=(.46, 0), page5=(.47, 0), code1=(.51, .66), code2=(.47, .76), code3=(.5, .76), code4=(.46, .66))),
    2: ("no-one-may-transmit", 247.4, 286.6, ["*NO ONE ON EARTH* IS", "ALLOWED TO TRANSMIT HERE"], dict(hydrogen2=(.52, 0), hydrogen4=(.52, 0), hydrogen5=(.55, .76), hydrogen6=(.5, .82), hydrogen7=(.5, .76), quiet1=(.52, .66), quiet3=(.55, 0))),
    3: ("golf-course", 507.9, 539.4, ["THEY REPLACED THIS", "TELESCOPE WITH A *GOLF COURSE*"], dict(lost5=(.45, 0), lost6=(.48, 0), lost7=(.62, 0))),
    4: ("two-receivers", 287.8, 339.1, ["TWO RECEIVERS.", "*ONLY ONE* HEARD IT."], dict(horns2=(.51, 0), horns5=(.5, .76), second1=(.48, 0), second3=(.56, 0), second5=(.47, 0), second6=(.6, .72), again1=(.42, 0), again3=(.58, .66))),
    5: ("dead-star", 610.4, 663.1, ["DID A *DEAD STAR* CAUSE", "THE WOW! SIGNAL?"], dict(idea5=(.5, .82), idea6=(.5, .76), idea7=(.5, .76), proof2=(.52, 0), proof3=(.49, .66), proof5=(.5, .76))),
}
SKIP = {"6EQUJ5."}                                      # already written large in the picture

EP = os.environ.get("EP", "02-wow"); VER = "-v2" if EP == "02-wow" else ""
if EP == "03-lake":
    CLIPS = {
        1: ("ten-feet-deep", 0.9, 26.8, ["THIS LAKE WAS ONLY", "*10 FEET DEEP*"], dict(open1=(.65, .68), open2=(.6, .76), open3=(.45, .72), open4=(.55, 0), open5=(.6, .76), open6=(.45, 0))),
        2: ("the-lights", 226.2, 262.6, ["THE ALARM WAS NOT A SOUND.", "IT WAS *THE LIGHTS.*"], dict(alarm1=(.55, 0), alarm2=(.5, .76), alarm3=(.56, .62), alarm5=(.55, .82), alarm6=(.53, .82), deep1=(.42, .8), deep2=(.5, .66), deep3=(.52, 0), deep4=(.5, .76), deep5=(.55, .72), deep6=(.6, 0), deep7=(.55, .72), deep8=(.5, .7), deep9=(.5, .72))),
        3: ("the-tree", 295.6, 330.4, ["THEY TIED THEIR BOAT", "TO A TREE. *THEN THEY RAN.*"], dict(shore1=(.47, .66), shore2=(.38, .72), shore3=(.56, .66), shore4=(.44, .82), shore5=(.6, 0), shore7=(.47, .66), shore9=(.42, .8), circle2=(.5, .7), circle3=(.5, .66), circle4=(.5, .7))),
        4: ("backwards", 360.1, 390.9, ["THIS CANAL STARTED", "FLOWING *BACKWARDS*"], dict(canal1=(.4, .76), canal2=(.58, 0), wheel1=(.5, .7), wheel3=(.55, 0), fall1=(.5, .66), fall2=(.5, .7))),
        5: ("no-answer", 403.9, 462.0, ["DID THE DRILL DO IT?", "THE REPORT *COULD NOT SAY*"], dict(room1=(.47, .66), room3=(.5, .66), room4=(.4, 0), room5=(.57, 0), room6=(.42, 0), room7=(.55, .82), room8=(.5, .86), room9=(.6, 0), report1=(.5, .7), report2=(.5, .72), report3=(.38, .76), report4=(.45, .66), report5=(.42, .66), report6=(.48, .64), report7=(.42, 0), report8=(.46, .84))),
    }
    SKIP = set()
if EP == "04-cooper":
    CLIPS = {
        1: ("the-jump", 0.4, 27.6, ["HE JUMPED WITH $200,000", "*NO ONE EVER FOUND HIM*"], dict(open1=(.5, .76), open2=(.5, .66), open3=(.45, 0), open4=(.5, 0))),
        2: ("the-dummy", 183.2, 198.8, ["THEY GAVE HIM A PARACHUTE", "THAT *COULD NOT OPEN*"], dict(chutes1=(.36, .72), chutes2=(.48, .9), chutes3=(.48, .9), chutes4=(.55, .9), chutes5=(.55, .86), chutes6=(.5, .76))),
        3: ("last-seen", 243.6, 292.4, ["THE LAST TIME ANYONE", "*SAW D.B. COOPER*"], dict(curtain1=(.46, 0), curtain2=(.5, .6), curtain3=(.5, .66), plane1=(.6, .8), red1=(.5, .7), red2=(.5, .86), red3=(.55, .8), red4=(.5, 0), red5=(.42, .66), red6=(.42, 0), flash1=(.5, 0))),
        4: ("five-more", 388.8, 405.9, ["FIVE MORE HIJACKERS JUMPED", "*ALL FIVE LIVED*"], dict(five1=(.5, 0), five2=(.5, 1.), five3=(.5, .76), odds1=(.5, .7), odds2=(.47, 0))),
        5: ("the-boy", 409.0, 446.0, ["A BOY FOUND HIS MONEY", "*8 YEARS LATER*"], dict(beach1=(.36, .72), beach2=(.36, .72), beach3=(.58, .72), beach4=(.47, .6), beach5=(.5, .8), numbers1=(.5, .86), numbers2=(.6, .7), numbers3=(.48, .96))),
    }
    SKIP = {"$5,800,"}
FULL = {"04-cooper": "episodes/04-cooper/thumbnail-1-stairs.jpg", "02-wow": "episodes/02-wow/thumbnail-2-never-came-back.jpg", "03-lake": "episodes/03-lake/thumbnail-1-fisherman.jpg"}[EP]; END = 84      # the last 2.8 s: the full film's own thumbnail and where to find it


def text(lines, font, size, maxw):
    """lines of [(word, colour)] -> RGBA array, centred, black outline and soft shadow"""
    f = ImageFont.truetype(font, size)
    while max(f.getlength(" ".join(w for w, _ in l)) for l in lines) > maxw: size -= 2; f = ImageFont.truetype(font, size)
    lh = round(size * 1.2); im = Image.new("RGBA", (W, lh * len(lines) + 40)); sh = Image.new("L", im.size); d, ds = ImageDraw.Draw(im), ImageDraw.Draw(sh)
    for i, l in enumerate(lines):
        x = (W - f.getlength(" ".join(w for w, _ in l))) / 2; y = 20 + lh * i + lh / 2
        ds.text((x, y + 5), " ".join(w for w, _ in l), font=f, fill=230, anchor="lm", stroke_width=9)
        for w, c in l: d.text((x, y), w, font=f, fill=c, anchor="lm", stroke_width=5, stroke_fill=(6, 8, 16)); x += f.getlength(w + " ")
    s = cv2.GaussianBlur(np.array(sh), (0, 0), 9); a = np.array(im).astype(np.float32); A = a[..., 3:] / 255; B = (s[..., None] / 255) * .8
    out = A + B * (1 - A); rgb = np.where(out > 0, (a[..., :3] * A + np.array([4, 6, 14]) * B * (1 - A)) / np.maximum(out, 1e-4), 0)
    return rgb[..., ::-1], out


def put(img, t, cy):
    rgb, a = t; y = round(cy - a.shape[0] / 2); r = img[y:y + a.shape[0]]; r[:] = (r * (1 - a) + rgb * a + .5).astype(np.uint8)


def title(l):
    out, red = [], False
    for part in l.split("*"): out += [(w, RED if red else WHITE) for w in part.split()]; red = not red
    return out


def captions(words, a, b, font):
    ws = [(w, s + 1.2, e + 1.2) for w, s, e in words if a - .1 < s + 1.2 < b and w not in SKIP]; G, P = [], [[]]
    for i, w in enumerate(ws):
        P[-1].append(w); n = ws[i + 1] if i + 1 < len(ws) else None
        if n and (w[0][-1] in ".,?!" or n[1] - w[1] > 1.2): P.append([])
    ln = lambda g: len(" ".join(x[0] for x in g))
    for p in P:                                         # split a phrase into even pieces of at most 20 letters, so that no word is left alone
        best = {0: (0, [])}
        for j in range(1, len(p) + 1): best[j] = min(((best[i][0] + (ln(p[i:j]) - 17) ** 2 + (900 if ln(p[i:j]) > 21 and j - i > 1 else 0) + 60, best[i][1] + [p[i:j]]) for i in range(j)), key=lambda q: q[0])
        G += best[len(p)][1]
    out = []
    for i, g in enumerate(G):
        end = min(g[-1][2] + .35, G[i + 1][0][1] if i + 1 < len(G) else b, g[-1][1] + 1.3); out.append((g[0][1] - .04, end, text([[(x[0].upper().rstrip(".,"), WHITE) for x in g]], font, 84, 800), " ".join(x[0] for x in g)))
    return out


def feather(h, k=46):
    m = np.ones(h, np.float32); r = np.linspace(0, 1, k) ** 1.4; m[:k] = r; m[-k:] = r[::-1]; return m[:, None, None]


def endcard(font):
    """frames of the closing card: thumbnail of the full film and the channel's name"""
    th = Image.open(FULL).convert("RGB"); a = np.array(th)[..., ::-1]; bg = cv2.GaussianBlur(cv2.resize(a[:, 1200:2416], (136, 240), interpolation=cv2.INTER_AREA), (0, 0), 8); bg = (cv2.resize(bg, (W, H), interpolation=cv2.INTER_CUBIC) * .38).astype(np.uint8)
    w, h = 984, 554; m = Image.new("L", (w * 2, h * 2)); ImageDraw.Draw(m).rounded_rectangle((0, 0, w * 2 - 1, h * 2 - 1), 56, fill=255); m = np.array(m.resize((w, h), Image.LANCZOS))[..., None] / 255; pic = np.array(th.resize((w, h), Image.LANCZOS))[..., ::-1]
    x, y = (W - w) // 2, 640; img = bg.copy(); r = img[y:y + h, x:x + w]; r[:] = (r * (1 - m) + pic * m).astype(np.uint8)
    put(img, text([title("THIS IS ONLY"), title("*PART OF THE STORY*")], font, 118, 980), 440); put(img, text([title("WATCH THE FULL VIDEO"), title("ON MY CHANNEL")], font, 84, 940), 1330); put(img, text([[("DOOMFLIO", (255, 200, 87))]], font, 118, 900), 1490)
    return img


def main():
    args = [x for x in sys.argv[1:] if not x.startswith("--")]; film, wordf, font, out = args[:4]; stills = "--stills" in sys.argv; os.makedirs(out, exist_ok=True)
    words = json.load(open(wordf)); words = [w for v in words.values() for w in v[3]] if isinstance(words, dict) else words; shots = json.load(open(f"episodes/{EP}/shots.json"))
    for c in [int(x) for x in args[4:]] or CLIPS:
        name, a, b, tl, crop = CLIPS[c]; A, Z = round(a * FPS), round(b * FPS); head = text([title(l) for l in tl], font, 90, 960); tag2 = text([[("FULL", (255, 200, 87)), ("VIDEO", (255, 200, 87)), ("ON", WHITE), ("MY", WHITE), ("CHANNEL", WHITE)]], font, 46, 900); music = next((x[8:] for x in sys.argv if x.startswith("--music=")), None); caps = captions(words, a, b, font); masks = {}
        if "--captions" in sys.argv: print(c, *[f"{q[0]:.2f}-{q[1]:.2f} {q[3]}" for q in caps], sep=" | "); continue
        cut = [(q[0], q[1], q[2]) for q in shots]; dst = f"{out}/short-{c}-{name}{VER}.mp4"
        dec = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{A / FPS - .001:.4f}", "-i", film, "-frames:v", str(Z - A), "-vf", "scale=in_color_matrix=bt709:in_range=tv:out_range=pc,format=bgr24", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
        enc = None if stills else subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-ss", f"{A / FPS:.4f}", "-t", f"{(Z - A) / FPS:.4f}", "-i", film, "-ss", f"{Z / FPS - .4:.4f}", "-t", f"{END / FPS + .4:.4f}", "-i", music or film, "-map", "0:v", "-map", "[a]", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
            "-filter_complex", f"[1:a]afade=in:d=0.04,afade=out:st={(Z - A) / FPS - .25:.3f}:d=0.25,apad=whole_dur={(Z - A + END) / FPS:.4f}[x];[2:a]volume={2.0 if music else 0},afade=in:d=0.4,afade=out:st={END / FPS - .9:.3f}:d=1.3,adelay={round(((Z - A) / FPS - .4) * 1000)}:all=1[y];[x][y]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.8:level=false[a]", "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-g", "60", "-threads", "2", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", dst], stdin=subprocess.PIPE)
        for i in range(A, Z):
            raw = dec.stdout.read(1920 * 1080 * 3)
            if len(raw) < 1920 * 1080 * 3: raise SystemExit(f"clip {c}: film ended at frame {i}")
            v = i / FPS - 1.2; tag, sa, sb = next(q for q in cut if q[1] <= v + 1e-6 < q[2])
            if stills and not any(i == round((s + (e - s) * p + 1.2) * FPS) for t, s, e in [(tag, max(sa, a - 1.2), min(sb, b - 1.2))] for p in (.12, .85)): continue
            f = np.frombuffer(raw, np.uint8).reshape(1080, 1920, 3); cx, share = crop.get(tag, (.5, 0)); w = max(1080, round(1920 * share / 2) * 2); x = min(max(round(1920 * cx - w / 2), 0), 1920 - w)
            pic = f[:, x:x + w]; h = SQ if w == 1080 else round(1080 * 1080 / w / 2) * 2; pic = pic if w == 1080 else cv2.resize(pic, (1080, h), interpolation=cv2.INTER_AREA)
            m = min(max(x + w // 2 - 304, 0), 1920 - 608); bg = cv2.GaussianBlur(cv2.resize(f[:, m:m + 608], (136, 240), interpolation=cv2.INTER_AREA), (0, 0), 7); img = cv2.resize(bg, (W, H), interpolation=cv2.INTER_CUBIC); img = (img * .5).astype(np.uint8)
            y = TOP + (SQ - h) // 2; k = masks.setdefault(h, feather(h)); r = img[y:y + h]; r[:] = (r * (1 - k) + pic * k + .5).astype(np.uint8)
            put(img, head, 212); put(img, tag2, 336); cap = next((q for q in caps if q[0] <= i / FPS < q[1]), None)
            if cap: put(img, cap[2], 1490)
            if stills: cv2.imwrite(f"{out}/{c}_{i:06d}_{tag}.jpg", img, [cv2.IMWRITE_JPEG_QUALITY, 90])
            else: enc.stdin.write(img.tobytes())
        last = img.astype(np.float32); card = endcard(font).astype(np.float32)
        for i in range(END):                            # quick dissolve, then a slow push so the card never stands still
            z = 1 + .035 * i / END; M = np.float32([[z, 0, W / 2 * (1 - z)], [0, z, 960 * (1 - z)]]); c2 = cv2.warpAffine(card, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).clip(0, 255); q = min(1, (i + 1) / 7); out_f = (last * (1 - q) + c2 * q).astype(np.uint8)
            if not stills: enc.stdin.write(out_f.tobytes())
            elif i == 50: cv2.imwrite(f"{out}/{c}_end.jpg", out_f)
        dec.stdout.close(); dec.wait()
        if enc: enc.stdin.close(); assert enc.wait() == 0; print(dst, Z - A + END, "frames", round(os.path.getsize(dst) / 1e6, 1), "MB")


main()
