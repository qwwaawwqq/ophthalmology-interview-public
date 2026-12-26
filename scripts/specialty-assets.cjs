// Read the exact generated course JSON in synchronous VM tests. The loader itself
// is exercised separately in test-specialty.cjs with the unexpanded manifests.
'use strict';
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

function resolveBlocks(blocks, indexPath) {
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

module.exports = {resolveBlocks};
