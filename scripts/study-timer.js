// UTC seconds in half-open intervals, grouped under the learner's local date.
// Taking the union makes concurrent tabs and repeated imports idempotent.
const STUDY_TIME_KEY='weekly:time:';
const STUDY_MANUAL_KEY='weekly:manual:';
const STUDY_MANUAL_KINDS={bcsc:'BCSC 閱讀',reading:'其他閱讀',course:'課程',review:'複習',other:'其他'};
function studyTimeKey(key){
  return key.startsWith(STUDY_TIME_KEY)||key.startsWith(STUDY_MANUAL_KEY);
}
// A timer can switch context without leaving its tab. This order also resolves
// conflicts when two devices label the same instant differently.
const STUDY_AUTO_KINDS={quiz:'答題',mistakes:'錯題複習',textbook:'BCSC 章節',learn:'其他教材',practice:'面試與演練'};
const STUDY_IDLE_MS=300000;
const studyClock={status:'ready',activity:'app',tab:null,manual:false,cursor:0,lastInput:0,unsaved:0,interval:null,blurred:false};
function studyTimeUnion(spans){
  const union=[];
  for(const [a,b] of spans.slice().sort((x,y)=>x[0]-y[0])){
    const last=union[union.length-1];
    if(last&&a<=last[1])last[1]=Math.max(last[1],b);
    else union.push([a,b]);
  }
  return union;
}
function studyTimeTotal(spans){
  return spans.reduce((sum,[a,b])=>sum+b-a,0);
}
// Return the unclaimed part of a sorted interval union. When categorizing,
// record only the part of the claim inside the remaining clock coverage.
function studyUnclaimed(spans,claims,kind,out){
  const rest=[];
  let i=0;
  for(let [start,end] of spans){
    while(i<claims.length&&claims[i][1]<=start)i++;
    for(let j=i;j<claims.length&&claims[j][0]<end;j++){
      const [a,b]=claims[j];
      if(start<a)rest.push([start,a]);
      if(kind)out.push([Math.max(start,a),Math.min(end,b),kind]);
      start=Math.min(end,b);
    }
    if(start<end)rest.push([start,end]);
  }
  return rest;
}
// v3 spans alone determine credit. Optional tags can only partition them.
// A legacy file has no tags, so merging it cannot overwrite a known label.
function studyLabels(spans,tags){
  const out=[],groups=new Map();
  for(const part of tags){
    if(!Array.isArray(part)||part.length!==3)continue;
    const [a,b,kind]=part;
    if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a>=b||
       typeof kind!=='string'||!Object.hasOwn(STUDY_AUTO_KINDS,kind))continue;
    if(!groups.has(kind))groups.set(kind,[]);
    groups.get(kind).push([a,b]);
  }
  for(const kind of Object.keys(STUDY_AUTO_KINDS)){
    if(groups.has(kind))spans=studyUnclaimed(spans,studyTimeUnion(groups.get(kind)),kind,out);
  }
  return out.sort((x,y)=>x[0]-y[0]);
}
function studyTimeEntry(key,v){
  const day=key.slice(STUDY_TIME_KEY.length),spans=v.spans;
  if(!weeklyDay(day)||!Array.isArray(spans)||!spans.length||spans.length>90000)return null;
  // An exported local date may have been observed anywhere from UTC+14 to UTC-12.
  const midnight=Date.parse(day)/1000;
  const until=Math.min(midnight+36*3600,Math.floor(Date.parse(v.at)/1000));
  for(const pair of spans){
    if(!Array.isArray(pair)||pair.length!==2||!pair.every(Number.isSafeInteger))return null;
    if(pair[0]<midnight-14*3600||pair[1]>until||pair[0]>=pair[1])return null;
  }
  const merged=studyTimeUnion(spans);
  if(studyTimeTotal(merged)>25*3600)return null;
  const value={spans:merged,at:v.at};
  if(Array.isArray(v.activities)&&v.activities.length<=90000){
    const tags=studyLabels(merged,v.activities);
    if(tags.length)value.activities=tags;
  }
  return value;
}
function studyTimeMerge(a,b){
  const spans=studyTimeUnion([...a.spans,...b.spans]);
  // Even records from different time zones must remain importable after
  // merging. On an impossible overlong day keep the earliest 25 hours.
  let available=25*3600;
  for(let i=0;i<spans.length;i++){
    const [start,end]=spans[i];
    if(end-start>=available){
      spans[i][1]=start+available;
      spans.length=i+1;
      break;
    }
    available-=end-start;
  }
  const merged={spans,at:a.at>b.at?a.at:b.at};
  if(a.activities||b.activities){
    const tags=studyLabels(spans,(a.activities||[]).concat(b.activities||[]));
    if(tags.length)merged.activities=tags;
  }
  // Even identical coverage must converge on one timestamp so alternating
  // private syncs do not keep writing each device's version of the same day.
  if(merged.at===a.at&&spans.length===a.spans.length&&spans.every(([x,y],i)=>a.spans[i][0]===x&&a.spans[i][1]===y)&&
    JSON.stringify(merged.activities)===JSON.stringify(a.activities))return a;
  return merged;
}
function studyAutoSeconds(day,byActivity,today){
  const record=entries[STUDY_TIME_KEY+day],spans=record?.spans;
  if(!spans)return 0;
  // Two devices may label one UTC interval with different local dates.
  // Count each second on the earliest recorded date, including across weeks.
  // At the allowed UTC offsets, only the two prior days can overlap.
  const previous=[];
  for(const offset of [-2,-1]){
    const earlier=entries[STUDY_TIME_KEY+weeklyShift(day,offset)]?.spans;
    if(earlier&&earlier[earlier.length-1][1]>spans[0][0])previous.push(...earlier);
  }
  const credited=previous.length?studyUnclaimed(spans,studyTimeUnion(previous)):spans;
  const total=studyTimeTotal(credited);
  if(!byActivity||!total)return total;
  // A device on the far side of midnight may own the only label for an
  // already counted second. Keep its kind on the day that owns the time.
  let tags=record.activities||[];
  for(const offset of [1,2]){
    const next=weeklyShift(day,offset);
    if(next>today)break;
    const later=entries[STUDY_TIME_KEY+next]?.activities;
    if(later&&later[0][0]<spans[spans.length-1][1])tags=tags.concat(later);
  }
  if(tags.length&&(previous.length||tags!==record.activities))tags=studyLabels(credited,tags);
  byActivity.app=total;
  for(const [a,b,kind] of tags){
    byActivity[kind]+=b-a;
    byActivity.app-=b-a;
  }
  return total;
}

// Off-screen work has a local date and duration, never fabricated clock intervals.
// One stable key per session lets independent additions merge and corrections replace.
function studyManualValid(kind,minutes){
  return typeof kind==='string'&&Object.hasOwn(STUDY_MANUAL_KINDS,kind)&&
    Number.isInteger(minutes)&&minutes>0&&minutes<=1440;
}
function studyManualEntry(key,v){
  const {at,date,kind,minutes}=v;
  if(!/^[a-z0-9-]{12,64}$/.test(key.slice(STUDY_MANUAL_KEY.length))||!weeklyDay(at.slice(0,10)))return null;
  if(v.removed===true)return {removed:true,at};
  // A sync partner may be across the date line. Never award credit before that day.
  const latest=new Date(Date.parse(at)+14*3600000).toISOString().slice(0,10);
  if(v.removed!==undefined||!weeklyDay(date)||date>latest||!studyManualValid(kind,minutes))return null;
  return {date,kind,minutes,at};
}
function studyManualEntries(){
  const list=[];
  for(const key in entries){
    if(key.startsWith(STUDY_MANUAL_KEY)&&!entries[key].removed)
      list.push({id:key.slice(STUDY_MANUAL_KEY.length),...entries[key]});
  }
  return list.sort((a,b)=>b.date.localeCompare(a.date)||b.at.localeCompare(a.at)||b.id.localeCompare(a.id));
}
function studyManualSave(input,prior=null){
  const {date,kind,minutes}=input||{};
  if(!weeklyDay(date)||date>weeklyDate())return {ok:false,error:'請選擇今天或過去的有效日期。'};
  if(!studyManualValid(kind,minutes))return {ok:false,error:'請選擇學習項目，並填入 1 到 1440 的整數分鐘。'};
  return studyManualChange({date,kind,minutes},prior);
}
function studyManualRemove(prior){
  return studyManualChange({removed:true},prior||{});
}
function studyManualChange(value,prior){
  if(deviceDetached())return {ok:false,error:'此裝置的資料已清除，請重新整理。'};
  studyAccrue();
  // A peer may already have saved a change before its storage event arrives.
  if(deviceSettings().autosave){
    const s=storage();
    studyMergeStored(readJSON(s,STORE.state),false);
    studyMergeStored(readJSON(s,STORE.study),true);
  }
  const id=prior?prior.id:globalThis.crypto?.randomUUID?.()||
    Date.now().toString(36)+'-'+Math.random().toString(36).slice(2).padEnd(12,'0');
  const key=STUDY_MANUAL_KEY+id,old=entries[key];
  if(prior?(!old||old.removed||old.at!==prior.at):!!old)
    return {ok:false,error:'紀錄已變更，請從清單重新選擇。'};
  if(!value.removed){
    let seconds=studyAutoSeconds(value.date)+value.minutes*60;
    for(const item of studyManualEntries()){
      if(item.id!==id&&item.date===value.date)seconds+=item.minutes*60;
    }
    if(seconds>86400)return {ok:false,error:'當天計時與補登合計不可超過 24 小時。'};
  }
  const at=new Date(old?Math.max(Date.now(),Date.parse(old.at)+1):Date.now()).toISOString();
  if(!entries['weekly:plan']&&!value.removed){
    const today=weeklyDate();
    const start=!Object.keys(entries).length&&value.date>=weeklyShift(today,-6)?value.date:today;
    entries['weekly:plan']={start,hours:10,manual:false,at};
  }
  if(!value.removed)weeklyCaptureBaseline(weeklyDate(),at,value.date);
  entries[key]={...value,at};
  studyCommitTime();
  return {ok:true,id};
}

// Project both the scheduler and history from the same validated time entries.
// Scan once for all local dates, building the activity split only on request.
const STUDY_HISTORY_KINDS={...STUDY_AUTO_KINDS,app:'App 計時',...STUDY_MANUAL_KINDS};
function studyActivityTotals(){
  return {quiz:0,mistakes:0,textbook:0,learn:0,practice:0,app:0,bcsc:0,reading:0,course:0,review:0,other:0};
}
function studyLedger(today,details=false){
  const days=new Map();
  for(const key in entries){
    if(!studyTimeKey(key))continue;
    const v=entries[key],manual=key.startsWith(STUDY_MANUAL_KEY);
    if(v.removed)continue;
    const day=manual?v.date:key.slice(STUDY_TIME_KEY.length);
    if(day>today)continue;
    if(!days.has(day))days.set(day,{manual:0,byActivity:details?studyActivityTotals():null});
    if(manual){
      const row=days.get(day);
      row.manual+=v.minutes*60;
      if(details)row.byActivity[v.kind]+=v.minutes*60;
    }
  }
  return days;
}
function studyDayTime(day,row,today){
  const byActivity=today?(row?.byActivity||studyActivityTotals()):null;
  const automatic=row?studyAutoSeconds(day,byActivity,today):0;
  // Concurrent offline logs can exceed one day after merging. Keep all
  // records editable, preserve clock seconds and cap only the manual credit.
  const manual=row?.manual||0,manualSeconds=Math.min(manual,Math.max(0,86400-automatic));
  const capped=manualSeconds<manual;
  if(capped&&byActivity){
    // Both the dashboard and the schedule must use the same capped shares.
    // Cumulative rounding preserves the exact daily total after imports.
    let sum=0,used=0;
    for(const kind in STUDY_MANUAL_KINDS){
      sum+=byActivity[kind];
      const through=Math.round(manualSeconds*sum/manual);
      byActivity[kind]=through-used;
      used=through;
    }
  }
  return {studied:automatic+manualSeconds,manualSeconds,byActivity,capped};
}
function studyHistory(){
  const {start,hours}=weeklyPlan(),today=weeklyDate(),end=weeklyShift(start,181);
  const ledger=studyLedger(today,true),goalSeconds=hours*3600;
  const summary=()=>({totalSeconds:0,byActivity:studyActivityTotals(),activeDays:0,capped:false});
  const history={...summary(),start,end,hours,today,goalSeconds,planGoalSeconds:26*goalSeconds,
    current:today<start?0:27,metWeeks:0,creditedSeconds:0,outsideSeconds:0,weeks:[]};
  for(const [date,row] of ledger){
    if(date<start||date>end)history.outsideSeconds+=studyDayTime(date,row).studied;
  }
  for(let i=0;i<26;i++){
    const week={...summary(),week:i+1,days:[]};
    for(let j=0;j<7;j++){
      const date=weeklyShift(start,i*7+j),row=ledger.get(date);
      const {studied,byActivity,capped}=studyDayTime(date,row,today);
      week.days.push({date,totalSeconds:studied,byActivity,capped});
      if(date===today)history.current=week.week;
      if(!studied)continue;
      for(const group of [week,history]){
        group.activeDays++;
        group.totalSeconds+=studied;
        group.capped||=capped;
        for(const kind in STUDY_HISTORY_KINDS)group.byActivity[kind]+=byActivity[kind];
      }
    }
    week.start=week.days[0].date;
    week.end=week.days[6].date;
    week.met=week.totalSeconds>=goalSeconds;
    if(week.met)history.metWeeks++;
    history.creditedSeconds+=Math.min(week.totalSeconds,goalSeconds);
    history.weeks.push(week);
  }
  return history;
}

// Allocate integer seconds using cumulative rounding, so the last session
// always closes the exact balance. Today's target is fixed by prior days.
function studyBudget(start,hours,date,fullWeek=false,ledger=studyLedger(date,true)){
  // A ticking clock needs only today's breakdown. The plan requests all
  // seven days, including catch-up weeks outside the history dashboard.
  const totals=day=>studyDayTime(day,ledger.get(day),fullWeek||day===date?date:null);
  const days=Array.from({length:7},(_,i)=>{
    const day=weeklyShift(start,i),weekday=new Date(day).getUTCDay();
    const minutes=DAILY_BLOCKS[weekday].reduce((sum,[,n])=>sum+n*hours,0);
    return {date:day,minutes,...totals(day),targetSeconds:minutes*60,remainingSeconds:0};
  });
  const today=days.find(d=>d.date===date);
  const goalSeconds=hours*3600,weekSeconds=days.reduce((n,d)=>n+d.studied,0);
  const leftSeconds=Math.max(0,goalSeconds-weekSeconds);
  // An elapsed day without a timer entry still leaves its full budget.
  // Do not wait for the first recorded second to redistribute those hours.
  const adjusted=!!today&&(date>start||ledger.size>0);
  if(adjusted){
    const rest=days.slice(days.indexOf(today)+1);
    const weight=rest.reduce((n,d)=>n+d.minutes,0);
    const morning=Math.max(0,goalSeconds-weekSeconds+today.studied);
    today.targetSeconds=Math.round(morning*today.minutes/(today.minutes+weight));
    const later=leftSeconds-Math.max(0,today.targetSeconds-today.studied);
    let used=0,sum=0;
    for(const d of rest){
      sum+=d.minutes;
      const through=Math.round(later*sum/weight);
      d.targetSeconds=through-used;
      used=through;
    }
  }
  for(const d of days)if(d.date>=date)d.remainingSeconds=Math.max(0,d.targetSeconds-d.studied);
  const current=today||totals(date);
  return {status:studyClock.status,date,start,end:days[6].date,days,adjusted,goalSeconds,weekSeconds,leftSeconds,
    todayManualSeconds:current.manualSeconds,
    weekManualSeconds:days.reduce((n,d)=>n+d.manualSeconds,0),
    todaySeconds:current.studied,dayTargetSeconds:today?.targetSeconds??0,dayLeftSeconds:today?.remainingSeconds??0};
}
function studyTimerState(){
  const date=weeklyDate(),plan=weeklyPlan();
  const week=Math.max(0,Math.floor((Date.parse(date)-Date.parse(plan.start))/604800000));
  const state=studyBudget(weeklyShift(plan.start,week*7),plan.hours,date);
  state.activity=studyClock.status==='running'?studyClock.activity:'app';
  return state;
}
function studyApplyBudget(days,time){
  days.forEach((d,i)=>{
    const {studied,targetSeconds,remainingSeconds}=time.days[i];
    Object.assign(d,{studied,targetSeconds,remainingSeconds});
    if(!time.adjusted||d.date<time.date)return;
    // Do not charge a completed question both its actual time and a second
    // three-minute estimate. The estimate only bounds still-unanswered items.
    // A large time balance (especially on Sunday) should not turn a short
    // session into a marathon. Keep the original day's catch-up ceiling.
    d.capacity=Math.min(d.capacity,d.base+Math.floor(targetSeconds/600),Math.floor(targetSeconds/180),
      d.practiced+Math.floor(remainingSeconds/180));
  });
}

// Accrue complete seconds only. Split an interval at local midnight, even on
// daylight-saving days. The ISO stamp orders changes; it is not the day label.
function studyAddSeconds(from,to,at){
  while(from<to){
    const local=new Date(from*1000),day=weeklyDate(local),key=STUDY_TIME_KEY+day;
    const end=Math.min(to,local.setHours(24,0,0,0)/1000);
    const span={at,spans:[[from,end]]};
    const old=entries[key],kind=studyClock.activity;
    if(kind!=='app')span.activities=[[from,end,kind]];
    if(!entries['weekly:plan'])entries['weekly:plan']={start:day,hours:10,manual:false,at};
    if(!old)weeklyCaptureBaseline(day,at);
    entries[key]=old?studyTimeMerge(old,span):span;
    studyClock.unsaved+=end-from;
    from=end;
  }
}
function studyCheckpoint(){
  if(studyClock.unsaved)studyCommitTime();
}
function studyCommitTime(){
  studyClock.unsaved=0;
  // Use the same save preferences and private sync queue as answers. Avoid
  // uploading on each tick or postponing already scheduled answer syncs.
  progressRevision++;
  if(!saveStudyTime())dirty=true;
  if(cloudConfig()){
    syncState.pending=true;
    if(!cloudTimer&&deviceSettings().autoSync)scheduleSync(SYNC_DELAY);
  }
  syncStatus();
}
function studyTimerPaintNow(){
  if(typeof studyTimerPaint==='function')studyTimerPaint(studyTimerState());
}
function studyClockStop(status){
  const c=studyClock;
  if(c.interval!==null)window.clearInterval?.(c.interval);
  c.interval=null;
  c.status=status;
  studyCheckpoint();
}
function studyDetectedKind(){
  const kind=typeof studyCurrentActivity==='function'?studyCurrentActivity():'app';
  return typeof kind==='string'&&Object.hasOwn(STUDY_AUTO_KINDS,kind)?kind:'app';
}
function studyActivityChanged(){
  const c=studyClock;
  if(c.status!=='running'||c.activity===studyDetectedKind())return;
  studyAccrue();
  studyTimerPaintNow();
}
function studyAccrue(){
  const c=studyClock;
  if(c.status!=='running')return;
  const stamp=Date.now();
  // A suspended machine or clock correction is not a study session.
  if(stamp<c.cursor||stamp-c.cursor>15000){
    studyClockStop('idle');
    return;
  }
  const until=Math.min(stamp,c.lastInput+STUDY_IDLE_MS);
  const seconds=Math.floor((until-c.cursor)/1000);
  if(seconds>0){
    const from=Math.floor(c.cursor/1000);
    studyAddSeconds(from,from+seconds,new Date(stamp).toISOString());
    c.cursor+=seconds*1000;
  }
  // Charge completed seconds to the previous context before switching.
  c.activity=studyDetectedKind();
  if(stamp>=c.lastInput+STUDY_IDLE_MS)studyClockStop('idle');
  else if(c.unsaved>=60)studyCheckpoint();
}
function studyHidden(){
  return document.hidden||document.visibilityState==='hidden'||studyClock.blurred;
}
function studyTimerTick(){
  if(studyClock.status!=='running')return;
  if(studyHidden())studyClockStop('hidden');
  else studyAccrue();
  studyTimerPaintNow();
}
function studyStart(){
  const c=studyClock;
  if(studyHidden()){c.status='hidden';return;}
  c.activity=studyDetectedKind();
  c.cursor=c.lastInput=Date.now();
  c.status='running';
  c.interval=window.setInterval?.(studyTimerTick,1000)??null;
}
function studyTimerAction(action){
  if(SPEC.id!=='oph'||!['start','resume','pause'].includes(action))return;
  studyAccrue();
  const pause=action==='pause';
  if(pause){
    studyClock.manual=false;
    studyClockStop('paused');
  }
  else if(studyClock.status!=='running'){
    studyClock.manual=true;
    studyStart();
  }
  // Commit this tab's interval before asking other tabs to pause and save.
  if(deviceSettings().autosave)setDeviceSetting('studyPaused',pause);
  studyTimerPaintNow();
}
function studyScreen(){
  return ['quiz','study','textbook','notebook','learn','originals','cram','advanced','interview',
    'pbl','workflow','workshop','map','tutor','project'].includes(S.tab);
}
function studyTimerNav(){
  if(SPEC.id!=='oph')return;
  const c=studyClock,previous=c.tab;
  c.tab=S.tab;
  // A restored page is not evidence of studying until the first interaction.
  if(previous===null){
    c.restoreHash=window.location?.hash||'';
    const settings=deviceSettings();
    if(settings.autosave&&settings.studyPaused===true)c.status='paused';
    return;
  }
  // appRestoreHash can render a second screen on load, including a restored
  // workspace. Do not start the clock on a passive deep link.
  if(c.restoreHash&&practiceHashReady){
    const restored=c.restoreHash===window.location?.hash;
    c.restoreHash='';
    if(restored)return;
  }
  if(c.status==='paused')return;
  if(previous===S.tab){studyActivityChanged();return;}
  studyAccrue();
  if(studyScreen()){
    if(c.status!=='running')studyStart();
    else c.lastInput=Date.now();
  }else if(!c.manual||!['progress','today'].includes(S.tab)){
    c.manual=false;
    studyClockStop('ready');
  }
}
function studyActivity(event){
  const c=studyClock;
  c.restoreHash='';
  if(c.status==='paused'||studyHidden()||(!c.manual&&!studyScreen()))return;
  if(event.target?.closest?.('[data-action="weekly-timer"]')||event.target?.closest?.('#study-manual')||
    event.target?.closest?.('#study-history')||event.target?.closest?.('#weekly-report')||
    event.target?.closest?.('#weekly-impact'))return;
  studyAccrue();
  if(c.status==='running')c.lastInput=Date.now();
  else{
    studyStart();
    studyTimerPaintNow();
  }
}
function studyAway(){
  if(studyClock.status!=='running')return;
  studyAccrue();
  if(studyClock.status==='running')studyClockStop('hidden');
  studyTimerPaintNow();
}
function studyBack(){
  if(studyHidden())return;
  if(studyClock.status==='hidden')studyStart();
  studyTimerPaintNow();
}
function studyTimerReset(){
  if(typeof studyManualReset==='function')studyManualReset();
  studyClock.unsaved=0;
  studyClock.manual=false;
  studyClockStop('ready');
}
if(SPEC.id==='oph'){
  window.addEventListener('storage',event=>{
    if(![null,STORE.state,STORE.study,STORE.settings,STORE.cloud].includes(event.key)||syncState.detached)return;
    const settings=deviceSettings();
    if(deviceDetached()||event.key===null||(event.key===STORE.state&&event.newValue===null&&settings.autosave)){
      detachDevice();
      studyTimerPaintNow();
      if(typeof studyManualRefresh==='function')studyManualRefresh();
      return;
    }
    if(event.key===STORE.cloud){
      if(event.newValue===null){cancelAutoSync();syncState.verified=false;syncStatus();}
    }else if(event.key===STORE.settings){
      if(!settings.autoSync)cancelAutoSync();
      if(settings.autosave&&settings.studyPaused===true){
        studyAccrue();
        studyClock.manual=false;
        studyClockStop('paused');
      }else if(studyClock.status==='paused'&&settings.studyPaused===false)studyClockStop('ready');
      studyTimerPaintNow();
    }else if(settings.autosave){
      const s=storage();
      if(!s)return;
      if(event.key===STORE.state)studyMergeStored(readJSON(s,STORE.state),false);
      else if(event.newValue){
        // A simultaneous clock write may already have replaced this event's
        // snapshot. Merge both before repairing, only for this generation.
        try{studyMergeStored(JSON.parse(event.newValue),true);}catch{}
        if(studyClock.unsaved)studyMergeStored(readJSON(s,STORE.study),true);
        else if(!saveStudyTime(true)){dirty=true;syncStatus();}
      }
      studyTimerPaintNow();
      if(typeof studyManualRefresh==='function')studyManualRefresh();
    }
  });
  for(const type of ['pointerdown','keydown','wheel','touchmove','click']){
    document.addEventListener(type,studyActivity,{capture:true,passive:true});
  }
  window.addEventListener('blur',()=>{studyClock.blurred=true;studyAway();});
  window.addEventListener('focus',()=>{studyClock.blurred=false;studyBack();});
  window.addEventListener('pagehide',studyAway);
  window.addEventListener('pageshow',studyBack);
  window.addEventListener('beforeunload',studyAway);
  document.addEventListener('visibilitychange',()=>studyHidden()?studyAway():studyBack());
}
