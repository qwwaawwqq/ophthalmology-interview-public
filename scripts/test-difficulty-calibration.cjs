#!/usr/bin/env node
// Difficulty calibration data layer (issue #295): first answers by bank and editorial level.
// Seeded ledgers only; nothing here reads or writes storage.
// Usage: node scripts/test-difficulty-calibration.cjs [index.html]
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const root = path.join(__dirname, '..');
const input = process.argv[2] || path.join(root, 'index.html');
const html = require('./page-assets.cjs').readPage(input);
const blocks = Object.fromEntries([...html.matchAll(/<script type="application\/json" id="([^"]+)">([\s\S]*?)<\/script>/g)].map(m => [m[1], m[2]]));
require('./specialty-assets.cjs').resolveBlocks(blocks, input);
const appScript = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)?.[1];
const end = /render\(\);\s*\}\)\(\);\s*$/;
assert(appScript && end.test(appScript), 'The test hook must match the app bootstrap.');
const registry = html.match(/<script id="specialty-boot">([\s\S]*?)<\/script>/)?.[1];
assert(registry, 'The app must include the specialty registry.');

function boot() {
  const elements = new Map();
  const element = key => {
    if (!elements.has(key)) {
      const classes = new Set();
      elements.set(key, {dataset: {}, textContent: '', innerHTML: '', value: '', hidden: false, style: {setProperty() {}},
        classList: {add: v => classes.add(v), remove: v => classes.delete(v), contains: v => classes.has(v), toggle() { return false; }},
        setAttribute() {}, getAttribute: () => null, focus() {}, scrollIntoView() {}, click() {}, addEventListener() {}});
    }
    return elements.get(key);
  };
  const events = {addEventListener() {}, dispatchEvent() {}};
  const location = {hash: '', search: '', href: 'https://qwwaawwqq.github.io/ophthalmology-interview-public/', origin: 'https://qwwaawwqq.github.io', pathname: '/ophthalmology-interview-public/'};
  const window = {...events, queueMicrotask() {}, setInterval() {}, clearInterval() {}, scrollTo() {}, confirm: () => true, location,
    history: {replaceState() {}}};
  const document = {...events, head: {append() {}}, currentScript: {src: ''}, baseURI: location.href,
    getElementById: id => id in blocks ? {textContent: blocks[id]} : element('#' + id),
    querySelector: element, createElement: () => ({dataset: {}, remove() {}}), hidden: false, visibilityState: 'visible', activeElement: null};
  const context = {document, window, Intl, Date, Set, Map, Object, Array, String, Number, JSON, Math, Error, SyntaxError, Promise, URL, URLSearchParams, Blob,
    setInterval() {}, setTimeout() {}, clearTimeout() {}, console};
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(registry, context);
  window.OphSpecialty = context.window.OphSpecialty;
  const script = appScript.replace(end, 'globalThis.__qa={get entries(){return entries;},weeklyIndex,quizQuestionLevel,calibrationRows,calibrationSummary};render();})();');
  vm.runInContext(script, context, {timeout: 10000});
  return context.__qa;
}

const qa = boot();
const plain = v => JSON.parse(JSON.stringify(v));
const questions = [...qa.weeklyIndex().values()];
const level = q => qa.quizQuestionLevel(q);
const pick = (pred, n) => {
  const out = questions.filter(pred).slice(0, n);
  assert.equal(out.length, n, 'fixture needs ' + n + ' questions');
  return out;
};
// Pack questions are stubs until opened, but they keep correctIndex.
const wrong = q => q.correctIndex === 0 ? 1 : 0;
const KEY = 'weekly:question:';
const AT = '2026-12-20T03:00:00.000Z';
// A valid-looking ledger record: first answered on `day`, repeated on later `more` days.
function record(q, {correct, day = '2026-12-20', more = [], last, legacy = false}) {
  const choice = correct ? q.correctIndex : wrong(q);
  return {days: [day, ...more], firstAt: AT, choice, lastChoice: last === undefined ? choice : last, legacy, at: AT};
}
const TODAY = '2026-12-31';

// Empty ledger: every row exists, nothing is counted.
{
  const rows = plain(qa.calibrationRows(TODAY, {}));
  assert.equal(rows.length, questions.length);
  assert(rows.every(r => r.first === null && r.retries === 0 && r.stillWrong === null && r.firstSeconds === null && r.personal === null));
  assert.deepEqual(Object.keys(rows[0]), ['id', 'bankKind', 'pastExam', 'level', 'first', 'firstDay', 'retries', 'stillWrong', 'firstSeconds', 'personal']);
  const s = plain(qa.calibrationSummary(TODAY, {}));
  assert.deepEqual(Object.keys(s.scopes), ['all', 'core', 'bcsc', 'hard', 'extra', 'core-past', 'core-self']);
  assert.deepEqual(s.inversions, []);
  assert.equal(s.ordered, null);
  assert.deepEqual(s.scopes.all.basic, {first: 0, correct: 0, rate: null});
}

// (a) legacy and future-dated first answers are not first answers.
{
  const [a, b, c] = pick(q => q.bankKind === 'core' && level(q) === 'basic', 3);
  const ledger = {
    [KEY + a.id]: record(a, {correct: true, legacy: true}),
    [KEY + b.id]: record(b, {correct: false, day: '2027-01-02'}),
    [KEY + c.id]: {days: [], legacy: true, at: AT},
  };
  const rows = new Map(qa.calibrationRows(TODAY, ledger).map(r => [r.id, plain(r)]));
  for (const q of [a, b, c]) assert.equal(rows.get(q.id).first, null, q.id);
  assert.equal(rows.get(b.id).stillWrong, null);
  assert.equal(rows.get(b.id).firstDay, null);
  assert.equal(qa.calibrationSummary(TODAY, ledger).scopes.all.basic.first, 0);
}

// (b) a retry keeps the first answer and adds to retries; the latest answer decides stillWrong.
{
  const [q, r] = pick(q => level(q) === 'moderate', 2);
  const ledger = {
    [KEY + q.id]: record(q, {correct: false, more: ['2026-12-22', '2026-12-25'], last: q.correctIndex}),
    [KEY + r.id]: record(r, {correct: false, more: ['2026-12-23']}),
  };
  const rows = new Map(qa.calibrationRows(TODAY, ledger).map(x => [x.id, plain(x)]));
  assert.deepEqual({...rows.get(q.id), level: undefined}, {...rows.get(q.id), level: undefined, first: 'wrong', firstDay: '2026-12-20', retries: 2, stillWrong: false, firstSeconds: null, personal: null});
  assert.equal(rows.get(r.id).first, 'wrong');
  assert.equal(rows.get(r.id).retries, 1);
  assert.equal(rows.get(r.id).stillWrong, true);
  assert.equal(rows.get(r.id).personal, 'harder');
  // The latest answer after today is unknown, as in the weekly report.
  const later = {[KEY + r.id]: record(r, {correct: false, more: ['2027-01-03']})};
  const row = plain(qa.calibrationRows(TODAY, later).find(x => x.id === r.id));
  assert.equal(row.first, 'wrong');
  assert.equal(row.stillWrong, null);
  assert.equal(row.personal, null);
  // A correct first answer on an advanced question is an "easier" personal signal.
  const [adv] = pick(q => level(q) === 'advanced', 1);
  const easy = plain(qa.calibrationRows(TODAY, {[KEY + adv.id]: record(adv, {correct: true, more: ['2026-12-21'], last: wrong(adv)})}).find(x => x.id === adv.id));
  assert.equal(easy.first, 'correct');
  assert.equal(easy.stillWrong, true);
  assert.equal(easy.personal, 'easier');
}

// (f) firstSeconds comes from the ledger record; missing or invalid reads null, as does no first answer.
{
  const [q, r, t, u] = pick(q => level(q) === 'basic', 4);
  const ledger = {
    [KEY + q.id]: {...record(q, {correct: true}), firstSeconds: 42},
    [KEY + r.id]: record(r, {correct: false}),
    [KEY + t.id]: {...record(t, {correct: true}), firstSeconds: 0},
    [KEY + u.id]: {...record(u, {correct: true, legacy: true}), firstSeconds: 30},
  };
  const rows = new Map(qa.calibrationRows(TODAY, ledger).map(x => [x.id, plain(x)]));
  assert.equal(rows.get(q.id).firstSeconds, 42);
  assert.equal(rows.get(r.id).firstSeconds, null);
  assert.equal(rows.get(t.id).firstSeconds, null);
  assert.equal(rows.get(u.id).first, null);
  assert.equal(rows.get(u.id).firstSeconds, null);
}

// (c) rates appear only at the thresholds (all >= 10, other scopes >= 5).
{
  const basics = pick(q => q.bankKind === 'core' && level(q) === 'basic', 10);
  const ledger = {};
  basics.slice(0, 4).forEach(q => { ledger[KEY + q.id] = record(q, {correct: true}); });
  let s = plain(qa.calibrationSummary(TODAY, ledger));
  assert.deepEqual(s.scopes.core.basic, {first: 4, correct: 4, rate: null});
  assert.equal(s.scopes.all.basic.rate, null);
  basics.slice(4, 5).forEach(q => { ledger[KEY + q.id] = record(q, {correct: false}); });
  s = plain(qa.calibrationSummary(TODAY, ledger));
  assert.deepEqual(s.scopes.core.basic, {first: 5, correct: 4, rate: 0.8});
  assert.equal(s.scopes.all.basic.rate, null);
  basics.slice(5).forEach(q => { ledger[KEY + q.id] = record(q, {correct: true}); });
  s = plain(qa.calibrationSummary(TODAY, ledger));
  assert.deepEqual(s.scopes.all.basic, {first: 10, correct: 9, rate: 0.9});
  assert.equal(s.ordered, null);
}

// (d) an inverted set: basic 50%, moderate 60% (exactly 10 points), advanced 90%.
{
  const ledger = {};
  const fill = (lvl, n, correct) => pick(q => q.bankKind === 'bcsc' && level(q) === lvl, n)
    .forEach((q, i) => { ledger[KEY + q.id] = record(q, {correct: i < correct}); });
  fill('basic', 10, 5);
  fill('moderate', 10, 6);
  fill('advanced', 10, 9);
  const s = plain(qa.calibrationSummary(TODAY, ledger));
  assert.equal(s.ordered, false);
  const all = s.inversions.filter(x => x.scope === 'all').map(({gap, ...x}) => ({...x, gap: Math.round(gap * 1000) / 1000}));
  assert.deepEqual(all, [
    {scope: 'all', easier: 'basic', harder: 'moderate', gap: 0.1},
    {scope: 'all', easier: 'basic', harder: 'advanced', gap: 0.4},
    {scope: 'all', easier: 'moderate', harder: 'advanced', gap: 0.3},
  ]);
  assert(s.inversions.some(x => x.scope === 'bcsc' && x.easier === 'basic' && x.harder === 'advanced'));
  assert(!s.inversions.some(x => x.scope === 'core'));
  // Deterministic and read-only.
  const before = JSON.stringify(ledger);
  assert.equal(JSON.stringify(qa.calibrationSummary(TODAY, ledger)), JSON.stringify(s));
  assert.equal(JSON.stringify(ledger), before);
  // An ordered set reads true.
  const ok = {};
  for (const [lvl, correct] of [['basic', 9], ['moderate', 7], ['advanced', 7]]) {
    pick(q => q.bankKind === 'bcsc' && level(q) === lvl, 10).forEach((q, i) => { ok[KEY + q.id] = record(q, {correct: i < correct}); });
  }
  const t = plain(qa.calibrationSummary(TODAY, ok));
  assert.equal(t.ordered, true);
  assert.deepEqual(t.inversions, []);
}

// (e) core-past holds only pastExam core questions; core-self the rest of core.
{
  const past = pick(q => q.bankKind === 'core' && q.pastExam === true && level(q) === 'basic', 5);
  const self = pick(q => q.bankKind === 'core' && q.pastExam !== true && level(q) === 'basic', 3);
  const bcsc = pick(q => q.bankKind === 'bcsc' && level(q) === 'basic', 2);
  const ledger = {};
  for (const q of [...past, ...self, ...bcsc]) ledger[KEY + q.id] = record(q, {correct: true});
  const s = plain(qa.calibrationSummary(TODAY, ledger));
  assert.equal(s.scopes['core-past'].basic.first, 5);
  assert.equal(s.scopes['core-self'].basic.first, 3);
  assert.equal(s.scopes.core.basic.first, 8);
  assert.equal(s.scopes.bcsc.basic.first, 2);
  assert.equal(s.scopes.all.basic.first, 10);
  const rows = qa.calibrationRows(TODAY, ledger).filter(r => r.first !== null);
  assert(rows.filter(r => past.some(q => q.id === r.id)).every(r => r.pastExam === true));
  assert(rows.filter(r => self.some(q => q.id === r.id)).every(r => r.pastExam === false));
}

// The default ledger is the live entries object and stays untouched.
{
  const before = JSON.stringify(qa.entries);
  qa.calibrationSummary(TODAY);
  assert.equal(JSON.stringify(qa.entries), before);
}

console.log('difficulty calibration checks passed');
