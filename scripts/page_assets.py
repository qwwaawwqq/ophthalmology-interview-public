"""Pack the static entry page and recover its exact inline form for existing builders."""
import hashlib
import json
from pathlib import Path
import sys


DIRECTORY = 'assets/app/'
PRELOAD = '<link rel="preload" as="script" fetchpriority="high" href="{}">\n'
STYLE = '<link rel="stylesheet" href="{}">'
SCRIPT = ('<script src="{}" data-version="{}" fetchpriority="high" '
          'onerror="document.getElementById(\'app-status\').textContent=\'啟動資料載入失敗。請確認網路或本機檔案後重試。\'"></script>')
MAIN = '<main id="main" tabindex="-1">'
PENDING = '''<div class="card card-pad" role="status"><span id="app-status">正在載入練習室…</span>
<button type="button" class="btn" onclick="location.reload()">重新載入</button></div>'''
WARM = '<script id="textbook-warm">'
COURSE = '<script type="application/json" id="course-data">'
PARTS = '<script type="application/json" id="oph-parts">'
START = '<script>(function startCourse('
CLOSE = '</script>'
# Avoid speculative requests for the footer while the parser waits for start.js.
# Deep links still request their relevant tools early through the head preloads.
TOOLS = '<template id="practice-tools">'
ACTIVATE = """</template>
<script id="load-practice-tools">
for (const source of document.getElementById('practice-tools').content.querySelectorAll('script[src]')) {
  const script = document.createElement('script');
  script.async = false;
  script.src = source.getAttribute('src');
  document.body.append(script);
}
</script>
"""


def digest(raw):
    return hashlib.sha256(raw.encode()).hexdigest()[:16]


def version(path, raw):
    return DIRECTORY + path + '?v=' + digest(raw)


def replace(html, old, new):
    if html.count(old) != 1:
        raise ValueError('Missing or duplicate page block: ' + old[:70])
    return html.replace(old, new, 1)


def block(html, start, end):
    offset = html.index(start)
    return html[offset:html.index(end, offset) + len(end)]


def pack(html):
    """Keep parser order. Start requests together, ahead of the deferred add-ons."""
    base = block(html, '<style>', '</style>')
    app = block(html, START, CLOSE)
    course = block(html, COURSE, CLOSE)
    parts = block(html, PARTS, CLOSE)
    css = base[len('<style>'):-len('</style>')]
    js = app[len('<script>'):-len(CLOSE)]
    data = json.dumps([course[len(COURSE):-len(CLOSE)], parts[len(PARTS):-len(CLOSE)]],
                      ensure_ascii=False)
    styles = version('base.css', css)
    # Opening a local copy also works: classic scripts, no fetch() or module imports.
    # A mismatched cached response must never start a different app or data revision.
    files = {
        'base.css': css,
        'course.js': f'''if (document.currentScript.dataset.version === '{digest(data)}') {{
  const raw = {data};
  document.getElementById('course-data').textContent = raw[0];
  document.getElementById('oph-parts').textContent = raw[1];
}} else {{ document.currentScript.onerror(); }}
''',
        'start.js': f'''if (document.currentScript.dataset.version === '{digest(js)}' && document.getElementById('course-data').textContent) {{
{js}}} else {{ document.currentScript.onerror(); }}
'''
    }
    lessons = version('course.js', files['course.js'])
    start = version('start.js', files['start.js'])
    page = replace(html, WARM, PRELOAD.format(start) + PRELOAD.format(lessons) + WARM)
    page = replace(page, base, STYLE.format(styles))
    page = replace(page, MAIN + '</main>', MAIN + PENDING + '</main>')
    page = replace(page, course + parts, COURSE + CLOSE + PARTS + CLOSE + SCRIPT.format(lessons, digest(data)))
    page = replace(page, app, SCRIPT.format(start, digest(js)))
    footer = block(page, '<script src="scripts/written-qa.js" defer>', '</body>')
    tags = footer[:-len('</body>')]
    if tags.count('<script ') != 3 or tags.count(' defer></script>') != 3:
        raise ValueError('Unexpected practice script layout')
    page = replace(page, footer, TOOLS + tags + ACTIVATE + '</body>')
    return page, files


def read_page(path):
    """Round-trip the actual served assets, including integrity and tag-order checks."""
    path = Path(path)
    page = path.read_text(encoding='utf-8')
    if DIRECTORY not in page:
        return page  # Existing offline copies and legacy build inputs.
    files = {name: (path.parent / DIRECTORY / name).read_text(encoding='utf-8')
             for name in ('base.css', 'course.js', 'start.js')}
    css = files['base.css']
    data = files['course.js'].split('  const raw = ', 1)[1].split(';\n  document.getElementById', 1)[0]
    course, parts = json.loads(data)
    js = files['start.js'].split('\n', 1)[1].rsplit('} else { document.currentScript.onerror(); }', 1)[0]
    styles = version('base.css', css)
    lessons = version('course.js', files['course.js'])
    start = version('start.js', files['start.js'])
    html = replace(page, PRELOAD.format(start) + PRELOAD.format(lessons) + WARM, WARM)
    html = replace(html, STYLE.format(styles), '<style>' + css + '</style>')
    html = replace(html, MAIN + PENDING + '</main>', MAIN + '</main>')
    html = replace(html, COURSE + CLOSE + PARTS + CLOSE + SCRIPT.format(lessons, digest(data)),
                   COURSE + course + CLOSE + PARTS + parts + CLOSE)
    html = replace(html, SCRIPT.format(start, digest(js)), '<script>' + js + CLOSE)
    html = replace(replace(html, TOOLS, ''), ACTIVATE, '')
    if pack(html) != (page, files):
        raise ValueError('Published page and assets are inconsistent')
    return html


def write_page(path, html, write=None):
    path = Path(path)
    if write is None:
        write = lambda file, value: file.write_text(value, encoding='utf-8')
    page, files = pack(html)
    directory = path.parent / DIRECTORY
    directory.mkdir(exist_ok=True, parents=True)
    for name, value in files.items():
        target = directory / name
        if not target.exists() or target.read_bytes() != value.encode():
            write(target, value)
    write(path, page)


if __name__ == '__main__':
    sys.stdout.write(read_page(sys.argv[1]))
