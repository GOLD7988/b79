// Live player + on-device export: the viewer's own GPU renders every frame, WebCodecs encodes it.
import { ALL_FORMATS, BufferSource, BufferTarget, CanvasSource, EncodedAudioPacketSource, EncodedPacketSink, getFirstEncodableVideoCodec, Input, Mp4OutputFormat, Output } from "mediabunny";
import { DUR, Film } from "../film/film";
import sound from "../../public/film.m4a";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = $<HTMLCanvasElement>("view"), play = $<HTMLButtonElement>("play"), bar = $<HTMLInputElement>("bar"), msg = $("msg"), prog = $("prog"), out = $<HTMLVideoElement>("result"), again = $<HTMLButtonElement>("again");
const saveBtns = [$<HTMLButtonElement>("s1080"), $<HTMLButtonElement>("s1440")];
const say = (t: string) => { msg.textContent = t; };
const bytes = Uint8Array.from(atob(sound), (c) => c.charCodeAt(0));
let film: Film, t = 0, playing = false, busy = false, last = 0, ac: AudioContext | null = null, buf: AudioBuffer | null = null, node: AudioBufferSourceNode | null = null, t0 = 0, n = 0, ms = 0, file: Blob | null = null, name = "";
const PREV: [number, number] = [720, 1280];

const stopSound = () => { try { node?.stop(); } catch { /* already ended */ } node = null; };
const startSound = () => { stopSound(); if (!ac || !buf) return; node = ac.createBufferSource(); node.buffer = buf; node.connect(ac.destination); node.start(0, t); };
const setPlaying = (on: boolean) => { playing = on; play.textContent = on ? "إيقاف" : "تشغيل"; if (on) { t0 = performance.now() - t * 1000; startSound(); } else stopSound(); };
const loop = (now: number) => {
  requestAnimationFrame(loop);
  if (!playing || busy) { last = now; return; }
  t = (now - t0) / 1000; if (t >= DUR) { t = 0; t0 = now; startSound(); }
  film.render(t); bar.value = String(t);
  ms += now - last; last = now; if (++n === 90) { $("fps").textContent = `${Math.round(90000 / ms)} فريم بالثانية`; n = 0; ms = 0; }
};
play.onclick = async () => { if (busy) return; if (!ac) { try { ac = new AudioContext(); buf = await ac.decodeAudioData(bytes.slice().buffer); } catch { ac = null; } } void ac?.resume(); if (!playing && t >= DUR - 0.05) t = 0; setPlaying(!playing); };
bar.oninput = () => { if (busy) return; t = +bar.value; if (playing) { t0 = performance.now() - t * 1000; startSound(); } else film.render(t); };

const save = async () => {
  if (!file) return;
  const d = await (window as any).claude?.use?.("downloads");
  if (!d) { say("الفيديو جاهز تحت. الحفظ المباشر مو متاح في هذي النافذة؛ افتح الصفحة من claude.ai بحسابك."); return; }
  try { await d.save({ filename: name, data: file }); say("تم. احفظه في الصور وارفعه على يوتيوب."); }
  catch (e: any) { say(e?.code === "declined" ? "ألغيت الحفظ. الفيديو لسا موجود، اضغط «احفظ الملف»." : `ما انحفظ الملف (${e?.code ?? "خطأ"}). جرّب «احفظ الملف» مرة ثانية.`); }
};
again.onclick = save;
const render = async (w: number, h: number) => {
  if (busy) return; busy = true; setPlaying(false); saveBtns.forEach((b) => (b.disabled = true)); play.disabled = bar.disabled = true; out.hidden = again.hidden = true;
  const began = performance.now(), FPS = 60, SECS = (globalThis as any).__secs ?? DUR, N = Math.round(SECS * FPS); // __secs: short export for tests
  try {
    const bitrate = w > 1200 ? 34e6 : 20e6, codec = typeof VideoEncoder === "undefined" ? null : await getFirstEncodableVideoCodec(["avc", "hevc", "av1", "vp9"], { width: w, height: h, bitrate });
    if (!codec) throw new Error("المتصفح ما يدعم تصدير الفيديو. حدّث iPadOS وجرّب مرة ثانية.");
    film.resize(w, h);
    const target = new BufferTarget(), o = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target });
    const v = new CanvasSource(canvas, { codec, bitrate, keyFrameInterval: 1 }), a = new EncodedAudioPacketSource("aac"); o.addVideoTrack(v, { frameRate: FPS }); o.addAudioTrack(a); await o.start();
    const track = (await new Input({ source: new BufferSource(bytes), formats: ALL_FORMATS }).getPrimaryAudioTrack())!, meta = { decoderConfig: (await track.getDecoderConfig())! };
    for await (const p of new EncodedPacketSink(track).packets()) { if (p.timestamp >= SECS) break; await a.add(p, meta); } a.close();
    for (let i = 0; i < N; i++) {
      film.render(i / FPS); await v.add(i / FPS, 1 / FPS);
      if (i % 4 === 0) { const left = ((performance.now() - began) / (i + 1)) * (N - i - 1) / 1000; prog.style.width = `${(i / N) * 100}%`; say(`أرندر الفريم ${i + 1} من ${N}، باقي تقريباً ${Math.ceil(left)} ثانية. خلّ الصفحة مفتوحة.`); await new Promise((r) => setTimeout(r)); }
    }
    await o.finalize(); file = new Blob([target.buffer!], { type: "video/mp4" }); name = `silent-landing-${w}x${h}-60fps.mp4`;
    prog.style.width = "100%"; out.src = URL.createObjectURL(file); out.hidden = again.hidden = false;
    say(`جاهز: ${(file.size / 1e6).toFixed(0)} ميقا، أخذ ${Math.round((performance.now() - began) / 1000)} ثانية على جهازك.`); void save();
  } catch (e: any) { say(e?.message ?? "صار خطأ في التصدير."); prog.style.width = "0"; }
  film.resize(...PREV); film.render(t); busy = false; saveBtns.forEach((b) => (b.disabled = false)); play.disabled = bar.disabled = false;
};
saveBtns[0].onclick = () => render(1080, 1920); saveBtns[1].onclick = () => render(1440, 2560);
setTimeout(() => {
  try { film = new Film(canvas, ...PREV); t = 38.55; film.render(t); bar.value = String(t); say("اضغط تشغيل وشوف الفيلم كامل."); saveBtns.forEach((b) => (b.disabled = false)); play.disabled = bar.disabled = false; canvas.dataset.ready = "1"; requestAnimationFrame(loop); }
  catch (e: any) { say(`ما اشتغل العرض ثلاثي الأبعاد على هذا الجهاز: ${e?.message ?? e}`); }
}, 60);
