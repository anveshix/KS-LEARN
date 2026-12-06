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

// A compact home tile: one tap target with an icon, a title and one short status line.
export const xtile = (route, ico, title, status, cls = '') =>
  h('a', { class: 'xtile ' + cls, href: '#' + route },
    h('span', { class: 'xico', 'aria-hidden': 'true' }, ico),
    h('span', { class: 'xt' }, h('b', {}, title), h('small', {}, status)));
