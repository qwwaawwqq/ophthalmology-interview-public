// A read-only view. Browsing the time ledger must not change weeklyView,
// start a session, or replace controls in the manual editor.
function studyHistoryPanel(){
  const old=document.getElementById('study-history');
  const open=old?.open&&!deviceDetached();
  const which=open?old.dataset.which:'',date=open?old.dataset.date:'';
  return `<details id="study-history"${open?' open':''} data-which="${esc(which)}" data-date="${esc(date)}">
    <summary>學習歷程<span>每日活動與 26 週時數</span></summary>
    <div id="history-content"></div>
  </details>`;
}
function studyHistoryFrame(h){
  const weeks=h.weeks.map(w=>`<button type="button" id="history-w${w.week}" data-history-week="${w.week}" data-action="weekly-history-week" data-value="${w.week}" tabindex="-1">
    <i aria-hidden="true"></i><span>${w.week}</span></button>`).join('');
  const options=h.weeks.map(w=>`<option value="${w.week}">第 ${w.week} 週</option>`).join('');
  const days=h.weeks[0].days.map((_,i)=>`<button type="button" id="history-d${i}" data-action="weekly-history-day"></button>`).join('');
  return `<section id="history-overview" aria-label="26 週時數">
    <div class="weekly-line"><h3>每週時數</h3><p id="history-dates"></p></div>
    <div class="weekly-line" id="history-totals"></div>
    <div class="history-target"><span id="history-credit"></span>
      <progress id="history-goal-total" aria-label="26 週計入目標秒數"></progress></div>
    <div id="history-chart" role="group" aria-label="各週學習時數，可用下方選單切換週次">${weeks}</div>
    <div class="weekly-line history-key"><span id="history-goal"></span><span>✓ 達標　空心柱為未到週次</span></div>
    <p id="history-message" class="weekly-note"></p>
  </section>
  <section id="history-week" aria-label="所選週次">
    <div class="weekly-line">
      <div class="history-picker"><select aria-label="檢視週次" id="history-week-select">${options}</select>
        <button id="history-current" type="button" data-action="weekly-history-current">本週</button></div>
      <h3 id="history-topic"></h3>
    </div>
    <div id="history-period" class="weekly-line"></div>
    <div class="history-detail">
      <div><h4>選擇日期查看活動</h4><div id="history-days" role="group" aria-label="每日時數">${days}</div></div>
      <div><h4 id="history-activity-title"></h4>
        <table id="history-breakdown" aria-labelledby="history-activity-title">
          <thead><tr><th scope="col">活動</th><th scope="col" id="history-date"></th><th scope="col">所選週</th><th scope="col">全期</th></tr></thead>
          <tbody id="history-rows"></tbody>
        </table>
      </div>
    </div>
    <p class="weekly-note">App 依學習活動自動分類。舊紀錄與未指定活動的計時列為「未分類」。每週依目前目標計算，超額不抵其他週。</p>
    <p id="history-capped" class="weekly-note"></p>
  </section>`;
}
function studyHistoryReset(){
  const panel=document.getElementById('study-history');
  if(!panel?.dataset)return;
  panel.dataset.which=panel.dataset.date='';
  const content=document.getElementById('history-content');
  if(content){content.innerHTML='';delete content.dataset.ready;}
}
// Keep the same select and 33 buttons through timer ticks, even with a
// keyboard or a native mobile picker open. Mount only on disclosure.
function studyHistoryPaint(action='',value=''){
  const get=id=>document.getElementById(id),panel=get('study-history');
  if(!panel?.open||S.tab!=='progress'||SPEC.id!=='oph')return;
  if(deviceDetached()){studyHistoryReset();return;}
  const h=studyHistory(),current=Math.max(1,Math.min(26,h.current));
  const view=panel.dataset,content=get('history-content');
  if(!content.dataset.ready){
    content.innerHTML=studyHistoryFrame(h);
    content.dataset.ready='true';
  }
  if(action==='current'||(action==='week'&&h.weeks[Number(value)-1])){
    view.which=action==='current'?'':String(Number(value));
    view.date='';
  }
  const w=h.weeks[Number(view.which)-1]||h.weeks[current-1];
  if(action==='day'&&w.days.some(d=>d.date===value))view.date=value;
  const day=w.days.find(d=>d.date===view.date)||w.days.find(d=>d.date===h.today)||w.days.find(d=>d.totalSeconds)||w.days[0];
  const attrs=(el,values)=>{
    for(const [key,v] of Object.entries(values))if(el.dataset[key]!==String(v))el.dataset[key]=String(v);
  };
  const text=(id,v)=>{if(get(id).textContent!==v)get(id).textContent=v;};
  const html=(id,v)=>{if(get(id).innerHTML!==v)get(id).innerHTML=v;};
  const goal=h.goalSeconds,limit=Math.max(goal,...h.weeks.map(row=>row.totalSeconds));
  const dateLabel=date=>date.slice(5).replace('-','/');
  attrs(get('history-overview'),{total:h.totalSeconds,goal,met:h.metWeeks,current:h.current,start:h.start,end:h.end,
    credited:h.creditedSeconds,outside:h.outsideSeconds});
  text('history-dates',h.start+' 至 '+h.end);
  html('history-totals',`<span>實學 <b>${studyClockText(h.totalSeconds)}</b>　共 ${h.activeDays} 天</span><span>達標 <b>${h.metWeeks}</b> / 26 週</span>`);
  text('history-credit','計入目標 '+studyClockText(h.creditedSeconds)+' / '+studyDuration(h.planGoalSeconds));
  get('history-goal-total').max=h.planGoalSeconds;
  get('history-goal-total').value=h.creditedSeconds;
  text('history-goal','每週目標 '+studyDuration(goal));
  const notes=[];
  if(!h.current)notes.push('計畫尚未開始。');
  else if(h.current>26)notes.push('26 週已結束，後續補課另計。');
  else if(!h.totalSeconds)notes.push('尚無學習紀錄。開始計時或補登後，就能看到每天的學習時間。');
  if(h.outsideSeconds)notes.push('計畫外另有 '+studyDuration(h.outsideSeconds)+'，不計入全期。');
  text('history-message',notes.join(''));
  get('history-chart').style.setProperty('--goal',goal*100/limit+'%');
  get('history-chart').style.setProperty('--goal-ratio',goal/limit);
  for(const row of h.weeks){
    const b=get('history-w'+row.week),future=row.start>h.today;
    const label=future?'尚未開始':!row.totalSeconds?'無紀錄':studyDuration(row.totalSeconds)+(row.met?'，已達標':'');
    attrs(b,{total:row.totalSeconds,met:row.met,start:row.start,end:row.end,future});
    b.setAttribute('aria-pressed',String(row===w));
    b.setAttribute('aria-label',`第 ${row.week} 週，${row.start} 至 ${row.end}，${label}`);
    b.title=b.getAttribute('aria-label');
    b.style.setProperty('--actual',100*row.totalSeconds/limit+'%');
  }
  if(get('history-week-select').value!==String(w.week))get('history-week-select').value=String(w.week);
  text('history-current',!h.current?'首週':h.current>26?'末週':'本週');
  text('history-topic',WEEKLY_PLAN[w.week-1].topic);
  const left=Math.max(0,goal-w.totalSeconds),over=Math.max(0,w.totalSeconds-goal);
  attrs(get('history-week'),{week:w.week,total:w.totalSeconds,left,over,start:w.start,end:w.end,date:day.date});
  const balance=w.start>h.today?'尚未開始':over?'超過目標 '+studyDuration(over):
    w.met?'已達標':(w.end<h.today?'未達標，差 ':'還差 ')+studyDuration(left);
  html('history-period',`<span>${w.start} 至 ${w.end}</span><span>實學 <b>${studyClockText(w.totalSeconds)}</b>　${balance}</span>`);
  const maxDay=Math.max(1,...w.days.map(row=>row.totalSeconds));
  const kinds=Object.keys(STUDY_HISTORY_KINDS);
  for(const [i,d] of w.days.entries()){
    const id='history-d'+i,b=get(id),future=d.date>h.today;
    const label=d.date===h.today?'今天':'週'+'日一二三四五六'[new Date(d.date).getUTCDay()];
    const total=future?'未到':d.totalSeconds?studyClockText(d.totalSeconds):'無紀錄';
    const segments=kinds.filter(k=>d.byActivity[k]).map(k=>`<i class="history-${k}" style="width:${100*d.byActivity[k]/maxDay}%"></i>`).join('');
    attrs(b,{historyDay:d.date,value:d.date,total:d.totalSeconds,future});
    b.setAttribute('aria-pressed',String(d===day));
    b.setAttribute('aria-label',d.date+' '+label+' '+total);
    html(id,`<span>${dateLabel(d.date)} ${label}</span><span class="history-track" aria-hidden="true">${segments}</span><span>${total}</span>`);
  }
  text('history-activity-title',day.date+' 活動明細（時分秒）');
  text('history-date',dateLabel(day.date));
  const row=(attr,label,seconds)=>
    `<tr ${attr} data-day="${seconds(day)}" data-week="${seconds(w)}" data-plan="${seconds(h)}"><th scope="row">${label}</th>`+
    [day,w,h].map(o=>`<td>${studyClockText(seconds(o))}</td>`).join('')+'</tr>';
  const group=(manual,label)=>{
    const keys=kinds.filter(k=>Object.hasOwn(STUDY_MANUAL_KINDS,k)===manual);
    return row('class="history-category"',label,o=>keys.reduce((n,k)=>n+o.byActivity[k],0))+
      keys.map(k=>row(`data-activity="${k}"`,
        `<i class="history-${k}" aria-hidden="true"></i>`+(k==='app'?'未分類':STUDY_HISTORY_KINDS[k]),
        o=>o.byActivity[k])).join('');
  };
  html('history-rows',group(false,'App 計時')+group(true,'手動補登')+row('data-history-total','合計',o=>o.totalSeconds));
  text('history-capped',h.capped?'部分日期合計超過 24 小時，保留 App 計時，補登按比例計入當天剩餘時間。':'');
}
document.addEventListener('toggle',e=>{
  if(e.target?.id!=='study-history')return;
  if(e.target.open)studyHistoryPaint();
  else studyHistoryReset();
},true);
