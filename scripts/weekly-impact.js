// Read-only, independent of the practice and report pickers. Build the
// 26-week view only while open. A timer tick never changes an answer.
function weeklyImpactPanel(num){
  const old=document.getElementById('weekly-impact'),open=old?.open&&!deviceDetached();
  const which=open&&old.dataset.base===String(num)?old.dataset.which:weeklyView.week;
  return `<details id="weekly-impact" data-base="${num}" data-which="${esc(which||'')}"
    data-bank="${esc(open?old.dataset.bank||'all':'all')}"${open?' open':''}>
    <summary>調整後的學習成效<span>26 週首答與弱項追蹤</span></summary>
    <div id="impact-content"></div>
  </details>`;
}

function impactFrame(weeks){
  const options=weeks.map(w=>`<option value="${w.week}">第 ${w.week} 週</option>`).join('');
  const banks=WEEKLY_BANKS.map(k=>`<option value="${k}">${WEEKLY_LABELS[k]}</option>`).join('');
  const picks=weeks.map(w=>`<button type="button" id="impact-w${w.week}" data-impact-week="${w.week}"
    data-action="weekly-impact-week" data-value="${w.week}" tabindex="-1">
    <i aria-hidden="true"></i><span>${w.week}</span></button>`).join('');
  return `<div id="impact-overview">
    <div class="weekly-line">
      <select id="impact-bank-select" aria-label="追蹤題庫"><option value="all">四庫合計</option>${banks}</select>
      <div class="history-picker">
        <select id="impact-week-select" aria-label="成效週次">${options}</select>
        <button id="impact-current" type="button" data-action="weekly-impact-current">本週</button>
      </div>
    </div>
    <div id="impact-summary"></div>
    <div class="weekly-line impact-legend"><div><b>首答率</b><b>上週弱題訂正率</b></div>
      <span>點選週次查看詳情</span></div>
    <div id="impact-chart" role="group" aria-label="各週首答率及弱題訂正率，也可用週次選單切換">${picks}</div>
    <p class="weekly-note">有底線為 0%，「—」為無分母，空格為未到週次。底色標示有調整記錄的週。</p>
    <div id="impact-detail" aria-live="polite"></div>
    <div class="impact-evidence">
      <section aria-labelledby="impact-score-title"><h3 id="impact-score-title">首答正確率</h3>
        <div id="impact-score"></div>
      </section>
      <section aria-labelledby="impact-target-title"><h3 id="impact-target-title">上週弱題追蹤</h3>
        <div id="impact-weak"></div>
      </section>
    </div>
    <div id="impact-topics"></div>
    <p id="impact-note" class="weekly-note"></p>
  </div>`;
}

const IMPACT_STATES={initial:'起始週',future:'尚未開始',unrecorded:'無調整記錄',unchanged:'沿用原安排',applied:'已套用調整'};
const IMPACT_DIRECTIONS={up:'首答率上升',flat:'首答率變化小',down:'首答率下降',insufficient:'樣本不足'};
function impactMetric(w,bank){return bank==='all'?w.all:w.banks[bank];}
function impactRate(n,total){return weeklyAccuracy({correct:n,first:total});}
function impactCount(s){return s.first?`${s.correct} / ${s.first}`:'—';}
function impactDiff(n){
  if(n==null)return '—';
  return (n>0?'+':n<0?'−':'')+(n&&Math.abs(n)<.005?'＜0.01':Number(Math.abs(n).toFixed(2)));
}
function impactAttrs(el,data){
  for(const [key,value] of Object.entries(data))el.dataset[key]=String(value??'');
}
function impactCounts(m){
  return {beforeFirst:m.before.first,beforeCorrect:m.before.correct,first:m.after.first,correct:m.after.correct,
    delta:m.delta,direction:m.direction,...impactWeakCounts(m.weak)};
}
function impactWeakCounts(w){
  return {targeted:w?.targeted,retested:w?.retested,corrected:w?.corrected,stillWrong:w?.stillWrong,
    untested:w?.untested,unknown:w?.unknown};
}

function impactSummary(s,name){
  const el=document.getElementById('impact-summary'),comparable=s.up+s.flat+s.down;
  impactAttrs(el,{applied:s.applied,up:s.up,flat:s.flat,down:s.down,insufficient:s.insufficient,...impactWeakCounts(s.weak)});
  const result=`<b>${name}全期</b>　已結束且有調整 ${s.applied} 週`;
  if(!s.applied){
    el.innerHTML=result+'。完成有調整記錄的週次後，這裡會彙整表現。';
    return;
  }
  const w=s.weak;
  const retry=w.targeted?`<span>重答結果可確認 ${w.retested} / ${w.targeted} 題</span>　<span>已訂正 ${w.corrected} / ${w.targeted} 題</span>`:'尚無可追蹤的弱題。';
  el.innerHTML=`<div class="weekly-line"><span>${result}</span><span>首答可比較 ${comparable} 週，樣本不足 ${s.insufficient} 週</span></div>
    <div class="weekly-line"><b>上升 ${s.up} 週　持平 ${s.flat} 週　下降 ${s.down} 週</b><span>${retry}</span></div>`;
}

function impactChart(weeks,bank,week){
  for(const w of weeks){
    const btn=document.getElementById('impact-w'+w.week),m=impactMetric(w,bank);
    const a=m.after,t=m.weak;
    const accuracy=a.first?`首答 ${impactCount(a)} 題正確，${weeklyAccuracy(a)}`:'沒有首答';
    const correction=t?.targeted?`訂正 ${t.corrected} / ${t.targeted} 題，${impactRate(t.corrected,t.targeted)}`:'沒有可算的訂正率';
    const state=IMPACT_STATES[w.evidence]+(w.status==='current'?'，進行中':'');
    const label=`第 ${w.week} 週，${state}${w.status==='future'?'':'，'+accuracy+'，'+correction}`;
    btn.title=label;
    btn.setAttribute('aria-label',label);
    btn.setAttribute('aria-pressed',String(w.week===week));
    btn.style.setProperty('--first',a.first?100*a.correct/a.first+'%':'0%');
    btn.style.setProperty('--resolved',t?.targeted?100*t.corrected/t.targeted+'%':'0%');
    impactAttrs(btn,{status:w.status,evidence:w.evidence,...impactCounts(m)});
  }
}

function impactEvidence(w,blind){
  if(w.evidence==='initial')return '第一週建立起點，下一週起可追蹤調整。';
  if(w.evidence==='future')return '這週尚未開始，沒有可評估的結果。';
  if(w.evidence==='unrecorded')return '未保存這週的調整內容。可查看首答，不回推當時的建議或弱題名單。';
  if(w.evidence==='unchanged')return '這週沒有套用新的調整。首答可供參考，不列入調整週統計。';
  const a=w.adjustment;
  const changes=[];
  if(a.orderChanged&&!blind)changes.push(a.bank?`優先練習 ${WEEKLY_LABELS[a.bank]}`:'調整練習順序');
  if(a.loadChanged&&!blind)changes.push('調整練習量');
  const delta=DAILY_FOCUS_KEYS.filter(k=>a.delta[k]).map(k=>
    `<span>${STUDY_AUTO_KINDS[k]} ${a.delta[k]>0?'+':'−'}${studyClockText(Math.abs(a.delta[k]))}</span>`);
  if(a.timeChanged)changes.push('調整配時');
  const reason=changes.length?'，'+changes.join('、'):'';
  return `${w.date} 依第 ${w.week-1} 週報告更新課表${reason}。${delta.length?`<small>配時增減　${delta.join('　')}</small>`:''}`;
}

function impactScores(w,bank,m,minimum){
  const first=bank==='all'?minimum.all:minimum.bank;
  const prior=w.week===1?'起始週沒有前週可比較。':
    m.direction==='insufficient'?`兩週各需至少 ${first} 題首答，樣本不足時不判定升降。`:
    `較前週 ${impactDiff(m.delta)} 個百分點，差距小於 ${minimum.points} 個百分點視為持平。`;
  const rows=[...WEEKLY_BANKS,'all'].map(k=>{
    const s=impactMetric(w,k);
    return `<tr data-impact-bank="${k}"${k===bank?' class="impact-selected"':''}>
      <th scope="row">${WEEKLY_LABELS[k]||'合計'}</th><td>${impactCount(s.before)}</td>
      <td>${impactCount(s.after)}</td><td>${s.direction==='insufficient'?'—':impactDiff(s.delta)}</td></tr>`;
  }).join('');
  return `<div class="impact-rates">${w.week>1?'第 '+(w.week-1)+' 週 '+weeklyAccuracy(m.before)+'　':''}<b>第 ${w.week} 週 ${weeklyAccuracy(m.after)}</b></div>
    <p>${prior}</p>
    <table aria-label="各庫前後週答對題數與首答題數、增減百分點">
      <thead><tr><th scope="col">題庫</th><th scope="col">前週</th><th scope="col">所選週</th><th scope="col">百分點</th></tr></thead>
      <tbody>${rows}</tbody></table>
    <p class="weekly-note">答對 / 首答。每題只算首次正式作答，重答不改首答率。「—」表示無首答或樣本不足。</p>`;
}

function impactWeak(w,m,blind){
  if(!m.weak)return blind?'<p>指定再測期間，不顯示弱題名單或主題。</p>':'<p>沒有保存可供這週追蹤的弱題名單。</p>';
  const t=m.weak;
  if(!t.targeted)return '<p>所選題庫沒有列入這週追蹤的上週弱題。</p>';
  const outcomes=[['corrected','已訂正'],['stillWrong','仍答錯'],['untested','未重答'],['unknown','結果不明']];
  return `<div class="impact-rates"><b>訂正 ${impactRate(t.corrected,t.targeted)}</b>　${t.corrected} / ${t.targeted} 題</div>
    <p>重答結果可確認 ${t.retested} / ${t.targeted} 題。以第 ${w.week} 週最後一次正式重答為準。</p>
    <div class="impact-strip" aria-hidden="true">${outcomes.map(([k])=>`<i class="impact-${k}" style="width:${100*t[k]/t.targeted}%"></i>`).join('')}</div>
    <ul>${outcomes.map(([k,label])=>`<li><i class="impact-${k}" aria-hidden="true"></i>${label} <b>${t[k]} 題</b></li>`).join('')}</ul>
    <p class="weekly-note">訂正率的分母是所有列入追蹤的弱題。未重答和結果不明分開列出，均不算答錯。</p>`;
}

function impactTopics(w,bank,blind,minimum){
  if(blind)return '<p>指定再測尚未完成，暫時隱藏主題與題號。</p>';
  const rows=w.topics.filter(t=>(bank==='all'||t.bank===bank)&&t.weak?.targeted);
  if(!rows.length)return '';
  return `<h3>弱項主題</h3>
    <p class="weekly-note">新題只看同主題的答對 / 首答，與重答舊題分開。前後週各至少 ${minimum.topic} 題才比較。</p>
    <table aria-label="上週弱項各主題的新題首答與原弱題追蹤結果">
      <thead><tr><th scope="col">主題與新題首答</th><th scope="col">重答結果<small>可確認 / 追蹤</small></th><th scope="col">已訂正<small>/ 追蹤</small></th></tr></thead>
      <tbody>${rows.map(t=>{
        const delta=t.direction==='insufficient'?'樣本不足':impactDiff(t.delta)+' 個百分點';
        return `<tr data-impact-topic="${t.bank}">
          <th scope="row">${esc(t.topic)}<small>${WEEKLY_LABELS[t.bank]}</small>
            <small><span>前週 ${impactCount(t.before)}</span>　<span>所選週 ${impactCount(t.after)}</span>　<span>${delta}</span></small></th>
          <td>${t.weak.retested} / ${t.weak.targeted}</td><td>${t.weak.corrected} / ${t.weak.targeted}</td></tr>`;
      }).join('')}</tbody>
    </table>`;
}

function impactSelection(report,w,bank){
  const get=id=>document.getElementById(id),name=WEEKLY_LABELS[bank]||'四庫合計';
  const m=impactMetric(w,bank),future=w.status==='future';
  const {week,start,end,status,evidence,date}=w;
  impactAttrs(get('impact-overview'),{week,start,end,status,evidence,bank,date,blind:report.blind,...impactCounts(m)});
  get('impact-week-select').value=String(week);
  get('impact-bank-select').value=bank;
  get('impact-current').textContent=report.current===0?'第一週':report.current===27?'最後一週':'本週';
  impactSummary(report.summaries[bank],name);
  impactChart(report.weeks,bank,week);
  const stage=future?'尚未開始':status==='current'?'進行中，結果暫列':'已結束';
  const result=evidence==='applied'?` <span>${IMPACT_DIRECTIONS[m.direction]}</span>`:'';
  get('impact-detail').innerHTML=`<div class="weekly-line"><h3><span>第 ${week} 週　${name}</span>${result}</h3><span>${stage}</span></div>
    <small><span>${start} 至 ${end}</span>　<span>${IMPACT_STATES[evidence]}</span></small>
    <p>${impactEvidence(w,report.blind)}</p>${weeklyRefinementBrief(w.adjustment?.refinement,report.blind)}`;
  get('impact-score-title').hidden=get('impact-target-title').hidden=future;
  get('impact-score').innerHTML=future?'':impactScores(w,bank,m,report.minimum);
  get('impact-weak').innerHTML=future?'':impactWeak(w,m,report.blind);
  get('impact-topics').innerHTML=future?'':impactTopics(w,bank,report.blind,report.minimum);
  get('impact-note').textContent='全期只計已結束且有調整記錄的週。首答比較需達樣本門檻，弱題另計。題目與難度每週不同，變化不能證明由調整造成。';
}

function weeklyImpactReset(){
  const content=document.getElementById('impact-content');
  if(content){content.innerHTML='';delete content.impact;}
}

function weeklyImpactPaint(action='',value=''){
  const panel=document.getElementById('weekly-impact');
  if(!panel?.open||S.tab!=='progress'||SPEC.id!=='oph')return;
  if(deviceDetached()){weeklyImpactReset();return;}
  const view=panel.dataset,content=document.getElementById('impact-content');
  const plan=weeklyPlan(),today=weeklyDate(),cache=content.impact;
  const baselines=WEEKLY_PLAN.map((_,i)=>entries[weeklyBaselineKey(plan,i+1)]);
  const fresh=action==='storage'||!cache||cache.today!==today||cache.start!==plan.start||cache.hours!==plan.hours||
    baselines.some((entry,i)=>entry!==cache.baselines[i]);
  if(!action&&!fresh)return;
  if(fresh){
    const report=weeklyImpactReport();
    if(!cache)content.innerHTML=impactFrame(report.weeks);
    content.impact={today,start:plan.start,hours:plan.hours,baselines,report};
  }
  const {report}=content.impact;
  if(action==='current')view.which='';
  if(action==='week'&&report.weeks[Number(value)-1])view.which=String(Number(value));
  if(action==='bank')view.bank=value;
  const bank=WEEKLY_BANKS.includes(view.bank)?view.bank:'all';
  const w=report.weeks[Number(view.which)-1]||report.weeks[Math.max(1,Math.min(26,report.current))-1];
  impactSelection(report,w,bank);
}

// Question and follow-up records can be merged from a second tab even
// if the stored allocation itself is unchanged.
if(SPEC.id==='oph')window.addEventListener('storage',e=>{
  if(e.key===STORE.state&&e.newValue)weeklyImpactPaint('storage');
});
document.addEventListener('toggle',e=>{
  if(e.target?.id!=='weekly-impact'||e.target!==document.getElementById('weekly-impact'))return;
  if(e.target.open)weeklyImpactPaint();
  else weeklyImpactReset();
},true);
