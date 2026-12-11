// Packs the Life Skills text (gzip + base64), like the encyclopedia: the Talk Trail stops, the
// skills map and the screen text. Hindi costs 6 bytes a letter in the bundle and far less here.
import { gzipSync } from 'node:zlib';
import { STOPS } from '../src/content/talk-trail.js';
import { LIFE_STRANDS, LIFE_SOURCES } from '../src/content/life-map.js';
import { LIFE_UI } from '../src/content/life-text.js';
export const lifeData = () => ({ stops: STOPS, strands: LIFE_STRANDS, sources: LIFE_SOURCES, ui: LIFE_UI });
export const packLife = () => gzipSync(Buffer.from(JSON.stringify(lifeData())), { level: 9 }).toString('base64');
