// Read the deployed files, validate the runtime wrappers and expose the exact
// script bodies and JSON payloads expected by the existing synchronous VM tests.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const digest = s => require('node:crypto').createHash('sha256').update(s).digest('hex').slice(0,16);

function readPage(input) {
  let html = fs.readFileSync(input,'utf8');
  if (!html.includes('assets/app/')) return html; // Legacy or standalone content export.
  const read = name => fs.readFileSync(path.join(path.dirname(input),'assets/app',name),'utf8');
  const css = read('base.css');
  const style = '<link rel="stylesheet" href="assets/app/base.css?v='+digest(css)+'">';
  assert.equal(html.split(style).length,2,'exactly one versioned base stylesheet');
  html = html.replace(style,()=>'<style>'+css+'</style>');
  const blocks = {'course-data': {textContent:''}, 'oph-parts': {textContent:''}};
  const document = {getElementById:id=>blocks[id]};
  for (const name of ['course.js','start.js']) {
    const source = read(name), src = 'assets/app/'+name+'?v='+digest(source);
    const priority = '<link rel="preload" as="script" fetchpriority="high" href="'+src+'">\n';
    assert.equal(html.split(priority).length,2,src+' unique preload');
    html = html.replace(priority,'');
    const tag = [...html.matchAll(/<script src="(assets\/app\/[^"]+)" data-version="([a-f0-9]{16})"[^>]*><\/script>/g)]
      .filter(match=>match[1]===src);
    assert.equal(tag.length,1,src+' unique script');
    document.currentScript = {dataset:{version:tag[0][2]},onerror(){throw Error('unexpected '+src+' mismatch');}};
    if (name==='course.js') {
      vm.runInNewContext(source,{document});
      html = html.replace(tag[0][0],'');
      for (const [id,{textContent}] of Object.entries(blocks)) {
        const open = '<script type="application/json" id="'+id+'">';
        assert(JSON.parse(textContent));
        html = html.replace(open+'</script>',()=>open+textContent+'</script>');
      }
    } else {
      const body = source.slice(source.indexOf('\n')+1,source.lastIndexOf('} else { document.currentScript.onerror(); }'));
      assert.equal(digest(body),tag[0][2]);
      assert(body.startsWith('(function startCourse('));
      html = html.replace(tag[0][0],()=>'<script>'+body+'</script>');
    }
  }
  html = html.replace('<template id="practice-tools">','')
             .replace(/<\/template>\n<script id="load-practice-tools">[\s\S]*?<\/script>\n/,'');
  return html.replace(/(<main id="main" tabindex="-1">)<div class="card card-pad" role="status"><span id="app-status">[\s\S]*?<\/div><\/main>/,'$1</main>');
}
module.exports = {readPage};
