#!/usr/bin/env node
// State/template regression checks. This mock DOM is not a browser or visual QA.
// Usage: node scripts/test-integrated-lessons.cjs [index.html]
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

const input = process.argv[2] || path.join(__dirname, '..', 'index.html');
const html = fs.readFileSync(input, 'utf8');
const payload = html.match(/<script type="application\/json" id="course-data">([\s\S]*?)<\/script>/)?.[1];
assert(payload, 'The app must include its course-data payload.');
let script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)?.[1];
assert(script, 'The app must include its application script.');
const elements = new Map();
const handlers = new Map();
const blobs = [];
function element(key) {
  if (!elements.has(key)) {
    const classes = new Set();
    const attrs = {};
    elements.set(key, {
      textContent: '', innerHTML: '', value: '', hidden: false,
      style: {setProperty() {}},
      classList: {
        add(v) { classes.add(v); }, remove(v) { classes.delete(v); },
        contains(v) { return classes.has(v); },
        toggle(v, force) { const next = force === undefined ? !classes.has(v) : force; next ? classes.add(v) : classes.delete(v); return next; },
      },
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return attrs[k] ?? null; },
      focus() {}, scrollIntoView() {}, click() {},
      addEventListener(name, fn) { handlers.set(key + ':' + name, fn); },
    });
  }
  return elements.get(key);
}
const document = {
  getElementById(id) { return id === 'course-data' ? {textContent: payload} : element('#' + id); },
  querySelector: element, createElement: () => element('anchor'),
  addEventListener(name, fn) { handlers.set(name, fn); },
};
class MockURL extends URL {}
MockURL.createObjectURL = blob => { blobs.push(blob); return 'blob:qa'; };
MockURL.revokeObjectURL = () => {};
const context = {
  document, window: {addEventListener() {}, scrollTo() {}, confirm: () => true},
  Blob, URL: MockURL, Intl, Date, Set, Object, Array, String, Number, JSON, Math, Error, SyntaxError,
  setInterval() {}, setTimeout() {}, clearTimeout() {},
};
const end = /render\(\);\s*\}\)\(\);\s*$/;
assert(end.test(script), 'The test hook must match the app bootstrap.');
script = script.replace(end, 'globalThis.__qa={D,S,get entries(){return entries;},get meta(){return meta;},startQuiz,question,mergeProgress,validateEntry,validateMeta,stats,notebookIndex,exportProgress,render};render();})();');
vm.createContext(context);
vm.runInContext(script, context, {timeout: 10000});
const qa = context.__qa;
const results = [];
const at = '2026-10-11T08:00:00.000Z';
function test(name, run) {
  try { run(); results.push({name, pass: true}); }
  catch (error) { results.push({name, pass: false, message: error.message}); }
}
function action(name, value = '') {
  handlers.get('click')({target: {closest: () => ({dataset: {action: name, value}, disabled: false})}});
}
function change(target) {
  handlers.get('change')({target: {classList: {contains: () => false}, ...target}});
}
function main() { return element('#main').innerHTML; }
function decode(text) {
  return text.replace(/&(?:amp|lt|gt|quot|apos|#39|#\d+|#x[0-9a-f]+);/gi, entity => {
    const fixed = {'&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&#39;': "'"};
    if (fixed[entity]) return fixed[entity];
    return String.fromCodePoint(entity[2].toLowerCase() === 'x' ? parseInt(entity.slice(3), 16) : parseInt(entity.slice(2), 10));
  });
}
// Small structural parser for controlled app templates, not an HTML rendering engine.
function parse(markup) {
  const root = {tag: 'root', attrs: {}, children: [], parent: null};
  const stack = [root];
  const voids = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  const tokens = markup.match(/<!--[\s\S]*?-->|<(?:[^>"']|"[^"]*"|'[^']*')+>|[^<]+/g) || [];
  for (const token of tokens) {
    if (token.startsWith('<!--') || token.startsWith('<!')) continue;
    if (token.startsWith('</')) {
      const tag = token.match(/^<\/\s*([^\s>]+)/)[1].toLowerCase();
      const index = stack.map(node => node.tag).lastIndexOf(tag);
      assert(index > 0, 'Unexpected closing tag in template: ' + tag);
      assert.equal(index, stack.length - 1, 'Unclosed child before closing ' + tag);
      stack.pop();
    } else if (token.startsWith('<')) {
      const match = token.match(/^<\s*([^\s/>]+)([\s\S]*?)\/?\s*>$/);
      assert(match, 'Unparseable template tag: ' + token);
      const tag = match[1].toLowerCase();
      const attrs = {};
      for (const attr of match[2].matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
        attrs[attr[1].toLowerCase()] = decode(attr[2] ?? attr[3] ?? attr[4] ?? '');
      }
      const node = {tag, attrs, children: [], parent: stack.at(-1)};
      node.parent.children.push(node);
      if (!voids.has(tag) && !token.endsWith('/>')) stack.push(node);
    } else {
      stack.at(-1).children.push({tag: '#text', value: decode(token), attrs: {}, children: [], parent: stack.at(-1)});
    }
  }
  assert.equal(stack.length, 1, 'Template has unclosed tags.');
  return root;
}
function all(node, predicate) {
  return [node, ...node.children.flatMap(child => all(child, () => true))].filter(predicate);
}
function text(node) { return node.tag === '#text' ? node.value : node.children.map(text).join(''); }
function normalized(value) { return value.replace(/\s+/g, ' ').trim(); }
function hasText(node, value) { return normalized(text(node)).includes(normalized(value)); }
function headings(tree, value) { return all(tree, node => (/^h[1-6]$/.test(node.tag) || node.tag === 'summary') && normalized(text(node)).replace(/^\d+\s*/, '') === normalized(value)); }
function ancestors(node) {
  const out = [];
  for (let parent = node.parent; parent; parent = parent.parent) out.push(parent);
  return out;
}
function closedDetailsContaining(tree, value, label) {
  const matches = all(tree, node => node.tag !== '#text' && hasText(node, value) && !node.children.some(child => child.tag !== '#text' && hasText(child, value)));
  assert(matches.length, label + ': explanation missing from template');
  for (const match of matches) {
    const chain = [match, ...ancestors(match)];
    assert(chain.some(node => node.tag === 'details' && !Object.hasOwn(node.attrs, 'open') && !chain.some(child => child.tag === 'summary' && child.parent === node)), label + ': explanation is visible outside a closed details answer');
  }
}
function uniqueIds(tree, label) {
  const ids = all(tree, node => Object.hasOwn(node.attrs, 'id')).map(node => node.attrs.id);
  assert.equal(new Set(ids).size, ids.length, label + ': duplicate DOM IDs');
}
function chapterTree(id, recall = false) {
  action('learn-topic', id);
  action('recall', recall ? 'on' : 'off');
  return parse(main());
}

test('original course, question, interview, workshop, and study-plan payloads stay unchanged', () => {
  const expected = {
    // 2026-11-02 (issue #117): topics, questions and interview changed only by removing the
    // duplicate topiramate case (notes-13 case 2) and the duplicate questions q9 and notes-07-15.
    topics: 'c595686ad7c876b4004e8c3a2e56cd1732f59cb2ce76ddc190f134cca8c9da44',
    // #228: reviewed the original questions, preserving IDs, order and difficulty.
    // #232: reviewed cross-bank distinctions with stable original question IDs.
    questions: '1db1fd299f1a987e76e968589a0a7fc35d892c11eb6baaf85957f7478c326610',
    // 2026-10-14: only change is the simplified 项 → 項 typo fix in 29 interview strings.
    interview: '0c6669a1f0939c29f760933c35af71826f61619a11179657a0431b091109422a',
    storySeeds: '52c68a1ef5578a6ebbd66e945a15a168e0b93a0a7a6cccfc6e2593e62cd0b9e5',
    evidenceSeeds: 'a7b8b10d16a2608a638b8449214533371698079e454e871fe3d35b6b5757f111',
    plan: '64ca7c5bede8966a3f8ab9f049486a40c75523e841070ae82bf468e3919d7f06',
  };
  for (const [key, hash] of Object.entries(expected)) {
    const value = key === 'questions'
      ? qa.D.questions.filter(q => !q.pastExam).map(({difficulty, ...original}) => original)
      : qa.D[key];
    assert.equal(crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex'), hash, key + ' content changed');
  }
  assert.equal(qa.D.topics.length, 26);
  assert.equal(qa.D.questions.filter(q => !q.pastExam).length, 292);
  assert.equal(qa.D.interview.length, 45);
});
test('editorial ratings cover precisely the core bank without changing any item or admitting it to Hard', () => {
  const ratings = JSON.parse(fs.readFileSync(path.join(__dirname, '../content/core-difficulty.json'), 'utf8'));
  const hard = require('./advanced-training-core.js');
  const questions = qa.D.questions;
  assert.equal(questions.length, 535);
  assert.deepEqual(Object.keys(ratings).sort(), Array.from(questions, q => q.id).sort());
  for (const q of questions) {
    assert(['basic', 'moderate', 'advanced'].includes(q.difficulty), q.id);
    assert.equal(q.difficulty, ratings[q.id], q.id + ' must match the editorial table');
    assert(!hard.eligible(q), q.id + ' must remain in the core bank');
  }
  const originals = questions.map(({difficulty, ...q}) => q);
  const digest = crypto.createHash('sha256').update(JSON.stringify(originals)).digest('hex');
  assert.equal(digest, '612f8b8279203f104eeeebaa1a2ae389ef23957a2476ad864d77c9a6df8972fc',
    'original core items, including past-exam options and answer keys, must not change');
});
test('core options stay distinct and the key is longest (ties included) in at most 40% of each bank', () => {
  const core = qa.D.questions;
  for (const q of core) {
    assert.equal(q.options.length, 4, q.id);
    assert.equal(new Set(q.options.map(o => o.replace(/\s/g, '').toLowerCase())).size, 4, q.id);
    assert(Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 4, q.id);
  }
  for (const [name, bank] of [['core', core], ['original', core.filter(q => !q.pastExam)], ['past', core.filter(q => q.pastExam)]]) {
    const longest = bank.filter(q => q.options[q.correctIndex].length === Math.max(...q.options.map(o => o.length))).length;
    assert(longest * 5 <= bank.length * 2, name + ': longest keyed option in ' + longest + '/' + bank.length);
  }
});
test('ophthalmology banks compare keyed text across reordered string and object options', () => {
  const {collisions} = require('./check-question-banks.cjs');
  const a = {id: 'a', stem: '甲：何者正確？', options: ['−1.0 D', '+1.0 D', '0 D', '10 D'], correctIndex: 0};
  const b = {id: 'b', stem: ' 甲:何者正確? ', options: ['+1.0 D', '10 D', '-1.0 D', '0 D'].map(text => ({text})), correctIndex: 2};
  assert.deepEqual(collisions([a, b]), [['duplicate', 'a', 'b']]);
  assert.deepEqual(collisions([a, {...b, correctIndex: 0}]), [['conflicting answers', 'a', 'b']]);
  assert.deepEqual(collisions([a, {...b, stem: '甲：何者錯誤？', correctIndex: 0}]), []);
  assert.deepEqual(collisions([{...a, stem: '−1.0 D 處方'}, {...b, stem: '+1.0 D 處方'}]), []);
  assert.deepEqual(collisions([{...a, stem: '1.0 D 處方'}, {...b, stem: '10 D 處方'}]), []);
  assert.deepEqual(collisions([{...a, stem: '5 mg/dL'}, {...b, stem: '5 mmol/L'}]), []);
  assert.deepEqual(collisions([{...a, requiresImage: true}, {...b, requiresImage: true}]), []);
  assert.deepEqual(collisions([a, {...b, options: ['其他甲', '其他乙', '其他丙', '其他丁']}]), []);
});

test('core, BCSC, Hard and unfamiliar cases have distinct items and consistent keys', () => {
  const {banks, collisions, item} = require('./check-question-banks.cjs');
  const questions = banks(path.join(__dirname, '..'), qa.D.questions);
  assert.deepEqual(collisions(questions), []);
  const byId = new Map(questions.map(q => [q.id, item(q)]));
  // Two strabismus items formerly asked about the same procedure under an identical prompt.
  assert.notEqual(byId.get('notes-04-k06').stem, byId.get('notes-04-k08').stem);
  // The same eyelid diagnosis used to be tested twice with the same four choices.
  const a = byId.get('notes-11-k12'), b = byId.get('notes-11-k13');
  assert(a.key !== b.key || a.options.some(o => !b.options.includes(o)),
    'the two eyelid questions must not repeat the diagnosis and all four choices');
});

test('previously ambiguous items retain the distinctions that make the keyed choice unique', () => {
  const byId = id => qa.D.questions.find(q => q.id === id);
  const glaucoma = byId('notes-07-k05');
  assert.match(glaucoma.stem, /危險因子/);
  assert.match(glaucoma.options[glaucoma.correctIndex], /眼壓/);
  const drops = byId('notes-07-k30');
  assert.match(drops.options[0], /dorzolamide.*成分過敏/i);
  assert.match(drops.options[drops.correctIndex], /brimonidine.*角膜水腫/i);
  const fracture = byId('notes-08-k06');
  assert.match(fracture.options[1], /複視.*受限/);
  assert.match(fracture.options[fracture.correctIndex], /麻木.*改善/);
  const behcet = byId('notes-09-k16');
  assert.match(behcet.options[behcet.correctIndex], /葡萄膜炎.*反覆.*威脅視力/);
  // A bare association with B27 would leave a second defensible answer.
  assert.match(behcet.options[1], /HLA-B27.*強於.*HLA-B51/);
  assert.match(behcet.explanation, /HLA-B51.*最強.*HLA-B27.*較弱/);
});
test('past-exam concept questions are complete and reachable through their own practice filter', () => {
  const pastExam = qa.D.questions.filter(q => q.pastExam);
  assert.equal(pastExam.length, 243);
  for (const q of pastExam) assert(q.options.length === 4 && q.options[q.correctIndex] && q.explanation.startsWith('考點：'), q.id + ': malformed');
  for (let n = 1; n <= 14; n++) assert(pastExam.some(q => q.topicId === 'notes-' + String(n).padStart(2, '0')), 'chapter ' + n + ' has no past-exam question');
  qa.startQuiz('all', 'kaogu');
  assert.deepEqual(qa.S.ids, pastExam.map(q => q.id));
  qa.startQuiz('notes-07', 'kaogu');
  assert(qa.S.ids.length && qa.S.ids.every(id => id.startsWith('notes-07-k')));
  qa.startQuiz();
});
test('all 26 topics render with each original heading and paragraph exactly once', () => {
  for (const topic of qa.D.topics) {
    const tree = chapterTree(topic.id);
    uniqueIds(tree, topic.id);
    assert(hasText(tree, topic.title));
    for (const section of topic.sections) {
      assert.equal(headings(tree, section.title).length, 1, topic.id + ': repeated or missing heading ' + section.title);
      for (const point of section.points) assert.equal(all(tree, node => node.tag === 'li' && normalized(text(node)) === normalized(point)).length, 1, topic.id + ': repeated or missing original point: ' + point.slice(0, 50));
    }
  }
});
test('every enriched chapter renders one accessible diagram with intrinsic dimensions', () => {
  assert.equal(Object.keys(qa.D.enrichment.chapters).length, 14);
  for (const [id, chapter] of Object.entries(qa.D.enrichment.chapters)) {
    const tree = chapterTree(id);
    const images = all(tree, node => node.tag === 'img' && node.attrs.src === 'assets/figures/' + id + '.svg');
    assert.equal(images.length, 1, id + ': figure should be inserted once');
    assert.equal(images[0].attrs.alt, chapter.figure.alt);
    assert(Number(images[0].attrs.width) > 0 && Number(images[0].attrs.height) > 0, id + ': figure needs intrinsic dimensions');
    assert(all(tree, node => node.tag === 'a' && node.attrs.href === images[0].attrs.src).length, id + ': enlarged diagram link missing');
  }
});
test('existing active recall remains hidden until revealed and preserves original rating keys', () => {
  const tree = chapterTree('notes-01', true);
  const topic = qa.D.topics.find(item => item.id === 'notes-01');
  assert(!hasText(tree, topic.sections[0].points[0]), 'Original recall answer leaked before reveal');
  action('reveal', 'notes-01:0');
  assert(decode(main()).includes(topic.sections[0].points[0]), 'Original answer should render after reveal');
  action('recall-rating', 'notes-01:0|true');
  assert.equal(qa.meta['recall:notes-01:0'].mastered, true);
  action('reveal', 'notes-01:0');
  assert(!decode(main()).includes(topic.sections[0].points[0]), 'Original answer should hide again');
  action('recall', 'off');
});
test('chapter quiz filters questions and records correct and wrong answers', () => {
  qa.startQuiz('notes-07');
  // The folded quick-review topic 青光眼 (glaucoma) practises with its chapter (issue #114).
  const folded = new Set(qa.D.questions.filter(q => q.topicId === 'glaucoma').map(q => q.id));
  assert.equal(qa.S.ids.length, 55 + folded.size);
  assert(qa.S.ids.every(id => id.startsWith('notes-07-') || folded.has(id)));
  let question = qa.question();
  const label = q => '編輯難度：' + {basic: '基礎', moderate: '中等', advanced: '進階'}[q.difficulty] + '（未經作答資料校正）';
  assert(!main().includes('編輯難度'), 'no editorial clue before answering');
  change({name: 'answer', value: String(question.correctIndex)});
  action('submit');
  assert.equal(qa.entries['q:' + question.id].correct, true);
  assert(decode(main()).includes(question.explanation));
  assert(main().includes(label(question)), 'correct-answer feedback shows the editorial level');
  qa.startQuiz('notes-02'); question = qa.question();
  change({name: 'answer', value: String((question.correctIndex + 1) % question.options.length)});
  action('submit');
  assert(main().includes(label(question)), 'wrong-answer feedback also shows the editorial level');
  action('wrong');
  assert.equal(qa.S.ids.length, 1);
  assert.equal(qa.question().id, question.id);
});
test('v1, v2, and v3 imports retain old progress and recompute correctness', () => {
  for (const version of [1, 2, 3]) {
    const result = qa.mergeProgress({
      format: 'ophthalmology-prep-progress-v' + version,
      entries: {'q:q1': {choice: 2, correct: false, at}, 'topic:examination': {done: true, at},
        ['interview:' + qa.D.interview[0].id]: {draft: '既有口稿', ratings: [true, false, true, false, true], practiced: true, at}},
      meta: {'q:q1': {confidence: 2, note: 'old note', reason: 'knowledge', at}, 'recall:notes-13:0': {mastered: true, at}},
    });
    assert.equal(result.skipped, 0);
    assert.equal(qa.entries['q:q1'].correct, true);
    assert.equal(qa.meta['q:q1'].note, 'old note');
    assert.equal(qa.meta['recall:notes-13:0'].mastered, true);
  }
});
test('the retinal tear question credits subjective visual loss and regrades saved choices under the revised key', () => {
  const id = 'notes-10-k15', key = 'q:' + id;
  qa.startQuiz('notes-10', 'kaogu', id);
  const q = qa.question();
  assert.equal(q.id, id);
  assert.equal(q.correctIndex, 2);
  assert.match(q.options[2], /(?:自覺|主觀)視力下降/);
  for (const version of [1, 2, 3]) {
    for (const choice of [1, 2]) {
      const result = qa.mergeProgress({
        format: 'ophthalmology-prep-progress-v' + version,
        entries: {[key]: {choice, correct: choice === 1, at}},
        meta: {[key]: {note: 'saved note', at}},
      });
      assert.equal(result.skipped, 0);
      assert.equal(qa.entries[key].choice, choice);
      assert.equal(qa.entries[key].correct, choice === 2);
      assert.equal(qa.meta[key].note, 'saved note');
      qa.startQuiz('notes-10', 'wrong');
      assert.equal(qa.S.ids.includes(id), choice === 1);
    }
  }
  qa.startQuiz('notes-10', 'kaogu', id);
  change({name: 'answer', value: '2'});
  action('submit');
  assert.equal(qa.entries[key].correct, true);
  assert(main().includes('正確答案 C'));
  qa.startQuiz();
});
test('malformed imports and invalid IDs remain rejected', () => {
  assert.throws(() => qa.mergeProgress({format: 'wrong', entries: {}}));
  const result = qa.mergeProgress({format: 'ophthalmology-prep-progress-v3', entries: {'q:unknown': {choice: 0, at}, 'q:q1': {choice: 999, at}, bad: {}}, meta: {'recall:notes-13:999': {mastered: true, at}}});
  assert.equal(result.skipped, 4);
});
test('all 45 existing interviews render and clinical rehearsal completion persists', () => {
  for (const interview of qa.D.interview) {
    action('interview', interview.id);
    assert(decode(main()).includes(interview.title));
  }
  action('interview', 'notes-05-case-1'); action('iv-done');
  assert(qa.entries['interview:notes-05-case-1'].practiced);
});
test('every interview shows three persona sample answers that can be appended to the draft', () => {
  assert.equal(qa.D.interviewSamples.versions.length, 3);
  for (const interview of qa.D.interview) {
    action('interview', interview.id);
    const html = decode(main());
    const samples = qa.D.interviewSamples.answers[interview.id];
    assert.equal(samples.length, 3, interview.id);
    for (const text of samples) assert(html.includes(text), interview.id + ': sample answer missing');
    assert(html.includes(interview.clinical ? qa.D.interviewSamples.clinicalNote : qa.D.interviewSamples.note), interview.id + ': note missing');
  }
  action('interview', 'notes-05-case-1'); action('use-sample', '2');
  assert(qa.entries['interview:notes-05-case-1'].draft.includes(qa.D.interviewSamples.answers['notes-05-case-1'][2]));
});
test('all main views and workshop templates render', () => {
  for (const view of ['notebook', 'originals', 'quiz', 'learn', 'interview', 'workshop', 'plan', 'progress']) {
    action('tab', view); assert(main().length > 0); uniqueIds(parse(main()), view);
  }
  for (const item of qa.D.storySeeds) action('story-select', item.id);
  for (const item of qa.D.evidenceSeeds) action('evidence-select', item.id);
  action('workshop-mode', 'sources');
});
test('mobile menu toggles and closes on navigation', () => {
  action('nav-toggle'); assert(element('.rail').classList.contains('nav-open'));
  assert.equal(element('#nav-toggle').getAttribute('aria-expanded'), 'true');
  action('tab', 'quiz'); assert(!element('.rail').classList.contains('nav-open'));
  assert.equal(element('#nav-toggle').getAttribute('aria-expanded'), 'false');
});
test('public data excludes private originals and personal sources', () => {
  assert.equal(qa.D.originals.length, 0);
  assert.equal(qa.D.personalSources.length, 0);
  assert.equal(qa.D.notes.personalFacts.length, 0);
  assert(!element('#nav').innerHTML.includes('data-value="originals"'));
});

// Integrated teaching checks are below; use semantic content and actions, not styling.
function chapters() { return Object.entries(qa.D.enrichment.chapters); }
function eachObject(value, visit) {
  if (!value || typeof value !== 'object') return;
  visit(value);
  for (const child of Object.values(value)) eachObject(child, visit);
}
test('14 chapters each integrate all original sections and deep dives without omissions or duplicates', () => {
  for (const [id, chapter] of chapters()) {
    const topic = qa.D.topics.find(item => item.id === id);
    assert(chapter.integrated, id + ': integrated curriculum missing');
    const units = chapter.integrated.units;
    assert.equal(units.length, 3, id + ': three integrated units expected');
    assert.equal(new Set(units.map(unit => unit.id)).size, units.length, id + ': unit IDs repeat');
    assert.deepEqual(Array.from(units.flatMap(unit => unit.sectionIndexes)).sort((a, b) => a - b), Array.from(topic.sections, (_, index) => index), id + ': original sections must be covered once');
    assert.deepEqual(Array.from(units.flatMap(unit => unit.deepDiveIndexes)).sort((a, b) => a - b), Array.from(chapter.deepDive, (_, index) => index), id + ': deep dives must be covered once');
    assert.equal(units.filter(unit => unit.showFigure).length, 1, id + ': figure must belong to one unit');
    for (const unit of units) {
      assert.equal(unit.synthesis.length, 2, id + ': substantive synthesis should have two paragraphs');
      assert.equal(unit.decisions.length, 2, id + ': decision practice should include two rows');
    }
    assert.equal(chapter.integrated.case.steps.length, 3, id + ': sequential case needs three stages');
  }
});
test('every teaching citation resolves within its chapter and external resources remain safe links', () => {
  for (const [id, chapter] of chapters()) {
    const resourceIds = new Set(chapter.resources.map(resource => resource.id));
    assert.equal(resourceIds.size, chapter.resources.length, id + ': resource IDs repeat');
    eachObject(chapter, object => {
      if (!Object.hasOwn(object, 'sourceIds')) return;
      assert(Array.isArray(object.sourceIds) && object.sourceIds.length > 0, id + ': teaching source list is empty');
      for (const ref of object.sourceIds) assert(resourceIds.has(ref), id + ': unresolved source ' + ref);
    });
    const tree = chapterTree(id);
    for (const resource of chapter.resources) {
      assert.equal(new URL(resource.url).protocol, 'https:');
      const links = all(tree, node => node.tag === 'a' && node.attrs.href === resource.url);
      assert(links.length > 0, id + ': source link missing ' + resource.id);
      for (const link of links) {
        assert.equal(link.attrs.target, '_blank');
        assert(link.attrs.rel.split(/\s+/).includes('noopener'));
        assert(link.attrs.rel.split(/\s+/).includes('noreferrer'));
      }
    }
  }
});
test('all unit synthesis and decision practice appear in reading mode', () => {
  for (const [id, chapter] of chapters()) {
    const tree = chapterTree(id);
    assert(hasText(tree, chapter.integrated.framing), id + ': framing missing');
    for (const objective of chapter.integrated.objectives) assert(hasText(tree, objective), id + ': objective missing');
    for (const unit of chapter.integrated.units) {
      assert.equal(headings(tree, unit.title).length, 1, id + ': unit heading repeated or missing');
      for (const paragraph of unit.synthesis) assert(hasText(tree, paragraph), id + ': synthesis missing');
      for (const decision of unit.decisions) {
        for (const key of ['finding', 'interpretation', 'nextStep']) assert(hasText(tree, decision[key]), id + ': decision ' + key + ' missing');
      }
    }
    for (const dive of chapter.deepDive) {
      assert.equal(headings(tree, dive.heading).length, 1, id + ': deep dive repeated or missing');
      for (const paragraph of dive.paragraphs) assert(hasText(tree, paragraph), id + ': deep dive paragraph missing');
    }
  }
});
test('recall mode conceals all new synthesis, decision explanations, deep dives, and diagram captions', () => {
  for (const [id, chapter] of chapters()) {
    const tree = chapterTree(id, true);
    uniqueIds(tree, id + ' recall');
    for (const unit of chapter.integrated.units) {
      for (const paragraph of unit.synthesis) closedDetailsContaining(tree, paragraph, id + ' synthesis');
      for (const decision of unit.decisions) {
        closedDetailsContaining(tree, decision.interpretation, id + ' decision interpretation');
        closedDetailsContaining(tree, decision.nextStep, id + ' decision next step');
      }
    }
    for (const dive of chapter.deepDive) {
      for (const paragraph of dive.paragraphs) closedDetailsContaining(tree, paragraph, id + ' mechanism/exception');
    }
    closedDetailsContaining(tree, chapter.figure.caption, id + ' diagram caption');
    closedDetailsContaining(tree, chapter.oralChallenge.answer, id + ' oral answer');
    const image = all(tree, node => node.tag === 'img' && node.attrs.src === 'assets/figures/' + id + '.svg')[0];
    assert(image && ancestors(image).some(node => node.tag === 'details' && !Object.hasOwn(node.attrs, 'open')), id + ': diagram leaks the recalled concept');
  }
  action('recall', 'off');
});
test('all 42 sequential case answers begin concealed; later case stages are collapsed', () => {
  for (const [id, chapter] of chapters()) {
    for (const recall of [false, true]) {
      const tree = chapterTree(id, recall);
      const problem = chapter.integrated.case;
      assert(hasText(tree, problem.stem), id + ': case stem missing');
      problem.steps.forEach((step, index) => {
        closedDetailsContaining(tree, step.answer, id + ' case answer ' + index);
        closedDetailsContaining(tree, step.rationale, id + ' case rationale ' + index);
        if (index > 0) {
          closedDetailsContaining(tree, step.newInfo, id + ' later-case data ' + index);
          closedDetailsContaining(tree, step.prompt, id + ' later-case prompt ' + index);
        }
      });
    }
  }
  action('recall', 'off');
});
test('every cross-chapter connection exposes a working chapter action', () => {
  for (const [id, chapter] of chapters()) {
    const tree = chapterTree(id);
    for (const connection of chapter.integrated.connections) {
      assert(qa.D.topics.some(topic => topic.id === connection.topicId), id + ': unknown connected topic');
      const containingListItem = all(tree, node => node.tag === 'li' && hasText(node, connection.reason));
      assert.equal(containingListItem.length, 1, id + ': connection explanation missing or repeated');
      assert(all(containingListItem[0], node => node.tag === 'button' && node.attrs['data-action'] === 'learn-topic' && node.attrs['data-value'] === connection.topicId).length, id + ': connection button missing');
      action('learn-topic', connection.topicId);
      assert.equal(qa.S.learn, connection.topicId);
      assert(hasText(parse(main()), qa.D.topics.find(topic => topic.id === connection.topicId).title));
    }
  }
});
test('four symptom-based routes display their question and working ordered chapter actions', () => {
  qa.S.search = ''; qa.S.searchChapter = 'all'; action('tab', 'notebook');
  const tree = parse(main());
  const paths = qa.D.enrichment.learningPaths;
  assert(Array.isArray(paths) && paths.length === 4, 'Four learning routes expected');
  assert.equal(new Set(paths.map(route => route.id)).size, paths.length, 'Route IDs repeat');
  for (const route of paths) {
    assert(hasText(tree, route.title)); assert(hasText(tree, route.question));
    const container = all(tree, node => node.tag === 'article' && node.children.some(child => child.tag === 'h3' && hasText(child, route.title)));
    assert.equal(container.length, 1, 'Route should have one card: ' + route.id);
    const buttons = all(container[0], node => node.tag === 'button' && node.attrs['data-action'] === 'learn-topic');
    assert.deepEqual(buttons.map(node => node.attrs['data-value']), Array.from(route.topicIds), route.id + ': route chapter order changed');
    for (const button of buttons) {
      action(button.attrs['data-action'], button.attrs['data-value']);
      assert.equal(qa.S.learn, button.attrs['data-value']);
    }
  }
});
test('search indexes original material plus every new concept, resource, integrated case, and route', () => {
  const index = qa.notebookIndex();
  function indexed(value, label) {
    assert(index.some(item => normalized(item.title + ' ' + item.body).includes(normalized(value))), 'Unsearchable ' + label + ': ' + value.slice(0, 70));
  }
  for (const topic of qa.D.topics) for (const section of topic.sections) indexed(section.title, 'original section');
  for (const [id, chapter] of chapters()) {
    indexed(chapter.figure.title, id + ' figure'); indexed(chapter.figure.caption, id + ' caption');
    for (const dive of chapter.deepDive) {
      indexed(dive.heading, id + ' mechanism title');
      for (const paragraph of dive.paragraphs) indexed(paragraph, id + ' mechanism paragraph');
    }
    indexed(chapter.oralChallenge.question, id + ' oral question'); indexed(chapter.oralChallenge.answer, id + ' oral answer');
    for (const resource of chapter.resources) { indexed(resource.title, id + ' resource title'); indexed(resource.note, id + ' resource note'); }
    const integrated = chapter.integrated;
    indexed(integrated.framing, id + ' framing');
    for (const objective of integrated.objectives) indexed(objective, id + ' objective');
    for (const unit of integrated.units) {
      indexed(unit.title, id + ' unit title');
      for (const paragraph of unit.synthesis) indexed(paragraph, id + ' synthesis');
      for (const decision of unit.decisions) for (const key of ['finding', 'interpretation', 'nextStep']) indexed(decision[key], id + ' decision ' + key);
    }
    indexed(integrated.case.title, id + ' case title'); indexed(integrated.case.stem, id + ' case stem');
    for (const step of integrated.case.steps) for (const key of ['newInfo', 'prompt', 'answer', 'rationale']) indexed(step[key], id + ' case ' + key);
    for (const connection of integrated.connections) indexed(connection.reason, id + ' connection');
  }
  for (const route of qa.D.enrichment.learningPaths) { indexed(route.title, 'route title'); indexed(route.question, 'route question'); }
});
test('search interaction finds newly written integrated content', () => {
  const paragraph = chapters()[0][1].integrated.units[0].synthesis[0];
  const query = paragraph.slice(0, 12);
  action('tab', 'notebook');
  element('#notebook-search').value = query; element('#notebook-chapter').value = 'all';
  action('notebook-search');
  assert(decode(main()).includes(query), 'New integrated prose not returned by search action');
});

test('no chapter page states the same teaching sentence twice', () => {
  const sentences = text => String(text).match(/[^。！？；]+[。！？；]?/g) || [];
  const norm = text => text.replace(/[\s，。、；：:,.()（）「」『』【】!?！？\-—·/／]+/g, '').toLowerCase();
  for (const [id, chapter] of chapters()) {
    const topic = qa.D.topics.find(item => item.id === id);
    const coverage = qa.D.coverage.chapters[id];
    assert(coverage, id + ': explainer coverage missing');
    const blocks = [];
    topic.sections.forEach((section, i) => section.points.forEach(point => blocks.push(['key point ' + i, false, point])));
    for (const unit of chapter.integrated.units) unit.synthesis.forEach((p, k) => blocks.push([unit.id + ' synthesis ' + k, true, p]));
    chapter.deepDive.forEach((dive, i) => dive.paragraphs.forEach((p, k) => blocks.push(['deep dive ' + i + '.' + k, true, p])));
    for (const entry of coverage.entries) [...entry.keyPoints, entry.clinicalLink, entry.pitfall].forEach((p, k) => blocks.push([entry.id + ' explainer ' + k, true, p]));
    const seen = new Map();
    for (const [label, written, text] of blocks) {
      for (const sentence of sentences(text)) {
        const key = norm(sentence);
        if (key.length < 12) continue;
        const first = seen.get(key);
        if (first && first[0] !== label) assert(!(written || first[1]), `${id}: "${sentence}" in ${label} repeats ${first[0]}`);
        if (!first) seen.set(key, [label, written]);
      }
    }
  }
});

async function finish() {
  try {
    qa.exportProgress();
    const exported = JSON.parse(await blobs.at(-1).text());
    assert.equal(exported.format, 'ophthalmology-prep-progress-v3');
    assert.equal(exported.entries['q:q1'].choice, 2);
    assert.equal(exported.meta['q:q1'].note, 'old note');
    assert.equal(exported.meta['recall:notes-13:0'].mastered, true);
    results.push({name: 'export retains v3 schema, original answers, and original recall keys', pass: true});
  } catch (error) {
    results.push({name: 'export retains v3 schema, original answers, and original recall keys', pass: false, message: error.message});
  }
  const report = {test_kind: 'JavaScript state and template checks using a mock DOM; not browser or visual QA', passed: results.filter(result => result.pass).length, failed: results.filter(result => !result.pass).length, results};
  console.log(JSON.stringify(report, null, 2));
  if (report.failed) process.exitCode = 1;
}
finish().catch(error => { console.error(error); process.exitCode = 1; });
