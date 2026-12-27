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
  if(refresh){
    const r=weeklyProgressReport(w.week,h);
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

document.addEventListener('toggle',e=>{
  if(e.target?.id!=='weekly-report'||e.target!==document.getElementById('weekly-report'))return;
  if(e.target.open)weeklyReportPaint();
  else weeklyReportReset();
},true);
