// Ovoz: tayyor audio (mp3), brauzer TTS (faqat AI javoblari uchun) va brauzer STT.
import { bare } from './check.js';
let ctx, src, tag; const buf = new Map();
export const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export function stop() { try { src && src.stop(); } catch { } src = null; if (tag) { tag.pause(); tag = null; } try { speechSynthesis.cancel(); } catch { } }
// iOS'da <audio> dan keyin mikrofon osilib qoladi (WebKit 321436), shuning uchun oddiy tezlikda Web Audio ishlatamiz.
export async function play(id, rate = 1) {
  stop();
  const url = `audio/${id}.mp3`;
  if (rate !== 1) {
    const a = tag = new Audio(url); a.preservesPitch = a.webkitPreservesPitch = true; a.playbackRate = rate;
    return new Promise(r => { a.onended = a.onerror = a.onpause = () => r(); a.play().catch(() => r()); });
  }
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state !== 'running') ctx.resume().catch(() => { });
  let b = buf.get(id);
  if (!b) {
    const r = await fetch(url); if (!r.ok) throw new Error('audio');
    b = await new Promise(async (ok, no) => ctx.decodeAudioData(await r.arrayBuffer(), ok, no));
    buf.set(id, b); if (buf.size > 60) buf.delete(buf.keys().next().value);
  }
  return new Promise(r => { src = ctx.createBufferSource(); src.buffer = b; src.connect(ctx.destination); src.onended = r; src.start(); });
}
export const voices = () => { try { return speechSynthesis.getVoices().filter(v => /^ru/i.test(v.lang)); } catch { return []; } };
export function say(text, { voice, rate = 1 } = {}) {
  stop();
  return new Promise(r => {
    if (!('speechSynthesis' in window)) return r();
    const u = new SpeechSynthesisUtterance(bare(text)); u.lang = 'ru-RU'; u.rate = rate;
    const vs = voices(), v = vs.find(x => x.name === voice) || vs.find(x => /google|enhanced|premium/i.test(x.name)) || vs[0]; if (v) u.voice = v;
    const t = setTimeout(r, 1500 + text.length * 130 / rate); u.onend = u.onerror = () => { clearTimeout(t); r(); };
    speechSynthesis.speak(u);
  });
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canListen = !!SR;
const MSG = { 'not-allowed': "Mikrofonga ruxsat berilmagan. Brauzer sozlamalarida shu sayt uchun mikrofonni yoqing.", 'service-not-allowed': iOS ? "iPhone'da nutqni tanish o'chiq. Sozlamalar → Umumiy → Klaviatura → Diktovkani yoqing va ilovani Safari'da oching." : "Bu brauzer nutqni tanimaydi. Chrome yoki Safari'da oching.", 'audio-capture': 'Mikrofon topilmadi.', network: "Nutqni tanish uchun internet kerak.", 'no-speech': "Ovoz eshitilmadi. Yana urinib ko'ring.", stuck: "Mikrofon javob bermadi. Sahifani yangilab ko'ring yoki matn yozing." };
// Bir marta tinglash. long=true: uzun monolog, stop() bosilguncha davom etadi.
export function listen({ onText = () => { }, long = false } = {}) {
  stop();
  const ctl = {};
  let r, fin = '', live = '', ended = false, got = false, err = null, dog;
  const p = new Promise(res => {
    if (!SR) return res({ text: '', error: MSG['service-not-allowed'] });
    const finish = () => { if (ended) return; ended = true; clearTimeout(dog); try { r.abort(); } catch { } const text = (fin + ' ' + live).trim(); res({ text, error: text ? null : MSG[err] || (err === 'aborted' ? null : MSG['no-speech']) }); };
    const begin = () => {
      r = new SR(); r.lang = 'ru-RU'; r.interimResults = true; r.continuous = long && !iOS; r.maxAlternatives = 1;
      r.onresult = e => { got = true; live = ''; let f = ''; for (let i = 0; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) f += t + ' '; else live += t; } r._f = f; onText((fin + ' ' + f + live).trim()); };
      r.onerror = e => { err = e.error; };
      r.onend = () => { fin = (fin + ' ' + (r._f || '') + live).trim(); live = ''; if (ended) return; if (long && !ctl.stopped && !['not-allowed', 'service-not-allowed', 'audio-capture', 'network'].includes(err)) { try { return begin(); } catch { } } finish(); };
      r.start();
    };
    ctl.finish = finish;
    try { begin(); } catch { err = 'stuck'; finish(); }
    if (!long) dog = setTimeout(() => { if (!got) { err = 'stuck'; finish(); } }, 12000);
  });
  return { result: p, stop() { ctl.stopped = true; try { r.stop(); } catch { } setTimeout(() => ctl.finish && ctl.finish(), 900); } };
}
// Mikrofon tanimaydigan brauzerlar uchun: o'z ovozini yozib, asliga solishtirish
export async function recorder() {
  const st = await navigator.mediaDevices.getUserMedia({ audio: true }), m = new MediaRecorder(st), ch = [];
  m.ondataavailable = e => ch.push(e.data); m.start();
  return () => new Promise(r => { m.onstop = () => { st.getTracks().forEach(t => t.stop()); r(URL.createObjectURL(new Blob(ch, { type: m.mimeType }))); }; m.stop(); });
}
