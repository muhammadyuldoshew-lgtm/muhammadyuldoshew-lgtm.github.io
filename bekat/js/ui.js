// Kichik DOM yordamchilari. Hamma matn textContent orqali qo'yiladi.
import { bare } from './check.js';
import * as sp from './speech.js';
export const A = { S: null, G: null, D: null, M: null, day: 0 };   // umumiy holat
export function h(t, p, ...kids) {
  const [name, ...cls] = t.split('.'); const e = document.createElement(name || 'div'); if (cls.length) e.className = cls.join(' ');
  if (p && (typeof p !== 'object' || p.nodeType || Array.isArray(p))) { kids.unshift(p); p = null; }
  for (const k in p || {}) { const v = p[k]; if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'style') e.style.cssText = v; else if (k in e && k !== 'list' && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  add(e, kids); return e;
}
export function add(e, kids) { for (const k of kids.flat(9)) if (k != null && k !== false) e.append(k.nodeType ? k : String(k)); return e; }
const NS = 'http://www.w3.org/2000/svg';
export function s(t, p, ...kids) { const e = document.createElementNS(NS, t); for (const k in p || {}) if (k.startsWith('on')) e.addEventListener(k.slice(2), p[k]); else if (p[k] != null) e.setAttribute(k, p[k]); kids.flat(9).forEach(k => k != null && e.append(k)); return e; }
export const st = x => A.S.set.stress ? x : bare(x);
export const ru = (x, c = '') => h('span.ru' + c, { lang: 'ru' }, st(x));
// O'zbekcha matn ichidagi ruscha bo'laklarni ajratib ko'rsatadi
export const rich = t => t.split(/([А-Яа-яЁё\u0301][А-Яа-яЁё\u0301 ,.?!…:-]*[А-Яа-яЁё\u0301!?…]|[А-Яа-яЁё])/).map((x, i) => i % 2 ? h('span.ru', { lang: 'ru' }, x) : x);
const P = { play: 'M7 4.5v15l12-7.5z', slow: 'M4 12a8 8 0 1 0 8-8M12 7.5V12l3 2M4 4l2.5 2.5', mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7', x: 'M6 6l12 12M18 6L6 18', kb: 'M3 6.5h18v11H3zM6.5 10h0M10 10h0M13.5 10h0M17 10h0M8 14h8', back: 'M15 5l-7 7 7 7', stop: 'M7 7h10v10H7z', check: 'M5 12.5l4.5 4.5L19 7.5' };
export const icon = n => s('svg', { viewBox: '0 0 24 24', width: 22, height: 22, class: 'ic' + (n === 'play' || n === 'stop' ? ' fill' : ''), 'aria-hidden': 'true' }, s('path', { d: P[n] }));
export function audioBtn(id, { slow = false, big = false } = {}) {
  const go = rate => async e => { e.stopPropagation(); const b = e.currentTarget; b.classList.add('on'); try { await sp.play(id, rate); } catch { toast("Audio yuklanmadi. Internetni tekshiring."); } b.classList.remove('on'); };
  return h('span.au' + (big ? '.big' : ''), h('button.ib', { type: 'button', 'aria-label': 'Tinglash', onclick: go(1) }, icon('play')), slow && h('button.ib.sl', { type: 'button', 'aria-label': 'Sekin tinglash', title: 'Sekin', onclick: go(.7) }, icon('slow')));
}
let tt; export function toast(m) { let e = document.querySelector('.toast'); if (!e) document.body.append(e = h('div.toast', { role: 'status' })); e.textContent = m; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 3600); }
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
export const sample = (a, n) => shuffle(a).slice(0, n);
export const LINE = { K: ['Kelishiklar', 'Kelishik'], F: ["Fe'llar", "Fe'l"], G: ['Gap qurish', 'Gap'], V: ["Lug'at", "Lug'at"], S: ['Gapirish', 'Gapirish'], L: ['Tinglash', 'Tinglash'], R: ["O'qish", "O'qish"], W: ['Yozish', 'Yozish'] };
export const SKILLS = { speak: 'Gapirish', listen: 'Tinglash', read: "O'qish", write: 'Yozish', gram: 'Grammatika', vocab: "Lug'at" };
export const SKLINE = { speak: 'S', listen: 'L', read: 'R', write: 'W', gram: 'K', vocab: 'V' };
export const bullet = ln => h('span.bul.l' + ln, { 'aria-hidden': 'true' });
// Ekran klaviaturasi: kompyuterda rus tartibi o'rnatilmagan bo'lsa
export function keyboard(input) {
  const rows = ['йцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбюё'];
  const put = c => { const a = input.selectionStart ?? input.value.length, b = input.selectionEnd ?? a; input.setRangeText(c, a, b, 'end'); input.focus(); input.dispatchEvent(new Event('input', { bubbles: true })); };
  const box = h('div.kb', { hidden: !A.S.set.kb }, rows.map((r, i) => h('div', [...r].map(c => h('button', { type: 'button', tabindex: '-1', onclick: () => put(c) }, c)), i === 2 && [h('button', { type: 'button', tabindex: '-1', onclick: () => put(' ') }, '␣'), h('button', { type: 'button', tabindex: '-1', 'aria-label': "O'chirish", onclick: () => { const a = input.selectionStart; if (a === input.selectionEnd && a > 0) input.setRangeText('', a - 1, a, 'end'); else input.setRangeText('', a, input.selectionEnd, 'end'); input.focus(); input.dispatchEvent(new Event('input', { bubbles: true })); } }, '⌫')])));
  const tgl = h('button.lnk.kbt', { type: 'button', onclick: () => { box.hidden = !box.hidden; A.S.set.kb = !box.hidden; A.save(); input.focus(); } }, icon('kb'), 'Ruscha klaviatura');
  return [tgl, box];
}
