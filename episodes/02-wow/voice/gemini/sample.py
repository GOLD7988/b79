from fit import *; import json
V = "/home/user/b79/episodes/02-wow/voice/"; base = np.atleast_2d(read_wav(V + "vo_directed.wav")[0])[0].copy(); base *= dbg(-16 - integrated(st(base)))
n = load("gv/t1-N4-a.wav"); n *= dbg(-16 - integrated(st(n))); S = [(105.71, .32, 4.0, 3.1), (109.1, 4.0, 5.3, 3.6), (112.9, 6.9, 9.4, 3.2), (116.45, 10.1, 11.3, 3), (120.75, 11.48, 18.6, 5.15), (126.1, 19.4, 23.6, 3.3), (129.5, 24.12, 25.9, 2.3), (131.95, 26.44, 30.2, 3.9)]
base[ns(105.4):ns(139.2)] = 0
for t, a, b, slot in S: y, i = fit(cut(n, a, b), slot); base[ns(t):ns(t) + len(y)] += y; print(t, i)
room = make_ir(.42, 21, pre=.006, hf=2.2, early=[(.011, .5, 0), (.019, .35, 0)])[0]
def eh(f, t, slot, lv=-17): e = trim(load(f)); e, i = fit(e, slot); e = np.r_[e, np.zeros(ns(.35))]; e = e + .13 * signal.fftconvolve(e, room)[:len(e)]; e *= dbg(lv - momentary_max(st(np.r_[np.zeros(ns(.3)), e, np.zeros(ns(.3))]))); base[ns(t):ns(t) + len(e)] += e; print("E", t, i)
eh("gv/t1-E1-wow.wav", 136.05, 1.4, -15); base[ns(331.0):ns(336.65)] = 0; eh("gv/t1-E1-q.wav", 331.3, 5.0); base[ns(412.95):ns(416.6)] = 0; eh("gv/t1-E1-k.wav", 413.1, 3.4)
write_wav(V + "vo_sample.wav", base, 16)
