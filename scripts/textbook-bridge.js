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
  rememberLocation(){rememberWorkspace();},
  saveStatus(){return document.getElementById('save-status')?.textContent||'';}
};
/* textbook-bridge:end */
