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
  return {id:q.id,bankKind:q.bankKind,pastExam:q.pastExam===true,level,first,
    firstDay:first===null?null:firstDay,retries:Math.max(0,days.length-1),stillWrong,personal};
}
function calibrationRows(today,ledger=entries){
  const rows=[];
  for(const q of weeklyIndex().values())rows.push(calibrationRow(q,today,ledger));
  return rows;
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
