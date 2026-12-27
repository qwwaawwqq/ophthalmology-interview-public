// UTC seconds in half-open intervals, grouped under the learner's local date.
// Taking the union makes concurrent tabs and repeated imports idempotent.
const STUDY_TIME_KEY='weekly:time:';
const STUDY_IDLE_MS=300000;
const studyClock={status:'ready',tab:null,manual:false,cursor:0,lastInput:0,unsaved:0,interval:null,blurred:false};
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
  return studyTimeTotal(merged)<=25*3600?{spans:merged,at:v.at}:null;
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
  if(spans.length===a.spans.length&&spans.every(([x,y],i)=>a.spans[i][0]===x&&a.spans[i][1]===y))return a;
  return {spans,at:a.at>b.at?a.at:b.at};
}
function studySeconds(day){
  const spans=entries[STUDY_TIME_KEY+day]?.spans;
  if(!spans)return 0;
  // Two devices may label one UTC interval with different local dates.
  // Count each second on the earliest recorded date, including across weeks.
  // At the allowed UTC offsets, only the two prior days can overlap.
  const previous=[];
  for(const offset of [-2,-1]){
    const earlier=entries[STUDY_TIME_KEY+weeklyShift(day,offset)]?.spans;
    if(earlier&&earlier[earlier.length-1][1]>spans[0][0])previous.push(...earlier);
  }
  if(!previous.length)return studyTimeTotal(spans);
  return studyTimeTotal(studyTimeUnion(previous.concat(spans)))-studyTimeTotal(studyTimeUnion(previous));
}

// Allocate integer seconds using cumulative rounding, so the last session
// always closes the exact balance. Today's target is fixed by prior days.
function studyBudget(start,hours,date){
  const days=Array.from({length:7},(_,i)=>{
    const day=weeklyShift(start,i),weekday=new Date(day).getUTCDay();
    const minutes=DAILY_BLOCKS[weekday].reduce((sum,[,n])=>sum+n*hours,0);
    const studied=day<=date?studySeconds(day):0;
    return {date:day,minutes,studied,targetSeconds:minutes*60,remainingSeconds:0};
  });
  const today=days.find(d=>d.date===date);
  const goalSeconds=hours*3600,weekSeconds=days.reduce((n,d)=>n+d.studied,0);
  const leftSeconds=Math.max(0,goalSeconds-weekSeconds);
  const adjusted=!!today&&(weekSeconds>0||Object.keys(entries).some(k=>k.startsWith(STUDY_TIME_KEY)&&k.slice(STUDY_TIME_KEY.length)<date));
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
  return {status:studyClock.status,date,start,end:days[6].date,days,adjusted,goalSeconds,weekSeconds,leftSeconds,
    todaySeconds:today?.studied??studySeconds(date),dayTargetSeconds:today?.targetSeconds??0,dayLeftSeconds:today?.remainingSeconds??0};
}
function studyTimerState(){
  const date=weeklyDate(),plan=weeklyPlan();
  const week=Math.max(0,Math.floor((Date.parse(date)-Date.parse(plan.start))/604800000));
  return studyBudget(weeklyShift(plan.start,week*7),plan.hours,date);
}
function studyApplyBudget(days,time){
  days.forEach((d,i)=>{
    const {studied,targetSeconds,remainingSeconds}=time.days[i];
    Object.assign(d,{studied,targetSeconds,remainingSeconds});
    if(!time.adjusted||d.date<time.date)return;
    // Do not charge a completed question both its actual time and a second
    // three-minute estimate. The estimate only bounds still-unanswered items.
    d.capacity=Math.min(d.base+Math.floor(targetSeconds/600),Math.floor(targetSeconds/180),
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
    const old=entries[key];
    entries[key]=old?studyTimeMerge(old,span):span;
    if(!entries['weekly:plan'])entries['weekly:plan']={start:day,hours:10,manual:false,at};
    studyClock.unsaved+=end-from;
    from=end;
  }
}
function studyCheckpoint(){
  if(!studyClock.unsaved)return;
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
  if(previous===S.tab||c.status==='paused')return;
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
  if(event.target?.closest?.('[data-action="weekly-timer"]'))return;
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
