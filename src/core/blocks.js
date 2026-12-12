// Code Studio engine (no DOM): a block program -> drawing commands + facts about what it drew.
// Turtle graphics (as in Logo and Scratch): the sprite walks, the pen draws, effects fire.
// Programs are plain data: { t: 'move', v: 50 } and { t: 'repeat', v: 4, b: [...] }.
import { L } from './i18n.js';

export const COLORS = { red: '#e5484d', orange: '#f5a524', yellow: '#e5c100', green: '#30a46c', blue: '#3e63dd', purple: '#8e4ec6', pink: '#e93d82', black: '#2b2f3a', rainbow: 'rainbow' };
export const COLOR_IDS = Object.keys(COLORS);
export const SHAPES = ['star', 'heart', 'circle', 'square', 'triangle'];
export const SHAPE_ICON = { star: '⭐', heart: '❤️', circle: '⚪', square: '⬜', triangle: '🔺' };

// cls = the first class the block appears in. Fewer blocks early keeps the screen calm.
export const BLOCKS = {
  move: { cls: 4, ico: '👣', name: L('move', 'चलो'), num: { min: 1, max: 300, def: 50, step: 10 }, cat: 'go' },
  turn: { cls: 4, ico: '↻', name: L('turn right', 'दाएँ मुड़ो'), num: { min: 1, max: 360, def: 90, step: 15 }, cat: 'go' },
  left: { cls: 4, ico: '↺', name: L('turn left', 'बाएँ मुड़ो'), num: { min: 1, max: 360, def: 90, step: 15 }, cat: 'go' },
  repeat: { cls: 4, ico: '🔁', name: L('repeat', 'दोहराओ'), num: { min: 1, max: 60, def: 4, step: 1 }, body: true, cat: 'ctl' },
  color: { cls: 4, ico: '🎨', name: L('pen colour', 'कलम का रंग'), choice: COLOR_IDS, def: 'blue', cat: 'pen' },
  size: { cls: 4, ico: '🖌️', name: L('pen size', 'कलम की मोटाई'), num: { min: 1, max: 12, def: 4, step: 1 }, cat: 'pen' },
  pen: { cls: 4, ico: '✏️', name: L('pen', 'कलम'), choice: ['up', 'down'], def: 'up', cat: 'pen' },
  stamp: { cls: 4, ico: '🖼️', name: L('stamp', 'ठप्पा'), choice: SHAPES, def: 'star', cat: 'fx' },
  spark: { cls: 4, ico: '✨', name: L('sparkle', 'चमक'), cat: 'fx' },
  glow: { cls: 4, ico: '🌌', name: L('background', 'पृष्ठभूमि'), choice: ['night', 'sky', 'sunset', 'mint', 'white'], def: 'night', cat: 'fx' },
  home: { cls: 4, ico: '🏠', name: L('go home', 'घर चलो'), cat: 'go' },
  setstep: { cls: 5, ico: '📏', name: L('set step to', 'कदम बनाओ'), num: { min: 1, max: 60, def: 5, step: 1 }, cat: 'var' },
  addstep: { cls: 5, ico: '➕', name: L('make step bigger by', 'कदम बढ़ाओ'), num: { min: -10, max: 30, def: 3, step: 1 }, cat: 'var' },
  movestep: { cls: 5, ico: '👟', name: L('move by step', 'कदम जितना चलो'), cat: 'var' },
  kaleido: { cls: 6, ico: '🔮', name: L('mirror copies', 'दर्पण प्रतिलिपि'), num: { min: 1, max: 12, def: 6, step: 1 }, cat: 'fx' },
};
export const BLOCK_IDS = Object.keys(BLOCKS);
export const CATS = { go: L('Move', 'चलो'), ctl: L('Loop', 'दोहराव'), pen: L('Pen', 'कलम'), fx: L('Effects', 'प्रभाव'), var: L('Step', 'कदम') };
export const BG = { night: '#10142b', sky: '#cfe8ff', sunset: '#ffb199', mint: '#d5f5e3', white: '#ffffff' };

export const LIMITS = { cmds: 3000, perList: 60, total: 150, depth: 3, trace: 4000 };
export const blocksFor = cls => BLOCK_IDS.filter(k => BLOCKS[k].cls <= cls);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function newBlock(t) {
  const d = BLOCKS[t]; if (!d) return null;
  const b = { t }; if (d.num) b.v = d.num.def; else if (d.choice) b.v = d.def;
  if (d.body) b.b = [];
  return b;
}

// Rebuild any program into one the engine accepts (also used for saved or typed-in data).
export function cleanProgram(p, depth = 0, budget = { n: LIMITS.total }) {
  const out = [];
  if (!Array.isArray(p)) return out;
  for (const b of p.slice(0, LIMITS.perList)) {
    if (budget.n <= 0 || !b || typeof b !== 'object' || !BLOCKS[b.t]) continue;
    const d = BLOCKS[b.t], n = { t: b.t }; budget.n--;
    if (d.num) n.v = clamp(Math.round(Number(b.v)) || d.num.def, d.num.min, d.num.max);
    else if (d.choice) n.v = d.choice.includes(b.v) ? b.v : d.def;
    if (d.body) n.b = depth + 1 < LIMITS.depth ? cleanProgram(b.b, depth + 1, budget) : [];
    out.push(n);
  }
  return out;
}
export function countBlocks(p) { let n = 0; for (const b of p) n += 1 + (b.b ? countBlocks(b.b) : 0); return n; }

const rad = d => d * Math.PI / 180;
export function compile(prog) {
  // trace: one pose per block the sprite runs ({ x, y, a, d: pen down, n: drawing commands so far, b: the block }).
  // The studio animates from it and lights up the running block; checks never read it.
  const o = { cmds: [], trace: [], lines: 0, stamps: 0, sparks: 0, colors: new Set(), shapes: new Set(), uses: new Set(), lens: [], depth: 0, kal: 1, maxKal: 1, turn: 0, over: false, closed: false, start: null, end: { x: 0, y: 0 } };
  let x = 0, y = 0, a = 0, down = true, col = 'blue', size = 4, step = 10, kal = 1, hue = 0;
  const push = c => { if (o.cmds.length >= LIMITS.cmds) { o.over = true; return false; } o.cmds.push(c); return true; };
  const hex = () => col === 'rainbow' ? `hsl(${(hue = (hue + 14) % 360)} 85% 55%)` : COLORS[col];
  const walk = (list, depth) => {
    o.depth = Math.max(o.depth, depth);
    for (const b of list) {
      if (o.over) return;
      o.uses.add(b.t);
      const pose = () => { if (o.trace.length < LIMITS.trace) o.trace.push({ x, y, a, d: down, n: o.cmds.length, b }); };
      switch (b.t) {
        case 'move': case 'movestep': {
          const d = b.t === 'move' ? b.v : step, nx = x + d * Math.sin(rad(a)), ny = y - d * Math.cos(rad(a));
          if (down) {
            if (!o.start) o.start = { x, y };
            if (!push({ k: 'line', x1: x, y1: y, x2: nx, y2: ny, c: hex(), w: size, kal })) return;
            o.lines++; o.lens.push(d); o.colors.add(col);
          }
          x = nx; y = ny; break;
        }
        case 'turn': a = (a + b.v) % 360; o.turn += b.v; break;
        case 'left': a = (a - b.v + 360) % 360; o.turn -= b.v; break;
        case 'color': col = b.v; break;
        case 'size': size = b.v; break;
        case 'pen': down = b.v === 'down'; break;
        case 'home': x = 0; y = 0; a = 0; break;
        case 'setstep': step = b.v; break;
        case 'addstep': step = clamp(step + b.v, 1, 400); break;
        case 'kaleido': kal = b.v; o.maxKal = Math.max(o.maxKal, kal); break;
        case 'glow': push({ k: 'bg', c: b.v }); break;
        case 'stamp': if (push({ k: 'stamp', x, y, shape: b.v, c: hex(), s: 10 + size * 3, a, kal })) { o.stamps++; o.shapes.add(b.v); o.colors.add(col); } break;
        case 'spark': if (push({ k: 'spark', x, y, c: hex(), kal })) o.sparks++; break;
        case 'repeat':
          pose();
          for (let i = 0; i < b.v && !o.over; i++) walk(b.b || [], depth + 1);
          break;
        default: break;
      }
      if (b.t !== 'repeat') pose();
    }
  };
  walk(Array.isArray(prog) ? prog : [], 0);
  o.kal = kal; o.end = { x, y };
  o.closed = !!o.start && o.lines >= 3 && Math.hypot(x - o.start.x, y - o.start.y) < 3;
  return o;
}

// ---- missions: each has a check on what the program drew and a worked answer ----
const B = (t, v, b) => (b ? { t, v, b } : v === undefined ? { t } : { t, v });
export const MISSIONS = [
  { id: 'line', cls: 4, ico: '👣', stars: 3, name: L('First steps', 'पहला कदम'), goal: L('Make the sprite draw a long line (at least 100 steps).', 'स्प्राइट से एक लंबी रेखा बनवाओ (कम से कम 100 कदम)।'), hint: L('Tap "move" and make the number big.', '"चलो" दबाओ और संख्या बड़ी करो।'),
    ok: o => o.lines >= 1 && Math.max(...o.lens) >= 100, sol: [B('move', 120)] },
  { id: 'square', cls: 4, ico: '⬜', stars: 5, name: L('The square', 'वर्ग'), goal: L('Draw a square using ONE repeat block.', 'एक ही दोहराओ ब्लॉक से वर्ग बनाओ।'), hint: L('A square has 4 sides and 4 turns of 90. Put move and turn inside repeat 4.', 'वर्ग में 4 भुजाएँ और 90 के 4 मोड़ होते हैं। दोहराओ 4 के अंदर चलो और मुड़ो रखो।'),
    ok: o => o.uses.has('repeat') && o.closed && o.lines === 4, sol: [B('repeat', 4, [B('move', 80), B('turn', 90)])] },
  { id: 'triangle', cls: 4, ico: '🔺', stars: 5, name: L('Triangle', 'त्रिभुज'), goal: L('Draw a closed triangle.', 'एक बंद त्रिभुज बनाओ।'), hint: L('3 sides. The three turns must add up to 360, so each turn is 120.', '3 भुजाएँ। तीनों मोड़ मिलकर 360 होते हैं, इसलिए हर मोड़ 120।'),
    ok: o => o.uses.has('repeat') && o.closed && o.lines === 3, sol: [B('repeat', 3, [B('move', 90), B('turn', 120)])] },
  { id: 'star', cls: 4, ico: '⭐', stars: 5, name: L('Star party', 'तारा पार्टी'), goal: L('Stamp at least 5 stars and add a sparkle.', 'कम से कम 5 तारे ठप्पा लगाओ और चमक जोड़ो।'), hint: L('Repeat: move, stamp star. Add the sparkle block somewhere.', 'दोहराओ: चलो, तारा ठप्पा। कहीं चमक ब्लॉक जोड़ो।'),
    ok: o => o.shapes.has('star') && o.stamps >= 5 && o.sparks >= 1, sol: [B('pen', 'up'), B('repeat', 6, [B('move', 40), B('stamp', 'star'), B('spark')])] },
  { id: 'circle', cls: 4, ico: '🌈', stars: 8, name: L('Rainbow circle', 'इंद्रधनुषी वृत्त'), goal: L('Draw a circle with the rainbow pen.', 'इंद्रधनुषी कलम से वृत्त बनाओ।'), hint: L('Many tiny steps: repeat 36 of (move 10, turn 10). Pick the rainbow colour first.', 'बहुत छोटे कदम: दोहराओ 36 (चलो 10, मुड़ो 10)। पहले इंद्रधनुष रंग चुनो।'),
    ok: o => o.closed && o.lines >= 24 && o.colors.has('rainbow'), sol: [B('color', 'rainbow'), B('repeat', 36, [B('move', 10), B('turn', 10)])] },
  { id: 'flower', cls: 4, ico: '🌸', stars: 8, name: L('Flower', 'फूल'), goal: L('Put a loop inside a loop: turn a shape around to make a flower.', 'दोहराव के अंदर दोहराव: एक आकार को घुमाकर फूल बनाओ।'), hint: L('Outer repeat 8: inside it repeat 4 (move, turn 90), then turn 45.', 'बाहर दोहराओ 8: उसके अंदर दोहराओ 4 (चलो, मुड़ो 90), फिर मुड़ो 45।'),
    ok: o => o.depth >= 2 && o.lines >= 24 && o.closed, sol: [B('color', 'pink'), B('repeat', 8, [B('repeat', 4, [B('move', 50), B('turn', 90)]), B('turn', 45)])] },
  { id: 'spiral', cls: 5, ico: '🌀', stars: 8, name: L('Growing spiral', 'बढ़ता सर्पिल'), goal: L('Make a spiral: the step must grow every time.', 'सर्पिल बनाओ: हर बार कदम बड़ा होना चाहिए।'), hint: L('Set step to 3. Repeat 40: move by step, turn 91, make step bigger by 2.', 'कदम 3 करो। दोहराओ 40: कदम जितना चलो, मुड़ो 91, कदम 2 बढ़ाओ।'),
    ok: o => o.uses.has('addstep') && o.uses.has('movestep') && o.lines >= 15 && o.lens[o.lens.length - 1] >= o.lens[0] * 2, sol: [B('setstep', 3), B('color', 'rainbow'), B('repeat', 40, [B('movestep'), B('turn', 91), B('addstep', 2)])] },
  { id: 'burst', cls: 5, ico: '💥', stars: 8, name: L('Firework burst', 'आतिशबाज़ी'), goal: L('Draw 12 rays from the centre, each ending in a sparkle.', 'केंद्र से 12 किरणें बनाओ, हर एक के अंत में चमक।'), hint: L('Repeat 12: move out, spark, go home, turn 30. Lift the pen on the way home.', 'दोहराओ 12: बाहर चलो, चमक, घर, मुड़ो 30। लौटते समय कलम उठाओ।'),
    ok: o => o.sparks >= 12 && o.lines >= 12, sol: [B('color', 'orange'), B('repeat', 12, [B('pen', 'down'), B('move', 90), B('spark'), B('pen', 'up'), B('home'), B('turn', 30)])] },
  { id: 'mirror', cls: 6, ico: '🔮', stars: 10, name: L('Kaleidoscope', 'बहुरूपदर्शी'), goal: L('Use mirror copies (6 or more) and draw a pattern that repeats around the centre.', 'दर्पण प्रतिलिपि (6 या अधिक) से केंद्र के चारों ओर दोहराता नमूना बनाओ।'), hint: L('Mirror copies 8, then draw a small curl: repeat 10 of (move 12, turn 20).', 'दर्पण प्रतिलिपि 8, फिर छोटी लट: दोहराओ 10 (चलो 12, मुड़ो 20)।'),
    ok: o => o.maxKal >= 6 && o.lines >= 8, sol: [B('kaleido', 8), B('color', 'rainbow'), B('pen', 'up'), B('move', 30), B('pen', 'down'), B('repeat', 10, [B('move', 12), B('turn', 20)])] },
  { id: 'art', cls: 6, ico: '🏆', stars: 15, name: L('Your masterpiece', 'तुम्हारी कलाकृति'), goal: L('Free art! At least 40 lines, 3 colours, a stamp and a sparkle. Surprise us.', 'खुली कला! कम से कम 40 रेखाएँ, 3 रंग, एक ठप्पा और एक चमक। हमें चौंकाओ।'), hint: L('Combine ideas: mirror copies + rainbow + stamp + spark inside a loop.', 'विचार मिलाओ: दर्पण + इंद्रधनुष + ठप्पा + चमक, एक दोहराव के अंदर।'),
    ok: o => o.lines >= 40 && (o.colors.size + (o.colors.has('rainbow') ? 2 : 0)) >= 3 && o.stamps >= 1 && o.sparks >= 1, sol: [B('glow', 'night'), B('kaleido', 6), B('color', 'rainbow'), B('repeat', 12, [B('repeat', 4, [B('move', 40), B('turn', 90)]), B('stamp', 'heart'), B('spark'), B('turn', 30)])] },
];
export const MISSION_ID = /^[a-z]{2,10}$/;
export const missionById = id => MISSIONS.find(m => m.id === id) || null;
export const missionsFor = cls => MISSIONS.filter(m => m.cls <= cls);
export const MISSION_IDS = MISSIONS.map(m => m.id);

// Stars only for the first time a mission is cleared.
export function complete(state, id, day) {
  const m = missionById(id); if (!m) return 0;
  const c = state.code || (state.code = { done: {}, gallery: [] });
  if (c.done[id]) return 0;
  c.done[id] = day; state.stars = (state.stars || 0) + m.stars; return m.stars;
}
// Star rating for one clear: 3 for code as short as the worked answer, 2 for a few blocks more, 1 otherwise.
// Only shown and remembered as a best; the reward stars above are still paid once.
export function rate(prog, id) {
  const m = missionById(id); if (!m) return 0;
  const n = countBlocks(cleanProgram(prog)), par = countBlocks(m.sol);
  return n <= par ? 3 : n <= par + 3 ? 2 : 1;
}
export function recordBest(state, id, r) {
  if (!missionById(id) || !(r >= 1 && r <= 3)) return false;
  const c = state.code || (state.code = { done: {}, gallery: [] }), b = c.best || (c.best = {});
  if ((b[id] || 0) >= r) return false;
  b[id] = r; return true;
}
export const parFor = id => { const m = missionById(id); return m ? countBlocks(m.sol) : 0; };
// Class-4+ coding skills in the skill map and the studio mission that practises the same idea.
export const SKILL_MISSION = { 'c.seq': 'line', 'c.loop_robot': 'square', 'c.vars': 'spiral', 'c.loop': 'flower' };
export const MISSION_SKILL = Object.fromEntries(Object.entries(SKILL_MISSION).map(([k, v]) => [v, k]));

// Gallery: the child's own programs (never pictures), kept on this device. Newest first, at most 8.
export const GALLERY_MAX = 8;
export function saveArt(state, name, prog, day) {
  const c = state.code || (state.code = { done: {}, gallery: [] }), g = c.gallery || (c.gallery = []);
  const p = cleanProgram(prog); name = String(name || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 30);
  if (!p.length || !name || g.length >= GALLERY_MAX) return false;
  g.unshift({ d: day, n: name, p }); return true;
}
export const deleteArt = (state, i) => { const g = state.code && state.code.gallery; if (g && g[i]) g.splice(i, 1); };
export const codeProgress = (state, cls) => { const list = missionsFor(cls), done = list.filter(m => state.code && state.code.done[m.id]).length; return { done, total: list.length }; };
