// Javobni tekshirish va xato tashxisi. Hammasi so'z shakllari jadvaliga asoslangan, AI ishlatilmaydi.
const ACC = /\u0301/g;
export const bare = s => s.replace(ACC, '');
export const norm = s => bare(s).toLowerCase().replace(/ё/g, 'е').replace(/[«»"“”„.,!?…:;()]/g, ' ').replace(/\s[-–—]\s/g, ' ').replace(/\s+/g, ' ').trim();
export function lev(a, b) {
  if (Math.abs(a.length - b.length) > 3) return 9;
  let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; }
  return p[b.length];
}
const CASE = { nom: 'bosh kelishik (именительный)', gen: 'qaratqich (родительный)', dat: "jo'nalish (дательный)", acc: 'tushum (винительный)', ins: 'vosita (творительный)', loc: "o'rin-payt (предложный)" };
const NUM = { sg: 'birlik', pl: "ko'plik" }, GEN = { m: 'мужской', f: 'женский', n: 'средний' };
const PERS = { '1sg': 'я', '2sg': 'ты', '3sg': 'он/она', '1pl': 'мы', '2pl': 'вы', '3pl': 'они' };
export function tag(c) {
  const [a, b, g] = c.split('.');
  if (CASE[a]) return CASE[a] + (NUM[b] ? ', ' + NUM[b] : '') + (GEN[g] ? ', ' + GEN[g] + ' rod' : '');
  if (a === 'pres') return `hozirgi zamon, «${PERS[b]}» shakli`;
  if (a === 'fut') return `kelasi zamon, «${PERS[b]}» shakli`;
  if (a === 'past') return `o'tgan zamon, ${b === 'pl' ? "ko'plik" : GEN[b] + ' rod'}`;
  if (a === 'short') return `qisqa shakl, ${b === 'pl' ? "ko'plik" : GEN[b] + ' rod'}`;
  return { inf: 'infinitiv', imp: 'buyruq shakli', ger: 'ravishdosh (деепричастие)', comp: 'qiyosiy daraja' }[a] || a;
}
function best(codes, want) {               // kerakli shaklga eng yaqin talqinni tanlaymiz
  const sc = c => { const x = c.split('.'), y = (want[0] || '').split('.'); return -((x[1] === y[1]) * 2 + (x[2] === y[2])); };
  return [...codes].sort((a, b) => sc(a) - sc(b))[0];
}
const find = (M, key, w) => { const f = M[key]?.f; if (!f) return null; for (const k in f) if (k.replace(/ё/g, 'е') === w) return f[k]; return null; };
export function diagnose(M, q, given) {
  const ans = bare(q.x), g = norm(given), a = norm(ans);
  if (!g) return { ok: 0, msg: 'Javob yozilmadi.' };
  if (g === a) {
    const yo = /ё/i.test(ans) && !/ё/i.test(given);
    return { ok: 1, msg: yo ? `«Ё» bilan yoziladi: ${ans}` : '' };
  }
  const m = q.m;
  if (m) {
    const same = find(M, m.k, g);
    if (same && m.w.length) {
      const got = same.filter(c => !m.w.includes(c)), w = m.w.length > 1 ? best(m.w, got) : m.w[0];
      if (got.length) return { ok: 0, form: 1, msg: `So'z to'g'ri, shakl boshqa. «${given.trim()}» — ${tag(best(got, m.w))}. Bu yerda kerak: ${tag(w)}.` };
    }
    for (const p of m.p || []) {
      if (find(M, p, g)) return { ok: 0, asp: 1, msg: `Bu juftlikning boshqa turi: «${given.trim()}» — ${M[p].a}. Bu yerda ${M[m.k].a} kerak: ${M[m.k].a === 'СВ' ? 'bir martalik, tugagan natija' : 'jarayon yoki takror'}.` };
    }
  }
  if (a.length > 3 && !(q.o || []).some(o => norm(o) === g) && lev(g, a) === 1) return { ok: .6, typo: 1, msg: "Deyarli to'g'ri: bitta harf xato." };
  return { ok: 0, msg: '' };
}
// ---------- butun gapni solishtirish ----------
const NUMW = /^(ноль|один|одн|дв|тр|четыр|пят|шест|сем|вос|девя|десят|сорок|ст[оа]|тысяч|.+надцат|.+десят)/;
export function align(target, heard) {
  const A = norm(target).split(' ').filter(Boolean); let hs = ' ' + norm(heard) + ' ';
  A.filter(x => x.includes('-')).forEach(x => { hs = hs.replace(' ' + x.replace(/-/g, ' ') + ' ', ' ' + x + ' '); });   // STT defisni tashlab ketadi
  const B = hs.split(' ').filter(Boolean);
  const eq = (x, y) => x === y || (/\d/.test(y) && NUMW.test(x)) || (x.length > 6 && lev(x, y) <= 1);
  const n = A.length, m = B.length, T = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = eq(A[i], B[j]) ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const hit = Array(n).fill(false), extra = []; let i = 0, j = 0;
  while (i < n && j < m) { if (eq(A[i], B[j]) && T[i][j] === T[i + 1][j + 1] + 1) { hit[i++] = true; j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else extra.push(B[j++]); }
  while (j < m) extra.push(B[j++]);
  return { hit, extra, score: n ? Math.max(0, hit.filter(Boolean).length - Math.max(0, extra.length - 1) * .25) / n : 0 };
}
// ---------- erkin matn uchun qoidalar ----------
export function meets(rule, text) {
  const t = ' ' + bare(text).toLowerCase().replace(/ё/g, 'е') + ' ';
  const m = rule.match(/^re(\d*):(.+)$/);
  if (m) return (t.match(new RegExp(m[2], 'g')) || []).length >= (+m[1] || 1);
  return rule.split('|').some(x => { const k = x.toLowerCase().replace(/ё/g, 'е'); return k.length <= 2 || /\s$/.test(x) ? new RegExp('(^|[^а-я])' + k.trim() + '([^а-я]|$)').test(t) : new RegExp('(^|[^а-я])' + k.replace(/[.*+?^${}()[\]\\]/g, '\\$&')).test(t); });
}
export const wordsIn = t => (bare(t).match(/[а-яё]+(-[а-яё]+)*/gi) || []);
const FILL = /(^|[^а-яё])(э+|эм+|ну|типа|короче|как бы|это самое)(?=[^а-яё]|$)/gi;
export const fillers = t => (t.match(FILL) || []).length;
