/* layout-shell:start */
// 2026-11 layout: grouped rail, one specialty switcher, the 今日 home, the interview reference column and the phone tab bar.
// Injected by scripts/apply-layout.py into the application script; edit this file, then run the script.
const NAV_LAYOUT=[['',['today','tutor']],['閱讀',['notebook','textbook','cram']],['筆試',['quiz','study','advanced']],['面試',['interview','pbl','workflow','workshop','map','project']],['我的',['schedule','progress','plan','links','sync']]];
// 'tutor' (蘇格拉底家教) sits right under 今日 so it is easy to find; see scripts/apply-tutor.py.
// 'learn' is the chapter page itself: it opens from 章節教材, so it gets no second rail entry.
const NAV_HIDDEN=new Set(['learn']);
// The 12 early quick-review topics now live inside the chapter that teaches them (ophthalmology only).
const LEGACY_TOPICS={examination:'notes-01',optics:'notes-02','red-eye':'notes-14','vision-loss':'notes-14',trauma:'notes-05',glaucoma:'notes-07','vascular-retina':'notes-10','retina-macula':'notes-10',neuro:'notes-03',diplopia:'notes-04',pediatric:'notes-04',cataract:'notes-06'};
const TABBAR=[['today','今日',['today']],['notebook','教材',['notebook','textbook','cram','learn']],['quiz','筆試',['quiz','study','advanced']],['interview','面試',['interview','pbl','workflow','workshop','map','project']]];
const TABBAR_ICON={
  today:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>',
  notebook:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3z"/><path d="M21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/></svg>',
  quiz:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 6l1.2 1.2L7.5 5M4 12l1.2 1.2 2.3-2.2M4 18l1.2 1.2 2.3-2.2"/></svg>',
  interview:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/></svg>',
  more:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>'
};
const EXAM_TYPES={written:'筆試',interview:'面試',exam:'甄試',checkin:'報到'};
const TAIPEI_DAY=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'});
const specState={open:false,tab:null};
let examData=null,examState='idle';

function taipeiDate(t){return TAIPEI_DAY.format(new Date(t));}
function daysUntil(date){return Math.round((Date.parse(date+'T00:00:00Z')-Date.parse(taipeiDate(Date.now())+'T00:00:00Z'))/86400000);}
function shortDate(date){const d=new Date(date+'T00:00:00Z');return (d.getUTCMonth()+1)+'/'+d.getUTCDate()+'（'+'日一二三四五六'[d.getUTCDay()]+'）';}

/* Rail: the build-hooked `groups` list stays the source of known tabs; NAV_LAYOUT only decides order and grouping. */
function navLayout(groups){
  const known=new Set(groups.flatMap(g=>g[1]));known.add('today');
  const placed=new Set(NAV_LAYOUT.flatMap(g=>g[1])),extra=[...known].filter(id=>!placed.has(id)&&!NAV_HIDDEN.has(id));
  return NAV_LAYOUT.map(([label,ids])=>[label,(label==='我的'?[...ids,...extra]:ids).filter(id=>known.has(id)&&navs.some(n=>n[0]===id))]);
}
function navCurrent(id){return id===S.tab||(id==='notebook'&&S.tab==='learn');}

/* One home per subject: folded quick-review topics, their questions and their old links all lead to the chapter. */
function mergedInto(id){const to=SPEC.id==='oph'?LEGACY_TOPICS[id]:null;return to&&D.topics.some(t=>t.id===to)?to:null;}
function topicQuestions(t){return D.questions.filter(q=>q.topicId===t.id||mergedInto(q.topicId)===t.id);}
function chapterLabel(t){return t.chapter?(SPEC.id==='oph'?'共筆 ':'第 ')+String(t.chapter).padStart(2,'0')+(SPEC.id==='oph'?' · ':' 章 · ')+shortTitle(t.id):shortTitle(t.id);}
function topicEyebrow(t){
  const to=mergedInto(t.id);
  if(to)return '快速重點 · 已併入'+esc(chapterLabel(D.topics.find(x=>x.id===to)));
  const list=orderedTopics();
  return (t.chapter&&SPEC.id==='oph'?'共筆 ':'主題 ')+String(list.indexOf(t)+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0');
}
function mergedNotice(t){
  const to=mergedInto(t.id);if(!to)return '';
  return `<p class="merged-note">這個早期快速重點已由「${esc(chapterLabel(D.topics.find(x=>x.id===to)))}」取代，題目也併入該章練習。${btn('打開該章','learn-topic',to,'small')}</p>`;
}
function mergedSupplements(t){
  if(!t.chapter)return '';
  const list=D.topics.filter(x=>mergedInto(x.id)===t.id);if(!list.length)return '';
  return `<section class="lesson-block merged-topics" aria-label="併入本章的快速重點"><h3>併入本章的快速重點</h3><p class="small">早期「主動複習」的快速重點已由本章取代，題目併入本章練習；舊頁與回想紀錄仍保留。</p><ul class="merged-links">${list.map(x=>`<li>${btn(esc(x.title),'learn-topic',x.id,'small')}</li>`).join('')}</ul></section>`;
}
function notebookHeading(){
  const n=D.topics.filter(t=>t.chapter).length;
  return heading('','章節教材',n?`${n} 章整合教材：點章節開始閱讀，或直接搜尋重點、詳解與題目。`:'點主題開始閱讀，或直接搜尋重點與題目。');
}
function specialtySwitcher(){
  if(specState.tab!==S.tab){specState.open=false;specState.tab=S.tab;}
  const open=specState.open,current=SPECIALTY_LIST.find(x=>x[0]===SPEC.id);
  return `<section class="nav-group spec-switch${open?' is-open':''}" aria-label="科別切換"><button type="button" class="spec-toggle" data-action="spec-toggle" aria-expanded="${open}" aria-controls="spec-panel"><span class="spec-text"><span class="spec-meta">科別 · 共 ${SPECIALTY_LIST.length} 科</span><span class="spec-current">${esc(current?current[1]:SPEC.label)}</span></span><span class="spec-hint">${open?'收合':'切換'}</span></button><div class="spec-panel" id="spec-panel"${open?'':' hidden'}><label class="vh" for="spec-filter">搜尋科別</label><input class="input spec-filter" id="spec-filter" type="search" placeholder="搜尋科別" autocomplete="off" data-spec-filter><ul class="spec-list">${SPECIALTY_LIST.map(([id,label,href])=>{const on=id===SPEC.id;return `<li data-spec-name="${esc(label)}"><a class="spec-item${on?' is-active':''}" href="${esc(window.location?.protocol==='file:'?'?s='+id:href)}"${on?' aria-current="page"':''}><span>${esc(label)}</span><span class="spec-state">${on?'目前':'切換'}</span></a></li>`;}).join('')}</ul><p class="small spec-note">切換科別會重新載入；各科進度與雲端同步獨立保存。</p></div></section>`;
}
function scheduleBadge(){
  loadExamSchedule();
  const next=examDays()[0];if(!next)return '';
  const n=daysUntil(next.date);
  return `<span class="nav-badge">${n===0?'今天':n+' 天後'}</span>`;
}

/* Phone tab bar and top-bar menu. Called from render() before the view is drawn. */
function tabbarMarkup(){
  const cur=TABBAR.find(t=>t[2].includes(S.tab)),open=!!$('.rail')?.classList.contains('nav-open');
  return TABBAR.filter(([id])=>tabAllowed(id)).map(([id,label])=>`<button type="button" class="tabbar-item" data-action="tab" data-value="${id}"${cur&&cur[0]===id?' aria-current="page"':''}>${TABBAR_ICON[id]}<span>${label}</span></button>`).join('')+`<button type="button" class="tabbar-item tabbar-more" data-action="more-toggle" aria-controls="nav" aria-expanded="${open}"${cur?'':' aria-current="page"'}>${TABBAR_ICON.more}<span>更多</span></button>`;
}
function setTopMenu(open){const top=$('.topbar');if(!top)return;top.classList.toggle('menu-open',open);$('.top-menu-toggle')?.setAttribute('aria-expanded',String(open));}
/* Map assets stay inert on the study screens. Load in parallel, execute in template order. */
let mapLoadState='idle';
const mapReadyFiles=new Set();
function loadKnowledgeMapAssets(){
  const template=document.getElementById('knowledge-map-assets');
  if(!template?.content||mapLoadState!=='idle')return;
  mapLoadState='loading';
  const files=Array.from(template.content.querySelectorAll('link,script'));
  const tasks=files.filter(file=>!mapReadyFiles.has(file)).map(file=>new Promise(resolve=>{
    const script=file.tagName==='SCRIPT';
    const node=document.createElement(script?'script':'link');
    if(script){node.async=false;node.src=file.getAttribute('src');}
    else{node.rel='stylesheet';node.href=file.getAttribute('href');}
    node.onload=()=>{mapReadyFiles.add(file);resolve();};
    node.onerror=()=>{node.remove();resolve();};
    template.before(node);
  }));
  // Scripts give no progress. After a long wait offer a reload; the map still opens if they arrive.
  let reload=null;
  const slow=typeof setTimeout==='function'?setTimeout(()=>{
    if(S.tab!=='map'||mapLoadState!=='loading')return;
    reload=document.createElement('button');
    reload.type='button';
    reload.className='btn';
    reload.textContent='知識地圖載入較久，可重新載入頁面';
    reload.onclick=()=>window.location.reload();
    document.getElementById('main').prepend(reload);
  },20000):0;
  Promise.all(tasks).then(()=>{
    if(slow)clearTimeout(slow);
    reload?.remove();
    mapLoadState=mapReadyFiles.size===files.length?'ready':'idle';
    if(S.tab!=='map')return;
    if(mapLoadState==='ready'){render();return;}
    const retry=document.createElement('button');
    retry.type='button';
    retry.dataset.mapRetry='';
    retry.className='btn primary';
    retry.textContent='知識地圖未完整載入，按此重試';
    retry.onclick=()=>render();
    document.getElementById('main').prepend(retry);
  });
}
// A blocked defer can hold up all the following tools. Retry the reader alone
// when it is needed. Its own singleton mounts the current root on first success.
let readerTimer=null,readerAttempt=0;
function checkTextbookScript(){
  if(S.tab!=='textbook'||window.OphTextbook){
    if(readerTimer!==null)readerAttempt++;
    clearTimeout(readerTimer);
    readerTimer=null;
    return;
  }
  if(readerTimer===null)readerTimer=setTimeout(()=>retryTextbookScript(true),3000);
}
function retryTextbookScript(automatic=false){
  const root=document.getElementById('textbook-root');
  const source=document.querySelector('script[src^="scripts/textbook-depth.js"]');
  if(!root||S.tab!=='textbook'||window.OphTextbook||!source?.src)return;
  const url=new URL(source.src),script=document.createElement('script');
  const attempt=++readerAttempt;
  url.searchParams.set('retry',String(attempt));
  script.src=url.href;
  root.innerHTML='<p role="status">正在重新載入原文書工具…</p>';
  const failed=()=>{
    if(attempt!==readerAttempt||S.tab!=='textbook'||window.OphTextbook)return;
    readerAttempt++;
    clearTimeout(readerTimer);
    readerTimer=null;
    const target=document.getElementById('textbook-root');
    if(target)target.innerHTML='<p role="alert">原文書工具暫時無法載入，請檢查連線後重試。</p>'+btn('重試載入原文書','retry-textbook');
  };
  readerTimer=setTimeout(failed,5000);
  script.onerror=failed;
  if(automatic&&window.OphPageBoot?.recoverReader())return;
  if(window.OphReaderIntegrity)script.integrity=window.OphReaderIntegrity;
  document.head.append(script);
}
// Only the active view decides what is being timed. Card focus stays in
// memory and never writes a choice, changes SRS, or starts a paused timer.
let studyCardId='',studyReviewId='',studyQuizScope=[];
function studyQuizActivity(){
  if(quizBankMode==='written')return 'quiz';
  if(quizBankMode==='core'){
    const id=S.ids?.[S.qi];
    return ['wrong','due','srs-weak','uncertain'].includes(S.mode)||
      id&&(id===studyReviewId||S.round?.[id]?.correct===false)?'mistakes':'quiz';
  }
  if(!weeklyMock&&['wrong','due','today','srs-weak'].includes(quizAdvStatus))return 'mistakes';
  const id=studyCardId||weeklyMock?.ids.values().next().value;
  if(!id)return 'quiz';
  if(id===studyReviewId)return 'mistakes';
  // Never expose the previous result of a blind mock. An adaptive session
  // can mix targeted retries with new questions on the same screen.
  if(weeklyMock&&!weeklyMock.submitted.has(id))return weeklyMock.reviewIds?.has(id)?'mistakes':'quiz';
  const q=weeklyIndex().get(id);
  if(!q)return 'quiz';
  const choice=quizLastChoice(q);
  return quizValidChoice(choice)&&choice!==q.correctIndex?'mistakes':'quiz';
}
function studyCurrentActivity(){
  if(S.tab==='quiz')return studyQuizActivity();
  if(S.tab==='study')return 'mistakes';
  const view=selector=>document.getElementById(S.tab+'-root')?.querySelector?.(selector);
  if(S.tab==='textbook'){
    if(view('.tb-question-toolbar'))return view('.tb-options .wrong')?'mistakes':'quiz';
    return view('[data-written-slot="bcsc-book"]')?'quiz':'textbook';
  }
  if(S.tab==='advanced'||S.tab==='project'){
    if(view('.advanced-review, .project-result'))return 'mistakes';
    if(view('.project-exam-head, #advanced-written-title'))return 'quiz';
    return S.tab==='advanced'?'learn':'practice';
  }
  if(S.tab==='cram')return ['due','review'].includes(view('[data-cram-filter]')?.value)?'mistakes':'learn';
  if(['notebook','learn','originals','map','tutor'].includes(S.tab))return 'learn';
  if(['interview','pbl','workflow','workshop'].includes(S.tab))return 'practice';
  return 'app';
}
function studyCardFocus(target){
  if(S.tab!=='quiz'||quizBankMode==='core'||quizBankMode==='written')return;
  const id=target?.closest?.('[data-question-id]')?.dataset?.questionId;
  if(!id||studyCardId===id)return;
  studyCardId=id;
  studyActivityChanged();
}
if(SPEC.id==='oph'){
  // These lazy modules replace their own view without navigating the shell.
  // Ignore nested updates (in particular, ticks of the exam countdown).
  if(typeof MutationObserver==='function'&&document.getElementById('main')){
    new MutationObserver(records=>{
      if(['textbook','advanced','project','cram'].includes(S.tab)&&
         records.some(r=>r.target.id===S.tab+'-root'||r.target.id==='main'))studyActivityChanged();
    }).observe(document.getElementById('main'),{childList:true,subtree:true});
  }
  for(const type of ['focusin','pointerdown'])window.addEventListener(type,e=>studyCardFocus(e.target),true);
  window.addEventListener('scroll',()=>{
    if(S.tab==='quiz'&&quizBankMode!=='core'&&quizBankMode!=='written')
      studyCardFocus(document.elementFromPoint?.(window.innerWidth/2,window.innerHeight/2));
  },{passive:true});
}
let prevLayoutTab=null;
function layoutChrome(){
  if(S.tab!=='quiz'||quizBankMode!=='all-banks')weeklyMock=null;
  const scope=S.tab!=='quiz'?[]:quizBankMode==='core'?[quizBankMode,S.ids,S.qi]:
    [quizBankMode,weeklyMock,quizAdvStatus,quizAdvSearch,quizAdvDomain,quizAdvVolume,quizDifficulty,quizAdvSeed];
  if(scope.length!==studyQuizScope.length||scope.some((v,i)=>v!==studyQuizScope[i]))studyCardId=studyReviewId='';
  studyQuizScope=scope;
  if(S.tab==='map')loadKnowledgeMapAssets();
  ensureQuizAdvStudyHook();
  if(prevLayoutTab==='quiz'&&S.tab!=='quiz')window.OphStudy?.leave?.();
  prevLayoutTab=S.tab;
  $('.shell')?.setAttribute('data-tab',S.tab);
  const bar=document.getElementById('tabbar');if(bar)bar.innerHTML=tabbarMarkup();
  setTopMenu(false);
  studyTimerChrome();
}
function layoutDismiss(e){
  const t=e?.target;if(!t||typeof t.closest!=='function')return;
  if(S.tab==='quiz'&&quizBankMode==='core'&&t.closest('[data-action]')?.dataset?.action==='retry'){
    const id=S.ids[S.qi];
    if(S.round[id]?.correct===false)studyReviewId=id;
  }
  if($('.topbar')?.classList.contains('menu-open')&&!t.closest('.top-menu-toggle')&&(!t.closest('.top-actions')||t.closest('[data-action]')||t.closest('.app-install-entry')))setTopMenu(false);
  if(specState.open&&!t.closest('.spec-switch')){specState.open=false;const nav=$('#nav');if(nav)nav.innerHTML=navMarkup();}
}
function layoutAction(a,v,b){
  if(a==='retry-textbook'){retryTextbookScript();return true;}
  if(a==='spec-toggle'){specState.open=!specState.open;specState.tab=S.tab;$('#nav').innerHTML=navMarkup();if(specState.open)document.getElementById('spec-filter')?.focus?.();return true;}
  if(a==='top-menu'){setTopMenu(!$('.topbar')?.classList.contains('menu-open'));return true;}
  if(a==='more-toggle'){const rail=$('.rail'),open=!rail.classList.contains('nav-open');rail.classList.toggle('nav-open',open);$('#nav-toggle').setAttribute('aria-expanded',String(open));b?.setAttribute?.('aria-expanded',String(open));return true;}
  if(a==='today-new'){quizBankMode='core';specQuizMode='mcq';quizAdvFeedbackIds.clear();startQuiz('all','new');return true;}
  if(a==='today-core-quiz'){quizBankMode='core';specQuizMode='mcq';quizAdvFeedbackIds.clear();switchTab('quiz');return true;}
  if(a==='spec-quiz-mode')return setSpecQuizMode(v);
  if(a==='quiz-bank'||a==='quiz-bank-open'){return setQuizBankMode(v);}
  if(a==='quiz-clear-filters'){
    window.OphStudy?.leave?.();
    quizAdvFeedbackIds.clear();quizAdvLimit=25;
    applyQuizDifficulty('all');
    if(quizBankMode==='core'&&(S.mode!=='all'||S.topic!=='all'))startQuiz();
    else{
      if(quizBankMode!=='core'){
        quizAdvStatus=quizAdvVolume=quizAdvDomain='all';quizAdvSearch='';
      }
      render();
    }
    return true;
  }
  if(a==='quiz-adv-answer'){return handleQuizAdvAnswer(v);}
  if(a==='quiz-adv-reveal'||a==='quiz-adv-retry'){
    const q=quizAdvFindQuestion(v);if(!q)return true;
    studyCardId=q.id;
    window.OphStudy?.clearCard?.(quizStudyPool(q),q.id);
    quizAdvFeedbackIds.add(q.id);
    if(weeklyMock)weeklyMock.submitted.delete(q.id);
    else if(a==='quiz-adv-retry')resetQuizCard(q,true);
    else quizAdvRevealed.add(q.id);
    render();return true;
  }
  if(a==='quiz-adv-retry-load'){
    for(const pack of quizPacksFor(quizBankMode))if(pack.state==='error')pack.state='retry';
    render();return true;
  }
  if(a==='quiz-adv-shuffle'){window.OphStudy?.leave?.();quizAdvFeedbackIds.clear();quizAdvSeed=(quizAdvSeed+1)||1;render();return true;}
  if(a==='quiz-adv-reset-shown'){const shown=quizAdvShownQuestions();window.OphStudy?.leave?.();quizAdvFeedbackIds.clear();for(const q of shown)resetQuizCard(q);changed();render();return true;}
  if(a==='quiz-adv-more'){quizAdvLimit+=25;render();return true;}
  if(a==='quiz-hard-timed'){switchTab('advanced');window.OphAdvanced?.action?.('advanced-start');return true;}
  if(a==='quiz-hard-deepdives'){switchTab('advanced');window.OphAdvanced?.action?.('advanced-home');return true;}
  if(a==='quiz-adv-open-source'){if(window.history?.replaceState)window.history.replaceState(null,'',/^bcsc-s/.test(v)?'#textbook-'+v:'#textbook-extra-'+v);switchTab('textbook');return true;}
  return false;
}
function layoutChange(el){
  if(!el)return false;
  if(SPEC.id==='oph'&&weeklyPlanChange(el))return true;
  if(SPEC.id==='oph'&&quizCalibrationChange(el))return true;
  if(el.id==='quiz-progress-bank'&&SPEC.id==='oph'){
    if(!Object.hasOwn(QUIZ_PROGRESS_BANKS,el.value))return true;
    quizProgressBank=el.value;
    render();document.getElementById('quiz-progress-bank')?.focus?.({preventScroll:true});
    return true;
  }
  if(el.id==='quiz-difficulty'&&SPEC.id==='oph'&&quizBankMode!=='written'){
    if(!quizDifficultyValid(el.value))return true;
    window.OphStudy?.leave?.();
    quizAdvFeedbackIds.clear();quizAdvLimit=25;
    applyQuizDifficulty(el.value);
    render();document.getElementById('quiz-difficulty')?.focus?.({preventScroll:true});
    return true;
  }
  if(el.id==='quiz-adv-volume'){window.OphStudy?.leave?.();quizAdvFeedbackIds.clear();quizAdvVolume=el.value||'all';quizAdvLimit=25;render();return true;}
  if(el.id==='quiz-adv-domain'){window.OphStudy?.leave?.();quizAdvFeedbackIds.clear();quizAdvDomain=el.value||'all';quizAdvLimit=25;render();return true;}
  if(el.id==='quiz-adv-status'){window.OphStudy?.leave?.();quizAdvFeedbackIds.clear();quizAdvStatus=el.value||'all';quizAdvLimit=25;render();return true;}
  return false;
}
let quizAdvComposing=false;
document.addEventListener('compositionstart',e=>{if(e?.target?.id==='quiz-adv-search')quizAdvComposing=true;});
document.addEventListener('compositionend',e=>{
  if(e?.target?.id!=='quiz-adv-search')return;
  quizAdvComposing=false;
  layoutInput(e.target,e);
});
function layoutInput(el,e){
  if(!el)return false;
  if(el.form?.id==='study-manual-form'&&SPEC.id==='oph'){studyManualMessage('');return true;}
  if(el.id==='quiz-adv-search'){
    quizAdvSearch=String(el.value||'');quizAdvLimit=25;quizAdvFeedbackIds.clear();
    if(e?.isComposing||quizAdvComposing)return true;
    const start=typeof el.selectionStart==='number'?el.selectionStart:quizAdvSearch.length;
    const end=typeof el.selectionEnd==='number'?el.selectionEnd:start;
    render();
    const next=document.getElementById('quiz-adv-search');
    if(next){
      next.focus?.({preventScroll:true});
      try{next.setSelectionRange?.(start,end);}catch(_){}
      next.selectionStart=start;next.selectionEnd=end;
    }
    try{el.setSelectionRange?.(start,end);}catch(_){}
    el.selectionStart=start;el.selectionEnd=end;
    return true;
  }
  if(el.id!=='spec-filter')return false;
  const q=String(el.value||'').trim();
  for(const li of document.querySelectorAll?.('#spec-panel li[data-spec-name]')||[])li.hidden=!!q&&!li.dataset.specName.includes(q);
  return true;
}
document.addEventListener('submit',e=>{
  const form=e.target;
  if(form?.id==='study-manual-form'&&SPEC.id==='oph'){
    e.preventDefault();
    studyManualSubmit(form);
    return;
  }
  if(!form?.matches?.('[data-top-search-form]'))return;
  e.preventDefault();
  const input=form.querySelector('input');
  S.search=String(input?.value||'').trim();S.searchChapter='all';
  input?.blur?.();switchTab('notebook');
});

/* Advanced Question Banks in #quiz (Issue #148 / #180): BCSC S01-S13 (540), Hard Clinical Reasoning (144), Extra Cases (120) */
const QUIZ_BANK_MODES=['core','bcsc','hard','extra','all-advanced','all-banks','written'];
const QUIZ_DIFFICULTIES={all:'全部難度',basic:'基礎',moderate:'中等',advanced:'進階'};
let quizDifficulty='all',quizCoreBaseIds=null;
function quizDifficultyValid(level){return typeof level==='string'&&Object.hasOwn(QUIZ_DIFFICULTIES,level);}
function quizFilterSnapshot(){
  if(SPEC.id!=='oph')return {};
  const fields=quizCoreBaseIds?{difficulty:quizDifficulty,baseIds:quizCoreBaseIds}:{};
  if(S.tab==='quiz'&&quizBankMode!=='written'&&(quizCoreBaseIds||quizBankMode==='all-banks'))fields.bank=quizBankMode;
  return fields;
}
function resetQuizFilters(){
  weeklyMock=weeklyCoreShown=null;
  quizDifficulty='all';quizCoreBaseIds=null;
  quizProgressBank='all-banks';quizProgressOpen=true;
  quizCalibrationScope='all';quizCalibrationOpen=false;
  quizAdvFeedbackIds.clear();quizAdvRevealed.clear();
}
function quizQuestionLevel(q){
  // The training flags on Hard and Extra questions are independent of the per-ID ratings.
  return q.bankKind==='bcsc'?bcscDifficulty[q.id]:
    q.bankKind==='hard'||q.bankKind==='extra'?extraDifficulty[q.id]:q.difficulty;
}
function quizMatchesDifficulty(q){return quizDifficulty==='all'||quizQuestionLevel(q)===quizDifficulty;}
function applyQuizDifficulty(level,currentId=S.ids[S.qi]){
  // Keep the whole round (including submitted answers) even for an empty intersection.
  quizDifficulty=level;
  const ids=quizCoreBaseIds||S.ids;
  quizCoreBaseIds=level==='all'?null:ids;
  if(quizCoreBaseIds){
    const matching=new Set(D.questions.filter(quizMatchesDifficulty).map(q=>q.id));
    S.ids=ids.filter(id=>matching.has(id));
  }else S.ids=ids;
  S.qi=Math.max(0,S.ids.indexOf(currentId));
  if(S.ids[S.qi]!==currentId){S.selected=null;S.confidence=0;}
}
function startCoreDifficulty(first){
  if(SPEC.id!=='oph')return;
  weeklyCoreRound();
  quizCoreBaseIds=null;
  // Targeted review links and practice from other tabs must reach their own question pool.
  if(first||S.tab!=='quiz')quizDifficulty='all';
  if(quizDifficulty!=='all')applyQuizDifficulty(quizDifficulty);
}
function quizDifficultyMarkup(count,loading=false){
  const options=Object.entries(QUIZ_DIFFICULTIES).map(([id,label])=>`<option value="${id}"${quizDifficulty===id?' selected':''}>${label}</option>`).join('');
  const other=quizBankMode==='core'?S.mode!=='all'||S.topic!=='all':
    quizAdvStatus!=='all'||quizAdvSearch.trim()||quizAdvVolume!=='all'||
      (quizAdvDomain!=='all'&&(quizBankMode==='hard'||quizBankMode==='all-advanced'));
  const clear=quizDifficulty!=='all'||other?btn('清除篩選','quiz-clear-filters','','small subtle'):'';
  return `<div class="quiz-difficulty"><label for="quiz-difficulty">難度</label><select id="quiz-difficulty" class="select">${options}</select><strong role="status" data-quiz-count="${count}">${loading?'搜尋中…':'符合 '+count+' 題'}</strong>${clear}<span class="small">依編輯評級篩選，未經作答資料校正。</span></div>`;
}
const QUIZ_PROGRESS_BANKS={'all-banks':'四庫合計',core:'共筆與歷屆',bcsc:'BCSC',hard:'Hard',extra:'自編陌生病例'};
let quizProgressBank='all-banks',quizProgressOpen=true;
document.addEventListener('toggle',e=>{
  if(e.target.matches?.('[data-quiz-progress]')&&e.target.isConnected)quizProgressOpen=e.target.open;
},true);
function quizProgressMarkup(byBank){
  if(SPEC.id!=='oph')return '';
  // The progress scope is independent of the current practice, search and filters.
  const {levels,answered,total}=quizAdvStatsFor(quizProgressBank,byBank);
  const scope=QUIZ_PROGRESS_BANKS[quizProgressBank];
  const options=Object.entries(QUIZ_PROGRESS_BANKS).map(([id,label])=>
    `<option value="${id}"${id===quizProgressBank?' selected':''}>${label}</option>`).join('');
  const rows=Object.entries(levels).map(([level,{completed,total,correct}])=>{
    const accuracy=completed?Math.round(correct*100/completed)+'%':'—';
    const width=total?completed/total*100:0;
    return `<tr data-progress-level="${level}" data-completed="${completed}" data-total="${total}" data-correct="${correct}">
      <th scope="row">${QUIZ_DIFFICULTIES[level]}</th>
      <td><div class="quiz-progress-count"><span>${completed} / ${total}</span><span class="quiz-progress-track" aria-hidden="true"><span style="width:${width}%"></span></span></div></td>
      <td>${correct}</td><td><strong>${accuracy}</strong></td>
    </tr>`;
  }).join('');
  return `<details class="quiz-progress" data-quiz-progress${quizProgressOpen?' open':''}>
    <summary>難度進度<span>${scope} · ${answered} / ${total} 題</span></summary>
    <select class="select" id="quiz-progress-bank" aria-label="難度進度統計範圍">${options}</select>
    <table aria-label="${scope}各難度作答進度">
      <thead><tr><th scope="col">難度</th><th scope="col">已完成 / 總題數</th><th scope="col">答對</th><th scope="col">正確率</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p>每題只計最近一次送出的答案。正確率為答對題數除以已完成題數，不受練習篩選影響。</p>
  </details>`;
}
const BCSC_VOLUMES=[
  ['bcsc-s01','S01','Update on General Medicine'],
  ['bcsc-s02','S02','Fundamentals & Principles'],
  ['bcsc-s03','S03','Clinical Optics & Vision Rehab'],
  ['bcsc-s04','S04','Ophthalmic Pathology & Intraocular Tumors'],
  ['bcsc-s05','S05','Neuro-Ophthalmology'],
  ['bcsc-s06','S06','Pediatric Ophthalmology & Strabismus'],
  ['bcsc-s07','S07','Oculofacial Plastic & Orbital Surgery'],
  ['bcsc-s08','S08','External Disease & Cornea'],
  ['bcsc-s09','S09','Uveitis & Ocular Inflammation'],
  ['bcsc-s10','S10','Glaucoma'],
  ['bcsc-s11','S11','Lens & Cataract'],
  ['bcsc-s12','S12','Retina & Vitreous'],
  ['bcsc-s13','S13','Refractive Surgery']
];
const HARD_DOMAINS=[
  ['glaucoma','青光眼'],
  ['cornea-uveitis','角膜與眼炎'],
  ['retina','視網膜'],
  ['neuro-pupils','神經眼科與瞳孔'],
  ['peds-strabismus','兒童與斜視'],
  ['optics-biometry','光學與生物測量'],
  ['orbit-trauma','眼眶與外傷'],
  ['diagnostics-systemic','診斷與全身病']
];
let quizBankMode='core',specQuizMode='mcq',quizAdvVolume='all',quizAdvDomain='all',quizAdvStatus='all',quizAdvSearch='',quizAdvLimit=25,quizAdvSeed=0,quizAdvStudyHooked=false;
const quizAdvFeedbackIds=new Set(),quizAdvRevealed=new Set();

function quizAdvClockNow(){return typeof window.OphStudy?.now==='function'?window.OphStudy.now():Date.now();}
function quizStudyPool(q){return q.bankKind==='core'?'shared':q.bankKind==='bcsc'?'book':'extra';}
function quizAdvSrsRec(q){const pool=quizStudyPool(q);return studyEntry('study:srs:'+pool+':'+q.id,entries['study:srs:'+pool+':'+q.id])||null;}
function quizAdvIsDueNow(rec,nowMs){return !!(rec&&studyPlanValid(rec.plan)&&Date.parse(rec.plan.dueAt)<=nowMs);}
function quizAdvIsToday(rec,nowMs){
  if(!rec||!studyPlanValid(rec.plan))return false;
  if(window.OphStudyScheduler?.isToday)return window.OphStudyScheduler.isToday(rec.plan,nowMs);
  const at=Date.parse(rec.plan.dueAt);
  return Number.isFinite(at)&&(at<=nowMs||taipeiDate(at)===taipeiDate(nowMs));
}
function quizAdvIsSrsWeak(rec){return !!(rec&&(rec.attempt?.correct===false||['again','hard'].includes(rec.plan?.rating)));}

function ensureQuizAdvStudyHook(){
  if(quizAdvStudyHooked||!window.OphStudy)return;
  const origContext=window.OphStudy.context?.bind(window.OphStudy);
  if(typeof origContext==='function'){
    window.OphStudy.context=function(pool,id){
      if(SPEC.id==='oph'&&S.tab==='quiz'&&quizBankMode!=='core'&&(pool==='shared'||pool===null)){
        return origContext(null,null);
      }
      return origContext(pool,id);
    };
    quizAdvStudyHooked=true;
  }
  if(window.OphStudyBridge&&!window.OphStudyBridge.__quizAdvWrapped){
    const origRefresh=window.OphStudyBridge.refresh?.bind(window.OphStudyBridge);
    window.OphStudyBridge.refresh=function(pool){
      if(typeof origRefresh==='function')origRefresh(pool);
      if(S.tab==='quiz'&&((SPEC.id==='oph'&&quizBankMode!=='core'&&(pool==='book'||pool==='extra'||pool==='written'))||(SPEC.id!=='oph'&&specQuizMode==='written'&&pool==='written')))render();
    };
    window.OphStudyBridge.__quizAdvWrapped=true;
  }
}
function quizAdvKey(q){return (q.bankKind==='core'?'q:':q.bankKind==='bcsc'?'textbook:question:':'textbook:extra-question:')+q.id;}
// Hide a prior answer on retry without erasing the submitted score. Replacing the
// record on submission, import or sync automatically ends that retry.
const quizRetrying=new WeakSet();
function quizValidChoice(choice){return Number.isInteger(choice)&&choice>=0&&choice<=3;}
function quizAdvRecord(q){
  if(weeklyMock&&!weeklyMock.submitted.has(q.id))return null;
  const r=entries[quizAdvKey(q)];
  return quizValidChoice(r?.choice)&&(q.bankKind==='core'||r.revealed===true)&&!quizRetrying.has(r)?r:null;
}
function quizAdvIsRevealed(q){return !!quizAdvRecord(q)||(!weeklyMock&&quizAdvRevealed.has(q.id));}
function quizLastChoice(q){
  const r=entries[quizAdvKey(q)];
  if(!quizValidChoice(r?.choice))return null;
  if(q.bankKind==='core'||r.revealed===true)return r.choice;
  return r.revealed===false&&quizValidChoice(r.lastSubmittedChoice)?r.lastSubmittedChoice:null;
}
/* Keep filter order and scores stable while only requesting files needed by the visible cards.
   QUIZ_INDEX comes from apply-layout.py, in textbook, Hard, then Extra order. */
let quizAdvPacks,visibleQuizPacks=[];
function quizPacksFor(mode){
  if(!quizAdvPacks)quizAdvPacks=QUIZ_INDEX.map(pack=>({
    ...pack,state:'idle',
    questions:pack.rows.map(([id,correctIndex,bookId,domain])=>({
      id,correctIndex,bookId:bookId||pack.bookId,domain,bankKind:pack.bankKind,_stub:true
    }))
  }));
  return mode==='all-advanced'||mode==='all-banks'?quizAdvPacks:quizAdvPacks.filter(p=>p.bankKind===mode);
}
function hydrateQuizPack(pack,data){
  if(!Array.isArray(data?.questions)||data.questions.length!==pack.rows.length||
     (pack.bookId&&data.bookId!==pack.bookId)||
     data.questions.some((q,i)=>q.id!==pack.rows[i][0]||q.correctIndex!==pack.rows[i][1]||q.options?.length!==4)){
    throw Error('Quiz content does not match the index');
  }
  const chapters=new Map((data.chapters||[]).map(c=>[c.id,c.title]));
  const labels=data.domainLabels||Object.fromEntries(HARD_DOMAINS);
  const updates=Array.isArray(data.clinicalUpdates)?data.clinicalUpdates:[];
  return data.questions.map(q=>{
    const bookId=pack.bookId||q.bookId,vol=BCSC_VOLUMES.find(x=>x[0]===bookId);
    const item={...q,bankKind:pack.bankKind,bookId,bookSection:vol?.[1]||bookId,bookTitle:vol?.[2]||bookId,
      edition:pack.edition||'2025-2026',scopedClinicalUpdates:updates.filter(u=>u.questionIds?.includes(q.id))};
    if(pack.bankKind==='bcsc')item.chapterTitle=(q.chapterIds||[]).map(id=>chapters.get(id)).find(Boolean)||'';
    if(pack.bankKind==='hard')item.domainLabel=labels[q.domain]||q.domain||'';
    return item;
  });
}
async function loadQuizPack(pack){
  const retry=pack.state==='retry';
  if((pack.state!=='idle'&&!retry)||typeof fetch!=='function')return;
  pack.state='loading';
  // A partial deployment or invalid projection can still use the full source volume.
  for(const file of [pack.file,pack.fallback].filter(Boolean)){
    try{
      const response=await (window.OphFetch||fetch)(file,{cache:retry?'reload':'default'});
      if(!response.ok)continue;
      pack.questions=hydrateQuizPack(pack,await response.json());
      pack.state='ready';
      break;
    }catch(error){
      // The larger source volume would stall on the same connection. Show the retry button now.
      if(error?.name==='TimeoutError')break;
    }
  }
  if(pack.state==='loading')pack.state='error';
  // The learner may have changed filters, started composing a search, or left the bank.
  const active=document.activeElement;
  if(S.tab!=='quiz'||!visibleQuizPacks.includes(pack)||
     (quizAdvComposing&&active?.id==='quiz-adv-search'))return;
  const start=active?.selectionStart,end=active?.selectionEnd;
  render();
  if(active?.id==='quiz-difficulty')document.getElementById('quiz-difficulty')?.focus?.({preventScroll:true});
  if(active?.id==='quiz-adv-search'){
    const search=document.getElementById('quiz-adv-search');
    search?.focus({preventScroll:true});
    search?.setSelectionRange(start,end);
  }
}
function ensureQuizAdvLoaded(mode){
  // Text searches need the actual questions, after narrowing by volume, domain and progress.
  const candidates=quizAdvFilteredQuestions(true);
  const needed=new Set((quizAdvSearch.trim()?candidates:candidates.slice(0,quizAdvLimit))
    .map(q=>q.bankKind==='bcsc'?q.bookId:q.bankKind));
  const packs=quizPacksFor(mode).filter(p=>needed.has(p.bookId||p.bankKind));
  for(const pack of packs)loadQuizPack(pack);
  return packs;
}
function setQuizBankMode(mode,week,session){
  if(SPEC.id!=='oph'||!QUIZ_BANK_MODES.includes(mode))return false;
  window.OphStudy?.leave?.();
  weeklyMock=mode==='all-banks'?(session||weeklyRetest(week)):null;
  weeklyRoundStart(session);
  if(mode==='all-banks')quizAdvVolume=quizAdvDomain='all';
  quizBankMode=mode;quizAdvLimit=25;quizAdvFeedbackIds.clear();
  if(mode==='written')window.OphWritten?.ensureLoaded?.('oph');
  if(S.tab!=='quiz')switchTab('quiz');else render();
  return true;
}
function isHospPastExam(q){return Boolean(q&&q.pastExam&&/歷屆/.test(String(q.source||'')));}
let specWrittenScope='all';
function setSpecQuizMode(mode){
  if(SPEC.id==='oph')return false;
  if(mode==='mcq'){
    window.OphStudy?.leave?.();
    const wasPastMcq=S.mode==='kaogu-hosp'||S.mode==='kaogu';
    specQuizMode='mcq';
    if(wasPastMcq){startQuiz('all','all');return true;}
    if(S.tab!=='quiz')switchTab('quiz');else render();
    return true;
  }
  if(mode==='mcq-past-hosp'){
    if(!D.questions.some(isHospPastExam))return false;
    startQuiz('all','kaogu-hosp');
    return true;
  }
  if(mode==='mcq-past'){
    if(!D.questions.some(q=>q.pastExam))return false;
    startQuiz('all','kaogu');
    return true;
  }
  if(mode==='written'){
    window.OphStudy?.leave?.();
    specQuizMode='written';
    specWrittenScope='all';
    window.OphWritten?.setQuizScope?.('all',false);
    window.OphWritten?.ensureLoaded?.(SPEC.id);
    if(S.tab!=='quiz')switchTab('quiz');else render();
    return true;
  }
  if(mode==='written-past'||mode==='written-past-tcvgh'){
    window.OphStudy?.leave?.();
    specQuizMode='written';
    const targetScope=mode==='written-past-tcvgh'?'past-tcvgh':'past';
    specWrittenScope=targetScope;
    window.OphWritten?.setQuizScope?.(targetScope,false);
    window.OphWritten?.ensureLoaded?.(SPEC.id);
    if(S.tab!=='quiz')switchTab('quiz');else render();
    return true;
  }
  return false;
}
window.OphQuizBank={
  getMode(){return SPEC.id==='oph'?quizBankMode:specQuizMode;},
  getWrittenScope(){return window.OphWritten?.getQuizScope?window.OphWritten.getQuizScope():specWrittenScope;},
  setMode(mode){return SPEC.id==='oph'?setQuizBankMode(mode):setSpecQuizMode(mode);},
  setWritten(scope){
    if(scope)window.OphWritten?.setQuizScope?.(scope,false);
    if(SPEC.id==='oph')return setQuizBankMode('written');
    window.OphStudy?.leave?.();
    specQuizMode='written';
    specWrittenScope=scope||(window.OphWritten?.getQuizScope?.()||'all');
    window.OphWritten?.ensureLoaded?.(SPEC.id);
    if(S.tab!=='quiz')switchTab('quiz');else render();
    return true;
  }
};

let coreQuestionBank;
function quizAdvPool(mode=quizBankMode){
  // Core question metadata is immutable. Learner answers live separately in entries.
  if(mode==='core')return coreQuestionBank??=D.questions.map(q=>({...q,bankKind:'core'}));
  const packs=quizPacksFor(mode).flatMap(pack=>pack.questions);
  if(mode!=='all-banks')return packs;
  return quizAdvPool('core').concat(packs);
}
function quizAdvFindQuestion(id){
  if(weeklyMock&&!weeklyMock.ids.has(id))return null;
  const q=quizAdvPool(quizBankMode==='all-banks'?'all-banks':'all-advanced').find(x=>x.id===id&&!x._stub&&quizMatchesDifficulty(x));
  return q||null;
}
function resetQuizCard(q,retry=false){
  const key=quizAdvKey(q);
  if(!retry){weeklyBeforeReset(q);delete entries[key];}
  else if(entries[key])quizRetrying.add(entries[key]);
  quizAdvRevealed.delete(q.id);
  if(q.bankKind==='core'){
    delete S.round[q.id];
    if(S.ids[S.qi]===q.id){S.selected=null;S.confidence=0;}
  }
}
function handleQuizAdvAnswer(val){
  const [id,rawIdx]=String(val||'').split('|'),choice=Number(rawIdx);
  const q=quizAdvFindQuestion(id);
  if(!q||!Number.isInteger(choice)||choice<0||choice>3||quizAdvIsRevealed(q))return true;
  studyCardId=q.id;
  const studyPool=quizStudyPool(q),isCorrect=choice===q.correctIndex;
  quizAdvFeedbackIds.add(q.id);
  ensureQuizAdvStudyHook();
  if(q.bankKind==='core'){
    const key=quizAdvKey(q);
    weeklyTimedWrite(q.id,()=>put(key,{choice,correct:isCorrect}));
    if(meta[key]?.confidence)putMeta(key,{confidence:0});
    if(S.ids.includes(q.id))S.round[q.id]={...entries[key],confidence:0};
    if(S.ids[S.qi]===q.id){S.selected=choice;S.confidence=0;}
  }else{
    const kind=q.bankKind==='bcsc'?'question':'extra-question';
    const edition=q.edition||'2025-2026';
    weeklyTimedWrite(q.id,()=>{
      try{
        if(window.OphTextbookBridge?.write)window.OphTextbookBridge.write(kind,q.id,{choice,revealed:true,edition});
        else put(quizAdvKey(q),{version:1,choice,revealed:true,confidence:0,edition});
      }catch(_){
        put(quizAdvKey(q),{version:1,choice,revealed:true,confidence:0,edition});
      }
    });
  }
  weeklyMock?.submitted.add(q.id);
  if(window.OphStudy?.commitCard)window.OphStudy.commitCard(studyPool,q.id,isCorrect);
  else{window.OphStudy?.context?.(studyPool,q.id);window.OphStudy?.commit?.(studyPool,q.id,isCorrect);}
  render();
  return true;
}
function quizAdvStatsFor(mode,byBank){
  // The progress panel only needs answer metadata. Keep full Core question copies lazy.
  const list=mode==='core'?D.questions:mode==='all-banks'?D.questions.concat(quizAdvPool('all-advanced')):quizAdvPool(mode);
  const levels=Object.fromEntries(['basic','moderate','advanced'].map(level=>[level,{total:0,completed:0,correct:0}]));
  let answered=0,correct=0;
  for(const item of list){
    const q=item.bankKind?item:{id:item.id,bankKind:'core',correctIndex:item.correctIndex,difficulty:item.difficulty};
    const bank=byBank?.[q.bankKind];
    if(bank)bank.total++;
    const row=levels[quizQuestionLevel(q)];
    if(row)row.total++;
    const choice=quizLastChoice(q);
    if(choice===null)continue;
    answered++;if(row)row.completed++;if(bank)bank.answered++;
    if(choice===q.correctIndex){correct++;if(row)row.correct++;}
  }
  return {answered,correct,wrong:answered-correct,total:list.length,levels};
}
function quizAdvFilteredQuestions(skipSearch=false){
  if(weeklyMock){
    const pool=new Map(quizAdvPool('all-banks').map(q=>[q.id,q]));
    return Array.from(weeklyMock.ids,id=>pool.get(id));
  }
  let list=quizAdvPool(quizBankMode).filter(quizMatchesDifficulty);
  if(quizAdvVolume!=='all')list=list.filter(q=>q.bookId===quizAdvVolume);
  if((quizBankMode==='hard'||quizBankMode==='all-advanced')&&quizAdvDomain!=='all')list=list.filter(q=>q.domain===quizAdvDomain);
  if(quizAdvStatus!=='all'){
    const nowMs=quizAdvClockNow();
    list=list.filter(q=>{
      if(quizAdvFeedbackIds.has(q.id))return true;
      const choice=quizLastChoice(q);
      if(quizAdvStatus==='unanswered')return choice===null;
      if(quizAdvStatus==='wrong')return choice!==null&&choice!==q.correctIndex;
      if(quizAdvStatus==='correct')return choice===q.correctIndex;
      const srs=quizAdvSrsRec(q);
      if(quizAdvStatus==='due')return quizAdvIsDueNow(srs,nowMs);
      if(quizAdvStatus==='today')return quizAdvIsToday(srs,nowMs);
      if(quizAdvStatus==='srs-weak')return quizAdvIsSrsWeak(srs);
      return true;
    });
  }
  const qStr=quizAdvSearch.trim().toLocaleLowerCase();
  if(qStr&&!skipSearch){
    const tokens=qStr.split(/\s+/).filter(Boolean);
    list=list.filter(q=>{
      if(q._stub)return false;
      const hay=[q.id,q.stem,q.explanation,q.testConcept,q.chapterTitle,q.bookSection,q.bookTitle,q.domainLabel,q.decisiveDiscriminator,q.counterfactual,...(q.options||[]).map(o=>typeof o==='string'?o:(o.text+' '+(o.rationale||'')+' '+(o.whenTrue||'')))].filter(Boolean).join(' ').toLocaleLowerCase();
      return tokens.every(t=>hay.includes(t));
    });
  }
  if(quizBankMode==='all-banks'&&!quizAdvSeed){
    // Spread each source over the round, keeping the original order within each bank.
    const banks=new Map();
    for(const q of list){
      if(!banks.has(q.bankKind))banks.set(q.bankKind,[]);
      banks.get(q.bankKind).push(q);
    }
    return [...banks.values()].flatMap(rows=>rows.map((q,i)=>({q,position:i/rows.length})))
      .sort((a,b)=>a.position-b.position).map(row=>row.q);
  }
  if(quizAdvSeed){
    const copy=[...list];
    let s=(quizAdvSeed*2654435761)>>>0;
    for(let i=copy.length-1;i>0;i--){s=(Math.imul(s,1664525)+1013904223)>>>0;const j=s%(i+1);[copy[i],copy[j]]=[copy[j],copy[i]];}
    return copy;
  }
  return list;
}
function quizAdvShownQuestions(){
  return quizAdvFilteredQuestions().slice(0,quizAdvLimit).filter(q=>!q._stub);
}
function quizBankSwitcherMarkup(){
  if(SPEC.id!=='oph')return '';
  const items=[
    ['core',`共筆與歷屆（${D.questions.length} 題）`,'基礎必考與歷屆回憶題'],
    ['bcsc','BCSC 第 1–13 卷（540 題）','AAO BCSC 臨床推理 · 四選項條件反轉'],
    ['hard','Hard｜多步臨床推理與限時模考','衝突線索、檢查限制與治療先後（144 題）'],
    ['extra','自編陌生病例（120 題）','跨卷臨床情境題'],
    ['all-advanced','三庫混合（804 題）','BCSC 540 題 + Hard 144 題 + 自編陌生病例 120 題一次刷'],
    ['all-banks',`四庫混合（${(D.questions.length+QUIZ_INDEX.reduce((n,p)=>n+p.rows.length,0)).toLocaleString('en-US')} 題）`,'共筆與歷屆、BCSC、Hard、陌生病例交錯練習'],
    ['written','手寫問答題（含手寫板＋答案）','全章節＋BCSC 1–13＋Hard 申論手寫與文字作答']
  ];
  return `<nav class="quiz-bank-switcher" data-quiz-bank-switcher aria-label="筆試題庫切換">${items.map(([id,title,sub])=>{const on=quizBankMode===id;return `<button type="button" class="quiz-bank-btn${on?' is-active':''}" data-action="quiz-bank" data-value="${id}" data-quiz-bank="${id}" aria-pressed="${on}"><strong>${esc(title)}</strong><span>${esc(sub)}</span></button>`;}).join('')}</nav>`;
}
function quizCoreAdvBannerMarkup(byBank){
  if(SPEC.id!=='oph')return '';
  const st=stats(),bSt=byBank?.bcsc||quizAdvStatsFor('bcsc'),hSt=byBank?.hard||quizAdvStatsFor('hard'),eSt=byBank?.extra||quizAdvStatsFor('extra');
  const doneCore=st.answered>=500;
  return `<section class="card quiz-adv-banner${doneCore?' is-complete':''}" data-quiz-adv-banner aria-label="進階題庫直通車"><div class="quiz-adv-banner-body"><div><p class="eyebrow">${doneCore?`基礎題庫已完成 ${st.answered} / ${D.questions.length} 題 · 進階挑戰`:'進階題庫直通車 · 免離開筆試練習'}</p><h2>${doneCore?'恭喜刷完基礎題庫！立即進入 BCSC 540 題與 Hard 多步臨床推理':'隨時切換 BCSC 第 1–13 卷、Hard 多步推理與自編陌生病例'}</h2><p class="small">BCSC 1–13 卷已練 ${bSt.answered} / ${bSt.total} 題 · Hard 多步推理已練 ${hSt.answered} / ${hSt.total} 題 · 自編陌生病例已練 ${eSt.answered} / ${eSt.total} 題</p></div><div class="quiz-adv-banner-actions">${btn('練 BCSC 540 題','quiz-bank','bcsc','primary small')}${btn('練 Hard 多步推理','quiz-bank','hard','small')}${btn('練自編陌生病例 120 題','quiz-bank','extra','small')}${btn('練手寫問答題','quiz-bank','written','small')}${btn('進階 804 題全混合','quiz-bank','all-advanced','small subtle')}</div></div></section>`;
}
function quizAdvRefSection(q,ref){
  const id=ref.bookId||q.bookId;
  return BCSC_VOLUMES.find(v=>v[0]===id)?.[1]||id||q.bookSection;
}
function quizAdvPdfBadge(q){
  const refs=q.sourceRefs||[];
  if(q.bankKind!=='bcsc'&&refs.length){
    const volumes=new Map();
    for(const ref of refs){
      const code=quizAdvRefSection(q,ref);
      if(!volumes.has(code))volumes.set(code,new Set());
      for(const page of ref.pdfPages||[])volumes.get(code).add(page);
    }
    return 'BCSC '+[...volumes].map(([code,pages])=>pages.size?code+' PDF p.'+[...pages].sort((a,b)=>a-b).join(', '):code).join('；');
  }
  const pages=[...new Set(refs.flatMap(r=>r.pdfPages||[]))].filter(Boolean);
  const sec=q.bookSection||'BCSC';
  return pages.length?`BCSC ${sec} PDF p.${pages.join(', ')}`:`BCSC ${sec}`;
}
function quizAdvSourceText(q){
  const refs=q.sourceRefs||[];
  if(!refs.length)return `${q.bookSection||''} ${q.bookTitle||''}`.trim();
  if(q.bankKind!=='bcsc')return refs.map(r=>quizAdvRefSection(q,r)+(r.pdfPages?.length?' PDF p.'+r.pdfPages.join(', '):'')+(r.chapterHeading?' · '+r.chapterHeading:'')).join('；');
  return refs.map(r=>`${q.bookSection||r.bookId||''}${r.chapterHeading?' · '+r.chapterHeading:''}${(r.pdfPages||[]).length?' · PDF p.'+r.pdfPages.join('、'):''}`).join('；');
}
function quizAdvOptionOrder(q){
  const n=Array.isArray(q?.options)?q.options.length:0;
  const order=Array.from({length:n},(_,i)=>i);
  if(q.bankKind==='core')return order;
  let h=2166136261;
  for(const ch of String(q?.id||''))h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;
  for(let i=order.length-1;i>0;i--){
    h^=h<<13;h^=h>>>17;h^=h<<5;
    const j=(h>>>0)%(i+1);
    [order[i],order[j]]=[order[j],order[i]];
  }
  return order;
}
function quizAdvUpdatesMarkup(items,seen){
  const bag=seen||new Set(),valid=[];
  for(const x of items||[]){
    if(!/^https:\/\//.test(x?.source?.url))continue;
    const k=(x.source.url||'').trim()+'|'+(x.statement||'').trim();
    if(bag.has(k))continue;
    bag.add(k);
    valid.push(x);
  }
  if(!valid.length)return '';
  return `<section class="tb-clinical-updates quiz-adv-updates" data-quiz-adv-updates><h3>與現行臨床建議的差異</h3>${valid.map(x=>`<p>${esc(x.statement)}</p><p class="tb-source"><a href="${esc(x.source.url)}" target="_blank" rel="noopener noreferrer">${esc(x.source.title)}</a>${x.source.checkedAt?' · 核對 '+esc(x.source.checkedAt):''}</p>`).join('')}</section>`;
}
function quizAdvCoreExplanation(item){
  let s=String(item?.explanation||'').trim();
  if(!(Array.isArray(item?.reasoningSteps)&&item.reasoningSteps.length)&&!item?.decisiveDiscriminator)return s;
  const steps=Array.isArray(item?.reasoningSteps)?item.reasoningSteps.map(x=>String(x||'').trim()).filter(Boolean):[];
  const joined=steps.join(' → ');
  if(joined&&s.startsWith(joined))s=s.slice(joined.length).replace(/^[。；，、\s]+/,'');
  const disc=String(item?.decisiveDiscriminator||'').trim();
  if(disc){
    const m=s.match(/^(?:關鍵辨析|辨析)[：:\s]*/);
    const rem=m?s.slice(m[0].length):s;
    if(rem.startsWith(disc))s=rem.slice(disc.length).replace(/^[。；，、\s]+/,'');
    else if(s===disc)s='';
  }
  return s.trim();
}
function quizAdvCardMarkup(q,idx,total){
  const rec=quizAdvRecord(q),hasChoice=!!rec,isRevealed=quizAdvIsRevealed(q);
  const blind=weeklyMock&&!isRevealed;
  if(!hasChoice&&!isRevealed&&SPEC.id==='oph')weeklyShow(q);
  const order=quizAdvOptionOrder(q);
  const corrPos=Math.max(0,order.indexOf(q.correctIndex));
  const isCore=q.bankKind==='core';
  const bankLabel=blind?QUIZ_PROGRESS_BANKS[q.bankKind]:isCore?`共筆與歷屆 · ${shortTitle(q.topicId)}`:q.bankKind==='hard'?`Hard 多步推理 · ${q.domainLabel||q.bookSection}`:q.bankKind==='extra'?`自編病例 · ${q.bookSection} ${q.bookTitle}`:`BCSC ${q.bookSection} · ${q.bookTitle}`;
  const pool=quizStudyPool(q);
  const editorialNote=isCore?(hasChoice?coreDifficultyNote(q):''):
    rec?.revealed?window.OphTextbookBridge.difficultyNote(q.id,pool):'';
  // The personal signal follows the editorial label: only after a submitted answer.
  const difficultyNote=editorialNote&&hasChoice?editorialNote+calibrationPersonalNote(q):editorialNote;
  const concept=!blind&&(q.bankKind==='bcsc'||isRevealed)?(q.testConcept||q.chapterTitle||(q.sourceNumber?`原書題號 #${q.sourceNumber}`:'')):'';
  const hasSteps=q.decisiveDiscriminator||q.counterfactual||(Array.isArray(q.reasoningSteps)&&q.reasoningSteps.length);
  const expText=hasSteps?quizAdvCoreExplanation(q):String(q.explanation||'').trim();
  const closestOpt=Number.isInteger(q.closestDistractorIndex)&&q.options?.[q.closestDistractorIndex];
  const closestPos=Number.isInteger(q.closestDistractorIndex)?order.indexOf(q.closestDistractorIndex):-1;
  const closestText=closestOpt?(typeof closestOpt==='string'?closestOpt:closestOpt.text):'';
  const seenUpdates=new Set();
  const preUpdates=blind?'':quizAdvUpdatesMarkup(q.scopedClinicalUpdates,seenUpdates);
  const postUpdates=quizAdvUpdatesMarkup(q.clinicalUpdates,seenUpdates);
  return `<article class="card question-card quiz-adv-card" data-question-id="${esc(q.id)}" data-bank-kind="${esc(q.bankKind)}"><div class="question-top quiz-adv-top"><div class="quiz-adv-badges"><span class="tag quiz-badge-${esc(q.bankKind)}">${esc(bankLabel)}</span>${concept?`<span class="quiz-adv-concept">${esc(concept)}</span>`:''}${isCore||blind?'':`<span class="quiz-adv-pages">${esc(quizAdvPdfBadge(q))}</span>`}</div><span>第 ${String(idx+1).padStart(2,'0')} / ${String(total).padStart(2,'0')} 題</span></div><div class="question-body">${preUpdates}<h2 class="question-stem" tabindex="-1">${esc(q.stem)}</h2><div class="options quiz-adv-options" role="group" aria-label="請選擇一個答案">${order.map((srcIdx,pos)=>{const opt=q.options[srcIdx];const txt=typeof opt==='string'?opt:opt.text;const isCorr=srcIdx===q.correctIndex,isSel=hasChoice&&rec.choice===srcIdx;const cls=isRevealed?(isCorr?'correct':isSel?'wrong':''):(isSel?'selected':'');return `<button type="button" class="option quiz-adv-option ${cls}" data-action="quiz-adv-answer" data-value="${esc(q.id)}|${srcIdx}" data-option-src="${srcIdx}" data-option-pos="${pos}" aria-pressed="${isSel}"${isRevealed?' disabled':''}><span class="letter">${'ABCD'[pos]}</span><span class="option-text">${esc(txt)}</span>${isRevealed&&isCorr?'<span class="option-status">✓ 正解</span>':isRevealed&&isSel?'<span class="option-status">你的答案</span>':''}</button>`;}).join('')}</div><div class="question-actions quiz-adv-actions">${blind?'':btn(isRevealed?'重做本題':'直接看解析',isRevealed?'quiz-adv-retry':'quiz-adv-reveal',q.id,isRevealed?'small subtle':'small')}${isCore||blind?'':btn('原書章節對照','quiz-adv-open-source',q.id,'small subtle')}</div>${isRevealed?`<section class="feedback quiz-adv-feedback ${hasChoice&&rec.choice!==q.correctIndex?'is-wrong':''}" aria-label="作答解析"><div class="feedback-head" role="status">${hasChoice?(rec.choice===q.correctIndex?'✓ 答對了':'✗ 這一題值得再練一次'):'解析檢閱'} · 正確答案 ${'ABCD'[corrPos]}</div><div class="feedback-content">${difficultyNote}${expText?`<div class="reason-step"><span class="step-number">1</span><div><h3>${isCore?'為什麼是這個答案':'核心臨床推理與解析'}</h3><p class="preline">${esc(expText)}</p></div></div>`:''}${hasSteps?`<div class="quiz-adv-reasoning" data-quiz-adv-reasoning><h3>多步臨床推理與條件反轉</h3>${q.decisiveDiscriminator?`<p><strong>關鍵鑑別點：</strong>${esc(q.decisiveDiscriminator)}</p>`:''}${closestText?`<p><strong>最接近干擾項（${'ABCD'[closestPos>=0?closestPos:q.closestDistractorIndex]}）：</strong>${esc(closestText)}</p>`:''}${Array.isArray(q.reasoningSteps)&&q.reasoningSteps.length?`<div class="quiz-adv-steps"><strong>多步推理步驟：</strong><ol>${q.reasoningSteps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></div>`:''}${q.counterfactual?`<p><strong>條件反轉 Counterfactual：</strong>${esc(q.counterfactual)}</p>`:''}</div>`:''}${isCore?questionSource(q)+medicalReviewNote(q.medicalReview)+refs(q.refs):`<div class="quiz-adv-rationales" data-quiz-adv-rationales><h3>四選項逐一解析與條件反轉（Rationale &amp; When True）</h3><ol class="quiz-rationale-list">${order.map((srcIdx,pos)=>{const opt=q.options[srcIdx];const txt=typeof opt==='string'?opt:opt.text;const rat=opt?.rationale||(Array.isArray(q.rationales)?q.rationales[srcIdx]:'');const wt=opt?.whenTrue||(Array.isArray(q.whenTrue)?q.whenTrue[srcIdx]:'');return `<li class="${srcIdx===q.correctIndex?'is-correct':'is-distractor'}"><div class="rationale-head"><strong>${'ABCD'[pos]} · ${srcIdx===q.correctIndex?'✓ 本題正解':'干擾選項'}</strong><span>${esc(txt)}</span></div>${rat?`<p class="rationale-body"><b>為什麼${srcIdx===q.correctIndex?'選':'不選'}：</b>${esc(rat)}</p>`:''}${wt?`<p class="rationale-whentrue"><b>條件反轉（何時成立）：</b>${esc(wt)}</p>`:''}</li>`;}).join('')}</ol></div>${postUpdates}<p class="small quiz-adv-source">來源頁碼：${esc(quizAdvSourceText(q))}</p>`}${window.OphStudy?.ratingHtml?.(pool,q.id)||''}</div></section>`:''}</div></article>`;
}
function quizAdvPageMarkup(){
  const packs=ensureQuizAdvLoaded(quizBankMode);
  visibleQuizPacks=packs;
  const st=quizAdvStatsFor(quizBankMode);
  const titles={'all-banks':['MIXED PRACTICE','四庫混合練習','共筆與歷屆、BCSC、Hard 與陌生病例交錯出題。每題的作答與複習紀錄沿用原題庫。'],bcsc:['BCSC 01–13 / 540 QUESTIONS','BCSC 第 1–13 卷進階題庫','AAO BCSC 臨床推理題，逐選項附為什麼不選與條件反轉（whenTrue）解析。'],hard:['HARD / MULTISTEP CLINICAL REASONING','Hard｜多步臨床推理與限時模考','專練衝突線索、檢查限制與治療先後順序；可單題深練或啟動 12 題／18 分鐘限時盲測。'],extra:['EXTRA / 120 UNFAMILIAR CASES','自編陌生病例題庫（120 題）','把已讀過的 BCSC 概念換成全新臨床病史線索，檢驗跨章節鑑別能力。'],'all-advanced':['ALL ADVANCED / 804 QUESTIONS','三庫混合（BCSC + Hard + 自編病例）','整合 BCSC 1–13 卷 540 題、Hard 多步推理 144 題與自編陌生病例 120 題一次刷齊。']};
  const [kicker,title,sub]=titles[quizBankMode]||titles.bcsc;
  const head=heading(kicker,title,sub,`<div class="heading-stat"><strong>${st.answered}<i> / ${st.total}</i></strong><span>題已練習<br>${st.wrong} 題待補強</span></div>`);
  const hardHero=quizBankMode==='hard'||quizBankMode==='all-advanced'?`<section class="card quiz-hard-hero" data-quiz-hard-actions aria-label="Hard 限時模考與深度單元"><div class="quiz-hard-hero-body"><div><p class="eyebrow">HARD CLINICAL REASONING · 限時模考與決策單元</p><h2>挑戰 12 題／18 分鐘限時盲測，或先讀 8 大深度鑑別決策單元</h2><p class="small">限時盲測交卷前不揭露正誤；深度鑑別單元整理相似表現、檢查限制與治療分歧。</p></div><div class="quiz-hard-hero-actions">${btn('啟動 12 題／18 分鐘限時盲測','quiz-hard-timed','','primary')}${btn('開啟 8 大深度鑑別單元與原書對照','quiz-hard-deepdives','')}</div></div></section>`:'';
  const volOptions=BCSC_VOLUMES.map(([id,code,name])=>`<option value="${id}" ${quizAdvVolume===id?'selected':''}>${code} · ${esc(name)}</option>`).join('');
  const domSelect=quizBankMode==='hard'||quizBankMode==='all-advanced'?`<label class="small" for="quiz-adv-domain">領域</label><select class="select" id="quiz-adv-domain" data-quiz-adv-filter="domain" aria-label="臨床領域"><option value="all">全部領域</option>${HARD_DOMAINS.map(([id,name])=>`<option value="${id}" ${quizAdvDomain===id?'selected':''}>${esc(name)}</option>`).join('')}</select>`:'';
  const volume=quizBankMode==='all-banks'?'':`<label class="small" for="quiz-adv-volume">卷別</label><select class="select" id="quiz-adv-volume" data-quiz-adv-filter="volume" aria-label="BCSC 卷別"><option value="all">全部卷別 S01–S13</option>${volOptions}</select>`;
  const toolbar=`<div class="toolbar quiz-toolbar quiz-adv-toolbar" data-quiz-adv-toolbar>${volume}${domSelect}<label class="small" for="quiz-adv-status">狀態</label><select class="select" id="quiz-adv-status" data-quiz-adv-filter="status" aria-label="作答狀態"><option value="all" ${quizAdvStatus==='all'?'selected':''}>全部狀態</option><option value="unanswered" ${quizAdvStatus==='unanswered'?'selected':''}>尚未作答</option><option value="wrong" ${quizAdvStatus==='wrong'?'selected':''}>待補強（答錯）</option><option value="correct" ${quizAdvStatus==='correct'?'selected':''}>已答對</option><option value="due" ${quizAdvStatus==='due'?'selected':''}>到期複習（現在到期）</option><option value="today" ${quizAdvStatus==='today'?'selected':''}>今日待複習</option><option value="srs-weak" ${quizAdvStatus==='srs-weak'?'selected':''}>SRS 弱項</option></select><input class="input quiz-adv-search" id="quiz-adv-search" type="search" value="${esc(quizAdvSearch)}" placeholder="搜尋題幹、考點、解析或頁碼…" aria-label="${quizBankMode==='all-banks'?'搜尋四庫':'搜尋進階題庫'}"><button type="button" class="btn subtle small" id="qShuffle" data-action="quiz-adv-shuffle">隨機重排</button><button type="button" class="btn subtle small" id="qResetShown" data-action="quiz-adv-reset-shown" title="只清除本頁答案，保留 26 週學習紀錄">重設本頁作答</button></div>`;
  const filtered=quizAdvFilteredQuestions(),shown=filtered.slice(0,quizAdvLimit),hydrated=shown.filter(q=>!q._stub);
  const isLoading=packs.some(p=>p.state==='loading');
  const isError=packs.some(p=>p.state==='error');
  const hasPartialError=isError&&hydrated.length>0;
  const errBanner=hasPartialError?`<div class="card quiz-adv-partial-error" data-quiz-adv-error><p>部分進階題庫載入失敗 · <button type="button" class="btn small" data-action="quiz-adv-retry-load" data-quiz-adv-retry>重試載入題庫</button></p></div>`:'';
  let listHtml='';
  if(isLoading&&(!hydrated.length||weeklyMock?.adaptive)){
    listHtml='<div class="card empty"><p role="status">正在載入進階題庫…</p></div>';
  }else if(isError&&!hydrated.length){
    listHtml=`<div class="card empty" data-quiz-adv-error><h2>進階題庫暫時無法載入</h2><p>請檢查網路連線後重試載入。</p><p><button type="button" class="btn primary" data-action="quiz-adv-retry-load" data-quiz-adv-retry>重試載入題庫</button></p></div>`;
  }else if(!hydrated.length){
    listHtml=errBanner+`<div class="card empty"><h2>目前篩選條件下沒有符合的題目</h2><p>請調整難度或清除篩選，再試一次。</p></div>`;
  }else{
    listHtml=errBanner+hydrated.map((q,i)=>quizAdvCardMarkup(q,i,filtered.length)).join('')+(isLoading?'<div class="card"><p role="status">正在載入此卷題目…</p></div>':'')+(filtered.length>shown.length?`<div class="quiz-adv-more"><button type="button" class="btn primary" data-action="quiz-adv-more">載入更多題目（已顯示 ${shown.length} / ${filtered.length} 題，顯示下 25 題）</button></div>`:'');
  }
  if(weeklyMock?.daily){
    const count=weeklyMock.submitted.size,done=count===filtered.length;
    const name=weeklyMock.mock?'第 '+weeklyMock.mockWeek+' 週指定再測':'今日適性練習';
    return heading('',name,
      `${weeklyMock.daily}　已答 ${count} / ${filtered.length} 題。離開會保留作答，回到計畫後重新安排。`,
      btn('返回每日計畫','weekly-open','','small'))+
      `<div id="quizList" class="quiz-adv-list" data-quiz-adv-list data-weekly-adaptive-session data-weekly-daily-session="${weeklyMock.daily}">${listHtml}</div>`+
      (done?btn('回到今日查看進度','weekly-open','','primary'):'');
  }
  if(weeklyMock?.adaptive){
    const count=weeklyMock.submitted.size,done=count===filtered.length;
    const back=btn(done?'查看下一組':'返回本週計畫','weekly-open','','small');
    return heading('',`第 ${weeklyMock.week} 週適性練習`,
      `本組已答 ${count} / ${filtered.length} 題。回到計畫後會依最新作答重新選題。`,back)+
      `<div id="quizList" class="quiz-adv-list" data-quiz-adv-list data-weekly-adaptive-session>${listHtml}</div>`+
      (done?btn('回到計畫看本週進度','weekly-open','','primary'):'');
  }
  if(weeklyMock){
    return heading('',`第 ${weeklyMock.week} 週四庫混合再測`,
      `本次已答 ${weeklyMock.submitted.size} / ${filtered.length} 題。先作答再看解析，離開後保留作答紀錄。`,
      btn('結束再測','quiz-bank','all-banks','small'))+weeklyEntryMarkup()+
      `<div id="quizList" class="quiz-adv-list" data-quiz-adv-list>${listHtml}</div>`;
  }
  return head+quizDifficultyMarkup(filtered.length,isLoading&&quizAdvSearch.trim())+weeklyEntryMarkup()+quizProgressMarkup()+quizBankSwitcherMarkup()+hardHero+toolbar+`<div id="quizList" class="quiz-adv-list" data-quiz-adv-list>${listHtml}</div>`;
}
function specQuizModeBarMarkup(){
  if(SPEC.id==='oph')return '';
  const hospPastCount=D.questions.filter(isHospPastExam).length;
  const pastCount=D.questions.filter(q=>q.pastExam).length;
  const wPastCount=window.OphWritten?.pastCount?.(SPEC.id)||(SPEC.id==='ent'?16:0);
  const wIsPast=wPastCount>0&&specQuizMode==='written'&&(window.OphWritten?.getQuizScope?/^past/.test(window.OphWritten.getQuizScope()):/^past/.test(specWrittenScope));
  const items=[
    ['mcq',`單選題練習（${D.questions.length} 題）`,specQuizMode==='mcq'&&S.mode!=='kaogu-hosp'&&S.mode!=='kaogu'],
    ...(hospPastCount>0?[['mcq-past-hosp',`110–113 各院考古單選（${hospPastCount} 題）`,specQuizMode==='mcq'&&S.mode==='kaogu-hosp']]:[]),
    ...(pastCount>0?[['mcq-past',`${hospPastCount>0?'歷屆與講義考點單選':'歷屆考點單選'}（${pastCount} 題）`,specQuizMode==='mcq'&&S.mode==='kaogu']]:[]),
    ...(wPastCount>0?[['written-past',SPEC.id==='ent'?'110–113 筆試申論（16 組 · 中榮為主 · 含完整答案）':`110–113 各院筆試申論（${wPastCount} 組 · 含完整答案）`,wIsPast]]:[]),
    ['written','手寫問答題（手寫板＋文字作答＋標準答案）',specQuizMode==='written'&&!wIsPast]
  ];
  return `<div class="quiz-spec-modes" data-spec-quiz-mode role="group" aria-label="筆試題型切換">${items.map(([id,lbl,active])=>`<button type="button" class="btn small ${active?'primary':'subtle'}" data-action="spec-quiz-mode" data-value="${id}" aria-pressed="${active}">${esc(lbl)}</button>`).join('')}</div>`;
}
function quizPage(){
  visibleQuizPacks=[];
  if(SPEC.id!=='oph'){
    if(specQuizMode==='written'){
      const head=heading('01 / WRITTEN Q&A','手寫問答題（手寫板＋文字作答＋標準答案）','支援 Apple Pencil／觸控手寫板與文字作答，逐題核對必寫得分要點並排入間隔複習。','');
      return head+specQuizModeBarMarkup()+(window.OphWritten?.quizBankHtml?.(SPEC.id)||`<section class="card card-pad" data-written-slot="quiz" data-spec-id="${esc(SPEC.id)}"${specWrittenScope==='past'&&SPEC.id==='ent'?' data-written-scope="past"':''}></section>`);
    }
    const base=quiz();
    const idx=base.indexOf('<div class="grid">');
    return idx<0?base+specQuizModeBarMarkup():base.slice(0,idx)+specQuizModeBarMarkup()+base.slice(idx);
  }
  if(quizBankMode==='written'){
    const head=heading('WRITTEN Q&A / INK & TEXT','手寫問答題（手寫板＋文字作答＋標準答案）','全章節必考簡答、BCSC 1–13 卷推導與 Hard 臨床申論；支援 Apple Pencil／觸控手寫板與文字作答，附標準答案與得分點 Checklist。','');
    return head+quizBankSwitcherMarkup()+(window.OphWritten?.quizBankHtml?.('oph')||'<section class="card card-pad" data-written-slot="quiz"></section>');
  }
  if(quizBankMode!=='core')return quizAdvPageMarkup();
  weeklyCoreShow(question());
  const base=quiz();
  const splitIdx=base.indexOf('<div class="grid">');
  if(splitIdx<0)return quizBankSwitcherMarkup()+base;
  // Share the per-bank counts within this render only, never across answers or syncs.
  const banks=quizProgressBank==='all-banks'?{bcsc:{total:0,answered:0},hard:{total:0,answered:0},extra:{total:0,answered:0}}:null;
  return base.slice(0,splitIdx)+quizDifficultyMarkup(S.ids.length)+weeklyEntryMarkup()+quizProgressMarkup(banks)+quizBankSwitcherMarkup()+quizCoreAdvBannerMarkup(banks)+base.slice(splitIdx);
}

/* Exam schedule for the home page and the rail badge; ophthalmology only, read once per load. */
function loadExamSchedule(){
  if(examState!=='idle'||!tabAllowed('schedule')||typeof fetch!=='function')return;
  examState='loading';
  (window.OphFetch||fetch)('content/exam-schedule.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('schedule');return r.json();}).then(data=>{
    if(window.OphSchedule?.validate)window.OphSchedule.validate(data);
    else if(!data||!Array.isArray(data.hospitals))throw Error('schedule');
    examData=data;examState='ready';
  }).catch(()=>{examData=null;examState='error';}).then(()=>{
    // Do not replace the timer, an open manual entry or a focused menu item.
    const badge=scheduleBadge();
    if(badge)$('#nav [data-value="schedule"]')?.insertAdjacentHTML?.('beforeend',badge);
    if(S.tab!=='today')return;
    const hero=$('#main .exam-hero');
    if(hero)hero.outerHTML=todayExams();
    const deadlines=todayDeadlines();
    if(deadlines)$('#main .today-heading')?.insertAdjacentHTML?.('afterend',deadlines);
  });
}
function examEvents(){
  if(!examData)return [];
  const today=taipeiDate(Date.now());
  return examData.hospitals.flatMap(h=>(h.events||[]).map(e=>({...e,hospitalId:h.id,hospitalName:h.name}))).filter(e=>typeof e.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&e.date>=today).sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'99:99').localeCompare(b.time||'99:99'));
}
function examDays(){
  const groups=new Map();
  for(const e of examEvents()){if(!EXAM_TYPES[e.type])continue;const k=e.hospitalId+'|'+e.date;if(!groups.has(k))groups.set(k,{date:e.date,name:e.hospitalName,events:[]});groups.get(k).events.push(e);}
  return [...groups.values()];
}
function examDetail(g){
  if(!g.events.some(e=>e.time))return [...new Set(g.events.filter(e=>e.type!=='checkin').map(e=>EXAM_TYPES[e.type]))].join('、')+'時間待通知';
  return g.events.filter(e=>e.time||e.type!=='checkin').map(e=>EXAM_TYPES[e.type]+(e.time?' '+e.time:'時間待通知')).join(' · ');
}

/* 今日: what to do now, built only from data the app already has. */
function todayStats(st){
  return `<dl class="today-stats"><div><dt>選擇題已練習</dt><dd>${st.answered}<small> / ${D.questions.length}</small></dd></div><div><dt>待補強</dt><dd>${st.wrong}</dd></div><div><dt>口試已演練</dt><dd>${st.interviews}<small> / ${D.interview.length}</small></dd></div></dl>`;
}
function todayDeadlines(){
  const list=examEvents().filter(e=>e.type==='deadline'&&daysUntil(e.date)<=14);
  if(!list.length)return '';
  return `<div class="deadline-strip" role="note"><strong>報名截止</strong>${list.slice(0,4).map(e=>{const n=daysUntil(e.date);return `<span>${n===0?'今天':shortDate(e.date)}${e.time?' '+esc(e.time):''} · ${esc(e.hospitalName)} ${esc(e.title)}</span>`;}).join('')}</div>`;
}
function todayExams(){
  if(!tabAllowed('schedule'))return '';
  if(examState==='idle'||examState==='loading')return '<section class="exam-hero" aria-label="下一場甄試"><p class="exam-kicker">下一場甄試</p><p class="exam-when" role="status">正在讀取考試時程…</p></section>';
  const days=examDays();
  if(!days.length)return `<section class="exam-hero" aria-label="下一場甄試"><p class="exam-kicker">下一場甄試</p><h2>${examState==='error'?'目前無法讀取考試時程':'近期沒有已排定的甄試'}</h2><div class="exam-foot">${btn('完整考試時程','tab','schedule','exam-link')}</div></section>`;
  const [next,...rest]=days,n=daysUntil(next.date),place=next.events.find(e=>e.location)?.location;
  return `<section class="exam-hero" aria-labelledby="exam-next"><div class="exam-head"><div><p class="exam-kicker">下一場甄試</p><h2 id="exam-next">${esc(next.name)}</h2><p class="exam-when">${shortDate(next.date)} · ${esc(examDetail(next))}${place?' · '+esc(place):''}</p></div><p class="exam-count">${n===0?'<strong>今天</strong>':`<strong>${n}</strong><span>天後</span>`}</p></div>${rest.length?`<ol class="exam-list">${rest.slice(0,3).map(g=>{const d=daysUntil(g.date);return `<li><span class="exam-date">${shortDate(g.date)}</span><span class="exam-name"><strong>${esc(g.name)}</strong><span>${esc(examDetail(g))}</span></span><span class="exam-days">${d===0?'今天':d+' 天'}</span></li>`;}).join('')}</ol>`:''}<div class="exam-foot">${btn('完整考試時程','tab','schedule','exam-link')}<span class="small">時間以院方正式公告為準</span></div></section>`;
}
function todayPlanLine(){
  const today=taipeiDate(Date.now()),plan=Array.isArray(D.plan)?D.plan:[],p=plan.find(x=>x.date===today),ref=p||plan[plan.length-1];
  if(p&&Array.isArray(p.goals)&&p.goals.length)return `<p class="today-plan"><strong>今日計畫</strong>${esc(p.goals.join('；'))}</p>`;
  if(ref&&Array.isArray(ref.normalDayMinutes)&&Array.isArray(ref.onCallMinimumMinutes))return `<p class="today-plan">建議練習量：一般日 ${ref.normalDayMinutes.join('–')} 分鐘 · 值班日 ${ref.onCallMinimumMinutes.join('–')} 分鐘</p>`;
  return '';
}
function todayReview(st){
  if(!tabAllowed('study')||(SPEC.id!=='oph'&&!D.questions.length))return '';
  const now=quizAdvClockNow(),today=taipeiDate(now);
  let bank;
  // Ophthalmology counts written entries directly. Other specialties only need the
  // question list when they have saved written records to reconcile.
  const checkWritten=SPEC.id!=='oph'&&Object.keys(entries).some(k=>k.startsWith('study:srs:written:'));
  const wItems=checkWritten?window.OphWritten?.getItems?.(SPEC.id)||[]:[];
  if(checkWritten&&!wItems.length)window.OphWritten?.ensureLoaded?.(SPEC.id);
  const wBank=new Set(wItems.map(x=>x.id));
  let due=0,later=0,weak=0,totalSrs=0;
  const dueBy={notes:0,kaogu:0,book:0,hard:0,extra:0,cram:0,atlas:0,written:0};
  for(const [k,v] of Object.entries(entries)){
    if(!k.startsWith('study:srs:')||!v||typeof v!=='object')continue;
    const wid=k.startsWith('study:srs:written:')?k.slice(18):'';
    if(SPEC.id!=='oph'&&!k.startsWith('study:srs:shared:')&&!(wid&&(wBank.size?wBank.has(wid):wid.startsWith(SPEC.id+'-wq-'))))continue;
    // Only shared reviews need to resolve current core IDs. A new learner has none.
    if(k.startsWith('study:srs:shared:')){
      bank??=new Map(D.questions.map(q=>[q.id,q]));
      if(!bank.has(k.slice(17)))continue;
    }
    totalSrs++;
    const at=Date.parse(v.plan?.dueAt),isDue=Number.isFinite(at)&&at<=now;
    if(Number.isFinite(at)){if(isDue)due++;else if(taipeiDate(at)===today)later++;}
    if(v.attempt?.correct===false||['again','hard'].includes(v.plan?.rating))weak++;
    if(isDue&&SPEC.id==='oph'){
      if(k.startsWith('study:srs:shared:'))dueBy[bank.get(k.slice(17)).pastExam?'kaogu':'notes']++;
      else if(k.startsWith('study:srs:book:'))dueBy.book++;
      else if(k.startsWith('study:srs:extra:'))dueBy[/^extra-20261022-/.test(k.slice(16))?'hard':'extra']++;
      else if(k.startsWith('study:srs:cram:'))dueBy.cram++;
      else if(k.startsWith('study:srs:atlas:'))dueBy.atlas++;
      else if(k.startsWith('study:srs:written:'))dueBy.written++;
    }
  }
  const bankParts=[['共筆自編',dueBy.notes],['考古考點',dueBy.kaogu],['BCSC 原書',dueBy.book],['Hard 推理',dueBy.hard],['陌生病例',dueBy.extra],['衝刺卡',dueBy.cram],['視覺圖譜',dueBy.atlas],['手寫問答',dueBy.written]].filter(([,n])=>n>0).map(([lbl,n])=>`${lbl} ${n}`);
  const bankLine=SPEC.id==='oph'&&totalSrs>0?`<p class="small today-srs-banks" data-today-srs-banks>${bankParts.length?'到期分佈：'+bankParts.join(' · '):`已建立 ${totalSrs} 筆跨題庫間隔複習排程`}</p>`:'';
  return `<section class="card today-review" aria-labelledby="today-review-title"><div class="today-card-head"><h2 id="today-review-title">今日複習</h2><span class="small">台北時間</span></div><div class="today-counts"><div><span>現在到期</span><strong>${due}</strong></div><div><span>今日稍後</span><strong>${later}</strong></div><div><span>弱項</span><strong>${weak}</strong></div></div>${bankLine}<p class="today-note">${due?`有 ${due} 題到期：先清掉，再練新題。`:'目前沒有到期題目，可以先練新題或錯題。'}</p><div class="today-actions">${btn(due?'開始今日複習':'打開複習清單','tab','study','primary')}${st.wrong?btn('錯題再練 '+st.wrong,'wrong'):btn('從新題開始','today-new')}</div>${todayPlanLine()}</section>`;
}
function todayReading(){
  const t=D.topics.find(x=>x.id===S.learn&&x.chapter)||D.topics.find(x=>x.chapter)||D.topics[0];
  if(!t)return '';
  const started=Object.keys(entries).length>0,qs=topicQuestions(t),done=qs.filter(q=>entries['q:'+q.id]).length;
  return `<article class="card home-card"><p class="today-kicker">${started?'繼續閱讀':'從這裡開始'} · 章節教材</p><h3>${t.chapter?String(t.chapter).padStart(2,'0')+' ':''}${esc(t.title)}</h3><p class="today-summary">${esc(t.summary||'')}</p>${qs.length?`<p class="small">本章已答 ${done} / ${qs.length} 題</p>`:''}<div class="today-actions">${btn(started?'繼續閱讀':'開始閱讀','learn-topic',t.id,'primary')}${qs.length?btn('做本章 '+qs.length+' 題','practice-topic',t.id):''}</div></article>`;
}
function todayQuiz(st){
  if(!D.questions.length)return '';
  const cur=question(),q=cur||D.questions[0];
  const hasHospPast=SPEC.id!=='oph'&&D.questions.some(isHospPastExam);
  const advLinks=SPEC.id==='oph'?`<div class="today-quiz-banks" data-today-quiz-banks aria-label="進階題庫快速啟動">${btn('BCSC 1–13 卷（540 題）','quiz-bank-open','bcsc','small subtle')}${btn('Hard 多步臨床推理','quiz-bank-open','hard','small subtle')}${btn('自編陌生病例（120 題）','quiz-bank-open','extra','small subtle')}${btn('手寫問答題','quiz-bank-open','written','small subtle')}</div>`:`<div class="today-quiz-banks" data-today-spec-written aria-label="手寫問答題快速啟動">${hasHospPast?btn('110–113 各院考古單選','spec-quiz-mode','mcq-past-hosp','small subtle')+btn(SPEC.id==='ent'?'110–113 筆試申論（中榮為主）':'110–113 各院筆試申論','spec-quiz-mode','written-past','small subtle'):''}${btn('手寫問答題','spec-quiz-mode','written','small subtle')}</div>`;
  return `<article class="card home-card"><p class="today-kicker">${cur?`繼續筆試 · 第 ${S.qi+1} / ${S.ids.length} 題`:'筆試練習'}</p><h3>${esc(shortTitle(q.topicId))}</h3><p class="today-summary clamp">${esc(q.stem)}</p><p class="small">已練習 ${st.answered} / ${D.questions.length} · 待補強 ${st.wrong}</p><div class="today-actions">${cur?btn('繼續作答','today-core-quiz','continue','primary'):btn('開始練習','all','','primary')}${btn('換主題','today-core-quiz','topic')}</div>${advLinks}</article>`;
}
function todayInterview(st){
  const i=currentInterview();if(!i)return '';
  const mapLinks=`<div class="today-quiz-banks" data-today-knowledge-map aria-label="知識地圖與簡報工具快速啟動">${btn('知識地圖','knowledge-map-open','#knowledge-map','small subtle')}${btn('Obsidian 285 動態簡報外掛','knowledge-map-open','#knowledge-map-obsidian-motion-285','small subtle')}</div>`;
  return `<article class="card home-card"><p class="today-kicker">面試演練 · ${i.clinical?'臨床口試':'通用面試'}</p><h3>${esc(i.title)}</h3><p class="today-summary clamp">${esc(i.question)}</p><p class="small">目標 ${i.durationSeconds} 秒 · 已演練 ${st.interviews} / ${D.interview.length}</p><div class="today-actions">${btn('開始計時練習','interview',i.id,'primary')}${btn('換一題','tab','interview')}</div>${mapLinks}</article>`;
}
function todayChapters(){
  const ch=D.topics.filter(t=>t.chapter);if(!ch.length)return '';
  // One pass over current answers. Keep the same direct and folded membership as topicQuestions().
  const counts=new Map(ch.map(t=>[t.id,{total:0,done:0}]));
  function count(row,q){
    if(!row)return;
    row.total++;
    if(entries['q:'+q.id])row.done++;
  }
  for(const q of D.questions){
    const direct=counts.get(q.topicId);
    count(direct,q);
    const merged=SPEC.id==='oph'&&counts.get(LEGACY_TOPICS[q.topicId]);
    if(merged!==direct)count(merged,q);
  }
  return `<section class="today-chapters" aria-labelledby="today-chapters-title"><div class="today-section-head"><h2 id="today-chapters-title">${ch.length} 章進度</h2>${btn('全部章節教材','tab','notebook','small subtle')}</div><div class="chapter-tiles">${ch.map(t=>{const {total,done}=counts.get(t.id),pct=total?Math.round(done/total*100):0;return `<button class="chapter-tile" data-action="learn-topic" data-value="${esc(t.id)}"><span class="tile-no">${String(t.chapter).padStart(2,'0')}</span><span class="tile-name">${esc(shortTitle(t.id))}</span><span class="tile-meta">${total?`${done} / ${total} 題`:'閱讀'}</span><span class="tile-bar" aria-hidden="true"><span style="width:${pct}%"></span></span></button>`;}).join('')}</div></section>`;
}
let todayDateFormat;
function todayPage(){
  loadExamSchedule();
  todayDateFormat??=new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',month:'long',day:'numeric',weekday:'long'});
  const date=todayDateFormat.format(new Date());
  const has=D.topics.length||D.questions.length||D.interview.length,st=has&&stats();
  const head=`<div class="heading today-heading"><div><p class="today-date">${esc(date)}</p><h1>今日</h1><p class="subtitle">到期複習、下一場甄試、上次讀到的地方，都在這一頁。</p></div>${has?todayStats(st):''}</div>`;
  if(!has)return head+pendingCard('今日');
  const daily=SPEC.id==='oph'?studyTimerMarkup()+'<button type="button" class="weekly-entry today-daily" data-action="weekly-open">26 週學習計畫<span>查看今日課表及補課 ›</span></button>':'';
  return head+todayDeadlines()+daily+`<div class="today-row">${todayExams()}${todayReview(st)}</div><div class="today-continue">${todayReading()}${todayQuiz(st)}${todayInterview(st)}</div>`+todayChapters();
}
/* layout-shell:end */
