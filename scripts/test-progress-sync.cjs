#!/usr/bin/env node
// Autosave and GitHub sync checks with a simulated browser storage and a simulated GitHub contents API.
// Usage: node scripts/test-progress-sync.cjs [index.html]
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const input = process.argv[2] || path.join(__dirname, '..', 'index.html');
const html = fs.readFileSync(input, 'utf8');
const payload = html.match(/<script type="application\/json" id="course-data">([\s\S]*?)<\/script>/)[1];
const source = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
const end = /render\(\);\s*\}\)\(\);\s*$/;
assert(end.test(source), 'The test hook must match the app bootstrap.');
const hooked = source.replace(end, 'globalThis.__qa={D,S,get entries(){return entries;},get meta(){return meta;},get dirty(){return dirty;},put,syncNow,syncState,cloudConfig,progressPayload,mergeProgress,exportProgress,weeklyAdaptive,weeklyDaily,render,weeklyReport};render();})();');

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
function boot({local, session, github, hash = ''}) {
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
    addEventListener(name, fn) { handlers.set(name, fn); },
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
      addEventListener(name, fn) { windowHandlers.set(name, fn); },
      location: {hash, href: 'https://qwwaawwqq.github.io/ophthalmology-interview-public/' + hash, origin: 'https://qwwaawwqq.github.io', pathname: '/ophthalmology-interview-public/', search: '', hostname: 'qwwaawwqq.github.io'},
      history: {replaceState(_s, _t, url) { const i = String(url).indexOf('#'); context.window.location.hash = i < 0 ? '' : String(url).slice(i); }},
    },
    navigator: {userAgent: 'Mozilla/5.0 (iPhone)', clipboard: {writeText: async text => { clipboard.push(text); }}},
    fetch: github.fetch, Blob, URL: MockURL, Intl, Date, Set, Map, Object, Array, String, Number, JSON, Math, Error, SyntaxError, TypeError, Promise,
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

  const failed = results.filter(r => !r.pass);
  console.log(JSON.stringify({input, results}, null, 2));
  process.exit(failed.length ? 1 : 0);
})();
