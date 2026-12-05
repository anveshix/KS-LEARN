// Packs the encyclopedia (gzip + base64) so it costs ~1/3 of its text size in the single file.
import { gzipSync } from 'node:zlib';
import { ROWS } from '../src/content/encyclopedia.js';
export const packEncyclopedia = () => gzipSync(Buffer.from(JSON.stringify(ROWS)), { level: 9 }).toString('base64');
