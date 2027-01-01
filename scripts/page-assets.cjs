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
  const boot = html.match(/<script id="page-start">([\s\S]*?)<\/script>\n/g);
  assert.equal(boot?.length,1,'unique startup coordinator');
  const launch = '<script id="load-core">window.OphPageBoot.load();</script>\n';
  const slot = '<!-- main application -->';
  assert.equal(html.split(launch).length,2,'unique startup call');
  assert.equal(html.split(slot).length,2,'unique application slot');
  const assets = JSON.parse(boot[0].match(/const assets=(.*);/)[1]);
  const preload = html.match(/<script id="preload-core">([\s\S]*?)<\/script>\n/g);
  assert.equal(preload?.length,1,'unique conditional startup preload');
  const urls = JSON.parse(preload[0].match(/for \(const url of (\[.*\])\)/)[1]);
  assert.deepEqual(urls,[assets.start[0],assets.course[0]],'reuse startup URLs');
  html = html.replace(preload[0],'').replace(boot[0],'').replace(launch,'');
  const registrations = new Map();
  const window = {OphPageBoot:{register(key,callback){
    assert(!registrations.has(key), key+' registered twice');
    registrations.set(key,callback);
  }}};
  for (const name of ['course.js','start.js']) {
    const source = read(name), src = 'assets/app/'+name+'?v='+digest(source);
    const [url,version] = assets[name.slice(0,-3)];
    assert.equal(url,src,'versioned startup URL');
    assert(!html.includes('assets/app/'+name+'?v='),'no duplicate startup resource');
    document.currentScript = {dataset:{version},onerror(){throw Error('unexpected '+src+' mismatch');}};
    vm.runInNewContext(source,{document,window});
    const callback = registrations.get(name.slice(0,-3));
    assert.equal(typeof callback,'function',src+' startup registration');
    if (name==='course.js') {
      const payload = source.match(/  const raw = (.*);\n/)[1];
      assert.equal(digest('registered:'+payload),version);
      callback();
      for (const [id,{textContent}] of Object.entries(blocks)) {
        const open = '<script type="application/json" id="'+id+'">';
        assert(JSON.parse(textContent));
        html = html.replace(open+'</script>',()=>open+textContent+'</script>');
      }
    } else {
      const fn = callback.toString();
      assert(fn.startsWith('()=>{\n') && fn.endsWith('}'));
      const body = fn.slice('()=>{\n'.length,-1);
      assert.equal(digest('registered:'+body),version);
      assert(body.startsWith('(function startCourse('));
      html = html.replace(slot,()=>'<script>'+body+'</script>');
    }
  }
  assert.equal(registrations.size,2);
  html = html.replace(/<script id="view-style-gate">[\s\S]*?<\/script>\n/,'')
             .replace(/<link data-view-style href="([^"]+)"><noscript>(<link rel="stylesheet" href="\1">)<\/noscript>/g,'$2');
  let tools=0;
  html = html.replace(/<link (?:rel="preload" as="script" )?data-order="(first|last)" href="([^"]+)"[^>]*>/g,(_,order,url)=>{
    tools++;
    return order==='first' ? '<script defer src="'+url+'"></script>' : '<script src="'+url+'" defer></script>';
  });
  assert.equal(tools,7,'all deferred tools');
  html = html.replace('<template id="practice-tools">','')
             .replace(/<\/template>\n<script id="load-practice-tools">[\s\S]*?<\/script>\n/,'');
  return html.replace(/(<main id="main" tabindex="-1">)<div class="card card-pad" role="status"><span id="app-status">[\s\S]*?<\/div><\/main>/,'$1</main>');
}
module.exports = {readPage};
