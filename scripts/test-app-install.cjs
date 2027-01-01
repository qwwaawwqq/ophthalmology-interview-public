const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),script=fs.readFileSync(path.join(__dirname,'app-install.js'),'utf8'),results=[];
function fixture({ua='',platform='',touch=0,standalone=false,iosStandalone=false}={}){
 const winEvents={},docEvents={},mediaEvents={},nodes=[];
 const entry={textContent:'',attrs:{},disabled:false,setAttribute(k,v){this.attrs[k]=v;},focus(){this.focused=true;}};
 const document={querySelectorAll:()=>[entry],body:{appendChild:n=>nodes.push(n)},addEventListener:(name,fn)=>docEvents[name]=fn,createElement:()=>({open:false,innerHTML:'',attrs:{},events:{},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];this.open=false;},addEventListener(k,fn){this.events[k]=fn;},showModal(){this.open=true;},close(){this.open=false;this.events.close?.();}})};
 const media={matches:standalone,addEventListener:(k,fn)=>mediaEvents[k]=fn};
 const navigator={userAgent:ua,platform,maxTouchPoints:touch,standalone:iosStandalone};Object.defineProperty(navigator,'serviceWorker',{get(){throw Error('No service-worker access allowed');}});
 const window={document,navigator,matchMedia:()=>media,addEventListener:(name,fn)=>winEvents[name]=fn};Object.defineProperty(window,'localStorage',{get(){throw Error('No progress-store access allowed');}});
 const context={window,console};vm.createContext(context);vm.runInContext(script,context);
 const click=(kind='open',trusted=true)=>{const selector={'open':'[data-app-install-open]','confirm':'[data-app-install-confirm]','close':'[data-app-install-close]'}[kind];docEvents.click({isTrusted:trusted,target:{closest:q=>q===selector?entry:null}});};
 const offer=(outcome='dismissed',error=false)=>{let calls=0,prevented=false;const event={prompt(){calls++;return error?Promise.reject(Error('blocked')):Promise.resolve();},userChoice:Promise.resolve({outcome}),preventDefault(){prevented=true;}};winEvents.beforeinstallprompt(event);return{calls:()=>calls,prevented:()=>prevented};};
 return{api:window.OphInstall,entry,click,offer,winEvents,media,mediaEvents,nodes,dialog:()=>nodes[0]};
}
const settle=async()=>{for(let i=0;i<6;i++)await Promise.resolve();};
async function test(name,fn){try{await fn();results.push({name,pass:true});}catch(e){results.push({name,pass:false,error:e.stack});}}
(async()=>{
 await test('view styles keep their order and only wait on the online ophthalmology home screen',()=>{
  const page=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const section=id=>page.split('<script id="'+id+'">')[1].split('</script>')[0];
  const urls=[...page.matchAll(/<link data-view-style href="([^"]+)"><noscript><link rel="stylesheet" href="\1"><\/noscript>/g)].map(m=>m[1]);
  assert.deepEqual(urls.map(s=>path.basename(s.split('?')[0])),['written-qa.css','tutor.css','textbook-depth.css','textbook-atlas.css']);
  for(const [id,protocol,hash,saved,wait] of [
    ['oph','https:','#tab-today',false,true],['oph','https:','',false,true],
    ['oph','https:','',true,false],['oph','https:','#textbook-bcsc-s01-ch002-u03',false,false],
    ['oph','https:','','denied',false],['ent','https:','#tab-today',false,false],['oph','file:','#tab-today',false,false]
  ]){
   const styles=urls.map(href=>({href})),early=[],issued=[];
   let first=null,mount=null;
   const window={OphSpecialty:{id},OphPageBoot:{whenFirstReady(fn){first=fn;},mount(fn){mount=fn;}}};
   const ctx={window,location:{hash,protocol},localStorage:{getItem(){if(saved==='denied')throw Error('storage denied');return saved?'{}':null;}},document:{
    createElement:()=>({dataset:{}}),head:{append(link){if(link.rel==='preload'){if(link.as==='style')early.push(link.href);}else issued.push(link.src);}},
    getElementById:()=>({content:{querySelectorAll:()=>[]}}),
    querySelectorAll(sel){if(sel==='link[data-order]')return [{getAttribute:()=> 'scripts/textbook-depth.js'}];return styles.filter(x=>!x.rel);}
   }};
   vm.runInNewContext(section('view-style-gate'),ctx);
   vm.runInNewContext(section('load-practice-tools'),ctx);
   assert.deepEqual(early,wait?[]:urls);
   assert.equal(styles.filter(x=>x.rel==='stylesheet').length,wait?0:4);
   first?.();mount();
   assert.equal(styles.filter(x=>x.rel==='stylesheet').length,4);
   assert.deepEqual(issued,['scripts/textbook-depth.js']);
  }
 });
 await test('practice tools wait for the first core script on the online ophthalmology home and direct chapters',()=>{
  const page=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const section=id=>page.split('<script id="'+id+'">')[1].split('</script>')[0];
  const tags=[...page.matchAll(/<link (rel="preload" as="script" )?data-order="(first|last)" href="([^"]+)">/g)];
  const names=tags.map(([, , ,url])=>url),base=url=>url.split('?')[0];
  const reader=names.find(x=>base(x)==='scripts/textbook-depth.js');
  const extras=names.filter(x=>/^scripts\/(?:advanced-practice|advanced-training|learning-project)\.js/.test(x));
  assert.deepEqual(extras.map(base),['scripts/advanced-practice.js','scripts/advanced-training.js','scripts/learning-project.js']);
  assert.deepEqual(tags.filter(t=>!t[1]).map(t=>t[3]),[extras[0],reader,...extras.slice(1)]);
  const early=names.filter(x=>!extras.includes(x)&&x!==reader);
  assert.deepEqual(early.map(base),['scripts/exam-schedule.js','scripts/app-install.js','scripts/cram-review.js']);
  for(const [id,protocol,hash,saved,home] of [
   ['oph','https:','#tab-today',false,true],['oph','https:','',false,true],
   ['oph','https:','',true,false],['oph','https:','','denied',false],
   ['oph','https:','#textbook-bcsc-s01-ch002-u03',false,false],
   ['oph','https:','#tab-advanced',false,false],['oph','https:','#tab-project',false,false],
   ['oph','file:','',false,false],['ent','https:','',false,false]
  ])for(const cached of [false,true])for(const first of ['course','start']){
   const second=first==='course'?'start':'course',hints=[],issued=[],started=[];
   const links=tags.map(([,preload,order,href])=>({rel:preload?'preload':'',dataset:{order},getAttribute:()=>href}));
   const window={OphSpecialty:{id}},location={protocol,hash};
   const chapter=hash.includes('-ch002-');
   if(chapter)window.OphChapterSeed={};
   const document={
    head:{append(el){if(el.rel==='preload'){if(el.as==='script')hints.push(el);}else issued.push(el);}},
    createElement:()=>({dataset:{}}),getElementById:()=>({content:{querySelectorAll:()=>[]}}),
    querySelectorAll(sel){return sel==='link[data-order]'?[...hints,...links]:[];}
   };
   const ctx={window,document,location,localStorage:{getItem(){if(saved==='denied')throw Error();return saved?'{}':null;}}};
   for(const name of ['page-start','view-style-gate'])vm.runInNewContext(section(name),ctx);
   assert.equal(window.OphHomeStyles,home);
   assert.deepEqual(hints.map(el=>el.href),(home||chapter)?[]:extras);
   assert(hints.every(el=>el.dataset.order==='hint'));
   const register=name=>window.OphPageBoot.register(name,()=>started.push(name));
   if(cached){register(first);register(second);}
   vm.runInNewContext(section('load-practice-tools'),ctx);
   if(!cached){
    assert.deepEqual(issued.filter(el=>el.src!==reader).map(el=>el.src),(home||chapter)?early:names.filter(n=>n!==reader));
    if(home)location.hash='#tab-project';
    register(first);assert.deepEqual(started,[]);
   }
   assert.deepEqual(issued.filter(el=>el.src!==reader).map(el=>el.src),names.filter(n=>n!==reader));
   assert(issued.every(el=>el.async===(el.src===reader)));
   assert.equal(issued.filter(el=>el.src===reader).length,1);
   register(first);register(second);
   assert.equal(issued.length,7);
   assert.deepEqual(started,['course','start']);
   if(home&&!cached)assert.equal(location.hash,'#tab-project');
  }
 });
 await test('Pages manifest identity, start URL, scope and PNG sizes stay under the repo path',()=>{
  const m=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8')),url=new URL('https://qwwaawwqq.github.io/ophthalmology-interview-public/manifest.webmanifest');
  assert.equal(new URL(m.id,url.origin).pathname,'/ophthalmology-interview-public/');assert.equal(new URL(m.start_url,url).pathname,'/ophthalmology-interview-public/');assert.equal(new URL(m.scope,url).pathname,'/ophthalmology-interview-public/');assert.equal(m.display,'standalone');assert.equal(m.prefer_related_applications,false);
  for(const size of ['192x192','512x512'])assert(m.icons.some(i=>i.sizes===size&&i.purpose==='any'));
  for(const icon of m.icons){const b=fs.readFileSync(path.join(root,icon.src));assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(b.readUInt32BE(16)+'x'+b.readUInt32BE(20),icon.sizes);assert(new URL(icon.src,url).pathname.startsWith('/ophthalmology-interview-public/assets/icons/'));}
  const apple=fs.readFileSync(path.join(root,'assets/icons/apple-touch-icon.png'));assert.equal(apple.readUInt32BE(16),180);assert.equal(apple.readUInt32BE(20),180);
 });
 await test('initial page never opens or prompts automatically, and absent event offers guidance',()=>{
  const f=fixture({ua:'Mozilla Chrome/141.0 Safari/537.36'});assert.equal(f.nodes.length,0);assert.equal(f.entry.textContent,'安裝App');assert.equal(f.api.state().ready,false);f.click();assert(f.dialog().open);assert(f.dialog().innerHTML.includes('目前尚未提供直接安裝視窗'));assert(f.dialog().innerHTML.includes('投放、儲存及分享'));
 });
 await test('offered prompt requires trusted click, is consumed once, and dismissal remains truthful',async()=>{
  const f=fixture(),p=f.offer();assert(p.prevented());assert.equal(p.calls(),0);f.click('open',false);assert.equal(p.calls(),0);f.click('confirm');assert.equal(p.calls(),1);assert.equal(f.entry.disabled,false);assert.equal(f.entry.textContent,'查看安裝步驟');await settle();assert.equal(f.entry.disabled,false);assert.equal(f.api.state().ready,false);assert(f.dialog().innerHTML.includes('這次未安裝'));f.click();assert.equal(p.calls(),1);
 });
 await test('unsettled prompt and unsettled userChoice retain manual recovery without a second prompt',async()=>{
  for(const phase of ['prompt','choice']){
   const f=fixture();let calls=0;const never=new Promise(()=>{});
   f.winEvents.beforeinstallprompt({preventDefault(){},prompt(){calls++;return phase==='prompt'?never:Promise.resolve();},userChoice:phase==='choice'?never:Promise.resolve({outcome:'dismissed'})});
   f.click();await settle();assert.equal(calls,1);assert.equal(f.api.state().busy,true);assert.equal(f.entry.disabled,false);assert.equal(f.entry.textContent,'查看安裝步驟');
   f.click();assert(f.dialog().open);assert(f.dialog().innerHTML.includes('瀏覽器的安裝視窗完成選擇'));assert(f.dialog().innerHTML.includes('app-install-steps'));assert(!f.dialog().innerHTML.includes('data-app-install-confirm'));
   f.click('close');f.click();await settle();assert(f.dialog().open);assert.equal(calls,1);assert.equal(f.api.state().installed,false);
  }
 });
 await test('acceptance does not claim installation until appinstalled or standalone is observed',async()=>{
  const f=fixture(),p=f.offer('accepted');f.click();await settle();assert.equal(p.calls(),1);assert.equal(f.api.state().installed,false);assert(f.dialog().innerHTML.includes('已送出安裝要求'));f.winEvents.appinstalled();assert.equal(f.api.state().installed,true);assert.equal(f.entry.textContent,'已安裝');assert.equal(fixture().api.state().installed,false,'installed flag must not be persisted as a guess');
 });
 await test('native errors clear the one-shot prompt and allow a new browser offer',async()=>{
  const f=fixture(),p=f.offer('dismissed',true);f.click();await settle();assert.equal(p.calls(),1);assert.equal(f.api.state().ready,false);assert(f.dialog().innerHTML.includes('未能開啟安裝視窗'));const next=f.offer();assert.equal(f.api.state().ready,true);f.click();await settle();assert.equal(next.calls(),1);
 });
 await test('standalone and iOS app mode show installed state without opening another prompt',()=>{
  for(const options of [{standalone:true},{iosStandalone:true}]){const f=fixture(options);assert.equal(f.entry.textContent,'已安裝');f.click();assert(f.dialog().innerHTML.includes('目前正以App模式開啟'));}const f=fixture();f.media.matches=true;f.mediaEvents.change();assert.equal(f.entry.textContent,'已安裝');
 });
 await test('platform guidance covers iPad desktop UA, Mac Safari, Edge and unknown browsers',()=>{
  const items=[{opts:{ua:'Mozilla Macintosh Version/26.0 Safari/605.1.15',platform:'MacIntel',touch:5},text:'加入主畫面'},{opts:{ua:'Mozilla Macintosh Version/26.0 Safari/605.1.15'},text:'加入Dock'},{opts:{ua:'Chrome/141 Safari/537.36 Edg/141'},text:'Apps／應用程式'},{opts:{ua:'Firefox/143'},text:'書籤或捷徑'},{opts:{ua:'Android Chrome/141'},text:'安裝及建立捷徑'}];
  for(const x of items){const f=fixture(x.opts);f.click();assert(f.dialog().innerHTML.includes(x.text));assert(f.dialog().innerHTML.includes('首次開啟請確認學習進度'));f.click('close');assert.equal(f.dialog().open,false);assert(f.entry.focused);}
 });
 await test('the published page pins both startup scripts, rejects mixed releases and delays secondary tools',()=>{
  const page=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const read=name=>fs.readFileSync(path.join(root,'assets/app',name),'utf8');
  const gzip=require('node:zlib').gzipSync;
  assert(gzip(page).length<32000,'HTML must fit the slowest observed transfer budget');
  const boot=page.match(/<script id="page-start">([\s\S]*?)<\/script>/);
  const launch=page.match(/<script id="load-core">([\s\S]*?)<\/script>/);
  assert(boot && launch && boot.index<launch.index && launch.index<page.indexOf('</head>'));
  assert(page.indexOf('id="course-data"')<page.indexOf('id="study-srs"'));
  assert(page.indexOf('<!-- main application -->')>page.indexOf('id="study-srs"'));
  assert(!/(?:href|src)="assets\/app\/(?:start|course)\.js/.test(page),'the preload scanner must not race the chapter');
  assert(page.includes('onclick="location.reload()"'));
  const tags=[];
  for(const chapter of [false,true]){
   const issued=[];
   const ctx={window:chapter?{OphChapterSeed:{}}:{},location:{hash:chapter?'#textbook-bcsc-s01-ch002':''},
    document:{createElement:tag=>({tag,dataset:{}}),head:{append:el=>issued.push(el)}}};
   vm.runInNewContext(boot[1],ctx);
   vm.runInNewContext(launch[1],ctx);
   assert.deepEqual(issued.map(el=>el.src.split('?')[0]),['assets/app/start.js','assets/app/course.js']);
   for(const el of issued){
    assert.equal(el.tag,'script');
    assert.equal(typeof el.onerror,'function');
    assert.equal(el.async,true);
    assert.equal(el.fetchPriority,chapter?'low':'high');
    const name=el.src.split('/').pop().split('?')[0];
    assert.equal(el.src,'assets/app/'+name+'?v='+require('node:crypto').createHash('sha256').update(read(name)).digest('hex').slice(0,16));
    if(!chapter)tags.push({name,version:el.dataset.version,src:el.src});
   }
  }
  for(const tag of tags){
   const source=read(tag.name);
   let errors=0, mounted=0;
   const document={currentScript:{dataset:{version:'old'},onerror(){errors++;}},getElementById(){return {textContent:''};}};
   const window={};
   vm.runInNewContext(boot[1],{window,document,location:{hash:''}});
   vm.runInNewContext(source,{window,document});
   assert.equal(errors,1,'stale script rejected');
   // A matching start script must remain inert until this release's course arrives.
   document.currentScript.dataset.version=tag.version;
   window.OphPageBoot.mount(()=>mounted++);
   vm.runInNewContext(source,{window,document});
   assert.equal(errors,1);
   assert.equal(mounted,0,'a single correct script cannot start the app');
  }
  const template=page.match(/<template id="practice-tools">([\s\S]*?)<\/template>/);
  const loader=page.match(/<script id="load-practice-tools">([\s\S]*?)<\/script>/);
  assert(page.indexOf('<!-- main application -->')<template.index&&template.index<loader.index);
  const sources=[...template[1].matchAll(/<script src="([^"]+)" defer><\/script>/g)].map(m=>m[1]);
  assert.deepEqual(sources.map(src=>src.split('?')[0]),['scripts/written-qa.js','scripts/tutor.js','scripts/textbook-atlas.js']);
  const tools=[...page.matchAll(/<link (?:rel="preload" as="script" )?data-order="(?:first|last)" href="([^"]+)"/g)].map(tag=>tag[1]);
  assert.equal(tools.length,7);
  assert.equal(tools.filter(src=>src.startsWith('scripts/textbook-depth.js')).length,1);
  assert(!page.includes('as="script" data-order="last" href="scripts/textbook-depth.js'),'reader preload needs the same integrity as the request');
  const links=urls=>urls.map(src=>({getAttribute:key=>key==='href'||key==='src'?src:null}));
  for(const readyState of ['loading','interactive','complete']){
   for(const order of [['start','course'],['course','start']]){
    const inserted=[],issued=[],started=[];
    const content={querySelectorAll:()=>links(sources)};
    const document={readyState,getElementById:()=>({content}),createElement:()=>({dataset:{}}),
     querySelectorAll:()=>links(tools),head:{append:s=>issued.push(s)},body:{append:s=>inserted.push(s)}};
    const window={};
    const ctx={window,document,location:{hash:''}};
    vm.runInNewContext(boot[1],ctx);
    const api=window.OphPageBoot;
    const register=name=>api.register(name,()=>started.push(name));
    if(readyState==='loading')order.forEach(register);
    vm.runInNewContext(loader[1],ctx);
    assert.deepEqual(issued.map(s=>s.src),tools);
    if(readyState!=='loading'){
     assert.equal(inserted.length,0);
     register(order[0]);assert.equal(started.length,0);register(order[1]);
    }
    order.forEach(register);
    assert.deepEqual(started,['course','start']);
    assert.deepEqual(inserted.map(s=>s.src),sources);
    assert(inserted.every(s=>s.async===false));
   }
  }
  for(const leave of [false,true]){
   const queue=[],requests=[],started=[],message={textContent:''};
   const location={hash:'#textbook-bcsc-s01-ch002',href:'https://test.invalid/index.html'};
   const window={OphTextbookWarm:new Map([['chapter',1]]),OphReaderIntegrity:'sha256-expected'};
   const document={createElement:()=>({dataset:{}}),head:{append:s=>requests.push(s)},getElementById:()=>message};
   vm.runInNewContext(boot[1],{window,document,location,URL,setTimeout:(fn,ms)=>queue.push([ms,fn])});
   const api=window.OphPageBoot;
   api.mount(()=>started.push('mount'));
   if(leave)location.hash='#tab-today';
   queue.sort(([a],[b])=>a-b).forEach(([,fn])=>fn());
   if(leave){assert.equal(requests.length,0);continue;}
   assert.equal(requests.length,3);
   assert(requests.every(s=>s.src.endsWith('&retry=1')));
   assert.equal(requests.find(s=>s.src.includes('textbook-depth.js')).integrity,window.OphReaderIntegrity);
   for(const tag of tags){
    const next=requests.find(s=>s.src===tag.src+'&retry=1');
    assert.equal(next.fetchPriority,'high');
    assert.equal(next.dataset.version,tag.version);
   }
   for(const name of ['start','course','start','course'])api.register(name,()=>started.push(name));
   api.error('reader');requests.forEach(s=>s.onerror());
   assert.equal(requests.length,3,'one retry per resource');
   assert.deepEqual(started,['course','mount','start']);
   assert.equal(message.textContent,'','late failures cannot replace a healthy app');
  }
 });
 await test('online home views preload the same high priority scripts before specialty resolution, never racing a BCSC chapter',()=>{
  const page=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const section=id=>page.split('<script id="'+id+'">')[1].split('</script>')[0];
  assert(page.indexOf('id="preload-core"')<page.indexOf('id="specialty-boot"'));
  for(const [protocol,hash,preload] of [
   ['https:','',true],['https:','#tab-today',true],['https:','#tab-project',true],
   ['https:','#textbook-bcsc-s01',false],['https:','#textbook-bcsc-s13-ch001-u03',false],
   ['https:','#textbook-bcsc-s01-ch002',false],['file:','',false]
  ]){
   const hints=[],issued=[];
   const ctx={window:hash.startsWith('#textbook-bcsc-')?{OphChapterSeed:{}}:{},location:{protocol,hash},
    document:{createElement:tag=>({tag,dataset:{}}),head:{append:el=>(el.tag==='link'?hints:issued).push(el)}}};
   for(const id of ['preload-core','page-start','load-core'])vm.runInNewContext(section(id),ctx);
   assert.equal(issued.length,2);
   assert.deepEqual(hints.map(link=>link.href),preload?issued.map(el=>el.src):[]);
   assert(hints.every(link=>link.rel==='preload'&&link.as==='script'&&link.fetchPriority==='high'));
   assert(issued.every(el=>el.fetchPriority===(ctx.window.OphChapterSeed?'low':'high')));
  }
 });
 await test('chapter data gets a bounded head start and the first completed response always releases both scripts',async()=>{
  const page=fs.readFileSync(path.join(root,'index.html'),'utf8');
  for(const mode of ['chapter','book','failed','hidden','leave','background','headers','one-body','both-bodies',
                     'wrong-version','missing','missing-get','missing-then','different-request']){
   const hash=mode==='chapter'?'#textbook-bcsc-s01':'#textbook-bcsc-s01-ch002-u03';
   const location=new URL('https://test.invalid/app/'+hash);
   const streams=[],scripts=[],timers=new Map(),events=new Map();
   const listeners={addEventListener:(k,f)=>events.set(k,f),removeEventListener:(k,f)=>{assert.equal(events.get(k),f);events.delete(k);}};
   const window={...listeners,OphSpecialty:{id:'oph'},OphFetch:async(url,options,ms,progress)=>{
    assert.equal(ms,8000);
    const body=new Promise((resolve,reject)=>streams.push({progress,resolve,reject}));
    return {ok:true,json:()=>body};
   }};
   const document={...listeners,visibilityState:mode==='hidden'?'hidden':'visible',createElement:()=>({dataset:{}}),
    head:{append:s=>scripts.push(s.src.split('?')[0])}};
   const context=vm.createContext({window,document,location,URL,performance:{now:()=>0},
    setTimeout(fn,ms){timers.set(ms,fn);return ms;},clearTimeout:ms=>timers.delete(ms)});
   const run=id=>vm.runInContext(page.split('<script id="'+id+'">')[1].split('</script>')[0],context);
   run('textbook-warm');
   const warm=window.OphTextbookWarm,seed=window.OphChapterSeed;
   assert.equal(streams.length,2);
   if(mode==='wrong-version')seed.volume='old';
   if(mode==='missing')delete window.OphTextbookWarm;
   if(mode==='missing-get')window.OphTextbookWarm={size:2};
   if(mode==='missing-then')seed.request.result={};
   if(mode==='different-request')seed.request={...seed.request};
   run('page-start');run('load-core');
   window.OphPageBoot.load(); // repeated startup must not dispatch another pair
   await settle();
   const waiting=()=>assert.deepEqual(scripts,['scripts/textbook-depth.js'],mode);
   if(timers.has(1600)){
    waiting();
    assert(events.has('visibilitychange')&&events.has('hashchange'));
    assert(timers.has(5100)&&timers.has(8000)&&timers.has(2000));
    if(mode==='leave'){location.hash='#tab-today';events.get('hashchange')();}
    else if(mode==='background'){document.visibilityState='hidden';events.get('visibilitychange')();}
    else if(mode==='chapter')streams[0].resolve({});
    else if(mode==='book')streams[1].resolve({});
    else if(mode==='failed')streams[1].reject(Error('offline'));
    else{
     assert(['headers','one-body','both-bodies'].includes(mode),mode);
     assert([...warm.values()].every(entry=>entry.receivedHeaders));
     if(mode!=='headers')streams[0].progress();
     if(mode==='both-bodies')streams[1].progress();
     timers.get(1600)();
     if(mode==='both-bodies'){waiting();timers.get(2000)();}
    }
    await new Promise(resolve=>setImmediate(resolve));
   }else assert(['wrong-version','hidden','missing','missing-get','missing-then','different-request'].includes(mode),mode);
   const expected=['scripts/textbook-depth.js','assets/app/start.js','assets/app/course.js'];
   assert.deepEqual(scripts,expected,mode);
   assert.equal(events.size,0);
   assert(!timers.has(1600)&&!timers.has(2000));
   streams.forEach(s=>s.resolve({}));await new Promise(resolve=>setImmediate(resolve));
   assert.deepEqual(scripts,expected,'late packets must not relaunch the app');
  }
 });
 await test('a failed primary core request gets one high priority retry on an active chapter only',()=>{
  const page=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const section=id=>page.split('<script id="'+id+'">')[1].split('</script>')[0];
  for(const leave of [false,true]){
   const issued=[],message={textContent:''},started=[];
   const hash='#textbook-bcsc-s01-ch002',location={hash};
   const window={OphChapterSeed:{},OphTextbookWarm:new Map([['chapter',{}]])};
   const document={head:{append:el=>issued.push(el)},createElement:()=>({dataset:{}}),getElementById:()=>message};
   const ctx={window,document,location,setTimeout(){}};
   for(const name of ['page-start','load-core'])vm.runInNewContext(section(name),ctx);
   const api=window.OphPageBoot;
   api.mount(()=>started.push('mount'));
   assert.equal(issued.length,2);
   if(leave)location.hash='#tab-today';
   const [start,course]=issued;
   start.onerror();
   if(leave){
    assert.equal(issued.length,2);
    assert.match(message.textContent,/重試/);
    continue;
   }
   assert.equal(issued.length,3);
   const retry=issued[2];
   assert.equal(retry.src,start.src+'&retry=1');
   assert.equal(retry.dataset.version,start.dataset.version);
   assert.equal(retry.fetchPriority,'high');
   for(const name of ['course','start','start'])api.register(name,()=>started.push(name));
   retry.onerror();course.onerror();start.onerror();
   assert.equal(issued.length,3);
   assert.deepEqual(started,['course','mount','start']);
   assert.equal(message.textContent,'');
  }
 });
 await test('a completed same-page tool transfer postpones bulk recovery but keeps the missing-file check',()=>{
  const page=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const boot=page.split('<script id="page-start">')[1].split('</script>')[0];
  const pathName=page.match(/<link rel="preload" as="script" data-order="[^"]+" href="([^"]+)"/)[1];
  const success={responseStatus:200,transferSize:3842,decodedBodySize:10380};
  for(const mode of ['progress','leave','cache','revalidated','empty','missing','unknown','foreign']){
   const location=new URL('https://test.invalid/app/index.html#textbook-bcsc-s01-ch002');
   const href=new URL(pathName,mode==='foreign'?'https://other.invalid/':location.href).href;
   const entry={...success,...({cache:{deliveryType:'cache'},revalidated:{transferSize:300},
    empty:{decodedBodySize:0},missing:{responseStatus:404},unknown:{responseStatus:undefined}})[mode]};
   const timers=new Map(),requests=[];
   const document={createElement:()=>({dataset:{}}),head:{append:s=>requests.push(s)},
    querySelectorAll:sel=>{assert.equal(sel,'link[data-order][rel="preload"][as="script"]');return [{href}];}};
   const window={OphTextbookWarm:new Map([['chapter',1]]),performance:{
    getEntriesByName:(url,type)=>url===href&&type==='resource'?[entry]:[]}};
   vm.runInNewContext(boot,{window,document,location,URL,setTimeout:(fn,ms)=>timers.set(ms,fn)});
   timers.get(5100)();
   const progress=mode==='progress'||mode==='leave';
   assert.equal(requests.length,progress?0:3,mode);
   if(mode==='leave')location.hash='#tab-today';
   window.OphTextbook={};
   window.OphPageBoot.register('start',()=>{});
   timers.get(8000)();
   assert.equal(requests.length,progress?(mode==='leave'?0:1):3,mode);
   if(mode==='progress')assert(requests[0].src.startsWith('assets/app/course.js?'));
  }
 });
 await test('two stalled reading streams can recover two missing scripts despite one early script',()=>{
  const page=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const boot=page.split('<script id="page-start">')[1].split('</script>')[0];
  const names=['reader','course','start'];
  for(const first of names)for(const mode of ['blocked','chapter','workbook','leave']){
   const location=new URL('https://test.invalid/app/index.html#textbook-bcsc-s01-ch001-u01');
   const timers=new Map(),requests=[];
   const window={OphTextbookWarm:new Map(['chapter','workbook'].map(k=>[k,{waitingForBody:k!==mode}]))};
   const document={createElement:()=>({dataset:{}}),head:{append:s=>requests.push(s.src)}};
   vm.runInNewContext(boot,{window,document,location,URL,setTimeout:(fn,ms)=>timers.set(ms,fn)});
   if(first==='reader')window.OphTextbook={};else window.OphPageBoot.register(first,()=>{});
   if(mode==='leave')location.hash='#tab-today';
   timers.get(5100)();
   assert.equal(requests.length,mode==='blocked'?2:0);
   timers.get(8000)();
   if(mode==='leave'){assert.equal(requests.length,0);continue;}
   assert.equal(requests.length,2);
   for(const key of names.filter(k=>k!==first)){
    const file=key==='reader'?'scripts/textbook-depth.js':'assets/app/'+key+'.js';
    assert(requests.some(src=>src.startsWith(file+'?')&&src.endsWith('&retry=1')));
   }
  }
 });
 await test('both warm headers and a recent app transfer permit one bounded progress check',async()=>{
  const page=fs.readFileSync(path.join(root,'index.html'),'utf8');
  for(const mode of ['arrive','late','one','body','leave','cache','old','noheaders','reader','all']){
   const location=new URL('https://test.invalid/app/#textbook-bcsc-s01-ch002-u03');
   const scripts=[],timers=new Map(),window={OphSpecialty:{id:'oph'}};
   const document={createElement:()=>({dataset:{}}),head:{append:s=>scripts.push(s)}};
   const performance=window.performance={now:()=>6394,getEntriesByName:url=>
    url.includes('/start.js?')&&!['reader','all'].includes(mode)?
    [{responseStatus:200,responseEnd:mode==='old'?3000:5064,transferSize:mode==='cache'?0:179922,decodedBodySize:585500}]:[]};
   let chapterProgress;
   window.OphFetch=async(url,options,limit,progress)=>{
    if(url.pathname.includes('/textbook/')){
     if(mode==='noheaders')return new Promise(()=>{});
     chapterProgress=progress;
    }
    return {ok:true,json:()=>new Promise(()=>{})};
   };
   const context={window,document,location,URL,performance,setTimeout:(fn,ms)=>timers.set(ms,fn)};
   for(const id of ['textbook-warm','page-start']){
    vm.runInNewContext(page.split('<script id="'+id+'">')[1].split('</script>')[0],context);
   }
   await settle();
   const api=window.OphPageBoot;
   if(mode==='reader')window.OphTextbook={};else if(mode!=='all')api.register('start',()=>{});
   assert.equal(scripts.length,1);
   timers.get(5100)();
   if(['cache','old','noheaders','reader','all'].includes(mode)){
    assert.equal(scripts.length,mode==='all'?4:3,mode);
    assert(!timers.has(1500));continue;
   }
   assert.equal(scripts.length,1,mode);
   if(mode==='arrive'||mode==='one')api.register('course',()=>{});
   if(mode==='arrive')window.OphTextbook={};
   if(mode==='leave')location.hash='#tab-today';
   if(mode==='body')chapterProgress();
   timers.get(1500)();
   assert.equal(scripts.length,mode==='late'?3:1,mode);
   timers.get(8000)();
   assert.equal(scripts.length,['arrive','leave'].includes(mode)?1:mode==='one'?2:3,mode);
  }
 });
 await test('a stalled textbook reader gets one version-pinned mirror with the same bytes, SRI and book base',()=>{
  const page=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const source=fs.readFileSync(path.join(root,'scripts/textbook-depth.js'));
  const hash=require('node:crypto').createHash('sha256').update(source).digest();
  const mirror='assets/reader-'+hash.toString('hex')+'.js';
  assert.deepEqual(fs.readFileSync(path.join(root,mirror)),source);
  assert.equal(page.split(mirror).length,2,'the fallback must not be preloaded');
  for(const failed of [false,true]){
   const location=new URL('https://test.invalid/app/#textbook-bcsc-s01-ch001-u01');
   const window={OphSpecialty:{id:'oph'},OphFetch:()=>new Promise(()=>{})};
   const requests=[],timers=new Map();
   const document={createElement:()=>({dataset:{}}),head:{append:s=>requests.push(s)}};
   const context={window,document,location,URL,performance:{now:()=>0},setTimeout:(fn,ms)=>timers.set(ms,fn)};
   for(const id of ['textbook-warm','page-start']){
    vm.runInNewContext(page.split('<script id="'+id+'">')[1].split('</script>')[0],context);
   }
   const api=window.OphPageBoot;
   api.register('start',()=>{});api.register('course',()=>{});
   assert.equal(requests.length,1);
   const original=requests[0];
   assert.equal(original.src,'scripts/textbook-depth.js?v='+hash.toString('hex').slice(0,12));
   if(failed)original.onerror();
   timers.get(5100)();timers.get(8000)();
   assert.equal(requests.length,2);
   const retry=requests[1];
   assert.equal(retry.src,mirror);
   assert.equal(retry.integrity,'sha256-'+hash.toString('base64'));
   assert.equal(retry.integrity,original.integrity);
   const base=s=>new URL('../',new URL(s.src,location.href)).href;
   assert.equal(base(original),base(retry));
   original.onerror();retry.onerror();api.recoverReader();
   assert.equal(requests.length,2);
  }
 });
 await test('installation metadata and entry are present exactly once without replacing the course payload',()=>{
  const html=require('./page-assets.cjs').readPage(path.join(root,'index.html'));assert.equal((html.match(/rel="manifest"/g)||[]).length,1);assert.equal((html.match(/data-app-install-open/g)||[]).length,1);assert(html.includes('src="scripts/app-install.js" defer'));assert(html.includes('id="course-data"'));assert(html.includes('src="scripts/exam-schedule.js"'));
  const version=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(__dirname,'learning-project.js'))).digest('hex').slice(0,12);
  assert(html.includes('src="scripts/learning-project.js?v='+version+'"'));
 });
 console.log(JSON.stringify({passed:results.filter(x=>x.pass).length,failed:results.filter(x=>!x.pass).length,results},null,2));if(results.some(x=>!x.pass))process.exitCode=1;
})();
