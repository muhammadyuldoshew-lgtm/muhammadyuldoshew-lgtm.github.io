// O'quv dvigateli: bilimlar xaritasi, diagnostika, intervalli takrorlash, kunlik yo'nalish.
// Sof funksiyalar: DOM ham, AI ham yo'q. Hamma qaror aniq qoidalar bilan qabul qilinadi.
export const LV = { A1: 0, A2: 1, B1: 2, B2: 3 };
export const LEVELS = ['A1', 'A2', 'B1', 'B2'];

export function graph(nodes, order) {
  const N = Object.fromEntries(nodes.map(n => [n.id, n]));
  const kids = Object.fromEntries(nodes.map(n => [n.id, []]));
  nodes.forEach(n => n.pre.forEach(p => kids[p].push(n.id)));
  const walk = (start, next) => {            // id -> masofa
    const out = new Map(); let front = [start], d = 0;
    while (front.length) {
      d++; const nx = [];
      for (const i of front) for (const j of next(i)) if (!out.has(j) && j !== start) { out.set(j, d); nx.push(j); }
      front = nx;
    }
    return out;
  };
  const anc = {}, desc = {};
  nodes.forEach(n => { anc[n.id] = walk(n.id, i => N[i].pre); desc[n.id] = walk(n.id, i => kids[i]); });
  return { nodes, N, kids, anc, desc, rank: Object.fromEntries(order.map((x, i) => [x, i])) };
}
export const fresh = () => ({ v: 1, born: null, t: {}, w: {}, xp: {}, sk: {}, err: [], qz: 0, seen: {}, tok: { i: 0, o: 0 }, set: { goal: 30, stress: true, rate: 1, nw: 15, prov: 'gemini', key: '', model: '' } });
export const dayNo = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);
export const status = (G, S, id) => S.t[id] ? 'known' : G.N[id].pre.every(p => S.t[p]) ? 'open' : 'lock';
export const totalXp = S => Object.values(S.xp).reduce((a, b) => a + b, 0);
export function addXp(S, day, n) { S.xp[day] = (S.xp[day] || 0) + n; }

const MAX = 240;
// Bitta takrordan keyingi yangi interval. Muddatidan erta takror kamroq o'stiradi.
export function nextInterval(i, elapsed, score) {
  if (score < .5) return Math.max(1, i * .35);
  if (score < .8) return Math.max(1, i * .9);
  const g = score >= .95 ? 2.5 : 2;
  return Math.min(MAX, Math.max(1, i) * (1 + (g - 1) * Math.min(1, elapsed / Math.max(1, i))));
}
export function learn(S, id, day) { S.t[id] = { i: 1, d: day + 1, l: day, f: 0 }; }
export function review(G, S, id, score, day) {
  const T = S.t[id]; if (!T) return;
  T.i = nextInterval(T.i, day - T.l, score); T.l = day; T.d = day + Math.max(1, Math.round(T.i));
  if (score < .5) {                        // yiqildi: poydevor ham ertaga tekshiriladi
    T.f = (T.f || 0) + 1;
    if (T.f >= 2) G.N[id].pre.forEach(p => { if (S.t[p]) S.t[p].d = Math.min(S.t[p].d, day + 1); });
  } else if (score >= .8) { T.f = 0; credit(G, S, id, day); }
}
// Yashirin takror: murakkab mavzuni to'g'ri bajarish uning tarkibidagi sodda mavzularni ham mustahkamlaydi.
export function credit(G, S, id, day) {
  for (const [p, dist] of G.anc[id]) {
    const T = S.t[p]; if (!T || dist > 2) continue;
    const c = dist === 1 ? .5 : .2;
    T.d = T.d <= day ? day + Math.ceil(T.i * c) : T.d + Math.round(T.i * c * .4);
  }
}
export function weaken(S, id, day) { const T = S.t[id]; if (!T) return false; T.i = Math.max(1, T.i * .5); T.d = day; return true; }
export function card(S, wid, score, day) {
  const c = S.w[wid] || (S.w[wid] = { i: 1, l: day - 1, d: day });
  c.i = nextInterval(c.i, day - c.l, score); c.l = day; c.d = day + Math.max(1, Math.round(c.i));
}
export const dueCards = (S, day) => Object.keys(S.w).filter(k => S.w[k].d <= day).sort((a, b) => S.w[a].d - S.w[b].d);
export function skill(S, k, score) {
  const s = S.sk[k] || (S.sk[k] = { n: 0, e: .5 });
  s.n++; s.e += (score - s.e) * Math.max(.06, 1 / (s.n + 1));
}
// Muddati kelgan mavzular; boshqa takror yoki yangi dars ichida baribir takrorlanadiganlari tushirib qoldiriladi.
export function dueTopics(G, S, day, lessons = []) {
  const due = Object.keys(S.t).filter(i => G.N[i] && S.t[i].d <= day).sort((a, b) => G.rank[b] - G.rank[a]);
  const keep = [];
  for (const i of due) {
    const by = keep.some(k => (G.anc[k].get(i) || 9) <= 1) || lessons.some(k => (G.anc[k].get(i) || 9) <= 1);
    if (!by) keep.push(i);
  }
  return keep.sort((a, b) => (day - S.t[b].d) / S.t[b].i - (day - S.t[a].d) / S.t[a].i);
}
export function frontier(G, S) {
  return G.nodes.filter(n => status(G, S, n.id) === 'open').map(n => n.id)
    .sort((a, b) => LV[G.N[a].lv] - LV[G.N[b].lv] || G.rank[a] - G.rank[b]);
}
export function pickLessons(G, S, n = 2) {
  const f = frontier(G, S), out = [], lines = new Set(); if (!n) return out;
  const gram = f.find(i => G.N[i].t === 'g'); if (gram) { out.push(gram); lines.add(G.N[gram].ln); }
  const last = S.lastLines || [];
  const rest = f.filter(i => G.N[i].t !== 'g').sort((a, b) => last.lastIndexOf(G.N[a].ln) - last.lastIndexOf(G.N[b].ln) || LV[G.N[a].lv] - LV[G.N[b].lv]);
  for (const i of [...rest, ...f]) { if (out.length >= n) break; if (!lines.has(G.N[i].ln)) { out.push(i); lines.add(G.N[i].ln); } }
  return out;
}
// ---------- so'z to'plamlari ----------
export const wordOrder = (S, packs) => S.pack ? [...packs].sort((a, b) => (b.id === S.pack) - (a.id === S.pack)) : packs;
export const freshWords = (S, packs) => wordOrder(S, packs).flatMap(p => p.w.filter(w => !S.w[w.id]));
export const newToday = (S, day) => S.nw && S.nw.d === day ? S.nw.n : 0;
// Takror to'planib qolsa, yangi so'z kamayadi
export function newQuota(S, day) { const due = dueCards(S, day).length, q = S.set.nw - newToday(S, day); return due > 120 ? 0 : due > 80 ? Math.min(q, 5) : Math.max(0, q); }
export function addWord(S, id, day) { if (S.w[id]) return; S.w[id] = { i: 1, l: day, d: day + 1 }; S.nw = { d: day, n: newToday(S, day) + 1 }; }
// Biladigan so'z: uzoq oraliq bilan qo'shiladi, 1–3 oydan keyin bir marta tekshiriladi
export function markKnown(S, id, day, k = 0) { S.w[id] = { i: 60, l: day, d: day + 30 + (k * 7) % 61 }; }
// Daraja testida deyarli to'liq bilingan darajaning so'z to'plamlari ham bilinadi deb olinadi
export function knownPacks(G, S, packs, day) {
  let n = 0; for (const L of LEVELS) {
    const a = G.nodes.filter(x => x.lv === L && (x.t === 'g' || x.t === 'v')); if (a.filter(x => S.t[x.id]).length / a.length < .85) break;
    packs.filter(p => p.lv === L).forEach(p => p.w.forEach(w => { if (!S.w[w.id]) markKnown(S, w.id, day, n++); }));
  } return n;
}
export const strong = c => c && c.i >= 21;
export const MIN = { g: 12, v: 12, r: 8, l: 8, w: 12, s: 8, m: 6 };
export function plan(G, S, day, packs = []) {
  // Takror ko'payib ketsa, yangi dars kamayadi: avval eskisi mustahkamlanadi
  const load = dueTopics(G, S, day).length, lessons = pickLessons(G, S, load > 12 ? 0 : load > 6 ? 1 : 2), due = dueTopics(G, S, day, lessons), cards = dueCards(S, day), cap = load > 6 ? 6 : 4, out = [];
  if (cards.length) out.push({ k: 'words', n: cards.length, xp: Math.max(2, Math.ceil(Math.min(cards.length, 30) / 6)) });
  const nq = Math.min(newQuota(S, day), freshWords(S, packs).length); if (nq) out.push({ k: 'new', n: nq, xp: Math.max(2, Math.round(nq * .4)) });
  if (due.length) out.push({ k: 'review', ids: due.slice(0, cap), xp: Math.min(cap, due.length) * 3 });
  lessons.forEach(id => out.push({ k: 'lesson', id, xp: MIN[G.N[id].t] }));
  if (Object.keys(S.t).length) out.push({ k: 'speak', xp: 5 });
  if (totalXp(S) - S.qz >= 150 && Object.keys(S.t).length >= 6) out.push({ k: 'quiz', xp: 10 });
  return out;
}
// ---------- diagnostika ----------
const PRIOR = [1, .1, -.6, -1.3], sig = x => 1 / (1 + Math.exp(-x));
export function diagStart(G) {
  const ids = G.nodes.filter(n => n.t === 'g' || n.t === 'v').map(n => n.id);
  return { ids, b: Object.fromEntries(ids.map(i => [i, PRIOR[LV[G.N[i].lv]]])), asked: {}, n: 0 };
}
export function diagNext(G, D) {
  const open = D.ids.filter(i => !(i in D.asked));
  const unsure = open.filter(i => { const p = sig(D.b[i]); return p > .22 && p < .78; });
  if (D.n >= 30 || !open.length || (D.n >= 15 && unsure.length <= 6)) return null;
  const info = i => {
    const p = sig(D.b[i]); let r = 0;
    for (const m of [G.anc[i], G.desc[i]]) for (const j of m.keys()) if (j in D.b && !(j in D.asked)) { const q = sig(D.b[j]); r += q * (1 - q); }
    return p * (1 - p) * (1 + Math.log2(1 + r * 2));
  };
  return open.sort((a, b) => info(b) - info(a) || G.rank[a] - G.rank[b])[0];
}
export function diagAnswer(G, D, id, ok) {
  D.asked[id] = ok; D.n++; D.b[id] += ok ? 2.4 : -2.8;
  const up = ok ? 1.7 : -.25, dn = ok ? .35 : -1.8;
  for (const [j, d] of G.anc[id]) if (j in D.b) D.b[j] += up * .85 ** (d - 1);
  for (const [j, d] of G.desc[id]) if (j in D.b) D.b[j] += dn * .85 ** (d - 1);
  for (const j of D.ids) if (j !== id && G.N[j].lv === G.N[id].lv && !G.anc[id].has(j) && !G.desc[id].has(j)) D.b[j] += ok ? .3 : -.3;
}
export function diagResult(G, D) {
  const known = new Set(D.ids.filter(i => D.asked[i] !== false && sig(D.b[i]) >= .66));
  for (const i of [...D.ids].sort((a, b) => G.rank[a] - G.rank[b]))       // poydevori yo'q bekat ochilmaydi
    if (known.has(i) && !G.N[i].pre.every(p => known.has(p))) known.delete(i);
  return known;
}
export function diagApply(G, S, D, day) {
  const known = diagResult(G, D); let k = 0;
  for (const i of known) {
    const direct = D.asked[i], iv = direct ? 8 : 4;
    S.t[i] = { i: iv, l: day, d: day + 2 + (k++ * 3) % (direct ? 12 : 8), f: 0 };
    (G.N[i].w || []).forEach((w, j) => { S.w[w.id] = { i: 10, l: day, d: day + 3 + (k * 5 + j * 3) % 18 }; });
  }
  return known;
}
export function levelOf(G, S) {
  let lv = 'A1';
  for (const L of LEVELS) {
    const a = G.nodes.filter(n => n.lv === L && (n.t === 'g' || n.t === 'v')), k = a.filter(n => S.t[n.id]).length;
    if (k / a.length >= .6) lv = LEVELS[Math.min(3, LV[L] + 1)]; else { lv = L; break; }
  }
  return lv;
}
