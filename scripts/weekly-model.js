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

// The base syllabus stays fixed. Rebuild a short, ordered round only from
// dated answers in this plan. No queue, new progress keys or network requests.
const WEEKLY_PACING={
  start:{level:'moderate',limit:6,perRound:2},
  support:{level:'basic',limit:16,perRound:4},
  steady:{level:'moderate',limit:10,perRound:3},
  stretch:{level:'advanced',limit:4,perRound:1}
};
function weeklyPace(row,min){
  if(row.first<min)return 'start';
  if(row.correct*100<row.first*70)return 'support';
  return row.correct*100>=row.first*85?'stretch':'steady';
}
function weeklyAdaptive(report=weeklyReport()){
  const {today,start,current:week}=report,w=report.weeks[week-1],plan=WEEKLY_PLAN[week-1];
  const active=today>=w.start&&today<=w.end;
  const banks=Object.fromEntries(WEEKLY_BANKS.map(k=>[k,{
    first:0,correct:0,weak:0,fresh:0,review:0,level:'moderate',remaining:0
  }]));
  const result={week,active,banks,reason:'inactive',mode:'start',level:'moderate',
    first:0,correct:0,weak:0,topic:'',cooling:0,remaining:0,
    reviewLimit:0,reviewDone:0,reviewGoal:0,reviewLeft:0,mockDone:0,
    ids:[],fresh:0,review:0,levels:{basic:0,moderate:0,advanced:0}};
  if(!active)return result;
  const recent=report.weeks[Math.max(0,week-4)].start;
  const targetBook=plan.book?'bcsc-s'+String(plan.book).padStart(2,'0'):'';
  const mock=weeklyRetest(week)?.ids,futureMock=week===25?weeklyRetest(26).ids:null;
  const unsolved=new Set(mock);
  const pools=Object.fromEntries(WEEKLY_BANKS.map(k=>[k,[]]));
  const topics=new Map(),reviews=[];
  for(const key of WEEKLY_BANKS)banks[key].remaining=plan[key];
  // A corrected clock can place a retry before the stored first day. Never
  // count a future submission, or use a future-only answer to rank a weakness.
  for(const q of weeklyIndex().values()){
    const bank=q.bankKind,row=banks[bank],record=entries[WEEKLY_KEY+q.id];
    const days=record?.days||[],inPlan=days.filter(d=>d>=start&&d<=today);
    const later=days.length>0&&days[days.length-1]>today;
    if(!inPlan.length){
      if(!plan.mock&&!later&&plan[bank])pools[bank].push(q);
      continue;
    }
    const firstDay=weeklyFirstDay(record);
    if(!record.legacy&&firstDay>=recent&&firstDay<=today){
      row.first++;
      result.first++;
      if(record.choice===q.correctIndex){row.correct++;result.correct++;}
    }
    const fresh=inPlan[0]>=w.start;
    const thisWeek=inPlan[inPlan.length-1]>=w.start;
    if(fresh)row.remaining=Math.max(0,row.remaining-1);
    if(thisWeek)unsolved.delete(q.id);
    // A designated retest is the baseline for this week. Only a second
    // practice day within the same week earns review credit for that item.
    const assigned=mock?.has(q.id);
    const reviewed=thisWeek&&inPlan.length>1&&(!assigned||inPlan[inPlan.length-2]>=w.start);
    if(reviewed)result.reviewDone++;
    if(later||record.lastChoice===q.correctIndex||futureMock?.has(q.id)||(assigned&&!thisWeek))continue;
    // The last known submission from an old backup can delay a review.
    // It never creates an extra practice day or earns review credit.
    const imported=record.lastAt&&weeklyDate(new Date(record.lastAt));
    if(imported>today)continue;
    result.weak++;row.weak++;
    const topic=weeklyTopic(q);
    topics.set(topic,(topics.get(topic)||0)+1);
    if(reviewed)continue;
    if(inPlan[inPlan.length-1]===today||imported===today)result.cooling++;
    else reviews.push({q,topic,day:inPlan[inPlan.length-1]});
  }
  result.mode=weeklyPace(result,10);
  const pace=WEEKLY_PACING[result.mode];
  result.level=pace.level;
  result.reviewLimit=pace.limit;
  const weights={},needs={};
  for(const key of WEEKLY_BANKS){
    const row=banks[key];
    const mode=row.first>=5?weeklyPace(row,5):result.mode;
    row.level=WEEKLY_PACING[mode].level;
    result.remaining+=row.remaining;
    // Reserve breadth first, then favor lagging banks without letting a
    // single miss define the estimated ability of a small sample.
    const need=row.first>=5?1-row.correct/row.first:.25;
    needs[key]=need;
    weights[key]=Math.sqrt(row.remaining)*(1+2*need+Math.min(1,row.weak/4));
  }
  result.mockDone=(mock?.size||0)-unsolved.size;
  if(unsolved.size){
    result.reason='mock';
    return result;
  }
  result.reviewLeft=Math.min(reviews.length,Math.max(0,pace.limit-result.reviewDone));
  result.reviewGoal=Math.min(pace.limit,result.reviewDone+result.reviewLeft);
  const levelOrder=['basic','moderate','advanced'];
  const rank=q=>{
    const bank=q.bankKind;
    const volume=bank==='bcsc'&&q.bookId===targetBook?1:0;
    const weak=Math.min(4,topics.get(weeklyTopic(q))||0);
    const distance=Math.abs(levelOrder.indexOf(quizQuestionLevel(q))-levelOrder.indexOf(banks[bank].level));
    return volume*100+weak*10-distance*2-Number(weeklyHasPrior(q));
  };
  const take=q=>{
    const topic=weeklyTopic(q);
    if((topics.get(topic)||0)>(topics.get(result.topic)||0))result.topic=topic;
    result.ids.push(q.id);
    result.levels[quizQuestionLevel(q)]++;
  };
  // Oldest unresolved errors first within the most frequent weak areas.
  reviews.sort((a,b)=>topics.get(b.topic)-topics.get(a.topic)||(a.day<b.day?-1:a.day>b.day?1:0));
  // Take one per eligible bank before taking a second from any bank.
  const queues=WEEKLY_BANKS.map(key=>({key,items:reviews.filter(r=>r.q.bankKind===key)}))
    .filter(b=>b.items.length)
    .sort((a,b)=>needs[b.key]-needs[a.key]||b.items.length-a.items.length);
  const slots=Math.min(result.reviewLeft,pace.perRound);
  for(let i=0;i<slots&&result.review<slots;i++){
    for(const {key,items} of queues){
      if(result.review===slots)break;
      if(!items[i])continue;
      take(items[i].q);
      result.review++;
      banks[key].review++;
    }
  }
  for(const key of WEEKLY_BANKS){
    if(!banks[key].remaining)continue;
    pools[key]=pools[key].map(q=>({q,rank:rank(q)})).sort((a,b)=>b.rank-a.rank);
  }
  // First pass offers one from each bank with room. Subsequent picks use a
  // weighted fair share and stop at each bank's remaining weekly target.
  while(result.ids.length<10){
    let best,score=-1;
    for(const key of WEEKLY_BANKS){
      const row=banks[key];
      if(row.fresh>=row.remaining||row.fresh>=pools[key].length)continue;
      const priority=row.fresh?weights[key]/(row.fresh+1):Infinity;
      if(priority>score){best=key;score=priority;}
    }
    if(!best)break;
    take(pools[best][banks[best].fresh++].q);
    result.fresh++;
  }
  result.reason=result.ids.length?'ready':result.remaining?'exhausted':'complete';
  return result;
}
function weeklyAdaptiveStart(week){
  if(SPEC.id!=='oph')return;
  const round=weeklyAdaptive();
  if((week!=null&&Number(week)!==round.week)||!round.ids.length){
    weeklyPlanAction('weekly-open');
    return;
  }
  weeklyFilters();
  const session={week:round.week,adaptive:true,ids:new Set(round.ids),submitted:new Set()};
  setQuizBankMode('all-banks',round.week,session);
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
