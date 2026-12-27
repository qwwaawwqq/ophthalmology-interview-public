// Optional evidence on an immutable baseline. Compare two actual schedules
// before recording the first study event. Never replay today's rules to infer
// whether an earlier week had an adjustment.
function weeklyImpactCapture(report,daily,targets){
  const a=daily.adjustment;
  if(!a)return {applied:false};
  const original=daily.original||weeklySchedule(report,daily.week,null,null);
  const changed=keys=>daily.days.some((day,i)=>keys.some(k=>day[k]!==original.days[i][k]));
  const loadChanged=changed(['fresh','review','mock','makeup']);
  const timeChanged=daily.days.some((day,i)=>
    Object.keys(day.focus).some(k=>day.focus[k]!==original.days[i].focus[k]));
  const orderChanged=daily.ids.some((id,i)=>i<original.ids.length&&id!==original.ids[i])||
    daily.focus.reviewId!==original.focus.reviewId;
  if(!timeChanged&&!loadChanged&&!orderChanged)return {applied:false};
  const base=weeklyPlanTotals(original);
  delete base.other;
  // Store only catalog identifiers. Derive translated labels at display time.
  const focus=a.topic&&targets.find(id=>{
    const q=weeklyIndex().get(id);
    return q.bankKind===a.bank&&weeklyTopic(q)===a.topic;
  });
  const result={applied:true,base,orderChanged,loadChanged,timeChanged,seconds:a.seconds,
    limited:a.limited,byTime:a.byTime,trend:a.trend,bank:a.bank,focus:focus||'',targets};
  if(a.refinement?.reason==='applied')result.refinement=a.refinement;
  return result;
}

// Reject only the optional evidence on a malformed import. A valid older
// allocation remains useful even if there is no identifiable comparison.
function weeklyImpactEntry(value,week,hours,split){
  if(!value||typeof value!=='object'||Array.isArray(value))return null;
  if(value.applied===false&&Object.keys(value).length===1)return {applied:false};
  const {orderChanged,loadChanged,timeChanged,seconds,limited,byTime,trend,bank,focus,targets}=value;
  const base=weeklyBaselineSeconds(value.base,hours),goal=hours*3600,blind=week>=25;
  if(value.applied!==true||!base||![orderChanged,loadChanged,timeChanged,limited,byTime].every(b=>typeof b==='boolean')||
     !(orderChanged||loadChanged||timeChanged)||(!timeChanged&&Object.keys(split).some(k=>base[k]!==split[k]))||
     !Number.isInteger(seconds)||seconds<0||seconds>7*86400||byTime&&seconds<goal/10||
     limited!==(!blind&&seconds>=goal/10&&seconds*4<goal*3)||
     !['up','down','stable','sparse'].includes(trend)||bank!==''&&!WEEKLY_BANKS.includes(bank)||
     !Array.isArray(targets)||targets.length>weeklyIndex().size||new Set(targets).size!==targets.length||
     targets.some(id=>!weeklyIndex().has(id))||blind&&(targets.length||bank||loadChanged||orderChanged)||
     (targets.length?(!targets.includes(focus)||weeklyIndex().get(focus).bankKind!==bank):focus!=='')||
     (!byTime&&!limited&&!bank&&trend!=='up'&&trend!=='down'))return null;
  const result={applied:true,base,orderChanged,loadChanged,timeChanged,seconds,limited,byTime,trend,bank,focus,targets:[...targets]};
  const refinement=weeklyRefinementEntry(value.refinement,week,hours,bank,split);
  if(refinement)result.refinement=refinement;
  return result;
}

// At most seven distinct week starts can immediately follow a question's
// first day, even across plan edits. Keep only the final submission per start.
// These stamps live on the answer ledger, never in a timer checkpoint.
function weeklyImpactFollow(record,rows,sources=[record]){
  const first=weeklyFirstDay(record),lastStart=weeklyShift(first,7),byStart=new Map();
  const rank=choice=>choice===null?Infinity:choice;
  for(const row of rows){
    if(!Array.isArray(row)||row.length!==4)continue;
    const [start,date,at,choice]=row;
    if(!weeklyDay(start)||start<=first||start>lastStart||!weeklyDay(date)||date<start||
       date>weeklyShift(start,6)||!studyISO(at)||at<record.firstAt||at>(record.lastAt||record.at)||
       choice!==null&&(!record.days.includes(date)||!quizValidChoice(choice)||at>record.at)||
       Math.abs(Date.parse(date)-Date.parse(at.slice(0,10)))>86400000)continue;
    const prior=byStart.get(start);
    if(!prior||at>prior[2]||at===prior[2]&&(rank(choice)>rank(prior[3])||choice===prior[3]&&date>prior[1]))
      byStart.set(start,[start,date,at,choice]);
  }
  // Older clients do not keep per-week outcomes. A newer submission from
  // one of them invalidates a stale stamp even if a third device is already
  // weeks ahead. Preserve that uncertainty after later practice and merges.
  for(const start of byStart.keys()){
    const end=weeklyShift(start,6);
    const check=(date,at,conflict=false)=>{
      if(date>=start&&date<=end&&(at>byStart.get(start)[2]||conflict&&at===byStart.get(start)[2])&&
         Math.abs(Date.parse(date)-Date.parse(at.slice(0,10)))<=86400000)
        byStart.set(start,[start,date,at,null]);
    };
    for(const item of sources){
      const conflict=!item.lastAt&&item.lastChoice!==byStart.get(start)[3]&&
        !item.follow?.some(row=>row[0]===start&&row[2]===item.at);
      check(item.days[item.days.length-1],item.at,conflict);
      if(item.lastAt)check(weeklyDate(new Date(item.lastAt)),item.lastAt,item.lastChoice!==byStart.get(start)[3]);
    }
  }
  if(byStart.size)record.follow=[...byStart.values()].sort((a,b)=>a[0]<b[0]?-1:1);
}
// When two older copies arrive before the device that saved the baseline,
// retain a disappearing timestamp without guessing which plan was in use.
// Only possible follow-up weeks containing that day can be marked unknown.
function weeklyImpactUncertain(record,rows,old){
  const at=old.lastAt||old.at;
  if(record.legacy||old.follow?.some(r=>r[2]===at))return;
  const first=weeklyFirstDay(record);
  const date=old.lastAt?weeklyDate(new Date(old.lastAt)):old.days[old.days.length-1];
  if(!old.lastAt&&date===record.days[record.days.length-1])return;
  const offset=(Date.parse(date)-Date.parse(first))/86400000;
  for(let i=Math.max(1,offset-6);i<=Math.min(7,offset);i++){
    const start=weeklyShift(first,i);
    if(!rows.some(r=>r[0]===start))rows.push([start,date,at,null]);
  }
}
function weeklyImpactMerge(record,a,b){
  const rows=[...(a.follow||[]),...(b.follow||[])];
  const left=a.lastAt||a.at,right=b.lastAt||b.at;
  if(left!==right)weeklyImpactUncertain(record,rows,left<right?a:b);
  if(rows.length)weeklyImpactFollow(record,rows,[a,b]);
}
function weeklyImpactLegacy(record,id,at){
  const day=weeklyDate(new Date(at)),plan=weeklyPlan();
  const week=1+Math.floor((Date.parse(day)-Date.parse(plan.start))/604800000);
  const rows=[...(record.follow||[])];
  if(week>=2&&week<=24&&entries[weeklyBaselineKey(plan,week)]?.impact?.targets?.includes(id))
    rows.push([weeklyShift(plan.start,7*(week-1)),day,at,null]);
  if(rows.length)weeklyImpactFollow(record,rows);
}
function weeklyImpactAnswer(record,old,id,day){
  if(!old?.days.length)return;
  const plan=weeklyPlan(),week=1+Math.floor((Date.parse(day)-Date.parse(plan.start))/604800000);
  const saved=week>=2&&week<=24&&entries[weeklyBaselineKey(plan,week)];
  const rows=old.follow?[...old.follow]:[];
  if(old.lastAt&&old.choice!==weeklyIndex().get(id).correctIndex)weeklyImpactUncertain(record,rows,old);
  if(saved?.impact?.targets?.includes(id)&&day>=saved.date){
    rows.push([weeklyShift(plan.start,7*(week-1)),day,record.at,record.lastChoice]);
  }
  if(rows.length)weeklyImpactFollow(record,rows);
}

function weeklyImpactWeak(){
  return {targeted:0,retested:0,corrected:0,stillWrong:0,untested:0,unknown:0};
}
function weeklyImpactStatus(q,row,today){
  const v=entries[WEEKLY_KEY+q.id];
  if(!v?.days.length||v.legacy||v.choice===q.correctIndex||weeklyFirstDay(v)<weeklyShift(row.start,-7)||
     weeklyFirstDay(v)>=row.start)return 'unknown';
  const days=v.days.filter(day=>day>=row.start&&day<=row.end&&day<=today);
  const last=v.follow?.find(x=>x[0]===row.start);
  // Old imports can prove that a retry happened without preserving its
  // outcome. Never use a later week's lastChoice to fill that gap.
  const imported=v.lastAt&&weeklyDate(new Date(v.lastAt));
  if(imported>=row.start&&imported<=row.end&&imported<=today)return 'unknown';
  if(last&&last[1]<=today&&last[3]===null)return 'unknown';
  if(!days.length)return 'untested';
  if(!last||last[1]<row.date||last[1]!==days[days.length-1]||
     v.days[v.days.length-1]===last[1]&&v.at===last[2]&&!v.lastAt&&v.lastChoice!==last[3])return 'unknown';
  return last[3]===q.correctIndex?'corrected':'stillWrong';
}
function weeklyImpactMetric(before,after,min,tracked){
  const pick=r=>({first:r?.first||0,correct:r?.correct||0});
  const previous=pick(before),current=pick(after);
  const trend=weeklyDirection(current,previous,min);
  const delta=previous.first&&current.first?
    100*(current.correct*previous.first-previous.correct*current.first)/(current.first*previous.first):null;
  return {before:previous,after:current,delta,
    direction:trend==='sparse'?'insufficient':trend==='stable'?'flat':trend,
    weak:tracked?weeklyImpactWeak():null};
}
function weeklyImpactTopics(history){
  const counts=history.weeks.map(()=>new Map());
  for(const q of weeklyIndex().values()){
    const v=entries[WEEKLY_KEY+q.id];
    if(!v?.days.length||v.legacy)continue;
    const day=weeklyFirstDay(v);
    if(day>history.today)continue;
    const map=counts[Math.floor((Date.parse(day)-Date.parse(history.start))/604800000)];
    if(!map)continue;
    const key=q.bankKind+':'+weeklyTopic(q);
    if(!map.has(key))map.set(key,{first:0,correct:0});
    const row=map.get(key);
    row.first++;
    if(v.choice===q.correctIndex)row.correct++;
  }
  return counts;
}
function weeklyImpactReport(history=studyHistory()){
  const {today,current}=history,blind=weeklyReportBlind(history);
  const minimum={all:10,bank:5,topic:5,points:10};
  // One first-attempt pass for the entire plan. Only the saved target list,
  // never the score rows' current weak counts, defines each follow-up cohort.
  const {trend}=weeklyScoreRows(1,history,entries,true);
  const topicCounts=blind?null:weeklyImpactTopics(history);
  const summaries=Object.fromEntries(['all',...WEEKLY_BANKS].map(key=>[key,
    {applied:0,up:0,down:0,flat:0,insufficient:0,weak:weeklyImpactWeak()}]));
  const weeks=trend.map(({week,start,end,status},i)=>{
    const saved=entries[weeklyBaselineKey(history,week)];
    const date=saved&&saved.date<=today?saved.date:'';
    const a=date&&saved.impact;
    const evidence=week===1?'initial':status==='future'?'future':!a?'unrecorded':a.applied?'applied':'unchanged';
    const tracked=a?.applied&&week<25;
    const all=weeklyImpactMetric(trend[i-1],trend[i],minimum.all,tracked);
    const banks=Object.fromEntries(WEEKLY_BANKS.map(k=>[k,
      weeklyImpactMetric(trend[i-1]?.banks[k],trend[i].banks[k],minimum.bank,tracked)]));
    const row={week,start,end,status,evidence,date,adjustment:null,all,banks,topics:[]};
    if(!a?.applied)return row;
    const {limited,byTime,seconds,trend:direction,orderChanged,loadChanged,timeChanged}=a;
    row.adjustment={limited,byTime,seconds,trend:direction,orderChanged,loadChanged,timeChanged,
      refinement:weeklyPublicRefinement(a.refinement,blind),
      bank:blind?'':a.bank,topic:!blind&&a.focus?weeklyTopic(weeklyIndex().get(a.focus)):'',
      delta:Object.fromEntries(Object.keys(a.base).map(k=>[k,saved.seconds[k]-a.base[k]]))};
    const topics=new Map();
    for(const id of a.targets){
      const q=weeklyIndex().get(id),bank=q.bankKind;
      const outcome=weeklyImpactStatus(q,row,today),groups=[all,banks[bank]];
      if(!blind){
        const topic=weeklyTopic(q),key=bank+':'+topic;
        if(!topics.has(key))topics.set(key,{bank,topic,...weeklyImpactMetric(
          topicCounts[i-1].get(key),topicCounts[i].get(key),minimum.topic,true)});
        groups.push(topics.get(key));
      }
      for(const {weak} of groups){
        weak.targeted++;
        weak[outcome]++;
        if(outcome==='corrected'||outcome==='stillWrong')weak.retested++;
      }
    }
    row.topics=[...topics.values()].sort((x,y)=>y.weak.targeted-x.weak.targeted);
    if(status==='past'){
      for(const [key,metric] of Object.entries({all,...banks})){
        const s=summaries[key];
        s.applied++;
        s[metric.direction]++;
        // Re-answer outcomes have their own denominator, independent of
        // whether the week had enough *new* questions for a trend.
        if(metric.weak)for(const k in s.weak)s.weak[k]+=metric.weak[k];
      }
    }
    return row;
  });
  return {today,current,blind,minimum,weeks,summary:summaries.all,summaries};
}
