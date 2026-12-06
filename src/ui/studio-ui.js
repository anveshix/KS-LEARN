// Code Studio: snap blocks together and watch the sprite draw, sparkle and mirror on the stage.
// The idea comes from Logo turtle graphics and Scratch-style blocks; the engine (core/blocks.js)
// is written for this app, so it stays offline, tiny and safe: no eval, no downloads.
import { L } from '../core/i18n.js';
import { xtile } from './dom.js';
import { BLOCKS, BLOCK_IDS, CATS, COLORS, BG, SHAPE_ICON, blocksFor, newBlock, compile, countBlocks, LIMITS, missionsFor, missionById, complete, codeProgress, cleanProgram, MISSION_SKILL, saveArt, deleteArt, GALLERY_MAX } from '../core/blocks.js';

const S = {
  title: L('Code Studio', 'कोड स्टूडियो'),
  intro: L('Snap blocks together. The sprite draws what you tell it. Change a number and the picture changes at once.', 'ब्लॉक जोड़ो। स्प्राइट वही बनाता है जो तुम कहो। संख्या बदलो, चित्र तुरंत बदल जाता है।'),
  locked: L('Code Studio opens in Class 4.', 'कोड स्टूडियो कक्षा 4 से खुलता है।'),
  back: L('Back', 'वापस'), run: L('▶ Run', '▶ चलाओ'), clear: L('Clear', 'साफ़ करो'), save: L('Save picture', 'चित्र सेव करो'),
  free: L('Free play', 'खुला खेल'), goal: L('Goal', 'लक्ष्य'), hint: L('Hint', 'संकेत'), answer: L('Show an answer', 'एक हल दिखाओ'),
  done: L('Mission complete!', 'मिशन पूरा!'), notYet: L('Not yet. Run it and compare with the goal.', 'अभी नहीं। चलाकर लक्ष्य से मिलाओ।'),
  empty: L('Tap a block below to start.', 'शुरू करने के लिए नीचे कोई ब्लॉक दबाओ।'),
  adding: L('New blocks go here', 'नए ब्लॉक यहाँ जुड़ेंगे'), here: L('Add inside', 'अंदर जोड़ो'),
  tooLong: L('That is a lot of drawing! Lower a repeat number.', 'बहुत लंबा चित्र! कोई दोहराओ संख्या घटाओ।'),
  full: L('Too many blocks. Remove one first.', 'बहुत ज़्यादा ब्लॉक। पहले एक हटाओ।'),
  missions: L('Missions', 'मिशन'), blocks: L('Blocks', 'ब्लॉक'),
  tile: L('Draw with code', 'कोड से चित्र बनाओ'),
  up: L('Move up', 'ऊपर'), down: L('Move down', 'नीचे'), del: L('Remove', 'हटाओ'), less: L('less', 'कम'), more: L('more', 'ज़्यादा'),
  stars: L('stars', 'तारे'),
  gallery: L('My gallery', 'मेरी गैलरी'), galName: L('Name your art', 'अपनी कला का नाम'), galSave: L('Save to gallery', 'गैलरी में रखो'), galOpen: L('Open', 'खोलो'),
  galFull: L('Gallery is full. Remove one first.', 'गैलरी भरी है। पहले एक हटाओ।'), galEmpty: L('Nothing saved yet. Make something you love, name it and keep it.', 'अभी कुछ नहीं रखा। जो पसंद आए बनाओ, नाम दो और रख लो।'), galSaved: L('Saved to your gallery', 'गैलरी में रख लिया'),
  galNeed: L('Add some blocks and a name first.', 'पहले कुछ ब्लॉक और नाम डालो।'), related: L('Practise the matching skill', 'मिलता-जुलता कौशल अभ्यास करो'), drag: L('Tip: drag a block into the program, or tap it.', 'सुझाव: ब्लॉक को खींचकर प्रोग्राम में रखो, या दबाओ।'),
};
const BGN = { night: L('night', 'रात'), sky: L('sky', 'आसमान'), sunset: L('sunset', 'सूर्यास्त'), mint: L('mint', 'पुदीना'), white: L('white', 'सफ़ेद') };
const COLN = { red: L('red', 'लाल'), orange: L('orange', 'नारंगी'), yellow: L('yellow', 'पीला'), green: L('green', 'हरा'), blue: L('blue', 'नीला'), purple: L('purple', 'बैंगनी'), pink: L('pink', 'गुलाबी'), black: L('black', 'काला'), rainbow: L('rainbow', 'इंद्रधनुष') };
const SHN = { star: L('star', 'तारा'), heart: L('heart', 'दिल'), circle: L('circle', 'गोला'), square: L('square', 'वर्ग'), triangle: L('triangle', 'त्रिभुज') };
const PEN = { up: L('up', 'ऊपर'), down: L('down', 'नीचे') };
const CHOICE_NAME = { color: COLN, glow: BGN, stamp: SHN, pen: PEN };
const SIZE = 360, C = SIZE / 2;

// ---- drawing ----
function star(g, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = Math.PI * i / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); }
function heart(g, r) { g.beginPath(); g.moveTo(0, r * 0.9); g.bezierCurveTo(-r * 1.3, r * 0.1, -r * 0.7, -r * 0.9, 0, -r * 0.3); g.bezierCurveTo(r * 0.7, -r * 0.9, r * 1.3, r * 0.1, 0, r * 0.9); g.closePath(); }
function shape(g, k, r) {
  if (k === 'star') star(g, r); else if (k === 'heart') heart(g, r);
  else if (k === 'circle') { g.beginPath(); g.arc(0, 0, r * 0.8, 0, 7); } else if (k === 'square') { g.beginPath(); g.rect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4); } else { g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.9, r * 0.7); g.lineTo(-r * 0.9, r * 0.7); g.closePath(); }
}
function copies(g, kal, fn) { const n = Math.max(1, kal); for (let i = 0; i < n; i++) { g.save(); g.translate(C, C); g.rotate(2 * Math.PI * i / n); fn(); g.restore(); } }
function paint(g, cmds, upto, bg) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = BG[bg] || BG.night; g.fillRect(0, 0, SIZE, SIZE);
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < upto && i < cmds.length; i++) {
    const c = cmds[i];
    if (c.k === 'line') copies(g, c.kal, () => { g.strokeStyle = c.c; g.lineWidth = c.w; g.beginPath(); g.moveTo(c.x1, c.y1); g.lineTo(c.x2, c.y2); g.stroke(); });
    else if (c.k === 'stamp') copies(g, c.kal, () => { g.save(); g.translate(c.x, c.y); g.rotate(c.a * Math.PI / 180); shape(g, c.shape, c.s / 2); g.fillStyle = c.c; g.fill(); g.strokeStyle = 'rgb(255 255 255 / .8)'; g.lineWidth = 1.5; g.stroke(); g.restore(); });
    else if (c.k === 'spark') {
      const age = upto - i, grow = Math.min(1, age / 14);
      copies(g, c.kal, () => { g.save(); g.translate(c.x, c.y); g.strokeStyle = c.c; g.lineWidth = 2; g.globalAlpha = age < 14 ? 1 - grow * 0.4 : 0.85;
        for (let r = 0; r < 8; r++) { const an = r * Math.PI / 4, r0 = 4 + grow * 6, r1 = 8 + grow * 18; g.beginPath(); g.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); g.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); g.stroke(); } g.restore(); });
    }
  }
}
function sprite(g, cmds, upto) {
  let c = null; for (let i = Math.min(upto, cmds.length) - 1; i >= 0; i--) if (cmds[i].k === 'line') { c = cmds[i]; break; }
  if (!c) return;
  const an = Math.atan2(c.y2 - c.y1, c.x2 - c.x1);
  g.save(); g.translate(C + c.x2, C + c.y2); g.rotate(an + Math.PI / 2); g.fillStyle = '#fff'; g.strokeStyle = '#162033'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 9); g.lineTo(0, 5); g.lineTo(-8, 9); g.closePath(); g.fill(); g.stroke(); g.restore();
}

const bh = x => (x.b ? 1 + Math.max(0, ...x.b.map(bh)) : 0);
let prog = [], mid = null, target = null, bgNow = 'night', hintOn = false, result = null; // survives going back and forth between screens

export function createStudioUI(ctx) {
  const { getState, h, mount, go, header, nav, persist, toast, confetti, today, t, u, currentClass } = ctx;
  let raf = 0, g = null, canvas = null, cmds = [], info = null, drag = null, suppress = false, galleryEl = null;

  function stop() { endDrag(); if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf); raf = 0; }
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function homeTile() {
    const st = getState(), cls = currentClass();
    if (cls < 4) return null;
    const p = codeProgress(st, cls);
    return xtile('studio', '🎨', u(S.title), `${p.done}/${p.total}`);
  }

  function recompute() {
    if (!target || !findList(prog, target)) target = prog;
    info = compile(prog); cmds = info.cmds;
    bgNow = 'night'; for (const c of cmds) if (c.k === 'bg') bgNow = c.c;
  }
  const findList = (list, want) => list === want || list.some(b => b.b && findList(b.b, want));
  function still() { stop(); if (g) { paint(g, cmds, cmds.length + 99, bgNow); } }

  function play() {
    stop(); recompute(); result = null;
    const fin = () => { paint(g, cmds, cmds.length + 99, bgNow); finishRun(); };
    if (reduced() || !cmds.length) return fin();
    const per = Math.max(1, Math.ceil(cmds.length / 150)); let i = 0;
    const frame = () => {
      i = Math.min(cmds.length, i + per); paint(g, cmds, i, bgNow); sprite(g, cmds, i);
      if (i < cmds.length) raf = requestAnimationFrame(frame); else { raf = 0; setTimeout(() => { if (canvas && canvas.isConnected) fin(); }, 450); }
    };
    frame();
  }
  function finishRun() {
    const m = missionById(mid);
    if (info.over) return say(u(S.tooLong));
    if (!m) return say('');
    if (m.ok(info)) {
      const first = complete(getState(), m.id, today());
      if (first) { persist(); confetti(40); toast(`+${m.stars} ⭐`); }
      result = true; say(`✅ ${u(S.done)}`, true);
    } else { result = false; say(u(S.notYet)); }
  }
  function say(msg, good) { const el = document.getElementById('mstat'); if (el) { el.textContent = msg; el.className = 'mstat' + (good ? ' good' : ''); } }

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
  function startDrag(ev, data, label) {
    if (ev.button > 0) return;
    endDrag();
    drag = { data, label, x: ev.clientX, y: ev.clientY, on: false, ghost: null, line: null, hit: null };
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
      drag.on = true; drag.ghost = h('div', { class: 'dragghost', 'aria-hidden': 'true' }, drag.label); drag.line = h('div', { class: 'dropline', hidden: true, 'aria-hidden': 'true' });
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
      const b = newBlock(d.t); L2.splice(i, 0, b); if (b.b) target = b.b; else target = L2;
    } else {
      const from = d.from, k = from.indexOf(d.b); if (k < 0) return;
      from.splice(k, 1); if (from === L2 && k < i) i--; L2.splice(i, 0, d.b);
    }
    recompute(); still(); redrawEditor();
  }
  function onDragCancel() { endDrag(); }

  // ---- block editor ----
  const total = () => countBlocks(prog);
  function add(tp) {
    if (total() >= LIMITS.total) return toast(u(S.full));
    if (BLOCKS[tp].body && depthOf(prog, target) >= LIMITS.depth - 1) return toast(u(S.full));
    const b = newBlock(tp); target.push(b); if (b.b) target = b.b;
    redrawEditor(); recompute(); still();
  }
  const depthOf = (list, want, d = 0) => { if (list === want) return d; for (const b of list) if (b.b) { const r = depthOf(b.b, want, d + 1); if (r >= 0) return r; } return -1; };
  function mutate(fn) { fn(); recompute(); still(); redrawEditor(); }

  function numCtl(b) {
    const d = BLOCKS[b.t].num, nm = u(BLOCKS[b.t].name);
    return h('span', { class: 'numctl' },
      h('button', { class: 'bt', 'aria-label': `${nm}: ${u(S.less)}`, onclick: () => mutate(() => { b.v = Math.max(d.min, b.v - d.step); }) }, '−'),
      h('b', { 'aria-live': 'polite' }, String(b.v)),
      h('button', { class: 'bt', 'aria-label': `${nm}: ${u(S.more)}`, onclick: () => mutate(() => { b.v = Math.min(d.max, b.v + d.step); }) }, '+'));
  }
  function choiceCtl(b) {
    const d = BLOCKS[b.t], names = CHOICE_NAME[b.t];
    const sel = h('select', { 'aria-label': u(d.name), onchange: e => mutate(() => { b.v = e.target.value; }) },
      d.choice.map(c => h('option', { value: c, selected: c === b.v }, `${b.t === 'stamp' ? SHAPE_ICON[c] + ' ' : ''}${t(names[c])}`)));
    return sel;
  }
  function row(list, i, depth) {
    const b = list[i], d = BLOCKS[b.t];
    const head = h('div', { class: `blk c-${d.cat}${b.b && target === b.b ? ' tgt' : ''}` },
      h('span', { class: 'grip', 'aria-hidden': 'true', onpointerdown: e => startDrag(e, { kind: 'move', b, from: list }, `${d.ico} ${t(d.name)}`) }, '⠿'),
      h('span', { class: 'bico', 'aria-hidden': 'true' }, d.ico), h('span', { class: 'bname' }, t(d.name)),
      d.num ? numCtl(b) : d.choice ? choiceCtl(b) : null,
      h('span', { class: 'bact' },
        b.b && h('button', { class: 'bt', title: u(S.here), 'aria-label': u(S.here), 'aria-pressed': String(target === b.b), onclick: () => { target = b.b; redrawEditor(); } }, '⤵'),
        h('button', { class: 'bt', 'aria-label': u(S.up), disabled: i === 0, onclick: () => mutate(() => { [list[i - 1], list[i]] = [list[i], list[i - 1]]; }) }, '↑'),
        h('button', { class: 'bt', 'aria-label': u(S.down), disabled: i === list.length - 1, onclick: () => mutate(() => { [list[i + 1], list[i]] = [list[i], list[i + 1]]; }) }, '↓'),
        h('button', { class: 'bt', 'aria-label': u(S.del), onclick: () => mutate(() => { list.splice(i, 1); }) }, '✕')));
    if (!b.b) return head;
    const body = h('div', { class: 'cbody' }, listView(b.b, depth + 1)); body._list = () => b.b;
    return h('div', { class: 'cwrap' }, head, body);
  }
  function listView(list, depth = 0) {
    if (!list.length) return h('p', { class: 'muted small empty' }, list === target ? u(S.empty) : '…');
    return h('div', { class: 'blist' }, list.map((_, i) => row(list, i, depth)));
  }
  let editorEl = null;
  function redrawEditor() { if (editorEl && editorEl.isConnected) editorEl.replaceChildren(h('div', { class: 'tgtnote small muted' }, `${u(S.adding)}${target === prog ? '' : ' (🔁)'}`), listView(prog)); }

  function palette(cls) {
    const ids = blocksFor(cls), cats = [...new Set(ids.map(k => BLOCKS[k].cat))];
    return h('div', { class: 'palette' }, cats.map(c => h('div', { class: 'pgroup' }, h('span', { class: 'plabel' }, u(CATS[c])),
      ids.filter(k => BLOCKS[k].cat === c).map(k => h('button', { class: `pbtn c-${c}`, onpointerdown: e => startDrag(e, { kind: 'new', t: k }, `${BLOCKS[k].ico} ${t(BLOCKS[k].name)}`), onclick: () => { if (suppress) { suppress = false; return; } add(k); } }, h('span', { 'aria-hidden': 'true' }, BLOCKS[k].ico), ' ', t(BLOCKS[k].name))))));
  }

  function missionBar(cls) {
    const st = getState(), list = missionsFor(cls);
    return h('div', { class: 'mchips', role: 'group', 'aria-label': u(S.missions) },
      h('button', { class: 'chip' + (!mid ? ' on' : ''), onclick: () => pick(null) }, `🎈 ${u(S.free)}`),
      list.map(m => h('button', { class: 'chip' + (mid === m.id ? ' on' : '') + (st.code && st.code.done[m.id] ? ' done' : ''), 'aria-pressed': String(mid === m.id), onclick: () => pick(m.id) }, `${m.ico} ${t(m.name)}${st.code && st.code.done[m.id] ? ' ✔' : ''}`)));
  }
  function pick(id) { mid = id; hintOn = false; result = null; go('studio'); }


  function relatedBtn(m) {
    const id = MISSION_SKILL[m.id], sk = id && ctx.getSkills && ctx.getSkills().find(x => x.id === id);
    return sk ? h('button', { class: 'btn small ghost', onclick: () => ctx.startSkill(sk.id) }, `🎯 ${u(S.related)}`) : null;
  }
  function thumb(p) {
    const c = h('canvas', { width: String(SIZE), height: String(SIZE), class: 'thumb', 'aria-hidden': 'true' }), g2 = c.getContext ? c.getContext('2d') : null;
    if (g2) { const o = compile(p); let bg = 'night'; for (const x of o.cmds) if (x.k === 'bg') bg = x.c; paint(g2, o.cmds, o.cmds.length + 99, bg); }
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
          h('button', { class: 'btn small', onclick: () => { prog = cleanProgram(a.p); target = prog; mid = null; go('studio'); } }, u(S.galOpen)),
          h('button', { class: 'btn small ghost', 'aria-label': `${u(S.del)}: ${a.n}`, onclick: () => { deleteArt(st, i); persist(); redrawGallery(); } }, '✕'))))) : h('p', { class: 'muted small' }, u(S.galEmpty)));
    galleryEl.open = open;
  }

  function viewStudio(startMission) {
    stop();
    if (startMission !== undefined && missionById(startMission)) { mid = startMission; hintOn = false; }
    const st = getState(), cls = currentClass();
    if (cls < 4) { mount(header(), h('main', { class: 'wrap' }, h('button', { class: 'btn ghost small', onclick: () => go('home') }, `← ${u(S.back)}`), h('section', { class: 'card' }, h('h1', {}, `🎨 ${u(S.title)}`), h('p', {}, u(S.locked)))), nav('home')); return; }
    if (mid && !missionsFor(cls).some(m => m.id === mid)) mid = null;
    prog = cleanProgram(prog); target = prog;
    canvas = h('canvas', { width: String(SIZE), height: String(SIZE), class: 'stage', role: 'img', 'aria-label': u(L('Drawing stage', 'चित्र का मंच')) });
    g = canvas.getContext ? canvas.getContext('2d') : null;
    editorEl = h('div', { class: 'editor' }); editorEl._list = () => prog;
    const m = missionById(mid), done = !!(m && st.code && st.code.done[m.id]);
    mount(header(), h('main', { class: 'wrap studio' },
      h('button', { class: 'btn ghost small', onclick: () => { stop(); go('home'); } }, `← ${u(S.back)}`),
      h('h1', { class: 'page-h' }, `🎨 ${u(S.title)}`),
      missionBar(cls),
      m ? h('section', { class: 'card mission' }, h('b', {}, `${m.ico} ${t(m.name)} · ${m.stars} ⭐${done ? ' ✔' : ''}`), h('p', {}, h('b', {}, `${u(S.goal)}: `), t(m.goal)),
        hintOn ? h('p', { class: 'muted' }, `💡 ${t(m.hint)}`) : null,
        h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: () => { hintOn = !hintOn; go('studio'); } }, `💡 ${u(S.hint)}`),
          relatedBtn(m),
          h('button', { class: 'btn small ghost', onclick: () => { prog = cleanProgram(m.sol); target = prog; go('studio'); } }, u(S.answer))))
        : h('p', { class: 'muted' }, u(S.intro)),
      h('div', { class: 'stagebox' }, canvas),
      h('p', { id: 'mstat', class: 'mstat', role: 'status' }),
      h('div', { class: 'actions wrap-row' },
        h('button', { class: 'btn primary', onclick: play }, u(S.run)),
        h('button', { class: 'btn', onclick: () => { prog = []; target = prog; result = null; recompute(); still(); redrawEditor(); say(''); } }, u(S.clear)),
        h('button', { class: 'btn ghost', onclick: save }, `📷 ${u(S.save)}`)),
      editorEl, h('h2', {}, u(S.blocks)), h('p', { class: 'muted small' }, u(S.drag)), palette(cls), galleryEl = h('details', { class: 'card gallery' })), nav('home'));
    redrawGallery();
    recompute(); redrawEditor(); if (g) still();
  }

  return { viewStudio, homeTile, stop };
}
void BLOCK_IDS; void COLORS;
