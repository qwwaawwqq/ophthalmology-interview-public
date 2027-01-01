// Difficulty calibration reads first answers only. It never writes storage, never
// changes an entry and never re-grades a question: the editorial level stays as is.
const CALIBRATION_LEVELS=['basic','moderate','advanced'];
// Same thresholds as the weekly report: 10 first answers overall, 5 in a narrower scope.
const CALIBRATION_MIN={all:10,scope:5};
function calibrationRow(q,today,ledger=entries){
  const record=ledger[WEEKLY_KEY+q.id],level=quizQuestionLevel(q);
  const days=Array.isArray(record?.days)?record.days:[];
  const firstDay=days.length?weeklyFirstDay(record):null;
  // Only a confirmed formal first answer counts; a retry never changes it.
  const first=!days.length||record.legacy||firstDay>today?null:
    record.choice===q.correctIndex?'correct':'wrong';
  const unknown=days.length&&(days[days.length-1]>today||
    Boolean(record.lastAt&&weeklyDate(new Date(record.lastAt))>today));
  const stillWrong=first===null||unknown?null:record.lastChoice!==q.correctIndex;
  const personal=first==='wrong'&&stillWrong===true&&(level==='basic'||level==='moderate')?'harder':
    first==='correct'&&level==='advanced'?'easier':null;
  // The display-to-submit time of the formal first answer, when one was recorded.
  const firstSeconds=first!==null&&weeklySeconds(record.firstSeconds)?record.firstSeconds:null;
  return {id:q.id,bankKind:q.bankKind,pastExam:q.pastExam===true,level,first,
    firstDay:first===null?null:firstDay,retries:Math.max(0,days.length-1),stillWrong,firstSeconds,personal};
}
function calibrationRows(today,ledger=entries){
  const rows=[];
  for(const q of weeklyIndex().values())rows.push(calibrationRow(q,today,ledger));
  return rows;
}
// The anonymous file a learner may send to the maintainer (scripts/calibrate-difficulty.py).
// Exactly these keys: no device, sync settings, free text, time finer than a day or plan settings.
// A row needs a confirmed first answer, a known latest answer and an editorial level.
const CALIBRATION_BANKS=['core','bcsc','hard','extra'];
function calibrationExport(exportedAt,contentVersion,today=weeklyDate(),ledger=entries){
  const rows=calibrationRows(today,ledger).filter(r=>r.first!==null&&r.stillWrong!==null&&
    CALIBRATION_LEVELS.includes(r.level)&&CALIBRATION_BANKS.includes(r.bankKind)).map(r=>({
    id:r.id,bankKind:r.bankKind,pastExam:r.pastExam,level:r.level,first:r.first,retries:r.retries,
    stillWrong:r.stillWrong,firstDay:r.firstDay,firstSeconds:r.firstSeconds}));
  return {schemaVersion:1,kind:'oph-difficulty-calibration',exportedAt,
    contentVersion:typeof contentVersion==='string'&&/^[0-9a-f]{16}$/.test(contentVersion)?contentVersion:null,rows};
}
// The learner's own signal beside the editorial level. It never re-grades the question.
const CALIBRATION_PERSONAL={harder:'對你比評級難',easier:'對你比評級易'};
function calibrationPersonalNote(q){
  if(SPEC.id!=='oph'||!q)return '';
  const indexed=weeklyIndex().get(q.id);
  if(!indexed)return '';
  const row=calibrationRow(indexed,weeklyDate());
  if(row.first===null)return '';
  const parts=['你的首答：'+(row.first==='correct'?'答對':'答錯')];
  if(row.retries)parts.push(`重做 ${row.retries} 次`);
  if(row.stillWrong!==null)parts.push(row.stillWrong?'目前仍錯':'目前已答對');
  const tag=CALIBRATION_PERSONAL[row.personal];
  return `<p class="small calibration-personal" data-calibration-personal="${row.personal||'none'}"><span>${parts.join(' · ')}</span>${tag?`<span class="tag calibration-personal-tag">${tag}</span>`:''}</p>`;
}
const CALIBRATION_MISMATCH_LIMIT=20;
function calibrationMismatchMarkup(today=weeklyDate()){
  if(SPEC.id!=='oph')return '';
  const order={basic:0,moderate:1};
  const blind=weeklyReportBlind(weeklyReport(today));
  const rows=blind?[]:calibrationRows(today).filter(r=>r.personal==='harder').sort((a,b)=>
    order[a.level]-order[b.level]||b.firstDay.localeCompare(a.firstDay)||a.id.localeCompare(b.id));
  const shown=rows.slice(0,CALIBRATION_MISMATCH_LIMIT);
  const list=shown.map(r=>`<li data-calibration-mismatch="${esc(r.id)}">
      <span>${esc(WEEKLY_LABELS[r.bankKind]||r.bankKind)} · 編輯評級${esc(QUIZ_DIFFICULTIES[r.level])}<small>首答 ${esc(r.firstDay)} · 重做 ${r.retries} 次 · ${esc(r.id)}</small></span>
      ${btn('練這題','weekly-review',r.id,'small')}</li>`).join('');
  const count=blind?'指定再測進行中':rows.length>shown.length?`前 ${shown.length} / ${rows.length} 題`:`${rows.length} 題`;
  const body=blind?'<p>完成指定再測後，再查看與評級不符的題目。</p>':
    list?`<ul class="weekly-list calibration-mismatch-list">${list}</ul>`:
      '<p>目前沒有首答答錯且仍答錯的基礎或中等題。</p>';
  return `<details class="quiz-progress calibration-mismatch" id="calibration-mismatch">
    <summary>與評級不符的題目<span>${count}</span></summary>
    <p class="weekly-note">編輯評為基礎或中等、你首答答錯且目前仍錯的題目。先列基礎再列中等，同級依首答日期由新到舊。</p>
    ${body}
    <p class="weekly-note">這些是你個人的作答訊號，不是題目的新分級。</p>
  </details>`;
}
function calibrationSummary(today,ledger=entries){
  const names=['all',...WEEKLY_BANKS,'core-past','core-self'];
  const scopes=Object.fromEntries(names.map(name=>[name,
    Object.fromEntries(CALIBRATION_LEVELS.map(level=>[level,{first:0,correct:0,rate:null}]))]));
  for(const row of calibrationRows(today,ledger)){
    if(row.first===null||!CALIBRATION_LEVELS.includes(row.level))continue;
    const keys=['all',row.bankKind];
    if(row.bankKind==='core')keys.push(row.pastExam?'core-past':'core-self');
    for(const key of keys){
      const cell=scopes[key]?.[row.level];
      if(!cell)continue;
      cell.first++;
      if(row.first==='correct')cell.correct++;
    }
  }
  for(const name of names){
    const min=name==='all'?CALIBRATION_MIN.all:CALIBRATION_MIN.scope;
    for(const level of CALIBRATION_LEVELS){
      const cell=scopes[name][level];
      if(cell.first>=min)cell.rate=cell.correct/cell.first;
    }
  }
  // Compare with integer cross-products so a gap of exactly 10 points is not lost to rounding.
  const below=(a,b,points)=>100*(b.correct*a.first-a.correct*b.first)>=points*a.first*b.first;
  const inversions=[];
  for(const name of names){
    for(let i=0;i<CALIBRATION_LEVELS.length;i++){
      for(let j=i+1;j<CALIBRATION_LEVELS.length;j++){
        const easier=scopes[name][CALIBRATION_LEVELS[i]],harder=scopes[name][CALIBRATION_LEVELS[j]];
        if(easier.rate===null||harder.rate===null||!below(easier,harder,10))continue;
        inversions.push({scope:name,easier:CALIBRATION_LEVELS[i],harder:CALIBRATION_LEVELS[j],
          gap:harder.rate-easier.rate});
      }
    }
  }
  const all=scopes.all,[basic,moderate,advanced]=CALIBRATION_LEVELS.map(level=>all[level]);
  const ordered=basic.rate===null||moderate.rate===null||advanced.rate===null?null:
    basic.correct*moderate.first>=moderate.correct*basic.first&&
    moderate.correct*advanced.first>=advanced.correct*moderate.first;
  return {scopes,inversions,ordered};
}
// 學習進度 panel (issue #298): the learner's own first answers next to the editorial levels.
// Switching its scope only re-renders; it never touches the round, the filters or a timer.
const CALIBRATION_SCOPES={all:'四庫合計',core:'共筆與歷屆',bcsc:'BCSC',hard:'Hard',extra:'自編陌生病例',
  'core-past':'核心：考古題考點','core-self':'核心：自編題'};
const CALIBRATION_LABELS={basic:'基礎',moderate:'中等',advanced:'進階'};
let quizCalibrationScope='all',quizCalibrationOpen=false;
document.addEventListener('toggle',e=>{
  if(e.target.matches?.('[data-quiz-calibration]')&&e.target.isConnected)quizCalibrationOpen=e.target.open;
},true);
function quizCalibrationChange(el){
  if(el?.id!=='quiz-calibration-scope')return false;
  if(!Object.hasOwn(CALIBRATION_SCOPES,el.value))return true;
  quizCalibrationScope=el.value;
  render();document.getElementById('quiz-calibration-scope')?.focus?.({preventScroll:true});
  return true;
}
function quizCalibrationMarkup(today=weeklyDate()){
  if(SPEC.id!=='oph')return '';
  const summary=calibrationSummary(today),name=quizCalibrationScope,cells=summary.scopes[name];
  const min=name==='all'?CALIBRATION_MIN.all:CALIBRATION_MIN.scope,label=CALIBRATION_SCOPES[name];
  const options=Object.entries(CALIBRATION_SCOPES).map(([id,text])=>
    `<option value="${id}"${id===name?' selected':''}>${text}</option>`).join('');
  const rows=CALIBRATION_LEVELS.map(level=>{
    const {first,correct,rate}=cells[level];
    const shown=rate===null?`—<span class="quiz-calibration-low">樣本不足（${first}/${min}）</span>`:
      `<strong>${Math.round(rate*100)}%</strong>`;
    return `<tr data-calibration-level="${level}" data-first="${first}" data-correct="${correct}" data-rate="${rate===null?'':rate}">
      <th scope="row">${CALIBRATION_LABELS[level]}</th><td>${first}</td><td>${correct}</td><td>${shown}</td></tr>`;
  }).join('');
  const inversions=summary.inversions.filter(x=>x.scope===name);
  const missing=CALIBRATION_LEVELS.some(level=>cells[level].rate===null);
  const verdict=inversions.length?inversions.map(x=>
      `<li>${CALIBRATION_LABELS[x.harder]}題的首答正確率比${CALIBRATION_LABELS[x.easier]}題高 ${Math.round(x.gap*100)} 個百分點</li>`).join(''):
    `<li>${missing?'首答樣本不足，暫不判讀':'你的首答正確率與編輯分級順序一致'}</li>`;
  return `<details class="quiz-calibration" data-quiz-calibration${quizCalibrationOpen?' open':''}>
    <summary>難度校準<span>${label}</span></summary>
    <select class="select" id="quiz-calibration-scope" aria-label="難度校準統計範圍">${options}</select>
    <div class="quiz-calibration-scroll"><table aria-label="${label}各難度首答正確率">
      <thead><tr><th scope="col">編輯分級</th><th scope="col">首答題數</th><th scope="col">首答答對</th><th scope="col">首答正確率</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <ul class="quiz-calibration-verdict" data-calibration-verdict="${inversions.length?'inverted':missing?'insufficient':'ordered'}">${verdict}</ul>
    <p>這是你自己的首答資料，只用來對照編輯分級，不能換算成甄審通過率；題目分級本身不會因此改變。</p>
  </details>`;
}
