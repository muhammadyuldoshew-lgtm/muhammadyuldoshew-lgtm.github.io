import { A, h, add, ru, rich, st, icon, audioBtn, toast, bullet, shuffle, sample, LINE, SKILLS, SKLINE, keyboard } from './ui.js';
import * as E from './engine.js';
import * as sp from './speech.js';
import * as ai from './ai.js';
import { bare, norm, meets, wordsIn, fillers, align } from './check.js';
import { run, lessonSteps, reviewSteps, requeue, byTopic, wordSteps, newWordSteps, logErr, exs } from './player.js';
import { T, table } from './steps.js';
import { metro } from './map.js';
import { drillView } from './drill.js';

const KEY = 'bekat:v1', app = document.getElementById('app');
A.save = () => { try { localStorage.setItem(KEY, JSON.stringify(A.S)); } catch { } };
function load() { let o; try { o = JSON.parse(localStorage.getItem(KEY)); } catch { } const f = E.fresh(); return o && o.v === 1 ? { ...f, ...o, set: { ...f.set, ...o.set } } : f; }
const btn = (t, f, c = '') => h('button.btn' + c, { type: 'button', onclick: f }, t);
const N = id => A.G.N[id];
const reward = n => { const x = Math.max(1, Math.round(n)); E.addXp(A.S, A.day, x); return x; };
const back = () => { A.day = E.dayNo(); render(); };
const unlocked = f => { const b = new Set(E.frontier(A.G, A.S)); f(); return E.frontier(A.G, A.S).filter(i => !b.has(i)); };

// ================= mashg'ulotlar =================
export function openNode(id) {
  const n = N(id); if (n.t === 'g' || n.t === 'v') return lesson(n); if (n.t === 's') return scenario(n); if (n.t === 'm') return monolog(n); if (n.t === 'w') return writing(n); return text(n);
}
function passed(n, score, mins, kids = []) {
  const was = A.S.t[n.id], ok = score >= .65, day = A.day; let nw = [];
  nw = unlocked(() => { if (was) E.review(A.G, A.S, n.id, score, day); else if (ok) { E.learn(A.S, n.id, day); E.credit(A.G, A.S, n.id, day); if (n.t === 'v') n.w.forEach(w => A.S.w[w.id] = A.S.w[w.id] || { i: 1, l: day, d: day + 1 }); } });
  if (ok) A.S.lastLines = [...(A.S.lastLines || []), n.ln].slice(-6);
  const xp = reward(E.MIN[n.t] * (ok ? .7 + score * .5 : .4));
  const weak = n.pre.filter(p => A.S.t[p]).sort((a, b) => A.S.t[a].i - A.S.t[b].i)[0];
  return [h('div.arr.l' + n.ln, h('span.ring'), h('h1', n.uz)), h('p.big', ok ? "Bekat o'zlashtirildi" : 'Bu bekatga yana bir marta kelamiz'),
    h('p.tr', `Aniqlik ${Math.round(score * 100)}%, ${mins} daqiqa, +${xp} XP`), kids,
    ok ? nw.length > 0 && h('div.nw', h('b', 'Yangi bekatlar ochildi'), nw.slice(0, 4).map(i => h('p', bullet(N(i).ln), N(i).uz))) : h('p', weak ? `Avval «${N(weak).uz}» mavzusini takrorlab oling, u shu bekatning poydevori.` : "O'tish uchun 65% kerak. Qoidani qayta o'qib, yana urinib ko'ring.")];
}
function lesson(n) { run({ title: n.uz, ln: n.ln, steps: lessonSteps(n), onStep: requeue, exit: back, onEnd: r => passed(n, r.score, r.mins) }); }
function reviewSession(ids, title = 'Takrorlash') {
  run({ title, ln: N(ids[0]).ln, steps: reviewSteps(ids), onStep: requeue, exit: back, onEnd: r => { const b = byTopic(r.res); Object.entries(b).forEach(([i, s]) => { if (A.S.t[i]) E.review(A.G, A.S, i, s, A.day); }); const xp = reward(ids.length * 3 * (.5 + r.score * .6)); return [h('h1', 'Takrorlandi'), h('p.tr', `+${xp} XP`), h('div.rows', Object.entries(b).map(([i, s]) => h('p', bullet(N(i).ln), h('span', N(i).uz), h('b', s >= .8 && A.S.t[i] ? `${Math.round(A.S.t[i].i)} kundan keyin` : 'ertaga yana'))))]; } });
}
function wordsSession() {
  const c = shuffle(E.dueCards(A.S, A.day).filter(i => A.WI[i]).slice(0, 30)); if (!c.length) return toast("Hozir takrorlanadigan so'z yo'q.");
  run({ title: "So'zlar", ln: 'V', keep: true, steps: wordSteps(c), exit: back, onStep: (x, r, Q, at) => { if (!x.again) E.card(A.S, x.wid, r.score, A.day); if (r.score < .8 && !x.again) Q.splice(Math.min(Q.length, at + 3), 0, { t: 'mean', w: x.w || x.q, pool: x.pool || poolOf(x.wid), again: 1 }); },
    onEnd: r => { const xp = reward(r.total / 6 * (.6 + r.score * .5)), left = E.dueCards(A.S, A.day).length; return [h('h1', `${r.total} ta so'z takrorlandi`), h('p.tr', `Aniqlik ${Math.round(r.score * 100)}%, +${xp} XP`), left > 0 && h('button.btn', { type: 'button', onclick: () => { r.close(); wordsSession(); } }, `Yana ${left} ta qoldi, davom etish`)]; } });
}
export function newWords(n = E.newQuota(A.S, A.day)) {
  const list = E.freshWords(A.S, A.P).slice(0, n || A.S.set.nw); if (!list.length) return toast("Yangi so'z qolmadi.");
  run({ title: "Yangi so'zlar", ln: 'V', keep: true, steps: newWordSteps(list), exit: back, onStep: (x, r, Q, at) => { if (x.add) E.addWord(A.S, x.wid, A.day); requeue(x, r, Q, at); },
    onEnd: r => { const xp = reward(list.length * .4); return [h('h1', `${list.length} ta yangi so'z`), h('p.tr', `Aniqlik ${Math.round(r.score * 100)}%, +${xp} XP`), h('p', "Ertaga yana so'raladi. Bugun bittasini suhbatda ishlatib ko'ring.")]; } });
}
// Bilganlarni chiqarish: 30 tadan guruh, har guruhdan 4 tasi tekshiriladi. 3 tasi to'g'ri bo'lsa, guruh qabul qilinadi.
export function sweep(pack) {
  const src = (pack ? pack.w.filter(w => !A.S.w[w.id]) : E.freshWords(A.S, A.P)), groups = []; for (let i = 0; i < src.length && groups.length < 4; i += 30) groups.push(src.slice(i, i + 30));
  if (!groups.length) return toast("Belgilanmagan so'z qolmadi."); let known = 0, unk = 0, rej = 0;
  const steps = groups.map((list, gi) => ({ t: 'sweep', list, n: gi + 1, of: groups.length, after: (r, Q, at) => {
    const yes = list.filter(w => !r.unknown.has(w.id)); unk += r.unknown.size; const T = sample(yes, Math.min(4, yes.length)), G = { left: T.length, bad: [] };
    Q.splice(at, 0, ...T.map(w => ({ t: 'mean', w, pool: A.WI[w.id][1].w, chk: G, yes })));
  } }));
  run({ title: "Bilganlarimni belgilash", ln: 'V', keep: true, steps, exit: () => { back(); }, onStep: (x, r) => { const G = x.chk; if (!G) return; if (r.score < .8) G.bad.push(x.w.id); if (--G.left) return; if (G.bad.length > 1) { rej += x.yes.length; return; } x.yes.forEach((w, i) => { if (!G.bad.includes(w.id)) { E.markKnown(A.S, w.id, A.day, i); known++; } }); unk += G.bad.length; },
    onEnd: r => { const left = E.freshWords(A.S, A.P).length; return [h('h1', `${known} ta so'z bilganlarga qo'shildi`), h('p', `${unk} ta yangi so'z o'rganishga qoldi.`, rej ? ` ${rej} tasi qabul qilinmadi: tekshiruvda ikkitadan ko'p xato chiqdi.` : ''), h('p.tr', `Belgilanmagan so'zlar: ${left}`), left > 0 && !pack && h('button.btn', { type: 'button', onclick: () => { r.close(); sweep(); } }, 'Yana 120 ta')]; } });
}
const poolOf = wid => A.WI[wid][1].w;
function quiz() {
  const ids = Object.keys(A.S.t).filter(i => N(i) && exs(N(i)).length), last = ids.sort((a, b) => A.S.t[b].l - A.S.t[a].l).slice(0, 14);
  const steps = sample(last, 10).flatMap(i => { const q = shuffle(exs(N(i)))[0]; return N(i).t === 'v' ? { t: 'mean', w: q, pool: N(i).w, id: i } : { t: q.m?.h && Math.random() < .6 ? 'type' : 'choice', q, id: i }; });
  run({ title: 'Nazorat', ln: 'S', steps, quiet: true, exit: back, onEnd: r => {
    A.S.qz = E.totalXp(A.S); const b = byTopic(r.res); Object.entries(b).forEach(([i, s]) => { if (s < .8) E.weaken(A.S, i, A.day); else E.review(A.G, A.S, i, s, A.day); }); const xp = reward(10 * r.score + 2); const bad = r.res.filter(x => x.r.score < .8);
    return [h('h1', `${r.res.filter(x => x.r.score >= .8).length} / ${r.total}`), h('p.tr', `+${xp} XP`), bad.length ? h('div.rows', h('b', 'Bugun takrorlanadi'), bad.map(({ x, r: q }) => h('p', bullet(N(x.id).ln), h('span', ru(x.q ? x.q.a + x.q.x + x.q.b : x.w.w), h('small', q.given ? `Siz: ${q.given}` : ''))))) : h('p.big', "Hammasi to'g'ri.")];
  } });
}
function speakSession() {
  const ids = Object.keys(A.S.t).filter(i => N(i) && exs(N(i)).length), rec = shuffle(ids.sort((a, b) => A.S.t[b].l - A.S.t[a].l).slice(0, 12)).slice(0, 6);
  const steps = rec.map((i, j) => { const e = exs(N(i)).filter(q => bare(q.a + q.x + q.b).split(' ').length > 2); const q = shuffle(e)[0]; return { t: 'speak', q, id: i, show: 1, blind: j >= 3 }; });
  run({ title: 'Gapirish mashqi', ln: 'S', steps, exit: back, onEnd: r => { const xp = reward(r.total ? 3 + 3 * r.score : 1); return [h('h1', 'Gapirdingiz'), h('p.tr', r.total ? `${r.total} ta gap, ${Math.round(r.score * 100)}% tanildi, +${xp} XP` : `+${xp} XP`), h('p', "Endi shu gaplarni suhbatda ishlating: «Gapirish» bo'limida vaziyat tanlang.")]; } });
}
export function fixErrors() {
  const S = A.S, steps = [];
  for (const e of S.err) { if (!e.n || !N(e.n)) continue; const q = exs(N(e.n)).find(q => bare(q.a + q.x + q.b) === e.s); if (q) steps.push({ t: q.m?.h ? 'type' : q.o ? 'choice' : 'dict', q, id: e.n, show: 1, e }); if (steps.length >= 12) break; }
  if (!steps.length) return toast("Mashq qilinadigan xato yo'q.");
  run({ title: 'Xatolar ustida ishlash', ln: 'K', steps, exit: back, onStep: (x, r, Q, at) => { requeue(x, r, Q, at); if (r.score >= .8 && x.e) S.err = S.err.filter(e => e !== x.e); }, onEnd: r => { const xp = reward(r.total * .8); return [h('h1', `${r.res.filter(x => x.r.score >= .8).length} ta xato yopildi`), h('p.tr', `+${xp} XP`)]; } });
}
export function diagnostic(first) {
  const D = E.diagStart(A.G), one = id => { const n = N(id); if (n.t === 'v') { const w = shuffle(n.w)[0]; return { t: 'mean', w, pool: n.w, id, dunno: 1 }; } const k = n.k[n.k.length - 1]; return { t: 'choice', q: shuffle(k.q)[0], id, dunno: 1 }; };
  run({ title: 'Daraja testi', ln: 'S', steps: [one(E.diagNext(A.G, D))], quiet: true, exit: back,
    onStep: (x, r, Q) => { E.diagAnswer(A.G, D, x.id, r.score >= .8); const nx = E.diagNext(A.G, D); if (nx) Q.push(one(nx)); },
    onEnd: r => {
      const known = E.diagApply(A.G, A.S, D, A.day); A.S.born = A.S.born || A.day; const nk = E.knownPacks(A.G, A.S, A.P, A.day); reward(8); const lv = E.levelOf(A.G, A.S), fr = E.pickLessons(A.G, A.S)[0];
      return [h('h1', `Darajangiz: ${lv}`), h('p.big', `${known.size} ta bekat ochiq holda qabul qilindi`), h('p', "Bu taxmin 30 tagacha savolga asoslangan. Noto'g'ri chiqqan joyi keyingi takrorlarda o'zi tuzatiladi."), h('div.rows', E.LEVELS.map(L => { const a = A.G.nodes.filter(n => n.lv === L && 'gv'.includes(n.t)), k = a.filter(n => A.S.t[n.id]).length; return h('p', h('b', L), h('span.meter', h('i', { style: `width:${k / a.length * 100}%` })), h('b', `${k}/${a.length}`)); })), nk > 0 && h('p', `Sodda so'zlardan ${nk} tasi bilganlarga qo'shildi. Qolganini «Lug'at» bo'limida tez belgilab chiqing.`), fr && h('p.tr', `Sizning birinchi bekatingiz: ${N(fr).uz}`)];
    } });
}
// ---------- o'qish va tinglash ----------
let glossBox;
function word(w) {
  const k = norm(w), g = A.C.gloss[Object.keys(A.C.gloss).find(x => x.replace(/ё/g, 'е') === k)]; if (!g) return;
  const v = A.WU.get(bare(g[0]));
  toast(''); const t = document.querySelector('.toast'); t.replaceChildren(ru(g[0]), ' — ', v || g[1] || "tarjimasi yo'q", !v && g[1] ? h('small', ' (inglizcha)') : '');
}
const tappable = r => st(r).split(' ').flatMap(x => [h('span.tw1', { onclick: () => word(x) }, x), ' ']);
function text(n) {
  const R = n.t === 'r', trs = [];
  T.passage = ({ show }, done) => {
    const box = h('div.passage', h('p.ask', R ? "O'qing. Notanish so'zni bossangiz, tarjimasi chiqadi." : show ? 'Endi matni bilan tinglang' : 'Suhbatni matnsiz tinglang'));
    if (!R && !show) { let on = false; const b = h('button.playall', { type: 'button', onclick: async () => { if (on) { on = false; sp.stop(); return; } on = true; b.classList.add('on'); for (const p of n.p) { if (!on || !b.isConnected) break; try { await sp.play(p.au); } catch { toast('Audio yuklanmadi.'); break; } await new Promise(r => setTimeout(r, 260)); } on = false; b.classList.remove('on'); } }, icon('play'), 'Butun suhbat'); add(box, [b, h('p.tr', "Ikki marta tinglang, keyin savollarga o'ting.")]); }
    else n.p.forEach(p => { const z = h('small.pz', { hidden: true }, p.z); box.append(h('div.par', audioBtn(p.au, { slow: true }), h('div', p.s && h('b.who', '— '), h('span.ru', { lang: 'ru' }, tappable(p.r)), z, h('button.lnk', { type: 'button', onclick: () => z.hidden = !z.hidden }, 'Tarjima')))); });
    box.append(btn('Davom etish', () => done({ info: 1 }), '.main')); return box;
  };
  const sents = n.p.flatMap(p => p.r.split(/(?<=[.!?])\s+/).map(x => ({ x, p }))).filter(({ x }) => { const l = x.split(' ').length; return l >= 4 && l <= 11; });
  const steps = [{ t: 'passage' }, ...n.q.map(x => ({ t: 'quest', x, id: n.id, sk: R ? 'read' : 'listen' }))];
  if (!R) { steps.push({ t: 'passage', show: 1 }); sample(n.p.filter(p => { const l = p.r.split(' ').length; return l > 2 && l < 10; }), 2).forEach((p, i) => steps.push({ t: i ? 'speak' : 'dict', q: { a: '', x: p.r, b: '', z: p.z, au: p.au }, id: n.id })); }
  if (R) steps.push({ t: 'retell', id: n.id });
  T.retell = (x, done) => talk({ ask: "Matnni 3–4 gapda o'z so'zingiz bilan aytib bering", min: 18, rules: [], model: null }, done);
  run({ title: n.uz, ln: n.ln, steps, exit: back, onEnd: r => passed(n, r.score, r.mins) });
}
// ---------- yozish ----------
function writing(n) {
  T.essay = (x, done) => {
    const ta = h('textarea.ta.long', { rows: 9, lang: 'ru', spellcheck: true, 'aria-label': 'Matningiz', oninput: () => chk() }), list = h('ul.rules'), go = btn('Yakunlash', () => { const s = score(); done({ score: s, info: 0, msg: s >= .8 ? '' : 'Bajarilmagan bandlarni namunadan solishtiring.', given: '' }); foot(); }, '.main');
    const score = () => { const c = n.c.filter(([, r]) => meets(r, ta.value)).length, w = Math.min(1, wordsIn(ta.value).length / n.n); return (c / n.c.length) * .7 + w * .3; };
    const chk = () => { const w = wordsIn(ta.value).length; list.replaceChildren(h('li' + (w >= n.n ? '.on' : ''), `Kamida ${n.n} so'z (hozir ${w})`), ...n.c.map(([t, r]) => h('li' + (meets(r, ta.value) ? '.on' : ''), t))); go.disabled = w < n.n * .5; };
    const foot = () => { ta.readOnly = true; go.remove(); el.append(h('div.model', h('b', 'Namuna'), h('p.ru', { lang: 'ru' }, st(n.m)), audioBtn(n.ma, { slow: true }))); };
    const el = h('div', h('p.ask', n.d), ta, keyboard(ta), list, go); chk(); setTimeout(() => ta.focus({ preventScroll: true }), 60); return el;
  };
  run({ title: n.uz, ln: 'W', steps: [{ t: 'essay', id: n.id, sk: 'write' }], exit: back, onEnd: r => passed(n, r.score, r.mins, h('p', "Ro'yxat tuzilishni tekshiradi, har bir grammatik xatoni emas. Namunani ovoz chiqarib o'qib chiqing.")) });
}
// ---------- erkin gapirish (AI'siz) ----------
function talk({ ask, min, rules, model, ma }, done) {
  let L = null, txt = '', t0 = 0, iv, sec = 0;
  const live = h('textarea.ta', { rows: 5, lang: 'ru', placeholder: sp.canListen ? 'Aytganlaringiz shu yerda chiqadi. Tuzatish yoki yozish ham mumkin.' : 'Bu brauzer nutqni tanimaydi. Matnni yozing.', oninput: () => { txt = live.value; chk(); } }), clock = h('p.clock', '0:00'), list = h('ul.rules');
  const mic = h('button.mic', { type: 'button', 'aria-label': 'Gapirish' }, icon('mic')), go = btn('Yakunlash', () => { L && L.stop(); clearInterval(iv); const w = wordsIn(txt).length, c = rules.filter(([, r]) => meets(r, txt)).length, s = (rules.length ? c / rules.length : 1) * .6 + Math.min(1, w / min) * .4; mic.disabled = true; live.readOnly = true; go.remove(); const wpm = sec > 8 ? Math.round(w / sec * 60) : 0, f = fillers(txt); if (model) el.append(h('div.model', h('b', 'Namuna'), h('p.ru', { lang: 'ru' }, st(model)), ma && audioBtn(ma, { slow: true }))); done({ score: s, msg: `${w} so'z${wpm ? `, daqiqasiga ${wpm} so'z` : ''}${f ? `, ${f} ta to'ldiruvchi (э-э, ну)` : ''}.`, given: '' }); }, '.main');
  const chk = () => { const w = wordsIn(txt).length; list.replaceChildren(h('li' + (w >= min ? '.on' : ''), `Kamida ${min} so'z (hozir ${w})`), ...rules.map(([t, r]) => h('li' + (meets(r, txt) ? '.on' : ''), t))); go.disabled = w < Math.min(8, min / 2); };
  mic.onclick = async () => {
    if (L) return L.stop(); const pre = txt ? txt + ' ' : ''; mic.classList.add('on'); t0 = Date.now(); const base = sec; iv = setInterval(() => { sec = base + (Date.now() - t0) / 1e3; clock.textContent = `${sec / 60 | 0}:${String(sec % 60 | 0).padStart(2, '0')}`; }, 250);
    L = sp.listen({ long: true, onText: x => { txt = pre + x; live.value = txt; chk(); } }); const r = await L.result; L = null; clearInterval(iv); mic.classList.remove('on'); if (r.text) { txt = pre + r.text; live.value = txt; chk(); } else if (r.error) toast(r.error);
  };
  const el = h('div', h('p.ask', ask), sp.canListen && [mic, clock], live, list, go); chk(); return el;
}
function monolog(n) {
  T.mono = (x, done) => talk({ ask: n.d, min: n.n, rules: n.c, model: n.m, ma: n.ma }, done);
  run({ title: n.uz, ln: 'S', steps: [{ t: 'mono', id: n.id, sk: 'speak' }], exit: back, onEnd: r => passed(n, r.score, r.mins, h('p', 'Bir haftadan keyin shu mavzuda yana gapiring va tezligingizni solishtiring.')) });
}
// Tayyor stsenariy: javobdagi kalit so'z guruhlari tekshiriladi
function scenario(n) {
  const log = [];
  T.turn = ({ s, i }, done) => {
    let L = null, txt = '', tries = 0;
    const inp = h('input.ta1', { type: 'text', lang: 'ru', autocapitalize: 'off', autocomplete: 'off', placeholder: 'Javobingiz', oninput: () => txt = inp.value }), info = h('div.info', { 'aria-live': 'polite' });
    const zt = h('small', { hidden: true }, s.z);
    const el = h('div.scene', i === 0 && h('p.lead', n.d), h('div.bubble.b', h('div.brow', audioBtn(s.au, { slow: true }), ru(s.r)), zt, h('button.lnk', { type: 'button', onclick: () => zt.hidden = !zt.hidden }, 'Tarjima')));
    setTimeout(() => sp.play(s.au).catch(() => { }), 80);
    if (!s.g) { add(el, [btn('Yakunlash', () => done({ info: 1 }), '.main')]); return el; }
    const judge = () => {
      if (!norm(txt)) return; tries++; const miss = s.k.filter(([, r]) => !meets(r, txt)), sc = 1 - miss.length / s.k.length;
      if (!miss.length || tries >= 3) { log.push({ ok: !miss.length }); form.remove(); el.append(h('div.bubble.me', h('span.ru', { lang: 'ru' }, txt)), h('div.model', h('b', 'Namuna javob'), h('div.brow', audioBtn(s.ma, { slow: true }), ru(s.m)))); return done({ score: miss.length ? .5 * sc : tries === 1 ? 1 : .8, msg: miss.length ? `Yetishmadi: ${miss.map(m => m[0]).join(', ')}.` : '', given: '' }); }
      info.replaceChildren(h('p.miss', `Yaxshi, lekin yetishmayapti: ${miss.map(m => m[0]).join(', ')}.`), tries === 2 ? h('div.brow', audioBtn(s.ma), ru(s.m)) : '');
    };
    const mic = sp.canListen && h('button.mic', { type: 'button', 'aria-label': 'Gapirish', onclick: async () => { if (L) return L.stop(); mic.classList.add('on'); L = sp.listen({ onText: x => { inp.value = x; } }); const r = await L.result; L = null; mic.classList.remove('on'); if (r.text) { txt = inp.value = r.text; judge(); } else if (r.error) info.replaceChildren(h('p.miss', r.error)); } }, icon('mic'));
    const form = h('form', { onsubmit: e => { e.preventDefault(); txt = inp.value; judge(); } }, h('p.goal', h('b', 'Vazifa: '), s.g), mic, h('div.inrow', inp, h('button.btn', { type: 'submit' }, 'Yuborish')), info, h('button.lnk', { type: 'button', onclick: () => info.replaceChildren(h('div.brow', audioBtn(s.ma), ru(s.m))) }, "Namunani ko'rish"));
    el.append(form); return el;
  };
  run({ title: n.uz, ln: 'S', steps: n.st.map((s, i) => ({ t: 'turn', s, i, id: n.id, sk: 'speak' })), exit: back, onEnd: r => passed(n, r.score, r.mins, A.S.set.key && h('button.btn', { type: 'button', onclick: () => { r.close(); aiChat({ title: n.uz, role: n.d, open: n.st[0].r }); } }, 'Shu vaziyatni AI bilan davom ettirish')) });
}
// ---------- AI suhbat ----------
const TOPICS = [['Erkin suhbat', 'Free friendly small talk about the learner\'s day, work and family.', 'Здравствуйте! Как прошёл ваш день?'], ['Hamkor bilan uchrashuv', 'You are a business partner meeting the learner to discuss a joint education project.', 'Рад вас видеть! С чего начнём?'], ['Ota-ona bilan suhbat', 'You are a worried parent; the learner runs a learning centre your child attends.', 'Здравствуйте. Я хотел бы поговорить об успехах моего сына.'], ['Maktab direktori', 'You are a sceptical private-school principal; the learner is offering a maths programme.', 'Слушаю вас. Только, пожалуйста, коротко.'], ['Mehmonxonada', 'You are a hotel receptionist; the learner is checking in and has a problem with the booking.', 'Добрый вечер! Вы бронировали номер?'], ['Shifokor qabulida', 'You are a doctor; the learner describes ordinary cold symptoms. Keep it a language exercise, give no real medical advice.', 'Проходите. На что жалуетесь?'], ['Do\'stona bahs', 'You politely disagree with the learner about whether phones should be banned at school.', 'А я считаю, что телефон в школе нужен. Вы согласны?'], ['Ish suhbati', 'You interview the learner for a project-manager position.', 'Расскажите немного о себе.']];
export function aiChat({ title, role, open }) {
  const S = A.S, lv = E.levelOf(A.G, S), weak = [...new Set(S.err.filter(e => e.n && N(e.n)?.t === 'g').map(e => N(e.n).ru))].slice(0, 4);
  const sys = ai.system({ role, level: lv, weak, open: bare(open) }), msgs = [], fixes = []; let L = null, busy = false, turns = 0, t0 = Date.now(), closed = false;
  const feed = h('div.feed', { 'aria-live': 'polite' }), inp = h('input.ta1', { type: 'text', lang: 'ru', autocomplete: 'off', placeholder: sp.canListen ? 'Yoki yozing' : 'Yozing' }), tok = h('span.tok');
  const mic = sp.canListen && h('button.mic', { type: 'button', 'aria-label': 'Gapirish', onclick: async () => { if (busy) return; if (L) return L.stop(); mic.classList.add('on'); L = sp.listen({ onText: x => inp.value = x }); const r = await L.result; L = null; mic.classList.remove('on'); if (closed) return; if (r.text) { inp.value = r.text; send(); } else if (r.error) toast(r.error); } }, icon('mic'));
  const root = h('div.player.lS.chat', h('header.ptop', h('button.ib', { type: 'button', 'aria-label': 'Yakunlash', onclick: () => finish() }, icon('x')), h('span.ptitle', title), tok), feed, h('div.pfoot', mic, h('form.inrow', { onsubmit: e => { e.preventDefault(); send(); } }, inp, h('button.btn', { type: 'submit' }, 'Yuborish')), h('button.lnk', { type: 'button', onclick: () => finish() }, 'Suhbatni yakunlash')));
  const partner = t => { const z = h('div.bubble.b', h('div.brow', h('button.ib', { type: 'button', 'aria-label': 'Tinglash', onclick: () => sp.say(t, { voice: S.set.voice, rate: S.set.rate }) }, icon('play')), ru(t))); feed.append(z); feed.scrollTop = 1e9; sp.say(t, { voice: S.set.voice, rate: S.set.rate }); msgs.push({ r: 'a', t: JSON.stringify({ r: t, c: [], b: null }) }); };
  async function send() {
    const t = inp.value.trim(); if (!t || busy) return; busy = true; inp.value = ''; const me = h('div.bubble.me', h('span.ru', { lang: 'ru' }, t)); feed.append(me); const wait = h('div.bubble.b.wait', '…'); feed.append(wait); feed.scrollTop = 1e9; msgs.push({ r: 'u', t });
    try {
      let ctx = msgs.slice(-9); while (ctx[0].r === 'a') ctx = ctx.slice(1);
      const j = await ai.chat(S.set, sys, ctx); wait.remove(); if (closed) return; turns++; S.tok.i += j.u[0]; S.tok.o += j.u[1]; tok.textContent = `${S.tok.i + S.tok.o} token`;
      j.c.forEach(c => { const id = ai.TAGS[c.t]; fixes.push({ ...c, id }); me.append(h('div.fix', h('s', String(c.w)), ' ', h('b', String(c.f)), h('small', String(c.u || '')))); logErr({ n: id && N(id) ? id : null, w: String(c.w), r: String(c.f), s: t, z: '', m: String(c.u || ''), src: 'ai' }); });
      if (j.b && norm(j.b) !== norm(t)) me.append(h('small.bet', 'Tabiiyroq: ', ru(j.b)));
      E.skill(S, 'speak', j.c.length ? .6 : 1); partner(j.r);
    } catch (e) { wait.remove(); msgs.pop(); inp.value = t; me.remove(); toast(e.message); }
    busy = false; A.save();
  }
  function finish() {
    if (closed) return; closed = true; L && L.stop(); sp.stop(); if (!turns) { root.remove(); document.body.classList.remove('lock'); return back(); }
    const weakIds = [...new Set(fixes.map(f => f.id).filter(i => i && A.S.t[i]))]; weakIds.forEach(i => E.weaken(S, i, A.day)); const xp = reward(Math.min(15, turns * 1.2)); A.save();
    root.classList.add('fin'); root.replaceChildren(h('div.pbody', h('div.end', h('h1', 'Suhbat tugadi'), h('p.tr', `${turns} ta javob, ${Math.max(1, Math.round((Date.now() - t0) / 6e4))} daqiqa, +${xp} XP`), fixes.length ? h('div.rows', h('b', 'Tuzatishlar'), fixes.map(f => h('p', h('span', h('s', String(f.w)), ' ', h('b', String(f.f)), h('small', String(f.u || '')))))) : h('p.big', 'Sezilarli xato topilmadi.'), weakIds.length > 0 && h('p', 'Bugungi takrorlarga qo\'shildi: ' + weakIds.map(i => N(i).uz).join(', ') + '.'), btn('Tayyor', () => { root.remove(); document.body.classList.remove('lock'); back(); }, '.main'))));
  }
  document.body.append(root); document.body.classList.add('lock'); partner(bare(open));
}
// ================= sahifalar =================
const V = {};
let view = 'home', arg = null;
export const go = (v, a = null) => { view = v; arg = a; render(); scrollTo(0, 0); };
const page = (title, ...k) => h('main.page', title && h('h1', title), ...k);
const TASK = { words: ["So'zlarni takrorlash", 'V'], new: ["Yangi so'zlar", 'V'], review: ['Mavzularni takrorlash', 'K'], speak: ['Ovoz chiqarib gapirish', 'S'], quiz: ['Nazorat testi', 'S'] };
function startTask(t) { if (t.k === 'words') wordsSession(); else if (t.k === 'new') newWords(t.n); else if (t.k === 'review') reviewSession(t.ids); else if (t.k === 'lesson') openNode(t.id); else if (t.k === 'speak') speakSession(); else quiz(); }
V.home = () => {
  const S = A.S, G = A.G;
  if (S.born == null) return welcome();
  const P = E.plan(G, S, A.day, A.P), cur = P.find(t => t.k === 'lesson'), xp = S.xp[A.day] || 0, goal = S.set.goal;
  const n = cur && N(cur.id), line = n ? G.nodes.filter(x => x.ln === n.ln).sort((a, b) => E.LV[a.lv] - E.LV[b.lv] || G.rank[a.id] - G.rank[b.id]) : [], i = line.indexOf(n);
  const done = xp >= goal;
  return h('main.page.home',
    n ? h('section.sign.l' + n.ln, h('div.track', h('span.st.prev', line[i - 1] ? line[i - 1].uz : ''), h('span.st.now', h('i'), ''), h('span.st.next', line[i + 1] ? line[i + 1].uz : 'Oxirgi bekat')), h('p.sl', bullet(n.ln), `${LINE[n.ln][0]} yo'nalishi, ${n.lv}`), h('h1', n.uz), h('p.sr.ru', { lang: 'ru' }, n.ru), h('button.btn.main', { type: 'button', onclick: () => openNode(n.id) }, 'Darsni boshlash')) : h('section.sign.lS', h('h1', E.frontier(G, S).length ? 'Bugun takrorlash kuni' : "Hamma bekatlar o'zlashtirilgan"), h('p.big', E.frontier(G, S).length ? "Takrorlar to'planib qoldi. Avval ularni yopamiz, keyin yangi bekat ochiladi." : 'Endi takrorlash va suhbat bilan darajani ushlab turing.')),
    h('section.route', h('h2', "Bugungi yo'nalish"), h('div.goal', { role: 'img', 'aria-label': `Bugun ${xp} XP, maqsad ${goal}` }, h('span.meter', h('i', { style: `width:${Math.min(100, xp / goal * 100)}%` })), h('b', `${xp} / ${goal} XP`)), done && h('p.tr', "Bugungi maqsad bajarildi. Istasangiz, davom eting."),
      h('ol.stops', P.map(t => { const m = t.k === 'lesson' ? [N(t.id).uz, N(t.id).ln] : TASK[t.k]; const sub = t.k === 'words' ? `${t.n} ta so'z` : t.k === 'new' ? `${t.n} ta, ${E.freshWords(S, A.P)[0] ? A.WI[E.freshWords(S, A.P)[0].id][1].uz.toLowerCase() : ''}` : t.k === 'review' ? t.ids.map(x => N(x).uz).join(', ') : t.k === 'lesson' ? `Yangi dars, ${LINE[N(t.id).ln][0].toLowerCase()}` : t.k === 'speak' ? "6 ta gap: avval takrorlab, keyin o'zingiz" : "10 savol, javoblar oxirida ko'rinadi"; return h('li.l' + m[1], h('button', { type: 'button', onclick: () => startTask(t) }, h('span.dot'), h('span.tt', h('b', m[0]), h('small', sub)), h('span.xp', `${t.xp} daq`))); }))),
    h('section.tips', h('button.row', { type: 'button', onclick: () => go('words') }, bullet('V'), h('span', h('b', `Lug'at: ${A.NW} ta so'z`), h('small', Object.keys(S.w).length < 60 ? "Bilganlaringizni belgilang, ularni qayta o'rganmaysiz" : `${count(Object.keys(S.w).filter(i => A.WI[i] && E.strong(S.w[i])))} tasini bilasiz`))), h('button.row', { type: 'button', onclick: () => go('talk') }, bullet('S'), h('span', h('b', 'Suhbat vaziyatlari'), h('small', "Kafe, telefon, muzokara, intervyu"))), S.err.length > 2 && h('button.row', { type: 'button', onclick: () => fixErrors() }, bullet('K'), h('span', h('b', 'Xatolar ustida ishlash'), h('small', `${S.err.length} ta yozuv`)))));
};
function welcome() {
  return h('main.page.hello', h('section.sign.lK', h('div.track', h('span.st.prev', "Toshkent"), h('span.st.now', h('i')), h('span.st.next', 'Москва')), h('h1', 'Bekat'), h('p.big', "Rus tili metro xaritasi: 109 ta bekat, 2300 dan ortiq so'z, A1 dan B2 gacha.")),
    h('section', h('h2', 'Qayerdan chiqasiz?'), h('p', "Daraja testi bilganlaringizni topadi, ularni qayta o'qimaysiz. 15–30 savol, 6 daqiqacha. Bilmasangiz, taxmin qilmay «Bilmayman»ni bosing."), btn('Daraja testini boshlash', () => diagnostic(1), '.main'), btn('Eng boshidan boshlayman', () => { A.S.born = A.day; A.save(); render(); })),
    h('section', h('h2', 'Qanday ishlaydi'), h('ol.how', h('li', "Har bekat — bitta mavzu. Poydevori o'zlashtirilmagan bekat yopiq turadi."), h('li', "O'zlashtirilgan mavzu 1, 3, 6, 15 kundan keyin yana so'raladi. Xato qilsangiz, tezroq qaytadi."), h('li', "Hamma dars, audio va tekshiruv oldindan tayyor. AI faqat erkin suhbatda ishlaydi."))));
}
const count = ids => ids.reduce((a, i) => a + A.WI[i][0].w.split(' / ').length, 0);   // fe'l juftligi ikki so'z
let mapMode = 'map', lineSel = null;
V.map = () => {
  const sheet = h('div.sheet', { hidden: true }), G = A.G, S = A.S, fr = E.pickLessons(G, S)[0];
  const show = id => { const n = N(id), t = E.status(G, S, id), T0 = S.t[id]; sheet.hidden = false; sheet.className = 'sheet l' + n.ln; sheet.replaceChildren(h('button.ib.cl', { type: 'button', 'aria-label': 'Yopish', onclick: () => sheet.hidden = true }, icon('x')), h('p.sl', bullet(n.ln), `${LINE[n.ln][0]}, ${n.lv}`), h('h2', n.uz), h('p.ru', { lang: 'ru' }, n.ru), t === 'known' ? h('p.tr', T0.d <= A.day ? 'Bugun takrorlash kerak' : `Keyingi takror: ${T0.d - A.day} kundan keyin`) : t === 'lock' ? h('div', h('p.tr', 'Avval shu bekatlar kerak:'), n.pre.filter(p => !S.t[p]).map(p => h('button.row', { type: 'button', onclick: () => { box.go && box.go(p, true); show(p); } }, bullet(N(p).ln), h('span', N(p).uz)))) : h('p.tr', "Ochiq: hozir boshlasa bo'ladi"),
    h('div.acts', t === 'open' && btn('Darsni boshlash', () => openNode(id), '.main'), t === 'known' && (exs(n).length ? btn('Takrorlash', () => reviewSession([id]), '.main') : btn('Yana bajarish', () => openNode(id), '.main')), n.t === 'g' && btn("Qoidani o'qish", () => go('rule', id)), t === 'lock' && btn('Baribir ochish', () => openNode(id)))); };
  const box = mapMode === 'map' ? metro(show, fr) : list(show);
  function list(show) { return h('div.lines', Object.keys(LINE).map(l => { const a = G.nodes.filter(n => n.ln === l).sort((a, b) => E.LV[a.lv] - E.LV[b.lv] || G.rank[a.id] - G.rank[b.id]); return h('details', { open: l === (lineSel || (fr && N(fr).ln)) }, h('summary', bullet(l), h('b', LINE[l][0]), h('span', `${a.filter(n => S.t[n.id]).length} / ${a.length}`)), h('ol.stops.l' + l, a.map(n => h('li.' + E.status(G, S, n.id), h('button', { type: 'button', onclick: () => show(n.id) }, h('span.dot'), h('span.tt', h('b', n.uz), h('small', n.ru)), h('span.xp', n.lv)))))); })); }
  return h('main.page.wide', h('div.mhead', h('h1', 'Xarita'), h('div.seg', ['map', 'list'].map(m => h('button' + (mapMode === m ? '.on' : ''), { type: 'button', onclick: () => { mapMode = m; render(); } }, m === 'map' ? 'Sxema' : "Ro'yxat"))), h('p.leg', h('span.k', "o'zlashtirilgan"), h('span.o', 'ochiq'), h('span.c', 'yopiq'))), box, sheet);
};
V.talk = () => {
  const S = A.S, G = A.G, sc = G.nodes.filter(n => n.t === 's' || n.t === 'm'), P = ai.PROV[S.set.prov];
  return page('Gapirish',
    h('section', h('h2', 'Erkin suhbat, AI bilan'), S.set.key ? [h('p.tr', "Mikrofonni bosib gapiring. Xatolaringiz xaritadagi mavzularga bog'lanadi va takrorlarga qo'shiladi."), h('div.grid', TOPICS.map(([t, role, open]) => h('button.tile', { type: 'button', onclick: () => aiChat({ title: t, role, open }) }, t)))] : h('div.setup', h('p', "Bu bo'lim uchun bitta bepul API kalit kerak. Qolgan hamma narsa kalitsiz ishlaydi."), btn('Kalitni ulash', () => go('set'), '.main'))),
    h('section', h('h2', 'Tayyor vaziyatlar'), h('p.tr', "Token sarflanmaydi: javobingizda kerakli ma'no bor-yo'qligi qoidalar bilan tekshiriladi."), h('ol.stops.lS', sc.map(n => h('li.' + E.status(G, S, n.id), h('button', { type: 'button', onclick: () => openNode(n.id) }, h('span.dot'), h('span.tt', h('b', n.uz), h('small', n.d)), h('span.xp', n.lv)))))),
    h('section', h('h2', 'Talaffuz'), h('p.tr', "O'tilgan mavzulardan gaplar: tinglaysiz, takrorlaysiz, tanilmagan so'zlar qizil bo'ladi."), btn('6 ta gapni aytish', () => Object.keys(S.t).length ? speakSession() : toast('Avval bitta darsni tugating.'))));
};
V.gym = () => drillView({ page, reward, go, run, back });
V.rule = () => {
  if (!arg) return page('Grammatika', E.LEVELS.map(L => h('section', h('h2', L), h('div.rlist', A.G.nodes.filter(n => n.t === 'g' && n.lv === L).map(n => h('button.row', { type: 'button', onclick: () => go('rule', n.id) }, bullet(n.ln), h('span', h('b', n.uz), h('small', n.ru))))))));
  const n = N(arg);
  return page(null, h('button.lnk', { type: 'button', onclick: () => go('rule') }, icon('back'), 'Hamma mavzular'), h('h1', n.uz), h('p.ru.big', { lang: 'ru' }, n.ru), n.d && h('p', rich(n.d)), n.tb && table(n.tb), n.u && h('div.uz', h('b', "O'zbekcha bilan solishtiring"), h('p', rich(n.u))),
    n.k.map(k => h('section', h('h2', k.n), h('p', rich(k.r)), [...k.e, ...k.q.map(q => ({ r: q.a + q.x + q.b, z: q.z, au: q.au }))].map(e => h('div.ex', audioBtn(e.au), h('div', ru(e.r), h('small', e.z)))))), h('div.acts', btn('Mashq qilish', () => A.S.t[n.id] ? reviewSession([n.id]) : openNode(n.id), '.main')));
};
V.words = () => {
  const S = A.S, all = Object.values(A.WI), ks = Object.keys(S.w).filter(i => A.WI[i]), kn = count(ks.filter(i => E.strong(S.w[i]))), lr = count(ks) - kn, left = Math.max(0, A.NW - kn - lr), pk = arg && A.P.find(p => p.id === arg);
  const row = w => h('div.ex', audioBtn(w.wa), h('div', ru(w.w), h('small', w.uz)), h('span.str', { title: "Keyingi takrorgacha oraliq" }, S.w[w.id] ? (E.strong(S.w[w.id]) ? 'bilaman' : `${Math.round(S.w[w.id].i)} kun`) : ''));
  if (pk) { const fr = pk.w.filter(w => !S.w[w.id]).length; return page(null, h('button.lnk', { type: 'button', onclick: () => go('words') }, icon('back'), "Hamma to'plamlar"), h('h1', pk.uz), h('p.tr', `${pk.ru}, ${pk.lv}. ${pk.w.length} ta yozuv, ${fr} tasi hali boshlanmagan.`), h('div.acts', fr > 0 && btn("Shu to'plamni o'rganish", () => { S.pack = pk.id; A.save(); newWords(S.set.nw || 15); }, '.main'), fr > 0 && btn('Bilganlarimni belgilash', () => sweep(pk))), h('div.wl', pk.w.map(row))); }
  const q = h('input.ta1', { type: 'search', placeholder: "So'z qidirish: ruscha yoki o'zbekcha", oninput: () => draw() }), out = h('div');
  const draw = () => {
    const u = q.value.trim().toLowerCase(), k = norm(q.value); out.replaceChildren();
    if (u) { const r = all.filter(([w]) => norm(w.w).includes(k || '\0') || w.uz.toLowerCase().includes(u)).slice(0, 60); add(out, r.length ? [h('div.wl', r.map(([w]) => row(w)))] : [h('p', 'Topilmadi.')]); return; }
    add(out, E.LEVELS.map(L => [h('h2', L), h('ol.stops.lV.pk', A.P.filter(p => p.lv === L).map(p => { const n = p.w.filter(w => S.w[w.id]).length, s = p.w.filter(w => E.strong(S.w[w.id])).length; return h('li.' + (n === p.w.length ? 'known' : 'open'), h('button', { type: 'button', onclick: () => go('words', p.id) }, h('span.dot'), h('span.tt', h('b', p.uz), h('small', p.ru)), h('span.xp', s ? `${s} / ${p.w.length}` : `${p.w.length}`))); }))]));
  };
  draw();
  return page("Lug'at", h('p.big', `${A.NW} ta so'z. Bilasiz: ${kn}, o'rganyapsiz: ${lr}, boshlanmagan: ${left}.`), h('span.meter.lV.two', h('i', { style: `width:${kn / A.NW * 100}%` }), h('i.lr', { style: `width:${lr / A.NW * 100}%` })),
    h('div.acts', left > 0 && btn('Bilganlarimni belgilash', () => sweep(), '.main'), left > 0 && btn(`Yangi ${S.set.nw || 15} ta so'z`, () => newWords(S.set.nw || 15))), h('p.tr', "Belgilash tez: 30 ta so'zdan bilmaganlaringizni bosasiz, qolganidan 4 tasini tekshiramiz."), q, out);
};
V.errs = () => { const S = A.S; return page('Xatolar daftari', S.err.length ? [h('div.acts', btn('Xatolar ustida ishlash', fixErrors, '.main')), h('div.elist', S.err.slice(0, 80).map(e => h('div.er', h('p', e.w ? h('s.ru', { lang: 'ru' }, e.w) : '', ' ', h('b.ru', { lang: 'ru' }, e.r)), e.s && h('small.ru', { lang: 'ru' }, e.s), e.m && h('small', rich(e.m)), e.n && N(e.n) && h('button.lnk', { type: 'button', onclick: () => N(e.n).t === 'g' ? go('rule', e.n) : openNode(e.n) }, N(e.n).uz))))] : h('p', "Hali xato yo'q. Mashqlardagi va suhbatdagi xatolar shu yerga yig'iladi.")); };
V.me = () => {
  const S = A.S, G = A.G, days = [...Array(14)].map((_, i) => A.day - 13 + i), mx = Math.max(S.set.goal, ...days.map(d => S.xp[d] || 0)); let streak = 0; for (let d = S.xp[A.day] ? A.day : A.day - 1; S.xp[d]; d--) streak++;
  return page('Natijam',
    h('p.big', `Daraja: ${E.levelOf(G, S)}. ${Object.keys(S.t).length} / ${G.nodes.length} bekat. Jami ${E.totalXp(S)} XP.`),
    h('section', h('h2', "Olti ko'nikma"), h('div.skills', Object.keys(SKILLS).map(k => { const s = S.sk[k]; return h('div.sk.l' + SKLINE[k], h('span', SKILLS[k]), h('span.meter', h('i', { style: `width:${s ? s.e * 100 : 0}%` })), h('b', s ? Math.round(s.e * 100) + '%' : '—'), h('small', s ? `${s.n} mashq` : "hali yo'q")); })), h('p.tr', "Foiz — oxirgi mashqlardagi aniqlik.")),
    h('section', h('h2', 'Oxirgi 14 kun'), h('div.bars', days.map(d => { const v = S.xp[d] || 0, dt = new Date((d + .5) * 864e5); return h('div', { title: `${dt.getUTCDate()}.${dt.getUTCMonth() + 1}: ${v} XP` }, h('i' + (v >= S.set.goal ? '.full' : ''), { style: `height:${v / mx * 100}%` }), h('small', dt.getUTCDate())); })), h('p.tr', streak > 1 ? `Ketma-ket ${streak} kun.` : 'XP taxminan daqiqaga teng.')),
    h('section.menu', [['errs', 'Xatolar daftari', `${S.err.length} ta yozuv`, 'K'], ['rule', 'Grammatika', "54 mavzu, qoidalar va misollar", 'G'], ['words', "Lug'at", `${A.NW} ta so'z, ${count(Object.keys(S.w).filter(i => A.WI[i] && E.strong(S.w[i])))} tasini bilasiz`, 'V'], ['set', 'Sozlamalar', 'AI kaliti, ovoz, zaxira nusxa', 'W']].map(([v, t, s, l]) => h('button.row', { type: 'button', onclick: () => go(v) }, bullet(l), h('span', h('b', t), h('small', s))))));
};
V.set = () => {
  const S = A.S, s = S.set, sv = () => A.save(), P = () => ai.PROV[s.prov], msg = h('p.tr', { role: 'status' });
  const key = h('input.ta1', { type: 'password', autocomplete: 'off', placeholder: 'API kalit', value: s.key }), mod = h('select', { 'aria-label': 'Model', onchange: () => { s.model = mod.value; sv(); } });
  const fill = l => mod.replaceChildren(...l.map(m => h('option', { value: m, selected: m === s.model }, m))); fill([s.model || P().def].filter(Boolean));
  const conn = async () => { s.key = key.value.trim(); sv(); if (!s.key) { msg.textContent = "Kalit o'chirildi."; return; } msg.textContent = 'Tekshirilmoqda…'; try { const l = await ai.models(s.prov, s.key); if (!l.includes(s.model)) s.model = l.includes(P().def) ? P().def : l.find(x => /flash-lite|mini|haiku/i.test(x)) || l[0]; sv(); fill(l); msg.textContent = 'Ulandi. Endi «Gapirish» bo\'limida suhbatni boshlang.'; } catch (e) { msg.textContent = e.message; } };
  const link = h('p.tr'), pr = h('select', { 'aria-label': 'Xizmat', onchange: () => { s.prov = pr.value; s.key = key.value = ''; s.model = P().def; fill([s.model].filter(Boolean)); sv(); info(); } }, Object.entries(ai.PROV).map(([k, v]) => h('option', { value: k, selected: k === s.prov }, v.name)));
  const info = () => link.replaceChildren(P().note + ' ', h('a', { href: P().url, target: '_blank', rel: 'noopener' }, 'Kalit olish sahifasi')); info();
  const tog = (k, t, d) => h('label.tog', h('input', { type: 'checkbox', checked: s[k] !== false, onchange: e => { s[k] = e.target.checked; sv(); } }), h('span', h('b', t), h('small', d)));
  const vs = sp.voices(), vsel = h('select', { 'aria-label': 'AI ovozi', onchange: () => { s.voice = vsel.value; sv(); sp.say('Здравствуйте! Рад вас слышать.', { voice: s.voice }); } }, vs.length ? vs.map(v => h('option', { value: v.name, selected: v.name === s.voice }, v.name)) : h('option', 'Ruscha ovoz topilmadi'));
  const file = h('input', { type: 'file', accept: '.json', hidden: true, onchange: async () => { try { const o = JSON.parse(await file.files[0].text()); if (o.v !== 1 || !o.t || !o.xp) throw 0; const k = A.S.set.key; A.S = { ...E.fresh(), ...o, set: { ...E.fresh().set, ...o.set, key: k } }; A.save(); toast('Natijalar tiklandi.'); go('home'); } catch { toast('Bu fayl Bekat zaxirasi emas.'); } } });
  const arm = b => { if (b.dataset.a) { localStorage.removeItem(KEY); A.S = E.fresh(); go('home'); } else { b.dataset.a = 1; b.textContent = "Hamma natija o'chadi. Tasdiqlash uchun yana bosing"; } };
  return page('Sozlamalar',
    h('section', h('h2', 'AI suhbat'), h('p.tr', 'Faqat «Erkin suhbat» uchun. Kalit shu brauzerda saqlanadi, GitHub\'ga chiqmaydi va zaxira fayliga yozilmaydi.'), h('div.form', pr, key, btn('Ulash', conn, '.main'), mod), link, msg, h('p.tr', `Shu paytgacha sarflangan: ${S.tok.i} kirish, ${S.tok.o} chiqish tokeni.`)),
    h('section', h('h2', 'Ovoz'), h('div.form', h('label', 'AI suhbatdosh ovozi', vsel)), h('p.tr', sp.canListen ? "Nutqni tanish brauzerning o'z xizmati orqali ishlaydi: Chrome'da ovoz Google'ga, Safari'da Apple'ga yuboriladi." : "Bu brauzer nutqni tanimaydi. Chrome yoki Safari'da oching.")),
    h('section', h('h2', "Ko'rinish va mashq"), tog('stress', "Urg'u belgilari", "Ruscha so'zlarda urg'uli unlini ko'rsatish"), h('div.form', h('label', "Kunlik yangi so'z", h('select', { onchange: e => { s.nw = +e.target.value; sv(); } }, [0, 5, 10, 15, 20, 30].map(g => h('option', { value: g, selected: g === s.nw }, g ? `${g} ta` : "Yangi so'z kerak emas"))))), tog('auto', "To'g'ri javobdan keyin audio", "Gapni avtomatik eshittirish"), h('div.form', h('label', 'Kunlik maqsad', h('select', { onchange: e => { s.goal = +e.target.value; sv(); } }, [15, 30, 45, 60].map(g => h('option', { value: g, selected: g === s.goal }, `${g} XP (taxminan ${g} daqiqa)`)))))),
    h('section', h('h2', 'Natijalar'), h('p.tr', "Natijalar shu qurilmada saqlanadi. Boshqa qurilmaga o'tkazish uchun zaxira faylidan foydalaning."), h('div.acts', btn('Zaxira nusxa olish', () => { const o = { ...S, set: { ...s, key: '' } }, a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(o)], { type: 'application/json' })), download: 'bekat-zaxira.json' }); a.click(); }), btn('Zaxiradan tiklash', () => file.click()), file, btn('Daraja testini qayta topshirish', () => diagnostic())), h('button.lnk.dan', { type: 'button', onclick: e => arm(e.currentTarget) }, "Hammasini o'chirish")),
    h('section', h('h2', 'Manbalar'), h('p.tr', "Urg'u va so'z shakllari: OpenRussian.org (CC BY-SA 4.0), OpenCorpora/pymorphy3. Ovoz: Piper «dmitri» (CC0). Shriftlar: Golos Text, Jost (OFL). Darslar va mashqlar Claude yordamida yozilgan; shubhali joyni o'qituvchidan so'rang.")));
};
const NAV = [['home', 'Bugun'], ['map', 'Xarita'], ['talk', 'Gapirish'], ['gym', 'Mashq'], ['me', 'Natijam']];
const SUB = { rule: 'me', words: 'me', errs: 'me', set: 'me' };
function render() {
  sp.stop(); const cur = SUB[view] || view;
  app.replaceChildren(h('nav.nav', { 'aria-label': 'Asosiy' }, h('span.logo', h('i'), 'Bekat'), NAV.map(([v, t]) => h('button' + (cur === v ? '.on' : ''), { type: 'button', 'aria-current': cur === v ? 'page' : null, onclick: () => go(v) }, h('i'), t))), V[view]());
}
async function boot() {
  try { [A.C, A.M, A.D, A.P] = await Promise.all(['content', 'morph', 'drill', 'words'].map(f => fetch(`data/${f}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }))); }
  catch { app.replaceChildren(h('main.page', h('h1', 'Darslar yuklanmadi'), h('p', 'Internetni tekshirib, sahifani yangilang.'), btn('Yangilash', () => location.reload(), '.main'))); return; }
  A.G = E.graph(A.C.nodes, A.C.order);
  A.WI = {}; A.WU = new Map(); [...A.G.nodes.filter(n => n.t === 'v'), ...A.P].forEach(p => p.w.forEach(w => { A.WI[w.id] = [w, p]; bare(w.w).split(' / ').forEach(x => A.WU.has(x) || A.WU.set(x, w.uz)); })); A.NW = A.WU.size; A.S = load(); A.day = E.dayNo(); A.dev = { E, go, openNode }; render();
  if ('speechSynthesis' in window) speechSynthesis.getVoices();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && E.dayNo() !== A.day && !document.querySelector('.player')) back(); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
}
window.bekat = A; boot();
