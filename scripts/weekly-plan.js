// The weekly template contains no learner records. Its index is zero-based; dates and controls use weeks 1–26.
const WEEKLY_PLAN=[
  {"topic":"視覺系統與基線","domain":"眼科基本原理","book":2,"core":29,"bcsc":20,"hard":2,"extra":5,"mock":0,"total":56,"goal":"畫出眼球剖面與視路，從症狀推測應檢查的部位。","deliver":"一張定位圖與三個判別問題，記下最不確定的一項。","oral":"一眼模糊，要先問哪三件事？答案怎樣改變你的判斷？","simulation":"用同儕角色扮演完成視力測量、左右眼確認和紀錄，請老師校正。","recall":"先做 10 題基礎題，合上解答後簡述錯因。"},
  {"topic":"檢查順序與可信度","domain":"眼科基本原理","book":2,"core":29,"bcsc":20,"hard":2,"extra":5,"mock":0,"total":56,"goal":"把主訴、視力、瞳孔及基本眼部檢查串成一份有順序的摘要。","deliver":"用一個虛構情境寫 5 行病歷，區分觀察、推論與未知。","oral":"檢查與主訴不一致時，你先驗證什麼？","simulation":"在模型練裂隙燈調整、對焦與標準描述，取得一項具體修正。","recall":"不看圖重畫第一週的視路。"},
  {"topic":"全身疾病與眼部表現","domain":"通識醫學","book":1,"core":30,"bcsc":19,"hard":2,"extra":5,"mock":0,"total":56,"goal":"把病史、用藥、全身風險與眼部發現組成問題清單。","deliver":"完成兩張對照卡，每張列出支持證據及反證。","oral":"若全身病史不完整，你會先補問什麼，再決定向誰求助？","simulation":"以虛構病例做 60 秒跨科交班，請同儕指出遺漏的風險。","recall":"用上週模板口述一份全身病史。"},
  {"topic":"急症辨識與求援","domain":"通識醫學","book":1,"core":30,"bcsc":19,"hard":2,"extra":5,"mock":0,"total":56,"goal":"比較紅眼、突然看不清楚與外傷三種未定診斷的情境。","deliver":"製作一張安全檢核表，列出不能漏掉的問題和升級求助時機。","oral":"請比較兩個急迫程度不同的情境，說出改變分流的資訊。","simulation":"和老師走一次院內求援流程演練，記下誰能接手與怎樣交班。","recall":"挑一例，把第 2 週的摘要壓縮成 30 秒。"},
  {"topic":"幾何光學與屈光","domain":"光學與屈調","book":3,"core":19,"bcsc":29,"hard":2,"extra":5,"mock":0,"total":55,"goal":"練習屈光度、焦距與正負號，先估方向再算。","deliver":"把 5 道算題寫成圖、式、單位和合理性檢查。","oral":"如何向病人解釋鏡片改變了什麼？","simulation":"用試鏡片與模型比較鏡片效果，交叉檢查左右及符號。","recall":"閉卷重做一題最容易算反的題目。"},
  {"topic":"散光與驗光","domain":"光學與屈調","book":3,"core":19,"bcsc":29,"hard":2,"extra":5,"mock":0,"total":55,"goal":"用同一套座標描述主子午線，交叉驗證等值處方。","deliver":"繪製兩個光學十字，互換表示法後回算。","oral":"若兩張處方外觀不同，如何判斷它們是否等值？","simulation":"在模擬驗光站練主觀提問，請同儕刻意給矛盾回答。","recall":"延遲重測焦距、度數和單位換算。"},
  {"topic":"低視能與功能目標","domain":"光學與屈調","book":3,"core":17,"bcsc":29,"hard":4,"extra":5,"mock":0,"total":55,"goal":"把視覺檢查結果連到閱讀、移動和生活需求。","deliver":"完成一頁功能目標表，列一個可追蹤的改善指標。","oral":"你如何知道一項輔具建議符合使用者實際需要？","simulation":"練習用白話說明選項後請對方回述，檢查是否聽懂。","recall":"混抽屈光、視路、全身病史各一例。"},
  {"topic":"眼表與角膜","domain":"角膜疾病","book":8,"core":26,"bcsc":21,"hard":4,"extra":5,"mock":0,"total":56,"goal":"先描述影像層次、部位及分布，再列鑑別。","deliver":"用兩張教學影像做盲讀，各列兩個候選與一個反證。","oral":"相似的兩個紅眼案例，哪個追問能讓你改變排序？","simulation":"用訓練模型練照明及角膜描述，請老師指出不夠具體的地方。","recall":"回到第 4 週安全清單，用陌生情境測試。"},
  {"topic":"角膜感染與非感染性問題","domain":"角膜疾病","book":8,"core":27,"bcsc":20,"hard":4,"extra":5,"mock":0,"total":56,"goal":"分清發病背景、影像證據、病程和需要進一步採證的問題。","deliver":"寫一張比較表，標出自己最可能犯的錯和應求助的情境。","oral":"若第一個假設不成立，哪項發現最能推翻它？","simulation":"模擬向上級簡報一例角膜病變，先講安全性與關鍵未知。","recall":"隔週重讀同一張圖，與第一次描述比較。"},
  {"topic":"眼內發炎與病史","domain":"眼科免疫學","book":9,"core":11,"bcsc":36,"hard":4,"extra":5,"mock":0,"total":56,"goal":"練習以位置、時間及單雙眼整理眼內發炎。","deliver":"畫出三個分類軸，將兩個教學案例放入並說明缺失資訊。","oral":"你要追問什麼，才不會漏掉全身相關線索？","simulation":"用模擬病例設計一段非誘導式問診，讓老師評估完整性。","recall":"將角膜和眼內發炎案例互換判讀。"},
  {"topic":"眼壓、隅角與視神經","domain":"青光眼","book":10,"core":31,"bcsc":16,"hard":4,"extra":5,"mock":0,"total":56,"goal":"整理不同量測能回答的問題與限制。","deliver":"為一組教學資料寫「可判斷／不可判斷／下一步」。","oral":"若眼壓與視神經外觀不一致，還需要哪些資訊？","simulation":"在指導下觀摩或模擬量測，口述可能造成偏差的因素。","recall":"不看書重述光學與角膜對檢查的影響。"},
  {"topic":"視野與結構功能對照","domain":"青光眼","book":10,"core":31,"bcsc":16,"hard":4,"extra":5,"mock":0,"total":56,"goal":"檢查影像品質、視野可靠度和變化是否一致。","deliver":"將兩組 OCT 與視野配對，列出支持或質疑進展的理由。","oral":"當檢查結果互相衝突時，你怎麼說明不確定性？","simulation":"和老師盲讀圖表，逐點比較描述與判斷的差距。","recall":"回顧第 1–11 週安全錯誤，挑一項再次演練。"},
  {"topic":"水晶體與視覺需求","domain":"水晶體","book":11,"core":28,"bcsc":15,"hard":8,"extra":5,"mock":0,"total":56,"goal":"連結混濁位置、症狀、共病與功能需求。","deliver":"製作一份模擬評估單，清楚標示預期效益的不確定性。","oral":"視力數字和生活受限程度不同時，你會怎樣溝通？","simulation":"練習共享決策對話，請同儕回述風險、替代方案與下一步。","recall":"拿第 7 週功能目標表套入新病例。"},
  {"topic":"人工水晶體與術前評估","domain":"水晶體","book":11,"core":28,"bcsc":15,"hard":8,"extra":5,"mock":0,"total":56,"goal":"分辨生物測量欄位及量測品質，追蹤異常值來源。","deliver":"用兩組匿名教學數據完成品質檢核，列出需覆核的欄位。","oral":"測量與預期不同時，如何避免倉促承諾結果？","simulation":"觀摩術前核對流程；無臨床機會時以模擬清單演練，留待督導。","recall":"重做第 5、6 週各一題光學計算。"},
  {"topic":"眼底描述與黃斑 OCT","domain":"視網膜疾病","book":12,"core":20,"bcsc":23,"hard":8,"extra":5,"mock":0,"total":56,"goal":"以方位、層次及形態報告，再從多幅影像形成推論。","deliver":"對同一案例先讀眼底照再讀 OCT，列出判斷怎樣改變。","oral":"如果只能先取得一項補充資料，你選哪一項？","simulation":"用教學影像做 90 秒口頭報告，先描述再解釋。","recall":"重新評估先前誤判的一張 OCT。"},
  {"topic":"周邊視網膜與玻璃體","domain":"視網膜疾病","book":12,"core":20,"bcsc":23,"hard":8,"extra":5,"mock":0,"total":56,"goal":"整理症狀時間軸、危險訊號、影像限制與求援問題。","deliver":"繪一張眼底定位圖，透過第二情境測試能否遷移。","oral":"重要部位看不清楚時，你如何交代風險與後續？","simulation":"在模擬器或指導下練檢查視野覆蓋，請老師指出盲點。","recall":"混入一例第 4 週急症分流口試。"},
  {"topic":"視路與定位","domain":"神經眼科","book":5,"core":23,"bcsc":20,"hard":8,"extra":5,"mock":0,"total":56,"goal":"由視野、瞳孔和病程分別提出定位，再以反證修正。","deliver":"畫出三張不同缺損圖，逐一說明側別和定位依據。","oral":"哪一個檢查結果會讓你放棄原本的定位？","simulation":"用模擬案例練瞳孔紀錄、視野描述及跨科交班。","recall":"閉卷重畫第 1 週圖，加入新視野案例。"},
  {"topic":"複視、眼瞼與神經眼科","domain":"神經眼科","book":5,"core":23,"bcsc":20,"hard":8,"extra":5,"mock":0,"total":56,"goal":"把時間軸、眼位與伴隨徵象分成可檢驗的假說。","deliver":"以兩個複視案例練「定位、反證、急迫性」三句摘要。","oral":"若多一項神經學症狀，你會怎樣改變求援安排？","simulation":"由同儕檢查眼球運動描述有沒有把觀察與診斷混在一起。","recall":"重讀第 12 週視野，改用神經定位角度解釋。"},
  {"topic":"小兒視覺與弱視","domain":"眼肌及小兒眼科","book":6,"core":19,"bcsc":22,"hard":10,"extra":5,"mock":0,"total":56,"goal":"按年齡和合作度規劃可取得的視覺資料。","deliver":"比較兩個年齡層的評估選項，寫出結果不可信時的替代方案。","oral":"怎樣向家長說明暫時無法確定的部分？","simulation":"與同儕演練家長回述和安全追蹤說明，記下需修正的一句話。","recall":"重做兩題屈光與功能需求的整合題。"},
  {"topic":"眼位與斜視","domain":"眼肌及小兒眼科","book":6,"core":19,"bcsc":22,"hard":10,"extra":5,"mock":0,"total":56,"goal":"將遮蓋結果、眼球運動和測量條件放到同一張圖。","deliver":"完成兩張眼位圖並核對左右、方向與單位。","oral":"新資訊和原本眼位推論不合時，如何重測？","simulation":"在模型練遮蓋觀察與紀錄，請老師確認描述是否可重現。","recall":"把第 18 週複視案例與斜視病例交叉比較。"},
  {"topic":"眼眶、眼瞼與淚器","domain":"眼窩及眼矯形科","book":7,"core":10,"bcsc":30,"hard":10,"extra":5,"mock":0,"total":55,"goal":"以解剖位置和功能影響組織鑑別，辨識優先處理的風險。","deliver":"用兩張影像做定位與交班摘要，不只列病名。","oral":"若視覺功能有變化，你會新增哪些問題、向誰求援？","simulation":"觀摩眼瞼及眼眶評估，或用教學資料模擬一次會診回覆。","recall":"用神經眼科案例檢查自己是否過早定論。"},
  {"topic":"病理與眼內腫瘤","domain":"眼病理學","book":4,"core":4,"bcsc":36,"hard":10,"extra":5,"mock":0,"total":55,"goal":"用組織形態、發生部位及臨床背景建立臨床病理關聯。","deliver":"就一張病理圖和一張臨床圖各寫三個客觀發現，再連結兩圖。","oral":"有哪些反證能排除你最先想到的病變？","simulation":"模擬向病理科詢問一個可回答的臨床問題，請老師評語。","recall":"比較眼底與眼眶案例的定位思路。"},
  {"topic":"屈光手術術前判讀","domain":"屈光手術","book":13,"core":21,"bcsc":20,"hard":10,"extra":5,"mock":0,"total":56,"goal":"整合屈光資料、角膜圖像及生活需求，指出缺失的評估條件。","deliver":"用兩組教學圖表列出可靠性與需再確認的風險。","oral":"若期待與檢查資料不符，你會如何說明限制？","simulation":"和同儕練習不過度承諾的風險說明，收集一項回饋。","recall":"重讀第 6 週光學與第 8 週角膜對照表。"},
  {"topic":"術後追蹤與不確定性","domain":"屈光手術","book":13,"core":21,"bcsc":20,"hard":10,"extra":5,"mock":0,"total":56,"goal":"辨別描述、趨勢、併發症疑慮和需要升級評估的情況。","deliver":"製作時間軸，比較早期和後續影像，標出需請示的決策點。","oral":"當結果和病人預期不同，你怎樣回應並提出安全的下一步？","simulation":"模擬回診溝通，請老師分開評技術內容與同理表達。","recall":"從十三領域各抽一個概念做閉卷回想。"},
  {"topic":"跨科模擬與弱點診斷","domain":"跨領域","book":0,"core":0,"bcsc":0,"hard":0,"extra":0,"mock":50,"total":50,"goal":"在不看提示下做兩組混合題，分開追蹤知識不足、誤讀與推理錯誤。","deliver":"完成 2 組各 25 題計時練習，另找 2 個未見過的教學案例口述。","oral":"抽一題紅眼、一題視力下降，讓同儕中途加入反證。","simulation":"請指導者觀察一次病歷摘要和一個檢查步驟，指定下週複驗任務。","recall":"重做累積錯題，將熟題成績與陌生情境表現分開。"},
  {"topic":"能力回顧與入科交接","domain":"跨領域","book":0,"core":0,"bcsc":0,"hard":0,"extra":0,"mock":50,"total":50,"goal":"盤點知識、影像、口試、檢查及安全表現，列出仍待直接觀察的能力。","deliver":"完成 2 組各 25 題及 2 個新案例，寫下一頁入科後 90 天計畫。","oral":"向老師說明一個曾經答錯的案例，如何修正及還有哪些風險？","simulation":"與督導討論一項已能穩定演示及兩項仍需協助的能力，約定再觀察日期。","recall":"對第 25 週最弱兩項重新測試，未過關者排入下一輪。"}
];

const WEEKLY_BANKS=['core','bcsc','hard','extra'];
const WEEKLY_LABELS={core:'共筆歷屆',bcsc:'BCSC',hard:'Hard',extra:'陌生病例'};
const weeklyView={week:null,scope:'week',limit:8};
function weeklyEntryMarkup(){
  return SPEC.id==='oph'?`<button type="button" class="weekly-entry" data-action="weekly-open">26 週學習計畫<span>查看本週進度 ›</span></button>`:'';
}
function weeklyAccuracy(row){
  if(!row.first)return '—';
  const n=Math.round(10000*row.correct/row.first)/100;
  return Number(n.toFixed(2))+'%';
}
function weeklyCredit(w,plan){
  if(plan.mock)return Math.min(w.done,plan.mock);
  return WEEKLY_BANKS.reduce((n,k)=>n+Math.min(w.banks[k].fresh,plan[k]),0);
}
function weeklyCount(tasks,offset=0,size=6){
  let n=0;
  for(let j=offset;j<offset+size;j++)if(tasks&(1<<j))n++;
  return n;
}
function weeklyTrack(n,goal){
  return `<span class="weekly-track" aria-hidden="true"><i style="width:${Math.min(100,n*100/goal)}%"></i></span>`;
}
function weeklyRows(w,plan){
  return WEEKLY_BANKS.concat('all-banks').map(bank=>{
    const all=bank==='all-banks',stats=all?w:w.banks[bank],goal=all?plan.total:plan[bank];
    const count=plan.mock?stats.done:stats.fresh;
    const credit=all?weeklyCredit(w,plan):count;
    const label=all?'四庫合計':WEEKLY_LABELS[bank];
    const book=bank==='bcsc'&&plan.book?`<small>第 ${plan.book} 冊</small>`:'';
    return `<tr data-weekly-bank="${bank}" data-done="${stats.done}" data-first="${stats.first}" data-correct="${stats.correct}" data-goal="${goal}" data-fresh="${stats.fresh}">
      <th scope="row">${all?label:`<button type="button" data-action="weekly-practice" data-value="${bank}" aria-label="練習${label}${bank==='bcsc'&&plan.book?'第 '+plan.book+' 冊':''}">${label} ›${book}</button>`}</th>
      <td>${credit}${goal?` / ${goal}${weeklyTrack(credit,goal)}`:''}</td>
      <td>${stats.done}</td><td>${stats.correct} / ${stats.first}</td><td><strong>${weeklyAccuracy(stats)}</strong></td>
    </tr>`;
  }).join('');
}
function weeklyAdaptivePanel(a){
  const ready=a.ids.length>0,mockGoal=WEEKLY_PLAN[a.week-1].mock;
  const reasons={
    start:'累積 10 題首答後調整整體難度。',
    support:'先鞏固基礎，提高複習上限。',
    steady:'優先練中等題，有弱項時穿插複習。',
    stretch:'優先挑戰進階題，降低複習上限。'
  };
  const message={
    mock:'請從「四庫混合再測」完成本週指定題組，完成後再依錯題安排適性複習。',
    exhausted:'剩餘配額的題庫已沒有新題。可自選題庫複習，或回顧下方的弱項。',
    complete:a.cooling?`本週題量已達標。今天答錯的 ${a.cooling} 題最早明天再排，可先整理錯因。`:'本週題量已達標，目前沒有待安排的複習。可繼續做下方的能力檢核。'
  };
  const total=a.first?`${a.first} 題，答對 ${a.correct} 題（${weeklyAccuracy(a)}）`:'尚無紀錄';
  const rows=WEEKLY_BANKS.map(bank=>{
    const r=a.banks[bank];
    return `<tr data-adaptive-bank="${bank}" data-first="${r.first}" data-correct="${r.correct}" data-fresh="${r.fresh}" data-review="${r.review}" data-level="${r.level}" data-weak="${r.weak}">
      <th scope="row">${WEEKLY_LABELS[bank]}</th><td>${r.first?r.correct+' / '+r.first:'—'}</td><td>${QUIZ_DIFFICULTIES[r.level]}</td><td>${r.fresh}</td><td>${r.review}</td>
    </tr>`;
  }).join('');
  return `<section id="weekly-adaptive" aria-labelledby="weekly-adaptive-title" data-mode="${a.mode}" data-reason="${a.reason}" data-level="${a.level}"
    data-mock-done="${a.mockDone}" data-mock-goal="${mockGoal}" data-first="${a.first}" data-correct="${a.correct}" data-fresh="${a.fresh}" data-review="${a.review}" data-size="${a.ids.length}" data-weak="${a.weak}" data-remaining="${a.remaining}"
    data-review-done="${a.reviewDone}" data-review-goal="${a.reviewGoal}" data-review-limit="${a.reviewLimit}" data-review-left="${a.reviewLeft}" data-cooling="${a.cooling}">
    <div class="adaptive-next">
      <div>
        ${mockGoal?`<strong>指定再測 ${a.mockDone} / ${mockGoal} 題</strong>`:''}
        <h3 id="weekly-adaptive-title">${ready?`整週加練　新練 ${a.fresh} 題 · 複習 ${a.review} 題`:'本週適性練習'}</h3>
        <p>${ready?`${a.first?'近 4 週首答 '+total:'近 4 週尚無首答紀錄'}，${reasons[a.mode]}`:message[a.reason]}</p>
        ${ready&&a.topic?`<p class="adaptive-focus">優先補強　${esc(a.topic)}</p>`:''}
      </div>
      ${ready?btn('開始適性練習 · '+a.ids.length+' 題','weekly-adaptive',a.week,'small'):''}
    </div>
    ${a.reason!=='mock'?`<details id="weekly-rationale">
      <summary>${ready?'這組怎麼選？':'查看調整依據'}<span>${a.reviewGoal?'本週跨日複習 '+a.reviewDone+' / '+a.reviewGoal+' 題':'本週暫無跨日複習'}</span></summary>
      <div class="adaptive-info">
        ${ready?`<p>本組實際分配　基礎 ${a.levels.basic} 題 · 中等 ${a.levels.moderate} 題 · 進階 ${a.levels.advanced} 題</p>`:`<p>${a.first?'近 4 週首答 '+total:'近 4 週尚無首答紀錄'}。</p>`}
        <table aria-label="各庫近 4 週首答與下一組題量">
          <thead><tr><th scope="col">題庫</th><th scope="col">答對/首答</th><th scope="col">優先難度</th><th scope="col">新練</th><th scope="col">複習</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <p>計畫內最近 4 週（含本週）累積 10 題首答後調整整體難度，各庫滿 5 題就分開調整。首答正確率低於 70% 優先基礎，達 85% 優先進階，其餘優先中等。單庫不足時沿用整體難度，整體不足時從中等開始。</p>
        <p>本週自動安排的跨日複習上限為 ${a.reviewLimit} 題，依待練錯題調整。每題每週最多計一次複習，手動多練仍記錄實際題數。${a.week>24?'指定題本週第一次作答不佔複習額度，本週另一天再練才計入。':'複習不抵新練配額。'}${a.cooling?`今日新錯的 ${a.cooling} 題最早明天再排。`:''}</p>
        <p>每次開練會重新選題。作答途中題組固定，若某難度題量不足會改選其他難度。整週加練不限今日題數，已做的題目會更新每日安排。</p>
      </div>
    </details>`:''}
  </section>`;
}

// One clock per page. Refresh text in place so reading, editing and quiz focus are stable.
function studyClockText(seconds){
  const n=Math.max(0,Math.floor(seconds)),pad=v=>String(v).padStart(2,'0');
  return `${Math.floor(n/3600)}:${pad(Math.floor(n/60)%60)}:${pad(n%60)}`;
}
function studyDuration(seconds){
  if(seconds%60)return studyClockText(seconds);
  const minutes=seconds/60;
  return minutes<60?minutes+' 分':Math.floor(minutes/60)+' 小時'+(minutes%60?' '+minutes%60+' 分':'');
}
function studyTimerReadout(state){
  const {status,todaySeconds,weekSeconds,goalSeconds,leftSeconds,dayLeftSeconds}=state;
  const waiting=state.date<state.start;
  const action=status==='running'?'pause':status==='ready'?'start':'resume';
  const label={ready:'尚未計時',running:'計時中',paused:'已暫停',idle:'閒置暫停',hidden:'背景暫停'}[status];
  const control=action==='pause'?'暫停計時':action==='resume'||todaySeconds>state.todayManualSeconds?'繼續計時':'開始計時';
  const text={
    label:status==='running'&&state.activity!=='app'?STUDY_HISTORY_KINDS[state.activity]:
      status==='ready'&&todaySeconds?'計時器待機':label,
    elapsed:studyClockText(todaySeconds),
    manual:studyManualSummary(state),
    day:waiting?'開始日前不計入課表':dayLeftSeconds?'今日剩 '+studyClockText(dayLeftSeconds):'今日時數達標',
    total:studyClockText(weekSeconds)+' / '+studyDuration(goalSeconds),
    balance:waiting?state.start+' 開始':leftSeconds?'還差 '+studyClockText(leftSeconds):'本週時數達標',
    control
  };
  return {text,action};
}
// Separate off-app entries from the running clock. The disclosure and its
// draft stay in the page during timer ticks, even while another tab syncs.
function studyManualRows(){
  return studyManualEntries().map(({id,date,minutes,kind,at})=>{
    const label=STUDY_MANUAL_KINDS[kind]+' '+minutes+' 分鐘';
    const button=(action,text)=>`<button type="button" data-action="weekly-manual-${action}" data-value="${esc(id)}" data-at="${esc(at)}" aria-label="${text} ${date} ${label}">${text}</button>`;
    return `<li><span><time datetime="${date}">${date}</time> ${label}</span>${button('edit','編輯')}${button('remove','撤銷')}</li>`;
  }).join('');
}
function studyManualRefresh(){
  const log=document.getElementById('study-manual-log');
  if(!log)return;
  const rows=studyManualRows();
  if(log.innerHTML!==rows)log.innerHTML=rows;
  if(S.tab==='progress')studyTimerReflow(studyTimerState(),true);
}
function studyManualMarkup(state){
  // An unrelated re-render (e.g. a downloaded schedule) can finish while
  // the form is open. Preserve the version being edited, not a newer one.
  const open=document.getElementById('study-manual')?.open&&!deviceDetached();
  const {id,at}=open?document.getElementById('study-manual-form').dataset:{};
  const value=(field,fallback)=>open?document.getElementById('study-manual-'+field).value:fallback;
  const kind=value('kind','bcsc');
  const options=Object.entries(STUDY_MANUAL_KINDS).map(([k,label])=>`<option value="${k}"${kind===k?' selected':''}>${label}</option>`).join('');
  return `<details id="study-manual"${open?' open':''}>
    <summary>補登學習時間 <small data-clock="manual">${studyManualSummary(state)}</small></summary>
    <form id="study-manual-form" novalidate autocomplete="off" data-id="${esc(id)}" data-at="${esc(at)}" aria-label="補登學習時間" aria-describedby="study-manual-note">
      <p id="study-manual-note">只補未計時的部分，計入該週時數，不增加答題數。</p>
      <label>日期<input id="study-manual-date" type="date" min="2000-01-01" max="${state.date}" value="${esc(value('date',state.date))}" required></label>
      <label>活動<select id="study-manual-kind">${options}</select></label>
      <label>分鐘<input id="study-manual-minutes" type="number" inputmode="numeric" min="1" max="1440" step="1" placeholder="例 45" value="${esc(value('minutes',''))}" required></label>
      <div><button type="submit" class="btn primary" id="study-manual-save">${id?'儲存修改':'加入紀錄'}</button>
        <button type="button" id="study-manual-cancel" data-action="weekly-manual-cancel"${id?'':' hidden'}>取消</button></div>
    </form>
    <p id="study-manual-status" role="status" tabindex="-1"></p>
    <ul id="study-manual-log" aria-label="補登紀錄">${studyManualRows()}</ul>
  </details>`;
}
function studyManualSummary(state){
  return state.weekManualSeconds?'本週已補 '+studyDuration(state.weekManualSeconds):'BCSC 閱讀等';
}
function studyManualFill(item){
  const form=document.getElementById('study-manual-form');
  form.dataset.id=item?.id||'';
  form.dataset.at=item?.at||'';
  document.getElementById('study-manual-date').value=item?.date||weeklyDate();
  document.getElementById('study-manual-kind').value=item?.kind||'bcsc';
  document.getElementById('study-manual-minutes').value=item?.minutes??'';
  document.getElementById('study-manual-save').textContent=item?'儲存修改':'加入紀錄';
  document.getElementById('study-manual-cancel').hidden=!item;
}
function studyManualReset(){
  if(!document.getElementById('study-manual-form')?.dataset)return;
  studyManualFill(null);
  studyManualMessage('');
  document.getElementById('study-manual-log').innerHTML='';
  // Discard the HTML defaults as well, in case a prior render kept an open
  // edit in the markup. A subsequent form reset must not recover it.
  for(const id of ['study-manual-date','study-manual-minutes']){
    const input=document.getElementById(id);
    input.defaultValue=input.value;
  }
  for(const option of document.getElementById('study-manual-kind').options||[]){
    option.defaultSelected=option.value==='bcsc';
  }
}
function studyManualMessage(text,error=false){
  const line=document.getElementById('study-manual-status');
  line.textContent=text;
  line.dataset.error=String(error);
}
function studyManualDone(result,item,action){
  if(!result.ok){
    studyManualRefresh();
    studyManualMessage(result.error,true);
    return;
  }
  const form=document.getElementById('study-manual-form');
  if(action!=='撤銷'||form.dataset.id===item.id)studyManualFill(null);
  // Rebuild the selected week too, in case this was a past entry or the
  // first record that established a start date.
  weeklyRerender('study-manual-status');
  const state=studyTimerState();
  const outside=item.date<state.start||item.date>state.end;
  studyManualMessage(`已${action} ${item.date} ${STUDY_MANUAL_KINDS[item.kind]} ${item.minutes} 分鐘。`+
    (outside&&action!=='撤銷'?'此日期不在本週內。':''));
}
function studyManualAction(action,id,at){
  const item=studyManualEntries().find(row=>row.id===id);
  if(action!=='weekly-manual-cancel'&&(!item||item.at!==at)){
    studyManualRefresh();
    studyManualMessage('這筆紀錄已變更，請重新選取。',true);
    return;
  }
  if(action==='weekly-manual-remove'){
    if(window.confirm(`撤銷 ${item.date} ${STUDY_MANUAL_KINDS[item.kind]} ${item.minutes} 分鐘的補登紀錄？`)){
      studyManualDone(studyManualRemove(item),item,'撤銷');
    }
    return;
  }
  studyManualFill(action==='weekly-manual-edit'?item:null);
  studyManualMessage('');
  document.getElementById('study-manual-minutes').focus();
}
function studyManualSubmit(form){
  const {id,at}=form.dataset;
  const date=document.getElementById('study-manual-date').value;
  const kind=document.getElementById('study-manual-kind').value;
  const raw=document.getElementById('study-manual-minutes').value;
  const item={date,kind,minutes:/^\d+$/.test(raw)?Number(raw):0};
  studyManualDone(studyManualSave(item,id?{id,at}:null),item,id?'修改':'補登');
}


function studyTimerMarkup(mini=false){
  const state=studyTimerState(),{text,action}=studyTimerReadout(state);
  const {status,todaySeconds,weekSeconds,leftSeconds,dayLeftSeconds,goalSeconds}=state;
  const button=`<button type="button" class="study-clock-toggle" data-action="weekly-timer" data-value="${action}" aria-label="${text.control}">
    <span data-clock="control">${text.control}</span></button>`;
  const display=`<span role="timer" aria-label="今日實學時間" data-clock="elapsed">${text.elapsed}</span>`;
  const attrs=`data-status="${status}" data-activity="${state.activity}" data-today="${todaySeconds}" data-week="${weekSeconds}" data-goal="${goalSeconds}" data-left="${leftSeconds}" data-day-left="${dayLeftSeconds}" data-today-manual="${state.todayManualSeconds}" data-week-manual="${state.weekManualSeconds}"`;
  if(mini)return `<div id="study-timer-mini" ${attrs}>
    <div><span data-clock="label">${text.label}</span>${display}</div>${button}</div>`;
  return `<section id="study-timer" aria-label="學習計時" ${attrs}>
    <div class="study-clock-face">
      <div><span>今日實學</span> <b data-clock="label">${text.label}</b>${display}</div>
      <span data-clock="day">${text.day}</span>
      ${button}
    </div>
    <div class="study-clock-week">
      <div><span>本週 <b data-clock="total">${text.total}</b></span><span data-clock="balance">${text.balance}</span></div>
      <progress aria-label="本週已學秒數" max="${goalSeconds}" value="${Math.min(weekSeconds,goalSeconds)}"></progress>
    </div>
    ${studyManualMarkup(state)}
    ${deviceSettings().autosave?'':'<p class="study-clock-storage">這台裝置已關閉自動保存。離開前請匯出進度或確認雲端已同步。</p>'}
  </section>`;
}
function studyTimerChrome(){
  if(SPEC.id!=='oph')return;
  studyTimerNav();
  const mini=document.getElementById('study-timer-mini');
  if(!studyScreen())mini?.remove?.();
  else if(!mini)document.querySelector('.top-menu')?.insertAdjacentHTML?.('beforebegin',studyTimerMarkup(true));
  else studyTimerPaint(studyTimerState());
}
function studyTimerPaint(state){
  if(SPEC.id!=='oph')return;
  const {status,todaySeconds,weekSeconds,goalSeconds,leftSeconds,dayLeftSeconds}=state;
  const mini=S.tab!=='progress'&&S.tab!=='today';
  const box=document.getElementById(mini?'study-timer-mini':'study-timer');
  if(!box?.dataset)return;
  const old=box.dataset;
  const refresh=old.status!==status||Math.floor(Number(old.dayLeft)/60)!==Math.floor(dayLeftSeconds/60)||
    Math.floor(Number(old.week)/60)!==Math.floor(weekSeconds/60)||(!Number(old.week)&&weekSeconds>0);
  Object.assign(box.dataset,{status,activity:state.activity,today:String(todaySeconds),week:String(weekSeconds),goal:String(goalSeconds),left:String(leftSeconds),dayLeft:String(dayLeftSeconds),
    todayManual:String(state.todayManualSeconds),weekManual:String(state.weekManualSeconds)});
  const {text,action}=studyTimerReadout(state);
  for(const [key,value] of Object.entries(text)){
    const node=box.querySelector?.('[data-clock='+key+']');
    if(node&&node.textContent!==value)node.textContent=value;
  }
  const button=box.querySelector?.('[data-action=weekly-timer]');
  if(button){
    button.dataset.value=action;
    button.setAttribute('aria-label',text.control);
  }
  const date=box.querySelector?.('#study-manual-date');
  if(date&&date.max!==state.date){
    if(!document.getElementById('study-manual')?.open)date.value=state.date;
    date.max=state.date;
  }
  const bar=box.querySelector?.('progress');
  if(bar){bar.max=goalSeconds;bar.value=Math.min(weekSeconds,goalSeconds);}
  if(S.tab==='progress'){
    studyHistoryPaint();
    weeklyReportPaint();
    weeklyImpactPaint();
    if(!document.hidden)studyTimerReflow(state,refresh);
  }
}

function studyScheduleText(d,date){
  const spent=studyClockText(d.studied),remain=studyClockText(d.remainingSeconds);
  if(d.date<date)return d.studied?'實學 '+spent:'未記時';
  if(d.date===date)return (d.studied?'實學 '+spent+' · ':'')+(d.remainingSeconds?'剩 '+remain:'時數達標');
  return d.remainingSeconds?'預排 '+studyDuration(d.remainingSeconds):'本週時數達標';
}
// Keep a running clock cheap. The seven daily totals are already in the
// timer snapshot. Recompute question capacity only at minute boundaries,
// explicit pause/resume or a transition to a new study day.
function studyTimerReflow(state,refresh){
  const panel=document.getElementById('weekly-daily');
  if(!panel?.dataset?.rendered)return;
  if(deviceDetached()){
    dailyFocusCache=null;
    panel.querySelector?.('#weekly-focus')?.remove();
    panel.querySelectorAll?.('[data-day-focus]').forEach(line=>line.remove());
    return;
  }
  if(refreshDailyPlan())return;
  if(panel.dataset.active!=='true'||!panel.querySelector)return;
  for(const day of state.days){
    const row=panel.querySelector('[data-daily-date="'+day.date+'"]');
    if(!row)continue;
    Object.assign(row.dataset,{studied:String(day.studied),secondsLeft:String(day.remainingSeconds),targetSeconds:String(day.targetSeconds)});
    const text=studyScheduleText(day,state.date),node=row.querySelector('[data-day-time]');
    if(node&&node.textContent!==text)node.textContent=text;
    row.querySelector('[data-original-time]').hidden=day.targetSeconds===day.minutes*60&&day.date>state.date;
  }
  if(!refresh&&dailyFocusTick(panel,state))return;
  const report=weeklyReport(weeklyDate()),week=report.current;
  const t=document.createElement('template');
  t.innerHTML=dailyPanel(report,report.weeks[week-1],WEEKLY_PLAN[week-1]);
  const updated=t.content.firstElementChild;
  const current=panel.querySelector('.daily-practice'),practice=updated.querySelector('.daily-practice');
  if(!current||!practice)return;
  Object.assign(panel.dataset,updated.dataset);
  const schedule=panel.querySelector('#weekly-days');
  const focused=current.contains(document.activeElement);
  if(practice.innerHTML!==current.innerHTML){
    current.replaceWith(practice);
    if(focused)(practice.querySelector('button')||schedule.querySelector('summary')).focus({preventScroll:true});
  }
  const oldFocus=panel.querySelector('#weekly-focus'),nextFocus=updated.querySelector('#weekly-focus');
  if(oldFocus&&nextFocus&&oldFocus.innerHTML!==nextFocus.innerHTML){
    const id=oldFocus.contains(document.activeElement)?document.activeElement.id:'';
    oldFocus.replaceWith(nextFocus);
    if(id)(document.getElementById(id)||document.getElementById('weekly-focus-title')).focus({preventScroll:true});
  }
  const next=updated.querySelector('#weekly-days');
  // Preserve the disclosure itself and any active controls around it.
  schedule.querySelector('.weekly-inset').replaceWith(next.querySelector('.weekly-inset'));
  const target=panel.querySelector('[data-daily-target]');
  if(target)target.textContent=updated.querySelector('[data-daily-target]').textContent;
  if(entries['weekly:plan'])panel.querySelector('.daily-start')?.remove();
}

const DAILY_TASKS=['閱讀與回想','筆試與錯因','影像判讀','口述','模擬回饋','間隔複驗'];
function dailyDateLabel(d){return d.date.slice(5).replace('-','/')+' 週'+'日一二三四五六'[d.weekday];}
function dailyTasks(plan,day,w){
  const link=plan.book?`<a href="#textbook-bcsc-s${String(plan.book).padStart(2,'0')}">BCSC 第 ${plan.book} 冊</a>`:'<a href="#textbook">原文書</a>';
  const text=[
    day.weekday===1?`閱讀${link}，把本週重點整理成一張圖。`:`闔書重述本週目標，再翻回${link}查漏。`,
    plan.mock?'完成指定題再測，分開整理誤讀和推理錯誤。':day.weekday===3?'作答後挑一題說明其他選項為何不合適。':'檢討錯因，記下一個會改變判斷的線索。',
    `先遮住說明，描述影像。${esc(plan.deliver)}`,esc(plan.oral),esc(plan.simulation),esc(plan.recall)
  ];
  return day.blocks.map(({task})=>`<div class="daily-task">
    <p><b>${DAILY_TASKS[task]}</b>　${text[task]}</p>
    <label><input type="checkbox" id="weekly-daily-task-${task}" data-for-week="${w.week}" data-date="${day.date}"${w.tasks&(1<<task)?' checked':''}>週自評　${DAILY_TASKS[task]}整週已完成</label>
  </div>`).join('');
}
// The completed time is grouped exactly as in the learning history. A
// recommendation is a use of the remaining time, never another time entry.
const DAILY_FOCUS_KEYS=['quiz','mistakes','textbook','learn','practice'];
let dailyFocusCache=null;
// Link to the actual volume of a weak BCSC item. Don't infer a book
// from a topic label, or disclose the subject of a pending blind test.
function dailyFocusBook(daily,plan){
  const id=daily.focus.reviewId;
  const q=!daily.mock&&id&&weeklyIndex().get(id);
  if(q?.bankKind==='bcsc'&&BCSC_VOLUMES.some(v=>v[0]===q.bookId))return Number(q.bookId.slice(-2));
  return plan.book;
}
function dailyFocusActions(daily,plan){
  const book=dailyFocusBook(daily,plan);
  return {
    quiz:daily.ids.length>daily.nextReview?(daily.mock?'再測':'練題組'):'',
    mistakes:daily.nextReview?'練錯題':daily.focus.reviewId&&!daily.mock?'看錯題':'',
    textbook:book?'第 '+book+' 冊':'選章節',
    learn:'讀教材',practice:'練面試'
  };
}
function dailyFocusFirst(daily,actions,split){
  if(daily.mock&&split.quiz&&actions.quiz)return 'quiz';
  if(split.mistakes&&actions.mistakes)return 'mistakes';
  let best='';
  for(const k of DAILY_FOCUS_KEYS)if(actions[k]&&split[k]>(split[best]||0))best=k;
  return best;
}
function dailyFocusWhy(daily){
  const f=daily.focus,d=daily.today;
  if(!d.remainingSeconds)return '今天的時數已達標。若繼續學習，會再調整本週剩餘時段。';
  if(daily.mock)return '今天先做指定再測。交卷前不提示題目弱項。';
  const first=f.first?`近 4 週首答 ${f.correct} / ${f.first} 題正確（${weeklyAccuracy(f)}）。`:'尚無可確認的首答紀錄。';
  const reason={
    start:'累積 10 題首答後依正確率調整。',
    support:'先鞏固基礎，留時間檢討錯因。',
    steady:'兼顧新題與複習。',
    stretch:'優先挑戰進階題。'
  };
  const weak=f.topic?`尚有 ${f.weak} 題待補強，優先複習「${esc(f.topic)}」。`:'';
  const full=d.left&&d.left*180===d.remainingSeconds;
  return first+(full?'今天的剩餘時間全留給排定題目。':reason[f.mode])+weak;
}
function dailyFocusPanel(daily,plan){
  const f=daily.focus,d=daily.today,actions=dailyFocusActions(daily,plan),first=dailyFocusFirst(daily,actions,d.focus);
  const rows=DAILY_FOCUS_KEYS.map(k=>{
    const seconds=d.focus[k],label=STUDY_AUTO_KINDS[k];
    const action=seconds&&actions[k]?`<button type="button" id="weekly-focus-${k}" data-action="weekly-focus" data-value="${k}|${d.date}" aria-label="${label}，${actions[k]}">${actions[k]}</button>`:'—';
    return `<tr data-focus-kind="${k}" data-seconds="${seconds}" data-spent="${f.spent[k]}">
      <th scope="row"><i class="history-${k}" aria-hidden="true"></i>${label}</th>
      <td data-focus-spent>${studyClockText(f.spent[k])}</td><td data-focus-left>${studyClockText(seconds)}</td><td>${action}</td></tr>`;
  }).join('');
  const suggestion={quiz:daily.mock?'先完成指定再測。':'先做今日題組。',mistakes:'先複習錯題。',
    textbook:'先讀 BCSC 章節。',learn:'先讀其他教材。',practice:'先練面試。'};
  return `<section id="weekly-focus" aria-labelledby="weekly-focus-title" data-mode="${f.mode}" data-first="${f.first}" data-correct="${f.correct}" data-weak="${f.weak}" data-next="${first}" data-other="${f.spent.other}">
    <div class="weekly-line"><h3 id="weekly-focus-title" tabindex="-1">今日時間分配</h3>
      <b>剩餘 <span data-focus-total>${studyClockText(d.remainingSeconds)}</span></b></div>
    ${dailyAdjustmentMarkup(daily)}
    <p data-focus-why>${dailyFocusWhy(daily)}${d.targetSeconds>d.minutes*60&&d.remainingSeconds?'本週未用時數已重新分配，請依今天能安排的時間選做。':''}</p>
    <div class="daily-focus-strip" aria-hidden="true">${DAILY_FOCUS_KEYS.map(k=>`<i class="history-${k}" style="width:${100*d.focus[k]/(d.remainingSeconds||1)}%"></i>`).join('')}</div>
    <table aria-labelledby="weekly-focus-title">
      <thead><tr><th scope="col">活動</th><th scope="col">本週實學</th><th scope="col">今日剩餘</th><th scope="col">前往</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="weekly-note">${suggestion[first]||''}每道排定題先留 3 分鐘。其餘時間依首答與弱項分配，已學時數優先抵同類活動。${daily.nextReview&&daily.ids.length>daily.nextReview?'今日題組先複習，再做新題。':''}<span data-focus-other>${dailyFocusOther(f.spent.other)}</span></p>
  </section>`;
}
function dailyFocusOther(seconds){
  return seconds?'本週未分類與其他補登 '+studyClockText(seconds)+'，已計入總時數。':'';
}
function dailyFocusOpen(value){
  const [k,date]=String(value).split('|');
  const daily=weeklyDaily(),d=daily.today,plan=WEEKLY_PLAN[daily.week-1];
  if(!d||d.date!==date||(weeklyView.week||daily.week)!==daily.week||
     !DAILY_FOCUS_KEYS.includes(k)||!d.focus[k]||!dailyFocusActions(daily,plan)[k]){
    weeklyChoose(null,'weekly-current');return;
  }
  if(k==='quiz'||k==='mistakes'&&daily.nextReview)weeklyDailyStart(date);
  else if(k==='mistakes')weeklyPlanAction('weekly-review',daily.focus.reviewId);
  else if(k==='textbook'){
    const book=dailyFocusBook(daily,plan);
    const hash=book?'#textbook-bcsc-s'+String(book).padStart(2,'0'):'#textbook';
    window.history?.replaceState?.(null,'',hash);
    switchTab('textbook');
  }else switchTab(k==='practice'?'interview':'learn');
}
function dailyFocusLine(split){
  return DAILY_FOCUS_KEYS.map(k=>`<span data-day-kind="${k}" data-seconds="${split[k]}"${split[k]?'':' hidden'}><i class="history-${k}" aria-hidden="true"></i>${STUDY_AUTO_KINDS[k]} ${studyClockText(split[k])}</span>`).join('');
}
// A tick only updates text and bar lengths. Cross a question capacity or
// action boundary and the complete daily plan is rebuilt below.
function dailyFocusTick(panel,state){
  const daily=dailyFocusCache,el=panel.querySelector('#weekly-focus');
  if(!el)return true;
  if(!daily?.focus||daily.today.date!==state.date)return false;
  const now=state.days.find(d=>d.date===state.date);
  if(!now?.byActivity)return false;
  const base=daily.focus,today=dailyFocusSpent(now.byActivity);
  const f={...base,today};
  const actions=dailyFocusActions(daily,WEEKLY_PLAN[daily.week-1]);
  for(const [i,day] of state.days.entries()){
    const d=daily.days[i];
    if(!d.focus)continue;
    if(d.left*180>day.remainingSeconds||
       d.practiced+Math.floor(day.remainingSeconds/180)<d.capacity)return false;
    const split=dailyAllocateFocus({...d,remainingSeconds:day.remainingSeconds},f);
    const line=panel.querySelector(`[data-daily-date="${day.date}"] [data-day-focus]`);
    if(line&&DAILY_FOCUS_KEYS.some(k=>Number(line.querySelector(`[data-day-kind="${k}"]`).dataset.seconds)!==split[k]))
      line.innerHTML=dailyFocusLine(split);
    if(day!==now)continue;
    if(dailyFocusFirst(daily,actions,split)!==el.dataset.next)return false;
    for(const k of DAILY_FOCUS_KEYS){
      const row=el.querySelector(`[data-focus-kind="${k}"]`);
      if(Boolean(row.querySelector('button'))!==Boolean(split[k]&&actions[k]))return false;
      const spent=base.spent[k]-base.today[k]+today[k];
      if(Number(row.dataset.spent)!==spent){
        row.dataset.spent=String(spent);
        row.querySelector('[data-focus-spent]').textContent=studyClockText(spent);
      }
      if(Number(row.dataset.seconds)!==split[k]){
        row.dataset.seconds=String(split[k]);
        row.querySelector('[data-focus-left]').textContent=studyClockText(split[k]);
      }
      el.querySelector('.daily-focus-strip .history-'+k).style.width=100*split[k]/(now.remainingSeconds||1)+'%';
    }
    el.querySelector('[data-focus-total]').textContent=studyClockText(now.remainingSeconds);
    const other=base.spent.other-base.today.other+today.other;
    if(Number(el.dataset.other)!==other){
      el.dataset.other=String(other);
      el.querySelector('[data-focus-other]').textContent=dailyFocusOther(other);
    }
  }
  return true;
}


function dailyCalendarMarkup(daily,hours){
  const active=daily.active&&!deviceDetached();
  const rows=daily.days.map(d=>{
    const current=d.date===daily.today?.date;
    const title=d.blocks.map(b=>DAILY_TASKS[b.task]).join('與');
    const tally=daily.active&&d.date<=daily.today.date?`已練 ${d.practiced} 題`:d.goal?`預排 ${d.goal} 題`:'—';
    const sub=d.practiced>d.done?`計入 ${d.done} 題`:current&&d.left?`剩 ${d.left} 題`:daily.active&&d.goal!==d.base?`原排 ${d.base} 題`:'';
    return `<li data-daily-date="${d.date}" data-weekday="${d.weekday}" data-minutes="${d.minutes}" data-studied="${d.studied}" data-seconds-left="${d.remainingSeconds}" data-target-seconds="${d.targetSeconds}" data-base="${d.base}" data-practiced="${d.practiced}" data-capacity="${d.capacity}" data-goal="${d.goal}" data-done="${d.done}" data-left="${d.left}" data-review="${d.review}"${current?' aria-current="date"':''}>
      <time datetime="${d.date}">${dailyDateLabel(d)}</time>
      <span>${title}<small data-day-time>${studyScheduleText(d,daily.time.date)}</small><small data-original-time${d.targetSeconds===d.minutes*60&&d.date>daily.time.date?' hidden':''}>原排 ${d.minutes} 分鐘</small></span>
      <span>${tally}${sub?`<small>${sub}</small>`:''}</span>
      ${active&&d.focus?`<div data-day-focus>${dailyFocusLine(d.focus)}</div>`:''}
    </li>`;
  }).join('');
  return `<details id="weekly-days">
    <summary>七日課表<span>每週 ${hours} 小時</span></summary>
    <div class="weekly-inset">
    <p class="weekly-note">${daily.active?'今天起列出每日剩餘活動時間（時分秒）。':'這是原訂課表。進入該週後，會依實學時間、首答與錯題調整。'}</p>
    <ol aria-label="每日學習時間與題量">${rows}</ol>
    ${!daily.active&&daily.deferred?`<p class="daily-adjust">預估有 ${daily.deferred} 題超出該週時段，將順延。</p>`:''}
    ${daily.active?`<p>週內還有 ${daily.remaining-daily.deferred} 題待練${daily.deferred?'，另有 '+daily.deferred+' 題順延到下週':''}。</p>`:''}
    <p class="weekly-note">進入教材或練習時自動計時，也能手動開始。切到背景或 5 分鐘沒有操作會暫停。手動暫停後請按「繼續計時」。</p>
    <p class="weekly-note">本週剩餘時間按原課表比例分給今天和後續時段，包含練題。漏練會自動重排，補課不超過原訂每日題量上限。排不下的新題與指定再測順延，複習依弱項重排。</p>
    <p class="weekly-note">題目送出後自動記錄。檢核勾選代表整週完成該項，和下方「練習與能力檢核」共用，不會抵銷題量。</p></div>
  </details>`;
}
function dailyPanel(report,w,plan){
  const daily=weeklyDaily(report,w.week),d=daily.today;
  dailyFocusCache=d?daily:null;
  const size=daily.ids.length;
  const full=d&&d.practiced>=d.capacity&&daily.remaining>0;
  const note=[];
  if(daily.carry)note.push(`週初有 ${daily.carry} 題待補`);
  if(daily.missed)note.push(`截至昨天漏練 ${daily.missed} 題`);
  const adjusted=note.length?`${note.join('，')}，已重排。`:'';
  const overflow=daily.deferred?`預計順延 ${daily.deferred} 題。`:'';
  const detail=daily.mock?`第 ${daily.mockWeek} 週指定再測`:daily.nextReview?`這組含 ${daily.nextReview} 題複習`:'';
  return `<section id="weekly-daily" aria-label="每日學習" data-rendered="${report.today}" data-active="${daily.active}" data-post="${daily.post}" data-date="${d?.date||''}"
    data-plan-start="${report.start}" data-plan-hours="${report.hours}"
    data-carry="${daily.carry}" data-missed="${daily.missed}" data-deferred="${daily.deferred}" data-remaining="${daily.remaining}"
    data-size="${size}" data-practiced="${d?.practiced||0}" data-capacity="${d?.capacity||0}" data-goal="${d?.goal||0}" data-done="${d?.done||0}" data-left="${d?.left||0}" data-review="${d?.review||0}" data-next-review="${daily.nextReview||0}">
    ${d?`<div class="daily-session">
      <div class="daily-agenda">
        <h3>今日${daily.post?'補課':''}　<time datetime="${d.date}">${dailyDateLabel(d)}</time><span data-daily-target>${d.targetSeconds===d.minutes*60?d.minutes+' 分鐘':d.targetSeconds?'可分配 '+studyDuration(d.targetSeconds):'本週時數達標'}</span></h3>
        ${daily.post?`<p class="weekly-note">${daily.days[0].date} 至 ${daily.days[6].date} 為補課週。${daily.remaining?'補足缺題後再回顧錯因。':'已無待補題目。'}</p>`:dailyTasks(plan,d,w)}
      </div>
      <div class="daily-practice">
        <p aria-live="polite"><b>${d.practiced>d.done?`今日已練 ${d.practiced} 題，其中 ${d.done} 題計入排程`:
          d.goal?`今日已練 ${d.done} / ${d.goal} 題${d.left?'，剩 '+d.left+' 題':full?'':'，已達標'}`:'今日無排定題量'}</b></p>
        ${d.practiced>d.done?`<p class="weekly-note">額外練習佔用今日時間，不抵其他題庫的目標。${d.left?'今天還有 '+d.left+' 題。':''}</p>`:''}
        ${full?'<p class="daily-adjust">今日練習時段已滿，待練題量已重排。</p>':''}
        ${adjusted||overflow?`<p class="daily-adjust">${adjusted}${overflow}</p>`:''}
        ${size?`${detail?`<p class="weekly-note">${detail}</p>`:''}${btn('開始今日練習 · '+size+' 題','weekly-daily',d.date,'primary')}`:d.left?'<p class="weekly-note">暫時沒有可選題目，請確認裝置日期與作答紀錄。</p>':''}
      </div>
    </div>`:''}
    ${d&&!entries['weekly:plan']?`<div class="daily-start"><span>計時、補登、練習或勾選後，會自動固定開始日。</span>${btn('從今天開始','weekly-begin',d.date,'small')}</div>`:''}
    ${d&&!deviceDetached()?dailyFocusPanel(daily,plan):''}
    ${dailyCalendarMarkup(daily,report.hours)}
  </section>`;
}

// Midnight or a plan edit in another tab can change the visible week and
// remove today's session altogether. Defer even partial updates during edits.
function refreshAfterEdit(){setTimeout(refreshDailyPlan,0);}
function refreshDailyPlan(){
  if(SPEC.id!=='oph'||S.tab!=='progress'||document.hidden)return false;
  const panel=document.getElementById('weekly-daily')?.dataset;
  if(!panel?.rendered)return false;
  const plan=weeklyPlan();
  if(panel.rendered===weeklyDate()&&panel.planStart===plan.start&&Number(panel.planHours)===plan.hours)return false;
  const focused=document.activeElement;
  if(focused?.matches?.('input:not([type=checkbox]),textarea,select,[contenteditable]')){
    focused.addEventListener?.('focusout',refreshAfterEdit,{once:true});
    return true;
  }
  if(panel.active==='true')weeklyView.week=null;
  weeklyRerender(focused?.id||'weekly-current');
  return true;
}
window.addEventListener('focus',refreshDailyPlan);
document.addEventListener('visibilitychange',refreshDailyPlan);

function weeklyPlanMarkup(){
  if(SPEC.id!=='oph')return '';
  const report=weeklyReport(weeklyDate()),num=weeklyView.week||report.current;
  const w=report.weeks[num-1],plan=WEEKLY_PLAN[num-1],credit=weeklyCredit(w,plan);
  const preview=report.today<w.start||report.today>w.end;
  const adaptive=preview?null:weeklyAdaptive(report);
  const options=WEEKLY_PLAN.map((p,i)=>`<option value="${i+1}"${i+1===num?' selected':''}>第 ${i+1} 週${i+1===num?'':'　'+esc(p.topic)}</option>`).join('');
  const dateInfo=report.today<report.start?'尚未開始，開始日以前的作答不計入計畫。':
    report.today>report.weeks[25].end?'26 週已結束。接續補課會更新每日安排，原週報仍依實際作答日期統計。':
    preview?`目前是第 ${report.current} 週。練習按實際作答日記錄，切換檢視不會改變歸屬週。`:'';
  return `<section id="weekly-plan" aria-labelledby="weekly-heading" data-week="${num}" data-goal="${plan.total}" data-credit="${credit}" data-weak="${w.weak.length}">
    <header class="weekly-heading">
      <div class="weekly-line"><h2 id="weekly-heading">26 週學習計畫</h2><span>${w.start} 至 ${w.end}</span></div>
      <div class="weekly-nav">
        <button type="button" id="weekly-prev" data-action="weekly-prev" aria-label="上一週"${num===1?' disabled':''}>‹</button>
        <select id="weekly-select" aria-label="選擇學習週次">${options}</select>
        <button type="button" id="weekly-next" data-action="weekly-next" aria-label="下一週"${num===26?' disabled':''}>›</button>
        <button type="button" id="weekly-current" data-action="weekly-current">本週</button>
      </div>
      <p><b>${esc(plan.topic)}</b>${esc(plan.goal)}</p>
    </header>
    ${weeklyReportPanel(num)}
    ${weeklyImpactPanel(num)}
    ${studyTimerMarkup()}
    ${dailyPanel(report,w,plan)}
    ${studyHistoryPanel()}
    ${adaptive?weeklyAdaptivePanel(adaptive):''}
    <div class="weekly-body">
      ${dateInfo?`<p class="weekly-notice">${dateInfo}</p>`:''}
      <div class="weekly-line weekly-stats" aria-live="polite">
        <div><span>${plan.mock?'本週練習量':'四庫配額'} <strong>${credit} / ${plan.total}</strong></span> <span>首答正確率 <strong>${weeklyAccuracy(w)}</strong></span></div>
        ${btn(plan.mock?'四庫混合再測':'四庫混合練習','weekly-practice','all-banks',adaptive?.ids.length?'small':'primary small')}
      </div>
      <table class="weekly-table" aria-label="第 ${num} 週各題庫進度與首答正確率">
        <thead><tr><th scope="col">選題庫</th><th scope="col">${plan.mock?'練習':'新練'}/目標</th>
          <th scope="col">週作答</th><th scope="col">答對/首答</th><th scope="col">正確率</th></tr></thead>
        <tbody>${weeklyRows(w,plan)}</tbody>
      </table>
      <p class="weekly-note">${plan.mock?'本週練習量計入所有題庫的不同題號，最多計 50 題。指定再測分兩組各 25 題，只計本週已作答的指定題號。':
        '新練指計畫內第一次練的題，每庫最多計至該週目標。週作答含複習，同週同題只算一次。'}</p>
      <p class="weekly-note">首答只計可確認為首次送出的題目。重做不改分數，舊紀錄缺首答的題目不列入分母。${report.legacy?`目前有 ${report.legacy} 題缺首答紀錄。`:''}</p>
    </div>
    ${weeklyWeakPanel(report,w)}
    ${weeklyTasksPanel(report,w,plan)}
    ${weeklySchedulePanel(report,num)}
  </section>`;
}


function weeklyWeakPanel(report,w){
  if(weeklyReportBlind(report))return `<details id="weekly-weak"><summary>弱項與複習<span>指定再測進行中</span></summary>
    <div class="weekly-inset"><p>完成指定再測後，再查看弱項主題與錯題清單。</p></div></details>`;
  const full=weeklyView.scope==='total',s=full?report.total:w;
  const scope=(value,label)=>`<button type="button" class="btn small" id="weekly-scope-${value}" data-action="weekly-scope" data-value="${value}" aria-pressed="${weeklyView.scope===value}">${label}</button>`;
  const topics=s.topics.filter(t=>t.correct<t.first).slice(0,5);
  const lists=s.weak.slice(0,weeklyView.limit).map(q=>`<li>
    <span>${esc(q.topic)}<small>${WEEKLY_LABELS[q.bank]} · ${QUIZ_DIFFICULTIES[q.level]} · ${esc(q.id)}</small></span>
    ${btn('複習','weekly-review',q.id,'small')}</li>`).join('');
  return `<details id="weekly-weak"><summary>弱項與複習<span>這週 ${w.weak.length} 題待練 · 全期 ${report.total.weak.length} 題</span></summary>
    <div class="weekly-inset">
      <div class="weekly-line"><div>${scope('week','第 '+w.week+' 週')} ${scope('total','全期')}</div>
        <p>首答 ${s.correct} / ${s.first} 題正確 · ${weeklyAccuracy(s)}</p></div>
      <p class="weekly-note">依首答錯題數列出前五個主題。樣本少時，先多練幾題再判斷。</p>
      ${topics.length?`<ul class="weekly-list">${topics.map(t=>`<li><b>${esc(t.topic)}</b><span>首答 ${t.first} 題，錯 ${t.first-t.correct} 題 · ${weeklyAccuracy(t)}</span></li>`).join('')}</ul>`:
        `<p>${s.first?'這段期間的首答都正確。':'有首答紀錄後，這裡會列出需要補強的主題。'}</p>`}
      <p>${['basic','moderate','advanced'].map(k=>`${QUIZ_DIFFICULTIES[k]} ${s.byLevel[k].correct} / ${s.byLevel[k].first}`).join('　')} <small>答對 / 首答</small></p>
      <h3>待複習題目</h3>
      <p class="weekly-note">這段期間練過且仍答錯的題目，重做答對後會移出。上方的首答分析會保留。</p>
      ${lists?`<ul class="weekly-list">${lists}</ul>`:'<p>目前沒有待複習題目。</p>'}
      ${s.weak.length>weeklyView.limit?btn('顯示更多題目','weekly-more','','subtle small'):''}
    </div>
  </details>`;
}
function weeklyReviewDate(end,offset){
  const d=new Date(end+'T00:00:00Z');
  d.setUTCDate(d.getUTCDate()+offset);
  return d.toISOString().slice(0,10);
}
function weeklyTasksPanel(report,w,plan){
  const has=i=>Boolean(w.tasks&(1<<i)),oral=weeklyCount(w.tasks,6,5);
  const mark=(i,text)=>`<label><input id="weekly-task-${i}" data-weekly-task="${i}" data-for-week="${w.week}" type="checkbox"${has(i)?' checked':''}><span>${text}</span></label>`;
  const six=[
    ['概念與閉卷回想',plan.goal,12],
    ['題庫與錯因',plan.mock?'兩組各 25 題，分開檢討熟題和陌生案例。':w.week===1?'先練 10 題，挑一題說明其餘選項為何不合適。':'優先做未答題。每道錯題記下一個能改變決策的線索。',18],
    ['判讀與成果',plan.deliver,9],['口述練習',plan.oral,6],['模擬與回饋',plan.simulation,9],['間隔複習',plan.recall,6]
  ];
  const checks=['用一句話摘要主訴、時間及關鍵發現。','提出兩項鑑別，各說一項支持或反證。','說明下一項檢查能改變什麼決策。','指出重大風險及請上級協助的時機。','以病人能懂的話說明限制與安全追蹤。'];
  const gate=(!has(9)||!has(10))?'請先演練風險、求援與安全追蹤。':
    !plan.mock&&w.first<20?'練到至少 20 題可辨識的首答，再看知識表現。':
    !plan.mock&&w.correct*5<w.first*4?'首答未達 80%，先回顧錯因，換題再驗。':
    oral<4||!has(11)?'再練 90 秒口述與獨立判讀。':
    !has(14)?'隔週請換至少 10 題複驗，目標答對 80%。':
    !has(12)?'請指導者直接觀察並回饋。':'可安排下一次混合複習。';
  return `<details id="weekly-tasks"><summary>練習與能力檢核<span>${weeklyCount(w.tasks)} / 6 項 · ${report.hours} 小時</span></summary>
    <div class="weekly-inset">
      <p class="weekly-note">自評不改變題庫統計。只用教學資料或模擬情境，臨床操作由院方授權及督導。</p>
      <div class="weekly-checklist">${six.map(([title,text,minutes],i)=>mark(i,`<b>${title} · 原排 ${minutes*report.hours} 分鐘</b>${esc(text)}`)).join('')}</div>
      <h3>90 秒口述 · ${oral} / 5</h3>
      ${checks.map((t,i)=>mark(i+6,t)).join('')}
      <h3>判讀與觀察</h3>
      ${mark(11,'能獨立描述影像或檢查資料，並解釋限制。')}
      ${mark(12,'指導者已直接觀察練習，並給予具體回饋。')}
      <h3>從本週末起算的複習日</h3>
      ${[1,7,28].map((n,i)=>mark(i+13,`${weeklyReviewDate(w.end,n)}　${['回想錯因','至少 10 道換題測驗達 80%','混合跨科案例，再做一次口述'][i]}`)).join('')}
      <p id="weekly-check" role="status" class="weekly-notice">${gate}</p>
      <p class="weekly-note">個人練習目標為首答至少 20 題達 80%（模擬週除外）、口述至少 4 項含最後 2 項、獨立判讀、隔週換題達標及督導回饋。這些提示不能代替正式評核。</p>
    </div>
  </details>`;
}
function weeklySchedulePanel(report,num){
  const rows=report.weeks.map((w,i)=>{
    const p=WEEKLY_PLAN[i];
    return `<li${num===w.week?' class="is-selected"':''}>
      <button type="button" data-action="weekly-go" data-value="${w.week}"${num===w.week?' aria-current="step"':''}>
        <span>${w.week}</span><span>${esc(p.topic)}<small>${w.start} · ${esc(p.domain)}${p.book?' · BCSC '+p.book:' · 模擬'}</small></span>
        <span>${weeklyCredit(w,p)} / ${p.total}<small>首答 ${weeklyAccuracy(w)}</small></span>
      </button></li>`;
  }).join('');
  const due=report.weeks.filter(w=>w.tasks||w.done).flatMap(w=>[1,7,28].map((n,i)=>({
    week:w.week,task:i+13,days:n,date:weeklyReviewDate(w.end,n),checked:w.tasks&(1<<(i+13))
  }))).filter(item=>!item.checked&&item.date<=report.today).sort((a,b)=>a.date.localeCompare(b.date));
  return `<details id="weekly-schedule"><summary>26 週課表與設定<span>全期練過 ${report.total.done} / 1,339 題</span></summary>
    <div class="weekly-inset">
      <div class="weekly-settings">
        <label>開始日 <input id="weekly-start" type="date" value="${report.start}" min="2000-01-01" max="2098-12-31" required></label>
        <label>每週 <select id="weekly-hours">${[3,6,8,10,12].map(h=>`<option value="${h}"${h===report.hours?' selected':''}>${h} 小時</option>`).join('')}</select></label>
      </div>
      <p class="weekly-note">調整開始日會按實際日期將作答與學習時間重新分週。手動檢核留在原週次。改變每週時數會重算每日預算。</p>
      <p>前 24 週涵蓋四庫 1,339 題，週報按作答日和題庫計算。每日排程另看各庫累計進度，已補的題目不再重排。最後兩週各練 50 題，可重用熟題。</p>
      ${due.length?`<h3>到期複驗</h3><div class="weekly-due">${due.map(d=>btn('第 '+d.week+' 週 ＋'+d.days+' 天','weekly-due',d.week+'|'+d.task,'small')).join('')}</div>`:''}
      <ol class="weekly-timeline">${rows}</ol>
      <h3>住院訓練與甄審</h3>
      <p>考前整理去識別的模擬成果與回饋。訓練中請和指導醫師核對輪訓、學習護照與正式評核。課表配額是個人練習建議。</p>
      <p class="weekly-due"><a href="https://www.oph.org.tw/upload/news/959/1002.pdf" target="_blank" rel="noopener noreferrer">眼科甄審原則</a><a href="https://www.mohw.gov.tw/dl-86773-af807c87-2fac-4c46-8113-07a4a94944b2.html" target="_blank" rel="noopener noreferrer">訓練課程基準</a><a href="https://www.oph.org.tw/news/index.php?type=3" target="_blank" rel="noopener noreferrer">醫學會公告</a></p>
    </div>
  </details>`;
}

function weeklyRerender(focus,opened,scroll=false){
  const panels=opened||['weekly-days','weekly-rationale','weekly-schedule','weekly-tasks','weekly-weak'].filter(id=>document.getElementById(id)?.open);
  render();
  for(const id of panels){
    const panel=document.getElementById(id);
    if(panel)panel.open=true;
  }
  const target=document.getElementById(focus);
  target?.focus?.({preventScroll:true});
  if(scroll)target?.scrollIntoView?.({block:'center'});
}
function weeklyChoose(num,focus='weekly-select'){
  if(num!==null&&(!Number.isInteger(num)||num<1||num>26))return;
  weeklyView.week=num;
  weeklyView.limit=8;
  weeklyView.scope='week';
  weeklyRerender(focus);
}
function weeklyPlanAction(a,v,b){
  if(SPEC.id!=='oph'||!a?.startsWith('weekly-'))return false;
  if(a.startsWith('weekly-history-'))studyHistoryPaint(a.slice('weekly-history-'.length),v);
  else if(a.startsWith('weekly-impact-'))weeklyImpactPaint(a.slice('weekly-impact-'.length),v);
  else if(a==='weekly-report-origin')weeklyReportOrigin(v);
  else if(a.startsWith('weekly-report-'))weeklyReportPaint(a.slice('weekly-report-'.length),v);
  else if(a==='weekly-timer')studyTimerAction(v);
  else if(a==='weekly-focus')dailyFocusOpen(v);
  else if(a.startsWith('weekly-manual-'))studyManualAction(a,v,b.dataset.at);
  else if(a==='weekly-open'){
    Object.assign(weeklyView,{week:null,scope:'week',limit:8});
    switchTab('progress');
  }else if(a==='weekly-current')weeklyChoose(null,'weekly-current');
  else if(a==='weekly-prev'||a==='weekly-next'){
    const num=(weeklyView.week||weeklyReport(weeklyDate()).current)+(a==='weekly-next'?1:-1);
    weeklyChoose(num,num===1||num===26?'weekly-select':a);
  }else if(a==='weekly-go'||a==='weekly-due'){
    const [num,task]=String(v).split('|').map(Number);
    if(!Number.isInteger(num)||num<1||num>26)return true;
    if(a==='weekly-due'&&![13,14,15].includes(task))return true;
    Object.assign(weeklyView,{week:num,scope:'week',limit:8});
    if(a==='weekly-due')weeklyRerender('weekly-task-'+task,['weekly-tasks'],true);
    else weeklyRerender('weekly-select',[],true);
  }else if(a==='weekly-scope'&&(v==='week'||v==='total')){
    weeklyView.scope=v;
    weeklyView.limit=8;
    weeklyRerender('weekly-scope-'+v);
  }else if(a==='weekly-more'){
    weeklyView.limit+=16;
    weeklyRerender('weekly-scope-'+weeklyView.scope);
  }else if(a==='weekly-daily'||a==='weekly-begin'){
    const r=weeklyReport(weeklyDate());
    if(v!==r.today||(weeklyView.week||r.current)!==r.current)weeklyChoose(null,'weekly-current');
    else if(a==='weekly-begin'){
      if(!entries['weekly:plan'])weeklySet({start:r.today});
      weeklyRerender('weekly-current');
    }else weeklyDailyStart(v);
  }else if(a==='weekly-adaptive'){
    const report=weeklyReport(weeklyDate());
    if(Number(v)!==report.current||(weeklyView.week||report.current)!==report.current)weeklyChoose(null,'weekly-current');
    else weeklyAdaptiveStart(Number(v));
  }else if(a==='weekly-practice'&&(WEEKLY_BANKS.includes(v)||v==='all-banks')){
    const w=weeklyView.week||weeklyReport(weeklyDate()).current;
    const book=WEEKLY_PLAN[w-1].book;
    weeklyPractice(v,v==='bcsc'&&book?'bcsc-s'+String(book).padStart(2,'0'):undefined,w);
  }else if(a==='weekly-review'){
    weeklyReview(v);
    if(S.tab==='quiz'&&weeklyIndex().has(v)){
      studyReviewId=studyCardId=v;
      studyActivityChanged();
    }
  }
  else return false;
  return true;
}
function weeklyPlanChange(el){
  if(el?.id==='impact-week-select'||el?.id==='impact-bank-select'){
    weeklyImpactPaint(el.id==='impact-week-select'?'week':'bank',el.value);
    return true;
  }
  if(el?.id==='report-week-select'||el?.id==='report-bank-select'){
    weeklyReportPaint(el.id==='report-week-select'?'week':'bank',el.value);
    return true;
  }
  if(el?.id==='history-week-select'){studyHistoryPaint('week',el.value);return true;}
  if(SPEC.id!=='oph'||!el?.id?.startsWith('weekly-'))return false;
  if(el.id==='weekly-select')weeklyChoose(Number(el.value));
  else if(el.id==='weekly-hours'||el.id==='weekly-start'){
    if(el.id==='weekly-hours')weeklySet({hours:Number(el.value)});
    else{
      if(el.validity&&!el.validity.valid){el.reportValidity?.();return true;}
      weeklySet({start:el.value});
      weeklyView.week=null;
    }
    weeklyRerender(el.id);
  }else{
    if(el.id.startsWith('weekly-daily-task-')&&el.dataset?.date!==weeklyDate()){
      weeklyChoose(null,'weekly-current');
      return true;
    }
    const match=/^weekly-(?:daily-)?task-(\d+)$/.exec(el.id);
    if(!match||Number(match[1])>15)return false;
    const r=weeklyReport(weeklyDate()),week=Number(el.dataset?.forWeek)||weeklyView.week||r.current;
    const w=r.weeks[week-1];
    if(!w)return false;
    const bit=1<<Number(match[1]);
    weeklySetTasks(week,el.checked?w.tasks|bit:w.tasks&~bit);
    weeklyRerender(el.id);
  }
  return true;
}
