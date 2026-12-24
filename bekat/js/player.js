// Mashg'ulot pleyeri: qadamlar navbati, javob paneli, natija ekrani.
import { h, add, ru, rich, icon, audioBtn, shuffle, sample, bullet, A, LINE, st } from './ui.js';
import { T, answerLine } from './steps.js';
import { bare } from './check.js';
import * as E from './engine.js';
import * as sp from './speech.js';

const SK = { choice: 'gram', type: 'gram', order: 'gram', trans: 'write', dict: 'listen', speak: 'speak', mean: 'vocab', quest: 'read' };
export function logErr(e) { const S = A.S; S.err = S.err.filter(x => !(x.r === e.r && x.w === e.w)); S.err.unshift({ d: A.day, ...e }); S.err.length = Math.min(S.err.length, 200); }

// steps: massiv yoki navbat; onEnd({score, right, total, mins}) => natija ekranining bolalari
export function run({ title, ln = 'K', steps, quiet = false, keep = false, onStep, onEnd, exit }) {
  sp.stop();
  const Q = [...steps], root = h('div.player.l' + ln), body = h('div.pbody', { tabindex: '-1' }), bar = h('div.pbar', { role: 'progressbar', 'aria-label': 'Jarayon' }), foot = h('div.pfoot');
  let at = 0, right = 0, total = 0, t0 = Date.now(), closed = false; const res = [];
  const close = () => { closed = true; sp.stop(); removeEventListener('keydown', key); root.remove(); document.body.classList.remove('lock'); exit && exit(); };
  add(root, [h('header.ptop', h('button.ib', { type: 'button', 'aria-label': 'Yopish', onclick: () => { if (!keep && at > 1 && at < Q.length && !root.dataset.ask) { root.dataset.ask = 1; foot.replaceChildren(h('div.fb.ask', h('p', "Chiqsangiz, bu mashg'ulot natijasi saqlanmaydi."), h('button.btn.main', { type: 'button', onclick: () => { delete root.dataset.ask; foot.replaceChildren(); } }, 'Davom etish'), h('button.lnk', { type: 'button', onclick: close }, 'Chiqish'))); } else close(); } }, icon('x')), bar, h('span.ptitle', title)), body, foot]);
  document.body.append(root); document.body.classList.add('lock');
  const drawBar = () => { bar.replaceChildren(h('i', { style: `width:${Q.length > 1 ? at / Q.length * 100 : 0}%` }), h('b', { style: `left:${at / Q.length * 100}%` })); bar.setAttribute('aria-valuenow', Math.round(at / Q.length * 100)); };
  function next() {
    if (closed) return; sp.stop(); foot.replaceChildren(); drawBar();
    if (at >= Q.length) return end();
    const x = A.cur = Q[at++]; let fin = false; const t1 = Date.now();
    const el = T[x.t](x, r => {
      if (fin || closed) return; fin = true;
      if (r.info) { x.after && x.after(r, Q, at); A.save(); return next(); }
      const ok = r.score >= .8; r.ms = Date.now() - t1;
      if (!x.again) { total++; right += r.score; res.push({ x, r }); E.skill(A.S, x.sk || SK[x.t], r.score); }
      if (r.score < .8 && !r.skip && x.q && x.t !== 'speak' && x.t !== 'quest') { const q = x.q; logErr({ n: x.id, w: r.given || '', r: bare(q.x), s: bare(q.a + q.x + q.b), z: q.z, m: r.msg || q.y || '', src: x.t }); }
      onStep && onStep(x, r, Q, at);
      A.save();
      if (quiet) return setTimeout(next, x.t === 'choice' || x.t === 'mean' || x.t === 'quest' ? 260 : 60);
      const more = [];
      if (x.q && (r.score < 1 || r.diff)) more.push(answerLine(x.q, r.diff));
      if (x.w && r.noans && !ok) more.push(h('div.ex', audioBtn(x.w.au), h('div', ru(x.w.a + x.w.x + x.w.b), h('small', x.w.z))));
      const why = [r.msg, x.q?.y].filter(Boolean);
      const b = h('button.btn.main', { type: 'button', onclick: next }, 'Davom etish');
      foot.replaceChildren(h('div.fb.' + (ok ? 'ok' : r.score > 0 ? 'half' : 'no'), { role: 'status' }, h('div.fbt', h('strong', r.score === 1 ? pick(OK) : ok ? "To'g'ri" : r.score > 0 ? 'Deyarli' : r.skip ? "Mayli, o'rganamiz" : "Noto'g'ri"), r.score === 1 && x.q && x.t !== 'speak' && audioBtn(x.q.au)), why.map(w => h('p', rich(w))), more, b));
      if (r.score === 1 && x.q && x.t !== 'dict' && x.t !== 'speak' && A.S.set.auto !== false) sp.play(x.q.au).catch(() => { });
      setTimeout(() => b.focus({ preventScroll: true }), 30);
    });
    body.replaceChildren(x.id && x.show ? h('p.from', bullet(A.G.N[x.id].ln), A.G.N[x.id].uz) : '', el); body.scrollTop = 0;
  }
  function end() {
    drawBar(); const score = total ? right / total : 1, mins = Math.max(1, Math.round((Date.now() - t0) / 6e4));
    const kids = onEnd({ score, right, total, mins, res, close }); A.save();
    root.classList.add('fin'); foot.replaceChildren(); body.replaceChildren(h('div.end', kids, h('button.btn.main', { type: 'button', onclick: close }, 'Tayyor'))); setTimeout(() => body.querySelector('.main').focus({ preventScroll: true }), 30);
  }
  const key = e => {
    if (e.metaKey || e.ctrlKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const b = body.querySelector(`.op[data-k="${e.key}"]:not(:disabled)`); if (b) { e.preventDefault(); b.click(); }
    if (e.key === ' ' && !/BUTTON/.test(e.target.tagName)) { const a = body.querySelector('.au .ib'); if (a) { e.preventDefault(); a.click(); } }
    if (e.key === 'Enter' && e.target === document.body) { const m = root.querySelector('.fb .main') || body.querySelector('.main:not(:disabled)'); if (m) m.click(); }
  };
  addEventListener('keydown', key); next(); return { close };
}
const OK = ["To'g'ri!", 'Zo\'r!', 'Aniq!', 'Молодец!', 'Отлично!'], pick = a => a[Math.random() * a.length | 0];
const len = q => bare(q.a + q.x + q.b).split(' ').length;
const vq = w => ({ ...w, hz: w.uz });
const typable = q => q.m && q.m.h;
export const exs = n => n.t === 'g' ? n.k.flatMap(k => k.q) : n.t === 'v' ? n.w : [];

// ---------- dars ----------
export function lessonSteps(n) {
  const id = n.id, out = [];
  if (n.t === 'g') {
    n.k.forEach((k, i) => {
      out.push({ t: 'rule', n, k, first: i === 0 });
      const q = shuffle(k.q);
      q.forEach((x, j) => out.push({ t: j >= 2 && typable(x) ? 'type' : 'choice', q: x, id }));
    });
    const all = shuffle(n.k.flatMap(k => k.q)), ex = shuffle(n.k.flatMap(k => k.e.map(e => ({ a: '', x: e.r, b: '', z: e.z, au: e.au }))));
    const o = all.find(q => len(q) >= 4 && len(q) <= 8); if (o) out.push({ t: 'order', q: o, id });
    out.push({ t: 'speak', q: all[1], id });
    const d = all.find(q => q !== o && len(q) <= 7) || all[0]; out.push({ t: 'dict', q: d, id });
    const tr = all.find(q => q !== o && q !== d && len(q) <= 7); if (tr) out.push({ t: 'trans', q: tr, id });
    out.push({ t: 'speak', q: ex[0], id });
  } else if (n.t === 'v') {
    for (let i = 0; i < n.w.length; i += 4) {
      const g = n.w.slice(i, i + 4); g.forEach(w => out.push({ t: 'card', w })); shuffle(g).forEach((w, j) => out.push({ t: 'mean', w, pool: n.w, id, rev: j % 2 === 1 }));
    }
    const W = shuffle(n.w); W.slice(0, 4).forEach(w => out.push({ t: 'type', q: vq(w), id, sk: 'vocab' }));
    W.slice(4, 6).forEach(w => out.push({ t: 'dict', q: w, id })); W.slice(6, 9).forEach(w => out.push({ t: 'speak', q: w, id })); W.slice(9, 11).forEach(w => out.push({ t: 'mean', w, pool: n.w, id, aud: true, sk: 'listen' }));
  }
  return out;
}
// Xato qilingan mashq ikki qadamdan keyin boshqa ko'rinishda qaytadi
export const requeue = (x, r, Q, at) => {
  if (r.score >= .8 || x.again || !(x.q || x.w) || x.t === 'speak' || x.t === 'quest') return;
  const y = x.t === 'mean' ? { ...x, again: 1, rev: !x.rev, aud: false } : x.t === 'type' ? { ...x, again: 1 } : x.q.o ? { ...x, t: typable(x.q) && x.t === 'choice' ? 'type' : 'choice', again: 1 } : { ...x, t: 'dict', again: 1 };
  Q.splice(Math.min(Q.length, at + 2), 0, y);
};
export function reviewSteps(ids, per = 4) {
  const out = [];
  ids.forEach(id => {
    const n = A.G.N[id], seen = A.S.seen;
    const q = shuffle(exs(n)).sort((a, b) => (seen[a.au] || 0) - (seen[b.au] || 0)).slice(0, per);
    q.forEach((x, j) => {
      seen[x.au] = A.day;
      if (n.t === 'v') return out.push(j === 3 ? { t: 'speak', q: x, id, show: 1 } : { t: 'type', q: vq(x), id, show: 1, sk: 'vocab' });
      out.push(j === 2 ? { t: Math.random() < .5 && len(x) <= 8 ? 'dict' : 'speak', q: x, id, show: 1 } : { t: typable(x) ? 'type' : j === 3 && len(x) >= 4 && len(x) <= 8 ? 'order' : 'choice', q: x, id, show: 1 });
    });
  });
  return out;
}
// Yangi so'zlar: beshtadan tanishtiriladi, darrov so'raladi, oxirida gap ichida ishlatiladi
export function newWordSteps(list) {
  const out = [], P = w => A.WI[w.id][1].w;
  for (let i = 0; i < list.length; i += 5) {
    const g = list.slice(i, i + 5); g.forEach(w => out.push({ t: 'card', w }));
    shuffle(g).forEach((w, j) => out.push({ t: 'mean', w, wid: w.id, pool: P(w), rev: j % 2 === 1, add: 1 }));
  }
  const W = shuffle(list); W.slice(0, 4).forEach(w => out.push({ t: 'type', q: vq(w), wid: w.id, sk: 'vocab' })); W.slice(4, 6).forEach(w => out.push({ t: 'dict', q: w, wid: w.id })); W.slice(6, 9).forEach(w => out.push({ t: 'speak', q: w, wid: w.id }));
  return out;
}
export const byTopic = res => { const m = {}; res.forEach(({ x, r }) => { if (x.id) (m[x.id] = m[x.id] || []).push(r.score); }); return Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length])); };
export function wordSteps(cards) {
  return cards.filter(c => A.WI[c]).map(c => {
    const [w, n] = A.WI[c], i = A.S.w[c].i, base = { w, wid: c, pool: n.w };
    if (i < 3) return { t: 'mean', ...base, rev: Math.random() < .4 };
    if (i < 8) return Math.random() < .35 ? { t: 'mean', ...base, aud: true, sk: 'listen' } : { t: 'mean', ...base, rev: true };
    return { t: 'type', wid: c, sk: 'vocab', q: vq(w) };
  });
}
