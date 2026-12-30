"""Verify and reconstruct the exact ophthalmology payload without executing any scripts."""
import base64
import hashlib
import json
import re
from pathlib import Path


PARTS = {'oph-lessons': ('enrichment', 'coverage'),
         'oph-interview': ('interviewSamples', 'interviewDetailed'),
         'oph-clinical': ('pbl', 'workflows')}


def restore_course(page, course, asset_dir):
    match = re.search(r'<script type="application/json" id="oph-parts">(.*?)</script>', page, re.S)
    if not match:
        return course
    manifest = json.loads(match.group(1))
    for name, keys in PARTS.items():
        meta = manifest['assets'][name]
        script = (Path(asset_dir) / (name + '.js')).read_bytes()
        prefix = b'document.currentScript.ophPart='
        sri = 'sha256-' + base64.b64encode(hashlib.sha256(script).digest()).decode()
        if sri != meta['integrity'] or not script.startswith(prefix) or not script.endswith(b';\n'):
            raise ValueError('Broken course asset: ' + name)
        sid, digest, raw = json.loads(script[len(prefix):-2])
        if sid != name or digest != meta['assetSha256'] or hashlib.sha256(raw.encode()).hexdigest() != digest:
            raise ValueError('Wrong course asset: ' + name)
        fields = json.loads(raw)
        if tuple(fields) != keys:
            raise ValueError('Invalid course fields: ' + name)
        for key in keys:
            label = json.dumps(key) + ': '
            if course.count(label + 'null') != 1:
                raise ValueError('Missing or duplicate course field: ' + key)
            course = course.replace(label + 'null', label + fields[key], 1)
    if hashlib.sha256(course.encode()).hexdigest() != manifest['complete']:
        raise ValueError('Reconstructed course differs from the original')
    return course
