// Exact duplicate and answer-conflict checks for the four ophthalmology banks.
// Compare answer text, never the displayed letter. Broader paraphrases need review.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

function normalize(text) {
  assert.equal(typeof text, 'string');
  // Fold width, not superscripts, signs, decimal points, case or units.
  return text.normalize('NFC')
    .replace(/[！-～]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/−/g, '-').replace(/[\u200b\ufeff]/g, '')
    .trim().replace(/\s+/g, ' ').replace(/[?。]+$/u, '').trim();
}

function item(q) {
  assert(Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 4, q.id);
  const options = Array.from(q.options, o => normalize(typeof o === 'string' ? o : o.text));
  const stem = normalize(q.stem);
  assert(q.id && stem && options.length === 4 && options.every(Boolean), q.id);
  assert.equal(new Set(options).size, 4, q.id);
  return {id: q.id, stem, key: options[q.correctIndex], options};
}

function collisions(questions) {
  const grouped = new Map(), found = [], ids = new Set();
  for (const q of questions) {
    const current = item(q);
    assert(!ids.has(current.id), 'Repeated question ID ' + current.id);
    ids.add(current.id);
    // Identical labels can refer to distinct source figures for image-dependent questions.
    const prompt = JSON.stringify([current.stem, q.requiresImage ? (q.sourceQuestionKey || q.id) : null]);
    const group = grouped.get(prompt) || [];
    for (const prev of group) {
      // A generic prompt can legitimately ask about different sets of statements.
      if (prev.key === current.key) {
        found.push(['duplicate', prev.id, current.id]);
      } else if (prev.options.includes(current.key) && current.options.includes(prev.key)) {
        found.push(['conflicting answers', prev.id, current.id]);
      }
    }
    group.push(current);
    grouped.set(prompt, group);
  }
  return found;
}

function banks(root, core) {
  const read = name => JSON.parse(fs.readFileSync(path.join(root, 'content/textbook-depth', name + '.json'), 'utf8')).questions;
  const bcsc = Array.from({length: 13}, (_, i) => read('bcsc-s' + String(i + 1).padStart(2, '0'))).flat();
  const hard = read('advanced-practice'), cases = read('additional-practice');
  assert.deepEqual([core.length, bcsc.length, hard.length, cases.length], [535, 540, 144, 120]);
  return [...core, ...bcsc, ...hard, ...cases];
}

if (require.main === module) {
  const root = path.join(__dirname, '..');
  const html = require('./page-assets.cjs').readPage(path.join(root, 'index.html'));
  const core = JSON.parse(html.match(/<script type="application\/json" id="course-data">([\s\S]*?)<\/script>/)[1]).questions;
  const questions = banks(root, core);
  assert.deepEqual(collisions(questions), []);
  console.log(questions.length + ' questions checked for exact duplicates and conflicting answer text.');
}
module.exports = {banks, collisions, item};
