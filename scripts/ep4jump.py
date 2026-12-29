# sudden picture changes: for each frame, how much of the picture changes compared with the frames beside it
# python3 scripts/ep4jump.py <film.mp4> <cuts in seconds, a,b,c> [from] [seconds]
import sys, subprocess, numpy as np
T0, DU = (float(x) for x in (sys.argv[3:5] if len(sys.argv) > 4 else (0, 1e5)))
src, fps, cuts = sys.argv[1], 30, [float(x) for x in sys.argv[2].split(",")]
W, H = 480, 270
raw = subprocess.run(["ffmpeg", "-v", "error", "-threads", "2", "-ss", str(T0), "-t", str(DU), "-i", src, "-vf", f"scale={W}:{H}:flags=area", "-pix_fmt", "gray", "-f", "rawvideo", "-"], capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16); n = len(F); d = np.array([0] + [(np.abs(F[i] - F[i - 1]) > 40).mean() * 100 for i in range(1, n)])
cut = {round((c - T0) * fps) for c in cuts}; out = []
for i in range(2, n - 2):
    if {i, i - 1, i + 1} & cut: continue
    side = max(d[i - 1], d[i + 1], 0.08); 
    if d[i] > 0.25 and d[i] > 2.2 * side: out.append((T0 + i / fps, d[i], side))
print(n, "frames, median change %.2f%%, max %.2f%%" % (np.median(d), max(d[i] for i in range(n) if i not in cut)))
for t, a, b in sorted(out, key=lambda q: -q[1] / q[2])[:20]: print("jump at %.2f s: %.2f%% against %.2f%%" % (t, a, b))
print(len(out), "sudden changes")
