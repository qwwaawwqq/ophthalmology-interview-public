#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Idempotently add reviewed chapter enrichment to the existing public app.

Run from any directory after content/study-enrichment.json and all 14 SVGs exist.
--check validates and generates in memory without changing index.html.
"""
import argparse
from page_assets import read_page, write_page
import base64
import hashlib
import json
import re
import shutil
import subprocess
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / 'index.html'
CONTENT = ROOT / 'content/study-enrichment.json'
COVERAGE = ROOT / 'content/source-coverage.json'
SAMPLES = ROOT / 'content/interview-samples.json'
KAOGU = ROOT / 'content/past-exam-questions.json'
CORE_DIFFICULTY = ROOT / 'content/core-difficulty.json'
PBL = ROOT / 'content/pbl-cases.json'
WORKFLOWS = ROOT / 'content/clinical-workflows.json'
PRACTICE_JS = ROOT / 'scripts/practice-ui.js'
PRACTICE_CSS = ROOT / 'scripts/practice-ui.css'
LAYOUT_CSS = ROOT / 'scripts/layout.css'
SYNC_JS = ROOT / 'scripts/progress-sync.js'
SPECIALTY_JS = ROOT / 'scripts/specialty-registry.js'
SPECIALTY_BOOT = '<script id="specialty-boot">'
NON_OPH_SPECIALTIES = (
    ('ent', '耳鼻喉科'),
    ('rad', '放射診斷科'),
    ('nm', '核子醫學科'),
    ('neuro', '神經內科'),
)
KINDS = {'圖譜', '影片', '期刊', '指南'}
JS_START = '/* enrichment-ui:start */'
JS_END = '/* enrichment-ui:end */'
CSS_START = '/* enrichment-styles:start */'
CSS_END = '/* enrichment-styles:end */'
PRACTICE_JS_START = '/* practice-ui:start */'
PRACTICE_JS_END = '/* practice-ui:end */'
SYNC_JS_START = '/* progress-sync:start */'
SYNC_JS_END = '/* progress-sync:end */'
PRACTICE_CSS_START = '/* practice-styles:start */'
PRACTICE_CSS_END = '/* practice-styles:end */'
# Course-data keys rebuilt from content/ on every run; everything else must survive unchanged.
GENERATED_KEYS = {'enrichment', 'coverage', 'interviewSamples', 'pbl', 'workflows', 'interviewDetailed'}
DETAILED = ROOT / 'content/interview-detailed.json'
WORKFLOW_CATEGORIES = ['emergency', 'urgent', 'procedure', 'screening']


def require_text(value, label):
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f'{label}: nonempty string required')


def validate_summary_tables(raw_tables, label, resource_ids):
    if not isinstance(raw_tables, list) or not raw_tables:
        raise ValueError(f'{label}: non-empty list required')
    seen_ids = set()
    out = []
    for idx, tb in enumerate(raw_tables):
        tlabel = f'{label}[{idx}]'
        if not isinstance(tb, dict):
            raise ValueError(f'{tlabel}: object required')
        tb_id = tb.get('id')
        if not isinstance(tb_id, str) or not re.fullmatch(r'[a-zA-Z0-9][a-zA-Z0-9_-]*', tb_id) or tb_id in seen_ids:
            raise ValueError(f'{tlabel}.id: unique alphanumeric/slug id required')
        seen_ids.add(tb_id)
        tlabel = f'{label}.{tb_id}'
        require_text(tb.get('title'), f'{tlabel}.title')
        item = {'id': tb_id, 'title': tb['title'].strip()}
        if tb.get('caption') is not None:
            require_text(tb['caption'], f'{tlabel}.caption')
            item['caption'] = tb['caption'].strip()
        headers = tb.get('headers')
        if not isinstance(headers, list) or len(headers) < 2:
            raise ValueError(f'{tlabel}.headers: at least 2 non-empty column headers required')
        clean_headers = []
        for h_idx, h in enumerate(headers):
            require_text(h, f'{tlabel}.headers[{h_idx}]')
            clean_headers.append(h.strip())
        item['headers'] = clean_headers
        rows = tb.get('rows')
        if not isinstance(rows, list) or not rows:
            raise ValueError(f'{tlabel}.rows: non-empty list of rows required')
        clean_rows = []
        for r_idx, row in enumerate(rows):
            if not isinstance(row, list) or len(row) != len(clean_headers):
                raise ValueError(f'{tlabel}.rows[{r_idx}]: expected {len(clean_headers)} cells matching headers')
            clean_row = []
            for c_idx, cell in enumerate(row):
                require_text(cell, f'{tlabel}.rows[{r_idx}][{c_idx}]')
                clean_row.append(cell.strip())
            clean_rows.append(clean_row)
        item['rows'] = clean_rows
        if 'sourceIds' in tb and tb['sourceIds'] is not None:
            refs = tb['sourceIds']
            if not isinstance(refs, list) or not refs or not all(isinstance(x, str) and x.strip() for x in refs):
                raise ValueError(f'{tlabel}.sourceIds: non-empty string list required when provided')
            clean_refs = [x.strip() for x in refs]
            missing = set(clean_refs) - resource_ids
            if missing:
                raise ValueError(f'{tlabel}.sourceIds: unresolved resource IDs {sorted(missing)}')
            item['sourceIds'] = clean_refs
        out.append(item)
    return out


def validate(enrichment, data):
    chapters = enrichment.get('chapters')
    expected = {t['id'] for t in data['topics'] if t.get('chapter')}
    if not isinstance(chapters, dict) or set(chapters) != expected:
        raise ValueError('Enrichment must contain exactly the 14 existing chapter IDs')
    for tid, chapter in chapters.items():
        if not re.fullmatch(r'notes-\d{2}', tid):
            raise ValueError(f'Unsafe chapter ID: {tid}')
        resources = chapter.get('resources')
        if not isinstance(resources, list) or not resources:
            raise ValueError(f'{tid}: resources required')
        ids = set()
        for resource in resources:
            for key in ['id', 'title', 'url', 'provider', 'note']:
                require_text(resource.get(key), f'{tid}.resources.{key}')
            if resource['id'] in ids:
                raise ValueError(f'{tid}: duplicate resource ID {resource["id"]}')
            ids.add(resource['id'])
            if not resource['url'].startswith('https://') or resource.get('kind') not in KINDS:
                raise ValueError(f'{tid}: resource needs HTTPS and a supported kind')
        deep_dive = chapter.get('deepDive')
        if not isinstance(deep_dive, list) or not deep_dive:
            raise ValueError(f'{tid}: deepDive required')
        for item in deep_dive:
            require_text(item.get('heading'), f'{tid}.deepDive.heading')
            if not isinstance(item.get('paragraphs'), list) or not item['paragraphs']:
                raise ValueError(f'{tid}: deepDive.paragraphs required')
            for paragraph in item['paragraphs']:
                require_text(paragraph, f'{tid}.deepDive.paragraph')
        challenge = chapter.get('oralChallenge', {})
        require_text(challenge.get('question'), f'{tid}.oralChallenge.question')
        require_text(challenge.get('answer'), f'{tid}.oralChallenge.answer')
        figure = chapter.get('figure', {})
        for key in ['type', 'title', 'caption', 'alt']:
            require_text(figure.get(key), f'{tid}.figure.{key}')
        for item in [*deep_dive, challenge, figure]:
            refs = item.get('sourceIds')
            if not isinstance(refs, list) or not refs or not all(isinstance(x, str) for x in refs):
                raise ValueError(f'{tid}: each teaching item requires sourceIds')
            missing = set(refs) - ids
            if missing:
                raise ValueError(f'{tid}: unresolved sourceIds: {sorted(missing)}')
        if chapter.get('summaryTables') is not None:
            validate_summary_tables(chapter['summaryTables'], f'{tid}.summaryTables', ids)
        integrated = chapter.get('integrated')
        if integrated is not None:
            validate_integrated(tid, integrated, chapter, data, ids)
        image = ROOT / 'assets/figures' / f'{tid}.svg'
        if not image.is_file():
            raise ValueError(f'Missing SVG: {image}')
        if ET.parse(image).getroot().tag.rsplit('}', 1)[-1] != 'svg':
            raise ValueError(f'Not an SVG: {image}')

    integrated_count = sum('integrated' in chapter for chapter in chapters.values())
    if integrated_count not in (0, len(chapters)):
        raise ValueError('Integrated lessons must cover all chapters together')
    topic_ids = {t['id'] for t in data['topics']}
    paths = enrichment.get('learningPaths', [])
    path_ids = set()
    if not isinstance(paths, list):
        raise ValueError('learningPaths must be a list')
    for path in paths:
        for key in ['id', 'title', 'question']:
            require_text(path.get(key), f'learningPaths.{key}')
        if path['id'] in path_ids:
            raise ValueError('Duplicate learning path ID')
        path_ids.add(path['id'])
        targets = path.get('topicIds')
        if not isinstance(targets, list) or not targets or len(set(targets)) != len(targets) or not set(targets) <= topic_ids:
            raise ValueError(f'Learning path {path["id"]}: invalid topicIds')


def validate_integrated(tid, integrated, chapter, data, resource_ids):
    topic = next(t for t in data['topics'] if t['id'] == tid)
    topic_ids = {t['id'] for t in data['topics']}

    def texts(items, label, length):
        if not isinstance(items, list) or len(items) != length:
            raise ValueError(f'{tid}.{label}: exactly {length} items required')
        for item in items:
            require_text(item, f'{tid}.{label}')

    def refs(item, label):
        values = item.get('sourceIds')
        if not isinstance(values, list) or not values or not all(isinstance(x, str) for x in values) or not set(values) <= resource_ids:
            raise ValueError(f'{tid}.{label}: sourceIds must resolve within the chapter')

    require_text(integrated.get('framing'), f'{tid}.integrated.framing')
    texts(integrated.get('objectives'), 'integrated.objectives', 3)
    units = integrated.get('units')
    if not isinstance(units, list) or len(units) != 3:
        raise ValueError(f'{tid}: exactly three integrated units required')
    sections, dives = [], []
    for n, unit in enumerate(units):
        if unit.get('id') != f'u{n+1}':
            raise ValueError(f'{tid}: unit IDs must be u1, u2, u3 in order')
        require_text(unit.get('title'), f'{tid}.units.title')
        texts(unit.get('synthesis'), 'units.synthesis', 2)
        for key, target in [('sectionIndexes', sections), ('deepDiveIndexes', dives)]:
            values = unit.get(key)
            if not isinstance(values, list) or not all(type(x) is int for x in values) or (key == 'sectionIndexes' and not values):
                requirement = 'nonempty integer list' if key == 'sectionIndexes' else 'integer list'
                raise ValueError(f'{tid}.units.{key}: {requirement} required')
            target.extend(values)
        if type(unit.get('showFigure')) is not bool:
            raise ValueError(f'{tid}: showFigure must be boolean')
        decisions = unit.get('decisions')
        if not isinstance(decisions, list) or len(decisions) != 2:
            raise ValueError(f'{tid}: two decisions required for each unit')
        for decision in decisions:
            for key in ['finding', 'interpretation', 'nextStep']:
                require_text(decision.get(key), f'{tid}.decisions.{key}')
        refs(unit, 'units')
    if sorted(sections) != list(range(len(topic['sections']))):
        raise ValueError(f'{tid}: sectionIndexes must partition all original sections exactly once')
    if sorted(dives) != list(range(len(chapter['deepDive']))):
        raise ValueError(f'{tid}: deepDiveIndexes must partition all deep dives exactly once')
    if sum(unit['showFigure'] for unit in units) != 1:
        raise ValueError(f'{tid}: the figure must appear in exactly one unit')
    case = integrated.get('case', {})
    for key in ['title', 'stem']:
        require_text(case.get(key), f'{tid}.case.{key}')
    steps = case.get('steps')
    if not isinstance(steps, list) or len(steps) != 3:
        raise ValueError(f'{tid}: three case steps required')
    for step in steps:
        for key in ['newInfo', 'prompt', 'answer', 'rationale']:
            require_text(step.get(key), f'{tid}.case.steps.{key}')
        refs(step, 'case.steps')
    connections = integrated.get('connections')
    if not isinstance(connections, list) or not 2 <= len(connections) <= 3:
        raise ValueError(f'{tid}: two or three connections required')
    targets = []
    for connection in connections:
        target = connection.get('topicId')
        if target not in topic_ids or target == tid or target in targets:
            raise ValueError(f'{tid}: connection must resolve to a distinct other topic')
        targets.append(target)
        require_text(connection.get('reason'), f'{tid}.connections.reason')


def validate_samples(samples, data):
    versions = samples.get('versions')
    if not isinstance(versions, list) or len(versions) != 3:
        raise ValueError('interview samples need exactly 3 versions')
    for v in versions:
        require_text(v.get('label'), 'sample version label')
        require_text(v.get('hint'), 'sample version hint')
        require_text(v.get('clinicalHint'), 'sample version clinical hint')
    require_text(samples.get('note'), 'sample note')
    require_text(samples.get('clinicalNote'), 'sample clinical note')
    expected = {i['id'] for i in data['interview']}
    answers = samples.get('answers')
    if not isinstance(answers, dict) or set(answers) != expected:
        raise ValueError('interview samples must cover exactly the interview questions')
    for iid, texts in answers.items():
        if not isinstance(texts, list) or len(texts) != 3:
            raise ValueError(f'{iid}: need 3 sample answers')
        for t in texts:
            require_text(t, f'{iid} sample answer')


def require_list(value, label, low, high, kind=str):
    if not isinstance(value, list) or not low <= len(value) <= high:
        raise ValueError(f'{label}: expected {low}-{high} items')
    for item in value:
        if kind is str:
            require_text(item, label + ' item')
        elif not isinstance(item, kind):
            raise ValueError(f'{label}: unexpected item type')
    return value


def resource_ids(enrichment):
    return {r['id'] for chapter in enrichment['chapters'].values() for r in chapter['resources']}


def check_refs(item, label, topics, resources):
    ids = require_list(item.get('topicIds'), label + ' topicIds', 1, 3)
    if not set(ids) <= topics or len(set(ids)) != len(ids):
        raise ValueError(label + ': unknown or repeated topicIds')
    ids = require_list(item.get('sourceIds'), label + ' sourceIds', 1, 4)
    if not set(ids) <= resources or len(set(ids)) != len(ids):
        raise ValueError(label + ': sourceIds must name existing chapter resources')


def validate_workflows(workflows, enrichment, data):
    for key in ('intro', 'disclaimer', 'reviewedDate'):
        require_text(workflows.get(key), 'workflows ' + key)
    categories = workflows.get('categories')
    if not isinstance(categories, list) or [c.get('id') for c in categories] != WORKFLOW_CATEGORIES:
        raise ValueError('workflow categories must be ' + ', '.join(WORKFLOW_CATEGORIES))
    for c in categories:
        require_text(c.get('label'), 'workflow category label')
    topics, resources, seen = {t['id'] for t in data['topics']}, resource_ids(enrichment), set()
    items = require_list(workflows.get('workflows'), 'workflows', 1, 60, dict)
    for w in items:
        label = 'workflow ' + str(w.get('id'))
        if not re.fullmatch(r'wf-[a-z0-9-]+', str(w.get('id'))) or w['id'] in seen:
            raise ValueError(label + ': malformed or duplicate id')
        seen.add(w['id'])
        if w.get('category') not in WORKFLOW_CATEGORIES:
            raise ValueError(label + ': unknown category')
        for key in ('title', 'urgency', 'trigger', 'handoff'):
            require_text(w.get(key), label + ' ' + key)
        check_refs(w, label, topics, resources)
        steps = require_list(w.get('steps'), label + ' steps', 6, 8, dict)
        for s in steps:
            for key in ('title', 'detail', 'why'):
                require_text(s.get(key), label + ' step ' + key)
            if not isinstance(s.get('critical'), bool):
                raise ValueError(label + ': step critical flag must be boolean')
        if len({s['title'] for s in steps}) != len(steps):
            raise ValueError(label + ': step titles must be distinct for the ordering exercise')
        if not 2 <= sum(s['critical'] for s in steps) <= 4:
            raise ValueError(label + ': 2-4 critical steps required')
        require_list(w.get('redFlags'), label + ' redFlags', 3, 4)
        require_list(w.get('pitfalls'), label + ' pitfalls', 2, 4)
        for q in require_list(w.get('examQuestions'), label + ' examQuestions', 3, 3, dict):
            require_text(q.get('q'), label + ' exam question')
            require_text(q.get('a'), label + ' exam answer')
        if not re.match(r'^S：.+；B：.+；A：.+；R：.+', w['handoff']):
            raise ValueError(label + ': handoff must follow S：…；B：…；A：…；R：…')
    return seen


def validate_pbl(pbl, enrichment, data, workflow_ids):
    for key in ('intro', 'disclaimer', 'reviewedDate'):
        require_text(pbl.get(key), 'PBL ' + key)
    for m in require_list(pbl.get('method'), 'PBL method', 3, 6, dict):
        require_text(m.get('step'), 'PBL method step')
        require_text(m.get('hint'), 'PBL method hint')
    topics, resources, seen = {t['id'] for t in data['topics']}, resource_ids(enrichment), set()
    for c in require_list(pbl.get('cases'), 'PBL cases', 1, 40, dict):
        label = 'PBL case ' + str(c.get('id'))
        if not re.fullmatch(r'pbl-[a-z0-9-]+', str(c.get('id'))) or c['id'] in seen:
            raise ValueError(label + ': malformed or duplicate id')
        seen.add(c['id'])
        for key in ('title', 'theme', 'trigger', 'takeaway'):
            require_text(c.get(key), label + ' ' + key)
        check_refs(c, label, topics, resources)
        flows = c.get('workflowIds')
        if not isinstance(flows, list) or not set(flows) <= workflow_ids:
            raise ValueError(label + ': workflowIds must name existing workflows')
        for s in require_list(c.get('stages'), label + ' stages', 3, 3, dict):
            for key in ('title', 'info', 'discussion'):
                require_text(s.get(key), label + ' stage ' + key)
            if not re.match(r'^第[一二三]幕 · ', s['title']):
                raise ValueError(label + ': stage titles start with 第一幕 · / 第二幕 · / 第三幕 · ')
            require_list(s.get('prompts'), label + ' prompts', 2, 3)
            require_list(s.get('facts'), label + ' facts', 3, 5)
            require_list(s.get('hypotheses'), label + ' hypotheses', 2, 4)
            require_list(s.get('needToKnow'), label + ' needToKnow', 2, 4)
        for x in require_list(c.get('learningIssues'), label + ' learningIssues', 4, 5, dict):
            require_text(x.get('issue'), label + ' learning issue')
            require_text(x.get('why'), label + ' learning issue why')
        h = c.get('humanities') or {}
        require_text(h.get('title'), label + ' humanities title')
        require_list(h.get('points'), label + ' humanities points', 3, 4)
        for f in require_list(c.get('examinerFollowups'), label + ' examinerFollowups', 3, 3, dict):
            require_text(f.get('q'), label + ' follow-up question')
            require_text(f.get('a'), label + ' follow-up answer')


def validate_detailed(detailed, data):
    for key in ('note', 'clinicalNote', 'reviewedDate'):
        require_text(detailed.get(key), 'detailed answers ' + key)
    items = {i['id']: i for i in data['interview']}
    answers = detailed.get('answers')
    if not isinstance(answers, dict) or set(answers) != set(items):
        raise ValueError('detailed answers must cover exactly the interview questions')
    for iid, a in answers.items():
        label = 'detailed answer ' + iid
        for key in ('summary', 'answer'):
            require_text(a.get(key), label + ' ' + key)
        require_list(a.get('outline'), label + ' outline', 3, 6)
        if len(require_list(a.get('followupAnswers'), label + ' followupAnswers', 1, 6)) != len(items[iid]['followups']):
            raise ValueError(label + ': one follow-up answer per follow-up question')
        for f in require_list(a.get('moreFollowups', []), label + ' moreFollowups', 0, 4, dict):
            require_text(f.get('q'), label + ' extra follow-up question')
            require_text(f.get('a'), label + ' extra follow-up answer')
        require_list(a.get('examinerFocus'), label + ' examinerFocus', 2, 5)
        require_list(a.get('pitfalls'), label + ' pitfalls', 2, 5)
        if not items[iid].get('clinical'):
            require_list(a.get('personalize'), label + ' personalize', 1, 5)


def strip_block(js, start, end, slot):
    """Remove a generated block but remember where it was, so a rebuild puts it back in place."""
    return re.sub(re.escape(start)+r'.*?'+re.escape(end)+r'\n?', lambda _: slot, js, count=1, flags=re.S)


def fill_block(js, slot, block):
    if slot in js:
        return js.replace(slot, block.strip()+'\n', 1)
    return js.replace('function render(){', block.strip()+'\nfunction render(){', 1)


def replace_once(text, needle, replacement, label):
    if text.count(needle) != 1:
        raise ValueError(label + ' insertion point changed')
    return text.replace(needle, replacement, 1)


def apply_practice_html(html):
    if 'data-action="export" title=' not in html:
        html = replace_once(html, '<button class="btn export" data-action="export">匯出進度</button>', '<button class="btn subtle" data-action="export" title="下載一份進度備份（選用）">匯出進度</button>', 'topbar export button')
    if 'class="status-link"' not in html:
        html = replace_once(html, '<span class="status-dot" aria-hidden="true"></span><span id="save-status" role="status">進度只存在這個分頁 · 離開前請匯出</span>', '<button class="status-link" data-action="tab" data-value="sync" title="保存與同步設定"><span class="status-dot" aria-hidden="true"></span><span id="save-status" role="status">正在讀取保存的進度…</span></button>', 'topbar status link')
    if 'data-action="link-save-current"' in html:
        return html
    return replace_once(html, '<div class="top-actions"><button class="btn subtle" data-action="import">', '<div class="top-actions"><button class="btn subtle bookmark-current" data-action="link-save-current" aria-label="收藏目前位置到我的連結">☆<span class="bookmark-label"> 收藏此頁</span></button><button class="btn subtle" data-action="import">', 'topbar bookmark')


def apply_specialty_boot(html):
    """Inline the specialty registry as <script id="specialty-boot"> just before <title>.

    It keeps an attribute because build() rewrites every bare <script> block."""
    code = SPECIALTY_JS.read_text(encoding='utf-8').strip()
    if '</script' in code.lower():
        raise ValueError('specialty-registry.js must not contain a closing script tag')
    checked = subprocess.run(['node', '--check'], input=code, text=True, capture_output=True)
    if checked.returncode:
        raise ValueError('specialty-registry.js is invalid: ' + checked.stderr)
    block = SPECIALTY_BOOT + '\n' + code + '\n</script>\n'
    if SPECIALTY_BOOT in html:
        return re.sub(re.escape(SPECIALTY_BOOT) + r'.*?</script>\n', lambda _: block, html, count=1, flags=re.S)
    return replace_once(html, '<title>', block + '<title>', 'specialty boot script')


def default_specialty_shell(sid, label):
    return {
        'version': 1,
        'title': f'{label}甄試準備',
        'language': 'zh-TW',
        'timezone': 'Asia/Taipei',
        'exam': {
            'official_url': '', 'date': '', 'location': '', 'time': '', 'deadline': '',
            'written_weight': '', 'interview_weight': '', 'capacity': '',
            'status': '依各訓練單位正式公告自行確認。',
            'registrationNote': '自行確認報名、報到與所需文件。',
        },
        'topics': [],
        'questions': [],
        'interview': [],
        'plan': [
            {
                'date': '2026-11-01', 'topicIds': [],
                'goals': ['完成 60 秒自介初稿與報考動機架構', '盤點個人臨床、團隊與研究真實素材'],
                'normalDayMinutes': [60, 90], 'onCallMinimumMinutes': [20, 30],
                'workloadNote': '建議練習量，非官方要求。值班日優先整理個人素材與短版口述。',
                'courseTask': {'target': 'stories', 'text': '列出真實臨床或合作片段，先完成一張故事卡並確認本人角色。'},
            },
            {
                'date': '2026-11-02', 'topicIds': [],
                'goals': ['核對履歷中的研究或專題方法、結果與限制', '準備被追問時承認未知與求助的說法'],
                'normalDayMinutes': [60, 90], 'onCallMinimumMinutes': [20, 30],
                'workloadNote': '建議練習量，非官方要求。',
                'courseTask': {'target': 'evidence', 'text': '核對一項研究或經歷的本人貢獻、正式結果與目前狀態。'},
            },
            {
                'date': '2026-11-03', 'topicIds': [],
                'goals': ['完成第二張故事卡（接受回饋或團隊溝通）', '整理目標訓練醫院公告與報到需求'],
                'normalDayMinutes': [60, 90], 'onCallMinimumMinutes': [20, 30],
                'workloadNote': '建議練習量，非官方要求。',
                'courseTask': {'target': 'stories', 'text': '記錄一次接受指導後具體調整做法的真實經驗。'},
            },
            {
                'date': '2026-11-04', 'topicIds': [],
                'goals': ['檢視考前準備清單與證件文具', '不看稿順過自介與研究摘要各一輪'],
                'normalDayMinutes': [45, 60], 'onCallMinimumMinutes': [15, 25],
                'workloadNote': '建議練習量，非官方要求。',
                'courseTask': {'target': 'evidence', 'text': '再次確認履歷數字、日期與角色皆有可核對依據。'},
            },
        ],
        'notes': {
            'scope': f'公開{label}練習版，僅收錄經核對之真實教材與歷屆考點，整理完成後公開。不是官方考綱。',
            'questionDisclaimer': '題庫內容待補；僅收錄經核對出處與正解之練習題。',
            'interviewDisclaimer': '通用模板供使用者自行填寫，不含任何人的私人申請資料、個人經歷或研究結果。',
            'personalFacts': [],
            'skool': {'url': '', 'status': '公開版不提供私人課程附件或連結。'},
            'sources': [],
        },
        'dayBeforeChecklist': [
            '查看正式報到時間與地點',
            '備妥證件、通知與文具',
            '確認交通安排',
            '只複習重點筆記與個人事實清單',
            '自介和研究各演練一輪',
            '維持可行的睡眠安排',
            '確認服裝、交通緩衝與聯絡方式；如為線上面試再檢查設備',
            '核對學位、任職日期與研究狀態；準備一至兩個反問',
        ],
        'examDayChecklist': [
            '依正式通知報到',
            '先看題幹是否問最優先處置',
            '先答有把握題目，難題標記',
            '面試先聽完題目，再直接回答',
            '不確定時清楚說明已知範圍及如何求助',
        ],
        'courseSources': [],
        'personalSources': [],
        'originals': [],
        'storySeeds': [
            {'id': 'clinical', 'title': '臨床工作與求助', 'cue': '選一段真實工作經驗，說明情境、自己的角色、行動與反思。', 'interviewIds': [], 'defaults': {}},
            {'id': 'team', 'title': '團隊合作', 'cue': '選一段合作經驗，區分自己的工作與團隊貢獻。', 'interviewIds': [], 'defaults': {}},
            {'id': 'research', 'title': '研究或專題困難', 'cue': '選一項熟悉的專題，說明問題、處理方法與仍存在的限制。', 'interviewIds': [], 'defaults': {}},
            {'id': 'feedback', 'title': '接受回饋', 'cue': '記錄一項具體回饋，以及自己之後調整的做法。', 'interviewIds': [], 'defaults': {}},
            {'id': 'teaching', 'title': '教學與溝通', 'cue': '選一段真實溝通或分享經驗，說明如何確認對方理解。', 'interviewIds': [], 'defaults': {}},
        ],
        'evidenceSeeds': [
            {'id': 'study-1', 'title': '研究或專題一', 'cue': '自行填寫研究問題、自己的角色、方法、結果與限制。', 'interviewId': '', 'defaults': {}},
            {'id': 'study-2', 'title': '研究或專題二', 'cue': '自行填寫另一項可核對的成果，分清個人與團隊貢獻。', 'interviewId': '', 'defaults': {}},
            {'id': 'training', 'title': '學習與工作經歷', 'cue': '自行核對期間、正式身分、責任與可支持的經歷。', 'interviewId': '', 'defaults': {}},
            {'id': 'output', 'title': '成果與目前狀態', 'cue': '自行填寫成果名稱、目前狀態、核對日期與依據。', 'interviewId': '', 'defaults': {}},
        ],
        'notebook': {
            'title': f'{label}章節教材',
            'sourceTitle': '經核對教材與考點整理',
            'sourceUrl': '',
            'scope': f'{label}教材與題庫整理中；僅收錄經核對來源與正解之內容。',
            'imageScope': '未附原檔圖片或未經核對之影像題不臆測補造答案。',
            'extensions': [],
            'originalCoverage': '公開版不包含未授權共筆全文或私人申請附件。',
        },
        'enrichment': {'version': 1, 'reviewedDate': '', 'chapters': {}, 'learningPaths': []},
        'coverage': {'reviewedDate': '', 'scopeNote': '', 'chapters': {}},
        'interviewSamples': {'note': '', 'clinicalNote': '', 'versions': [], 'answers': {}},
        'workflows': {'version': 1, 'reviewedDate': '', 'intro': '', 'disclaimer': '', 'categories': [], 'workflows': []},
        'pbl': {'version': 1, 'reviewedDate': '', 'intro': '', 'method': [], 'disclaimer': '', 'cases': []},
        'interviewDetailed': {'version': 1, 'reviewedDate': '', 'note': '', 'clinicalNote': '', 'answers': {}},
    }


def ensure_specialty_shells(html):
    """Ensure every non-oph specialty has a valid <script type="application/json" id="course-data-<s>"> block.

    Existing blocks (for example populated by scripts/apply-specialty.py) are validated and preserved intact,
    blocks for specialties no longer registered are removed, and ophthalmology's id="course-data" payload is
    never modified."""
    oph_tag = '<script type="application/json" id="course-data">'
    if html.count(oph_tag) != 1:
        raise ValueError('Expected exactly one course-data block')
    registered = {sid for sid, _ in NON_OPH_SPECIALTIES}
    html = re.sub(r'<script type="application/json" id="course-data-([a-z0-9]+)">.*?</script>\n?',
                  lambda m: m.group(0) if m.group(1) in registered else '', html, flags=re.S)
    for sid, label in NON_OPH_SPECIALTIES:
        open_tag = f'<script type="application/json" id="course-data-{sid}">'
        found = re.findall(re.escape(open_tag) + r'(.*?)</script>', html, flags=re.S)
        if len(found) > 1:
            raise ValueError(f'Duplicate course-data-{sid} block')
        if found:
            parsed = json.loads(found[0])
            if isinstance(parsed, dict) and 'assetSha256' in parsed:
                if (set(parsed) != {'assetSha256', 'integrity'}
                        or not re.fullmatch(r'[0-9a-f]{64}', str(parsed['assetSha256']))
                        or not re.fullmatch(r'sha256-[A-Za-z0-9+/]{43}=', str(parsed['integrity']))):
                    raise ValueError(f'Malformed course-data-{sid} asset manifest')
            elif not isinstance(parsed, dict) or not all(k in parsed for k in ('title', 'topics', 'questions', 'interview')):
                raise ValueError(f'Malformed course-data-{sid} JSON shell')
        else:
            shell = default_specialty_shell(sid, label)
            payload = json.dumps(shell, ensure_ascii=False).replace('</', '<\\/').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
            html = replace_once(html, oph_tag, f'{open_tag}{payload}</script>\n{oph_tag}', f'course-data-{sid} shell')
    return html


def apply_practice(js):
    """Wire PBL, workflows and saved links into the base app. Each patch is skipped once present."""
    expected_list = "[['oph','眼科','./']," + ",".join(f"['{sid}','{label}','./?s={sid}']" for sid, label in NON_OPH_SPECIALTIES) + "]"
    js, n_spec = re.subn(r"const SPECIALTY_LIST=\[[^\n;]*\];", f"const SPECIALTY_LIST={expected_list};", js, count=1)
    if n_spec != 1:
        raise ValueError('SPECIALTY_LIST declaration not found')
    js = strip_block(js, PRACTICE_JS_START, PRACTICE_JS_END, '\x00PRACTICE\x00')
    patches = (
        ('${coreDifficultyNote(q)}', '<div class="feedback-content">${highWrong?', '<div class="feedback-content">${coreDifficultyNote(q)}${highWrong?', 'core difficulty in answer feedback'),
        ("['pbl','◈','PBL 情境']", "['workshop','◇','故事與證據']", "['pbl','◈','PBL 情境'],['workflow','▥','臨床流程'],['workshop','◇','故事與證據']", 'nav list'),
        ("['links','☆','我的連結']", "['progress','◴','學習進度']]", "['progress','◴','學習進度'],['links','☆','我的連結']]", 'nav list end'),
        ("'learn','links']", "['閱讀',['notebook','learn']]", "['閱讀',['notebook','learn','links']]", 'nav reading group'),
        ("'interview','pbl','workflow'", "['演練',['quiz','interview','workshop']]", "['演練',['quiz','interview','pbl','workflow','workshop']]", 'nav practice group'),
        ("pbl:pblPage", "({notebook,originals,quiz,learn,interview,workshop,plan,progress})[S.tab]();}", "({notebook,originals,quiz,learn,interview,workshop,plan,progress,pbl:pblPage,workflow:workflowPage,links:linksPage})[S.tab]();syncPracticeHash();}", 'render views'),
        ("id==='pbl'?`<span class=\"nav-count\"", "id==='interview'?`<span class=\"nav-count\" aria-hidden=\"true\">${D.interview.length}</span>`:''", "id==='interview'?`<span class=\"nav-count\" aria-hidden=\"true\">${D.interview.length}</span>`:id==='pbl'?`<span class=\"nav-count\" aria-hidden=\"true\">${D.pbl?.cases?.length||0}</span>`:id==='workflow'?`<span class=\"nav-count\" aria-hidden=\"true\">${D.workflows?.workflows?.length||0}</span>`:''", 'nav counts'),
        ("default:practiceAction(a,v,b)", "case'import':$('#import-file').click();break;\n}});", "case'import':$('#import-file').click();break;\ndefault:practiceAction(a,v,b);break;\n}});", 'click fallthrough'),
        ("if(practiceInput(el))return;", "document.addEventListener('input',e=>{const el=e.target;", "document.addEventListener('input',e=>{const el=e.target;if(practiceInput(el))return;", 'input handler'),
        ("if(practiceChange(el))return;", "document.addEventListener('change',e=>{const el=e.target;", "document.addEventListener('change',e=>{const el=e.target;if(practiceChange(el))return;", 'change handler'),
        ("practiceEntry(key,v)", "function validateEntry(key,v){", "function validateEntry(key,v){const extra=practiceEntry(key,v);if(extra!==undefined)return extra;", 'entry import'),
        ("practiceMeta(key,v)", "function validateMeta(key,v){", "function validateMeta(key,v){const extra=practiceMeta(key,v);if(extra!==undefined)return extra;", 'meta import'),
        ("...practiceIndex()", "return [...out,...enrichmentIndex()];}", "return [...out,...enrichmentIndex(),...practiceIndex()];}", 'search index'),
        ("x.type==='PBL 情境'?'開啟情境'", "x.type==='共筆主題詳解'?'閱讀這個主題'", "x.type==='PBL 情境'?'開啟情境':x.type==='臨床流程'?'開啟流程':x.type==='共筆主題詳解'?'閱讀這個主題'", 'search result labels'),
        ("practiceOverview()", "${searching?'':enrichmentOverview()}", "${searching?'':practiceOverview()+enrichmentOverview()}", 'home overview'),
        ("x.type==='面試詳解'", "x.type==='PBL 情境'?'開啟情境'", "x.type==='面試詳解'?'進入演練':x.type==='PBL 情境'?'開啟情境'", 'search detailed label'),
        ("x.type==='手寫問答'", "x.type==='面試詳解'?'進入演練'", "x.type==='手寫問答'?'開啟手寫題':x.type==='面試詳解'?'進入演練'", 'search written label'),
        ("${interviewDetailed(i)}", '<p class="small">${esc(i.personalizationRequired)}</p></div></details>', '<p class="small">${esc(i.personalizationRequired)}</p></div></details>${interviewDetailed(i)}', 'interview detailed answer'),
        ("['sync','⇅','保存與同步']", "['links','☆','我的連結']];", "['links','☆','我的連結'],['sync','⇅','保存與同步']];", 'nav sync item'),
        ("['plan','progress','sync']", "['安排與回顧',['plan','progress']]", "['安排與回顧',['plan','progress','sync']]", 'nav sync group'),
        ("sync:syncPage", "links:linksPage})[S.tab]();", "links:linksPage,sync:syncPage})[S.tab]();", 'render sync view'),
        ("progressChanged();}", "$('.topbar').classList.add('is-dirty');}", "$('.topbar').classList.add('is-dirty');progressChanged();}", 'autosave hook'),
        ("文字會自動保存；連上雲端後也會同步到其他裝置。", "文字會更新到本次進度；離開前請匯出。", "文字會自動保存；連上雲端後也會同步到其他裝置。", 'draft note'),
        ("個人內容自動保存在你的瀏覽器", "個人內容只留在目前頁面，離開前請匯出進度。公開網站不會自動接收你的草稿。", "個人內容自動保存在你的瀏覽器；在「保存與同步」連上自己的 GitHub 私人 repo 後也會同步到雲端。公開網站本身不會收到你的草稿。", 'workshop note'),
        ("toast('已更新這輪演練。');", "toast('已更新這輪演練。離開前請記得匯出。');", "toast('已更新這輪演練。');", 'interview toast'),
        ("${followupReference(i)}", "${i.followupAnswers?.[S.followup]?`<details class=\"followup-model\"><summary>回答後，查看追問回應參考</summary><p class=\"preline\">${esc(i.followupAnswers[S.followup])}</p></details>`:''}", "${followupReference(i)}", 'interview follow-up reference'),
        ("learnExpandAll:true", "recall:false,revealed:new Set()", "recall:false,learnExpandAll:true,revealed:new Set()", "learnExpandAll state"),
        ('li class="lesson-point"', "const list=items=>`<ul>${items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;", "const list=items=>`<ul>${items.map(x=>`<li class=\"lesson-point\">${!S.recall&&typeof hlLearnText==='function'?hlLearnText(esc(x)):esc(x)}</li>`).join('')}</ul>`;", "highlight lesson points"),
        ('details class="refs"${typeof learnOpenAttr', '<details class="refs"><summary>查看公開參考來源</summary>', '<details class="refs"${typeof learnOpenAttr===\'function\'?learnOpenAttr():\'\'}><summary>查看公開參考來源</summary>', "refs auto-open"),
        ('${typeof learnOpenAttr===\'function\'?learnOpenAttr():\'\'}><summary>2026-10-10', '<details class="refs"><summary>2026-10-10 查核補充與依據</summary>', '<details class="refs"${typeof learnOpenAttr===\'function\'?learnOpenAttr():\'\'}><summary>2026-10-10 查核補充與依據</summary>', "medicalReviewNote auto-open"),
        ('id="${t.id}-compare"', '<section class="lesson-block"><h3>容易混淆的比較</h3><div class="table-scroll"><table class="progress-table"><thead><tr><th>比較</th><th>核心差異</th><th>判讀提醒</th></tr></thead><tbody>${cmp.map(row=>`<tr>${row.map(cell=>`<td>${esc(cell)}</td>`).join(\'\')}</tr>`).join(\'\')}</tbody></table></div></section>', '<section class="lesson-block compare-callout-section" id="${t.id}-compare"><h3>⚠️ 容易混淆的比較（常考鑑別）</h3><div class="table-scroll"><table class="progress-table compare-trap-table"><thead><tr><th>比較項目</th><th>核心差異（必考考點）</th><th>判讀提醒（常混淆陷阱）</th></tr></thead><tbody>${cmp.map(row=>`<tr>${row.map(cell=>`<td>${typeof hlLearnText===\'function\'?hlLearnText(esc(cell)):esc(cell)}</td>`).join(\'\')}</tr>`).join(\'\')}</tbody></table></div></section>', "compare callout table"),
        ('details class="model"${typeof learnOpenAttr', '<details class="model"><summary>查看參考回答</summary>', '<details class="model"${typeof learnOpenAttr===\'function\'?learnOpenAttr():\'\'}><summary>查看參考回答</summary>', "case model auto-open"),
        ('data-value="expand"', '<div class="study-switch" role="group" aria-label="複習方式"><button class="btn ${!S.recall?\'active\':\'\'}" data-action="recall" data-value="off" aria-pressed="${!S.recall}">閱讀重點</button><button class="btn ${S.recall?\'active\':\'\'}" data-action="recall" data-value="on" aria-pressed="${S.recall}">遮住答案，主動回想</button></div>', '<div class="study-switch" role="group" aria-label="複習方式"><button class="btn ${!S.recall&&S.learnExpandAll!==false?\'active\':\'\'}" data-action="recall" data-value="expand" aria-pressed="${!S.recall&&S.learnExpandAll!==false}">📖 全展開閱讀（免點開）</button><button class="btn ${!S.recall&&S.learnExpandAll===false?\'active\':\'\'}" data-action="recall" data-value="off" aria-pressed="${!S.recall&&S.learnExpandAll===false}">🗂️ 分段收合閱讀</button><button class="btn ${S.recall?\'active\':\'\'}" data-action="recall" data-value="on" aria-pressed="${S.recall}">🧠 遮住答案，主動回想</button></div>${typeof chapterHighYieldBar===\'function\'?chapterHighYieldBar(t):\'\'}', "study switch expand all"),
        ("notes-testpoint-section", '<p class="learning-note"><strong>${t.chapter?\'勘誤與判讀提醒：\':\'\'}</strong>${esc(t.notes)}</p>', '<p class="learning-note notes-testpoint-section"><strong>${t.chapter?\'🎯 勘誤與判讀提醒（必考鐵律）：\':\'\'}</strong>${typeof hlLearnText===\'function\'?hlLearnText(esc(t.notes)):esc(t.notes)}</p>', "learning note highlight"),
        ("S.learn=v;S.learnExpandAll=true;", "case'learn-topic':if(!D.topics.some(t=>t.id===v))return;S.learn=v;switchTab('learn');break;", "case'learn-topic':if(!D.topics.some(t=>t.id===v))return;S.learn=v;S.learnExpandAll=true;S.recall=false;switchTab('learn');break;", "learn-topic expand all"),
        ("v==='expand'", "case'recall':S.recall=v==='on';S.revealed.clear();render();break;", "case'recall':if(v==='expand'){S.recall=false;S.learnExpandAll=true;}else if(v==='on'){S.recall=true;S.learnExpandAll=false;}else{S.recall=false;S.learnExpandAll=false;}S.revealed.clear();render();break;", "recall expand handler"),
        ("learnDigest:false", "recall:false,learnExpandAll:true,revealed:new Set()", "recall:false,learnExpandAll:true,learnDigest:false,revealed:new Set()", "learnDigest state"),
        ("reading-card${S.learnDigest?' is-digest-mode':''}", '<article class="card reading-card"><p class="eyebrow">${topicEyebrow(t)}</p>', '<article class="card reading-card${S.learnDigest?\' is-digest-mode\':\'\'}"><p class="eyebrow">${topicEyebrow(t)}</p>', "reading card digest mode"),
        ('data-value="digest"', '<div class="study-switch" role="group" aria-label="複習方式"><button class="btn ${!S.recall&&S.learnExpandAll!==false?\'active\':\'\'}" data-action="recall" data-value="expand" aria-pressed="${!S.recall&&S.learnExpandAll!==false}">📖 全展開閱讀（免點開）</button><button class="btn ${!S.recall&&S.learnExpandAll===false?\'active\':\'\'}" data-action="recall" data-value="off" aria-pressed="${!S.recall&&S.learnExpandAll===false}">🗂️ 分段收合閱讀</button><button class="btn ${S.recall?\'active\':\'\'}" data-action="recall" data-value="on" aria-pressed="${S.recall}">🧠 遮住答案，主動回想</button></div>', '<div class="study-switch" role="group" aria-label="複習方式"><button class="btn ${!S.recall&&!S.learnDigest&&S.learnExpandAll!==false?\'active\':\'\'}" data-action="recall" data-value="expand" aria-pressed="${!S.recall&&!S.learnDigest&&S.learnExpandAll!==false}">📖 全展開閱讀（免點開）</button><button class="btn ${!S.recall&&S.learnDigest?\'active\':\'\'}" data-action="recall" data-value="digest" aria-pressed="${!S.recall&&S.learnDigest}">⚡ 速讀記憶骨架（濃縮卡）</button><button class="btn ${!S.recall&&!S.learnDigest&&S.learnExpandAll===false?\'active\':\'\'}" data-action="recall" data-value="off" aria-pressed="${!S.recall&&!S.learnDigest&&S.learnExpandAll===false}">🗂️ 分段收合閱讀</button><button class="btn ${S.recall?\'active\':\'\'}" data-action="recall" data-value="on" aria-pressed="${S.recall}">🧠 遮住答案，主動回想</button></div>', "study switch digest mode"),
        ("S.learn=v;S.learnExpandAll=true;S.learnDigest=false;", "case'learn-topic':if(!D.topics.some(t=>t.id===v))return;S.learn=v;S.learnExpandAll=true;S.recall=false;switchTab('learn');break;", "case'learn-topic':if(!D.topics.some(t=>t.id===v))return;S.learn=v;S.learnExpandAll=true;S.learnDigest=false;S.recall=false;switchTab('learn');break;", "learn-topic digest reset"),
        ("v==='digest'", "case'recall':if(v==='expand'){S.recall=false;S.learnExpandAll=true;}else if(v==='on'){S.recall=true;S.learnExpandAll=false;}else{S.recall=false;S.learnExpandAll=false;}S.revealed.clear();render();break;", "case'recall':if(v==='expand'){S.recall=false;S.learnExpandAll=true;S.learnDigest=false;}else if(v==='digest'){S.recall=false;S.learnExpandAll=true;S.learnDigest=true;}else if(v==='on'){S.recall=true;S.learnExpandAll=false;S.learnDigest=false;}else{S.recall=false;S.learnExpandAll=false;S.learnDigest=false;}S.revealed.clear();render();break;", "recall digest handler"),
        ("case'memory-check':", "case'recall-rating':", "case'memory-check':{const [tid,idx]=v.split('|'),k='memory:'+tid+':'+idx;putMeta(k,{mastered:!meta[k]?.mastered});render();break;}\ncase'recall-rating':", "memory-check action"),
        ("key.startsWith('memory:')", "if(key.startsWith('recall:')&&D.topics.some(t=>t.sections.some((_,n)=>key==='recall:'+t.id+':'+n))&&typeof v.mastered==='boolean')return {at,mastered:v.mastered};", "if(key.startsWith('recall:')&&D.topics.some(t=>t.sections.some((_,n)=>key==='recall:'+t.id+':'+n))&&typeof v.mastered==='boolean')return {at,mastered:v.mastered};if(key.startsWith('memory:')&&D.topics.some(t=>t.chapter&&/^memory:[a-z0-9-]+:\\d+$/.test(key)&&key.startsWith('memory:'+t.id+':')&&Number(key.slice(8+t.id.length))<8)&&typeof v.mastered==='boolean')return {at,mastered:v.mastered};", "memory meta validation"),
    )
    for marker, needle, replacement, label in patches:
        if marker not in js:
            js = replace_once(js, needle, replacement, label)
    # Enrichment code is regenerated each run, so these patches always apply to fresh text.
    js = replace_once(js, "window.addEventListener('hashchange',coverageRestoreHash);\nwindow.addEventListener('load',coverageRestoreHash);\n", '', 'coverage hash listeners')
    js = replace_once(js, "${list(b.points)}</div></details>`;", "${list(b.points)}${linkSaveButton('#'+t.id+'-section-'+i)}</div></details>`;", 'compact lesson bookmark')
    js = replace_once(js, ":list(b.points)}</section>`;}", ":list(b.points)}${linkSaveButton('#'+t.id+'-section-'+i)}</section>`;}", 'lesson bookmark')
    js = replace_once(js, "${coverageLink(t,'查看全章共筆對照','coverage')}</nav>", "${coverageLink(t,'查看全章共筆對照','coverage')}</nav>${linkSaveButton('#'+t.id+'-coverage-'+entry.id)}", 'coverage bookmark')
    js = replace_once(js, '<h3 id="${t.id}-${unit.id}-title">${esc(unit.title)}</h3></div>', '<h3 id="${t.id}-${unit.id}-title">${esc(unit.title)}</h3>${linkSaveButton(\'#\'+t.id+\'-\'+unit.id)}</div>', 'unit bookmark')
    js = strip_block(js, SYNC_JS_START, SYNC_JS_END, '\x00SYNC\x00')
    js = fill_block(js, '\x00PRACTICE\x00', PRACTICE_JS.read_text(encoding='utf-8'))
    return fill_block(js, '\x00SYNC\x00', SYNC_JS.read_text(encoding='utf-8'))


def validate_coverage(coverage, enrichment, data):
    """Validate the source audit separately from the unchanged original course."""
    for key in ['reviewedDate', 'scopeNote']:
        require_text(coverage.get(key), f'coverage.{key}')
    chapters = coverage.get('chapters')
    if not isinstance(chapters, dict) or set(chapters) != set(enrichment['chapters']):
        raise ValueError('Coverage must contain exactly the existing chapter IDs')
    topics = {topic['id']: topic for topic in data['topics']}
    for tid, chapter in chapters.items():
        require_text(chapter.get('sourceFile'), f'{tid}.coverage.sourceFile')
        page_count = chapter.get('pageCount')
        if type(page_count) is not int or page_count < 1:
            raise ValueError(f'{tid}: positive pageCount required')
        if chapter.get('sourceSha256') is not None:
            if not isinstance(chapter['sourceSha256'], str) or not re.fullmatch(r'[0-9a-fA-F]{64}', chapter['sourceSha256']):
                raise ValueError(f'{tid}: valid 64-hex sourceSha256 required')
        if chapter.get('companionSources') is not None:
            companions = chapter['companionSources']
            if not isinstance(companions, list):
                raise ValueError(f'{tid}: companionSources must be a list')
            for c_idx, comp in enumerate(companions):
                if not isinstance(comp, dict):
                    raise ValueError(f'{tid}.companionSources[{c_idx}]: object required')
                require_text(comp.get('sourceFile'), f'{tid}.companionSources[{c_idx}].sourceFile')
                if type(comp.get('pageCount')) is not int or comp['pageCount'] < 1:
                    raise ValueError(f'{tid}.companionSources[{c_idx}].pageCount: positive integer required')
                require_text(comp.get('note'), f'{tid}.companionSources[{c_idx}].note')
        reviewed = chapter.get('reviewedPages')
        if not isinstance(reviewed, list) or not reviewed:
            raise ValueError(f'{tid}: reviewedPages required')
        seen_pages, teaching_pages = [], set()
        for span in reviewed:
            start, end = span.get('from'), span.get('to')
            if type(start) is not int or type(end) is not int or not 1 <= start <= end <= page_count:
                raise ValueError(f'{tid}: invalid reviewed page range')
            if span.get('kind') not in {'teaching', 'exam', 'administrative'}:
                raise ValueError(f'{tid}: invalid reviewed page kind')
            require_text(span.get('note'), f'{tid}.reviewedPages.note')
            seen_pages.extend(range(start, end + 1))
            if span['kind'] in {'teaching', 'exam'}:
                teaching_pages.update(range(start, end + 1))
        if sorted(seen_pages) != list(range(1, page_count + 1)):
            raise ValueError(f'{tid}: reviewedPages must partition every PDF page exactly once')
        if chapter.get('unresolved') != []:
            raise ValueError(f'{tid}: unresolved audit findings must be resolved before publishing')
        limitations = chapter.get('sourceLimitations', [])
        if not isinstance(limitations, list):
            raise ValueError(f'{tid}: sourceLimitations must be a list')
        for limitation in limitations:
            pages = limitation.get('pages')
            if not isinstance(pages, list) or not pages or not all(type(p) is int and 1 <= p <= page_count for p in pages) or len(set(pages)) != len(pages):
                raise ValueError(f'{tid}: source limitations require unique in-range pages')
            for key in ['reason', 'handling']:
                require_text(limitation.get(key), f'{tid}.sourceLimitations.{key}')
        entries = chapter.get('entries')
        if not isinstance(entries, list) or not entries:
            raise ValueError(f'{tid}: coverage entries required')
        lesson = enrichment['chapters'][tid]
        units = {unit['id'] for unit in lesson.get('integrated', {}).get('units', [])}
        resource_ids = {resource['id'] for resource in lesson['resources']}
        seen_ids, linked_pages = set(), set()
        for entry in entries:
            eid = entry.get('id')
            if not isinstance(eid, str) or not re.fullmatch(r'[a-z][a-z0-9-]*', eid) or eid in seen_ids:
                raise ValueError(f'{tid}: invalid or duplicate coverage entry ID {eid}')
            seen_ids.add(eid)
            for key in ['title', 'clinicalLink', 'pitfall']:
                require_text(entry.get(key), f'{tid}.{eid}.{key}')
            pages = entry.get('pages')
            if not isinstance(pages, list) or not pages or not all(type(p) is int and 1 <= p <= page_count for p in pages) or len(set(pages)) != len(pages):
                raise ValueError(f'{tid}.{eid}: unique in-range source pages required')
            linked_pages.update(pages)
            if entry.get('unitId') not in units:
                raise ValueError(f'{tid}.{eid}: unresolved integrated unit')
            sections = entry.get('sectionIndexes')
            if not isinstance(sections, list) or not sections or not all(type(i) is int and 0 <= i < len(topics[tid]['sections']) for i in sections) or len(set(sections)) != len(sections):
                raise ValueError(f'{tid}.{eid}: valid original sectionIndexes required')
            for key in ['terms', 'keyPoints']:
                values = entry.get(key)
                if not isinstance(values, list) or not values or (key == 'keyPoints' and not 2 <= len(values) <= 4):
                    raise ValueError(f'{tid}.{eid}: {key} requires ' + ('2–4 paragraphs' if key == 'keyPoints' else 'search terms'))
                for value in values:
                    require_text(value, f'{tid}.{eid}.{key}')
            for key in ['question', 'answer']:
                require_text(entry.get('recall', {}).get(key), f'{tid}.{eid}.recall.{key}')
            related = entry.get('relatedTopics')
            if not isinstance(related, list) or len(set(related)) != len(related) or not set(related) <= set(topics):
                raise ValueError(f'{tid}.{eid}: unresolved relatedTopics')
            refs = entry.get('sourceIds')
            if not isinstance(refs, list) or not refs or not all(isinstance(ref, str) for ref in refs) or not set(refs) <= resource_ids:
                raise ValueError(f'{tid}.{eid}: unresolved clinical sourceIds')
        if teaching_pages - linked_pages:
            raise ValueError(f'{tid}: teaching/exam pages without topic entries: {sorted(teaching_pages - linked_pages)}')


JS = r'''
/* enrichment-ui:start */
function isLearnOpen(){return S.learnExpandAll!==false&&!S.recall;}
function learnOpenAttr(){return isLearnOpen()?' open':'';}
function hlLearnText(s){
  if(!s)return '';
  return String(s).replace(/(不等於|不能|並非|不可|而非|相反|禁忌|切勿|最常搞混|常混淆|易混淆|誤以為|誤判|陷阱|鑑別)|([±+\-]?\d+(?:\.\d+)?(?:\s*[–~\-]\s*[±+\-]?\d+(?:\.\d+)?)?\s*(?:nm|μm|mmHg|mm|cm|mL|mg|g\/dL|D|Δ|Hz|dB|°|%|小時|分鐘|天|週|歲|倍)|[A-Za-z]\s*[=＝]\s*[A-Za-z0-9+\-*/()^₀₁₂₃₄₅₆₇₈₉\s]{1,16})/g,(m,trap,test)=>trap?`<mark class="hl-trap">${trap}</mark>`:`<mark class="hl-test">${test}</mark>`);
}
function extractChapterMemoryAnchors(t){
  if(!t||!t.chapter)return [];
  const re=/(?<![A-Za-z0-9_\u0370-\u03ff±+\-−＋－.,])(?:(?:1\s+|1[\/／])?[A-Za-z\u0370-\u03ff]{1,6}\s*[=＝]\s*[A-Za-z0-9\u0370-\u03ff+\-−＋－*/／×÷·・,()^₀₁₂₃₄₅₆₇₈₉.%=\s]{1,42}|(?:[<>≤≥＜＞≦≧]=?\s*)?[±+\-−＋－]?\d+(?:,\d{3})*(?:\.\d+)?(?:\s*[–~\-−－]\s*[±+\-−＋－]?\d+(?:,\d{3})*(?:\.\d+)?)?(?:\s*(?:mL\/100g\/min|mL\/min\/1\.73m²?|mL\/min|mL\/kg|mL\/h|mg\/kg\/day|mg\/kg\/d|mg\/kg|mg\/dL|mg\/min|mg\/day|mg\/d|g\/dL|nm|μm|mmHg|mm|cm|mL|mg|Δ|Hz|dB|°|%|小時|分鐘|天(?:[\/／]週)?|週|歲|倍)|\s+D)|[±+\-−＋－]\d+(?:\.\d+)?\s*D|\d+\.\d+\s*D)/g;
  const seen=new Set(),out=[];
  const add=(text,sourceLabel,href,target)=>{
    if(!text||out.length>=10)return;
    const s=String(text);
    for(const m of s.matchAll(re)){
      if(out.length>=10)break;
      const raw=m[0],endIdx=m.index+raw.length,tail=s.slice(endIdx,endIdx+3);
      if(/^[\/／×÷+\-−＋－·・=＝\d\u0370-\u03ffA-Za-z]/.test(tail))continue;
      const token=raw.trim().replace(/[+\-−＋－*/／×÷·・,(=＝\s]+$/,'').trim(),norm=token.replace(/\s+/g,'');
      if(!norm||/^[1\/／A-Za-z\u0370-\u03ff]+$/.test(norm)||(/[=＝]/.test(raw)&&!/[=＝].+/.test(norm))||seen.has(norm))continue;
      seen.add(norm);
      const clauses=s.split(/[。；！？\n]/).filter(Boolean);
      const clause=(clauses.find(c=>c.includes(token))||s).trim();
      const context=clause.length>64?clause.slice(0,64)+'…':clause;
      out.push({token,context,sourceLabel,href,target});
    }
  };
  (t.sections||[]).forEach((b,i)=>{
    const target=`section-${i}`,href=`#${t.id}-${target}`,lbl=`重點 #${i+1} · ${b.title||''}`;
    add(b.title,lbl,href,target);
    if(b.recall)add(b.recall,lbl,href,target);
    for(const pt of b.points||[])add(pt,lbl,href,target);
  });
  for(const e of chapterCoverage(t)?.entries||[]){
    const target=`coverage-${e.id}`,href=`#${t.id}-${target}`,lbl=`共筆 · ${e.title||''}`;
    add(e.title,lbl,href,target);
    add(e.clinicalLink,lbl,href,target);
    add(e.pitfall,lbl,href,target);
    for(const kp of e.keyPoints||[])add(kp,lbl,href,target);
  }
  if(t.notes)add(t.notes,'勘誤與判讀提醒',`#${t.id}-section-0`,'section-0');
  return out;
}
function chapterMemoryStrategy(t){
  if(!t||!t.chapter||S.recall)return '';
  const c=chapterEnrichment(t),cmp=t.compare||[],units=c?.integrated?.units||[];
  const chunkCards=units.length?units.map((unit,n)=>{
    const rawWhy=((unit.synthesis?.[0]||'').split(/[。；！？]/)[0]||'').trim();
    const shortClause=rawWhy.length>55?rawWhy.slice(0,55):rawWhy;
    const d=unit.decisions?.[0];
    return `<div class="mem-chunk-card"><div class="mem-chunk-step">主軸 ${n+1} / ${units.length}</div><a class="mem-chunk-link" href="#${t.id}-${unit.id}" data-action="coverage-focus" data-value="${t.id}|${unit.id}">${esc(unit.title)}</a>${shortClause?`<p class="mem-chunk-why"><strong>🔍 核心邏輯：</strong>${hlLearnText(esc(shortClause))}…</p>`:''}${d?`<div class="mem-chunk-ifthen"><span class="mem-if">👁️ IF ${esc(d.finding)}</span> <span class="mem-arrow">➔</span> <span class="mem-then">🚀 THEN ${esc(d.nextStep)}</span></div>`:''}<div class="mem-chunk-tags">${unit.sectionIndexes.map(i=>`<a class="mem-sec-pill" href="#${t.id}-section-${i}" data-action="coverage-focus" data-value="${t.id}|section-${i}">#${i+1} ${esc(t.sections[i]?.title||'')}</a>`).join('')}</div></div>`;
  }).join(''):(t.sections||[]).slice(0,4).map((s,n)=>`<div class="mem-chunk-card"><div class="mem-chunk-step">重點 ${n+1} / ${Math.min(4,t.sections.length)}</div><a class="mem-chunk-link" href="#${t.id}-section-${n}" data-action="coverage-focus" data-value="${t.id}|section-${n}">${esc(s.title)}</a><p class="mem-chunk-why"><strong>🔍 核心邏輯：</strong>${hlLearnText(esc((s.recall||s.points?.[0]||'').slice(0,55)))}…</p></div>`).join('');
  const anchors=extractChapterMemoryAnchors(t);
  const quantMod=anchors.length?`<div class="mem-module"><div class="mem-module-title">🔢 第二步：本章必背數值與公式速記卡（Dual-Coding &amp; Quantitative Anchors · ${anchors.length} 組必考閾值）</div><div class="mem-quant-grid">${anchors.map(a=>`<a class="mem-quant-card" href="${esc(a.href)}" data-action="coverage-focus" data-value="${t.id}|${esc(a.target)}"><span class="mem-quant-token">${esc(a.token)}</span><span class="mem-quant-context">${hlLearnText(esc(a.context))}</span><span class="mem-quant-src">${esc(a.sourceLabel)}</span></a>`).join('')}</div></div>`:'';
  const contrastMod=cmp.length?`<div class="mem-module"><div class="mem-module-title">⚡ 第三步：常混淆「看到 A ➔ 秒選 B」對比記憶卡（Contrastive Encoding · ${cmp.length} 組考場防呆）</div><div class="mem-contrast-grid">${cmp.map(row=>`<div class="mem-contrast-card"><div class="mem-contrast-vs"><span class="vs-badge">VS 對比</span><strong>${hlLearnText(esc(row[0]||''))}</strong></div><div class="mem-contrast-diff"><span class="mem-tag-test">🎯 秒殺鑑別</span><span>${hlLearnText(esc(row[1]||''))}</span></div><div class="mem-contrast-trap"><span class="mem-tag-trap">⚠️ 防錯口訣</span><span>${hlLearnText(esc(row[2]||''))}</span></div></div>`).join('')}</div></div>`:'';
  const feynmanPrompts=(c?.integrated?.objectives?.length?c.integrated.objectives:(t.sections||[]).slice(0,4).map(s=>s.recall||('不看筆記，用一句話說出「'+s.title+'」的機轉與判讀重點')));
  const doneCount=feynmanPrompts.filter((_,idx)=>meta['memory:'+t.id+':'+idx]?.mastered).length;
  const feynmanMod=`<div class="mem-module mem-feynman-module"><div class="mem-module-title">🎯 第四步：費曼一句話主動提取自測（Testing Effect · 已掌握 ${doneCount} / ${feynmanPrompts.length}）</div><div class="mem-feynman-list">${feynmanPrompts.map((qText,idx)=>{const mKey='memory:'+t.id+':'+idx,isDone=Boolean(meta[mKey]?.mastered);return `<div class="mem-feynman-row ${isDone?'is-mastered':''}"><button type="button" class="btn small ${isDone?'primary':'ghost'} mem-check-btn" data-action="memory-check" data-value="${t.id}|${idx}" aria-pressed="${isDone}">${isDone?'✓ 已能不看講出':'☐ 費曼自測打卡'}</button><span class="mem-feynman-q"><strong>Q${idx+1}（問自己為什麼）：</strong>${hlLearnText(esc(qText))}</span></div>`;}).join('')}</div></div>`;
  return `<section class="memory-strategy-hub" id="${t.id}-memory" aria-label="實證理解與記憶攻略"><div class="memory-strategy-head"><div class="mem-hub-heading"><span class="mem-strategy-badge">🧠 實證記憶科學攻略</span><strong class="mem-hub-title">先抓心智骨架 ➔ 鎖定數值錨點 ➔ 對比秒殺規則 ➔ 費曼提取自測</strong></div><p class="small mem-science-note">依據認知心理學實證（Sweller 認知負荷分塊 · Paivio 雙碼理論 · Dunlosky 對比編碼與精緻化詰問 · Roediger 主動提取效應），先用 30 秒建立全章骨架，記憶留存率遠高於重複被動閱讀。</p></div><div class="mem-module"><div class="mem-module-title">🧩 第一步：30 秒心智骨架圖（Schema Chunking · 先懂全章脈絡再填細節）</div><div class="mem-chunk-flow">${chunkCards}</div></div>${quantMod}${contrastMod}${feynmanMod}</section>`;
}
function chapterHighYieldBar(t){
  if(!t||!t.chapter)return '';
  const c=chapterEnrichment(t),cov=chapterCoverage(t),cmp=t.compare||[];
  const units=c?.integrated?.units?.length||0,entries=cov?.entries?.length||0;
  return `<section class="chapter-hy-bar" aria-label="本章必考考點與常混淆導覽"><div class="chapter-hy-legend"><span class="hy-legend-test">🎯 橘金標記＝必考數值／公式考點</span><span class="hy-legend-trap">⚠️ 玫紅標記＝常混淆鑑別陷阱</span><span class="small">${S.learnDigest?'⚡ 目前為速讀記憶骨架模式（僅顯示核心記憶卡、對照表與問答）':isLearnOpen()?'✓ 目前為全展開閱讀模式（免逐一點開）':S.recall?'目前為主動回想模式':'目前為分段收合模式'}</span></div><div class="actions"><a class="hy-jump-pill nav-pill-memory" href="#${t.id}-memory">🧠 實證記憶攻略（心智圖＋口訣）</a>${units?`<a class="hy-jump-pill" href="#${t.id}-${c.integrated.units[0].id}">🎯 ${units} 個整合必考單元</a>`:''}${cmp.length?`<a class="hy-jump-pill nav-pill-trap" href="#${t.id}-compare">⚠️ 常混淆比較（${cmp.length} 組）</a>`:''}${entries?`<a class="hy-jump-pill" href="#${t.id}-coverage">📄 共筆逐頁考點與陷阱（${entries} 題）</a>`:''}<a class="hy-jump-pill" href="#${t.id}-written">✍️ 手寫問答與詳解</a></div></section>`;
}
function chapterEnrichment(t){return D.enrichment?.chapters?.[t.id]||null;}
function chapterCoverage(t){return D.coverage?.chapters?.[t.id]||null;}
function coveragePageLabel(pages){const sorted=[...new Set(pages)].sort((a,b)=>a-b),ranges=[];for(let i=0;i<sorted.length;i++){const first=sorted[i];let last=first;while(sorted[i+1]===last+1)last=sorted[++i];ranges.push(first===last?String(first):first+'–'+last);}return ranges.join('、');}
function coverageLink(t,label,target,css=''){return `<a class="${esc(css)}" href="#${t.id}-${esc(target)}" data-action="coverage-focus" data-value="${t.id}|${esc(target)}">${esc(label)}</a>`;}
function coverageTarget(t,target){if(target==='written'||target==='memory')return Boolean(t?.chapter);if(target==='compare')return Boolean(t?.chapter&&(t.compare||[]).length);const ec=chapterEnrichment(t);if(target==='tables')return Boolean((ec?.summaryTables||[]).length);if(target==='case')return Boolean(ec?.integrated?.case);if(target==='connections')return Boolean((ec?.integrated?.connections||[]).length);if(target==='resources')return Boolean((ec?.resources||[]).length);if(target==='figure')return Boolean(ec?.figure);if(target==='deep')return Boolean((ec?.deepDive||[]).length);if(target==='challenge')return Boolean(ec?.oralChallenge);const c=chapterCoverage(t);if(!c)return false;if(target==='coverage')return true;if(target.startsWith('coverage-'))return c.entries.some(entry=>target==='coverage-'+entry.id);if(/^section-\d+$/.test(target))return Number(target.slice(8))<t.sections.length;return ec?.integrated?.units.some(unit=>unit.id===target)||false;}
function coverageFocus(value,updateHash=true){
  const [tid,target]=value.split('|'),t=D.topics.find(topic=>topic.id===tid);
  if(!t||!coverageTarget(t,target))return false;
  const digestHidden=S.learnDigest&&target!=='memory'&&target!=='compare'&&target!=='written'&&target!=='tables';
  const needRender=(target==='memory'&&S.recall)||digestHidden;
  if(target==='memory'&&S.recall)S.recall=false;
  if(digestHidden){S.learnDigest=false;S.learnExpandAll=true;}
  if(S.tab!=='learn'||S.learn!==tid){S.learn=tid;switchTab('learn');}
  else if(needRender)render();
  const anchor=tid+'-'+target,node=document.getElementById(anchor);
  if(!node)return false;
  for(let parent=node;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
  const focus=node.tagName==='DETAILS'?node.querySelector('summary'):node;
  if(focus){focus.setAttribute('tabindex','-1');focus.focus({preventScroll:true});}
  node.scrollIntoView({block:'start'});
  if(updateHash&&window.history?.replaceState)window.history.replaceState(null,'','#'+anchor);
  return true;
}
function coverageRestoreHash(){const h=window.location?.hash||'',match=h.match(/^#([a-z]+-\d{2})-(coverage(?:-[a-z][a-z0-9-]*)?|section-\d+|[a-z0-9-]+)$/);if(match&&coverageFocus(match[1]+'|'+match[2],false))return;if(/^#[a-z0-9-]+$/.test(h))for(const t of D.topics)if(h.startsWith('#'+t.id+'-')&&coverageFocus(t.id+'|'+h.slice(t.id.length+2),false))return;}
function coverageEntry(t,entry,c){
  const unit=c.integrated.units.find(unit=>unit.id===entry.unitId),covChap=chapterCoverage(t);
  const isExamPage=(covChap?.reviewedPages||[]).some(r=>r.kind==='exam'&&(entry.pages||[]).some(p=>p>=r.from&&p<=r.to));
  const teaching=`<div class="cov-keypoints-box"><div class="cov-box-label">🎯 必考考點整理</div>${entry.keyPoints.map(paragraph=>`<p>${hlLearnText(esc(paragraph))}</p>`).join('')}</div><div class="coverage-clinical"><div class="cov-testpoint-card"><p><strong>🎯 放進臨床判斷（必考考點）</strong>${hlLearnText(esc(entry.clinicalLink))}</p></div><div class="cov-pitfall-card"><p><strong>⚠️ 容易漏掉的差別（常混淆陷阱）</strong>${hlLearnText(esc(entry.pitfall))}</p></div></div>`;
  const answer=`<details class="coverage-answer"${learnOpenAttr()}><summary>${S.recall?'回想後，查看解析與參考回答':'回答後，查看參考回答'}</summary><div>${S.recall?teaching:''}<p class="coverage-recall-answer">${hlLearnText(esc(entry.recall.answer))}</p>${enrichmentSourceLinks(entry,c)}</div></details>`;
  return `<details class="coverage-entry" id="${t.id}-coverage-${entry.id}"${learnOpenAttr()}><summary><span>${esc(entry.title)}</span>${isExamPage?'<span class="cov-exam-pill">🎯 必考考點頁</span>':''}<span class="coverage-pages">PDF 頁 ${coveragePageLabel(entry.pages)}</span></summary><div class="coverage-entry-body"><p class="coverage-source">${esc(covChap.sourceFile)} · PDF 頁 ${coveragePageLabel(entry.pages)}</p><p class="coverage-terms">${entry.terms.map(x=>`<span class="cov-term-pill">${esc(x)}</span>`).join(' · ')}</p>${S.recall?'':teaching}<p class="coverage-question"><strong>換你整合</strong>${hlLearnText(esc(entry.recall.question))}</p>${answer}<nav class="coverage-backlinks" aria-label="${esc(entry.title)}的相關內容">${coverageLink(t,'回到單元：'+unit.title,entry.unitId)}${entry.sectionIndexes.map(i=>coverageLink(t,'基礎重點：'+t.sections[i].title,'section-'+i)).join('')}${coverageLink(t,'查看全章共筆對照','coverage')}</nav>${entry.relatedTopics.length?`<div class="coverage-related"><span>一起複習</span>${entry.relatedTopics.map(id=>btn(shortTitle(id),'learn-topic',id,'small')).join('')}</div>`:''}</div></details>`;
}
function coverageUnit(t,c,unit){const entries=(chapterCoverage(t)?.entries||[]).filter(entry=>entry.unitId===unit.id);return entries.length?`<section class="coverage-unit" aria-label="本單元共筆主題詳解"><div class="coverage-unit-heading"><h4>把共筆細節放回這個單元</h4><span>${entries.length} 個主題</span></div><p class="small">從原共筆頁面逐項整理，串連機轉、臨床意義與容易混淆的地方。</p>${entries.map(entry=>coverageEntry(t,entry,c)).join('')}</section>`:'';}
function coverageAudit(chapter){const names={teaching:'教學內容',exam:'題目概念',administrative:'編務或重複頁'},limitations=chapter.sourceLimitations||[];return `${limitations.length?`<section class="coverage-limitations" aria-label="原共筆的內容限制"><h4>原檔限制與本版處理</h4>${limitations.map(item=>`<div><p><strong>PDF 頁 ${coveragePageLabel(item.pages)}</strong>${esc(item.reason)}</p><p>${esc(item.handling)}</p></div>`).join('')}</section>`:''}<details class="coverage-audit"${learnOpenAttr()}><summary>頁面核對紀錄</summary><p class="small">頁碼採 PDF 檔案的頁面順序；每頁只歸入一類。題目以概念重述。</p><ul>${chapter.reviewedPages.map(span=>`<li><span>頁 ${span.from===span.to?span.from:span.from+'–'+span.to} · ${names[span.kind]}</span><p>${esc(span.note)}</p></li>`).join('')}</ul></details>`;}
function coverageEntryOutline(t,chapter){const course=chapterEnrichment(t).integrated;return course.units.map(unit=>{const entries=chapter.entries.filter(entry=>entry.unitId===unit.id);return entries.length?`<div class="coverage-outline-unit"><h4>${coverageLink(t,'單元：'+unit.title,unit.id)}</h4><ul>${entries.map(entry=>`<li>${coverageLink(t,entry.title,'coverage-'+entry.id)}<span>頁 ${coveragePageLabel(entry.pages)}</span></li>`).join('')}</ul></div>`:'';}).join('');}
function coverageOutline(t){const chapter=chapterCoverage(t);if(!chapter)return '';const companions=Array.isArray(chapter.companionSources)&&chapter.companionSources.length?`<p class="small">合併對照：${chapter.companionSources.map(s=>esc(s.sourceFile)+'（'+s.pageCount+' 頁）').join('、')}</p>`:'';return `<details class="coverage-outline" id="${t.id}-coverage"${learnOpenAttr()}><summary><span>本章共筆對照</span><span>${chapter.entries.length} 個主題 · 核對 ${chapter.pageCount} 頁</span></summary><div><p class="coverage-scope">逐頁核對主題；教學重述，非原文全文或官方考綱。</p><p class="small">${esc(chapter.sourceFile)} · 查核 ${esc(D.coverage.reviewedDate)}。點選主題可直接打開對應詳解。</p>${companions}${coverageEntryOutline(t,chapter)}${coverageAudit(chapter)}</div></details>`;}
function coverageOverview(){
  const chapters=D.topics.filter(t=>chapterCoverage(t));if(!chapters.length)return '';
  const count=chapters.reduce((n,t)=>n+chapterCoverage(t).entries.length,0),pages=chapters.reduce((n,t)=>n+chapterCoverage(t).pageCount,0);
  return `<section class="coverage-overview" aria-label="原共筆主題對照"><div class="coverage-overview-heading"><h2>從共筆找到每個主題的位置</h2><p>${chapters.length} 章 · 核對 ${pages} 頁 · ${count} 個主題詳解</p></div><p class="coverage-scope">${esc(D.coverage.scopeNote)}</p><details class="coverage-all"><summary>展開全冊共筆對照</summary><p class="small">依章節與學習單元排列。選擇主題，直接前往詳解；各章保留頁面核對紀錄。</p>${chapters.map(t=>{const chapter=chapterCoverage(t);return `<details class="coverage-all-chapter"><summary><span>${esc(t.title)}</span><span>${chapter.entries.length} 個主題 · ${chapter.pageCount} 頁</span></summary><div>${coverageEntryOutline(t,chapter)}<p>${coverageLink(t,'查看本章頁面核對紀錄','coverage')}</p></div></details>`;}).join('')}</details></section>`;
}
function enrichmentSourceLinks(item,chapter){const ids=new Set(item.sourceIds||[]),sources=(chapter.resources||[]).filter(r=>ids.has(r.id));return sources.length?`<div class="enrichment-citations"><span>依據</span>${sources.map(r=>`<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title)}</a>`).join('')}</div>`:'';}
function enrichmentResourceItems(resources){return `<ul>${resources.map(r=>`<li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title)}</a><span class="enrichment-provider">${esc(r.kind)} · ${esc(r.provider)}</span><p>${esc(r.note)}</p></li>`).join('')}</ul>`;}
function enrichmentContextSources(item,c){const ids=new Set(item.sourceIds||[]),resources=(c.resources||[]).filter(r=>ids.has(r.id));return resources.length?`<details class="enrichment-context-sources"${learnOpenAttr()}><summary>搭配圖譜、影片與文獻理解本單元</summary><div class="enrichment-resource-group">${enrichmentResourceItems(resources)}</div></details>`:'';}
function enrichmentNav(t){const c=chapterEnrichment(t),memLink=t.chapter?`<a href="#${t.id}-memory" class="nav-pill-memory">🧠 記憶攻略</a>`:'',wLink=t.chapter?`<a href="#${t.id}-written">手寫問答</a>`:'',cmpLink=(t.compare||[]).length?`<a href="#${t.id}-compare" class="nav-pill-trap">⚠️ 常混淆比較</a>`:'';if(!c)return (memLink||wLink||cmpLink)?`<nav class="enrichment-nav" aria-label="本章延伸學習"><span>延伸學習</span>${memLink}${cmpLink}${wLink}</nav>`:'';const tableLink=(c.summaryTables||[]).length?`<a href="#${t.id}-tables">重點表格</a>`:'';if(c.integrated)return `<nav class="enrichment-nav" aria-label="本章學習路徑"><span>本章路徑</span>${memLink}${chapterCoverage(t)?coverageLink(t,'共筆對照（'+chapterCoverage(t).entries.length+' 主題）','coverage'):''}${tableLink}${cmpLink}${c.integrated.units.map((u,n)=>`<a href="#${t.id}-${u.id}">${n+1}. ${esc(u.title)}</a>`).join('')}${c.integrated.case?`<a href="#${t.id}-case">整合病例</a>`:''}${c.integrated.connections?.length?`<a href="#${t.id}-connections">跨章串連</a>`:''}${wLink}${(c.resources||[]).length?`<a href="#${t.id}-resources">延伸資源</a>`:''}</nav>`;return `<nav class="enrichment-nav" aria-label="本章延伸學習"><span>延伸學習</span>${memLink}${c.figure?`<a href="#${t.id}-figure">圖解</a>`:''}${tableLink}${cmpLink}${(c.deepDive||[]).length?`<a href="#${t.id}-deep">深入理解</a>`:''}${c.oralChallenge?`<a href="#${t.id}-challenge">口述挑戰</a>`:''}${wLink}${(c.resources||[]).length?`<a href="#${t.id}-resources">延伸資源</a>`:''}</nav>`;}
function enrichmentFigure(t,c){const f=c.figure;if(!f)return '';const src=f.src||('assets/figures/'+t.id+'.svg');return `<figure class="enrichment-figure" id="${t.id}-figure"><img class="enrichment-image" src="${esc(src)}" alt="${esc(f.alt)}" width="960" height="560" loading="lazy" decoding="async"><p class="enrichment-image-fallback" hidden>圖解暫時無法顯示，請先閱讀下方圖說與延伸資料。</p><figcaption><div class="enrichment-figure-heading"><strong>${esc(f.title)}</strong><a href="${esc(src)}" target="_blank" rel="noopener noreferrer">放大圖解</a></div><p>${esc(f.caption)}</p><p class="small">概念示意圖，非實際臨床影像。</p>${enrichmentSourceLinks(f,c)}</figcaption></figure>`;}
function enrichmentSummaryTables(t,c){if(!(c.summaryTables||[]).length)return '';return `<section class="enrichment-tables" id="${t.id}-tables" aria-label="本章表格重點整理"><h3>表格重點整理</h3>${c.summaryTables.map(tb=>{const cap=tb.caption?`<p class="small">${esc(tb.caption)}</p>`:'',tbl=`<div class="table-wrap"><table class="progress-table enrichment-summary-table"><thead><tr>${tb.headers.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${tb.rows.map(r=>`<tr>${r.map(cell=>`<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${enrichmentSourceLinks(tb,c)}`;return S.recall?`<details class="enrichment-detail"><summary>回想後，展開「${esc(tb.title)}」表格</summary><div>${cap}${tbl}</div></details>`:`<div class="enrichment-table-item"><h4>${esc(tb.title)}</h4>${cap}${tbl}</div>`;}).join('')}</section>`;}
function enrichmentDeepDive(b,c){const kind=b.heading.startsWith('陷阱')?'trap':b.heading.startsWith('機轉')?'mechanism':'reasoning';return `<details class="enrichment-detail" data-dive-kind="${kind}"${learnOpenAttr()}><summary>${esc(b.heading)}</summary><div>${b.paragraphs.map(p=>`<p>${hlLearnText(esc(p))}</p>`).join('')}${enrichmentSourceLinks(b,c)}</div></details>`;}
function enrichmentChallenge(t,c){if(!c.oralChallenge)return '';return `<section class="enrichment-challenge" id="${t.id}-challenge"><h3>口述挑戰</h3><p>${esc(c.oralChallenge.question)}</p><details class="enrichment-detail"${learnOpenAttr()}><summary>回答後，查看重點</summary><div><p class="preline">${hlLearnText(esc(c.oralChallenge.answer))}</p>${enrichmentSourceLinks(c.oralChallenge,c)}</div></details></section>`;}
function enrichmentResources(t,c){if(!(c.resources||[]).length)return '';return `<section class="enrichment-resources" id="${t.id}-resources" aria-label="延伸學習資源"><h3>本章資源索引</h3><p class="small">依提示找出重點，再回到單元用自己的話解釋。最近查核 ${esc(D.enrichment.reviewedDate||'2026-10-11')}。</p>${['圖譜','影片','期刊','指南'].map(kind=>{const resources=(c.resources||[]).filter(r=>r.kind===kind);return resources.length?`<details class="enrichment-resource-group"${learnOpenAttr()}><summary>${kind} <span class="small">${resources.length} 項</span></summary>${enrichmentResourceItems(resources)}</details>`:'';}).join('')}</section>`;}
function renderEnrichment(t){const c=chapterEnrichment(t);if(!c)return '';return `<section class="enrichment-block" aria-label="本章練習與資源">${c.integrated?'':`${enrichmentFigure(t,c)}${enrichmentSummaryTables(t,c)}${(c.deepDive||[]).length?`<section class="enrichment-deep" id="${t.id}-deep" aria-label="深入理解"><h3>深入理解</h3>${c.deepDive.map(b=>enrichmentDeepDive(b,c)).join('')}</section>`:''}`}${enrichmentChallenge(t,c)}${enrichmentResources(t,c)}</section>`;}
function renderLessonSection(t,b,i,compact=false){const key=t.id+':'+i,shown=S.revealed.has(key),title=`<span class="step-number">${i+1}</span>${esc(b.title)}`,ref=b.ref?`<p class="small source-location">${esc(t.source)} · 頁 ${esc(b.ref)}</p>`:'',testBanner=!S.recall&&b.recall?`<div class="section-test-banner"><strong>🎯 本節必考考點：</strong><span>${hlLearnText(esc(b.recall))}</span></div>`:'';if(compact&&!S.recall)return `<details class="integrated-reference" id="${t.id}-section-${i}"${learnOpenAttr()}><summary>${title}</summary><div>${ref}${medicalReviewNote(b.medicalReview)}${testBanner}${list(b.points)}</div></details>`;return `<section class="lesson-block" id="${t.id}-section-${i}"><h3>${title}</h3>${ref}${b.medicalReview&&!S.recall?medicalReviewNote(b.medicalReview):''}${testBanner}${S.recall?`<div class="recall-box"><p>${esc(b.recall||'先不看筆記：請說出「'+b.title+'」的核心重點，以及要留意的例外。')}</p><button class="btn small" data-action="reveal" data-value="${key}" aria-expanded="${shown}">${shown?'再次遮住':'查看重點'}</button>${shown?`<div class="recall-answer">${list(b.points)}${medicalReviewNote(b.medicalReview)}</div><div class="actions"><span class="small">剛才的回想：</span>${[[true,'說得出來'],[false,'還要再練']].map(([val,label])=>`<button class="chip" data-action="recall-rating" data-value="${key}|${val}" aria-pressed="${meta['recall:'+key]?.mastered===val}">${label}</button>`).join('')}</div>`:''}</div>`:list(b.points)}</section>`;}
function integratedDecisionRows(unit){
  let content;
  if(S.recall){
    content=unit.decisions.map(d=>`<details class="integrated-decision-recall"><summary>${esc(d.finding)}<span class="small">先說出解讀與下一步，再展開</span></summary><div><p><strong>怎麼解讀</strong>${esc(d.interpretation)}</p><p><strong>下一步</strong>${esc(d.nextStep)}</p></div></details>`).join('');
  }else{
    const rows=unit.decisions.map(d=>`<div class="integrated-decision-row" role="row"><p role="cell"><span>看到什麼</span>${esc(d.finding)}</p><p role="cell"><span>怎麼解讀</span>${esc(d.interpretation)}</p><p role="cell"><span>下一步</span>${esc(d.nextStep)}</p></div>`).join('');
    content=`<div role="table" aria-label="臨床線索與下一步"><div class="integrated-decision-head" role="row"><span role="columnheader">看到什麼</span><span role="columnheader">怎麼解讀</span><span role="columnheader">下一步</span></div>${rows}</div>`;
  }
  return `<section class="integrated-decisions" aria-label="從發現到下一步"><h4>把線索轉成判斷</h4>${content}</section>`;
}
function integratedCaseStep(step,n,c){
  return `<li><details class="integrated-case-step" ${isLearnOpen()||n===0?'open':''}>
    <summary>階段 ${n+1}</summary><div><p>${esc(step.newInfo)}</p><p class="integrated-case-prompt">${esc(step.prompt)}</p>
      <details class="enrichment-detail integrated-case-answer"${learnOpenAttr()}><summary>回答後，查看推理</summary><div>
        <p><strong>參考回答</strong></p><p class="preline">${hlLearnText(esc(step.answer))}</p>
        <p><strong>推理依據</strong></p><p>${hlLearnText(esc(step.rationale))}</p>${enrichmentSourceLinks(step,c)}
      </div></details>
    </div></details></li>`;
}
function integratedCase(t,c){
  const problem=c.integrated.case;
  return `<section class="integrated-case" id="${t.id}-case" aria-labelledby="${t.id}-case-title">
    <h3 id="${t.id}-case-title">整合病例 · ${esc(problem.title)}</h3>
    <p class="integrated-case-stem">${esc(problem.stem)}</p>
    <p class="small">每一階段先說出判斷與理由，再展開參考回答；完成後再看下一階段。</p>
    <ol class="integrated-case-steps">${problem.steps.map((step,n)=>integratedCaseStep(step,n,c)).join('')}</ol>
  </section>`;
}
function integratedConnections(t,c){return `<section class="integrated-connections" id="${t.id}-connections"><h3>跨章串連</h3><ul>${c.integrated.connections.map(link=>`<li>${btn(shortTitle(link.topicId),'learn-topic',link.topicId,'small')}<p>${esc(link.reason)}</p></li>`).join('')}</ul></section>`;}
function integratedSynthesis(t,c,unit){
  const paragraphs=unit.synthesis.map(p=>`<p>${hlLearnText(esc(p))}</p>`).join('');
  const figure=unit.showFigure?enrichmentFigure(t,c):'';
  if(S.recall)return `<details class="enrichment-detail integrated-synthesis-recall"><summary>回想後，查看概念串連${unit.showFigure?'與圖解':''}</summary><div>${paragraphs}${figure}</div></details>`;
  return `<div class="integrated-synthesis">${paragraphs}</div>${figure}`;
}
function integratedUnit(t,c,unit,n){
  const sections=unit.sectionIndexes.map(i=>renderLessonSection(t,t.sections[i],i,true)).join('');
  const depth=unit.deepDiveIndexes.map(i=>enrichmentDeepDive(c.deepDive[i],c)).join('');
  return `<section class="integrated-unit" id="${t.id}-${unit.id}" aria-labelledby="${t.id}-${unit.id}-title">
    <div class="integrated-unit-heading"><span>學習單元 ${n+1} / ${c.integrated.units.length}</span><h3 id="${t.id}-${unit.id}-title">${esc(unit.title)}</h3></div>
    ${integratedSynthesis(t,c,unit)}
    <div class="integrated-reference-group"><h4>${S.recall?'逐點回想':'回到檢查與知識細節'}</h4>${sections}</div>
    ${depth?`<section class="integrated-depth" aria-label="機轉與例外"><h4>往下追問：機轉與例外</h4>${depth}</section>`:''}
    ${coverageUnit(t,c,unit)}${integratedDecisionRows(unit)}${enrichmentContextSources(unit,c)}
  </section>`;
}
function renderLessonContent(t){
  const c=chapterEnrichment(t),memBlock=chapterMemoryStrategy(t);
  const wBlock=t.chapter?`<section class="written-chapter-wrap" id="${t.id}-written" data-written-slot="chapter" data-topic-id="${esc(t.id)}">${window.OphWritten?.chapterHtml?.(t)||''}</section>`:'';
  if(!c?.integrated)return memBlock+t.sections.map((b,i)=>renderLessonSection(t,b,i)).join('')+wBlock;
  const course=c.integrated;
  const intro=`<section class="integrated-intro" aria-label="本章學習目標"><p class="integrated-framing">${esc(course.framing)}</p><h3>讀完這章，要能回答</h3><ul>${course.objectives.map(objective=>`<li>${esc(objective)}</li>`).join('')}</ul></section>`;
  return memBlock+intro+coverageOutline(t)+enrichmentSummaryTables(t,c)+course.units.map((unit,n)=>integratedUnit(t,c,unit,n)).join('')+integratedCase(t,c)+integratedConnections(t,c)+wBlock;
}
function enrichmentIndex(){
  const out=[];
  for(const t of D.topics){
    const c=chapterEnrichment(t);
    if(!c)continue;
    const common={topicId:t.id,chapter:t.chapter,action:'learn-topic',target:t.id};
    for(const entry of chapterCoverage(t)?.entries||[])out.push({...common,type:'共筆主題詳解',title:entry.title,body:[...entry.terms,...entry.keyPoints,entry.clinicalLink,entry.pitfall,entry.recall.question,entry.recall.answer].join(' '),ref:coveragePageLabel(entry.pages),action:'coverage-focus',target:t.id+'|coverage-'+entry.id});
    for(const tb of c.summaryTables||[])out.push({...common,type:'重點表格',title:tb.title,body:[tb.caption||'',...tb.headers,...tb.rows.flat()].join(' ')});
    if(c.figure)out.push({...common,type:'圖解',title:c.figure.title,body:c.figure.caption+' '+c.figure.alt});
    for(const b of c.deepDive||[])out.push({...common,type:'深入理解',title:b.heading,body:b.paragraphs.join(' ')});
    if(c.oralChallenge)out.push({...common,type:'口述挑戰',title:c.oralChallenge.question,body:c.oralChallenge.answer});
    for(const r of c.resources||[])out.push({...common,type:'延伸資源',title:r.title,body:r.provider+' '+r.kind+' '+r.note});
    if(c.integrated){
      const integrated=c.integrated;
      out.push({...common,type:'學習目標',title:t.title,body:integrated.framing+' '+integrated.objectives.join(' ')});
      for(const u of integrated.units)out.push({...common,type:'整合單元',title:u.title,body:[...u.synthesis,...u.decisions.flatMap(d=>[d.finding,d.interpretation,d.nextStep])].join(' ')});
      for(const step of integrated.case?.steps||[])out.push({...common,type:'整合病例',title:integrated.case.title+' · '+step.prompt,body:[integrated.case.stem,step.newInfo,step.answer,step.rationale].join(' ')});
      for(const link of integrated.connections||[])out.push({...common,type:'跨章串連',title:t.title+' / '+shortTitle(link.topicId),body:link.reason});
    }
  }
  for(const path of D.enrichment?.learningPaths||[]){
    const target=path.topicIds[0],topic=D.topics.find(t=>t.id===target);
    out.push({topicId:target,chapter:topic?.chapter||0,action:'learn-topic',target,type:'學習路徑',title:path.title,body:path.question+' '+path.topicIds.map(shortTitle).join(' ')});
  }
  return out;
}
function enrichmentLearningPaths(){const paths=D.enrichment?.learningPaths||[];return paths.length?`<section class="integrated-paths" aria-labelledby="paths-title"><div class="section-heading"><h2 id="paths-title">從症狀出發</h2><span class="small">每條路線串連數章：症狀 → 檢查 → 機轉 → 處置</span></div><div class="path-grid">${paths.map(path=>`<article class="path-card"><span class="path-count">${path.topicIds.length} 章</span><h3>${esc(path.title)}</h3><p>${esc(path.question)}</p><div class="path-steps">${path.topicIds.map((id,n)=>btn((n+1)+'. '+shortTitle(id),'learn-topic',id,'small')).join('')}</div></article>`).join('')}</div></section>`:'';}
function enrichmentOverview(){
  const chapters=D.topics.filter(t=>chapterEnrichment(t));
  if(!chapters.length)return '';
  const figs=chapters.filter(t=>chapterEnrichment(t).figure).length;
  const sections=chapters.reduce((n,t)=>n+(chapterEnrichment(t).deepDive?.length||0),0);
  const resources=chapters.reduce((n,t)=>n+(chapterEnrichment(t).resources?.length||0),0);
  const integrated=chapters.filter(t=>chapterEnrichment(t).integrated);
  const units=integrated.reduce((n,t)=>n+chapterEnrichment(t).integrated.units.length,0);
  const figNote=figs?`${figs} 張概念圖、`:'';
  const description=integrated.length?`${units} 個整合單元、${integrated.length} 個分階段病例，搭配 ${figNote}${sections} 組深入解析及 ${resources} 筆延伸資源。每章先理解機轉，再用病例練判斷。`:`${figNote}${sections} 組深入理解與 ${resources} 筆延伸資源，已加入各章。可直接搜尋概念、圖解或資源名稱。`;
  return `<section class="enrichment-overview" aria-label="整合學習"><div><strong>${integrated.length?'把知識、圖解與臨床判斷串起來':'圖解與延伸學習'}</strong><p>${description}</p></div>${btn('開始第一章','learn-topic',chapters[0].id,'small')}</section>${enrichmentLearningPaths()}${coverageOverview()}`;
}
window.addEventListener('hashchange',coverageRestoreHash);
window.addEventListener('load',coverageRestoreHash);
document.addEventListener('error',e=>{const image=e.target;if(!image?.classList?.contains('enrichment-image'))return;image.hidden=true;const fallback=image.closest('figure')?.querySelector('.enrichment-image-fallback');if(fallback)fallback.hidden=false;},true);
function interviewSamples(i){const s=D.interviewSamples,list=s?.answers?.[i.id];if(!list)return '';return `<section class="interview-samples" aria-label="三位示範者的回答"><div class="preview-heading"><span class="tag">示範回答</span><span class="small">3 位虛構示範者</span></div><h3>聽聽三個人怎麼回答</h3><p class="small">${esc(i.clinical?s.clinicalNote:s.note)}</p>${list.map((text,n)=>{const v=s.versions[n];return `<details class="interview-sample"><summary>${esc(v.label)}<span class="small">${esc(i.clinical?v.clinicalHint:v.hint)}</span></summary><div><p class="preline">${esc(text)}</p><div class="actions">${btn('帶入此版本改寫','use-sample',String(n),'small')}</div></div></details>`;}).join('')}</section>`;}
/* enrichment-ui:end */
'''


CSS = r'''
/* enrichment-styles:start */
.enrichment-nav{display:flex;align-items:center;flex-wrap:wrap;gap:8px 16px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:14px 0;margin:20px 0;font-size:14px;line-height:1.7}.enrichment-nav>span{color:var(--muted);font-size:12px;margin-right:2px}.enrichment-nav>a{padding:4px 0;color:var(--blue);text-decoration-thickness:1px}.enrichment-block{padding:30px 0;border-top:2px solid #adcdd1;max-width:76ch;margin:24px auto 0}.enrichment-section-heading{display:flex;justify-content:space-between;align-items:baseline;gap:14px;flex-wrap:wrap;margin-bottom:21px}.enrichment-section-heading h3{font-size:1.13rem}.enrichment-section-heading .small{font-size:12px;color:var(--muted)}.enrichment-figure{margin:0 0 28px;scroll-margin-top:90px}.enrichment-image{display:block;width:100%;height:auto;max-height:700px;object-fit:contain;background:#fff;border:1px solid var(--line);border-radius:5px}.enrichment-figure figcaption{padding:16px 0 0;font-size:14px;line-height:1.9;color:var(--ink)}.enrichment-figure figcaption p{margin-top:9px}.enrichment-figure-heading{display:flex;justify-content:space-between;align-items:baseline;gap:14px;flex-wrap:wrap}.enrichment-figure-heading strong{font-size:16px;font-weight:600}.enrichment-figure-heading>a{font-size:14px;padding:5px 0}.enrichment-image-fallback{padding:22px;border:1px solid var(--line);background:#f5f9fa;border-radius:5px;font-size:15px;line-height:1.85;color:var(--muted)}.enrichment-citations{display:flex;gap:5px 13px;align-items:baseline;flex-wrap:wrap;margin-top:14px;font-size:12px;line-height:1.8;color:var(--muted)}.enrichment-citations>span{flex-shrink:0}.enrichment-citations a{color:#426b78;text-decoration-thickness:1px;overflow-wrap:anywhere}.enrichment-deep,.enrichment-challenge,.enrichment-resources{padding:25px 0;border-top:1px solid var(--line);scroll-margin-top:90px}.enrichment-deep>h3,.enrichment-challenge>h3,.enrichment-resources>h3{font-size:1.05rem;margin-bottom:15px;color:var(--navy)}.enrichment-detail{border-bottom:1px solid var(--line)}.enrichment-detail>summary{padding:17px 4px;font-size:16px;font-weight:600;line-height:1.8;color:#245968}.enrichment-detail>div{padding:0 4px 21px;font-size:16px;line-height:1.95}.enrichment-detail>div>p+p{margin-top:14px}.enrichment-challenge>p{font-size:16px;line-height:1.95;margin:0 0 15px}.enrichment-challenge .enrichment-detail{border:1px solid var(--line);border-radius:5px;padding:0 16px;background:#f8fbfb}.enrichment-challenge .enrichment-detail>summary{font-size:14px}.enrichment-resource-group{margin-top:23px}.enrichment-resource-group h4{font-size:14px;font-weight:600;line-height:1.8;color:var(--muted);margin:0 0 9px}.enrichment-resource-group ul{list-style:none;padding:0;margin:0}.enrichment-resource-group li{padding:16px 0;border-top:1px solid #e3ecef;margin:0}.enrichment-resource-group li>a{font-size:16px;font-weight:600;line-height:1.8}.enrichment-provider{display:block;font-size:12px;color:var(--muted);margin-top:4px}.enrichment-resource-group li>p{margin:8px 0 0;font-size:15px;line-height:1.9;color:var(--ink)}.enrichment-overview{display:flex;align-items:center;justify-content:space-between;gap:22px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:19px 2px;margin:0 0 28px}.enrichment-overview strong{font-size:16px;font-weight:600;color:var(--navy)}.enrichment-overview p{font-size:14px;color:var(--muted);line-height:1.9;margin-top:6px;max-width:75ch}.enrichment-overview>.btn{flex-shrink:0}.enrichment-nav a:focus-visible,.enrichment-detail summary:focus-visible,.enrichment-figure-heading a:focus-visible{outline:3px solid #258b99;outline-offset:3px}
@media(max-width:760px){.enrichment-nav{gap:8px 17px;margin:19px 0;padding:10px 0}.enrichment-nav>a{min-height:44px;display:inline-flex;align-items:center;font-size:14px}.enrichment-nav>span{flex-basis:100%;font-size:12px}.enrichment-block{padding-top:25px}.enrichment-section-heading{gap:8px;margin-bottom:18px}.enrichment-section-heading h3{font-size:18px}.enrichment-image{max-height:none}.enrichment-figure,.enrichment-deep,.enrichment-challenge,.enrichment-resources{scroll-margin-top:145px}.enrichment-figure-heading>a{min-height:44px;display:inline-flex;align-items:center}.enrichment-figure figcaption{font-size:14px;line-height:1.9}.enrichment-figure-heading strong{font-size:16px}.enrichment-detail>summary{font-size:16px;padding:17px 0;min-height:52px}.enrichment-detail>div{font-size:16px;line-height:1.95;padding-left:0;padding-right:0}.enrichment-challenge>p{font-size:16px}.enrichment-citations{font-size:12px;line-height:1.85;gap:7px 12px}.enrichment-challenge .enrichment-detail{padding-left:14px;padding-right:14px}.enrichment-resource-group li>a{font-size:16px;line-height:1.9}.enrichment-resource-group li>p{font-size:16px;line-height:1.95}.enrichment-provider{font-size:12px}.enrichment-overview{display:block;padding:20px 1px;margin-bottom:23px}.enrichment-overview p{font-size:14px}.enrichment-overview>.btn{margin-top:15px;min-height:44px;font-size:14px}}

.integrated-intro{max-width:76ch;margin:25px auto 15px;padding:0 0 25px;border-bottom:1px solid var(--line)}
.integrated-framing{font-size:17px;line-height:1.95;color:var(--navy);margin:0 0 22px}
.integrated-intro h3{font-size:15px;color:var(--muted);margin-bottom:10px}
.integrated-intro ul{padding-left:22px;margin:0;line-height:1.9;font-size:16px}
.integrated-intro li+li{margin-top:7px}
.integrated-unit,.integrated-case,.integrated-connections{max-width:76ch;margin:0 auto;padding:30px 0;border-bottom:1px solid var(--line);scroll-margin-top:90px}
.integrated-unit-heading{margin-bottom:20px}
.integrated-unit-heading>span{display:block;font-size:12px;color:var(--muted);margin-bottom:8px}
.integrated-unit-heading h3{font-size:22px;line-height:1.6;color:var(--navy);margin:0}
.integrated-synthesis{font-size:17px;line-height:1.95;margin-bottom:24px}
.integrated-synthesis p+p{margin-top:16px}
.integrated-unit .enrichment-figure{margin:26px 0}
.integrated-reference-group,.integrated-depth,.integrated-decisions{margin-top:27px}
.integrated-unit h4{font-size:14px;color:var(--muted);font-weight:600;margin:0 0 12px;line-height:1.8}
.integrated-reference{border-top:1px solid var(--line);scroll-margin-top:90px}
.integrated-reference>summary{display:flex;align-items:baseline;gap:10px;position:relative;padding:15px 25px 15px 0;font-size:16px;font-weight:600;line-height:1.85;color:var(--navy);list-style:none}
.integrated-reference>summary::-webkit-details-marker{display:none}
.integrated-reference>summary:after{content:'＋';position:absolute;right:1px;top:16px;font-size:16px;font-weight:400;color:var(--muted)}
.integrated-reference[open]>summary:after{content:'−'}
.integrated-reference .step-number{flex-shrink:0;margin:0;width:24px;height:24px;font-size:12px;line-height:24px;display:inline-flex;align-items:center;justify-content:center}
.integrated-reference>div{font-size:16px;line-height:1.95;padding:0 0 18px 34px}
.integrated-reference .source-location{font-size:12px;margin:0 0 8px}
.integrated-reference-group>.lesson-block{padding:18px 0}
.integrated-depth .enrichment-detail>summary{font-size:16px}
.integrated-depth .enrichment-detail>div{font-size:16px}
.integrated-synthesis-recall{margin:0 0 24px}
.integrated-synthesis-recall .enrichment-figure{margin-bottom:0}
.integrated-decision-head,.integrated-decision-row{display:grid;grid-template-columns:1fr 1.3fr 1.3fr;gap:16px}
.integrated-decision-head{font-size:12px;color:var(--muted);padding:0 0 9px}
.integrated-decision-row{padding:15px 0;border-top:1px solid var(--line);font-size:15px;line-height:1.9}
.integrated-decision-row>p{margin:0;overflow-wrap:anywhere}
.integrated-decision-row>p>span{display:none}
.integrated-decision-recall{border-top:1px solid var(--line)}
.integrated-decision-recall>summary{font-size:16px;line-height:1.9;padding:14px 0;color:var(--navy)}
.integrated-decision-recall>summary>.small{display:block;padding-left:17px;font-size:12px;color:var(--muted);font-weight:400}
.integrated-decision-recall>div{padding:0 0 17px;font-size:16px;line-height:1.95}
.integrated-decision-recall p+p{margin-top:13px}
.integrated-decision-recall strong{display:block;font-size:13px;color:var(--muted)}
.enrichment-context-sources{margin-top:20px;border-top:1px solid var(--line);font-size:14px}
.enrichment-context-sources>summary{padding:14px 0;line-height:1.8;color:#426b78}
.enrichment-context-sources>.enrichment-resource-group{margin-top:0}
.enrichment-context-sources .enrichment-resource-group li>a{font-size:15px}
.enrichment-context-sources .enrichment-resource-group li>p{font-size:14px}
.integrated-case>h3,.integrated-connections>h3{font-size:21px;color:var(--navy);line-height:1.6;margin:0 0 18px}
.integrated-case-stem{font-size:17px;line-height:1.95;margin:0 0 14px}
.integrated-case>.small{font-size:13px;color:var(--muted);line-height:1.9}
.integrated-case-steps{list-style:none;margin:20px 0 0;padding:0;border-top:1px solid var(--line)}
.integrated-case-steps>li{margin:0;padding:0;border-bottom:1px solid var(--line)}
.integrated-case-step>summary{font-size:16px;line-height:1.8;color:#245968;padding:17px 0;font-weight:600}
.integrated-case-step>div{font-size:16px;line-height:1.95;padding-bottom:20px}
.integrated-case-prompt{font-weight:600;margin-top:16px;color:var(--navy)}
.integrated-case-answer{margin-top:15px;border:1px solid var(--line);padding:0 16px;border-radius:5px;background:#f8fbfb}
.integrated-case-answer>summary{font-size:14px}
.integrated-case-answer>div>p+p{margin-top:10px}
.integrated-connections ul{list-style:none;padding:0;margin:0}
.integrated-connections li{padding:16px 0;border-top:1px solid var(--line)}
.integrated-connections li>p{font-size:15px;line-height:1.9;margin-top:10px}
.integrated-paths{margin:8px 0 30px}
.integrated-paths .section-heading{margin-bottom:10px}
.integrated-path{border-bottom:1px solid var(--line)}
.integrated-path>summary{display:flex;align-items:baseline;justify-content:space-between;gap:16px;padding:16px 26px 16px 0;position:relative;font-size:16px;font-weight:600;color:var(--navy);line-height:1.8;list-style:none}
.integrated-path>summary::-webkit-details-marker{display:none}
.integrated-path>summary:after{content:'＋';position:absolute;right:0;color:var(--muted);font-weight:400}
.integrated-path[open]>summary:after{content:'−'}
.integrated-path>summary>.small{color:var(--muted);font-size:12px;font-weight:400;white-space:nowrap}
.integrated-path>div{padding:0 0 18px;font-size:15px;line-height:1.9}
.integrated-path .actions{margin-top:13px;gap:8px}
.enrichment-resource-group>summary{font-size:15px;line-height:1.8;font-weight:600;color:#245968;padding:12px 0}
.enrichment-resource-group>summary>.small{font-weight:400;color:var(--muted);margin-left:10px}
.integrated-reference>summary:focus-visible,.integrated-path>summary:focus-visible,.integrated-case-step>summary:focus-visible,.integrated-decision-recall>summary:focus-visible,.enrichment-context-sources>summary:focus-visible,.enrichment-resource-group>summary:focus-visible{outline:3px solid #258b99;outline-offset:3px}
@media(max-width:760px){
.integrated-unit,.integrated-case,.integrated-connections,.integrated-reference{scroll-margin-top:145px}
.integrated-intro{margin-top:22px;padding-bottom:20px}
.integrated-unit,.integrated-case,.integrated-connections{padding:25px 0}
.integrated-unit-heading h3{font-size:20px}
.integrated-framing,.integrated-synthesis,.integrated-case-stem{font-size:16px;line-height:1.95}
.integrated-reference>summary{min-height:50px;font-size:16px;gap:9px}
.integrated-reference>div{padding-left:0}
.integrated-decision-head{display:none}
.integrated-decision-row{display:block;padding:16px 0;font-size:16px}
.integrated-decision-row>p+p{margin-top:15px}
.integrated-decision-row>p>span{display:block;font-size:12px;color:var(--muted);margin-bottom:3px}
.integrated-decision-row>p:first-child{font-weight:600;color:var(--navy)}
.integrated-decision-row>p:first-child>span{font-weight:400}
.integrated-case>h3,.integrated-connections>h3{font-size:19px}
.integrated-case-answer{padding-left:12px;padding-right:12px}
.integrated-case-step>summary,.integrated-decision-recall>summary,.enrichment-context-sources>summary,.integrated-path>summary,.enrichment-resource-group>summary{min-height:48px}
.enrichment-context-sources .enrichment-resource-group li>a,.enrichment-context-sources .enrichment-resource-group li>p,.integrated-connections li>p{font-size:16px}
.integrated-paths .section-heading{display:block}
.integrated-paths .section-heading>.small{display:block;margin-top:6px}
.integrated-path .actions>.btn{min-height:44px;text-align:left;white-space:normal}
}
.coverage-overview{margin:30px 0 34px;padding:25px 0;border-top:2px solid #adcdd1;border-bottom:1px solid var(--line)}
.coverage-overview-heading h2{font-size:20px;line-height:1.6;color:var(--navy);margin:0 0 8px}
.coverage-overview-heading>p{font-size:14px;color:#426b78;line-height:1.8}
.coverage-scope{font-size:14px;line-height:1.9;color:var(--muted);margin:12px 0 18px;max-width:76ch}
.coverage-outline{max-width:76ch;margin:0 auto 14px;border-bottom:1px solid var(--line);scroll-margin-top:90px}
.coverage-outline>summary,.coverage-all>summary{padding:18px 0;font-size:16px;color:var(--navy);font-weight:600;line-height:1.8}
.coverage-outline>summary>span+span{font-size:12px;color:var(--muted);font-weight:400;margin-left:15px;display:inline-block}
.coverage-outline>div{padding:0 0 20px}
.coverage-outline-unit{margin:23px 0 18px}
.coverage-outline-unit h4{font-size:14px;line-height:1.8;margin-bottom:9px;color:#426b78}
.coverage-outline-unit ul{list-style:none;margin:0;padding:0}
.coverage-outline-unit li{display:flex;align-items:baseline;justify-content:space-between;gap:14px;padding:10px 0;border-bottom:1px solid #e3ecef;font-size:15px;line-height:1.8}
.coverage-outline-unit li>a{flex:1;min-width:0;overflow-wrap:anywhere}
.coverage-outline-unit li>span{flex-shrink:0;font-size:12px;color:var(--muted);text-align:right;max-width:30%;overflow-wrap:anywhere}
.coverage-limitations{margin:20px 0;padding:16px;border-left:3px solid #b6a06c;background:#faf8f1;font-size:14px;line-height:1.9}.coverage-limitations h4{font-size:14px;color:var(--navy);margin:0 0 12px}.coverage-limitations>div+div{margin-top:16px}.coverage-limitations strong{display:block;color:var(--navy);font-size:12px;margin-bottom:4px}.coverage-limitations p+p{margin-top:8px}
.coverage-audit{margin-top:24px;border-top:1px solid var(--line)}
.coverage-audit>summary{font-size:14px;color:#426b78;line-height:1.8;padding:14px 0}
.coverage-audit ul{list-style:none;margin:0;padding:0}
.coverage-audit li{padding:12px 0;border-bottom:1px solid var(--line);font-size:14px;line-height:1.9}
.coverage-audit li>span{color:var(--navy);font-weight:600}
.coverage-audit li>p{margin-top:4px;color:var(--muted)}
.coverage-all-chapter{border-top:1px solid var(--line)}
.coverage-all-chapter>summary{padding:17px 0;font-size:16px;line-height:1.8;color:var(--navy);font-weight:600}
.coverage-all-chapter>summary>span+span{display:block;padding-left:18px;font-weight:400;color:var(--muted);font-size:12px}
.coverage-all-chapter>div{max-width:76ch;padding:0 0 18px 18px}
.coverage-unit{margin-top:28px;padding-top:22px;border-top:2px solid #adcdd1}
.coverage-unit-heading{display:flex;align-items:baseline;justify-content:space-between;gap:16px}
.coverage-unit-heading h4{font-size:16px;color:var(--navy);margin-bottom:7px}
.coverage-unit-heading>span{flex-shrink:0;color:var(--muted);font-size:12px}
.coverage-unit>.small{line-height:1.9;margin:0 0 13px;color:var(--muted)}
.coverage-entry{border-top:1px solid var(--line);scroll-margin-top:90px}
.coverage-entry>summary{position:relative;padding:17px 25px 17px 0;list-style:none;color:#245968;font-size:16px;line-height:1.85;font-weight:600}
.coverage-entry>summary::-webkit-details-marker{display:none}
.coverage-entry>summary:after{content:'＋';position:absolute;right:1px;top:17px;font-size:16px;font-weight:400;color:var(--muted)}
.coverage-entry[open]>summary:after{content:'−'}
.coverage-pages{display:block;font-size:12px;line-height:1.8;color:var(--muted);font-weight:400;margin-top:3px}
.coverage-entry-body{font-size:16px;line-height:1.95;padding:0 0 23px}
.coverage-entry-body>p+p{margin-top:15px}
.coverage-entry-body>.coverage-source{font-size:12px;color:var(--muted);margin:0}
.coverage-entry-body>.coverage-terms{font-size:13px;color:#426b78;margin:4px 0 20px;overflow-wrap:anywhere}
.coverage-clinical{margin:20px 0;padding-left:16px;border-left:3px solid #adcdd1}
.coverage-clinical strong,.coverage-question>strong{display:block;font-size:13px;color:var(--muted);margin-bottom:4px}
.coverage-clinical p+p{margin-top:15px}
.coverage-entry-body>.coverage-question{color:var(--navy);margin-top:22px}
.coverage-answer{border:1px solid var(--line);border-radius:5px;margin-top:13px;padding:0 15px;background:#f8fbfb}
.coverage-answer>summary{font-size:14px;color:#245968;padding:14px 0;line-height:1.8;font-weight:600}
.coverage-answer>div{padding:0 0 17px;line-height:1.95}
.coverage-answer>div>p+p{margin-top:15px}
.coverage-recall-answer{white-space:pre-line}
.coverage-backlinks{display:flex;flex-direction:column;align-items:flex-start;gap:8px;margin-top:20px;font-size:13px;line-height:1.8}
.coverage-related{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:17px}
.coverage-related>span{font-size:12px;color:var(--muted);margin-right:4px}
.coverage-entry>summary:focus-visible,.coverage-answer>summary:focus-visible,.coverage-outline>summary:focus-visible,.coverage-all>summary:focus-visible,.coverage-all-chapter>summary:focus-visible,.coverage-audit>summary:focus-visible,[data-action="coverage-focus"]:focus-visible{outline:3px solid #258b99;outline-offset:3px}
@media(max-width:760px){
.coverage-entry,.coverage-outline{scroll-margin-top:145px}
.coverage-overview-heading h2{font-size:19px}
.coverage-overview{margin:24px 0;padding:21px 0}
.coverage-outline>summary>span+span{display:block;margin-left:18px}
.coverage-outline-unit li{display:block;padding:11px 0;font-size:16px}
.coverage-outline-unit li>span{display:block;text-align:left;max-width:100%;margin-top:3px}
.coverage-all-chapter>div{padding-left:0}
.coverage-unit-heading{display:block}
.coverage-unit-heading>span{display:block;margin-bottom:9px}
.coverage-entry>summary{min-height:60px}
.coverage-entry-body{font-size:16px}
.coverage-answer{padding-left:12px;padding-right:12px}
.coverage-answer>summary,.coverage-all>summary,.coverage-all-chapter>summary,.coverage-audit>summary{min-height:48px}
.coverage-backlinks>a{display:flex;align-items:center;min-height:44px;font-size:14px}
.coverage-related>.btn{min-height:44px;white-space:normal;text-align:left}
}
.interview-samples{margin-top:18px;padding:21px;border:1px solid var(--line);border-radius:10px;background:#f8fbfb}.interview-samples>h3{margin:10px 0 6px}.interview-samples>p.small{color:var(--muted);line-height:1.8}.interview-sample{border-bottom:1px solid var(--line)}.interview-sample:last-child{border-bottom:0}.interview-sample>summary{padding:14px 2px;font-weight:600;line-height:1.7;color:#245968;min-height:48px}.interview-sample>summary>.small{display:block;font-weight:400;color:var(--muted);font-size:13px}.interview-sample>div{padding:0 2px 16px;font-size:16px;line-height:1.95}.interview-sample>summary:focus-visible{outline:3px solid #258b99;outline-offset:3px}
@media(max-width:760px){.interview-samples{padding:16px}}
.enrichment-tables{max-width:76ch;margin:0 auto;padding:26px 0;border-bottom:1px solid var(--line);scroll-margin-top:90px}.enrichment-tables>h3{font-size:1.08rem;color:var(--navy);margin:0 0 16px}.enrichment-table-item+.enrichment-table-item{margin-top:22px;padding-top:18px;border-top:1px solid #e3ecef}.enrichment-table-item>h4{font-size:16px;font-weight:600;color:#245968;margin:0 0 6px;line-height:1.7}.enrichment-table-item>p.small,.enrichment-tables .enrichment-detail>div>p.small{color:var(--muted);line-height:1.85;margin:0 0 12px}.table-wrap{width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}.enrichment-tables .table-wrap{border:1px solid var(--line);border-radius:6px;background:#fff}.enrichment-summary-table{width:100%;min-width:520px;border-collapse:collapse;font-size:14px;line-height:1.75}.enrichment-summary-table th,.enrichment-summary-table td{padding:11px 13px;border-bottom:1px solid #e3ecef;vertical-align:top;text-align:left}.enrichment-summary-table thead th{background:#f3f8f9;color:var(--navy);font-size:13px;font-weight:600;border-bottom:1px solid var(--line)}.enrichment-summary-table tbody tr:last-child td{border-bottom:0}.enrichment-summary-table tbody td:first-child{font-weight:600;color:var(--navy)}
@media(max-width:760px){.enrichment-tables{padding:22px 0;scroll-margin-top:145px}.enrichment-summary-table{font-size:13.5px}}
/* enrichment-styles:end */
'''


def validate_kaogu(questions, base, data):
    topics = {t['id'] for t in data['topics']}
    seen = {q['id'] for q in base}
    for q in questions:
        label = 'past-exam question ' + str(q.get('id'))
        if not re.fullmatch(r'notes-\d\d-k\d\d', str(q.get('id'))) or q['id'] in seen:
            raise ValueError(label + ': malformed or duplicate id')
        seen.add(q['id'])
        if q.get('topicId') not in topics or q.get('pastExam') is not True:
            raise ValueError(label + ': unknown topic or missing pastExam flag')
        for key in ('stem', 'explanation', 'sourceType', 'sourceId', 'source', 'sourceRef'):
            require_text(q.get(key), label + ' ' + key)
        options = q.get('options')
        if not isinstance(options, list) or len(options) != 4 or len(set(options)) != 4:
            raise ValueError(label + ': exactly four distinct options required')
        for option in options:
            require_text(option, label + ' option')
        if type(q.get('correctIndex')) is not int or not 0 <= q['correctIndex'] < 4:
            raise ValueError(label + ': correctIndex must be 0-3')


def apply_core_difficulty(questions):
    """Join the editorial ratings after the past-exam bank is reloaded on every build."""
    def unique_keys(pairs):
        result = {}
        for key, value in pairs:
            if key in result:
                raise ValueError(f'Duplicate core difficulty id: {key}')
            result[key] = value
        return result

    ratings = json.loads(CORE_DIFFICULTY.read_text(encoding='utf-8'), object_pairs_hook=unique_keys)
    if not isinstance(ratings, dict):
        raise ValueError('Core difficulty must be a question id to level mapping')
    ids = {q['id'] for q in questions}
    if len(ids) != len(questions):
        raise ValueError('Duplicate core question id')
    if ids != ratings.keys():
        raise ValueError(f'Core difficulty id mismatch: missing {sorted(ids - ratings.keys())}, '
                         f'unknown {sorted(ratings.keys() - ids)}')
    for qid, level in ratings.items():
        if level not in ('basic', 'moderate', 'advanced'):
            raise ValueError(f'Invalid core difficulty for {qid}')
    for q in questions:
        q['difficulty'] = ratings[q['id']]


def function_line(js, name):
    match = re.search(r'^function '+re.escape(name)+r'\([^\n]+$', js, re.M)
    if not match:
        raise ValueError(f'Expected existing one-line function: {name}')
    return match


def layout_styles(styles):
    """Refresh only the two generated blocks ahead of the existing layout rules."""
    for start, end, block in ((CSS_START, CSS_END, CSS),
                              (PRACTICE_CSS_START, PRACTICE_CSS_END, PRACTICE_CSS.read_text(encoding='utf-8'))):
        if styles.count(start) != 1 or styles.count(end) != 1:
            raise ValueError('Expected one layout.css section: ' + start)
        left = styles.index(start)
        right = styles.index(end, left) + len(end)
        styles = styles[:left] + block.strip() + styles[right:]
    return styles


PARTS = {'oph-lessons': ('enrichment', 'coverage'),
         'oph-interview': ('interviewSamples', 'interviewDetailed'),
         'oph-clinical': ('pbl', 'workflows')}


def serialize(data):
    return json.dumps(data, ensure_ascii=False).replace('</', '<\\/').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')


def course_parts(data, files):
    """Keep routing, saved-link titles and standalone PBL/workflow citations in the shell."""
    anchors = {}
    resources = {}
    source_ids = {sid for row in data['pbl']['cases'] + data['workflows']['workflows']
                  for sid in row.get('sourceIds', [])}
    for tid, chapter in data['enrichment']['chapters'].items():
        integrated = chapter.get('integrated', {})
        flags = {'tables': chapter.get('summaryTables'), 'case': integrated.get('case'),
                 'connections': integrated.get('connections'), 'resources': chapter.get('resources'),
                 'figure': chapter.get('figure'), 'deep': chapter.get('deepDive'),
                 'challenge': chapter.get('oralChallenge')}
        links = {key: True for key, enabled in flags.items() if enabled}
        covered = data['coverage']['chapters'].get(tid)
        if covered:
            links['coverage'] = True
            links.update({'coverage-' + row['id']: row['title'] for row in covered['entries']})
        links.update({row['id']: row['title'] for row in integrated.get('units', [])})
        anchors[tid] = links
        for row in chapter['resources']:
            if row['id'] in source_ids:
                resources[row['id']] = {k: row[k] for k in ('id', 'url', 'provider', 'title')}

    manifest = {'complete': hashlib.sha256(serialize(data).encode()).hexdigest(),
                'anchors': anchors, 'resources': list(resources.values()), 'assets': {}}
    # Preserve saved links, counters and progress validation before the full clinical text arrives.
    manifest['clinical'] = {
        'pbl': {'cases': [{'id': c['id'], 'title': c['title'], 'stages': [None] * len(c['stages'])}
                          for c in data['pbl']['cases']]},
        'workflows': {'workflows': [{'id': w['id'], 'title': w['title'], 'steps': [None] * len(w['steps'])}
                                    for w in data['workflows']['workflows']]},
    }
    shell = data.copy()
    for name, keys in PARTS.items():
        # Field strings preserve the original JSON spacing, key order and escapes byte for byte.
        raw = serialize({key: serialize(data[key]) for key in keys})
        digest = hashlib.sha256(raw.encode()).hexdigest()
        script = ('document.currentScript.ophPart=' + serialize([name, digest, raw]) + ';\n').encode()
        files[ROOT / 'assets' / 'specialty' / (name + '.js')] = script
        integrity = 'sha256-' + base64.b64encode(hashlib.sha256(script).digest()).decode()
        manifest['assets'][name] = {'assetSha256': digest, 'integrity': integrity}
        for key in keys:
            shell[key] = None
    return shell, manifest


def build(*, files=None, offline=False):
    html = read_page(INDEX)
    html = re.sub(r'<script type="application/json" id="oph-parts">.*?</script>\n?', '', html, flags=re.S)
    match = re.search(r'(<script type="application/json" id="course-data">)(.*?)(</script>)', html, re.S)
    if not match:
        raise ValueError('Missing course-data JSON')
    data = json.loads(match.group(2))
    if KAOGU.is_file():
        # Re-merged on every build so a re-imported base index.html gets the past-exam set back.
        kaogu = json.loads(KAOGU.read_text(encoding='utf-8'))
        base = [q for q in data['questions'] if not q.get('pastExam')]
        validate_kaogu(kaogu, base, data)
        data['questions'] = base + kaogu
        data['notes']['questionDisclaimer'] = f'共 {len(base) + len(kaogu)} 題單選練習：{len(base)} 題自編、{len(kaogu)} 題依共筆考古題考點改寫，皆非歷屆試題原文。'
    elif any(q.get('pastExam') for q in data['questions']):
        raise ValueError('The app has past-exam questions but content/past-exam-questions.json is missing')
    apply_core_difficulty(data['questions'])
    preserved = json.loads(json.dumps({k:v for k,v in data.items() if k not in GENERATED_KEYS}))
    enrichment = json.loads(CONTENT.read_text(encoding='utf-8'))
    enrichment.setdefault('reviewedDate', '2026-10-11')
    validate(enrichment, data)
    data['enrichment'] = enrichment
    if COVERAGE.is_file():
        coverage = json.loads(COVERAGE.read_text(encoding='utf-8'))
        validate_coverage(coverage, enrichment, data)
        data['coverage'] = coverage
    elif 'coverage' in data:
        raise ValueError('The app has coverage data but content/source-coverage.json is missing')
    if SAMPLES.is_file():
        samples = json.loads(SAMPLES.read_text(encoding='utf-8'))
        validate_samples(samples, data)
        data['interviewSamples'] = samples
    elif 'interviewSamples' in data:
        raise ValueError('The app has interview samples but content/interview-samples.json is missing')
    if not (PBL.is_file() and WORKFLOWS.is_file()):
        raise ValueError('content/pbl-cases.json and content/clinical-workflows.json are required')
    workflows = json.loads(WORKFLOWS.read_text(encoding='utf-8'))
    workflow_ids = validate_workflows(workflows, enrichment, data)
    pbl = json.loads(PBL.read_text(encoding='utf-8'))
    validate_pbl(pbl, enrichment, data, workflow_ids)
    data['workflows'] = workflows
    data['pbl'] = pbl
    if not DETAILED.is_file():
        raise ValueError('content/interview-detailed.json is required')
    detailed = json.loads(DETAILED.read_text(encoding='utf-8'))
    validate_detailed(detailed, data)
    data['interviewDetailed'] = detailed
    data['notebook']['imageScope'] = '本版提供原創教學示意圖，非實際臨床影像；延伸資源連至來源網站的圖譜、影片或文獻。原始共筆 PDF 未公開。'
    preserved['notebook']['imageScope'] = data['notebook']['imageScope']
    js = re.search(r'<script>(.*?)</script>', html, re.S).group(1)
    js = strip_block(js, JS_START, JS_END, '\x00ENRICH\x00')

    # These markers are placed once; repeated runs only refresh data/functions.
    m = function_line(js, 'chapterExtras')
    old = m.group(0)
    new = old.replace('${renderEnrichment(t)}', '')
    if not new.endswith('`;}' ):
        raise ValueError('chapterExtras insertion point changed')
    new = new[:-3] + '${renderEnrichment(t)}`;}'
    js = js[:m.start()] + new + js[m.end():]
    m = function_line(js, 'chapterExtras')
    old = m.group(0)
    if "${chapterEnrichment(t)?'':`" not in old:
        heading='<section class="lesson-block"><h3>看圖判讀練習</h3>'
        if heading not in old:
            raise ValueError('Legacy image-practice insertion point changed')
        image_start=old.index(heading)
        image_end=old.index('${extensionList(t.ext)}',image_start)
        block=old[image_start:image_end]
        new=old[:image_start]+"${chapterEnrichment(t)?'':`"+block+'`}'+old[image_end:]
        js=js[:m.start()]+new+js[m.end():]
    m = function_line(js, 'learn')
    old = m.group(0)
    if '${enrichmentNav(t)}' not in old:
        needle='<p class="lead">${esc(t.summary)}</p>'
        if needle not in old:
            raise ValueError('learn insertion point changed')
        new=old.replace(needle,needle+'${enrichmentNav(t)}',1)
        js=js[:m.start()]+new+js[m.end():]
    m = function_line(js, 'learn')
    old = m.group(0)
    if '${renderLessonContent(t)}' not in old:
        section_start = old.find('${t.sections.map((b,i)=>')
        section_end = old.find('${chapterExtras(t)}', section_start)
        if section_start < 0 or section_end < 0:
            raise ValueError('learn section map insertion point changed')
        new = old[:section_start] + '${renderLessonContent(t)}' + old[section_end:]
        js = js[:m.start()] + new + js[m.end():]
    m = function_line(js, 'notebookIndex')
    old = m.group(0)
    if '...enrichmentIndex()' not in old:
        if not old.endswith('return out;}'):
            raise ValueError('notebookIndex insertion point changed')
        new=old[:-len('return out;}')]+'return [...out,...enrichmentIndex()];}'
        js=js[:m.start()]+new+js[m.end():]
    m = function_line(js, 'notebook')
    old = m.group(0)
    if 'enrichmentOverview()' not in old:
        needle='${searching?`<section class="search-section">'
        if needle not in old:
            raise ValueError('notebook insertion point changed')
        new=old.replace(needle,'${enrichmentOverview()}'+needle,1)
        js=js[:m.start()]+new+js[m.end():]
    m = function_line(js, 'notebook')
    old = m.group(0)
    new = old.replace("x.type==='臨床口試'?'進入口試':'閱讀本章'", "x.type==='臨床口試'?'進入口試':x.type==='共筆主題詳解'?'閱讀這個主題':'閱讀本章'")
    new = new.replace('${enrichmentOverview()}', "${searching?'':enrichmentOverview()}")
    new = new.replace('${nSections}</strong> 個知識重點', '${nSections}</strong> 個基礎重點')
    meta = '${t.sections.length} 個重點<span>${qs.length} 題</span>'
    if '${chapterCoverage(t)?.entries.length' not in new:
        new = new.replace(meta, '${t.sections.length} 個基礎重點${chapterCoverage(t)?`<span>${chapterCoverage(t)?.entries.length} 個共筆詳解</span>`:\'\'}<span>${qs.length} 題</span>')
    js=js[:m.start()]+new+js[m.end():]
    if "case'coverage-focus':" not in js:
        needle = "case'learn-topic':"
        if needle not in js:
            raise ValueError('Chapter action insertion point changed')
        js = js.replace(needle, "case'coverage-focus':e.preventDefault?.();coverageFocus(v);break;\n"+needle, 1)
    m = function_line(js, 'personalInterviewTools')
    old = m.group(0)
    new = old.replace('</section>${interviewSamples(i)}`;}', '</section>`;}')
    js = js[:m.start()] + new + js[m.end():]
    if '${interviewSamples(i)}' not in js:
        needle = '${i.clinical?clinicalSource(i):personalInterviewTools(i)}'
        if js.count(needle) != 1:
            raise ValueError('Interview samples insertion point changed')
        js = js.replace(needle, needle+'${interviewSamples(i)}', 1)
    if "case'use-sample':" not in js:
        needle = "case'use-short':"
        if needle not in js:
            raise ValueError('Interview action insertion point changed')
        js = js.replace(needle, "case'use-sample':appendToInterview(S.interview,D.interviewSamples?.answers?.[S.interview]?.[+v]||'','示範回答：'+(D.interviewSamples?.versions?.[+v]?.label||''));break;\n"+needle, 1)
    if "mode==='kaogu'" not in js:
        for needle, extra in (
            ("(mode==='reserve'&&q.reserve)||", "(mode==='kaogu'&&q.pastExam)||"),
            ('''<option value="reserve" ${S.mode==='reserve'?'selected':''}>進階保留題</option>''', '''<option value="kaogu" ${S.mode==='kaogu'?'selected':''}>考古題考點</option>'''),
        ):
            if js.count(needle) != 1:
                raise ValueError('Quiz mode insertion point changed')
            js = js.replace(needle, needle + extra)
    js=fill_block(js,'\x00ENRICH\x00',JS)
    if JS_START not in js:
        raise ValueError('Missing render function')
    js=apply_practice(js)
    js=strip_block(js, '/* course-parts:start */', '/* course-parts:end */', '')
    parts_js=(ROOT / 'scripts/course-parts.js').read_text(encoding='utf-8').strip()
    if '</script' in parts_js.lower():
        raise ValueError('Invalid embedded course loader')
    js=replace_once(js, PRACTICE_JS_START, parts_js+'\n'+PRACTICE_JS_START, 'course loader')
    gate='if(waitForCoursePart())return;'
    if gate not in js:
        label="$('#section-label').textContent=active[2];"
        js=replace_once(js, label, label+gate, 'course gate')
    if 'function startCourse(loadedCourse)' not in js:
        js = replace_once(js, "(()=>{\n'use strict';\n// Active specialty",
                          "(function startCourse(loadedCourse){\n'use strict';\n// Active specialty", 'course bootstrap')
        js = replace_once(js, "const D=JSON.parse((document.getElementById(SPEC.dataId)||document.getElementById('course-data')).textContent);",
                          "const D=loadedCourse||JSON.parse(document.getElementById(SPEC.dataId)?.textContent||'null');\n"
                          "if(SPEC.id!=='oph'&&!Array.isArray(D?.topics))return window.OphLoadSpecialty(D,startCourse);",
                          'specialty asset loader')
    if shutil.which('node'):
        checked=subprocess.run(['node','--check'],input=js,text=True,capture_output=True)
        if checked.returncode:
            raise ValueError('Generated JavaScript is invalid: '+checked.stderr)
    else:
        raise RuntimeError('Node is required to validate generated JavaScript')
    shell, extra = data, ''
    if not offline:
        shell, manifest = course_parts(data, files if files is not None else {})
        extra = '<script type="application/json" id="oph-parts">'+serialize(manifest)+'</script>\n'
    html=html[:match.start(2)]+serialize(shell)+html[match.start(3):match.end(3)]+extra+html[match.end(3):]
    html=re.sub(r'<script>.*?</script>',lambda _: '<script>'+js+'</script>',html,flags=re.S)
    html=apply_practice_html(html)
    html=apply_specialty_boot(html)
    html=ensure_specialty_shells(html)
    after=json.loads(re.search(r'<script type="application/json" id="course-data">(.*?)</script>',html,re.S).group(1))
    if {k:v for k,v in after.items() if k not in GENERATED_KEYS} != preserved:
        raise ValueError('Existing app data changed')
    assert html.count(JS_START)==1 and CSS_START not in html
    assert html.count(PRACTICE_JS_START)==1 and PRACTICE_CSS_START not in html and html.count(SYNC_JS_START)==1
    assert html.count(SPECIALTY_BOOT)==1
    for sid, _ in NON_OPH_SPECIALTIES:
        assert html.count(f'<script type="application/json" id="course-data-{sid}">') == 1
    assert set(re.findall(r'<script type="application/json" id="course-data-([a-z0-9]+)">', html)) == {sid for sid, _ in NON_OPH_SPECIALTIES}
    return html, data


if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--check', action='store_true', help='Check scripts, styles and deferred assets')
    mode.add_argument('--offline', type=Path, help='Write a new HTML with the full ophthalmology course embedded')
    args=parser.parse_args()
    files = {}
    result,data=build(files=files, offline=bool(args.offline))
    original_styles=LAYOUT_CSS.read_text(encoding='utf-8')
    styles=layout_styles(original_styles)
    if args.offline:
        result=re.sub(r'<link rel="stylesheet" href="scripts/layout\.css\?v=[a-f0-9]+">',
                      lambda _: '<style>'+styles+'</style>', result, count=1)
    elif styles != original_styles:
        if args.check:
            raise SystemExit('Run scripts/apply-enrichment.py and scripts/apply-layout.py to refresh layout.css')
        LAYOUT_CSS.write_text(styles, encoding='utf-8')
    encoded=result.encode('utf-8')
    if args.offline:
        with args.offline.open('xb') as output:
            output.write(encoded)
        print('Wrote full course to', args.offline)
        raise SystemExit
    for path, content in files.items():
        if path.is_file() and path.read_bytes() == content:
            continue
        if args.check:
            raise SystemExit('Missing or stale asset: '+path.name)
        path.write_bytes(content)
    if args.check:
        if read_page(INDEX).encode() != encoded:
            raise SystemExit('Run scripts/apply-enrichment.py to refresh index.html')
    else:
        write_page(INDEX, result)
    chapters=data['enrichment']['chapters']
    coverage_chapters = data.get('coverage', {}).get('chapters', {})
    print(json.dumps({'mode':'check' if args.check else 'write','index':str(INDEX),'bytes':len(encoded),'sha256':hashlib.sha256(encoded).hexdigest(),'chapters':len(chapters),'deep_dive_sections':sum(len(c['deepDive']) for c in chapters.values()),'integrated_units':sum(len(c.get('integrated',{}).get('units',[])) for c in chapters.values()),'integrated_cases':sum('integrated' in c for c in chapters.values()),'learning_paths':len(data['enrichment'].get('learningPaths',[])),'resources':sum(len(c['resources']) for c in chapters.values()),'coverage_topics':sum(len(c['entries']) for c in coverage_chapters.values()),'reviewed_pdf_pages':sum(c['pageCount'] for c in coverage_chapters.values()),'pbl_cases':len(data['pbl']['cases']),'workflows':len(data['workflows']['workflows']),'detailed_interview_answers':len(data['interviewDetailed']['answers']),'existing_content_preserved':True,'updated_metadata':['notebook.imageScope']},ensure_ascii=False))
