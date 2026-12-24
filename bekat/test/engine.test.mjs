// node test/engine.test.mjs  — dvigatel va tekshirgich sinovi
import fs from 'fs'; import assert from 'assert'; import * as E from '../js/engine.js'; import { diagnose, align, meets } from '../js/check.js';
const rd = f => JSON.parse(fs.readFileSync(new URL(`../data/${f}.json`, import.meta.url))), C = rd('content'), M = rd('morph'), P = rd('words'), G = E.graph(C.nodes, C.order);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// 1) diagnostika: haqiqiy darajani topadimi
for (const [name, know] of Object.entries({ "noldan": () => false, 'A1 bilan': n => n.lv === 'A1', 'A2 bilan': n => E.LV[n.lv] <= 1, 'B1 bilan': n => E.LV[n.lv] <= 2, 'hammasi': () => true })) {
  let q = 0, hit = 0, miss = 0, extra = 0; const R = 40;
  for (let k = 0; k < R; k++) {
    const D = E.diagStart(G); let id; while ((id = E.diagNext(G, D))) { const t = know(G.N[id]); E.diagAnswer(G, D, id, t ? rnd() < .93 : rnd() < .12); }
    q += D.n; const r = E.diagResult(G, D); D.ids.forEach(i => { const t = know(G.N[i]), g = r.has(i); if (t && g) hit++; else if (t) miss++; else if (g) extra++; });
  }
  console.log(`diagnostika ${name}: ${(q / R).toFixed(1)} savol, topildi ${(hit / R).toFixed(1)}, o'tkazib yuborildi ${(miss / R).toFixed(1)}, ortiqcha ${(extra / R).toFixed(1)}`);
}
// 2) 260 kunlik o'quvchi: kuniga ~30 XP
const S = E.fresh(); S.born = 0; let maxDue = 0, maxW = 0, wday = 0; const mile = {};
for (let d = 0; d < 260; d++) {
  let xp = 0;
  for (const t of E.plan(G, S, d, P)) {
    if (xp >= 45) break; xp += t.xp; E.addXp(S, d, t.xp);
    if (t.k === 'words') E.dueCards(S, d).slice(0, 60).forEach(c => E.card(S, c, rnd() < .88 ? 1 : 0, d));
    if (t.k === 'new') E.freshWords(S, P).slice(0, t.n).forEach(w => E.addWord(S, w.id, d));
    if (t.k === 'review') t.ids.forEach(i => E.review(G, S, i, rnd() < .88 ? 1 : .3, d));
    if (t.k === 'lesson' && rnd() < .88) { E.learn(S, t.id, d); E.credit(G, S, t.id, d); S.lastLines = [...(S.lastLines || []), G.N[t.id].ln].slice(-6); (G.N[t.id].w || []).forEach(w => S.w[w.id] = { i: 1, l: d, d: d + 1 }); }
    if (t.k === 'quiz') S.qz = E.totalXp(S);
  }
  maxW = Math.max(maxW, E.dueCards(S, d).length); if (!wday && !E.freshWords(S, P).length) wday = d;
  maxDue = Math.max(maxDue, E.dueTopics(G, S, d).length); const k = Object.keys(S.t).length; for (const m of [30, 60, 109]) if (k >= m && !mile[m]) mile[m] = d;
}
console.log('260 kun:', Object.keys(S.t).length, 'bekat; kunlar', mile, "; eng ko'p to'plangan takror", maxDue);
console.log('so\'zlar:', Object.keys(S.w).length, 'ta karta;', wday, "-kuni hammasi boshlandi; eng ko'p kutayotgan so'z", maxW, '; mustahkam', Object.values(S.w).filter(E.strong).length);
assert(wday && maxW < 200); const ids = P.flatMap(p => p.w.map(w => w.id)); assert.equal(new Set(ids).size, ids.length); for (const p of P) assert(new Set(p.w.map(w => w.uz)).size >= 4);
assert.equal(Object.keys(S.t).length, 109, 'hamma bekatga yetib borish kerak'); assert(maxDue < 20);
for (const n of C.nodes) assert(E.status(G, S, n.id) === 'known');
// 3) tashxis
const q = id => i => G.N[id].k.flatMap(k => k.q)[i], t = (Q, g) => { const r = diagnose(M, Q, g); console.log(' ', g, '→', r.ok, r.msg); return r; };
assert.equal(t(q('g.dat')(0), 'директору').ok, 1); assert(/qaratqich/.test(t(q('g.dat')(0), 'директора').msg)); assert(t(q('g.dat')(0), 'диркетору').ok < 1); assert(t(q('g.dat')(0), 'диретору').typo);
assert(/НСВ/.test(t(q('g.asp')(4), 'делал').msg)); assert(t(q('g.past')(0), 'работал').ok === 0); t(q('g.adjf')(4), 'частная'); t(q('g.pres1')(4), 'живу');
assert.equal(align('У меня́ пять вопро́сов.', 'у меня 5 вопросов').score, 1); assert.equal(align('Кто́-то звони́л.', 'кто то звонил').score, 1); assert(align('Я иду домой', 'я еду домой').score < .7);
assert(meets('с |без', 'чай без сахара')); assert(!meets('я', 'меня зовут')); assert(meets('извин|прост', 'Извините')); assert(!meets('да', 'когда'));
// 4) namuna javoblar o'z qoidalaridan o'tishi shart
for (const n of C.nodes) { (n.c || []).forEach(([a, r]) => assert(meets(r, n.m), `${n.id}: ${a}`)); if (n.c) assert(n.m.split(/\s+/).length >= n.n, n.id + ' uzunlik'); (n.st || []).filter(s => s.k).forEach(s => s.k.forEach(([a, r]) => assert(meets(r, s.m), `${n.id}: ${a} — ${s.m}`))); }
console.log("hammasi o'tdi");
