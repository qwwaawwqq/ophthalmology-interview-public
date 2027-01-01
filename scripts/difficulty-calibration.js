// Difficulty calibration reads first answers only. It never writes storage, never
// changes an entry and never re-grades a question: the editorial level stays as is.
const CALIBRATION_LEVELS=['basic','moderate','advanced'];
// Same thresholds as the weekly report: 10 first answers overall, 5 in a narrower scope.
const CALIBRATION_MIN={all:10,scope:5};
function calibrationRows(today,ledger=entries){
  const rows=[];
  for(const q of weeklyIndex().values()){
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
    rows.push({id:q.id,bankKind:q.bankKind,pastExam:q.pastExam===true,level,first,
      firstDay:first===null?null:firstDay,retries:Math.max(0,days.length-1),stillWrong,firstSeconds,personal});
  }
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
