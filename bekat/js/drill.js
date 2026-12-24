// Trenajyor: so'z shakllari jadvalidan cheksiz mashq. AI yo'q, tayyor savollar ham yo'q: har savol qoida bilan yasaladi.
import { A, h, ru, st, icon, shuffle, sample, bullet, keyboard, toast } from './ui.js';
import { bare, norm } from './check.js';
const C = ['nom', 'gen', 'dat', 'acc', 'ins', 'loc'], CU = ['bosh kelishik', 'qaratqich', "jo'nalish", 'tushum', 'vosita', "o'rin-payt"], CR = ['именительный', 'родительный', 'дательный', 'винительный', 'творительный', 'предложный'];
const Q = ['', 'без', 'благодаря', 'вижу', 'доволен', 'о'], QU = ['', '-siz', 'tufayli', "-ni ko'ryapman", '-dan mamnun', 'haqida'];
const PR = ['я', 'ты', 'он', 'мы', 'вы', 'они'], GN = { m: 'он', f: 'она', n: 'оно', pl: 'они' };
const r = a => a[Math.random() * a.length | 0];
const o = w => /^[аэиоу]/i.test(bare(w)) ? 'об' : 'о';
const uniq = (right, pool) => { const s = new Map([[norm(right), right]]); for (const p of shuffle(pool)) if (p && s.size < 4 && !s.has(norm(p))) s.set(norm(p), p); return shuffle([...s.values()]); };
const row = (h1, f) => f.map((x, i) => [h1[i], x]);
const NUMS = [[1, 'один', 0], [2, 'два', 1], [3, 'три', 1], [4, 'четыре', 1], [5, 'пять', 2], [7, 'семь', 2], [10, 'десять', 2], [11, 'одиннадцать', 2], [12, 'двенадцать', 2], [21, 'двадцать один', 0], [22, 'двадцать два', 1], [25, 'двадцать пять', 2], [34, 'тридцать четыре', 1], [101, 'сто один', 0]];
export const KINDS = {
  noun: ['Ot kelishiklari', 'без ошибки, благодаря семье', 'K', () => { const n = r(A.D.n), pl = n.p && Math.random() < .35, f = pl ? n.p : n.s, c = 1 + (Math.random() * 5 | 0); return { l: c === 5 ? o(f[c]) : Q[c], base: `${st(n.w)}${pl ? " (ko'plik)" : ''}`, z: `${n.z} ${QU[c]}`, a: f[c], o: uniq(f[c], [...f, ...(n.p || []), ...n.s]), t: row(CR, f), i: c, w: `${CR[c]} (${CU[c]})` }; }],
  adj: ['Sifat + ot', 'с новой программой', 'K', () => { const n = r(A.D.n), a = r(A.D.a), c = 1 + (Math.random() * 5 | 0), g = n.g, f = [...a[g]]; if (g === 'm') f[3] = n.an ? a.m[1] : a.m[0]; const F = f.map((x, i) => `${x} ${n.s[i]}`); return { l: c === 5 ? o(f[c]) : Q[c], base: `${st(a.w)} + ${st(n.w)}`, z: `${a.z} ${n.z} ${QU[c]}`, a: F[c], o: uniq(F[c], [...F, `${f[(c + 1) % 6]} ${n.s[c]}`, `${f[c]} ${n.s[(c + 1) % 6]}`]), t: row(CR, F), i: c, w: `${CR[c]} (${CU[c]})` }; }],
  verb: ["Fe'l tuslanishi", 'я пишу, они говорят', 'F', () => { const v = r(A.D.v), i = Math.random() * 6 | 0; return { l: PR[i], base: st(v.w), z: `${v.z}, ${v.a === 'НСВ' ? 'hozirgi' : 'kelasi'} zamon`, a: v.f[i], o: uniq(v.f[i], v.f), t: row(PR, v.f), i, w: `«${PR[i]}» shakli` }; }],
  past: ["O'tgan zamon", 'она пришла, мы ждали', 'F', () => { const v = r(A.D.v), i = Math.random() * 4 | 0, g = ['m', 'f', 'n', 'pl'][i]; return { l: GN[g], base: st(v.w), z: `${v.z}, o'tgan zamon`, a: v.t[i], o: uniq(v.t[i], [...v.t, v.f[2]]), t: row(Object.values(GN), v.t), i, w: `«${GN[g]}» shakli` }; }],
  num: ['Son + ot', 'два урока, пять школ', 'K', () => { let n; do n = r(A.D.n); while (!n.p); const [d, w, k] = r(NUMS), g = n.g, f = [n.s[0], n.s[1], n.p[1]]; if (k === 0 && g !== 'm') return KINDS.num[3](); if (k === 1 && g === 'f') { return mk(w.replace(/два$/, 'две')); } return mk(w); function mk(x) { return { l: `${d} (${x})`, base: st(n.w), z: n.z, a: f[k], o: uniq(f[k], [...f, n.p[0], n.s[2]]), t: [['1, 21, 101', f[0]], ['2, 3, 4, 22', f[1]], ['5–20, 25', f[2]]], i: k, w: ['1 → birlik', '2–4 → родительный birlik', "5+ → родительный ko'plik"][k] }; } }],
};
export function drillView({ page, reward, go }) {
  const S = A.S, box = h('div');
  const start = (k, typed) => {
    const [name, , ln, gen] = KINDS[k]; let i = 0, ok = 0, t0 = Date.now(), last = ''; const N = 15, miss = [];
    const root = h('div.player.l' + ln), body = h('div.pbody'), foot = h('div.pfoot'), bar = h('div.pbar'); const close = () => { removeEventListener('keydown', key); root.remove(); document.body.classList.remove('lock'); go('gym'); };
    root.append(h('header.ptop', h('button.ib', { type: 'button', 'aria-label': 'Yopish', onclick: close }, icon('x')), bar, h('span.ptitle', name)), body, foot); document.body.append(root); document.body.classList.add('lock');
    const next = () => {
      foot.replaceChildren(); bar.replaceChildren(h('i', { style: `width:${i / N * 100}%` }), h('b', { style: `left:${i / N * 100}%` })); if (i >= N) return end(); i++;
      let q; do q = gen(); while (q.base + q.i === last || q.o.length < 3); last = q.base + q.i;
      const slot = h('span.slot', '\u00a0'); let done = false;
      const judge = (g, b) => {
        if (done) return; done = true; const good = norm(g) === norm(q.a); if (good) ok++; else miss.push(q); slot.textContent = st(q.a); slot.classList.add('in', good ? 'ok' : 'no'); if (b) { b.classList.add(good ? 'ok' : 'no'); b.parentNode.querySelectorAll('button').forEach(x => { x.disabled = true; if (norm(x.dataset.v) === norm(q.a)) x.classList.add('ok'); }); }
        if (good) return setTimeout(next, 420);
        foot.replaceChildren(h('div.fb.no', { role: 'status' }, h('strong', q.w), h('div.par6', q.t.map(([a, f], j) => h('p' + (j === q.i ? '.on' : ''), h('small', a), ru(f)))), h('button.btn.main', { type: 'button', onclick: next }, 'Davom etish'))); foot.querySelector('.main').focus({ preventScroll: true });
      };
      if (typed) { const inp = h('input.slot.ti', { type: 'text', lang: 'ru', autocapitalize: 'off', autocomplete: 'off', spellcheck: false, 'aria-label': 'Javob', style: `width:${bare(q.a).length + 4}ch` }); body.replaceChildren(h('form.dq', { onsubmit: e => { e.preventDefault(); if (!inp.value.trim()) return; inp.replaceWith(slot); e.target.querySelector('.main').remove(); judge(inp.value); } }, h('p.wbig', h('span.ru', { lang: 'ru' }, q.base)), h('p.tr', q.z), h('p.sent.ru', { lang: 'ru' }, q.l + ' ', inp), h('button.btn.main', { type: 'submit' }, 'Tekshirish'), keyboard(inp))); setTimeout(() => inp.focus({ preventScroll: true }), 40); }
      else body.replaceChildren(h('div.dq', h('p.wbig', h('span.ru', { lang: 'ru' }, q.base)), h('p.tr', q.z), h('p.sent.ru', { lang: 'ru' }, q.l + ' ', slot), h('div.ops', q.o.map((x, j) => h('button.op', { type: 'button', 'data-k': j + 1, 'data-v': x, onclick: e => judge(x, e.currentTarget) }, h('kbd', j + 1), ru(bare(x)))))));
    };
    const end = () => { const sec = Math.round((Date.now() - t0) / 1e3), b = (S.gym = S.gym || {}), kk = k + (typed ? 't' : ''), xp = reward(ok / 4 + 1); const best = !b[kk] || ok > b[kk][0] || (ok === b[kk][0] && sec < b[kk][1]); if (best) b[kk] = [ok, sec]; A.save(); body.replaceChildren(h('div.end', h('h1', `${ok} / ${N}`), h('p.big', `${sec} soniya${best ? ', eng yaxshi natijangiz' : ''}`), h('p.tr', `+${xp} XP`), miss.length > 0 && h('div.rows', miss.slice(0, 6).map(q => h('p', h('span', h('span.ru', q.l + ' '), h('b.ru', st(q.a)), h('small', q.w))))), h('button.btn.main', { type: 'button', onclick: () => { close(); start(k, typed); } }, 'Yana 15 ta'), h('button.lnk', { type: 'button', onclick: close }, 'Tugatish'))); };
    const key = e => { const b = /INPUT/.test(e.target.tagName) ? null : body.querySelector(`.op[data-k="${e.key}"]:not(:disabled)`); if (b) b.click(); }; addEventListener('keydown', key); next();
  };
  const g = S.gym || {};
  return page('Trenajyor', h('p', `Cheksiz mashq: ${A.D.n.length} ot, ${A.D.v.length} fe'l va ${A.D.a.length} sifatdan har safar yangi savol. 15 tasi 1–2 daqiqa.`),
    h('div.gym', Object.entries(KINDS).map(([k, [n, ex, ln]]) => h('section.gy.l' + ln, h('h2', bullet(ln), n), h('p.ru', { lang: 'ru' }, ex), g[k] && h('small', `Rekord: ${g[k][0]}/15, ${g[k][1]} s`), h('div.acts', h('button.btn', { type: 'button', onclick: () => start(k, false) }, 'Tanlash'), h('button.btn', { type: 'button', onclick: () => start(k, true) }, 'Yozish'))))));
}
