// Metro sxemasi: 8 yo'nalish, 4 daraja zonasi. Har bekat bitta mavzu.
import { s, h, A, LINE } from './ui.js';
import { status, LEVELS, LV } from './engine.js';
const STEP = 104, ROW = 104, PAD = 70, GAP = 120, TOP = 84;
// Har zonada yo'nalishlar qatori biroz almashadi, shu sababli chiziqlar sxemadagidek kesishadi
const ROWS = [['S', 'K', 'F', 'G', 'V', 'L', 'R', 'W'], ['K', 'S', 'F', 'V', 'G', 'L', 'W', 'R'], ['K', 'F', 'S', 'G', 'V', 'W', 'L', 'R'], ['F', 'K', 'G', 'S', 'V', 'L', 'W', 'R']];
let cache;
function layout() {
  if (cache) return cache;
  const by = {}; A.G.nodes.forEach(n => ((by[n.ln] = by[n.ln] || {})[n.lv] = by[n.ln][n.lv] || []).push(n));
  for (const l in by) for (const v in by[l]) by[l][v].sort((a, b) => A.G.rank[a.id] - A.G.rank[b.id]);
  let x = PAD; const Z = LEVELS.map(v => { const m = Math.max(...Object.values(by).map(o => (o[v] || []).length)); const z = { v, x, w: (m - 1) * STEP }; x += z.w + GAP + STEP * .6; return z; });
  const pos = {}, path = {};
  for (const l in by) {
    let d = ''; Z.forEach((z, i) => {
      const y = TOP + ROWS[i].indexOf(l) * ROW, a = by[l][z.v] || [];
      if (!i) d = `M${z.x - 34} ${y}`; else { const py = TOP + ROWS[i - 1].indexOf(l) * ROW, dx = Math.abs(y - py), cx = z.x - GAP * .5 - 20; if (dx) d += ` L${cx - dx / 2} ${py} L${cx + dx / 2} ${y}`; }
      d += ` L${z.x + z.w + (i === 3 ? 34 : 10)} ${y}`;
      const sp = a.length > 1 ? Math.min(z.w / (a.length - 1), STEP * 1.9) : 0;
      a.forEach((n, j) => pos[n.id] = [z.x + (a.length > 1 ? j * sp : z.w * .3), y]);
    });
    path[l] = d;
  }
  return cache = { pos, path, Z, W: x - GAP + 10, H: TOP + 8 * ROW - 20 };
}
const wrap = t => { const w = t.split(' '), o = ['']; w.forEach(x => (o[o.length - 1] + ' ' + x).trim().length > 15 && o[o.length - 1] ? o.push(x) : o[o.length - 1] = (o[o.length - 1] + ' ' + x).trim()); return o.slice(0, 3); };
export function metro(onPick, focus) {
  const { pos, path, Z, W, H } = layout(), { G, S } = A;
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'metro', role: 'group', 'aria-label': 'Bilimlar xaritasi' });
  Z.forEach((z, i) => svg.append(s('rect', { x: z.x - 58, y: 0, width: z.w + 116, height: H, class: 'zone z' + i }), s('text', { x: z.x - 40, y: 34, class: 'zt' }, z.v)));
  for (const l in path) svg.append(s('path', { d: path[l], class: 'mline s' + l }));
  const hi = s('g', { class: 'links' }); svg.append(hi);
  const el = {};
  G.nodes.forEach(n => {
    const [x, y] = pos[n.id], t = status(G, S, n.id);
    const g = el[n.id] = s('g', { class: `stn ${t} s${n.ln}`, transform: `translate(${x} ${y})`, tabindex: 0, role: 'button', 'aria-label': `${n.uz}, ${n.lv}, ${{ known: "o'zlashtirilgan", open: 'ochiq', lock: 'yopiq' }[t]}`, onclick: () => pick(n.id), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(n.id); } } },
      s('circle', { r: 24, class: 'hit' }), s('circle', { r: t === 'open' ? 12 : 9.5, class: 'ring' }), t === 'known' && S.t[n.id].d <= A.day ? s('circle', { r: 3.5, class: 'due' }) : null,
      s('text', { y: 28, class: 'nm' }, wrap(n.uz).map((w, i) => s('tspan', { x: 0, dy: i ? 13 : 0 }, w))));
    svg.append(g);
  });
  function pick(id) {
    svg.querySelectorAll('.sel').forEach(e => e.classList.remove('sel')); el[id].classList.add('sel'); hi.replaceChildren();
    const [x, y] = pos[id];
    G.N[id].pre.forEach(p => { const [a, b] = pos[p]; hi.append(s('path', { d: `M${a} ${b} C${(a + x) / 2} ${b} ${(a + x) / 2} ${y} ${x} ${y}` })); el[p].classList.add('sel'); });
    onPick(id);
  }
  const box = h('div.mapbox', { tabindex: -1 }, svg);
  // Sichqoncha bilan surish
  let sx, sy, sl, stp, drag = 0;
  box.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; sx = e.clientX; sy = e.clientY; sl = box.scrollLeft; stp = box.scrollTop; drag = 1; });
  addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) + Math.abs(dy) > 5) { drag = 2; box.classList.add('grab'); } if (drag === 2) { box.scrollLeft = sl - dx; box.scrollTop = stp - dy; } });
  addEventListener('pointerup', () => { drag = 0; setTimeout(() => box.classList.remove('grab')); });
  box.addEventListener('click', e => { if (box.classList.contains('grab')) { e.stopPropagation(); e.preventDefault(); } }, true);
  box.go = (id, smooth) => { const [x, y] = pos[id]; box.scrollTo({ left: x - box.clientWidth / 2, top: y - box.clientHeight / 2, behavior: smooth ? 'smooth' : 'auto' }); };
  if (focus) requestAnimationFrame(() => box.go(focus));
  return box;
}
