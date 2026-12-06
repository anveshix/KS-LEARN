// Identity for avoiding a repeated exercise, independent of option order and narrowing.
const text = value => typeof value === 'object' && value !== null ? String(value.en ?? '') : String(value ?? '');
export function questionKey(q) {
  if (q && q.key != null && String(q.key)) return `key:${String(q.key)}`;
  const parts = [text(q?.prompt), text(q?.code), text(q?.passage?.text)];
  if (q?.kind === 'mcq' && q.options?.[q.answer]) parts.push(text(q.options[q.answer].t));
  for (const side of [q?.items, q?.left, q?.right]) {
    if (Array.isArray(side)) parts.push(side.map(text).sort().join('\u0001'));
  }
  return `content:${JSON.stringify(parts)}`;
}
