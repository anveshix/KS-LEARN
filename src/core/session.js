// Session engine (no DOM): teach -> question -> feedback/remediation -> next.
import { rng } from './rng.js';
import { check } from './check.js';
import { update, guessRate } from './mastery.js';
import { rankFrontier, aheadFrontier, classNow } from './planner.js';
import { evidenceFor } from './scaffold.js';
import { hardest, difficulty } from './challenge.js';
import { practicePattern, questionTags, targetedDraw } from './adaptive.js';
import { starsFor, STAR } from './drive.js';

// Question history for measurement sessions lives in memory only: a test must not write
// anything, not even its own recent-question list, into the saved document.
const testRecent = new WeakMap();

export function makeQuestion(sk, st, seed, track = true, hard = false, target = null) {
  const s = st[sk.id];
  // A test is not practice: its question history is kept out of the saved state.
  let recent;
  if (track) recent = s.recent || (s.recent = []);
  else {
    recent = testRecent.get(st);
    if (!recent) { recent = []; testRecent.set(st, recent); }
  }
  let q;
  if (track && target) q = targetedDraw(sk.gen, seed, recent, target, rng, 12, hard ? difficulty : null);
  else if (hard) q = hardest(sk.gen, seed, recent);
  else for (let i = 0; i < 12; i++) {
    q = sk.gen(rng(seed + i * 7919));
    if (!q.key || !recent.includes(q.key)) break;
  }
  if (q.key) { recent.push(q.key); if (recent.length > Math.min(8, (sk.size || 9) - 1)) recent.shift(); }
  q.skill = sk.id;
  return q;
}

// app: { skills, byId, state:{profile, skills, log, days, stars, asks}, now():Date, day():string, misc }
export function createSession(app, plan, opts = {}) {
  const st = app.state.skills;
  let i = 0, cur = null, t0 = 0, firstTry = true;
  const stats = { asked: 0, correct: 0, assisted: 0, mastered: [], stuck: [], nearly: [], stars: 0, hard: 0, brave: 0, best: 0 };
  let run = 0; // first-try correct answers in a row (combo)
  const brave = new Set(opts.brave || []); // domains the coach marked weak: answers there earn a brave star
  let seed = (opts.seed || (Date.now() & 0x7fffffff)) >>> 0;
  const skip = new Set(); // skills the learner got stuck on in this session: move on, a parent is flagged
  let focus = null;       // stay with one skill until it is mastered or set aside: depth before breadth
  const goal = opts.mission ? (opts.goal || app.state.profile.dailyQ || plan.length) : 0;

  // Within-class first; an explicit, labelled stretch skill only when the class is exhausted.
  function pickSkill(step) {
    if (step.kind === 'review' || step.kind === 'skill') return { sk: skip.has(step.skill) ? null : app.byId[step.skill], ahead: step.ahead === true, hard: step.hard === true };
    const cls = classNow(app.state.profile, app.now());
    let f = rankFrontier(app.skills, st, step.strand, cls), ahead = false;
    if (!f.length) { f = aheadFrontier(app.skills, st, step.strand, cls); ahead = f.length > 0; }
    if (focus && !skip.has(focus)) {
      const same = f.find(sk => sk.id === focus);
      if (same) return { sk: same, ahead };
    }
    const pick = f.find(sk => !skip.has(sk.id)) || null;
    focus = pick ? pick.id : null;
    return { sk: pick, ahead };
  }
  function next() {
    while (i < plan.length) {
      const step = plan[i];
      const picked = pickSkill(step);
      const sk = picked.sk;
      const s = sk && st[sk.id];
      if (!s) { i++; continue; }
      if (!s.seen && (step.kind === 'learn' || step.teach) && !opts.test) {
        let ex;
        try { ex = sk.gen(rng(seed += 101)); } catch { skip.add(sk.id); if (focus === sk.id) focus = null; if (step.kind !== 'learn') i++; continue; }
        s.seen = true;
        return (cur = { type: 'lesson', skill: sk, example: ex, index: i, total: plan.length });
      }
      // Error guard: a question that cannot be made never stops the session; that skill is set aside today.
      let q;
      try {
        const target = opts.test ? null : practicePattern(app.state.log, sk.id).target;
        q = makeQuestion(sk, st, (seed += 104729), !opts.test, picked.hard === true, target);
      } catch { skip.add(sk.id); if (focus === sk.id) focus = null; if (step.kind !== 'learn') i++; continue; }
      t0 = app.now().getTime(); firstTry = true;
      return (cur = { type: 'q', skill: sk, q, review: step.kind === 'review', ahead: picked.ahead, hard: picked.hard === true, index: i, total: plan.length });
    }
    return (cur = { type: 'done', stats });
  }
  function answer(raw) {
    if (!cur || cur.type !== 'q' || !firstTry) return { valid: false };
    const { q, skill: sk } = cur;
    const res = check(q, raw);
    if (!res.valid) return res;
    firstTry = false;
    const ms = Math.max(0, Math.min(180000, app.now().getTime() - t0));
    const day = app.day();
    // A test is a measurement, not practice. It never moves the estimate, the mastery date,
    // the review schedule, the "stuck" flag, stars or the daily counters.
    if (opts.test) {
      stats.asked++; if (res.ok) stats.correct++;
      i++;
      return { ...res, events: [], q, skill: sk, remedy: res.trap ? app.misc[res.trap] : null };
    }
    const p0 = st[sk.id].p;
    const ev = update(st[sk.id], res.ok, guessRate(q), day, res.trap, ms);
    // Stars: harder work earns more (challenge, ahead, a domain the coach marked weak, a combo of 5 in a row).
    run = res.ok ? run + 1 : 0; stats.best = Math.max(stats.best, run);
    const isBrave = brave.has(sk.strand);
    const gain = starsFor({ ok: res.ok, hard: cur.hard, ahead: cur.ahead, brave: isBrave, streak: run });
    stats.asked++;
    if (res.ok) {
      stats.correct++; stats.stars += gain.stars; app.state.stars = (app.state.stars || 0) + gain.stars;
      const rw = app.state.rw; if (rw) { if (cur.hard) rw.hard = (rw.hard || 0) + 1; if (isBrave) rw.brave = (rw.brave || 0) + 1; }
      if (cur.hard) stats.hard++; if (isBrave) stats.brave++;
    }
    if (ev.includes('mastered')) {
      const m = STAR.mastery + (isBrave ? STAR.masteryBrave : 0);
      stats.mastered.push(sk.id); stats.stars += m; app.state.stars = (app.state.stars || 0) + m; focus = null;
      gain.stars += m; gain.why.push('mastered');
    }
    if (ev.includes('nearly') && !stats.nearly.includes(sk.id)) stats.nearly.push(sk.id);
    if (ev.includes('stuck')) {
      stats.stuck.push(sk.id); skip.add(sk.id);
      for (const p of sk.pre) if (st[p] && st[p].m) st[p].due = day; // revisit what this skill is built on
    }
    const d = app.state.days[day] || (app.state.days[day] = { q: 0, c: 0, ms: 0, mq: 0, done: false });
    d.q++; d.c += res.ok ? 1 : 0; d.ms += ms;
    // Mission progress is counted per answer, so closing the app after the last question still counts.
    if (opts.mission) { d.mq = (d.mq || 0) + 1; if (d.mq >= goal) d.done = true; }
    const tags = questionTags(q);
    app.state.log.push({ d: day, s: sk.id, ok: res.ok ? 1 : 0, ms, m: res.trap || undefined, ...(tags.length ? { tags } : {}), w: 1, lv: 0, p0: Math.round(p0 * 1000) / 1000 });
    if (app.state.log.length > 6000) app.state.log.splice(0, app.state.log.length - 6000);
    i++;
    return { ...res, events: ev, q, skill: sk, remedy: res.trap ? app.misc[res.trap] : null, gain, combo: run };
  }
  // A scaffold answer: it counts as practice, moves the estimate with a weight below 1,
  // but is not graded evidence and never earns a star. `level` is the ladder rung (1..4).
  function assisted({ skill: id, ok, guess, level = 1, ms = 0, weight = null }) {
    const s = st[id];
    if (opts.test || !s) return null;
    const lv = Math.max(1, Math.min(4, Math.round(level)));
    const w = weight == null ? evidenceFor('worked') : weight;
    const day = app.day();
    const p0 = s.p;
    const ev = update(s, !!ok, guess, day, null, ms, { weight: w, silent: true, level: lv });
    stats.assisted++;
    const d = app.state.days[day] || (app.state.days[day] = { q: 0, c: 0, ms: 0, mq: 0, done: false });
    d.h = (d.h || 0) + 1;
    app.state.log.push({ d: day, s: id, ok: ok ? 1 : 0, ms, a: 1, w, lv, p0: Math.round(p0 * 1000) / 1000 });
    if (app.state.log.length > 6000) app.state.log.splice(0, app.state.log.length - 6000);
    return { events: ev, weight: w, level: lv };
  }

  // "I did not understand": flag this question for the parent. Not graded.
  function askParent() {
    if (opts.test || !cur || cur.type !== 'q') return false;
    const pr = cur.q.prompt;
    app.state.asks.push({ d: app.day(), s: cur.skill.id, q: String(typeof pr === 'string' ? pr : pr.en).slice(0, 400), done: false });
    if (app.state.asks.length > 60) app.state.asks.shift();
    return true;
  }
  // Completion is awarded only when the daily answer goal was reached in answer().
  // A shortened plan (for example, after setting a skill aside) is not a completed mission.
  const finish = () => stats;
  return { next, answer, assisted, askParent, finish, get current() { return cur; }, stats };
}

export function streak(days, today, addDaysFn) {
  // Consecutive days with a finished mission; one missed day does not break it.
  let n = 0, miss = 0, d = today;
  if (!(days[d] && days[d].done)) d = addDaysFn(d, -1);
  for (let k = 0; k < 400; k++) {
    if (days[d] && days[d].done) { n++; miss = 0; } else if (++miss > 1) break;
    d = addDaysFn(d, -1);
  }
  return n;
}
