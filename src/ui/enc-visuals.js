// Small schematic diagrams for some encyclopedia cards. Built with the DOM API (createElementNS),
// never innerHTML, so the strict Content-Security-Policy holds. Keyed by the English title.
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, kids = []) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  for (const c of kids) n.append(typeof c === 'string' ? document.createTextNode(c) : c);
  return n;
};
const txt = (x, y, s, o = {}) => el('text', { x, y, 'font-size': o.size || 11, 'text-anchor': o.anchor || 'middle', fill: o.fill || '#162033', 'font-family': 'system-ui, sans-serif', 'font-weight': o.bold ? 700 : 400 }, [s]);
const bit = (x, y, v) => [el('rect', { x, y, width: 30, height: 30, rx: 6, fill: v ? '#31b981' : '#d9dfe9' }), txt(x + 15, y + 20, String(v), { size: 14, bold: true, fill: v ? '#fff' : '#59637a' })];

const DIAGRAMS = {
  'Inside the Earth': () => [
    el('circle', { cx: 80, cy: 60, r: 52, fill: '#b5793b' }), el('circle', { cx: 80, cy: 60, r: 38, fill: '#d9733a' }),
    el('circle', { cx: 80, cy: 60, r: 24, fill: '#e7b24a' }), el('circle', { cx: 80, cy: 60, r: 11, fill: '#f5e07a' }),
    txt(160, 30, 'crust', { anchor: 'start' }), txt(160, 55, 'mantle', { anchor: 'start' }), txt(160, 80, 'outer core', { anchor: 'start' }), txt(160, 105, 'inner core', { anchor: 'start' })],
  'The Moon': () => [
    el('circle', { cx: 100, cy: 60, r: 42, fill: '#cfd3da' }), el('circle', { cx: 86, cy: 50, r: 8, fill: '#aab0ba' }), el('circle', { cx: 112, cy: 70, r: 11, fill: '#aab0ba' }), el('circle', { cx: 104, cy: 38, r: 5, fill: '#aab0ba' }),
    el('circle', { cx: 28, cy: 22, r: 10, fill: '#3e7bd6' }), txt(28, 44, 'Earth'), txt(100, 115, 'Moon: same face always')],
  'Rainbows': () => ['#7b45d6', '#3e63dd', '#3e7bd6', '#30a46c', '#e5c100', '#f5a524', '#e5484d'].map((c, i) => {
    const R = 90 - i * 5; return el('path', { d: `M ${100 - R} 110 A ${R} ${R} 0 0 1 ${100 + R} 110`, fill: 'none', stroke: c, 'stroke-width': 4.5 });
  }).concat([el('line', { x1: 10, y1: 110, x2: 190, y2: 110, stroke: '#d9dfe9' }), txt(100, 118, 'sunlight → raindrop → 7 colours', { size: 9 })]),
  'The heart': () => [
    el('path', { d: 'M100 100 C 60 72, 56 34, 100 50 C 144 34, 140 72, 100 100 Z', fill: '#e5484d' }),
    txt(100, 118, 'about 70 beats a minute at rest', { size: 10 })],
  'Binary numbers': () => [
    txt(60, 30, '8', { bold: true }), txt(100, 30, '4', { bold: true }), txt(140, 30, '2', { bold: true }), txt(180, 30, '1', { bold: true }),
    ...bit(45, 40, 0), ...bit(85, 40, 1), ...bit(125, 40, 0), ...bit(165, 40, 1),
    txt(100, 100, '0 + 4 + 0 + 1 = 5', { size: 13, bold: true })],
  'Tower of Hanoi: 2 to the power n, minus 1': () => [
    el('rect', { x: 20, y: 100, width: 160, height: 6, rx: 3, fill: '#59637a' }),
    ...[50, 100, 150].map(x => el('rect', { x: x - 2, y: 30, width: 4, height: 70, fill: '#59637a' })),
    el('rect', { x: 15, y: 88, width: 70, height: 12, rx: 4, fill: '#e5484d' }), el('rect', { x: 25, y: 74, width: 50, height: 12, rx: 4, fill: '#f5a524' }), el('rect', { x: 35, y: 60, width: 30, height: 12, rx: 4, fill: '#30a46c' }),
    txt(100, 18, '3 discs: 7 moves', { bold: true })],
  'Pigeonhole: a guaranteed match': () => {
    const out = [];
    for (let k = 0; k < 12; k++) { const c = k % 4, r = Math.floor(k / 4); out.push(el('rect', { x: 20 + c * 42, y: 14 + r * 34, width: 34, height: 26, rx: 4, fill: 'none', stroke: '#59637a' })); }
    for (let i = 0; i < 13; i++) {
      const k = i < 12 ? i : 0, c = k % 4, r = Math.floor(k / 4), dx = i < 12 ? 17 : 9;
      out.push(el('circle', { cx: 20 + c * 42 + dx, cy: 27 + r * 34, r: 4, fill: '#e5484d' }));
    }
    out.push(txt(100, 124, '13 students, 12 months: one month gets two', { size: 8 }));
    return out;
  },
  'Odd numbers that make squares': () => {
    const out = [], cols = ['#dfe6ff', '#b9c9ff', '#2b55e6'];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const layer = Math.max(r, c); out.push(el('rect', { x: 50 + c * 24, y: 12 + r * 24, width: 22, height: 22, rx: 3, fill: cols[layer], stroke: '#fff' }));
    }
    out.push(txt(50, 100, '1 + 3 + 5 = 9 = 3 × 3', { size: 13, bold: true, anchor: 'start' }));
    return out;
  },
  'The 3-4-5 triangle': () => [
    el('polygon', { points: '30,100 150,100 30,10', fill: '#e6ecff', stroke: '#2b55e6', 'stroke-width': 2 }),
    el('path', { d: 'M30 92 L38 92 L38 100', fill: 'none', stroke: '#2b55e6' }),
    txt(16, 60, '3'), txt(90, 116, '4'), txt(100, 46, '5', { anchor: 'start' }),
    txt(150, 118, '9 + 16 = 25', { size: 10 })],
  'Logo: the turtle that drew': () => [
    el('path', { d: 'M60 100 L60 30 L140 30 L140 100 Z', fill: 'none', stroke: '#3e63dd', 'stroke-width': 3 }),
    el('polygon', { points: '56,100 64,100 60,92', fill: '#30a46c' }),
    txt(100, 18, 'move 50, turn 90 (four times)', { size: 10 })],
  'The flag that is not a rectangle': () => [
    el('polygon', { points: '50,10 50,62 106,36', fill: '#c8102e' }),
    el('polygon', { points: '50,58 50,112 140,112', fill: '#1f3c88' }),
    txt(160, 60, 'schematic', { size: 9, anchor: 'start' })],
  'Gauss adds 1 to 100 in seconds': () => [
    txt(100, 26, '1 + 100 = 101', { bold: true }), txt(100, 50, '2 + 99 = 101'), txt(100, 74, '3 + 98 = 101'),
    txt(100, 98, '… 50 pairs × 101 = 5050', { bold: true })],
};

// The diagram for an entry, or null. Never throws: a missing diagram just means a card without one.
export function visualFor(titleEn) {
  const f = DIAGRAMS[titleEn];
  if (!f) return null;
  return el('svg', { viewBox: '0 0 200 130', role: 'img', 'aria-label': titleEn, class: 'enc-visual' }, f());
}
export const VISUAL_TITLES = Object.keys(DIAGRAMS);
