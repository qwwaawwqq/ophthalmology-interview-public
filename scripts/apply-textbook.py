#!/usr/bin/env python3
"""Apply small, idempotent hooks to the current app without replacing its payload."""
import argparse
import base64
import hashlib
import json
import datetime as dt
from pathlib import Path
import re
import shutil

from page_assets import read_page, write_page

ROOT = Path(__file__).resolve().parents[1]


def once(text, old, new):
    if new in text: return text
    if text.count(old) != 1: raise ValueError('Textbook insertion anchor changed: ' + old[:75])
    return text.replace(old, new, 1)


def editorial_difficulty(bank, sources, expected, pattern):
    """Validate the display table against the original questions, independently of training metadata."""
    def unique_ids(pairs):
        out = {}
        for key, value in pairs:
            if key in out:
                raise ValueError(f'Duplicate {bank} difficulty id: {key}')
            out[key] = value
        return out

    content = ROOT / 'content'
    ratings = json.loads((content / f'{bank}-difficulty.json').read_text(encoding='utf-8'),
                         object_pairs_hook=unique_ids)
    if not isinstance(ratings, dict):
        raise ValueError(f'{bank} difficulty must map question ids to levels')
    ids = set()
    for source in sources:
        volume = json.loads((ROOT / source).read_text(encoding='utf-8'))
        for question in volume['questions']:
            qid = question['id']
            if qid in ids or not re.fullmatch(pattern, qid):
                raise ValueError(f'Duplicate or invalid {bank} question id: {qid}')
            ids.add(qid)
    if len(ids) != expected or ids != ratings.keys():
        raise ValueError(f'Expected {expected} {bank} ratings, found {len(ids)} source ids, '
                         f'missing {sorted(ids - ratings.keys())}, unknown {sorted(ratings.keys() - ids)}')
    for qid, value in ratings.items():
        if value not in ('basic', 'moderate', 'advanced'):
            raise ValueError(f'Invalid {bank} difficulty for {qid}')
    return json.dumps(ratings, sort_keys=True, separators=(',', ':'))



ATLAS_DIR = ROOT / 'assets/atlas'
CHAPTER_DIR = ROOT / 'assets/textbook'
PRACTICE_DIR = ROOT / 'assets/textbook-quiz'
PAPER_DIR = ROOT / 'assets/textbook-practice'
WORKBOOK_DIR = ROOT / 'assets/textbook-workbook'
PRACTICE_SIZE = 8
MANIFEST = ROOT / 'content/textbook-manifest.json'


def reader_mirror():
    """Pin the reader fallback to its bytes. Keep the same depth for relative book URLs."""
    manifest = json.loads(MANIFEST.read_bytes())
    # A chapter may be ready before either app asset. Encode the answer key
    # and editorial level in one digit per question in canonical book order.
    early = {}
    atlas = atlas_assets()[0]
    levels = json.loads((ROOT / 'content/bcsc-difficulty.json').read_text())
    for item in manifest['books']:
        key = item['bookId']
        questions = json.loads((ROOT / item['file']).read_text())['questions']
        digits = ''.join(format(q['correctIndex'] * 3 + ('basic', 'moderate', 'advanced').index(levels[q['id']]), 'x')
                         for q in questions)
        quiz = ROOT / 'content/quiz' / (key + '.json')
        early[key] = [digits, hashlib.sha256(quiz.read_bytes()).hexdigest()[:16], atlas[key]['units'], atlas[key]['file'].split('?v=')[1]]
        # Most IDs are sequential review questions. Pin the inline questions too.
        inline = {i: q['id'] for i, q in enumerate(questions) if q['id'] != f'{key}-rq{i+1:03}'}
        if inline:
            early[key].append(inline)
    template = (ROOT / 'scripts/textbook-depth.js').read_text()
    left, right = '/* chapter-index:start */', '/* chapter-index:end */'
    if template.count(left) != 1 or template.count(right) != 1:
        raise ValueError('Missing reader startup index')
    data = json.dumps(early, separators=(',', ':'))
    source = (template.split(left)[0] + left + data + right + template.split(right)[1]).encode()
    return ROOT / 'assets' / f'reader-{hashlib.sha256(source).hexdigest()}.js', source


def chapter_assets():
    """Derive chapter and initial practice files, retaining the canonical order and chapter-scoped updates."""
    files = {}
    directory = MANIFEST.read_bytes()
    catalog_version = hashlib.sha256(directory).hexdigest()[:16]
    for item in json.loads(directory)['books']:
        key = item['bookId']
        raw = (ROOT / item['file']).read_bytes()
        book = json.loads(raw)
        if (key != book['bookId'] or item['source'] != book['source']
                or item['coverage'] != book['coverage']['summary']
                or len(item['chapters']) != len(book['chapters'])):
            raise ValueError(f'Book does not match the reading directory: {key}')
        version = hashlib.sha256(raw).hexdigest()[:16]
        # Every group includes the original page map, so a deep link can open
        # any group directly and a compact fallback retains its figure references.
        questions = book['questions']
        if [q['id'] for q in questions] != [q['sourceQuestionKey'] for q in item['sourceQuestions']]:
            raise ValueError(f'Question order does not match the directory: {key}')
        units = {u['id']: u for c in book['chapters'] for u in c['units']}
        pages = {q['id']: list(dict.fromkeys(
            clue['pdfPage'] for uid in q['unitIds'] for clue in units[uid].get('imageClues', [])
        )) for q in questions}
        # The learner can turn pages and submit every question without its
        # explanations. Keep answer keys tied to the canonical option order.
        if any(q['readiness'] != 'ready' or len(q['options']) != 4 for q in questions):
            raise ValueError(f'Unready practice question: {key}')
        fields = ('id', 'correctIndex', 'readiness', 'chapterIds', 'unitIds',
                  'sourceRefs', 'imageStatus', 'requiresImage', 'stem')
        paper = dict(version=f'{version}-{catalog_version}-p1', book=item, pages=pages,
                     questions=[dict({k: q[k] for k in fields}, options=[o['text'] for o in q['options']])
                                for q in questions],
                     clinicalUpdates=[x for x in book.get('clinicalUpdates', []) if x.get('questionIds')])
        files[PAPER_DIR / f'{key}.json'] = (json.dumps(paper, ensure_ascii=False, separators=(',', ':')) + '\n').encode('utf-8')
        # The full workbook reuses the page map and all authored question
        # fields. Keep the lighter paper and individual groups for recovery.
        workbook = dict(paper, version=f'{version}-{catalog_version}-p2', questions=questions)
        files[WORKBOOK_DIR / f'{key}.json'] = (json.dumps(workbook, ensure_ascii=False, separators=(',', ':')) + '\n').encode('utf-8')
        for offset in range(0, len(questions), PRACTICE_SIZE):
            group = questions[offset:offset + PRACTICE_SIZE]
            suffix = f'-q{offset+1:03d}' if offset else ''
            ids = {q['id'] for q in group}
            updates = [x for x in book.get('clinicalUpdates', []) if ids.intersection(x.get('questionIds', []))]
            part = dict(version=f'{version}-g{PRACTICE_SIZE}', offset=offset, questions=group,
                        clinicalUpdates=updates, pages=pages)
            files[PRACTICE_DIR / f'{key}{suffix}.json'] = (json.dumps(part, ensure_ascii=False, separators=(',', ':')) + '\n').encode('utf-8')
        # A direct chapter can start reading and grading even when neither
        # volume download nor the catalog responds. Keep the same source order.
        starter = dict(workbook, questions=questions[:1], clinicalUpdates=[
            x for x in paper['clinicalUpdates'] if questions[0]['id'] in x['questionIds']])
        for row, chapter in zip(item['chapters'], book['chapters']):
            cid = chapter['id']
            if (not re.fullmatch(r'bcsc-s(?:0[1-9]|1[0-3])-ch\d{3}', cid)
                    or not cid.startswith(key + '-') or any(row[k] != chapter[k] for k in ('id', 'number', 'title'))):
                raise ValueError(f'Chapter does not match the reading directory: {cid}')
            path = CHAPTER_DIR / f'{cid}.json'
            if path in files:
                raise ValueError(f'Duplicate chapter id: {cid}')
            updates = [x for x in book.get('clinicalUpdates', []) if cid in x.get('chapterIds', [])]
            data = dict(version=version, chapter=chapter, clinicalUpdates=updates, starter=starter)
            files[path] = (json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n').encode('utf-8')
    return files


def atlas_assets():
    """Split the reviewed figure pack into one file per volume, without changing any figure."""
    pack = json.loads((ROOT / 'content/textbook-depth/visual-atlas.json').read_text(encoding='utf-8'))
    index, files = {}, {}
    for volume in pack['volumes']:
        key = volume['bookId']
        if not re.fullmatch(r'bcsc-s(?:0[1-9]|1[0-3])', key) or key in index:
            raise ValueError(f'Duplicate or invalid atlas volume: {key}')
        path = ATLAS_DIR / f'{key}.json'
        data = {'schemaVersion': pack['schemaVersion'], 'id': pack['id'], 'volume': volume}
        files[path] = (json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n').encode('utf-8')
        version = hashlib.sha256(files[path]).hexdigest()[:16]
        index[key] = {'file': f'assets/atlas/{key}.json?v={version}', 'units': len(volume['units'])}
    if len(index) != 13:
        raise ValueError('Expected 13 atlas volumes')
    return index, files


def build(html):
    atlas_version = hashlib.sha256((ROOT / 'scripts/textbook-atlas.js').read_bytes()).hexdigest()[:12]
    html = re.sub(r'<script src="scripts/textbook-atlas\.js\?v=[\w-]+" defer></script>\n', '', html)
    # Normalize our versioned URLs before the existing idempotent hook pass.
    mirror, reader_source = reader_mirror()
    version = hashlib.sha256(reader_source).hexdigest()[:12]
    html = re.sub(r'scripts/textbook-depth\.js\?v=[\w-]+', 'scripts/textbook-depth.js', html)
    style_version = hashlib.sha256((ROOT / 'scripts/textbook-depth.css').read_bytes()).hexdigest()[:12]
    html = re.sub(r'scripts/textbook-depth\.css\?v=[\w-]+', 'scripts/textbook-depth.css', html)
    result = html if '<script src="scripts/textbook-depth.js"' in html else once(html, '</head>', '<link rel="stylesheet" href="scripts/textbook-depth.css">\n<script src="scripts/textbook-depth.js" defer></script>\n</head>')
    if "['textbook','▥','原文書進階']" not in result: result = once(result, 'const navs=[', "const navs=[['textbook','▥','原文書進階'],")
    if "['閱讀',['study','textbook'" not in result: result = once(result, "['閱讀',['cram','notebook','learn','links']]", "['閱讀',['textbook','cram','notebook','learn','links']]")
    if 'textbook:textbookPage' not in result: result = once(result, 'sync:syncPage,cram:cramPage}', 'sync:syncPage,cram:cramPage,textbook:textbookPage}')
    old = "if(S.tab==='cram'&&window.OphCram)window.OphCram.mount(document.getElementById('cram-root'));}"
    new = old[:-1] + "if(S.tab==='textbook'&&window.OphTextbook)window.OphTextbook.mount(document.getElementById('textbook-root'));}"
    if "if(S.tab==='textbook'&&window.OphTextbook)" not in result: result = once(result, old, new)
    if 'const study=studyEntry(key,v)' not in result: result = once(result, 'function validateEntry(key,v){const extra=practiceEntry(key,v);', 'function validateEntry(key,v){const textbook=textbookEntry(key,v);if(textbook!==undefined)return textbook;const extra=practiceEntry(key,v);')
    bridge = (ROOT / 'scripts/textbook-bridge.js').read_text().strip()
    manifest_bytes = MANIFEST.read_bytes()
    manifest = json.loads(manifest_bytes)
    marker = "/* manifest-version */''"
    if bridge.count(marker) != 1:
        raise ValueError('Missing or duplicated manifest version marker')
    bridge = bridge.replace(marker, json.dumps(hashlib.sha256(manifest_bytes).hexdigest()[:16]))
    books = [book['file'] for book in manifest['books']]
    extras = ['content/textbook-depth/advanced-practice.json', 'content/textbook-depth/additional-practice.json']
    for bank, sources, expected, pattern in [
        ('bcsc', books, 540, r'bcsc-s(?:0[1-9]|1[0-3])-(?:rq|ch\d{3}-iq)\d{3}'),
        ('extra', extras, 264, r'extra-\d{8}-q\d{3}'),
    ]:
        marker = '/* ' + bank + '-difficulty */{}'
        if bridge.count(marker) != 1:
            raise ValueError(f'Missing or duplicated {bank} difficulty marker')
        bridge = bridge.replace(marker, editorial_difficulty(bank, sources, expected, pattern))
    marker = '/* atlas-index */{}'
    if bridge.count(marker) != 1:
        raise ValueError('Missing or duplicated atlas index marker')
    bridge = bridge.replace(marker, json.dumps(atlas_assets()[0], sort_keys=True, separators=(',', ':')))
    if '/* textbook-bridge:start */' in result:
        result = re.sub(r'/\* textbook-bridge:start \*/.*?/\* textbook-bridge:end \*/', lambda _: bridge, result, count=1, flags=re.S)
    else:
        result = once(result, 'function render(){', bridge + '\nfunction render(){')
    result = study_hooks(result)
    end = '\nrender();\n})();\n</script>'
    result = once(result, end, '\nif(resumeTextbook())return;' + end)
    if 'scripts/textbook-atlas.css?v=volume-atlas-20261028' not in result:
        result = once(result, '<link rel="stylesheet" href="scripts/textbook-depth.css">', '<link rel="stylesheet" href="scripts/textbook-depth.css">\n<link rel="stylesheet" href="scripts/textbook-atlas.css?v=volume-atlas-20261028">')
    # Start real, versioned requests only when the URL specifies a BCSC book.
    def fingerprint(data):
        return hashlib.sha256(data).hexdigest()[:16]
    versions = {b['bookId']: fingerprint((ROOT / b['file']).read_bytes()) for b in manifest['books']}
    # Preserve the original URLs and let the parser discover both optional
    # tools after the course. Other direct links still preload the same URLs in head.
    secondary = []
    for name in ('written-qa', 'tutor'):
        tags = re.findall(r'<script src="scripts/(' + name + r'\.js(?:\?v=[\w-]+)?)" defer></script>\n', result)
        if len(tags) != 1:
            raise ValueError(f'Expected one deferred {name} script')
        secondary.append(tags[0])
        result = result.replace(f'<script src="scripts/{tags[0]}" defer></script>\n', '')
    footer = ''.join(f'<script src="scripts/{file}" defer></script>\n' for file in secondary)
    result = once(result, '</body>', footer + '</body>')
    warm = (ROOT / 'scripts/textbook-warm.js').read_text().strip()
    warm = warm.replace('/* secondary-scripts */[]', json.dumps(secondary))
    warm = warm.replace('/* textbook-versions */{}', json.dumps(versions, separators=(',', ':')))
    reader_hash = hashlib.sha256(reader_source).digest()
    warm = warm.replace('READER_MIRROR', mirror.relative_to(ROOT).as_posix())
    warm = warm.replace('READER_INTEGRITY', 'sha256-' + base64.b64encode(reader_hash).decode())
    warm = warm.replace('MANIFEST_VERSION', fingerprint(manifest_bytes)).replace('READER_VERSION', version)
    result = re.sub(r'<script id="textbook-warm">.*?</script>\n', '', result, count=1, flags=re.S)
    result = once(result, '<title>', '<script id="textbook-warm">\n' + warm + '\n</script>\n<title>')
    # The reader can open books before the optional atlas script. Keep it
    # out of the homepage's initial transfer, but prioritize textbook links.
    atlas_url = f'scripts/textbook-atlas.js?v={atlas_version}'
    hint = """<script id="textbook-atlas-preload">
if (/^#(?:tab-)?textbook(?:-|$)/.test(location.hash) && location.protocol !== 'file:') {
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'script';
  link.href = '%s';
  document.head.append(link);
}
</script>""" % atlas_url
    result = re.sub(r'<script id="textbook-atlas-preload">.*?</script>\n', '', result, count=1, flags=re.S)
    anchor = '<link rel="stylesheet" href="scripts/textbook-atlas.css?v=volume-atlas-20261028">'
    result = once(result, anchor, anchor + '\n' + hint)
    result = once(result, '</body>', f'<script src="{atlas_url}" defer></script>\n</body>')
    return result.replace('href="scripts/textbook-depth.css"', f'href="scripts/textbook-depth.css?v={style_version}"').replace('src="scripts/textbook-depth.js"', f'src="scripts/textbook-depth.js?v={version}"')


def study_hooks(result):
    # SRS and first-answer rewards must be ready as soon as the quiz can accept clicks.
    # Keep the standalone source authoritative and the inline copy after the course data.
    result = result.replace('<script src="scripts/study-srs.js" defer></script>\n', '')
    result = re.sub(r'<script id="study-srs">.*?</script>\n?', '', result, flags=re.S)
    study = (ROOT / 'scripts/study-srs.js').read_text().strip()
    if '</script' in study.lower():
        raise ValueError('study-srs.js must not contain a closing script tag')
    boot = '<script>(function startCourse(loadedCourse){'
    result = once(result, boot, '<script id="study-srs">\n' + study + '\n</script>\n' + boot)
    result = once(result, "const navs=[['textbook'", "const navs=[['study','↻','今日複習'],['textbook'")
    result = once(result, "['閱讀',['textbook','cram'", "['閱讀',['study','textbook','cram'")
    result = once(result, 'textbook:textbookPage}', 'textbook:textbookPage,study:studyPage}')
    old="if(S.tab==='textbook'&&window.OphTextbook)window.OphTextbook.mount(document.getElementById('textbook-root'));}"
    result=once(result, old, old[:-1]+"if(S.tab==='study'&&window.OphStudy)window.OphStudy.mount(document.getElementById('study-root'));}")
    result=once(result, 'function validateEntry(key,v){const textbook=', 'function validateEntry(key,v){const study=studyEntry(key,v);if(study!==undefined)return study;const textbook=')
    bridge=(ROOT/'scripts/study-bridge.js').read_text().strip()
    if '/* study-bridge:start */' in result:
        result=re.sub(r'/\* study-bridge:start \*/.*?/\* study-bridge:end \*/',lambda _:bridge,result,count=1,flags=re.S)
    else:result=once(result,'function render(){',bridge+'\nfunction render(){')
    result=once(result,'function render(){',"function render(){window.OphStudy?.context(S.tab==='quiz'&&question()?'shared':null,S.tab==='quiz'&&question()?question().id:null);")
    result=once(result,"putMeta('q:'+q.id,{confidence:S.confidence});render();break;}","putMeta('q:'+q.id,{confidence:S.confidence});window.OphStudy?.commit('shared',q.id,value.correct);render();break;}")
    result=once(result,":feedback(q,response)}",":feedback(q,response)+(window.OphStudy?.ratingHtml('shared',q.id)||'')}")
    result=once(result,"function startQuiz(topic='all',mode='all',first=null){","function startQuiz(topic='all',mode='all',first=null){window.OphStudy?.leave();")
    result=once(result,"(mode==='uncertain'&&entries['q:'+q.id]&&meta['q:'+q.id]?.confidence===1)","(mode==='due'&&srsDueNow(entries['study:srs:shared:'+q.id]))||(mode==='srs-weak'&&srsWeakEntry(entries['study:srs:shared:'+q.id]))||(mode==='uncertain'&&entries['q:'+q.id]&&meta['q:'+q.id]?.confidence===1)")
    result=once(result,"S.mode==='wrong'?'錯題再練':S.mode==='uncertain'?'不確定題再練':'筆試練習'","S.mode==='wrong'?'錯題再練':S.mode==='uncertain'?'不確定題再練':S.mode==='due'?'到期複習':S.mode==='srs-weak'?'SRS 弱項再練':'筆試練習'")
    result=once(result,"<option value=\"uncertain\" ${S.mode==='uncertain'?'selected':''}>不確定的題目</option></select>","<option value=\"uncertain\" ${S.mode==='uncertain'?'selected':''}>不確定的題目</option><option value=\"due\" ${S.mode==='due'?'selected':''}>到期複習（SRS）</option><option value=\"srs-weak\" ${S.mode==='srs-weak'?'selected':''}>SRS 弱項</option></select>")
    result=once(result,"S.mode==='wrong'?'先完成一輪練習，錯題會出現在這裡。':S.mode==='uncertain'?'選擇「還不確定」後提交答案，就能在這裡再練一次。':'這個主題可先從主動複習開始。'","S.mode==='wrong'?'先完成一輪練習，錯題會出現在這裡。':S.mode==='uncertain'?'選擇「還不確定」後提交答案，就能在這裡再練一次。':S.mode==='due'?'目前沒有到期的複習題目；作答並評分熟悉度後，到期題會出現在這裡。':S.mode==='srs-weak'?'目前沒有 SRS 弱項（答錯、重來或微卡題目會出現在這裡）。':'這個主題可先從主動複習開始。'")
    result=once(result,'function moveQuestion(n){','function moveQuestion(n){window.OphStudy?.leave();')
    result=once(result,"case'retry':delete S.round[question().id];","case'retry':window.OphStudy?.leave();delete S.round[question().id];")
    # Import/cloud merges invalidate an in-flight familiarity action.
    marker=re.search(r'function mergeProgress\(([^)]*)\)\{',result)
    if marker and not result[marker.end():].startswith('window.OphStudy?.leave();'):
        result=result[:marker.end()]+'window.OphStudy?.leave();'+result[marker.end():]
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    path = ROOT / 'index.html'
    original = read_page(path)
    result = build(original)
    files = atlas_assets()[1]
    files.update(chapter_assets())
    mirror, reader_source = reader_mirror()
    files[ROOT / 'scripts/textbook-depth.js'] = reader_source
    files[mirror] = reader_source
    stale = [p for p, data in files.items() if not p.is_file() or p.read_bytes() != data]
    if args.check:
        if stale: raise SystemExit('Textbook assets are not current: ' + ', '.join(p.name for p in stale))
        if result != original: raise SystemExit('Textbook hooks are not built into index.html')
        print('Textbook hooks current; no payload or unrelated blocks changed.')
        return
    ATLAS_DIR.mkdir(parents=True, exist_ok=True)
    CHAPTER_DIR.mkdir(parents=True, exist_ok=True)
    PRACTICE_DIR.mkdir(parents=True, exist_ok=True)
    PAPER_DIR.mkdir(parents=True, exist_ok=True)
    WORKBOOK_DIR.mkdir(parents=True, exist_ok=True)
    for asset in stale: asset.write_bytes(files[asset])
    if result != original:
        stamp = dt.datetime.now(dt.timezone.utc).strftime('%Y%m%d-%H%M%S-%f')
        shutil.copy2(path, path.with_name(path.name + '.bak-' + stamp))
        write_page(path, result)
    print('Textbook hooks built. Chapter, quiz and atlas files match the original books and figure pack.')


if __name__ == '__main__':
    main()
