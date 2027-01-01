#!/usr/bin/env node
// Autosave and GitHub sync checks with a simulated browser storage and a simulated GitHub contents API.
// Usage: node scripts/test-progress-sync.cjs [index.html]
const fs = require('node:fs');
const os = require('node:os');
const {spawnSync} = require('node:child_process');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const input = process.argv[2] || path.join(__dirname, '..', 'index.html');
const html = require('./page-assets.cjs').readPage(input);
// The synchronous workspace fixture needs the checked PBL and workflow text as well.
const payload = require('./specialty-assets.cjs').resolveCourse(html, input);
const source = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
const end = /render\(\);\s*\}\)\(\);\s*$/;
assert(end.test(source), 'The test hook must match the app bootstrap.');
const hooked = source.replace(end, 'globalThis.__qa={D,S,get entries(){return entries;},get meta(){return meta;},get dirty(){return dirty;},put,syncNow,syncState,cloudConfig,progressPayload,mergeProgress,exportProgress,weeklyAdaptive,weeklyDaily,studyTimerState,studyTimerTick,studyHistory,studyManualSave,studyManualEntries,studyManualRemove,render,weeklyReport,weeklyProgressReport,weeklyReportBlind,weeklyOpeningPlan,weeklyRecordedPlan,weeklyRetest,weeklyIndex,weeklyNextPlan,weeklyImpactReport,weeklySchedule,weeklyTransition};render();})();');

class MemoryStorage {
  constructor() { this.map = new Map(); }
  getItem(k) { return this.map.has(k) ? this.map.get(k) : null; }
  setItem(k, v) { this.map.set(k, String(v)); }
  removeItem(k) { this.map.delete(k); }
}

// A minimal GitHub: repos by "owner/repo", each with an optional progress.json and a sha that changes on every write.
function fakeGitHub() {
  const repos = new Map();
  const calls = [];
  let shaCounter = 0;
  const response = (status, body, headers = {}) => ({
    ok: status >= 200 && status < 300, status,
    headers: {get: k => headers[k.toLowerCase()] ?? null},
    json: async () => body, text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
  });
  async function fetch(url, opts = {}) {
    const m = String(url).match(/^https:\/\/api\.github\.com\/repos\/([^/]+)\/([^/]+)(\/contents\/progress\.json)?$/);
    assert(m, 'Unexpected request ' + url);
    const key = decodeURIComponent(m[1]) + '/' + decodeURIComponent(m[2]);
    const auth = opts.headers?.Authorization;
    calls.push({method: opts.method, url, auth});
    const repo = repos.get(key);
    if (!repo) return response(404, {message: 'Not Found'});
    if (auth !== 'Bearer ' + repo.token) return response(401, {message: 'Bad credentials'});
    if (!m[3]) return response(200, {full_name: key, private: repo.private});
    if (opts.method === 'GET') {
      if (!repo.file) return response(404, {message: 'Not Found'});
      return response(200, {sha: repo.file.sha, encoding: 'base64', content: Buffer.from(repo.file.text, 'utf8').toString('base64').replace(/(.{60})/g, '$1\n')});
    }
    if (opts.method === 'PUT') {
      if (api.onPut) { const hook = api.onPut; api.onPut = null; hook(repo); }
      if (repo.readOnly) return response(403, {message: 'Resource not accessible by personal access token'});
      const body = JSON.parse(opts.body);
      if (repo.file && body.sha !== repo.file.sha) return response(409, {message: 'sha does not match'});
      if (!repo.file && body.sha) return response(409, {message: 'unexpected sha'});
      repo.file = {sha: 'sha' + (++shaCounter), text: Buffer.from(body.content, 'base64').toString('utf8')};
      repo.commits.push(body.message);
      return response(repo.file.sha === 'sha1' ? 201 : 200, {content: {sha: repo.file.sha}});
    }
    throw new Error('Unsupported method ' + opts.method);
  }
  const api = {repos, calls, fetch, onPut: null, add(key, token, opts = {}) { repos.set(key, {token, private: true, file: null, commits: [], ...opts}); }};
  return api;
}

// Boot one "browser tab" of the app with its own storage, sharing the same fake GitHub.
function boot({local, session, github, hash = '', clock = Date}) {
  // Lifecycle flush, timer and sync listeners share events in a real tab.
  function listen(target, name, fn) {
    const prev = target.get(name);
    target.set(name, prev ? (...args) => { prev(...args); return fn(...args); } : fn);
  }
  const elements = new Map();
  const handlers = new Map();
  const toasts = [];
  const timers = [];
  function element(key) {
    if (!elements.has(key)) {
      const classes = new Set();
      const node = {
        textContent: '', innerHTML: '', value: '', hidden: false, style: {setProperty() {}},
        classList: {add(v) { classes.add(v); }, remove(v) { classes.delete(v); }, contains(v) { return classes.has(v); }, toggle(v, f) { const n = f === undefined ? !classes.has(v) : f; n ? classes.add(v) : classes.delete(v); return n; }},
        setAttribute() {}, getAttribute() { return null; }, focus() {}, scrollIntoView() {}, click() {},
        addEventListener(name, fn) { handlers.set(key + ':' + name, fn); },
      };
      if (key === '#toast') Object.defineProperty(node, 'textContent', {get() { return toasts.at(-1) || ''; }, set(v) { toasts.push(v); }});
      elements.set(key, node);
    }
    return elements.get(key);
  }
  const document = {
    activeElement: null, visibilityState: 'visible',
    getElementById(id) { return id === 'course-data' ? {textContent: payload} : element('#' + id); },
    querySelector: element, createElement: () => element('anchor'),
    addEventListener(name, fn) { listen(handlers, name, fn); },
  };
  const blobs = [];
  const clipboard = [];
  class MockURL extends URL {}
  MockURL.createObjectURL = b => { blobs.push(b); return 'blob:qa'; };
  MockURL.revokeObjectURL = () => {};
  const windowHandlers = new Map();
  const context = {
    document,
    window: {
      localStorage: local, sessionStorage: session, confirm: () => true, scrollTo() {},
      addEventListener(name, fn) { listen(windowHandlers, name, fn); },
      location: {hash, href: 'https://qwwaawwqq.github.io/ophthalmology-interview-public/' + hash, origin: 'https://qwwaawwqq.github.io', pathname: '/ophthalmology-interview-public/', search: '', hostname: 'qwwaawwqq.github.io'},
      history: {replaceState(_s, _t, url) { const i = String(url).indexOf('#'); context.window.location.hash = i < 0 ? '' : String(url).slice(i); }},
    },
    navigator: {userAgent: 'Mozilla/5.0 (iPhone)', clipboard: {writeText: async text => { clipboard.push(text); }}},
    fetch: github.fetch, Blob, URL: MockURL, Intl, Date: clock, Set, Map, Object, Array, String, Number, JSON, Math, Error, SyntaxError, TypeError, Promise,
    TextEncoder, TextDecoder, Uint8Array, atob, btoa,
    setInterval() {}, setTimeout(fn, ms) { timers.push({fn, ms}); return timers.length; }, clearTimeout(id) { if (timers[id - 1]) timers[id - 1].fn = null; },
  };
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(hooked, context, {timeout: 10000});
  const qa = context.__qa;
  return {
    qa, toasts, blobs, clipboard, document, windowHandlers, handlers,
    main: () => element('#main').innerHTML,
    textbook: context.window.OphTextbookBridge,
    checkQuizTotals(done, correct) {
      const rows = element('#main').innerHTML.match(/<tr[^>]*data-progress-level="[^"]+"[^>]*>/g) || [];
      assert.equal(rows.length, 3);
      const sum = key => rows.reduce((n, row) => n + Number(row.match(new RegExp('data-' + key + '="(\\d+)"'))?.[1]), 0);
      assert.equal(sum('completed'), done);
      assert.equal(sum('correct'), correct);
    },
    nav: () => element('#nav').innerHTML,
    status: () => element('#save-status').textContent,
    bar: element('.topbar'),
    action(name, value = '') { handlers.get('click')({target: {closest: () => ({dataset: {action: name, value}, disabled: false, setAttribute() {}})}}); },
    type(id, value) { handlers.get('input')({target: {id, value, classList: {contains: () => false}, dataset: {}}}); },
    change(id, props) { handlers.get('change')({target: {id, classList: {contains: () => false}, dataset: {}, ...props}}); },
    async runTimers(filter = () => true) { const due = timers.filter(t => t.fn && filter(t)); for (const t of due) { const fn = t.fn; t.fn = null; await fn(); } },
    async settle() { for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r)); },
  };
}

const results = [];
async function test(name, run) {
  try { await run(); results.push({name, pass: true}); }
  catch (error) { results.push({name, pass: false, message: error.stack}); }
}
const Q = JSON.parse(payload).questions;

(async () => {
  await test('changes are saved automatically and restored after a reload, with no export needed', async () => {
    const local = new MemoryStorage(), session = new MemoryStorage(), github = fakeGitHub();
    const a = boot({local, session, github});
    await a.runTimers();
    assert.equal(a.status(), '已自動保存在此裝置');
    a.qa.put('q:' + Q[0].id, {choice: Q[0].correctIndex, correct: true});
    a.qa.put('interview:intro', {draft: '我的自我介紹草稿', ratings: [true, false, false, false, false], practiced: false});
    assert.equal(a.status(), '正在保存…');
    assert(a.bar.classList.contains('is-dirty'));
    await a.runTimers();
    assert.equal(a.qa.dirty, false, 'saved locally, so leaving the page needs no warning');
    assert.equal(a.status(), '已自動保存在此裝置');
    const b = boot({local, session: new MemoryStorage(), github});
    assert.equal(b.qa.entries['q:' + Q[0].id].correct, true);
    assert.equal(b.qa.entries['interview:intro'].draft, '我的自我介紹草稿');
  });

  await test('difficulty progress follows v1–v3 imports, pending textbook retries, reload and device clearing', async () => {
    const local = new MemoryStorage(), github = fakeGitHub();
    const open = () => {
      const app = boot({local, session: new MemoryStorage(), github});
      app.action('tab', 'quiz');
      return app;
    };
    const a = open(), q = Q[0];
    const [book, draft] = require('../content/textbook-depth/bcsc-s13.json').questions;
    const key = 'textbook:question:' + book.id, wrong = (book.correctIndex + 1) % 4;
    const merge = (version, entries) => a.qa.mergeProgress({format: 'ophthalmology-prep-progress-' + version, entries});
    merge('v1', {['q:' + q.id]: {choice: q.correctIndex}});
    a.checkQuizTotals(1, 1);
    merge('v2', {
      [key]: {choice: wrong, revealed: true},
      ['textbook:question:' + draft.id]: {choice: 1, revealed: false, lastSubmittedChoice: 4},
      'textbook:question:bcsc-s13-rq999': {choice: 1, revealed: true}
    });
    a.checkQuizTotals(2, 1);
    // A new selection in 原文書 is provisional until the learner confirms it.
    a.textbook.write('question', book.id, {choice: wrong, revealed: false});
    a.textbook.write('question', book.id, {choice: book.correctIndex, revealed: false});
    a.qa.render();
    a.checkQuizTotals(2, 1);
    await a.runTimers(t => t.ms === 400);
    const b = open();
    b.checkQuizTotals(2, 1);
    b.action('export');
    const saved = JSON.parse(await b.blobs.at(-1).text());
    assert.equal(saved.entries[key].lastSubmittedChoice, wrong);
    b.action('sync-clear');
    b.checkQuizTotals(0, 0);
    b.qa.mergeProgress(saved);
    b.checkQuizTotals(2, 1);
    b.textbook.write('question', book.id, {choice: book.correctIndex, revealed: true});
    b.action('tab', 'progress');
    b.checkQuizTotals(2, 2);
    assert.equal(b.qa.entries[key].lastSubmittedChoice, undefined);
  });

  await test('weekly first attempts survive a textbook redraft, reload, export/import and device clearing', async () => {
    const local = new MemoryStorage(), github = fakeGitHub();
    const open = () => boot({local, session: new MemoryStorage(), github});
    const a = open(), book = require('../content/textbook-depth/bcsc-s13.json').questions[0];
    const answer = (choice, revealed) => a.textbook.write('question', book.id, {choice, revealed});
    const wrong = (book.correctIndex + 1) % 4;
    answer(wrong, false);
    assert.equal(a.qa.weeklyReport().total.done, 0);
    answer(wrong, true);
    assert.equal(a.qa.weeklyReport().total.weak[0].id, book.id);
    answer(book.correctIndex, false);
    assert.equal(a.qa.weeklyReport().total.weak[0].id, book.id);
    answer(book.correctIndex, true);
    a.action('tab', 'progress');
    a.change('weekly-hours', {value: '8'});
    a.change('weekly-task-0', {checked: true, dataset: {weeklyTask: '0'}});
    const check = app => {
      const report = app.qa.weeklyReport(), w = report.weeks[0];
      assert.equal(report.hours, 8);
      assert.equal(w.tasks & 1, 1);
      assert.deepEqual([w.done, w.fresh, w.first, w.correct, w.weak.length], [1, 1, 1, 0, 0]);
      assert.equal(w.banks.bcsc.first, 1);
    };
    check(a);
    await a.runTimers(t => t.ms === 400);
    const b = open();
    check(b);
    b.action('export');
    const saved = JSON.parse(await b.blobs.at(-1).text());
    assert.equal(saved.format, 'ophthalmology-prep-progress-v3');
    b.action('sync-clear');
    assert.equal(b.qa.weeklyReport().total.done, 0);
    assert.equal(b.qa.weeklyReport().weeks[0].tasks, 0);
    const sample = saved.entries['weekly:question:' + book.id];
    b.qa.mergeProgress({...saved, entries: {
      'weekly:question:unknown': sample,
      ['weekly:question:' + book.id]: {...sample, choice: 9},
      'weekly:plan': {...saved.entries['weekly:plan'], start: '2026-02-30'},
      'weekly:tasks:27': {mask: 1, at: sample.at}
    }});
    assert(!Object.keys(b.qa.entries).some(key => key.startsWith('weekly:')));
    b.qa.mergeProgress(saved);
    b.qa.mergeProgress(saved);
    check(b);
    assert.equal(github.calls.length, 0, 'no network needed');
  });

  await test('optional firstSeconds: old files import unchanged, merge keeps the first record, bad values drop only the field, sync keeps it', async () => {
    const github = fakeGitHub();
    const open = () => boot({local: new MemoryStorage(), session: new MemoryStorage(), github});
    const a = open(), book = require('../content/textbook-depth/bcsc-s13.json').questions[1];
    const wk = 'weekly:question:' + book.id, wrong = (book.correctIndex + 1) % 4;
    const plain = v => JSON.parse(JSON.stringify(v));
    a.textbook.write('question', book.id, {choice: wrong, revealed: true});
    a.action('export');
    const saved = JSON.parse(await a.blobs.at(-1).text()), sample = saved.entries[wk];
    assert(sample && !('firstSeconds' in sample), 'a writeback from outside a card records no duration');
    // A file without the field imports exactly as before.
    const old = open();
    old.qa.mergeProgress(saved);
    assert.equal(JSON.stringify(old.qa.entries[wk]), JSON.stringify(sample));
    // Invalid values drop only the optional field; the record is kept. Unknown
    // fields are ignored the same way, which is how an older page reads a new file.
    for (const firstSeconds of [0, 3601, 1.5, '12', -3, null, true]) {
      const c = open();
      c.qa.mergeProgress({...saved, entries: {...saved.entries, [wk]: {...sample, firstSeconds, firstSecondz: 5}}});
      assert.deepEqual(plain(c.qa.entries[wk]), sample, 'invalid firstSeconds ' + JSON.stringify(firstSeconds));
    }
    for (const firstSeconds of [1, 42, 3600]) {
      const c = open();
      c.qa.mergeProgress({...saved, entries: {...saved.entries, [wk]: {...sample, firstSeconds}}});
      assert.deepEqual(plain(c.qa.entries[wk]), {...sample, firstSeconds});
    }
    // Same first instant: the lower choice is the first record, and its duration wins.
    const low = Math.min(sample.choice, 3 - sample.choice), high = 3 - low;
    const first = {...sample, choice: low}, second = {...sample, choice: high};
    const merged = (x, y) => {
      const c = open();
      c.qa.mergeProgress({...saved, entries: {...saved.entries, [wk]: x}});
      c.qa.mergeProgress({...saved, entries: {...saved.entries, [wk]: y}});
      return c.qa.entries[wk];
    };
    for (const [x, y] of [[{...first, firstSeconds: 12}, {...second, firstSeconds: 40}], [{...second, firstSeconds: 40}, {...first, firstSeconds: 12}]]) {
      const m = merged(x, y);
      assert.equal(m.choice, low);
      assert.equal(m.firstSeconds, 12);
    }
    // A later first answer's duration is never copied onto the first record.
    assert(!('firstSeconds' in merged(first, {...second, firstSeconds: 40})), 'later record timed, first first');
    assert(!('firstSeconds' in merged({...second, firstSeconds: 40}, first)), 'later record timed, later first');
    assert.equal(merged({...first, firstSeconds: 12}, second).firstSeconds, 12, 'first record timed');
    assert.equal(merged(second, {...first, firstSeconds: 12}).firstSeconds, 12, 'first record timed, reversed');
    assert(!('firstSeconds' in merged(first, second)));
    // Successive imports converge in any order (A untimed at 01:00, B 40 s at 02:00, C 12 s at 03:00).
    const shift = h => new Date(Date.parse(sample.firstAt) + h * 3600000).toISOString();
    const rec = (h, firstSeconds) => {
      const r = {...sample, firstAt: shift(h), at: shift(h)};
      delete r.lastAt; delete r.practiceAt;
      return firstSeconds ? {...r, firstSeconds} : r;
    };
    const chain = list => {
      const c = open();
      for (const r of list) c.qa.mergeProgress({...saved, entries: {...saved.entries, [wk]: r}});
      return plain(c.qa.entries[wk]);
    };
    const [A, B, C] = [rec(0, 0), rec(1, 40), rec(2, 12)];
    const orders = [[A, B, C], [A, C, B], [B, A, C], [B, C, A], [C, A, B], [C, B, A]].map(chain);
    for (const o of orders) assert.deepEqual(o, orders[0], 'merge order independent');
    assert.equal(orders[0].firstAt, A.firstAt);
    assert(!('firstSeconds' in orders[0]), 'the untimed first answer stays untimed');
    const timed = [[B, C], [C, B]].map(chain);
    assert.deepEqual(timed[0], timed[1]);
    assert.equal(timed[0].firstSeconds, 40, 'the earlier timed answer keeps its own duration');
    // Identical first answers with different durations converge on the shorter one in either order.
    assert.equal(merged({...first, firstSeconds: 12}, {...first, firstSeconds: 40}).firstSeconds, 12, 'tie a,b');
    assert.equal(merged({...first, firstSeconds: 40}, {...first, firstSeconds: 12}).firstSeconds, 12, 'tie b,a');
    assert.equal(merged({...first, firstSeconds: 40}, first).firstSeconds, 40, 'tie, one side only');
    // Private sync round trip keeps the field.
    const d = open(), e = open();
    d.qa.mergeProgress({...saved, entries: {...saved.entries, [wk]: {...sample, firstSeconds: 25}}});
    github.add('me/p', 'tok');
    for (const app of [d, e]) {
      app.action('tab', 'sync');
      app.type('sync-owner', 'me');
      app.type('sync-repo', 'p');
      app.type('sync-token', 'tok');
      app.action('sync-connect');
      await app.settle();
    }
    assert(await d.qa.syncNow('manual'));
    assert(await e.qa.syncNow('manual'));
    assert.equal(e.qa.entries[wk].firstSeconds, 25);
    assert.equal(JSON.parse(github.repos.get('me/p').file.text).entries[wk].firstSeconds, 25);
  });

  await test('only a newer submitted legacy answer can resolve a weakness without rewriting tracked weeks', async () => {
    const local = new MemoryStorage(), github = fakeGitHub();
    const open = () => boot({local, session: new MemoryStorage(), github});
    const app = open(), q = require('../content/textbook-depth/bcsc-s03.json').questions[0];
    const right = q.correctIndex, wrong = (right + 1) % 4;
    app.textbook.write('question', q.id, {choice: wrong, revealed: true});
    const key = 'textbook:question:' + q.id;
    const first = Date.parse(app.qa.entries[key].at);
    const early = JSON.parse(JSON.stringify(app.qa.progressPayload()));
    const legacy = (offset, choice, revealed) => app.qa.mergeProgress({
      format: 'ophthalmology-prep-progress-v2',
      entries: {[key]: {at: new Date(first + offset).toISOString(), choice, revealed}}
    });
    const check = (a, pending) => {
      const report = a.qa.weeklyReport();
      assert.deepEqual([report.total.done, report.total.first, report.total.correct, report.total.weak.length], [1, 1, 0, pending]);
      assert.equal(report.weeks[0].weak.length, pending);
      assert.equal(report.weeks[1].done, 0);
    };
    legacy(1000, right, false);
    check(app, 1);
    legacy(7 * 86400000, right, true);
    check(app, 0);
    legacy(2000, wrong, true);
    legacy(8 * 86400000, wrong, false);
    app.qa.mergeProgress(early);
    check(app, 0);
    await app.runTimers(t => t.ms === 400);
    const restored = open();
    check(restored, 0);
    restored.qa.mergeProgress(early);
    check(restored, 0);
  });

  await test('retries after restoring a faster device keep the first attempt and survive another import', () => {
    const open = () => boot({local: new MemoryStorage(), session: new MemoryStorage(), github: fakeGitHub()});
    const a = open(), q = Q[0], key = 'q:' + q.id, wk = 'weekly:question:' + q.id;
    const wrong = (q.correctIndex + 1) % 4;
    a.qa.put(key, {choice: wrong, correct: false});
    const saved = JSON.parse(JSON.stringify(a.qa.progressPayload()));
    const future = new Date(Date.now() + 60000).toISOString();
    saved.entries[key].at = saved.entries[wk].firstAt = saved.entries[wk].at = future;
    const b = open();
    b.qa.mergeProgress(saved);
    b.qa.put(key, {choice: q.correctIndex, correct: true});
    assert(b.qa.entries[wk].at > future);
    assert.equal(b.qa.entries[key].at, b.qa.entries[wk].at);
    const c = open();
    c.qa.mergeProgress(JSON.parse(JSON.stringify(b.qa.progressPayload())));
    c.qa.mergeProgress(saved);
    for (const app of [b, c]) {
      const total = app.qa.weeklyReport().total;
      assert.deepEqual([total.done, total.first, total.correct, total.weak.length], [1, 1, 0, 0]);
      assert.equal(app.qa.entries[wk].firstAt, future);
      assert.equal(app.qa.entries[wk].choice, wrong);
      assert.equal(app.qa.entries[key].choice, q.correctIndex);
    }
  });

  await test('clock skew across weeks preserves the real retry day and the original first day through restore and rebasing', () => {
    const open = () => boot({local: new MemoryStorage(), session: new MemoryStorage(), github: fakeGitHub()});
    const a = open(), q = Q[0], key = 'q:' + q.id, wk = 'weekly:question:' + q.id;
    const wrong = (q.correctIndex + 1) % 4;
    a.qa.put(key, {choice: wrong, correct: false});
    const saved = JSON.parse(JSON.stringify(a.qa.progressPayload()));
    const today = saved.entries[wk].days[0];
    const shift = n => new Date(Date.parse(today) + n * 86400000).toISOString().slice(0, 10);
    const next = shift(7), future = next + 'T12:00:00.000Z';
    saved.entries[key].at = saved.entries[wk].firstAt = saved.entries[wk].at = future;
    saved.entries[wk].days = [next];
    saved.entries['weekly:plan'].start = next;
    const b = open();
    b.qa.mergeProgress(saved);
    b.qa.put(key, {choice: q.correctIndex, correct: true});
    const c = open();
    c.qa.mergeProgress(JSON.parse(JSON.stringify(b.qa.progressPayload())));
    c.qa.mergeProgress(saved);
    const check = (app, i) => {
      const ledger = app.qa.entries[wk], {weeks, total} = app.qa.weeklyReport();
      assert.deepEqual(Array.from(ledger.days), [today, next]);
      assert(ledger.at > future);
      assert.equal(ledger.firstAt, future);
      assert.equal(ledger.choice, wrong);
      assert.deepEqual([weeks[i].done, weeks[i].first, weeks[i+1].done, weeks[i+1].first], [1, 0, 1, 1]);
      assert.deepEqual([total.done, total.first, total.correct, total.weak.length], [1, 1, 0, 0]);
    };
    check(b, 0);
    check(c, 0);
    c.action('tab', 'progress');
    c.change('weekly-start', {value: shift(-7)});
    check(c, 1);
  });

  await test('a newer draft cannot erase legacy submissions on reload or export in either merge order', async () => {
    const book = require('../content/textbook-depth/bcsc-s03.json').questions[0];
    const key = 'textbook:question:' + book.id, wk = 'weekly:question:' + book.id;
    const payload = (choice, revealed, at) => ({
      format: 'ophthalmology-prep-progress-v2',
      entries: {[key]: {choice, revealed, at: new Date(at).toISOString()}}
    });
    const old = payload((book.correctIndex + 1) % 4, true, Date.now() - 10000);
    const draft = payload(book.correctIndex, false, Date.now() + 7 * 86400000);
    for (const order of [[old, draft], [draft, old]]) {
      const local = new MemoryStorage();
      const open = (storage = local) => boot({local: storage, session: new MemoryStorage(), github: fakeGitHub()});
      const app = open();
      app.qa.mergeProgress(order[0]);
      assert(!app.qa.entries[wk], 'no eager ledger for standalone legacy entries');
      app.qa.mergeProgress(order[1]);
      await app.runTimers(t => t.ms === 400);
      const fromBackup = open(new MemoryStorage());
      fromBackup.qa.mergeProgress(JSON.parse(JSON.stringify(app.qa.progressPayload())));
      for (const restored of [open(), fromBackup]) {
        assert.equal(restored.qa.entries[key].revealed, false);
        assert.equal(restored.qa.entries[key].lastSubmittedChoice, undefined);
        assert.equal(restored.qa.entries[wk].days.length, 0);
        assert.equal(restored.qa.weeklyReport().total.done, 0);
        restored.textbook.write('question', book.id, {choice: book.correctIndex, revealed: true});
        const after = open(new MemoryStorage());
        after.qa.mergeProgress(JSON.parse(JSON.stringify(restored.qa.progressPayload())));
        const {total, weeks} = after.qa.weeklyReport();
        assert.deepEqual([total.done, total.first, total.correct, total.weak.length], [1, 0, 0, 0]);
        assert.equal(weeks[0].done, 1);
      }
    }
  });

  await test('v1–v3 latest-only history and retries of old questions never inflate weekly first accuracy', () => {
    const a = boot({local: new MemoryStorage(), session: new MemoryStorage(), github: fakeGitHub()});
    const [book, extra] = [require('../content/textbook-depth/bcsc-s01.json'), require('../content/textbook-depth/additional-practice.json')].map(p => p.questions[0]);
    const core = Q[0];
    const legacy = (v, entries) => a.qa.mergeProgress({format: 'ophthalmology-prep-progress-v' + v, entries});
    legacy(1, {['q:' + core.id]: {choice: core.correctIndex}});
    legacy(2, {['textbook:question:' + book.id]: {choice: 1, revealed: false, lastSubmittedChoice: 0}});
    legacy(3, {['textbook:extra-question:' + extra.id]: {choice: extra.correctIndex, revealed: true}});
    assert.equal(a.qa.weeklyReport().total.done, 0);
    a.action('practice-one', core.id);
    a.change('answer', {name: 'answer', value: String(core.correctIndex)});
    a.action('submit');
    a.textbook.write('question', book.id, {choice: book.correctIndex, revealed: true});
    a.textbook.write('extra-question', extra.id, {choice: extra.correctIndex, revealed: true});
    const w = a.qa.weeklyReport().weeks[0];
    assert.deepEqual([w.done, w.fresh, w.first, w.correct], [3, 3, 0, 0]);
    a.action('tab', 'quiz');
    a.checkQuizTotals(3, 3);
  });



  function timerTab(local = new MemoryStorage(), github = fakeGitHub(), start = '2028-01-03T09:00:00', hash = '') {
    let ms = Date.parse(start);
    class Clock extends Date {
      constructor(...args) { super(...(args.length ? args : [ms])); }
      static now() { return ms; }
    }
    const app = boot({local, session: new MemoryStorage(), github, hash, clock: Clock});
    const tick = seconds => { ms += seconds * 1000; app.qa.studyTimerTick(); };
    return {app, tick, state: () => app.qa.studyTimerState(),
      control(name) { app.action('weekly-timer', name); }};
  }

  await test('the difficulty-calibration export holds only confirmed first answers and matches calibrate-difficulty.py', async () => {
    const local = new MemoryStorage(), session = new MemoryStorage(), github = fakeGitHub();
    github.add('calib-owner/calib-repo', 'calib-token-123');
    const a = boot({local, session, github});
    a.action('tab', 'sync');
    a.type('sync-owner', 'calib-owner'); a.type('sync-repo', 'calib-repo'); a.type('sync-token', 'calib-token-123');
    a.action('sync-connect'); await a.settle();
    assert(a.qa.cloudConfig(), 'connected before export');
    assert(a.main().includes('匯出難度校準資料'));
    assert(a.main().includes('只含逐題首答對錯與編輯分級，沒有裝置或帳號資訊；可寄給維護者協助校準題目難度。'));
    const index = [...a.qa.weeklyIndex().values()];
    const one = bank => index.find(q => q.bankKind === bank);
    const pick = ok => q => ok ? q.correctIndex : (q.correctIndex + 1) % 4;
    const at = day => day + 'T06:00:00.000Z';
    const answer = (q, days, firstOk, lastOk, extra = {}) => ({days, firstDay: days[0], firstAt: at(days[0]), at: at(days.at(-1)),
      choice: pick(firstOk)(q), lastChoice: pick(lastOk)(q), legacy: false, ...extra});
    const core = index.find(q => q.bankKind === 'core' && q.pastExam === true), bcsc = one('bcsc'), hard = one('hard'), extra = one('extra');
    const legacy = index.find(q => q.bankKind === 'core' && q !== core);
    a.qa.mergeProgress({format: 'ophthalmology-prep-progress-v3', entries: {
      ['weekly:question:' + core.id]: answer(core, ['2026-12-10', '2026-12-12', '2026-12-14'], false, true, {firstSeconds: 37}),
      ['weekly:question:' + bcsc.id]: answer(bcsc, ['2026-12-11'], true, true),
      ['weekly:question:' + hard.id]: answer(hard, ['2026-12-12', '2026-12-13'], false, false),
      ['weekly:question:' + extra.id]: answer(extra, ['2026-12-13'], true, true),
      ['weekly:question:' + legacy.id]: {days: [], legacy: true, at: at('2026-12-01')},
    }});
    const before = JSON.stringify(a.qa.entries);
    const blobCount = a.blobs.length;
    a.action('sync-calibration-export');
    assert.equal(a.blobs.length, blobCount + 1, 'one file downloaded');
    assert.equal(JSON.stringify(a.qa.entries), before, 'export changes no progress');
    const text = await a.blobs.at(-1).text();
    const file = a.document.createElement('a').download;
    const data = JSON.parse(text);
    assert.deepEqual(Object.keys(data).sort(), ['contentVersion', 'exportedAt', 'kind', 'rows', 'schemaVersion']);
    assert.equal(data.schemaVersion, 1);
    assert.equal(data.kind, 'oph-difficulty-calibration');
    assert.match(data.exportedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(file, 'oph-difficulty-calibration-' + data.exportedAt + '.json');
    const taipei = new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date());
    assert.equal(data.exportedAt, taipei, 'Taipei date');
    assert(data.contentVersion === null || /^[0-9a-f]{16}$/.test(data.contentVersion));
    assert.equal(data.rows.length, 4, 'one row per confirmed first answer');
    const keys = ['bankKind', 'first', 'firstDay', 'firstSeconds', 'id', 'level', 'pastExam', 'retries', 'stillWrong'];
    for (const row of data.rows) assert.deepEqual(Object.keys(row).sort(), keys, row.id);
    assert(!data.rows.some(r => r.id === legacy.id), 'no row without a first answer');
    const row = id => data.rows.find(r => r.id === id);
    assert.deepEqual({...row(core.id), level: undefined}, {id: core.id, bankKind: 'core', pastExam: true, level: undefined, first: 'wrong',
      retries: 2, stillWrong: false, firstDay: '2026-12-10', firstSeconds: 37});
    assert.equal(row(bcsc.id).first, 'correct');
    assert.equal(row(bcsc.id).firstSeconds, null);
    assert.equal(row(hard.id).stillWrong, true);
    assert.deepEqual(data.rows.map(r => r.bankKind).sort(), ['bcsc', 'core', 'extra', 'hard']);
    for (const secret of ['calib-owner', 'calib-repo', 'calib-token-123', 'iPhone', 'T06:00'])
      assert(!text.includes(secret), 'export must not contain ' + secret);
    // Both ends share one contract: the maintainer script reads the file without skipping it.
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'oph-calib-'));
    try {
      const out = path.join(dir, file);
      fs.writeFileSync(out, text);
      const run = spawnSync('python3', [path.join(__dirname, 'calibrate-difficulty.py'), out, '--min-learners', '1'], {encoding: 'utf8'});
      assert.equal(run.status, 0, run.stderr);
      assert(!run.stderr.includes('略過'), run.stderr);
      assert.match(run.stdout, /學習者檔案：1/);
    } finally { fs.rmSync(dir, {recursive: true, force: true}); }
    // With no first answer the file is still valid and holds no rows.
    const empty = boot({local: new MemoryStorage(), session: new MemoryStorage(), github: fakeGitHub()});
    empty.action('sync-calibration-export');
    assert.deepEqual(JSON.parse(await empty.blobs.at(-1).text()).rows, []);
  });

  const reportStart = '2028-01-03';
  function reportFixture(day, hours = 10) {
    const date = offset => new Date(Date.parse(reportStart) + offset * 86400000).toISOString().slice(0,10);
    const stamp = offset => date(offset) + 'T06:00:00.000Z';
    const tab = timerTab(undefined, undefined, date(day) + 'T12:00:00'), {qa} = tab.app;
    const merge = entries => qa.mergeProgress({format: 'ophthalmology-prep-progress-v3', entries});
    merge({'weekly:plan': {start: reportStart, hours, manual: true, at: stamp(0)}});
    const answer = (q, first, correct, last = first, latest = correct, legacy = false) => {
      const pick = ok => ok ? q.correctIndex : (q.correctIndex + 1) % 4;
      return {days: [...new Set([date(first), date(last)])].sort(), firstDay: date(first),
        firstAt: stamp(first), at: stamp(last), choice: pick(correct), lastChoice: pick(latest), legacy};
    };
    return {qa, date, stamp, merge, answer};
  }

  await test('weekly trends attribute each first attempt once, separate later corrections and suppress unknown or future scores', () => {
    const {qa, answer, merge} = reportFixture(14);
    const one = bank => Array.from(qa.weeklyIndex().values()).find(q => q.bankKind === bank);
    const bcsc = one('bcsc'), hard = one('hard'), extra = one('extra');
    const items = {
      ['weekly:question:' + Q[0].id]: answer(Q[0], 0, false, 8, true),
      ['weekly:question:' + bcsc.id]: answer(bcsc, 1, false, 6, false),
      ['weekly:question:' + hard.id]: answer(hard, 2, true, 7, false),
      ['weekly:question:' + extra.id]: {...answer(extra, 7, true), days: ['2028-01-09', '2028-01-10']},
      ['weekly:question:' + Q[1].id]: answer(Q[1], 3, false, 3, false, true),
      ['weekly:question:' + Q[2].id]: answer(Q[2], 15, true),
      ['weekly:question:' + Q[3].id]: answer(Q[3], 8, false, 15, true),
      ['weekly:question:' + Q[4].id]: {...answer(Q[4], 15, false), days: ['2028-01-17','2028-01-18']}
    };
    merge(items);
    merge(items);
    const before = JSON.stringify(qa.entries);
    const r = qa.weeklyProgressReport(1);
    assert.equal(r.trend.length, 26);
    assert.deepEqual([r.status, r.done, r.first, r.correct, r.weak, r.unknown], ['past', 5, 3, 1, 1, 0]);
    assert.equal(r.first - r.correct - r.weak - r.unknown, 1);
    assert.equal(r.banks.core.first, 1);
    assert.equal(r.banks.bcsc.weak, 1);
    assert.equal(r.banks.hard.correct, 1);
    assert.equal(r.banks.extra.first, 0);
    assert.equal(r.topics.reduce((n,t) => n + t.first - t.correct, 0), 2);
    assert.equal(r.topics.reduce((n,t) => n + t.weak, 0), 1);
    const next = r.trend[1];
    assert.deepEqual([next.first, next.correct, next.weak, next.unknown], [2, 1, 0, 1]);
    assert.equal(next.banks.extra.correct, 1);
    assert.equal(next.banks.hard.first, 0);
    assert.equal(r.trend[2].status, 'current');
    assert.equal(r.trend[2].done, 1);
    assert.equal(r.trend[2].first, 0);
    const asOf = qa.weeklyReport('2028-01-17');
    assert.equal(asOf.total.first, 5);
    assert.deepEqual([asOf.weeks[2].done,asOf.weeks[2].first,asOf.weeks[2].weak.length], [1,0,0]);
    assert.equal(qa.weeklyReport('2028-01-18').weeks[2].first, 2);
    assert.equal(qa.weeklyReport('2028-01-18').weeks[2].weak.length, 1);
    assert.equal(r.trend.reduce((n,w) => n + w.first, 0), 5);
    for (const w of r.trend) {
      for (const field of ['first', 'correct', 'done', 'weak', 'unknown']) {
        assert.equal(Object.values(w.banks).reduce((n,b) => n+b[field], 0), w[field]);
      }
    }
    const future = qa.weeklyProgressReport(4);
    assert.deepEqual([future.status, future.source, future.planned, future.actual, future.delta],
      ['future', 'preview', null, null, null]);
    assert.equal(JSON.stringify(qa.entries), before);
  });

  await test('opening estimates use only information before the selected week, even after a retry or full overtime', () => {
    const {qa, date, stamp, answer, merge} = reportFixture(7);
    const first = qa.weeklyProgressReport(1);
    const row = q => 'weekly:question:' + q.id;
    const prior = Object.fromEntries(Q.slice(0, 12).map(q => [row(q), answer(q, 0, false)]));
    merge(prior);
    const opening = qa.weeklyProgressReport(2);
    assert.equal(opening.source, 'estimate');
    assert(opening.planned.mistakes > 0);
    assert.deepEqual(qa.weeklyProgressReport(1).planned, first.planned);
    for (const [kind, seconds] of Object.entries(opening.planned)) {
      assert.equal(seconds, qa.weeklyDaily().days.reduce((n,d) => n + (d.focus[kind] || 0), 0));
    }
    const at = stamp(7), t = Date.parse(at) / 1000;
    merge({
      ...Object.fromEntries(Q.slice(0, 12).map(q => [row(q), answer(q, 0, false, 7, true)])),
      [row(Q[12])]: answer(Q[12], 7, true),
      [row(Q[13])]: answer(Q[13], 9, false),
      ['weekly:time:' + date(7)]: {at, spans: [[t - 180, t]], activities: [[t - 180, t - 60, 'quiz']]},
      'weekly:manual:weekday-book': {kind: 'bcsc', minutes: 600, date: date(7), at},
      'weekly:manual:weekday-extra': {kind: 'reading', minutes: 5, date: date(7), at},
      'weekly:manual:weekday-past': {kind: 'review', minutes: 60, date: date(1), at}
    });
    const updated = qa.weeklyProgressReport(2);
    assert.deepEqual(updated.planned, opening.planned);
    assert.equal(updated.totalSeconds, 36480);
    assert.deepEqual({...updated.actual}, {quiz: 120, mistakes: 0, textbook: 36000, learn: 300, practice: 0, other: 60});
    assert.equal(Object.values(updated.delta).reduce((a,b) => a+b, 0), 480);
    for (const k of Object.keys(updated.actual)) assert.equal(updated.delta[k], updated.actual[k] - updated.planned[k]);
    assert.equal(qa.weeklyProgressReport(1).weak, 0);
    assert.equal(qa.weeklyProgressReport(1).first, 12);
    assert.equal(qa.weeklyProgressReport(1).correct, 0);
  });

  await test('all opening estimates conserve seconds and never reveal a topic through a different week during pending retests', () => {
    const {qa, merge, answer} = reportFixture(182, 3);
    merge({['weekly:question:' + Q[0].id]: answer(Q[0], 0, false)});
    const h = qa.studyHistory();
    for (let week = 1; week <= 26; week++) {
      const r = qa.weeklyProgressReport(week, h);
      assert.equal(r.status, 'past');
      assert.equal(r.blind, true);
      assert.equal(r.topics.length, 0);
      assert(Object.values(r.planned).every(n => Number.isInteger(n) && n >= 0));
      assert.equal(Object.values(r.planned).reduce((a,b) => a+b, 0), 10800);
      assert.equal(r.planned.other, 0);
    }
    for (const n of [25, 26]) {
      assert(qa.weeklyReportBlind(h));
      merge(Object.fromEntries(Array.from(qa.weeklyRetest(n).ids, id =>
        ['weekly:question:' + id, answer(qa.weeklyIndex().get(id), 182, true)])));
    }
    const done = qa.weeklyProgressReport(1);
    assert.equal(done.blind, false);
    assert.equal(done.topics.length, 1);
    assert.equal(done.trend.reduce((n,w) => n + w.first, 0), 1);
  });

  await test('reading the report cannot restart a manually started clock after idle', () => {
    const tab = timerTab();
    tab.control('start');
    tab.tick(16);
    assert.equal(tab.state().status, 'idle');
    tab.app.handlers.get('keydown')({target: {closest: selector => selector === '#weekly-report'}});
    tab.tick(5);
    assert.equal(tab.state().status, 'idle');
    assert.equal(tab.state().weekSeconds, 0);
  });

  function nextPlan(qa, week) {
    const entries = JSON.stringify(qa.entries), h = qa.studyHistory();
    const next = qa.weeklyNextPlan(qa.weeklyProgressReport(week, h), h);
    assert.equal(JSON.stringify(qa.entries), entries, 'viewing a forecast must be read-only');
    if (next) {
      assert.equal(next.week, week+1);
      for (const plan of [next.planned, next.base].filter(Boolean)) {
        assert(Object.values(plan).every(n => Number.isInteger(n) && n >= 0));
        assert.equal(Object.values(plan).reduce((a,b) => a+b,0), h.goalSeconds);
        assert.equal(plan.other, 0);
      }
      if (next.delta) {
        assert.equal(Object.values(next.delta).reduce((a,b) => a+b,0), 0);
        for (const k in next.planned) assert.equal(next.delta[k], next.planned[k] - next.base[k]);
      }
    }
    return next;
  }
  function checkRollover(next, qa) {
    // This second device has not opened the report. The new week must apply
    // the same plan on its first visit with no interaction or saved preview.
    const daily = qa.weeklyDaily();
    checkDailyFocus(daily);
    assert.equal(daily.week, next.week);
    for (const [k,n] of Object.entries(next.planned)) {
      assert.equal(daily.days.reduce((s,d) => s+(d.focus[k] || 0),0), n, k);
    }
    for (const [k,n] of Object.entries(next.practice)) {
      assert.equal(k === 'deferred' ? daily.deferred : daily.days.reduce((s,d) => s+(d[k] || 0),0), n, k);
    }
    return daily;
  }

  await test('weekly activity mix changes the following schedule at equal time, with bounded carry and immutable opening seconds', () => {
    const preview = (kind, minutes) => {
      const a = reportFixture(6), b = reportFixture(7);
      const log = {'weekly:manual:previous-week': {date: a.date(5), at: a.stamp(5), minutes, kind}};
      a.merge(log);
      b.merge(log);
      const next = nextPlan(a.qa, 1);
      assert.equal(next.source, 'forecast');
      const daily = checkRollover(next, b.qa);
      assert(daily.days.every(d => d.left <= d.capacity && d.capacity * 3 <= d.minutes));
      if (next.adjustment?.limited) {
        assert(daily.days.every(d => d.capacity <= d.base + Math.floor(d.minutes / 20)));
      }
      assert(b.qa.studyManualSave({date: b.date(7), minutes: 20, kind: 'course'}).ok);
      const saved = b.qa.weeklyProgressReport(2);
      assert.equal(saved.source, 'saved');
      assert.deepEqual({...saved.planned}, {...next.planned});
      assert(b.qa.studyManualSave({date: b.date(6), minutes: 60, kind: 'bcsc'}).ok);
      assert.deepEqual(b.qa.weeklyProgressReport(2).planned, saved.planned);
      const archive = nextPlan(b.qa, 1);
      assert.equal(archive.source, 'saved');
      assert.deepEqual(archive.planned, saved.planned);
      assert.equal(archive.delta, undefined, 'no fabricated historical changes');
      return next;
    };
    const book = preview('bcsc', 120), notes = preview('reading', 120);
    assert(book.adjustment.byTime && book.adjustment.limited);
    assert(book.planned.textbook < notes.planned.textbook);
    assert(notes.planned.learn < book.planned.learn);
    assert.deepEqual({...book.base}, {...notes.base});
    assert.equal(preview('other', 120).adjustment.byTime, false);
    assert.equal(preview('bcsc', 59).adjustment, null);
    assert(preview('bcsc', 60).adjustment.limited);
    const normal = preview('bcsc', 450);
    assert(!normal.adjustment.limited && book.practice.fresh < normal.practice.fresh);
  });

  await test('opposite trends with the same pooled first accuracy and latest correct answers shift the next real session', () => {
    const compare = (first, second, n = 10) => {
      const a = reportFixture(13), b = reportFixture(14), rows = {};
      for (let i = 0; i < 2*n; i++) {
        const date = i < n ? 0 : 7;
        rows['weekly:question:' + Q[i].id] = a.answer(Q[i], date, i%n < (i<n ? first : second), date+1, true);
      }
      a.merge(rows);
      b.merge(rows);
      const next = nextPlan(a.qa, 2);
      checkRollover(next, b.qa);
      assert.equal(next.practice.review, 0);
      return next;
    };
    const improving = compare(7, 8), falling = compare(8, 7);
    assert.equal(improving.adjustment.trend, 'up');
    assert.equal(falling.adjustment.trend, 'down');
    assert.deepEqual({...improving.base}, {...falling.base});
    assert(improving.planned.practice > falling.planned.practice);
    assert(falling.planned.textbook > improving.planned.textbook);
    const sparse = compare(4, 0, 4);
    assert.equal(sparse.adjustment, null);
    assert.deepEqual(sparse.base, sparse.planned);
    assert.equal(compare(5, 0, 5).adjustment.banks.core.trend, 'down');
  });

  await test('either of the four prior weak banks can lead a real round without changing first scores after correction', () => {
    for (const bank of ['core','bcsc','hard','extra']) {
      const a = reportFixture(6), b = reportFixture(7);
      const questions = Array.from(a.qa.weeklyIndex().values()), rows = {};
      let weak;
      for (const key of ['core','bcsc','hard','extra']) {
        // Only four Hard questions are due through week 2. Leave capacity
        // in every bank to test priority independently of quota exhaustion.
        for (const [i,q] of questions.filter(q => q.bankKind === key).slice(0,key === 'hard' ? 2 : 6).entries()) {
          const correct = bank !== key || i > 0;
          if (!correct) weak = q;
          rows['weekly:question:' + q.id] = a.answer(q, 2, correct);
        }
      }
      a.merge(rows);
      b.merge(rows);
      const next = nextPlan(a.qa, 1);
      const daily = checkRollover(next, b.qa);
      assert.equal(next.adjustment.bank, bank);
      assert.equal(next.adjustment.weak, 1);
      assert(next.adjustment.topic && next.practice.review === 1);
      for (const ids of [daily.ids, b.qa.weeklyAdaptive().ids]) {
        assert.equal(ids[0], weak.id);
        assert.equal(b.qa.weeklyIndex().get(ids[1]).bankKind, bank, 'new material also favors the weak bank');
      }
      b.merge({['weekly:question:' + weak.id]: a.answer(weak, 2, false, 7, true)});
      const previous = b.qa.weeklyProgressReport(1);
      assert.deepEqual([previous.first, previous.correct, previous.weak], [20,19,0]);
      assert(!b.qa.weeklyDaily().ids.includes(weak.id));
      assert.equal(b.qa.weeklyDaily().adjustment, null);
    }
  });

  await test('a single unresolved miss gets a retry even below trend thresholds, without exceeding a bank quota', () => {
    const a = reportFixture(13), b = reportFixture(14);
    const q = Array.from(a.qa.weeklyIndex().values()).find(q => q.bankKind === 'extra');
    const records = {['weekly:question:' + q.id]: a.answer(q, 13, false),
      'weekly:manual:sparse-minutes': {kind:'bcsc', date:a.date(8), at:a.stamp(8), minutes:106}};
    a.merge(records);
    b.merge(records);
    const next = nextPlan(a.qa, 2), daily = checkRollover(next,b.qa);
    assert.equal(next.adjustment.trend, 'sparse');
    assert.equal(next.adjustment.banks.extra.trend, 'sparse');
    assert.equal(next.practice.review, 1);
    assert.equal(daily.ids[0], q.id);
    assert.equal(daily.nextReview, 1);
    assert.equal(daily.days.reduce((n,d) => n+d.base, 0), 56);
    assert(daily.days.every(d => d.fresh >= d.base && d.left <= d.capacity));
    const hard = Array.from(a.qa.weeklyIndex().values()).filter(q => q.bankKind === 'hard').slice(0,6);
    b.merge(Object.fromEntries(hard.map((q,i) => ['weekly:question:' + q.id, a.answer(q,7,i > 1)])));
    const after = b.qa.weeklyDaily();
    assert.equal(after.adjustment.bank, 'hard');
    assert(after.nextReview > 0);
    assert(hard.slice(0,2).some(q => after.ids.slice(0, after.nextReview).includes(q.id)),
      'reaching a bank’s cumulative new quota cannot block an available retry');
    assert(after.ids.slice(after.nextReview).every(id => b.qa.weeklyIndex().get(id).bankKind !== 'hard'));
  });

  await test('weak topics come from the chosen bank and a large carry leaves room for review', () => {
    const a = reportFixture(13), b = reportFixture(14);
    const records = {}, seen = new Set();
    for (const q of Q) {
      if (seen.has(q.topicId)) continue;
      seen.add(q.topicId);
      records['weekly:question:' + q.id] = a.answer(q, 7, false);
      if (seen.size === 4) break;
    }
    const book = require('../content/textbook-depth/bcsc-s01.json');
    for (const [i,q] of book.questions.slice(0,6).entries()) {
      records['weekly:question:' + q.id] = a.answer(q, 7, i >= 3);
    }
    a.merge(records);
    b.merge(records);
    const next = nextPlan(a.qa, 2), daily = checkRollover(next, b.qa);
    assert.equal(next.adjustment.bank, 'core');
    const topic = a.qa.weeklyProgressReport(2).topics.find(t => t.topic === next.adjustment.topic);
    assert(topic.banks.core.weak > 0);
    assert(next.practice.deferred > 0 && next.practice.review > 0);
    assert(daily.nextReview && daily.ids.length <= daily.today.left);
  });

  await test('an older backlog in another bank cannot displace the sole reserved retry from last week', () => {
    const a = reportFixture(55), b = reportFixture(56), records = {};
    const book = require('../content/textbook-depth/bcsc-s01.json');
    for (const q of book.questions.slice(0,10)) records['weekly:question:' + q.id] = a.answer(q, 42, false);
    for (const [i,q] of Q.slice(0,21).entries()) {
      records['weekly:question:' + q.id] = a.answer(q, 55, i !== 20);
    }
    a.merge(records);
    b.merge(records);
    const next = nextPlan(a.qa, 8), daily = checkRollover(next,b.qa);
    assert.equal(next.adjustment.bank, 'core');
    assert.equal(next.practice.review, 1);
    assert.equal(daily.nextReview, 1);
    assert.equal(daily.focus.reviewId, Q[20].id);
    assert.equal(daily.ids[0], Q[20].id);
    assert.equal(b.qa.weeklyAdaptive().ids[0], Q[20].id);
    assert.equal(daily.focus.topic, next.adjustment.topic);
  });

  await test('all 25 transitions apply at the week boundary, preserve retests and stop after week 26', () => {
    for (let i = 1; i < 26; i++) {
      const hours = [3,6,8,10,12][i%5];
      const a = reportFixture(7*i-1,hours), b = reportFixture(7*i,hours);
      const rows = {'weekly:manual:sample-in-week': {kind:'bcsc',minutes:hours*20,
        date:a.date(7*i-2),at:a.stamp(7*i-2)}};
      for (const q of Q.slice(0, 10)) rows['weekly:question:' + q.id] = a.answer(q, 7*i-2, false);
      a.merge(rows);
      b.merge(rows);
      const next = nextPlan(a.qa, i);
      const daily = checkRollover(next, b.qa);
      assert.equal(next.adjustment.from, i);
      assert.equal(next.adjustment.blind, i >= 24);
      if (i >= 24) {
        assert.equal(next.adjustment.topic, '');
        assert.equal(next.adjustment.bank, '');
        assert.equal(next.adjustment.limited, false);
        assert(next.practice.mock > 0);
        assert.equal(next.practice.review, 0);
        assert.equal(daily.focus.reviewId, '');
      }
    }
    const {qa} = reportFixture(0);
    assert.equal(nextPlan(qa,1).adjustment, null);
    assert.equal(nextPlan(qa,2), null);
    assert.equal(nextPlan(reportFixture(175).qa,26), null);
    assert.equal(reportFixture(182).qa.weeklyDaily().adjustment, null);
  });

  const reading = {date: '2028-01-03', minutes: 30, kind: 'bcsc'};
  const baselineKey = 'weekly:baseline:2028-01-03:10:1';
  const impactKey = 'weekly:baseline:2028-01-03:10:2';
  const impactId = q => 'weekly:question:' + q.id;
  function impactSubmit(qa, q, correct, revealed = true) {
    const key = !q.bankKind || q.bankKind === 'core' ? 'q:' :
      q.bankKind === 'bcsc' ? 'textbook:question:' : 'textbook:extra-question:';
    qa.put(key + q.id, {choice:correct ? q.correctIndex : (q.correctIndex + 1) % 4, correct, revealed});
  }

  await test('a first real retry captures the original four-bank cohort, and later weeks never rewrite it', () => {
    const a = reportFixture(7), {qa} = a, banks = ['core','bcsc','hard','extra'];
    const groups = banks.map(bank => Array.from(qa.weeklyIndex().values()).filter(q => q.bankKind === bank));
    const weak = groups.map(g => g[0]);
    const previous = {};
    for (const g of groups) {
      for (const q of g.slice(0,5)) previous[impactId(q)] = a.answer(q, 5, q !== g[0]);
      previous[impactId(g[5])] = a.answer(g[5], 5, false, 6, true);
    }
    a.merge(previous);
    const original = JSON.stringify(qa.entries);
    const early = qa.weeklyImpactReport();
    assert.equal(early.weeks[0].evidence, 'initial');
    assert.equal(early.weeks[1].evidence, 'unrecorded');
    assert.equal(early.weeks[2].evidence, 'future');
    assert.equal(early.weeks.length, 26);
    assert.equal(JSON.stringify(qa.entries), original, 'browsing cannot capture an allocation');
    impactSubmit(qa, weak[1], true, false);
    assert(!qa.entries[impactKey], 'a draft is not a retry');
    impactSubmit(qa, weak[0], true);
    const baseline = qa.entries[impactKey];
    assert.deepEqual(new Set(baseline.impact.targets), new Set(weak.map(q => q.id)));
    impactSubmit(qa, weak[1], true);
    impactSubmit(qa, weak[2], true);
    impactSubmit(qa, weak[2], false);
    const active = qa.weeklyImpactReport();
    assert.equal(active.summary.applied, 0);
    assert.equal(active.weeks[1].evidence, 'applied');
    assert.equal(active.weeks[1].all.weak.corrected, 2);
    assert.equal(active.weeks[1].all.weak.stillWrong, 1);
    assert.equal(active.weeks[1].all.weak.untested, 1);
    assert.equal(active.weeks[1].all.after.first, 0);
    assert.equal(Object.values(active.weeks[1].adjustment.delta).reduce((a,b) => a+b,0), 0);
    for (const g of groups) {
      for (const q of g.slice(6,12)) impactSubmit(qa,q,true);
    }
    const done = reportFixture(14);
    done.merge(qa.entries);
    const report = done.qa.weeklyImpactReport(), week = report.weeks[1];
    assert.deepEqual([week.all.before.first,week.all.before.correct,week.all.after.first,week.all.after.correct],
      [24,16,24,24]);
    assert.equal(week.all.direction,'up');
    assert.equal(report.summary.up,1);
    assert.equal(report.summary.weak.corrected,2);
    assert.equal(week.topics.reduce((s,t)=>s+t.weak.targeted,0),4);
    for (const bank of banks) {
      assert.equal(report.summaries[bank].up,1);
      assert.equal(week.banks[bank].weak.targeted,1);
      assert.equal(week.banks[bank].after.first,6);
    }
    const serialized = JSON.stringify(week);
    assert(!serialized.includes('targets') && !serialized.includes('reviewId'));
    for (const q of weak) impactSubmit(done.qa,q,false);
    assert.equal(JSON.stringify(done.qa.weeklyImpactReport().weeks[1]),serialized);
    assert.equal(done.qa.entries[impactKey].at,baseline.at);
  });

  await test('a clock or manual first activity freezes changes; no signal, sparse samples and older archives stay distinct', () => {
    const f = reportFixture(7), {qa} = f;
    assert(qa.studyManualSave({...reading,date:f.date(7)}).ok);
    assert.equal(qa.weeklyImpactReport().weeks[1].evidence, 'unchanged');
    const earlier = reportFixture(7);
    earlier.merge({[impactId(Q[0])]: f.answer(Q[0],6,false)});
    assert(earlier.qa.studyManualSave({...reading,date:f.date(7)}).ok);
    const saved = earlier.qa.entries[impactKey];
    assert(saved.impact.applied);
    impactSubmit(earlier.qa,Q[0],true);
    const ended = reportFixture(14);
    ended.merge(earlier.qa.entries);
    const totals = ended.qa.weeklyImpactReport().summary;
    assert.deepEqual([totals.applied,totals.insufficient,totals.weak.targeted,totals.weak.corrected], [1,1,1,1]);
    const old = reportFixture(14);
    old.merge({[impactKey]: {...saved,impact:undefined}});
    assert.equal(old.qa.weeklyImpactReport().weeks[1].evidence,'unrecorded');
    old.merge({[impactKey]: {...saved,impact:{...saved.impact,targets:['invalid']}}});
    assert.equal(old.qa.weeklyImpactReport().weeks[1].evidence,'unrecorded');
    assert.equal(old.qa.weeklyProgressReport(2).source,'saved');
    old.merge({[impactKey]:saved});
    assert.equal(old.qa.weeklyImpactReport().weeks[1].all.weak.unknown,1);
    old.merge({[impactKey]: {...saved,impact:undefined}});
    assert.equal(old.qa.weeklyImpactReport().weeks[1].evidence,'applied');
    old.merge({'weekly:plan':{...old.qa.entries['weekly:plan'],start:old.date(1),at:old.stamp(14)}});
    assert.equal(old.qa.weeklyImpactReport().weeks[1].evidence,'unrecorded');
    const tab = timerTab(undefined,undefined,'2028-01-09T23:59:57');
    tab.app.change('weekly-start',{value:reportStart});
    impactSubmit(tab.app.qa,Q[0],false);
    tab.control('start');
    tab.tick(8);
    tab.control('pause');
    assert.equal(tab.app.qa.weeklyImpactReport().weeks[1].evidence,'applied');
    const frozen = JSON.stringify(tab.app.qa.entries[impactKey]);
    tab.control('start');
    tab.tick(2);
    tab.control('pause');
    assert.equal(JSON.stringify(tab.app.qa.entries[impactKey]), frozen);
  });

  await test('an undated or superseded correction remains unknown across imports, merge order and later retries', () => {
    const f = reportFixture(7), q = Q[0], id = impactId(q);
    f.merge({[id]:f.answer(q,0,false)});
    impactSubmit(f.qa,q,true);
    const old = f.answer(q,0,false,8,false);
    const check = qa => assert.equal(qa.weeklyImpactReport().weeks[1].all.weak.unknown,1);
    const incoming = [ { [id]:old }, { ['q:'+q.id]: {at:f.stamp(8),correct:false,choice:old.lastChoice} } ];
    for (const extra of incoming) {
      const a = reportFixture(15);
      a.merge(f.qa.entries);
      a.merge(extra);
      check(a.qa);
      impactSubmit(a.qa,q,true);
      check(a.qa);
      a.merge(f.qa.entries);
      check(a.qa);
    }
    const b = reportFixture(16);
    b.merge(f.qa.entries);
    impactSubmit(b.qa,q,true);
    b.merge({[id]:old});
    check(b.qa);
    const missing = reportFixture(16);
    const record = f.qa.entries[id];
    missing.merge({...f.qa.entries,[id]:{...record,follow:[[f.date(14),f.date(7),record.at,record.lastChoice]]}});
    check(missing.qa);
    assert(!missing.qa.entries[id].follow);
    // A stale client may arrive before the original baseline, even after
    // changing the calendar. Losing its evidence would resurrect a correction.
    const retry = f.answer(q,0,false,7,false);
    retry.at = new Date(Date.parse(record.at)+1000).toISOString();
    for (const prior of [retry,{...f.answer(q,0,false),lastAt:retry.at}]) {
      const c = reportFixture(16);
      c.merge({'weekly:plan':{start:c.date(2),manual:true,hours:10,at:c.stamp(10)}});
      c.merge({[id]:prior});
      c.merge({[id]:c.answer(q,0,false,14,true)});
      c.merge({...f.qa.entries,'weekly:plan':{start:reportStart,manual:true,hours:10,at:c.stamp(16)}});
      check(c.qa);
      assert(c.qa.entries[id].follow.length<=7);
    }
  });

  await test('peer saves, private sync and repeated imports retain only the final retry inside the measured week', async () => {
    const github = fakeGitHub(), local = new MemoryStorage(), q = Q[0];
    const open = (hour,store=local) => timerTab(store,github,'2028-01-10T'+hour+':00:00').app;
    const first = timerTab(local,github,'2028-01-09T10:00:00').app;
    first.change('weekly-start',{value:reportStart});
    impactSubmit(first.qa,q,false);
    await first.runTimers();
    const a = open('08'), b = open('10');
    impactSubmit(a.qa,q,true);
    await a.runTimers();
    const stateKey = 'oph-prep:progress-v3';
    const event = {key:stateKey,newValue:local.getItem(stateKey)};
    b.windowHandlers.get('storage')(event);
    assert.equal(b.qa.weeklyImpactReport().weeks[1].all.weak.corrected,1);
    impactSubmit(b.qa,q,false);
    await b.runTimers();
    // The stale tab writes an unrelated update before receiving a storage event.
    impactSubmit(a.qa,Q[1],true);
    await a.runTimers();
    const c = open('11');
    assert.equal(c.qa.weeklyImpactReport().weeks[1].all.weak.stillWrong,1);
    assert.equal(c.qa.entries[impactId(q)].follow.length,1);
    c.action('export');
    const saved = JSON.parse(await c.blobs.at(-1).text());
    const device = open('12',new MemoryStorage());
    device.qa.mergeProgress(saved);
    device.qa.mergeProgress(saved);
    assert.equal(device.qa.entries[impactId(q)].follow.length,1);
    github.add('me/p','tok');
    for (const app of [c,device]) {
      app.action('tab','sync');
      app.type('sync-owner','me');
      app.type('sync-repo','p');
      app.type('sync-token','tok');
      app.action('sync-connect');
      await app.settle();
    }
    impactSubmit(device.qa,q,true);
    assert(await device.qa.syncNow('manual'));
    assert(await c.qa.syncNow('manual'));
    assert.equal(c.qa.weeklyImpactReport().weeks[1].all.weak.corrected,1);
    const commits = github.repos.get('me/p').commits.length;
    assert(await c.qa.syncNow('manual'));
    assert.equal(github.repos.get('me/p').commits.length,commits);
    c.action('sync-clear');
    impactSubmit(b.qa,Q[1],true);
    await b.runTimers();
    assert.equal(local.getItem(stateKey),null);
  });

  await test('a pending blind session suppresses past labels; week 26 accepts time-only evidence and no week 27', () => {
    const f = reportFixture(7);
    f.merge({[impactId(Q[0])]:f.answer(Q[0],1,false)});
    impactSubmit(f.qa,Q[0],true);
    const last = reportFixture(175);
    last.merge({...f.qa.entries,'weekly:manual:impact-week-25':{kind:'bcsc',minutes:120,
      date:last.date(174),at:last.stamp(174)}});
    assert(last.qa.studyManualSave({...reading,date:last.date(175)}).ok);
    const report = last.qa.weeklyImpactReport();
    assert(report.blind);
    assert.equal(report.weeks[1].topics.length,0);
    assert.equal(report.weeks[1].adjustment.bank,'');
    assert.equal(report.weeks[1].adjustment.topic,'');
    assert.equal(report.weeks[1].all.weak.corrected,1);
    assert.equal(report.weeks[25].evidence,'applied');
    assert.equal(report.weeks[25].all.weak,null);
    const after = reportFixture(182);
    after.merge(last.qa.entries);
    assert.equal(after.qa.weeklyImpactReport().weeks.length,26);
    assert.equal(after.qa.weeklyImpactReport().weeks[25].status,'past');
  });

  // Each step is a fresh device with only the previous device's v3 progress.
  // No test subscribes to a report in order to create the evidence it reads.
  function refinementSeries(bank, scores, correct, size = 10) {
    let entries = {};
    for (let week = 0; week < scores.length; week++) {
      const f = reportFixture(week * 7), {qa} = f;
      f.merge(entries);
      const group = Array.from(qa.weeklyIndex().values()).filter(q => q.bankKind === bank);
      assert(qa.studyManualSave({kind:'bcsc',minutes:600,date:f.date(week*7)}).ok);
      if (week) {
        for (let j = scores[week-1]; j < size; j++) {
          impactSubmit(qa,group[(week-1)*size+j],correct);
        }
      }
      for (let j = 0; j < size; j++) impactSubmit(qa,group[week*size+j],j < scores[week]);
      entries = qa.entries;
    }
    return entries;
  }
  const openingKey = week => 'weekly:baseline:2028-01-03:10:' + week;
  function refinementPreview(entries, week=4) {
    const f=reportFixture(week*7-1);
    f.merge(entries);
    const before = JSON.stringify(f.qa.entries);
    const n = nextPlan(f.qa,week);
    assert.equal(JSON.stringify(f.qa.entries),before);
    return n;
  }
  const stronger = refinementSeries('bcsc',[4,6,8,6],true);
  await test('repeatable bank gains and setbacks change real plans, relative only to the ordinary weekly update', () => {
    for (const [bank,records,effect] of [
      ['bcsc',stronger,'reinforce'], ['hard',refinementSeries('hard',[7,5,3,5],false),'revise'],
      ['extra',refinementSeries('extra',[4,6,8,6],true),'reinforce'],
      ['core',refinementSeries('core',[7,5,3,5],false),'revise']
    ]) {
      const next = refinementPreview(records),ref=next.refinement;
      assert.deepEqual([ref.reason,ref.through],['applied',3]);
      const priority=ref.actions.find(a=>a.kind==='bank');
      assert.equal(priority.bank,bank);
      assert.deepEqual([...priority.weeks],[2,3]);
      assert.deepEqual([priority.effect,priority.before.first,priority.after.first],[effect,20,20]);
      assert.equal(priority.positive+priority.negative,2);
      assert.equal(priority.retested,effect==='reinforce'?10:8);
      assert.equal(priority.corrected,effect==='reinforce'?10:0);
      assert(ref.delta[effect==='reinforce'?'mistakes':'textbook']>0);
      const f=reportFixture(28),{qa}=f;
      f.merge(records);
      const daily=checkRollover(next,qa);
      const report=qa.weeklyReport(),ordinary=qa.weeklyTransition(report,5);
      delete ordinary.refinement;
      const normal=qa.weeklySchedule(report,5,null,ordinary);
      for (const k in ref.delta) {
        const total=p=>p.days.reduce((sum,d)=>sum+d.focus[k],0);
        assert.equal(total(daily)-total(normal),ref.delta[k]);
        assert(Math.abs(ref.delta[k])<=720);
      }
      assert.equal(Object.values(ref.delta).reduce((s,n)=>s+n,0),0);
      assert.deepEqual(daily.days.map(d=>[d.left,d.fresh,d.review,d.capacity]),
        normal.days.map(d=>[d.left,d.fresh,d.review,d.capacity]));
      assert.deepEqual(JSON.parse(JSON.stringify(daily.adjustment.refinement)),JSON.parse(JSON.stringify(ref)));
    }
  });
  await test('inconsistent retries, conflicting evidence, missing history and sparse weeks do not justify bank boosts', () => {
    const conflict = refinementPreview(refinementSeries('bcsc',[4,6,8,6],false)).refinement;
    assert(!conflict.actions.some(a=>a.bank));
    const activity = refinementPreview(refinementSeries('bcsc',[7,5,3,5],true)).refinement;
    assert(activity.actions.some(a=>a.kind==='textbook'&&a.direction==='less'&&a.effect==='revise'));
    assert(activity.delta.textbook>0 && !activity.actions.some(a=>a.bank));
    const mixed=refinementPreview(refinementSeries('core',[4,6,4,6],true)).refinement;
    assert.equal(mixed.reason,'mixed');
    assert.equal(mixed.actions.length,0);
    const sparse=refinementPreview(refinementSeries('bcsc',[1,2,3,4],true,4)).refinement;
    assert.equal(sparse.actions.length,0);
    const partial={...stronger};
    // Week 4 is still the trigger, even when all of its questions are done.
    delete partial[openingKey(2)];
    assert.equal(refinementPreview(partial).refinement.actions.length,0);
    delete partial[openingKey(3)];
    assert.equal(refinementPreview(partial).refinement.reason,'unrecorded');
    assert.equal(refinementPreview(stronger,3).refinement.actions.length,0);
  });
  await test('a recorded refinement survives reload, repeated merges and later work; corrupt additions preserve the baseline', () => {
    const f=reportFixture(28),{qa}=f;
    f.merge(stronger);
    const preview=refinementPreview(stronger);
    impactSubmit(qa,Q[40],true);
    const key=openingKey(5),saved=qa.entries[key],evidence=saved.impact.refinement;
    assert.deepEqual({...evidence.delta},{...preview.refinement.delta});
    assert.equal(evidence.actions[0].effect,'reinforce');
    const later=reportFixture(42);
    later.merge(qa.entries);
    later.merge(qa.entries);
    const before=JSON.stringify(later.qa.entries[key]);
    impactSubmit(later.qa,Q[40],false);
    assert.equal(JSON.stringify(later.qa.entries[key]),before);
    assert.deepEqual({...nextPlan(later.qa,4).refinement.delta},{...evidence.delta});
    assert.equal(later.qa.weeklyImpactReport().weeks[4].adjustment.refinement.rate,evidence.rate);
    for (const bad of [{rate:5},{through:5},{delta:{...evidence.delta,quiz:100000}},
             {actions:[{...evidence.actions[0],corrected:0}]},
             {actions:[{...evidence.actions[0],kind:{toString:null}}]},
             {actions:[{...evidence.actions[1],kind:['textbook']}]},
             {actions:[{...evidence.actions[0],weeks:[2,4]}]}]) {
      const test=reportFixture(42);
      test.merge({[key]:{...saved,impact:{...saved.impact,refinement:{...evidence,...bad}}}});
      assert.equal(test.qa.weeklyProgressReport(5).source,'saved');
      assert(!test.qa.entries[key].impact.refinement);
      assert(test.qa.entries[key].impact.applied);
    }
    const blind=reportFixture(168);
    blind.merge(qa.entries);
    assert.equal(nextPlan(blind.qa,4).refinement,null);
    assert.equal(blind.qa.weeklyImpactReport().weeks[4].adjustment.refinement,null);
    assert(!blind.qa.weeklyDaily().adjustment?.refinement?.actions.some(a=>a.bank));
  });

  await test('first submission saves the real prior corrections, not the historical estimate or current result', () => {
    const {qa, merge, answer} = reportFixture(7);
    const prior = Object.fromEntries(Q.slice(0, 13).map(q =>
      ['weekly:question:' + q.id, answer(q, 0, false, 4, true)]));
    merge(prior);
    const base = qa.weeklyDaily(), preview = qa.weeklyProgressReport(2);
    assert.equal(preview.source, 'estimate');
    assert(preview.planned.mistakes > 0);
    assert(!Object.keys(qa.entries).some(k => k.startsWith('weekly:baseline:')));
    const submit = q => qa.put('q:' + q.id, {choice: (q.correctIndex + 1) % 4, correct: false});
    submit(Q[18]);
    const saved = qa.weeklyProgressReport(2);
    assert.equal(saved.source, 'saved');
    assert.equal(saved.planned.mistakes, 0);
    for (const [kind,n] of Object.entries(saved.planned)) {
      assert.equal(n, base.days.reduce((sum,d) => sum + (d.focus[kind] || 0), 0));
    }
    submit(Q[19]);
    submit(Q[20]);
    assert.deepEqual(qa.weeklyProgressReport(2).planned, saved.planned);
    assert.equal(qa.weeklyProgressReport(2).first, 3);
    assert.equal(qa.weeklyProgressReport(1).source, 'estimate');
  });

  await test('timer captures both weeks at midnight and preserves them through reload, export, clear and import', async () => {
    const local = new MemoryStorage(), github = fakeGitHub();
    const a = timerTab(local, github, '2028-01-09T23:59:57');
    a.app.change('weekly-start', {value: reading.date});
    await a.app.runTimers();
    const before = JSON.stringify(a.app.qa.entries);
    a.app.qa.weeklyProgressReport(1);
    assert.equal(JSON.stringify(a.app.qa.entries), before);
    a.control('start');
    a.tick(7);
    a.control('pause');
    const open = () => timerTab(local, github, '2028-01-10T09:00:00').app;
    const b = open();
    for (const [week,seconds] of [[1,3],[2,4]]) {
      const r = b.qa.weeklyProgressReport(week);
      assert.deepEqual([r.source,r.totalSeconds], ['saved', seconds]);
      assert.equal(Object.values(r.planned).reduce((n,x) => n+x, 0), 36000);
    }
    b.action('export');
    const saved = JSON.parse(await b.blobs.at(-1).text());
    assert.deepEqual(Object.keys(saved.entries[baselineKey]).sort(), ['at','date','seconds']);
    b.action('sync-clear');
    const c = open();
    assert(!c.qa.entries[baselineKey]);
    c.qa.mergeProgress(saved);
    assert.equal(c.qa.weeklyProgressReport(2).source, 'saved');
    c.change('weekly-hours', {value: '8'});
    assert.equal(c.qa.weeklyProgressReport(2).source, 'estimate');
    c.change('weekly-hours', {value: '10'});
    assert.equal(c.qa.weeklyProgressReport(2).source, 'saved');
    c.change('weekly-start', {value: '2028-01-04'});
    assert.equal(c.qa.weeklyProgressReport(1).source, 'estimate');
  });

  await test('manual study captures once and earlier corrections, drafts and old activity never fabricate a baseline', () => {
    const {qa, answer, date, stamp} = reportFixture(7);
    assert(qa.studyManualSave(reading).ok);
    assert.equal(qa.weeklyProgressReport(1).source, 'estimate');
    assert.equal(qa.weeklyProgressReport(2).source, 'estimate');
    assert(qa.studyManualSave({...reading, date: date(7)}).ok);
    const r = qa.weeklyProgressReport(2);
    assert.equal(r.source, 'saved');
    assert.equal(r.actual.textbook, 1800);
    assert(qa.studyManualRemove(qa.studyManualEntries().find(x => x.date === date(7))).ok);
    assert.deepEqual(qa.weeklyProgressReport(2).planned, r.planned);
    assert.equal(qa.weeklyProgressReport(2).totalSeconds, 0);
    const tab = timerTab();
    const q = require('../content/textbook-depth/bcsc-s13.json').questions[0];
    tab.app.textbook.write('question', q.id, {choice: 1, revealed: false});
    assert(!tab.app.qa.entries[baselineKey]);
    tab.app.qa.mergeProgress({format: 'ophthalmology-prep-progress-v3', entries: {
      ['weekly:question:' + Q[1].id]: answer(Q[1], 0, false)
    }});
    assert(tab.app.qa.studyManualSave(reading).ok);
    assert.equal(tab.app.qa.weeklyProgressReport(1).source, 'estimate');
    const clock = reportFixture(2);
    clock.merge({['weekly:time:' + reading.date]: {at: stamp(0), spans: [[Date.parse(stamp(0))/1000-1, Date.parse(stamp(0))/1000]]}});
    clock.qa.put('q:' + Q[1].id, {choice: 1, correct: false});
    assert.equal(clock.qa.weeklyProgressReport(1).source, 'estimate');
  });

  await test('plan snapshots reject malformed values and merge the earliest valid baseline in either order', () => {
    const {qa,merge,stamp} = reportFixture(0);
    const seconds = {quiz: 12000, textbook: 12000, practice: 6000, learn: 6000, mistakes: 0};
    const a = {at: stamp(0), date: reading.date, seconds};
    for (const value of [
      {...a, date: '2028-01-10'}, {...a, at: stamp(10)}, {...a, seconds: null},
      {...a, seconds: {...seconds, practice: -1, learn: 12001}},
      {...a, seconds: {...seconds, practice: 6000.5, learn: 5999.5}},
      {...a, seconds: {...seconds, practice: 6001}},
      {...a, seconds: {...seconds, other: 0}}
    ]) merge({[baselineKey]: value});
    for (const key of [baselineKey + ':0', baselineKey + 'a', 'weekly:baseline:2028-01-03:10:01',
        'weekly:baseline:2028-01-03:10:27', 'weekly:baseline:2028-01-03:8:1']) merge({[key]: a});
    assert(!Object.keys(qa.entries).some(k => k.startsWith('weekly:baseline:')));
    const b = {...a, at: '2028-01-03T07:00:00.000Z', seconds: {...seconds, quiz: 13000, textbook: 11000}};
    for (const pair of [[a,b],[b,a]]) {
      const peer = reportFixture(1);
      for (const item of pair) peer.merge({[baselineKey]: item});
      assert.equal(peer.qa.entries[baselineKey].at, a.at);
      assert.equal(peer.qa.weeklyProgressReport(1).planned.quiz, 12000);
    }
  });

  function checkDailyFocus(plan) {
    const sum = row => Object.values(row).reduce((n,x) => n+x, 0);
    assert.equal(sum(plan.focus.spent), plan.time.weekSeconds);
    assert.equal(sum(plan.focus.today), plan.time.todaySeconds);
    let remaining = 0;
    for (const day of plan.days) {
      if (day.date < plan.today.date) {
        assert.equal(day.focus, undefined);
        continue;
      }
      const f = day.focus;
      assert(Object.values(f).every(x => Number.isInteger(x) && x >= 0));
      assert.equal(sum(f), day.remainingSeconds);
      assert(f.quiz >= (day.left - day.review) * 180);
      assert(f.mistakes >= day.review * 180);
      if (day.left === day.review) assert.equal(f.quiz, 0);
      const blocks = Object.values(f).filter(Boolean);
      if (blocks.length > 1) assert(blocks.every(x => x >= 180));
      remaining += sum(f);
    }
    assert.equal(remaining, plan.time.leftSeconds);
    assert(plan.ids.length <= plan.today.left);
    assert.equal(new Set(plan.ids).size, plan.ids.length);
  }

  await test('equal time in different activities changes today and later days, corrections restore the original mix', () => {
    const {app: {qa}} = timerTab();
    const original = qa.weeklyDaily();
    const pick = kind => {
      assert(qa.studyManualSave({...reading, kind}, qa.studyManualEntries()[0]).ok);
      const plan = qa.weeklyDaily();
      checkDailyFocus(plan);
      assert.equal(plan.today.remainingSeconds, 1800);
      assert.equal(plan.today.done, 0);
      assert.equal(plan.focus.first, 0);
      return plan;
    };
    const book = pick('bcsc'), notes = pick('reading'), course = pick('course'), other = pick('other');
    assert.equal(book.today.focus.textbook, 0);
    assert.equal(notes.today.focus.learn, 0);
    assert(book.today.focus.learn > notes.today.focus.learn);
    assert(notes.today.focus.textbook > book.today.focus.textbook);
    assert(notes.days[1].focus.textbook > book.days[1].focus.textbook);
    assert.deepEqual(course.today.focus, notes.today.focus);
    assert.equal(other.focus.today.other, 1800);
    assert(qa.studyManualRemove(qa.studyManualEntries()[0]).ok);
    assert.deepEqual(qa.weeklyDaily().today.focus, original.today.focus);
  });

  await test('four-bank first attempts and unresolved mistakes independently change the available study blocks', () => {
    const data = {
      core: Q,
      bcsc: require('../content/textbook-depth/bcsc-s02.json').questions,
      hard: require('../content/textbook-depth/advanced-practice.json').questions,
      extra: require('../content/textbook-depth/additional-practice.json').questions
    };
    function profile(correct, unresolved) {
      const {app: {qa}} = timerTab(undefined, undefined, '2028-01-04T12:00:00');
      const at = '2028-01-03T07:00:00.000Z';
      const entries = {'weekly:plan': {start: reading.date, hours: 10, manual: true, at}};
      for (const questions of Object.values(data)) {
        questions.slice(0, 5).forEach(({id, correctIndex}, i) => {
          const miss = (correctIndex + 1) % 4;
          entries['weekly:question:' + id] = {days: [reading.date], firstAt: at, at, legacy: false,
            choice: i < correct ? correctIndex : miss, lastChoice: i >= 5 - unresolved ? miss : correctIndex};
        });
      }
      qa.mergeProgress({format: 'ophthalmology-prep-progress-v3', entries});
      const snapshot = JSON.stringify(qa.entries), plan = qa.weeklyDaily(), f = plan.focus;
      checkDailyFocus(plan);
      assert.equal(JSON.stringify(qa.entries), snapshot);
      assert.deepEqual([f.first, f.correct, f.weak], [20, 4 * correct, 4 * unresolved]);
      for (const k of Object.keys(data)) {
        const row = f.banks[k];
        assert.deepEqual([row.first, row.correct, row.weak], [5, correct, unresolved]);
      }
      if (unresolved) {
        assert(f.topic && f.reviewId && plan.nextReview > 0);
        assert.equal(entries['weekly:question:' + f.reviewId].lastChoice,
          entries['weekly:question:' + f.reviewId].choice);
      } else {
        assert(!f.topic && !f.reviewId);
        assert.equal(plan.today.focus.mistakes, 0);
      }
      return plan;
    }
    const strong = profile(5, 0), corrected = profile(2, 0), pending = profile(2, 2);
    assert.equal(strong.focus.mode, 'stretch');
    assert.equal(corrected.focus.mode, 'support');
    assert(corrected.today.focus.textbook > strong.today.focus.textbook);
    assert(pending.today.focus.mistakes > corrected.today.focus.mistakes);
    assert.equal(pending.today.remainingSeconds, corrected.today.remainingSeconds);
  });

  await test('unlogged days redistribute their unused hours before the first timer tick without assigning a marathon', () => {
    const tab = timerTab(undefined, undefined, '2028-01-09T12:00:00');
    const {qa} = tab.app;
    qa.mergeProgress({format: 'ophthalmology-prep-progress-v3', entries: {
      'weekly:plan': {start: reading.date, hours: 10, manual: true, at: '2028-01-03T01:00:00.000Z'}
    }});
    const first = qa.weeklyDaily();
    checkDailyFocus(first);
    assert.equal(first.today.remainingSeconds, 36000);
    assert.equal(first.today.capacity, 10);
    assert.equal(first.deferred, 46);
    assert(first.days.every(d => !d.studied && !d.done));
    tab.control('start');
    tab.tick(1);
    const next = qa.weeklyDaily();
    checkDailyFocus(next);
    assert.equal(next.today.remainingSeconds, 35999);
    assert.deepEqual(next.ids, first.ids);
    assert.equal(next.today.capacity, first.today.capacity);
    assert.equal(next.deferred, first.deferred);
  });

  await test('activity recommendations preserve the last seconds at capacity, in each plan week and after the course', () => {
    const tab = timerTab();
    assert(tab.app.qa.studyManualSave({...reading, minutes: 56}).ok);
    tab.control('start');
    for (const n of [59, 1, 1, 178, 1]) {
      for (let elapsed = 0; elapsed < n; elapsed += 10) tab.tick(Math.min(10, n - elapsed));
      const day = tab.app.qa.weeklyDaily();
      checkDailyFocus(day);
      assert.equal(day.today.remainingSeconds, tab.state().dayLeftSeconds);
    }
    assert.equal(tab.state().dayLeftSeconds, 0);
    for (let i = 0; i <= 26; i++) {
      const at = new Date(2028, 0, 3 + i * 7, 12).toISOString();
      const {app} = timerTab(undefined, undefined, at);
      app.qa.mergeProgress({format: 'ophthalmology-prep-progress-v3', entries: {
        'weekly:plan': {start: reading.date, hours: [3, 6, 8, 10, 12][i % 5], manual: true, at}
      }});
      const plan = app.qa.weeklyDaily();
      checkDailyFocus(plan);
      assert.equal(plan.post, i === 26);
      assert.equal(plan.days.reduce((n, d) => n + d.remainingSeconds, 0), plan.time.goalSeconds);
    }
  });

  await test('study history sums all six activities and follows corrections, removal and timer ticks without writing progress', () => {
    const tab = timerTab(), {qa} = tab.app;
    const empty = qa.studyHistory();
    assert.equal(empty.totalSeconds, 0);
    assert.equal(empty.metWeeks, 0);
    assert.equal(empty.planGoalSeconds, 26 * 36000);
    assert.equal(Object.keys(qa.entries).length, 0);
    const manual = {bcsc: 35, reading: 25, course: 45, review: 20, other: 5};
    for (const [kind, minutes] of Object.entries(manual)) {
      assert(qa.studyManualSave({...reading, kind, minutes}).ok);
    }
    tab.control('start');
    tab.tick(11);
    const before = JSON.stringify(qa.entries);
    const h = qa.studyHistory();
    assert.equal(JSON.stringify(qa.entries), before);
    assert.equal(h.activeDays, 1);
    const plan = qa.weeklyDaily();
    checkDailyFocus(plan);
    assert.deepEqual({...plan.focus.spent}, {quiz: 0, mistakes: 1200, textbook: 2100, learn: 4200, practice: 0, other: 311});
    assert.equal(h.totalSeconds, tab.state().weekSeconds);
    for (const group of [h, h.weeks[0], h.weeks[0].days[0]]) {
      assert.deepEqual({...group.byActivity}, {quiz: 0, mistakes: 0, textbook: 0, learn: 0, practice: 0,
        app: 11, bcsc: 2100, reading: 1500, course: 2700, review: 1200, other: 300});
      assert.equal(group.totalSeconds, 130 * 60 + 11);
      assert(!group.capped);
    }
    tab.tick(3);
    assert.equal(qa.studyHistory().byActivity.app, 14);
    tab.control('pause');
    const first = qa.studyManualEntries().find(x => x.kind === 'bcsc');
    assert(qa.studyManualSave({...reading, minutes: 35, kind: 'course'}, first).ok);
    assert.equal(qa.studyHistory().byActivity.course, 80 * 60);
    assert.equal(qa.studyHistory().byActivity.bcsc, 0);
    assert(qa.studyManualRemove(qa.studyManualEntries().find(x => x.id === first.id)).ok);
    assert.equal(qa.studyHistory().byActivity.course, 45 * 60);
    assert.equal(qa.studyHistory().totalSeconds, 95 * 60 + 14);
    tab.app.action('sync-clear');
    assert.equal(qa.studyHistory().totalSeconds, 0);
  });

  await test('automatic activity tags partition timer seconds across screen changes, pause, export and import', async () => {
    const local = new MemoryStorage(), t = timerTab(local), {app} = t;
    const totals = () => app.qa.studyHistory().byActivity;
    app.action('tab', 'quiz');
    assert.equal(t.state().activity, 'quiz');
    t.tick(8);
    app.action('tab', 'study');
    assert.equal(t.state().activity, 'mistakes');
    t.tick(6);
    t.control('pause');
    app.action('tab', 'notebook');
    t.tick(8);
    t.control('resume');
    t.tick(10);
    app.action('tab', 'interview');
    t.tick(4);
    app.action('tab', 'progress');
    t.tick(5);
    t.control('pause');
    assert.deepEqual({...totals()}, {quiz: 8, mistakes: 6, textbook: 0, learn: 10, practice: 4,
      app: 5, bcsc: 0, reading: 0, course: 0, review: 0, other: 0});
    assert.equal(t.state().todaySeconds, 33);
    const plan = app.qa.weeklyDaily();
    checkDailyFocus(plan);
    assert.deepEqual({...plan.focus.today}, {quiz: 8, mistakes: 6, textbook: 0, learn: 10, practice: 4, other: 5});
    assert.equal(t.state().leftSeconds, 36000 - 33);
    app.action('export');
    const payload = JSON.parse(await app.blobs.at(-1).text());
    const e = payload.entries['weekly:time:2028-01-03'];
    assert.deepEqual(Object.keys(e).sort(), ['activities', 'at', 'spans']);
    assert.equal(e.activities.length, 4);
    assert.deepEqual({...timerTab(local).app.qa.studyHistory().byActivity}, {...totals()});
    const copy = timerTab();
    for (let i = 0; i < 2; i++) copy.app.qa.mergeProgress(payload);
    assert.deepEqual({...copy.app.qa.studyHistory().byActivity}, {...totals()});
    assert.equal(copy.state().weekSeconds, 33);
  });

  await test('midnight and hidden intervals preserve the active category and split only actual time', () => {
    const tab = timerTab(undefined, undefined, '2028-01-09T23:59:56');
    const {app} = tab;
    app.action('tab', 'quiz');
    tab.tick(7);
    app.windowHandlers.get('blur')();
    tab.tick(14);
    app.windowHandlers.get('focus')();
    tab.tick(5);
    tab.control('pause');
    const h = app.qa.studyHistory();
    assert.equal(h.weeks[0].days[0].byActivity.quiz, 4);
    assert.equal(h.weeks[0].days[1].byActivity.quiz, 8);
    assert.equal(h.byActivity.quiz, 12);
    assert.equal(h.totalSeconds, 12);
  });

  await test('overlapping labels use a stable priority and cannot extend or bridge timer coverage', () => {
    const start = Date.parse('2028-01-03T06:30:00') / 1000;
    const at = new Date((start + 200) * 1000).toISOString(), key = 'weekly:time:2028-01-03';
    const spans = [[start, start + 40], [start + 50, start + 80]];
    const packet = activities => ({format: 'ophthalmology-prep-progress-v3', entries: {
      [key]: {at, spans, activities}
    }});
    const packs = [
      packet(undefined),
      packet([[start - 10, start + 60, 'textbook'], [start + 60, start + 65, 'textbook']]),
      packet([[start + 5, start + 30, 'mistakes'], [start + 20, start + 55, 'quiz']]),
      packet([null, 'bad', [], [start, start, 'quiz'], [start, start + 77.5, 'quiz'], [start, start + 70, 'review'],
        [start, start + 88, 'practice', 123], [start, start + 80, '__proto__'], [start, start + 80, 'unrecognized']])
    ];
    const tags = [[0, 5, 'textbook'], [5, 20, 'mistakes'], [20, 40, 'quiz'], [50, 55, 'quiz'], [55, 65, 'textbook']]
      .map(([a, b, k]) => [start + a, start + b, k]);
    for (const order of [[0,1,2,3], [3,2,1,0], [2,0,3,1]]) {
      const {app, state} = timerTab();
      for (const n of order.concat(order)) app.qa.mergeProgress(packs[n]);
      assert.deepEqual(JSON.parse(JSON.stringify(app.qa.entries[key].activities)), tags);
      const h = app.qa.studyHistory();
      for (const section of [h, h.weeks[0], h.weeks[0].days[0]]) {
        assert.deepEqual({...section.byActivity}, {quiz: 25, mistakes: 15, textbook: 15, learn: 0,
          practice: 0, app: 15, bcsc: 0, reading: 0, course: 0, review: 0, other: 0});
        assert.equal(section.totalSeconds, 70);
      }
      assert.equal(state().todaySeconds, 70);
    }
  });

  await test('a label from another time zone survives on the day that owns the second', () => {
    const t = Date.parse('2028-01-03T20:00:00Z') / 1000, at = '2028-01-04T10:00:00.000Z';
    const tab = timerTab(undefined, undefined, '2028-01-05T09:00:00');
    tab.app.qa.mergeProgress({format: 'ophthalmology-prep-progress-v3', entries: {
      'weekly:plan': {start: '2028-01-03', hours: 10, manual: true, at},
      'weekly:time:2028-01-03': {spans: [[t, t + 20]], at},
      'weekly:time:2028-01-04': {spans: [[t + 8, t + 30]], activities: [[t + 8, t + 30, 'textbook']], at}
    }});
    const h = tab.app.qa.studyHistory(), days = h.weeks[0].days;
    assert.equal(days[0].byActivity.textbook, 12);
    assert.equal(days[0].byActivity.app, 8);
    assert.equal(days[1].byActivity.textbook, 10);
    assert.equal(h.byActivity.textbook, 22);
    assert.equal(h.totalSeconds, 30);
    assert.equal(tab.state().weekSeconds, 30);
  });

  await test('equal-span peer repair and private sync retain categories without creating time', async () => {
    const store = 'oph-prep:study-time-v1', key = 'weekly:time:2028-01-03';
    const github = fakeGitHub(), local = new MemoryStorage();
    const a = timerTab(local, github), b = timerTab(undefined, github);
    a.app.action('tab', 'quiz');
    b.app.action('tab', 'study');
    a.tick(8);
    b.tick(8);
    a.control('pause');
    b.control('pause');
    const old = JSON.parse(local.getItem(store));
    delete old.entries[key].activities;
    local.setItem(store, JSON.stringify(old));
    a.app.windowHandlers.get('storage')({key: store, newValue: local.getItem(store)});
    assert.equal(JSON.parse(local.getItem(store)).entries[key].activities[0][2], 'quiz');
    github.add('me/p', 'tok');
    for (const {app} of [b, a]) {
      app.action('tab', 'sync');
      app.type('sync-owner', 'me');
      app.type('sync-repo', 'p');
      app.type('sync-token', 'tok');
      app.action('sync-connect');
      await app.settle();
    }
    const file = github.repos.get('me/p');
    assert.equal(JSON.parse(file.file.text).entries[key].activities[0][2], 'quiz');
    const commits = file.commits.length;
    assert(await b.app.qa.syncNow('manual'));
    assert.equal(b.app.qa.studyHistory().byActivity.quiz, 8);
    assert.equal(b.app.qa.studyHistory().byActivity.mistakes, 0);
    assert.equal(b.state().todaySeconds, 8);
    assert.equal(file.commits.length, commits);
  });

  await test('same-span legacy replay and labeled activity sync converge with an answer and a separate draft', async () => {
    const key = 'weekly:time:2028-01-03', question = 'q:' + Q[0].id;
    const draft = require('../content/textbook-depth/bcsc-s02.json').questions[0];
    const github = fakeGitHub(), a = timerTab(undefined, github), b = timerTab(undefined, github);
    a.app.action('tab', 'quiz');
    a.tick(12);
    a.control('pause');
    a.app.qa.put(question, {choice: Q[0].correctIndex, correct: true});
    const t = a.app.qa.entries[key].spans[0][0], at = new Date((t + 90) * 1000).toISOString();
    const legacy = {format: 'ophthalmology-prep-progress-v3', entries: {[key]: {at, spans: [[t, t + 12]]}}};
    b.app.qa.mergeProgress(legacy);
    b.app.textbook.write('question', draft.id, {choice: 1, revealed: false});
    github.add('me/p', 'tok');
    for (const {app} of [a, b]) {
      app.action('tab', 'sync');
      app.type('sync-owner', 'me');
      app.type('sync-repo', 'p');
      app.type('sync-token', 'tok');
      app.action('sync-connect');
      await app.settle();
    }
    const repo = github.repos.get('me/p');
    assert(await a.app.qa.syncNow('manual'));
    const commits = repo.commits.length;
    for (let i = 0; i < 3; i++) {
      for (const {app, state} of [b, a]) {
        app.qa.mergeProgress(legacy);
        assert(await app.qa.syncNow('manual'));
        assert.equal(state().todaySeconds, 12);
        assert.equal(app.qa.studyHistory().byActivity.quiz, 12);
        assert.equal(app.qa.entries[key].at, at);
        assert.equal(app.qa.entries[question].correct, true);
        const pending = app.qa.entries['textbook:question:' + draft.id];
        assert.equal(pending.revealed, false);
        assert.equal(pending.choice, 1);
        assert.equal(app.qa.weeklyReport().total.done, 1);
      }
    }
    assert.equal(repo.commits.length, commits);
    const current = JSON.parse(repo.file.text).entries[key];
    assert.deepEqual(current, {at, spans: [[t, t + 12]], activities: [[t, t + 12, 'quiz']]});
  });

  await test('study history uses 26 consecutive seven-day windows and preserves independent weekly goals', () => {
    const tab = timerTab(undefined, undefined, '2028-07-08T12:00:00'), {qa} = tab.app;
    const at = '2028-07-08T04:00:00.000Z';
    const plan = {start: '2028-01-05', hours: 8, manual: true, at};
    const day = i => new Date(Date.parse(plan.start) + i * 86400000).toISOString().slice(0, 10);
    const entries = {'weekly:plan': plan};
    for (const [offset, minutes] of [[-1, 5], [0, 480], [6, 120], [7, 360], [55, 40], [181, 480], [182, 7]]) {
      entries['weekly:manual:example-item-' + offset] = {...reading, minutes, date: day(offset), at};
    }
    const payload = {format: 'ophthalmology-prep-progress-v3', entries};
    qa.mergeProgress(payload);
    qa.mergeProgress(payload);
    const h = qa.studyHistory();
    assert.equal(h.end, day(181));
    assert.equal(h.current, 27);
    assert.equal(h.weeks.length, 26);
    assert.equal(h.goalSeconds, 8 * 3600);
    assert.equal(h.planGoalSeconds, 26 * h.goalSeconds);
    assert.equal(h.metWeeks, 2);
    assert.equal(h.creditedSeconds, h.totalSeconds - 120 * 60);
    assert.equal(h.totalSeconds, (600 + 360 + 40 + 480) * 60);
    assert.equal(h.outsideSeconds, 12 * 60);
    assert.equal(h.activeDays, 5);
    assert.equal(h.weeks[0].activeDays, 2);
    assert(h.weeks[0].met && !h.weeks[1].met && h.weeks[25].met);
    for (const [i, week] of h.weeks.entries()) {
      assert.equal(week.week, i + 1);
      assert.equal(week.start, day(i * 7));
      assert.equal(week.end, day(i * 7 + 6));
      assert.equal(week.days.length, 7);
      assert.equal(week.days.reduce((sum, d) => sum + d.totalSeconds, 0), week.totalSeconds);
      week.days.forEach((d, j) => assert.equal(d.date, day(7 * i + j)));
    }
    assert.equal(h.weeks[7].days[6].date, '2028-02-29');
    const early = timerTab(undefined, undefined, '2028-01-04T12:00:00');
    early.app.qa.mergeProgress(payload);
    const prior = early.app.qa.studyHistory();
    assert.equal(prior.current, 0);
    assert.equal(prior.activeDays, 0);
    assert.equal(prior.totalSeconds, 0);
    assert.equal(prior.outsideSeconds, 5 * 60);
    const middle = timerTab(undefined, undefined, '2028-01-12T12:00:00');
    middle.app.qa.mergeProgress(payload);
    const part = middle.app.qa.studyHistory();
    assert.equal(part.current, 2);
    assert.equal(part.totalSeconds, 960 * 60);
    assert.equal(part.weeks[1].totalSeconds, middle.state().weekSeconds);
    assert.equal(part.metWeeks, 1);
    assert.equal(part.creditedSeconds, 840 * 60);
  });

  await test('offline manual overflow preserves clock seconds and reconciles integer activity shares after a merge', () => {
    const tab = timerTab(), {qa} = tab.app;
    const at = '2028-01-03T07:00:00.000Z', t = Date.parse(at) / 1000;
    qa.mergeProgress({format: 'ophthalmology-prep-progress-v3', entries: {
      'weekly:time:2028-01-03': {at, spans: [[t - 37, t]]},
      'weekly:manual:course-backfill': {...reading, kind: 'course', minutes: 720, at},
      'weekly:manual:bcsc-backfill': {...reading, minutes: 1440, at}
    }});
    const h = qa.studyHistory();
    assert.equal(h.totalSeconds, tab.state().weekSeconds);
    for (const group of [h, h.weeks[0], h.weeks[0].days[0]]) {
      assert(group.capped);
      assert.equal(group.totalSeconds, 86400);
      assert.equal(group.byActivity.app, 37);
      assert.equal(group.byActivity.bcsc, Math.round((86400 - 37) * 2 / 3));
      assert.equal(group.byActivity.course + group.byActivity.bcsc, 86400 - 37);
    }
    assert.equal(qa.studyManualEntries().length, 2);
    const plan = qa.weeklyDaily();
    checkDailyFocus(plan);
    assert.equal(plan.focus.spent.textbook, h.byActivity.bcsc);
    assert.equal(plan.focus.spent.learn, h.byActivity.course);
    assert.equal(plan.ids.length, 0);
  });


  await test('manual reading and the clock share the weekly budget without fabricating answers or clock intervals', () => {
    const local = new MemoryStorage(), a = timerTab(local);
    a.control('start');
    for (let i = 0; i < 23; i++) a.tick(1);
    assert(a.app.qa.studyManualSave(reading).ok);
    assert.equal(a.state().status, 'running');
    assert.equal(a.state().todaySeconds, 1823);
    assert.equal(a.state().todayManualSeconds, 1800);
    assert.equal(a.state().dayLeftSeconds, 1777);
    assert.equal(a.app.qa.weeklyDaily().today.remainingSeconds, 1777);
    a.tick(7);
    a.control('pause');
    assert.equal(local.getItem('oph-prep:progress-v3'), null);
    const b = timerTab(local, undefined, '2028-01-04T10:00:00');
    const state = b.state();
    assert.equal(state.weekSeconds, 1830);
    assert.equal(state.todaySeconds, 0);
    assert.equal(state.weekManualSeconds, 1800);
    assert.equal(state.dayTargetSeconds, Math.round((36000 - 1830) / 9));
    assert.equal(state.days.reduce((sum,d) => sum + d.remainingSeconds, 0), 36000 - 1830);
    assert.equal(b.app.qa.weeklyDaily().today.targetSeconds, state.dayTargetSeconds);
    assert.equal(b.app.qa.weeklyReport().total.first, 0);
    assert.equal(b.app.qa.studyManualEntries()[0].kind, 'bcsc');
    assert(!Object.keys(b.app.qa.entries).some(k => k.startsWith('weekly:question:')));
    assert.equal(timerTab(local, undefined, '2028-01-10T10:00:00').state().weekSeconds, 0);
  });

  await test('manual sessions preserve existing first attempts and peer drafts, and obey the local saving preference', async () => {
    const local = new MemoryStorage(), a = timerTab(local), b = timerTab(local);
    const q = Q[0], answer = 'q:' + q.id;
    a.app.qa.put(answer, {choice: q.correctIndex, correct: true});
    a.app.qa.put('interview:intro', {draft: 'draft', ratings: [true, false, false, false, false], practiced: false});
    await a.app.runTimers();
    const before = local.getItem('oph-prep:progress-v3');
    assert(b.app.qa.studyManualSave(reading).ok);
    assert.equal(local.getItem('oph-prep:progress-v3'), before);
    const c = timerTab(local), result = c.app.qa.weeklyReport().total;
    assert.equal(result.first, 1);
    assert.equal(result.correct, 1);
    assert.equal(c.state().weekSeconds, 1800);
    assert.equal(c.app.qa.entries['interview:intro'].draft, 'draft');
    c.app.change('sync-autosave', {checked: false});
    assert(c.app.qa.studyManualSave(reading).ok);
    assert.equal(c.state().weekSeconds, 3600);
    assert.equal(local.getItem('oph-prep:progress-v3'), null);
    assert.equal(local.getItem('oph-prep:study-time-v1'), null);
    assert.equal(c.app.qa.dirty, true);
  });

  await test('previous-week logs activate pacing but never spend the current budget; removing the last entry restores practice', () => {
    const local = new MemoryStorage(), a = timerTab(local);
    const qa = a.app.qa;
    const ids = JSON.stringify(qa.weeklyDaily().ids);
    assert(qa.studyManualSave({...reading, minutes: 600}).ok);
    assert.equal(qa.weeklyDaily().ids.length, 0);
    const b = timerTab(local, undefined, '2028-01-11T12:00:00');
    assert.equal(b.state().weekSeconds, 0);
    assert.equal(b.state().days.reduce((n,d) => n + d.remainingSeconds,0), 36000);
    assert(qa.studyManualRemove(qa.studyManualEntries()[0]).ok);
    assert.equal(a.state().adjusted, false);
    assert.equal(JSON.stringify(qa.weeklyDaily().ids), ids);
    assert.equal(timerTab(local).state().adjusted, false);
  });

  await test('manual reverse edits, date changes and removal survive stale tabs, reload and repeated v3 import', async () => {
    const local = new MemoryStorage(), a = timerTab(local), qa = a.app.qa;
    assert(qa.studyManualSave(reading).ok);
    const original = qa.studyManualEntries()[0];
    const b = timerTab(local);
    a.app.action('export');
    const saved = JSON.parse(await a.app.blobs.at(-1).text());
    assert(qa.studyManualSave({...reading, minutes: 15, kind: 'course'}, original).ok);
    assert.equal(a.state().weekSeconds, 900);
    assert(!b.app.qa.studyManualSave(reading, original).ok, 'a stale edit must not replace another tab’s change');
    assert(!qa.studyManualRemove(original).ok);
    const edited = qa.studyManualEntries()[0];
    assert.equal(edited.id, original.id);
    assert(qa.studyManualSave({...reading, date: '2028-01-02'}, edited).ok);
    assert.equal(a.state().weekSeconds, 0);
    assert.equal(a.state().start, '2028-01-03');
    const first = qa.studyManualEntries()[0];
    assert(qa.studyManualSave(reading).ok);
    assert(qa.studyManualRemove(first).ok);
    a.app.action('export');
    const updated = JSON.parse(await a.app.blobs.at(-1).text());
    assert.deepEqual(Object.keys(updated.entries['weekly:manual:' + first.id]).sort(), ['at', 'removed']);
    for (const copies of [[saved, updated], [updated, saved]]) {
      const tab = timerTab();
      for (const file of [...copies, ...copies]) tab.app.qa.mergeProgress(file);
      assert.equal(tab.state().weekSeconds, 1800);
      assert.equal(tab.app.qa.studyManualEntries().length, 1);
      assert.notEqual(tab.app.qa.studyManualEntries()[0].id, first.id);
    }
    assert.equal(timerTab(local).state().weekSeconds, 1800);
    a.app.action('sync-clear');
    assert.equal(timerTab(local).state().weekSeconds, 0);
    assert(!b.app.qa.studyManualSave(reading).ok);
  });

  await test('backfill dates, running seconds, day limits and corrupt manual imports are validated before credit', () => {
    const {app, state, control, tick} = timerTab(), {qa} = app;
    const bad = [
      ...[0, -1, 1.5, '12', 1441, NaN, Infinity].map(minutes => ({minutes})),
      {date: '2028-02-30'}, {date: '2027-02-29'}, {date: '2028-01-04'},
      {kind: '__proto__'}, {kind: 'constructor'}, {kind: 'unknown'}
    ];
    for (const invalid of bad) assert(!qa.studyManualSave({...reading, ...invalid}).ok);
    for (const invalid of [...bad, {removed: 'true'}]) {
      qa.mergeProgress({format: 'ophthalmology-prep-progress-v3', entries: {
        'weekly:manual:abc1234567890': {...reading, at: '2028-01-03T09:00:00.000Z', ...invalid}
      }});
    }
    assert.equal(state().weekSeconds, 0);
    assert(!qa.entries['weekly:plan']);
    assert(qa.studyManualSave({...reading, date: '2028-01-02'}).ok);
    assert.equal(state().start, '2028-01-02');
    assert.equal(state().weekManualSeconds, 1800);
    control('start');
    tick(1);
    assert(!qa.studyManualSave({...reading, minutes: 1440}).ok);
    assert(qa.studyManualSave({...reading, minutes: 1439}).ok);
    assert(!qa.studyManualSave({...reading, minutes: 1}).ok);
    assert.equal(state().leftSeconds, 0);
    assert.equal(qa.weeklyDaily().ids.length, 0);
    const old = timerTab();
    assert(old.app.qa.studyManualSave({...reading, date: '2027-01-03'}).ok);
    assert.equal(old.state().start, reading.date);
    assert.equal(old.state().weekSeconds, 0);
    assert.equal(old.app.qa.studyManualEntries().length, 1);
  });

  await test('offline additions merge once via private sync and an offline correction cannot resurrect a removed session', async () => {
    const github = fakeGitHub(), a = timerTab(undefined, github), b = timerTab(undefined, github);
    for (const tab of [a,b]) assert(tab.app.qa.studyManualSave(reading).ok);
    assert.equal(github.calls.length, 0);
    github.add('me/p', 'tok');
    for (const {app} of [a,b]) {
      app.action('tab', 'sync');
      app.type('sync-owner', 'me');
      app.type('sync-repo', 'p');
      app.type('sync-token', 'tok');
      app.action('sync-connect');
      await app.settle();
    }
    assert.equal(b.state().weekSeconds, 3600);
    assert(await a.app.qa.syncNow('manual'));
    assert.equal(a.state().weekSeconds, 3600);
    const row = a.app.qa.studyManualEntries()[0];
    assert(a.app.qa.studyManualRemove(row).ok);
    assert(await a.app.qa.syncNow('manual'));
    b.tick(90);
    assert(b.app.qa.studyManualSave({...reading, minutes: 40}, row).ok);
    assert(await b.app.qa.syncNow('manual'));
    assert.equal(b.state().weekSeconds, 1800);
    assert(await a.app.qa.syncNow('manual'));
    assert.equal(a.state().weekSeconds, 1800);
  });

  await test('autosave, export and repeated restore preserve elapsed seconds but never persist a running clock', async () => {
    const local = new MemoryStorage(), github = fakeGitHub();
    const first = timerTab(local, github);
    first.control('start');
    first.tick(11);
    first.control('pause');
    await first.app.runTimers();
    const unclassified = first.app.qa.progressPayload().entries['weekly:time:2028-01-03'];
    assert.deepEqual(Object.keys(unclassified).sort(), ['at', 'spans']);
    const tab = timerTab(local, github, '2028-01-03T16:00:00');
    tab.app.action('tab', 'quiz');
    tab.tick(6);
    assert.deepEqual([tab.state().status, tab.state().weekSeconds], ['paused', 11]);
    tab.control('resume');
    tab.tick(8);
    tab.app.windowHandlers.get('pagehide')();
    const reload = timerTab(local, github);
    assert.equal(reload.state().weekSeconds, 19);
    assert.notEqual(reload.state().status, 'running');
    reload.app.action('export');
    const saved = JSON.parse(await reload.app.blobs.at(-1).text());
    assert.equal(saved.format, 'ophthalmology-prep-progress-v3');
    const rec = saved.entries['weekly:time:2028-01-03'];
    assert.deepEqual(Object.keys(rec).sort(), ['activities', 'at', 'spans']);
    assert.deepEqual(rec.activities, [[...rec.spans[1], 'quiz']]);
    assert.equal(reload.app.qa.studyHistory().byActivity.app, 11);
    assert.equal(reload.app.qa.studyHistory().byActivity.quiz, 8);
    assert.equal(rec.spans.length, 2);
    reload.app.action('sync-clear');
    assert.equal(reload.state().weekSeconds, 0);
    for (const format of ['ophthalmology-prep-progress-v1', 'ophthalmology-prep-progress-v2']) {
      reload.app.qa.mergeProgress({format, entries: {['q:' + Q[0].id]: {choice: 0}}});
      assert.equal(reload.state().weekSeconds, 0, 'old scores cannot prove study duration');
    }
    reload.app.qa.mergeProgress(saved);
    reload.app.qa.mergeProgress(saved);
    assert.equal(reload.state().weekSeconds, 19);
    assert.equal(github.calls.length, 0);
  });

  await test('overlapping sessions converge across tabs and file imports, even with an older timestamp', async () => {
    const local = new MemoryStorage(), github = fakeGitHub();
    const a = timerTab(local, github), b = timerTab(local, github, '2028-01-03T09:00:04');
    a.control('start'); b.control('start');
    a.tick(10); a.control('pause'); await a.app.runTimers();
    b.tick(9); b.control('pause'); await b.app.runTimers();
    assert.equal(timerTab(local).state().weekSeconds, 13, 'the six overlapping seconds must count only once');
    const at = Date.parse('2028-01-03T09:00:00') / 1000;
    const payload = (from, to) => ({format: 'ophthalmology-prep-progress-v3', entries: {
      'weekly:time:2028-01-03': {spans: [[at + from, at + to]], at: new Date((at + to) * 1000).toISOString()}
    }});
    for (const order of [[0,1,2],[2,1,0]]) {
      const c = timerTab();
      const packs = [payload(-5,3), payload(0,13), payload(20,22)];
      for (const i of order.concat(order)) c.app.qa.mergeProgress(packs[i]);
      assert.equal(c.state().weekSeconds, 20);
      const list = c.app.qa.entries['weekly:time:2028-01-03'].spans;
      assert.deepEqual(JSON.parse(JSON.stringify(list)), [[at - 5, at + 13], [at + 20, at + 22]]);
    }
    assert.equal(github.calls.length, 0);
  });

  await test('timer records reject invalid dates, noninteger, reversed, oversized and unrelated intervals', () => {
    const {app, state} = timerTab();
    const key = 'weekly:time:2028-01-03', at = '2028-01-03T12:00:00.000Z', t = Date.parse(at) / 1000;
    const merge = (k, spans, timestamp = at) => app.qa.mergeProgress({
      format: 'ophthalmology-prep-progress-v3', entries: {[k]: {spans, at: timestamp}}
    });
    for (const invalid of [null, 7, '123', [[t]], [[t, t - 1]], [[t + .5, t + 1]], [[t, t + 90001]],
      [[t, 'end']], [[t + 864000, t + 864001]]]) {
      merge(key, invalid);
      assert(!app.qa.entries[key], JSON.stringify(invalid));
    }
    merge(key, [[t, t + 1]], 'not a date');
    merge('weekly:time:2028-02-30', [[t, t + 1]]);
    assert(!Object.keys(app.qa.entries).some(k => k.startsWith('weekly:time:')));
    assert.equal(state().weekSeconds, 0);
    // Allow a 25-hour fall-back day, reject a longer imported total, and
    // keep valid partial records importable even if their union is too long.
    const midnight = Date.parse('2028-01-03') / 1000, stamp = '2028-01-04T09:00:00.000Z';
    merge(key, [[midnight, midnight + 90001]], stamp);
    assert(!app.qa.entries[key]);
    merge(key, [[midnight, midnight + 86400]], stamp);
    merge(key, [[midnight + 86400, midnight + 93600]], stamp);
    assert.equal(state().weekSeconds, 90000);
    const restored = timerTab();
    restored.app.qa.mergeProgress(app.qa.progressPayload());
    assert.equal(restored.state().weekSeconds, 90000);
  });

  await test('edits made at the same instant retain the latest weekly hours and elapsed study on reload', async () => {
    const local = new MemoryStorage(), a = timerTab(local);
    a.control('start');
    a.tick(8);
    a.control('pause');
    a.app.action('tab', 'progress');
    for (const hours of ['10', '8']) {
      a.app.change('weekly-hours', {value: hours});
      await a.app.runTimers();
    }
    const reopened = timerTab(local);
    assert.equal(reopened.state().goalSeconds, 8 * 3600);
    assert.equal(reopened.state().leftSeconds, 8 * 3600 - 8);
  });

  await test('storage events refresh overlapping study intervals and pause or clear a second tab without losing answers', async () => {
    const local = new MemoryStorage(), a = timerTab(local);
    const b = timerTab(local, undefined, '2028-01-03T09:00:04');
    const storage = key => b.app.windowHandlers.get('storage')({key, newValue: local.getItem(key)});
    const stateKey = 'oph-prep:progress-v3', settings = 'oph-prep:settings';
    const answerKey = 'q:' + Q[0].id;
    a.control('start');
    b.control('start');
    b.tick(8);
    a.tick(10);
    a.control('pause');
    a.app.qa.put(answerKey, {choice: Q[0].correctIndex, correct: true});
    await a.app.runTimers();
    assert.equal(b.state().weekSeconds, 8);
    storage(stateKey);
    assert.equal(b.state().weekSeconds, 12);
    storage(settings);
    assert.equal(b.state().status, 'paused');
    b.tick(5);
    assert.equal(b.state().weekSeconds, 12);
    const reopened = timerTab(local);
    assert.equal(reopened.state().weekSeconds, 12);
    assert.equal(reopened.app.qa.entries[answerKey].correct, true, 'timer checkpoint preserved another tab’s answer');
    a.control('resume');
    storage(settings);
    assert.equal(b.state().status, 'ready');
    b.control('resume');
    b.tick(2);
    a.app.action('sync-clear');
    storage(stateKey);
    b.tick(4);
    assert.equal(b.state().weekSeconds, 0);
    assert.equal(local.getItem(stateKey), null);
    assert.equal(local.getItem('oph-prep:study-time-v1'), null);
  });

  await test('a simultaneous pause keeps ten seconds studied before a second tab opened, even on a stale write', async () => {
    for (const race of [false, true]) {
      const local = new MemoryStorage(), a = timerTab(local);
      const progress = 'oph-prep:study-time-v1', settings = 'oph-prep:settings';
      const deliver = (tab, key) => tab.app.windowHandlers.get('storage')({key, newValue: local.getItem(key)});
      a.control('start');
      for (let i = 0; i < 70; i++) a.tick(1);
      a.control('pause');
      await a.app.runTimers();
      a.control('resume');
      a.tick(10.5);
      const b = timerTab(local, undefined, '2028-01-03T09:01:20.500');
      assert.deepEqual([a.state().todaySeconds, b.state().todaySeconds], [80, 70]);
      b.control('start');
      for (let i = 0; i < 27; i++) { a.tick(1); b.tick(1); }
      let overlapped = false;
      if (race) {
        // Both tabs can read the 70-second checkpoint before either writes.
        // Pause A during B's read-modify-write sequence.
        const save = local.setItem.bind(local);
        local.setItem = (key, value) => {
          if (key === progress) {
            overlapped = true;
            local.setItem = save;
            a.control('pause');
          }
          save(key, value);
        };
      }
      b.control('pause');
      assert.equal(overlapped, race);
      deliver(a, settings);
      deliver(a, progress);
      await a.app.runTimers();
      deliver(b, progress);
      await b.app.runTimers();
      const saved = JSON.parse(local.getItem(progress)).entries['weekly:time:2028-01-03'];
      assert.equal(saved.spans.reduce((s, [x, y]) => s + y - x, 0), 107);
      for (const tab of [a, b]) {
        assert.deepEqual([tab.state().status, tab.state().todaySeconds], ['paused', 107]);
      }
    }
  });

  await test('clearing this device prevents a stale tab restoring drafts, answers or elapsed time on its next checkpoint', async () => {
    const key = 'oph-prep:progress-v3', draft = 'interview:intro', timer = 'weekly:time:2028-01-03';
    const old = 'q:' + Q[0].id, fresh = 'q:' + Q[1].id;
    for (const mode of ['empty', 'replaced', 'before-event']) {
      const replaced = mode !== 'empty';
      const local = new MemoryStorage(), a = timerTab(local);
      a.app.qa.put(draft, {draft: 'Private test note', ratings: [true,false,false,false,false], practiced: false});
      a.app.qa.put(old, {choice: Q[0].correctIndex, correct: true});
      a.control('start');
      a.tick(8);
      a.control('pause');
      a.control('resume');
      await a.app.runTimers();
      const b = timerTab(local, undefined, '2028-01-03T09:00:08');
      const stale = local.getItem(key);
      assert.equal(b.app.qa.entries[draft].draft, 'Private test note');
      assert(b.app.qa.entries[old]);
      b.app.action('tab', 'quiz');
      b.tick(3);
      assert.equal(b.state().weekSeconds, 11);
      if (replaced) b.app.qa.put('topic:notes-04', {done: true}); // pending autosave
      a.app.action('sync-clear');
      assert.equal(local.getItem(key), null);
      assert.equal(local.getItem('oph-prep:study-time-v1'), null);
      if (replaced) {
        a.app.qa.put(fresh, {choice: Q[1].correctIndex, correct: true});
        await a.app.runTimers();
      }
      const current = local.getItem(key);
      if (mode === 'before-event') {
        // Browser storage events are queued. The stale tab may flush first.
        b.app.windowHandlers.get('blur')();
        await b.app.runTimers();
        assert(local.getItem(key) === current, 'even a checkpoint preceding the storage event must not write');
      }
      const notify = b.app.windowHandlers.get('storage');
      notify({key, oldValue: stale, newValue: null});
      if (replaced) notify({key, oldValue: null, newValue: current});
      assert.equal(b.state().weekSeconds, 0);
      assert.match(b.app.status(), /清除.*匯出/);
      if (replaced) assert(b.app.qa.entries['topic:notes-04'].done, 'unsaved edits remain in the tab');
      b.app.windowHandlers.get('focus')();
      b.app.handlers.get('pointerdown')({target: {closest: () => null}});
      b.tick(5);
      b.app.windowHandlers.get('blur')();
      await b.app.runTimers();
      b.app.windowHandlers.get('pagehide')();
      assert(local.getItem(key) === current, 'a cleared tab must not write back its stale snapshot');
      const restored = timerTab(local).app.qa.entries;
      for (const k of [draft, old, timer, 'topic:notes-04']) assert(!restored[k], k);
      assert.equal(!!restored[fresh], replaced);
    }
  });

  await test('disabling automatic sync blocks timer uploads on reconnect and cancels queued uploads, but permits manual sync', async () => {
    for (const when of ['before', 'after', 'other-tab', 'during']) {
      const github = fakeGitHub(), local = new MemoryStorage(), tab = timerTab(local, github);
      const {app} = tab, key = 'weekly:time:2028-01-03';
      github.add('me/p', 'tok');
      await app.runTimers();
      app.action('tab', 'sync');
      app.type('sync-owner', 'me');
      app.type('sync-repo', 'p');
      app.type('sync-token', 'tok');
      app.action('sync-connect');
      await app.settle();
      const remote = github.repos.get('me/p'), calls = github.calls.length;
      if (when === 'before') app.change('sync-auto', {checked: false});
      app.action('tab', 'quiz');
      tab.tick(5);
      app.action('tab', 'sync');
      if (when === 'after') app.change('sync-auto', {checked: false});
      if (when === 'other-tab') timerTab(local, github).app.change('sync-auto', {checked: false});
      assert.equal(tab.state().weekSeconds, 5);
      if (when === 'during') {
        app.windowHandlers.get('online')(); // request sent, remote response not yet received
        assert.equal(github.calls.at(-1).method, 'GET');
        app.change('sync-auto', {checked: false});
      }
      assert.equal(JSON.parse(local.getItem('oph-prep:settings')).autoSync, false);
      assert.equal(app.qa.syncState.pending, true);
      if (when === 'before') app.windowHandlers.get('online')();
      else await app.runTimers(t => t.ms === 30000);
      await app.settle();
      assert.equal(github.calls.length, calls + Number(when === 'during'), when);
      assert(!JSON.parse(remote.file.text).entries[key]);
      app.action('sync-now');
      await app.settle();
      assert(JSON.parse(remote.file.text).entries[key], 'a deliberate manual sync still works');
    }
  });


  await test('loading a restored study route waits for interaction and does not charge unattended time', () => {
    const tab = timerTab(undefined, undefined, '2028-01-03T09:00:00', '#tab-quiz');
    tab.app.windowHandlers.get('load')();
    assert.equal(tab.app.qa.S.tab, 'quiz');
    tab.tick(5);
    assert.equal(tab.state().status, 'ready');
    assert.equal(tab.state().weekSeconds, 0);
    tab.app.handlers.get('keydown')({target: {closest: () => null}});
    tab.tick(3);
    assert.equal(tab.state().weekSeconds, 3);
  });

  await test('a shared UTC study interval counts once even when devices have different local dates', () => {
    // Jan 3 20:00 UTC is Jan 3 afternoon in New York and Jan 4 morning in Taipei.
    const t = Date.parse('2028-01-03T20:00:00Z') / 1000;
    const payload = (day, offset) => {
      const at = new Date((t + offset + 120) * 1000).toISOString();
      return {format: 'ophthalmology-prep-progress-v3', entries: {
        'weekly:plan': {start: '2028-01-03', hours: 10, manual: true, at},
        ['weekly:time:' + day]: {spans: [[t + offset, t + offset + 120]], at}
      }};
    };
    for (const offset of [0, 60]) {
      const ny = payload('2028-01-03', 0), taipei = payload('2028-01-04', offset);
      for (const order of [[ny, taipei], [taipei, ny]]) {
        const tab = timerTab(undefined, undefined, '2028-01-05T09:00:00');
        for (const packet of order.concat(order)) tab.app.qa.mergeProgress(packet);
        assert.equal(tab.state().weekSeconds, 120 + offset);
        const history = tab.app.qa.studyHistory();
        assert.equal(history.totalSeconds, 120 + offset);
        assert.equal(history.weeks[0].days[0].byActivity.app, 120);
        assert.equal(history.weeks[0].days[1].byActivity.app, offset);
        const days = tab.app.qa.weeklyDaily().days;
        assert.equal(days.reduce((sum, d) => sum + d.studied, 0), 120 + offset);
        assert.equal(days.reduce((sum, d) => sum + d.remainingSeconds, 0), 36000 - 120 - offset);
      }
    }
  });


  await test('a plan change from another tab refreshes the active session and settings without erasing a date in progress', async () => {
    const local = new MemoryStorage(), a = timerTab(local), b = timerTab(local);
    a.app.action('tab', 'progress');
    b.app.action('tab', 'progress');
    const {document} = b.app, get = id => document.getElementById(id);
    const start = get('weekly-start'), hours = get('weekly-hours'), panel = get('weekly-daily');
    let writes = 0;
    // Populate the fake form from the markup produced by the app on each render.
    function mount(markup) {
      for (const id of ['weekly-daily', 'study-timer']) {
        const tag = markup.match(new RegExp('<section id="' + id + '"[^>]*>'))[0];
        get(id).dataset = Object.fromEntries(Array.from(tag.matchAll(/data-([a-z-]+)="([^"]*)"/g),
          m => [m[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase()), m[2]]));
      }
      start.value = markup.match(/<input id="weekly-start"[^>]*value="([^"]+)"/)[1];
      hours.value = markup.match(/<select id="weekly-hours">[^]*?<option value="(\d+)" selected/)[1];
      writes++;
    }
    let html = b.app.main();
    mount(html);
    Object.defineProperty(document.querySelector('#main'), 'innerHTML', {
      get() { return html; },
      set(value) { html = value; mount(value); }
    });
    const key = 'oph-prep:progress-v3';
    const edit = async (id, value) => {
      a.tick(1);
      a.app.change(id, {value});
      await a.app.runTimers();
      b.app.windowHandlers.get('storage')({key, newValue: local.getItem(key)});
    };
    assert.deepEqual([start.value, hours.value, panel.dataset.active], ['2028-01-03', '10', 'true']);
    await edit('weekly-start', '2028-01-05');
    assert.deepEqual([start.value, panel.dataset.active], ['2028-01-05', 'false']);
    await edit('weekly-start', '2028-01-03');
    assert.deepEqual([start.value, panel.dataset.active], ['2028-01-03', 'true']);
    await edit('weekly-hours', '8');
    assert.equal(hours.value, '8');
    assert.equal(b.state().goalSeconds, 28800);
    const before = writes;
    start.tagName = 'INPUT';
    start.id = 'weekly-start';
    start.matches = selector => selector.includes('input');
    start.value = '2028-01-09';
    document.activeElement = start;
    await edit('weekly-hours', '12');
    assert.equal(writes, before);
    assert.equal(start.value, '2028-01-09');
    document.activeElement = null;
    b.app.handlers.get('#weekly-start:focusout')();
    await b.app.runTimers(t => t.ms === 0);
    assert.equal(hours.value, '12');
  });


  await test('a timer checkpoint racing a closing tab cannot replace its answer or draft, in either write order', async () => {
    const progress = 'oph-prep:progress-v3', clock = 'oph-prep:study-time-v1';
    const question = 'q:' + Q[0].id, draft = 'interview:intro';
    for (const first of ['answer', 'timer']) {
      const local = new MemoryStorage(), a = timerTab(local);
      a.app.action('tab', 'progress');
      a.app.change('weekly-start', {value: '2028-01-03'});
      await a.app.runTimers();
      const b = timerTab(local);
      b.app.action('tab', 'quiz');
      b.tick(10);
      a.app.qa.put(draft, {draft: 'Test response', ratings: [true,false,false,false,false], practiced: false});
      a.app.qa.put(question, {choice: Q[0].correctIndex, correct: true});
      const oldValue = local.getItem(progress), save = local.setItem.bind(local);
      let answerSnapshot, collided = false;
      const flushAnswer = () => {
        a.app.windowHandlers.get('pagehide')();
        answerSnapshot = local.getItem(progress);
        assert(JSON.parse(answerSnapshot).entries[question].correct);
      };
      const flushClock = () => b.app.windowHandlers.get('blur')();
      // Interleave the two writers between a read and the corresponding write.
      local.setItem = (key, value) => {
        if (!collided && (key === progress || key === clock)) {
          collided = true;
          local.setItem = save;
          if (first === 'answer') flushAnswer();
          else flushClock();
        }
        save(key, value);
      };
      if (first === 'answer') flushClock();
      else flushAnswer();
      assert(collided, 'the overlapping storage writes must actually run');
      // A has closed. B receives the event for what A actually wrote.
      b.app.windowHandlers.get('storage')({key: progress, oldValue, newValue: answerSnapshot});
      await b.app.runTimers();
      assert.equal(local.getItem(progress), answerSnapshot);
      const clocks = JSON.parse(local.getItem(clock)).entries;
      assert(Object.keys(clocks).every(k => k === 'weekly:plan' || k.startsWith('weekly:time:')));
      const reopened = timerTab(local);
      assert.equal(reopened.app.qa.entries[question].correct, true);
      assert.equal(reopened.app.qa.entries[draft].draft, 'Test response');
      assert.equal(reopened.state().weekSeconds, 10);
    }
  });

  await test('seconds accrued during a cloud PUT remain pending and unsaved work blocks leaving until the next sync', async () => {
    for (const autosave of [false, true]) {
      const github = fakeGitHub(), local = new MemoryStorage(), tab = timerTab(local, github);
      const {app} = tab;
      github.add('me/p', 'tok');
      await app.runTimers();
      app.action('tab', 'sync');
      app.type('sync-owner', 'me');
      app.type('sync-repo', 'p');
      app.type('sync-token', 'tok');
      app.action('sync-connect');
      await app.settle();
      if (!autosave) app.change('sync-autosave', {checked: false});
      const remote = github.repos.get('me/p');
      const elapsed = () => JSON.parse(remote.file.text).entries['weekly:time:2028-01-03'].spans
        .reduce((s, [start, end]) => s + (end - start), 0);
      function blocked() {
        let prevented = false;
        app.windowHandlers.get('beforeunload')({preventDefault() { prevented = true; }});
        return prevented;
      }
      app.action('tab', 'quiz');
      for (let i = 0; i < 6; i++) tab.tick(10);
      tab.control('pause');
      tab.tick(30);
      let during = false;
      github.onPut = () => {
        during = true;
        tab.control('resume');
        tab.tick(5);
        tab.control('pause');
      };
      await app.runTimers(t => t.ms === 30000);
      await app.settle();
      assert(during, 'the first PUT must overlap an actual study interval');
      assert.equal(elapsed(), 60);
      assert.equal(tab.state().todaySeconds, 65);
      assert.equal(app.qa.syncState.pending, true);
      assert.equal(app.qa.dirty, !autosave);
      assert.equal(blocked(), !autosave);
      assert.equal(timerTab(local).state().weekSeconds, autosave ? 65 : 0);
      assert.doesNotMatch(app.status(), /已同步到雲端/);
      await app.runTimers();
      await app.settle();
      assert.equal(elapsed(), 65);
      assert.equal(app.qa.syncState.pending, false);
      assert.equal(app.qa.dirty, false);
      assert.equal(blocked(), false);
    }
  });


  await test('existing v3 progress and the local timer store merge overlapping seconds once and still export one file', async () => {
    const local = new MemoryStorage(), key = 'weekly:time:2028-01-03', question = 'q:' + Q[0].id;
    const begin = Date.parse('2028-01-03T08:00:00') / 1000;
    const at = new Date((begin + 15) * 1000).toISOString();
    const store = entries => JSON.stringify({format: 'ophthalmology-prep-progress-v3', exportedAt: at, entries});
    local.setItem('oph-prep:progress-v3', store({
      [question]: {at, choice: Q[0].correctIndex, correct: true},
      [key]: {at, spans: [[begin, begin + 10]]}
    }));
    assert.equal(timerTab(local).state().weekSeconds, 10);
    const clock = 'oph-prep:study-time-v1', peer = new MemoryStorage();
    const overlapping = timerTab(peer, undefined, '2028-01-03T08:00:05');
    overlapping.control('start');
    overlapping.tick(10);
    overlapping.control('pause');
    assert.equal(peer.getItem('oph-prep:progress-v3'), null, 'a pure timer never rewrites main progress');
    local.setItem(clock, peer.getItem(clock));
    const restored = timerTab(local);
    assert.equal(restored.state().weekSeconds, 15);
    restored.app.action('export');
    const payload = JSON.parse(await restored.app.blobs.at(-1).text());
    assert.equal(payload.format, 'ophthalmology-prep-progress-v3');
    assert(payload.entries[question].correct);
    assert.deepEqual(payload.entries[key].spans, [[begin, begin + 15]]);
    const imported = timerTab();
    imported.app.qa.mergeProgress(payload);
    assert.equal(imported.state().weekSeconds, 15);
    assert(imported.app.qa.entries[question].correct);
    restored.app.action('sync-clear');
    local.setItem(clock, peer.getItem(clock)); // a delayed write from before clearing
    assert.equal(timerTab(local).state().weekSeconds, 0);
  });


  await test('disabling local autosave keeps a session in memory only, and clearing while active stops it', async () => {
    const local = new MemoryStorage(), {app, control, state, tick} = timerTab(local);
    app.change('sync-autosave', {checked: false});
    control('start');
    for (let i = 0; i < 7; i++) tick(10);
    await app.runTimers();
    assert.equal(state().weekSeconds, 70);
    assert.equal(local.getItem('oph-prep:progress-v3'), null);
    assert.equal(local.getItem('oph-prep:study-time-v1'), null);
    assert.equal(timerTab(local).state().weekSeconds, 0);
    app.action('sync-clear');
    tick(5);
    assert.equal(state().weekSeconds, 0);
    assert.notEqual(state().status, 'running');
  });


  await test('active study checkpoints persist before pause and a simulated private sync merges elapsed intervals once', async () => {
    const local = new MemoryStorage(), github = fakeGitHub();
    const a = timerTab(local, github), b = timerTab(undefined, github, '2028-01-03T09:00:55');
    a.control('start');
    for (let i = 0; i < 60; i++) a.tick(1);
    await a.app.runTimers();
    assert.equal(timerTab(local).state().weekSeconds, 60);
    a.control('pause');
    b.control('start');
    b.tick(10);
    b.control('pause');
    assert.equal(github.calls.length, 0);
    github.add('me/p', 'tok');
    for (const {app} of [a, b]) {
      app.action('tab', 'sync');
      app.type('sync-owner', 'me');
      app.type('sync-repo', 'p');
      app.type('sync-token', 'tok');
      app.action('sync-connect');
      await app.settle();
    }
    assert.equal(b.state().weekSeconds, 65);
    const file = github.repos.get('me/p');
    const n = file.commits.length;
    assert(n >= 2);
    assert(await a.app.qa.syncNow('manual'));
    assert.equal(a.state().weekSeconds, 65);
    assert.equal(file.commits.length, n);
  });


  await test('daily plans rebuild from v1–v3 answers without double-counting retries, reload or duplicate imports', async () => {
    const local = new MemoryStorage(), github = fakeGitHub();
    const open = () => boot({local, session: new MemoryStorage(), github});
    const app = open(), q = Q[0], book = require('../content/textbook-depth/bcsc-s02.json').questions[0];
    const key = 'q:' + q.id, old = (q.correctIndex + 1) % 4;
    app.qa.mergeProgress({format: 'ophthalmology-prep-progress-v1', entries: {[key]: {choice: old}}});
    app.qa.mergeProgress({format: 'ophthalmology-prep-progress-v2', entries: {
      ['textbook:question:' + book.id]: {choice: 1, revealed: false, lastSubmittedChoice: 0}
    }});
    app.action('tab', 'progress');
    const today = app.qa.weeklyReport().today;
    app.action('weekly-begin', today);
    assert.equal(app.qa.entries['weekly:plan'].start, today);
    app.change('weekly-hours', {value: '8'});
    const prior = app.qa.weeklyDaily();
    assert.equal(prior.today.done, 0, 'undated legacy scores are not a session');
    app.textbook.write('question', book.id, {choice: book.correctIndex, revealed: false});
    assert.equal(app.qa.weeklyDaily().today.done, 0, 'draft');
    app.textbook.write('question', book.id, {choice: book.correctIndex, revealed: true});
    app.qa.put(key, {choice: old, correct: false});
    app.qa.put(key, {choice: q.correctIndex, correct: true});
    const snapshot = tab => {
      const saved = JSON.stringify(tab.qa.entries);
      const plan = tab.qa.weeklyDaily(), report = tab.qa.weeklyReport();
      assert.equal(JSON.stringify(tab.qa.entries), saved);
      assert.equal(plan.days.reduce((n, day) => n + day.minutes, 0), 480);
      assert.deepEqual([plan.today.done, report.total.done, report.total.first], [2, 2, 0]);
      assert(!plan.ids.includes(q.id) && !plan.ids.includes(book.id));
      return JSON.parse(JSON.stringify([plan.days, plan.ids]));
    };
    const expected = snapshot(app);
    await app.runTimers(t => t.ms === 400);
    const other = open();
    assert.deepEqual(snapshot(other), expected);
    other.action('export');
    const saved = JSON.parse(await other.blobs.at(-1).text());
    assert.equal(saved.format, 'ophthalmology-prep-progress-v3');
    other.action('sync-clear');
    assert.equal(other.qa.weeklyDaily().today.done, 0);
    other.qa.mergeProgress(saved);
    other.qa.mergeProgress(saved);
    assert.deepEqual(snapshot(other), expected);
    assert.equal(github.calls.length, 0);
  });

  await test('adaptive selections survive reload and v3 merge without saving a second recommendation history', async () => {
    const local = new MemoryStorage(), github = fakeGitHub();
    const open = () => boot({local, session: new MemoryStorage(), github});
    const a = open();
    a.qa.mergeProgress({format: 'ophthalmology-prep-progress-v1', entries: {['q:' + Q[0].id]: {choice: 2}}});
    for (const q of Q.slice(0, 11)) a.qa.put('q:' + q.id, {choice: (q.correctIndex + 1) % 4, correct: false});
    const snapshot = app => {
      const before = JSON.stringify(app.qa.entries);
      const pick = app.qa.weeklyAdaptive();
      assert.equal(JSON.stringify(app.qa.entries), before);
      assert.deepEqual([pick.first, pick.correct, pick.mode], [10, 0, 'support']);
      assert(pick.ids.length && pick.ids.every(id => !Q.slice(0, 11).some(q => q.id === id)));
      return Array.from(pick.ids);
    };
    const ids = snapshot(a);
    await a.runTimers(t => t.ms === 400);
    const b = open();
    assert.deepEqual(snapshot(b), ids);
    b.action('export');
    const saved = JSON.parse(await b.blobs.at(-1).text());
    assert(!Object.keys(saved.entries).some(k => k.includes('adaptive')));
    const c = boot({local: new MemoryStorage(), session: new MemoryStorage(), github});
    c.qa.mergeProgress(saved);
    assert.deepEqual(snapshot(c), ids);
    c.action('sync-clear');
    const reset = c.qa.weeklyAdaptive();
    assert.deepEqual([reset.mode, reset.first, reset.correct, reset.weak], ['start', 0, 0, 0]);
  });

  await test('a pending save is flushed when the tab is closed before the debounce fires', async () => {
    const local = new MemoryStorage(), github = fakeGitHub();
    const a = boot({local, session: new MemoryStorage(), github});
    a.qa.put('topic:notes-02', {done: true});
    a.windowHandlers.get('pagehide')();
    const b = boot({local, session: new MemoryStorage(), github});
    assert.equal(b.qa.entries['topic:notes-02'].done, true);
  });

  await test('connecting rejects public repos, unknown repos and bad tokens without storing the token', async () => {
    const local = new MemoryStorage(), github = fakeGitHub();
    github.add('me/public-progress', 'tok-1', {private: false});
    const a = boot({local, session: new MemoryStorage(), github, hash: '#tab-sync'});
    a.action('tab', 'sync');
    assert(a.main().includes('建立私人 repo') && a.main().includes('value="qwwaawwqq"'), 'setup steps and owner prefill');
    for (const [owner, repo, token, expected] of [['me', 'public-progress', 'tok-1', '公開'], ['me', 'missing', 'tok-1', '找不到'], ['me', 'public-progress', 'wrong', 'token 無效']]) {
      a.type('sync-owner', owner); a.type('sync-repo', repo); a.type('sync-token', token);
      a.action('sync-connect'); await a.settle();
      assert(a.main().includes(expected), 'expected error containing ' + expected);
      assert.equal(local.getItem('oph-prep:cloud-token'), null);
      assert.equal(a.qa.cloudConfig(), null);
    }
  });

  await test('connecting uploads progress to progress.json in the private repo; the token never enters the export', async () => {
    const local = new MemoryStorage(), github = fakeGitHub();
    github.add('me/ophthalmology-progress', 'tok-1');
    const a = boot({local, session: new MemoryStorage(), github});
    a.qa.put('q:' + Q[1].id, {choice: 0, correct: Q[1].correctIndex === 0});
    a.action('tab', 'sync');
    a.type('sync-owner', 'me'); a.type('sync-repo', 'ophthalmology-progress'); a.type('sync-token', 'tok-1');
    a.action('sync-connect'); await a.settle();
    const repo = github.repos.get('me/ophthalmology-progress');
    assert(repo.file, 'progress.json created');
    const remote = JSON.parse(repo.file.text);
    assert.equal(remote.format, 'ophthalmology-prep-progress-v3');
    assert(remote.entries['q:' + Q[1].id]);
    assert(!repo.file.text.includes('tok-1'), 'token not in synced file');
    assert.match(repo.commits[0], /^同步進度 · iPhone · /);
    assert(a.status().startsWith('已同步到雲端'));
    assert(a.bar.classList.contains('is-synced'));
    assert(a.main().includes('me/ophthalmology-progress'));
    a.qa.exportProgress();
    assert(!(await a.blobs.at(-1).text()).includes('tok-1'), 'token not in exported file');
    assert.equal(local.getItem('oph-prep:cloud-token'), 'tok-1');
  });

  await test('two devices merge their progress through the repo, newest record per item wins', async () => {
    const github = fakeGitHub();
    github.add('me/p', 'tok');
    const connect = async device => { device.action('tab', 'sync'); device.type('sync-owner', 'me'); device.type('sync-repo', 'p'); device.type('sync-token', 'tok'); device.action('sync-connect'); await device.settle(); };
    const phone = boot({local: new MemoryStorage(), session: new MemoryStorage(), github});
    phone.qa.put('q:' + Q[2].id, {choice: Q[2].correctIndex, correct: true});
    phone.qa.put('interview:why-oph', {draft: '手機版草稿', ratings: [false, false, false, false, false], practiced: false});
    await connect(phone);
    const laptop = boot({local: new MemoryStorage(), session: new MemoryStorage(), github});
    laptop.qa.put('q:' + Q[3].id, {choice: Q[3].correctIndex, correct: true});
    await connect(laptop);
    assert(laptop.qa.entries['q:' + Q[2].id], 'laptop received the phone answer');
    assert.equal(laptop.qa.entries['interview:why-oph'].draft, '手機版草稿');
    await new Promise(r => setTimeout(r, 5));
    laptop.qa.put('interview:why-oph', {draft: '電腦上改好的草稿', ratings: [true, true, false, false, false], practiced: true});
    await laptop.runTimers(t => t.ms === 400);
    assert.equal(laptop.qa.syncState.pending, true);
    await laptop.runTimers(t => t.ms === 30000);
    await laptop.settle();
    phone.document.visibilityState = 'visible';
    phone.qa.syncState.lastSync = 0;
    phone.handlers.get('visibilitychange')();
    await phone.settle();
    assert.equal(phone.qa.entries['interview:why-oph'].draft, '電腦上改好的草稿', 'phone pulls the newer draft when it comes back to the foreground');
    assert(phone.qa.entries['q:' + Q[3].id], 'phone received the laptop answer');
    const remote = JSON.parse(github.repos.get('me/p').file.text);
    assert(remote.entries['q:' + Q[2].id] && remote.entries['q:' + Q[3].id]);
  });

  await test('a write conflict from another device is retried after merging, and unchanged progress makes no new commit', async () => {
    const github = fakeGitHub();
    github.add('me/p', 'tok');
    const a = boot({local: new MemoryStorage(), session: new MemoryStorage(), github});
    a.action('tab', 'sync'); a.type('sync-owner', 'me'); a.type('sync-repo', 'p'); a.type('sync-token', 'tok'); a.action('sync-connect'); await a.settle();
    const repo = github.repos.get('me/p');
    const commits = repo.commits.length;
    await a.qa.syncNow('manual');
    assert.equal(repo.commits.length, commits, 'no commit when nothing changed');
    // Another device writes between this device's read and its write: the first PUT is rejected, then merged and retried.
    a.qa.put('topic:notes-05', {done: true});
    github.onPut = r => {
      const other = JSON.parse(r.file.text);
      other.entries['topic:notes-06'] = {done: true, at: new Date(Date.now() + 1000).toISOString()};
      r.file = {sha: 'other-device', text: JSON.stringify(other)};
    };
    const ok = await a.qa.syncNow('manual');
    assert.equal(ok, true);
    const remote = JSON.parse(repo.file.text);
    assert(remote.entries['topic:notes-05'] && remote.entries['topic:notes-06'], 'both devices\' changes kept');
    assert(a.qa.entries['topic:notes-06'], 'merged into this device');
    assert.equal(github.calls.filter(c => c.method === 'PUT').length >= 3, true, 'rejected write was retried');
  });

  await test('expired tokens and offline errors keep progress on the device and show the problem', async () => {
    const github = fakeGitHub();
    github.add('me/p', 'tok');
    const local = new MemoryStorage();
    const a = boot({local, session: new MemoryStorage(), github});
    a.action('tab', 'sync'); a.type('sync-owner', 'me'); a.type('sync-repo', 'p'); a.type('sync-token', 'tok'); a.action('sync-connect'); await a.settle();
    github.repos.get('me/p').token = 'rotated';
    a.qa.put('topic:notes-07', {done: true});
    await a.runTimers(t => t.ms === 400);
    a.action('sync-now'); await a.settle();
    assert.equal(a.status(), '雲端同步暫停 · 已保存在此裝置');
    assert(a.bar.classList.contains('is-sync-error'));
    assert(a.main().includes('token 無效或已過期'));
    assert.equal(JSON.parse(local.getItem('oph-prep:progress-v3')).entries['topic:notes-07'].done, true);
    github.repos.get('me/p').token = 'tok';
    github.repos.get('me/p').readOnly = true;
    a.action('sync-now'); await a.settle();
    assert(a.main().includes('Contents 設為 Read and write'));
  });

  await test('not remembering the token keeps it only for this tab; disconnect and clear remove device data', async () => {
    const github = fakeGitHub();
    github.add('me/p', 'tok');
    const local = new MemoryStorage(), session = new MemoryStorage();
    const a = boot({local, session, github});
    a.action('tab', 'sync'); a.type('sync-owner', 'me'); a.type('sync-repo', 'p'); a.type('sync-token', 'tok');
    a.change('sync-remember', {checked: false});
    a.action('sync-connect'); await a.settle();
    assert.equal(local.getItem('oph-prep:cloud-token'), null);
    assert.equal(session.getItem('oph-prep:cloud-token'), 'tok');
    const nextTab = boot({local, session: new MemoryStorage(), github});
    assert.equal(nextTab.qa.cloudConfig(), null, 'a new tab needs the token again');
    a.action('sync-disconnect');
    assert.equal(session.getItem('oph-prep:cloud-token'), null);
    assert.equal(a.qa.cloudConfig(), null);
    assert(github.repos.get('me/p').file, 'cloud data untouched');
    a.qa.put('topic:notes-08', {done: true});
    await a.runTimers(t => t.ms === 400);
    a.action('sync-clear');
    assert.equal(local.getItem('oph-prep:progress-v3'), null);
    assert.equal(Object.keys(a.qa.entries).length, 0);
  });

  await test('turning autosave off removes the device copy and warns before leaving', async () => {
    const local = new MemoryStorage();
    const a = boot({local, session: new MemoryStorage(), github: fakeGitHub()});
    a.qa.put('topic:notes-09', {done: true});
    await a.runTimers();
    a.action('tab', 'sync');
    a.change('sync-autosave', {checked: false});
    assert.equal(local.getItem('oph-prep:progress-v3'), null);
    assert.equal(a.qa.dirty, true);
    assert(a.status().includes('未自動保存'));
    const b = boot({local, session: new MemoryStorage(), github: fakeGitHub()});
    assert.equal(b.qa.entries['topic:notes-09'], undefined);
  });

  await test('quota failure reports an unsaved local error, and a later successful autosave recovers every pending change', async () => {
    class QuotaStorage extends MemoryStorage { setItem(k,v) { if(this.fail && k==='oph-prep:progress-v3')throw new Error('Quota exceeded');super.setItem(k,v); } }
    const local=new QuotaStorage(),github=fakeGitHub(),a=boot({local,session:new MemoryStorage(),github});
    local.fail=true;a.qa.put('q:'+Q[0].id,{choice:Q[0].correctIndex,correct:true});await a.runTimers(t=>t.ms===400);
    assert.equal(a.qa.syncState.localError,true);assert.equal(a.qa.dirty,true);assert(a.status().includes('無法保存'));assert(!a.status().includes('正在保存'));assert.equal(local.getItem('oph-prep:progress-v3'),null);
    local.fail=false;a.qa.put('q:'+Q[1].id,{choice:Q[1].correctIndex,correct:true});await a.runTimers(t=>t.ms===400);
    assert.equal(a.qa.syncState.localError,false);assert.equal(a.qa.dirty,false);const b=boot({local,session:new MemoryStorage(),github});assert(b.qa.entries['q:'+Q[0].id]&&b.qa.entries['q:'+Q[1].id]);
  });

  await test('storage blocked after boot marks the failed save instead of showing an endless pending save', async () => {
    class BlockedStorage extends MemoryStorage { setItem(k,v) { if(this.blocked)throw new Error('Storage blocked');super.setItem(k,v); } }
    const local=new BlockedStorage(),a=boot({local,session:new MemoryStorage(),github:fakeGitHub()});
    local.blocked=true;a.qa.put('q:'+Q[0].id,{choice:Q[0].correctIndex,correct:true});await a.runTimers(t=>t.ms===400);
    assert.equal(a.qa.syncState.localError,true);assert.equal(a.qa.dirty,true);assert(a.status().includes('無法保存'));assert(!a.status().includes('正在保存'));
  });

  await test('cloud failure never claims local persistence when the progress write also failed', async () => {
    class QuotaStorage extends MemoryStorage { setItem(k,v) { if(k==='oph-prep:progress-v3')throw new Error('Quota exceeded');super.setItem(k,v); } }
    const local=new QuotaStorage(),github=fakeGitHub();github.add('me/p','test-token',{readOnly:true});
    local.setItem('oph-prep:cloud',JSON.stringify({owner:'me',repo:'p'}));local.setItem('oph-prep:cloud-token','test-token');
    const a=boot({local,session:new MemoryStorage(),github});a.qa.put('q:'+Q[0].id,{choice:Q[0].correctIndex,correct:true});await a.runTimers(t=>t.ms===400);assert.equal(await a.qa.syncNow('manual'),false);
    assert(a.status().includes('雲端同步暫停'));assert(a.status().includes('本機尚未保存'));assert(!a.status().includes('已保存在此裝置'));assert.equal(a.qa.dirty,true);assert.equal(local.getItem('oph-prep:progress-v3'),null);
  });

  await test('the local-saved claim after a cloud error requires a successful current local copy', async () => {
    const local=new MemoryStorage(),github=fakeGitHub();github.add('me/p','test-token',{readOnly:true});
    local.setItem('oph-prep:cloud',JSON.stringify({owner:'me',repo:'p'}));local.setItem('oph-prep:cloud-token','test-token');
    const a=boot({local,session:new MemoryStorage(),github});a.qa.put('q:'+Q[0].id,{choice:Q[0].correctIndex,correct:true});await a.runTimers(t=>t.ms===400);await a.qa.syncNow('manual');assert(a.status().includes('已保存在此裝置'));
    a.qa.put('q:'+Q[1].id,{choice:Q[1].correctIndex,correct:true});assert(a.status().includes('本機尚未保存'));assert(!a.status().includes('已保存在此裝置'));
    await a.runTimers(t=>t.ms===400);assert(a.status().includes('已保存在此裝置'));assert.equal(a.qa.dirty,false);
  });

  await test('without browser storage the app still runs and asks for export', async () => {
    const broken = {getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); }, removeItem() {}};
    const a = boot({local: broken, session: broken, github: fakeGitHub()});
    await a.runTimers();
    assert.equal(a.status(), '此瀏覽器無法自動保存 · 離開前請匯出');
    a.qa.put('topic:notes-10', {done: true});
    await a.runTimers();
    assert.equal(a.qa.dirty, true);
    a.action('tab', 'sync');
    assert(a.main().includes('不允許網站保存資料'));
  });

  await test('the sync page is reachable from the nav, the top-bar status and a deep link', async () => {
    const a = boot({local: new MemoryStorage(), session: new MemoryStorage(), github: fakeGitHub(), hash: '#tab-sync'});
    a.windowHandlers.get('load')();
    assert.equal(a.qa.S.tab, 'sync');
    assert(a.main().includes('保存與同步') && a.main().includes('手動備份'));
    assert(a.nav().includes('data-value="sync"') && a.nav().includes('保存與同步'));
    assert(/<button class="status-link" data-action="tab" data-value="sync"/.test(html));
    assert(!/離開前請(記得)?匯出。/.test(html), 'old export reminders replaced');
  });

  await test('reopening the app continues the same quiz round, question and screen on this device', async () => {
    const local = new MemoryStorage(), github = fakeGitHub();
    const a = boot({local, session: new MemoryStorage(), github});
    a.windowHandlers.get('load')();
    a.action('practice-topic', 'notes-02');
    const ids = [...a.qa.S.ids];
    assert(ids.length > 3);
    for (let i = 0; i < 3; i++) {
      a.change('', {name: 'answer', value: '1'});
      a.action('submit');
      a.action('next');
    }
    assert.equal(a.qa.S.qi, 3);
    await a.runTimers();
    assert.equal(a.qa.S.tab, 'quiz');
    // Fresh open from a bookmark: no hash in the address bar.
    const b = boot({local, session: new MemoryStorage(), github});
    assert.equal(b.qa.S.topic, 'notes-02');
    assert.deepEqual([...b.qa.S.ids], ids);
    assert.equal(b.qa.S.qi, 3, 'same question as before');
    assert.equal(Object.keys(b.qa.S.round).length, 3, 'answers of this round are shown again');
    b.windowHandlers.get('load')();
    assert.equal(b.qa.S.tab, 'quiz', 'opens on the last screen');
    assert(b.main().includes('3 / ' + ids.length + ' 本輪已答'));
  });

  await test('PBL stages, the last chapter and the interview item are remembered; a shared link still wins', async () => {
    const local = new MemoryStorage(), github = fakeGitHub();
    const a = boot({local, session: new MemoryStorage(), github});
    a.windowHandlers.get('load')();
    a.action('pbl-open', 'pbl-gca'); a.action('pbl-stage'); a.action('pbl-stage');
    a.action('learn-topic', 'notes-09');
    a.action('interview', 'notes-05-case-1');
    a.action('pbl-open', 'pbl-gca');
    await a.runTimers();
    const b = boot({local, session: new MemoryStorage(), github});
    b.windowHandlers.get('load')();
    assert.equal(b.qa.S.tab, 'pbl');
    assert(b.main().includes('pbl-stage-3') && b.main().includes('id="pbl-wrap"'), 'all three stages still open');
    assert.equal(b.qa.S.learn, 'notes-09');
    assert.equal(b.qa.S.interview, 'notes-05-case-1');
    const c = boot({local, session: new MemoryStorage(), github, hash: '#wf-chemical'});
    c.windowHandlers.get('load')();
    assert.equal(c.qa.S.tab, 'workflow', 'a link in the address bar is opened instead of the last screen');
    assert.equal(c.qa.S.workflow, 'wf-chemical');
  });

  await test('clearing this device also forgets the last screen and quiz round', async () => {
    const local = new MemoryStorage(), github = fakeGitHub();
    const a = boot({local, session: new MemoryStorage(), github});
    a.windowHandlers.get('load')();
    a.action('practice-topic', 'notes-03');
    a.change('', {name: 'answer', value: '0'}); a.action('submit');
    await a.runTimers();
    assert(local.getItem('oph-prep:workspace-v1'));
    local.setItem('oph-prep:cram-review-v1', '{"x":{"status":"known"}}');
    a.action('sync-clear');
    assert.equal(local.getItem('oph-prep:workspace-v1'), null);
    assert.equal(local.getItem('oph-prep:cram-review-v1'), null);
    assert.equal(a.qa.S.topic, 'all');
    const b = boot({local, session: new MemoryStorage(), github});
    b.windowHandlers.get('load')();
    assert.equal(Object.keys(b.qa.S.round).length, 0);
  });

  await test('a device-setup link only pre-fills the form, removes the token from the address bar and waits for confirmation', async () => {
    const github = fakeGitHub();
    github.add('me/p', 'github_pat_SETUPTOKEN1234567890');
    const local = new MemoryStorage();
    const a = boot({local, session: new MemoryStorage(), github, hash: '#sync-join=me/p/github_pat_SETUPTOKEN1234567890'});
    a.windowHandlers.get('load')();
    assert.equal(a.qa.S.tab, 'sync');
    assert.equal(a.qa.cloudConfig(), null, 'not connected until confirmed');
    assert.equal(github.calls.length, 0, 'no request before confirmation');
    assert(a.main().includes('已從設定連結帶入同步設定') && a.main().includes('me/p'));
    a.action('sync-connect'); await a.settle();
    assert(a.qa.cloudConfig(), 'connected after the learner confirms');
    assert.equal(local.getItem('oph-prep:cloud-token'), 'github_pat_SETUPTOKEN1234567890');
    assert(!a.main().includes('已從設定連結帶入'));
    const bad = boot({local: new MemoryStorage(), session: new MemoryStorage(), github, hash: '#sync-join=me/p/<script>'});
    assert.equal(bad.qa.S.syncDraft.fromLink, undefined, 'malformed links are ignored');
  });

  await test('a connected device can show a setup QR panel and copy the setup link', async () => {
    const github = fakeGitHub();
    github.add('me/p', 'github_pat_SHARETOKEN1234567890');
    const a = boot({local: new MemoryStorage(), session: new MemoryStorage(), github});
    a.action('tab', 'sync'); a.type('sync-owner', 'me'); a.type('sync-repo', 'p'); a.type('sync-token', 'github_pat_SHARETOKEN1234567890'); a.action('sync-connect'); await a.settle();
    a.action('sync-share');
    assert(a.main().includes('aria-label="連線另一台裝置"') && a.main().includes('不要截圖'));
    a.action('sync-copy-link'); await a.settle();
    assert.equal(a.clipboard.at(-1), 'https://qwwaawwqq.github.io/ophthalmology-interview-public/#sync-join=me/p/github_pat_SHARETOKEN1234567890');
    a.action('sync-share-hide');
    assert(!a.main().includes('aria-label="連線另一台裝置"'));
    a.action('sync-share');
    a.action('sync-disconnect');
    assert.equal(a.qa.S.syncShare, false, 'disconnecting hides the panel');
  });

  await test('local startup checks storage once and ordinary answers leave real writes to autosave', async () => {
    class CountedStorage extends MemoryStorage {
      constructor() { super(); this.probes = 0; this.writes = 0; this.reads = []; }
      getItem(key) { this.reads.push(key); return super.getItem(key); }
      setItem(key, value) {
        if (key === 'oph-prep:probe') this.probes++;
        else this.writes++;
        super.setItem(key, value);
      }
    }
    const local = new CountedStorage(), session = new CountedStorage(), github = fakeGitHub();
    const a = boot({local, session, github});
    await a.runTimers(t => !t.ms);
    assert.equal(local.probes, 1);
    assert(!local.map.has('oph-prep:probe'));
    const q = require('../content/textbook-depth/bcsc-s01.json').questions.at(-1);
    for (const revealed of [false, true]) {
      a.textbook.write('question', q.id, {choice: q.correctIndex, revealed});
      assert.equal(a.status(), '正在保存…');
      assert.equal(local.probes, 1);
      assert.equal(local.writes, 0);
    }
    assert.equal(session.probes, 0);
    assert(!local.reads.includes('oph-prep:cloud-token'));
    assert(!session.reads.includes('oph-prep:cloud-token'));
    await a.runTimers(t => t.ms === 400);
    assert.equal(local.writes, 1);
    assert.equal(a.qa.dirty, false);
    assert.equal(github.calls.length, 0);
    const b = boot({local, session, github});
    assert.equal(b.textbook.read('question', q.id).revealed, true);
    assert.equal(b.textbook.read('question', q.id).choice, q.correctIndex);
  });

  await test('startup access is rechecked on a real save after storage becomes unavailable', async () => {
    const local = new MemoryStorage(), github = fakeGitHub();
    const a = boot({local, session: new MemoryStorage(), github});
    const original = local.setItem;
    local.setItem = () => { throw Error('storage unavailable'); };
    a.qa.put('topic:notes-02', {done: true});
    await a.runTimers(t => t.ms === 400);
    assert(a.qa.dirty && a.qa.syncState.localError);
    assert.equal(local.getItem('oph-prep:progress-v3'), null);
    local.setItem = original;
    a.qa.put('topic:notes-03', {done: true});
    await a.runTimers(t => t.ms === 400);
    const saved = JSON.parse(local.getItem('oph-prep:progress-v3'));
    assert(saved.entries['topic:notes-02'].done && saved.entries['topic:notes-03'].done);
    assert(!a.qa.syncState.localError && !a.qa.dirty);
  });

  await test('connection checks observe another tab changing or removing its settings', async () => {
    const local = new MemoryStorage(), session = new MemoryStorage(), github = fakeGitHub();
    const a = boot({local, session, github});
    assert.equal(a.qa.cloudConfig(), null);
    local.setItem('oph-prep:cloud', JSON.stringify({owner: 'me', repo: 'p'}));
    session.setItem('oph-prep:cloud-token', 'tab-only');
    assert.equal(a.qa.cloudConfig().repo, 'p');
    local.setItem('oph-prep:cloud', '{');
    assert.equal(a.qa.cloudConfig(), null);
    local.setItem('oph-prep:cloud', JSON.stringify({owner: 'me', repo: 'next'}));
    assert.equal(a.qa.cloudConfig().repo, 'next');
    a.qa.put('topic:notes-02', {done: true});
    assert(a.qa.syncState.pending);
    local.removeItem('oph-prep:cloud');
    assert.equal(a.qa.cloudConfig(), null);
    await a.runTimers();
    assert.equal(github.calls.length, 0);
  });

  await test('a temporarily blocked startup probe still allows independent sync and workspace recovery', async () => {
    class Intermittent extends MemoryStorage {
      setItem(k, v) {
        if (k === 'oph-prep:probe' && this.failures > 0) {
          this.failures--;
          throw Error('temporarily blocked');
        }
        super.setItem(k, v);
      }
    }
    for (const failures of [1, 2]) {
      const local = new Intermittent();
      local.setItem('oph-prep:cloud', JSON.stringify({owner: 'me', repo: 'p', lastSync: 123456}));
      local.setItem('oph-prep:workspace-v1', JSON.stringify({v: 1, hash: '#tab-sync'}));
      local.failures = failures;
      const a = boot({local, session: new MemoryStorage(), github: fakeGitHub()});
      assert.equal(a.qa.syncState.lastSync, failures === 1 ? 123456 : null);
      a.windowHandlers.get('load')();
      assert.equal(a.qa.S.tab, 'sync');
      assert.equal(a.qa.cloudConfig(), null);
    }
  });

  await test('local and per-tab connections recheck the current device before sync', async () => {
    for (const remember of [false, true]) {
      const local = new MemoryStorage(), session = new MemoryStorage(), github = fakeGitHub();
      local.setItem('oph-prep:cloud', JSON.stringify({owner: 'me', repo: 'p'}));
      (remember ? local : session).setItem('oph-prep:cloud-token', 'test-only');
      const a = boot({local, session, github});
      assert.equal(a.qa.cloudConfig().repo, 'p');
      const peer = boot({local, session: new MemoryStorage(), github});
      assert.equal(!!peer.qa.cloudConfig(), remember);
      a.qa.put('topic:notes-02', {done: true});
      local.setItem('oph-prep:settings', JSON.stringify({clearGeneration: 1}));
      assert.equal(a.qa.cloudConfig(), null);
      await a.runTimers();
      assert.equal(github.calls.length, 0);
      assert.equal(local.getItem('oph-prep:progress-v3'), null);
      assert(a.status().includes('其他分頁已清除'));
    }
  });

  const failed = results.filter(r => !r.pass);
  console.log(JSON.stringify({input, results}, null, 2));
  process.exit(failed.length ? 1 : 0);
})();
