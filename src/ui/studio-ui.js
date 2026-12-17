// Code Studio: a game. Kachhu the turtle walks, draws, stamps and sparkles to the child's block program.
// The idea comes from Logo turtle graphics and Scratch-style blocks; the engine (core/blocks.js)
// is written for this app, so it stays offline, tiny and safe: no eval, no downloads, sounds made in code.
// Layout: phone = stage on top, code in the middle, block tray at the bottom; tablet = two columns;
// laptop = blocks | code | stage. All of it is CSS (style.css, "Code Studio"); the DOM keeps one order.
import { L } from '../core/i18n.js';
import { xtile } from './dom.js';
import { BLOCKS, CATS, BG, SHAPE_ICON, blocksFor, newBlock, compile, countBlocks, LIMITS, missionsFor, missionById, complete, codeProgress, cleanProgram, MISSION_SKILL, saveArt, deleteArt, GALLERY_MAX, rate, recordBest, parFor } from '../core/blocks.js';

const S = {
  title: L('Code Studio', 'कोड स्टूडियो'),
  intro: L('Hi, I am Kachhu the turtle! Give me blocks and I will draw. Change a number and watch the picture change.', 'नमस्ते, मैं कछुआ हूँ! मुझे ब्लॉक दो, मैं चित्र बनाऊँगा। कोई संख्या बदलो और चित्र बदलते देखो।'),
  locked: L('Code Studio opens in Class 4.', 'कोड स्टूडियो कक्षा 4 से खुलता है।'),
  back: L('Back', 'वापस'), run: L('Run', 'चलाओ'), stopRun: L('Stop', 'रोको'), clear: L('Clear', 'साफ़ करो'), clearAgain: L('Tap again to clear', 'साफ़ करने के लिए फिर दबाओ'), save: L('Save picture', 'चित्र सेव करो'),
  free: L('Free play', 'खुला खेल'), goal: L('Goal', 'लक्ष्य'), hint: L('Hint', 'संकेत'), answer: L('Show an answer', 'एक हल दिखाओ'),
  ghostOn: L('Goal shape on', 'लक्ष्य आकार दिखे'), ghostOff: L('Goal shape off', 'लक्ष्य आकार छिपा'),
  done: L('Mission complete!', 'मिशन पूरा!'), notYet: L('Not yet. Look at the dotted goal shape and try again.', 'अभी नहीं। बिंदीदार लक्ष्य आकार को देखो और फिर कोशिश करो।'),
  empty: L('My program is empty. Tap a block and I will start!', 'मेरा प्रोग्राम खाली है। कोई ब्लॉक दबाओ, मैं शुरू करूँगा!'),
  adding: L('New blocks go here', 'नए ब्लॉक यहाँ जुड़ेंगे'), inside: L('Add blocks inside', 'अंदर ब्लॉक जोड़ो'),
  tooLong: L('That is a lot of drawing! Lower a repeat number.', 'बहुत लंबा चित्र! कोई दोहराओ संख्या घटाओ।'),
  full: L('Too many blocks. Remove one first.', 'बहुत ज़्यादा ब्लॉक। पहले एक हटाओ।'), deep: L('Loops can go only 3 deep.', 'दोहराव बस 3 परत तक।'),
  missions: L('Missions', 'मिशन'), blocks: L('Blocks', 'ब्लॉक'), code: L('My code', 'मेरा कोड'),
  up: L('Move up', 'ऊपर'), down: L('Move down', 'नीचे'), del: L('Remove', 'हटाओ'), copy: L('Copy', 'नकल'), less: L('less', 'कम'), more: L('more', 'ज़्यादा'),
  speed: L('Speed', 'गति'), slow: L('slow', 'धीमा'), normal: L('normal', 'सामान्य'), fast: L('fast', 'तेज़'),
  sound: L('Sound', 'आवाज़'),
  next: L('Next mission', 'अगला मिशन'), again: L('Play again', 'फिर खेलो'), close: L('Close', 'बंद करो'),
  r3: L('Super coder! As short as it gets.', 'सुपर कोडर! सबसे छोटा कोड।'), r2: L('Great! Can you do it with fewer blocks?', 'बहुत बढ़िया! क्या कम ब्लॉक से कर सकते हो?'), r1: L('You did it! Now try it with fewer blocks for more stars.', 'तुमने कर दिखाया! ज़्यादा तारों के लिए कम ब्लॉक से करो।'),
  par: L('blocks for 3 stars', 'ब्लॉक में 3 तारे'), best: L('Your best', 'तुम्हारा सर्वश्रेष्ठ'), used: L('blocks used', 'ब्लॉक लगे'),
  gallery: L('My gallery', 'मेरी गैलरी'), galName: L('Name your art', 'अपनी कला का नाम'), galSave: L('Save to gallery', 'गैलरी में रखो'), galOpen: L('Open', 'खोलो'),
  galFull: L('Gallery is full. Remove one first.', 'गैलरी भरी है। पहले एक हटाओ।'), galEmpty: L('Nothing saved yet. Make something you love, name it and keep it.', 'अभी कुछ नहीं रखा। जो पसंद आए बनाओ, नाम दो और रख लो।'), galSaved: L('Saved to your gallery', 'गैलरी में रख लिया'),
  galNeed: L('Add some blocks and a name first.', 'पहले कुछ ब्लॉक और नाम डालो।'), related: L('Practise the matching skill', 'मिलता-जुलता कौशल अभ्यास करो'),
  tip: L('Tap a block in your code to pick it. New blocks go after it. Drag ⠿ to move it.', 'अपने कोड में किसी ब्लॉक को दबाकर चुनो। नए ब्लॉक उसके बाद जुड़ेंगे। ⠿ खींचकर उसे सरकाओ।'),
  stage: L('Drawing stage', 'चित्र का मंच'), cheer: L('Yay! We did it!', 'वाह! हमने कर दिखाया!'),
};
const BGN = { night: L('night', 'रात'), sky: L('sky', 'आसमान'), sunset: L('sunset', 'सूर्यास्त'), mint: L('mint', 'पुदीना'), white: L('white', 'सफ़ेद') };
const COLN = { red: L('red', 'लाल'), orange: L('orange', 'नारंगी'), yellow: L('yellow', 'पीला'), green: L('green', 'हरा'), blue: L('blue', 'नीला'), purple: L('purple', 'बैंगनी'), pink: L('pink', 'गुलाबी'), black: L('black', 'काला'), rainbow: L('rainbow', 'इंद्रधनुष') };
const SHN = { star: L('star', 'तारा'), heart: L('heart', 'दिल'), circle: L('circle', 'गोला'), square: L('square', 'वर्ग'), triangle: L('triangle', 'त्रिभुज') };
const PEN = { up: L('up', 'ऊपर'), down: L('down', 'नीचे') };
const CHOICE_NAME = { color: COLN, glow: BGN, stamp: SHN, pen: PEN };
const SPEEDS = ['slow', 'normal', 'fast'], SPEED_ICO = { slow: '🐢', normal: '🐇', fast: '⚡' };
const MS_PER = { slow: 260, normal: 80, fast: 14 }, MS_CAP = { slow: 30000, normal: 9000, fast: 2400 };
const SIZE = 360, C = SIZE / 2, GHOST = '#f5b400';

// ---- drawing ----
function star(g, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = Math.PI * i / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); }
function heart(g, r) { g.beginPath(); g.moveTo(0, r * 0.9); g.bezierCurveTo(-r * 1.3, r * 0.1, -r * 0.7, -r * 0.9, 0, -r * 0.3); g.bezierCurveTo(r * 0.7, -r * 0.9, r * 1.3, r * 0.1, 0, r * 0.9); g.closePath(); }
function shape(g, k, r) {
  if (k === 'star') star(g, r); else if (k === 'heart') heart(g, r);
  else if (k === 'circle') { g.beginPath(); g.arc(0, 0, r * 0.8, 0, 7); } else if (k === 'square') { g.beginPath(); g.rect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4); } else { g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.9, r * 0.7); g.lineTo(-r * 0.9, r * 0.7); g.closePath(); }
}
function copies(g, kal, fn) { const n = Math.max(1, kal); for (let i = 0; i < n; i++) { g.save(); g.translate(C, C); g.rotate(2 * Math.PI * i / n); fn(); g.restore(); } }
const dark = bg => bg === 'night';
function backdrop(g, bg, k) {
  g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = BG[bg] || BG.night; g.fillRect(0, 0, SIZE, SIZE);
  // A soft dot grid, 30 steps apart, so a child can count distances. The bigger dot is home.
  g.fillStyle = dark(bg) ? 'rgb(255 255 255 / .14)' : 'rgb(22 32 51 / .13)';
  for (let x = 0; x <= SIZE; x += 30) for (let y = 0; y <= SIZE; y += 30) { g.beginPath(); g.arc(x, y, x === C && y === C ? 3.2 : 1.4, 0, 7); g.fill(); }
}
function drawCmd(g, c, age, f = 1) {
  if (c.k === 'line') copies(g, c.kal, () => { g.strokeStyle = c.c; g.lineWidth = c.w; g.beginPath(); g.moveTo(c.x1, c.y1); g.lineTo(c.x1 + (c.x2 - c.x1) * f, c.y1 + (c.y2 - c.y1) * f); g.stroke(); });
  else if (c.k === 'stamp') copies(g, c.kal, () => { g.save(); g.translate(c.x, c.y); g.rotate(c.a * Math.PI / 180); g.scale(Math.max(0.05, f), Math.max(0.05, f)); shape(g, c.shape, c.s / 2); g.fillStyle = c.c; g.fill(); g.strokeStyle = 'rgb(255 255 255 / .8)'; g.lineWidth = 1.5; g.stroke(); g.restore(); });
  else if (c.k === 'spark') {
    const grow = Math.min(1, age / 14);
    copies(g, c.kal, () => { g.save(); g.translate(c.x, c.y); g.strokeStyle = c.c; g.lineWidth = 2; g.globalAlpha = age < 14 ? 1 - grow * 0.4 : 0.85;
      for (let r = 0; r < 8; r++) { const an = r * Math.PI / 4, r0 = 4 + grow * 6, r1 = 8 + grow * 18; g.beginPath(); g.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); g.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); g.stroke(); } g.restore(); });
  }
}
function paint(g, cmds, upto, bg, k, ghost) {
  backdrop(g, bg, k);
  if (ghost) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = dark(bg) ? 0.42 : 0.6; g.drawImage(ghost, 0, 0); g.restore(); g.setTransform(k, 0, 0, k, 0, 0); }
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < upto && i < cmds.length; i++) drawCmd(g, cmds[i], upto - i);
}
// Kachhu the turtle, drawn in code (no image files). Heading 0 points up, as in the engine.
function turtle(g, x, y, a, opt = {}) {
  const { pen = null, step = 0, joy = 0 } = opt, sw = Math.sin(step) * 2.5, s = 1 + joy * 0.3;
  g.save(); g.translate(C + x, C + y); g.rotate(a * Math.PI / 180); g.scale(s, s);
  g.lineWidth = 1.6; g.strokeStyle = '#1b4d24'; g.fillStyle = '#6cc070';
  for (const [lx, ly, ph] of [[-10, -7, 1], [10, -7, -1], [-10, 8, -1], [10, 8, 1]]) { g.beginPath(); g.ellipse(lx, ly + sw * ph, 4.2, 5.2, 0, 0, 7); g.fill(); g.stroke(); }
  g.beginPath(); g.moveTo(-2.5, 12); g.lineTo(0, 18); g.lineTo(2.5, 12); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.arc(0, -16, 6.5, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#fff'; for (const ex of [-2.6, 2.6]) { g.beginPath(); g.arc(ex, -18, 2, 0, 7); g.fill(); }
  g.fillStyle = '#162033'; for (const ex of [-2.6, 2.6]) { g.beginPath(); g.arc(ex, -18.6, 1.1, 0, 7); g.fill(); }
  g.fillStyle = '#2f8a3a'; g.beginPath(); g.ellipse(0, 1, 11.5, 13, 0, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = 'rgb(255 255 255 / .35)'; g.lineWidth = 1.3; g.beginPath();
  for (let i = 0; i < 6; i++) { const an = Math.PI / 3 * i; g.lineTo(Math.cos(an) * 5, 1 + Math.sin(an) * 5); } g.closePath(); g.stroke();
  for (let i = 0; i < 6; i++) { const an = Math.PI / 3 * i; g.beginPath(); g.moveTo(Math.cos(an) * 5, 1 + Math.sin(an) * 5); g.lineTo(Math.cos(an) * 10.5, 1 + Math.sin(an) * 12); g.stroke(); }
  if (pen) { g.fillStyle = pen; g.strokeStyle = '#162033'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 14, 3.4, 0, 7); g.fill(); g.stroke(); }
  g.restore();
}
const lerpA = (a, b, f) => a + (((b - a + 540) % 360) - 180) * f;

// ---- sound: tiny tones made in code, so nothing is downloaded ----
let ac = null;
function tone(freq, dur = 0.08, type = 'sine', vol = 0.05, delay = 0) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = ac || new AC(); if (ac.state === 'suspended') ac.resume();
    const t0 = ac.currentTime + delay, o = ac.createOscillator(), gn = ac.createGain();
    o.type = type; o.frequency.value = freq; gn.gain.setValueAtTime(vol, t0); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(gn); gn.connect(ac.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  } catch { /* sound is a bonus, never a failure */ }
}

const bh = x => (x.b ? 1 + Math.max(0, ...x.b.map(bh)) : 0);
// Survives going back and forth between screens.
let prog = [], mid = null, ins = null, sel = null, hintOn = false, ghostOn = true, speed = 'normal', cat = 'go';

export function createStudioUI(ctx) {
  const { getState, h, mount, go, header, nav, persist, toast, confetti, today, t, u, currentClass } = ctx;
  let raf = 0, g = null, canvas = null, ghost = null, k = 1, cmds = [], info = null, drag = null, suppress = false, galleryEl = null, editorEl = null, runBtn = null, winEl = null, clearArm = 0;
  const blockEl = new WeakMap(); let lit = null;

  const quiet = () => !!(getState().code && getState().code.quiet);
  const sfx = {
    pop: () => quiet() || tone(660, 0.07, 'triangle', 0.05),
    step: () => quiet() || tone(420 + Math.random() * 80, 0.035, 'sine', 0.025),
    stamp: () => quiet() || tone(880, 0.09, 'triangle', 0.045),
    spark: () => quiet() || (tone(1320, 0.12, 'sine', 0.03), tone(1760, 0.12, 'sine', 0.025, 0.06)),
    win: () => quiet() || [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.06, i * 0.11)),
    oops: () => quiet() || (tone(330, 0.12, 'sine', 0.04), tone(262, 0.16, 'sine', 0.04, 0.12)),
  };

  function halt() { if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf); raf = 0; light(null); setRunBtn(false); }
  function stop() { endDrag(); halt(); }
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = () => window.matchMedia && matchMedia('(max-width: 899px)').matches;

  function homeTile() {
    const st = getState(), cls = currentClass();
    if (cls < 4) return null;
    const p = codeProgress(st, cls);
    return xtile('studio', '🐢', u(S.title), `${p.done}/${p.total} ⭐`);
  }

  // ---- program state ----
  const findList = (list, want) => list === want || list.some(b => b.b && findList(b.b, want));
  const depthOf = (list, want, d = 0) => { if (list === want) return d; for (const b of list) if (b.b) { const r = depthOf(b.b, want, d + 1); if (r >= 0) return r; } return -1; };
  const holds = (list, b) => list.includes(b) || list.some(x => x.b && holds(x.b, b));
  const total = () => countBlocks(prog);
  function fixIns() {
    if (sel && !holds(prog, sel)) sel = null;
    if (!ins || !findList(prog, ins.list)) ins = { list: prog, at: prog.length };
    ins.at = Math.max(0, Math.min(ins.at, ins.list.length));
  }
  function recompute() {
    fixIns();
    info = compile(prog); cmds = info.cmds;
    let bg = 'night'; for (const c of cmds) if (c.k === 'bg') bg = c.c;
    info.bg = bg;
  }
  const HOME = { x: 0, y: 0, a: 0, d: true, n: 0 };
  const lastPose = () => { const tr = info && info.trace; return tr && tr.length ? tr[tr.length - 1] : HOME; };
  const penOf = p => (p.d ? (dark(info.bg) ? '#ffffff' : '#162033') : null);
  function still(joy = 0) {
    if (raf) halt();
    if (!g) return;
    paint(g, cmds, cmds.length + 99, info.bg, k, ghostOn ? ghost : null);
    const p = lastPose(); turtle(g, p.x, p.y, p.a, { pen: penOf(p), joy });
  }

  function setRunBtn(on) { if (runBtn) { runBtn.textContent = on ? `⏹ ${u(S.stopRun)}` : `▶ ${u(S.run)}`; runBtn.classList.toggle('running', on); } }
  function light(b) {
    const el = b ? blockEl.get(b) : null;
    if (lit && lit !== el) lit.classList.remove('running');
    if (el) el.classList.add('running');
    lit = el;
  }

  function play() {
    if (raf) { still(); return; }
    hideWin(); recompute(); say('');
    const tr = info.trace;
    if (!g || reduced() || !tr.length || typeof requestAnimationFrame !== 'function') { still(); return finishRun(); }
    setRunBtn(true);
    const ms = Math.max(4, Math.min(MS_PER[speed], MS_CAP[speed] / tr.length));
    let t0 = 0, lastI = -1;
    const frame = now => {
      if (!t0) t0 = now;
      const pos = (now - t0) / ms, i = Math.floor(pos), f = Math.min(1, pos - i);
      if (i >= tr.length) { halt(); still(); return finishRun(); }
      const cur = tr[i], prev = i ? tr[i - 1] : HOME;
      paint(g, cmds, prev.n, info.bg, k, ghostOn ? ghost : null);
      for (let j = prev.n; j < cur.n; j++) drawCmd(g, cmds[j], 1, cmds[j].k === 'spark' ? 1 : f);
      const moving = cur.x !== prev.x || cur.y !== prev.y;
      turtle(g, prev.x + (cur.x - prev.x) * f, prev.y + (cur.y - prev.y) * f, lerpA(prev.a, cur.a, f), { pen: penOf(cur), step: moving ? pos * Math.PI : 0 });
      if (i !== lastI) {
        lastI = i; if (speed !== 'fast') light(cur.b);
        const tp = cur.b.t;
        if (speed !== 'fast' || i % 8 === 0) { if (tp === 'stamp') sfx.stamp(); else if (tp === 'spark') sfx.spark(); else if (moving && speed !== 'fast') sfx.step(); }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }
  function finishRun() {
    const m = missionById(mid);
    if (info.over) { sfx.oops(); return say(u(S.tooLong), 'bad'); }
    if (!m) return say('');
    if (m.ok(info)) {
      const st = getState(), r = rate(prog, m.id), first = complete(st, m.id, today()), better = recordBest(st, m.id, r);
      if (first || better) persist();
      if (first) { confetti(50); toast(`+${m.stars} ⭐`); }
      sfx.win(); say(`✅ ${u(S.done)}`, 'good'); still(1); showWin(m, r);
    } else { sfx.oops(); say(u(S.notYet), 'bad'); }
  }
  function say(msg, kind) { const el = document.getElementById('mstat'); if (el) { el.textContent = msg; el.className = 'mstat' + (kind ? ' ' + kind : '') + (msg ? '' : ' quiet'); } }

  // ---- the mission-complete panel over the stage ----
  function hideWin() { if (winEl && !winEl.hidden) { winEl.hidden = true; winEl.replaceChildren(); } }
  function showWin(m, r) {
    if (!winEl) return;
    const list = missionsFor(currentClass()), st = getState(), at = list.indexOf(m);
    const nx = list.slice(at + 1).find(x => !(st.code && st.code.done[x.id])) || list[at + 1];
    const stars = [1, 2, 3].map(i => h('span', { class: 'wstar' + (i <= r ? ' on' : ''), style: `--i:${i}` }, '★'));
    const nextBtn = nx ? h('button', { class: 'btn primary', onclick: () => pick(nx.id) }, `${nx.ico} ${u(S.next)} ▶`) : null;
    winEl.replaceChildren(h('div', { class: 'wcard' },
      h('p', { class: 'wtitle' }, `🐢 ${u(S.cheer)}`),
      h('div', { class: 'wstars', role: 'img', 'aria-label': `${r} / 3 ★` }, stars),
      h('p', { class: 'small' }, u(r === 3 ? S.r3 : r === 2 ? S.r2 : S.r1)),
      h('p', { class: 'small muted' }, `${countBlocks(prog)} ${u(S.used)} · ${parFor(m.id)} ${u(S.par)}`),
      h('div', { class: 'wact' }, nextBtn, h('button', { class: 'btn', onclick: () => { hideWin(); say(''); still(); } }, nx ? u(S.again) : u(S.close)))));
    winEl.hidden = false;
    const f = nextBtn || winEl.querySelector('button'); if (f) f.focus({ preventScroll: true });
  }

  function save() {
    if (!canvas || !canvas.toBlob) return;
    canvas.toBlob(b => { if (!b) return; const url = URL.createObjectURL(b), a = h('a', { href: url, download: 'my-code-art.png' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); });
  }

  // ---- drag and drop (pointer events: mouse, pen and touch). Tapping still works, and so do the arrow buttons. ----
  const listOf = x => { let el = document.elementFromPoint(x.cx, x.cy); while (el && el !== document.body) { if (el._list) return el; el = el.parentElement; } return null; };
  function slot(box, y) {
    const rows = [...box.querySelectorAll(':scope > .blist > .blk, :scope > .blist > .cwrap')]; let i = 0;
    for (const r of rows) { const head = r.classList.contains('cwrap') ? r.firstElementChild : r, rc = head.getBoundingClientRect(); if (y > rc.top + rc.height / 2) i++; else break; }
    return { i, rows };
  }
  function endDrag() {
    if (!drag) return;
    window.removeEventListener('pointermove', onDragMove); window.removeEventListener('pointerup', onDragUp); window.removeEventListener('pointercancel', onDragCancel);
    drag.ghost && drag.ghost.remove(); drag.line && drag.line.remove(); drag = null;
  }
  function startDrag(ev, data, label, cls) {
    if (ev.button > 0) return;
    endDrag();
    drag = { data, label, cls, x: ev.clientX, y: ev.clientY, on: false, ghost: null, line: null, hit: null };
    window.addEventListener('pointermove', onDragMove); window.addEventListener('pointerup', onDragUp); window.addEventListener('pointercancel', onDragCancel);
  }
  function aim(cx, cy) {
    const box = listOf({ cx, cy }); drag.hit = null;
    if (!box) { drag.line.hidden = true; return; }
    const L2 = box._list(), { i, rows } = slot(box, cy), d = drag.data;
    const ok = d.kind === 'new' ? (!BLOCKS[d.t].body || depthOf(prog, L2) + 1 <= LIMITS.depth - 1)
      : (!(d.b.b && (d.b.b === L2 || findList(d.b.b, L2))) && depthOf(prog, L2) + bh(d.b) <= LIMITS.depth - 1);
    if (!ok) { drag.line.hidden = true; return; }
    drag.hit = { L: L2, i };
    const bc = box.getBoundingClientRect(), y = !rows.length ? bc.top + 4 : i < rows.length ? rows[i].getBoundingClientRect().top - 3 : rows[rows.length - 1].getBoundingClientRect().bottom + 3;
    drag.line.hidden = false; drag.line.style.top = `${y}px`; drag.line.style.left = `${bc.left}px`; drag.line.style.width = `${bc.width}px`;
  }
  function onDragMove(e) {
    if (!drag) return;
    if (!drag.on) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
      drag.on = true; drag.ghost = h('div', { class: `dragghost ${drag.cls}`, 'aria-hidden': 'true' }, drag.label); drag.line = h('div', { class: 'dropline', hidden: true, 'aria-hidden': 'true' });
      document.body.append(drag.ghost, drag.line);
    }
    e.preventDefault();
    drag.ghost.style.left = `${e.clientX + 8}px`; drag.ghost.style.top = `${e.clientY + 8}px`;
    aim(e.clientX, e.clientY);
  }
  function onDragUp() {
    if (!drag) return;
    const was = drag.on, hit = drag.hit, d = drag.data; endDrag();
    if (!was) return;
    suppress = true; setTimeout(() => { suppress = false; }, 0);
    if (!hit) return;
    let { L: L2, i } = hit;
    if (d.kind === 'new') {
      if (total() >= LIMITS.total) return toast(u(S.full));
      const b = newBlock(d.t); L2.splice(i, 0, b); placeAfter(b, L2); sfx.pop();
    } else {
      const from = d.from, k2 = from.indexOf(d.b); if (k2 < 0) return;
      from.splice(k2, 1); if (from === L2 && k2 < i) i--; L2.splice(i, 0, d.b); placeAfter(d.b, L2);
    }
    changed();
  }
  function onDragCancel() { endDrag(); }

  // ---- block editor ----
  // After a block is added or picked, the next one goes right after it (or inside it, for a loop).
  function placeAfter(b, list) { sel = b; ins = b.b ? { list: b.b, at: b.b.length } : { list, at: list.indexOf(b) + 1 }; }
  function changed(soft) { hideWin(); recompute(); still(); if (!soft) redrawEditor(); }
  function add(tp) {
    fixIns();
    if (total() >= LIMITS.total) return toast(u(S.full));
    if (BLOCKS[tp].body && depthOf(prog, ins.list) >= LIMITS.depth - 1) return toast(u(S.deep));
    const b = newBlock(tp); ins.list.splice(ins.at, 0, b); placeAfter(b, ins.list); sfx.pop();
    changed();
    const el = blockEl.get(b);
    if (el) { el.classList.add('fresh'); if (el.scrollIntoView && !narrow()) el.scrollIntoView({ block: 'nearest' }); }
  }
  function choose(list, b) {
    if (sel === b) { sel = null; ins = { list: prog, at: prog.length }; } else placeAfter(b, list);
    redrawEditor();
  }

  function numCtl(b) {
    const d = BLOCKS[b.t].num, nm = u(BLOCKS[b.t].name), val = h('b', { 'aria-live': 'polite' }, String(b.v));
    const bump = s => { const v = Math.max(d.min, Math.min(d.max, b.v + s * d.step)); if (v === b.v) return; b.v = v; val.textContent = String(v); changed(true); };
    // Tap to change by one step; press and hold to keep changing.
    const btn = (s, txt, lab) => {
      let tm = 0, held = false;
      const end = () => { clearTimeout(tm); clearInterval(tm); tm = 0; };
      return h('button', { class: 'bt', 'aria-label': `${nm}: ${lab}`,
        onpointerdown: () => { held = false; end(); tm = setTimeout(() => { held = true; tm = setInterval(() => bump(s), 90); }, 420); },
        onpointerup: end, onpointerleave: end, onpointercancel: end,
        onclick: () => { if (held) { held = false; return; } bump(s); } }, txt);
    };
    return h('span', { class: 'numctl' }, btn(-1, '−', u(S.less)), val, btn(1, '+', u(S.more)));
  }
  function choiceCtl(b) {
    const d = BLOCKS[b.t], names = CHOICE_NAME[b.t];
    return h('select', { 'aria-label': u(d.name), onchange: e => { b.v = e.target.value; changed(true); } },
      d.choice.map(c => h('option', { value: c, selected: c === b.v }, `${b.t === 'stamp' ? SHAPE_ICON[c] + ' ' : ''}${t(names[c])}`)));
  }
  function actions(list, i) {
    const b = list[i];
    return h('span', { class: 'bact' },
      h('button', { class: 'bt', 'aria-label': u(S.up), disabled: i === 0, onclick: () => { [list[i - 1], list[i]] = [list[i], list[i - 1]]; placeAfter(b, list); changed(); } }, '↑'),
      h('button', { class: 'bt', 'aria-label': u(S.down), disabled: i === list.length - 1, onclick: () => { [list[i + 1], list[i]] = [list[i], list[i + 1]]; placeAfter(b, list); changed(); } }, '↓'),
      h('button', { class: 'bt', 'aria-label': u(S.copy), onclick: () => {
        const c = cleanProgram([b])[0]; if (!c) return;
        if (total() + countBlocks([c]) > LIMITS.total) return toast(u(S.full));
        list.splice(i + 1, 0, c); placeAfter(c, list); sfx.pop(); changed();
      } }, '⧉'),
      h('button', { class: 'bt del', 'aria-label': u(S.del), onclick: () => { list.splice(i, 1); sel = null; ins = { list, at: i }; changed(); } }, '🗑'));
  }
  const caret = () => h('div', { class: 'caret', 'aria-hidden': 'true' }, `＋ ${u(S.adding)}`);
  function row(list, i, depth) {
    const b = list[i], d = BLOCKS[b.t], on = sel === b, nm = t(d.name);
    const head = h('div', { class: `blk c-${d.cat}${on ? ' sel' : ''}` },
      h('span', { class: 'grip', 'aria-hidden': 'true', onpointerdown: e => startDrag(e, { kind: 'move', b, from: list }, `${d.ico} ${nm}`, `c-${d.cat}`) }, '⠿'),
      h('button', { class: 'bsel', 'aria-pressed': String(on), onclick: () => choose(list, b) }, h('span', { class: 'bico', 'aria-hidden': 'true' }, d.ico), h('span', { class: 'bname' }, nm)),
      d.num ? numCtl(b) : d.choice ? choiceCtl(b) : null,
      on ? actions(list, i) : null);
    blockEl.set(b, head);
    if (!b.b) return head;
    const body = h('div', { class: 'cbody' + (ins && ins.list === b.b ? ' tgt' : '') }, listView(b.b, depth + 1)); body._list = () => b.b;
    return h('div', { class: `cwrap c-${d.cat}` }, head, body, h('div', { class: 'cfoot', 'aria-hidden': 'true' }));
  }
  function listView(list, depth = 0) {
    const here = ins && ins.list === list;
    if (!list.length) return depth ? h('p', { class: 'slot' + (here ? ' tgt' : '') }, here ? `＋ ${u(S.inside)}` : '…')
      : h('div', { class: 'empty' }, h('span', { class: 'eturtle', 'aria-hidden': 'true' }, '🐢'), h('span', {}, u(S.empty)));
    const kids = list.map((_, i) => row(list, i, depth));
    if (here && sel) kids.splice(ins.at, 0, caret());
    return h('div', { class: 'blist' }, kids);
  }
  function redrawEditor() {
    if (!editorEl || !editorEl.isConnected) return;
    light(null);
    editorEl.replaceChildren(listView(prog));
    const n = document.getElementById('cs-count'); if (n) n.textContent = `${total()}/${LIMITS.total}`;
  }

  function palette(cls) {
    const ids = blocksFor(cls), cats = [...new Set(ids.map(x => BLOCKS[x].cat))];
    if (!cats.includes(cat)) cat = cats[0];
    const groups = cats.map(c => h('div', { class: `pgroup c-${c}${c === cat ? ' on' : ''}`, 'data-cat': c },
      h('span', { class: 'plabel' }, u(CATS[c])),
      h('div', { class: 'prow' }, ids.filter(x => BLOCKS[x].cat === c).map(x => h('button', { class: `pbtn c-${c}`,
        onpointerdown: e => startDrag(e, { kind: 'new', t: x }, `${BLOCKS[x].ico} ${t(BLOCKS[x].name)}`, `c-${c}`),
        onclick: () => { if (suppress) { suppress = false; return; } add(x); } }, h('span', { class: 'bico', 'aria-hidden': 'true' }, BLOCKS[x].ico), h('span', {}, t(BLOCKS[x].name)))))));
    const tabs = h('div', { class: 'ptabs', role: 'group', 'aria-label': u(S.blocks) }, cats.map(c => h('button', { class: `ptab c-${c}${c === cat ? ' on' : ''}`, 'aria-pressed': String(c === cat), onclick: e => {
      cat = c; for (const x of e.currentTarget.parentElement.children) { const on = x === e.currentTarget; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); }
      for (const gp of groups) gp.classList.toggle('on', gp.dataset.cat === c);
    } }, u(CATS[c]))));
    return [tabs, h('div', { class: 'palette' }, groups)];
  }

  // ---- the quest path: every mission as a stop on a trail ----
  function questPath(cls) {
    const st = getState(), list = missionsFor(cls), done = id => !!(st.code && st.code.done[id]), best = id => (st.code && st.code.best && st.code.best[id]) || 1;
    const nextId = (list.find(m => !done(m.id)) || {}).id;
    const node = (id, ico, name, extra) => h('button', { class: 'qnode' + (mid === id ? ' on' : '') + (extra || ''), 'aria-pressed': String(mid === id), onclick: () => pick(id) },
      h('span', { class: 'qdot', 'aria-hidden': 'true' }, ico), h('span', { class: 'qname' }, name));
    return h('nav', { class: 'qpath', 'aria-label': u(S.missions) },
      node(null, '🎈', u(S.free), ' free'),
      list.map((m, i) => {
        const ok = done(m.id), n = node(m.id, ok ? '✔' : m.ico, `${i + 1}. ${t(m.name)}`, (ok ? ' done' : '') + (m.id === nextId ? ' next' : ''));
        n.append(h('span', { class: 'qstars' }, ok ? '★'.repeat(best(m.id)) + '☆'.repeat(3 - best(m.id)) : `${m.stars} ⭐`));
        return n;
      }));
  }
  function pick(id) { mid = id; hintOn = false; ghostOn = true; go('studio'); }

  function relatedBtn(m) {
    const id = MISSION_SKILL[m.id], sk = id && ctx.getSkills && ctx.getSkills().find(x => x.id === id);
    return sk ? h('button', { class: 'btn small ghost', onclick: () => ctx.startSkill(sk.id) }, `🎯 ${u(S.related)}`) : null;
  }
  function guide(m, done) {
    const st = getState(), best = m && st.code && st.code.best && st.code.best[m.id];
    const ghostBtn = m && m.id !== 'art' ? h('button', { class: 'btn small', 'aria-pressed': String(ghostOn), onclick: e => {
      ghostOn = !ghostOn; const el = e.currentTarget; el.setAttribute('aria-pressed', String(ghostOn)); el.textContent = `👻 ${u(ghostOn ? S.ghostOn : S.ghostOff)}`; still();
    } }, `👻 ${u(ghostOn ? S.ghostOn : S.ghostOff)}`) : null;
    const bubble = m
      ? h('div', { class: 'bubble' },
        h('p', { class: 'gtitle' }, h('b', {}, `${m.ico} ${t(m.name)}`), h('span', { class: 'gstars' }, done ? `${u(S.best)}: ${'★'.repeat(best || 1)}${'☆'.repeat(3 - (best || 1))}` : `+${m.stars} ⭐`)),
        h('p', { class: 'ggoal' }, h('b', {}, `${u(S.goal)}: `), t(m.goal)),
        hintOn ? h('p', { class: 'ghint' }, `💡 ${t(m.hint)}`) : null,
        h('div', { class: 'gbtns' },
          h('button', { class: 'btn small', 'aria-pressed': String(hintOn), onclick: () => { hintOn = !hintOn; go('studio'); } }, `💡 ${u(S.hint)}`),
          ghostBtn,
          hintOn ? h('button', { class: 'btn small ghost', onclick: () => { prog = cleanProgram(m.sol); ins = null; sel = null; go('studio'); } }, `🆘 ${u(S.answer)}`) : null,
          relatedBtn(m)))
      : h('div', { class: 'bubble' }, h('p', {}, u(S.intro)), h('p', { class: 'small muted' }, u(S.tip)));
    return h('section', { class: 'cs-guide' }, h('span', { class: 'gturtle', 'aria-hidden': 'true' }, '🐢'), bubble);
  }

  function thumb(p) {
    const c = h('canvas', { width: String(SIZE), height: String(SIZE), class: 'thumb', 'aria-hidden': 'true' }), g2 = c.getContext ? c.getContext('2d') : null;
    if (g2) { const o = compile(p); let bg = 'night'; for (const x of o.cmds) if (x.k === 'bg') bg = x.c; paint(g2, o.cmds, o.cmds.length + 99, bg, 1, null); }
    return c;
  }
  function redrawGallery() {
    if (!galleryEl) return;
    const st = getState(), list = (st.code && st.code.gallery) || [], open = galleryEl.open;
    const nm = h('input', { type: 'text', maxlength: '30', 'aria-label': u(S.galName), placeholder: u(S.galName) });
    galleryEl.replaceChildren(h('summary', {}, h('b', {}, `🖼️ ${u(S.gallery)} (${list.length}/${GALLERY_MAX})`)),
      h('form', { class: 'row', onsubmit: ev => {
        ev.preventDefault();
        if (list.length >= GALLERY_MAX) return toast(u(S.galFull));
        if (!saveArt(st, nm.value, prog, today())) return toast(u(S.galNeed));
        persist(); toast(`🖼️ ${u(S.galSaved)}`); redrawGallery();
      } }, nm, h('button', { class: 'btn small', type: 'submit' }, u(S.galSave))),
      list.length ? h('div', { class: 'gal-grid' }, list.map((a, i) => h('figure', { class: 'gal-item' }, thumb(a.p), h('figcaption', {}, h('b', {}, a.n), h('small', { class: 'muted' }, ` ${a.d}`)),
        h('div', { class: 'row' },
          h('button', { class: 'btn small', onclick: () => { prog = cleanProgram(a.p); ins = null; sel = null; mid = null; go('studio'); } }, u(S.galOpen)),
          h('button', { class: 'btn small ghost', 'aria-label': `${u(S.del)}: ${a.n}`, onclick: () => { deleteArt(st, i); persist(); redrawGallery(); } }, '✕'))))) : h('p', { class: 'muted small' }, u(S.galEmpty)));
    galleryEl.open = open;
  }

  // The goal picture, drawn once as a dotted golden shape that sits under the child's own drawing.
  function makeGhost(m) {
    if (!m || m.id === 'art') return null;
    const c = document.createElement('canvas'); c.width = c.height = Math.round(SIZE * k);
    const gg = c.getContext ? c.getContext('2d') : null; if (!gg) return null;
    gg.setTransform(k, 0, 0, k, 0, 0); gg.lineCap = 'round'; gg.lineJoin = 'round'; gg.setLineDash([2, 9]);
    for (const x of compile(cleanProgram(m.sol)).cmds) if (x.k !== 'bg') drawCmd(gg, { ...x, c: GHOST, w: Math.max(4, (x.w || 0) + 3) }, 99);
    return c;
  }

  function viewStudio(startMission) {
    stop();
    if (startMission !== undefined && missionById(startMission)) { mid = startMission; hintOn = false; ghostOn = true; }
    const st = getState(), cls = currentClass();
    if (cls < 4) { mount(header(), h('main', { class: 'wrap' }, h('button', { class: 'btn ghost small', onclick: () => go('home') }, `← ${u(S.back)}`), h('section', { class: 'card' }, h('h1', {}, `🐢 ${u(S.title)}`), h('p', {}, u(S.locked)))), nav('home')); return; }
    if (mid && !missionsFor(cls).some(m => m.id === mid)) mid = null;
    prog = cleanProgram(prog); ins = null; sel = null;
    k = Math.min(3, Math.max(1, Math.round((window.devicePixelRatio || 1) * 2) / 2));
    canvas = h('canvas', { width: String(SIZE * k), height: String(SIZE * k), class: 'stage', role: 'img', 'aria-label': u(S.stage) });
    g = canvas.getContext ? canvas.getContext('2d') : null;
    editorEl = h('div', { class: 'editor' }); editorEl._list = () => prog;
    const m = missionById(mid), done = !!(m && st.code && st.code.done[m.id]);
    ghost = g ? makeGhost(m) : null;
    winEl = h('div', { class: 'cs-win', hidden: true });
    runBtn = h('button', { class: 'btn primary runbtn', onclick: () => play() }, `▶ ${u(S.run)}`);
    const spBtn = h('button', { class: 'btn small', 'aria-label': `${u(S.speed)}: ${u(S[speed])}`, onclick: e => {
      speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]; const el = e.currentTarget;
      el.textContent = `${SPEED_ICO[speed]} ${u(S[speed])}`; el.setAttribute('aria-label', `${u(S.speed)}: ${u(S[speed])}`);
    } }, `${SPEED_ICO[speed]} ${u(S[speed])}`);
    const sndBtn = h('button', { class: 'btn small', 'aria-pressed': String(!quiet()), 'aria-label': u(S.sound), onclick: e => {
      const c = st.code || (st.code = { done: {}, gallery: [] }); c.quiet = !c.quiet; persist();
      e.currentTarget.textContent = c.quiet ? '🔇' : '🔊'; e.currentTarget.setAttribute('aria-pressed', String(!c.quiet)); sfx.pop();
    } }, quiet() ? '🔇' : '🔊');
    const clearBtn = h('button', { class: 'btn small', onclick: e => {
      const el = e.currentTarget;
      if (prog.length && Date.now() - clearArm > 3000) { clearArm = Date.now(); el.textContent = `↺ ${u(S.clearAgain)}`; setTimeout(() => { if (el.isConnected) el.textContent = `↺ ${u(S.clear)}`; }, 3000); return; }
      clearArm = 0; el.textContent = `↺ ${u(S.clear)}`; prog = []; ins = null; sel = null; say(''); changed();
    } }, `↺ ${u(S.clear)}`);
    const [tabs, pal] = palette(cls);

    mount(header(), h('main', { class: 'wrap studio' },
      h('div', { class: 'cs-top' },
        h('button', { class: 'btn ghost small', onclick: () => { stop(); go('home'); } }, `← ${u(S.back)}`),
        h('h1', { class: 'page-h' }, `🐢 ${u(S.title)}`), sndBtn),
      questPath(cls),
      h('div', { class: 'cs-grid' },
        h('div', { class: 'cs-left' },
          guide(m, done),
          h('section', { class: 'cs-play' },
            h('div', { class: 'cs-stage' }, canvas, h('p', { id: 'mstat', class: 'mstat quiet', role: 'status' }), winEl),
            h('div', { class: 'cs-ctl' }, runBtn, spBtn, clearBtn, h('button', { class: 'btn small', 'aria-label': u(S.save), onclick: save }, '📷')))),
        h('div', { class: 'cs-right' },
          h('section', { class: 'cs-code', 'aria-label': u(S.code) }, h('h2', { class: 'cs-h' }, `📜 ${u(S.code)} `, h('small', { id: 'cs-count', class: 'muted' })), editorEl),
          h('section', { class: 'cs-blocks', 'aria-label': u(S.blocks) }, h('h2', { class: 'cs-h' }, `🧩 ${u(S.blocks)}`), tabs, pal))),
      galleryEl = h('details', { class: 'card gallery' })), nav('home'));
    redrawGallery();
    recompute(); redrawEditor(); if (g) still();
  }

  return { viewStudio, homeTile, stop };
}
