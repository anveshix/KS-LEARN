// Tiny DOM helper shared by the views and widgets.
export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === false || v == null) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'text') el.textContent = v;
    else if (k === 'style') el.style.cssText = v; // CSSOM, so a strict Content-Security-Policy needs no 'unsafe-inline'
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
  return el;
}

// "Maths (गणित)" or "Long text\nहिन्दी" -> English plus a .hi span, so a phone can show one language
// where the room is tight (Home) while every other screen keeps both.
export function bi(text) {
  const m = /^([^]*?)(\s*\n\s*|\s\()([ऀ-ॿ][^]*?)\)?$/.exec(String(text));
  if (!m || /[ऀ-ॿ]/.test(m[1])) return String(text);
  const wrapped = m[2].includes('(');
  return [m[1], h('span', { class: 'hi' }, wrapped ? ` (${m[3]})` : ` ${m[3]}`)];
}

// A compact home tile: one tap target with an icon, a title and one short status line.
export const xtile = (route, ico, title, status, cls = '') =>
  h('a', { class: 'xtile ' + cls, href: '#' + route },
    h('span', { class: 'xico', 'aria-hidden': 'true' }, ico),
    h('span', { class: 'xt' }, h('b', {}, bi(title)), h('small', {}, bi(status))));
