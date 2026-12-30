// One immutable set of seconds for each plan start, hours and week.
// The first real activity captures it. Opening a report never writes progress.
const WEEKLY_BASELINE='weekly:baseline:';
function weeklyBaselineKey({start,hours},week){
  return WEEKLY_BASELINE+start+':'+hours+':'+week;
}
function weeklyBaselineEntry(key,value){
  const [start,h,w]=key.slice(WEEKLY_BASELINE.length).split(':');
  const hours=Number(h),week=Number(w);
  if(!weeklyDay(start)||start>'2098-12-31'||!WEEKLY_HOURS.includes(hours)||
     !Number.isInteger(week)||week<1||week>26||key!==weeklyBaselineKey({start,hours},week))return null;
  const {at,date,seconds}=value;
  const first=weeklyShift(start,(week-1)*7);
  if(!weeklyDay(at.slice(0,10))||!weeklyDay(date)||date<first||date>weeklyShift(first,6)||
     Math.abs(Date.parse(date)-Date.parse(at.slice(0,10)))>86400000)return null;
  const split=weeklyBaselineSeconds(seconds,hours);
  if(!split)return null;
  const impact=week>1&&weeklyImpactEntry(value.impact,week,hours,split);
  return impact?{date,seconds:split,at,impact}:{date,seconds:split,at};
}
function weeklyBaselineSeconds(seconds,hours){
  if(!seconds||typeof seconds!=='object'||Array.isArray(seconds))return null;
  const split={};
  let total=0;
  for(const kind of Object.keys(STUDY_AUTO_KINDS)){
    const n=seconds[kind];
    if(!Number.isInteger(n)||n<0||n>hours*3600)return null;
    split[kind]=n;
    total+=n;
  }
  if(total!==hours*3600||Object.keys(seconds).length!==Object.keys(split).length)return null;
  return split;
}
function weeklyBaselineMerge(a,b){
  if(a.at!==b.at)return a.at<b.at?a:b;
  // Compare the immutable original first. Prefer its full record when an
  // older device omits the optional evidence from this same allocation.
  const original=({date,seconds})=>canonical({date,seconds});
  const x=original(a),y=original(b);
  if(x!==y)return x<y?a:b;
  if(!!a.impact!==!!b.impact)return a.impact?a:b;
  return canonical(a)<=canonical(b)?a:b;
}
function weeklyRecordedPlan(history,week){
  const saved=entries[weeklyBaselineKey(history,week)];
  return saved&&saved.date<=history.today?{...saved.seconds,other:0}:null;
}
function weeklyCaptureBaseline(date,at,activityDay=date){
  const plan=weeklyPlan(),{start}=plan;
  const offset=Math.floor((Date.parse(date)-Date.parse(start))/604800000);
  if(offset<0||offset>=26)return;
  const week=offset+1,key=weeklyBaselineKey(plan,week);
  if(entries[key])return;
  const first=weeklyShift(start,offset*7);
  if(activityDay<first)return;
  // No historical backfills or partial weeks masquerading as a fresh start.
  // Even a later imported answer can have replaced an earlier latest result.
  for(const [k,v] of Object.entries(entries)){
    if(k.startsWith(STUDY_TIME_KEY)&&k.slice(STUDY_TIME_KEY.length)>=first)return;
    if(k.startsWith(STUDY_MANUAL_KEY)&&!v.removed&&v.date>=first)return;
    if(k.startsWith(WEEKLY_KEY)&&(v.days[v.days.length-1]>=first||
       v.lastAt&&weeklyDate(new Date(v.lastAt))>=first))return;
  }
  for(const prior of weeklyPrior.values()){
    const last=prior.latest||prior.earliest;
    if(Number.isFinite(last)&&weeklyDate(new Date(last))>=first)return;
  }
  // Use the actual adaptive scheduler with the last known corrections before
  // the first attempt or second is recorded. Preserve the full seven days.
  // In week one the guards above exclude every in-plan event. The empty
  // opening ledger computes the same seven-day split without building a
  // 26-week report or ranking questions that the baseline never stores.
  const opening=week===1?{}:null;
  const report=opening?{start,hours:plan.hours,today:first,current:week,weeks:[{start,end:weeklyShift(start,6)}]}:
    {...weeklyReport(),today:first,current:week};
  const targets=[],adjustment=weeklyTransition(report,week,null,targets);
  const daily=weeklyDaily(report,week,opening,adjustment);
  const seconds={};
  for(const d of daily.days){
    for(const kind in d.focus)seconds[kind]=(seconds[kind]||0)+d.focus[kind];
  }
  const impact=week>1?weeklyImpactCapture(report,daily,targets):null;
  const record=weeklyEntry(key,{date,at,seconds,impact});
  if(record)entries[key]=record;
}
