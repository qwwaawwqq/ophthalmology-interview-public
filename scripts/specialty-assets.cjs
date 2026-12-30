// Read the exact generated course JSON in synchronous VM tests. The loader itself
// is exercised separately in test-specialty.cjs with the unexpanded manifests.
'use strict';
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

function fullCourse(blocks, indexPath) {
  let raw = blocks['course-data'];
  assert(raw, 'missing ophthalmology course');
  if (!blocks['oph-parts']) return raw; // The offline build already embeds the full course.
  const manifest = JSON.parse(blocks['oph-parts']);
  const parts = {'oph-lessons': ['enrichment', 'coverage'], 'oph-interview': ['interviewSamples', 'interviewDetailed'], 'oph-clinical': ['pbl', 'workflows']};
  for (const [name, keys] of Object.entries(parts)) {
    const meta = manifest.assets[name];
    const script = fs.readFileSync(path.join(path.dirname(indexPath), 'assets/specialty', name + '.js'), 'utf8');
    assert.equal('sha256-' + crypto.createHash('sha256').update(script).digest('base64'), meta.integrity, name + ' integrity');
    const match = script.match(/^document\.currentScript\.ophPart=(.*);\n$/);
    assert(match, name + ' asset wrapper');
    const [id, digest, payload] = JSON.parse(match[1]);
    assert.equal(id, name);
    assert.equal(digest, meta.assetSha256);
    assert.equal(crypto.createHash('sha256').update(payload).digest('hex'), digest, name + ' payload hash');
    const fields = JSON.parse(payload);
    assert.deepEqual(Object.keys(fields), keys);
    for (const key of keys) {
      const label = JSON.stringify(key) + ': ';
      assert.equal(raw.split(label+'null').length, 2, 'one placeholder for ' + key);
      raw = raw.replace(label+'null', () => label+fields[key]);
    }
  }
  assert.equal(crypto.createHash('sha256').update(raw).digest('hex'), manifest.complete, 'complete ophthalmology payload');
  return raw;
}

function resolveCourse(html, indexPath) {
  const blocks = {};
  for (const [, id, raw] of html.matchAll(/<script type="application\/json" id="(course-data|oph-parts)">([\s\S]*?)<\/script>/g)) {
    assert(!blocks[id], 'one block for ' + id);
    blocks[id] = raw;
  }
  return fullCourse(blocks, indexPath);
}

function resolveBlocks(blocks, indexPath) {
  blocks['course-data'] = fullCourse(blocks, indexPath);
  for (const [key, value] of Object.entries(blocks)) {
    if (!/^course-data-[a-z0-9]+$/.test(key)) continue;
    const sid = key.slice('course-data-'.length);
    const manifest = JSON.parse(value);
    assert.deepEqual(Object.keys(manifest).sort(), ['assetSha256', 'integrity'], key + ' must be a manifest');
    const script = fs.readFileSync(path.join(path.dirname(indexPath), 'assets/specialty', sid + '.js'), 'utf8');
    assert.equal('sha256-' + crypto.createHash('sha256').update(script).digest('base64'), manifest.integrity, key + ' integrity');
    const match = script.match(/^window\.OphSpecialtyAsset=(.*);\n$/);
    assert(match, key + ' asset wrapper');
    const [id, digest, raw] = JSON.parse(match[1]);
    assert.equal(id, sid);
    assert.equal(digest, manifest.assetSha256);
    assert.equal(crypto.createHash('sha256').update(raw).digest('hex'), digest, key + ' payload hash');
    blocks[key] = raw;
  }
}

module.exports = {resolveBlocks, resolveCourse};
