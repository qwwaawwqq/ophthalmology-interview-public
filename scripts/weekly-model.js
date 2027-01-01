// Activity is attached to a local calendar date, not to a mutable week number.
// Save the first and latest submitted choices and one day per question/day. No
// generated clinical text, draft, SRS rating or device identifier is recorded.
const WEEKLY_HOURS=[3,6,8,10,12];
const WEEKLY_KEY='weekly:question:';
const weeklyPrior=new Map();
// Display times stay in memory for the current round only; storage never sees
// them. A round restored from earlier answers, a reload and writebacks from a
// timed session have no known display time, so they record no firstSeconds.
const weeklyShown=new Map();
let weeklyShowArmed=false,weeklyTimed=null;
// The core bank's one-question view keeps its round across bank switches, other
// pages and reloads. Its display times are known only for a round started here.
let weeklyCoreShown=null;
function weeklySeconds(v){return Number.isInteger(v)&&v>=1&&v<=3600;}
function weeklyRoundStart(session){
  weeklyShown.clear();
  const day=session?.daily||weeklyDate();
  weeklyShowArmed=SPEC.id==='oph'&&!(session&&Array.from(session.ids).some(id=>entries[WEEKLY_KEY+id]?.days?.includes(day)));
}
function weeklyShow(q){if(weeklyShowArmed&&q&&!weeklyShown.has(q.id))weeklyShown.set(q.id,Date.now());}
function weeklyCoreRound(){weeklyCoreShown=new Map();}
function weeklyCoreShow(q){if(weeklyCoreShown&&q&&!S.round[q.id]&&!weeklyCoreShown.has(q.id))weeklyCoreShown.set(q.id,Date.now());}
// Only a question answered on screen passes its display time to the first answer.
function weeklyTimedWrite(id,write,times=weeklyShown){
  weeklyTimed={id,at:times?.get(id)};
  try{write();}finally{weeklyTimed=null;}
}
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
  if(key.startsWith(WEEKLY_BASELINE))return weeklyBaselineEntry(key,v);
  if(key.startsWith(STUDY_TIME_KEY))return studyTimeEntry(key,v);
  if(key.startsWith(STUDY_MANUAL_KEY))return studyManualEntry(key,v);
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
  // An invalid duration drops only this optional field, never the record.
  if(weeklySeconds(v.firstSeconds))result.firstSeconds=v.firstSeconds;
  if(Array.isArray(v.follow)&&v.follow.length<=7)weeklyImpactFollow(result,v.follow);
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
  weeklyCaptureBaseline(day,submittedAt);
  if(old?.days.length){
    const days=old.days.includes(day)?old.days:[...old.days,day].sort();
    const latest=weeklyPracticeAt(old);
    entries[k]=weeklyDates({days,firstAt:old.firstAt,choice:old.choice,legacy:old.legacy,at,lastChoice:choice},
      weeklyFirstDay(old),latest>submittedAt?latest:submittedAt);
    // A retry never rewrites the first-answer duration.
    if(weeklySeconds(old.firstSeconds))entries[k].firstSeconds=old.firstSeconds;
  }else{
    const legacy=!!old||weeklyHasPrior(weeklyIndex().get(id));
    entries[k]=weeklyDates({days:[day],firstAt:submittedAt,choice,legacy,at,lastChoice:choice},day,submittedAt);
    const shown=!legacy&&weeklyTimed?.id===id?weeklyTimed.at:undefined;
    const seconds=Math.ceil((Date.parse(submittedAt)-shown)/1000);
    if(weeklySeconds(seconds))entries[k].firstSeconds=seconds;
  }
  weeklyImpactAnswer(entries[k],old,id,day);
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
      weeklyImpactLegacy(entries[key],id,entries[key].lastAt);
      count++;
    }else if(legacy!==v.legacy){entries[key]={...v,legacy};count++;}
  }
  return count;
}
function weeklyMerge(key,a,b){
  if(!a)return b;
  // Concurrent first sessions converge on the earliest original plan.
  if(key.startsWith(WEEKLY_BASELINE))return weeklyBaselineMerge(a,b);
  if(key.startsWith(STUDY_TIME_KEY))return studyTimeMerge(a,b);
  // An offline edit or import of an old backup cannot revive a removed session.
  if(key.startsWith(STUDY_MANUAL_KEY)&&a.removed!==b.removed)return a.removed?a:b;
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
  const other=first===a?b:a;
  // A duration belongs to the first answer it timed. Another record's duration
  // timed a later answer, so it is never copied onto the first one. Copies of the
  // same first answer (a full tie) keep the shorter valid duration; either rule
  // gives the same result in any merge order.
  const tied=other.firstAt===first.firstAt&&other.choice===first.choice&&weeklyFirstDay(other)===weeklyFirstDay(first);
  const valid=(tied?[first,other]:[first]).map(r=>r.firstSeconds).filter(weeklySeconds);
  if(valid.length)merged.firstSeconds=Math.min(...valid);
  if(a.follow||b.follow||(a.lastAt||a.at)!==(b.lastAt||b.at)&&first.choice!==weeklyIndex().get(key.slice(WEEKLY_KEY.length)).correctIndex)
    weeklyImpactMerge(merged,a,b);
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
// With no cutoff the raw ledger retains clock-skewed dates for restore and rebasing.
// Displayed progress includes only attempts observable by the selected local date.
function weeklyReport(asOf=null){
  const {start,hours}=weeklyPlan(),today=asOf||weeklyDate();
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
    if(asOf&&record.days[0]>today)continue;
    if(record.legacy)legacy++;
    const hit=new Set(record.days.filter(d=>!asOf||d<=today).map(weekOf).filter(i=>i>=0&&i<26));
    if(!hit.size)continue;
    const first=record.legacy||(asOf&&weeklyFirstDay(record)>today)?-1:weekOf(weeklyFirstDay(record));
    const fresh=hit.values().next().value;
    const latestKnown=!asOf||record.days[record.days.length-1]<=today&&
      (!record.lastAt||weeklyDate(new Date(record.lastAt))<=today);
    const bank=q.bankKind,level=quizQuestionLevel(q),topic=weeklyTopic(q);
    const add=(group,isFresh,isFirst)=>{
      if(!group.topics.has(topic))group.topics.set(topic,{topic,...weeklyCounts()});
      for(const row of [group,group.banks[bank],group.byLevel[level],group.topics.get(topic)]){
        row.done++;
        if(isFresh)row.fresh++;
        if(isFirst){row.first++;if(record.choice===q.correctIndex)row.correct++;}
      }
      if(latestKnown&&record.lastChoice!==q.correctIndex)group.weak.push({id:q.id,bank,topic,level});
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
function weeklyAdaptive(report=weeklyReport(weeklyDate()),daily=null){
  const {today,start,current:week}=report,w=report.weeks[week-1],plan=WEEKLY_PLAN[week-1];
  const ledger=daily?.opening||entries;
  const active=!!daily||today>=w.start&&today<=w.end;
  const since=daily?.start||w.start;
  const banks=Object.fromEntries(WEEKLY_BANKS.map(k=>[k,{
    first:0,correct:0,weak:0,fresh:0,review:0,level:'moderate',remaining:0
  }]));
  const result={week,active,banks,reason:'inactive',mode:'start',level:'moderate',
    first:0,correct:0,weak:0,topic:'',cooling:0,remaining:0,
    reviewLimit:0,reviewDone:0,reviewGoal:0,reviewLeft:0,mockDone:0,
    ids:[],fresh:0,review:0,levels:{basic:0,moderate:0,advanced:0}};
  if(!active)return result;
  const adjustment=daily?daily.adjustment:weeklyTransition(report,week);
  const priority=adjustment&&!adjustment.blind?adjustment:null;
  const sourceWeek=priority&&report.weeks[priority.from-1];
  const recent=weeklyShift(since,-21)<start?start:weeklyShift(since,-21);
  const targetBook=plan.book?'bcsc-s'+String(plan.book).padStart(2,'0'):'';
  const mock=daily?.assigned||weeklyRetest(week)?.ids,futureMock=week===25?weeklyRetest(26).ids:null;
  const unsolved=new Set(mock);
  const pools=Object.fromEntries(WEEKLY_BANKS.map(k=>[k,[]]));
  const topics=new Map(),reviews=[],morning={first:0,correct:0};
  const examples=new Map();
  for(const key of WEEKLY_BANKS)banks[key].remaining=daily?daily.targets[key]:plan[key];
  // A corrected clock can place a retry before the stored first day. Never
  // count a future submission, or use a future-only answer to rank a weakness.
  for(const q of weeklyIndex().values()){
    const bank=q.bankKind,row=banks[bank],record=ledger[WEEKLY_KEY+q.id];
    const days=record?.days||[],inPlan=days.filter(d=>d>=start&&d<=today);
    const later=days.length>0&&days[days.length-1]>today;
    if(!inPlan.length){
      if(!later&&banks[bank].remaining&&!mock?.has(q.id)&&!futureMock?.has(q.id))pools[bank].push(q);
      continue;
    }
    const firstDay=weeklyFirstDay(record);
    if(!record.legacy&&firstDay>=recent&&firstDay<=today){
      if(daily&&firstDay<today){
        morning.first++;
        if(record.choice===q.correctIndex)morning.correct++;
      }
      row.first++;
      result.first++;
      if(record.choice===q.correctIndex){row.correct++;result.correct++;}
    }
    const fresh=inPlan[0]>=since&&!mock?.has(q.id)&&!futureMock?.has(q.id);
    const thisWeek=inPlan[inPlan.length-1]>=since;
    if(fresh)row.remaining=Math.max(0,row.remaining-1);
    if(thisWeek)unsolved.delete(q.id);
    // A designated retest is the baseline for this week. Only a second
    // practice day within the same week earns review credit for that item.
    const assigned=mock?.has(q.id);
    const reviewed=thisWeek&&inPlan.length>1&&(!assigned||inPlan[inPlan.length-2]>=since);
    if(reviewed)result.reviewDone++;
    if(later||record.lastChoice===q.correctIndex||futureMock?.has(q.id)||(assigned&&!thisWeek))continue;
    if(record.lastChoice==null)continue;
    // The last known submission from an old backup can delay a review.
    // It never creates an extra practice day or earns review credit.
    const imported=record.lastAt&&weeklyDate(new Date(record.lastAt));
    if(imported>today)continue;
    result.weak++;row.weak++;
    const topic=weeklyTopic(q);
    topics.set(topic,(topics.get(topic)||0)+1);
    if(daily&&!examples.has(topic))examples.set(topic,q.id);
    if(reviewed)continue;
    if(inPlan[inPlan.length-1]===today||imported===today)result.cooling++;
    else{
      const targeted=!!sourceWeek&&!record.legacy&&firstDay>=sourceWeek.start&&
        firstDay<=sourceWeek.end&&record.choice!==q.correctIndex;
      reviews.push({q,topic,day:inPlan[inPlan.length-1],targeted});
    }
  }
  result.mode=weeklyPace(result,10);
  const pace=WEEKLY_PACING[result.mode];
  result.level=pace.level;
  // Keep the daily review budget anchored to the start of today. New
  // answers may change difficulty immediately, but never enlarge the session.
  result.reviewLimit=daily?WEEKLY_PACING[weeklyPace(morning,10)].limit:pace.limit;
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
    if(priority){
      const source=priority.banks[key];
      let emphasis=(source.trend==='down'?0.3:0)+Math.min(.4,source.unresolved*.1);
      const prior=priority.refinement?.actions.find(a=>a.bank===key&&priority.bank===key);
      if(prior)emphasis=prior.effect==='reinforce'?emphasis+Math.min(.1,emphasis*.2):emphasis*.5;
      weights[key]*=1+emphasis;
      needs[key]+=emphasis;
    }
  }
  result.mockDone=(mock?.size||0)-unsolved.size;
  if(unsolved.size&&!daily){
    result.reason='mock';
    return result;
  }
  result.reviewLeft=unsolved.size?0:Math.min(reviews.length,Math.max(0,result.reviewLimit-result.reviewDone));
  result.reviewGoal=Math.min(result.reviewLimit,result.reviewDone+result.reviewLeft);
  // A session can have no slots left but still needs a topic for reflection.
  // Never suggest a question from an unfinished blind test or its makeup.
  if(daily&&!unsolved.size){
    for(const [topic,n] of topics){
      if(n>(topics.get(result.focusTopic)||0))result.focusTopic=topic;
    }
    if(topics.has(priority?.topic))result.focusTopic=priority.topic;
    result.reviewId=examples.get(result.focusTopic);
  }
  const limit=daily?.limits(result);
  if(daily?.opening||limit&&(limit.mock||limit.makeup||!limit.left))return result;
  const levelOrder=['basic','moderate','advanced'];
  const rank=q=>{
    const bank=q.bankKind;
    const volume=bank==='bcsc'&&q.bookId===targetBook?1:0;
    const topic=weeklyTopic(q),weak=Math.min(4,topics.get(topic)||0);
    const distance=Math.abs(levelOrder.indexOf(quizQuestionLevel(q))-levelOrder.indexOf(banks[bank].level));
    return volume*100+weak*10+Number(topic===priority?.topic)*10-distance*2-Number(weeklyHasPrior(q));
  };
  const take=q=>{
    const topic=weeklyTopic(q);
    if((topics.get(topic)||0)>(topics.get(result.topic)||0))result.topic=topic;
    result.ids.push(q.id);
    result.levels[quizQuestionLevel(q)]++;
  };
  // Recent unresolved first misses in the recommended bank get the first
  // available slot, even if an older bank has a larger backlog.
  reviews.sort((a,b)=>Number(b.targeted)-Number(a.targeted)||
    Number(b.topic===priority?.topic)-Number(a.topic===priority?.topic)||
    topics.get(b.topic)-topics.get(a.topic)||(a.day<b.day?-1:a.day>b.day?1:0));
  // Take one per eligible bank before taking a second from any bank.
  const reviewRank=b=>b.items[0].targeted?(b.key===priority.bank?2:1):0;
  const queues=WEEKLY_BANKS.map(key=>({key,items:reviews.filter(r=>r.q.bankKind===key)}))
    .filter(b=>b.items.length)
    .sort((a,b)=>reviewRank(b)-reviewRank(a)||needs[b.key]-needs[a.key]||b.items.length-a.items.length);
  const slots=Math.min(result.reviewLeft,pace.perRound,limit?.review??10);
  for(let i=0;i<slots&&result.review<slots;i++){
    for(const {key,items} of queues){
      if(result.review===slots)break;
      if(!items[i])continue;
      if(daily&&!result.review&&priority?.weak){
        result.reviewId=items[i].q.id;
        result.focusTopic=items[i].topic;
      }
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
  const order=priority?.bank?[priority.bank,...WEEKLY_BANKS.filter(k=>k!==priority.bank)]:WEEKLY_BANKS;
  while(result.ids.length<10&&result.fresh<(limit?.fresh??10)){
    let best,score=-1;
    for(const key of order){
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
// Use the actual weekday in each rolling plan week. Multipliers sum to
// 60 min per weekly hour, matching the six checkboxes and Saturday's split.
const DAILY_BLOCKS=[[[5,6]],[[0,6]],[[0,6]],[[1,9]],[[1,9]],[[2,9]],[[3,6],[4,9]]];
function dailyCalendar(start,hours,plan,post){
  return Array.from({length:7},(_,i)=>{
    const date=weeklyShift(start,i),weekday=new Date(date).getUTCDay();
    const blocks=DAILY_BLOCKS[weekday].map(([task,n])=>({task,minutes:n*hours}));
    const minutes=blocks.reduce((s,b)=>s+b.minutes,0);
    const base=post?0:plan.mock?(weekday===3||weekday===4?25:0):[4,4,4,17,plan.total-39,4,6][weekday];
    // Practice fits inside today's study block. Allow up to one extra
    // question per ten minutes to recover missed work, at least 3 min each.
    const capacity=Math.min(Math.floor(minutes/3),base+Math.floor(minutes/10));
    return {date,weekday,minutes,blocks,base,capacity,practiced:0,done:0,goal:base,left:0,review:0,
      counts:{fresh:0,mock:0,makeup:0,review:0}};
  });
}

// Rebuild the rest of a week from this morning's balance. Never spread a
// partially answered session over all days again when returning to the plan.
function dailySpread(days,kind,total,useBase,reserve=0){
  const today=days[0],done=today.counts[kind];
  const room=days.map(d=>{
    const cap=kind==='mock'||kind==='makeup'?Math.min(25,d.capacity):d.capacity;
    const available=Math.max(0,cap-d.left-d.practiced+(d===today?done:0));
    // Keep up to one catch-up slot per day for a previous week's errors,
    // without cutting into the syllabus or the assigned retest.
    if(reserve>0&&available>d.base){reserve--;return available-1;}
    return available;
  });
  const slots=days.map((d,i)=>useBase?Math.min(d.base,room[i]):0);
  let spare=total-slots.reduce((n,v)=>n+v,0);
  // Early practice retires the nearest scheduled work first.
  for(let i=0;spare<0&&i<slots.length;i++){
    const n=Math.min(slots[i],-spare);
    spare+=n;slots[i]-=n;
  }
  // Give each available day one more item before adding a second.
  while(spare>0){
    const before=spare;
    for(let i=0;i<slots.length&&spare;i++){
      if(slots[i]<room[i]){slots[i]++;spare--;}
    }
    if(before===spare)break;
  }
  // Unscheduled work also counts. If today's quota has already been
  // exceeded, remove the excess from overflow and then from future days.
  let ahead=Math.max(0,done-slots[0]);
  const extra=Math.min(spare,ahead);
  spare-=extra;ahead-=extra;
  days.forEach((d,i)=>{
    const used=i===0?Math.min(done,slots[i]):Math.min(ahead,slots[i]);
    if(i)ahead-=used;
    d[kind]=slots[i]-used;
    d.left+=d[kind];
  });
  return spare;
}

// Off-screen work and the timer share the history ledger. Unlabelled time
// pays down the total but does not imply any particular skill was practised.
function dailyFocusSpent(a){
  return {quiz:a.quiz,mistakes:a.mistakes+a.review,textbook:a.textbook+a.bcsc,
    learn:a.learn+a.reading+a.course,practice:a.practice,other:a.app+a.other};
}

// Relative priorities, not pass probabilities. Required questions are
// reserved before allocating the flexible part of each remaining session.
const DAILY_FOCUS_WEIGHTS={
  start:  {quiz:36,mistakes:12,textbook:21,learn:15,practice:16},
  support:{quiz:31,mistakes:18,textbook:26,learn:13,practice:12},
  steady: {quiz:36,mistakes:12,textbook:20,learn:14,practice:18},
  stretch:{quiz:40,mistakes: 7,textbook:15,learn:14,practice:24}
};
const DAILY_PRIORITY=['mistakes','textbook','textbook','quiz','quiz','learn','practice'];
function dailyFocus(time,pending,round,adjustment){
  const {first,correct,mode,weak,banks}=round;
  const today=dailyFocusSpent(time.days.find(d=>d.date===time.date).byActivity);
  const spent=dailyFocusSpent(studyActivityTotals());
  for(const day of time.days){
    const used=dailyFocusSpent(day.byActivity);
    for(const key in used)spent[key]+=used[key];
  }
  const weights={...DAILY_FOCUS_WEIGHTS[mode]};
  const topic=round.focusTopic||'',reviewId=round.reviewId||'';
  // More unresolved errors call for both retrieval and guided rereading.
  // Don't give an empty error queue its own study block.
  const boost=reviewId?Math.min(6,weak):0;
  weights.mistakes=reviewId?weights.mistakes+2*boost:0;
  weights.textbook+=2*boost;
  if(!pending.some(d=>d.left>d.review))weights.quiz=0;
  if(adjustment){
    for(const k in weights)weights[k]*=adjustment.factors[k];
  }
  const total=Object.values(weights).reduce((a,b)=>a+b,0);
  const balance={};
  for(const k in weights)balance[k]=time.goalSeconds*weights[k]/total-(spent[k]-today[k]);
  for(const d of pending){
    balance.quiz-=180*(d.left-d.review);
    balance.mistakes-=180*d.review;
  }
  return {first,correct,mode,weak,banks,topic,reviewId,spent,today,date:time.date,balance,weights};
}

// No question scan on clock ticks. Repeat the split from today's opening
// balance with updated seconds so doing a block reduces that same block first.
function dailyAllocateFocus(d,focus){
  const {balance,weights,today}=focus;
  const current=d.date===focus.date,priority=DAILY_PRIORITY[d.weekday];
  const result={quiz:180*(d.left-d.review),mistakes:180*d.review,textbook:0,learn:0,practice:0};
  const free=d.remainingSeconds-180*d.left;
  if(!free)return result;
  const eligible=Object.keys(weights).filter(k=>weights[k]&&(k!=='quiz'||result.quiz));
  const demand={};
  let sum=0,logged=0;
  for(const k of eligible){
    const need=balance[k]-(current?0:today[k]);
    demand[k]=Math.max(0,need)*(k===priority?3:1);
    sum+=demand[k];
    if(current)logged+=today[k];
  }
  // All remaining eligible activities can be above their weekly share
  // when practice is concentrated on a different day.
  if(!sum){
    for(const k of eligible){
      demand[k]=weights[k];
      sum+=demand[k];
    }
  }
  let left=0;
  for(const k of eligible){
    demand[k]=Math.max(0,(free+logged)*demand[k]/sum-(current?today[k]:0));
    left+=demand[k];
  }
  // Integer cumulative rounding keeps seconds exact down to the final tick.
  let cumulative=0,allocated=0;
  for(const k of eligible){
    cumulative+=demand[k];
    const through=Math.round(free*cumulative/left);
    result[k]+=through-allocated;
    allocated=through;
  }
  // Avoid steering the learner into a separate sub-three-minute activity.
  // Keep every reserved question and fold fragments into the day's focus,
  // or the largest available block. Under three minutes, suggest one action.
  const keys=Object.keys(result);
  const main=result[priority]>=180?priority:keys.reduce((a,b)=>result[a]>=result[b]?a:b);
  for(const k of keys){
    if(k!==main&&result[k]<180){
      result[main]+=result[k];
      result[k]=0;
    }
  }
  return result;
}

function weeklyDaily(report=weeklyReport(weeklyDate()),week=report.current,opening=null,adjustment){
  const w=report.weeks[week-1];
  if(adjustment===undefined){
    adjustment=report.today>=w.start&&report.today<=w.end?weeklyTransition(report,week,opening):null;
  }
  const daily=weeklySchedule(report,week,opening,adjustment);
  const ref=adjustment?.refinement;
  if(ref?.actions.length&&daily.active){
    // Compare identical calendars. Reuse the unadjusted plan at capture
    // and preview instead of running the scheduler a third time.
    if(ref.pending)daily.original=weeklySchedule(report,week,opening,null);
    weeklyApplyRefinement(daily,ref);
    // A bank can already have influenced the candidate list. If no bounded
    // split was possible, discard those picks as well as the proposed dose.
    if(ref.pending&&ref.actions.some(a=>a.bank)&&!adjustment.refinement.actions.length){
      const regular=weeklySchedule(report,week,opening,adjustment);
      regular.original=daily.original;
      return regular;
    }
  }
  return daily;
}
function weeklySchedule(report,week,opening,adjustment){
  const plan=WEEKLY_PLAN[week-1],w=report.weeks[week-1],date=report.today;
  const ledger=opening||entries;
  const post=week===26&&date>w.end;
  // After the course, offer additional catch-up weeks without moving the
  // original dates or counting late submissions in the original report.
  const start=post?weeklyShift(w.start,7*Math.floor((Date.parse(date)-Date.parse(w.start))/604800000)):w.start;
  const days=dailyCalendar(start,report.hours,plan,post);
  const today=days.find(d=>d.date===date)||null;
  const time=studyBudget(start,report.hours,date,true,opening?new Map():undefined);
  const result={week,post,days,today,time,active:!!today,ids:[],nextReview:0,mock:false,mockWeek:null,
    carry:0,missed:0,deferred:0,remaining:0};
  if(!today){
    studyApplyBudget(days,time);
    // A preview shows the affordable baseline only, without guessing future
    // makeups or carrying today's answer history into another week's dates.
    result.remaining=plan.total;
    result.deferred=dailySpread(days,plan.mock?'mock':'fresh',plan.total,true);
    for(const d of days)d.goal=d.left;
    return result;
  }
  const past=days.slice(0,days.indexOf(today)),pending=days.slice(past.length);
  result.adjustment=adjustment;
  const byDate=new Map(days.map(d=>[d.date,d]));
  const targets={},current=new Set(),makeup=new Set();
  const reserved=week===25?weeklyRetest(26).ids:new Set();
  // A retest has a release date. Earlier exposure never completes it.
  // A missed item can be submitted later, but may never be booked twice.
  for(let n=25;n<=week;n++){
    const release=report.weeks[n-1].start;
    for(const id of weeklyRetest(n).ids){
      if(n===week&&!post)current.add(id);
      else if(!ledger[WEEKLY_KEY+id]?.days.some(d=>d>=release&&d<start))makeup.add(id);
    }
  }
  const assigned=new Set([...current,...makeup]);
  for(const bank of WEEKLY_BANKS){
    targets[bank]=WEEKLY_PLAN.slice(0,week).reduce((s,p)=>s+p[bank],0);
  }
  for(const q of weeklyIndex().values()){
    const record=ledger[WEEKLY_KEY+q.id],bank=q.bankKind;
    const dates=record?.days.filter(d=>d>=report.start&&d<=date)||[];
    const before=dates.length&&dates[0]<start;
    const retest=assigned.has(q.id);
    if(before||retest||reserved.has(q.id))targets[bank]=Math.max(0,targets[bank]-1);
    const active=dates.filter(d=>d>=start);
    if(!active.length)continue;
    // Work beyond one bank's quota uses time but cannot settle another
    // bank's balance. Count each distinct practiced ID once per calendar day.
    for(const d of active)byDate.get(d).practiced++;
    const row=byDate.get(active[0]);
    if(retest)row.counts[current.has(q.id)?'mock':'makeup']++;
    else if(!before&&!reserved.has(q.id))row.counts[bank]=(row.counts[bank]||0)+1;
    const review=active[before&&!retest?0:1];
    if(review)byDate.get(review).counts.review++;
  }
  studyApplyBudget(days,time);
  if(adjustment?.limited){
    for(const d of pending)d.capacity=Math.min(d.capacity,d.base+Math.floor(d.minutes/20));
  }
  // Cap daily credit by bank as well as by unique question. A second
  // submission on the same date never creates a second credit.
  const room={...targets};
  for(const day of days){
    const c=day.counts;
    for(const k of WEEKLY_BANKS){
      const used=Math.min(room[k],c[k]||0);
      c.fresh+=used;room[k]-=used;
    }
    day.done=c.fresh+c.mock+c.makeup+c.review;
  }
  const fresh=Object.values(targets).reduce((s,n)=>s+n,0);
  const baseline=WEEKLY_BANKS.reduce((s,k)=>s+Math.min(plan[k],targets[k]),0);
  result.carry=fresh-baseline+makeup.size;
  const prior=kind=>past.reduce((n,d)=>n+d.counts[kind],0);
  const ahead=plan.mock?0:plan.total-baseline;
  result.missed=Math.max(0,past.reduce((n,d)=>n+d.base,0)-ahead-prior(plan.mock?'mock':'fresh'));
  result.deferred=dailySpread(pending,'mock',current.size-prior('mock'),!!current.size)
    +dailySpread(pending,'makeup',makeup.size-prior('makeup'),false);
  const limits=stats=>{
    const reserve=Math.min(adjustment?.weak||0,stats.reviewLeft);
    result.deferred+=dailySpread(pending,'fresh',fresh-prior('fresh'),!plan.mock,reserve);
    // Reviews are optional. They do not become a second backlog.
    // Finishing a blind test must not append another session today.
    if(!today.counts.mock&&!today.counts.makeup){
      dailySpread(pending,'review',stats.reviewLeft+today.counts.review,false);
    }
    return today;
  };
  const round=weeklyAdaptive(report,{start,targets,assigned,limits,opening,adjustment});
  result.focus=dailyFocus(time,pending,round,adjustment);
  for(const d of pending){
    d.goal=d.done+d.left;
    d.focus=dailyAllocateFocus(d,result.focus);
  }
  result.remaining=result.deferred+pending.reduce((s,d)=>s+d.left,0);
  if(opening)return result;
  if(today.mock||today.makeup){
    result.mock=true;
    const ids=today.mock?current:makeup;
    result.ids=Array.from(ids).filter(id=>!entries[WEEKLY_KEY+id]?.days.some(d=>d>=start&&d<=date));
    result.mockWeek=today.mock?week:weeklyRetest(25).ids.has(result.ids[0])?25:26;
    const group=weeklyRetest(result.mockWeek).ids;
    result.ids=result.ids.filter(id=>group.has(id)).slice(0,today.mock||today.makeup);
  }else{
    result.ids=round.ids;
    result.nextReview=round.review;
  }
  return result;
}
// The ledger keeps dates, a first answer and the latest choice, not a
// complete sequence of corrections. Recreate a stable opening comparison
// from pre-week dates and verifiable first attempts only. In particular a
// later retry, or the time already spent, cannot rewrite this baseline.
function weeklyOpeningPlan(history,week){
  const {start,hours,weeks}=history,today=weeks[week-1].start;
  const opening={};
  for(const {id} of weeklyIndex().values()){
    const key=WEEKLY_KEY+id,v=entries[key];
    if(!v?.days.length)continue;
    const days=v.days.filter(d=>d>=start&&d<today);
    if(!days.length)continue;
    const firstDay=weeklyFirstDay(v),known=!v.legacy&&firstDay>=start&&firstDay<today;
    // Old, undated scores still cannot establish a first attempt or error.
    opening[key]={days,firstDay,legacy:!known,choice:known?v.choice:null,lastChoice:known?v.choice:null};
  }
  const plan=weeklyDaily({start,hours,weeks,today,current:week},week,opening);
  return weeklyPlanTotals(plan);
}
function weeklyPlanTotals(plan){
  const totals=dailyFocusSpent(studyActivityTotals());
  for(const day of plan.days){
    for(const k in day.focus)totals[k]+=day.focus[k];
  }
  return totals;
}

// Check the real calendar regardless of which week a learner is viewing.
// Practice before the scheduled release never settles a blind retest.
function weeklyReportBlind({weeks,today}){
  for(const n of [25,26]){
    const release=weeks[n-1].start;
    if(today<release)break;
    for(const id of weeklyRetest(n).ids){
      if(!entries[WEEKLY_KEY+id]?.days.some(d=>d>=release&&d<=today))return true;
    }
  }
  return false;
}

// Shared numerator and denominator for the report and the following week.
// This pass reads answers only. It never opens a plan or saves a baseline.
function weeklyScoreRows(week,{start,today,weeks},ledger=entries,blind=false,targets=null){
  const counts=()=>({first:0,correct:0,done:0,weak:0,unknown:0});
  const summary=()=>({...counts(),banks:Object.fromEntries(WEEKLY_BANKS.map(b=>[b,counts()]))});
  const trend=weeks.map(w=>({...summary(),week:w.week,start:w.start,end:w.end,
    status:w.start>today?'future':w.end<today?'past':'current'}));
  const row=trend[week-1],topics=new Map();
  const weekOf=d=>Math.floor((Date.parse(d)-Date.parse(start))/604800000);
  for(const q of weeklyIndex().values()){
    const record=ledger[WEEKLY_KEY+q.id];
    if(!record?.days.length)continue;
    const first=record.legacy||weeklyFirstDay(record)>today?-1:weekOf(weeklyFirstDay(record));
    const days=record.days.filter(d=>d>=start&&d<=today&&d<=weeks[25].end);
    if(!days.length)continue;
    const unknown=record.days[record.days.length-1]>today||
      (record.lastAt&&weeklyDate(new Date(record.lastAt))>today);
    // A later mistake on a previously correct question is not a first miss.
    // Latest status is tracked separately and never changes a week's score.
    for(const i of new Set(days.map(weekOf))){
      const groups=[trend[i]];
      if(i===week-1&&!blind){
        if(targets&&i===first&&!unknown&&record.choice!==q.correctIndex&&record.lastChoice!==q.correctIndex)
          targets.push(q.id);
        const name=weeklyTopic(q);
        if(!topics.has(name))topics.set(name,{topic:name,...summary()});
        groups.push(topics.get(name));
      }
      for(const group of groups){
        for(const target of [group,group.banks[q.bankKind]]){
          target.done++;
          if(i!==first)continue;
          target.first++;
          if(record.choice===q.correctIndex)target.correct++;
          else if(unknown)target.unknown++;
          else if(record.lastChoice!==q.correctIndex)target.weak++;
        }
      }
    }
  }
  const ranked=[...topics.values()].filter(t=>t.first>t.correct)
    .sort((a,b)=>(b.first-b.correct)-(a.first-a.correct)||b.weak-a.weak);
  return {...row,trend,topics:ranked,blind};
}

function weeklyProgressReport(week,history=studyHistory()){
  const {goalSeconds,weeks}=history,selected=weeks[week-1];
  if(!selected)return null;
  const row=weeklyScoreRows(week,history,entries,weeklyReportBlind(history));
  const preview=row.status==='future';
  const saved=!preview&&typeof weeklyRecordedPlan==='function'?weeklyRecordedPlan(history,week):null;
  const planned=preview?null:saved||weeklyOpeningPlan(history,week);
  const actual=preview?null:dailyFocusSpent(selected.byActivity);
  const delta=preview?null:Object.fromEntries(Object.keys(actual).map(k=>[k,actual[k]-planned[k]]));
  return {...row,goalSeconds,totalSeconds:selected.totalSeconds,
    source:preview?'preview':saved?'saved':'estimate',planned,actual,delta,capped:selected.capped};
}

// Compare unrounded ratios. Ten percentage points in either direction are
// meaningful for scheduling only when both weeks have enough observations.
function weeklyDirection(row,before,min){
  if(row.first<min||!before||before.first<min)return 'sparse';
  const diff=10*(row.correct*before.first-before.correct*row.first);
  const cutoff=row.first*before.first;
  return diff>=cutoff?'up':diff<=-cutoff?'down':'stable';
}

// Compute the adjustment from the preceding report's dates. Recent
// corrections can retire errors without changing either week's first score.
// Historical estimates never guess the earlier time ledger as it stood then.
function weeklyTransition(report,week,estimate=null,targets=null){
  if(week<2||week>26)return null;
  const from=week-1,blind=week>=25,goalSeconds=report.hours*3600;
  const source=weeklyScoreRows(from,report,estimate||entries,blind,targets);
  const prior=source.trend[from-2],trend=weeklyDirection(source,prior,10);
  const banks={},factors={quiz:1,mistakes:1,textbook:1,learn:1,practice:1};
  let weak=0,bank='',priority=0,topic='',top=0;
  for(const k of WEEKLY_BANKS){
    const current=source.banks[k],direction=weeklyDirection(current,prior?.banks[k],5);
    // One observed error merits a retry even if there is not enough evidence
    // to draw a conclusion about the bank's accuracy trend.
    const unresolved=blind?0:current.weak;
    banks[k]={...current,trend:direction,unresolved};
    weak+=unresolved;
    const rank=unresolved*2+Number(direction==='down');
    if(!blind&&rank>priority){bank=k;priority=rank;}
  }
  // A bank's priority and its displayed topic must describe the same errors.
  for(const t of source.topics){
    const count=bank&&banks[bank].unresolved?t.banks[bank].weak:0;
    if(count>top){topic=t.topic;top=count;}
  }
  const actual=dailyFocusSpent(studyActivityTotals());
  let seconds=0;
  if(!estimate){
    const budget=studyBudget(report.weeks[from-1].start,report.hours,report.today,true);
    seconds=budget.weekSeconds;
    for(const d of budget.days){
      const used=dailyFocusSpent(d.byActivity);
      for(const k in actual)actual[k]+=used[k];
    }
  }
  // A few seconds or missing logs are not evidence of an unsustainable load.
  const classified=seconds-actual.other,byTime=classified>=goalSeconds/10;
  const limited=!blind&&seconds>=goalSeconds/10&&seconds*4<goalSeconds*3;
  if(!byTime&&!limited&&!bank&&trend!=='up'&&trend!=='down')return null;
  const saved=byTime&&weeklyRecordedPlan(report,from);
  if(byTime){
    for(const k in factors){
      const share=saved?saved[k]/goalSeconds:DAILY_FOCUS_WEIGHTS.start[k]/100;
      factors[k]+=Math.max(-.2,Math.min(.2,share-actual[k]/classified));
    }
  }
  if(limited)factors.quiz*=.9;
  if(trend==='up'){
    factors.quiz*=1.15;
    factors.practice*=1.15;
  }
  if(trend==='down'||weak){
    const need=trend==='down'?1:Math.min(1,weak/5);
    factors.mistakes*=1+.25*need;
    factors.textbook*=1+.15*need;
  }
  const result={from,blind,seconds,goalSeconds,byTime,timeSource:saved?'saved':'default',limited,
    trend,weak,topic,bank,banks,factors};
  if(!estimate)result.refinement=weeklyRefinement(report,week,source.trend,bank);
  return result;
}

// Forecast from today's observable data only. Use the real scheduler twice
// with exactly the same inputs to isolate the effect of this week's report.
// Never present a recomputed comparison as a previously delivered schedule.
function weeklyNextPlan(row,history=studyHistory()){
  if(!row||row.status==='future'||row.week>=26)return null;
  const week=row.week+1,{start,end}=history.weeks[week-1];
  if(row.status==='past'){
    const saved=weeklyRecordedPlan(history,week);
    const evidence=saved&&entries[weeklyBaselineKey(history,week)].impact?.refinement;
    return {week,start,end,source:saved?'saved':'estimate',planned:saved||weeklyOpeningPlan(history,week),
      refinement:weeklyPublicRefinement(evidence,row.blind)};
  }
  const opening={};
  for(const {id} of weeklyIndex().values()){
    const key=WEEKLY_KEY+id,v=entries[key];
    if(!v?.days.length)continue;
    const days=v.days.filter(d=>d<=history.today);
    if(!days.length)continue;
    const known=days.length===v.days.length&&(!v.lastAt||weeklyDate(new Date(v.lastAt))<=history.today);
    opening[key]={...v,days,legacy:v.legacy||weeklyFirstDay(v)>history.today,lastChoice:known?v.lastChoice:null};
  }
  const next={...history,today:start,current:week};
  const adjustment=weeklyTransition(history,week);
  const plan=weeklyDaily(next,week,opening,adjustment);
  const planned=weeklyPlanTotals(plan);
  const base=adjustment?weeklyPlanTotals(plan.original||weeklySchedule(next,week,opening,null)):{...planned};
  const delta=Object.fromEntries(Object.keys(base).map(k=>[k,planned[k]-base[k]]));
  const practice={fresh:0,review:0,mock:0,makeup:0,deferred:plan.deferred};
  for(const d of plan.days){
    for(const k of ['fresh','review','mock','makeup'])practice[k]+=d[k]||0;
  }
  const refinement=adjustment?.refinement||weeklyRefinementEmpty(week,'no-signal');
  return {week,start,end,source:'forecast',planned,base,delta,practice,adjustment,refinement};
}

function weeklyDailyStart(date){
  if(SPEC.id!=='oph')return;
  const daily=weeklyDaily();
  if(!daily.ids.length||daily.today?.date!==date){
    weeklyPlanAction('weekly-open');
    return;
  }
  // Starting the first session also anchors an empty student's schedule.
  if(!entries['weekly:plan'])weeklySet({start:date});
  weeklyFilters();
  const session={week:daily.week,adaptive:true,daily:date,mock:daily.mock,mockWeek:daily.mockWeek,
    // Adaptive rounds put assigned reviews first. Mock and makeup sessions
    // carry no review IDs, regardless of the user's prior answers.
    reviewIds:new Set(daily.ids.slice(0,daily.nextReview)),ids:new Set(daily.ids),submitted:new Set()};
  setQuizBankMode('all-banks',daily.week,session);
}

function weeklyAdaptiveStart(week){
  if(SPEC.id!=='oph')return;
  const round=weeklyAdaptive();
  if((week!=null&&Number(week)!==round.week)||!round.ids.length){
    weeklyPlanAction('weekly-open');
    return;
  }
  weeklyFilters();
  const session={week:round.week,adaptive:true,reviewIds:new Set(round.ids.slice(0,round.review)),
    ids:new Set(round.ids),submitted:new Set()};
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
