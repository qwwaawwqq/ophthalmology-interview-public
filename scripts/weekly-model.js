// Activity is attached to a local calendar date, not to a mutable week number.
// Save the first and latest submitted choices and one day per question/day. No
// generated clinical text, draft, SRS rating or device identifier is recorded.
const WEEKLY_HOURS=[3,6,8,10,12];
const WEEKLY_KEY='weekly:question:';
const weeklyPrior=new Map();
let weeklyCatalog;
function weeklyDate(d=new Date()){
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function weeklyDay(s){
  return typeof s==='string'&&/^20\d\d-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&
    new Date(s).toISOString().slice(0,10)===s;
}
function weeklyShift(day,delta){
  // UTC is only used here for arithmetic on date labels, so DST cannot move a boundary.
  return new Date(Date.parse(day)+delta*86400000).toISOString().slice(0,10);
}
function weeklyIndex(){
  // Hydration is deliberately unnecessary, including during early progress restore.
  if(!weeklyCatalog)weeklyCatalog=new Map(quizAdvPool('all-banks').map(q=>[q.id,q]));
  return weeklyCatalog;
}
function weeklyId(key){
  if(!/^(?:q:|textbook:(?:extra-)?question:)/.test(key))return null;
  const q=weeklyIndex().get(key.slice(key.lastIndexOf(':')+1));
  return q&&quizAdvKey(q)===key?q.id:null;
}
function weeklySubmitted(key,v){
  return quizValidChoice(v?.choice)&&(key.startsWith('q:')||v.revealed===true);
}
// A retry on a slower clock can precede the original first day on the calendar.
// Store exceptions only, so existing ledgers and ordinary submissions stay compact.
function weeklyFirstDay(v){return v.firstDay??v.days[0];}
function weeklyPracticeAt(v){return v.practiceAt??v.at;}
function weeklyDates(record,firstDay,practiceAt){
  if(firstDay!==record.days[0])record.firstDay=firstDay;
  if(practiceAt!==record.at)record.practiceAt=practiceAt;
  return record;
}
function weeklyEntry(key,v){
  if(!key.startsWith('weekly:'))return undefined;
  if(SPEC.id!=='oph'||!v||typeof v!=='object'||Array.isArray(v)||!studyISO(v.at))return null;
  const {at}=v;
  if(key==='weekly:plan'){
    const {start,hours}=v;
    return weeklyDay(start)&&start<='2098-12-31'&&WEEKLY_HOURS.includes(hours)
      ?{start,hours,manual:v.manual===true,at}:null;
  }
  if(/^weekly:tasks:(?:[1-9]|1\d|2[0-6])$/.test(key)){
    return Number.isInteger(v.mask)&&v.mask>=0&&v.mask<=65535?{mask:v.mask,at}:null;
  }
  if(!key.startsWith(WEEKLY_KEY)||!weeklyIndex().has(key.slice(WEEKLY_KEY.length)))return null;
  const {days,firstAt,choice,lastChoice,legacy}=v;
  if(!Array.isArray(days)||days.length>36525||typeof legacy!=='boolean')return null;
  if(!days.length)return legacy?{days:[],legacy:true,at}:null;
  if(!studyISO(firstAt)||firstAt>at||!quizValidChoice(choice)||!quizValidChoice(lastChoice))return null;
  if(!days.every((d,i)=>weeklyDay(d)&&(!i||d>days[i-1])))return null;
  // Local dates differ by at most one day from the same instant in UTC.
  const near=(day,iso)=>Math.abs(Date.parse(day)-Date.parse(iso.slice(0,10)))<=86400000;
  const firstDay=weeklyFirstDay(v),practiceAt=weeklyPracticeAt(v);
  if(!studyISO(practiceAt)||practiceAt<firstAt||practiceAt>at)return null;
  if(!days.includes(firstDay)||!near(firstDay,firstAt)||!near(days[days.length-1],practiceAt))return null;
  const result=weeklyDates({days,firstAt,choice,legacy,at,lastChoice},firstDay,practiceAt);
  if(studyISO(v.lastAt)&&v.lastAt>at)result.lastAt=v.lastAt;
  return result;
}
function weeklyPlan(){
  return entries['weekly:plan']||{start:weeklyDate(),hours:10,manual:false};
}
function weeklySet(changes){
  const next=weeklyEntry('weekly:plan',{...weeklyPlan(),...changes,manual:true,at:now()});
  if(!next)return false;
  entries['weekly:plan']=next;
  changed();
  return true;
}
function weeklySetTasks(week,mask){
  const key='weekly:tasks:'+week;
  const next=weeklyEntry(key,{mask,at:now()});
  if(!next)return false;
  if(!entries['weekly:plan'])entries['weekly:plan']={...weeklyPlan(),at:next.at};
  entries[key]=next;
  changed();
  return true;
}
function weeklyHasPrior(q){
  return weeklyPrior.has(q.id)||quizLastChoice(q)!==null;
}
function weeklyBeforeReset(q){
  // A page reset only clears the current answer card. Even a pre-upgrade
  // submission must not become a "first" attempt after a reset and reload.
  const k=WEEKLY_KEY+q.id;
  if(!entries[k]&&weeklyHasPrior(q))entries[k]={days:[],legacy:true,at:now()};
}
function weeklySubmit(key,value){
  if(SPEC.id!=='oph')return;
  const id=weeklyId(key);
  if(!id)return;
  const k=WEEKLY_KEY+id,old=entries[k],submittedAt=value.at;
  // This answer causally follows any result just restored from another
  // device, even when its clock was ahead. Use the same time in put().
  const prior=Math.max(...[old?.at,old?.lastAt,entries[key]?.at].map(t=>Date.parse(t)||0));
  if(prior>=Date.parse(value.at)&&prior<Date.parse('2100-01-01'))value.at=new Date(prior+1).toISOString();
  if(!weeklySubmitted(key,value))return;
  const {at,choice}=value;
  // Only use the adjusted timestamp to order updates, never to place a practice day.
  const day=weeklyDate(new Date(submittedAt)),plan=entries['weekly:plan'];
  if(!plan||(!plan.manual&&day<plan.start))entries['weekly:plan']={start:day,hours:10,manual:false,at};
  if(old?.days.length){
    const days=old.days.includes(day)?old.days:[...old.days,day].sort();
    const latest=weeklyPracticeAt(old);
    entries[k]=weeklyDates({days,firstAt:old.firstAt,choice:old.choice,legacy:old.legacy,at,lastChoice:choice},
      weeklyFirstDay(old),latest>submittedAt?latest:submittedAt);
  }else{
    const legacy=!!old||weeklyHasPrior(weeklyIndex().get(id));
    entries[k]=weeklyDates({days:[day],firstAt:submittedAt,choice,legacy,at,lastChoice:choice},day,submittedAt);
  }
}
// When an old backup is merged, a valid previous result is evidence of earlier
// activity but never evidence that the saved choice was that person's first.
function weeklyRemember(key,value,incoming){
  if(SPEC.id!=='oph')return;
  let id,at;
  if(key.startsWith('study:srs:')){
    id=key.slice(key.lastIndexOf(':')+1);
    const q=weeklyIndex().get(id);
    if(!q||key!=='study:srs:'+quizStudyPool(q)+':'+id)return;
    at=value.attempt.at;
  }else{
    id=weeklyId(key);
    if(!id||!(weeklySubmitted(key,value)||quizValidChoice(value.lastSubmittedChoice)))return;
    at=value.at;
  }
  const ledger=incoming[WEEKLY_KEY+id];
  if(ledger&&weeklyEntry(WEEKLY_KEY+id,ledger))return;
  // Missing dates are normalized to the epoch by older imports. They establish
  // previous activity for an untracked item, but cannot supersede a dated result.
  const prior=weeklyPrior.get(id)||{earliest:Infinity};
  const time=Date.parse(at);
  if(time>0){
    prior.earliest=Math.min(prior.earliest,time);
    if(weeklySubmitted(key,value)&&time>(prior.latest||0)){
      prior.latest=time;
      prior.choice=value.choice;
    }
  }
  weeklyPrior.set(id,prior);
}
function weeklyReconcile(){
  let count=0;
  for(const [id,prior] of weeklyPrior){
    const key=WEEKLY_KEY+id,v=entries[key];
    if(!v){
      // A newer draft can win the answer merge without carrying the submitted
      // choice. Keep the evidence of a retry even after exporting or reloading.
      const q=weeklyIndex().get(id);
      if(entries[quizAdvKey(q)]&&quizLastChoice(q)===null){
        entries[key]={days:[],legacy:true,at:new Date(Number.isFinite(prior.earliest)?prior.earliest:0).toISOString()};
        count++;
      }
      continue;
    }
    if(!v.days.length)continue;
    const legacy=v.legacy||prior.earliest<Date.parse(v.firstAt);
    // A confirmed answer from an older app can resolve a weakness. Its save
    // date is not necessarily its practice day: never add it to the weekly counts.
    if(prior.latest>Date.parse(v.lastAt||v.at)){
      entries[key]={...v,legacy,lastAt:new Date(prior.latest).toISOString(),lastChoice:prior.choice};
      count++;
    }else if(legacy!==v.legacy){entries[key]={...v,legacy};count++;}
  }
  return count;
}
function weeklyMerge(key,a,b){
  if(!a)return b;
  if(key==='weekly:plan'){
    if(a.manual!==b.manual)return a.manual?a:b;
    if(!a.manual&&a.start!==b.start)return a.start<b.start?a:b;
  }
  if(!key.startsWith(WEEKLY_KEY))return (a.at>b.at||a.at===b.at&&canonical(a)<=canonical(b))?a:b;
  if(!a.days.length||!b.days.length){
    const kept=a.days.length?a:b.days.length?b:a.at>b.at?a:b;
    return kept.legacy?kept:{...kept,legacy:true};
  }
  const first=a.firstAt<b.firstAt||a.firstAt===b.firstAt&&
    (a.choice<b.choice||a.choice===b.choice&&weeklyFirstDay(a)<=weeklyFirstDay(b))?a:b;
  const at=a.at>b.at?a.at:b.at;
  const ta=a.lastAt||a.at,tb=b.lastAt||b.at;
  const last=ta>tb||ta===tb&&a.lastChoice>=b.lastChoice?a:b;
  const days=Array.from(new Set([...a.days,...b.days])).sort();
  const pa=weeklyPracticeAt(a),pb=weeklyPracticeAt(b);
  const merged=weeklyDates({days,firstAt:first.firstAt,choice:first.choice,legacy:a.legacy||b.legacy,at,lastChoice:last.lastChoice},
    weeklyFirstDay(first),pa>pb?pa:pb);
  if(last.lastAt>at)merged.lastAt=last.lastAt;
  return canonical(merged)===canonical(a)?a:merged;
}
function weeklyTopic(q){
  if(q.bankKind==='core')return shortTitle(mergedInto(q.topicId)||q.topicId);
  if(q.domain)return HARD_DOMAINS.find(([id])=>id===q.domain)?.[1]||q.domain;
  const book=BCSC_VOLUMES.find(([id])=>id===q.bookId);
  return book?book[1]+' '+book[2]:QUIZ_PROGRESS_BANKS[q.bankKind];
}
function weeklyCounts(){return {done:0,fresh:0,first:0,correct:0};}
function weeklyGroup(){
  return {...weeklyCounts(),banks:{core:weeklyCounts(),bcsc:weeklyCounts(),hard:weeklyCounts(),extra:weeklyCounts()},
    byLevel:{basic:weeklyCounts(),moderate:weeklyCounts(),advanced:weeklyCounts()},topics:new Map(),weak:[]};
}
function weeklyReport(){
  const {start,hours}=weeklyPlan(),today=weeklyDate();
  const weekOf=d=>Math.floor((Date.parse(d)-Date.parse(start))/604800000);
  const current=Math.min(26,Math.max(1,weekOf(today)+1));
  const weeks=Array.from({length:26},(_,i)=>({
    ...weeklyGroup(),week:i+1,start:weeklyShift(start,7*i),end:weeklyShift(start,7*i+6),
    tasks:entries['weekly:tasks:'+(i+1)]?.mask||0
  }));
  const total=weeklyGroup();
  let legacy=0;
  for(const q of weeklyIndex().values()){
    const record=entries[WEEKLY_KEY+q.id];
    if(!record?.days.length){
      if(record?.legacy||weeklyHasPrior(q))legacy++;
      continue;
    }
    if(record.legacy)legacy++;
    const hit=new Set(record.days.map(weekOf).filter(i=>i>=0&&i<26));
    if(!hit.size)continue;
    const first=record.legacy?-1:weekOf(weeklyFirstDay(record)),fresh=hit.values().next().value;
    const bank=q.bankKind,level=quizQuestionLevel(q),topic=weeklyTopic(q);
    const add=(group,isFresh,isFirst)=>{
      if(!group.topics.has(topic))group.topics.set(topic,{topic,...weeklyCounts()});
      for(const row of [group,group.banks[bank],group.byLevel[level],group.topics.get(topic)]){
        row.done++;
        if(isFresh)row.fresh++;
        if(isFirst){row.first++;if(record.choice===q.correctIndex)row.correct++;}
      }
      if(record.lastChoice!==q.correctIndex)group.weak.push({id:q.id,bank,topic,level});
    };
    add(total,true,hit.has(first));
    for(const i of hit)add(weeks[i],i===fresh,i===first);
  }
  for(const group of [total,...weeks]){
    group.topics=Array.from(group.topics.values()).sort((a,b)=>(b.first-b.correct)-(a.first-a.correct));
  }
  return {start,hours,today,current,legacy,weeks,total};
}
// The final two weeks use separate, evenly spaced samples from each bank.
// Only this visit's answers are visible; saved scores and SRS stay intact.
let weeklyMock=null;
function weeklyRetest(week){
  if(week!==25&&week!==26)return null;
  const banks=WEEKLY_BANKS.map(bank=>Array.from(weeklyIndex().values()).filter(q=>q.bankKind===bank));
  const ids=new Set();
  for(let i=0;i<50;i++){
    const bank=banks[i%4],slot=Math.floor(i/4);
    ids.add(bank[Math.floor(slot*bank.length/13)+(week-25)].id);
  }
  return {week,ids,submitted:new Set()};
}
function weeklyPractice(bank,book,week){
  if(SPEC.id!=='oph'||!Object.hasOwn(QUIZ_PROGRESS_BANKS,bank))return;
  weeklyFilters();
  if(bank==='core'){
    const q=D.questions.find(q=>!entries['q:'+q.id]);
    startQuiz('all','all',q?.id);
  }else{
    if(bank==='bcsc'&&BCSC_VOLUMES.some(([id])=>book===id))quizAdvVolume=book;
    setQuizBankMode(bank,week);
  }
}
function weeklyFilters(){
  applyQuizDifficulty('all');
  quizAdvVolume=quizAdvDomain=quizAdvStatus='all';
  quizAdvSearch='';quizAdvSeed=0;
}
function weeklyReview(id){
  if(SPEC.id!=='oph')return;
  const q=weeklyIndex().get(id);
  if(!q)return;
  weeklyFilters();
  if(q.bankKind==='core'){startQuiz('all','all',id);return;}
  window.OphStudy?.clearCard?.(quizStudyPool(q),id);
  resetQuizCard(q,true);
  quizAdvSearch=id;
  if(q.bankKind==='bcsc')quizAdvVolume=q.bookId;
  setQuizBankMode(q.bankKind);
}
