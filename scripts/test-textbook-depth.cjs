const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const results=[];
async function test(name,fn){try{await fn();results.push({name,pass:true});}catch(e){results.push({name,pass:false,error:e.stack});}}
const source=fs.readFileSync(path.join(__dirname,'textbook-depth.js'),'utf8');
const atlasSource=fs.readFileSync(path.join(__dirname,'textbook-atlas.js'),'utf8');
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-manifest.json'),'utf8'));
const fixture=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/bcsc-s07.json'),'utf8'));
assert(fixture.questions.length,'The module tests require one real authored volume, not an invented empty book.');
for(const c of fixture.chapters)for(const u of c.units)u.status='draft';
for(const row of fixture.coverage.chapterRows){row.teachingStatus='draft';row.coverageStatus='partial';}
fixture.coverage.summary.taughtChapters=0;
fixture.questions=fixture.questions.slice(0,4).map(q=>({...q,readiness:'ready'}));
function moduleBoot(progress=new Map(),hash='#textbook',volume=fixture,env={}){
 const calls=[],scrolled=[],handlers=new Map(),windowHandlers=new Map(),root={isConnected:true,dataset:{},innerHTML:'',querySelector(sel){if(typeof sel==='string'&&sel.startsWith('#')&&root.innerHTML.includes('id="'+sel.slice(1)+'"'))return {scrollIntoView(opts){scrolled.push({sel,opts});},focus(){},setAttribute(){}};return null;},addEventListener(n,fn){if(!handlers.has(n))handlers.set(n,[]);handlers.get(n).push(fn);}};
 const window={location:{hash},history:{replaceState(_a,_b,value){window.location.hash=value;}},addEventListener(name,fn){windowHandlers.set(name,fn);},OphTextbookBridge:{read(k,id){return progress.get(k+':'+id)||null;},write(k,id,v){progress.set(k+':'+id,{...v,at:new Date().toISOString()});},rememberLocation(){}}};
 if(env.studyBridge)window.OphStudyBridge=env.studyBridge;
 const context={window,document:{currentScript:{src:'https://example.test/scripts/textbook-depth.js'},getElementById(){return null;}},URL:env.URL||URL,Blob,Map,Set,WeakMap,Promise,console,setInterval(){},clearInterval(){},...env.context,fetch:async url=>{calls.push(String(url));if(env.volume&&String(url).includes('assets/atlas/'))return env.volume();const u=String(url),bookMatch=env.books&&u.match(/\/(bcsc-s\d{2})\.json$/),data=u.endsWith('textbook-manifest.json')?manifest:u.endsWith('additional-practice.json')?env.extra:u.endsWith('advanced-practice.json')?env.advanced:u.includes('visual-atlas.json')?env.atlas:bookMatch?env.books[bookMatch[1]]:volume;if(!data)return {ok:false,json:async()=>null};return {ok:true,json:async()=>JSON.parse(JSON.stringify(data))};}};
 vm.createContext(context);
 const loadAtlas=()=>{context.document.currentScript={src:'https://example.test/scripts/textbook-atlas.js'};vm.runInContext(atlasSource,context);context.document.currentScript={src:'https://example.test/scripts/textbook-depth.js'};};
 if(env.deferAtlas)env.deferAtlas(loadAtlas);else if(env.atlas!==undefined)loadAtlas();
 if(env.advanced!==undefined){for(const name of ['advanced-training-core.js','advanced-practice.js','advanced-training.js']){context.document.currentScript={src:'https://example.test/scripts/'+name};vm.runInContext(fs.readFileSync(path.join(__dirname,name),'utf8'),context);}context.document.currentScript={src:'https://example.test/scripts/textbook-depth.js'};}
 vm.runInContext(source.replace('window.OphTextbook={mount};','window.OphTextbook={mount,__test:{optionOrder,route,choosePdf,localPdfs,formatRich,formatBullet,prettyExpr,renderCalcChecks,CHAPTER_ZH_TITLES,coreExplanation}};'),context);
 return {api:window.OphTextbook,root,calls,scrolled,progress,window,windowHandlers,async mount(){await window.OphTextbook.mount(root);},async filter(value){for(const fn of handlers.get('change')||[])fn({target:{matches:selector=>selector==='[data-tb-filter]',value}});for(let i=0;i<6;i++)await new Promise(r=>setImmediate(r));},async action(kind,value='',element){for(const fn of handlers.get('click')||[])fn({target:{closest:sel=>!sel||sel==='[data-tb-action]'?(element||{dataset:{tbAction:kind,value},disabled:false}):null}});for(let i=0;i<6;i++)await new Promise(r=>setImmediate(r));}};
}
(async()=>{
 // Use the same file versions as the build. Keep legacy fixture tests below
 // on the original whole-book path to exercise both delivery modes.
 const page=require('./page-assets.cjs').readPage(path.join(__dirname,'../index.html'));
 const raw=file=>fs.readFileSync(path.join(__dirname,'..',file));
 const version=file=>require('node:crypto').createHash('sha256').update(raw(file)).digest('hex').slice(0,16);
 const directory='content/textbook-manifest.json',book1='content/textbook-depth/bcsc-s01.json';
 const part2='assets/textbook/bcsc-s01-ch002.json',unitHash='#textbook-bcsc-s01-ch002-u03';
 const response=data=>({ok:true,json:async()=>data});
 await test('Only direct textbook visits preload the versioned atlas while the reader stays early',()=>{
  const html=page;
  const head=html.slice(0,html.indexOf('</head>'));
  const hints=[...head.matchAll(/<script id="textbook-atlas-preload">([\s\S]*?)<\/script>/g)];
  assert.equal(hints.length,1);
  const url='scripts/textbook-atlas.js?v='+version('scripts/textbook-atlas.js').slice(0,12);
  const atlas='<script src="'+url+'" defer></script>';
  assert.equal((html.match(/<script src="scripts\/textbook-atlas\.js/g)||[]).length,1);
  assert(html.indexOf(atlas)>html.indexOf('<script>(function startCourse'));
  assert(html.indexOf(atlas)<html.indexOf('</body>'));
  assert(head.includes('<script src="scripts/textbook-depth.js?v='+version('scripts/textbook-depth.js').slice(0,12)+'" defer></script>'));
  const catalog=head.indexOf('<script src="scripts/advanced-practice.js"');
  assert(catalog>=0&&catalog<head.indexOf('<script src="scripts/advanced-training.js'));
  function early(hash,protocol='https:'){
   const calls=[];
   const document={createElement(tag){assert.equal(tag,'link');return {};},head:{append:link=>calls.push(link)}};
   vm.runInNewContext(hints[0][1],{location:{hash,protocol},document});
   return calls;
  }
  for(const h of ['','#tab-today','#tab-quiz','#textbookish'])assert.deepEqual(early(h),[]);
  assert.deepEqual(early(unitHash,'file:'),[]);
  for(const h of ['#textbook','#tab-textbook','#textbook-atlas-bcsc-s01',unitHash,'#textbook-bcsc-s01-rq017-review']){
   assert.deepEqual(early(h),[{rel:'preload',as:'script',href:url}]);
  }
 });
 function chapterReader(hash,intercept,offline=false,clock={}){
  const context=offline?{document:{currentScript:{src:'file:///scripts/textbook-depth.js'},getElementById(){return null;}}}:{};
  const reader=moduleBoot(new Map(),hash,fixture,{context:{...context,...clock}}),requests=[];
  reader.window.OphTextbookBridge.manifestVersion=version(directory);
  reader.window.OphTextbookBridge.bookVersion=file=>manifest.books.some(b=>b.file===file)?version(file):undefined;
  reader.window.OphFetch=async(url,options,idle)=>{
   const file=url.pathname.slice(1);
   requests.push({file,query:url.search,options,idle});
   return intercept?.(file)??response(JSON.parse(raw(file)));
  };
  return {...reader,requests,files:()=>requests.map(x=>x.file)};
 }
 const quizIndex=JSON.parse(page.match(/const QUIZ_INDEX=(\[.*\]);/)[1]);
 const start1='assets/textbook-quiz/bcsc-s01.json',group9='assets/textbook-quiz/bcsc-s01-q009.json',quiz1='content/quiz/bcsc-s01.json';
 function practiceReader(hash,intercept,offline=false,clock){
  const reader=chapterReader(hash,intercept,offline,clock);
  reader.window.OphTextbookBridge.quizIndex=id=>quizIndex.find(p=>p.bookId===id);
  return reader;
 }
 const paperPath=id=>'assets/textbook-practice/'+id+'.json';
 const paper1=paperPath('bcsc-s01'),group17=start1.replace('.json','-q017.json');
 const paperVersion=id=>version('content/textbook-depth/'+id+'.json')+'-'+version(directory)+'-p1';
 function paperReader(hash,intercept,offline=false,clock){
  const r=practiceReader(hash,intercept,offline,clock);
  r.window.OphTextbookBridge.practiceVersion=paperVersion;
  // Mimic a single live feedback slot. Navigation detaches the old node.
  let html='',slot;
  Object.defineProperty(r.root,'innerHTML',{get:()=>html,set(value){
   html=value;slot=null;
   const m=html.match(/data-tb-explanation="([^"]+)"/);
   if(m)slot={id:m[1],get isConnected(){return slot===this;},
    set innerHTML(body){assert(this.isConnected);html=html.replace(/(data-tb-explanation="[^"]+">).*?<\/div>/,(_,start)=>start+body+'</div>');},
    closest(sel){assert.equal(sel,'.tb-grade');return {set className(name){html=html.replace('class="tb-grade"','class="'+name+'"');}};}
   };
  }});
  const query=r.root.querySelector;
  r.root.querySelector=sel=>slot&&sel==='[data-tb-explanation="'+slot.id+'"]'?slot:query.call(r.root,sel);
  return r;
 }
 const workPath=id=>'assets/textbook-workbook/'+id+'.json';
 const work1=workPath('bcsc-s01');
 const boot=page.match(/<script id="textbook-warm">([\s\S]*?)<\/script>/)[1];
 function workbookReader(hash,intercept=null,options={}){
  const r=paperReader(hash,intercept,options.local,options.clock),links=[];
  const location=new URL((options.local?'file:///':'https://example.test/')+'index.html'+hash);
  r.window.OphSpecialty={id:options.specialty||'oph'};
  const document={createElement:tag=>({tag}),head:{append(link){
   assert.equal(link.tag,link.src?.startsWith('scripts/textbook-depth.js?')?'script':'link');
   links.push(link);
  }}};
  // Warm downloads and the reader share one browser Promise realm.
  const pageContext=vm.createContext({window:r.window,location,document,URL,performance:{now:()=>0}});
  vm.runInContext(boot,pageContext);
  return {...r,links,location,pageContext};
 }
 await test('ordinary navigation replaces the question and figure together and matches a full redraw',async()=>{
  const {questions}=JSON.parse(raw(book1)),r=workbookReader(unitHash),context=[];
  r.window.OphStudy={leave(){context.push('left');},context:(pool,id)=>context.push(pool+':'+id),commit(){},ratingHtml:()=>''};
  await r.mount();await r.action('mode','questions');
  let swaps=0,link;
  r.root.lastElementChild={
   matches:s=>s.includes('.tb-question'),previousElementSibling:{matches:s=>s==='.tb-question-toolbar'},
   contains:a=>a===link,
   set outerHTML(article){
    const i=r.root.innerHTML.search(/<(?:article class="tb-question"|div class="tb-question-layout")>/);
    assert(i>0);
    assert(!article.includes('tb-question-toolbar'));
    r.root.innerHTML=r.root.innerHTML.slice(0,i)+article;
    swaps++;
   }
  };
  async function jump(q){
   link={dataset:{tbAction:'question',value:q.id},closest:s=>s==='.tb-question-nav'};
   await r.action('question',q.id,link);
   const page=r.root.innerHTML;
   r.api.refresh();
   assert.equal(r.root.innerHTML,page,q.id);
  }
  const first=questions[0];
  await r.action('answer',first.id+'|'+first.correctIndex);await r.action('reveal',first.id);
  for(const q of questions.slice(1)){
   await jump(q);
   assert.equal(r.window.location.hash,'#textbook-'+q.id);
   assert.deepEqual(context.slice(-3),['left','book:'+q.id,'book:'+q.id]);
   assert(!r.root.innerHTML.includes('tb-rationales'));
  }
  await jump(first);
  assert(r.root.innerHTML.includes('tb-rationales'));
  assert.equal(swaps,questions.length);
  await r.filter('review');await jump(questions[2]);
  assert.equal(r.window.location.hash,'#textbook-'+questions[2].id+'-review');
  assert.equal(swaps,questions.length);
  assert.equal(r.progress.size,1);
 });
 // Exercise the real reader, inline scheduler and adoption function, with
 // the two full startup scripts held back and the parser already finished.
 async function earlyReader(options={}){
  const hash=options.hash||unitHash;
  const r=workbookReader(hash,file=>options.alter&&file===part2?
    response(options.alter(JSON.parse(raw(file)))):options.intercept?.(file));
  const w=r.window,store=options.store||Object.assign(Object.create({
   setItem(k,v){this[k]=v;},getItem(k){return this[k]??null;},removeItem(k){delete this[k];}
  }),{'oph-prep:reader-journal-v1:corrupt':'{bad','oph-prep:settings':JSON.stringify({autosave:options.autosave!==false})});
  const regular=w.OphTextbookBridge;
  if(options.saveData)w.navigator={connection:{saveData:true}};
  delete w.OphTextbook;delete w.OphTextbookBridge;
  Object.assign(w.OphSpecialty,{storePrefix:'oph-prep:',formats:['v3'],stateKey:'oph-prep:test'});
  if(options.denied)Object.defineProperty(w,'localStorage',{get(){throw Error('denied');}});
  else w.localStorage=store;
  const elements={'app-status':{},'section-label':{},'save-status':{},main:{
    setAttribute(){},set innerHTML(html){assert(html.includes('textbook-root'));elements['textbook-root']=r.root;}
  }};
  r.root.removeEventListener=()=>{};
  const document={currentScript:{src:'https://example.test/scripts/textbook-depth.js'},readyState:'interactive',
   getElementById:id=>elements[id],querySelector:s=>s.startsWith('link[data-view-style]')?options.style:null,addEventListener(){}};
  if(options.hidden)document.visibilityState='hidden';
  const ctx=Object.assign(r.pageContext,{document,performance:{now:()=>9000},setTimeout,clearTimeout},options.clock);
  if(options.away)w.location.hash='#tab-today';
  vm.runInContext(raw('scripts/study-srs.js').toString(),ctx);
  vm.runInContext(source,ctx);
  await new Promise(done=>setTimeout(done,12));
  return {...r,ctx,store,regular};
 }
 function handoff(r,{reload=false,generation=0,entries={},durable=true}={}){
  const w=r.window,seen={entries,weekly:[],awards:[],writes:0};
  if(reload)delete w.OphEarlyReader;
  w.OphProjectCore={award(_,kind,at,detail){seen.awards.push({kind,at,...detail});}};
  Object.assign(r.ctx,{entries,SPEC:w.OphSpecialty,deviceGeneration:generation,QUIZ_INDEX:quizIndex,
    readJSON(s,key){try{return JSON.parse(s.getItem(key));}catch{return null;}},
    validDate:x=>x,deviceSettings:()=>({autosave:true}),changed(){},saveLocal(){seen.writes++;return durable;},
    weeklySubmit(k,v){if(v.revealed)seen.weekly.push([k,v.choice]);},
    parseRoute:h=>({tab:h.startsWith('#textbook')?'textbook':'today'}),navs:[['textbook','','書']],
    S:{},$:()=>({}),navMarkup(){},layoutChrome(){},syncPracticeHash(){}});
  const study=page.slice(page.indexOf('function studyISO('),page.indexOf('function srsWeakEntry('));
  const bridge=page.slice(page.indexOf('function textbookQuestionEntry('),page.indexOf('function textbookPage('));
  const resume=page.slice(page.indexOf('function resumeTextbook('),page.indexOf('/* textbook-bridge:end */'));
  seen.adopted=vm.runInContext(study+bridge+resume+'\nresumeTextbook()',r.ctx);
  return seen;
 }
 const firstId='bcsc-s01-rq001',firstKey='textbook:question:'+firstId,studyKey='study:srs:book:'+firstId;
 async function earlyAnswer(r,submit=true){
  await r.action('mode','questions');
  await r.action('answer',firstId+'|0');
  if(submit)await r.action('reveal',firstId);
 }
 await test('early chapters use every canonical question key, answer and difficulty before either app script',async()=>{
  const levels=JSON.parse(raw('content/bcsc-difficulty.json'));
  for(const item of quizIndex.filter(p=>p.bankKind==='bcsc')){
   const r=await earlyReader({hash:'#textbook-'+item.bookId+'-ch001'});
   const b=r.window.OphTextbookBridge;
   assert(b?.early,item.bookId);
   assert.equal(JSON.stringify(b.quizIndex(item.bookId).rows),JSON.stringify(item.rows));
   assert.equal(b.quizIndex(item.bookId).file,item.file);
   for(const [id] of item.rows){
    const level={basic:'基礎',moderate:'中等',advanced:'進階'}[levels[id]];
    assert.equal(b.difficultyNote(id),'<p class="small">編輯難度：'+level+'（未經作答資料校正）</p>');
   }
  }
 });
 await test('the actual early reader preserves an answer, grade and one award on adoption and replay',async()=>{
  const r=await earlyReader(),w=r.window;
  assert.equal((r.root.innerHTML.match(/class="tb-unit"/g)||[]).length,JSON.parse(raw(part2)).chapter.units.length);
  await earlyAnswer(r);
  const token=w.OphStudyBridge.read(studyKey).attempt.id;
  assert.equal(w.OphStudy.grade('book',firstId,token,'hard'),true);
  assert(r.root.innerHTML.includes('tb-rationales'));
  const html=r.root.innerHTML,key=w.OphEarlyReader.key,journal=r.store[key];
  assert(journal);
  const a=handoff(r);
  assert(a.adopted);assert.equal(a.writes,1);assert.equal(a.awards.length,1);assert.equal(a.weekly.length,1);
  assert.equal(a.entries[studyKey].plan.rating,'hard');assert.equal(a.entries[studyKey].answerCount,1);
  assert.equal(r.root.innerHTML,html);assert(!r.store[key]);
  r.store[key]=journal;
  const b=handoff(r,{reload:true,entries:a.entries});
  assert(!b.adopted);assert.equal(b.writes,0);assert.equal(b.weekly.length+b.awards.length,0);
 });
 await test('a refresh before handoff, a cleared device and a newer answer never duplicate the old attempt',async()=>{
  const r=await earlyReader();
  await earlyAnswer(r);
  const key=r.window.OphEarlyReader.key;
  assert.equal(handoff(r,{reload:true,generation:1}).writes,0);
  assert(r.store[key]);
  const newer={at:'2099-01-01T00:00:00.000Z',choice:3,revealed:true};
  assert.equal(handoff(r,{reload:true,entries:{[firstKey]:newer}}).awards.length,0);
  const fresh=await earlyReader();
  await earlyAnswer(fresh);
  const pending=fresh.window.OphEarlyReader.key;
  const b=handoff(fresh,{reload:true,durable:false});
  assert(fresh.store[pending]);assert(!b.adopted);assert.equal(b.entries[studyKey].answerCount,1);
  assert.equal(b.awards.length,1);assert.equal(b.weekly.length,1);
 });
 await test('a graded item returns to its retry control and resets the existing options without another submission',async()=>{
  const q=JSON.parse(raw(book1)).questions[37],id=q.id,pick=(q.correctIndex+1)%4;
  const document={currentScript:{src:'https://example.test/scripts/textbook-depth.js'},getElementById(){return null;}};
  const r=workbookReader(unitHash,null,{clock:{document}}),w=r.window,root=r.root;
  const activity=[],credits=[],focus=[],scroll=[];
  w.OphStudy={context(){},leave(){},commit:(...args)=>credits.push(args),ratingHtml:()=>'<b data-study-rate></b>'};
  w.OphTextbookBridge.activityChanged=()=>activity.push(true);
  await r.mount();await r.action('mode','questions');await r.action('question',id);
  await r.action('answer',id+'|'+pick);await r.action('reveal',id);
  const retry={dataset:{tbAction:'retry',value:id},closest:s=>s==='.tb-question-actions'?actions:null,
   scrollIntoView(opts){scroll.push(['retry',opts.block,opts.behavior]);}};
  const query=root.querySelector;
  const selected=String(pick);
  root.querySelector=s=>{
   if(s==='.tb-question-actions [data-tb-action="retry"]')return retry;
   if(s==='.tb-options [aria-pressed="true"]')return buttons.find(b=>b.dataset.value.endsWith('|'+selected));
   if(s==='.tb-options button')return buttons[0];
   return query.call(root,s);
  };
  await r.action('mode','read');await r.action('mode','questions');
  assert.deepEqual(scroll,[['retry','nearest','instant']]);
  const graded=root.innerHTML;
  const buttons=[...graded.matchAll(/data-tb-action="answer" data-value="([^"]+)" aria-pressed="(true|false)"/g)]
    .map(([,value,pressed])=>({dataset:{value},disabled:true,className:'old',getAttribute:k=>k==='aria-pressed'?pressed:null,
     focus(opts){focus.push([value,opts.preventScroll]);},scrollIntoView(opts){scroll.push([value,opts.block,opts.behavior]);}}));
  assert.equal(buttons.length,4);
  let feedback=true,replacement;
  const actions={previousElementSibling:{matches:s=>s==='.tb-options',children:buttons},firstElementChild:retry,
    nextElementSibling:{matches:s=>s==='.tb-feedback',nextElementSibling:{matches:s=>s==='.tb-question-nav'},
     remove(){feedback=false;}},set outerHTML(html){replacement=html;}};
  root.lastElementChild={matches:s=>s.includes('.tb-question'),previousElementSibling:{matches:s=>s==='.tb-question-toolbar'},
   contains:a=>a===retry,set outerHTML(_){assert.fail('the current panel and PDF must stay mounted');}};
  document.activeElement=retry;
  await r.action('retry',id,retry);
  assert(!feedback&&replacement.includes('data-tb-action="reveal"'));
  assert(!replacement.includes('tb-rationales')&&!replacement.includes('data-study-rate'));
  assert(buttons.every(b=>!b.disabled&&b.className===''));
  assert.deepEqual(focus,[[id+'|'+pick,true]]);
  assert.deepEqual(scroll[1],[buttons[0].dataset.value,'nearest','instant']);
  assert.deepEqual(activity,[true]);assert.deepEqual(credits,[['book',id,false]]);
  assert.equal(w.location.hash,'#textbook-'+id);assert.equal(w.OphTextbookBridge.read('question',id).revealed,false);
 });
 await test('a checked workbook reopens a graded card synchronously and retries preserve only the selected choice',async()=>{
  const q=JSON.parse(raw(book1)).questions[37],id=q.id,wrong=(q.correctIndex+1)%4;
  const key='study:srs:book:'+id,r=await earlyReader(),w=r.window,root=r.root;
  await r.action('mode','questions');await r.action('question',id);
  await r.action('answer',id+'|'+wrong);await r.action('reveal',id);
  const files=r.files().slice();
  let swaps=0,focused=0;
  const action={dataset:{tbAction:'retry',value:id},closest:s=>s==='.tb-question-actions'};
  const query=root.querySelector;
  root.querySelector=s=>s==='.tb-options [aria-pressed="true"]'?
   {focus(opts){assert.equal(opts.preventScroll,true);focused++;}}:query.call(root,s);
  root.lastElementChild={
   matches:s=>s.includes('.tb-question'),previousElementSibling:{matches:s=>s==='.tb-question-toolbar'},
   contains:a=>a===action,set outerHTML(article){
    const pos=root.innerHTML.search(/<(?:article class="tb-question"|div class="tb-question-layout")>/);
    assert(pos>0);assert(!article.includes('tb-question-toolbar'));
    root.innerHTML=root.innerHTML.slice(0,pos)+article;swaps++;
   }
  };
  for(const [index,next] of [q.correctIndex,wrong,q.correctIndex].entries()){
   const old=w.OphTextbookBridge.read('question',id).choice;
   const srs=()=>w.OphStudyBridge.read(key);
   assert.equal(srs().answerCount,index+1);
   await r.action('mode','read');
   assert(root.innerHTML.includes('class="tb-unit"'));
   const switching=r.action('mode','questions');
   assert(root.innerHTML.includes('data-tb-action="retry"'),'no transient loader');
   assert.equal(w.location.hash,'#textbook-'+id);
   await switching;
   assert(root.innerHTML.includes('tb-rationales'));
   r.ctx.document.activeElement=action;
   await r.action('retry',id,action);
   assert.equal(swaps,index+1);assert.equal(focused,index+1);
   assert(!root.innerHTML.includes('tb-rationales')&&!root.innerHTML.includes('data-study-rate'));
   assert(!root.innerHTML.includes('class="wrong"')&&!root.innerHTML.includes('class="correct"'));
   assert(root.innerHTML.includes('data-value="'+id+'|'+old+'" aria-pressed="true"'));
   const draft=root.innerHTML;
   const submit={dataset:{tbAction:'reveal',value:id},disabled:false};
   const options={nextElementSibling:{matches:s=>s==='.tb-question-actions',firstElementChild:submit,
    nextElementSibling:{matches:s=>s==='.tb-question-nav'}}};
   const buttons=options.children=[...draft.matchAll(/data-tb-action="answer" data-value="([^"]+)" aria-pressed="(true|false)"/g)]
    .map(([,value,pressed])=>({dataset:{tbAction:'answer',value},pressed,closest:s=>s==='.tb-options'?options:null,
     setAttribute(k,v){assert.equal(k,'aria-pressed');this.pressed=v;}}));
   root.contains=a=>buttons.includes(a);
   for(const choice of [next,old,next]){
    const picked=buttons.find(el=>el.dataset.value===id+'|'+choice);
    await r.action('answer',picked.dataset.value,picked);
    assert.equal(root.innerHTML,draft,'answer updates controls in place');
    assert.deepEqual(buttons.filter(el=>el.pressed==='true'),[picked]);
    assert(!submit.disabled);
    assert.equal(srs().answerCount,index+1);
    const saved=w.OphTextbookBridge.read('question',id);
    assert.equal(saved.choice,choice);assert.equal(saved.revealed,false);
    assert.equal(saved.lastSubmittedChoice,old);
   }
   await r.action('reveal',id);await r.action('reveal',id);
   assert.equal(srs().answerCount,index+2);assert.equal(srs().attempt.correct,next===q.correctIndex);
   assert(root.innerHTML.includes('tb-rationales'));
  }
  assert.deepEqual(r.files(),files);
  const saved=handoff(r);
  assert(saved.adopted);assert.equal(saved.entries[key].answerCount,4);
  assert.equal(saved.entries['textbook:question:'+id].choice,q.correctIndex);
 });
 await test('a selection stays ungraded, including with disabled or inaccessible storage',async()=>{
  for(const options of [{autosave:false},{denied:true}]){
   const r=await earlyReader(options);
   await earlyAnswer(r,false);
   assert(!r.store[r.window.OphEarlyReader.key]);
   const a=handoff(r,{durable:false});
   assert(a.adopted);assert.equal(a.entries[firstKey].revealed,false);assert(!a.entries[studyKey]);
   assert.equal(a.awards.length+a.weekly.length,0);
  }
 });
 await test('a stale chapter, changed route or different question bank cannot take over this early volume',async()=>{
  for(const options of [{away:true},{alter:d=>({...d,version:'old'})},
    {alter:d=>{d.starter.book.sourceQuestions[1].sourceQuestionKey=firstId;return d;}}]){
   const r=await earlyReader(options);
   assert(!r.window.OphEarlyReader);assert.equal(r.root.innerHTML,'');
  }
  const r=await earlyReader();
  await r.action('library');
  await r.window.OphTextbook.mount(r.root);
  assert(r.window.OphEarlyReader.waiting);
  assert(!handoff(r).adopted);
 });
 // Hold the real HTTP responses independently of the early reader.
 async function waitingReader(hold,options={}){
  const pending=new Map();
  const r=await earlyReader({...options,intercept(file){
   if(hold.includes(file))return new Promise(done=>pending.set(file,done));
   return options.intercept?.(file);
  }});
  return {...r,async release(file,data=JSON.parse(raw(file))){
   pending.get(file)(response(data));
   await new Promise(done=>setTimeout(done,12));
  }};
 }
 // Simulate an interactive document 2.4s after the two warm requests.
 // The test decides if and when the original six-second timer runs.
 function beforeDeadline(options={}){
  const gate={options:{...options,clock:{performance:{now:()=>2400},
   setTimeout(fn,ms){
    if(ms!==3600)return setTimeout(fn,ms);
    assert(!gate.run);gate.run=fn;return fn;
   },
   clearTimeout(id){if(id===gate.run)gate.cancelled=true;else clearTimeout(id);}
  }}};
  return gate;
 }
 await test('either chapter or workbook can arrive first without waiting for the six-second deadline or refetching',async()=>{
  for(const order of [[part2,work1],[work1,part2]]){
   const gate=beforeDeadline(),r=await waitingReader(order,gate.options);
   await r.release(order[0]);
   assert(!r.window.OphEarlyReader);assert(!gate.cancelled);
   await r.release(order[1]);
   assert(gate.cancelled);assert(r.root.innerHTML.includes('tb-reading'));
   const early=r.window.OphEarlyReader;
   await r.action('mode','questions');
   const qs=JSON.parse(raw(work1)).questions;
   for(const i of [1,8,16,24,37]){
    await r.action('question',qs[i].id);
    assert.equal(r.window.location.hash,'#textbook-'+qs[i].id);
   }
   const q=qs[37];
   await r.action('answer',q.id+'|'+q.correctIndex);await r.action('reveal',q.id);
   assert(r.root.innerHTML.includes('答對了')&&r.root.innerHTML.includes('tb-rationales'));
   const shown=r.root.innerHTML;
   gate.run();await new Promise(setImmediate); // a queued callback must not mount again
   assert.equal(r.window.OphEarlyReader,early);
   const saved=handoff(r);
   assert(saved.adopted);assert.equal(saved.awards.length,1);assert.equal(saved.weekly.length,1);
   assert.equal(saved.entries['study:srs:book:'+q.id].answerCount,1);
   assert.equal(r.root.innerHTML,shown);assert.deepEqual(r.files(),[part2,work1]);
  }
 });
 await test('late CSS, leaving the page or the main app winning the race cannot mount the chapter twice',async()=>{
  for(const stage of ['load','away','main','fallback']){
   let onLoad;
   const style={addEventListener(name,fn,options){assert.equal(name,'load');assert(options.once);onLoad=fn;}};
   const gate=beforeDeadline({style}),r=await earlyReader(gate.options);
   assert(onLoad);assert(!r.window.OphEarlyReader);
   if(stage==='main')r.window.OphTextbookBridge=r.regular;
   if(stage==='away')r.window.location.hash='#tab-today';
   if(stage==='fallback'){
    gate.run();await new Promise(done=>setTimeout(done,12));
    assert(r.root.innerHTML.includes('tb-reading'));
   }
   const previous=r.window.OphEarlyReader;
   onLoad();await new Promise(done=>setTimeout(done,12));
   if(stage==='load')assert(r.root.innerHTML.includes('tb-reading')&&gate.cancelled);
   else assert.equal(r.window.OphEarlyReader,previous);
   if(stage==='main'||stage==='away')assert.equal(r.root.innerHTML,'');
   assert.deepEqual(r.files(),[part2,work1]);
  }
 });
 await test('a stalled, rejected, stale or null workbook still leaves the original chapter recovery timer intact',async()=>{
  for(const fault of ['stalled','offline','syntax','version','volume','numeric id','null']){
   const gate=beforeDeadline({intercept(file){
    if(file!==work1)return;
    if(fault==='stalled')return new Promise(()=>{});
    if(fault==='offline')return Promise.reject(Error('disconnected'));
    if(fault==='syntax')return {ok:true,json:async()=>JSON.parse('{')};
    if(fault==='null')return response(null);
    const book=JSON.parse(raw(work1));
    if(fault==='volume')book.book.bookId='bcsc-s02';
    else if(fault==='numeric id')book.book.chapters[0].id=7;
    else book.version='stale';
    return response(book);
   }});
   const r=await earlyReader(gate.options);
   assert(!r.window.OphEarlyReader&&!gate.cancelled,fault);
   assert.deepEqual(r.files(),[part2,work1]);
   gate.run();await new Promise(done=>setTimeout(done,12));
   assert(r.root.innerHTML.includes('tb-reading'),fault);
   await earlyAnswer(r);
   assert(r.root.innerHTML.includes('tb-rationales'),fault);
  }
 });
 await test('a saved answer is visible before the course arrives and cannot award a second credit',async()=>{
  const first=await earlyReader(beforeDeadline().options);
  await earlyAnswer(first);
  const saved=handoff(first);
  first.store.setItem(first.window.OphSpecialty.stateKey,JSON.stringify({format:'v3',entries:saved.entries}));
  const gate=beforeDeadline({store:first.store});
  const r=await earlyReader(gate.options);
  assert(gate.cancelled);
  await r.action('mode','questions');
  assert(r.root.innerHTML.includes('tb-rationales'));
  const resumed=handoff(r,{entries:saved.entries});
  assert(resumed.adopted);assert.equal(resumed.awards.length+resumed.weekly.length,0);
  assert.equal(resumed.entries[studyKey].answerCount,1);
 });
 await test('only an active early chapter awaiting both responses prepares its own first group and paper',async()=>{
  for(const options of [{away:true},{hidden:true},{saveData:true},{}]){
   const r=await waitingReader(options.away||options.hidden||options.saveData?[part2,work1]:[part2],options);
   assert.deepEqual(r.files(),[part2,work1]);
  }
  const r=await waitingReader([part2,work1,paper1]);
  assert.deepEqual(r.files(),[part2,work1,start1,paper1]);
  assert(r.requests.slice(2).every(x=>x.options.priority==='low'&&x.idle===8000));
  assert.equal(r.requests[2].query,'?v='+version(book1)+'-g8');
  assert.equal(r.requests[3].query,'?v='+paperVersion('bcsc-s01'));
  assert.equal(r.window.OphTextbookWarm.size,2,'leave both primary watchdogs untouched');
  await r.release(part2);
  assert(r.root.innerHTML.includes('tb-reading'));
  assert(!r.files().includes(directory));
  await r.action('mode','questions');
  const qs=JSON.parse(raw(start1)).questions,q=qs[1];
  for(const item of qs.slice(1)){
   await r.action('question',item.id);
   assert(r.root.innerHTML.includes(item.stem.slice(0,20)));
   assert.equal(r.window.location.hash,'#textbook-'+item.id);
   assert(!r.root.innerHTML.includes('tb-rationales'));
  }
  await r.action('question',q.id);await r.action('answer',q.id+'|'+q.correctIndex);
  await r.action('reveal',q.id);
  assert(r.root.innerHTML.includes('答對了')&&r.root.innerHTML.includes('tb-rationales'));
  await r.action('retry',q.id);
  assert(!r.root.innerHTML.includes('tb-rationales'));
  await r.action('answer',q.id+'|'+q.correctIndex);
  const selected=r.root.innerHTML;
  await r.release(paper1);await r.release(work1);
  assert.equal(r.root.innerHTML,selected);
  await r.action('reveal',q.id);
  assert(r.root.innerHTML.includes('答對了')&&r.root.innerHTML.includes('tb-rationales'));
  for(const f of [start1,paper1])assert.equal(r.files().filter(file=>file===f).length,1);
  const saved=handoff(r);
  assert.equal(saved.entries['study:srs:book:'+q.id].answerCount,2);
  assert.equal(saved.awards.length,1);
 });
 await test('an early playable paper brings just the next two groups after practice starts and stops when complete',async()=>{
  const r=await waitingReader([part2,work1]),qs=JSON.parse(raw(book1)).questions;
  const groups=()=>r.requests.filter(x=>x.file.startsWith('assets/textbook-quiz/')).map(x=>x.file);
  await r.release(part2);
  assert.deepEqual(groups(),[start1]);
  await r.action('mode','questions');
  assert.deepEqual(groups(),[start1,group9,group17]);
  const q=qs[1];
  await r.action('question',q.id);
  await r.action('answer',q.id+'|'+q.correctIndex);await r.action('reveal',q.id);
  assert(r.root.innerHTML.includes('tb-rationales')&&r.root.innerHTML.includes('答對了'));
  for(const item of qs.slice(2,8))await r.action('question',item.id);
  assert.deepEqual(groups(),[start1,group9,group17]);
  await r.action('question',qs[8].id);
  const through25=[start1,group9,group17,start1.replace('.json','-q025.json')];
  assert.deepEqual(groups(),through25);
  assert(r.requests.filter(x=>through25.includes(x.file)).every(x=>x.options.priority==='low'));
  await r.release(work1);
  for(const pos of [16,24,32])await r.action('question',qs[pos].id);
  assert.deepEqual(groups(),through25);
  assert.equal(handoff(r).weekly.length,1);
 });
 await test('a delayed first group leaves the chapter answer and filtered paper usable and merges only once',async()=>{
  const r=await waitingReader([part2,work1,start1]);
  await r.release(part2);
  const [first,next]=JSON.parse(raw(start1)).questions;
  await r.action('mode','questions');
  await r.action('answer',first.id+'|'+first.correctIndex);
  await r.action('reveal',first.id);
  assert(r.root.innerHTML.includes('tb-rationales'));
  await r.filter('review');
  assert.equal(r.window.location.hash,'#textbook-'+next.id+'-review');
  assert(r.root.innerHTML.includes(next.stem));
  await r.action('answer',next.id+'|'+next.correctIndex);await r.action('reveal',next.id);
  assert(!r.root.innerHTML.includes('tb-rationales'));
  await r.release(start1);
  assert(r.root.innerHTML.includes('tb-rationales'));
  assert.equal(r.files().filter(f=>f===start1).length,1);
  const shown=r.root.innerHTML;
  await r.release(work1);
  assert.equal(r.root.innerHTML,shown);
  assert.equal(handoff(r).weekly.length,2);
 });
 await test('failed speculative traffic can recover and rejected local directories still use the catalog',async()=>{
  const offline=new Set([start1,paper1]);
  const r=await waitingReader([part2,work1],{intercept:file=>offline.delete(file)?Promise.reject(Error('lost network')):null});
  await r.release(part2);await r.action('mode','questions');
  const q=JSON.parse(raw(start1)).questions[1];
  await r.action('question',q.id);assert(r.root.innerHTML.includes(q.stem));
  await r.action('answer',q.id+'|'+q.correctIndex);await r.action('reveal',q.id);
  assert(r.root.innerHTML.includes('tb-rationales'));
  for(const f of [start1,paper1]){
   const requests=r.requests.filter(x=>x.file===f);
   assert.equal(requests.length,2);assert.equal(requests[1].options.cache,'reload');
  }
  for(const fault of ['wrong key','error']){
   const packet=JSON.parse(raw(part2));
   if(fault==='wrong key')packet.starter.questions[0].correctIndex=(packet.starter.questions[0].correctIndex+1)%4;
   else Object.defineProperty(packet.starter,'questions',{get(){throw Error('unreadable starter');}});
   const b=await waitingReader([part2,work1,paper1]);
   await b.release(part2,packet);
   assert(b.files().includes(directory),fault);
   assert(b.root.innerHTML.includes('tb-reading'),fault);
  }
 });
 await test('a different volume never adopts either pending download of the previous one',async()=>{
  const r=await waitingReader([part2,work1,start1,paper1]);
  r.window.OphTextbookBridge=r.regular;
  const q=JSON.parse(raw(workPath('bcsc-s02'))).questions[1];
  const url='#textbook-'+q.id;
  r.window.location.hash=url;await r.mount();
  const shown=r.root.innerHTML;
  assert(shown.includes(q.stem.slice(0,20)));
  for(const f of [start1,paper1,part2,work1])await r.release(f);
  assert.equal(r.window.location.hash,url);assert.equal(r.root.innerHTML,shown);
  assert(!r.window.OphEarlyReader);
 });
 await test('the inline course can start before the written script tag exists and follow the current route',()=>{
  const startup=raw('scripts/practice-ui.js').toString().match(/let practiceStarted=false;[\s\S]*?\n}\nwindow.addEventListener\('hashchange'/)[0].split('\nwindow.addEventListener')[0];
  for(const written of [false,true]){
   let parsed,loaded,restored=0,hydrated=0,routed='';
   const document={readyState:'loading',addEventListener(name,fn){assert.equal(name,'readystatechange');parsed=fn;},
    querySelector(selector){
     assert.equal(selector,'script[src$="/written-qa.js"]');
     assert.equal(document.readyState,'interactive');
     return {addEventListener(event,fn){assert.equal(event,'load');loaded=fn;}};
    }};
   const window={location:{hash:'#textbook'},OphAdvancedCatalog:{},OphQuizBank:{getMode:()=> 'written'}},S={tab:'textbook'};
   vm.runInNewContext(startup+'\nstartPractice();',{window,document,S,SPEC:{id:'oph'},appRestoreHash(){restored++;},
    parseRoute:hash=>({kind:'written',hash}),openRoute:hash=>{routed=hash;}});
   assert.equal(restored,1);assert.equal(loaded,undefined);
   document.readyState='interactive';parsed();
   if(written){window.location.hash='#written';S.tab='quiz';}
   window.OphWritten={hydrateSlots(){hydrated++;}};
   loaded();assert.equal(hydrated,written?0:1);assert.equal(routed,written?'#written':'');
  }
 });
 await test('only direct BCSC links fetch the requested chapter and workbook before the deferred reader',async()=>{
  const html=page,footer=html.slice(html.indexOf('<script>(function startCourse'));
  const secondary=[...footer.matchAll(/<script src="(scripts\/(?:written-qa|tutor)\.js[^"]*)" defer><\/script>/g)].map(m=>m[1]);
  assert.equal(secondary.length,2);
  for(const hash of ['','#tab-today']){
   const r=workbookReader(hash);
   assert.deepEqual(r.files(),[]);assert.deepEqual(r.links,[]);
   assert.deepEqual(workbookReader(hash,null,{specialty:'ent'}).links.map(link=>link.href),secondary);
  }
  for(const hash of ['#tutor','#tab-tutor','#written','#tab-quiz','#textbook','#textbook-atlas','#textbook-bcsc-s14','#textbook-bcsc-s01-ch001/../']){
   const r=workbookReader(hash);
   assert.deepEqual(r.files(),[]);
   assert.deepEqual(r.links.map(link=>link.href),secondary);
  }
  for(const options of [{local:true},{specialty:'ent'}]){
   const r=workbookReader(unitHash,null,options);
   assert.deepEqual(r.files(),[]);
   assert.deepEqual(r.links.map(link=>link.href),options.local?[]:secondary);
  }
  const r=workbookReader(unitHash);
  assert.deepEqual(r.files(),[part2,work1]);
  assert.equal(r.links.length,1);
  assert.equal(r.links[0].tag,'script');assert.equal(r.links[0].async,true);
  assert.equal(r.links[0].integrity,'sha256-'+require('node:crypto').createHash('sha256').update(raw('scripts/textbook-depth.js')).digest('base64'));
  assert.equal(r.links[0].src,'scripts/textbook-depth.js?v='+version('scripts/textbook-depth.js').slice(0,12));
  assert.equal(r.requests[0].query,'?v='+version(book1)+'-'+version(directory)+'-r1');
  assert.equal(r.requests[1].query,'?v='+paperVersion('bcsc-s01').replace(/-p1$/,'-p2'));
  assert(r.requests.every(x=>x.idle===8000));
  await r.mount();assert(r.root.innerHTML.includes('id="bcsc-s01-ch002-u03"'));
  assert.deepEqual(r.files(),[part2,work1],'consume both warm responses without refetching');
  const library=workbookReader('#textbook');
  await library.mount();await library.action('book','bcsc-s01');
  await library.action('mode','questions');
  assert.deepEqual(library.files().sort(),[directory,work1,'assets/textbook/bcsc-s01-ch001.json'].sort());
 });
 await test('eight seconds without progress retries a chapter once, then offers manual recovery',async()=>{
  for(const twice of [false,true]){
   let count=0;
   const r=workbookReader(unitHash,file=>{
    if(file===part2&&++count<=(twice?2:1))throw Object.assign(Error('idle'),{name:'TimeoutError'});
   });
   await r.mount();
   const attempts=r.requests.filter(x=>x.file===part2);
   assert.equal(attempts.length,2);
   assert(attempts.every(x=>x.idle===8000));
   assert.equal(attempts[1].options.cache,'reload');
   assert.equal(attempts[1].query,attempts[0].query+'&retry=1');
   assert.equal(r.files().filter(f=>f===work1).length,1);
   if(twice){
    assert(r.root.innerHTML.includes('data-tb-action="retry-book"'));
    await r.action('retry-book');
    assert.equal(count,3);
   }
   assert(r.root.innerHTML.includes('id="bcsc-s01-ch002-u03"'));
   assert(!r.files().includes(book1));
  }
 });
 await test('same-chapter anchors keep the pending retry, but leaving the chapter cancels it',async()=>{
  for(const [hash,next,retry] of [
   ['#textbook-bcsc-s01','#textbook-bcsc-s01-ch001-u01',true],
   ['#textbook-bcsc-s01-ch002',unitHash,true],
   [unitHash,'#textbook-bcsc-s01-ch002-u01',true],
   [unitHash,'#textbook-bcsc-s01-ch003-u01',false],
   [unitHash,'#tab-today',false]
  ]){
   let expire,n=0;
   const r=workbookReader(hash,file=>{
    if(file.startsWith('assets/textbook/')&&++n===1)return new Promise((_,reject)=>{
     expire=()=>reject(Object.assign(Error('stall'),{name:'TimeoutError'}));
    });
   });
   const warm=[...r.window.OphTextbookWarm.values()][0];
   r.location.hash=next;
   expire();
   const result=await warm.result;
   assert.equal(n,retry?2:1);
   if(retry)assert(result.data.chapter);
   else assert.equal(result.error.name,'TimeoutError');
  }
 });
 await test('a late chapter retry cannot replace the library or move the current URL',async()=>{
  let finish,n=0;
  const r=workbookReader('#textbook',file=>{
   if(file!==part2)return;
   if(++n===1)throw Object.assign(Error('stall'),{name:'TimeoutError'});
   return new Promise(done=>{finish=()=>done(response(JSON.parse(raw(part2))));});
  });
  await r.mount();await r.action('book','bcsc-s01');
  await r.action('chapter','bcsc-s01-ch002');
  assert.equal(n,2);
  await r.action('library');
  const shown=r.root.innerHTML;
  assert.equal(r.window.location.hash,'#textbook');
  finish();await new Promise(setImmediate);
  assert.equal(r.root.innerHTML,shown);
  assert.equal(r.window.location.hash,'#textbook');
  assert.equal(n,2);
 });
 await test('headers and empty chunks do not postpone the first real chapter or workbook byte',async()=>{
  const timers=new Map(),calls=[],streams=new Map();
  const location=new URL('https://example.test/index.html'+unitHash);
  const context={window:{location},location,URL,URLSearchParams,AbortController,Blob,performance:{now:()=>0},
   document:{createElement:()=>({}),head:{append(){}}},
   setTimeout(fn,ms){timers.set(fn,ms);return fn;},clearTimeout(fn){timers.delete(fn);},
   fetch:async(url,options)=>{
    calls.push(url.href);
    if(url.searchParams.has('retry')){
     assert.equal(options.cache,'reload');
     return response(JSON.parse(raw(url.pathname.slice(1))));
    }
    return {ok:true,body:{getReader:()=>({read:()=>new Promise((resolve,reject)=>{
     streams.set(url.pathname.slice(1),resolve);
     options.signal.addEventListener('abort',()=>reject(options.signal.reason),{once:true});
    })})}};
   }
  };
  vm.runInNewContext(raw('scripts/specialty-registry.js').toString(),context);
  vm.runInNewContext(boot,context);
  const original=[...timers.keys()],parts=[...context.window.OphTextbookWarm.values()];
  assert.deepEqual([...timers.values()],[8000,8000]);
  await new Promise(setImmediate);
  assert.deepEqual([...timers.keys()],original,'headers keep the original deadline');
  streams.get(part2)({value:Buffer.alloc(0)});
  await new Promise(setImmediate);
  assert.deepEqual([...timers.keys()],original);
  assert(parts.every(p=>p.waitingForBody));
  streams.get(work1)({value:Buffer.from('{')});
  await new Promise(setImmediate);
  assert(timers.has(original[0])&&!timers.has(original[1]));
  assert.deepEqual(parts.map(x=>x.waitingForBody),[true,false]);
  for(const fire of [...timers.keys()])fire();
  const results=await Promise.all(parts.map(p=>p.result));
  assert.equal(calls.length,4);
  for(let i=0;i<2;i++)assert.equal(calls[i+2],calls[i]+'&retry=1');
  assert(results[0].data.chapter&&results[1].data.questions.length>0);
  assert(parts.every(p=>!p.waitingForBody));
  assert.equal(timers.size,0);
 });
 await test('in-app chapter changes reset the idle deadline on each chunk and recover a partial body',async()=>{
  const timers=new Map(),hits=[];
  let send;
  const r=workbookReader('#textbook');
  await r.mount();await r.action('book','bcsc-s01');
  vm.runInNewContext(raw('scripts/specialty-registry.js').toString(),{
   window:r.window,URLSearchParams,AbortController,Blob,
   setTimeout(fn,ms){timers.set(fn,ms);return fn;},clearTimeout(fn){timers.delete(fn);},
   fetch:async(url,options)=>{
    assert.equal(url.pathname.slice(1),part2);
    hits.push(options);
    if(hits.length>1)return response(JSON.parse(raw(part2)));
    return {ok:true,body:{getReader:()=>({read:()=>new Promise((resolve,reject)=>{
     send=resolve;
     options.signal.addEventListener('abort',()=>reject(options.signal.reason),{once:true});
    })})}};
   }
  });
  await r.action('chapter','bcsc-s01-ch002');
  for(const value of [Buffer.from('{'),Buffer.from('"version":')]){
   assert.deepEqual([...timers.values()],[8000]);
   const timer=[...timers.keys()][0];
   send({value});await new Promise(setImmediate);
   assert(!timers.has(timer));
   assert.equal(hits.length,1);
  }
  assert.deepEqual([...timers.values()],[8000]);
  [...timers.keys()][0]();
  for(let i=0;i<6;i++)await new Promise(setImmediate);
  assert.equal(hits.length,2);assert(hits[0].signal.aborted);
  assert.equal(hits[1].cache,'reload');
  assert.equal(timers.size,0);
  assert(r.root.innerHTML.includes('id="bcsc-s01-ch002-u03"'));
 });
 await test('recover a linked explanation in parallel with the paper only during startup recovery',async()=>{
  const q=JSON.parse(raw(book1)).questions[16];
  for(const recovering of [false,true]){
   const r=workbookReader('#textbook-'+q.id+'-review',file=>file===work1?{ok:false}:undefined);
   r.window.OphPageBoot={recovering:()=>recovering};
   await r.mount();
   assert.deepEqual(r.files(),recovering?[work1,group17,paper1]:[work1,paper1]);
   await r.action('answer',q.id+'|'+q.correctIndex);await r.action('reveal',q.id);
   assert.equal(r.files().filter(x=>x===group17).length,1);
   assert(r.root.innerHTML.includes('tb-rationales')&&r.root.innerHTML.includes('答對了'));
  }
 });
 await test('saved BCSC answers use the same feedback as a full render and preserve navigation',async()=>{
  const book=JSON.parse(raw(book1)),q=book.questions[37],other=book.questions[24];
  for(const mode of ['right','wrong','changed','stale','review','updates']){
   const item=mode==='updates'?book.questions[36]:q;
   const hash='#textbook-'+item.id+(mode==='review'?'-review':'');
   const r=workbookReader(hash);
   const events=[];
   r.window.OphStudy={context(){},leave(){},commit:(...args)=>events.push(args),
    ratingHtml:(_pool,id)=>'<span data-test-rating="'+id+'"></span>'};
   r.window.OphTextbookBridge.difficultyNote=id=>'<span data-test-difficulty="'+id+'"></span>';
   await r.mount();
   const pick=mode==='wrong'?(item.correctIndex+1)%4:item.correctIndex;
   if(mode==='changed')await r.action('answer',item.id+'|'+(pick+1)%4);
   await r.action('answer',item.id+'|'+pick);
   const old=r.root.innerHTML;
   assert(!old.includes('tb-rationales')&&!old.includes('data-test-rating='));
   const controls=[...old.matchAll(/data-tb-action="answer" data-value="([^"]+)" aria-pressed="(true|false)"/g)]
    .map(([,value,pressed])=>({dataset:{value},getAttribute:k=>k==='aria-pressed'?pressed:null}));
   assert.equal(controls.length,4);
   if(mode==='stale')controls[0].dataset.value=other.id+'|0';
   let shown;
   const actions={previousElementSibling:{children:controls,matches:s=>s==='.tb-options'},
    nextElementSibling:{matches:s=>s==='.tb-question-nav'},set outerHTML(html){shown=html;}};
   const reveal={dataset:{tbAction:'reveal',value:item.id},closest:s=>s==='.tb-question-actions'?actions:null};
   r.root.contains=element=>element===reveal;
   await r.action('reveal',item.id,reveal);
   assert.deepEqual(events,[['book',item.id,pick===item.correctIndex]]);
   assert.equal(r.window.location.hash,hash);
   if(['stale','review','updates'].includes(mode)){
    assert.equal(shown,undefined);assert(r.root.innerHTML.includes('tb-rationales'));
    continue;
   }
   assert.equal(r.root.innerHTML,old,'surrounding controls were not replaced');
   assert(shown.includes('tb-rationales')&&shown.includes('data-test-rating="'+item.id+'"'));
   assert(shown.includes('data-test-difficulty="'+item.id+'"'));
   for(const b of controls){
    const i=Number(b.dataset.value.split('|')[1]);
    assert.equal(b.disabled,true);
    assert.equal(b.className,i===item.correctIndex?'correct':i===pick?'wrong':'');
    assert.equal(b.getAttribute('aria-pressed'),String(i===pick));
   }
   await r.mount();
   const rendered=r.root.innerHTML;
   assert.equal(shown,rendered.slice(rendered.indexOf('<div class="tb-question-actions">'),rendered.indexOf('<div class="tb-question-nav">')));
   await r.action('question',other.id);
   assert(!r.root.innerHTML.includes('tb-rationales'));
   await r.action('question',item.id);assert(r.root.innerHTML.includes(shown));
   await r.action('retry',item.id);assert(!r.root.innerHTML.includes('tb-rationales'));
   assert.equal(events.length,1);
  }
 });
 await test('a chapter can render and grade the first question before any directory, group or paper arrives',async()=>{
  const tick=()=>new Promise(setImmediate);
  for(const order of ['group','paper','workbook','catalog']){
   const pending=new Map(),timers=new Map(),commits=[];
   const clock={performance:{now:()=>7700},setTimeout(fn,ms){timers.set(ms,fn);return fn;},clearTimeout(){}};
   const r=workbookReader(unitHash,file=>new Promise(done=>{
    pending.set(file,()=>done(response(JSON.parse(raw(file)))));
   }),{clock});
   r.window.OphStudy={context(){},leave(){},commit:(...args)=>commits.push(args),ratingHtml(){return '';}};
   const loading=r.mount();await tick();
   timers.get(0)();await tick();timers.get(300)();await tick();
   assert.deepEqual(r.files().sort(),[part2,work1,paper1,directory,start1].sort());
   pending.get(part2)();await tick();
   assert(r.root.innerHTML.includes('id="bcsc-s01-ch002-u03"'));
   await loading;
   assert.equal(r.scrolled.at(-1).sel,unitHash.replace('textbook-',''));
   assert.equal(r.progress.size,0);
   const book=JSON.parse(raw(book1)),q=book.questions[0],second=book.questions[1];
   await r.action('mode','questions');
   assert.equal(r.window.location.hash,'#textbook-'+q.id);
   assert(r.root.innerHTML.includes(q.stem)&&!r.root.innerHTML.includes('tb-rationales'));
   await r.action('answer',q.id+'|'+q.correctIndex);await r.action('reveal',q.id);
   assert(r.root.innerHTML.includes('答對了')&&r.root.innerHTML.includes('tb-rationales'));
   const shown=r.root.innerHTML;
   const file={group:start1,paper:paper1,workbook:work1,catalog:directory}[order];
   pending.get(file)();await tick();
   assert.equal(r.root.innerHTML,shown);
   if(order==='catalog'){pending.get(start1)();await tick();}
   await r.action('question',second.id);
   assert.equal(r.window.location.hash,'#textbook-'+second.id);
   assert(r.root.innerHTML.includes(second.stem)&&!r.root.innerHTML.includes('tb-rationales'));
   for(const finish of pending.values())finish();
   await tick();
   assert.equal(r.window.location.hash,'#textbook-'+second.id);
   await r.action('question',q.id);
   assert.equal(r.root.innerHTML,shown,'late packages preserve the original explanation');
   assert.deepEqual(commits,[['book',q.id,true]]);
   assert.equal(r.files().filter(f=>f===start1).length,1);
  }
 });
 await test('a malformed or old starter cannot supply a directory or score a different question',async()=>{
  for(const fault of ['absent','version','book','question','key','rationale','pages','title']){
   const packet=JSON.parse(raw(part2)),d=packet.starter;
   if(fault==='absent')delete packet.starter;
   if(fault==='version')d.version='old';
   if(fault==='book')d.book.bookId='bcsc-s02';
   if(fault==='question')d.questions[0].id=d.book.sourceQuestions[1].sourceQuestionKey;
   if(fault==='key')d.questions[0].correctIndex=(d.questions[0].correctIndex+1)%4;
   if(fault==='rationale')delete d.questions[0].options[0].rationale;
   if(fault==='pages')d.pages={};
   if(fault==='title')d.book.chapters[1].title='stale';
   const r=workbookReader(unitHash,file=>file===part2?response(packet):{ok:false});
   await r.mount();
   assert(r.root.innerHTML.includes('data-tb-action="reload"'),fault);
   assert(!r.root.innerHTML.includes('tb-rationales'));
   assert.equal(r.progress.size,0);
  }
 });
 await test('all volumes can grade the first full chapter question when every quiz and catalog stream fails',async()=>{
  for(const m of manifest.books){
   const id=m.bookId,cid=m.chapters[0].id,q=JSON.parse(raw(m.file)).questions[0];
   const r=workbookReader('#textbook-'+cid,file=>file.startsWith('assets/textbook/')?undefined:{ok:false});
   await r.mount();assert(r.root.innerHTML.includes('tb-reading'),id);
   await r.action('mode','questions');
   assert.equal(r.window.location.hash,'#textbook-'+q.id);
   assert(!r.root.innerHTML.includes('tb-rationales'));
   await r.action('answer',q.id+'|'+q.correctIndex);
   await r.action('reveal',q.id);
   assert.equal(r.progress.size,1);
   assert(r.root.innerHTML.includes('答對了')&&r.root.innerHTML.includes('tb-rationales'),id);
   assert.equal(r.files().filter(f=>f==='assets/textbook-quiz/'+id+'.json').length,1);
   assert(!r.files().includes(m.file));
  }
 });
 await test('a chapter starter keeps the selected filter and the same volume hash while full papers are pending',async()=>{
  const book=JSON.parse(raw(book1)),[q,next]=book.questions,tick=()=>new Promise(setImmediate);
  const pending=new Map(),url='#textbook-'+next.id+'-review',clock={performance:{now:()=>8500},
    setTimeout(fn,ms){if(ms===0)setImmediate(fn);return fn;},clearTimeout(){}};
  const r=workbookReader(unitHash,file=>{
   if([paper1,work1,start1,directory].includes(file))return new Promise(done=>pending.set(file,()=>done(response(JSON.parse(raw(file))))));
  },{clock});
  await r.mount();await r.action('mode','questions');
  await r.action('answer',q.id+'|'+q.correctIndex);await r.action('reveal',q.id);
  await r.filter('review');assert.equal(r.window.location.hash,url);
  pending.get(start1)();await tick();
  assert(r.root.innerHTML.includes(next.stem)&&!r.root.innerHTML.includes('tb-rationales'));
  const same=r.mount();await tick();
  assert(r.root.innerHTML.includes(next.stem));
  await same;assert.equal(r.window.location.hash,url);
  assert.equal(r.files().filter(f=>f===start1).length,1);
  const shown=r.root.innerHTML;
  for(const finish of pending.values())finish();
  await tick();assert.equal(r.root.innerHTML,shown);assert.equal(r.window.location.hash,url);
  await r.filter('all');assert.equal(r.window.location.hash,'#textbook-'+q.id);
  assert(r.root.innerHTML.includes('答對了'));
  const direct=workbookReader(url);await direct.mount();
  assert.equal(direct.window.location.hash,url);assert(direct.root.innerHTML.includes(next.stem));
  assert.deepEqual(direct.files(),[work1]);
 });
 await test('healthy workbook, navigation away and an early catalog do not create duplicate groups or stale renders',async()=>{
  const q=JSON.parse(raw(book1)).questions[0],tick=()=>new Promise(setImmediate);
  for(const stage of ['healthy','away','catalog','late']){
   const pending=new Map(),timers=new Map();
   const clock={performance:{now:()=>5000},setTimeout(fn,ms){timers.set(ms,fn);return fn;},clearTimeout(){}};
   const r=workbookReader(unitHash,file=>new Promise(done=>pending.set(file,()=>done(response(JSON.parse(raw(file)))))),{clock});
   const opening=r.mount();await tick();
   assert(timers.has(850),'a healthy page keeps the normal grace period');
   if(stage==='healthy'){
    pending.get(work1)();pending.get(part2)();await opening;
    assert.deepEqual(r.files(),[part2,work1]);continue;
   }
   if(stage==='away')r.window.location.hash='#tab-today';
   timers.get(0)();await tick();timers.get(850)();await tick();
   if(stage==='away'){
    assert(!r.files().includes(start1));assert(!r.files().includes(directory));
   }else if(stage==='late'){
    r.window.location.hash='#tab-today';r.root.isConnected=false;
   }else{
    pending.get(directory)();await tick();pending.get(part2)();await opening;
    await r.action('mode','questions');assert(r.root.innerHTML.includes(q.stem));
    assert.equal(r.files().filter(f=>f===start1).length,1);continue;
   }
   const shown=r.root.innerHTML;
   for(const finish of pending.values())finish();
   await opening;await tick();
   assert.equal(r.root.innerHTML,shown);assert.equal(r.window.location.hash,'#tab-today');
   assert.equal(r.progress.size,0);
  }
 });
 await test('file launches keep the full offline book and first answer without warm scripts or HTTP versions',async()=>{
  const r=workbookReader(unitHash,null,{local:true}),q=JSON.parse(raw(book1)).questions[0];
  assert.equal(r.window.OphReaderIntegrity,undefined);
  assert.equal(r.window.OphReaderMirror,undefined);
  assert.equal(r.window.OphTextbookWarm,undefined);
  assert.deepEqual(r.links,[]);
  await r.mount();
  assert.equal(r.scrolled.at(-1).sel,'#bcsc-s01-ch002-u03');
  await r.action('mode','questions');
  assert(r.root.innerHTML.includes(q.stem)&&!r.root.innerHTML.includes('tb-rationales'));
  await r.action('answer',q.id+'|'+q.correctIndex);await r.action('reveal',q.id);
  assert.equal(r.progress.size,1);
  assert(r.root.innerHTML.includes('答對了')&&r.root.innerHTML.includes('tb-rationales'));
  assert.deepEqual(r.files(),[directory,book1]);
  assert(r.requests.every(x=>x.query===''));
 });
 await test('the chapter starter never substitutes question one for a failed member of the same group',async()=>{
  const book=JSON.parse(raw(book1)),first=book.questions[0];
  for(const q of book.questions.slice(1,8)){
   let online=false;
   const r=workbookReader(unitHash,file=>{
    if(file===part2||online&&file===start1)return;
    return {ok:false,status:503};
   });
   await r.mount();await r.action('mode','questions');
   await r.action('answer',first.id+'|'+first.correctIndex);await r.action('reveal',first.id);
   assert(r.root.innerHTML.includes('tb-rationales'));
   if(q===book.questions[1])await r.filter('review');else await r.action('question',q.id);
   const url='#textbook-'+q.id+(q===book.questions[1]?'-review':'');
   assert.equal(r.window.location.hash,url);
   assert(r.root.innerHTML.includes('data-tb-action="retry-book"'),q.id);
   assert.equal(r.files().filter(f=>f===start1).length,1);
   assert.equal(r.files().filter(f=>f===quiz1).length,1);
   assert.equal(r.files().filter(f=>f===book1).length,1);
   assert.equal(r.progress.size,1);
   online=true;await r.action('retry-book');
   assert.equal(r.window.location.hash,url);
   assert(r.root.innerHTML.includes(q.stem)&&!r.root.innerHTML.includes('tb-rationales'));
   const requests=r.requests.filter(x=>x.file===start1);
   assert.equal(requests.length,2);assert.equal(requests[1].options.cache,'reload');
   await r.action('answer',q.id+'|'+q.correctIndex);await r.action('reveal',q.id);
   assert(r.root.innerHTML.includes('tb-rationales'));
   assert.equal(r.progress.size,2);
  }
 });
 await test('a late workbook can still restore the requested member after both group routes fail',async()=>{
  const [first,next]=JSON.parse(raw(book1)).questions;
  let release;
  const clock={performance:{now:()=>9200},setTimeout(fn){return setImmediate(fn);},clearTimeout:clearImmediate};
  const r=workbookReader(unitHash,file=>{
   if(file===part2)return;
   if(file===work1)return new Promise(done=>{release=()=>done(response(JSON.parse(raw(work1))));});
   return {ok:false,status:503};
  },{clock});
  await r.mount();await r.action('mode','questions');
  assert(r.root.innerHTML.includes(first.stem));
  await r.action('question',next.id);
  assert.equal(r.window.location.hash,'#textbook-'+next.id);
  assert(r.files().includes(start1)&&r.files().includes(quiz1)&&r.files().includes(book1));
  release();await new Promise(setImmediate);
  assert(r.root.innerHTML.includes(next.stem)&&!r.root.innerHTML.includes('tb-rationales'));
  assert.equal(r.window.location.hash,'#textbook-'+next.id);
  assert.equal(r.progress.size,0);
 });
 await test('only a visible chapter using its bundled directory brings the next groups ahead of attachments',async()=>{
  const ahead=[group9,group17,start1.replace('.json','-q025.json')],tick=()=>new Promise(setImmediate);
  for(const mode of ['starter','save','hidden','paper','workbook','catalog','home']){
   const document={currentScript:{src:'https://example.test/scripts/textbook-depth.js'},
    visibilityState:mode==='hidden'?'hidden':'visible',getElementById(){return null;}};
   let finish;
   const r=workbookReader(mode==='home'?'':unitHash,file=>{
    if(file===part2&&mode==='catalog')return new Promise(done=>{finish=()=>done(response(JSON.parse(raw(file))));});
    if(file===work1&&mode!=='workbook'||file===paper1&&mode!=='paper'||file===directory&&mode!=='catalog')return {ok:false};
    if(file.startsWith('assets/textbook-quiz/'))return new Promise(()=>{});
   },{clock:{document}});
   r.window.navigator={connection:{saveData:mode==='save'}};
   if(mode==='home'){assert.deepEqual(r.files(),[]);continue;}
   const opened=r.mount();await tick();finish?.();await opened;
   assert(r.root.innerHTML.includes('tb-reading'));
   const low=r.requests.filter(x=>x.options?.priority==='low').map(x=>x.file);
   assert.deepEqual(low,mode==='starter'?ahead:[],mode);
   if(mode==='starter'){
    await r.action('mode','questions');
    const q=JSON.parse(raw(book1)).questions[0];
    assert(r.root.innerHTML.includes(q.stem));
    assert.deepEqual(r.files().filter(f=>f.startsWith('assets/textbook-quiz/')),[start1,...ahead]);
   }
  }
 });
 await test('all 540 answers show the full explanation, every rationale and original pages without another request',async()=>{
  let count=0;
  const escape=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  for(const m of manifest.books){
   const id=m.bookId,file=workPath(id),d=JSON.parse(raw(file)),book=JSON.parse(raw(m.file));
   assert.deepEqual(d.book,m);assert.deepEqual(d.questions,book.questions);
   assert.deepEqual(d.pages,JSON.parse(raw(paperPath(id))).pages);
   assert.deepEqual(d.clinicalUpdates,book.clinicalUpdates?.filter(x=>x.questionIds?.length)||[]);
   const r=workbookReader('#textbook-'+book.questions[0].id);
   await r.mount();
   assert.equal(r.requests[0].query,'?v='+d.version);
   for(const q of book.questions){
    await r.action('question',q.id);
    assert(!r.root.innerHTML.includes('class="tb-feedback"'));
    await r.action('answer',q.id+'|'+q.correctIndex);
    assert(!r.root.innerHTML.includes('tb-rationales'));
    await r.action('reveal',q.id);
    const html=r.root.innerHTML;
    assert(html.includes('class="tb-feedback"')&&html.includes('tb-rationales')&&html.includes(escape(q.explanation)),q.id);
    for(const o of q.options){
     assert(html.includes(escape(o.rationale)),q.id);
     if(o.whenTrue)assert(html.includes(escape(o.whenTrue)),q.id);
    }
    for(const ref of q.sourceRefs)assert(html.includes('PDF p. '+ref.pdfPages.join('、')),q.id);
    count++;
   }
   assert.deepEqual(r.files(),[file]);assert.equal(r.progress.size,book.questions.length);
  }
  assert.equal(count,540);
 });
 await test('a missing, timed out or invalid workbook leaves the original paper and groups available',async()=>{
  const q=JSON.parse(raw(book1)).questions[16];
  for(const fault of ['missing','timeout','version','key','rationale']){
   const r=workbookReader('#textbook-'+q.id+'-review',file=>{
    if(file!==work1)return;
    if(fault==='missing')return {ok:false};
    if(fault==='timeout')throw Object.assign(Error('stall'),{name:'TimeoutError'});
    const d=JSON.parse(raw(work1));
    if(fault==='version')d.version='old';
    if(fault==='key')d.questions[0].correctIndex=12;
    if(fault==='rationale')delete d.questions[0].options[0].rationale;
    return response(d);
   });
   const expected=fault==='timeout'?[work1,work1,paper1]:[work1,paper1];
   await r.mount();assert.deepEqual(r.files(),expected);
   if(fault==='timeout'){
    assert.equal(r.requests[1].options.cache,'reload');
    assert.equal(r.requests[1].query,r.requests[0].query+'&retry=1');
   }
   await r.action('answer',q.id+'|'+q.correctIndex);await r.action('reveal',q.id);
   assert.deepEqual(r.files(),[...expected,group17]);
   assert(r.root.innerHTML.includes('tb-rationales')&&r.root.innerHTML.includes('答對了'));
   assert.equal(r.window.location.hash,'#textbook-'+q.id+'-review');
  }
 });
 await test('a slow workbook does not block navigation, and can win after its group fails or stalls',async()=>{
  const q=JSON.parse(raw(book1)).questions[16],next=JSON.parse(raw(book1)).questions[24];
  for(const phase of ['404','timeout','never','left','group wins']){
   let release,unlock;
   const clock={performance:{now:()=>1200},setTimeout(fn,ms){if(ms===0)unlock=fn;return fn;},clearTimeout(){}};
   const r=workbookReader('#textbook-'+q.id,file=>{
    if(file===work1)return new Promise(resolve=>{release=()=>resolve(response(JSON.parse(raw(work1))));});
    if(file===group17){
     if(phase==='group wins')return;
     if(phase==='never')return new Promise(()=>{});
     if(phase==='timeout')throw Object.assign(Error('stall'),{name:'TimeoutError'});
     return {ok:false};
    }
   },{clock});
   const opened=r.mount();await new Promise(setImmediate);
   assert.equal(typeof unlock,'function');unlock();await opened;
   assert.deepEqual(r.files(),[work1,paper1]);
   await r.action('question',next.id);await r.action('question',q.id);
   await r.action('answer',q.id+'|'+q.correctIndex);await r.action('reveal',q.id);
   assert(r.root.innerHTML.includes('答對了'));
   assert.equal(r.root.innerHTML.includes('tb-rationales'),phase==='group wins');
   if(phase==='left')await r.action('question',next.id);
   release();await new Promise(setImmediate);
   assert.equal(r.root.innerHTML.includes('tb-rationales'),phase!=='left');
   assert.equal(r.window.location.hash,'#textbook-'+(phase==='left'?next:q).id);
   assert.equal(r.progress.size,1);
   assert.deepEqual(r.files(),[work1,paper1,group17]);
  }
 });
 await test('the playable volume replaces the directory and group on chapter links, with every question and PDF page in source order',async()=>{
  let count=0,images=0;
  const gzip=f=>require('node:zlib').gzipSync(raw(f),{level:6}).length;
  for(const m of manifest.books){
   const id=m.bookId,file=paperPath(id),book=JSON.parse(raw(m.file)),sheet=JSON.parse(raw(file));
   const first='assets/textbook-quiz/'+id+'.json',cid=m.chapters[0].id;
   assert(gzip(file)<=gzip(first)+gzip(directory),'opening transfer budget for '+id);
   assert.equal(sheet.version,paperVersion(id));
   assert.deepEqual(sheet.book,m);
   assert.deepEqual(sheet.pages,JSON.parse(raw(first)).pages);
   assert.deepEqual(sheet.clinicalUpdates,book.clinicalUpdates?.filter(x=>x.questionIds?.length)||[]);
   assert.equal(sheet.questions.length,book.questions.length);
   const r=paperReader('#textbook-'+cid);
   await r.mount();await r.action('mode','questions');
   for(const [i,q] of book.questions.entries()){
    const front=sheet.questions[i];
    for(const key of ['id','stem','correctIndex','readiness','sourceRefs','imageStatus','requiresImage','unitIds','chapterIds'])
     assert.deepEqual(front[key],q[key],key+' '+q.id);
    assert.deepEqual(front.options,q.options.map(o=>o.text));
    assert(!('explanation' in front));assert.equal(front.readiness,'ready');
    if(i)await r.action('question',q.id);
    assert.equal(r.window.location.hash,'#textbook-'+q.id);
    const html=r.root.innerHTML;
    for(let n=0;n<4;n++)assert(html.includes('data-value="'+q.id+'|'+n+'"'),q.id);
    if(q.requiresImage||sheet.pages[q.id].length){assert(html.includes('tb-figure-panel'));images++;}
    assert(!html.includes('tb-rationales')&&!html.includes('class="tb-feedback"')&&!html.includes('class="tb-grade"'));
    count++;
   }
   assert.deepEqual(r.files().sort(),['assets/textbook/'+cid+'.json',file].sort());
   assert.equal(r.requests.find(x=>x.file===file).query,'?v='+sheet.version);
   assert.equal(r.progress.size,0);
   await r.action('library');assert.equal((r.root.innerHTML.match(/class="tb-book"/g)||[]).length,13);
  }
  assert.equal(count,540);assert(images>0);
 });
 await test('a library entry, direct and review links all navigate without fetching explanations before confirmation',async()=>{
  const book=JSON.parse(raw(book1)),q=book.questions[16];
  for(const hash of ['#textbook','#textbook-'+q.id,'#textbook-'+q.id+'-review','#textbook-bcsc-s01-review']){
   const r=paperReader(hash);await r.mount();
   if(hash==='#textbook'){
    assert.deepEqual(r.files(),[directory]);await r.action('book',book.bookId);
    await r.action('mode','questions');
   }
   for(const i of [0,8,16,24,32]){
    await r.action('question',book.questions[i].id);
    assert.equal(r.window.location.hash,'#textbook-'+book.questions[i].id+(hash.endsWith('review')?'-review':''));
   }
   assert.equal(r.files().filter(f=>f===paper1).length,1);
   if(hash!=='#textbook')assert.deepEqual(r.files(),[paper1]);
   assert(!r.files().some(f=>f.includes('textbook-quiz/')));
   assert.equal(r.progress.size,0);
  }
  const local=paperReader(unitHash,null,true);await local.mount();await local.action('mode','questions');
  assert.deepEqual(local.files(),[directory,book1]);assert(local.root.innerHTML.includes(book.questions[0].stem));
 });
 await test('the score and SRS commit are immediate and slow explanations cannot overwrite navigation, drafts or retries',async()=>{
  const book=JSON.parse(raw(book1)),q=book.questions[16],next=book.questions[24],url='#textbook-'+q.id+'-review';
  for(const step of ['shown','next','retry','leave','timeout']){
   let finish;
   const r=paperReader(url,file=>file===group17&&!finish?new Promise((resolve,reject)=>{
    finish=()=>step==='timeout'?reject(Object.assign(Error('stalled'),{name:'TimeoutError'})):resolve(response(JSON.parse(raw(file))));
   }):null);
   const credits=[];
   r.window.OphStudy={leave(){},context(){},commit(...args){credits.push(args);},ratingHtml(){return '';}};
   await r.mount();await r.action('answer',q.id+'|'+q.correctIndex);
   assert.deepEqual(r.files(),[paper1]);assert(!r.root.innerHTML.includes('答對了'));
   await r.action('reveal',q.id);await r.action('reveal',q.id);
   assert.deepEqual(credits,[['book',q.id,true]]);
   assert(r.root.innerHTML.includes('答對了')&&r.root.innerHTML.includes('class="tb-grade"'));
   assert.equal(r.window.location.hash,url);assert.deepEqual(r.files(),[paper1,group17]);
   if(step==='next'){await r.action('question',next.id);await r.action('answer',next.id+'|2');}
   if(step==='retry')await r.action('retry',q.id);
   if(step==='leave')await r.action('mode','read');
   const html=r.root.innerHTML,records=JSON.stringify([...r.progress]);
   finish();await new Promise(setImmediate);
   if(step==='timeout'){
    assert(r.root.innerHTML.includes('data-tb-action="retry-explanation"'));
    await r.action('retry-explanation',q.id);
    assert.equal(r.requests.at(-1).options.cache,'reload');
   }
   if(step==='shown'||step==='timeout'){
    assert(r.root.innerHTML.includes('class="tb-feedback"')&&r.root.innerHTML.includes('tb-rationales'));
    assert.equal(r.window.location.hash,url);
   }else assert.equal(r.root.innerHTML,html);
   assert.equal(JSON.stringify([...r.progress]),records);assert.deepEqual(credits,[['book',q.id,true]]);
  }
 });
 await test('a stale or malformed paper cannot override keys or turn a partial question into a scored or revealed item',async()=>{
  const q=JSON.parse(raw(book1)).questions[16];
  for(const mutate of [d=>d.version='old',d=>d.book.bookId='bcsc-s02',d=>d.questions.pop(),
   d=>d.questions[16].correctIndex=(q.correctIndex+1)%4,d=>delete d.questions[16].readiness,
   d=>d.questions[16].options.pop(),d=>d.clinicalUpdates=[null],d=>delete d.pages[q.id]]){
   const bad=JSON.parse(raw(paper1));mutate(bad);
   const r=paperReader('#textbook-'+q.id,f=>f===paper1?response(bad):null);
   await r.mount();assert(r.root.innerHTML.includes(q.stem)&&!r.root.innerHTML.includes('tb-rationales'));
   assert(r.files().includes(group17)&&r.files().includes(directory));
   assert.equal(r.progress.size,0);
  }
 });
 await test('a late paper can still open a chapter or question if the directory fails or a group is waiting',async()=>{
  const q=JSON.parse(raw(book1)).questions[16],tick=()=>new Promise(setImmediate);
  for(const scenario of ['chapter','directory stalled','directory failed','group','compact','group first']){
   const pending=new Map(),timers=[];
   const hash=scenario==='chapter'?unitHash:'#textbook-'+q.id+'-review';
   const r=paperReader(hash,f=>{
    if([paper1,directory,group17,quiz1].includes(f))return new Promise((resolve,reject)=>{
     pending.set(f,fail=>fail?reject(Object.assign(Error('stalled'),{name:'TimeoutError'})):resolve(response(JSON.parse(raw(f)))));
    });
   },false,{setTimeout(fn,ms){assert.equal(ms,850);timers.push(fn);return fn;},clearTimeout(){}});
   const opening=r.mount();await tick();
   assert(!r.files().includes(directory));
   timers.shift()();await tick();assert(pending.has(directory));
   if(scenario==='directory failed'){pending.get(directory)(true);await tick();}
   if(['group','compact','group first'].includes(scenario)){
    pending.get(directory)();await tick();assert(pending.has(group17));
    if(scenario==='compact'){timers.shift()();await tick();assert(pending.has(quiz1));}
   }
   if(scenario==='group first')pending.get(group17)();
   else pending.get(paper1)();
   await tick();
   assert.equal(r.window.location.hash,hash);
   assert(r.root.innerHTML.includes(scenario==='chapter'?'id="bcsc-s01-ch002-u03"':'data-value="'+q.id+'|0"'),scenario);
   const shown=r.root.innerHTML;
   for(const finish of pending.values())finish(true);
   await opening;await tick();
   assert.equal(r.root.innerHTML,shown);
   assert(!r.files().includes(book1));assert.equal(r.progress.size,0);
  }
 });
 await test('partial directory handoffs hide stale controls and ignore a refresh from a previous volume',async()=>{
  const q=JSON.parse(raw(book1)).questions[16],other=JSON.parse(raw(manifest.books[1].file)).questions[1];
  const file=paperPath('bcsc-s02'),holds=new Map();
  const r=paperReader('#textbook-'+q.id,f=>{
   if([file,directory].includes(f))return new Promise(done=>holds.set(f,()=>done(response(JSON.parse(raw(f))))));
  });
  await r.mount();assert(r.root.innerHTML.includes(q.stem));
  const hash='#textbook-'+other.id;r.window.location.hash=hash;
  const loading=r.mount();await new Promise(setImmediate);
  r.api.refresh();assert.equal(r.window.location.hash,hash);
  assert(!r.root.innerHTML.includes('data-tb-filter'));assert(!r.root.innerHTML.includes(q.stem));
  holds.get(file)();await loading;
  assert.equal(r.window.location.hash,hash);assert(r.root.innerHTML.includes('data-value="'+other.id+'|0"'));
  await r.action('library');r.api.refresh();assert.equal(r.window.location.hash,'#textbook');
  assert(!r.root.innerHTML.includes('data-tb-filter'));assert(!r.root.innerHTML.includes('data-tb-action="book"'));
  holds.get(directory)();await new Promise(setImmediate);
  assert.equal((r.root.innerHTML.match(/class="tb-book"/g)||[]).length,13);
 });
 await test('manual recovery retries a failed paper and missing explanation files still fall back to the original book',async()=>{
  const q=JSON.parse(raw(book1)).questions[16],hash='#textbook-'+q.id+'-review';
  for(const fail of ['directory','group','reason']){
   const denied=new Set(fail==='directory'?[paper1,directory]:fail==='group'?[paper1,group17,quiz1,book1]:[group17,quiz1]);
   const r=paperReader(hash,f=>denied.has(f)?{ok:false,status:404}:null);
   await r.mount();
   if(fail!=='reason'){
    denied.delete(paper1);
    const retry=fail==='directory'?'reload':'retry-book';
    assert(r.root.innerHTML.includes('data-tb-action="'+retry+'"'));
    await r.action(retry);
    assert.equal(r.files().filter(f=>f===paper1).length,2);
    assert.equal(r.requests.filter(x=>x.file===paper1).at(-1).options.cache,'reload');
   }
   assert.equal(r.window.location.hash,hash);
   assert(r.root.innerHTML.includes('data-value="'+q.id+'|0"'));
   if(fail==='reason'){
    await r.action('answer',q.id+'|'+q.correctIndex);await r.action('reveal',q.id);
    assert.deepEqual(r.files(),[paper1,group17,quiz1,book1]);
    assert(r.root.innerHTML.includes('tb-rationales')&&r.root.innerHTML.includes('class="tb-feedback"'));
    assert(!r.root.innerHTML.includes('retry-explanation'));
   }
  }
 });
 await test('the original book can supply explanations for every volume after a group and its compact fallback are missing',async()=>{
  for(const m of manifest.books){
   const id=m.bookId,book=JSON.parse(raw(m.file)),q=book.questions[16],hash='#textbook-'+q.id+'-review';
   const group='assets/textbook-quiz/'+id+'-q017.json',compact='content/quiz/'+id+'.json';
   const r=paperReader(hash,f=>[group,compact].includes(f)?{ok:false,status:404}:null);
   await r.mount();await r.action('answer',q.id+'|'+q.correctIndex);await r.action('reveal',q.id);
   assert.deepEqual(r.files(),[paperPath(id),group,compact,m.file]);
   assert.equal(r.window.location.hash,hash);
   assert(r.root.innerHTML.includes('tb-rationales')&&r.root.innerHTML.includes('class="tb-feedback"'),id);
   assert(!r.root.innerHTML.includes('retry-explanation'));
   assert.equal(r.progress.size,1);
  }
 });
 await test('all practice starts match their source, including original figure order, first graded answer and clinical updates',async()=>{
  let count=0;
  const expected=[];
  for(const item of manifest.books){
   const book=JSON.parse(raw(item.file)),bid=book.bookId;
   const starter='assets/textbook-quiz/'+bid+'.json',quiz='content/quiz/'+bid+'.json';
   const units=new Map(book.chapters.flatMap(ch=>ch.units.map(u=>[u.id,u])));
   const group=offset=>offset?starter.replace('.json','-q'+String(offset+1).padStart(3,'0')+'.json'):starter;
   const pages=Object.fromEntries(book.questions.map(q=>[q.id,[...new Set(q.unitIds.flatMap(uid=>units.get(uid).imageClues.map(c=>c.pdfPage)))]]));
   const tag=version(item.file)+'-g8',groups=[];
   for(let offset=0;offset<book.questions.length;offset+=8){
    const questions=book.questions.slice(offset,offset+8);
    const clinicalUpdates=(book.clinicalUpdates||[]).filter(x=>questions.some(q=>x.questionIds?.includes(q.id)));
    groups.push(group(offset));expected.push(path.basename(group(offset)));
    assert.deepEqual(JSON.parse(raw(group(offset))),{version:tag,offset,questions,clinicalUpdates,pages});
   }
   const hash='#textbook-'+book.chapters[1].id;
   let complete;
   const fast=practiceReader(hash,file=>file===group(8)?new Promise(resolve=>{complete=resolve;}):null);
   const full=moduleBoot(new Map(),hash,book);
   await Promise.all([fast.mount(),full.mount()]);
   assert.deepEqual(fast.files().sort(),[directory,starter,group(8),group(16),'assets/textbook/'+book.chapters[1].id+'.json'].sort());
   assert.equal(fast.requests.find(r=>r.file===starter).query,'?v='+tag);
   assert.equal(fast.requests.find(r=>r.file===group(8)).query,'?v='+tag);
   assert.equal(fast.requests.find(r=>r.file===group(8)).options.priority,'low');
   assert.equal(fast.requests.at(-1).file,group(16));
   assert.equal(fast.requests.at(-1).query,'?v='+tag);
   assert.equal(fast.requests.at(-1).options.priority,'low');
   const both=async(kind,value)=>Promise.all([fast.action(kind,value),full.action(kind,value)]);
   await both('mode','questions');
   assert.equal(fast.requests.at(-1).file,group(24));
   assert.equal(fast.requests.at(-1).query,'?v='+tag);
   assert.equal(fast.requests.at(-1).options.priority,'high');
   for(const [i,q] of book.questions.slice(0,8).entries()){
    if(i)await both('question',q.id);
    assert.equal(fast.window.location.hash,'#textbook-'+q.id);
    assert(fast.root.innerHTML.includes('data-tb-action="answer"'),q.id);
    assert.equal(fast.root.innerHTML,full.root.innerHTML,q.id);
    await both('answer',q.id+'|'+q.correctIndex);await both('reveal',q.id);
    assert.equal(fast.progress.get('question:'+q.id).revealed,true);
    assert.equal(fast.root.innerHTML,full.root.innerHTML,q.id);
   }
   const shown=fast.root.innerHTML;complete(response(JSON.parse(raw(group(8)))));await new Promise(setImmediate);
   assert(!fast.files().includes(group(32)),'no speculative chain without navigation');
   assert.equal(fast.root.innerHTML,shown,'late data must not redraw the answer');
   for(const q of book.questions){
    await both('question',q.id);
    assert.equal(fast.root.innerHTML,full.root.innerHTML,q.id);
    count++;
   }
   await both('mode','read');
   assert.equal(fast.root.innerHTML,full.root.innerHTML,bid);
   await both('mode','questions');
   assert.equal(fast.window.location.hash,'#textbook-'+book.questions.at(-1).id);
   assert.equal(fast.root.innerHTML,full.root.innerHTML,bid);
   assert.deepEqual(fast.files().filter(f=>f.startsWith('assets/textbook-quiz/')),groups);
   assert(!fast.files().includes(quiz));
   assert(!fast.files().includes(item.file),bid);
  }
  assert.equal(count,540);
  assert.deepEqual(fs.readdirSync(path.join(__dirname,'../assets/textbook-quiz')).filter(f=>f.endsWith('.json')).sort(),expected.sort());
 });
 await test('a compact question deep link, review filter and chapter return preserve the requested item and answer history',async()=>{
  const book=JSON.parse(raw(book1)),[first,second]=book.questions;
  let directoryReady;
  const r=practiceReader('#textbook-'+second.id,file=>file===directory?new Promise(resolve=>{directoryReady=resolve;}):null);
  const mounted=r.mount();await new Promise(setImmediate);
  assert.equal(r.requests.find(x=>x.file===start1).options.priority,'high');
  directoryReady(response(manifest));await mounted;
  assert(r.root.innerHTML.includes(second.stem));
  assert.deepEqual(r.files().sort(),[directory,start1,group9,start1.replace('.json','-q017.json'),start1.replace('.json','-q025.json')].sort());
  await r.action('mode','read');
  assert(r.root.innerHTML.includes('id="bcsc-s01-ch001-u01"'));
  await r.action('mode','questions');assert(r.root.innerHTML.includes(second.stem));
  await r.action('question',first.id);
  await r.action('answer',first.id+'|'+first.correctIndex);await r.action('reveal',first.id);
  await r.filter('review');assert(r.root.innerHTML.includes(second.stem));
  assert.equal(r.window.location.hash,'#textbook-'+second.id+'-review');
  await r.action('chapter',book.chapters[1].id);await r.action('mode','questions');
  assert.equal(r.window.location.hash,'#textbook-'+second.id+'-review');
  assert(r.root.innerHTML.includes(second.stem));
  assert.equal(r.progress.size,1);
  assert(!r.files().includes(book1));
  await r.action('mode','coverage');
  assert(r.root.innerHTML.includes('tb-coverage'));
  assert.equal(r.files().filter(file=>file===book1).length,1);
  const offline=practiceReader(unitHash,null,true);await offline.mount();await offline.action('mode','questions');
  assert(offline.root.innerHTML.includes(first.stem));assert.deepEqual(offline.files(),[directory,book1]);
 });
 await test('next or review can wait for the same pending group; returning to reading cancels the pending view, not the answer',async()=>{
  const book=JSON.parse(raw(book1)),[first]=book.questions,ninth=book.questions[8];
  for(const leave of [true,false]){
   let resolveQuiz;
   const r=practiceReader(unitHash,f=>f===group9?new Promise(resolve=>{resolveQuiz=resolve;}):null);
   await r.mount();await r.action('mode','questions');
   for(const q of book.questions.slice(0,8)){
    await r.action('question',q.id);
    await r.action('answer',q.id+'|'+q.correctIndex);await r.action('reveal',q.id);
   }
   if(leave)await r.action('question',ninth.id);else await r.filter('review');
   assert(r.root.innerHTML.includes('回到已開啟的章節'));
   assert.equal(r.window.location.hash,'#textbook-'+ninth.id+(leave?'':'-review'));
   if(leave)await r.action('chapter','bcsc-s01-ch002');
   const shown=r.root.innerHTML;
   resolveQuiz(response(JSON.parse(raw(group9))));await new Promise(setImmediate);
   if(leave){assert.equal(r.root.innerHTML,shown);await r.action('mode','questions');}
   assert(r.root.innerHTML.includes(ninth.stem));
   assert.equal(r.progress.get('question:'+first.id).revealed,true);
   assert.equal(r.files().filter(file=>file===group9).length,1);
   assert(!r.files().includes(book1));
  }
 });
 await test('missing, stale or delayed first files cannot block reading or grading; stalled compact requests retry the selected question',async()=>{
  const questions=JSON.parse(raw(quiz1)).questions,first=questions[0],ninth=questions[8],good=JSON.parse(raw(start1));
  for(const bad of [{ok:false,status:404},response({...good,version:'expired'}),response({...good,pages:{}}),new Promise(()=>{})]){
   let rescue;
   const r=practiceReader(unitHash,f=>f===start1?bad:null,false,{
    setTimeout(fn,ms){assert.equal(ms,850);rescue=fn;return fn;},clearTimeout(fn){if(rescue===fn)rescue=null;}
   });
   await r.mount();assert(r.root.innerHTML.includes('id="bcsc-s01-ch002-u03"'));
   await r.action('mode','questions');
   if(bad instanceof Promise){
    assert(!r.files().includes(quiz1));rescue();await new Promise(setImmediate);
   }
   assert.equal(r.requests.find(req=>req.file===quiz1).query,'?v='+version(quiz1));
   assert(r.root.innerHTML.includes(first.stem));
   await r.action('answer',first.id+'|'+first.correctIndex);await r.action('reveal',first.id);
   assert(r.root.innerHTML.includes('答對了'));
   assert.equal(r.progress.size,1);
  }
  let failed=false;
  const retry=practiceReader(unitHash,f=>{
   if(f===group9&&!failed){failed=true;return Promise.reject(Object.assign(Error('stalled'),{name:'TimeoutError'}));}
  });
  await retry.mount();await retry.action('mode','questions');
  assert(retry.root.innerHTML.includes(first.stem));
  await retry.action('question',ninth.id);assert(retry.root.innerHTML.includes('data-tb-action="retry-book"'));
  await retry.action('retry-book');
  assert.equal(retry.window.location.hash,'#textbook-'+ninth.id);
  assert(retry.root.innerHTML.includes(ninth.stem));assert.equal(retry.requests.filter(x=>x.file===group9).at(-1).options.cache,'reload');
  assert(!retry.files().includes(book1));
  const fallback=practiceReader('#textbook-'+ninth.id,f=>f===group9?{ok:false,status:404}:f===quiz1?response({...JSON.parse(raw(quiz1)),bookId:'bcsc-s02'}):null);
  await fallback.mount();assert(fallback.root.innerHTML.includes(ninth.stem));
  assert.equal(fallback.files().filter(f=>f===book1).length,1);
 });
 await test('damaged question files never turn graded answers into revealed drafts or break clinical update rendering',async()=>{
  const questions=JSON.parse(raw(book1)).questions;
  for(const corrupt of [
   (d,q)=>{delete q.readiness;},(d,q)=>{q.sourceRefs=[null];},(d,q)=>{q.options[0]=null;},
   (d,q)=>{q.clinicalUpdates=[{source:null}];},d=>{d.clinicalUpdates=[null];}
  ]){
   for(const isStart of [true,false]){
    let release;
    const file=isStart?start1:quiz1,bad=JSON.parse(raw(file)),i=isStart?0:8,q=questions[i];
    corrupt(bad,bad.questions[i]);
    const r=practiceReader(unitHash,f=>{
     if(f===quiz1)return new Promise(resolve=>{release=resolve;});
     if(f===start1&&isStart)return response(bad);
     if(f===group9&&!isStart)return {ok:false,status:404};
    });
    await r.mount();await r.action('mode','questions');
    if(isStart)assert(!r.root.innerHTML.includes('class="tb-feedback"'));
    if(!isStart)await r.action('question',q.id);
    release(response(isStart?JSON.parse(raw(quiz1)):bad));await new Promise(setImmediate);
    assert(r.root.innerHTML.includes(q.stem));assert(!r.root.innerHTML.includes('class="tb-feedback"'));
    assert(!r.root.innerHTML.includes(q.explanation));
    assert(r.root.innerHTML.includes('data-tb-action="reveal"'));
    if(!isStart)assert.equal(r.files().filter(f=>f===book1).length,1);
    assert.equal(r.progress.size,0);
    await r.action('answer',q.id+'|'+q.correctIndex);await r.action('reveal',q.id);
    assert(r.root.innerHTML.includes('答對了'));
   }
  }
 });
 await test('direct and filtered jumps follow only the available groups after the requested question',async()=>{
  const qs=JSON.parse(raw(book1)).questions,q=qs[22];
  const file=offset=>'assets/textbook-quiz/bcsc-s01-q'+String(offset+1).padStart(3,'0')+'.json';
  const reader=practiceReader('#textbook-'+q.id);await reader.mount();
  assert(reader.root.innerHTML.includes(q.stem));
  assert.deepEqual(reader.files().sort(),[directory,file(16),file(24),file(32)].sort());
  for(const entry of qs.slice(0,32))reader.progress.set('question:'+entry.id,{revealed:true,choice:entry.correctIndex});
  await reader.filter('review');assert(reader.root.innerHTML.includes(qs[32].stem));
  assert.equal(reader.window.location.hash,'#textbook-'+qs[32].id+'-review');
  assert.deepEqual(reader.files().sort(),[directory,file(16),file(24),file(32)].sort());
  await reader.filter('all');assert(reader.root.innerHTML.includes(qs[0].stem));
  assert.equal(reader.window.location.hash,'#textbook-'+qs[0].id);
  assert(reader.root.innerHTML.includes('答對了'));
  assert(!reader.files().includes(quiz1));assert(!reader.files().includes(book1));
 });
 await test('filtered empty results are shareable and reload without a stale question or new attempt in either reader',async()=>{
  for(const extra of [false,true]){
   const data=JSON.parse(raw(extra?'content/textbook-depth/additional-practice.json':book1)),qs=data.questions;
   const prefix=extra?'#textbook-extra-':'#textbook-',key=extra?'extra-question:':'question:';
   const create=hash=>extra?moduleBoot(new Map(),hash,fixture,{extra:data}):practiceReader(hash);
   const r=create(prefix+qs[2].id);await r.mount();
   await r.action('answer',qs[2].id+'|'+qs[2].correctIndex);
   await r.filter('all');assert.equal(r.window.location.hash,prefix+qs[0].id);
   assert(!r.root.innerHTML.includes('class="tb-feedback"'));
   assert.equal(r.progress.get(key+qs[2].id).revealed,false);
   for(const q of qs)r.progress.set(key+q.id,{revealed:true,choice:q.correctIndex});
   const before=JSON.stringify([...r.progress]);
   await r.filter('review');
   const empty=extra?'#textbook-extra-review':'#textbook-bcsc-s01-review';
   assert.equal(r.window.location.hash,empty);
   assert(r.root.innerHTML.includes('0 題可練習'));
   assert(!r.root.innerHTML.includes('data-tb-action="answer"'));
   const reopened=create(empty);
   for(const [k,v] of r.progress)reopened.progress.set(k,v);
   await reopened.mount();
   assert(reopened.root.innerHTML.includes('0 題可練習'));
   assert.equal(reopened.window.location.hash,empty);
   await reopened.filter('all');
   assert.equal(reopened.window.location.hash,prefix+qs[0].id);
   assert(reopened.root.innerHTML.includes('答對了'));
   assert.equal(JSON.stringify([...reopened.progress]),before);
  }
 });
 await test('a failed fallback cannot hide a healthy late group or start a whole-book download prematurely',async()=>{
  const q=JSON.parse(raw(book1)).questions[8];
  for(const late of ['healthy','timeout','missing']){
   let release,wake;
   const r=practiceReader('#textbook-'+q.id,f=>{
    if(f===group9&&!release)return new Promise(resolve=>{release=resolve;});
    if(f===quiz1)return {ok:false,status:500};
   },false,{setTimeout(fn,ms){assert.equal(ms,850);wake=fn;return fn;},clearTimeout(){}});
   const opening=r.mount();await new Promise(setImmediate);
   wake();await new Promise(setImmediate);
   assert(r.root.innerHTML.includes('正在開啟'));
   assert(r.files().includes(quiz1));assert(!r.files().includes(book1));
   if(late==='healthy')release(response(JSON.parse(raw(group9))));
   else if(late==='timeout')release(Promise.reject(Object.assign(Error('idle'),{name:'TimeoutError'})));
   else release({ok:false,status:404});
   await opening;
   if(late==='timeout'){
    assert(r.root.innerHTML.includes('data-tb-action="retry-book"'));
    await r.action('retry-book');
    assert.equal(r.requests.filter(x=>x.file===group9).at(-1).options.cache,'reload');
   }
   assert.equal(r.files().includes(book1),late==='missing');
   assert(r.root.innerHTML.includes(q.stem));
   assert.equal(r.window.location.hash,'#textbook-'+q.id);
  }
 });
 await test('wrong group, stale version or damaged answer cannot enter the reader, including on a filtered retry',async()=>{
  const qs=JSON.parse(raw(book1)).questions,q=qs[8];
  for(const mutate of [d=>{d.offset=0;},d=>{d.version=d.version.replace('-g8','');},
      d=>{d.questions.reverse();},d=>{delete d.questions[0].readiness;},d=>{d.clinicalUpdates=[null];},
      d=>{d.questions[0].correctIndex=(q.correctIndex+1)%4;},d=>{d.pages[q.id]=[0];}]){
   const bad=JSON.parse(raw(group9));mutate(bad);
   const r=practiceReader(unitHash,f=>f===group9?response(bad):null);
   await r.mount();await r.action('mode','questions');
   assert(!r.files().includes(quiz1),'unused prefetch failure must not expand into a larger fetch');
   await r.action('question',q.id);
   assert(r.root.innerHTML.includes(q.stem));assert(!r.root.innerHTML.includes(q.explanation));
   assert.equal(r.files().filter(f=>f===quiz1).length,1);
   assert(!r.files().includes(book1));
  }
  let deny=true;
  const r=practiceReader(unitHash,f=>deny&&[group9,quiz1,book1].includes(f)?{ok:false,status:503}:null);
  await r.mount();await r.action('mode','questions');
  for(const entry of qs.slice(0,8))r.progress.set('question:'+entry.id,{revealed:true,choice:entry.correctIndex});
  await r.filter('review');
  assert.equal(r.window.location.hash,'#textbook-'+q.id+'-review');
  assert(r.root.innerHTML.includes('data-tb-action="retry-book"'));
  deny=false;await r.action('retry-book');
  assert.equal(r.window.location.hash,'#textbook-'+q.id+'-review');
  assert(r.root.innerHTML.includes(q.stem));assert(r.root.innerHTML.includes('value="review" selected'));
  assert.equal(r.progress.size,8);
 });
 await test('the directory releases two low-priority groups without blocking the chapter or starting a stale atlas',async()=>{
  const later=start1.replace('.json','-q017.json'),tick=()=>new Promise(setImmediate);
  for(const leave of [false,true]){
   const holds=new Map();
   const r=practiceReader(unitHash,file=>{
    if([directory,part2,group9,later].includes(file))
     return new Promise(done=>holds.set(file,()=>done(response(JSON.parse(raw(file))))));
   });
   let atlas=0;
   r.window.OphTextbookBridge.atlasVolume=()=>({file:'assets/atlas/bcsc-s01.json'});
   r.window.OphTextbookAtlas={loadVolume:async()=>{atlas++;}};
   const opened=r.mount();await tick();
   assert.deepEqual(r.files().sort(),[directory,part2,start1].sort());
   assert.equal(r.requests.find(x=>x.file===part2).options.priority,'high');
   holds.get(directory)();await tick();
   assert.deepEqual(r.files().sort(),[directory,part2,start1,group9,later].sort());
   assert.equal(atlas,0);
   for(const file of [group9,later])assert.equal(r.requests.find(x=>x.file===file).options.priority,'low');
   if(leave)await r.action('library');
   holds.get(part2)();await tick();
   if(leave){
    assert.equal(r.window.location.hash,'#textbook');
    assert.equal(atlas,0);
   }else{
    assert.equal(atlas,1);
    assert.equal(r.window.location.hash,unitHash);
    assert(r.root.innerHTML.includes('id="bcsc-s01-ch002-u03"'));
    assert.deepEqual(r.files().sort(),[directory,part2,start1,group9,later].sort());
   }
   const shown=r.root.innerHTML;
   holds.get(later)();
   holds.get(group9)();await opened;await tick();
   assert.equal(r.root.innerHTML,shown);
   assert.equal(r.progress.size,0);
  }
 });
 await test('a timeout warming the third group leaves reading intact and retries only at the requested question',async()=>{
  const q=JSON.parse(raw(book1)).questions[16],later=start1.replace('.json','-q017.json');
  let calls=0;
  const r=practiceReader(unitHash,file=>{
   if(file===later&&++calls===1)return Promise.reject(Object.assign(Error('stalled'),{name:'TimeoutError'}));
  });
  await r.mount();assert(r.root.innerHTML.includes('id="bcsc-s01-ch002-u03"'));
  await r.action('mode','questions');assert.equal(calls,1);
  await r.action('question',q.id);
  assert.equal(r.window.location.hash,'#textbook-'+q.id);
  assert(r.root.innerHTML.includes('data-tb-action="retry-book"'));assert.equal(calls,1);
  await r.action('retry-book');assert.equal(calls,2);
  assert.equal(r.requests.filter(x=>x.file===later).at(-1).options.cache,'reload');
  assert(r.root.innerHTML.includes('data-value="'+q.id+'|0"'));
  assert.equal(r.progress.size,0);assert(!r.files().includes(quiz1)&&!r.files().includes(book1));
 });
 await test('only a real chapter starts the opening groups and a question advances a bounded three-group window',async()=>{
  const reader=practiceReader('#textbook'),book=JSON.parse(raw(book1)),q=book.questions;
  const parts=()=>reader.files().filter(f=>f.startsWith('assets/textbook-quiz/'));
  await reader.mount();
  assert.deepEqual(parts(),[]);
  await reader.action('book',book.bookId);
  assert.deepEqual(parts(),[start1,group9,start1.replace('.json','-q017.json')]);
  await reader.action('chapter',book.chapters[1].id);
  assert.deepEqual(parts(),[start1,group9,start1.replace('.json','-q017.json')]);
  await reader.action('mode','questions');
  for(let i=0;i<24;i++){
   if(i)await reader.action('question',q[i].id);
   assert(reader.root.innerHTML.includes('data-value="'+q[i].id+'|0"'));
   assert.equal(parts().length,Math.min(5,Math.floor(i/8)+4));
   assert(!reader.files().includes(quiz1)&&!reader.files().includes(book1));
  }
  assert.equal(new Set(parts()).size,5,'never repeat a group on navigation');
  assert.equal(reader.progress.size,0);
 });
 await test('review prefetch follows eligible groups and releases a restored correct question on navigation',async()=>{
  const qs=JSON.parse(raw(book1)).questions,reader=practiceReader('#textbook-'+qs[0].id+'-review');
  const answered=q=>reader.progress.set('question:'+q.id,{choice:q.correctIndex,revealed:true});
  for(const q of [...qs.slice(0,16),...qs.slice(24,32)])answered(q);
  const before=JSON.stringify([...reader.progress]);
  await reader.mount();
  assert(reader.root.innerHTML.includes('答對了'));
  assert(reader.root.innerHTML.includes('15 題可練習'));
  assert.deepEqual(reader.files().filter(f=>f.startsWith('assets/textbook-quiz/')),
    [start1,start1.replace('.json','-q017.json'),start1.replace('.json','-q033.json')]);
  await reader.action('question',qs[16].id);
  assert.equal(reader.window.location.hash,'#textbook-'+qs[16].id+'-review');
  assert(reader.root.innerHTML.includes('14 題可練習'));
  assert(!reader.root.innerHTML.includes('class="tb-feedback"'));
  assert.equal(before,JSON.stringify([...reader.progress]));
  await reader.filter('all');
  assert.equal(reader.window.location.hash,'#textbook-'+qs[0].id);
  assert(reader.root.innerHTML.includes('value="all" selected'));
 });
 await test('returning from reading publishes the eligible review question before a pending group or retry',async()=>{
  const questions=JSON.parse(raw(book1)).questions,target=questions[16];
  const review=q=>'#textbook-'+q.id+'-review';
  for(const state of ['correct','timeout','wrong','all done']){
   let release;
   const r=practiceReader(review(target),file=>{
    if(file===start1&&!release)return new Promise((resolve,reject)=>{
     release=()=>state==='timeout'?reject(Object.assign(Error('stalled'),{name:'TimeoutError'})):resolve(response(JSON.parse(raw(file))));
    });
   });
   if(state==='all done')for(const q of questions)r.progress.set('question:'+q.id,{choice:q.correctIndex,revealed:true});
   await r.mount();
   if(state!=='all done'){
    const choice=(target.correctIndex+(state==='wrong'?1:0))%4;
    await r.action('answer',target.id+'|'+choice);await r.action('reveal',target.id);
   }
   assert(r.root.innerHTML.includes('class="tb-feedback"'));
   const saved=JSON.stringify([...r.progress]);
   await r.action('mode','read');await r.action('mode','questions');
   const expected=state==='all done'?'#textbook-bcsc-s01-review':review(state==='wrong'?target:questions[0]);
   assert.equal(r.window.location.hash,expected);
   const reload=practiceReader(expected);
   for(const [key,value] of r.progress)reload.progress.set(key,value);
   await reload.mount();
   assert.equal(reload.window.location.hash,expected);
   assert.equal(reload.root.innerHTML.includes('class="tb-feedback"'),state==='wrong');
   release();await new Promise(setImmediate);
   if(state==='timeout'){
    assert(r.root.innerHTML.includes('data-tb-action="retry-book"'));
    assert.equal(r.window.location.hash,expected);
    await r.action('retry-book');
   }
   assert.equal(r.window.location.hash,expected);
   assert(r.root.innerHTML.includes('value="review" selected'));
   assert.equal(JSON.stringify([...r.progress]),saved);
   assert.equal(JSON.stringify([...reload.progress]),saved);
  }
 });
 await test('review links restore drafts and confirmed feedback without writing answers or revealing them to another learner',async()=>{
  const extra=JSON.parse(raw('content/textbook-depth/additional-practice.json'));
  const advanced=JSON.parse(raw('content/textbook-depth/advanced-practice.json'));
  const book=JSON.parse(raw(book1)),inline=JSON.parse(raw('content/quiz/bcsc-s03.json')).questions.find(q=>q.id.endsWith('ch010-iq001'));
  for(const q of [book.questions[8],inline,extra.questions[1],advanced.questions[12]]){
   const isExtra=q.id.startsWith('extra-'),plain=(isExtra?'#textbook-extra-':'#textbook-')+q.id,hash=plain+'-review';
   const create=()=>isExtra?moduleBoot(new Map(),hash,fixture,{extra,advanced}):practiceReader(hash);
   const r=create();await r.mount();
   assert.equal(r.window.location.hash,hash);assert.equal(r.api.__test.route(hash).target,q.id);
   assert(r.root.innerHTML.includes('value="review" selected'));
   assert(!r.root.innerHTML.includes('class="tb-feedback"'));
   await r.action('answer',q.id+'|'+q.correctIndex);
   const draft=JSON.stringify([...r.progress]);
   await r.mount();
   assert.equal(JSON.stringify([...r.progress]),draft);
   assert(r.root.innerHTML.includes('aria-pressed="true"'));
   assert(!r.root.innerHTML.includes('class="tb-feedback"'));
   await r.action('reveal',q.id);
   const confirmed=JSON.stringify([...r.progress]);
   await r.mount();
   assert.equal(r.window.location.hash,hash);
   assert(r.root.innerHTML.includes('value="review" selected'));
   assert(r.root.innerHTML.includes('答對了'));assert(r.root.innerHTML.includes('data-value="'+q.id+'|0"'));
   assert.equal(JSON.stringify([...r.progress]),confirmed);
   const other=create();await other.mount();
   assert.equal(other.progress.size,0);assert(!other.root.innerHTML.includes('class="tb-feedback"'));
   r.window.location.hash=plain;await r.mount();
   assert(r.root.innerHTML.includes('value="all" selected'));
   assert.equal(r.window.location.hash,plain);assert.equal(JSON.stringify([...r.progress]),confirmed);
  }
 });
 await test('retry keeps the review suffix for both a failed group and a missing Hard link',async()=>{
  const q=JSON.parse(raw(book1)).questions[8],hash='#textbook-'+q.id+'-review';
  let failed=false;
  const r=practiceReader(hash,f=>{
   if(f===group9&&!failed){failed=true;return Promise.reject(Object.assign(Error('stalled'),{name:'TimeoutError'}));}
  });
  r.progress.set('question:'+q.id,{choice:q.correctIndex,revealed:true});
  await r.mount();assert(r.root.innerHTML.includes('data-tb-action="retry-book"'));
  await r.action('retry-book');assert.equal(r.window.location.hash,hash);
  assert(r.root.innerHTML.includes('value="review" selected'));assert(r.root.innerHTML.includes('答對了'));
  const extra=JSON.parse(raw('content/textbook-depth/additional-practice.json')),hard=JSON.parse(raw('content/textbook-depth/advanced-practice.json'));
  const id=hard.questions[12].id,url='#textbook-extra-'+id+'-review';
  const b=moduleBoot(new Map(),url,fixture,{extra});await b.mount();
  assert(b.root.innerHTML.includes('data-tb-action="extra" data-value="'+id+'-review"'));
  b.window.OphAdvancedCatalog={extra:async()=>hard};
  await b.action('extra',id+'-review');assert.equal(b.window.location.hash,url);
  assert(b.root.innerHTML.includes('value="review" selected'));
  assert(b.root.innerHTML.includes('data-value="'+id+'|0"'));
  assert.equal(b.progress.size,0);
 });
 await test('all chapter files and rendered pages match the 13 canonical books including chapter updates',async()=>{
  const expected=[];
  for(const item of manifest.books){
   const book=JSON.parse(raw(item.file)),sha=version(item.file);
   const split=chapterReader('#textbook'),full=moduleBoot(new Map(),'#textbook',book);
   await Promise.all([split.mount(),full.mount()]);
   await Promise.all([split.action('book',item.bookId),full.action('book',item.bookId)]);
   for(const [i,ch] of book.chapters.entries()){
    const file='assets/textbook/'+ch.id+'.json';
    expected.push(ch.id+'.json');
    const starter=JSON.parse(raw(workPath(item.bookId)));
    starter.questions=book.questions.slice(0,1);
    starter.clinicalUpdates=(book.clinicalUpdates||[]).filter(x=>x.questionIds?.includes(book.questions[0].id));
    assert.deepEqual(JSON.parse(raw(file)),{version:sha,chapter:ch,clinicalUpdates:(book.clinicalUpdates||[]).filter(x=>x.chapterIds?.includes(ch.id)),starter});
    if(i)await Promise.all([split.action('chapter',ch.id),full.action('chapter',ch.id)]);
    assert.equal(split.requests.at(-1).file,file);
    assert.equal(split.requests.at(-1).query,'?v='+sha+'-'+version(directory)+'-r1');
    assert(split.root.innerHTML.includes('id="'+ch.units[0].id+'"'));
    assert.equal(split.root.innerHTML,full.root.innerHTML,ch.id);
   }
   await split.action('chapter',book.chapters[0].id);
   assert.equal(split.requests.length,book.chapters.length+1,'one directory, one request per chapter and no whole book');
   assert.equal(split.progress.size,0);
  }
  assert.deepEqual(fs.readdirSync(path.join(__dirname,'../assets/textbook')).filter(f=>f.endsWith('.json')).sort(),expected.sort());
 });
 await test('the requested chapter starts before the directory returns and restores the exact unit and written slot',async()=>{
  let release;
  const reader=chapterReader(unitHash,file=>file===directory?new Promise(resolve=>{release=resolve;}):null);
  const mount=reader.mount();
  await new Promise(setImmediate);
  assert.deepEqual(reader.files().sort(),[part2,directory]);
  const part=reader.requests.find(x=>x.file===part2);
  assert.equal(part.options.priority,'high');
  assert.equal(part.query,'?v='+version(book1)+'-'+version(directory)+'-r1');
  assert.equal(part.idle,8000);
  assert.equal(reader.requests.find(x=>x.file===directory).query,'?v='+version(directory));
  release(response(manifest));await mount;
  assert.equal(reader.scrolled.at(-1).sel,'#bcsc-s01-ch002-u03');
  assert(reader.root.innerHTML.includes('data-written-slot="bcsc-chapter"'));
  await reader.action('rate','bcsc-s01-ch002-u03|known');
  await reader.action('mode','written');
  assert(reader.root.innerHTML.includes('data-written-slot="bcsc-book"'));
  await reader.action('mode','read');
  assert.equal(reader.window.location.hash,'#textbook-bcsc-s01-ch002');
  assert.equal(reader.progress.get('unit:bcsc-s01-ch002-u03').rating,'known');
  assert.equal(reader.requests.length,2);
 });
 await test('question and coverage tabs load the complete volume once, retry in place and keep the selected chapter',async()=>{
  const book=JSON.parse(raw(book1)),q=book.questions[0];
  for(const mode of ['questions','coverage']){
   let fail=true;
   const r=chapterReader(unitHash,file=>{if(file===book1&&fail){fail=false;return {ok:false,status:503};}});
   await r.mount();await r.action('mode',mode);
   assert(r.root.innerHTML.includes('data-tb-action="retry-book"'));
   assert.equal(r.progress.size,0);
   await r.action('retry-book');
   assert.equal(r.requests.at(-1).options.cache,'reload');
   if(mode==='coverage'){
    assert(r.root.innerHTML.includes('tb-coverage'));await r.action('mode','questions');
   }
   assert(r.root.innerHTML.includes(q.stem));
   assert(!r.root.innerHTML.includes(q.explanation));
   const leave=[],commit=[];
   r.window.OphStudy={context(){},ratingHtml(){return '';},leave(){leave.push(true);},commit(...args){commit.push(args);}};
   await r.action('answer',q.id+'|'+q.correctIndex);await r.action('reveal',q.id);
   assert.deepEqual(commit,[['book',q.id,true]]);
   assert.equal(r.progress.get('question:'+q.id).revealed,true);
   await r.action('mode','read');
   assert(leave.length);
   assert.equal(r.window.location.hash,'#textbook-bcsc-s01-ch002');
   await r.action('chapter','bcsc-s01-ch003');
   assert(r.root.innerHTML.includes('id="bcsc-s01-ch003-u01"'));
   assert.deepEqual(r.files().sort(),[part2,book1,book1,directory].sort());
  }
  const deep=chapterReader('#textbook-'+q.id);await deep.mount();
  assert.deepEqual(deep.files(),[directory,book1]);
  assert(deep.root.innerHTML.includes(q.stem));
 });
 await test('missing or stale chapters fall back to the original book; offline local files never require chapter assets',async()=>{
  const valid=JSON.parse(raw(part2));
  for(const bad of [{ok:false,status:404},response({...valid,version:'outdated'}),
     response({...valid,clinicalUpdates:[null]}),response({...valid,chapter:{...valid.chapter,units:[{id:42,title:'broken'}]}}),
     response({...valid,chapter:{...valid.chapter,units:[]}}),response({...valid,chapter:{...valid.chapter,id:'bcsc-s01-ch001'}})]){
   const r=chapterReader(unitHash,file=>file===part2?bad:null);await r.mount();
   assert.equal(r.scrolled.at(-1).sel,'#bcsc-s01-ch002-u03');
   await r.action('chapter','bcsc-s01-ch001');
   assert.deepEqual(r.files().sort(),[part2,directory,book1].sort());
  }
  const local=chapterReader(unitHash,null,true);await local.mount();
  assert.deepEqual(local.files(),[directory,book1]);
  assert(local.requests.every(x=>x.query===''));
  assert.equal(local.scrolled.at(-1).sel,'#bcsc-s01-ch002-u03');
 });
 await test('returning to a chapter during or after a failed quiz load never waits for or replays that quiz',async()=>{
  for(const when of ['failed','in flight']){
   let resolveBook;
   const r=chapterReader(unitHash,file=>file===book1?new Promise(resolve=>{resolveBook=resolve;}):null);
   await r.mount();await r.action('mode','questions');
   if(when==='failed'){
    const book=JSON.parse(raw(book1));book.chapters[1].units=[];
    resolveBook(response(book));await new Promise(setImmediate);
    assert(r.root.innerHTML.includes('data-tb-action="retry-book"'));
   }
   assert(r.root.innerHTML.includes('回到已開啟的章節'));
   await r.action('chapter','bcsc-s01-ch002');
   assert(r.root.innerHTML.includes('id="bcsc-s01-ch002-u03"'));
   assert.equal(r.files().filter(x=>x===part2).length,1);
   await r.action('chapter','bcsc-s01-ch003');
   assert(r.root.innerHTML.includes('id="bcsc-s01-ch003-u01"'));
   const shown=r.root.innerHTML;
   if(when==='in flight'){
    resolveBook(response(JSON.parse(raw(book1))));await new Promise(setImmediate);
    assert.equal(r.root.innerHTML,shown);
    assert.equal(r.window.location.hash,'#textbook-bcsc-s01-ch003');
    await r.action('mode','questions');
    assert(r.root.innerHTML.includes('tb-question-toolbar'));
   }
   assert.equal(r.files().filter(x=>x===book1).length,1);
   assert.equal(r.progress.size,0);
  }
 });
 await test('the figure grace period counts the chapter request, including the wait for its directory',async()=>{
  for(const elapsed of [0,85,250,600]){
   let now=10,remaining,expire,ready=false,release;
   const r=paperReader(unitHash,file=>{
    if(file===paper1)now+=elapsed;
   },false,{performance:{now:()=>now},setTimeout(fn,ms){
    if(ms!==850){remaining=ms;expire=fn;}
    return fn;
   },clearTimeout(){}});
   r.window.OphTextbookBridge.atlasVolume=()=>({file:'assets/atlas/bcsc-s01.json'});
   r.window.OphTextbookAtlas={hasVolume:()=>ready,loadVolume:async()=>{
    if(elapsed>=250)await new Promise(done=>{release=done;});
    ready=true;
   }};
   const opened=r.mount();await new Promise(setImmediate);
   assert.equal(remaining,Math.max(0,250-elapsed));
   if(elapsed>=250)expire();
   await opened;
   assert(r.root.innerHTML.includes('id="bcsc-s01-ch002-u03"'));
   assert.equal(r.root.innerHTML.includes('圖解仍在載入'),elapsed>=250);
   if(release){
    const shown=r.root.innerHTML;release();await new Promise(setImmediate);
    assert.equal(r.root.innerHTML,shown,'late figures must not replace the reading page');
   }
  }
 });
 await test('a chapter timeout before or after the figure grace period is handled once and retries in place',async()=>{
  const unhandled=[],collect=e=>unhandled.push(e),tick=()=>new Promise(setImmediate);
  process.on('unhandledRejection',collect);
  try{
   for(const late of [false,true]){
    let expire,stall,figures=0;
    const r=practiceReader(unitHash,file=>{
     if(file===part2&&!stall)return new Promise((_,reject)=>{
      stall=()=>reject(Object.assign(Error('stalled'),{name:'TimeoutError'}));
     });
    },false,{setTimeout(fn,ms){assert.equal(ms,250);expire=fn;return fn;},clearTimeout(){}});
    r.window.OphTextbookBridge.atlasVolume=()=>({file:'assets/atlas/bcsc-s01.json'});
    r.window.OphTextbookAtlas={loadVolume:async()=>{figures++;}};
    const opened=r.mount();await tick();
    if(late){expire();await tick();}
    stall();await opened;await tick();
    assert.equal(figures,0);
    assert.equal(r.window.location.hash,unitHash);
    assert(r.root.innerHTML.includes('data-tb-action="retry-book"'));
    await r.action('retry-book');await tick();
    assert.equal(r.requests.filter(x=>x.file===part2).at(-1).options.cache,'reload');
    assert.equal(r.scrolled.at(-1).sel,'#bcsc-s01-ch002-u03');
    assert.equal(figures,1);
    assert(!r.files().includes(book1));
    assert.equal(r.progress.size,0);
   }
   assert.deepEqual(unhandled,[]);
  }finally{process.off('unhandledRejection',collect);}
 });
 await test('a stalled chapter retries its exact URL without starting a full download or overwriting a later answer',async()=>{
  let complete,tries=0;
  const r=chapterReader(unitHash,file=>{
   if(file!==part2)return;
   if(++tries===1)return Promise.reject(Object.assign(Error('stalled'),{name:'TimeoutError'}));
   return new Promise(resolve=>{complete=resolve;});
  });
  await r.mount();
  assert(r.root.innerHTML.includes('data-tb-action="retry-book"'));
  await r.action('retry-book');
  assert.equal(r.requests.at(-1).options.cache,'reload');
  assert.equal(r.requests.at(-1).file,part2);
  await r.action('library');await r.action('book','bcsc-s07');await r.action('mode','questions');
  const q=fixture.questions[0];await r.action('answer',q.id+'|'+q.correctIndex);await r.action('reveal',q.id);
  const shown=r.root.innerHTML,hash=r.window.location.hash;
  assert(shown.includes('答對了'));
  complete(response(JSON.parse(raw(part2))));await new Promise(setImmediate);
  assert.equal(r.root.innerHTML,shown);
  assert.equal(r.window.location.hash,hash);
  assert(!r.files().includes(book1));
  assert.equal(r.progress.size,1);
  assert.equal(r.progress.get('question:'+q.id).revealed,true);
 });
 await test('the recovery reader keeps chapter slots live when written and atlas scripts are late',async()=>{
  const book=require('../content/textbook-depth/bcsc-s01.json'),pack=require('../assets/atlas/bcsc-s01.json');
  const hash='#textbook-bcsc-s01-ch002-u03',file='assets/atlas/bcsc-s01.json';
  for(const phase of ['during','after','other chapter','answer','library']){
   let onLoad,attach,finishBook;
   const document={
    currentScript:{src:'https://example.test/scripts/textbook-depth.js'},
    getElementById(){return null;},
    querySelector(sel){
     if(sel==='script[src^="scripts/textbook-atlas.js"]')return {addEventListener(event,fn){if(event==='load')onLoad=fn;}};
     return null;
    }
   };
   const b=moduleBoot(new Map(),hash,book,{context:{document},deferAtlas:load=>{attach=load;}});
   const note={innerHTML:'',set textContent(v){this.innerHTML=v;}},query=b.root.querySelector;
   b.root.querySelector=sel=>sel==='[data-tb-atlas-note]'&&b.root.innerHTML.includes('data-tb-atlas-note')?note:query(sel);
   b.window.OphTextbookBridge.atlasVolume=()=>({file,units:pack.volume.units.length});
   const paths=[];
   b.window.OphFetch=async url=>{
    paths.push(url.pathname);
    if(url.pathname==='/content/textbook-manifest.json')return {ok:true,json:async()=>manifest};
    if(url.pathname==='/'+file)return {ok:true,json:async()=>pack};
    assert.equal(url.pathname,'/content/textbook-depth/bcsc-s01.json');
    return {ok:true,json:()=>new Promise(resolve=>{finishBook=()=>resolve(book);})};
   };
   const pending=b.mount();
   await new Promise(setImmediate);
   assert.equal(typeof onLoad,'function');
   if(phase==='during'){attach();onLoad();}
   finishBook();await pending;
   assert.equal(b.window.location.hash,hash);
   assert(b.root.innerHTML.includes('data-written-slot="bcsc-chapter" data-book-id="bcsc-s01" data-chapter-id="bcsc-s01-ch002"'));
   if(phase==='other chapter')await b.action('chapter','bcsc-s01-ch001');
   if(phase==='library')await b.action('library');
   if(phase==='answer'){
    await b.action('mode','questions');
    await b.action('answer',book.questions[0].id+'|1');
   }
   const page=b.root.innerHTML,route=b.window.location.hash,progress=JSON.stringify([...b.progress]);
   if(phase!=='during'){attach();onLoad();}
   await new Promise(setImmediate);
   assert.equal(b.root.innerHTML,page,'a late module must not replace the page or its input');
   assert.equal(b.window.location.hash,route);assert.equal(JSON.stringify([...b.progress]),progress);
   if(phase==='answer'||phase==='library'){assert.equal(paths.length,2);continue;}
   assert.equal(paths[2],'/'+file);
   assert(note.innerHTML.includes('data-tb-action="atlas-show"'));
   await b.action('atlas-show');
   assert(b.root.innerHTML.includes('data-inline-atlas='));
   await b.action('chapter',phase==='other chapter'?'bcsc-s01-ch002':'bcsc-s01-ch001');
   assert(b.root.innerHTML.includes('data-inline-atlas='));
   assert.equal(paths.length,3,'one manifest, one book and one atlas volume');
  }
 });

 await test('slow atlas scripts resume only the current direct link and keep retry available on failure',async()=>{
  const hash='#textbook-atlas-bcsc-s01';
  for(const phase of ['success','library','error','left']){
   const listeners={},opened=[];
   const document={
    currentScript:{src:'https://example.test/scripts/textbook-depth.js'},
    getElementById(){return null;},
    querySelector(sel){
     return sel==='script[src^="scripts/textbook-atlas.js"]'?{addEventListener(type,fn){listeners[type]=fn;}}:null;
    }
   };
   const b=moduleBoot(new Map(),hash,fixture,{context:{document}});
   await b.mount();
   assert(b.root.innerHTML.includes('正在開啟圖解'));
   assert(b.root.innerHTML.includes('data-tb-action="retry-open-atlas"'));
   assert(!b.root.innerHTML.includes('暫時無法開啟'));
   if(phase==='library')await b.action('library');
   if(phase==='left')b.root.isConnected=false;
   const before=b.root.innerHTML,current=b.window.location.hash;
   if(phase==='error'){
    listeners.error();
    assert(b.root.innerHTML.includes('圖解暫時無法開啟'));
    assert(b.root.innerHTML.includes('重試圖解（重新載入此頁）'));
    continue;
   }
   b.window.OphTextbookAtlas={mount(root,ctx){opened.push(ctx.bookId);return null;}};
   listeners.load();
   await new Promise(setImmediate);
   assert.deepEqual(opened,phase==='success'?['bcsc-s01']:[]);
   assert.equal(b.window.location.hash,current);
   if(phase!=='success')assert.equal(b.root.innerHTML,before);
  }
 });
 await test('the retry button reloads the current atlas URL if the JavaScript module failed',async()=>{
  const hash='#textbook-atlas-bcsc-s01',b=moduleBoot(new Map(),hash);
  const visited=[];
  b.window.location.reload=()=>visited.push(b.window.location.hash);
  await b.mount();
  assert(b.root.innerHTML.includes('重試圖解（重新載入此頁）'));
  assert.equal(visited.length,0);
  await b.action('retry-open-atlas');
  assert.deepEqual(visited,[hash]);
 });
 await test('phone layout keeps chapter pages within the viewport and styles extra entry cards like atlas entry',async()=>{
  const css=fs.readFileSync(path.join(__dirname,'textbook-depth.css'),'utf8');assert.match(css,/@media\(max-width:800px\)\{#textbook-root \.tb-reading\{grid-template-columns:minmax\(0,1fr\)/);assert.match(css,/\.tb-unit>header h2\{[^}]*overflow-wrap:anywhere/);
  assert.match(css,/#textbook-root \.tb-atlas-entry,#textbook-root \.tb-extra-entry\{padding:24px;background:#eef6f7;border-left:4px solid #187b78;margin-bottom:26px\}/);
 });
 await test('extraHeader normalizes trailing full stops in extraPack.notice so 自編陌生病例 never renders 。。',async()=>{
  const realExtra=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/additional-practice.json'),'utf8'));
  const sample={...realExtra,questions:realExtra.questions.slice(0,2)};
  for(const notice of [realExtra.notice,realExtra.notice+' 另有進階臨床推理題，訓練難度由作者設定，尚未對實際甄試校準。','全新原創練習，非原書題','測試重複句號。。',undefined]){
   const pack={...sample};if(notice===undefined)delete pack.notice;else pack.notice=notice;
   const b=moduleBoot(new Map(),'#textbook',fixture,{extra:pack});await b.mount();await b.action('extra','');
   assert(b.root.innerHTML.includes('<h1>自編陌生病例</h1>'));
   assert(b.root.innerHTML.includes('。本區額外 2 題，與原書540個題目概念分開記錄。'));
   assert(!b.root.innerHTML.includes('。。'),'extraHeader must not produce doubled full stop for notice='+String(notice));
  }
 });
 await test('BCSC Volume 1 (2024–2025) preserves deepened general medicine units, figure page clues and reviewed integrity',async()=>{
  const {execFileSync}=require('node:child_process');
  execFileSync('python3',[path.join(__dirname,'validate-textbook.py'),'--require-complete'],{stdio:'pipe'});
  const s01=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/bcsc-s01.json'),'utf8'));
  assert.equal(s01.chapters.length,17);assert.equal(s01.questions.length,38);
  const units=s01.chapters.flatMap(c=>c.units);assert(units.length>=90,'BCSC S01 should retain deepened multi-unit chapter coverage');
  for(const c of s01.chapters){assert(c.units.length>=4,c.id+' should contain at least 4 focused units');}
  let imageClueCount=0;
  for(const u of units){
   assert.equal(u.status,'source-checked');assert(u.mechanism.length>=4,u.id+' mechanism depth');
   assert(u.clinicalClues.length>=3,u.id+' clinicalClues depth');assert(u.differential.length>=3,u.id+' differential depth');
   assert(u.investigations.length>=2,u.id+' investigations depth');assert(u.management.length>=3,u.id+' management depth');
   assert(u.pitfalls.length>=2,u.id+' pitfalls depth');imageClueCount+=u.imageClues.length;
  }
  assert(imageClueCount>=40,'BCSC S01 should retain page-linked figure/table clues');
  const b=moduleBoot(new Map(),'#textbook-bcsc-s01',s01);await b.mount();
  assert(b.root.innerHTML.includes('BCSC 第 1 卷 · 2024–2025'));assert(b.root.innerHTML.includes('Update on General Medicine'));
  assert(b.root.innerHTML.includes('data-tb-action="unit-figure"'),'BCSC S01 figure page clue button should render');
 });
 await test('no book payload is fetched until the textbook view and a volume are opened',async()=>{
  const b=moduleBoot();assert.equal(b.calls.length,0);await b.mount();assert.equal(b.calls.length,1);assert(b.root.innerHTML.includes('原文書進階'));assert.equal((b.root.innerHTML.match(/class="tb-book"/g)||[]).length,13);await b.action('book','bcsc-s07');assert.equal(b.calls.length,2);assert(b.calls[1].endsWith('bcsc-s07.json'));assert(b.root.innerHTML.includes('機轉與因果'));
 });
 await test('a volume/question deep link opens the correct source concept and all four option rationales',async()=>{
  const q=fixture.questions[0],b=moduleBoot(new Map(),'#textbook-bcsc-s07-'+q.id.slice('bcsc-s07-'.length));await b.mount();assert(b.root.innerHTML.includes(q.stem));await b.action('answer',q.id+'|'+q.correctIndex);await b.action('reveal',q.id);assert(b.root.innerHTML.includes('答對了'));for(const o of q.options)assert(b.root.innerHTML.includes(o.rationale));
 });
 await test('question links skip the chapter atlas until the reader opens the chapter, atlas or library',async()=>{
  const book=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/bcsc-s03.json'),'utf8'));
  const atlas=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/visual-atlas.json'),'utf8'));
  const q=book.questions.find(item=>item.id==='bcsc-s03-rq009');
  for(const [kind,value,marker] of [['mode','read','tb-chapter-heading'],['mode','atlas','atlas-'],['library','','tb-library']]){
   const b=moduleBoot(new Map(),'#textbook-'+q.id,book,{atlas});
   const requests=()=>b.calls.filter(u=>u.includes('visual-atlas.json')).length;
   await b.mount();
   assert(b.root.innerHTML.includes(q.stem));
   assert.equal(requests(),0);
   await b.action(kind,value);
   assert.equal(requests(),1);
   assert(b.root.innerHTML.includes(marker),kind+' '+value);
   if(value==='read')assert(b.root.innerHTML.includes('原創圖解 '+atlas.volumes.find(v=>v.bookId===book.bookId).units.length+' 個'));
  }
 });
 await test('a chapter fetches only its own volume of figures, opens without late ones and lets the reader retry',async()=>{
  const read=f=>JSON.parse(fs.readFileSync(path.join(__dirname,'..',f),'utf8'));
  const book=read('content/textbook-depth/bcsc-s01.json'),atlas=read('content/textbook-depth/visual-atlas.json');
  const html=require('./page-assets.cjs').readPage(path.join(__dirname,'../index.html'));
  const index=JSON.parse(html.match(/const atlasIndex = Object\.freeze\((\{.*?\})\);/)[1]);
  assert.deepEqual(Object.keys(index),atlas.volumes.map(v=>v.bookId));
  for(const v of atlas.volumes){
   assert.equal(index[v.bookId].units,v.units.length);
   assert.deepEqual(read(index[v.bookId].file.split('?')[0]).volume,v,'volume files must equal the reviewed pack');
  }
  const settle=async()=>{for(let i=0;i<8;i++)await new Promise(r=>setImmediate(r));};
  const start=async(fetchVolume,hash='#textbook-bcsc-s01-ch002')=>{
   const timers=[],b=moduleBoot(new Map(),'#textbook',book,{atlas,context:{setTimeout:fn=>timers.push(fn)},volume:fetchVolume});
   b.window.OphTextbookBridge.atlasVolume=id=>index[id]||null;
   await b.mount();
   assert.equal(b.calls.length,1,'the shelf needs no figures for its counts');
   assert(b.root.innerHTML.includes('圖解與進階 · '+index['bcsc-s01'].units+' 個'));
   const note={innerHTML:'',set textContent(v){this.innerHTML=v;}},query=b.root.querySelector;
   b.root.querySelector=sel=>sel==='[data-tb-atlas-note]'?note:query(sel);
   b.window.location.hash=hash;
   const opened=b.mount();await settle();
   return {b,timers,note,opened};
  };
  const pack={schemaVersion:1,id:atlas.id,volume:atlas.volumes[0]},ok=async()=>({ok:true,json:async()=>pack});
  const quick=await start(ok);await quick.opened;
  assert(quick.b.root.innerHTML.includes('data-inline-atlas='));
  assert(!quick.b.root.innerHTML.includes('data-tb-atlas-note'));
  assert.equal(quick.b.calls.filter(u=>u.includes('assets/atlas/bcsc-s01.json?v=')).length,1);
  assert(!quick.b.calls.some(u=>u.includes('visual-atlas.json')));
  await quick.b.action('chapter','bcsc-s01-ch001');
  assert(quick.b.root.innerHTML.includes('data-inline-atlas="atlas-s01-03"'));
  await quick.b.action('chapter','bcsc-s01-ch002');
  assert(quick.b.root.innerHTML.includes('data-inline-atlas="atlas-s01-01"'));
  assert.equal(quick.b.calls.length,3,'shelf, book and one volume of diagrams suffice for both chapters');

  let reply;const late=await start(()=>new Promise((resolve,reject)=>{reply={resolve,reject};}));
  assert(!late.b.root.innerHTML.includes('tb-chapter-heading'));
  late.timers.forEach(fn=>fn());await late.opened;
  assert(late.b.root.innerHTML.includes('tb-chapter-heading'),'text opens before late figures');
  assert(late.b.root.innerHTML.includes('圖解仍在載入'));
  const graceCount=late.timers.length,atlasCount=late.b.calls.length;
  await late.b.action('mode','questions');
  const back=late.b.action('mode','read');
  assert(late.b.root.innerHTML.includes('tb-chapter-heading'),'cached text is immediately visible during an atlas request');
  assert(late.b.root.innerHTML.includes('id="bcsc-s01-ch002-u03"'));
  await back;
  assert.equal(late.timers.length,graceCount,'no second grace period on return');
  assert.equal(late.b.calls.length,atlasCount,'the original atlas transfer is reused');
  const shown=late.b.root.innerHTML;
  reply.reject(Object.assign(Error('late'),{name:'TimeoutError'}));await settle();
  assert.equal(late.b.root.innerHTML,shown,'the open text is not replaced');
  assert(late.note.innerHTML.includes('data-tb-action="atlas-retry"'));
  assert(!late.b.calls.some(u=>u.includes('visual-atlas.json')),'a stalled connection does not start the larger pack');
  await late.b.action('atlas-retry');reply.resolve(await ok());await settle();
  assert(late.note.innerHTML.includes('data-tb-action="atlas-show"'));
  await late.b.action('atlas-show');
  assert(late.b.root.innerHTML.includes('data-inline-atlas='));

  const missing=await start(async()=>({ok:false}));await missing.opened;await settle();
  assert(missing.b.calls.some(u=>u.includes('visual-atlas.json')),'a partial deployment falls back to the full pack');
 });
 await test('a failed chapter, unit, question or written deep link retries the original target and mode',async()=>{
  const book=require('../content/textbook-depth/bcsc-s01.json');
  const q=book.questions.find(q=>q.id==='bcsc-s01-rq002'),unit=book.chapters[1].units[2];
  assert.equal(unit.id,'bcsc-s01-ch002-u03');
  for(const [hash,marker] of [
   ['#textbook-bcsc-s01-ch002','id="'+unit.id+'"'],['#textbook-'+unit.id,'id="'+unit.id+'"'],
   ['#textbook-'+q.id,q.stem],['#textbook-written-bcsc-s01','data-written-slot="bcsc-book"']
  ]){
   const b=moduleBoot(new Map(),hash,book),attempts=[];
   b.window.OphFetch=async(url,options,idle)=>{
    assert.equal(idle,8000);
    if(url.pathname.endsWith('textbook-manifest.json'))return {ok:true,json:async()=>manifest};
    attempts.push(options?.cache);
    return attempts.length===1?{ok:false,status:503}:{ok:true,json:async()=>book};
   };
   await b.mount();
   assert(b.root.innerHTML.includes('data-tb-action="retry-book"'),hash);
   b.windowHandlers.get('pageshow')({persisted:true});
   assert(b.root.innerHTML.includes('data-tb-action="retry-book"'));
   await b.action('retry-book');
   assert.deepEqual(attempts,[undefined,'reload']);
   assert.equal(b.window.location.hash,hash);
   assert(b.root.innerHTML.includes(marker),hash);
   if(hash.endsWith('-u03'))assert.equal(b.scrolled.at(-1).sel,'#'+unit.id);
   if(hash.endsWith('-rq002'))assert(!b.root.innerHTML.includes(q.explanation));
   assert.equal(b.progress.size,0);
  }
 });
 await test('a retry superseded by manual navigation cannot overwrite a different book or an answer',async()=>{
  for(const failLate of [false,true]){
   const book=require('../content/textbook-depth/bcsc-s01.json');
   const b=moduleBoot(new Map(),'#textbook-bcsc-s01-ch002-u03',book);
   let retry,attempts=0;
   b.window.OphFetch=async url=>{
    if(url.pathname.endsWith('textbook-manifest.json'))return {ok:true,json:async()=>manifest};
    if(url.pathname.endsWith('bcsc-s07.json'))return {ok:true,json:async()=>fixture};
    if(++attempts===1)return {ok:false};
    return {ok:true,json:()=>new Promise((resolve,reject)=>{retry=()=>failLate?reject(Error('late')):resolve(book);})};
   };
   await b.mount();await b.action('retry-book');
   assert(b.root.innerHTML.includes('正在開啟這卷教材'));
   await b.action('library');await b.action('book',fixture.bookId);await b.action('mode','questions');
   const q=fixture.questions[0];
   await b.action('answer',q.id+'|'+q.correctIndex);
   await b.action('reveal',q.id);
   const shown=b.root.innerHTML,hash=b.window.location.hash;
   assert(shown.includes('答對了'));
   retry();await new Promise(setImmediate);
   assert.equal(b.root.innerHTML,shown);
   assert.equal(b.window.location.hash,hash);
   assert.equal(b.scrolled.length,0);
   assert.equal(b.progress.get('question:'+q.id).revealed,true);
  }
 });
 await test('an idle reader can retry a partial response, but every new chunk renews the book deadline',async()=>{
  const book=require('../content/textbook-depth/bcsc-s01.json'),timers=new Map();
  const b=moduleBoot(new Map(),'#textbook-bcsc-s01-ch002-u03',book);
  let send,attempts=0;
  const ctx={window:b.window,document:{},URLSearchParams,Blob,AbortController,
   setTimeout(fn,ms){timers.set(fn,ms);return fn;},clearTimeout(fn){timers.delete(fn);},
   fetch:async(url,opts)=>{
    if(url.pathname.endsWith('textbook-manifest.json'))return {ok:true,json:async()=>manifest};
    if(++attempts>1)return {ok:true,json:async()=>book};
    return {ok:true,body:{getReader:()=>({read:()=>new Promise((resolve,reject)=>{
     send=resolve;
     opts.signal.addEventListener('abort',()=>reject(opts.signal.reason));
    })})}};
   }
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'specialty-registry.js'),'utf8'),ctx);
  const pending=b.mount();
  await new Promise(setImmediate);
  for(const part of ['{"bookId":','"bcsc-s01",']){
   const old=[...timers.keys()][0];
   send({value:new TextEncoder().encode(part)});
   await new Promise(setImmediate);
   assert.deepEqual([...timers.values()],[8000]);
   assert(!timers.has(old));
  }
  [...timers.keys()][0]();await pending;
  assert(b.root.innerHTML.includes('data-tb-action="retry-book"'));
  await b.action('retry-book');
  assert.equal(timers.size,0);
  assert.equal(attempts,2);
  assert.equal(b.scrolled.at(-1).sel,'#bcsc-s01-ch002-u03');
 });
 await test('a late volume of figures has no power to replace an active question or answer',async()=>{
  const book=require('../content/textbook-depth/bcsc-s01.json'),pack=require('../assets/atlas/bcsc-s01.json');
  let reveal,done;
  const b=moduleBoot(new Map(),'#textbook-bcsc-s01',book,{atlas:true,
   context:{setTimeout(fn,ms){assert(ms>0&&ms<=250);done=fn;}}});
  b.window.OphTextbookBridge.atlasVolume=()=>({units:pack.volume.units.length,file:'assets/atlas/bcsc-s01.json'});
  let release;
  b.window.OphFetch=async url=>{
   if(url.pathname.endsWith('textbook-manifest.json'))return {ok:true,json:async()=>manifest};
   if(url.pathname.includes('assets/atlas'))return new Promise(resolve=>{reveal=()=>resolve({ok:true,json:async()=>pack});});
   return {ok:true,json:()=>new Promise(resolve=>{release=()=>resolve(book);})};
  };
  const pending=b.mount();await new Promise(setImmediate);
  assert.equal(typeof done,'function','the grace period starts while the chapter is downloading');
  done();release();await pending;
  assert(b.root.innerHTML.includes('圖解仍在載入'));
  await b.action('mode','questions');
  const q=book.questions[0];
  await b.action('answer',q.id+'|'+q.correctIndex);
  const shown=b.root.innerHTML;
  assert(shown.includes(q.stem));
  reveal();await new Promise(setImmediate);assert.equal(b.root.innerHTML,shown);
  await b.action('mode','read');
  assert(b.root.innerHTML.includes('data-inline-atlas="atlas-s01-03"'));
  await b.action('chapter','bcsc-s01-ch002');
  assert(b.root.innerHTML.includes('data-inline-atlas="atlas-s01-01"'));
 });

 await test('BCSC S03 Q9 compares the marker and straight sightline on the same floor, with feedback after confirmation',async()=>{
  const book=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/bcsc-s03.json'),'utf8'));
  const q=book.questions.find(item=>item.id==='bcsc-s03-rq009');
  assert.equal(q.requiresImage,false);
  assert.match(q.stem,/空氣中.*平靜的水面.*斜看水平池底/);
  assert.match(q.stem,/直線反向延長到池底.*瞄準點/);
  assert.match(q.stem,/眼睛正下方.*沿池底量水平距離/);
  assert.equal(q.correctIndex,0);
  assert.equal(q.options[q.correctIndex].text,'較靠近觀察者');
  const b=moduleBoot(new Map(),'#textbook-'+q.id,book);
  await b.mount();
  assert(b.root.innerHTML.includes(q.stem));
  assert(!b.root.innerHTML.includes(q.explanation));
  await b.action('answer',q.id+'|'+q.correctIndex);
  assert(!b.root.innerHTML.includes(q.explanation));
  for(const o of q.options)assert(!b.root.innerHTML.includes(o.rationale));
  await b.action('reveal',q.id);
  assert(b.root.innerHTML.includes('答對了'));
  assert(b.root.innerHTML.includes('瞄準點是作圖的交點，不能當成虛像的位置'));
  for(const o of q.options)assert(b.root.innerHTML.includes(o.rationale));
 });
 await test('BCSC answer feedback uses the same reviewed question and source option in both banks',async()=>{
  const all=new Map();
  for(const book of manifest.books){
   const full=JSON.parse(fs.readFileSync(path.join(__dirname,'..',book.file),'utf8'));
   const quiz=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/quiz',book.bookId+'.json'),'utf8'));
   assert.deepEqual(quiz.questions,full.questions,book.bookId);
   for(const item of full.questions){
    assert(!all.has(item.id),item.id);
    all.set(item.id,item);
    // Preserve the signs in optical prescriptions when checking for duplicate options.
    const distinct=new Set(item.options.map(o=>o.text.normalize('NFKC').replace(/\s+/g,'').replace(/−/g,'-')));
    assert.equal(distinct.size,4,item.id);
    assert.equal(typeof item.options[item.correctIndex]?.text,'string',item.id);
   }
  }
  assert.equal(all.size,540);
  const answer=id=>{const q=all.get(id);return q.options[q.correctIndex].text;};
  const drop=all.get('bcsc-s02-rq033');
  assert.match(drop.stem,/硫酸阿托品/);
  assert.equal(Number.parseFloat(answer(drop.id)),(1000/100)/20);
  const growth=all.get('bcsc-s04-rq034');
  assert.match(answer(growth.id),/exophytic/i);
  assert.match(growth.explanation,/外生型/);
  const asymmetry=all.get('bcsc-s10-rq008');
  assert.match(asymmetry.stem,/大於\s*0\.2/);
  assert.match(answer(asymmetry.id),/少於\s*1%/);
  const survey=all.get('bcsc-s10-rq013');
  assert.match(survey.stem,/低於\s*22/);
  assert.match(answer(survey.id),/30%.*50%/);
  assert(survey.options.some(o=>/超過\s*50%/.test(o.text)));
 });

 await test('book editorial difficulty appears only after confirming an answer and clears on retry',async()=>{
  const q=fixture.questions[0],b=moduleBoot(new Map(),'#textbook-'+q.id);
  const note='<p>編輯難度：測試</p>';
  b.window.OphTextbookBridge.difficultyNote=id=>{assert.equal(id,q.id);return note;};
  await b.mount();
  assert(!b.root.innerHTML.includes(note));
  await b.action('answer',q.id+'|'+q.correctIndex);
  assert(!b.root.innerHTML.includes(note));
  await b.action('reveal',q.id);
  assert(b.root.innerHTML.includes(note));
  await b.action('retry',q.id);
  assert(!b.root.innerHTML.includes(note));
 });
 await test('deterministic display shuffling preserves source indices, judging, rationales and reload state',async()=>{
  const q=fixture.questions[0],store=new Map(),hash='#textbook-bcsc-s07-'+q.id.slice('bcsc-s07-'.length),b=moduleBoot(store,hash);await b.mount();const order=Array.from(b.api.__test.optionOrder(q));assert.deepEqual([...order].sort(),[0,1,2,3]);const positions=new Set(Array.from({length:30},(_,i)=>b.api.__test.optionOrder({id:'bcsc-s07-rq'+String(i+1).padStart(3,'0')}).indexOf(0)));assert(positions.size>=3,'correct options must not all appear in one display position');await b.action('answer',q.id+'|'+q.correctIndex);await b.action('reveal',q.id);assert.equal(store.get('question:'+q.id).choice,q.correctIndex);const c=moduleBoot(store,hash);await c.mount();assert.deepEqual(Array.from(c.api.__test.optionOrder(q)),order);assert(c.root.innerHTML.includes('答對了'));const wrong=(q.correctIndex+1)%4;await c.action('retry',q.id);await c.action('answer',q.id+'|'+wrong);await c.action('reveal',q.id);assert(c.root.innerHTML.includes('先找出改變答案的線索'));assert.equal(store.get('question:'+q.id).choice,wrong);
 });
 await test('source figure verification and learner mastery remain distinct on the reading page',async()=>{
  const b=moduleBoot();await b.mount();await b.action('book','bcsc-s07');const u=fixture.chapters[0].units[0];await b.action('rate',u.id+'|known');assert.equal(b.progress.get('unit:'+u.id).rating,'known');assert(b.root.innerHTML.includes('原圖尚未核對'));assert(b.root.innerHTML.includes('原圖已核對 0 項'));
 });
 await test('authored drafts are visible for review but never graded or counted as source-checked',async()=>{
  const q=fixture.questions[0],old=q.readiness;q.readiness='draft';try{const b=moduleBoot(new Map(),'#textbook-bcsc-s07-'+q.id.slice('bcsc-s07-'.length));await b.mount();assert(b.root.innerHTML.includes('仍待來源與醫學核對'));assert(b.root.innerHTML.includes('已編寫 15 / 15 章，已核對 0 章'));await b.action('answer',q.id+'|'+q.correctIndex);assert.equal(b.progress.size,0);assert(!b.root.innerHTML.includes('答對了'));}finally{q.readiness=old;}
 });
 await test('real section 1 clinical updates appear on each linked chapter and question',async()=>{
  const b1=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/bcsc-s01.json'),'utf8'));
  assert(b1.clinicalUpdates?.length>=3,'real authored clinical update fixture required');
  const visible=x=>String(x).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));
  for(const update of b1.clinicalUpdates){
   assert(update.questionIds?.length||update.chapterIds?.length,'every primary note must have a visible linked target');
   for(const id of update.questionIds||[]){const q=moduleBoot(new Map(),'#textbook-'+id,b1);await q.mount();assert(q.root.innerHTML.includes(visible(update.statement)),id);assert(q.root.innerHTML.includes(visible(update.source.url)),id);}
   for(const id of update.chapterIds||[]){const ch=moduleBoot(new Map(),'#textbook-'+id,b1);await ch.mount();assert(ch.root.innerHTML.includes(visible(update.statement)),id);}
  }
 });
 await test('checked units do not certify the rest of a chapter with unreviewed source gaps',async()=>{
  const {execFileSync}=require('node:child_process');
  const check=`import importlib.util,json
from pathlib import Path
p=Path('scripts/validate-textbook.py');sp=importlib.util.spec_from_file_location('v',p);v=importlib.util.module_from_spec(sp);sp.loader.exec_module(v)
m=json.loads(Path('content/textbook-manifest.json').read_text());b=json.loads(Path('content/textbook-depth/bcsc-s07.json').read_text())
for c in b['chapters']:
 for u in c['units']:u['status']='independently-reviewed'
for r in b['coverage']['chapterRows']:r['coverageStatus']='partial'
s=v.validate_book(b,m['books'][6]);assert s['taughtChapters']==0
assert all(r['teachingStatus']=='partial' for r in b['coverage']['chapterRows'])
`;
  execFileSync('python3',['-c',check],{cwd:path.join(__dirname,'..')});
 });
 await test('strict acceptance rejects real complete-shaped drafts, partial chapters, unmatched answers and missing required figures',async()=>{
  const {execFileSync}=require('node:child_process');
  const check=`import importlib.util,json,copy
from pathlib import Path
p=Path('scripts/validate-textbook.py');sp=importlib.util.spec_from_file_location('v',p);v=importlib.util.module_from_spec(sp);sp.loader.exec_module(v)
m=json.loads(Path('content/textbook-manifest.json').read_text());original=json.loads(Path('content/textbook-depth/bcsc-s13.json').read_text());ex=m['books'][12]
def fails(b):
 try:v.validate_book(b,ex,True)
 except ValueError:return
 raise AssertionError('strict acceptance incorrectly passed')
draft=copy.deepcopy(original)
for c in draft['chapters']:
 for u in c['units']:u['status']='draft'
for q in draft['questions']:q['status']='draft'
for r in draft['coverage']['chapterRows']:r['coverageStatus']='partial'
fails(draft)
b=copy.deepcopy(original)
for c in b['chapters']:
 for u in c['units']:u['status']='source-checked'
for q in b['questions']:q.update(status='source-checked',imageStatus='not-applicable',requiresImage=False)
for r in b['coverage']['chapterRows']:r.update(coverageStatus='independently-reviewed',originalImageStatus='not-reviewed')
for r in b['coverage']['questionRows']:r.update(sourceAnswerStatus='matched',originalImageStatus='not-applicable')
assert v.validate_book(copy.deepcopy(b),ex,True)['readyQuestions']==40
# Real complete fixture remains source-reviewed while only duplicated coverage links drift.
for axis in ['chapter','question']:
 for kind in ['missing','extra','duplicate']:
  bad=copy.deepcopy(b);rows=bad['coverage'][axis+'Rows'];ids=rows[0]['unitIds'];extra=bad['chapters'][-1]['units'][-1]['id']
  rows[0]['unitIds']=(ids[1:] if kind=='missing' else ids+[extra] if kind=='extra' else ids+[ids[0]])
  try:v.validate_book(bad,ex,True)
  except ValueError as err:assert axis+' coverage unitIds drift' in str(err)
  else:raise AssertionError(axis+' '+kind+' coverage drift was silently normalized')
for mutation in ['unit','question','chapter','answer','figure','changedfact','noevidence']:
 bad=copy.deepcopy(b)
 if mutation=='unit':bad['chapters'][0]['units'][0]['status']='draft'
 if mutation=='question':bad['questions'][0]['status']='draft'
 if mutation=='chapter':bad['coverage']['chapterRows'][0]['coverageStatus']='partial'
 if mutation=='answer':bad['coverage']['questionRows'][0]['sourceAnswerStatus']='unverified'
 if mutation=='figure':bad['questions'][0]['requiresImage']=True
 if mutation=='changedfact':bad['chapters'][0]['units'][0]['mechanism'][0]+=' altered after approval'
 if mutation=='noevidence':bad.pop('review',None)
 fails(bad)
b['questions'][0].update(requiresImage=True,imageStatus='verified');b['coverage']['questionRows'][0]['originalImageStatus']='verified'
b['review']['questionContentHashes'][b['questions'][0]['id']]=v.reviewed_item_hash(b['questions'][0])
assert v.validate_book(b,ex,True)['readyQuestions']==40
claims,_=v.numeric_claims(original);words=[c['statement'] for c in claims]
for expected in ['193 nm','81.7','1–2','6–12','數週','數月']:
 assert any(expected in x for x in words),expected+' was missed'
assert all(not x['field'].startswith('source') for x in claims)
`;
  execFileSync('python3',['-c',check],{cwd:path.join(__dirname,'..')});
 });
 await test('local PDF selection validates MIME/header, isolates books, links safe pages and never persists/uploads',async()=>{
  const created=[],revoked=[];
  class PdfURL extends URL{static createObjectURL(blob){assert.equal(blob.type,'application/pdf');const url='blob:https://example.test/local-'+(created.length+1);created.push({url,blob});return url;}static revokeObjectURL(url){revoked.push(url);}}
  const make=(text,type='application/pdf',name='own.pdf')=>{const blob=new Blob([text],{type});Object.defineProperty(blob,'name',{value:name});return blob;};
  const input=(id,file)=>({dataset:{book:id},files:[file],value:'fake-input-value'});
  const pdfFixture=JSON.parse(JSON.stringify(fixture));pdfFixture.chapters[0].sourceRefs[0].pdfPages.push(0,999999,1.5,'<invalid>');
  const b=moduleBoot(new Map(),'#textbook',pdfFixture,{URL:PdfURL});await b.mount();await b.action('book','bcsc-s07');const networkBefore=b.calls.length;
  assert(b.root.innerHTML.includes('版次與頁序尚未比對'));
  await b.api.__test.choosePdf(input('bcsc-s07',make('<html>unsafe</html>','text/html','pretend.pdf')));assert.equal(created.length,0);
  await b.api.__test.choosePdf(input('bcsc-s07',make('<html>unsafe</html>')));assert.equal(created.length,0);
  await b.api.__test.choosePdf(input('bcsc-s07',make('%PDF-1.7\nlocal fixture')));assert.equal(created.length,1);assert(b.root.innerHTML.includes('blob:https://example.test/local-1#page='));assert(b.root.innerHTML.includes('target="_blank" rel="noopener noreferrer"'));
  const previous=b.api.__test.localPdfs.get('bcsc-s07').url;
  await b.api.__test.choosePdf(input('bcsc-s07',make('%PDF-HTML','text/html')));assert.equal(created.length,1);assert.equal(b.api.__test.localPdfs.get('bcsc-s07').url,previous);assert.equal(revoked.length,0);
  await b.api.__test.choosePdf(input('bcsc-s08',make('%PDF-1.7\nsecond book')));assert.equal(created.length,2);assert.equal(b.api.__test.localPdfs.get('bcsc-s07').url,previous);assert(!b.root.innerHTML.includes('local-2#page='));
  await b.api.__test.choosePdf(input('bcsc-s07',make('%PDF-1.7\nreplacement','application/pdf','<private>.pdf')));assert.equal(created.length,3);assert.deepEqual(revoked,[previous]);assert(b.root.innerHTML.includes('&lt;private&gt;.pdf'));
  assert.equal(b.calls.length,networkBefore);assert.equal(b.progress.size,0);
  assert(!b.root.innerHTML.includes('#page=999999'));assert(!b.root.innerHTML.includes('#page=1.5'));assert(b.root.innerHTML.includes('&lt;invalid&gt;'));
  let resolve;const waiting={type:'application/pdf',name:'late.pdf',slice(){return {arrayBuffer:()=>new Promise(r=>{resolve=r;})};}};
  const pending=b.api.__test.choosePdf(input('bcsc-s07',waiting));b.windowHandlers.get('pagehide')();resolve(new TextEncoder().encode('%PDF-').buffer);await pending;assert.equal(created.length,3,'unload must invalidate pending file reads');assert.equal(b.api.__test.localPdfs.size,0);assert.deepEqual(revoked,[previous,'blob:https://example.test/local-3','blob:https://example.test/local-2']);b.windowHandlers.get('beforeunload')();assert.equal(revoked.length,3);
  const reload=moduleBoot(new Map(),'#textbook',fixture,{URL:PdfURL});await reload.mount();await reload.action('book','bcsc-s07');assert(reload.root.innerHTML.includes('尚未選擇原書'));assert(!reload.root.innerHTML.includes('blob:https://example.test/'));
 });
 await test('figure pages from the learner\'s own PDF show beside questions and units, with a load button and no persistence or upload',async()=>{
  const created=[];
  class PdfURL extends URL{static createObjectURL(blob){assert.equal(blob.type,'application/pdf');const url='blob:https://example.test/fig-'+(created.length+1);created.push(url);return url;}static revokeObjectURL(){}}
  const own=()=>{const blob=new Blob(['%PDF-1.7\nfigure fixture'],{type:'application/pdf'});Object.defineProperty(blob,'name',{value:'secret-volume.pdf'});return blob;};
  const input=id=>({dataset:{book:id},files:[own()],value:''});
  const q=fixture.questions[0],uid=q.unitIds[0],page=fixture.chapters.flatMap(c=>c.units).find(u=>u.id===uid).imageClues.find(i=>i.pdfPage).pdfPage;
  const store=new Map(),b=moduleBoot(store,'#textbook-'+q.id,fixture,{URL:PdfURL});await b.mount();const networkBefore=b.calls.length;
  assert(b.root.innerHTML.includes('class="tb-question-layout"'));assert(b.root.innerHTML.includes('原書圖頁 PDF p. '+page));assert(b.root.innerHTML.includes('data-tb-pdf data-book="bcsc-s07"'));assert(!b.root.innerHTML.includes('<iframe'));
  await b.api.__test.choosePdf(input('bcsc-s07'));
  assert(b.root.innerHTML.includes('<iframe src="blob:https://example.test/fig-1#page='+page+'"'));assert(b.root.innerHTML.includes('在新分頁開啟'));assert(/href="blob:https:\/\/example\.test\/fig-1#page=\d+" target="_blank" rel="noopener noreferrer"/.test(b.root.innerHTML));
  b.window.navigator={pdfViewerEnabled:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',platform:'iPhone',maxTouchPoints:5};await b.action('mode','questions');assert(!b.root.innerHTML.includes('<iframe'));assert(b.root.innerHTML.includes('#page='+page+'" target="_blank" rel="noopener noreferrer">在新分頁開啟'));delete b.window.navigator;
  await b.action('answer',q.id+'|'+q.correctIndex);await b.action('reveal',q.id);
  const saved=JSON.stringify([...store.entries()])+b.window.location.hash;assert(!saved.includes('blob:'));assert(!saved.includes('secret-volume'));assert(!saved.includes('#page='));assert.equal(b.calls.length,networkBefore);
  const multi=JSON.parse(JSON.stringify(fixture));multi.questions[0].requiresImage=true;multi.questions[0].sourceRefs=[{pdfPages:[300,0,9999]}];
  const m=moduleBoot(new Map(),'#textbook-'+q.id,multi,{URL:PdfURL});await m.mount();await m.api.__test.choosePdf(input('bcsc-s07'));assert(m.root.innerHTML.includes('#page=300"'));assert(!m.root.innerHTML.includes('#page=9999'));assert(!m.root.innerHTML.includes('#page=0'));
  await m.action('figure',q.id+'|bcsc-s07|'+page);assert(m.root.innerHTML.includes('<iframe src="blob:https://example.test/fig-2#page='+page+'"'));assert(!m.root.innerHTML.includes('<iframe src="blob:https://example.test/fig-2#page=300"'));
  const u=moduleBoot(new Map(),'#textbook-'+uid,fixture,{URL:PdfURL});await u.mount();const before=u.calls.length;assert(u.root.innerHTML.includes('在這裡顯示原書圖頁 p. '+page));assert(!u.root.innerHTML.includes('tb-figure-load'));
  const clue=fixture.chapters.flatMap(c=>c.units).find(x=>x.id===uid).imageClues.findIndex(i=>i.pdfPage);
  await u.action('unit-figure',uid+'|'+clue);assert(u.root.innerHTML.includes('tb-figure-load'));assert.equal(u.calls.length,before);
  await u.api.__test.choosePdf(input('bcsc-s07'));assert(u.root.innerHTML.includes('<iframe src="blob:https://example.test/fig-3#page='+page+'"'));
  await u.action('unit-figure',uid+'|'+clue);assert(!u.root.innerHTML.includes('<iframe'));await u.action('unit-figure','javascript:alert(1)');assert(!u.root.innerHTML.includes('<iframe'));assert.equal(u.progress.size,0);
 });
 const extraQuestion={...JSON.parse(JSON.stringify(fixture.questions[0])),id:'extra-20261020-q001',questionScope:'original-practice',bookId:'bcsc-s07',requiresImage:false,imageStatus:'not-applicable',status:'source-checked',readiness:'ready'};
 const extraFixture={schemaVersion:1,packId:'additional-20261020',origin:'original-extra-practice',notice:'全新原創病例練習，非原書題',questions:[extraQuestion]};
 await test('extra practice loads only on request and keeps the 13-volume 540-concept denominator',async()=>{
  const b=moduleBoot(new Map(),'#textbook',fixture,{extra:extraFixture});await b.mount();assert(b.root.innerHTML.includes('540 個原書題目概念'));assert.equal((b.root.innerHTML.match(/class="tb-book"/g)||[]).length,13);assert(!b.calls.some(x=>x.endsWith('additional-practice.json')));await b.action('extra');assert.equal(b.calls.filter(x=>x.endsWith('additional-practice.json')).length,1);assert(b.root.innerHTML.includes('本區額外 1 題'));assert(b.root.innerHTML.includes('自編原創練習'));assert(!b.root.innerHTML.includes('原書題號 undefined'));await b.action('library');assert(b.root.innerHTML.includes('540 個原書題目概念'));assert.equal((b.root.innerHTML.match(/class="tb-book"/g)||[]).length,13);
 });
 await test('extra practice uses the editorial table only on confirmed answers',async()=>{
  const q=extraQuestion,b=moduleBoot(new Map(),'#textbook-extra-'+q.id,fixture,{extra:extraFixture});
  const note='<p>編輯難度：測試</p>';
  b.window.OphTextbookBridge.difficultyNote=(id,pool)=>{assert.equal(id,q.id);assert.equal(pool,'extra');return note;};
  await b.mount();
  assert(!b.root.innerHTML.includes(note));
  await b.action('answer',q.id+'|'+q.correctIndex);
  assert(!b.root.innerHTML.includes(note));
  await b.action('reveal',q.id);
  assert(b.root.innerHTML.includes(note));
  await b.action('retry',q.id);
  assert(!b.root.innerHTML.includes(note));
 });
 await test('extra grading, shuffle, reveal and reload preserve source option indices in a separate namespace',async()=>{
  const store=new Map(),hash='#textbook-extra-'+extraQuestion.id,b=moduleBoot(store,hash,fixture,{extra:extraFixture});await b.mount();const order=Array.from(b.api.__test.optionOrder(extraQuestion));await b.action('answer',extraQuestion.id+'|'+extraQuestion.correctIndex);assert.equal(store.get('extra-question:'+extraQuestion.id).choice,extraQuestion.correctIndex);assert.equal(store.get('question:'+extraQuestion.id),undefined);await b.action('reveal',extraQuestion.id);assert(b.root.innerHTML.includes('答對了'));for(const option of extraQuestion.options)assert(b.root.innerHTML.includes(option.rationale));const c=moduleBoot(store,hash,fixture,{extra:extraFixture});await c.mount();assert.deepEqual(Array.from(c.api.__test.optionOrder(extraQuestion)),order);assert(c.root.innerHTML.includes('答對了'));await c.action('retry',extraQuestion.id);const wrong=(extraQuestion.correctIndex+1)%4;await c.action('answer',extraQuestion.id+'|'+wrong);await c.action('reveal',extraQuestion.id);assert(c.root.innerHTML.includes('先找出改變答案的線索'));assert.equal(store.get('extra-question:'+extraQuestion.id).choice,wrong);const draft=JSON.parse(JSON.stringify(extraFixture));draft.questions[0].readiness='draft';const d=moduleBoot(new Map(),hash,fixture,{extra:draft});await d.mount();await d.action('answer',extraQuestion.id+'|0');assert.equal(d.progress.size,0);
 });
 await test('extra practice opened in a fresh session loads its linked volume so figure clues appear',async()=>{
  const uid=extraQuestion.unitIds[0],page=fixture.chapters.flatMap(c=>c.units).find(u=>u.id===uid).imageClues.find(i=>i.pdfPage).pdfPage;
  const b=moduleBoot(new Map(),'#textbook-extra-'+extraQuestion.id,fixture,{extra:extraFixture});await b.mount();for(let i=0;i<6;i++)await new Promise(r=>setImmediate(r));
  assert.equal(b.calls.filter(x=>x.endsWith('bcsc-s07.json')).length,1,'the linked volume must be fetched once');assert(b.root.innerHTML.includes('class="tb-question-layout"'));assert(b.root.innerHTML.includes('原書圖頁 PDF p. '+page));assert(b.root.innerHTML.includes('data-tb-pdf data-book="bcsc-s07"'));assert(!b.root.innerHTML.includes('<iframe'));
 });
 await test('a rejected PDF explains itself beside the figure picker, including in extra practice',async()=>{
  class PdfURL extends URL{static createObjectURL(){return 'blob:https://example.test/msg-1';}static revokeObjectURL(){}}
  const bad=type=>({dataset:{book:'bcsc-s07'},files:[new Blob(['not a pdf'],{type})],value:''});
  const b=moduleBoot(new Map(),'#textbook-extra-'+extraQuestion.id,fixture,{URL:PdfURL,extra:extraFixture});await b.mount();for(let i=0;i<6;i++)await new Promise(r=>setImmediate(r));assert(b.root.innerHTML.includes('tb-figure-load'));
  await b.api.__test.choosePdf(bad('text/plain'));assert(b.root.innerHTML.includes('請選擇PDF檔案；原來的選檔仍保留。'));assert(b.root.innerHTML.includes('tb-figure-load'));assert(!b.root.innerHTML.includes('<iframe'));
  await b.api.__test.choosePdf(bad('application/pdf'));assert(b.root.innerHTML.includes('無法辨識PDF檔頭；原來的選檔仍保留。'));assert(!b.root.innerHTML.includes('請選擇PDF檔案'));
  await b.api.__test.choosePdf({dataset:{book:'bcsc-s07'},files:[new Blob(['%PDF-1.7 ok'],{type:'application/pdf'})],value:''});assert(!b.root.innerHTML.includes('原來的選檔仍保留'));assert(b.root.innerHTML.includes('<iframe src="blob:https://example.test/msg-1#page='));assert.equal(b.progress.size,0);
 });
 await test('extra practice opens its exact teaching unit without marking it as mastered',async()=>{
  const q=extraQuestion,b=moduleBoot(new Map(),'#textbook-extra-'+q.id,fixture,{extra:extraFixture});await b.mount();await b.action('answer',q.id+'|'+q.correctIndex);await b.action('reveal',q.id);assert(b.root.innerHTML.includes('data-tb-action="linked-unit"'));const uid=q.unitIds[0];await b.action('linked-unit',q.bookId+'|'+uid);assert.equal(b.window.location.hash,'#textbook-'+uid);assert(b.root.innerHTML.includes('id="'+uid+'"'));assert(!b.progress.has('unit:'+uid));const again=moduleBoot(new Map(),'#textbook-'+uid,fixture);await again.mount();assert(again.root.innerHTML.includes('id="'+uid+'"'));
 });
 await test('review filters retain a just-revealed correct answer until navigation so both source and extra reasoning stay readable',async()=>{
  const second={...extraQuestion,id:'extra-20261020-q002',stem:'Second private fixture '+extraQuestion.stem},pack={...extraFixture,questions:[extraQuestion,second]};
  for(const extra of [false,true]){const q=extra?extraQuestion:fixture.questions[0],next=extra?second:fixture.questions[1],hash=extra?'#textbook-extra-'+q.id:'#textbook-'+q.id,b=moduleBoot(new Map(),hash,fixture,{extra:pack});await b.mount();await b.filter('review');await b.action('answer',q.id+'|'+q.correctIndex);await b.action('reveal',q.id);assert(b.root.innerHTML.includes(q.stem));assert(b.root.innerHTML.includes(q.options[0].rationale));assert(b.progress.get((extra?'extra-question:':'question:')+q.id).revealed);await b.action('question',next.id);assert(b.root.innerHTML.includes(next.stem));assert(!b.root.innerHTML.includes('<h2>'+q.stem+'</h2>'));await b.filter('all');assert(b.root.innerHTML.includes(q.stem));}
 });
 // Reuse the existing app harness to exercise real restore/import/cloud validation before any textbook JSON is fetched.
 const helper=fs.readFileSync(path.join(__dirname,'test-progress-sync.cjs'),'utf8');
 const setup=helper.slice(0,helper.indexOf('(async () => {')).replace('globalThis.__qa={D,S,','globalThis.__qa={bridge:window.OphTextbookBridge,D,S,');
 const checks=`(async()=>{
  const extra='textbook:extra-question:extra-20261020-q120',key='textbook:question:bcsc-s13-rq040',rating='textbook:unit:bcsc-s13-ch010-u01',at='2026-10-20T00:00:00.000Z';
  const local=new MemoryStorage(),github=fakeGitHub();
  local.setItem('oph-prep:progress-v3',JSON.stringify({format:'ophthalmology-prep-progress-v3',exportedAt:at,entries:{[extra]:{choice:3,revealed:true,at},[key]:{choice:2,revealed:true,at},[rating]:{rating:'known',at}},meta:{}}));
  const a=boot({local,session:new MemoryStorage(),github,hash:'#textbook-bcsc-s13-rq040'});a.windowHandlers.get('load')();
  assert.equal(a.qa.S.tab,'textbook');assert.equal(a.qa.entries[key].choice,2);assert.equal(a.qa.entries[extra].choice,3);assert.equal(a.qa.entries[rating].rating,'known');
  for(const version of ['v1','v2','v3']){a.qa.mergeProgress({format:'ophthalmology-prep-progress-'+version,entries:{[extra]:{choice:2,revealed:true,at:'2026-10-21T00:00:00.000Z'},[key]:{choice:1,revealed:true,at:'2026-10-21T00:00:00.000Z'}},meta:{}});assert.equal(a.qa.entries[key].choice,1);assert.equal(a.qa.entries[extra].choice,2);}
  a.qa.bridge.write('unit','bcsc-s13-ch010-u01',{rating:'review',edition:'2024–2025'});await a.runTimers(t=>t.ms===400);
  const reload=boot({local,session:new MemoryStorage(),github});assert.equal(reload.qa.entries[rating].rating,'review');assert.equal(reload.qa.entries[extra].choice,2);
  const bad=a.qa.mergeProgress({format:'ophthalmology-prep-progress-v3',entries:{'textbook:question:bcsc-s13-rq999':{choice:7,at},'textbook:unit:bcsc-s13-rq040':{rating:'known',at}},meta:{}});assert.equal(bad.skipped,2);
  github.add('me/p','tok');a.action('tab','sync');a.type('sync-owner','me');a.type('sync-repo','p');a.type('sync-token','tok');a.action('sync-connect');await a.settle();assert(JSON.parse(github.repos.get('me/p').file.text).entries[key]);assert.equal(JSON.parse(github.repos.get('me/p').file.text).entries[extra].choice,2);
 })()`;
 await test('v1/v2/v3 imports, device reload and private cloud sync preserve unloaded-volume progress',async()=>{
  const context={require,__dirname,process:{argv:[],exit(){throw Error('unexpected exit');}},console:{log(){}},Buffer,setImmediate,URL,Blob,TextEncoder,TextDecoder,Uint8Array,atob,btoa,setTimeout,clearTimeout};vm.createContext(context);await vm.runInContext(setup+checks,context);
 });
 await test('inline SVG diagrams render inside chapter reading mode with zoom and deep-link navigation',async()=>{
  const s01=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/bcsc-s01.json'),'utf8'));
  const atlasPack=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/visual-atlas.json'),'utf8'));
  const s01Atlas=atlasPack.volumes.find(v=>v.bookId==='bcsc-s01');
  const au=s01Atlas.units[0],cid=au.chapterIds[0];
  for(const u of s01Atlas.units)if(u.chapterIds.includes(cid))delete u.unitIds;
  const b=moduleBoot(new Map(),'#textbook-'+cid,s01,{atlas:atlasPack});
  await b.mount();
  assert.equal(typeof b.window.OphTextbookAtlas.unitsForChapter,'function');
  assert.equal(typeof b.window.OphTextbookAtlas.inlineChapterHtml,'function');
  assert(b.window.OphTextbookAtlas.unitsForChapter('bcsc-s01',cid).some(x=>x.id===au.id));
  assert(b.root.innerHTML.includes('原創圖解 '+s01Atlas.units.length+' 個'));
  assert(b.root.innerHTML.includes('class="tb-chapter-visuals"'));
  assert(b.root.innerHTML.includes('data-inline-atlas="'+au.id+'" data-expanded="false"'));
  assert(b.root.innerHTML.includes('<svg xmlns="http://www.w3.org/2000/svg"'));
  assert(b.root.innerHTML.includes(au.title));
  assert(b.root.innerHTML.includes('讀圖標記與決策步驟'));
  assert(b.root.innerHTML.includes(au.figureReading[0].label));
  assert(b.root.innerHTML.includes(au.decisionSteps[0].condition));
  await b.action('inline-atlas-zoom',au.id);
  assert(b.root.innerHTML.includes('data-inline-atlas="'+au.id+'" data-expanded="true"'));
  assert(b.root.innerHTML.includes('class="atlas-svg-scroll is-zoomed"'));
  assert(b.root.innerHTML.includes('標準尺寸'));
  await b.action('inline-atlas-zoom',au.id);
  assert(b.root.innerHTML.includes('data-inline-atlas="'+au.id+'" data-expanded="false"'));
  await b.action('open-atlas-unit',au.id);
  assert.equal(b.window.location.hash,'#textbook-atlas-bcsc-s01-'+au.id);
  assert(b.root.innerHTML.includes('class="atlas-lesson"'));
  assert(b.root.innerHTML.includes(au.title));
  // Graceful fallback when visual-atlas.json is unavailable
  const offline=moduleBoot(new Map(),'#textbook-'+cid,s01,{atlas:false});
  await offline.mount();
  assert(offline.root.innerHTML.includes('原創醫學圖解'));
  assert(!offline.root.innerHTML.includes('class="tb-chapter-visuals"'));
 });
 await test('atlas figure with unitIds renders inline inside bcsc-s01-ch002-u01, stays expanded in digest mode and never duplicates at chapter top',async()=>{
  const s01=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/bcsc-s01.json'),'utf8'));
  const atlasPack=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/visual-atlas.json'),'utf8'));
  const s01Atlas=atlasPack.volumes.find(v=>v.bookId==='bcsc-s01');
  const unitBound=s01Atlas.units[0],chapterWide=s01Atlas.units[1];
  for(const u of s01Atlas.units){
   if(u!==unitBound&&u!==chapterWide)u.chapterIds=u.chapterIds.filter(id=>id!=='bcsc-s01-ch002');
  }
  unitBound.chapterIds=['bcsc-s01-ch002'];
  unitBound.unitIds=['bcsc-s01-ch002-u01'];
  chapterWide.chapterIds=['bcsc-s01-ch002'];
  delete chapterWide.unitIds;
  const ch2=s01.chapters.find(c=>c.id==='bcsc-s01-ch002');
  ch2.units[0].memoryAid={
   oneLiner:'臨床研究設計秒懂核心',
   mnemonic:'RCT-BIAS',
   visualFlow:[{step:'族群設定',detail:'納入排除'},{step:'隨機分派',detail:'平衡干擾'},{step:'結果判讀',detail:'信賴區間'}],
   examTrigger:'看到觀察性研究先找混雜因子'
  };
  const b=moduleBoot(new Map(),'#textbook-bcsc-s01-ch002',s01,{atlas:atlasPack});
  await b.mount();
  const html=b.root.innerHTML;
  const u01Start=html.indexOf('<article class="tb-unit" id="bcsc-s01-ch002-u01">');
  const u02Start=html.indexOf('<article class="tb-unit" id="bcsc-s01-ch002-u02">');
  assert(u01Start>0&&u02Start>u01Start,'expected ch002 u01 and u02 articles to render');
  const beforeUnits=html.slice(0,u01Start);
  const u01Block=html.slice(u01Start,u02Start);
  const afterU01=html.slice(u02Start);
  // Chapter-wide figure renders at chapter top; unit-bound figure does NOT render at chapter top
  assert(beforeUnits.includes('class="tb-chapter-visuals"'));
  assert(beforeUnits.includes('data-inline-atlas="'+chapterWide.id+'"'));
  assert(!beforeUnits.includes('data-inline-atlas="'+unitBound.id+'"'),'unit-bound figure must not appear at chapter top');
  // Unit-bound figure renders inside u01 right after memoryAid, and nowhere in u02+
  assert(u01Block.includes('class="atlas-inline-wrap atlas-unit-inline-wrap"'));
  assert(u01Block.includes('data-inline-atlas="'+unitBound.id+'"'));
  assert(u01Block.includes('<svg xmlns="http://www.w3.org/2000/svg"'));
  assert(u01Block.includes('讀圖重點與臨床決策步驟'));
  assert(u01Block.includes('開啟完整圖解與臨床問答 →'));
  assert(u01Block.indexOf('class="tb-memory-card"')<u01Block.indexOf('atlas-unit-inline-wrap'),'unit inline figure should follow memoryAid');
  assert(!afterU01.includes('data-inline-atlas="'+unitBound.id+'"'),'unit-bound figure must not appear in other units');
  assert.equal((html.match(new RegExp('data-inline-atlas="'+unitBound.id+'"','g'))||[]).length,1,'exact single render on page');
  // Zoom works on unit-embedded card
  await b.action('inline-atlas-zoom',unitBound.id);
  assert(b.root.innerHTML.includes('data-inline-atlas="'+unitBound.id+'" data-expanded="true"'));
  await b.action('inline-atlas-zoom',unitBound.id);
  // Digest mode keeps unit-embedded SVG card expanded outside .tb-digest-fold
  await b.action('read-style','digest');
  const digestHtml=b.root.innerHTML;
  const dU01=digestHtml.slice(digestHtml.indexOf('<article class="tb-unit" id="bcsc-s01-ch002-u01">'),digestHtml.indexOf('<article class="tb-unit" id="bcsc-s01-ch002-u02">'));
  assert(dU01.includes('class="tb-digest-fold"'));
  assert(dU01.indexOf('atlas-unit-inline-wrap')<dU01.indexOf('class="tb-digest-fold"'),'unit inline SVG stays visible before folded long-text sections in digest mode');
  assert.equal((digestHtml.match(new RegExp('data-inline-atlas="'+unitBound.id+'"','g'))||[]).length,1);
  // Open full atlas lesson from unit-embedded card
  await b.action('open-atlas-unit',unitBound.id);
  assert.equal(b.window.location.hash,'#textbook-atlas-bcsc-s01-'+unitBound.id);
  assert(b.root.innerHTML.includes('class="atlas-lesson"'));
 });
 await test('chapter studyGuide, unit quick-jump pills, unit memoryAid flowchart and digest reading toggle render and escape HTML safely',async()=>{
  const enriched=JSON.parse(JSON.stringify(fixture));
  const ch=enriched.chapters[0];
  if(ch.units.length<2){
   const u2=JSON.parse(JSON.stringify(ch.units[0]));u2.id=ch.id+'-u02';u2.title='第二單元快速跳轉測試';ch.units.push(u2);
  }
  ch.studyGuide={
   chapterTagline:'全章一句話總結 <script>alert(1)</script>',
   masterMnemonics:[{label:'核心口訣 <b>標籤</b>',formula:'A + B → C',meaning:'把機轉濃縮成秒記公式'}],
   quickContrasts:[{pair:'情況甲 vs 情況乙',rule:'看瞳孔與眼底秒分 <img src=x onerror=alert(2)>'}]
  };
  ch.units[0].memoryAid={
   oneLiner:'一句話秒懂核心概念 <svg onload=alert(3)>',
   mnemonic:'FAST-EYE 口訣',
   visualFlow:[
    {step:'起始誘因 <script>x</script>',detail:'血管或壓力變化'},
    {step:'關鍵轉折',detail:'組織缺血或水腫'},
    {step:'臨床表徵',detail:'出現典型視力與視野變化'}
   ],
   examTrigger:'題幹出現關鍵轉折詞時優先考慮此診斷'
  };
  const b=moduleBoot(new Map(),'#textbook-'+ch.id,enriched);
  await b.mount();
  assert(b.root.innerHTML.includes('學習視圖：'));
  assert(b.root.innerHTML.includes('class="tb-study-guide"'));
  assert(b.root.innerHTML.includes('全章一句話總結 &lt;script&gt;alert(1)&lt;/script&gt;'));
  assert(b.root.innerHTML.includes('A + B → C'));
  assert(b.root.innerHTML.includes('看瞳孔與眼底秒分 &lt;img src=x onerror=alert(2)&gt;'));
  assert(b.root.innerHTML.includes('class="tb-memory-card"'));
  assert(b.root.innerHTML.includes('一句話秒懂核心概念 &lt;svg onload=alert(3)&gt;'));
  assert(b.root.innerHTML.includes('FAST-EYE 口訣'));
  assert(b.root.innerHTML.includes('class="tb-visual-flow"'));
  assert((b.root.innerHTML.match(/class="tb-vf-node"/g)||[]).length>=3);
  assert(b.root.innerHTML.includes('起始誘因 &lt;script&gt;x&lt;/script&gt;'));
  assert(b.root.innerHTML.includes('題幹出現關鍵轉折詞時優先考慮此診斷'));
  assert(!b.root.innerHTML.includes('<script>'));
  assert(!b.root.innerHTML.includes('<img src=x'));
  assert(!b.root.innerHTML.includes('<svg onload='));
  assert(!b.root.innerHTML.includes('class="tb-digest-fold"'),'full mode keeps all domains expanded');
  // Quick-jump pill updates hash and scrolls unit into view
  const secondUnit=ch.units[1];
  assert(b.root.innerHTML.includes('2. '+secondUnit.title));
  await b.action('jump-unit',secondUnit.id);
  assert.equal(b.window.location.hash,'#textbook-'+secondUnit.id);
  assert(b.scrolled.some(s=>s.sel==='#'+secondUnit.id));
  // Switch to 圖解速記 (digest) mode
  await b.action('read-style','digest');
  assert(b.root.innerHTML.includes('data-tb-action="read-style" data-value="digest" aria-pressed="true"'));
  assert(b.root.innerHTML.includes('class="tb-digest-fold"'));
  assert(b.root.innerHTML.includes('展開詳讀：機轉與因果'));
  assert(b.root.innerHTML.includes('展開詳讀：看到什麼，代表什麼'));
  assert(b.root.innerHTML.includes('展開詳讀：分層處置與理由'));
  assert(!b.root.innerHTML.includes('展開詳讀：鑑別與分辨線索'),'differential stays open in digest mode');
  assert(b.root.innerHTML.includes('class="tb-memory-card"'),'memoryAid stays open in digest mode');
  assert(b.root.innerHTML.includes('class="tb-recall"'),'active recall stays open in digest mode');
  await b.action('read-style','full');
  assert(!b.root.innerHTML.includes('class="tb-digest-fold"'));
 });
 await test('validate-textbook.py validates optional studyGuide and memoryAid schemas, hashes and numeric claims',async()=>{
  const {execFileSync}=require('node:child_process');
  const check=`import copy,importlib.util,json
from pathlib import Path
p=Path('scripts/validate-textbook.py');sp=importlib.util.spec_from_file_location('v',p);v=importlib.util.module_from_spec(sp);sp.loader.exec_module(v)
m=json.loads(Path('content/textbook-manifest.json').read_text());original=json.loads(Path('content/textbook-depth/bcsc-s13.json').read_text());ex=m['books'][12]
b=copy.deepcopy(original)
b['chapters'][0]['studyGuide']={'chapterTagline':'屈光核心 193 nm 準分子雷射','masterMnemonics':[{'label':'波長','formula':'ArF = 193 nm','meaning':'角膜基質切削'}],'quickContrasts':[{'pair':'LASIK vs PRK','rule':'基質床厚度至少 250 μm'}]}
u=b['chapters'][0]['units'][0]
u['memoryAid']={'oneLiner':'術前殘餘基質床門檻 >= 250 μm','mnemonic':'RSB-250','visualFlow':[{'step':'測量角膜全厚','detail':'確認中央厚度'},{'step':'扣除瓣厚與切削量','detail':'計算殘餘厚度'},{'step':'決定術式','detail':'不足時改選表層或晶體手術'}],'examTrigger':'角膜薄或曲率不規則時避開過深切削'}
# Must fail before updating unitContentHashes (proves hash protection covers memoryAid)
try:
 v.validate_book(copy.deepcopy(b),ex,True)
 raise AssertionError('unhashed memoryAid change should fail')
except ValueError as err:
 assert 'teaching changed after independent review' in str(err)
b['review']['unitContentHashes'][u['id']]=v.reviewed_item_hash(u)
assert v.validate_book(copy.deepcopy(b),ex,True)['taughtChapters']==len(b['chapters'])
claims,_=v.numeric_claims(b)
assert any(c['kind']=='chapter' and c['field'].startswith('studyGuide') and '250' in c['statement'] for c in claims)
assert any(c['kind']=='unit' and c['field'].startswith('memoryAid') and '250' in c['statement'] for c in claims)
for mutate in [
 lambda x:x['chapters'][0]['studyGuide'].pop('quickContrasts'),
 lambda x:x['chapters'][0]['studyGuide'].update(masterMnemonics=[]),
 lambda x:x['chapters'][0]['units'][0]['memoryAid'].update(visualFlow=[{'step':'1','detail':'a'},{'step':'2','detail':'b'}]),
 lambda x:x['chapters'][0]['units'][0]['memoryAid'].update(extraKey='nope'),
]:
 bad=copy.deepcopy(b);mutate(bad)
 if 'unitContentHashes' in bad.get('review',{}):bad['review']['unitContentHashes'][u['id']]=v.reviewed_item_hash(bad['chapters'][0]['units'][0])
 try:
  v.validate_book(bad,ex,True)
  raise AssertionError('malformed studyGuide/memoryAid should fail')
 except ValueError:
  pass
`;
  execFileSync('python3',['-c',check],{cwd:path.join(__dirname,'..')});
 });
 await test('formatRich and formatBullet escape XSS payloads before converting **bold**, `code`, lead-in colons and （1）（2） substeps while leaving clinicalUpdates untouched',async()=>{
  const b=moduleBoot();
  const {formatRich,formatBullet}=b.api.__test;
  const xssRich=formatRich('重點 **<script>alert(1)</script> 角膜基質** 搭配 `<img src=x onerror=alert(2)> RSB >= 250`：（1）第一項 <svg onload=alert(3)>；（2）第二項 **安全門檻**');
  assert(!xssRich.includes('<script>'));
  assert(!xssRich.includes('<img src=x'));
  assert(!xssRich.includes('<svg onload='));
  assert(xssRich.includes('<strong>&lt;script&gt;alert(1)&lt;/script&gt; 角膜基質</strong>'));
  assert(xssRich.includes('<code class="tb-formula-chip">&lt;img src=x onerror=alert(2)&gt; RSB &gt;= 250</code>'));
  assert(xssRich.includes('<span class="tb-substeps"><span class="tb-substep">（1）第一項 &lt;svg onload=alert(3)&gt;；</span><span class="tb-substep">（2）第二項 <strong>安全門檻</strong></span></span>'));
  const xssBullet=formatBullet('角膜預算 <img onerror=alert(9)>：**PTA < 40%** 與 `RSB >= 300 μm`');
  assert(!xssBullet.includes('<img onerror='));
  assert(xssBullet.startsWith('<strong class="tb-lead-term">角膜預算 &lt;img onerror=alert(9)&gt;：</strong>'));
  assert(xssBullet.includes('<strong>PTA &lt; 40%</strong>'));
  assert(xssBullet.includes('<code class="tb-formula-chip">RSB &gt;= 300 μm</code>'));
  const bracketBullet=formatBullet('【關鍵陷阱 <script>x</script>】：切勿忽略後角膜高度');
  assert(bracketBullet.startsWith('<strong class="tb-lead-term">【關鍵陷阱 &lt;script&gt;x&lt;/script&gt;】：</strong>'));
  assert(!formatBullet('https://example.test：網址開頭不應被包成導語').includes('tb-lead-term'));
  assert(!formatBullet('這是一段超過二十八個字元的超長前導敘述所以不應該被當成簡短標題導語來加粗處理：後續內文').includes('tb-lead-term'));
  // Ensure clinicalUpdates statement keeps exact raw text without formatRich/formatBullet mutation
  const updBook=JSON.parse(JSON.stringify(fixture));
  updBook.chapters[0].units[0].clinicalUpdates=[{statement:'保留原始 **星號** 與 `反引號` 字串不轉換',source:{title:'AAO PPP',url:'https://example.test/ppp',checkedAt:'2026-11-01'}}];
  const m=moduleBoot(new Map(),'#textbook-'+updBook.chapters[0].id,updBook);
  await m.mount();
  assert(m.root.innerHTML.includes('<p>保留原始 **星號** 與 `反引號` 字串不轉換</p>'));
 });
 await test('calculationChecks renders .tb-calc-box with human-readable ×/÷/−/² math on bcsc-s13-ch002 and bcsc-s01-ch002 and folds cleanly in digest mode',async()=>{
  const s13=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/bcsc-s13.json'),'utf8'));
  const s01=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/bcsc-s01.json'),'utf8'));
  const css=fs.readFileSync(path.join(__dirname,'textbook-depth.css'),'utf8');
  assert.match(css,/\.tb-visual-flow\{[^}]*display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\);gap:14px/);
  assert(!css.includes('tb-vf-node:not(:last-child)::after'),'floating arrow pseudo-element should be removed from visualFlow');
  const b13=moduleBoot(new Map(),'#textbook-bcsc-s13-ch002',s13);
  await b13.mount();
  assert.equal(b13.api.__test.prettyExpr('5*6**2/3'),'5 × 6² ÷ 3');
  const h13=b13.root.innerHTML;
  assert(h13.includes('class="tb-calc-box"'));
  assert(h13.includes('<h5>臨床公式與數值驗算</h5>'));
  assert(h13.includes('43.0 − 12 × 0.8'));
  assert(h13.includes(' = <strong>33.4</strong>'));
  assert(h13.includes('(120 + 90) ÷ 500 × 100'));
  assert(h13.includes(' = <strong>42</strong>'));
  assert(h13.includes('500 − 120 − 90'));
  assert(h13.includes(' = <strong>290</strong>'));
  assert(h13.includes('class="tb-clues tb-pitfalls"'));
  assert(h13.includes('✗ 常見誤區')&&h13.includes('✓ 臨床正解'));
  assert(h13.includes('class="tb-recall-item"')&&h13.includes('快問 1')&&h13.includes('解析 1'));
  assert(h13.includes('class="tb-substeps"'));
  await b13.action('read-style','digest');
  const d13=b13.root.innerHTML;
  assert(d13.includes('展開詳讀：機轉與因果'));
  assert(d13.indexOf('展開詳讀：機轉與因果')<d13.indexOf('class="tb-calc-box"'),'calc box stays folded inside 機轉與因果 in digest mode');
  const b01=moduleBoot(new Map(),'#textbook-bcsc-s01-ch002',s01);
  await b01.mount();
  const h01=b01.root.innerHTML;
  assert(h01.includes('class="tb-calc-box"'));
  assert(h01.includes('18 ÷ (18 + 2)'));
  assert(h01.includes(' = <strong>0.9</strong>'));
  assert(h01.includes('(10 ÷ 200) ÷ (20 ÷ 200)'));
  assert(h01.includes(' = <strong>0.5</strong>'));
  const s03=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/bcsc-s03.json'),'utf8'));
  const b03=moduleBoot(new Map(),'#textbook-bcsc-s03-ch002',s03);
  await b03.mount();
  assert(b03.root.innerHTML.includes(' = <strong>0.000305</strong>'),'small Airy-disc expected value preserves significant digits');
  const s11=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/bcsc-s11.json'),'utf8'));
  const b11=moduleBoot(new Map(),'#textbook-bcsc-s11-ch010',s11);
  await b11.mount();
  assert(b11.root.innerHTML.includes(' = <strong>0.00025</strong>'),'small incidence ratio preserves significant digits');
 });
 await test('bilingual Traditional Chinese chapter subtitles render across all 10 chapters of bcsc-s13 including Patient Evaluation',async()=>{
  const s13=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/bcsc-s13.json'),'utf8'));
  const b=moduleBoot(new Map(),'#textbook-bcsc-s13-ch002',s13);
  await b.mount();
  const map=b.api.__test.CHAPTER_ZH_TITLES;
  assert.equal(Object.keys(map).length,10);
  for(const ch of s13.chapters){
   assert(typeof map[ch.id]==='string'&&map[ch.id].length>=10,'missing zh subtitle for '+ch.id);
  }
  assert(b.root.innerHTML.includes('<h2>Patient Evaluation</h2>'));
  assert(b.root.innerHTML.includes('<p class="tb-chapter-zh">屈光手術術前評估：目標屈光設定、擴張風險篩檢與組織安全預算</p>'));
  await b.action('chapter','bcsc-s13-ch001');
  assert(b.root.innerHTML.includes('<h2>The Science of Refractive Surgery</h2>'));
  assert(b.root.innerHTML.includes('<p class="tb-chapter-zh">'+map['bcsc-s13-ch001']+'</p>'));
 });
 await test('multi-unit inline atlas cards, chapter/question clinicalUpdates, and Hard explanations/sourceRefs never duplicate on BCSC pages (Issue #185)',async()=>{
  const s01=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/bcsc-s01.json'),'utf8'));
  const s02=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/bcsc-s02.json'),'utf8'));
  const s06=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/bcsc-s06.json'),'utf8'));
  const s10=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/bcsc-s10.json'),'utf8'));
  const s13=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/bcsc-s13.json'),'utf8'));
  const atlasPack=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/visual-atlas.json'),'utf8'));
  const realExtra=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/additional-practice.json'),'utf8'));
  const realHard=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/textbook-depth/advanced-practice.json'),'utf8'));
  const escHtml=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const countSub=(hay,needle)=>hay.split(needle).length-1;

  // 1. Multi-unit atlas cards on bcsc-s01-ch009 (atlas-s01-25 bound to u02,u04,u05; atlas-s01-12 bound to u03,u04)
  const ch9=moduleBoot(new Map(),'#textbook-bcsc-s01-ch009',s01,{atlas:atlasPack,studyBridge:{read(){return null;},save(){}}});
  await ch9.mount();
  const h9=ch9.root.innerHTML;
  assert.equal((h9.match(/data-inline-atlas="atlas-s01-25"/g)||[]).length,1,'atlas-s01-25 must render once across u02/u04/u05');
  assert.equal((h9.match(/data-atlas-srs-item="atlas-s01-25-case"/g)||[]).length,1,'atlas-s01-25-case SRS details must render once');
  assert.equal((h9.match(/data-inline-atlas="atlas-s01-12"/g)||[]).length,1,'atlas-s01-12 must render once across u03/u04');
  assert.equal((h9.match(/data-atlas-srs-item="atlas-s01-12-case"/g)||[]).length,1,'atlas-s01-12-case SRS details must render once');
  assert(!h9.includes('data-unit-atlas="bcsc-s01-ch009-u04"'),'u04 must not emit an empty data-unit-atlas wrapper after deduplication');
  assert(!h9.includes('data-unit-atlas="bcsc-s01-ch009-u05"'),'u05 must not emit an empty data-unit-atlas wrapper after deduplication');
  // Standalone 2-argument call still returns cards normally without seenSet
  const standaloneU04=ch9.window.OphTextbookAtlas.renderInlineUnitCards('bcsc-s01','bcsc-s01-ch009-u04');
  assert(standaloneU04.includes('data-inline-atlas="atlas-s01-12"')&&standaloneU04.includes('data-inline-atlas="atlas-s01-25"'));
  assert.equal(ch9.window.OphTextbookAtlas.renderInlineUnitCards('bcsc-s01','bcsc-s01-ch009-u04',new Set(),new Set(['atlas-s01-12','atlas-s01-25'])),'');

  // 2. Chapter clinicalUpdates deduplication on ch009 & ch006, while preserving unit-only updates on ch003-u05
  for(const cu of s01.clinicalUpdates.filter(x=>x.chapterIds?.includes('bcsc-s01-ch009'))){
   assert.equal(countSub(h9,escHtml(cu.statement)),1,'ch009 clinicalUpdate must render once: '+cu.source.url);
  }
  await ch9.action('chapter','bcsc-s01-ch006');
  const h6=ch9.root.innerHTML;
  for(const cu of s01.clinicalUpdates.filter(x=>x.chapterIds?.includes('bcsc-s01-ch006'))){
   assert.equal(countSub(h6,escHtml(cu.statement)),1,'ch006 clinicalUpdate must render once: '+cu.source.url);
  }
  await ch9.action('chapter','bcsc-s01-ch003');
  const h3=ch9.root.innerHTML;
  const u305Stmt=s01.chapters.find(c=>c.id==='bcsc-s01-ch003').units.find(u=>u.id==='bcsc-s01-ch003-u05').clinicalUpdates[0].statement;
  assert.equal(countSub(h3,escHtml(u305Stmt)),1,'unit-only clinicalUpdate on bcsc-s01-ch003-u05 still renders once');

  // 3. Question clinicalUpdates deduplication on revealed bcsc-s01-rq005
  const rq5=s01.questions.find(q=>q.id==='bcsc-s01-rq005');
  const rq5Stmt=escHtml(rq5.clinicalUpdates[0].statement);
  const qb=moduleBoot(new Map(),'#textbook-bcsc-s01-rq005',s01);
  await qb.mount();
  assert.equal(countSub(qb.root.innerHTML,rq5Stmt),1,'pre-reveal bcsc-s01-rq005 renders clinicalUpdate once');
  await qb.action('answer',rq5.id+'|'+rq5.correctIndex);
  await qb.action('reveal',rq5.id);
  assert.equal(countSub(qb.root.innerHTML,rq5Stmt),1,'revealed bcsc-s01-rq005 renders clinicalUpdate once (no .tb-feedback duplicate)');
  assert.equal((qb.root.innerHTML.match(/class="tb-clinical-updates"/g)||[]).length,1);

  // 4. Hard questions in #textbook-extra: Type A (q013), Type B (q055), Type C (q059) + single curriculum sourceRefs
  const books={'bcsc-s01':s01,'bcsc-s02':s02,'bcsc-s06':s06,'bcsc-s10':s10,'bcsc-s13':s13};
  const q13=realHard.questions.find(q=>q.id==='extra-20261022-q013');
  const q55=realHard.questions.find(q=>q.id==='extra-20261022-q055');
  const q59=realHard.questions.find(q=>q.id==='extra-20261022-q059');

  const x13=moduleBoot(new Map(),'#textbook-extra-extra-20261022-q013',s13,{extra:realExtra,advanced:realHard,books});
  await x13.mount();
  await x13.action('answer',q13.id+'|'+q13.correctIndex);
  await x13.action('reveal',q13.id);
  const hq13=x13.root.innerHTML;
  assert(/<section class="tb-feedback"><h3>[^<]*<\/h3><section class="advanced-native-reasoning">/.test(hq13),'Type-A q013 omits redundant .tb-feedback > p before .advanced-native-reasoning');
  assert.equal(countSub(hq13,escHtml(q13.decisiveDiscriminator)),1,'q013 decisiveDiscriminator renders once');
  assert.equal(countSub(hq13,escHtml(q13.reasoningSteps[0])),1,'q013 reasoningSteps[0] renders once');
  assert(!hq13.includes('原創考點來源：'),'#textbook-extra omits duplicate 原創考點來源 line');
  assert.equal(countSub(hq13,'PDF p. 131、132、133、137、138、139'),1,'q013 curriculum PDF pages render once');
  assert(hq13.includes('https://pubmed.ncbi.nlm.nih.gov/20534929/'),'q013 externalRefs remain visible');

  const x55=moduleBoot(new Map(),'#textbook-extra-extra-20261022-q055',s06,{extra:realExtra,advanced:realHard,books});
  await x55.mount();
  await x55.action('answer',q55.id+'|'+q55.correctIndex);
  await x55.action('reveal',q55.id);
  const hq55=x55.root.innerHTML;
  assert(hq55.includes('<p>「額外近視移位」是隨機試驗群組比較得到的因果估計；這個合成病例前後變得更近視，不能單憑個案前後差就全部歸因於overminus。</p>'),'Type-B q055 keeps unique core sentence in .tb-feedback > p');
  assert.equal(countSub(hq55,escHtml(q55.reasoningSteps[0])),1,'Type-B q055 does not repeat reasoningSteps prefix');
  assert.equal(countSub(hq55,escHtml(q55.decisiveDiscriminator)),1,'Type-B q055 does not repeat decisiveDiscriminator');
  assert(!hq55.includes('原創考點來源：'));
  assert(hq55.includes('https://pubmed.ncbi.nlm.nih.gov/33662112/'));

  const x59=moduleBoot(new Map(),'#textbook-extra-extra-20261022-q059',s02,{extra:realExtra,advanced:realHard,books});
  await x59.mount();
  await x59.action('answer',q59.id+'|'+q59.correctIndex);
  await x59.action('reveal',q59.id);
  const hq59=x59.root.innerHTML;
  assert(hq59.includes('<p>'+escHtml(q59.explanation)+'</p>'),'Type-C q059 keeps its full distinct explanation');
  assert(!hq59.includes('原創考點來源：'));
  assert.equal(countSub(hq59,'PDF p. 236、237、238、270、271'),1);
 });
 const failed=results.filter(x=>!x.pass);console.log(JSON.stringify({passed:results.length-failed.length,failed:failed.length,results},null,2));if(failed.length)process.exitCode=1;
})();
