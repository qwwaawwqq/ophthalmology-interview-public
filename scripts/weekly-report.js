// Week selection is local to this disclosure. Never move the study plan or start a timer.
function weeklyReportPanel(num){
  const old=document.getElementById('weekly-report'),open=old?.open&&!deviceDetached();
  const which=open&&old.dataset.base===String(num)?old.dataset.which:weeklyView.week||'';
  const bank=open?old.dataset.bank:'all';
  return `<details id="weekly-report" data-base="${num}" data-which="${esc(which||'')}" data-bank="${esc(bank||'all')}"${open?' open':''}>
    <summary>每週進度報告<span id="report-summary">第 ${num} 週 · 計畫與實學、首答趨勢及弱項</span></summary>
    <div id="report-content"></div>
  </details>`;
}

function weeklyReportFrame(h){
  const options=h.weeks.map(w=>`<option value="${w.week}">第 ${w.week} 週</option>`).join('');
  const banks=WEEKLY_BANKS.map(k=>`<option value="${k}">${WEEKLY_LABELS[k]}</option>`).join('');
  const chart=h.weeks.map(w=>`<button type="button" id="report-w${w.week}" data-report-week="${w.week}"
    data-action="weekly-report-week" data-value="${w.week}" tabindex="-1"><i aria-hidden="true"></i><span>${w.week}</span></button>`).join('');
  return `<div id="report-overview">
    <div class="weekly-line">
      <div class="history-picker">
        <select id="report-week-select" aria-label="報告週次">${options}</select>
        <button id="report-current" type="button" data-action="weekly-report-current">本週</button>
      </div>
      <div id="report-period" aria-live="polite"></div>
    </div>
    <div class="report-pair">
      <section aria-labelledby="report-time-title">
        <div class="weekly-line"><h3 id="report-time-title">計畫與實學</h3><b id="report-goal"></b></div>
        <p id="report-basis" class="weekly-note"></p>
        <table aria-label="各活動時數，時、分、秒">
          <thead><tr><th scope="col">活動</th><th scope="col">週初計畫</th><th scope="col">實學</th><th scope="col">差額</th></tr></thead>
          <tbody id="report-time-body"></tbody>
        </table>
        <p class="weekly-note" id="report-time-note"></p>
      </section>
      <section aria-labelledby="report-trend-title">
        <div class="weekly-line"><h3 id="report-trend-title">首答正確率趨勢</h3>
          <select id="report-bank-select" aria-label="選擇趨勢圖題庫"><option value="all">四庫合計</option>${banks}</select>
        </div>
        <div id="report-readout" aria-live="polite"></div>
        <div id="report-chart" role="group" aria-label="第 1 至 26 週首答正確率，可用上方週次選單查閱">${chart}</div>
        <p class="weekly-note">點選週次查看數值。滿格為 100%，底線為 0%，「—」代表沒有首答，空白為未到週次。</p>
      </section>
    </div>
    <div class="report-pair">
      <section aria-labelledby="report-bank-title">
        <div class="weekly-line"><h3 id="report-bank-title">四庫首答</h3><span id="report-done"></span></div>
        <table aria-label="各庫答對題數、首答題數、正確率、較前一週增減的百分點及錯題">
          <thead><tr><th scope="col">題庫</th><th scope="col">答對 / 首答</th><th scope="col">正確率</th>
            <th scope="col">較前週<small>百分點</small></th><th scope="col">首答錯<small>／仍錯</small></th></tr></thead>
          <tbody id="report-bank-body"></tbody>
        </table>
        <p class="weekly-note">首答只算每題首次送出，排除重做和缺首答的舊紀錄。0% 表示全錯，「—」表示無首答或無法比較。</p>
      </section>
      <section aria-labelledby="report-weak-title">
        <h3 id="report-weak-title">首答錯題與弱項</h3>
        <p id="report-weak"></p>
        <div id="report-topics"></div>
      </section>
    </div>
    <section id="report-next" aria-labelledby="report-next-title">
      <h3 id="report-next-title"></h3>
      <div id="report-next-body"></div>
    </section>
  </div>`;
}

function weeklyReportTime(r){
  const {actual,planned,goalSeconds:goal,totalSeconds:total}=r;
  const sign=n=>n>0?'+':n<0?'−':'';
  const row=(key,label,plan,used)=>{
    const diff=used-plan;
    if(!actual)return `<tr><th scope="row">${label}</th><td>—</td><td>—</td><td>—</td></tr>`;
    const pct=n=>100*n/Math.max(goal,total);
    return `<tr data-report-kind="${key}" data-planned="${plan}" data-actual="${used}" data-delta="${diff}">
      <th scope="row">${label}<i style="--plan:${pct(plan)}%;--used:${pct(used)}%" aria-hidden="true"></i></th>
      <td>${studyClockText(plan)}</td><td>${studyClockText(used)}</td><td>${sign(diff)}${studyClockText(Math.abs(diff))}</td></tr>`;
  };
  const labels={...STUDY_AUTO_KINDS,other:'其他／未分類'};
  return Object.entries(labels).map(([k,label])=>row(k,label,planned?.[k],actual?.[k])).join('')+row('total','合計',goal,total);
}

function weeklyReportChange(now,prev){
  if(!now.first||!prev?.first)return '—';
  const diff=100*(now.correct/now.first-prev.correct/prev.first);
  return (diff>0?'+':diff<0?'−':'')+(diff&&Math.abs(diff)<0.005?'＜0.01':Number(Math.abs(diff).toFixed(2)));
}

function weeklyReportScores(r,bank){
  const get=id=>document.getElementById(id),prev=r.trend[r.week-2];
  const pick=(w,b)=>b==='all'?w:w?.banks[b];
  const score=s=>s.first?`答對 ${s.correct} / ${s.first} 題`:s.status==='future'?'尚未開始':'尚無首答';
  const current=pick(r,bank),change=weeklyReportChange(current,pick(prev,bank));
  const reading=r.status==='future'?'尚未開始':score(current);
  const delta=change==='—'?'無法與前週比較':`較前週 ${change} 個百分點`;
  get('report-readout').innerHTML=`<div class="weekly-line"><b>第 ${r.week} 週 · ${reading}</b><strong>${weeklyAccuracy(current)}</strong></div>${delta}`;
  for(const w of r.trend){
    const btn=get('report-w'+w.week),s=pick(w,bank),future=w.status==='future';
    const label=`第 ${w.week} 週，${w.start} 至 ${w.end}，${future?'尚未開始':score(s)}${s.first?'，'+weeklyAccuracy(s):''}`;
    btn.setAttribute('aria-label',label);
    btn.setAttribute('aria-pressed',String(w.week===r.week));
    btn.title=label;
    btn.style.setProperty('--score',s.first?100*s.correct/s.first+'%':'0%');
    Object.assign(btn.dataset,{first:String(s.first),correct:String(s.correct),status:w.status});
  }
  get('report-done').textContent=r.status==='future'?'尚未開始':`共練 ${r.done} 題，重做不重複計數`;
  get('report-bank-body').innerHTML=[...WEEKLY_BANKS,'all'].map(b=>{
    const s=pick(r,b),{first,correct,done,weak,unknown}=s;
    const missed=first?`${first-correct} / ${weak}`:'—';
    return `<tr data-report-bank="${b}" data-done="${done}" data-first="${first}" data-correct="${correct}" data-weak="${weak}" data-unknown="${unknown}">
      <th scope="row">${WEEKLY_LABELS[b]||'合計'}</th><td>${first?correct+' / '+first:'—'}</td>
      <td>${weeklyAccuracy(s)}</td><td>${weeklyReportChange(s,pick(prev,b))}</td><td>${missed}</td></tr>`;
  }).join('');
}

function weeklyReportWeak(r){
  const text=r.status==='future'?'這週尚未開始。':!r.first?'有首答紀錄後會列出各庫弱項。':
    r.first===r.correct?'這週的首答全部正確。':
    `首答錯 ${r.first-r.correct} 題，已訂正 ${r.first-r.correct-r.weak-r.unknown} 題，仍答錯 ${r.weak} 題${r.unknown?'，狀態不明 '+r.unknown+' 題':''}。`;
  document.getElementById('report-weak').textContent=text;
  const status=s=>`${s.weak} 題仍錯${s.unknown?'、'+s.unknown+' 題不明':''}`;
  const banks=s=>WEEKLY_BANKS.filter(k=>s.banks[k].first>s.banks[k].correct).map(k=>WEEKLY_LABELS[k]);
  const totals=WEEKLY_BANKS.filter(k=>r.banks[k].first>r.banks[k].correct)
    .map(k=>WEEKLY_LABELS[k]+' '+status(r.banks[k])).join(' · ');
  const list=r.topics.map(t=>`<li><span>${esc(t.topic)}<small>${banks(t).join('、')}</small></span>
    <span>首答錯 ${t.first-t.correct} / ${t.first} 題<small>${status(t)}</small></span></li>`).join('');
  document.getElementById('report-topics').innerHTML=(totals?`<p class="weekly-note">${totals}</p>`:'')+
    (r.blind?'<p>指定再測尚未完成，暫時隱藏主題與題號。</p>':
      list?`<ul>${list}</ul><p class="weekly-note">按首答錯題數排序。訂正狀態以截至今日的最近作答為準。</p>`:'');
}

// The forecast and this week's daily sessions use the same adjustment.
// Never infer changes from a recorded total for an earlier week.
function weeklyAdjustmentText(a,blind,shownTopic){
  if(!a)return '這週沒有足夠的變化或紀錄，沿用原本的適性安排。';
  const trend={up:'首答率上升。',down:'首答率下降。',
    stable:'兩週首答率相近。',sparse:'兩週首答樣本不足，不依整體趨勢調整。'};
  const priority=!blind&&a.bank?`優先練習 ${WEEKLY_LABELS[a.bank]}${a.topic&&a.topic!==shownTopic?'「'+esc(a.topic)+'」':''}。`:'';
  const pace=!blind&&a.limited?'實學達目標的 10% 但未滿 75%，每日額外補課上限改為每 20 分鐘 1 題。':'';
  return trend[a.trend]+priority+pace;
}

function weeklyNextTable(n){
  const changes=n.source==='forecast';
  const rows=DAILY_FOCUS_KEYS.map(k=>{
    const after=n.planned[k],label=STUDY_AUTO_KINDS[k];
    const title=`<th scope="row">${label}</th>`;
    if(!changes)return `<tr data-next-kind="${k}" data-planned="${after}">${title}<td>${studyClockText(after)}</td></tr>`;
    const before=n.base[k],delta=n.delta[k];
    const sign=delta>0?'+':delta<0?'−':'';
    return `<tr data-next-kind="${k}" data-base="${before}" data-planned="${after}" data-delta="${delta}">
      ${title}<td>${studyClockText(before)}</td><td><strong>${studyClockText(after)}</strong></td>
      <td>${sign}${studyClockText(Math.abs(delta))}</td></tr>`;
  }).join('');
  const heading=changes?'<th scope="col">原安排</th><th scope="col">調整後</th><th scope="col">增減</th>':
    `<th scope="col">${n.source==='saved'?'週初記錄':'週初估算'}</th>`;
  return `<table aria-label="第 ${n.week} 週活動配時，時、分、秒"><thead><tr><th scope="col">活動</th>${heading}</tr></thead>
    <tbody>${rows}</tbody></table>`;
}

function weeklyNextShift(n,r){
  const order=DAILY_FOCUS_KEYS.slice().sort((a,b)=>n.delta[b]-n.delta[a]);
  const more=order[0],less=order[order.length-1];
  if(!n.delta[more])return '各活動配時不變。';
  const classified=r.totalSeconds-r.actual.other;
  const share=n.adjustment?.timeSource==='saved'?r.planned[less]/r.goalSeconds:DAILY_FOCUS_WEIGHTS.start[less]/100;
  const from=STUDY_AUTO_KINDS[less],to=STUDY_AUTO_KINDS[more];
  const reason=n.adjustment?.byTime&&r.actual[less]>classified*share?`本週 ${from} 實學占比偏高。`:'';
  return `${reason}下週增加最多的是${to}（+${studyClockText(n.delta[more])}），減少最多的是${from}（−${studyClockText(-n.delta[less])}）。`;
}

function weeklyNextPractice(n,r,blind){
  const a=n.adjustment,p=n.practice;
  const items=[`新練 ${p.fresh} 題`,`複習 ${p.review} 題`];
  if(p.mock)items.push(`指定再測 ${p.mock} 題`);
  if(p.makeup)items.push(`補測 ${p.makeup} 題`);
  const count=`<p id="report-next-practice" data-fresh="${p.fresh}" data-review="${p.review}" data-mock="${p.mock}"
    data-makeup="${p.makeup}" data-deferred="${p.deferred}">${items.map(item=>'<span>'+item+'</span>').join('、')}。${p.deferred?'<span>另有 '+p.deferred+' 題順延。</span>':''}</p>`;
  const time=a?.byTime?`按實學占比補強較少練的活動，與${a.timeSource==='saved'?'本週週初分配':'預設比重（無本週週初記錄）'}比較。`:
    '已分類實學未達週目標的 10%，不依活動占比調整。';
  const banks=blind?'':WEEKLY_BANKS.map(k=>{
    const b=r.banks[k],direction=weeklyDirection(b,r.trend[r.week-2]?.banks[k],5);
    const note=direction==='up'?'上升':direction==='down'?'下降':direction==='stable'?'持平':'樣本不足';
    return `<li data-next-bank="${k}"><span>${WEEKLY_LABELS[k]}</span><span>${b.first?b.correct+' / '+b.first+' · '+note:'無首答'}</span><span>${b.first?'仍錯 '+b.weak+' 題':'—'}</span></li>`;
  }).join('');
  return `<h4>預計排入題組</h4>${count}
    <p class="weekly-note">錯題複習時間也可用來讀解析、回想錯因，不只用於重做題目。</p>
    <p>${weeklyAdjustmentText(a,blind)}</p>
    ${blind?'<p>保留指定再測，完成前隱藏練習重點。</p>':
      `<ul aria-label="四庫本週答對與首答題數、較前週趨勢與待訂正題數">${banks}</ul>
       <p class="weekly-note">趨勢比較連續兩週的首答率。每週合計至少 10 題，單庫至少 5 題，差 10 個百分點才採計升降。</p>`}
    <p class="weekly-note">${time}</p>`;
}

// Every number in this section comes from the same decision as the schedule.
// The ordinary report deltas above use a different (pre-report) comparison.
function weeklyRefinementActions(info,blind){
  return (info?.actions||[]).filter(a=>!blind||a.kind!=='bank');
}

function weeklyRefinementBrief(info,blind,priority){
  const actions=weeklyRefinementActions(info,blind).filter(a=>!a.bank||priority===undefined||priority===a.bank);
  if(!actions.length)return '';
  const weeks=[...new Set(actions.flatMap(a=>a.weeks))].sort((a,b)=>a-b);
  const areas=actions.map(a=>{
    if(a.bank)return (a.effect==='reinforce'?'提高 ':'調低 ')+WEEKLY_LABELS[a.bank]+' 額外優先度';
    const more=(a.direction==='more')===(a.effect==='reinforce');
    return (more?'增加':'減少')+' '+STUDY_AUTO_KINDS[a.kind]+' 時間';
  });
  return `<small class="refine-brief">另依第 ${weeks.join('、')} 週成效，${areas.join('、')}。</small>`;
}

function weeklyRefinementView(n,blind){
  const info=n.refinement;
  if(!info)return '';
  const actions=weeklyRefinementActions(info,blind);
  const attrs=`id="report-refine" data-through="${info.through}" data-reason="${info.reason}"`;
  if(!actions.length){
    if(n.source!=='forecast'||info.reason==='applied')return '';
    const reasons={
      early:'尚無兩週同方向的調整紀錄',
      insufficient:'同方向的調整週次、作答樣本或可調時間不足',
      mixed:'以往調整後的表現未呈現一致方向',
      'no-signal':'這次沒有適合微調的項目',
      unrecorded:'缺少當時的調整紀錄'
    };
    return `<p ${attrs} class="weekly-note">${reasons[info.reason]}，保留一般週報安排。</p>`;
  }
  const evidence=actions.map(a=>{
    const bank=a.kind==='bank',name=bank?WEEKLY_LABELS[a.bank]:STUDY_AUTO_KINDS[a.kind];
    const good=a.effect==='reinforce';
    const more=a.direction==='more';
    const decision=bank?(good?'提高練習優先度':'調低額外優先度，增加閱讀比重'):
      good?(more?'再增加時間':'再減少時間'):(more?'減少原先增列的時間':'補回部分減少的時間');
    const positive=good?a.positive:a.negative;
    const result=bank?(good?'首答率上升且訂正至少三分之二':'首答率下降且訂正至多三分之一'):(good?'首答率上升':'首答率下降');
    const counts=v=>v.correct+' / '+v.first;
    return `<div class="refine-row" data-refine-action="${a.kind}" data-bank="${a.bank}" data-effect="${a.effect}"
      data-direction="${a.direction}" data-weeks="${a.weeks.join(',')}" data-positive="${a.positive}" data-negative="${a.negative}" data-neutral="${a.neutral}"
      data-corrected="${a.corrected}" data-retested="${a.retested}" data-first="${a.after.first}" data-correct="${a.after.correct}"
      data-before-first="${a.before.first}" data-before-correct="${a.before.correct}">
      <div><strong>${name}</strong>　${decision}</div>
      <div><span>第 ${a.weeks.join('、')} 週</span>　<span>${positive} / ${a.weeks.length} 週${result}</span>
        <small><span>${bank?'單庫':'四庫'}首答　${counts(a.before)} → ${counts(a.after)}</span>${bank?'　<span>訂正 / 可確認重答　'+a.corrected+' / '+a.retested+'</span>':''}</small></div></div>`;
  }).join('');
  const changes=DAILY_FOCUS_KEYS.map(k=>{
    const d=info.delta[k];
    return d?`<span data-refine-kind="${k}" data-seconds="${d}">${STUDY_AUTO_KINDS[k]} ${d>0?'+':'−'}${studyClockText(Math.abs(d))}</span>`:'';
  }).filter(Boolean);
  const shift=changes.length?changes.join('　'):'各活動總時數不變';
  return `<section ${attrs} aria-labelledby="refine-title">
    <h4 id="refine-title">依過去成效微調</h4>
    <div class="refine-shift">${shift}</div>
    <p class="weekly-note">以上增減是和只看單週報告的安排相比，已算入表內，週目標不變。</p>
    ${evidence}
    <p class="weekly-note">只看已結束且有調整紀錄的週。逐週和前週配對後合計答對／首答，連續比較會用到同一週。題目難度不同，不能據此判定因果。</p>
  </section>`;
}


function weeklyNextPaint(r,h){
  const box=document.getElementById('report-next'),title=document.getElementById('report-next-title');
  const body=document.getElementById('report-next-body');
  const n=weeklyNextPlan(r,h),a=n?.adjustment,blind=Boolean(n&&(n.week>=25||a?.blind));
  const source=n?.source||(r.week===26?'final':'future');
  const data={from:r.week,source,week:n?.week||'',start:n?.start||'',end:n?.end||'',goal:n?r.goalSeconds:'',
    bank:!blind&&a?.bank||'',weak:!blind&&a?a.weak:'',trend:a?.trend||'',limited:!blind&&!!a?.limited,byTime:!!a?.byTime,blind};
  for(const [k,v] of Object.entries(data))box.dataset[k]=String(v);
  if(!n){
    title.textContent=source==='final'?'第 26 週是本期最後一週':'下週安排';
    body.textContent=source==='final'?'課表到這週結束，不再產生下週安排。':'所選週次尚未開始，開始後才會預估下週安排。';
    return;
  }
  const forecast=source==='forecast';
  title.innerHTML=`<span>第 ${n.week} 週${forecast?'暫定安排':source==='saved'?'週初記錄':'週初估算'}</span> <span>${esc(WEEKLY_PLAN[n.week-1].topic)}</span>`;
  const dates=`<div class="weekly-line"><span>${n.start} 至 ${n.end}</span><b>合計 ${studyDuration(r.goalSeconds)}</b></div>`;
  const note=forecast?'原安排為套用本週報前的下週課表。增減以原安排為準，下週自動套用調整。':
    source==='saved'?'顯示當週保存的配時，不推測當時的題組順序。':
    '無當時的週初記錄，依可確認的週前首答估算，未採用上週實學或推測練習順序。';
  const details=forecast?weeklyNextPractice(n,r,blind):'';
  const extra=forecast?'計時中每分鐘更新。下週依實際進度重排，每題至少留 3 分鐘。':'';
  body.innerHTML=`<div class="report-pair"><div>${dates}<p class="weekly-note">${note}</p>${weeklyNextTable(n)}
    ${forecast?`<p>${weeklyNextShift(n,r)}</p>`:''}</div>
    <div>${details}<p class="weekly-note">${extra}</p></div></div>
    ${weeklyRefinementView(n,blind)}`;
}

function dailyAdjustmentMarkup(daily){
  if(daily.post||daily.week<=1)return '';
  const a=daily.adjustment,blind=daily.week>=25||a?.blind;
  const from=daily.week-1,bank=blind?'':a?.bank||'';
  return `<div id="daily-adjustment" data-from="${from}" data-bank="${bank}" data-trend="${a?.trend||''}">
    <span><b>依第 ${from} 週報告</b>　${weeklyAdjustmentText(a,blind,daily.focus.topic)}${a?.byTime?'已依實學占比調整配時。':''}
      ${weeklyRefinementBrief(a?.refinement,blind,bank)}</span>
    <button id="daily-origin" type="button" data-action="weekly-report-origin" data-value="${from}">查看上週報告</button></div>`;
}

function weeklyReportOrigin(value){
  const panel=document.getElementById('weekly-report');
  if(!panel||deviceDetached())return;
  panel.open=true;
  weeklyReportPaint('week',value);
  const control=document.getElementById('report-week-select');
  control.focus({preventScroll:true});
  control.scrollIntoView({block:'center'});
}

function weeklyReportReset(){
  const content=document.getElementById('report-content');
  if(content){content.innerHTML='';delete content.report;}
}

function weeklyReportPaint(action='',value=''){
  const get=id=>document.getElementById(id),panel=get('weekly-report');
  if(!panel?.open||S.tab!=='progress'||SPEC.id!=='oph')return;
  if(deviceDetached()){weeklyReportReset();return;}
  const h=studyHistory(),view=panel.dataset,content=get('report-content');
  if(action==='current')view.which='';
  if(action==='week'&&h.weeks[Number(value)-1])view.which=String(Number(value));
  if(action==='bank')view.bank=value;
  const bank=WEEKLY_BANKS.includes(view.bank)?view.bank:'all';
  const w=h.weeks[Number(view.which)-1]||h.weeks[Math.max(1,Math.min(h.current,26))-1];
  // A tick only changes actual time. Mount the controls once and keep focus
  // and native mobile selects intact, including when a bar is selected.
  const cache=content.report;
  // A first tick or another tab can install an earlier baseline mid-view.
  const saved=JSON.stringify(weeklyRecordedPlan(h,w.week));
  if(!cache)content.innerHTML=weeklyReportFrame(h);
  const refresh=!!action||!cache||cache.today!==h.today||cache.start!==w.start||cache.goalSeconds!==h.goalSeconds||cache.saved!==saved;
  // Keep the forecast independent of the bank filter. A clock tick moves the
  // forecast at minute boundaries, and a pause or imported update settles it.
  const running=w.week===h.current&&studyClock.status==='running';
  const used=running?[Math.floor(w.totalSeconds/60),!!w.totalSeconds]:w.byActivity;
  const following=w.week<h.current&&w.week<26?weeklyRecordedPlan(h,w.week+1):null;
  const nextKey=JSON.stringify([h.today,h.start,h.goalSeconds,w.week,saved,used,following]);
  // A peer may supply an older baseline while this report is open.
  const baselines=WEEKLY_PLAN.map((_,i)=>entries[weeklyBaselineKey(h,i+1)]);
  const forecast=!cache||cache.nextKey!==nextKey||action==='storage'||
    baselines.some((entry,i)=>entry!==cache.baselines[i]);
  const r=refresh||forecast?weeklyProgressReport(w.week,h):null;
  if(refresh){
    content.report={saved,today:h.today,start:w.start,goalSeconds:h.goalSeconds,planned:r.planned};
    const {week,status,source,first,correct,done,weak,unknown,blind,start,end}=r;
    const stage=status==='past'?'已結束':status==='current'?'本週進行中':'尚未開始';
    get('report-week-select').value=String(week);
    get('report-bank-select').value=bank;
    get('report-current').textContent=h.current===0?'第一週':h.current===27?'最後一週':'本週';
    get('report-summary').textContent=`第 ${week} 週 · ${stage}`;
    const period=`第 ${week} 週 · ${esc(WEEKLY_PLAN[week-1].topic)}`;
    get('report-period').innerHTML=`<b>${period}</b><small>${start} 至 ${end} · ${stage} · 截至&nbsp;${h.today}</small>`;
    const data={week,status,source,first,correct,done,weak,unknown,blind,start,end,goal:r.goalSeconds};
    for(const [key,val] of Object.entries(data))get('report-overview').dataset[key]=String(val);
    get('report-basis').textContent=source==='saved'?'週初記錄 · 依開始日與每週目標相符的原始分配。':
      source==='estimate'?'週初估算 · 依目前設定與週前紀錄重算，無原始記錄。':'尚未開始，暫無週初分配與實學紀錄。';
    weeklyReportScores(r,bank);
    weeklyReportWeak(r);
  }
  if(forecast)weeklyNextPaint(r,h);
  content.report.nextKey=nextKey;
  content.report.baselines=baselines;
  const planned=content.report.planned,actual=planned?dailyFocusSpent(w.byActivity):null;
  const rows=weeklyReportTime({actual,planned,totalSeconds:w.totalSeconds,goalSeconds:h.goalSeconds});
  if(content.report.rows!==rows){
    content.report.rows=rows;
    get('report-time-body').innerHTML=rows;
  }
  get('report-overview').dataset.total=String(w.totalSeconds);
  const goal=`每週 ${studyDuration(h.goalSeconds)}`;
  const done=planned?` · 達成 ${Math.floor(100*w.totalSeconds/h.goalSeconds)}%`:'';
  if(get('report-goal').textContent!==goal+done)get('report-goal').textContent=goal+done;
  const note=(planned&&!w.totalSeconds?'尚無計時或補登。':'')+'實學含計時及補登，差額為實學減週初計畫。深色條為實學，刻度為計畫。'+
    (w.capped?'單日逾 24 小時，補登只計入剩餘時數。':'');
  if(get('report-time-note').textContent!==note)get('report-time-note').textContent=note;
}

if(SPEC.id==='oph')window.addEventListener('storage',e=>{
  if(e.key===STORE.state&&e.newValue)weeklyReportPaint('storage');
});
document.addEventListener('toggle',e=>{
  if(e.target?.id!=='weekly-report'||e.target!==document.getElementById('weekly-report'))return;
  if(e.target.open)weeklyReportPaint();
  else weeklyReportReset();
},true);
