// Synthetic nonmedical fixtures verify selector, persistence and actual app integration.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const here=__dirname,C=require('./advanced-training-core.js'),L=require('./learning-project-core.js'),results=[];
const read=p=>JSON.parse(fs.readFileSync(path.join(here,'..',p),'utf8')),plain=x=>JSON.parse(JSON.stringify(x));
let now=Date.parse('2026-10-22T07:55:00.000Z');class ClockDate extends Date{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}}
const fixture=(count=24,domains=6)=>({schemaVersion:1,packId:C.PACK,origin:'original-extra-practice',officialCoverageCredit:false,domainLabels:{},questions:Array.from({length:count},(_,i)=>({id:'extra-20261022-q'+String(i+1).padStart(3,'0'),questionScope:'original-practice',bookId:'bcsc-s01',chapterIds:['bcsc-s01-c01'],unitIds:[],stem:'Synthetic reasoning case '+(i+1),options:Array.from({length:4},(_,j)=>({text:'Fixture option '+j,rationale:'Fixture rationale '+j,whenTrue:'Fixture counterfactual '+j})),correctIndex:i%4,closestDistractorIndex:(i+1)%4,counterfactualIndex:(i+1)%4,decisiveDiscriminator:'Fixture decisive clue '+i,counterfactual:'Fixture changed condition '+i,explanation:'Synthetic explanation '+i,testConcept:'Fixture integration',difficulty:'advanced',domain:'domain-'+(i%domains),reasoningSteps:['Interpret first synthetic clue','Combine independent second clue'],sourceRefs:[{bookId:'bcsc-s01',pdfPages:[1],chapterHeading:'Synthetic source fixture'}],requiresImage:false,imageStatus:'not-applicable',status:'source-checked',readiness:'ready'}))});
let harness=fs.readFileSync(path.join(here,'test-progress-sync.cjs'),'utf8').split('(async () => {')[0];harness=harness.replace('qa, toasts, blobs, clipboard','context, intervals, qa, toasts, blobs, clipboard').replace('const timers = [];','const timers = [];const intervals=[];').replace('setInterval() {},','setInterval(fn,ms){intervals.push({fn,ms});},');
const host={require,process:{argv:[]},__dirname:here,console,URL,Blob,Buffer,TextEncoder,TextDecoder,Uint8Array,atob,btoa,setImmediate,Date:ClockDate};vm.runInNewContext(harness+'\nglobalThis.factories={boot,MemoryStorage,fakeGitHub};',host);const {boot,MemoryStorage,fakeGitHub}=host.factories;
async function fresh(local=new MemoryStorage(),pack=fixture(),failHard=false){
 const a=boot({local,session:new MemoryStorage(),github:fakeGitHub()}),ctx=a.context,get=a.document.getElementById,on=a.document.addEventListener;
 a.document.baseURI='https://example.test/';a.document.getElementById=id=>['study-root','project-root','textbook-root','advanced-root'].includes(id)?null:get(id);a.document.addEventListener=()=>{};
 for(const name of ['advanced-practice','study-srs','learning-project','advanced-training']){a.document.currentScript={src:'https://example.test/scripts/'+name+'.js'};vm.runInContext(fs.readFileSync(path.join(here,name+'.js'),'utf8'),ctx);}
 const root={isConnected:true,innerHTML:''};a.document.addEventListener=on;a.document.getElementById=id=>id==='advanced-root'?root:get(id);ctx.window.OphStudy.setClock(()=>now);ctx.window.OphProject.setClock(()=>now);ctx.window.OphAdvanced.setClock(()=>now);
 ctx.fetch=async url=>({ok:!(failHard&&String(url).endsWith('advanced-practice.json')),json:async()=>plain(String(url).endsWith('advanced-practice.json')?pack:String(url).endsWith('textbook-manifest.json')?read('content/textbook-manifest.json'):read('content/textbook-depth/additional-practice.json'))});
 await ctx.window.OphAdvanced.mount(root);await a.settle();return Object.assign(a,{root,local,pack,advanced:ctx.window.OphAdvanced,catalog:ctx.window.OphAdvancedCatalog,study:ctx.window.OphStudy});
}
async function test(name,fn){try{await fn();results.push({name,pass:true});}catch(e){results.push({name,pass:false,error:e.stack});}}
(async()=>{
 await test('challenge timer waits for a slow specialty and resumes when its bridge appears',()=>{
  const ticks=[],ctx={window:{},document:{getElementById:()=>null},setInterval(fn){ticks.push(fn);}};
  const source=fs.readFileSync(path.join(here,'advanced-training.js'),'utf8');
  const version=require('node:crypto').createHash('sha256').update(source).digest('hex').slice(0,12);
  const html=require('./page-assets.cjs').readPage(path.join(here,'..','index.html'));
  assert.equal(html.split('src="scripts/advanced-training.js').length,2);
  assert(html.includes('src="scripts/advanced-training.js?v='+version+'"'));
  vm.runInNewContext(source,ctx);
  assert.equal(ticks.length,1);
  ticks[0]();ticks[0](); // Download pending or user looking at the error screen.
  let reads=0;
  ctx.window.OphAdvancedBridge={state(){reads++;return {entries:{}};}};
  ticks[0]();assert.equal(reads,1);
 });
 await test('hard selector balances domains then chooses due/unseen; scarce and empty never borrow easy items',()=>{
  const p=fixture(),e={};for(let d=0;d<6;d++){e['study:srs:extra:'+p.questions[d].id]={plan:{dueAt:new Date(now-1).toISOString()},attempt:{correct:false}};e['study:srs:extra:'+p.questions[d+12].id]={plan:{dueAt:new Date(now+9999).toISOString(),rating:'hard'},attempt:{correct:false}};e['study:srs:extra:'+p.questions[d+18].id]={plan:{dueAt:new Date(now+9999).toISOString(),rating:'easy'},attempt:{correct:true}};}
  const picked=C.select(p.questions,e,now,'fixed');assert.equal(picked.length,12);assert.deepEqual(new Set(picked.map(q=>q.id)),new Set(p.questions.slice(0,12).map(q=>q.id)));assert.equal(new Set(picked.map(q=>q.domain)).size,6);assert.deepEqual(C.select([...p.questions].reverse(),e,now,'fixed').map(q=>q.id),picked.map(q=>q.id));
  assert.equal(C.select(fixture(9).questions,{},now,'x').length,9);assert.equal(C.select([{...p.questions[0],difficulty:'moderate'}],{},now,'x').length,0);assert.throws(()=>C.create([],{},'2026-10-22',new Date(now).toISOString()));
 });
 await test('snapshot preserves display-source mapping and persisted paper has 18 minute absolute deadline',()=>{
  const p=fixture(14,14),v=C.create(p.questions,{},'2026-10-22',new Date(now).toISOString());assert.equal(v.ids.length,12);assert.equal(new Set(v.items.map(q=>q.domain)).size,12);assert.equal(Date.parse(v.deadline)-Date.parse(v.startedAt),1080000);assert(C.sessionValid(v));
  for(const item of v.items){const source=p.questions.find(q=>q.id===item.id);for(let i=0;i<4;i++)assert.equal(item.options[i],source.options[item.sourceOrder[i]].text);assert.equal(item.sourceOrder[item.correctIndex],source.correctIndex);}
  const restored=JSON.parse(JSON.stringify(v));assert.deepEqual(restored,v);const bad=plain(v);bad.items[0].sourceOrder.reverse();assert(!C.sessionValid(bad));assert(C.validateEntry('project:challenge:2026-10-22:advanced',v));assert.equal(C.validateEntry('project:exam:2026-10-22',v),undefined);
 });
 await test('daily queue preserves legacy due first, then uses hard new items ahead of old new items',()=>{
  const due={pool:'shared',id:'q1',record:{attempt:{correct:false},plan:{dueAt:new Date(now-1).toISOString()}}},old={pool:'book',id:'old'},hard={pool:'extra',id:'hard',difficulty:'advanced'};assert.deepEqual(L.queue([old,hard,due],now,15).chosen.map(q=>q.id),['q1','hard','old']);
 });
 await test('Hard and textbook practice revalidate each pack on first load, then share the same 264 questions',async()=>{
  const calls=[],ctx={window:{OphAdvancedCore:C},URL,document:{currentScript:{src:'https://example.test/scripts/advanced-practice.js'}},
   fetch:async(url,opts)=>{calls.push([url.pathname,opts?.cache]);return {ok:true,json:async()=>read(url.pathname.slice(1))};}};
  vm.runInNewContext(fs.readFileSync(path.join(here,'advanced-practice.js'),'utf8'),ctx);
  const cat=ctx.window.OphAdvancedCatalog,hard=await cat.load(),merged=await cat.extra();
  assert.equal(hard.questions.length,144);
  assert.equal(merged.questions.length,264);
  assert(hard.questions.every(q=>cat.get(q.id)===q&&merged.questions.includes(q)));
  assert.deepEqual((await cat.extra()).questions,merged.questions);
  assert.deepEqual(calls,[['/content/textbook-depth/advanced-practice.json','no-cache'],['/content/textbook-depth/additional-practice.json','no-cache']]);
 });
 await test('Hard calculations distinguish example inputs from measured values, especially non-simultaneous pressures',()=>{
  const questions=read('content/textbook-depth/advanced-practice.json').questions;
  const item=n=>questions.find(q=>q.id==='extra-20261022-q'+n);
  const [refractive]=item(132).calculationAudit;
  assert.match(refractive.label,/示例|假設/);
  assert.equal(refractive.expected,-0.75+0.75);
  for(const [n,baseline,fraction] of [[140,25,0.20],[141,15,0.30]]){
   const [target]=item(n).calculationAudit;
   assert.match(target.label,/未治療基線/);
   assert.equal(target.inputs.iop_base,baseline);
   assert.equal(target.inputs.reduction_frac,fraction);
   assert.equal(target.expected,baseline*(1-fraction));
  }
  const ntg=item(141),perfusion=ntg.calculationAudit[1];
  assert.match(perfusion.label,/假設.*同步/);
  assert.match(perfusion.label,/非實測/);
  assert.equal(perfusion.expected,46-15);
  assert.match(ntg.reasoningSteps.join(' '),/未.{0,5}同步.{0,4}眼壓/);
  assert.doesNotMatch(ntg.explanation,/僅31\s*mmHg|驟降41%/);
 });
 await test('catalog union is order independent and does not duplicate either date namespace',async()=>{
  for(const reverse of [false,true]){const callbacks={},ctx={window:{OphAdvancedCore:C},URL,document:{currentScript:{src:'https://example.test/scripts/advanced-practice.js'}},fetch:url=>new Promise(resolve=>{callbacks[String(url).endsWith('advanced-practice.json')?'hard':'old']=()=>resolve({ok:true,json:async()=>plain(String(url).endsWith('advanced-practice.json')?fixture(9):read('content/textbook-depth/additional-practice.json'))});})};vm.runInNewContext(fs.readFileSync(path.join(here,'advanced-practice.js'),'utf8'),ctx);const catalog=ctx.window.OphAdvancedCatalog,p=catalog.extra();for(const k of reverse?['hard','old']:['old','hard']){callbacks[k]();await Promise.resolve();}const all=await p;assert.equal(all.questions.length,129);assert.equal(new Set(all.questions.map(q=>q.id)).size,129);assert(catalog.get('extra-20261020-q001'));assert(catalog.get('extra-20261022-q001'));assert.equal((await catalog.extra()).questions.length,129);}
 });
 await test('actual delegated start/answer handlers keep feedback hidden and 400ms restore keeps exact paper',async()=>{
  const a=await fresh();assert(a.root.innerHTML.includes('data-action="advanced-start"'));a.action('advanced-start');await a.settle();const k='project:challenge:2026-10-22:advanced',v=a.qa.entries[k];assert(v,'actual practiceAction must reach the advanced module');assert(a.main().includes('id="advanced-root"'));const q=v.items[0];a.change('advanced-answer',{name:'advanced-answer',value:String(q.correctIndex),dataset:{advancedAnswer:q.id}});assert.equal(a.qa.entries[k].answers[q.id],q.correctIndex);assert(a.root.innerHTML.includes(q.stem));assert(!a.root.innerHTML.includes(q.explanation));assert(!a.root.innerHTML.includes(q.decisiveDiscriminator));assert(!a.root.innerHTML.includes(q.counterfactual));assert(!Object.keys(a.qa.entries).some(x=>x.startsWith('study:srs:')));await a.runTimers(t=>t.ms===400);const b=await fresh(a.local);assert.deepEqual(plain(b.qa.entries[k]),plain(a.qa.entries[k]));b.action('advanced-start');await b.settle();assert(!b.root.innerHTML.includes(q.explanation));assert.equal(b.qa.entries[k].deadline,v.deadline);
 });
 await test('timed Hard shows editorial difficulty only for answered items after submission',async()=>{
  const a=await fresh(new MemoryStorage(),read('content/textbook-depth/advanced-practice.json'));
  a.action('advanced-start');await a.settle();
  const q=a.qa.entries['project:challenge:2026-10-22:advanced'].items[0];
  a.change('advanced-answer',{name:'advanced-answer',value:String(q.correctIndex),dataset:{advancedAnswer:q.id}});
  assert(!a.root.innerHTML.includes('編輯難度：'));
  assert.equal(a.qa.weeklyReport().total.done,0);
  a.action('advanced-submit');await a.settle();
  const note=a.context.window.OphTextbookBridge.difficultyNote(q.id,'extra');
  const week=a.qa.weeklyReport().weeks[0];
  assert.deepEqual([week.done,week.banks.hard.first,week.banks.hard.correct],[1,1,1]);
  assert(note&&a.root.innerHTML.includes(note));
  assert.equal(a.root.innerHTML.split('編輯難度：').length,2);
  a.action('tab','quiz');a.checkQuizTotals(1,1);
 });
 await test('old Hard questions still score against the saved paper without inheriting current ratings',async()=>{
  const a=await fresh(new MemoryStorage(),read('content/textbook-depth/advanced-practice.json'));
  a.action('advanced-start');await a.settle();
  const k='project:challenge:2026-10-22:advanced',v=a.qa.entries[k];
  const [stem,option,key]=v.items;
  stem.stem+=' (old)';
  option.sourceOptions[0]+=' (old)';
  option.options[option.sourceOrder.indexOf(0)]=option.sourceOptions[0];
  key.sourceCorrectIndex=(key.sourceCorrectIndex+1)%4;
  key.correctIndex=key.sourceOrder.indexOf(key.sourceCorrectIndex);
  for(const item of [stem,option,key])v.answers[item.id]=item.correctIndex;
  assert(C.sessionValid(v));
  a.action('advanced-submit');await a.settle();
  assert.equal(a.qa.entries[k].correct,3);
  assert(a.root.innerHTML.includes('(old)'));
  assert(!a.root.innerHTML.includes('編輯難度：'));
 });
 await test('cold deadline finalizes once without reopening; source choice reaches extra SRS and domain review includes misses',async()=>{
  const a=await fresh();a.action('advanced-start');await a.settle();const k='project:challenge:2026-10-22:advanced',v=a.qa.entries[k],q=v.items[0];a.change('advanced-answer',{name:'advanced-answer',value:String(q.correctIndex),dataset:{advancedAnswer:q.id}});await a.runTimers(t=>t.ms===400);const b=await fresh(a.local);now=Date.parse(v.deadline)+1;for(const t of b.intervals.filter(t=>t.ms===1000))t.fn();await b.settle();assert.equal(b.qa.entries[k].status,'finished');assert.equal(b.qa.entries[k].correct,1);assert.equal(b.qa.entries['textbook:extra-question:'+q.id].choice,q.sourceCorrectIndex);assert.equal(b.qa.entries['study:srs:extra:'+q.id].answerCount,1);for(const t of b.intervals.filter(t=>t.ms===1000))t.fn();await b.settle();assert.equal(b.qa.entries['study:srs:extra:'+q.id].answerCount,1);b.action('advanced-start');await b.settle();assert(b.root.innerHTML.includes('未答 11 題'));assert(b.root.innerHTML.includes('分領域復盤'));assert(b.root.innerHTML.includes(q.explanation));assert(b.root.innerHTML.includes(q.decisiveDiscriminator));assert(b.root.innerHTML.includes(q.counterfactual));const source=q.sourceClosestDistractorIndex,display=q.sourceOrder.indexOf(source);assert(b.root.innerHTML.includes(String.fromCharCode(65+display)+'. '+q.sourceOptions[source]));assert(!b.advanced.reasoningHtml(b.pack.questions[0],false));assert(b.advanced.reasoningHtml(b.pack.questions[0],true).includes(b.pack.questions[0].counterfactual));now=Date.parse('2026-10-22T07:55:00.000Z');
 });
 await test('hard and standard papers coexist and background finalization preserves same/different native active context',async()=>{
  for(const same of [false,true]){const a=await fresh();const standard=L.createExam(a.qa.D.questions,'2026-10-22',new Date(now).toISOString());a.qa.entries['project:exam:2026-10-22']=standard;a.action('advanced-start');await a.settle();const k='project:challenge:2026-10-22:advanced',v=a.qa.entries[k],q=v.items[0],id=same?q.id:a.pack.questions.find(x=>!v.ids.includes(x.id)).id;a.change('advanced-answer',{name:'advanced-answer',value:String(q.correctIndex),dataset:{advancedAnswer:q.id}});a.study.context('extra',id);assert(a.study.commit('extra',id,true));const token=a.qa.entries['study:srs:extra:'+id].attempt.id;const before=JSON.stringify(a.qa.entries['study:srs:extra:'+id]);now=Date.parse(v.deadline)+1;await a.advanced.finalizeKey(k);assert.equal(JSON.stringify(a.qa.entries['study:srs:extra:'+id]),before);assert(a.study.grade('extra',id,token,'good'));assert.equal(a.qa.entries['project:exam:2026-10-22'].id,standard.id);now=Date.parse('2026-10-22T07:55:00.000Z');}
 });
 await test('new challenge validates on private progress import and finished merge cannot revive active snapshots',async()=>{
  const a=await fresh(),v=C.create(a.pack.questions,{},'2026-10-22',new Date(now).toISOString()),k='project:challenge:2026-10-22:advanced',done=C.finish(v,new Date(now+1).toISOString());a.qa.mergeProgress({format:'ophthalmology-prep-progress-v3',entries:{[k]:done},meta:{}});assert.equal(a.qa.entries[k].status,'finished');a.qa.mergeProgress({format:'ophthalmology-prep-progress-v3',entries:{[k]:{...v,at:new Date(now+100).toISOString()}},meta:{}});assert.equal(a.qa.entries[k].status,'finished');assert(C.sessionValid(a.qa.progressPayload().entries[k]));
 });
 await test('recovered Hard catalog refreshes cached study and project registries after failed-first fallback',async()=>{
  const a=await fresh(new MemoryStorage(),fixture(20),true),ctx=a.context,studyRoot={isConnected:true,innerHTML:'',dataset:{},addEventListener(){}},projectRoot={isConnected:true,innerHTML:''};
  await a.study.mount(studyRoot);await ctx.window.OphProject.mount(projectRoot);assert(studyRoot.innerHTML.includes('120 題'));assert(!studyRoot.innerHTML.includes('140 題'));
  ctx.fetch=async url=>({ok:true,json:async()=>plain(String(url).endsWith('advanced-practice.json')?a.pack:String(url).endsWith('textbook-manifest.json')?read('content/textbook-manifest.json'):read('content/textbook-depth/additional-practice.json'))});
  await a.catalog.load();await a.settle();assert(studyRoot.innerHTML.includes('140 題'));assert.equal((await a.catalog.extra()).questions.length,140);now+=86400000;await ctx.window.OphProject.mount(projectRoot);assert(projectRoot.innerHTML.includes('Synthetic reasoning case'));now-=86400000;
 });
 await test('Hard recovery during an in-flight manifest rebuilds both registries after the stale load settles',async()=>{
  const a=await fresh(new MemoryStorage(),fixture(20),true),ctx=a.context,roots=[{isConnected:true,innerHTML:'',dataset:{},addEventListener(){}},{isConnected:true,innerHTML:''}],release=[];
  ctx.fetch=async url=>{if(String(url).endsWith('textbook-manifest.json'))return new Promise(resolve=>release.push(()=>resolve({ok:true,json:async()=>read('content/textbook-manifest.json')})));return {ok:!String(url).endsWith('advanced-practice.json'),json:async()=>read('content/textbook-depth/additional-practice.json')};};
  const pending=[a.study.mount(roots[0]),ctx.window.OphProject.mount(roots[1])];await a.settle();
  ctx.fetch=async url=>({ok:true,json:async()=>plain(String(url).endsWith('advanced-practice.json')?a.pack:String(url).endsWith('textbook-manifest.json')?read('content/textbook-manifest.json'):read('content/textbook-depth/additional-practice.json'))});await a.catalog.load();release.forEach(f=>f());await Promise.all(pending);await a.settle();assert(roots[0].innerHTML.includes('140 題'));now+=86400000;await ctx.window.OphProject.mount(roots[1]);assert(roots[1].innerHTML.includes('Synthetic reasoning case'));now-=86400000;
 });
 await test('background Hard submission preserves selected unrevealed native answer through local reload',async()=>{
  const a=await fresh();a.action('advanced-start');await a.settle();const k='project:challenge:2026-10-22:advanced',q=a.qa.entries[k].items[0];
  a.change('advanced-answer',{name:'advanced-answer',value:String(q.correctIndex),dataset:{advancedAnswer:q.id}});
  a.context.window.OphTextbookBridge.write('extra-question',q.id,{choice:(q.sourceCorrectIndex+1)%4,revealed:false,edition:C.PACK});const key='textbook:extra-question:'+q.id,before=JSON.stringify(a.qa.entries[key]);
  await a.advanced.finalizeKey(k);assert.equal(JSON.stringify(a.qa.entries[key]),before);assert(!a.qa.entries['study:srs:extra:'+q.id]);await a.runTimers(t=>t.ms===400);const b=await fresh(a.local);assert.equal(JSON.stringify(b.qa.entries[key]),before);
 });
 await test('large 26-session exported history survives validated roundtrip without pruning',async()=>{
  const a=await fresh(new MemoryStorage(),read('content/textbook-depth/advanced-practice.json')),entries={};for(let i=0;i<26;i++){const day='2026-09-'+String(i+1).padStart(2,'0');entries['project:challenge:'+day+':advanced']=C.create(a.pack.questions,{},day,day+'T07:55:00.000Z');}
  a.qa.mergeProgress({format:'ophthalmology-prep-progress-v3',entries,meta:{}});a.action('export');const text=await a.blobs.at(-1).text();assert(Buffer.byteLength(text)>2000000);const b=await fresh();await b.handlers.get('#import-file:change')({target:{files:[{size:Buffer.byteLength(text),text:async()=>text}],value:'backup.json'}});assert.equal(Object.keys(b.qa.entries).filter(k=>k.startsWith('project:challenge:')).length,26);assert.deepEqual(plain(b.qa.progressPayload().entries),plain(a.qa.progressPayload().entries));assert(!require('./page-assets.cjs').readPage(path.join(here,'../index.html')).includes('if(file.size>2000000)'));
 });
 await test('finished Hard 12Q/18m supports inline per-question SRS rating chips and idempotent 1-click Good batch scheduling',async()=>{
  const a=await fresh();
  a.action('advanced-start');await a.settle();
  const k='project:challenge:2026-10-22:advanced',v=a.qa.entries[k],[q0,q1,q2]=v.items;
  a.change('advanced-answer',{name:'advanced-answer',value:String(q0.correctIndex),dataset:{advancedAnswer:q0.id}});
  a.change('advanced-answer',{name:'advanced-answer',value:String(q1.correctIndex),dataset:{advancedAnswer:q1.id}});
  a.change('advanced-answer',{name:'advanced-answer',value:String((q2.correctIndex+1)%4),dataset:{advancedAnswer:q2.id}});
  a.action('advanced-submit');await a.settle();
  assert(a.root.innerHTML.includes('答對題一鍵排入 Good 複習（2 題）'));
  assert(a.root.innerHTML.includes('data-action="advanced-srs-rate"'));
  assert.equal(a.qa.entries['study:srs:extra:'+q0.id].plan,null);
  assert.equal(a.qa.entries['study:srs:extra:'+q2.id].plan.rating,'again');
  const wrongDue=a.qa.entries['study:srs:extra:'+q2.id].plan.dueAt;

  a.action('advanced-srs-rate',q0.id+'|hard');await a.settle();
  assert.equal(a.qa.entries['study:srs:extra:'+q0.id].plan.rating,'hard');
  assert.equal(a.qa.entries['study:srs:extra:'+q0.id].plan.step,0);
  assert(a.root.innerHTML.includes('答對題一鍵排入 Good 複習（1 題）'));

  a.action('advanced-srs-batch');await a.settle();
  assert.equal(a.qa.entries['study:srs:extra:'+q1.id].plan.rating,'good');
  assert.equal(a.qa.entries['study:srs:extra:'+q1.id].plan.step,0);
  assert.equal(a.qa.entries['study:srs:extra:'+q0.id].plan.rating,'hard');
  assert.equal(a.qa.entries['study:srs:extra:'+q2.id].plan.rating,'again');
  assert.equal(a.qa.entries['study:srs:extra:'+q2.id].plan.dueAt,wrongDue);
  assert(a.root.innerHTML.includes('✓ 答對題已排入 SRS 複習'));

  a.action('advanced-srs-batch');await a.settle();
  assert.equal(a.qa.entries['study:srs:extra:'+q1.id].plan.reviewCount,1);
 });
 await test('Hard review and reasoningHtml deduplicate Type-A/B explanations and omit duplicate curriculum sourceRefs while preserving Type-C and externalRefs',async()=>{
  const realHard=read('content/textbook-depth/advanced-practice.json');
  const q13=realHard.questions.find(q=>q.id==='extra-20261022-q013');
  const q14=realHard.questions.find(q=>q.id==='extra-20261022-q014');
  const q55=realHard.questions.find(q=>q.id==='extra-20261022-q055');
  const q59=realHard.questions.find(q=>q.id==='extra-20261022-q059');
  const customPack=fixture(3,3);
  customPack.questions[0]=plain(q13);
  customPack.questions[1]=plain(q55);
  // customPack.questions[2] keeps Type-C 'Synthetic explanation 2'
  const a=await fresh(new MemoryStorage(),customPack);
  assert.equal(a.advanced.coreExplanation(q13),'','Type-A steps + discriminator explanation strips cleanly to empty');
  assert.equal(a.advanced.coreExplanation(q14),'','Type-A steps + 關鍵辨析：discriminator explanation strips cleanly to empty');
  assert.equal(a.advanced.coreExplanation(q55),'「額外近視移位」是隨機試驗群組比較得到的因果估計；這個合成病例前後變得更近視，不能單憑個案前後差就全部歸因於overminus。');
  assert.equal(a.advanced.coreExplanation(q59),q59.explanation.trim(),'Type-C distinct explanation remains intact');
  assert.equal(a.advanced.coreExplanation(customPack.questions[2]),'Synthetic explanation 2');
  const rh13=a.advanced.reasoningHtml(q13,true);
  assert(!rh13.includes('原創考點來源：'),'reasoningHtml in #textbook-extra omits duplicate curriculum sourceRefs');
  assert(rh13.includes('<ul class="refs">')&&rh13.includes('https://pubmed.ncbi.nlm.nih.gov/20534929/'),'reasoningHtml keeps externalRefs');
  a.action('advanced-start');await a.settle();
  a.action('advanced-submit');await a.settle();
  const countSub=(hay,needle)=>hay.split(needle).length-1;
  assert.equal(countSub(a.root.innerHTML,q13.decisiveDiscriminator),1,'Type-A discriminator renders once in #advanced review');
  assert.equal(countSub(a.root.innerHTML,q13.reasoningSteps[0]),1,'Type-A reasoning step renders once in #advanced review');
  assert.equal(countSub(a.root.innerHTML,q55.reasoningSteps[0]),1,'Type-B reasoning step renders once in #advanced review');
  assert.equal(countSub(a.root.innerHTML,q55.decisiveDiscriminator),1,'Type-B discriminator renders once in #advanced review');
  assert.equal(countSub(a.root.innerHTML,'「額外近視移位」是隨機試驗群組比較得到的因果估計'),1,'Type-B unique core sentence renders once');
  assert(a.root.innerHTML.includes('Synthetic explanation 2'),'Type-C synthetic explanation renders in full');
  assert(a.root.innerHTML.includes('原創考點來源：'),'#advanced review still renders curriculum sourceRefs');
 });
 console.log(JSON.stringify({passed:results.filter(x=>x.pass).length,failed:results.filter(x=>!x.pass).length,results},null,2));if(results.some(x=>!x.pass))process.exitCode=1;
})();
