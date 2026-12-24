// Mashq turlari. Har biri: (step, done) => element.  done({score, note}) natijani qaytaradi.
import { h, add, ru, rich, st, icon, audioBtn, shuffle, sample, keyboard, toast, A } from './ui.js';
import { bare, norm, diagnose, align, lev } from './check.js';
import * as sp from './speech.js';
const full = q => q.a + q.x + q.b;
const cap = (x, q) => q.a.trim() ? x : x[0].toUpperCase() + x.slice(1);
const btn = (t, f, c = '') => h('button.btn' + c, { type: 'button', onclick: f }, t);
const hint = q => q.hz ? h('p.hint', "So'z: ", h('b', q.hz)) : q.m?.h ? h('p.hint', 'Asosiy shakli: ', ru(q.m.h)) : null;
const ask = t => h('p.ask', t);
const sentence = (q, slot) => h('p.sent.ru', { lang: 'ru' }, st(q.a), slot, st(q.b));
const later = f => setTimeout(f, 60);

export const T = {
  // ----- qoida kartasi -----
  rule({ n, k, first }, done) {
    return h('div.rule', h('h2', k.n), first && n.d && h('p', rich(n.d)), h('p.lead', rich(k.r)),
      first && n.tb && table(n.tb), first && n.u && h('div.uz', h('b', "O'zbekcha bilan solishtiring"), h('p', rich(n.u))),
      k.e.map(e => h('div.ex', audioBtn(e.au), h('div', ru(e.r), h('small', e.z)))), btn('Tushundim, mashq qilamiz', () => done({ info: 1 }), '.main'));
  },
  card({ w }, done) {
    later(() => sp.play(w.wa).catch(() => { }));
    return h('div.word', h('div.wbig', ru(w.w), audioBtn(w.wa)), w.g && h('small.gen', { m: 'он', f: 'она', n: 'оно' }[w.g]), h('p.wuz', w.uz),
      h('div.ex', audioBtn(w.au), h('div', ru(full(w)), h('small', w.z))), btn('Keyingi', () => done({ info: 1 }), '.main'));
  },
  // ----- to'ldirish: variantlar -----
  choice({ q, dunno }, done) {
    const slot = h('span.slot', '\u00a0'), ops = shuffle([q.x, ...q.o]);
    const pick = (o, b) => { slot.textContent = st(o); slot.classList.add('in'); b.parentNode.querySelectorAll('button').forEach(x => { x.disabled = true; if (bare(x.dataset.v) === bare(q.x)) x.classList.add('ok'); }); if (bare(o) !== bare(q.x)) b.classList.add('no'); const r = diagnose(A.M, q, o); done({ score: r.ok === 1 ? 1 : 0, msg: r.msg, given: bare(o) }); };
    return h('div', ask("Bo'sh joyga mosini tanlang"), sentence(q, slot), h('p.tr', q.z), h('div.ops', ops.map((o, i) => h('button.op', { type: 'button', 'data-v': o, 'data-k': i + 1, onclick: e => pick(o, e.currentTarget) }, h('kbd', i + 1), ru(cap(bare(o), q))))), dunno && h('button.lnk', { type: 'button', onclick: () => done({ score: 0, skip: 1, given: '' }) }, 'Bilmayman'));
  },
  // ----- to'ldirish: yozish -----
  type({ q }, done) {
    const i = h('input.slot.ti', { type: 'text', lang: 'ru', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', spellcheck: false, 'aria-label': 'Javob', style: `width:${Math.max(6, bare(q.x).length + 3)}ch` });
    const go = e => { e.preventDefault(); if (!i.value.trim()) return i.focus(); const r = diagnose(A.M, q, i.value); if (q.hz && (r.form || r.asp)) r.ok = .6; i.disabled = true; i.classList.add(r.ok === 1 ? 'ok' : r.ok ? 'half' : 'no'); done({ score: r.ok, msg: r.msg, given: i.value.trim() }); };
    later(() => i.focus({ preventScroll: true }));
    return h('form', { onsubmit: go }, ask("Kerakli shaklda yozing"), sentence(q, i), h('p.tr', q.z), hint(q), h('button.btn.main', { type: 'submit' }, 'Tekshirish'), keyboard(i));
  },
  // ----- gap tuzish -----
  order({ q }, done) {
    const t = bare(full(q)), W = t.split(' ').filter(x => /[а-яё\d]/i.test(x)).map((w, i) => { w = w.replace(/^[«"(]+|[.,!?…:;»")]+$/g, ''); return i ? w : (/^[А-ЯЁ][а-яё]+$/.test(w) && /^(Анна|Мухаммад|Самарканд|Ташкент)$/.test(w) ? w : w[0].toLowerCase() + w.slice(1)); });
    const out = h('div.line', { 'aria-label': 'Sizning gapingiz' }), bank = h('div.bank'); let n = 0;
    const chip = w => { const b = h('button.chip.ru', { type: 'button', lang: 'ru', onclick: () => { if (b.disabled) return; (b.parentNode === out ? bank : out).append(b); go.disabled = out.children.length !== W.length; } }, w); return b; };
    const go = btn('Tekshirish', () => { const g = [...out.children].map(x => x.textContent).join(' '), ok = norm(g) === norm(W.join(' ')); out.classList.add(ok ? 'ok' : 'no'); [...out.children].forEach(b => b.disabled = true); go.remove(); done({ score: ok ? 1 : 0, msg: ok ? '' : "Ruschada so'z tartibi erkinroq, lekin betaraf tartib quyidagicha.", given: g }); }, '.main'); go.disabled = true;
    let sh = shuffle(W); while (W.length > 2 && sh.join() === W.join()) sh = shuffle(W);
    sh.forEach(w => bank.append(chip(w)));
    return h('div', ask("So'zlardan gap tuzing"), h('p.big', q.z), out, bank, go);
  },
  // ----- diktant -----
  dict({ q }, done) {
    const i = h('textarea.ta', { rows: 2, lang: 'ru', autocapitalize: 'off', autocomplete: 'off', spellcheck: false, 'aria-label': 'Eshitganingiz', onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); f.requestSubmit(); } } });
    later(() => { sp.play(q.au).catch(() => { }); i.focus({ preventScroll: true }); });
    const f = h('form', { onsubmit: e => { e.preventDefault(); if (!i.value.trim()) return i.focus(); const r = align(full(q), i.value); i.disabled = true; f.querySelector('.main').remove(); done({ score: r.score >= .95 ? 1 : r.score >= .7 ? .6 : 0, diff: r.hit, msg: r.score < .95 ? `${r.hit.length} so'zdan ${r.hit.filter(Boolean).length} tasi to'g'ri.` : '', given: i.value }); } }, ask('Tinglang va yozing'), audioBtn(q.au, { slow: true, big: true }), i, h('button.btn.main', { type: 'submit' }, 'Tekshirish'), keyboard(i));
    return f;
  },
  // ----- ovoz bilan takrorlash -----
  speak({ q, blind }, done) {
    const t = full(q), w = bare(t).split(' '), line = h('p.sent.ru', { lang: 'ru' }), live = h('p.live', { 'aria-live': 'polite' }), box = h('div.micbox'); let best = 0, tries = 0, L = null;
    const draw = hit => { let k = 0; line.replaceChildren(...st(t).split(' ').flatMap(x => { const real = /[а-яё\d]/i.test(x), c = hit && real ? (hit[k] ? 'g' : 'b') : ''; if (real) k += norm(x).split(' ').length; return [h('span', { class: c }, x), ' ']; })); };
    if (!blind) draw();
    const mic = h('button.mic', { type: 'button', 'aria-label': 'Gapirish' }, icon('mic'));
    const end = () => done({ score: best >= .85 ? 1 : best >= .6 ? .6 : 0, msg: best >= .85 ? '' : "Yashil so'zlar tanildi, qizillari tanilmadi.", given: live.textContent });
    mic.onclick = async () => {
      if (L) return L.stop();
      L = sp.listen({ onText: x => live.textContent = x }); mic.classList.add('on'); live.textContent = 'Tinglayapman…';
      const r = await L.result; L = null; mic.classList.remove('on');
      if (!r.text) { live.textContent = r.error || ''; return; }
      const a = align(t, r.text); live.textContent = r.text; best = Math.max(best, a.score); tries++; draw(a.hit);
      if (a.score >= .85) return end();
      box.replaceChildren(h('p', `${Math.round(a.score * 100)}% tanildi. ${tries < 3 ? "Yana bir marta ayting yoki davom eting." : ''}`), btn('Davom etish', end));
    };
    later(() => !blind && sp.play(q.au).catch(() => { }));
    const alt = sp.canListen ? null : selfRec();
    return h('div', ask(blind ? 'Ruscha ayting' : 'Tinglang va takrorlang'), blind ? h('p.big', q.z) : [line, h('p.tr', q.z || '')], blind ? line : audioBtn(q.au, { slow: true, big: true }), sp.canListen ? mic : alt, live, box,
      h('button.lnk', { type: 'button', onclick: () => done({ info: 1 }) }, sp.canListen ? "Hozir gapira olmayman" : 'Davom etish'));
  },
  // ----- tarjima -----
  trans({ q }, done) {
    const i = h('textarea.ta', { rows: 2, lang: 'ru', autocapitalize: 'off', spellcheck: false, 'aria-label': 'Tarjima', onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); f.requestSubmit(); } } });
    later(() => i.focus({ preventScroll: true }));
    const f = h('form', { onsubmit: e => {
      e.preventDefault(); if (!i.value.trim()) return i.focus(); const r = align(full(q), i.value), key = (' ' + norm(i.value) + ' ').includes(' ' + norm(q.x) + ' ');
      i.disabled = true; f.querySelector('.main').remove(); const s = r.score >= .95 ? 1 : key && r.score >= .55 ? .8 : key ? .6 : 0;
      done({ score: s, diff: r.hit, msg: s === 1 ? '' : key ? "Asosiy shakl to'g'ri. Boshqa variant ham mumkin, namuna bilan solishtiring." : `Asosiy so'z shakli topilmadi: «${bare(q.x)}».`, given: i.value });
    } }, ask('Rus tiliga tarjima qiling'), h('p.big', q.z), hint(q), i, h('button.btn.main', { type: 'submit' }, 'Tekshirish'), keyboard(i));
    return f;
  },
  // ----- so'z ma'nosi -----
  mean({ w, pool, rev, aud, dunno }, done) {
    const others = sample(pool.filter(x => x.uz !== w.uz && x.w !== w.w), 3), ops = shuffle([w, ...others]);
    if (aud) later(() => sp.play(w.wa).catch(() => { }));
    const pick = (o, e) => { const b = e.currentTarget; b.parentNode.querySelectorAll('button').forEach((x, i) => { x.disabled = true; if (ops[i] === w) x.classList.add('ok'); }); if (o !== w) b.classList.add('no'); done({ score: o === w ? 1 : 0, msg: o === w ? '' : `${bare(w.w)} — ${w.uz}`, given: rev ? bare(o.w) : o.uz, noans: 1 }); };
    return h('div', ask(rev ? 'Ruschasi qaysi?' : "Ma'nosi qaysi?"), aud ? audioBtn(w.wa, { slow: true, big: true }) : h('p.wbig', rev ? w.uz : ru(w.w), !rev && audioBtn(w.wa)),
      h('div.ops', ops.map((o, i) => h('button.op', { type: 'button', 'data-k': i + 1, onclick: e => pick(o, e) }, h('kbd', i + 1), rev ? ru(o.w) : o.uz))), dunno && h('button.lnk', { type: 'button', onclick: () => done({ score: 0, skip: 1 }) }, 'Bilmayman'));
  },
  // ----- bilganlarni tez chiqarish -----
  sweep({ list, n, of }, done) {
    const un = new Set(), go = btn('', () => done({ info: 1, unknown: un }), '.main'), lab = () => go.textContent = un.size ? `${list.length - un.size} tasini bilaman` : 'Hammasini bilaman';
    lab(); return h('div.sweep', ask("Bilmaydigan so'zlaringizni bosing. Bosganda tarjimasi chiqadi."), h('div.bank', list.map(w => { const z = h('small', { hidden: true }, w.uz), b = h('button.chip.ru', { type: 'button', 'aria-pressed': 'false', onclick: () => { const on = !un.has(w.id); on ? un.add(w.id) : un.delete(w.id); b.classList.toggle('unk', on); b.setAttribute('aria-pressed', on); z.hidden = !on; lab(); } }, h('span', st(w.w)), z); return b; })), go, h('p.tr', `${n}-guruh, jami ${of}. Keyin 4 tasini tekshirib ko'ramiz.`));
  },
  // ----- matn bo'yicha savol -----
  quest({ x }, done) {
    const ops = shuffle([x.a, ...x.o]);
    return h('div', ask('Savolga javob bering'), h('p.sent.ru', { lang: 'ru' }, st(x.q)), h('div.ops', ops.map((o, i) => h('button.op', { type: 'button', 'data-k': i + 1, onclick: e => { const b = e.currentTarget; b.parentNode.querySelectorAll('button').forEach((y, j) => { y.disabled = true; if (ops[j] === x.a) y.classList.add('ok'); }); if (o !== x.a) b.classList.add('no'); done({ score: o === x.a ? 1 : 0, msg: '', given: bare(o), noans: 1, right: bare(x.a) }); } }, h('kbd', i + 1), ru(o)))));
  },
};
function selfRec() {
  let stopRec = null; const out = h('div');
  const b = h('button.mic', { type: 'button', 'aria-label': 'Yozib olish', onclick: async () => { try { if (stopRec) { const u = await stopRec(); stopRec = null; b.classList.remove('on'); out.replaceChildren(h('audio', { src: u, controls: true })); } else { stopRec = await sp.recorder(); b.classList.add('on'); } } catch { toast('Mikrofonga ruxsat berilmadi.'); } } }, icon('mic'));
  return h('div', b, h('p.tr', "Bu brauzer nutqni tanimaydi. Ovozingizni yozib, asliga solishtiring."), out);
}
// «я» bilan boshlangan jadvalda sarlavha qatori yo'q
export const table = tb => h('div.tw', h('table', tb[0][0] !== 'я' && h('thead', h('tr', tb[0].map(c => h('th', st(c))))), h('tbody', tb.slice(tb[0][0] !== 'я' ? 1 : 0).map(r => h('tr', r.map(c => h('td', rich(st(c)))))))));
export const answerLine = (q, diff) => {
  if (!diff) return h('div.ex', audioBtn(q.au), h('div', h('span.ru', { lang: 'ru' }, st(q.a), h('b', st(q.x)), st(q.b)), h('small', q.z)));
  let k = 0; return h('div.ex', audioBtn(q.au), h('div', h('span.ru', { lang: 'ru' }, st(full(q)).split(' ').flatMap(x => { const n = norm(x) ? norm(x).split(' ').length : 0, c = n ? (diff[k] ? 'g' : 'b') : ''; k += n; return [h('span', { class: c }, x), ' ']; })), h('small', q.z)));
};
