"""Pack the static entry page and recover its exact inline form for existing builders."""
import hashlib
import json
import re
from pathlib import Path
import sys


DIRECTORY = 'assets/app/'
SPECIALTY = '<script id="specialty-boot">'
# The speculative scanner cannot tell a chapter from a homepage. Start the
# home transfers in the first HTML chunk, without racing the chapter reader.
PRELOAD = """<script id="preload-core">
if (!location.hash.startsWith('#textbook-bcsc-') && location.protocol !== 'file:') {
  for (const url of CORE_URLS) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'script';
    link.fetchPriority = 'high';
    link.href = url;
    document.head.append(link);
  }
}
</script>
"""
LAUNCH = '<script id="load-core">window.OphPageBoot.load();</script>\n'
START_SLOT = '<!-- main application -->'
STYLE = '<link rel="stylesheet" href="{}">'
HEAD = '<script id="page-start">'
TOOLS_RE = re.compile(r'<script (defer )?src="(scripts/(?:exam-schedule|app-install|cram-review|advanced-practice|textbook-depth|advanced-training|learning-project)\.js[^"]*)"( defer)?></script>')
TOOL_LINK = '<link rel="preload" as="script" data-order="{}" href="{}">'
MAIN = '<main id="main" tabindex="-1">'
PENDING = '''<div class="card card-pad" role="status"><span id="app-status">正在載入練習室…</span>
<button type="button" class="btn" onclick="location.reload()">重新載入</button></div>'''
COURSE = '<script type="application/json" id="course-data">'
PARTS = '<script type="application/json" id="oph-parts">'
START = '<script>(function startCourse('
CLOSE = '</script>'
# Avoid speculative requests for the footer while the parser waits for start.js.
# Deep links still request their relevant tools early through the head preloads.
# The home screen uses none of these four styles. Keep the cascade order by
# activating their links in place. Other views preload them at the head.
VIEW_STYLES = re.compile(r'<link rel="stylesheet" href="(scripts/(?:written-qa|tutor|textbook-depth|textbook-atlas)\.css(?:\?v=[a-z0-9-]+)?)">')
VIEW_GATE = """<script id="view-style-gate">
(function () {
  const oph = window.OphSpecialty?.id === 'oph' && location.protocol !== 'file:';
  let home = oph && (!location.hash || location.hash === '#tab-today');
  if (home && !location.hash) {
    try { if (localStorage.getItem('oph-prep:workspace-v1')) home = false; }
    catch (_) { home = false; }
  }
  window.OphHomeStyles = home;
  if (home) return;
  for (const src of window.OphChapterSeed ? [] : EXTRA_SCRIPTS) {
    const hint = document.createElement('link');
    hint.rel = 'preload';
    hint.as = 'script';
    hint.href = src;
    hint.dataset.order = 'hint';
    document.head.append(hint);
  }
  for (const url of VIEW_ASSETS) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'style';
    link.href = url;
    document.head.append(link);
  }
})();
</script>
"""
def defer_view_styles(html):
    urls = VIEW_STYLES.findall(html)
    if len(urls) != 4 or len(set(urls)) != 4:
        raise ValueError('Unexpected view styles')
    # Keep the exam and install listeners early. On a direct chapter the
    # standalone reader needs its CSS immediately, but not the practice tools.
    extras = re.findall(r'<link rel="preload" as="script" data-order="last" href="(scripts/(?:advanced-practice|advanced-training|learning-project)\.js[^"]*)">', html)
    if len(extras) != 3 or len(set(extras)) != 3:
        raise ValueError('Unexpected practice tools')
    for src in extras:
        html = replace(html, TOOL_LINK.format('last', src), '<link data-order="last" href="' + src + '">')
    gate = VIEW_GATE.replace('VIEW_ASSETS', json.dumps(urls)).replace('EXTRA_SCRIPTS', json.dumps(extras))
    html = VIEW_STYLES.sub(lambda m: '<link data-view-style href="' + m[1] + '"><noscript>' + m[0] + '</noscript>', html)
    return replace(html, '<title>', gate + '<title>')


TOOLS = '<template id="practice-tools">'
ACTIVATE = """</template>
<script id="load-practice-tools">
const activateViewStyles = () => {
  for (const link of document.querySelectorAll('link[data-view-style]:not([rel])')) link.rel = 'stylesheet';
};
if (!window.OphHomeStyles) activateViewStyles();
const lateTools = [];
for (const link of document.querySelectorAll('link[data-order]')) {
  if (link.dataset?.order === 'hint') continue;
  const script = document.createElement('script');
  const reader = link.getAttribute('href').startsWith('scripts/textbook-depth.js');
  script.async = reader;
  script.src = link.getAttribute('href');
  if (reader && (window.OphReaderRequest || window.OphTextbook)) continue;
  if (reader && window.OphReaderIntegrity) {
    script.integrity = window.OphReaderIntegrity;
    script.onerror = () => window.OphPageBoot.error('reader');
  }
  // At home overlap the reader request with the last core transfer.
  if (reader && window.OphSpecialty?.id === 'oph' && location.protocol !== 'file:' &&
      (!location.hash || location.hash === '#tab-today')) {
    script.fetchPriority = 'high';
    lateTools.unshift(script);
  } else if (!reader && (window.OphHomeStyles || window.OphChapterSeed) && !link.rel) {
    lateTools.push(script);
  } else document.head.append(script);
}
// One callback handles either arrival order, including a warm cache.
if (lateTools.length) window.OphPageBoot.whenFirstReady(() => {
  for (const script of lateTools) document.head.append(script);
  if (window.OphHomeStyles) activateViewStyles();
});
window.OphPageBoot.mount(() => {
  // A route may have changed before the reader callback was installed.
  if (window.OphHomeStyles) activateViewStyles();
  for (const source of document.getElementById('practice-tools').content.querySelectorAll('script[src]')) {
    const script = document.createElement('script');
    script.async = false;
    script.src = source.getAttribute('src');
    document.body.append(script);
  }
});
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


def release(raw):
    return digest('registered:' + raw)


def preload(files):
    urls = [version(name, files[name]) for name in ('start.js', 'course.js')]
    return PRELOAD.replace('CORE_URLS', json.dumps(urls))


def loader(files, data, js, reader):
    config = {'start': [version('start.js', files['start.js']), release(js)],
              'course': [version('course.js', files['course.js']), release(data)],
              'reader': [reader]}
    boot = Path(__file__).with_name('page-start.js').read_text().strip()
    return HEAD + '\n' + boot.replace('/* startup-assets */{}', json.dumps(config)) + '\n' + CLOSE + '\n'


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
        'course.js': f'''if (document.currentScript.dataset.version === '{release(data)}') {{
window.OphPageBoot.register('course',()=>{{
  const raw = {data};
  document.getElementById('course-data').textContent = raw[0];
  document.getElementById('oph-parts').textContent = raw[1];
}});
}} else {{ document.currentScript.onerror(); }}
''',
        'start.js': f'''if (document.currentScript.dataset.version === '{release(js)}') {{
window.OphPageBoot.register('start',()=>{{
{js}}});
}} else {{ document.currentScript.onerror(); }}
'''
    }
    page = replace(html, SPECIALTY, preload(files) + SPECIALTY)
    page = replace(page, base, STYLE.format(styles))
    page = replace(page, MAIN + '</main>', MAIN + PENDING + '</main>')
    page = replace(page, course + parts, COURSE + CLOSE + PARTS + CLOSE)
    page = replace(page, app, START_SLOT)
    footer = block(page, '<script src="scripts/written-qa.js" defer>', '</body>')
    tags = footer[:-len('</body>')]
    if tags.count('<script ') != 3 or tags.count(' defer></script>') != 3:
        raise ValueError('Unexpected practice script layout')
    page = replace(page, footer, TOOLS + tags + ACTIVATE + '</body>')
    reader = re.search(r'src="(scripts/textbook-depth\.js\?v=[a-f0-9]+)"', page)[1]
    page = replace(page, '<title>', loader(files, data, js, reader) + LAUNCH + '<title>')
    page = TOOLS_RE.sub(lambda m: TOOL_LINK.format('first' if m[1] else 'last', m[2]), page)
    page = replace(page, TOOL_LINK.format('last', reader), '<link data-order="last" href="' + reader + '">')
    return defer_view_styles(page), files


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
    js = files['start.js'].split('\n', 2)[2].rsplit('});\n} else { document.currentScript.onerror(); }', 1)[0]
    styles = version('base.css', css)
    html = replace(page, preload(files) + SPECIALTY, SPECIALTY)
    html = replace(html, LAUNCH, '')
    html = replace(html, STYLE.format(styles), '<style>' + css + '</style>')
    html = replace(html, MAIN + PENDING + '</main>', MAIN + '</main>')
    html = replace(html, COURSE + CLOSE + PARTS + CLOSE,
                   COURSE + course + CLOSE + PARTS + parts + CLOSE)
    html = replace(html, START_SLOT, '<script>' + js + CLOSE)
    html = replace(replace(html, TOOLS, ''), ACTIVATE, '')
    html = replace(html, block(html, HEAD, CLOSE + '\n'), '')
    html = replace(html, block(html, '<script id="view-style-gate">', CLOSE + '\n'), '')
    html = re.sub(r'<link data-view-style href="([^"]+)"><noscript>(<link rel="stylesheet" href="\1">)</noscript>', r'\2', html)
    html = re.sub(r'<link (?:rel="preload" as="script" )?data-order="(first|last)" href="([^"]+)">',
                  lambda m: ('<script defer src="{}"></script>' if m[1] == 'first' else '<script src="{}" defer></script>').format(m[2]), html)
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
