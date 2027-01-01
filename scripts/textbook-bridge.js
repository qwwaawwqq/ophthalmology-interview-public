/* textbook-bridge:start */
// Shape validation deliberately does not depend on a lazily loaded book.
function textbookQuestionEntry(v){
  if(!v||typeof v!=='object'||Array.isArray(v)||!Number.isInteger(v.choice)||v.choice<0||v.choice>3)return null;
  const value={version:1,choice:v.choice,revealed:v.revealed===true,confidence:[0,1,2,3].includes(v.confidence)?v.confidence:0,edition:typeof v.edition==='string'?v.edition.slice(0,40):'',at:validDate(v.at)};
  if(v.revealed===false&&Number.isInteger(v.lastSubmittedChoice)&&v.lastSubmittedChoice>=0&&v.lastSubmittedChoice<=3){
    value.lastSubmittedChoice=v.lastSubmittedChoice;
  }
  return value;
}
function textbookEntry(key,v){
  if(!key.startsWith('textbook:'))return undefined;
  if(/^textbook:extra-question:extra-\d{8}-q\d{3}$/.test(key))return textbookQuestionEntry(v);
  if(!/^textbook:(unit|question):bcsc-s(?:0[1-9]|1[0-3])-(?:ch\d{3}-u\d{2}|rq\d{3}|ch\d{3}-iq\d{3})$/.test(key)||!v||typeof v!=='object'||Array.isArray(v))return null;
  if(key.startsWith('textbook:unit:')&&!/-ch\d{3}-u\d{2}$/.test(key))return null;
  if(key.startsWith('textbook:question:')&&/-u\d{2}$/.test(key))return null;
  if(key.startsWith('textbook:unit:')){
    if(!['review','known'].includes(v.rating))return null;
    const at=validDate(v.at),edition=typeof v.edition==='string'?v.edition.slice(0,40):'';
    return {version:1,rating:v.rating,edition,at};
  }
  return textbookQuestionEntry(v);
}
function textbookPage(){return '<p class="tb-small">原創教材與題目涵蓋原書主要主題與章節重點；每卷另有原創圖解與進階推演。原書全文與圖表可選取自己的本機 PDF 查看。</p><section id="textbook-root" aria-label="原文書進階"><p role="status">正在開啟原文書書架…</p></section>';}
// Filled by apply-textbook.py. Ratings never enter the answer or SRS records.
const bcscDifficulty = Object.freeze(/* bcsc-difficulty */{});
const extraDifficulty = Object.freeze(/* extra-difficulty */{});
// Filled by apply-textbook.py: the figures of one volume, so a chapter does not wait for all thirteen.
const atlasIndex = Object.freeze(/* atlas-index */{});
window.OphTextbookBridge={
  manifestVersion:/* manifest-version */'',
  atlasVolume(id){return Object.hasOwn(atlasIndex,id)?atlasIndex[id]:null;},
  // Reuse the full-volume version that apply-layout.py generated for quiz fallback.
  practiceVersion(id){
    const version=this.bookVersion('content/textbook-depth/'+id+'.json');
    return version&&version+'-'+this.manifestVersion+'-p1';
  },
  quizIndex(id){return QUIZ_INDEX.find(p=>p.bookId===id);},
  bookVersion(path){return QUIZ_INDEX.find(p=>p.fallback?.startsWith(path+'?v='))?.fallback.split('?v=')[1];},
  difficultyNote(id,pool='book'){
    const ratings=pool==='extra'?extraDifficulty:bcscDifficulty;
    return coreDifficultyNote({difficulty:ratings[id]});
  },
  read(kind,id){const key='textbook:'+kind+':'+id;return textbookEntry(key,entries[key])||null;},
  all(){return Object.fromEntries(Object.entries(entries).filter(([key])=>key.startsWith('textbook:')));},
  write(kind,id,value){
    const key='textbook:'+kind+':'+id;
    // A new draft replaces the previous choice in this same record. Keep its submitted
    // result until the learner confirms a new answer, even across reloads or exports.
    const old=entries[key],lastSubmittedChoice=old?.revealed?old.choice:old?.lastSubmittedChoice;
    const valid=textbookEntry(key,{...value,lastSubmittedChoice,at:now()});
    if(!valid)throw Error('原文書進度格式無效');
    put(key,valid);
  },
  activityChanged(){studyActivityChanged();},
  rememberLocation(){rememberWorkspace();},
  saveStatus(){return document.getElementById('save-status')?.textContent||'';}
};
// Replay validated reader events through the same validators, weekly
// accounting and award rules. A journal is retired only after a durable save.
function resumeTextbook(){
  if(SPEC.id!=='oph')return false;
  const early=window.OphEarlyReader;
  let s;
  const drafts=new Map(),prefix=SPEC.storePrefix+'reader-journal-v1:';
  try{
    s=window.localStorage;
    for(const key of Object.keys(s||{})){
      if(!key.startsWith(prefix)||!deviceSettings().autosave)continue;
      const doc=readJSON(s,key);
      if(doc?.generation===deviceGeneration&&Array.isArray(doc.events))
        drafts.set(key,{doc,raw:JSON.stringify(doc)});
    }
  }catch{}
  if(early&&early.pending.generation===deviceGeneration)
    drafts.set(early.key,{doc:early.pending,raw:JSON.stringify(early.pending)});
  let modified=false;
  if(drafts.size){
    const rows=new Map(QUIZ_INDEX.filter(p=>p.bankKind==='bcsc').flatMap(p=>p.rows));
    const events=[...drafts.values()].flatMap(({doc})=>doc.events.filter((e,i,list)=>{
      if(!Array.isArray(e)||typeof e[0]!=='string'||!studyISO(e[1]?.at))return false;
      if(!e[0].startsWith('study:srs:book:'))return true;
      const id=e[0].split(':').pop(),v=e[1],next=list[i+1];
      // A grade changes the plan on a prior attempt. A new attempt must
      // be paired with its actual submitted answer in this same journal.
      if(v.attempt?.correct&&v.attempt?.rated)return true;
      if(next?.[0]!=='textbook:question:'+id||next[1]?.revealed!==true||!studyISO(next[1].at))return false;
      const answer=textbookEntry(next[0],next[1]);
      return answer&&v.attempt?.correct===(answer.choice===rows.get(id))&&!(entries[next[0]]?.at>answer.at);
    }))
      .sort((a,b)=>Date.parse(a[1].at)-Date.parse(b[1].at));
    for(const [key,v] of events){
      const study=key.startsWith('study:srs:book:');
      const value=study?studyEntry(key,v):textbookEntry(key,v);
      if(!value)continue;
      const id=key.split(':').pop(),old=entries[key];
      if((study||key.startsWith('textbook:question:'))&&!rows.has(id))continue;
      const same=study&&old?.attempt?.id===value.attempt.id;
      if(old&&(old.at>value.at||old.at===value.at&&!(same&&!old.attempt.rated&&value.attempt.rated)))continue;
      if(study){
        if(!same&&value.attempt.correct&&value.attempt.rated)continue;
        if(old&&value.answerCount<old.answerCount)continue;
        const wasDue=srsDueNow(old,Date.parse(value.attempt.at));
        if(!same&&(!old||wasDue)){
          const award=window.OphProjectCore.award(entries,'question',value.attempt.at,
            {pool:'book',id,correct:value.attempt.correct,wasDue});
          if(award)entries[award.key]=award.value;
        }
      }else weeklySubmit(key,value);
      entries[key]=value;
      modified=true;
    }
    if(modified)changed();
    if(!modified||saveLocal()){
      for(const [key,{raw}] of drafts)try{if(s?.getItem(key)===raw)s.removeItem(key);}catch{}
    }
  }
  if(!early)return false;
  window.OphEarlyReader=null;
  for(const [key,value] of early.values){
    if(entries[key]?.at>value.at)return false;
  }
  if(early.waiting||early.pending.generation!==deviceGeneration||!early.target.isConnected||
     early.target!==document.getElementById('textbook-root')||parseRoute(window.location.hash)?.tab!=='textbook')return false;
  // Keep the live reader, focus, in-flight downloads, and the SRS attempt token.
  S.tab='textbook';
  $('#nav').innerHTML=navMarkup();
  $('#section-label').textContent=navs.find(n=>n[0]===S.tab)[2];
  layoutChrome();
  syncPracticeHash();
  window.OphWritten?.bindContainer?.($('#main'));
  early.adopt();
  if(early.lastInput&&Date.now()-early.lastInput<STUDY_IDLE_MS)studyActivity({});
  return true;
}
/* textbook-bridge:end */
