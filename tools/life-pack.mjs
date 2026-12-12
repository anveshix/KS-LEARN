// Packs the Life Skills text (gzip + base64), like the encyclopedia: every built trail's stops,
// the skills map and the screen text. Opened once, on the first life skills screen.
import { gzipSync } from 'node:zlib';
import { STOPS } from '../src/content/talk-trail.js';
import { SELF_STOPS } from '../src/content/self-trail.js';
import { THINK_STOPS } from '../src/content/think-trail.js';
import { LIFE_STRANDS, LIFE_SOURCES } from '../src/content/life-map.js';
import { LIFE_UI } from '../src/content/life-text.js';
export const lifeData = () => ({ trails: { talk: STOPS, self: SELF_STOPS, think: THINK_STOPS }, strands: LIFE_STRANDS, sources: LIFE_SOURCES, ui: LIFE_UI });
export const packLife = () => gzipSync(Buffer.from(JSON.stringify(lifeData())), { level: 9 }).toString('base64');
