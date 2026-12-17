// Raw DEFLATE (RFC 1951) decoder, synchronous and dependency-free. PDF pages are usually
// stored Flate-compressed; the browser's DecompressionStream refuses streams with trailing
// bytes, which real PDFs often have, so the notes maker uses this small decoder instead.
// inflate(bytes) takes a zlib stream (2-byte header) or raw deflate; it returns what it could
// decode before any error, so one damaged stream never stops a whole document.
const LBASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const LEXT = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DBASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const DEXT = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
const ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

// Canonical Huffman table: counts per length and symbols sorted by code.
function table(lengths) {
  const count = new Uint16Array(16), offs = new Uint16Array(16), sym = new Uint16Array(lengths.length);
  for (const l of lengths) count[l]++;
  count[0] = 0;
  for (let i = 1; i < 16; i++) offs[i] = offs[i - 1] + count[i - 1];
  lengths.forEach((l, s) => { if (l) sym[offs[l]++] = s; });
  return { count, sym };
}
let FIXED = null;
function fixed() {
  if (FIXED) return FIXED;
  const l = new Array(288).fill(8, 0, 144).fill(9, 144, 256).fill(7, 256, 280).fill(8, 280, 288);
  return (FIXED = [table(l), table(new Array(30).fill(5))]);
}

export function inflate(input, limit = 64 * 1024 * 1024) {
  const src = input instanceof Uint8Array ? input : new Uint8Array(input);
  let pos = 0, bit = 0, bits = 0;
  // zlib header: CM=8 and a header checksum divisible by 31.
  if (src.length > 2 && (src[0] & 15) === 8 && ((src[0] << 8) | src[1]) % 31 === 0) pos = 2;
  let out = new Uint8Array(Math.min(limit, Math.max(1024, src.length * 4))), n = 0;
  const grow = need => {
    if (n + need <= out.length) return;
    if (n + need > limit) throw new Error('too large');
    const next = new Uint8Array(Math.min(limit, Math.max(out.length * 2, n + need)));
    next.set(out.subarray(0, n)); out = next;
  };
  const need = k => {
    while (bits < k) {
      if (pos >= src.length) throw new Error('end');
      bit |= src[pos++] << bits; bits += 8;
    }
  };
  const get = k => { need(k); const v = bit & ((1 << k) - 1); bit >>>= k; bits -= k; return v; };
  const decode = t => {
    let code = 0, first = 0, index = 0;
    for (let len = 1; len < 16; len++) {
      code |= get(1);
      const c = t.count[len];
      if (code - c < first) return t.sym[index + (code - first)];
      index += c; first += c; first <<= 1; code <<= 1;
    }
    throw new Error('bad code');
  };
  try {
    let last = 0;
    while (!last) {
      last = get(1);
      const type = get(2);
      if (type === 0) {
        bit = 0; bits = 0;
        if (pos + 4 > src.length) break;
        const len = src[pos] | (src[pos + 1] << 8); pos += 4;
        const end = Math.min(src.length, pos + len);
        grow(end - pos); out.set(src.subarray(pos, end), n); n += end - pos; pos = end;
        continue;
      }
      let lt, dt;
      if (type === 1) [lt, dt] = fixed();
      else if (type === 2) {
        const hl = get(5) + 257, hd = get(5) + 1, hc = get(4) + 4;
        const cl = new Array(19).fill(0);
        for (let i = 0; i < hc; i++) cl[ORDER[i]] = get(3);
        const ct = table(cl), lens = [];
        while (lens.length < hl + hd) {
          const s = decode(ct);
          if (s < 16) lens.push(s);
          else if (s === 16) { const p = lens[lens.length - 1] || 0; for (let r = 3 + get(2); r--;) lens.push(p); }
          else if (s === 17) for (let r = 3 + get(3); r--;) lens.push(0);
          else for (let r = 11 + get(7); r--;) lens.push(0);
        }
        lt = table(lens.slice(0, hl)); dt = table(lens.slice(hl, hl + hd));
      } else throw new Error('bad block');
      for (;;) {
        const s = decode(lt);
        if (s < 256) { grow(1); out[n++] = s; continue; }
        if (s === 256) break;
        const li = s - 257; if (li >= 29) throw new Error('bad length');
        const len = LBASE[li] + get(LEXT[li]);
        const di = decode(dt); if (di >= 30) throw new Error('bad distance');
        const dist = DBASE[di] + get(DEXT[di]);
        if (dist > n) throw new Error('bad distance');
        grow(len);
        for (let i = 0; i < len; i++, n++) out[n] = out[n - dist];
      }
    }
  } catch (e) {
    if (e.message === 'too large') throw e;
    // Keep what was decoded: a truncated or damaged stream still yields its readable part.
  }
  return out.slice(0, n);
}
