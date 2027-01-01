#!/usr/bin/env node
// Behavior checks for the 2026-11 layout (issue #108): grouped rail, specialty switcher, 今日 home,
// interview reference column, top-bar menu and search, and the phone tab bar.
// This mock DOM is not a browser or visual QA.
// Usage: node scripts/test-layout.cjs [index.html]
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');

const root = path.join(__dirname, '..');
const input = process.argv[2] || path.join(root, 'index.html');
const html = require('./page-assets.cjs').readPage(input);
const blocks = Object.fromEntries([...html.matchAll(/<script type="application\/json" id="([^"]+)">([\s\S]*?)<\/script>/g)].map(m => [m[1], m[2]]));
require('./specialty-assets.cjs').resolveBlocks(blocks, input);
assert(blocks['course-data'], 'The app must include its course-data payload.');
const appScript = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)?.[1];
assert(appScript, 'The app must include its application script.');
const end = /render\(\);\s*\}\)\(\);\s*$/;
assert(end.test(appScript), 'The test hook must match the app bootstrap.');
const registry = html.match(/<script id="specialty-boot">([\s\S]*?)<\/script>/)?.[1];
assert(registry, 'The app must include the specialty registry.');

const DAY = 86400000;
const taipei = t => new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date(t));
const inDays = n => taipei(Date.now() + n * DAY);

const studySrsScript = html.match(/<script id="study-srs">([\s\S]*?)<\/script>/)?.[1];

function boot({search = '', hash = '', holdLoad = false, fetchImpl, withStudySrs = false, clock = Date} = {}) {
  const elements = new Map(), handlers = new Map(), windowHandlers = new Map();
  const intervals = new Map(), timeouts = new Map(), scripts = [], microtasks = [];
  let focusedKey = null;
  function element(key) {
    if (!elements.has(key)) {
      const classes = new Set(), attrs = {};
      elements.set(key, {
        id: key.startsWith('#') ? key.slice(1) : '',
        dataset: {},
        textContent: '', innerHTML: '', value: '', hidden: false, style: {setProperty() {}},
        selectionStart: 0, selectionEnd: 0,
        classList: {add: v => classes.add(v), remove: v => classes.delete(v), contains: v => classes.has(v),
          toggle(v, force) { const next = force === undefined ? !classes.has(v) : force; next ? classes.add(v) : classes.delete(v); return next; }},
        setAttribute(k, v) { attrs[k] = String(v); }, getAttribute: k => attrs[k] ?? null,
        focus() { focusedKey = key; },
        setSelectionRange(s, e) { this.selectionStart = s; this.selectionEnd = e; },
        scrollIntoView() {}, click() {}, addEventListener() {},
      });
    }
    return elements.get(key);
  }
  // A visibility change has multiple listeners (daily rollover and autosave).
  function events(handlers) {
    const listeners = new Map();
    return {
      addEventListener(type, fn) {
        handlers.set(type, fn);
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type).add(fn);
      },
      dispatchEvent(event) {
        for (const fn of listeners.get(event.type) || []) fn.call(this, event);
      }
    };
  }
  // The schedule response updates just these slots, leaving the rest of #main intact.
  Object.defineProperty(element('#main .exam-hero'), 'outerHTML', {set(value) {
    const main = element('#main');
    main.innerHTML = main.innerHTML.replace(/<section class="exam-hero"[^>]*>[\s\S]*?<\/section>/, value);
  }});
  element('#main .today-heading').insertAdjacentHTML = (where, markup) => {
    assert.equal(where, 'afterend');
    const main = element('#main');
    main.innerHTML = main.innerHTML.replace(/<\/dl><\/div>/, '$&' + markup);
  };
  element('#nav [data-value="schedule"]').insertAdjacentHTML = (where, markup) => {
    assert.equal(where, 'beforeend');
    const nav = element('#nav');
    nav.innerHTML = nav.innerHTML.replace(/(data-value="schedule"[^]*?)<\/button>/, '$1' + markup + '</button>');
  };
  const location = {hash, search, href: 'https://qwwaawwqq.github.io/ophthalmology-interview-public/' + search + hash, origin: 'https://qwwaawwqq.github.io', pathname: '/ophthalmology-interview-public/'};
  const window = {
    queueMicrotask(fn) { microtasks.push(fn); },
    setInterval(fn, delay) { intervals.set(fn, {fn, delay}); return fn; },
    clearInterval(id) { intervals.delete(id); },
    ...events(windowHandlers), scrollTo() {}, confirm: () => true, location,
    history: {replaceState(_s, _t, url) { const i = String(url).indexOf('#'); location.hash = i < 0 ? '' : String(url).slice(i); }},
  };
  const document = {
    head: {append(node) { scripts.push(node); }},
    currentScript: {src: ''}, baseURI: location.href,
    getElementById(id) {
      if (id === 'study-root' && !element('#main').innerHTML.includes('id="study-root"')) return null;
      if (id === 'weekly-daily') {
        const tag = element('#main').innerHTML.match(/<section\b[^>]*\bid="weekly-daily"[^>]*>/)?.[0];
        if (!tag) return null;
        const panel = element('#weekly-daily');
        panel.dataset = Object.fromEntries(Array.from(tag.matchAll(/data-([a-z-]+)="([^"]*)"/g),
          ([, key, value]) => [key.replace(/-([a-z])/g, (_, c) => c.toUpperCase()), value]));
        return panel;
      }
      return id in blocks ? {textContent: blocks[id]} : element('#' + id);
    },
    querySelector: element, createElement: tag => ['link', 'script', 'button'].includes(tag)
      ? {dataset: {}, remove() {}} : element('anchor'),
    ...events(handlers), hidden: false, visibilityState: 'visible', activeElement: null,
  };
  const context = {document, window, Intl, Date: clock, Set, Map, Object, Array, String, Number, JSON, Math, Error, SyntaxError, Promise, URL, URLSearchParams, Blob,
    setInterval() {}, setTimeout(fn, ms) { if (holdLoad) timeouts.set(fn, ms); return fn; }, clearTimeout(key) { timeouts.delete(key); }, console};
  if (fetchImpl) context.fetch = fetchImpl;
  vm.createContext(context);
  vm.runInContext(registry, context);
  window.OphSpecialty = context.window.OphSpecialty;
  if (withStudySrs) {
    vm.runInContext(studySrsScript, context);
    window.OphStudy = context.window.OphStudy;
  }
  const script = appScript.replace(end, 'globalThis.__qa={D,S,navs,get entries(){return entries;},render,parseRoute,normalizeLinkUrl,currentLocationHash,tabAllowed,mergeProgress,weeklyRetest,weeklyAdaptive,weeklyDaily,weeklyIndex,weeklyTopic,WEEKLY_PLAN,weeklyReport,studyTimerState,setQuizBankMode,quizQuestionLevel};render();})();');
  vm.runInContext(script, context, {timeout: 10000});
  const qa = context.__qa;
  const start = () => { while (microtasks.length) microtasks.shift()(); };
  const fireTimer = delay => {
    const tasks = [...timeouts].filter(([, ms]) => ms === delay);
    assert.equal(tasks.length, 1, 'one timer at ' + delay);
    timeouts.delete(tasks[0][0]);
    tasks[0][0]();
  };
  if (holdLoad) Object.assign(qa, {start, scripts, timeouts, fireTimer});
  else { start(); windowHandlers.get('load')?.(); }
  const action = (name, value = '') => handlers.get('click')({target: {closest: () => ({dataset: {action: name, value}, disabled: false, setAttribute() {}})}});
  return {qa, window, document, element, handlers, location, intervals, action, focused: () => focusedKey, main: () => element('#main').innerHTML, nav: () => element('#nav').innerHTML, tabbar: () => element('#tabbar').innerHTML};
}

// Balanced-tag check for controlled app templates, not an HTML rendering engine.
function wellFormed(markup) {
  const stack = [], voids = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'source', 'wbr']);
  for (const token of markup.match(/<(?:[^>"']|"[^"]*"|'[^']*')+>/g) || []) {
    if (token.startsWith('<!')) continue;
    const close = token.match(/^<\/\s*([a-z0-9]+)/i);
    if (close) { assert.equal(stack.pop(), close[1].toLowerCase(), 'Mismatched closing tag ' + close[1]); continue; }
    const open = token.match(/^<\s*([a-z0-9]+)/i)[1].toLowerCase();
    if (!voids.has(open) && !token.endsWith('/>')) stack.push(open);
  }
  assert.equal(stack.length, 0, 'Unclosed tags: ' + stack.join(','));
}
const settle = async () => { for (let i = 0; i < 16; i++) await Promise.resolve(); };

const results = [];
async function test(name, run) {
  try { await run(); results.push({name, pass: true}); } catch (error) { results.push({name, pass: false, message: error.message}); }
}

(async () => {
  await test('the shell carries the stylesheet, top-bar menu, site search and tab bar exactly once', () => {
    assert.equal((html.match(/scripts\/layout\.css\?v=/g) || []).length, 1);
    assert.equal((html.match(/data-top-search-form/g) || []).length, 2, 'form attribute plus its submit handler');
    assert.equal((html.match(/<nav class="tabbar" id="tabbar"/g) || []).length, 1);
    assert.equal((html.match(/data-app-install-open/g) || []).length, 1, 'install entry must stay unique');
    for (const action of ['link-save-current', 'import', 'export']) assert(html.includes(`data-action="${action}"`), action + ' must stay in the menu');
    assert(html.includes('class="top-actions" id="top-actions"') && html.includes('aria-controls="top-actions"'));
    execFileSync('python3', [path.join(__dirname, 'apply-layout.py'), '--check'], {encoding: 'utf8'});
  });

  await test('今日 is the default home and owns the bare URL; old routes still open', () => {
    const app = boot();
    assert.equal(app.qa.S.tab, 'today');
    assert.equal(app.element('#main').getAttribute('data-view'), 'today');
    assert.equal(app.qa.currentLocationHash(), '#tab-today');
    assert.equal(app.qa.normalizeLinkUrl('https://qwwaawwqq.github.io/ophthalmology-interview-public/'), '#tab-today');
    assert.equal(app.qa.parseRoute('#tab-notebook').tab, 'notebook');
    assert.equal(app.qa.parseRoute('#tab-today').tab, 'today');
    app.action('tab', 'notebook');
    assert.equal(app.location.hash, '#tab-notebook');
    app.action('tab', 'today');
    assert.equal(app.location.hash, '');
  });

  await test('the rail groups every tab once under 今日、閱讀、筆試、面試、我的', () => {
    const app = boot(), nav = app.nav();
    wellFormed(nav);
    const labels = [...nav.matchAll(/<p class="nav-group-label">([^<]+)<\/p>/g)].map(m => m[1]);
    assert.deepEqual(labels, ['閱讀', '筆試', '面試', '我的']);
    const order = [...nav.matchAll(/data-action="tab" data-value="([a-z]+)"/g)].map(m => m[1]);
    assert.equal(order[0], 'today');
    assert.deepEqual([...order].sort(), Array.from(app.qa.navs, n => n[0]).filter(id => app.qa.tabAllowed(id) && id !== 'learn').sort(), 'each visible tab exactly once; the chapter page has no second entry');
    assert(order.indexOf('notebook') < order.indexOf('quiz') && order.indexOf('quiz') < order.indexOf('interview') && order.indexOf('interview') < order.indexOf('schedule'));
    assert(nav.indexOf('data-value="study"') > nav.indexOf('<p class="nav-group-label">筆試</p>'), '今日複習 sits with 筆試');
  });

  await test('a late load cannot rewind a submitted quiz or a later hash change', () => {
    const app = boot({hash: '#tab-today', holdLoad: true});
    app.qa.start();
    app.action('tab', 'quiz');
    assert.equal(app.location.hash, '#tab-quiz');
    const {D, S} = app.qa;
    const q = D.questions.find(x => x.id === S.ids[S.qi]);
    app.handlers.get('change')({target: {...app.element('#answer'), name: 'answer', value: String(q.correctIndex)}});
    app.action('submit');
    const feedback = app.main();
    assert.match(feedback, /class="feedback/);
    app.window.dispatchEvent({type: 'load'});
    assert.equal(app.main(), feedback);
    assert.equal(app.qa.entries['q:' + q.id]?.correct, true);
    app.location.hash = '#tab-progress';
    app.window.dispatchEvent({type: 'hashchange'});
    assert.equal(S.tab, 'progress');
  });

  await test('SRS is ready before the very first quiz interaction even when load is delayed', () => {
    assert.equal(studySrsScript?.trim(), fs.readFileSync(path.join(root, 'scripts/study-srs.js'), 'utf8').trim());
    assert(html.indexOf('id="course-data"') < html.indexOf('<script id="study-srs">'));
    assert(html.indexOf('<script id="study-srs">') < html.indexOf('<script>(function startCourse'));
    assert.equal((html.match(/<script id="study-srs">/g) || []).length, 1);
    assert.doesNotMatch(html, /<script [^>]*src="scripts\/study-srs.js/);
    for (const when of ['before selection', 'before submit', 'after submit']) {
      const app = boot({hash: '#tab-quiz', holdLoad: true, withStudySrs: true});
      app.qa.start();
      const {D, S, entries} = app.qa;
      assert.equal(S.tab, 'quiz');
      const q = D.questions.find(x => x.id === S.ids[S.qi]);
      const load = () => app.window.dispatchEvent({type: 'load'});
      if (when === 'before selection') load();
      app.handlers.get('change')({target: {...app.element('#answer'), name: 'answer', value: String((q.correctIndex + 1) % 4)}});
      if (when === 'before submit') load();
      app.action('submit');
      if (when === 'after submit') load();
      assert.equal(entries['q:' + q.id]?.correct, false, when);
      assert.equal(entries['study:srs:shared:' + q.id]?.answerCount, 1, when);
      assert.equal(entries['study:srs:shared:' + q.id]?.plan?.rating, 'again', when);
      assert.equal(Object.keys(entries).filter(k => k.startsWith('project:reward:') && k.endsWith(':shared:' + q.id)).length, 1, when);
      assert.match(app.main(), /class="feedback/);
    }
  });

  await test('early oral reflections and self-assessment survive a tab switch before the journal loads', () => {
    const app = boot({hash: '#tab-interview', holdLoad: true});
    app.qa.start();
    assert.equal(app.window.OphProject, undefined);
    app.handlers.get('input')({target: {...app.element('#project-reflection'), value: '先說出問診重點'}});
    app.handlers.get('change')({target: {...app.element('#project-oral-reviewed'), checked: true}});
    app.window.dispatchEvent({type: 'load'});
    app.action('tab', 'quiz');
    app.action('tab', 'interview');
    assert.match(app.main(), /先說出問診重點<\/textarea>/);
    assert.match(app.main(), /id="project-oral-reviewed" checked/);
  });

  await test('a late written module fills the current chapter, PBL and workflow slots in place', () => {
    for (const hash of ['#notes-02-written', '#pbl-dr', '#wf-chemical']) {
      const app = boot({hash, holdLoad: true});
      let loaded, calls = 0;
      app.element('script[src$="/written-qa.js"]').addEventListener = (event, fn) => { if (event === 'load') loaded = fn; };
      app.qa.start();
      assert.match(app.main(), /data-written-slot=/);
      app.element('#main').innerHTML += '<div id="preserved"></div>';
      app.window.OphWritten = {hydrateSlots() { calls++; }};
      loaded();
      assert.equal(calls, 1);
      assert.match(app.main(), /id="preserved"/);
      assert.equal(app.location.hash, hash);
    }
  });

  await test('a study catalog opened before the Hard module includes its questions as soon as it loads', async () => {
    const app = boot({hash: '#tab-study', holdLoad: true, withStudySrs: true,
      fetchImpl: async () => ({ok: true, json: async () => ({books: [], questions: [], hospitals: []})})});
    let loaded;
    app.element('script[src="scripts/advanced-practice.js"]').addEventListener = (event, fn) => { if (event === 'load') loaded = fn; };
    const panel = app.element('#study-root');
    panel.isConnected = true;
    app.qa.start();
    await settle();
    assert.match(panel.innerHTML, /data-study-pool/);
    assert.doesNotMatch(panel.innerHTML, /Hard 1 /);
    app.window.OphAdvancedCatalog = {extra: async () => ({questions: [{id: 'extra-20261022-q001', difficulty: 'advanced'}]})};
    loaded();
    await settle();
    assert.match(panel.innerHTML, /Hard 1 /);
  });

  await test('a stalled reader retries the versioned script once, preserves the deep link and ignores stale errors', () => {
    const hash = '#textbook-bcsc-s01-ch002-u03';
    const app = boot({hash, holdLoad: true});
    const source = app.element('script[src^="scripts/textbook-depth.js"]');
    source.src = 'https://example.test/scripts/textbook-depth.js?v=original';
    app.qa.start();
    assert.equal(app.qa.S.tab, 'textbook');
    assert.equal(app.qa.studyTimerState().status, 'ready');
    app.qa.fireTimer(3000);
    const [first] = app.qa.scripts;
    assert.equal(first.src, source.src + '&retry=1');
    app.qa.fireTimer(5000);
    const target = app.element('#textbook-root');
    assert.match(target.innerHTML, /retry-textbook/);
    app.action('retry-textbook');
    const second = app.qa.scripts[1];
    assert.notEqual(second.src, first.src);
    first.onerror();
    assert.doesNotMatch(target.innerHTML, /retry-textbook/);
    assert.equal(app.location.hash, hash);
    app.action('tab', 'quiz');
    assert(![...app.qa.timeouts.values()].includes(5000));
    second.onerror();
    app.window.dispatchEvent({type: 'load'});
    assert.equal(app.qa.S.tab, 'quiz');
    assert.equal(app.location.hash, '#tab-quiz');
    assert.equal(app.qa.scripts.length, 2);
  });

  await test('one specialty switcher replaces the pill wall and opens, filters and closes', () => {
    const app = boot();
    let nav = app.nav();
    assert(!nav.includes('specialty-pill'));
    assert.equal((nav.match(/class="spec-item/g) || []).length, 5);
    assert(nav.includes('id="spec-panel" hidden'));
    assert(nav.includes('<span class="spec-current">眼科</span>'));
    app.action('spec-toggle');
    nav = app.nav();
    assert(nav.includes('aria-expanded="true"') && !nav.includes('id="spec-panel" hidden'));
    wellFormed(nav);
    assert.equal(app.handlers.get('input')({target: {id: 'spec-filter', value: '放射', classList: {contains: () => false}, dataset: {}}}), undefined);
    app.action('tab', 'quiz');
    assert(app.nav().includes('id="spec-panel" hidden'), 'changing view closes the switcher');
    app.location.protocol = 'file:';
    app.qa.render();
    for (const sid of ['oph','ent','rad','nm','neuro']) assert(app.nav().includes('href="?s=' + sid + '"'));
    const nm = boot({search: '?s=nm'});
    assert(nm.nav().includes('<span class="spec-current">核子醫學科</span>'));
    assert(nm.nav().includes('href="./?s=nm" aria-current="page"'));
  });

  await test('今日 renders review counts, continue cards and every chapter without the schedule', () => {
    const app = boot();
    const main = app.main();
    wellFormed(main);
    assert(main.includes('<h1>今日</h1>'));
    assert(main.includes('今日複習') && main.includes('現在到期'));
    const chapters = app.qa.D.topics.filter(t => t.chapter);
    assert.equal((main.match(/class="chapter-tile"/g) || []).length, chapters.length);
    assert(main.includes('data-action="learn-topic"') && main.includes('data-action="practice-topic"') && main.includes('data-action="interview"'));
    assert(!main.includes('undefined') && !main.includes('NaN'));
    const now = Date.now(), soon = new Date(now - 60000).toISOString(), later = new Date(now + 3 * DAY).toISOString();
    app.qa.entries['study:srs:shared:q1'] = {version: 1, at: soon, answerCount: 1, attempt: {id: 'a', at: soon, correct: false, rated: true}, plan: {step: -1, dueAt: soon, rating: 'again', reviewCount: 1, lapses: 1}};
    app.qa.entries['study:srs:shared:q2'] = {version: 1, at: soon, answerCount: 1, attempt: {id: 'b', at: soon, correct: true, rated: true}, plan: {step: 1, dueAt: later, rating: 'good', reviewCount: 1, lapses: 0}};
    app.qa.render();
    const counts = [...app.main().matchAll(/<div><span>(現在到期|今日稍後|弱項)<\/span><strong>(\d+)<\/strong><\/div>/g)].map(m => [m[1], Number(m[2])]);
    assert.deepEqual(counts, [['現在到期', 1], ['今日稍後', 0], ['弱項', 1]]);
    assert(app.main().includes('開始今日複習'));
  });

  await test('今日 review counts skip saved reviews of questions removed from the bank', () => {
    const app = boot();
    const soon = new Date(Date.now() - 60000).toISOString();
    const due = id => ({version: 1, at: soon, answerCount: 1, attempt: {id, at: soon, correct: false, rated: true}, plan: {step: -1, dueAt: soon, rating: 'again', reviewCount: 1, lapses: 1}});
    const counts = () => [...app.main().matchAll(/<div><span>(現在到期|今日稍後|弱項)<\/span><strong>(\d+)<\/strong><\/div>/g)].map(m => [m[1], Number(m[2])]);
    assert(!app.qa.D.questions.some(q => q.id === 'q9'), 'q9 was removed as a duplicate');
    app.qa.entries['study:srs:shared:q1'] = due('a');
    app.qa.entries['study:srs:shared:q9'] = due('b');
    app.qa.render();
    assert.deepEqual(counts(), [['現在到期', 1], ['今日稍後', 0], ['弱項', 1]]);
    app.qa.entries['study:srs:book:ch01-q1'] = due('c');
    app.qa.render();
    assert.deepEqual(counts(), [['現在到期', 2], ['今日稍後', 0], ['弱項', 2]], 'textbook and extra pools are still counted');
  });

  await test('今日 shows deadlines and the next exam day from the schedule file', async () => {
    const schedule = {schemaVersion: 1, timezone: 'Asia/Taipei', updatedAt: inDays(0), hospitals: [
      {id: 'a', name: '甲醫院', events: [
        {id: 'a-d', type: 'deadline', title: '線上報名截止', date: inDays(0), time: null, verifiedAt: inDays(0)},
        {id: 'a-w', type: 'written', title: '筆試', date: inDays(5), time: null, verifiedAt: inDays(0)},
        {id: 'a-i', type: 'interview', title: '面試', date: inDays(5), time: null, verifiedAt: inDays(0)}]},
      {id: 'b', name: '乙醫院', events: [
        {id: 'b-c', type: 'checkin', title: '報到', date: inDays(6), time: '14:00', verifiedAt: inDays(0), location: '第六會議室'},
        {id: 'b-w', type: 'written', title: '筆試', date: inDays(6), time: '14:10', verifiedAt: inDays(0)},
        {id: 'b-old', type: 'interview', title: '面試', date: inDays(-3), time: '09:00', verifiedAt: inDays(0)}]},
    ]};
    let calls = 0;
    const app = boot({fetchImpl: () => { calls++; return Promise.resolve({ok: true, json: () => Promise.resolve(schedule)}); }});
    assert(app.main().includes('正在讀取考試時程'));
    app.element('#main').innerHTML += '<input id="draft" value="untouched">';
    await settle();
    const main = app.main();
    assert(main.includes('value="untouched"'), 'schedule response must not recreate #main');
    wellFormed(main);
    assert.equal(calls, 1, 'the schedule is read once');
    assert(main.includes('<h2 id="exam-next">甲醫院</h2>'));
    assert(main.includes('筆試、面試時間待通知'));
    assert(main.includes('<strong>5</strong><span>天後</span>'));
    assert(main.includes('乙醫院') && main.includes('報到 14:00 · 筆試 14:10') && main.includes('6 天'));
    assert(!main.includes('09:00'), 'past events stay off the home page');
    assert(main.includes('deadline-strip') && main.includes('今天') && main.includes('線上報名截止'));
    assert(app.nav().includes('<span class="nav-badge">5 天後</span>'));
    const failed = boot({fetchImpl: () => Promise.resolve({ok: false})});
    await settle();
    assert(failed.main().includes('目前無法讀取考試時程'));
    const nm = boot({search: '?s=nm', fetchImpl: () => { throw Error('non-oph must not read the ophthalmology schedule'); }});
    assert(!nm.main().includes('exam-hero'));
    wellFormed(nm.main());
  });

  await test('each subject has one home: folded quick-review topics, one chapter entry, cases linked to 面試演練', () => {
    const app = boot(), D = app.qa.D;
    const legacy = D.topics.filter(t => !t.chapter), chapters = D.topics.filter(t => t.chapter);
    assert.equal(legacy.length, 12);
    app.action('learn-topic', 'notes-07');
    let main = app.main();
    wellFormed(main);
    const menu = [...main.matchAll(/class="topic-button[^"]*" data-action="learn-topic" data-value="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(menu, chapters.map(t => t.id), 'the chapter menu lists the 14 chapters only');
    assert(main.includes('<h1>章節教材</h1>') && main.includes('共筆 07 / 14'));
    assert(app.nav().includes('data-value="notebook" aria-current="page"'), '章節教材 stays selected while reading a chapter');
    assert(!app.nav().includes('data-value="learn"'));
    const chapter = D.topics.find(t => t.id === 'notes-07');
    assert(main.includes('class="lesson-block chapter-cases"') && main.includes('data-action="interview" data-value="notes-07-case-1"'));
    assert(!main.includes(chapter.cases[0].answer.slice(0, 40)), 'case answers live only in 面試演練');
    assert(main.includes('data-action="learn-topic" data-value="glaucoma"'), 'the folded topic is linked from its chapter');
    app.action('learn-topic', 'notes-14');
    for (const id of ['red-eye', 'vision-loss']) assert(app.main().includes(`data-action="learn-topic" data-value="${id}"`));
    app.action('learn-topic', 'red-eye');
    main = app.main();
    wellFormed(main);
    assert(main.includes('class="merged-note"') && main.includes('data-value="notes-14"'), 'old topic pages point to their chapter');
    assert(main.includes('快速重點 · 已併入共筆 14'));
    app.action('practice-topic', 'notes-07');
    const own = D.questions.filter(q => q.topicId === 'notes-07').map(q => q.id), folded = D.questions.filter(q => q.topicId === 'glaucoma').map(q => q.id);
    assert(folded.length > 0);
    assert.deepEqual(Array.from(app.qa.S.ids), [...own, ...folded], 'chapter questions first, folded ones after');
    main = app.main();
    for (const t of legacy) assert(!main.includes(`<option value="${t.id}"`), 'quiz topics list chapters only');
    app.action('tab', 'notebook');
    main = app.main();
    wellFormed(main);
    assert(main.includes('<h1>章節教材</h1>') && !main.includes('home-hero') && !main.includes('stat-tile'), 'no repeat of the 今日 card and tiles');
    app.action('tab', 'progress');
    for (const t of legacy) assert(!app.main().includes(`data-action="learn-topic" data-value="${t.id}"`), 'progress rows list chapters only');
    const nm = boot({search: '?s=nm'});
    nm.action('tab', 'learn');
    const nmMenu = [...nm.main().matchAll(/class="topic-button[^"]*" data-action="learn-topic" data-value="([^"]+)"/g)].length;
    assert.equal(nmMenu, nm.qa.D.topics.length, 'other specialties keep every topic');
  });

  await test('the interview page splits practice and references into columns', () => {
    const app = boot();
    for (const id of ['intro', app.qa.D.interview.find(i => i.clinical).id]) {
      app.action('interview', id);
      const main = app.main();
      wellFormed(main);
      assert(main.includes('class="two-col iv-layout"') && main.includes('class="card reading-card iv-practice"'));
      const aside = main.indexOf('<aside class="iv-reference"');
      assert(aside > main.indexOf('id="iv-draft"') && aside > main.indexOf('id="iv-improve"'), 'practice comes first');
      for (const part of ['class="model"', 'class="followup"']) assert(main.indexOf(part) > aside, part + ' belongs in the reference column');
      assert.equal((main.match(/id="iv-draft"/g) || []).length, 1);
    }
  });

  await test('top-bar menu, site search and the phone tab bar drive the same views', () => {
    const app = boot();
    assert(app.tabbar().includes('data-value="today" aria-current="page"'));
    assert.equal((app.tabbar().match(/class="tabbar-item/g) || []).length, 5);
    assert.equal(app.element('.shell').getAttribute('data-tab'), 'today');
    app.action('top-menu');
    assert(app.element('.topbar').classList.contains('menu-open'));
    assert.equal(app.element('.top-menu-toggle').getAttribute('aria-expanded'), 'true');
    app.action('tab', 'quiz');
    assert(!app.element('.topbar').classList.contains('menu-open'), 'switching view closes the menu');
    assert(app.tabbar().includes('data-value="quiz" aria-current="page"'));
    assert.equal(app.element('.shell').getAttribute('data-tab'), 'quiz');
    app.action('tab', 'schedule');
    assert(app.tabbar().includes('data-action="more-toggle" aria-controls="nav" aria-expanded="false" aria-current="page"'));
    app.action('more-toggle');
    assert(app.element('.rail').classList.contains('nav-open'));
    assert.equal(app.element('#nav-toggle').getAttribute('aria-expanded'), 'true');
    app.action('tab', 'interview');
    assert(!app.element('.rail').classList.contains('nav-open'));
    let prevented = false;
    app.handlers.get('submit')({preventDefault() { prevented = true; }, target: {matches: s => s === '[data-top-search-form]', querySelector: () => ({value: '  RAPD  ', blur() {}})}});
    assert(prevented);
    assert.equal(app.qa.S.tab, 'notebook');
    assert.equal(app.qa.S.search, 'RAPD');
    assert(app.main().includes('value="RAPD"'));
    app.handlers.get('submit')({preventDefault() { throw Error('other forms must submit normally'); }, target: {matches: () => false}});
  });

  await test('BCSC editorial ratings cover every volume and chapter question without admitting Hard or extra cases', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'content/textbook-manifest.json'), 'utf8'));
    const ratings = JSON.parse(fs.readFileSync(path.join(root, 'content/bcsc-difficulty.json'), 'utf8'));
    const ids = manifest.books.flatMap(b => b.sourceQuestions.map(q => q.sourceQuestionKey));
    assert.equal(ids.length, 540);
    assert.deepEqual(Object.keys(ratings).sort(), ids.sort());
    const {difficultyNote} = boot().window.OphTextbookBridge;
    const extras = JSON.parse(fs.readFileSync(path.join(root, 'content/extra-difficulty.json'), 'utf8'));
    const extraIds = [];
    const levels = {basic: '基礎', moderate: '中等', advanced: '進階'};
    for (const id of ids) {
      const label = levels[ratings[id]];
      assert(label, id);
      assert(difficultyNote(id).includes('編輯難度：' + label + '（未經作答資料校正）'), id);
      assert.equal(difficultyNote(id, 'extra'), '');
    }
    for (const file of ['advanced-practice', 'additional-practice']) {
      const data = JSON.parse(fs.readFileSync(path.join(root, 'content/textbook-depth', file + '.json'), 'utf8'));
      assert.equal(data.questions.length, file === 'advanced-practice' ? 144 : 120);
      for (const q of data.questions) {
        assert.equal(difficultyNote(q.id), '');
        extraIds.push(q.id);
        const label = levels[extras[q.id]];
        assert(label, q.id);
        assert(difficultyNote(q.id, 'extra').includes('編輯難度：' + label + '（未經作答資料校正）'), q.id);
      }
    }
    assert.deepEqual(Object.keys(extras).sort(), extraIds.sort());
  });

  await test('筆試練習 integrates BCSC S01–S13, Hard clinical reasoning, and Extra cases while keeping core mode intact', async () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'content/textbook-manifest.json'), 'utf8'));
    const bcsc01 = JSON.parse(fs.readFileSync(path.join(root, 'content/textbook-depth/bcsc-s01.json'), 'utf8'));
    const hardPack = JSON.parse(fs.readFileSync(path.join(root, 'content/textbook-depth/advanced-practice.json'), 'utf8'));
    const extraPack = JSON.parse(fs.readFileSync(path.join(root, 'content/textbook-depth/additional-practice.json'), 'utf8'));
    const fetchImpl = url => {
      const u = String(url);
      if (u.includes('exam-schedule.json')) return Promise.resolve({ok: true, json: () => Promise.resolve({schemaVersion: 1, hospitals: []})});
      if (u.includes('textbook-manifest.json')) return Promise.resolve({ok: true, json: () => Promise.resolve({...manifest, books: [manifest.books[0]]})});
      if (u.includes('bcsc-s01.json')) return Promise.resolve({ok: true, json: () => Promise.resolve(bcsc01)});
      if (u.includes('advanced-practice.json')) return Promise.resolve({ok: true, json: () => Promise.resolve(hardPack)});
      if (u.includes('additional-practice.json')) return Promise.resolve({ok: true, json: () => Promise.resolve(extraPack)});
      return Promise.resolve({ok: false});
    };
    const app = boot({fetchImpl, withStudySrs: true});
    await settle();
    // 今日 has quick-launch buttons for BCSC, Hard, and Extra
    assert(app.main().includes('data-today-quiz-banks'));
    for (const mode of ['bcsc', 'hard', 'extra']) {
      assert(app.main().includes(`data-action="quiz-bank-open" data-value="${mode}"`));
    }
    // Open #quiz in default core mode
    app.action('tab', 'quiz');
    let main = app.main();
    wellFormed(main);
    assert(main.includes('data-quiz-bank-switcher'));
    assert(main.includes('data-quiz-adv-banner'));
    for (const mode of ['core', 'bcsc', 'hard', 'extra', 'all-advanced', 'all-banks']) {
      assert(main.includes(`data-quiz-bank="${mode}"`), 'missing switcher button for ' + mode);
    }
    assert(main.includes('id="topic-filter"') && main.includes('id="mode-filter"'), 'core controls remain untouched');

    // Switch to BCSC mode
    app.action('quiz-bank', 'bcsc');
    await settle();
    main = app.main();
    wellFormed(main);
    assert(main.includes('data-quiz-adv-toolbar') && main.includes('id="quizList"'));
    assert(main.includes('id="quiz-adv-volume"') && main.includes('id="quiz-adv-status"') && main.includes('id="qShuffle"') && main.includes('id="qResetShown"'));
    const q1 = bcsc01.questions[0];
    assert(main.includes(`data-question-id="${q1.id}"`));
    assert(!main.includes('編輯難度：'), 'do not show ratings on unanswered BCSC cards');

    // Fix 7: Deterministic option permutation ensures BCSC questions do not all display correct option at letter A
    const firstCardOptions = [...main.split('</article>')[0].matchAll(/data-option-src="(\d)" data-option-pos="(\d)"/g)];
    assert.equal(firstCardOptions.length, 4);
    const allCardCorrectPositions = [...main.matchAll(/<article[^>]*data-question-id="([^"]+)"[\s\S]*?<\/article>/g)].map(m => {
      const qObj = bcsc01.questions.find(x => x.id === m[1]);
      const optMatch = [...m[0].matchAll(/data-option-src="(\d)" data-option-pos="(\d)"/g)].find(o => Number(o[1]) === qObj.correctIndex);
      return Number(optMatch?.[2] ?? 0);
    });
    assert(allCardCorrectPositions.some(pos => pos !== 0), 'deterministic option permutation distributes correct options beyond position A');

    // Fix 6: Book-level clinicalUpdates scoped via questionIds (e.g. bcsc-s01-rq009) render in #quiz
    assert(main.includes('data-quiz-adv-updates') && main.includes('與現行臨床建議的差異'), 'scoped clinicalUpdates must render on BCSC questions');

    // Fix 2 & Fix 4 (plus Round 2 empty core pool + revealed answer rejection + reset-shown retention):
    // Set S.ids = [] to simulate an empty core filter (e.g. wrong filter with 0 wrong answers), so question() is undefined and render() calls OphStudy.context(null, null)
    const origCoreIds = [...app.qa.S.ids];
    app.qa.S.ids = [];
    app.handlers.get('change')({target: {id: 'quiz-adv-status', value: 'unanswered'}});
    app.action('quiz-adv-answer', `${q1.id}|${q1.correctIndex}`);
    main = app.main();
    wellFormed(main);
    assert(main.includes(`data-question-id="${q1.id}"`), 'just-answered question remains visible under unanswered filter so feedback can be read');
    assert.equal(app.qa.entries['textbook:question:' + q1.id]?.choice, q1.correctIndex);
    assert.equal(app.qa.entries['textbook:question:' + q1.id]?.revealed, true);
    assert(app.qa.entries['study:srs:book:' + q1.id]?.attempt?.correct === true, 'OphStudy commits BCSC attempt to study:srs:book:<id>');
    assert(main.includes('data-study-rate="good"') && !/data-study-rate="good"[^>]*disabled/.test(main), 'OphStudy rating buttons stay active even when core question() is undefined');
    assert(main.includes('data-quiz-adv-rationales') && main.includes('條件反轉（何時成立）'));

    // Round 2 Fix 1: Option buttons are disabled when revealed, and attempting to change answer or answer after reveal is rejected until retry
    const q1CardHtml = main.split('</article>')[0];
    assert(q1CardHtml.includes(app.window.OphTextbookBridge.difficultyNote(q1.id)));
    assert(!q1CardHtml.includes('Hard 多步臨床推理'));
    assert(/data-action="quiz-adv-answer"[^>]*disabled/.test(q1CardHtml), 'revealed question options must be disabled');
    const wrongIdx = (q1.correctIndex + 1) % 4;
    app.action('quiz-adv-answer', `${q1.id}|${wrongIdx}`);
    assert.equal(app.qa.entries['textbook:question:' + q1.id]?.choice, q1.correctIndex, 'revealed question must reject subsequent answer changes');

    // Round 2 Fix 3: Clicking 重設本頁作答 under unanswered filter resets the retained quizAdvFeedbackId question as well
    app.action('quiz-adv-reset-shown', '');
    assert.equal(app.qa.entries['textbook:question:' + q1.id], undefined, 'quiz-adv-reset-shown must reset retained feedback question before clearing quizAdvFeedbackId');

    // Also verify clicking 直接看解析 (quiz-adv-reveal) disables options and rejects subsequent answer until 重做本題 (quiz-adv-retry)
    app.action('quiz-adv-reveal', q1.id);
    assert(!app.main().includes('編輯難度：'), 'opening explanations alone is not an answer');
    app.action('quiz-adv-answer', `${q1.id}|${q1.correctIndex}`);
    assert.equal(app.qa.entries['textbook:question:' + q1.id], undefined, 'answering after quiz-adv-reveal is rejected before retry');
    app.action('quiz-adv-retry', q1.id);
    app.action('quiz-adv-answer', `${q1.id}|${q1.correctIndex}`);
    assert.equal(app.qa.entries['textbook:question:' + q1.id]?.choice, q1.correctIndex, 'answering succeeds after quiz-adv-retry');

    app.qa.S.ids = origCoreIds;
    app.handlers.get('change')({target: {id: 'quiz-adv-status', value: 'all'}});

    // Fix 1: Search input preserves focus & selection range, and skips render during IME composition
    const searchEl = app.element('#quiz-adv-search');
    searchEl.value = 'hypertension';
    searchEl.selectionStart = 5;
    searchEl.selectionEnd = 5;
    app.handlers.get('compositionstart')?.({target: searchEl});
    app.handlers.get('input')({target: searchEl, isComposing: true});
    assert(app.main().includes(`data-question-id="${bcsc01.questions[1].id}"`), 'IME composition does not clobber DOM mid-composition');
    app.handlers.get('compositionend')?.({target: searchEl});
    assert.equal(app.focused(), '#quiz-adv-search', 'search input keeps focus after re-render');
    assert.equal(app.element('#quiz-adv-search').selectionStart, 5, 'selectionStart restored after re-render');
    searchEl.value = '';
    app.handlers.get('input')({target: searchEl});

    // Issue #185: Revealed bcsc-s01-rq005 deduplicates scopedClinicalUpdates vs question clinicalUpdates (data-quiz-adv-updates count === 1)
    const rq5 = bcsc01.questions.find(x => x.id === 'bcsc-s01-rq005');
    assert(rq5, 'bcsc-s01-rq005 fixture exists');
    app.action('quiz-adv-reveal', rq5.id);
    main = app.main();
    wellFormed(main);
    const rq5Card = [...main.matchAll(/<article[^>]*data-question-id="([^"]+)"[\s\S]*?<\/article>/g)].find(m => m[1] === rq5.id)?.[0] || '';
    assert(rq5Card, 'bcsc-s01-rq005 card rendered in BCSC quiz list');
    assert.equal((rq5Card.match(/data-quiz-adv-updates/g) || []).length, 1, 'revealed bcsc-s01-rq005 must render data-quiz-adv-updates exactly once');

    // Switch to Hard mode & verify Study SRS extra pool commit
    app.action('quiz-bank', 'hard');
    await settle();
    main = app.main();
    wellFormed(main);
    assert(main.includes('data-quiz-hard-actions') && main.includes('id="quiz-adv-domain"'));
    const hq = hardPack.questions[0];
    assert(main.includes(`data-question-id="${hq.id}"`));
    assert(!main.includes('編輯難度：'));
    app.action('quiz-adv-answer', `${hq.id}|${hq.correctIndex}`);
    main = app.main();
    wellFormed(main);
    assert.equal(app.qa.entries['textbook:extra-question:' + hq.id]?.choice, hq.correctIndex);
    assert.equal(app.qa.entries['study:srs:extra:' + hq.id]?.attempt?.correct, true, 'OphStudy commits Hard attempt to study:srs:extra:<id>');
    assert(main.includes('data-quiz-adv-reasoning') && main.includes('關鍵鑑別點'));
    const {difficultyNote} = app.window.OphTextbookBridge;
    assert.equal(difficultyNote(hq.id), '', 'a Hard question is not a BCSC concept question');
    assert.equal(main.split('編輯難度：').length, 2);
    assert(main.includes(difficultyNote(hq.id, 'extra')));

    app.action('quiz-adv-retry', hq.id);
    assert(!app.main().includes('編輯難度：'));

    // Issue #185: Revealed extra-20261022-q013 (Type A) in #quiz Hard mode does not render a duplicate .reason-step repeating reasoningSteps
    const hq13 = hardPack.questions.find(x => x.id === 'extra-20261022-q013');
    assert(hq13, 'extra-20261022-q013 exists in hardPack');
    app.action('quiz-adv-reveal', hq13.id);
    main = app.main();
    wellFormed(main);
    const hq13Card = [...main.matchAll(/<article[^>]*data-question-id="([^"]+)"[\s\S]*?<\/article>/g)].find(m => m[1] === hq13.id)?.[0] || '';
    assert(hq13Card, 'extra-20261022-q013 card rendered in Hard quiz list');
    assert(!hq13Card.includes('編輯難度：'), 'review alone does not count as an answer');
    assert(!hq13Card.includes('class="reason-step"'), 'Type-A Hard question must omit duplicate .reason-step when explanation only repeats steps + discriminator');
    assert.equal(hq13Card.split(hq13.reasoningSteps[0]).length - 1, 1, 'hq13 reasoningSteps[0] renders once in #quiz');
    assert.equal(hq13Card.split(hq13.decisiveDiscriminator).length - 1, 1, 'hq13 decisiveDiscriminator renders once in #quiz');

    // Switch to Extra 120 mode
    app.action('quiz-bank', 'extra');
    await settle();
    main = app.main();
    wellFormed(main);
    const eq = extraPack.questions[0];
    assert(main.includes(`data-question-id="${eq.id}"`));
    assert(!main.includes('編輯難度：'));
    app.action('quiz-adv-answer', eq.id + '|' + (eq.correctIndex + 1) % 4);
    assert(app.main().includes(difficultyNote(eq.id, 'extra')));
    app.action('quiz-adv-retry', eq.id);
    assert(!app.main().includes('編輯難度：'));

    // Fix 5: Returning to 今日 and clicking 繼續作答 or 換主題 restores core quiz mode without resetting S.qi
    app.qa.S.qi = 2;
    const savedIds = [...app.qa.S.ids];
    app.action('tab', 'today');
    assert(app.main().includes('data-action="today-core-quiz"'));
    app.action('today-core-quiz', 'continue');
    main = app.main();
    wellFormed(main);
    assert(main.includes('id="topic-filter"') && main.includes('id="mode-filter"'), 'today-core-quiz restores core mode');
    assert.equal(app.qa.S.qi, 2, 'today-core-quiz preserves current core question index');
    assert.deepEqual(app.qa.S.ids, savedIds);

    // A stalled volume shows the retry at once instead of waiting again for the larger source file.
    const stalledCalls = [];
    const stalled = boot({
      fetchImpl: url => {
        const u = String(url);
        if (!u.includes('bcsc-s')) return Promise.resolve({ok: true, json: () => Promise.resolve({schemaVersion: 1, hospitals: []})});
        stalledCalls.push(u);
        return Promise.reject(Object.assign(Error('late'), {name: 'TimeoutError'}));
      }
    });
    await settle();
    stalled.action('quiz-bank-open', 'bcsc');
    await settle();
    assert(stalledCalls.length && stalledCalls.every(u => u.includes('content/quiz/')));
    assert(stalled.main().includes('data-action="quiz-adv-retry-load"'));

    // Fix 3 & Round 2 Fix 4: Failed advanced bank fetch does not loop on render(), shows partial-error retry even when filtered list is empty, and recovers on quiz-adv-retry-load
    let hardCalls = 0, bcscCalls = 0, shouldFail = true;
    const errApp = boot({
      fetchImpl: url => {
        const u = String(url);
        if (u.includes('advanced-practice.json')) {
          hardCalls++;
          return shouldFail ? Promise.resolve({ok: false}) : Promise.resolve({ok: true, json: () => Promise.resolve(hardPack)});
        }
        if (u.includes('textbook-manifest.json')) {
          bcscCalls++;
          return Promise.resolve({ok: false});
        }
        if (u.includes('additional-practice.json')) {
          return Promise.resolve({ok: false});
        }
        return Promise.resolve({ok: true, json: () => Promise.resolve({schemaVersion: 1, hospitals: []})});
      }
    });
    await settle();
    errApp.action('quiz-bank-open', 'hard');
    await settle();
    assert.equal(hardCalls, 1, 'failed fetch must not automatically retry in a render loop');
    assert(errApp.main().includes('data-quiz-adv-error') && errApp.main().includes('data-action="quiz-adv-retry-load"'));
    errApp.qa.render();
    await settle();
    assert.equal(hardCalls, 1, 'subsequent renders in error state do not re-fetch until explicit retry');
    shouldFail = false;
    errApp.action('quiz-adv-retry-load', '');
    await settle();
    assert.equal(hardCalls, 2);
    assert(errApp.main().includes(`data-question-id="${hardPack.questions[0].id}"`));

    // Switch to all-advanced where Hard is ready but BCSC/Extra failed, then filter to S01 (empty filtered list) and verify partial-error retry banner still appears
    errApp.action('quiz-bank', 'all-advanced');
    await settle();
    errApp.handlers.get('change')({target: {id: 'quiz-adv-volume', value: 'bcsc-s01'}});
    assert(errApp.main().includes('data-quiz-adv-error') && errApp.main().includes('data-action="quiz-adv-retry-load"'), 'partial error retry banner must stay visible even when filtered list is empty');

    // Non-oph specialty does not show ophthalmology quiz bank switcher
    const nm = boot({search: '?s=nm'});
    nm.action('tab', 'quiz');
    assert(!nm.main().includes('data-quiz-bank-switcher'));
    assert(!nm.main().includes('id="quiz-difficulty"'));
    assert(!nm.main().includes('data-quiz-progress'));
    nm.action('tab', 'progress');
    assert(!nm.main().includes('data-quiz-progress'));

    // A BCSC concept stays in its own pool when practiced in the mixed bank.
    app.action('quiz-bank', 'all-advanced');
    await settle();
    app.action('quiz-adv-retry', q1.id);
    const mixedCard = () => app.main().split('data-question-id="' + q1.id + '"')[1].split('</article>')[0];
    assert(!mixedCard().includes('編輯難度：'));
    app.action('quiz-adv-answer', q1.id + '|' + wrongIdx);
    assert(mixedCard().includes(app.window.OphTextbookBridge.difficultyNote(q1.id)));
    assert(!mixedCard().includes('Hard 多步臨床推理'));
    assert.equal(app.qa.entries['textbook:question:' + q1.id].choice, wrongIdx);
    assert.equal(app.qa.entries['textbook:extra-question:' + q1.id], undefined);
  });

  await test('core and specialty #quiz support due/srs-weak modes, non-oph #study hides oph-only banks, and #today renders synchronous per-bank due counts', async () => {
    let netCalls = 0;
    const app = boot({
      withStudySrs: true,
      fetchImpl: url => {
        if (!String(url).includes('exam-schedule.json')) netCalls++;
        return Promise.resolve({ok: true, json: () => Promise.resolve({schemaVersion: 1, hospitals: []})});
      }
    });
    await settle();
    const pastIso = new Date(Date.now() - 60000).toISOString();
    const futureIso = new Date(Date.now() + 2 * DAY).toISOString();
    const mkEntry = (id, dueAt, rating = 'again', correct = false) => ({
      version: 1, at: pastIso, answerCount: 1,
      attempt: {id: 'tok-' + id, at: pastIso, correct, rated: true},
      plan: {step: rating === 'again' ? -1 : 0, dueAt, rating, reviewCount: 1, lapses: correct ? 0 : 1}
    });
    const qDue = app.qa.D.questions.find(q => !q.pastExam), qDueKaogu = app.qa.D.questions.find(q => q.pastExam), qWeakFuture = app.qa.D.questions[1], qGoodFuture = app.qa.D.questions[2];
    app.qa.entries['study:srs:shared:' + qDue.id] = mkEntry(qDue.id, pastIso, 'again', false);
    app.qa.entries['study:srs:shared:' + qDueKaogu.id] = mkEntry(qDueKaogu.id, pastIso, 'again', false);
    app.qa.entries['study:srs:shared:' + qWeakFuture.id] = mkEntry(qWeakFuture.id, futureIso, 'hard', true);
    app.qa.entries['study:srs:shared:' + qGoodFuture.id] = mkEntry(qGoodFuture.id, futureIso, 'good', true);
    app.qa.entries['study:srs:book:bcsc-s01-rq001'] = mkEntry('bcsc-s01-rq001', pastIso, 'again', false);
    app.qa.entries['study:srs:extra:extra-20261022-q001'] = mkEntry('extra-20261022-q001', pastIso, 'again', false);
    app.qa.entries['study:srs:extra:extra-20261020-q001'] = mkEntry('extra-20261020-q001', pastIso, 'again', false);
    app.qa.entries['study:srs:cram:cram-01'] = mkEntry('cram-01', pastIso, 'again', false);
    app.qa.entries['study:srs:atlas:atlas-s01-01-case'] = mkEntry('atlas-s01-01-case', pastIso, 'again', false);
    netCalls = 0;
    app.qa.render();
    assert.equal(netCalls, 0, '#today renders SRS per-bank due counts synchronously with 0 extra network fetches');
    const todayMain = app.main();
    wellFormed(todayMain);
    assert(todayMain.includes('data-today-srs-banks'));
    for (const part of ['共筆自編 1', '考古考點 1', 'BCSC 原書 1', 'Hard 推理 1', '陌生病例 1', '衝刺卡 1', '視覺圖譜 1']) {
      assert(todayMain.includes(part), 'missing per-bank due badge ' + part);
    }

    // Core #quiz due and srs-weak modes
    app.action('tab', 'quiz');
    assert(app.main().includes('value="due"') && app.main().includes('到期複習（SRS）'));
    assert(app.main().includes('value="srs-weak"') && app.main().includes('SRS 弱項'));
    app.handlers.get('change')({target: {id: 'mode-filter', value: 'due', classList: {contains: () => false}, dataset: {}}});
    assert.deepEqual(Array.from(app.qa.S.ids).sort(), [qDue.id, qDueKaogu.id].sort(), 'core #quiz due mode selects only due shared questions');
    app.handlers.get('change')({target: {id: 'mode-filter', value: 'srs-weak', classList: {contains: () => false}, dataset: {}}});
    assert.deepEqual(Array.from(app.qa.S.ids).sort(), [qDue.id, qDueKaogu.id, qWeakFuture.id].sort(), 'core #quiz srs-weak mode selects wrong/again/hard questions');

    // Non-oph specialty (?s=neuro) #quiz due/srs-weak + #study hides oph-only banks
    const neuro = boot({search: '?s=neuro', withStudySrs: true});
    const nq0 = neuro.qa.D.questions[0], nq1 = neuro.qa.D.questions[1];
    neuro.qa.entries['study:srs:shared:' + nq0.id] = mkEntry(nq0.id, pastIso, 'again', false);
    neuro.qa.entries['study:srs:shared:' + nq1.id] = mkEntry(nq1.id, futureIso, 'hard', true);
    neuro.action('tab', 'quiz');
    neuro.handlers.get('change')({target: {id: 'mode-filter', value: 'due', classList: {contains: () => false}, dataset: {}}});
    assert.deepEqual(Array.from(neuro.qa.S.ids), [nq0.id], 'specialty #quiz due mode works identically');
    neuro.handlers.get('change')({target: {id: 'mode-filter', value: 'srs-weak', classList: {contains: () => false}, dataset: {}}});
    assert.deepEqual(Array.from(neuro.qa.S.ids), [nq0.id, nq1.id]);

    // Seed non-shared SRS entries on ?s=neuro (e.g. from crafted progress import) and verify #today ignores them to match #study
    neuro.qa.entries['study:srs:book:bcsc-s01-rq001'] = mkEntry('b1', pastIso, 'again', false);
    neuro.qa.entries['study:srs:cram:cram-01'] = mkEntry('c1', pastIso, 'again', false);
    neuro.action('tab', 'today');
    const neuroTodayCounts = [...neuro.main().matchAll(/<div><span>(現在到期|今日稍後|弱項)<\/span><strong>(\d+)<\/strong><\/div>/g)].map(m => [m[1], Number(m[2])]);
    assert.deepEqual(neuroTodayCounts, [['現在到期', 1], ['今日稍後', 0], ['弱項', 2]], 'non-oph 今日 review counts ignore non-shared study:srs:* entries');
    assert(!neuro.main().includes('data-today-srs-banks'), 'non-oph 今日 hides oph-only bank breakdown line');

    const studyRoot = {isConnected: true, dataset: {}, innerHTML: '', addEventListener() {}};
    await neuro.window.OphStudy.mount(studyRoot);
    for (const ophOnly of ['BCSC 13 卷原書題', 'Hard｜深度臨床推理', '共筆考前衝刺卡', '視覺圖譜推演回想']) {
      assert(!studyRoot.innerHTML.includes(ophOnly), 'non-oph #study must hide ' + ophOnly);
    }
    const neuroStudyCounts = [...studyRoot.innerHTML.matchAll(/<section class="card metric"><span>(現在到期|今日稍後|弱項)<\/span><strong>(\d+)<\/strong><\/section>/g)].map(m => [m[1], Number(m[2])]);
    assert.deepEqual(neuroStudyCounts, neuroTodayCounts, 'non-oph #today and #study review counts match identically');
  });

  await test('advanced #quiz lazy-loads BCSC volumes on demand, filters due/today/srs-weak before fetching, shows 144/804 counts, and supports non-clobbering multi-card ratings', async () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'content/textbook-manifest.json'), 'utf8'));
    const allVolumes = Object.fromEntries(manifest.books.map(b => [b.bookId, JSON.parse(fs.readFileSync(path.join(root, b.file), 'utf8'))]));
    const hardPack = JSON.parse(fs.readFileSync(path.join(root, 'content/textbook-depth/advanced-practice.json'), 'utf8'));
    const extraPack = JSON.parse(fs.readFileSync(path.join(root, 'content/textbook-depth/additional-practice.json'), 'utf8'));
    const fetchedVols = [];
    const fetchImpl = url => {
      const u = String(url);
      if (u.includes('exam-schedule.json')) return Promise.resolve({ok: true, json: () => Promise.resolve({schemaVersion: 1, hospitals: []})});
      if (u.includes('textbook-manifest.json')) return Promise.resolve({ok: true, json: () => Promise.resolve(manifest)});
      const vmMatch = u.match(/(bcsc-s\d{2})\.json/);
      if (vmMatch && allVolumes[vmMatch[1]]) {
        fetchedVols.push(vmMatch[1]);
        return Promise.resolve({ok: true, json: () => Promise.resolve(allVolumes[vmMatch[1]])});
      }
      if (u.includes('advanced-practice.json')) return Promise.resolve({ok: true, json: () => Promise.resolve(hardPack)});
      if (u.includes('additional-practice.json')) return Promise.resolve({ok: true, json: () => Promise.resolve(extraPack)});
      return Promise.resolve({ok: false});
    };
    const app = boot({fetchImpl, withStudySrs: true});
    await settle();
    fetchedVols.length = 0;
    app.action('tab', 'quiz');
    assert(app.main().includes('（144 題）') && app.main().includes('（804 題）'), 'switcher shows accurate 144 Hard and 804 All-Advanced counts');

    // Open BCSC mode: page 0 (25 items) fits entirely inside bcsc-s01 (35 questions), so ONLY bcsc-s01.json is fetched!
    app.action('quiz-bank', 'bcsc');
    await settle();
    assert.deepEqual(fetchedVols, ['bcsc-s01'], 'opening BCSC page 1 fetches ONLY bcsc-s01.json instead of all 13 volumes');

    // Selecting bcsc-s07 fetches ONLY bcsc-s07.json
    app.handlers.get('change')({target: {id: 'quiz-adv-volume', value: 'bcsc-s07'}});
    await settle();
    assert.deepEqual(fetchedVols, ['bcsc-s01', 'bcsc-s07']);

    // Filter by due across all volumes: stubs filter via entries['study:srs:book:*'] BEFORE fetching, so ONLY bcsc-s11.json is fetched!
    const s11Q = allVolumes['bcsc-s11'].questions[0];
    const pastIso = new Date(Date.now() - 60000).toISOString();
    app.qa.entries['study:srs:book:' + s11Q.id] = {
      version: 1, at: pastIso, answerCount: 1,
      attempt: {id: 'tok-s11', at: pastIso, correct: false, rated: true},
      plan: {step: -1, dueAt: pastIso, rating: 'again', reviewCount: 1, lapses: 1}
    };
    app.handlers.get('change')({target: {id: 'quiz-adv-volume', value: 'all'}});
    app.handlers.get('change')({target: {id: 'quiz-adv-status', value: 'due'}});
    await settle();
    assert.deepEqual(fetchedVols, ['bcsc-s01', 'bcsc-s07', 'bcsc-s11'], 'due filter fetches ONLY the volume containing due questions');
    assert(app.main().includes(`data-question-id="${s11Q.id}"`));
    for (const statusOpt of ['due', 'today', 'srs-weak']) {
      assert(app.main().includes(`<option value="${statusOpt}"`), 'missing #quiz-adv-status option ' + statusOpt);
    }

    // Multi-card non-clobbering familiarity rating
    app.handlers.get('change')({target: {id: 'quiz-adv-status', value: 'all'}});
    app.handlers.get('change')({target: {id: 'quiz-adv-volume', value: 'bcsc-s01'}});
    await settle();
    const [qA, qB, qC] = allVolumes['bcsc-s01'].questions;
    app.action('quiz-adv-answer', `${qA.id}|${qA.correctIndex}`);
    app.action('quiz-adv-answer', `${qB.id}|${qB.correctIndex}`);
    const main = app.main();
    wellFormed(main);
    const cardHtml = id => main.match(new RegExp(`<article[^>]*data-question-id="${id}"[\\s\\S]*?<\\/article>`))?.[0] || '';
    const cardA = cardHtml(qA.id), cardB = cardHtml(qB.id);
    assert(cardA && !/data-study-rate="good"[^>]*disabled/.test(cardA), 'first answered card keeps active rating buttons after answering second card');
    assert(cardB && !/data-study-rate="good"[^>]*disabled/.test(cardB), 'second answered card also has active rating buttons');
    const tokA = app.qa.entries['study:srs:book:' + qA.id].attempt.id;
    const tokB = app.qa.entries['study:srs:book:' + qB.id].attempt.id;
    assert.equal(app.window.OphStudy.grade('book', qA.id, tokA, 'good'), true);
    assert.equal(app.window.OphStudy.grade('book', qB.id, tokB, 'easy'), true);
    assert.equal(app.qa.entries['study:srs:book:' + qA.id].plan.rating, 'good');
    assert.equal(app.qa.entries['study:srs:book:' + qB.id].plan.rating, 'easy');

    // Leaving #quiz clears pending cardTokens so returning does not leave stale gradable tokens
    app.action('quiz-adv-answer', `${qC.id}|${qC.correctIndex}`);
    const tokC = app.qa.entries['study:srs:book:' + qC.id].attempt.id;
    app.action('tab', 'today');
    app.action('tab', 'quiz');
    assert.equal(app.window.OphStudy.grade('book', qC.id, tokC, 'good'), false, 'leaving #quiz clears unrated cardTokens');
    assert(/data-study-rate="good"[^>]*disabled/.test(app.main().match(new RegExp(`<article[^>]*data-question-id="${qC.id}"[\\s\\S]*?<\\/article>`))?.[0] || ''));
  });

  await test('only the map tab activates its ordered scripts and styles, retrying just missing assets', async () => {
    const assets = html.match(/<template id="knowledge-map-assets">([\s\S]*?)<\/template>/)?.[1];
    assert(assets);
    const files = [...assets.matchAll(/<(link|script) [^>]*(?:href|src)="([^"]+)"/g)].map(([, tag, url]) => ({
      tagName: tag.toUpperCase(), getAttribute: () => url
    }));
    assert.equal(files.length, 5);
    assert.equal((html.match(/(?:href|src)="scripts\/knowledge-(?:map|graph)[^"]*"/g) || []).length, 5);
    const app = boot(), requests = [], template = app.element('#knowledge-map-assets');
    template.content = {querySelectorAll: () => files};
    template.before = el => requests.push(el);
    let retry;
    app.element('#main').prepend = el => { retry = el; };
    app.action('tab', 'quiz');
    assert.equal(requests.length, 0);
    app.action('tab', 'map');
    assert.deepEqual(requests.map(r => r.src || r.href), files.map(f => f.getAttribute()));
    assert(requests.filter(r => r.src).every(r => r.async === false));
    for (const [i, req] of requests.entries()) {
      if (i === 2) req.onerror();
      else req.onload();
    }
    await settle();
    assert(retry);
    retry.onclick();
    assert.equal(requests.length, 6);
    assert.equal(requests[5].src, 'scripts/knowledge-map-motion.js');
    requests[5].onload();
    await settle();
    app.action('tab', 'today');
    app.action('tab', 'map');
    assert.equal(requests.length, 6);
  });

  const readData = name => JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));
  const quizResponse = name => ({ok: true, json: async () => readData(name)});
  const quizPath = url => String(url).split('?')[0];
  const quizCards = app => [...app.main().matchAll(/data-question-id="([^"]+)"/g)].map(m => m[1]);

  const quizChange = (app, id, value) => {
    const target = app.element('#' + id);
    target.value = value;
    app.handlers.get('change')({target});
  };
  const coreRatings = readData('content/core-difficulty.json'), bookRatings = readData('content/bcsc-difficulty.json');
  const difficulty = {...coreRatings, ...bookRatings, ...readData('content/extra-difficulty.json')};
  const hardCases = readData('content/textbook-depth/advanced-practice.json').questions;
  const extraCases = readData('content/textbook-depth/additional-practice.json').questions;
  const checkDifficulty = (app, level, count) => {
    const selects = [...app.main().matchAll(/<select[^>]*id="quiz-difficulty"[^>]*>([\s\S]*?)<\/select>/g)];
    assert.equal(selects.length, 1);
    const options = [...selects[0][1].matchAll(/<option[^>]*value="([^"]+)"[^>]*>/g)];
    assert.deepEqual(options.map(m => m[1]), ['all', 'basic', 'moderate', 'advanced']);
    assert.equal(options.find(m => m[0].includes('selected'))?.[1] || options[0][1], level);
    assert.equal(app.main().match(/data-quiz-count="(\d+)"/)?.[1], String(count));
  };

  // Recount the source IDs independently of the current practice list and its loaded pages.
  const progressIds = {
    'all-banks': Object.keys(difficulty), core: Object.keys(coreRatings), bcsc: Object.keys(bookRatings),
    hard: hardCases.map(q => q.id), extra: extraCases.map(q => q.id)
  };
  function checkProgress(app, bank = 'all-banks', answers = {}) {
    const panels = [...app.main().matchAll(/<details[^>]*data-quiz-progress[^>]*>([\s\S]*?)<\/details>/g)];
    assert.equal(panels.length, 1);
    const panel = panels[0][1];
    assert.match(panel, /<summary[^>]*>[\s\S]*?難度進度/);
    const select = panel.match(/<select[^>]*id="quiz-progress-bank"[^>]*>([\s\S]*?)<\/select>/)?.[1];
    const options = [...select.matchAll(/<option[^>]*value="([^"]+)"[^>]*>/g)];
    assert.deepEqual(options.map(m => m[1]), Object.keys(progressIds));
    assert.equal(options.find(m => m[0].includes('selected'))?.[1] || options[0][1], bank);
    const rows = [...panel.matchAll(/<tr[^>]*data-progress-level="([^"]+)"[^>]*>([\s\S]*?)<\/tr>/g)];
    assert.deepEqual(rows.map(m => m[1]), ['basic', 'moderate', 'advanced']);
    for (const [, level, row] of rows) {
      const ids = progressIds[bank].filter(id => difficulty[id] === level);
      const done = ids.filter(id => Object.hasOwn(answers, id));
      const correct = done.filter(id => answers[id]).length;
      const percent = done.length ? Math.round(100 * correct / done.length) + '%' : '—';
      const cells = [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g)].map(m => m[1].replace(/<[^>]*>|\s/g, ''));
      assert.deepEqual(cells, [done.length + '/' + ids.length, String(correct), percent], bank + '/' + level);
    }
  }

  await test('26-week plan covers each bank and BCSC volume before the two mock weeks', () => {
    const app = boot();
    const plan = Array.from(app.qa.WEEKLY_PLAN);
    assert.equal(plan.length, 26);
    const study = plan.slice(0, 24);
    const sum = (list, key) => list.reduce((n, w) => n + w[key], 0);
    const banks = ['core', 'bcsc', 'hard', 'extra'];
    for (const bank of banks) assert.equal(sum(study, bank), progressIds[bank].length, bank);
    for (let n = 1; n <= 13; n++) {
      const prefix = 'bcsc-s' + String(n).padStart(2, '0') + '-';
      assert.equal(sum(study.filter(w => w.book === n), 'bcsc'), progressIds.bcsc.filter(id => id.startsWith(prefix)).length);
    }
    for (const [i, week] of plan.entries()) {
      assert.equal(week.total, banks.reduce((n, key) => n + week[key], 0) + week.mock);
      assert.equal(week.mock, i < 24 ? 0 : 50);
      assert(i < 24 ? [55, 56].includes(week.total) : week.total === 50);
      for (const key of ['topic', 'domain', 'goal', 'deliver', 'oral', 'simulation', 'recall']) assert(week[key]?.trim(), key);
    }
    app.action('tab', 'quiz');
    assert.match(app.main(), /data-action="weekly-open"/);
    app.action('weekly-open');
    assert.equal(app.qa.S.tab, 'progress');
    const shown = n => {
      const open = app.main().match(/<[^>]+id="weekly-plan"[^>]*>/)?.[0];
      assert(open?.includes('data-week="' + n + '"'), 'weekly plan week ' + n);
      assert(app.main().includes(plan[n - 1].topic));
    };
    shown(1);
    app.action('weekly-next');
    shown(2);
    app.action('weekly-prev');
    shown(1);
    quizChange(app, 'weekly-select', '26');
    shown(26);
    app.action('weekly-current');
    shown(1);
    const other = boot({search: '?s=ent'});
    other.action('tab', 'progress');
    assert(!other.main().includes('id="weekly-plan"'));
    other.action('tab', 'quiz');
    assert(!other.main().includes('data-action="weekly-open"'));
  });

  const studyBanks = ['core', 'bcsc', 'hard', 'extra'];
  const questionBank = new Map(studyBanks.flatMap(b => progressIds[b].map(id => [id, b])));
  const adaptiveApp = () => boot({fetchImpl: async url => quizResponse(quizPath(url)), withStudySrs: true});

  // Put historical first and latest choices on specific local calendar days.
  // This fixture bypasses the ranking algorithm. The drill tests below use real answer actions.
  function profile(app, start = -8) {
    const {entries, weeklyReport, weeklyIndex} = app.qa;
    const today = weeklyReport().today;
    const day = n => new Date(Date.parse(today) + n * DAY).toISOString().slice(0, 10);
    const stamp = n => new Date(day(n) + 'T12:00:00').toISOString();
    entries['weekly:plan'] = {start: day(start), hours: 10, manual: true, at: stamp(start)};
    return (id, offset, right, latest = right, legacy = false) => {
      const answer = weeklyIndex().get(id).correctIndex, wrong = (answer + 1) % 4;
      const choice = right ? answer : wrong, lastChoice = latest ? answer : wrong;
      const at = stamp(offset);
      entries['weekly:question:' + id] = {days: [day(offset)], choice, lastChoice, firstAt: at, at, legacy};
      const bank = questionBank.get(id);
      const prefix = bank === 'core' ? 'q:' : bank === 'bcsc' ? 'textbook:question:' : 'textbook:extra-question:';
      entries[prefix + id] = {choice: lastChoice, at, ...(bank === 'core' ? {correct: latest} : {revealed: true})};
    };
  }

  await test('daily sessions follow actual weekdays and preserve the weekly study budget and task totals', () => {
    const {entries, weeklyDaily, weeklyReport} = adaptiveApp().qa;
    // Local calendar dates, including a leap day, a DST change and a year boundary.
    const blocks = [[[5, 6]], [[0, 6]], [[0, 6]], [[1, 9]], [[1, 9]], [[2, 9]], [[3, 6], [4, 9]]];
    for (const [start, hours] of [['2028-01-03', 10], ['2028-02-26', 8], ['2028-03-08', 6], ['2028-11-02', 3], ['2028-12-29', 12]]) {
      entries['weekly:plan'] = {start, hours, manual: true, at: start + 'T12:00:00.000Z'};
      const plan = weeklyDaily({...weeklyReport(), today: start, current: 1});
      assert.equal(plan.days.length, 7);
      assert.equal(plan.today.date, start);
      assert.equal(plan.days.reduce((n, d) => n + d.minutes, 0), 60 * hours);
      const totals = [0, 0, 0, 0, 0, 0];
      for (const [i, d] of plan.days.entries()) {
        const date = new Date(Date.parse(start) + i * DAY);
        assert.equal(d.date, date.toISOString().slice(0, 10));
        assert.equal(d.weekday, date.getUTCDay());
        assert.deepEqual(Array.from(d.blocks, b => [b.task, b.minutes]), blocks[d.weekday].map(([task, n]) => [task, n * hours]));
        assert.equal(d.minutes, d.blocks.reduce((n, b) => n + b.minutes, 0));
        for (const b of d.blocks) totals[b.task] += b.minutes;
      }
      assert.deepEqual(totals, [12, 18, 9, 6, 9, 6].map(n => n * hours));
    }
  });


  // Drive actual interval callbacks and browser listeners with a local calendar clock.
  // Time advances only when the test explicitly studies or jumps the clock.
  function timerPlan(start = '2028-01-03T12:00:00', search = '') {
    let ms = Date.parse(start);
    class Clock extends Date {
      constructor(...args) { super(...(args.length ? args : [ms])); }
      static now() { return ms; }
    }
    const app = boot({clock: Clock, search, fetchImpl: async url => quizResponse(quizPath(url)), withStudySrs: true});
    const {document, window, qa} = app;
    // Only an actual inserted header clock can receive a live tick.
    const lookup = document.getElementById;
    let mini = null;
    document.getElementById = id => id === 'study-timer-mini' ? mini : lookup(id);
    app.element('.top-menu').insertAdjacentHTML = (where, markup) => {
      assert.equal(where, 'beforebegin');
      assert.match(markup, /id="study-timer-mini"/);
      mini = {dataset: {}, querySelector: selector => app.element('mini ' + selector), remove() { mini = null; }};
    };
    const state = () => qa.studyTimerState();
    function tick(seconds = 1) {
      ms += seconds * 1000;
      app.intervals.forEach(({fn, delay}) => { if (delay === 1000) fn(); });
    }
    function visible(on) {
      document.visibilityState = on ? 'visible' : 'hidden';
      document.hidden = !on;
      document.dispatchEvent({type: 'visibilitychange'});
    }
    return {app, state, tick, visible, study(n) { for (let i = 0; i < n; i++) tick(); },
      activity(type) { document.dispatchEvent({type}); },
      windowEvent(type) { window.dispatchEvent({type}); },
      control(action) { app.action('weekly-timer', action); }};
  }

  await test('only study views start automatic timing, with a persistent user pause and no inferred answers', async () => {
    const {app, state, tick, control, activity} = timerPlan();
    assert.match(app.main(), /id="study-timer"/);
    tick(5);
    assert.deepEqual([state().status, state().todaySeconds, state().goalSeconds], ['ready', 0, 36000]);
    assert(!app.qa.entries['weekly:plan'], 'reading the home screen cannot enroll the learner');
    app.action('tab', 'progress');
    assert.match(app.main(), /data-action="weekly-timer" data-value="start"/);
    control('start');
    tick(7);
    assert.equal(state().weekSeconds, 7);
    assert.equal(app.qa.entries['weekly:plan'].start, '2028-01-03');
    control('pause');
    app.action('tab', 'quiz');
    activity('keydown');
    tick(3);
    assert.deepEqual([state().status, state().todaySeconds], ['paused', 7]);
    control('resume');
    tick(2);
    assert.equal(state().todaySeconds, 9);
    app.action('tab', 'progress');
    assert.equal(state().status, 'running', 'manually timed work can continue on the study plan');
    app.action('weekly-daily', '2028-01-03');
    await settle();
    const cards = quizCards(app);
    assert.equal(cards.length, 4);
    const mini = app.document.getElementById('study-timer-mini');
    assert(mini);
    tick(3);
    assert.deepEqual([state().status, state().todaySeconds], ['running', 12]);
    assert.equal(mini.dataset.today, '12');
    assert.equal(mini.querySelector('[data-clock=elapsed]').textContent, '0:00:12');
    assert.equal(mini.querySelector('[data-action=weekly-timer]').dataset.value, 'pause');
    assert.deepEqual(quizCards(app), cards);
    assert.equal(app.qa.weeklyReport().total.first, 0);
    assert.equal(app.qa.weeklyDaily().today.done, 0);
    const other = timerPlan(undefined, '?s=neuro');
    other.app.action('tab', 'quiz');
    other.tick(10);
    assert.doesNotMatch(other.app.main(), /id="study-timer/);
    assert.equal(other.app.document.getElementById('study-timer-mini'), null);
    assert(!Object.keys(other.app.qa.entries).some(k => k.startsWith('weekly:time:')));
  });

  await test('study controls switch the live label and balance each day, week and plan column by activity', async () => {
    const {app, tick, state, control} = timerPlan();
    const {D, S, weeklyIndex} = app.qa;
    const totals = {quiz: 0, mistakes: 0, textbook: 0, learn: 0, practice: 0, app: 0};
    const labels = {quiz: '答題', mistakes: '錯題複習', textbook: 'BCSC 章節', learn: '其他教材', practice: '面試與演練'};
    function spend(key, seconds) {
      assert.equal(state().activity, key);
      tick(seconds);
      totals[key] += seconds;
      const mini = app.document.getElementById('study-timer-mini');
      assert.equal(mini.dataset.activity, key);
      assert.equal(mini.querySelector('[data-clock=label]').textContent, labels[key]);
      assert.equal(state().todaySeconds, Object.values(totals).reduce((n, t) => n + t, 0));
    }
    app.action('tab', 'quiz');
    spend('quiz', 3);
    const core = D.questions.find(q => q.id === S.ids[S.qi]);
    app.handlers.get('change')({target: {...app.element('#answer'), name: 'answer', value: String((core.correctIndex + 1) % 4)}});
    app.action('submit');
    spend('mistakes', 2);
    app.action('retry');
    spend('mistakes', 1);
    for (const mode of ['wrong', 'due', 'uncertain', 'srs-weak']) {
      quizChange(app, 'mode-filter', mode);
      spend('mistakes', 1);
    }
    quizChange(app, 'mode-filter', 'all');
    spend('quiz', 1);
    for (const bank of ['bcsc', 'hard', 'extra', 'all-banks']) {
      app.action('quiz-bank', bank);
      await settle();
      spend('quiz', 2);
      // The mixed view also contains disabled cards answered earlier in this run.
      const [first, second] = quizCards(app).filter(id => !app.qa.entries['weekly:question:' + id]);
      assert(second);
      const wrong = (weeklyIndex().get(first).correctIndex + 1) % 4;
      app.action('quiz-adv-answer', first + '|' + wrong);
      spend('mistakes', 3);
      app.window.dispatchEvent({type: 'focusin', target: {closest: () => ({dataset: {questionId: second}})}});
      spend('quiz', 4);
      for (const filter of ['wrong', 'today', 'srs-weak', 'due']) {
        quizChange(app, 'quiz-adv-status', filter);
        spend('mistakes', 1);
      }
      quizChange(app, 'quiz-adv-status', 'all');
      spend('quiz', 2);
    }
    app.action('tab', 'progress');
    app.action('weekly-review', core.id);
    spend('mistakes', 2);
    app.action('tab', 'study');
    spend('mistakes', 3);
    app.action('tab', 'notebook');
    spend('learn', 4);
    app.action('tab', 'interview');
    spend('practice', 5);
    app.action('tab', 'textbook');
    spend('textbook', 6);
    const mounted = new Set();
    app.element('#textbook-root').querySelector = selector => mounted.has(selector);
    mounted.add('.tb-question-toolbar');
    app.qa.render();
    spend('quiz', 7);
    mounted.add('.tb-options .wrong');
    app.qa.render();
    spend('mistakes', 8);
    mounted.clear();
    app.qa.render();
    spend('textbook', 9);
    control('pause');
    app.action('tab', 'quiz');
    tick(8);
    app.action('tab', 'progress');
    const panel = app.element('#study-history');
    panel.open = true;
    app.document.dispatchEvent({type: 'toggle', target: panel});
    const rows = app.element('#history-rows').innerHTML;
    for (const [key, n] of Object.entries(totals))
      assert(rows.includes('data-activity="' + key + '" data-day="' + n + '" data-week="' + n + '" data-plan="' + n + '"'));
    const total = Object.values(totals).reduce((n, t) => n + t, 0);
    assert(rows.includes('class="history-category" data-day="' + total + '" data-week="' + total +
      '" data-plan="' + total + '"><th scope="row">App 計時'));
    assert.equal(state().status, 'paused');
    assert.equal(state().weekSeconds, total);
  });

  await test('a card answered on screen records firstSeconds once; retries, writebacks and restored rounds record none', async () => {
    const {app, tick} = timerPlan();
    const {weeklyIndex} = app.qa, ledger = id => app.qa.entries['weekly:question:' + id];
    app.action('tab', 'quiz');
    app.action('quiz-bank', 'bcsc');
    await settle();
    const [first, second] = quizCards(app).filter(id => !ledger(id));
    assert(second);
    tick(17);
    const right = weeklyIndex().get(first).correctIndex, wrong = (right + 1) % 4;
    app.action('quiz-adv-answer', first + '|' + wrong);
    assert.equal(ledger(first).firstSeconds, 17, 'seconds from first display to first submission');
    assert.doesNotMatch(app.main(), /firstSeconds|17 ?秒/, 'the value is never shown');
    tick(30);
    app.action('quiz-adv-retry', first);
    app.action('quiz-adv-answer', first + '|' + right);
    assert.equal(ledger(first).lastChoice, right);
    assert.equal(ledger(first).firstSeconds, 17, 'a retry never rewrites it');
    // A writeback (timed session, reader journal) has no known display time even for a card on screen.
    app.window.OphTextbookBridge.write('question', second, {choice: 0, revealed: true});
    assert(ledger(second) && !('firstSeconds' in ledger(second)));
    // A daily round that already has answers from today is a restored round.
    app.action('quiz-bank', 'all-banks');
    await settle();
    const restored = new Set([first, ...quizCards(app).filter(id => !ledger(id)).slice(0, 2)]);
    const third = [...restored].find(id => !ledger(id));
    app.qa.setQuizBankMode('all-banks', 1, {week: 1, adaptive: true, daily: ledger(first).days[0], ids: restored, reviewIds: new Set(), submitted: new Set()});
    await settle();
    assert(quizCards(app).includes(third));
    tick(9);
    app.action('quiz-adv-answer', third + '|0');
    assert(ledger(third) && !('firstSeconds' in ledger(third)));
  });

  await test('a core question answered one at a time records firstSeconds only in a round started on this page', async () => {
    const {app, tick} = timerPlan();
    const {D, S} = app.qa, ledger = id => app.qa.entries['weekly:question:' + id];
    function answer(offset = 0) {
      const q = D.questions.find(x => x.id === S.ids[S.qi]);
      app.handlers.get('change')({target: {...app.element('#answer'), name: 'answer', value: String((q.correctIndex + offset) % q.options.length)}});
      app.action('submit');
      return q.id;
    }
    // The round the page opens with may have been on screen before it was loaded.
    app.action('tab', 'quiz');
    tick(11);
    const opened = answer();
    app.action('next');
    tick(6);
    const continued = answer();
    // Nor does coming back through the bank switch make that round a new one.
    app.action('next');
    const shown = S.ids[S.qi];
    app.action('quiz-bank', 'bcsc');
    await settle();
    app.action('quiz-bank', 'core');
    tick(5);
    assert.equal(answer(), shown);
    const unknown = [opened, continued, shown];
    for (const id of unknown) assert(ledger(id) && !('firstSeconds' in ledger(id)));
    quizChange(app, 'mode-filter', 'new');
    tick(23);
    const first = answer(1);
    assert(!unknown.includes(first));
    assert.equal(ledger(first).firstSeconds, 23, 'seconds from first display to first submission');
    assert.doesNotMatch(app.main(), /firstSeconds|23 ?秒/, 'the value is never shown');
    app.action('retry');
    tick(4);
    assert.equal(answer(), first);
    assert.equal(ledger(first).firstSeconds, 23, 'a retry never rewrites it');
    // Leaving the question or the page keeps its first display; a question never opened has none.
    app.action('next');
    const later = S.ids[S.qi];
    tick(5);
    app.action('next');
    const unopened = S.ids[S.qi + 1];
    tick(7);
    app.action('tab', 'progress');
    tick(3);
    app.action('tab', 'quiz');
    app.action('prev');
    tick(8);
    assert.equal(answer(), later);
    assert.equal(ledger(later).firstSeconds, 23);
    assert(!ledger(unopened));
    // Another bank in between does not restart the round; a new round counts from its own first display.
    app.action('practice-one', unopened);
    tick(40);
    app.action('practice-one', unopened);
    tick(2);
    app.action('quiz-bank', 'bcsc');
    await settle();
    tick(3);
    app.action('quiz-bank', 'core');
    tick(4);
    assert.equal(answer(), unopened);
    assert.equal(ledger(unopened).firstSeconds, 9);
  });

  await test('weekly reports compare first attempts without changing practice, previewing answers or starting the clock', () => {
    const {app, state} = timerPlan('2028-01-12T12:00:00');
    const record = profile(app, -9);
    record(progressIds.core[0], -8, true);
    record(progressIds.core[1], -6, false, true);
    record(progressIds.core[2], -1, false);
    record(progressIds.bcsc[0], -1, true);
    record(progressIds.hard[0], -1, false, false, true);
    const {entries} = app.qa;
    entries['weekly:manual:report-demo1'] = {date: '2028-01-10', minutes: 35, kind: 'review', at: '2028-01-12T03:00:00.000Z'};
    const before = JSON.stringify(entries);
    app.action('tab', 'progress');
    const el = id => app.element('#report-' + id), panel = app.element('#weekly-report');
    assert.match(app.main(), /<details id="weekly-report"/);
    assert.doesNotMatch(app.main(), /id="report-chart"/);
    panel.open = true;
    app.document.dispatchEvent({type: 'toggle', target: panel});
    const data = el('overview').dataset;
    assert.deepEqual([data.week, data.first, data.correct, data.weak, data.done, data.total], ['2', '2', '1', '1', '3', '2100']);
    assert.equal(data.source, 'estimate');
    assert.equal((el('content').innerHTML.match(/data-report-week=/g) || []).length, 26);
    for (const id of ['content', 'time-body', 'bank-body', 'topics']) wellFormed(el(id).innerHTML);
    assert.match(el('time-body').innerHTML, /data-report-kind="mistakes" data-planned="\d+" data-actual="2100"/);
    assert.match(el('time-body').innerHTML, /data-report-kind="total" data-planned="36000" data-actual="2100" data-delta="-33900"/);
    quizChange(app, 'report-bank-select', 'core');
    assert.match(el('readout').innerHTML, />0%<.*−50 個百分點/);
    quizChange(app, 'report-bank-select', 'extra');
    assert.match(el('readout').innerHTML, /尚無首答/);
    assert.doesNotMatch(el('readout').innerHTML, /0%/);
    app.action('weekly-report-week', '1');
    assert.deepEqual([data.status, data.week, data.first, data.correct, data.weak], ['past', '1', '2', '1', '0']);
    assert.equal(el('w1').getAttribute('aria-pressed'), 'true');
    quizChange(app, 'report-week-select', '26');
    assert.equal(data.source, 'preview');
    assert.doesNotMatch(el('time-body').innerHTML, /data-actual/);
    app.action('weekly-report-current');
    assert.equal(data.week, '2');
    assert.match(app.main(), /id="weekly-plan"[^>]*data-week="2"/);
    assert.equal(state().status, 'ready');
    assert.equal(JSON.stringify(entries), before);
    const other = timerPlan(undefined, '?s=neuro');
    other.app.action('tab', 'progress');
    assert.doesNotMatch(other.app.main(), /id="weekly-report"/);
  });

  await test('an open weekly report follows the first saved allocation, timer ticks, earlier cross-tab baselines and clearing', () => {
    const {app, control, tick} = timerPlan();
    app.action('tab', 'progress');
    const el = id => app.element('#report-' + id), panel = app.element('#weekly-report');
    panel.open = true;
    app.document.dispatchEvent({type: 'toggle', target: panel});
    const data = el('overview').dataset;
    assert.equal(data.source, 'estimate');
    control('start');
    tick(1);
    assert.equal(data.source, 'saved');
    assert.equal(data.total, '1');
    const {entries} = app.qa;
    const key = Object.keys(entries).find(k => k.startsWith('weekly:baseline:'));
    const record = entries[key];
    const seconds = {quiz: 18000, mistakes: 0, textbook: 6000, learn: 6000, practice: 6000};
    entries[key] = {...record, seconds};
    tick(2);
    assert.match(el('time-body').innerHTML, /data-report-kind="quiz" data-planned="18000"/);
    assert.match(el('time-body').innerHTML, /data-report-kind="other" data-planned="0" data-actual="3" data-delta="3"/);
    app.window.dispatchEvent({type: 'storage', key: null});
    assert.equal(el('content').innerHTML, '');
    assert.equal(el('content').report, undefined);
  });

  await test('an unfinished blind retest masks topic details even in reports for earlier weeks', () => {
    const {app} = timerPlan('2028-06-19T12:00:00');
    const record = profile(app, -168);
    record(progressIds.bcsc[0], -1, false);
    app.action('tab', 'progress');
    const panel = app.element('#weekly-report');
    panel.open = true;
    app.document.dispatchEvent({type: 'toggle', target: panel});
    quizChange(app, 'report-week-select', '24');
    const view = app.element('#report-overview').dataset;
    assert.deepEqual([view.blind, view.weak, view.first], ['true', '1', '1']);
    assert.match(app.element('#report-topics').innerHTML, /指定再測/);
    assert.doesNotMatch(app.element('#report-topics').innerHTML, /<li>|bcsc-s01|S01 /);
    app.action('weekly-prev');
    assert.match(app.main(), /完成指定再測後，再查看弱項主題與錯題清單/);
  });

  function openNextWeek(app) {
    app.action('tab', 'progress');
    const panel = app.element('#weekly-report');
    panel.open = true;
    app.document.dispatchEvent({type: 'toggle', target: panel});
    const data = app.element('#report-next').dataset;
    const body = () => app.element('#report-next-body').innerHTML;
    const slots = () => [...body().matchAll(/data-next-kind="(\w+)" data-base="(\d+)" data-planned="(\d+)" data-delta="(-?\d+)"/g)]
      .map(([, kind, base, planned, delta]) => ({kind, base: Number(base), planned: Number(planned), delta: Number(delta)}));
    return {data, body, slots};
  }

  await test('the next seven days show a conserved forecast independent of chart filters and apply it on rollover', () => {
    const {app, tick, state} = timerPlan('2028-01-16T23:59:50');
    const record = profile(app, -13);
    const {entries} = app.qa;
    for (const bank of ['core', 'bcsc', 'hard', 'extra']) {
      for (const [i, id] of progressIds[bank].slice(0, 20).entries()) {
        record(id, i < 10 ? -10 : -2, bank !== 'bcsc' || i < 10 || i >= 18);
      }
    }
    entries['weekly:manual:next-week-demo'] = {date: '2028-01-12', kind: 'bcsc', minutes: 480, at: '2028-01-12T04:00:00.000Z'};
    const before = JSON.stringify(entries);
    const {data, body, slots} = openNextWeek(app);
    const readout = body(), plan = slots();
    wellFormed(readout);
    assert.deepEqual([data.from, data.week, data.source, data.trend, data.weak, data.bank, data.byTime],
      ['2', '3', 'forecast', 'down', '8', 'bcsc', 'true']);
    assert.deepEqual(plan.map(o => o.kind), ['quiz', 'mistakes', 'textbook', 'learn', 'practice']);
    assert.equal(plan.reduce((n, o) => n + o.planned, 0), 36000);
    assert.equal(plan.reduce((n, o) => n + o.base, 0), 36000);
    assert(plan.every(o => o.planned - o.base === o.delta));
    assert(plan.some(o => o.delta > 0));
    assert.match(readout, /data-review="[1-9]/);
    quizChange(app, 'report-bank-select', 'extra');
    assert.equal(body(), readout);
    app.action('weekly-report-week', '1');
    assert.equal(data.source, 'estimate');
    assert.doesNotMatch(body(), /data-delta|report-next-practice|data-next-bank/);
    app.action('weekly-report-week', '7');
    assert.equal(data.source, 'future');
    assert.equal(slots().length, 0);
    app.action('weekly-report-current');
    assert.equal(body(), readout);
    assert.equal(state().status, 'ready');
    assert.equal(JSON.stringify(entries), before);
    tick(15);
    app.action('tab', 'progress');
    const daily = app.qa.weeklyDaily();
    assert.equal(daily.week, 3);
    for (const o of plan) assert.equal(daily.days.reduce((s, d) => s + d.focus[o.kind], 0), o.planned);
    assert(progressIds.bcsc.slice(10, 18).includes(daily.ids[0]));
    assert.match(app.main(), /id="daily-adjustment" data-from="2" data-bank="bcsc"/);
    app.action('weekly-report-origin', '2');
    assert.equal(data.from, '2');
    assert.equal(app.qa.weeklyDaily().week, 3);
  });

  await test('the next plan shows the correct sample gate and settles the clock at its minute boundary', () => {
    const {app, control, tick, study} = timerPlan('2028-01-12T12:00:00');
    const record = profile(app, -9);
    for (const [i, id] of progressIds.hard.slice(0, 20).entries()) record(id, i < 10 ? -8 : -1, true);
    const {entries} = app.qa;
    const {data, body, slots} = openNextWeek(app);
    assert(slots().every(o => o.delta === 0));
    assert.match(body(), /10 \/ 10 · 持平/);
    entries['weekly:manual:next-week-time'] = {date: '2028-01-11', kind: 'review', minutes: 59, at: '2028-01-11T04:00:00.000Z'};
    control('start');
    tick(1);
    const key = app.element('#report-content').report.nextKey;
    study(58); // Send real one-second ticks, avoiding the suspension guard.
    assert.equal(data.limited, 'false');
    assert.equal(app.element('#report-content').report.nextKey, key);
    tick();
    assert.notEqual(app.element('#report-content').report.nextKey, key);
    assert.equal(data.limited, 'true');
    assert.equal(data.byTime, 'false'); // Unclassified timer seconds count toward attendance only.
    app.window.dispatchEvent({type: 'storage', key: null});
    assert.equal(app.element('#report-content').innerHTML, '');
  });

  await test('next-week disclosure never identifies blind retest topics or proposes a week after 26', () => {
    for (const week of [24, 25, 26]) {
      const {app} = timerPlan('2028-06-19T12:00:00');
      const record = profile(app, -(week - 1) * 7 - 2);
      record(progressIds.bcsc[0], -1, false);
      const {data, body} = openNextWeek(app);
      assert.equal(data.from, String(week));
      assert.equal(data.bank, '');
      assert.doesNotMatch(body(), /data-next-bank|S01 |bcsc-s01|第 27 週/);
      if (week === 26) {
        assert.equal(data.source, 'final');
        assert.equal(data.week, '');
        assert.equal(app.element('#report-next-body').textContent.includes('結束'), true);
      } else {
        assert.equal(data.blind, 'true');
        assert.match(body(), /data-mock="50"/);
        assert.match(body(), /保留指定再測/);
      }
    }
  });

  function openImpact(app) {
    app.action('tab', 'progress');
    const panel = app.element('#weekly-impact');
    panel.open = true;
    app.document.dispatchEvent({type: 'toggle', target: panel});
    return app.element('#impact-overview').dataset;
  }

  await test('impact week, chart and bank controls are independent, read-only and scrubbed on remote clearing', () => {
    const {app, state} = timerPlan('2028-01-10T12:00:00');
    const record = profile(app, -7);
    for (const [i, id] of progressIds.hard.slice(0, 20).entries()) record(id, i < 10 ? -5 : 0, i < 10);
    const before = JSON.stringify(app.qa.entries);
    app.action('tab', 'progress');
    assert.match(app.main(), /id="weekly-impact"/);
    assert.doesNotMatch(app.main(), /id="impact-overview"/);
    const data = openImpact(app);
    const readout = app.element('#impact-content');
    assert.deepEqual([data.week, data.evidence, data.first, data.correct, data.delta], ['2', 'unrecorded', '10', '0', '-100']);
    assert.equal(data.targeted, '');
    assert.equal(app.element('#impact-summary').dataset.applied, '0');
    assert.match(app.element('#impact-score').innerHTML, /第 2 週 0%/);
    assert.equal((readout.innerHTML.match(/data-impact-week=/g) || []).length, 26);
    wellFormed(readout.innerHTML);
    quizChange(app, 'impact-bank-select', 'core');
    assert.equal(data.first, '0');
    assert.equal(data.delta, '');
    app.action('weekly-impact-week', '1');
    assert.equal(data.evidence, 'initial');
    quizChange(app, 'impact-week-select', '14');
    assert.equal(data.evidence, 'future');
    assert.equal(app.element('#impact-w14').getAttribute('aria-pressed'), 'true');
    assert.equal(app.element('#impact-weak').innerHTML, '');
    app.action('weekly-impact-current');
    assert.equal(data.week, '2');
    assert.equal(data.bank, 'core');
    assert.equal(state().status, 'ready');
    assert.equal(JSON.stringify(app.qa.entries), before);
    assert.equal(app.qa.weeklyDaily().week, 2);
    app.window.dispatchEvent({type: 'storage', key: null});
    assert.equal(readout.innerHTML, '');
    assert.equal(readout.impact, undefined);
    const other = timerPlan(undefined, '?s=neuro');
    other.app.action('tab', 'progress');
    assert.doesNotMatch(other.app.main(), /id="weekly-impact"/);
  });

  await test('impact separates confirmed retry outcomes, missing results and new first attempts, even after another retry', () => {
    const {app, control, tick} = timerPlan('2028-01-10T12:00:00');
    const record = profile(app, -7);
    const {entries, weeklyIndex} = app.qa;
    const ids = progressIds.bcsc;
    for (let i = 0; i < 10; i++) record(ids[i], -5, i >= 4);
    const data = openImpact(app);
    assert.equal(data.evidence, 'unrecorded');
    control('start');
    tick(1);
    assert.equal(data.evidence, 'applied');
    assert.equal(data.targeted, '4');
    const cached = app.element('#impact-content').impact;
    tick(5);
    assert.equal(app.element('#impact-content').impact, cached);
    control('pause');
    for (let i = 10; i < 20; i++) record(ids[i], 0, true);
    const retry = '2028-01-10T04:00:05.000Z';
    for (let i = 0; i < 3; i++) {
      const row = entries['weekly:question:' + ids[i]];
      row.days.push('2028-01-10');
      row.at = retry;
      row.lastChoice = i === 0 ? weeklyIndex().get(ids[i]).correctIndex : row.choice;
      if (i < 2) row.follow = [['2028-01-10', '2028-01-10', retry, row.lastChoice]];
    }
    app.element('#weekly-impact').open = false;
    app.document.dispatchEvent({type: 'toggle', target: app.element('#weekly-impact')});
    openImpact(app);
    assert.deepEqual([data.beforeFirst, data.beforeCorrect, data.first, data.correct], ['10', '6', '10', '10']);
    assert.deepEqual([data.targeted, data.retested, data.corrected, data.stillWrong, data.untested, data.unknown],
      ['4', '2', '1', '1', '1', '1']);
    assert.match(app.element('#impact-weak').innerHTML, /重答結果可確認 2 \/ 4/);
    assert.match(app.element('#impact-topics').innerHTML, /新題首答/);
    for (const id of ['detail', 'score', 'weak', 'topics']) wellFormed(app.element('#impact-' + id).innerHTML);
    const totals = app.element('#impact-summary').dataset;
    assert.equal(totals.applied, '0');
    tick(7 * 86400);
    const firstMiss = entries['weekly:question:' + ids[0]];
    firstMiss.days.push('2028-01-17');
    firstMiss.at = '2028-01-17T02:00:00.000Z';
    firstMiss.lastChoice = firstMiss.choice;
    app.action('weekly-impact-week', '2');
    assert.deepEqual([data.status, data.direction, data.corrected, totals.applied, totals.up], ['past', 'up', '1', '1', '1']);
    quizChange(app, 'impact-bank-select', 'extra');
    assert.deepEqual([data.first, data.targeted, totals.insufficient], ['0', '0', '1']);
  });

  await test('timed blind retest browsing changes no answers, exposes no old results and keeps the final week in range', async () => {
    const {app, tick} = timerPlan('2028-06-27T12:00:00');
    const record = profile(app, -176);
    for (const id of progressIds.bcsc.slice(0, 8)) record(id, -2, false);
    const data = openImpact(app);
    assert.deepEqual([data.week, data.blind], ['26', 'true']);
    app.action('weekly-impact-week', '25');
    assert.doesNotMatch(app.element('#impact-topics').innerHTML, /bcsc-|S01 |data-impact-topic/);
    app.action('weekly-impact-current');
    assert.equal(data.week, '26');
    const answers = () => Object.fromEntries(Object.entries(app.qa.entries)
      .filter(([k]) => k.startsWith('weekly:question:') || k.startsWith('textbook:question:')));
    const before = JSON.stringify(answers());
    app.action('weekly-practice', 'all-banks');
    await settle();
    tick(2);
    assert.equal(app.qa.studyTimerState().todaySeconds, 2);
    assert.equal(JSON.stringify(answers()), before);
    assert.doesNotMatch(app.main(), /作答解析|option-status|quiz-adv-concept|quiz-adv-reveal|quiz-adv-open-source/);
  });

  function refinementProfile(up, size = 10) {
    const {app, tick, control} = timerPlan('2028-03-06T12:00:00');
    const {entries, weeklyIndex} = app.qa;
    const record = profile(app, 0), scores = size < 5 ? [0, 1, 2, 0] : up ? [4, 6, 8, 6] : [7, 5, 3, 5];
    app.action('tab', 'progress');
    const field = name => app.element('#study-manual-' + name);
    for (let i = 0; i < scores.length; i++) {
      if (i) tick(604800);
      const day = app.qa.weeklyReport().today;
      field('date').value = day;
      field('kind').value = 'bcsc';
      field('minutes').value = '600';
      app.document.dispatchEvent({type: 'submit', target: field('form'), preventDefault() {}});
      assert.equal(field('status').dataset.error, 'false');
      const base = entries['weekly:baseline:2028-03-06:10:' + (i + 1)];
      assert(base && (i === 0 || base.impact.applied));
      if (i) {
        const at = new Date(day + 'T12:00:00').toISOString();
        for (const id of progressIds.bcsc.slice((i - 1) * size + scores[i - 1], i * size)) {
          const entry = entries['weekly:question:' + id];
          entry.days.push(day);
          entry.at = at;
          entry.lastChoice = up ? weeklyIndex().get(id).correctIndex : entry.choice;
          entry.follow = [[day, day, at, entry.lastChoice]];
        }
      }
      for (let j = 0; j < size; j++) record(progressIds.bcsc[i * size + j], i * 7, j < scores[i]);
    }
    return {app, tick, control};
  }

  await test('confirmed changes inform the preview, rollover and saved report without counting the open week', () => {
    for (const up of [true, false]) {
      const {app, tick, control} = refinementProfile(up);
      const before = JSON.stringify(app.qa.entries);
      const {data, body, slots} = openNextWeek(app);
      const prior = body(), planned = slots();
      wellFormed(prior);
      assert.equal(data.week, '5');
      assert.match(prior, /data-through="3" data-reason="applied"/);
      assert.match(prior, /data-refine-action="bank" data-bank="bcsc"/);
      assert.match(prior, up ? /data-effect="reinforce"/ : /data-effect="revise"/);
      assert.match(prior, up ? /訂正 \/ 可確認重答　10 \/ 10/ : /訂正 \/ 可確認重答　0 \/ 8/);
      assert.match(prior, /data-weeks="2,3"/);
      assert.doesNotMatch(prior, /data-weeks="[^"]*4/);
      assert.match(prior, /單庫首答/);
      assert.match(prior, /週目標不變/);
      const shifts = [...prior.matchAll(/data-refine-kind="\w+" data-seconds="(-?\d+)"/g)].map(m => Number(m[1]));
      assert(shifts.length >= 2 && shifts.every(d => d && Math.abs(d) <= 720));
      assert.equal(shifts.reduce((a, b) => a + b, 0), 0);
      quizChange(app, 'report-bank-select', 'hard');
      assert.equal(body(), prior);
      assert.equal(JSON.stringify(app.qa.entries), before);
      tick(604800);
      app.action('tab', 'progress');
      assert.match(app.main(), /class="refine-brief".*第 2、3 週/);
      const daily = app.qa.weeklyDaily();
      for (const row of planned) assert.equal(daily.days.reduce((n, d) => n + d.focus[row.kind], 0), row.planned);
      control('start');
      tick(2);
      control('pause');
      app.action('weekly-report-week', '4');
      assert.equal(data.source, 'saved');
      assert.match(body(), /data-weeks="2,3"/);
      openImpact(app);
      assert.match(app.element('#impact-detail').innerHTML, /class="refine-brief".*第 2、3 週/);
    }
  });

  await test('recorded changes with too few first attempts retain the ordinary weekly schedule', () => {
    const {app} = refinementProfile(true, 3);
    const {body, slots} = openNextWeek(app);
    const original = slots();
    assert.match(body(), /data-reason="insufficient"/);
    assert.match(body(), /樣本/);
    assert.doesNotMatch(body(), /data-refine-action|data-refine-kind/);
    // Remove the original observations, keeping the current week's ordinary
    // adjustment inputs. An ineligible history has exactly zero effect.
    for (const k of ['2', '3']) delete app.qa.entries['weekly:baseline:2028-03-06:10:' + k];
    app.action('weekly-report-current');
    assert.match(body(), /data-reason="unrecorded"/);
    assert.deepEqual(slots(), original);
  });

  await test('previous scores alone cannot substitute for a saved adjustment', () => {
    const {app} = timerPlan('2028-03-29T12:00:00');
    const record = profile(app, -23);
    for (const [i, id] of progressIds.bcsc.slice(0, 40).entries()) {
      record(id, -23 + Math.floor(i / 10) * 7, i % 10 < 3 + Math.floor(i / 10));
    }
    const {body} = openNextWeek(app);
    assert.match(body(), /data-reason="unrecorded"/);
    assert.doesNotMatch(body(), /data-refine-action|data-refine-kind/);
    app.action('weekly-report-week', '2');
    assert.doesNotMatch(body(), /report-refine/);
  });


  await test('the history chart compares seconds by day, week and plan without changing the practice week or answers', () => {
    const {app, state, tick} = timerPlan('2028-01-12T12:00:00');
    const {entries} = app.qa;
    const at = '2028-01-12T03:59:00.000Z';
    entries['weekly:plan'] = {start: '2028-01-03', hours: 10, manual: true, at};
    entries['weekly:manual:history-demo1'] = {date: '2028-01-03', minutes: 660, kind: 'bcsc', at};
    entries['weekly:manual:history-demo2'] = {date: '2028-01-10', minutes: 30, kind: 'review', at};
    entries['weekly:manual:history-demo3'] = {date: '2028-01-12', minutes: 45, kind: 'course', at};
    entries['weekly:manual:history-demo4'] = {date: '2028-01-01', minutes: 10, kind: 'other', at};
    const before = JSON.stringify(entries);
    app.action('tab', 'progress');
    const node = id => app.element('#' + id), panel = node('study-history');
    assert.match(app.main(), /id="study-history"/);
    const toggle = open => {
      panel.open = open;
      app.document.dispatchEvent({type: 'toggle', target: panel});
    };
    toggle(true);
    const overview = node('history-overview').dataset, week = node('history-week').dataset;
    const rows = () => node('history-rows').innerHTML;
    wellFormed(node('history-content').innerHTML);
    wellFormed(rows());
    assert.equal((node('history-content').innerHTML.match(/data-history-week=/g) || []).length, 26);
    assert.deepEqual([...rows().matchAll(/data-activity="([^"]+)"/g)].map(m => m[1]),
      ['quiz', 'mistakes', 'textbook', 'learn', 'practice', 'app', 'bcsc', 'reading', 'course', 'review', 'other']);
    assert.match(rows(), /class="history-category" data-day="2700" data-week="4500" data-plan="44100"><th scope="row">手動補登/);
    assert.deepEqual([overview.current, overview.total, overview.met, overview.credited, overview.outside],
      ['2', '44100', '1', '40500', '600']);
    assert.equal(node('history-goal-total').value, 40500);
    assert.equal(node('history-goal-total').max, 26 * 36000);
    assert.equal(node('history-w1').dataset.met, 'true');
    assert.deepEqual([week.week, week.date, week.total, week.left], ['2', '2028-01-12', '4500', '31500']);
    assert.match(rows(), /data-activity="course" data-day="2700" data-week="2700" data-plan="2700"/);
    app.action('weekly-history-day', '2028-01-10');
    assert.match(rows(), /data-activity="review" data-day="1800" data-week="1800" data-plan="1800"/);
    app.action('weekly-history-week', '1');
    assert.equal(week.over, '3600');
    assert.match(rows(), /data-activity="bcsc" data-day="39600" data-week="39600" data-plan="39600"/);
    quizChange(app, 'history-week-select', '26');
    assert.equal(week.week, '26');
    assert.match(node('history-period').innerHTML, /尚未開始/);
    assert.equal(node('history-w26').dataset.future, 'true');
    assert.equal(node('history-w26').getAttribute('aria-pressed'), 'true');
    app.action('weekly-history-week', '27');
    app.action('weekly-history-day', '2028-01-12');
    assert.equal(week.week, '26');
    assert.notEqual(week.date, '2028-01-12');
    app.action('weekly-history-current');
    tick(5);
    assert.equal(week.week, '2');
    assert.equal(state().status, 'ready');
    assert.equal(node('weekly-daily').dataset.rendered || app.document.getElementById('weekly-daily').dataset.date, '2028-01-12');
    assert.match(app.main(), /id="weekly-plan"[^>]*data-week="2"/);
    assert.equal(JSON.stringify(entries), before);
    toggle(false);
    assert.equal(node('history-content').innerHTML, '');
    assert.equal(panel.dataset.date, '');
    const other = timerPlan(undefined, '?s=neuro');
    other.app.action('tab', 'progress');
    assert.doesNotMatch(other.app.main(), /id="study-history"/);
  });

  await test('live history retains the chosen date and scrubs the chart on remote device clearing', () => {
    const {app, control, tick} = timerPlan();
    app.action('tab', 'progress');
    const panel = app.element('#study-history');
    panel.open = true;
    app.document.dispatchEvent({type: 'toggle', target: panel});
    assert.match(app.element('#history-message').textContent, /尚無學習紀錄/);
    control('start');
    tick(9);
    assert.equal(app.element('#history-overview').dataset.total, '9');
    assert.match(app.element('#history-rows').innerHTML, /data-activity="app" data-day="9" data-week="9" data-plan="9"/);
    app.action('weekly-history-week', '2');
    app.action('weekly-history-day', '2028-01-13');
    tick(6);
    assert.equal(app.element('#history-week').dataset.date, '2028-01-13');
    assert.match(app.element('#history-rows').innerHTML, /data-activity="app" data-day="0" data-week="0" data-plan="15"/);
    app.window.dispatchEvent({type: 'storage', key: null});
    assert.equal(app.element('#history-content').innerHTML, '');
    assert.equal(panel.dataset.which, '');
    assert.equal(panel.dataset.date, '');
  });

  await test('manual log form adds, edits and withdraws off-app minutes without pausing or crediting answers', () => {
    const {app, state, control, tick} = timerPlan();
    const field = name => app.element('#study-manual-' + name);
    const form = field('form');
    const submit = (minutes, date = '2028-01-03', kind = 'bcsc') => {
      field('date').value = date;
      field('kind').value = kind;
      field('minutes').value = String(minutes);
      let prevented = false;
      app.document.dispatchEvent({type: 'submit', target: form, preventDefault() { prevented = true; }});
      assert(prevented);
      return field('status').dataset.error;
    };
    const choose = action => {
      const match = app.main().match(/data-action="weekly-manual-edit" data-value="([^"]+)" data-at="([^"]+)"/);
      assert(match);
      const dataset = {action: 'weekly-manual-' + action, value: match[1], at: match[2]};
      app.handlers.get('click')({target: {closest: () => ({dataset})}});
    };
    assert.match(app.main(), /id="study-manual-form"/);
    assert.match(app.main(), /<option value="bcsc" selected>BCSC 閱讀/);
    app.action('tab', 'progress');
    app.element('#study-manual').open = true;
    for (const minutes of [0, -1, 1.5, 1441]) assert.equal(submit(minutes), 'true');
    assert.equal(submit(20, '2028-01-04'), 'true');
    assert(field('status').textContent);
    app.document.dispatchEvent({type: 'input', target: {id: 'study-manual-date', form}});
    assert.equal(field('status').textContent, '');
    assert.equal(state().weekSeconds, 0);
    assert(!app.qa.entries['weekly:plan']);
    assert.equal(submit(45), 'false');
    assert.match(app.main(), /本週已補 45 分/);
    assert.match(app.main(), /計時器待機/);
    assert.equal(field('minutes').value, '');
    assert.equal(state().status, 'ready');
    assert.equal(state().dayLeftSeconds, 900);
    control('start');
    tick(10);
    choose('edit');
    assert.equal(field('minutes').value, 45);
    assert.equal(submit(90, undefined, 'course'), 'false');
    assert.match(app.main(), /課程 90 分鐘/);
    assert.equal(state().weekSeconds, 5410);
    assert.equal(state().weekManualSeconds, 5400);
    assert.equal(state().dayLeftSeconds, 0);
    assert.equal(app.qa.weeklyDaily().days.reduce((n, d) => n + d.remainingSeconds, 0), 30590);
    assert.equal(state().status, 'running');
    choose('edit');
    app.action('weekly-manual-cancel');
    assert(!form.dataset.id);
    app.window.confirm = () => false;
    choose('remove');
    assert.equal(state().weekSeconds, 5410);
    app.window.confirm = () => true;
    choose('remove');
    tick(1);
    assert.equal(state().weekManualSeconds, 0);
    assert.equal(state().todaySeconds, 11);
    assert.doesNotMatch(app.main(), /data-action="weekly-manual-edit"/);
    assert.equal(app.qa.weeklyReport().total.first, 0);
    assert.equal(app.qa.weeklyDaily().today.done, 0);
    assert.doesNotMatch(timerPlan(undefined, '?s=neuro').app.main(), /id="study-manual"/);
  });


  await test('clearing this device in either tab scrubs both the manual editor and the last saved notice', () => {
    for (const otherTab of [true, false]) {
      const {app, state} = timerPlan();
      const field = name => app.element('#study-manual-' + name);
      app.element('#study-manual').open = true;
      field('date').value = '2028-01-02';
      field('kind').value = 'course';
      field('minutes').value = '38';
      app.document.dispatchEvent({type: 'submit', target: field('form'), preventDefault() {}});
      assert.match(field('status').textContent, /38 分鐘/);
      assert.equal(state().weekSeconds, 2280);
      const [, value, at] = app.main().match(/data-action="weekly-manual-edit" data-value="([^"]+)" data-at="([^"]+)"/);
      const dataset = {action: 'weekly-manual-edit', value, at};
      app.handlers.get('click')({target: {closest: () => ({dataset})}});
      assert.equal(field('form').dataset.id, value);
      assert.equal(field('minutes').value, 38);
      field('status').textContent = '38 分鐘';
      field('log').innerHTML = '課程';
      field('minutes').defaultValue = '38';
      field('date').defaultValue = '2028-01-02';
      field('kind').options = [{value: 'course', defaultSelected: true}];
      if (otherTab) app.window.dispatchEvent({type: 'storage', key: null});
      else app.action('sync-clear');
      assert.equal(state().weekSeconds, 0);
      assert.equal(field('form').dataset.id, '');
      assert.equal(field('form').dataset.at, '');
      assert.equal(field('date').value, '2028-01-03');
      assert.equal(field('date').defaultValue, '2028-01-03');
      assert.equal(field('minutes').value, '');
      assert.equal(field('minutes').defaultValue, '');
      assert.equal(field('kind').value, 'bcsc');
      assert.equal(field('kind').options[0].defaultSelected, false);
      assert.equal(field('status').textContent, '');
      assert.equal(field('log').innerHTML, '');
      assert(field('cancel').hidden);
    }
  });

  await test('the daily activity table and seven-day plan partition the remaining time and only launch useful actions', async () => {
    const {app, tick, state} = timerPlan();
    const {weeklyDaily, entries, S} = app.qa;
    const kinds = ['quiz', 'mistakes', 'textbook', 'learn', 'practice'];
    app.action('tab', 'progress');
    function check() {
      const t = state(), daily = weeklyDaily();
      const html = app.main();
      const rows = [...html.matchAll(/data-focus-kind="(\w+)" data-seconds="(\d+)" data-spent="(\d+)"/g)];
      assert.deepEqual(rows.map(r => r[1]), kinds);
      assert.equal(rows.reduce((n, r) => n + Number(r[2]), 0), t.dayLeftSeconds);
      assert.equal(rows.reduce((n, r) => n + Number(r[3]), daily.focus.spent.other), t.weekSeconds);
      const days = [...html.matchAll(/<li data-daily-date="([\d-]+)"[^>]*>([\s\S]*?)<\/li>/g)];
      assert.equal(days.length, 7);
      let left = 0;
      for (const [i, day] of days.entries()) {
        const d = daily.days[i];
        assert.equal(day[1], d.date);
        const parts = [...day[2].matchAll(/data-day-kind="(\w+)" data-seconds="(\d+)"/g)];
        assert.deepEqual(parts.map(p => p[1]), d.date < t.date ? [] : kinds);
        const seconds = parts.reduce((n, p) => n + Number(p[2]), 0);
        assert.equal(seconds, d.remainingSeconds);
        if (d.date === t.date) assert.deepEqual(parts.map(p => p[2]), rows.map(r => r[2]));
        left += seconds;
      }
      assert.equal(left, t.leftSeconds);
      return Object.fromEntries(rows.map(r => [r[1], Number(r[2])]));
    }
    const cold = check();
    assert(cold.textbook > 0 && cold.quiz >= 180 * weeklyDaily().today.left);
    assert.doesNotMatch(app.main(), /id="weekly-focus-mistakes"/);
    assert.deepEqual(Object.keys(entries), []);
    app.action('weekly-next');
    assert.doesNotMatch(app.main(), /id="weekly-focus"|data-day-kind=/);
    app.action('weekly-current');
    app.action('weekly-focus', 'textbook|2028-01-03');
    assert.equal(S.tab, 'textbook');
    assert.equal(app.location.hash, '#textbook-bcsc-s02');
    tick(12);
    app.action('tab', 'progress');
    assert.equal(state().todaySeconds, 12);
    assert(check().textbook < cold.textbook);
    assert.equal(weeklyDaily().today.done, 0);
    for (const key of ['learn', 'practice', 'quiz']) {
      app.action('weekly-focus', key + '|2028-01-03');
      await settle();
      assert.equal(state().activity, key);
      if (key === 'quiz') assert.deepEqual(quizCards(app), Array.from(weeklyDaily().ids));
      tick(3);
      app.action('tab', 'progress');
      check();
    }
    assert.equal(state().todaySeconds, 21);
    assert.equal(weeklyDaily().today.done, 0);
    app.action('weekly-focus', 'quiz|2028-01-02');
    assert.equal(S.tab, 'progress', 'a stale action must not launch a new group');
    entries['weekly:manual:activity-met'] = {date: '2028-01-03', kind: 'bcsc', minutes: 600, at: new Date('2028-01-03T10:00:00').toISOString()};
    app.action('weekly-current');
    assert.equal(check().quiz, 0);
    assert.doesNotMatch(app.main(), /data-action="weekly-focus"/);
  });

  await test('weak-area shortcuts reuse assigned reviews and hide prior misses during a blind retest', async () => {
    const {app} = timerPlan();
    const mark = profile(app, -7);
    // Give the second week enough free slots to include an assigned retry.
    for (const bank of studyBanks)
      for (const id of progressIds[bank].slice(0, 6)) mark(id, -1, bank !== 'bcsc');
    app.action('tab', 'progress');
    const daily = app.qa.weeklyDaily();
    assert(daily.nextReview > 0 && progressIds.bcsc.slice(0, 6).includes(daily.ids[0]));
    assert.match(app.main(), /href="#textbook-bcsc-s02"/, 'the syllabus still points to the planned volume');
    app.action('weekly-focus', 'textbook|2028-01-03');
    assert.equal(app.location.hash, '#textbook-bcsc-s01', 'the study block targets the weak volume');
    app.action('tab', 'progress');
    assert.match(app.main(), /data-next="mistakes"/);
    assert.match(app.main(), /id="weekly-focus-mistakes"/);
    app.action('weekly-focus', 'mistakes|2028-01-03');
    await settle();
    assert.deepEqual(quizCards(app), Array.from(daily.ids));
    assert.equal(app.qa.studyTimerState().activity, 'mistakes');
    assert.doesNotMatch(app.main(), /作答解析|option-status/);
    const mock = timerPlan(new Date(2028, 0, 3 + 24 * 7 + 2, 12).toISOString());
    const miss = profile(mock.app, -24 * 7 - 2);
    for (const id of mock.app.qa.weeklyRetest(25).ids) miss(id, -10, false);
    mock.app.action('tab', 'progress');
    const round = mock.app.qa.weeklyDaily();
    assert(round.mock);
    assert.match(mock.app.main(), /data-next="quiz"/);
    assert.doesNotMatch(mock.app.main(), /id="weekly-focus-mistakes"/);
    mock.app.action('weekly-focus', 'quiz|' + round.today.date);
    await settle();
    assert.deepEqual(quizCards(mock.app), Array.from(round.ids));
    assert.equal(mock.state().activity, 'quiz');
    assert.doesNotMatch(mock.app.main(), /作答解析|option-status/);
  });

  await test('a live study tick updates the active daily schedule in place without replacing the form', () => {
    const {app, control, tick} = timerPlan();
    app.action('tab', 'progress');
    control('start');
    tick(1);
    const panel = app.document.getElementById('weekly-daily');
    assert.equal(panel.dataset.active, 'true');
    const rows = new Map();
    for (const [, date] of app.main().matchAll(/data-daily-date="([^"]+)"/g)) {
      rows.set('[data-daily-date="' + date + '"]', {
        dataset: {}, querySelector: selector => app.element(date + selector)
      });
    }
    assert.equal(rows.size, 7);
    panel.querySelector = selector => rows.get(selector);
    const main = app.main();
    tick(3);
    const current = rows.get('[data-daily-date="2028-01-03"]');
    assert.equal(current.dataset.studied, '4');
    assert.equal(current.dataset.secondsLeft, '3596');
    assert.match(current.querySelector('[data-day-time]').textContent, /0:59:56/);
    assert.equal(Array.from(rows.values()).reduce((s, row) => s + Number(row.dataset.secondsLeft), 0), 35996);
    assert.equal(app.main(), main);
  });

  await test('hidden, unfocused and suspended tabs cannot charge time twice or fill a sleep gap', () => {
    const {app, state, tick, visible, windowEvent} = timerPlan();
    app.action('tab', 'quiz');
    tick(1);
    app.action('tab', 'progress');
    tick(7);
    assert.deepEqual([state().status, state().todaySeconds], ['ready', 1]);
    app.action('tab', 'quiz');
    tick(2);
    visible(false);
    tick(8);
    windowEvent('focus');
    tick(2);
    assert.equal(state().todaySeconds, 3);
    visible(true);
    tick(4);
    windowEvent('blur');
    tick(5);
    assert.equal(state().todaySeconds, 7);
    windowEvent('focus');
    tick(2);
    windowEvent('pagehide');
    tick(4);
    assert.equal(state().todaySeconds, 9);
    windowEvent('pageshow');
    tick(1);
    assert.equal(state().todaySeconds, 10);
    tick(1200);
    assert.equal(state().todaySeconds, 10, 'no projected minutes while the browser was asleep');
    assert.equal(state().status, 'idle');
  });

  await test('five minutes without interaction pauses the timer until study activity resumes', () => {
    const {app, state, study, activity, control} = timerPlan();
    app.action('tab', 'quiz');
    study(240);
    activity('wheel');
    study(305);
    assert.deepEqual([state().status, state().todaySeconds], ['idle', 540]);
    activity('pointerdown');
    study(6);
    assert.equal(state().todaySeconds, 546);
    control('pause');
    activity('touchmove');
    study(7);
    assert.equal(state().todaySeconds, 546);
  });

  await test('midnight splits an active interval and the next rolling week starts on a fresh budget', () => {
    const {app, state, control, tick} = timerPlan('2028-01-09T23:59:56');
    app.action('tab', 'progress');
    quizChange(app, 'weekly-start', '2028-01-03');
    control('start');
    tick(9);
    control('pause');
    assert.deepEqual([state().date, state().todaySeconds, state().weekSeconds, state().leftSeconds],
      ['2028-01-10', 5, 5, 35995]);
    const midnight = new Date(2028, 0, 10).getTime() / 1000;
    const spans = day => JSON.parse(JSON.stringify(app.qa.entries['weekly:time:' + day].spans));
    assert.deepEqual(spans('2028-01-09'), [[midnight - 4, midnight]]);
    assert.deepEqual(spans('2028-01-10'), [[midnight, midnight + 5]]);
    assert.equal(app.qa.weeklyDaily().week, 2);
  });

  await test('recorded seconds rebalance remaining daily sessions and limit assigned questions without inventing completions', () => {
    const {app, state} = timerPlan('2028-01-04T18:00:00');
    app.action('tab', 'progress');
    quizChange(app, 'weekly-start', '2028-01-03');
    const add = (day, seconds) => {
      const begin = Date.parse(day + 'T03:00:00') / 1000;
      app.qa.mergeProgress({format: 'ophthalmology-prep-progress-v3', entries: {
        ['weekly:time:' + day]: {at: new Date((begin + seconds) * 1000).toISOString(), spans: [[begin, begin + seconds]]}
      }});
    };
    function checked() {
      const report = app.qa.weeklyDaily(), time = state();
      assert.equal(report.days.reduce((n, d) => n + d.remainingSeconds, 0), time.leftSeconds);
      assert.equal(time.leftSeconds, Math.max(0, time.goalSeconds - time.weekSeconds));
      for (const d of report.days) {
        assert(Number.isInteger(d.remainingSeconds) && d.remainingSeconds >= 0);
        assert(d.left * 180 <= d.remainingSeconds, 'scheduled practice must fit the remaining time');
      }
      assert.equal(report.days.reduce((n, d) => n + d.left, report.deferred), report.remaining);
      assert.equal(report.remaining, 56);
      assert.equal(report.today.done, 0);
      return report;
    }
    add('2028-01-03', 1800);
    let daily = checked();
    assert.equal(daily.days[0].studied, 1800);
    // Tuesday weighs 60 of the 540 minutes still ahead. The unused 30 min are shared.
    assert.equal(daily.today.targetSeconds, 3800);
    add('2028-01-04', 3720);
    daily = checked();
    assert.equal(daily.today.remainingSeconds, 80);
    assert.equal(daily.ids.length, 0);
    add('2028-01-04', 5400);
    daily = checked();
    assert.equal(daily.today.remainingSeconds, 0);
    assert.equal(daily.days[2].remainingSeconds, 5400);
    quizChange(app, 'weekly-hours', '3');
    assert.equal(state().goalSeconds, 10800);
    add('2028-01-04', 10000);
    daily = checked();
    assert.equal(state().weekSeconds, 11800);
    assert.equal(daily.deferred, 56);
    assert.equal(daily.ids.length, 0);
    quizChange(app, 'weekly-hours', '12');
    assert.equal(state().leftSeconds, 31400);
    checked();
  });


  // Local-noon clock controlled by this fixture only. Move the same tab across midnight.
  function timedPlan() {
    let offset = 0;
    class Clock extends Date {
      constructor(...args) { super(...(args.length ? args : [Clock.now()])); }
      static now() { return new Date(2028, 0, 3 + offset, 12).getTime(); }
    }
    const app = boot({clock: Clock, fetchImpl: async url => quizResponse(quizPath(url)), withStudySrs: true});
    app.action('tab', 'progress');
    quizChange(app, 'weekly-start', '2028-01-03');
    return {app, day(n) { offset = n; }};
  }

  // Dispatch the registered browser events without calling the refresh function.
  function returningTab() {
    const {app, day} = timedPlan(), {document} = app;
    const main = app.element('#main');
    let html = main.innerHTML, writes = 0;
    Object.defineProperty(main, 'innerHTML', {
      get() { return html; },
      set(value) { html = value; writes++; }
    });
    const panel = () => document.getElementById('weekly-daily').dataset;
    const focus = () => app.window.dispatchEvent({type: 'focus'});
    const visible = value => {
      document.hidden = !value;
      document.visibilityState = value ? 'visible' : 'hidden';
      document.dispatchEvent({type: 'visibilitychange'});
    };
    return {app, day, panel, focus, visible, writes: () => writes};
  }

  await test('focus refreshes a new day once and visibility advances an explicitly selected current week', () => {
    const {app, day, panel, focus, visible, writes} = returningTab();
    assert.equal(panel().rendered, '2028-01-03');
    focus();
    assert.equal(writes(), 0, 'same-day focus should not replace the form');
    day(1);
    focus();
    assert.deepEqual([panel().rendered, panel().date, panel().missed], ['2028-01-04', '2028-01-04', '4']);
    assert.match(app.main(), /data-action="weekly-daily" data-value="2028-01-04"/);
    const refreshed = writes();
    visible(true);
    assert.equal(writes(), refreshed);
    quizChange(app, 'weekly-select', '1');
    assert.equal(panel().active, 'true');
    day(7);
    const before = writes();
    visible(false);
    focus();
    assert.equal(writes(), before, 'background tab stays untouched');
    assert.equal(panel().date, '2028-01-04');
    visible(true);
    assert.deepEqual([panel().date, panel().carry], ['2028-01-10', '56']);
    assert.match(app.main(), /id="weekly-plan"[^>]*data-week="2"/);
    quizChange(app, 'weekly-select', '4');
    day(8);
    focus();
    assert.deepEqual([panel().rendered, panel().active], ['2028-01-11', 'false']);
    assert.match(app.main(), /id="weekly-plan"[^>]*data-week="4"/, 'preserve an intentional preview');
    assert.doesNotMatch(app.main(), /data-action="weekly-daily"/);
  });

  await test('returning to an unfinished start-date edit defers the rollover until focus leaves the input', () => {
    const {app, day, panel, focus, visible, writes} = returningTab();
    const input = app.element('#weekly-start');
    input.value = '2028-02-14';
    input.matches = selector => selector.split(',').some(s => s === 'input' || s === 'input:not([type=checkbox])');
    app.document.activeElement = input;
    day(1);
    focus();
    visible(true);
    assert.equal(writes(), 0);
    assert.equal(input.value, '2028-02-14');
    assert.equal(app.qa.entries['weekly:plan'].start, '2028-01-03');
    assert.equal(panel().rendered, '2028-01-03');
    app.document.activeElement = null;
    focus();
    assert.equal(panel().date, '2028-01-04');
  });

  await test('a quiz in progress survives focus and visibility changes across midnight', async () => {
    const {app, day, focus, visible, writes} = returningTab();
    app.action('weekly-daily', '2028-01-03');
    await settle();
    const ids = quizCards(app);
    assert.equal(ids.length, 4);
    app.action('quiz-adv-answer', ids[0] + '|0');
    const before = writes(), quiz = app.main(), saved = JSON.stringify(app.qa.entries);
    assert.match(quiz, /作答解析/);
    // An absent panel would otherwise mask a missing tab guard.
    const lookup = app.document.getElementById;
    let panelReads = 0;
    app.document.getElementById = id => {
      if (id === 'weekly-daily') panelReads++;
      return lookup(id);
    };
    visible(false);
    day(1);
    visible(true);
    focus();
    assert.equal(writes(), before);
    assert.equal(panelReads, 0);
    app.document.getElementById = lookup;
    assert.equal(app.main(), quiz);
    assert.equal(JSON.stringify(app.qa.entries), saved);
    assert.deepEqual(quizCards(app), ids);
    app.action('weekly-open');
    assert.match(app.main(), /data-action="weekly-daily" data-value="2028-01-04"/);
  });

  await test('a partial daily drill stays blind and redistributes only unfinished work on the next date', async () => {
    const {app, day} = timedPlan();
    const {weeklyDaily, weeklyIndex, weeklyReport} = app.qa;
    const monday = weeklyDaily(), ids = Array.from(monday.ids);
    assert.equal(monday.today.date, '2028-01-03');
    assert.equal(ids.length, 4);
    assert.equal(new Set(ids).size, ids.length);
    assert.equal(monday.days.reduce((n, d) => n + d.base, 0), 56);
    assert.equal((app.main().match(/data-daily-date="/g) || []).length, 7);
    assert.match(app.main(), /id="weekly-daily"/);
    wellFormed(app.main());
    app.action('weekly-daily', monday.today.date);
    await settle();
    assert.deepEqual(quizCards(app), ids);
    assert.match(app.main(), /data-weekly-daily-session="2028-01-03"/);
    assert.doesNotMatch(app.main(), /作答解析|option-status|quiz-adv-concept|quiz-adv-reveal|quiz-adv-open-source/);
    for (const id of ids.slice(0, 2)) {
      app.action('quiz-adv-answer', id + '|' + weeklyIndex().get(id).correctIndex);
      assert.deepEqual(quizCards(app), ids);
    }
    app.action('weekly-open');
    const partial = weeklyDaily();
    assert.deepEqual([partial.today.done, partial.today.left, partial.remaining], [2, 2, 54]);
    assert.equal(partial.ids.length, 2);
    assert(partial.ids.every(id => !ids.slice(0, 2).includes(id)));
    day(1);
    app.action('weekly-daily', monday.today.date);
    await settle();
    assert.equal(app.qa.S.tab, 'progress', 'a stale launch must not start yesterday’s session');
    const tuesday = weeklyDaily();
    assert.deepEqual([tuesday.missed, tuesday.remaining, tuesday.today.done], [2, 54, 0]);
    assert.equal(tuesday.days.slice(1).reduce((n, d) => n + d.left, 0) + tuesday.deferred, 54);
    assert(tuesday.days.slice(1).some(d => d.goal > d.base));
    assert.deepEqual(weeklyDaily(), tuesday);
    day(6);
    const sunday = weeklyDaily();
    assert(sunday.deferred > 0);
    assert.equal(sunday.today.left + sunday.deferred, 54);
    day(7);
    const next = weeklyDaily();
    assert.equal(next.carry, 54);
    assert.deepEqual(weeklyReport().weeks.slice(0, 2).map(w => w.first), [2, 0]);
    assert(next.ids.length && next.ids.every(id => !ids.slice(0, 2).includes(id)));
  });

  await test('daily review budget stays fixed when a new first answer changes the adaptive pace', async () => {
    const {app, day} = timedPlan();
    day(3); // Thursday, after nine first attempts on Wednesday.
    const record = profile(app, -1);
    for (const id of progressIds.core.slice(0, 9)) record(id, -1, false);
    const {weeklyDaily, weeklyAdaptive, weeklyIndex} = app.qa;
    const before = weeklyDaily();
    assert.deepEqual([before.today.goal, before.today.review, weeklyAdaptive().mode], [20, 1, 'start']);
    record(progressIds.core[9], 0, false);
    const after = weeklyDaily();
    assert.equal(weeklyAdaptive().mode, 'support', 'difficulty still adapts to the new first answer');
    assert.deepEqual([after.today.goal, after.today.done, after.today.review], [20, 1, 1]);
    const review = after.ids.find(id => progressIds.core.slice(0, 9).includes(id));
    assert(review);
    app.action('weekly-current');
    app.action('weekly-daily', after.today.date);
    await settle();
    const focus = id => app.window.dispatchEvent({type: 'focusin', target: {closest: () => ({dataset: {questionId: id}})}});
    assert.equal(app.qa.studyTimerState().activity, 'mistakes');
    for (const id of quizCards(app)) {
      focus(id);
      assert.equal(app.qa.studyTimerState().activity, id === review ? 'mistakes' : 'quiz');
    }
    app.action('quiz-adv-answer', review + '|' + weeklyIndex().get(review).correctIndex);
    assert.equal(app.qa.studyTimerState().activity, 'quiz');
    app.action('weekly-open');
    const corrected = weeklyDaily();
    assert.deepEqual([corrected.today.goal, corrected.today.done, corrected.today.review], [20, 2, 0]);
    assert(!corrected.ids.includes(review));
  });

  await test('finishing today’s second mock block does not add a surprise review session', () => {
    const {app, day} = timedPlan(), record = profile(app, 0);
    const {weeklyDaily, weeklyRetest, weeklyAdaptive} = app.qa;
    const mock = Array.from(weeklyRetest(25).ids), future = weeklyRetest(26).ids;
    const weak = progressIds.core.find(id => !mock.includes(id) && !future.has(id));
    for (const id of progressIds['all-banks']) record(id, 0, id !== weak);
    const start = 24 * 7;
    mock.forEach((id, i) => record(id, start + (i < 25 ? 2 : 3), true));
    day(start + 3);
    assert(weeklyAdaptive().ids.includes(weak), 'the optional full-week review is still available');
    const complete = weeklyDaily();
    assert.deepEqual([complete.today.done, complete.today.left, complete.ids.length], [25, 0, 0]);
    day(start + 4);
    assert(weeklyDaily().ids.includes(weak));
  });


  await test('uncredited practice still consumes the daily session without reducing another bank’s balance', () => {
    const {app, day} = timedPlan(), record = profile(app, 0);
    const {weeklyDaily, weeklyReport} = app.qa;
    for (const id of progressIds.hard.slice(0, 20)) record(id, 0, true);
    const d = weeklyDaily();
    assert.equal(weeklyReport().weeks[0].done, 20);
    assert.deepEqual([d.today.practiced, d.today.done, d.today.left, d.ids.length], [20, 2, 0, 0]);
    assert.equal(d.remaining, 54);
    assert.equal(d.days.slice(1).reduce((s, r) => s + r.left, d.deferred), 54);
    day(1);
    const next = weeklyDaily();
    assert.equal(next.today.practiced, 0);
    assert(next.ids.length && next.ids.every(id => !progressIds.hard.includes(id)));
  });

  await test('previewed sessions honor the same time ceiling as the active schedule', () => {
    const {app, day} = timedPlan();
    quizChange(app, 'weekly-hours', '3');
    const {weeklyDaily, weeklyReport} = app.qa;
    const preview = weeklyDaily(weeklyReport(), 25);
    assert(!preview.active && !preview.ids.length && preview.deferred > 0);
    assert.equal(preview.days[2].goal, 9);
    assert.equal(preview.days[3].goal, 9);
    assert(preview.days.every(d => d.goal * 3 <= d.minutes));
    assert.equal(preview.days.reduce((n, d) => n + d.goal, preview.deferred), 50);
    day(24 * 7);
    const current = weeklyDaily();
    assert.deepEqual(current.days.map(d => d.goal), preview.days.map(d => d.goal));
  });


  await test('daily plans share weekly checkboxes but only submissions count as practice', () => {
    const {app, day} = timedPlan();
    const {weeklyDaily, weeklyReport} = app.qa;
    assert.equal(weeklyDaily(weeklyReport(), 2).active, false);
    day(-1);
    assert.equal(weeklyDaily().active, false);
    assert.equal(weeklyDaily().ids.length, 0);
    day(0);
    app.action('weekly-current');
    const task = app.element('#weekly-daily-task-0');
    task.dataset = {date: '2028-01-03', forWeek: '1'};
    task.checked = true;
    app.handlers.get('change')({target: task});
    assert.equal(weeklyReport().weeks[0].tasks & 1, 1);
    assert.deepEqual([weeklyDaily().today.done, weeklyDaily().today.left], [0, 4]);
    day(1);
    task.checked = false;
    app.handlers.get('change')({target: task});
    assert.equal(weeklyReport().weeks[0].tasks & 1, 1, 'stale checkboxes cannot modify a different day');
    app.action('weekly-next');
    assert.doesNotMatch(app.main(), /data-action="weekly-daily"/);
    const other = boot({search: '?s=ent'});
    assert.doesNotMatch(other.main(), /data-action="weekly-open"/);
  });

  await test('daily mock sessions reserve both 25-question blocks and carry missed IDs past week 26', async () => {
    const {app, day} = timedPlan(), record = profile(app, 0);
    const {weeklyDaily, weeklyRetest, weeklyReport, weeklyIndex} = app.qa;
    // Every item is familiar. The retest still needs a fresh, blind submission.
    for (const id of progressIds['all-banks']) record(id, 0, true);
    const assigned = [25, 26].map(n => weeklyRetest(n).ids);
    day(24 * 7 + 2);
    app.action('weekly-current');
    const first = weeklyDaily();
    assert.deepEqual([first.mockWeek, first.ids.length], [25, 25]);
    assert.equal(first.days[3].base, 25);
    assert(first.ids.every(id => assigned[0].has(id)));
    app.action('weekly-daily', first.today.date);
    await settle();
    assert.deepEqual(quizCards(app), Array.from(first.ids));
    assert.doesNotMatch(app.main(), /作答解析|option-status|quiz-adv-concept|quiz-adv-reveal|quiz-adv-open-source/);
    const submitted = first.ids[0];
    app.action('quiz-adv-answer', submitted + '|' + weeklyIndex().get(submitted).correctIndex);
    app.action('weekly-open');
    assert(!weeklyDaily().ids.includes(submitted));
    day(25 * 7);
    const makeup = weeklyDaily();
    assert.equal(makeup.mockWeek, 25);
    assert(makeup.ids.length && makeup.ids.every(id => assigned[0].has(id) && id !== submitted));
    day(25 * 7 + 2);
    const second = weeklyDaily();
    assert.deepEqual([second.mockWeek, second.ids.length], [26, 25]);
    assert(second.ids.every(id => assigned[1].has(id)));
    day(26 * 7);
    const post = weeklyDaily();
    assert(post.active && post.post && post.ids.length);
    assert(post.ids.every(id => id !== submitted && assigned.some(ids => ids.has(id))));
    const before = weeklyReport().total.done;
    app.action('weekly-current');
    app.action('weekly-daily', post.today.date);
    await settle();
    assert.deepEqual(quizCards(app), Array.from(post.ids));
    const id = post.ids[0];
    app.action('quiz-adv-answer', id + '|' + weeklyIndex().get(id).correctIndex);
    app.action('weekly-open');
    assert(!weeklyDaily().ids.includes(id));
    assert.equal(weeklyReport().total.done, before, 'make-up outside the plan cannot rewrite weekly coverage');
  });

  await test('the adaptive group follows real four-bank quotas, remains blind and stable and recalculates on return', async () => {
    const app = adaptiveApp(), {entries, weeklyAdaptive, weeklyIndex, weeklyReport} = app.qa;
    app.action('tab', 'progress');
    const initial = weeklyAdaptive(), ids = Array.from(initial.ids);
    assert.deepEqual([initial.mode, initial.first, initial.correct, initial.fresh, initial.review], ['start', 0, 0, 10, 0]);
    assert.equal(new Set(ids).size, 10);
    assert.deepEqual(new Set(ids.map(id => questionBank.get(id))), new Set(studyBanks));
    assert(ids.filter(id => questionBank.get(id) === 'bcsc').every(id => id.startsWith('bcsc-s02-')));
    const tag = app.main().match(/<[^>]*id="weekly-adaptive"[^>]*>/)?.[0];
    assert(tag?.includes('data-size="10"') && tag.includes('data-first="0"'));
    assert.match(app.main(), /data-action="weekly-adaptive"/);
    const before = JSON.stringify(entries);
    app.action('weekly-adaptive', '1');
    await settle();
    assert.equal(JSON.stringify(entries), before);
    assert.deepEqual(quizCards(app), ids);
    assert.doesNotMatch(app.main(), /作答解析|option-status|quiz-adv-concept|quiz-adv-reveal|quiz-adv-open-source/);
    wellFormed(app.main());
    const outside = progressIds.core.find(id => !ids.includes(id));
    app.action('quiz-adv-answer', outside + '|0');
    assert.equal(JSON.stringify(entries), before);
    for (const [i, id] of ids.entries()) {
      app.action('quiz-adv-answer', id + '|' + ((weeklyIndex().get(id).correctIndex + (i % 2)) % 4));
      assert.deepEqual(quizCards(app), ids);
      assert.equal(app.main().split('aria-label="作答解析"').length - 1, i + 1);
    }
    assert.match(app.main(), /data-action="weekly-open"/);
    app.action('weekly-open');
    const next = weeklyAdaptive();
    assert.deepEqual([app.qa.S.tab, next.first, next.correct, next.mode, next.remaining], ['progress', 10, 5, 'support', 46]);
    assert.equal(weeklyReport().total.weak.length, 5);
    assert.equal(next.cooling, 5);
    assert(next.ids.length && next.ids.every(id => !ids.includes(id)), 'no same-day loop');
    app.action('weekly-adaptive', '1');
    await settle();
    assert.deepEqual(quizCards(app), Array.from(next.ids));
    app.action('quiz-bank', 'all-banks');
    await settle();
    assert.equal(quizCards(app).length, 25);
  });

  await test('four-bank first-attempt accuracy shifts actual difficulty even with identical latest answers', () => {
    const app = adaptiveApp(), mark = profile(app);
    const sample = studyBanks.flatMap(bank => progressIds[bank].slice(0, 5));
    const groups = [];
    for (const [n, mode, cap] of [[0, 'support', 16], [13, 'support', 16], [14, 'steady', 10], [16, 'steady', 10], [17, 'stretch', 4], [20, 'stretch', 4]]) {
      sample.forEach((id, i) => mark(id, -7, i < n, true));
      const plan = app.qa.weeklyAdaptive();
      assert.deepEqual([plan.first, plan.correct, plan.mode, plan.reviewLimit, plan.review], [20, n, mode, cap, 0]);
      assert(plan.ids.every(id => !sample.includes(id)));
      groups.push(plan.ids.map(id => difficulty[id]));
    }
    const count = (rows, level) => rows.filter(item => item === level).length;
    assert(count(groups[0], 'basic') > count(groups.at(-1), 'basic'));
    assert(count(groups[0], 'advanced') < count(groups.at(-1), 'advanced'));
    const sparse = adaptiveApp(), record = profile(sparse, -28);
    sample.slice(0, 9).forEach(id => record(id, -21, true));
    record(sample[9], -22, true);              // earlier than the four-week window
    record(sample[10], 1, false);              // future calendar day
    record(sample[11], -1, false, true, true); // no reliable first attempt
    const a = sparse.qa.weeklyAdaptive();
    assert.deepEqual([a.first, a.correct, a.mode, a.reviewLimit], [9, 9, 'start', 6]);
    record(sample[12], -1, true);
    assert.equal(sparse.qa.weeklyAdaptive().mode, 'stretch');
  });

  await test('each bank can supply a blind review and fixing it preserves its first attempt', async () => {
    for (const bank of studyBanks) {
      const app = adaptiveApp(), mark = profile(app);
      const id = progressIds[bank][0], q = app.qa.weeklyIndex().get(id);
      mark(id, -7, false);
      app.action('tab', 'progress');
      const group = app.qa.weeklyAdaptive();
      assert.equal(group.banks[bank].review, 1);
      assert(group.ids.includes(id));
      app.action('weekly-adaptive', '2');
      await settle();
      assert.deepEqual(quizCards(app), Array.from(group.ids));
      assert.doesNotMatch(app.main(), /作答解析|option-status/);
      assert.equal(app.qa.studyTimerState().activity, 'mistakes');
      app.action('quiz-adv-answer', id + '|' + q.correctIndex);
      app.action('weekly-open');
      const after = app.qa.weeklyAdaptive();
      assert.deepEqual([after.first, after.correct, after.weak, after.reviewDone, after.remaining], [1, 0, 0, 1, 56]);
      assert(!after.ids.includes(id));
      const w = app.qa.weeklyReport().weeks[1].banks[bank];
      assert.deepEqual([w.done, w.fresh, w.first], [1, 0, 0]);
    }
  });

  await test('the same 75% first accuracy shifts new and review IDs toward whichever of the four banks is weak', () => {
    const app = adaptiveApp(), record = profile(app);
    const sample = studyBanks.flatMap(b => progressIds[b].slice(0, 5));
    const allocation = studyBanks.map(weak => {
      for (const id of sample) record(id, -7, questionBank.get(id) !== weak);
      const plan = app.qa.weeklyAdaptive();
      assert.deepEqual([plan.first, plan.correct, plan.mode], [20, 15, 'steady']);
      const reviews = plan.ids.filter(id => sample.includes(id));
      assert.equal(reviews.length, 3);
      assert(reviews.every(id => questionBank.get(id) === weak));
      const fresh = plan.ids.filter(id => !sample.includes(id));
      return studyBanks.map(b => {
        const n = fresh.filter(id => questionBank.get(id) === b).length;
        assert(n > 0 && n === plan.banks[b].fresh, b);
        assert.equal(plan.banks[b].level, b === weak ? 'basic' : 'advanced');
        return n;
      });
    });
    studyBanks.forEach((bank, i) => {
      assert(allocation[i][i] > allocation[(i + 1) % studyBanks.length][i], bank);
    });
  });

  await test('an adaptive round spreads eligible reviews across banks and explains the problems it actually chose', () => {
    const app = adaptiveApp(), record = profile(app), {weeklyAdaptive, weeklyIndex, weeklyTopic} = app.qa;
    const misses = studyBanks.flatMap(b => progressIds[b].slice(0, 5));
    for (const id of misses) record(id, -7, false);
    const group = weeklyAdaptive();
    const chosen = group.ids.filter(id => misses.includes(id));
    assert.deepEqual([group.mode, group.review, chosen.length], ['support', 4, 4]);
    assert.deepEqual(new Set(chosen.map(id => questionBank.get(id))), new Set(studyBanks));
    assert(group.topic && group.ids.some(id => weeklyTopic(weeklyIndex().get(id)) === group.topic));
    assert.deepEqual(Array.from(weeklyAdaptive().ids), Array.from(group.ids));

    // A missed BCSC subject can be reinforced by an unfamiliar case until
    // its bank fills up. Keep this week’s designated BCSC volume.
    const fresh = adaptiveApp(), today = profile(fresh);
    const wrong = progressIds.bcsc.find(id => id.startsWith('bcsc-s01-'));
    today(wrong, 0, false);
    const cross = fresh.qa.weeklyAdaptive();
    assert(cross.topic.startsWith('S01 '));
    const subjects = cross.ids.filter(id => fresh.qa.weeklyTopic(fresh.qa.weeklyIndex().get(id)) === cross.topic);
    assert(subjects.length && subjects.every(id => questionBank.get(id) === 'extra'));
    assert(cross.ids.filter(id => questionBank.get(id) === 'bcsc').every(id => id.startsWith('bcsc-s02-')));
    for (const id of progressIds.extra.slice(0, fresh.qa.WEEKLY_PLAN[1].extra)) today(id, 0, true);
    const waiting = fresh.qa.weeklyAdaptive();
    assert.equal(waiting.cooling, 1);
    assert.equal(waiting.topic, '');
    assert(!waiting.ids.includes(wrong));
  });

  await test('a weak subject prioritizes related new questions, and review caps constrain the queued IDs', () => {
    const app = adaptiveApp(), record = profile(app);
    const topics = new Map();
    for (const q of app.qa.D.questions) {
      if (!topics.has(q.topicId)) topics.set(q.topicId, []);
      topics.get(q.topicId).push(q.id);
    }
    const cold = new Set(app.qa.weeklyAdaptive().ids);
    const ids = [...topics.values()].find(ids => ids.length >= 6 && ids.every(id => !cold.has(id)));
    assert(ids, 'need a well represented subject outside the cold-start group');
    for (const id of ids.slice(0, 5)) record(id, -7, false);
    const warm = app.qa.weeklyAdaptive();
    assert.equal(warm.banks.core.level, 'basic');
    assert(warm.ids.some(id => ids.slice(5).includes(id)));
    assert.equal(warm.review, 2);
    for (const id of progressIds.bcsc.slice(0, 12)) record(id, -7, false);
    const low = app.qa.weeklyAdaptive();
    assert.deepEqual([low.mode, low.review, low.reviewLeft, low.ids.length], ['support', 4, 16, 10]);
    assert.equal(low.ids.filter(id => app.qa.entries['weekly:question:' + id]).length, 4);
    assert(low.ids.filter(id => questionBank.get(id) === 'hard').length <= 2);
    const today = app.qa.weeklyReport().today;
    for (const id of app.qa.weeklyIndex().keys()) {
      const rec = app.qa.entries['weekly:question:' + id];
      if (!rec) continue;
      // A second day of practice counts once towards this week's follow-up budget.
      rec.days.push(today);
      rec.at = new Date().toISOString();
    }
    const full = app.qa.weeklyAdaptive();
    assert.deepEqual([full.review, full.reviewLeft, full.reviewDone], [0, 0, 17]);
    assert(full.ids.every(id => !app.qa.entries['weekly:question:' + id]));
  });

  await test('adaptive recommendations respect week boundaries, quota limits and exhausted banks', () => {
    const app = adaptiveApp();
    app.action('tab', 'progress');
    app.action('weekly-next');
    assert.doesNotMatch(app.main(), /id="weekly-adaptive"|data-action="weekly-adaptive"/);
    for (const offset of [1, -182]) {
      profile(app, offset);
      app.action('weekly-current');
      const pick = app.qa.weeklyAdaptive();
      assert.deepEqual([pick.reason, pick.ids.length], ['inactive', 0]);
      assert.doesNotMatch(app.main(), /data-action="weekly-adaptive"/);
    }
    const record = profile(app), week = app.qa.WEEKLY_PLAN[1];
    for (const b of studyBanks) for (const id of progressIds[b].slice(0, week[b] - Number(b === 'bcsc'))) record(id, 0, true);
    const one = app.qa.weeklyAdaptive();
    assert.equal(one.ids.length, 1);
    assert.equal(questionBank.get(one.ids[0]), 'bcsc');
    record(one.ids[0], 0, true);
    app.action('weekly-current');
    assert.equal(app.qa.weeklyAdaptive().reason, 'complete');
    assert.doesNotMatch(app.main(), /data-action="weekly-adaptive"/);
    for (const id of progressIds['all-banks']) record(id, -7, true);
    const empty = app.qa.weeklyAdaptive();
    assert.deepEqual([empty.ids.length, empty.reason], [0, 'exhausted']);
  });

  await test('a newer v2 submission delays a review without adding a practice day', () => {
    for (const offset of [-1, 0, 1]) {
      const app = adaptiveApp(), record = profile(app);
      const {weeklyIndex, weeklyReport, weeklyAdaptive, mergeProgress, entries} = app.qa;
      const id = progressIds.bcsc[0], q = weeklyIndex().get(id);
      record(id, -7, true);
      const first = entries['weekly:question:' + id].days[0];
      const stamp = new Date(weeklyReport().today + 'T08:00:00');
      stamp.setDate(stamp.getDate() + offset);
      const at = stamp.toISOString(), choice = (q.correctIndex + 1) % 4;
      mergeProgress({format: 'ophthalmology-prep-progress-v2',
        entries: {['textbook:question:' + id]: {at, choice, revealed: true}}});
      const rec = entries['weekly:question:' + id], next = weeklyAdaptive();
      assert.equal(rec.lastAt, at);
      assert.deepEqual(Array.from(rec.days), [first]);
      assert.deepEqual([next.first, next.correct, next.reviewDone], [1, 1, 0]);
      assert.equal(next.weak, Number(offset <= 0));
      assert.equal(next.cooling, Number(offset === 0));
      assert.equal(next.ids.includes(id), offset < 0);
    }
  });

  await test('missed retest questions become eligible the next day only after the designated set is finished', async () => {
    for (const week of [25, 26]) {
      const app = adaptiveApp(), record = profile(app, -(week - 1) * 7 - 2);
      const {weeklyIndex, weeklyReport, weeklyAdaptive, weeklyRetest, entries} = app.qa;
      const assigned = Array.from(weeklyRetest(week).ids);
      for (const [i, id] of assigned.entries()) {
        if (i === 49) assert.equal(weeklyAdaptive().reason, 'mock');
        record(id, -1, false);
        // Half have a previous week on record. Their first retest this week still costs no review.
        if (i % 2) {
          const rec = entries['weekly:question:' + id];
          const earlier = new Date(rec.days[0] + 'T12:00:00');
          earlier.setDate(earlier.getDate() - 7);
          rec.firstAt = earlier.toISOString();
          rec.days.unshift(new Date(Date.parse(rec.days[0]) - 7 * DAY).toISOString().slice(0, 10));
        }
      }
      const yesterday = entries['weekly:question:' + assigned[0]].days[0];
      const waiting = weeklyAdaptive({...weeklyReport(), today: yesterday});
      assert.deepEqual([waiting.weak, waiting.cooling, waiting.reviewDone, waiting.ids.length], [50, 50, 0, 0]);
      const due = weeklyAdaptive();
      assert.deepEqual([due.weak, due.review, due.reviewDone, due.fresh], [50, 4, 0, 0]);
      assert(due.ids.every(id => assigned.includes(id)));
      app.action('weekly-open');
      app.action('weekly-adaptive', String(week));
      await settle();
      assert.deepEqual(quizCards(app), Array.from(due.ids));
      assert.doesNotMatch(app.main(), /作答解析|option-status/);
      assert.equal(app.qa.studyTimerState().activity, 'mistakes', 'post-test adaptive review');
      for (const id of due.ids) app.action('quiz-adv-answer', id + '|' + weeklyIndex().get(id).correctIndex);
      app.action('weekly-open');
      const next = weeklyAdaptive();
      assert.deepEqual([next.weak, next.reviewDone, next.mockDone], [46, 4, 50]);
      assert(next.ids.every(id => assigned.includes(id) && !due.ids.includes(id)));
    }
  });

  await test('mock progress counts designated IDs separately from the weekly practice target', async () => {
    for (const week of [25, 26]) {
      const app = adaptiveApp(), record = profile(app, -(week - 1) * 7);
      app.action('tab', 'progress');
      app.action('weekly-practice', 'all-banks');
      await settle();
      app.action('quiz-adv-more');
      await settle();
      const assigned = quizCards(app);
      assert.equal(new Set(assigned).size, 50);
      const other = progressIds.core.filter(id => !assigned.includes(id)).slice(0, 50);
      assert.equal(other.length, 50);
      for (const id of other) record(id, 0, true);
      for (const n of [0, 1, 49, 50]) {
        for (const id of assigned.slice(0, n)) record(id, 0, true);
        app.action('weekly-open');
        const result = app.qa.weeklyAdaptive();
        assert.equal(result.mockDone, n);
        assert.equal(result.reason, n < 50 ? 'mock' : 'complete');
        assert.match(app.main(), /本週練習量 <strong>50 \/ 50<\/strong>/);
        assert(app.main().includes('指定再測 ' + n + ' / 50 題'));
        assert.doesNotMatch(app.main(), /模擬進度|四庫可自由分配/);
      }
    }
  });

  await test('adaptive review cannot reveal final-week mock answers or preselect future mock IDs', async () => {
    const app = adaptiveApp(), record = profile(app, -168);
    const rounds = [];
    for (const week of [25, 26]) {
      app.action('tab', 'progress');
      app.action('weekly-go', String(week));
      app.action('weekly-practice', 'all-banks');
      await settle();
      app.action('quiz-adv-more');
      await settle();
      rounds.push(quizCards(app));
    }
    assert.equal(new Set(rounds.flat()).size, 100);
    const other = progressIds.core.find(id => !rounds.flat().includes(id));
    for (const id of [other, ...rounds.flat()]) record(id, -7, false);
    app.action('weekly-open');
    const before = app.qa.weeklyAdaptive();
    assert.deepEqual([before.week, before.reason, before.ids.length], [25, 'mock', 0]);
    assert.doesNotMatch(app.main(), /data-action="weekly-adaptive"/);
    for (const id of rounds[0]) record(id, 0, true);
    const after = app.qa.weeklyAdaptive();
    assert.deepEqual(Array.from(after.ids), [other]);
    assert.deepEqual([after.review, after.fresh], [1, 0]);
  });

  await test('weekly due links focus their matching day 1, 7 and 28 checkboxes', () => {
    const app = boot();
    app.action('tab', 'progress');
    quizChange(app, 'weekly-start', '2020-01-01');
    app.action('weekly-go', '1');
    const target = app.element('#weekly-task-0');
    target.checked = true;
    target.dataset.forWeek = '1';
    app.handlers.get('change')({target});
    const links = [...app.main().matchAll(/data-action="weekly-due" data-value="([^"]+)"[^>]*>第 1 週 ＋(\d+) 天/g)];
    assert.deepEqual(links.map(m => m[2]), ['1', '7', '28']);
    for (const [i, link] of links.entries()) {
      app.action('weekly-due', link[1]);
      assert.equal(app.focused(), '#weekly-task-' + (13 + i));
    }
  });

  await test('old wrong answers never change the timer label on a blind retest, including daily makeup', async () => {
    for (const days of [24 * 7 + 2, 25 * 7, 25 * 7 + 2, 26 * 7]) {
      const {app, state} = timerPlan(new Date(2028, 0, 3 + days, 12).toISOString());
      const record = profile(app, -days);
      for (const week of [25, 26]) {
        for (const id of app.qa.weeklyRetest(week).ids) record(id, -days, false);
      }
      const daily = app.qa.weeklyDaily();
      assert(daily.mock && daily.ids.length);
      app.action('tab', 'progress');
      app.action('weekly-daily', daily.today.date);
      await settle();
      assert.deepEqual(quizCards(app), Array.from(daily.ids));
      for (const id of daily.ids) {
        app.window.dispatchEvent({type: 'focusin', target: {closest: () => ({dataset: {questionId: id}})}});
        assert.equal(state().activity, 'quiz');
      }
      assert.doesNotMatch(app.main(), /作答解析|option-status/);
    }
  });

  await test('weeks 25 and 26 start distinct mixed retests without exposing old answers or changing scores', async () => {
    // This assertion compares the entire ledger, including elapsed time.
    // Use the existing controlled clock so a slow render cannot earn study time.
    const {app} = timerPlan();
    const {entries} = app.qa;
    for (const kind of ['core', 'bcsc', 'hard', 'extra']) {
      const prefix = kind === 'core' ? 'q:' : kind === 'bcsc' ? 'textbook:question:' : 'textbook:extra-question:';
      for (const id of progressIds[kind]) entries[prefix + id] = {choice: 0, revealed: true, at: new Date().toISOString()};
    }
    const before = JSON.stringify(entries);
    const rounds = [];
    for (const week of [25, 26]) {
      app.action('tab', 'progress');
      app.action('weekly-go', String(week));
      app.action('weekly-practice', 'all-banks');
      for (const n of [25, 50]) {
        if (n === 50) app.action('quiz-adv-more');
        await settle();
        assert.equal(quizCards(app).length, n);
        assert.equal(new Set(quizCards(app)).size, n);
        for (const id of quizCards(app)) {
          app.window.dispatchEvent({type: 'focusin', target: {closest: () => ({dataset: {questionId: id}})}});
          assert.equal(app.qa.studyTimerState().activity, 'quiz');
        }
        for (const kind of ['core', 'bcsc', 'hard', 'extra']) assert(app.main().includes('data-bank-kind="' + kind + '"'));
        assert.doesNotMatch(app.main(), /作答解析|option-status|quiz-adv-concept|quiz-adv-reveal|quiz-adv-open-source/);
        const options = app.main().match(/<button[^>]+data-action="quiz-adv-answer"[^>]*>/g);
        assert.equal(options.length, 4 * n);
        assert(options.every(o => !o.includes('disabled') && o.includes('aria-pressed="false"')));
        assert.equal(JSON.stringify(entries), before);
        wellFormed(app.main());
      }
      rounds.push(quizCards(app));
    }
    assert.equal(new Set(rounds.flat()).size, 100);
    const id = rounds[1][0];
    app.action('quiz-adv-answer', id + '|1');
    assert.equal(app.main().split('aria-label="作答解析"').length - 1, 1);
    assert.equal(entries['q:' + id].choice, 1);
    assert.equal(app.qa.weeklyReport().total.first, 0);
    assert.equal(app.qa.weeklyReport().total.done, 1);
    app.action('quiz-bank', 'all-banks');
    await settle();
    assert.equal(app.main().split('aria-label="作答解析"').length - 1, 25);
  });

  await test('a bank over target does not replace work in other banks', () => {
    const app = boot();
    const bridge = app.window.OphTextbookBridge;
    for (const q of hardCases.slice(0, 3)) bridge.write('extra-question', q.id, {choice: q.correctIndex, revealed: true});
    app.action('tab', 'progress');
    const panel = app.main().match(/<[^>]*id="weekly-plan"[^>]*>/)?.[0];
    assert(panel?.includes('data-goal="56"') && panel.includes('data-credit="2"'));
    assert.equal(app.qa.weeklyReport().weeks[0].banks.hard.done, 3);
  });

  await test('issue #299: the personal first-answer signal follows the editorial label, never before an answer', async () => {
    const app = boot({fetchImpl: async url => quizResponse(quizPath(url)), withStudySrs: true});
    const {D, S} = app.qa;
    const personal = /data-calibration-personal=/;
    app.action('tab', 'quiz');
    quizChange(app, 'quiz-difficulty', 'basic');
    const core = D.questions.find(x => x.id === S.ids[S.qi]);
    assert.equal(difficulty[core.id], 'basic');
    assert.doesNotMatch(app.main(), personal, 'nothing before the first answer');
    app.handlers.get('change')({target: {...app.element('#answer'), name: 'answer', value: String((core.correctIndex + 1) % 4)}});
    app.action('submit');
    const note = app.main().match(/<p class="small calibration-personal"[^]*?<\/p>/)?.[0];
    assert(note, 'the core one-question view shows the signal after the answer');
    wellFormed(note);
    assert.match(note, /data-calibration-personal="harder"/);
    assert.match(note, /你的首答：答錯 · 目前仍錯/);
    assert.doesNotMatch(note, /重做/, 'no retry segment without a retry');
    assert.match(note, /對你比評級難/);
    assert(app.main().indexOf('編輯難度：基礎') < app.main().indexOf(note), 'the signal sits after the editorial label');

    app.action('quiz-bank', 'bcsc');
    quizChange(app, 'quiz-difficulty', 'basic');
    await settle();
    const book = quizCards(app)[0];
    assert.equal(difficulty[book], 'basic');
    const answer = app.qa.weeklyIndex().get(book).correctIndex;
    app.action('quiz-adv-reveal', book);
    assert.match(app.main(), /作答解析/);
    assert.doesNotMatch(app.main(), personal, 'reading the explanation only shows no signal');
    app.action('quiz-adv-retry', book);
    app.action('quiz-adv-answer', book + '|' + answer);
    assert.match(app.main(), /你的首答：答對 · 目前已答對/);
    assert.doesNotMatch(app.main(), /對你比評級/, 'a correct basic first answer is not a mismatch');
    app.action('quiz-adv-retry', book);
    assert.doesNotMatch(app.main(), personal, 'a retry in progress shows no signal');
  });

  await test('issue #299: a weekly retest hides the signal and the mismatch list until it is done', async () => {
    const {app} = timerPlan(new Date(2028, 0, 3 + 24 * 7 + 2, 12).toISOString());
    const miss = profile(app, -24 * 7 - 2);
    const ids = Array.from(app.qa.weeklyRetest(25).ids);
    for (const id of ids) miss(id, -10, false);
    assert(ids.some(id => ['basic', 'moderate'].includes(difficulty[id])));
    app.action('tab', 'progress');
    const list = app.main().match(/<details class="quiz-progress calibration-mismatch"[^]*?<\/details>/)?.[0];
    assert(list);
    assert.match(list, /指定再測進行中/);
    assert.doesNotMatch(list, /data-calibration-mismatch=/);
    const round = app.qa.weeklyDaily();
    assert(round.mock);
    app.action('weekly-focus', 'quiz|' + round.today.date);
    await settle();
    assert.deepEqual(quizCards(app), Array.from(round.ids));
    assert.doesNotMatch(app.main(), /data-calibration-personal=|對你比評級/);
  });

  await test('issue #299: the progress page lists basic and moderate mismatches with a working practice button', () => {
    const empty = adaptiveApp();
    empty.action('tab', 'progress');
    const blank = empty.main().match(/<details class="quiz-progress calibration-mismatch"[^]*?<\/details>/)?.[0];
    assert(blank, 'the list renders on the progress page');
    wellFormed(blank);
    assert.match(blank, /<summary>與評級不符的題目<span>0 題<\/span><\/summary>/);
    assert.match(blank, /目前沒有首答答錯且仍答錯的基礎或中等題。/);
    assert.match(blank, /這些是你個人的作答訊號，不是題目的新分級。/);
    const order = ['data-quiz-progress', 'data-quiz-calibration', 'calibration-mismatch', 'metric-grid'].map(x => empty.main().indexOf(x));
    assert(order[0] >= 0 && order.every((at, n) => !n || at > order[n - 1]), 'below 難度進度 and 難度校準: ' + order);
    empty.action('tab', 'quiz');
    assert.doesNotMatch(empty.main(), /calibration-mismatch/, 'the quiz page keeps only 難度進度');

    const app = adaptiveApp();
    const record = profile(app);
    const pick = (bank, level, n = 0) => progressIds[bank].filter(id => difficulty[id] === level)[n];
    const [coreBasicOld, coreBasicNew, bookModerate, fixed, hardAdvanced] =
      [pick('core', 'basic'), pick('core', 'basic', 1), pick('bcsc', 'moderate'), pick('core', 'moderate', 1), pick('hard', 'advanced')];
    record(coreBasicOld, -5, false);
    record(coreBasicNew, -2, false);
    record(bookModerate, -1, false);
    record(fixed, -1, false, true);
    record(hardAdvanced, -1, false);
    const ledger = app.qa.entries['weekly:question:' + coreBasicOld];
    ledger.days.push(new Date(Date.parse(ledger.days[0]) + DAY).toISOString().slice(0, 10));
    app.action('tab', 'progress');
    const list = app.main().match(/<details class="quiz-progress calibration-mismatch"[^]*?<\/details>/)?.[0];
    wellFormed(list);
    const rows = [...list.matchAll(/data-calibration-mismatch="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(rows, [coreBasicNew, coreBasicOld, bookModerate], 'basic first, then newest first answer');
    assert.match(list, /<span>3 題<\/span>/);
    assert.match(list, new RegExp('data-calibration-mismatch="' + coreBasicOld + '"[^]*?重做 1 次'));
    assert.match(list, /BCSC · 編輯評級中等/);
    assert.match(list, new RegExp('data-action="weekly-review" data-value="' + coreBasicNew + '">練這題</button>'));
    app.action('weekly-review', coreBasicNew);
    assert.equal(app.qa.S.tab, 'quiz');
    assert.equal(app.qa.S.ids[app.qa.S.qi], coreBasicNew, '練這題 opens that question');
  });

  await test('mixed first attempts feed weekly bank totals, level and topic breakdowns and actionable mistakes', async () => {
    const app = boot({fetchImpl: async url => quizResponse(quizPath(url)), withStudySrs: true});
    const {D, weeklyReport} = app.qa;
    app.action('quiz-bank', 'all-banks');
    quizChange(app, 'quiz-difficulty', 'moderate');
    await settle();
    const shown = quizCards(app);
    const sample = [D.questions, readData('content/textbook-depth/bcsc-s01.json').questions, hardCases, extraCases]
      .map(list => list.find(q => shown.includes(q.id)));
    assert(sample.every(Boolean));
    const [core, book, hard] = sample;
    app.action('quiz-adv-reveal', book.id);
    app.action('quiz-adv-retry', book.id);
    assert.equal(weeklyReport().weeks[0].done, 0);
    const answer = (q, right) => app.action('quiz-adv-answer', q.id + '|' + (right ? q.correctIndex : (q.correctIndex + 1) % 4));
    sample.forEach((q, i) => answer(q, i % 2 === 1));
    app.action('tab', 'progress');
    const checkRow = (bank, done, first, correct) => {
      const rows = app.main().match(/<[^>]*\bdata-weekly-bank="[^"]+"[^>]*>/g) || [];
      const row = rows.find(tag => tag.includes('data-weekly-bank="' + bank + '"'));
      assert(row, bank);
      for (const [key, n] of Object.entries({done, first, correct})) assert(row.includes('data-' + key + '="' + n + '"'), bank + '/' + key);
    };
    checkRow('all-banks', 4, 4, 2);
    ['core', 'bcsc', 'hard', 'extra'].forEach((bank, i) => checkRow(bank, 1, 1, i % 2));
    const week = weeklyReport().weeks[0];
    assert.equal(week.byLevel.moderate.first, 4);
    assert.equal(week.byLevel.moderate.correct, 2);
    assert.equal(week.topics.reduce((sum, t) => sum + t.first, 0), 4);
    assert.deepEqual(Array.from(week.weak, x => x.id).sort(), [core.id, hard.id].sort());
    assert.match(app.main(), /首答正確率\s*<strong>50%<\/strong>/);
    assert(app.main().includes('data-value="' + hard.id + '"'));
    app.action('weekly-review', hard.id);
    await settle();
    assert.equal(app.qa.S.tab, 'quiz');
    assert(quizCards(app).includes(hard.id));
    answer(hard, true);
    checkProgress(app, 'all-banks', Object.fromEntries(sample.map(q => [q.id, q !== core])));
    app.action('tab', 'progress');
    checkRow('all-banks', 4, 4, 2);
    checkRow('hard', 1, 1, 0);
    assert.deepEqual(Array.from(weeklyReport().weeks[0].weak, x => x.id), [core.id]);
    app.action('weekly-practice', 'bcsc');
    await settle();
    assert.equal(app.window.OphQuizBank.getMode(), 'bcsc');
    const cards = quizCards(app);
    assert(cards.length > 0 && cards.every(id => id.startsWith('bcsc-s02-')), 'start the first planned volume');
  });


  await test('difficulty progress covers all four banks and each source without loading their question packs', () => {
    const requests = [];
    const app = boot({fetchImpl: async url => { requests.push(String(url)); return {ok: false}; }});
    const {D, S, entries} = app.qa;
    app.action('tab', 'quiz');
    checkProgress(app);
    const answers = {};
    const samples = {
      core: D.questions, bcsc: readData('content/textbook-depth/bcsc-s13.json').questions,
      hard: hardCases, extra: extraCases
    };
    for (const [bank, questions] of Object.entries(samples)) {
      const prefix = bank === 'core' ? 'q:' : bank === 'bcsc' ? 'textbook:question:' : 'textbook:extra-question:';
      for (const level of ['basic', 'moderate', 'advanced']) {
        const q = questions.find(q => difficulty[q.id] === level);
        const right = bank === 'bcsc' || level === 'basic';
        answers[q.id] = right;
        entries[prefix + q.id] = {choice: right ? q.correctIndex : (q.correctIndex + 1) % 4, revealed: true};
      }
    }
    const [draft, invalid] = samples.bcsc.filter(q => !Object.hasOwn(answers, q.id));
    entries['textbook:question:' + draft.id] = {choice: draft.correctIndex, revealed: false};
    entries['textbook:question:' + invalid.id] = {choice: 4, revealed: true};
    entries['textbook:question:bcsc-s13-rq999'] = {choice: 0, revealed: true};
    entries['q:q9'] = {choice: 0, correct: true};
    const before = JSON.stringify(entries), round = Array.from(S.ids);
    app.qa.render();
    checkProgress(app, 'all-banks', answers);
    for (const bank of ['core', 'bcsc', 'hard', 'extra', 'all-banks']) {
      quizChange(app, 'quiz-progress-bank', bank);
      checkProgress(app, bank, answers);
      assert.deepEqual(Array.from(S.ids), round);
      checkDifficulty(app, 'all', round.length);
    }
    app.action('tab', 'progress');
    checkProgress(app, 'all-banks', answers);
    assert.equal(JSON.stringify(entries), before);
    assert(!requests.some(url => /content\/(quiz|textbook-depth)\//.test(url)));
  });

  await test('難度校準 sits below 難度進度 on 學習進度, counts seeded first answers and keeps the round', () => {
    const app = boot(), {S, entries} = app.qa;
    const level = q => app.qa.quizQuestionLevel(q);
    const calibration = () => {
      const html = app.main();
      const progress = html.indexOf('data-quiz-progress'), at = html.indexOf('data-quiz-calibration');
      assert(progress >= 0 && at > progress, 'calibration panel follows 難度進度');
      assert(!html.slice(progress, at).includes('metric-grid'), 'nothing between the two panels');
      const panel = html.match(/<details class="quiz-calibration"[^>]*data-quiz-calibration[^>]*>([\s\S]*?)<\/details>/);
      assert(panel);
      const rows = Object.fromEntries([...panel[1].matchAll(/<tr data-calibration-level="(\w+)" data-first="(\d+)" data-correct="(\d+)" data-rate="([^"]*)">([\s\S]*?)<\/tr>/g)]
        .map(m => [m[1], {first: +m[2], correct: +m[3], rate: m[4], cells: m[5]}]));
      const verdict = panel[1].match(/data-calibration-verdict="(\w+)">([\s\S]*?)<\/ul>/);
      return {open: /\sopen(?=[\s>])/.test(panel[0].slice(0, panel[0].indexOf('>') + 1)), body: panel[1], rows, kind: verdict[1],
        lines: [...verdict[2].matchAll(/<li>([^<]*)<\/li>/g)].map(m => m[1])};
    };
    app.action('tab', 'progress');
    let c = calibration();
    assert.equal(c.open, false);
    assert.match(c.body, /<summary>難度校準<span>四庫合計<\/span>/);
    const options = [...c.body.matchAll(/<option value="([^"]+)"[^>]*>([^<]+)</g)].map(m => m[1] + ':' + m[2]);
    assert.deepEqual(options, ['all:四庫合計', 'core:共筆與歷屆', 'bcsc:BCSC', 'hard:Hard', 'extra:自編陌生病例',
      'core-past:核心：考古題考點', 'core-self:核心：自編題']);
    assert.deepEqual(Object.keys(c.rows), ['basic', 'moderate', 'advanced']);
    for (const row of Object.values(c.rows)) assert(row.first === 0 && row.rate === '' && row.cells.includes('—') && row.cells.includes('樣本不足（0/10）'));
    assert.equal(c.kind, 'insufficient');
    assert.deepEqual(c.lines, ['首答樣本不足，暫不判讀']);
    assert(c.body.includes('這是你自己的首答資料，只用來對照編輯分級，不能換算成甄審通過率；題目分級本身不會因此改變。'));

    // Seed the first-answer ledger: BCSC in editorial order, extra reversed, the rest sparse (only BCSC has 5+ items per level).
    const questions = [...app.qa.weeklyIndex().values()];
    const AT = '2026-12-20T03:00:00.000Z';
    const answer = (q, correct) => {
      const choice = correct ? q.correctIndex : (q.correctIndex + 1) % 4;
      entries['weekly:question:' + q.id] = {days: ['2026-12-20'], firstAt: AT, choice, lastChoice: choice, legacy: false, at: AT};
    };
    const plan = {
      'core-past': {basic: [5, 5], moderate: [5, 3], advanced: [0, 0]},
      'core-self': {basic: [4, 4], moderate: [0, 0], advanced: [0, 0]},
      bcsc: {basic: [5, 5], moderate: [5, 4], advanced: [5, 2]},
      hard: {basic: [0, 0], moderate: [0, 0], advanced: [5, 3]},
      extra: {basic: [5, 2], moderate: [5, 5], advanced: [0, 0]}
    };
    const inScope = (q, scope) => scope === 'core-past' ? q.bankKind === 'core' && q.pastExam === true :
      scope === 'core-self' ? q.bankKind === 'core' && q.pastExam !== true : q.bankKind === scope;
    for (const [scope, levels] of Object.entries(plan)) {
      for (const [lv, [n, right]] of Object.entries(levels)) {
        const pool = questions.filter(q => inScope(q, scope) && level(q) === lv).slice(0, n);
        assert.equal(pool.length, n, scope + ' ' + lv + ' fixture');
        pool.forEach((q, i) => answer(q, i < right));
      }
    }
    // A retry never changes the first answer; a legacy record does not count.
    const retried = questions.find(q => inScope(q, 'bcsc') && level(q) === 'advanced' && !entries['weekly:question:' + q.id]);
    entries['weekly:question:' + retried.id] = {days: ['2026-12-20'], firstAt: AT, choice: retried.correctIndex, lastChoice: retried.correctIndex, legacy: true, at: AT};
    app.qa.render();
    const before = JSON.stringify(entries), round = Array.from(S.ids), qi = S.qi;
    c = calibration();
    assert.deepEqual(Object.fromEntries(Object.entries(c.rows).map(([k, r]) => [k, [r.first, r.correct]])),
      {basic: [19, 16], moderate: [15, 12], advanced: [10, 5]});
    assert(c.rows.basic.cells.includes('<strong>84%</strong>') && c.rows.moderate.cells.includes('<strong>80%</strong>') &&
      c.rows.advanced.cells.includes('<strong>50%</strong>'));
    assert.equal(c.kind, 'ordered');
    assert.deepEqual(c.lines, ['你的首答正確率與編輯分級順序一致']);

    const expect = {
      core: {rows: {basic: [9, 9], moderate: [5, 3], advanced: [0, 0]}, kind: 'insufficient', lines: ['首答樣本不足，暫不判讀']},
      'core-past': {rows: {basic: [5, 5], moderate: [5, 3], advanced: [0, 0]}, kind: 'insufficient', lines: ['首答樣本不足，暫不判讀']},
      'core-self': {rows: {basic: [4, 4], moderate: [0, 0], advanced: [0, 0]}, kind: 'insufficient', lines: ['首答樣本不足，暫不判讀'], low: '（4/5）'},
      bcsc: {rows: {basic: [5, 5], moderate: [5, 4], advanced: [5, 2]}, kind: 'ordered', lines: ['你的首答正確率與編輯分級順序一致']},
      hard: {rows: {basic: [0, 0], moderate: [0, 0], advanced: [5, 3]}, kind: 'insufficient', lines: ['首答樣本不足，暫不判讀'], low: '（0/5）'},
      // Two rated levels are enough to report an inversion.
      extra: {rows: {basic: [5, 2], moderate: [5, 5], advanced: [0, 0]}, kind: 'inverted', lines: ['中等題的首答正確率比基礎題高 60 個百分點']}
    };
    for (const [scope, want] of Object.entries(expect)) {
      quizChange(app, 'quiz-calibration-scope', scope);
      c = calibration();
      assert.deepEqual(Object.fromEntries(Object.entries(c.rows).map(([k, r]) => [k, [r.first, r.correct]])), want.rows, scope);
      assert.equal(c.kind, want.kind, scope);
      assert.deepEqual(c.lines, want.lines, scope);
      if (want.low) assert(c.rows.basic.cells.includes('—') && c.rows.basic.cells.includes('樣本不足' + want.low), scope);
      // Switching the scope keeps the round, the current question, the filters and the progress scope.
      assert.deepEqual(Array.from(S.ids), round);
      assert.equal(S.qi, qi);
      checkProgress(app, 'all-banks');
    }
    quizChange(app, 'quiz-calibration-scope', 'not-a-scope');
    assert.match(calibration().body, /<summary>難度校準<span>自編陌生病例<\/span>/);
    app.document.dispatchEvent({type: 'toggle', target: {matches: sel => sel === '[data-quiz-calibration]', isConnected: true, open: true}});
    app.qa.render();
    assert.equal(calibration().open, true);
    app.action('tab', 'quiz');
    assert(!app.main().includes('data-quiz-calibration'), 'the panel lives on 學習進度 only');
    checkDifficulty(app, 'all', round.length);
    app.action('tab', 'progress');
    assert.equal(calibration().open, true);
    assert.equal(JSON.stringify(entries), before);
  });

  await test('今日 chapter totals include direct and folded topics once and reflect newly saved answers', () => {
    const app = boot(), {D, entries} = app.qa;
    const members = D.questions.filter(q => ['notes-14', 'red-eye', 'vision-loss'].includes(q.topicId));
    const rows = ['notes-14', 'red-eye', 'vision-loss'].map(id => members.find(q => q.topicId === id));
    assert(rows.every(Boolean));
    const tile = () => {
      const button = app.main().match(/<button class="chapter-tile"[^>]*data-value="notes-14"[^>]*>.*?<\/button>/)?.[0];
      assert(button);
      return button.match(/class="tile-meta">([^<]+)/)[1];
    };
    assert.equal(tile(), '0 / ' + members.length + ' 題');
    for (const q of rows) entries['q:' + q.id] = {choice: q.correctIndex, correct: true};
    app.qa.render();
    assert.equal(tile(), '3 / ' + members.length + ' 題');
    delete entries['q:' + rows[1].id];
    app.qa.render();
    assert.equal(tile(), '2 / ' + members.length + ' 題');
  });

  await test('core quiz shortcuts show each bank’s submitted counts after reattempts and scope changes', () => {
    const app = boot(), {entries} = app.qa;
    const book = 'textbook:question:' + progressIds.bcsc[0];
    const hard = 'textbook:extra-question:' + progressIds.hard[0];
    const extra = 'textbook:extra-question:' + progressIds.extra[0];
    entries[book] = {choice: 1, revealed: false, lastSubmittedChoice: 0};
    entries[hard] = {choice: 2, revealed: true};
    entries[extra] = {choice: 0, revealed: false};
    app.action('tab', 'quiz');
    function counts(b, h, e) {
      const banner = app.main().match(/<section[^>]*data-quiz-adv-banner[^>]*>([\s\S]*?)<\/section>/)?.[1];
      assert(banner);
      assert(banner.includes('BCSC 1–13 卷已練 ' + b + ' / ' + progressIds.bcsc.length + ' 題'));
      assert(banner.includes('Hard 多步推理已練 ' + h + ' / ' + progressIds.hard.length + ' 題'));
      assert(banner.includes('自編陌生病例已練 ' + e + ' / ' + progressIds.extra.length + ' 題'));
    }
    counts(1, 1, 0);
    quizChange(app, 'quiz-progress-bank', 'hard');
    counts(1, 1, 0);
    entries[extra] = {choice: 0, revealed: true};
    delete entries[book];
    app.qa.render();
    counts(0, 1, 1);
    quizChange(app, 'quiz-progress-bank', 'all-banks');
    counts(0, 1, 1);
  });

  await test('23 of 40 rounds to 58% in both difficulty progress and the core accuracy card', () => {
    const app = boot(), answers = {};
    const questions = app.qa.D.questions.filter(q => coreRatings[q.id] === 'basic').slice(0, 40);
    questions.forEach((q, i) => {
      const correct = i < 23;
      answers[q.id] = correct;
      app.qa.entries['q:' + q.id] = {choice: correct ? q.correctIndex : (q.correctIndex + 1) % 4, correct};
    });
    app.action('tab', 'progress');
    checkProgress(app, 'all-banks', answers);
    assert(app.main().includes('<span>共筆與歷屆正確率</span><strong>58%</strong>'));
  });

  await test('editorial difficulty matches every ID in each bank and both mixed modes, across all pages', async () => {
    const app = boot({fetchImpl: async url => quizResponse(quizPath(url))});
    const banks = {
      core: Object.keys(coreRatings),
      bcsc: Object.keys(bookRatings),
      hard: hardCases.map(q => q.id),
      extra: extraCases.map(q => q.id)
    };
    // Hard membership still uses the training flag. The filter must use the separate per-ID rating.
    assert(hardCases.some(q => q.difficulty === 'advanced' && difficulty[q.id] !== 'advanced'));
    banks['all-advanced'] = [...banks.bcsc, ...banks.hard, ...banks.extra];
    banks['all-banks'] = [...banks.core, ...banks['all-advanced']];
    app.action('tab', 'quiz');
    checkDifficulty(app, 'all', banks.core.length);
    for (const level of ['all', 'basic', 'moderate', 'advanced']) {
      if (level !== 'all') quizChange(app, 'quiz-difficulty', level);
      for (const [mode, ids] of Object.entries(banks)) {
        app.action('quiz-bank', mode);
        await settle();
        const expected = ids.filter(id => level === 'all' || difficulty[id] === level);
        checkDifficulty(app, level, expected.length);
        if (mode === 'core') {
          assert.deepEqual(Array.from(app.qa.S.ids).sort(), expected.sort(), mode + '/' + level);
          continue;
        }
        assert.equal(quizCards(app).length, Math.min(25, expected.length), mode + '/' + level);
        for (let shown = 25; shown < expected.length; shown += 25) {
          assert(app.main().includes('data-action="quiz-adv-more"'));
          app.action('quiz-adv-more');
          await settle();
        }
        assert(!app.main().includes('data-action="quiz-adv-more"'));
        assert.deepEqual(quizCards(app).sort(), expected.sort(), mode + '/' + level);
      }
    }
  });

  await test('difficulty combines with volume and Hard domain filters', async () => {
    const app = boot({fetchImpl: async url => quizResponse(quizPath(url))});
    app.action('tab', 'quiz');
    quizChange(app, 'quiz-difficulty', 'moderate');
    app.action('quiz-bank', 'hard');
    quizChange(app, 'quiz-adv-domain', 'glaucoma');
    await settle();
    const subset = hardCases.filter(q => q.domain === 'glaucoma' && difficulty[q.id] === 'moderate');
    assert.deepEqual(quizCards(app).sort(), subset.map(q => q.id).sort());
    quizChange(app, 'quiz-adv-domain', 'all');
    app.action('quiz-bank', 'bcsc');
    quizChange(app, 'quiz-adv-volume', 'bcsc-s01');
    await settle();
    const ids = Object.keys(bookRatings).filter(id => id.startsWith('bcsc-s01-') && difficulty[id] === 'moderate');
    assert.deepEqual(quizCards(app).sort(), ids.sort());
    checkDifficulty(app, 'moderate', ids.length);
  });

  await test('core difficulty combines with chapters and past exams, preserves progress and resets for explicit review', () => {
    const app = boot({withStudySrs: true});
    const {D, S, entries} = app.qa;
    app.action('tab', 'quiz');
    quizChange(app, 'quiz-difficulty', 'moderate');
    quizChange(app, 'mode-filter', 'kaogu');
    quizChange(app, 'topic-filter', 'notes-07');
    const expected = D.questions.filter(q => q.pastExam && q.topicId === 'notes-07' && difficulty[q.id] === 'moderate');
    assert(expected.length > 0);
    assert.deepEqual(Array.from(S.ids), expected.map(q => q.id));
    checkDifficulty(app, 'moderate', expected.length);
    const q = expected[0];
    app.handlers.get('change')({target: {...app.element('#answer'), name: 'answer', value: String(q.correctIndex)}});
    app.action('submit');
    assert.equal(entries['q:' + q.id]?.correct, true);
    assert.equal(entries['study:srs:shared:' + q.id]?.attempt.correct, true);
    assert(app.main().includes('編輯難度：中等'));
    quizChange(app, 'mode-filter', 'wrong');
    checkDifficulty(app, 'moderate', 0);
    assert.deepEqual(Array.from(S.ids), []);
    assert(app.main().includes('data-action="all"'));
    app.action('all');
    checkDifficulty(app, 'all', D.questions.length);
    quizChange(app, 'quiz-difficulty', 'basic');
    app.action('practice-one', q.id);
    checkDifficulty(app, 'all', D.questions.length);
    assert.equal(S.ids[S.qi], q.id);
    assert.equal(entries['q:' + q.id].correct, true);
    quizChange(app, 'quiz-difficulty', 'basic');
    app.action('quiz-clear-filters');
    checkDifficulty(app, 'all', D.questions.length);
  });

  await test('mixed practice keeps original progress and SRS records while combining status, search and difficulty', async () => {
    const app = boot({fetchImpl: async url => quizResponse(quizPath(url)), withStudySrs: true});
    const {D, entries} = app.qa;
    app.action('quiz-bank', 'all-banks');
    quizChange(app, 'quiz-difficulty', 'moderate');
    await settle();
    const shown = quizCards(app);
    assert.equal(shown.length, 25);
    assert(!app.main().includes('編輯難度：'));
    wellFormed(app.main());
    app.action('quiz-adv-reveal', shown[0]);
    checkProgress(app);
    app.action('quiz-adv-retry', shown[0]);
    const answered = {};
    for (const [kind, questions, prefix, pool] of [
      ['core', D.questions, 'q:', 'shared'],
      ['bcsc', readData('content/textbook-depth/bcsc-s01.json').questions, 'textbook:question:', 'book'],
      ['hard', hardCases, 'textbook:extra-question:', 'extra'],
      ['extra', extraCases, 'textbook:extra-question:', 'extra']
    ]) {
      const q = questions.find(x => shown.includes(x.id));
      assert(q, kind + ' missing from first page');
      assert(app.main().includes('data-bank-kind="' + kind + '"'));
      const choice = kind === 'core' ? (q.correctIndex + 1) % 4 : q.correctIndex;
      answered[kind] = q.id;
      app.action('quiz-adv-answer', q.id + '|' + choice);
      assert.equal(entries[prefix + q.id]?.choice, choice, kind);
      assert.equal(entries['study:srs:' + pool + ':' + q.id]?.attempt.correct, choice === q.correctIndex, kind);
      assert(app.main().split('data-question-id="' + q.id + '"')[1].split('</article>')[0].includes('編輯難度：中等'));
    }
    const {core, bcsc, hard, extra} = answered;
    const scores = {[core]: false, [bcsc]: true, [hard]: true, [extra]: true};
    checkProgress(app, 'all-banks', scores);
    app.action('quiz-adv-more');
    await settle();
    checkProgress(app, 'all-banks', scores);
    assert.equal(entries['q:' + core].correct, false);
    assert.equal(entries['textbook:extra-question:' + core], undefined);
    quizChange(app, 'quiz-adv-status', 'srs-weak');
    assert.deepEqual(quizCards(app), [core]);
    quizChange(app, 'quiz-adv-status', 'correct');
    assert.deepEqual(quizCards(app).sort(), [bcsc, hard, extra].sort());
    quizChange(app, 'quiz-adv-status', 'wrong');
    assert.deepEqual(quizCards(app), [core]);
    quizChange(app, 'quiz-difficulty', 'basic');
    checkDifficulty(app, 'basic', 0);
    assert.deepEqual(quizCards(app), []);
    checkProgress(app, 'all-banks', scores);
    quizChange(app, 'quiz-difficulty', 'all');
    assert.deepEqual(quizCards(app), [core]);
    app.action('quiz-bank', 'core');
    quizChange(app, 'mode-filter', 'wrong');
    assert.deepEqual(Array.from(app.qa.S.ids), [core]);
    app.action('quiz-bank', 'all-banks');
    quizChange(app, 'quiz-adv-status', 'all');
    const search = app.element('#quiz-adv-search');
    search.value = bcsc;
    app.handlers.get('input')({target: search});
    await settle();
    assert.deepEqual(quizCards(app), [search.value]);
    quizChange(app, 'quiz-difficulty', 'basic');
    assert.deepEqual(quizCards(app), []);
    quizChange(app, 'quiz-difficulty', 'moderate');
    assert.deepEqual(quizCards(app), [search.value]);
    app.action('quiz-adv-reset-shown');
    assert.equal(entries['textbook:question:' + search.value], undefined);
    checkProgress(app, 'all-banks', {[core]: false, [hard]: true, [extra]: true});
    assert.equal(entries['q:' + core].correct, false, 'reset changes only visible questions');
    assert.equal(app.qa.weeklyReport().weeks[0].first, 4, 'page reset does not erase weekly activity');
    quizChange(app, 'quiz-difficulty', 'basic');
    assert(app.main().includes('data-action="quiz-clear-filters"'));
    app.action('quiz-clear-filters');
    await settle();
    checkDifficulty(app, 'all', Object.keys(difficulty).length);
    assert.equal(quizCards(app).length, 25);
    assert.equal(entries['q:' + core].correct, false, 'clearing filters preserves progress');
  });

  await test('re-answering a core item in mixed practice updates the same round on retry and reset', async () => {
    const app = boot({fetchImpl: async url => quizResponse(quizPath(url)), withStudySrs: true});
    const {D, S, entries} = app.qa;
    app.action('tab', 'quiz');
    quizChange(app, 'quiz-difficulty', 'moderate');
    const q = D.questions.find(q => q.id === S.ids[S.qi]);
    const wrong = (q.correctIndex + 1) % 4;
    app.handlers.get('change')({target: {...app.element('#answer'), name: 'answer', value: String(wrong)}});
    checkProgress(app);
    app.action('submit');
    assert.equal(S.round[q.id].correct, false);
    checkProgress(app, 'all-banks', {[q.id]: false});
    app.action('quiz-bank', 'all-banks');
    await settle();
    assert(quizCards(app).includes(q.id));
    app.action('quiz-adv-retry', q.id);
    assert.equal(S.round[q.id], undefined);
    checkProgress(app, 'all-banks', {[q.id]: false});
    assert.equal(S.selected, null);
    app.action('quiz-adv-answer', q.id + '|' + q.correctIndex);
    app.action('quiz-bank', 'core');
    assert.equal(S.ids[S.qi], q.id);
    assert.equal(S.selected, q.correctIndex);
    assert.equal(S.round[q.id].correct, true);
    assert.equal(entries['q:' + q.id].correct, true);
    assert.equal(entries['study:srs:shared:' + q.id].answerCount, 2);
    checkProgress(app, 'all-banks', {[q.id]: true});
    const week = app.qa.weeklyReport().weeks[0];
    assert.deepEqual([week.done, week.first, week.correct], [1, 1, 0]);
    assert(app.main().includes('✓ 答對了'));
    app.action('quiz-bank', 'all-banks');
    app.action('quiz-adv-reset-shown');
    app.action('quiz-bank', 'core');
    assert.equal(S.round[q.id], undefined);
    assert.equal(S.selected, null);
    assert.equal(entries['q:' + q.id], undefined);
    checkProgress(app);
    assert(!app.main().includes('編輯難度：'));
  });

  await test('Hard and extra cases hide the concept until reveal and keep page numbers with their own volumes, including mixed practice', async () => {
    const app = boot({fetchImpl: async url => quizResponse(quizPath(url)), withStudySrs: true});
    await settle();
    for (const [kind, file, id, pages] of [
      ['hard', 'advanced', 'extra-20261022-q013', 'S13 PDF p.131, 132, 133, 137, 138, 139；S10 PDF p.50, 55, 56'],
      ['extra', 'additional', 'extra-20261020-q110', 'S09 PDF p.332, 333, 334, 335, 339, 344, 345, 346, 347, 348, 349, 350, 385, 393；S11 PDF p.140, 141, 142, 202, 203, 209, 237'],
      ['extra', 'additional', 'extra-20261020-q001', 'S06 PDF p.88, 90, 92, 93, 94']
    ]) {
      const q = readData('content/textbook-depth/' + file + '-practice.json').questions.find(x => x.id === id);
      for (const mode of [kind, 'all-advanced']) {
        app.action('quiz-bank', mode);
        const search = app.element('#quiz-adv-search');
        search.value = id;
        app.handlers.get('input')({target: search});
        await settle();
        assert.deepEqual(quizCards(app), [id]);
        const before = app.main();
        assert(!before.includes('class="quiz-adv-concept"') && !before.includes(q.testConcept), mode + ' leaked ' + id);
        assert.equal(before.match(/class="quiz-adv-pages">([^<]+)/)?.[1], 'BCSC ' + pages);
        const order = html => [...html.matchAll(/data-option-src="(\d)"/g)].map(m => Number(m[1]));
        const indices = order(before);
        assert.deepEqual([...indices].sort(), [0, 1, 2, 3]);
        const choice = mode === kind ? q.correctIndex : (q.correctIndex + 1) % 4;
        app.action('quiz-adv-answer', id + '|' + choice);
        const after = app.main();
        assert.deepEqual(order(after), indices);
        assert(after.includes('class="quiz-adv-concept">' + q.testConcept + '</span>'));
        assert(after.includes('正確答案 ' + 'ABCD'[indices.indexOf(q.correctIndex)]));
        assert.equal(app.qa.entries['textbook:extra-question:' + id].choice, choice);
        assert.equal(app.qa.entries['study:srs:extra:' + id].attempt.correct, choice === q.correctIndex);
        const detail = after.match(/class="small quiz-adv-source">來源頁碼：([^<]+)/)?.[1];
        for (const ref of q.sourceRefs) {
          const code = (ref.bookId || q.bookId).slice(-3).toUpperCase();
          assert(detail.includes(code + ' PDF p.' + ref.pdfPages.join(', ') + ' · ' + ref.chapterHeading), id + ' ' + code);
        }
        app.action('quiz-adv-retry', id);
        assert(!app.main().includes(q.testConcept));
        app.action('quiz-adv-reveal', id);
        assert(app.main().includes(q.testConcept));
        app.action('quiz-adv-retry', id);
      }
    }
  });

  await test('all 540 projected BCSC items preserve source order, edition, references, explanations and clinical updates', () => {
    const catalog = JSON.parse(appScript.match(/const QUIZ_INDEX=(.*?);\n/)?.[1]);
    const manifest = readData('content/textbook-manifest.json');
    const ids = new Set();
    const {bookVersion} = boot().window.OphTextbookBridge;
    assert.equal(bookVersion('content/textbook-manifest.json'), undefined);
    for (const [i, b] of manifest.books.entries()) {
      const pack = catalog[i], original = readData(b.file), projected = readData(quizPath(pack.file));
      assert.equal(pack.bookId, b.bookId);
      assert.equal(pack.edition, original.source.edition);
      assert.equal(quizPath(pack.fallback), b.file);
      assert.equal(bookVersion(b.file), pack.fallback.split('?v=')[1]);
      assert.deepEqual(pack.rows, original.questions.map(q => [q.id, q.correctIndex]));
      assert.deepEqual(projected.questions, original.questions);
      assert.deepEqual(projected.chapters, original.chapters.map(({id, title}) => ({id, title})));
      assert.deepEqual(projected.clinicalUpdates, original.clinicalUpdates || []);
      for (const q of projected.questions) ids.add(q.id);
    }
    assert.equal(ids.size, 540);
    for (const pack of catalog) {
      for (const url of [pack.file, pack.fallback].filter(Boolean)) {
        const bytes = fs.readFileSync(path.join(root, quizPath(url)));
        assert.equal(url.split('?v=')[1], require('node:crypto').createHash('sha256').update(bytes).digest('hex').slice(0, 16));
      }
    }
  });

  await test('mixed first page fetches one small file and preserves new selections and answers after an earlier request completes', async () => {
    const calls = [];
    let releaseFirst;
    const first = new Promise(resolve => { releaseFirst = resolve; });
    const app = boot({fetchImpl: async url => {
      const file = quizPath(url);
      if (file.includes('exam-schedule.json')) return quizResponse(file);
      calls.push(file);
      if (file.endsWith('bcsc-s01.json')) await first;
      return quizResponse(file);
    }});
    await settle();
    app.action('quiz-bank', 'all-advanced');
    app.qa.render();
    assert.deepEqual(calls, ['content/quiz/bcsc-s01.json']);
    const setVolume = value => app.handlers.get('change')({target: {id: 'quiz-adv-volume', value}});
    setVolume('bcsc-s03');
    await settle();
    assert.deepEqual(calls, ['content/quiz/bcsc-s01.json', 'content/quiz/bcsc-s03.json']);
    const source = readData('content/textbook-depth/bcsc-s03.json');
    const q = source.questions.find(x => x.id === 'bcsc-s03-rq009');
    app.action('quiz-bank', 'bcsc');
    const search = app.element('#quiz-adv-search');
    search.value = q.id;
    app.handlers.get('input')({target: search});
    app.action('quiz-adv-answer', q.id + '|' + q.correctIndex);
    const record = app.qa.entries['textbook:question:' + q.id];
    assert.equal(record.edition, source.source.edition);
    assert.equal(record.choice, q.correctIndex);
    assert.deepEqual(quizCards(app), [q.id]);
    const snapshot = app.main();
    releaseFirst();
    await settle();
    assert.equal(app.main(), snapshot);
    assert.equal(search.value, q.id);
    assert.equal(app.qa.entries['textbook:question:' + q.id], record);
    search.value = '';
    app.handlers.get('input')({target: search});
    setVolume('all');
    assert.equal(quizCards(app).length, 25);
    assert.equal(calls.length, 2, 'ready packs and pending requests are shared across banks');
  });

  await test('invalid quiz projections fall back to the canonical volume and a failed fallback retries only on request', async () => {
    const calls = [];
    let fail = true;
    const caches = [];
    const app = boot({fetchImpl: async (url, options) => {
      const file = quizPath(url);
      if (file.includes('exam-schedule.json')) return quizResponse(file);
      calls.push(file);
      caches.push(options.cache);
      if (file.startsWith('content/quiz/')) return {ok: true, json: async () => ({questions: []})};
      return fail ? {ok: false} : quizResponse(file);
    }});
    await settle();
    app.action('quiz-bank', 'bcsc');
    await settle();
    const expected = ['content/quiz/bcsc-s01.json', 'content/textbook-depth/bcsc-s01.json'];
    assert.deepEqual(calls, expected);
    assert(app.main().includes('data-quiz-adv-error'));
    app.qa.render();
    await settle();
    assert.deepEqual(calls, expected);
    fail = false;
    app.action('quiz-adv-retry-load');
    await settle();
    assert.deepEqual(calls, [...expected, ...expected]);
    assert.deepEqual(caches, ['default', 'default', 'reload', 'reload']);
    assert.equal(quizCards(app).length, 25);
    assert(!app.main().includes('data-quiz-adv-error'));
  });

  await test('mixed shuffle, paging and search keep all three banks visible without re-fetching a pack', async () => {
    const calls = [];
    const app = boot({fetchImpl: async url => {
      const file = quizPath(url);
      if (!file.includes('exam-schedule.json')) calls.push(file);
      return quizResponse(file);
    }});
    await settle();
    app.action('quiz-bank', 'all-advanced');
    await settle();
    assert.deepEqual(calls, ['content/quiz/bcsc-s01.json']);
    assert.equal(quizCards(app).length, 25);
    assert(app.main().includes('25 / 804'));
    app.action('quiz-adv-more');
    await settle();
    assert.deepEqual(calls, ['content/quiz/bcsc-s01.json', 'content/quiz/bcsc-s02.json']);
    assert.equal(quizCards(app).length, 50);
    app.action('quiz-adv-shuffle');
    await settle();
    const shuffled = quizCards(app);
    assert.equal(new Set(shuffled).size, 50);
    for (const kind of ['bcsc', 'hard', 'extra']) assert(app.main().includes('data-bank-kind="' + kind + '"'));
    app.qa.render();
    assert.deepEqual(quizCards(app), shuffled);
    for (const qid of ['bcsc-s03-rq009', 'extra-20261022-q013', 'extra-20261020-q001']) {
      const search = app.element('#quiz-adv-search');
      search.value = qid;
      app.handlers.get('input')({target: search});
      await settle();
      assert.deepEqual(quizCards(app), [qid]);
    }
    assert.equal(calls.length, 15);
    assert.equal(new Set(calls).size, 15);
  });

  await test('the phone question index retains every jump target and the last question can be opened', () => {
    const app = boot();
    app.action('tab', 'quiz');
    const {ids} = app.qa.S;
    assert.equal(ids.length, 535);
    const buttons = [...app.main().matchAll(/<button class="q-num [^"]*" data-action="jump" data-value="(\d+)" aria-label="第 (\d+) 題/g)];
    assert.equal(buttons.length, ids.length);
    buttons.forEach((match, i) => {
      assert.equal(Number(match[1]), i);
      assert.equal(Number(match[2]), i + 1);
    });
    app.action('jump', String(ids.length - 1));
    assert.equal(app.qa.S.qi, ids.length - 1);
    assert.match(app.main(), /class="q-num current [^"]*" data-action="jump" data-value="534"[^>]*aria-current="step"/);
  });

  await test('今日 reflects Taipei midnight and shared review changes without counting retired questions', () => {
    let at = Date.parse('2027-01-01T15:59:59Z');
    class Clock extends Date {
      constructor(...args) { super(...(args.length ? args : [at])); }
      static now() { return at; }
    }
    const app = boot({clock:Clock});
    const label = new Intl.DateTimeFormat('zh-TW', {timeZone:'Asia/Taipei',month:'long',day:'numeric',weekday:'long'});
    assert(app.main().includes(label.format(new Date(at))));
    const {entries,D} = app.qa;
    const key = 'study:srs:shared:' + D.questions.find(q => q.pastExam).id;
    const due = {plan:{dueAt:new Date(at).toISOString()}};
    entries['study:srs:shared:retired'] = due;
    app.qa.render();
    assert(!app.main().includes('data-today-srs-banks'));
    at += 2000;
    entries[key] = due;
    app.qa.render();
    assert(app.main().includes('考古考點 1'));
    assert(app.main().includes(label.format(new Date(at))));
    delete entries[key];
    app.qa.render();
    assert(!app.main().includes('data-today-srs-banks'));
  });

  console.log(JSON.stringify({passed: results.filter(x => x.pass).length, failed: results.filter(x => !x.pass).length, results}, null, 2));
  if (results.some(x => !x.pass)) process.exitCode = 1;
})();
