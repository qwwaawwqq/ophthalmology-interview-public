if (document.currentScript.dataset.version === 'f797f516090d5a55') {
window.OphPageBoot.register('start',()=>{
(function startCourse(loadedCourse){
'use strict';
// Active specialty from scripts/specialty-registry.js (inlined as the specialty-boot script); without it the app is oph.
const SPEC=window.OphSpecialty||{id:'oph',label:'眼科',appTitle:'眼科甄選練習室',storePrefix:'oph-prep:',stateKey:'oph-prep:progress-v3',syncFile:'progress.json',formats:['ophthalmology-prep-progress-v1','ophthalmology-prep-progress-v2','ophthalmology-prep-progress-v3'],exportFormat:'ophthalmology-prep-progress-v3',defaultRepo:'ophthalmology-progress',exportName:'Ophthalmology_Progress_',dataId:'course-data',contentBase:'content/',query:''};
const D=loadedCourse||JSON.parse(document.getElementById(SPEC.dataId)?.textContent||'null');
if(SPEC.id!=='oph'&&!Array.isArray(D?.topics))return window.OphLoadSpecialty(D,startCourse);
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now=()=>new Date().toISOString();
const day=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const shortTitle=id=>D.topics.find(t=>t.id===id)?.title.split('：')[0]||id;
const navs=[['study','↻','今日複習'],['textbook','▥','原文書進階'],['cram','✦','共筆考前衝刺'],['today','◎','今日'],['notebook','▧','章節教材'],['quiz','▦','筆試練習'],['learn','▤','主動複習'],['interview','◷','面試演練'],['pbl','◈','PBL 情境'],['workflow','▥','臨床流程'],['advanced','◆','Hard｜臨床推理'],['workshop','◇','故事與證據'],['map','❖','知識地圖'],['plan','▣','每日計畫'],['tutor','✎','蘇格拉底家教'],['progress','◴','學習進度'],['links','☆','我的連結'],['schedule','▣','考試時程'],['sync','⇅','保存與同步'],['project','◉','甄試訓練日誌']];
const SPECIALTY_LIST=[['oph','眼科','./'],['ent','耳鼻喉科','./?s=ent'],['rad','放射診斷科','./?s=rad'],['nm','核子醫學科','./?s=nm'],['neuro','神經內科','./?s=neuro']];
const OPH_ONLY_TABS=new Set(['textbook','advanced','schedule','project']);
const tabAllowed=id=>SPEC.id==='oph'||!OPH_ONLY_TABS.has(id);
function applySpecialtyBranding(){document.title=SPEC.appTitle+' · 公開練習版';const brand=$('.brand strong');if(brand)brand.textContent=SPEC.appTitle;const foot=$('footer span');if(foot)foot.textContent=SPEC.id==='oph'?'眼科甄選練習室 · 公開練習版：個人經歷與研究結果請自行填寫；本版不包含原始共筆全文或私人附件。':SPEC.appTitle+' · 公開練習版：個人經歷與研究結果請自行填寫；本版僅收錄經核對之公開教材與考點，不包含未授權全文或私人附件。';if(SPEC.id!=='oph'){$('meta[name="description"]')?.setAttribute('content',SPEC.label+'筆試、主動回想與面試演練。');const mark=$('.brand-mark');if(mark)mark.innerHTML='<rect x="6" y="6" width="36" height="36" rx="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M24 14v20M14 24h20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>';}}
/* quiz-index:start */
const QUIZ_INDEX=[{"bankKind":"bcsc","bookId":"bcsc-s01","edition":"2024–2025","file":"content/quiz/bcsc-s01.json?v=32c3ae04af34786f","fallback":"content/textbook-depth/bcsc-s01.json?v=11e3c6ceb8641eca","rows":[["bcsc-s01-rq001",0],["bcsc-s01-rq002",0],["bcsc-s01-rq003",0],["bcsc-s01-rq004",0],["bcsc-s01-rq005",0],["bcsc-s01-rq006",0],["bcsc-s01-rq007",0],["bcsc-s01-rq008",0],["bcsc-s01-rq009",0],["bcsc-s01-rq010",0],["bcsc-s01-rq011",0],["bcsc-s01-rq012",0],["bcsc-s01-rq013",0],["bcsc-s01-rq014",0],["bcsc-s01-rq015",0],["bcsc-s01-rq016",0],["bcsc-s01-rq017",0],["bcsc-s01-rq018",0],["bcsc-s01-rq019",0],["bcsc-s01-rq020",0],["bcsc-s01-rq021",0],["bcsc-s01-rq022",0],["bcsc-s01-rq023",0],["bcsc-s01-rq024",0],["bcsc-s01-rq025",0],["bcsc-s01-rq026",0],["bcsc-s01-rq027",0],["bcsc-s01-rq028",0],["bcsc-s01-rq029",0],["bcsc-s01-rq030",0],["bcsc-s01-rq031",0],["bcsc-s01-rq032",0],["bcsc-s01-rq033",0],["bcsc-s01-rq034",0],["bcsc-s01-rq035",0],["bcsc-s01-rq036",0],["bcsc-s01-rq037",0],["bcsc-s01-rq038",0]]},{"bankKind":"bcsc","bookId":"bcsc-s02","edition":"2024–2025","file":"content/quiz/bcsc-s02.json?v=ed0c38ec885f768a","fallback":"content/textbook-depth/bcsc-s02.json?v=8378934e4a7fe1ca","rows":[["bcsc-s02-rq001",0],["bcsc-s02-rq002",0],["bcsc-s02-rq003",0],["bcsc-s02-rq004",0],["bcsc-s02-rq005",0],["bcsc-s02-rq006",0],["bcsc-s02-rq007",0],["bcsc-s02-rq008",0],["bcsc-s02-rq009",0],["bcsc-s02-rq010",0],["bcsc-s02-rq011",0],["bcsc-s02-rq012",0],["bcsc-s02-rq013",0],["bcsc-s02-rq014",0],["bcsc-s02-rq015",0],["bcsc-s02-rq016",0],["bcsc-s02-rq017",0],["bcsc-s02-rq018",0],["bcsc-s02-rq019",0],["bcsc-s02-rq020",0],["bcsc-s02-rq021",0],["bcsc-s02-rq022",0],["bcsc-s02-rq023",0],["bcsc-s02-rq024",0],["bcsc-s02-rq025",0],["bcsc-s02-rq026",0],["bcsc-s02-rq027",0],["bcsc-s02-rq028",0],["bcsc-s02-rq029",0],["bcsc-s02-rq030",0],["bcsc-s02-rq031",0],["bcsc-s02-rq032",0],["bcsc-s02-rq033",0],["bcsc-s02-rq034",0],["bcsc-s02-rq035",0],["bcsc-s02-rq036",0],["bcsc-s02-rq037",0],["bcsc-s02-rq038",0],["bcsc-s02-rq039",0],["bcsc-s02-rq040",0]]},{"bankKind":"bcsc","bookId":"bcsc-s03","edition":"2024–2025","file":"content/quiz/bcsc-s03.json?v=e0f6f2751852683c","fallback":"content/textbook-depth/bcsc-s03.json?v=ac09ec4e32d7eec1","rows":[["bcsc-s03-rq001",0],["bcsc-s03-rq002",0],["bcsc-s03-rq003",0],["bcsc-s03-rq004",0],["bcsc-s03-rq005",0],["bcsc-s03-rq006",0],["bcsc-s03-rq007",0],["bcsc-s03-rq008",0],["bcsc-s03-rq009",0],["bcsc-s03-rq010",0],["bcsc-s03-rq011",0],["bcsc-s03-rq012",0],["bcsc-s03-rq013",0],["bcsc-s03-rq014",0],["bcsc-s03-rq015",0],["bcsc-s03-rq016",0],["bcsc-s03-rq017",0],["bcsc-s03-rq018",0],["bcsc-s03-rq019",0],["bcsc-s03-rq020",0],["bcsc-s03-rq021",0],["bcsc-s03-rq022",0],["bcsc-s03-rq023",0],["bcsc-s03-rq024",0],["bcsc-s03-rq025",0],["bcsc-s03-rq026",0],["bcsc-s03-rq027",0],["bcsc-s03-rq028",0],["bcsc-s03-rq029",0],["bcsc-s03-rq030",0],["bcsc-s03-rq031",0],["bcsc-s03-rq032",0],["bcsc-s03-rq033",0],["bcsc-s03-rq034",0],["bcsc-s03-rq035",0],["bcsc-s03-ch002-iq001",0],["bcsc-s03-ch002-iq002",0],["bcsc-s03-ch002-iq003",0],["bcsc-s03-ch002-iq004",0],["bcsc-s03-ch002-iq005",0],["bcsc-s03-ch002-iq006",0],["bcsc-s03-ch003-iq001",0],["bcsc-s03-ch003-iq002",0],["bcsc-s03-ch003-iq003",0],["bcsc-s03-ch003-iq004",0],["bcsc-s03-ch003-iq005",0],["bcsc-s03-ch003-iq006",0],["bcsc-s03-ch004-iq001",0],["bcsc-s03-ch004-iq002",0],["bcsc-s03-ch004-iq003",0],["bcsc-s03-ch005-iq001",0],["bcsc-s03-ch005-iq002",0],["bcsc-s03-ch005-iq003",0],["bcsc-s03-ch005-iq004",0],["bcsc-s03-ch005-iq005",0],["bcsc-s03-ch005-iq006",0],["bcsc-s03-ch005-iq007",0],["bcsc-s03-ch005-iq008",0],["bcsc-s03-ch005-iq009",0],["bcsc-s03-ch005-iq010",0],["bcsc-s03-ch005-iq011",0],["bcsc-s03-ch005-iq012",0],["bcsc-s03-ch006-iq001",0],["bcsc-s03-ch006-iq002",0],["bcsc-s03-ch006-iq003",0],["bcsc-s03-ch006-iq004",0],["bcsc-s03-ch006-iq005",0],["bcsc-s03-ch006-iq006",0],["bcsc-s03-ch007-iq001",0],["bcsc-s03-ch007-iq002",0],["bcsc-s03-ch007-iq003",0],["bcsc-s03-ch007-iq004",0],["bcsc-s03-ch007-iq005",0],["bcsc-s03-ch008-iq001",0],["bcsc-s03-ch008-iq002",0],["bcsc-s03-ch008-iq003",0],["bcsc-s03-ch008-iq004",0],["bcsc-s03-ch008-iq005",0],["bcsc-s03-ch009-iq001",0],["bcsc-s03-ch009-iq002",0],["bcsc-s03-ch009-iq003",0],["bcsc-s03-ch009-iq004",0],["bcsc-s03-ch009-iq005",0],["bcsc-s03-ch009-iq006",0],["bcsc-s03-ch010-iq001",0],["bcsc-s03-ch010-iq002",0],["bcsc-s03-ch010-iq003",0]]},{"bankKind":"bcsc","bookId":"bcsc-s04","edition":"2024–2025","file":"content/quiz/bcsc-s04.json?v=ab94a561240de08c","fallback":"content/textbook-depth/bcsc-s04.json?v=9810e0805831b042","rows":[["bcsc-s04-rq001",0],["bcsc-s04-rq002",0],["bcsc-s04-rq003",0],["bcsc-s04-rq004",0],["bcsc-s04-rq005",0],["bcsc-s04-rq006",0],["bcsc-s04-rq007",0],["bcsc-s04-rq008",0],["bcsc-s04-rq009",0],["bcsc-s04-rq010",0],["bcsc-s04-rq011",0],["bcsc-s04-rq012",0],["bcsc-s04-rq013",0],["bcsc-s04-rq014",0],["bcsc-s04-rq015",0],["bcsc-s04-rq016",0],["bcsc-s04-rq017",0],["bcsc-s04-rq018",0],["bcsc-s04-rq019",0],["bcsc-s04-rq020",0],["bcsc-s04-rq021",0],["bcsc-s04-rq022",0],["bcsc-s04-rq023",0],["bcsc-s04-rq024",0],["bcsc-s04-rq025",0],["bcsc-s04-rq026",0],["bcsc-s04-rq027",0],["bcsc-s04-rq028",0],["bcsc-s04-rq029",0],["bcsc-s04-rq030",0],["bcsc-s04-rq031",0],["bcsc-s04-rq032",0],["bcsc-s04-rq033",0],["bcsc-s04-rq034",0],["bcsc-s04-rq035",0],["bcsc-s04-rq036",0]]},{"bankKind":"bcsc","bookId":"bcsc-s05","edition":"2024–2025","file":"content/quiz/bcsc-s05.json?v=d5276851780f51cd","fallback":"content/textbook-depth/bcsc-s05.json?v=8cc154f2d8aefda7","rows":[["bcsc-s05-rq001",0],["bcsc-s05-rq002",0],["bcsc-s05-rq003",0],["bcsc-s05-rq004",0],["bcsc-s05-rq005",0],["bcsc-s05-rq006",0],["bcsc-s05-rq007",0],["bcsc-s05-rq008",0],["bcsc-s05-rq009",0],["bcsc-s05-rq010",0],["bcsc-s05-rq011",0],["bcsc-s05-rq012",0],["bcsc-s05-rq013",0],["bcsc-s05-rq014",0],["bcsc-s05-rq015",0],["bcsc-s05-rq016",0],["bcsc-s05-rq017",0],["bcsc-s05-rq018",0],["bcsc-s05-rq019",0],["bcsc-s05-rq020",0],["bcsc-s05-rq021",0],["bcsc-s05-rq022",0],["bcsc-s05-rq023",0],["bcsc-s05-rq024",0],["bcsc-s05-rq025",0],["bcsc-s05-rq026",0],["bcsc-s05-rq027",0],["bcsc-s05-rq028",0],["bcsc-s05-rq029",0],["bcsc-s05-rq030",0],["bcsc-s05-rq031",0],["bcsc-s05-rq032",0],["bcsc-s05-rq033",0],["bcsc-s05-rq034",0],["bcsc-s05-rq035",0],["bcsc-s05-rq036",0],["bcsc-s05-rq037",0],["bcsc-s05-rq038",0],["bcsc-s05-rq039",0],["bcsc-s05-rq040",0]]},{"bankKind":"bcsc","bookId":"bcsc-s06","edition":"2024–2025","file":"content/quiz/bcsc-s06.json?v=2ff3a7ec1f71f9d3","fallback":"content/textbook-depth/bcsc-s06.json?v=c36e2f7d7d0c5607","rows":[["bcsc-s06-rq001",3],["bcsc-s06-rq002",2],["bcsc-s06-rq003",1],["bcsc-s06-rq004",0],["bcsc-s06-rq005",3],["bcsc-s06-rq006",2],["bcsc-s06-rq007",1],["bcsc-s06-rq008",0],["bcsc-s06-rq009",3],["bcsc-s06-rq010",2],["bcsc-s06-rq011",1],["bcsc-s06-rq012",0],["bcsc-s06-rq013",3],["bcsc-s06-rq014",2],["bcsc-s06-rq015",1],["bcsc-s06-rq016",0],["bcsc-s06-rq017",3],["bcsc-s06-rq018",2],["bcsc-s06-rq019",1],["bcsc-s06-rq020",0],["bcsc-s06-rq021",3],["bcsc-s06-rq022",2],["bcsc-s06-rq023",1],["bcsc-s06-rq024",0],["bcsc-s06-rq025",3],["bcsc-s06-rq026",2],["bcsc-s06-rq027",1],["bcsc-s06-rq028",0],["bcsc-s06-rq029",3],["bcsc-s06-rq030",2],["bcsc-s06-rq031",1],["bcsc-s06-rq032",0],["bcsc-s06-rq033",3],["bcsc-s06-rq034",2],["bcsc-s06-rq035",1],["bcsc-s06-rq036",0],["bcsc-s06-rq037",3],["bcsc-s06-rq038",2],["bcsc-s06-rq039",1],["bcsc-s06-rq040",0],["bcsc-s06-rq041",3],["bcsc-s06-rq042",2],["bcsc-s06-rq043",1],["bcsc-s06-rq044",0]]},{"bankKind":"bcsc","bookId":"bcsc-s07","edition":"2024–2025","file":"content/quiz/bcsc-s07.json?v=13c1b6f6b0a79234","fallback":"content/textbook-depth/bcsc-s07.json?v=62559f8a4b755f87","rows":[["bcsc-s07-rq001",3],["bcsc-s07-rq002",2],["bcsc-s07-rq003",1],["bcsc-s07-rq004",0],["bcsc-s07-rq005",3],["bcsc-s07-rq006",2],["bcsc-s07-rq007",1],["bcsc-s07-rq008",0],["bcsc-s07-rq009",3],["bcsc-s07-rq010",2],["bcsc-s07-rq011",1],["bcsc-s07-rq012",0],["bcsc-s07-rq013",3],["bcsc-s07-rq014",2],["bcsc-s07-rq015",1],["bcsc-s07-rq016",0],["bcsc-s07-rq017",3],["bcsc-s07-rq018",2],["bcsc-s07-rq019",1],["bcsc-s07-rq020",0],["bcsc-s07-rq021",3],["bcsc-s07-rq022",2],["bcsc-s07-rq023",1],["bcsc-s07-rq024",0],["bcsc-s07-rq025",3],["bcsc-s07-rq026",2],["bcsc-s07-rq027",1],["bcsc-s07-rq028",0],["bcsc-s07-rq029",3],["bcsc-s07-rq030",2]]},{"bankKind":"bcsc","bookId":"bcsc-s08","edition":"2024–2025","file":"content/quiz/bcsc-s08.json?v=104fd4004bb6adec","fallback":"content/textbook-depth/bcsc-s08.json?v=746288969b14e889","rows":[["bcsc-s08-rq001",3],["bcsc-s08-rq002",2],["bcsc-s08-rq003",1],["bcsc-s08-rq004",0],["bcsc-s08-rq005",3],["bcsc-s08-rq006",2],["bcsc-s08-rq007",1],["bcsc-s08-rq008",0],["bcsc-s08-rq009",3],["bcsc-s08-rq010",2],["bcsc-s08-rq011",1],["bcsc-s08-rq012",0],["bcsc-s08-rq013",3],["bcsc-s08-rq014",2],["bcsc-s08-rq015",1],["bcsc-s08-rq016",0],["bcsc-s08-rq017",3],["bcsc-s08-rq018",2],["bcsc-s08-rq019",1],["bcsc-s08-rq020",0],["bcsc-s08-rq021",3],["bcsc-s08-rq022",2],["bcsc-s08-rq023",1],["bcsc-s08-rq024",0],["bcsc-s08-rq025",3],["bcsc-s08-rq026",2],["bcsc-s08-rq027",1],["bcsc-s08-rq028",0],["bcsc-s08-rq029",3],["bcsc-s08-rq030",2],["bcsc-s08-rq031",1],["bcsc-s08-rq032",0],["bcsc-s08-rq033",3],["bcsc-s08-rq034",2],["bcsc-s08-rq035",1],["bcsc-s08-rq036",0],["bcsc-s08-rq037",3],["bcsc-s08-rq038",2],["bcsc-s08-rq039",1],["bcsc-s08-rq040",0],["bcsc-s08-rq041",3]]},{"bankKind":"bcsc","bookId":"bcsc-s09","edition":"2024–2025","file":"content/quiz/bcsc-s09.json?v=a36d5301b620b6fe","fallback":"content/textbook-depth/bcsc-s09.json?v=b038bfebdbcb1bf0","rows":[["bcsc-s09-rq001",3],["bcsc-s09-rq002",2],["bcsc-s09-rq003",1],["bcsc-s09-rq004",0],["bcsc-s09-rq005",3],["bcsc-s09-rq006",2],["bcsc-s09-rq007",1],["bcsc-s09-rq008",0],["bcsc-s09-rq009",3],["bcsc-s09-rq010",2],["bcsc-s09-rq011",1],["bcsc-s09-rq012",0],["bcsc-s09-rq013",3],["bcsc-s09-rq014",2],["bcsc-s09-rq015",1],["bcsc-s09-rq016",0],["bcsc-s09-rq017",3],["bcsc-s09-rq018",2],["bcsc-s09-rq019",1],["bcsc-s09-rq020",0],["bcsc-s09-rq021",3],["bcsc-s09-rq022",2],["bcsc-s09-rq023",1],["bcsc-s09-rq024",0],["bcsc-s09-rq025",3],["bcsc-s09-rq026",2],["bcsc-s09-rq027",1],["bcsc-s09-rq028",0],["bcsc-s09-rq029",3],["bcsc-s09-rq030",2],["bcsc-s09-rq031",1],["bcsc-s09-rq032",0],["bcsc-s09-rq033",3],["bcsc-s09-rq034",2],["bcsc-s09-rq035",1],["bcsc-s09-rq036",0]]},{"bankKind":"bcsc","bookId":"bcsc-s10","edition":"2024–2025","file":"content/quiz/bcsc-s10.json?v=5de770588b06a130","fallback":"content/textbook-depth/bcsc-s10.json?v=371a3daed7c7ee52","rows":[["bcsc-s10-rq001",3],["bcsc-s10-rq002",2],["bcsc-s10-rq003",1],["bcsc-s10-rq004",0],["bcsc-s10-rq005",3],["bcsc-s10-rq006",2],["bcsc-s10-rq007",1],["bcsc-s10-rq008",0],["bcsc-s10-rq009",3],["bcsc-s10-rq010",2],["bcsc-s10-rq011",1],["bcsc-s10-rq012",0],["bcsc-s10-rq013",3],["bcsc-s10-rq014",2],["bcsc-s10-rq015",1],["bcsc-s10-rq016",0],["bcsc-s10-rq017",3],["bcsc-s10-rq018",2],["bcsc-s10-rq019",1],["bcsc-s10-rq020",0],["bcsc-s10-rq021",3],["bcsc-s10-rq022",2],["bcsc-s10-rq023",1],["bcsc-s10-rq024",0],["bcsc-s10-rq025",3],["bcsc-s10-rq026",2],["bcsc-s10-rq027",1],["bcsc-s10-rq028",0],["bcsc-s10-rq029",3],["bcsc-s10-rq030",2],["bcsc-s10-rq031",1],["bcsc-s10-rq032",0]]},{"bankKind":"bcsc","bookId":"bcsc-s11","edition":"2024–2025","file":"content/quiz/bcsc-s11.json?v=e7785eca5b7890a1","fallback":"content/textbook-depth/bcsc-s11.json?v=6d40bb61fd884e81","rows":[["bcsc-s11-rq001",3],["bcsc-s11-rq002",2],["bcsc-s11-rq003",1],["bcsc-s11-rq004",0],["bcsc-s11-rq005",3],["bcsc-s11-rq006",2],["bcsc-s11-rq007",1],["bcsc-s11-rq008",0],["bcsc-s11-rq009",3],["bcsc-s11-rq010",2],["bcsc-s11-rq011",1],["bcsc-s11-rq012",0],["bcsc-s11-rq013",3],["bcsc-s11-rq014",2],["bcsc-s11-rq015",1],["bcsc-s11-rq016",0],["bcsc-s11-rq017",3],["bcsc-s11-rq018",2],["bcsc-s11-rq019",1],["bcsc-s11-rq020",0],["bcsc-s11-rq021",3],["bcsc-s11-rq022",2],["bcsc-s11-rq023",1],["bcsc-s11-rq024",0],["bcsc-s11-rq025",3],["bcsc-s11-rq026",2],["bcsc-s11-rq027",1],["bcsc-s11-rq028",0],["bcsc-s11-rq029",3],["bcsc-s11-rq030",2]]},{"bankKind":"bcsc","bookId":"bcsc-s12","edition":"2024–2025","file":"content/quiz/bcsc-s12.json?v=6b22e689c943e562","fallback":"content/textbook-depth/bcsc-s12.json?v=1ded42ebe73ed994","rows":[["bcsc-s12-rq001",0],["bcsc-s12-rq002",0],["bcsc-s12-rq003",0],["bcsc-s12-rq004",0],["bcsc-s12-rq005",0],["bcsc-s12-rq006",0],["bcsc-s12-rq007",0],["bcsc-s12-rq008",0],["bcsc-s12-rq009",0],["bcsc-s12-rq010",0],["bcsc-s12-rq011",0],["bcsc-s12-rq012",0],["bcsc-s12-rq013",0],["bcsc-s12-rq014",0],["bcsc-s12-rq015",0],["bcsc-s12-rq016",0],["bcsc-s12-rq017",0],["bcsc-s12-rq018",0],["bcsc-s12-rq019",0],["bcsc-s12-rq020",0],["bcsc-s12-rq021",0],["bcsc-s12-rq022",0],["bcsc-s12-rq023",0],["bcsc-s12-rq024",0],["bcsc-s12-rq025",0],["bcsc-s12-rq026",0],["bcsc-s12-rq027",0],["bcsc-s12-rq028",0],["bcsc-s12-rq029",0],["bcsc-s12-rq030",0],["bcsc-s12-rq031",0],["bcsc-s12-rq032",0],["bcsc-s12-rq033",0],["bcsc-s12-rq034",0],["bcsc-s12-rq035",0],["bcsc-s12-rq036",0],["bcsc-s12-rq037",0],["bcsc-s12-rq038",0],["bcsc-s12-rq039",0],["bcsc-s12-rq040",0],["bcsc-s12-rq041",0],["bcsc-s12-rq042",0],["bcsc-s12-rq043",0],["bcsc-s12-rq044",0],["bcsc-s12-rq045",0],["bcsc-s12-rq046",0]]},{"bankKind":"bcsc","bookId":"bcsc-s13","edition":"2024–2025","file":"content/quiz/bcsc-s13.json?v=c2616b8d8281fe0f","fallback":"content/textbook-depth/bcsc-s13.json?v=523090a95e6bb679","rows":[["bcsc-s13-rq001",0],["bcsc-s13-rq002",0],["bcsc-s13-rq003",0],["bcsc-s13-rq004",0],["bcsc-s13-rq005",0],["bcsc-s13-rq006",0],["bcsc-s13-rq007",0],["bcsc-s13-rq008",0],["bcsc-s13-rq009",0],["bcsc-s13-rq010",0],["bcsc-s13-rq011",0],["bcsc-s13-rq012",0],["bcsc-s13-rq013",0],["bcsc-s13-rq014",0],["bcsc-s13-rq015",0],["bcsc-s13-rq016",0],["bcsc-s13-rq017",0],["bcsc-s13-rq018",0],["bcsc-s13-rq019",0],["bcsc-s13-rq020",0],["bcsc-s13-rq021",0],["bcsc-s13-rq022",0],["bcsc-s13-rq023",0],["bcsc-s13-rq024",0],["bcsc-s13-rq025",0],["bcsc-s13-rq026",0],["bcsc-s13-rq027",0],["bcsc-s13-rq028",0],["bcsc-s13-rq029",0],["bcsc-s13-rq030",0],["bcsc-s13-rq031",0],["bcsc-s13-rq032",0],["bcsc-s13-rq033",0],["bcsc-s13-rq034",0],["bcsc-s13-rq035",0],["bcsc-s13-rq036",0],["bcsc-s13-rq037",0],["bcsc-s13-rq038",0],["bcsc-s13-rq039",0],["bcsc-s13-rq040",0]]},{"bankKind":"hard","file":"content/textbook-depth/advanced-practice.json?v=c8ba976f770f15bd","rows":[["extra-20261022-q013",1,"bcsc-s13","cornea-uveitis"],["extra-20261022-q014",2,"bcsc-s05","neuro-pupils"],["extra-20261022-q016",1,"bcsc-s03","optics-biometry"],["extra-20261022-q017",1,"bcsc-s11","optics-biometry"],["extra-20261022-q018",2,"bcsc-s09","retina"],["extra-20261022-q019",1,"bcsc-s10","glaucoma"],["extra-20261022-q021",3,"bcsc-s06","peds-strabismus"],["extra-20261022-q022",2,"bcsc-s06","peds-strabismus"],["extra-20261022-q027",3,"bcsc-s12","retina"],["extra-20261022-q028",0,"bcsc-s05","neuro-pupils"],["extra-20261022-q029",1,"bcsc-s09","cornea-uveitis"],["extra-20261022-q023",1,"bcsc-s07","orbit-trauma"],["extra-20261022-q024",0,"bcsc-s07","orbit-trauma"],["extra-20261022-q025",3,"bcsc-s12","diagnostics-systemic"],["extra-20261022-q031",3,"bcsc-s12","retina"],["extra-20261022-q033",1,"bcsc-s05","neuro-pupils"],["extra-20261022-q034",2,"bcsc-s09","cornea-uveitis"],["extra-20261022-q037",1,"bcsc-s09","diagnostics-systemic"],["extra-20261022-q032",0,"bcsc-s12","retina"],["extra-20261022-q039",1,"bcsc-s11","optics-biometry"],["extra-20261022-q040",2,"bcsc-s10","glaucoma"],["extra-20261022-q041",0,"bcsc-s10","glaucoma"],["extra-20261022-q042",0,"bcsc-s08","cornea-uveitis"],["extra-20261022-q043",2,"bcsc-s08","cornea-uveitis"],["extra-20261022-q044",3,"bcsc-s12","retina"],["extra-20261022-q045",1,"bcsc-s12","retina"],["extra-20261022-q046",2,"bcsc-s05","neuro-pupils"],["extra-20261022-q047",0,"bcsc-s05","neuro-pupils"],["extra-20261022-q048",3,"bcsc-s09","cornea-uveitis"],["extra-20261022-q049",1,"bcsc-s09","cornea-uveitis"],["extra-20261022-q050",0,"bcsc-s08","optics-biometry"],["extra-20261022-q051",2,"bcsc-s11","optics-biometry"],["extra-20261022-q052",3,"bcsc-s07","orbit-trauma"],["extra-20261022-q053",1,"bcsc-s07","orbit-trauma"],["extra-20261022-q054",1,"bcsc-s06","peds-strabismus"],["extra-20261022-q055",0,"bcsc-s06","peds-strabismus"],["extra-20261022-q056",0,"bcsc-s01","diagnostics-systemic"],["extra-20261022-q057",1,"bcsc-s01","diagnostics-systemic"],["extra-20261022-q058",2,"bcsc-s02","glaucoma"],["extra-20261022-q059",1,"bcsc-s02","diagnostics-systemic"],["extra-20261022-q060",0,"bcsc-s03","optics-biometry"],["extra-20261022-q061",1,"bcsc-s03","optics-biometry"],["extra-20261022-q062",2,"bcsc-s03","optics-biometry"],["extra-20261022-q063",1,"bcsc-s04","diagnostics-systemic"],["extra-20261022-q064",2,"bcsc-s04","cornea-uveitis"],["extra-20261022-q065",3,"bcsc-s05","neuro-pupils"],["extra-20261022-q066",0,"bcsc-s05","neuro-pupils"],["extra-20261022-q067",3,"bcsc-s05","neuro-pupils"],["extra-20261022-q068",0,"bcsc-s06","peds-strabismus"],["extra-20261022-q069",2,"bcsc-s06","peds-strabismus"],["extra-20261022-q070",3,"bcsc-s06","peds-strabismus"],["extra-20261022-q071",1,"bcsc-s07","orbit-trauma"],["extra-20261022-q072",3,"bcsc-s07","orbit-trauma"],["extra-20261022-q073",0,"bcsc-s07","orbit-trauma"],["extra-20261022-q074",0,"bcsc-s08","cornea-uveitis"],["extra-20261022-q075",1,"bcsc-s08","cornea-uveitis"],["extra-20261022-q076",2,"bcsc-s08","cornea-uveitis"],["extra-20261022-q077",1,"bcsc-s09","cornea-uveitis"],["extra-20261022-q078",2,"bcsc-s09","cornea-uveitis"],["extra-20261022-q079",0,"bcsc-s09","cornea-uveitis"],["extra-20261022-q080",3,"bcsc-s10","glaucoma"],["extra-20261022-q081",3,"bcsc-s10","glaucoma"],["extra-20261022-q082",1,"bcsc-s10","glaucoma"],["extra-20261022-q083",2,"bcsc-s11","optics-biometry"],["extra-20261022-q084",2,"bcsc-s11","optics-biometry"],["extra-20261022-q085",3,"bcsc-s11","optics-biometry"],["extra-20261022-q086",0,"bcsc-s12","retina"],["extra-20261022-q087",3,"bcsc-s12","retina"],["extra-20261022-q088",1,"bcsc-s12","retina"],["extra-20261022-q089",2,"bcsc-s13","cornea-uveitis"],["extra-20261022-q090",0,"bcsc-s13","cornea-uveitis"],["extra-20261022-q091",1,"bcsc-s13","optics-biometry"],["extra-20261022-q092",0,"bcsc-s01","diagnostics-systemic"],["extra-20261022-q093",1,"bcsc-s01","diagnostics-systemic"],["extra-20261022-q094",2,"bcsc-s01","diagnostics-systemic"],["extra-20261022-q095",3,"bcsc-s01","diagnostics-systemic"],["extra-20261022-q096",1,"bcsc-s02","cornea-uveitis"],["extra-20261022-q097",2,"bcsc-s02","retina"],["extra-20261022-q098",3,"bcsc-s02","retina"],["extra-20261022-q099",0,"bcsc-s02","cornea-uveitis"],["extra-20261022-q100",2,"bcsc-s03","optics-biometry"],["extra-20261022-q101",3,"bcsc-s03","optics-biometry"],["extra-20261022-q102",0,"bcsc-s03","optics-biometry"],["extra-20261022-q103",1,"bcsc-s03","optics-biometry"],["extra-20261022-q104",0,"bcsc-s04","diagnostics-systemic"],["extra-20261022-q105",1,"bcsc-s04","retina"],["extra-20261022-q106",2,"bcsc-s04","cornea-uveitis"],["extra-20261022-q107",3,"bcsc-s04","retina"],["extra-20261022-q108",0,"bcsc-s04","cornea-uveitis"],["extra-20261022-q109",1,"bcsc-s05","neuro-pupils"],["extra-20261022-q110",2,"bcsc-s05","neuro-pupils"],["extra-20261022-q111",3,"bcsc-s05","neuro-pupils"],["extra-20261022-q112",0,"bcsc-s05","neuro-pupils"],["extra-20261022-q113",1,"bcsc-s05","neuro-pupils"],["extra-20261022-q114",2,"bcsc-s05","neuro-pupils"],["extra-20261022-q115",3,"bcsc-s05","neuro-pupils"],["extra-20261022-q116",0,"bcsc-s06","peds-strabismus"],["extra-20261022-q117",1,"bcsc-s06","peds-strabismus"],["extra-20261022-q118",2,"bcsc-s06","peds-strabismus"],["extra-20261022-q119",3,"bcsc-s06","peds-strabismus"],["extra-20261022-q120",0,"bcsc-s06","peds-strabismus"],["extra-20261022-q121",1,"bcsc-s06","peds-strabismus"],["extra-20261022-q122",2,"bcsc-s07","orbit-trauma"],["extra-20261022-q123",3,"bcsc-s07","orbit-trauma"],["extra-20261022-q124",0,"bcsc-s07","orbit-trauma"],["extra-20261022-q125",1,"bcsc-s07","orbit-trauma"],["extra-20261022-q126",2,"bcsc-s07","orbit-trauma"],["extra-20261022-q127",3,"bcsc-s07","orbit-trauma"],["extra-20261022-q128",1,"bcsc-s08","cornea-uveitis"],["extra-20261022-q129",2,"bcsc-s08","cornea-uveitis"],["extra-20261022-q130",3,"bcsc-s08","cornea-uveitis"],["extra-20261022-q131",0,"bcsc-s08","cornea-uveitis"],["extra-20261022-q132",2,"bcsc-s08","cornea-uveitis"],["extra-20261022-q133",3,"bcsc-s08","cornea-uveitis"],["extra-20261022-q134",0,"bcsc-s09","cornea-uveitis"],["extra-20261022-q135",1,"bcsc-s09","cornea-uveitis"],["extra-20261022-q136",2,"bcsc-s09","cornea-uveitis"],["extra-20261022-q137",3,"bcsc-s09","cornea-uveitis"],["extra-20261022-q138",0,"bcsc-s09","cornea-uveitis"],["extra-20261022-q139",1,"bcsc-s09","cornea-uveitis"],["extra-20261022-q140",1,"bcsc-s10","glaucoma"],["extra-20261022-q141",3,"bcsc-s10","glaucoma"],["extra-20261022-q142",0,"bcsc-s10","glaucoma"],["extra-20261022-q143",2,"bcsc-s10","glaucoma"],["extra-20261022-q144",1,"bcsc-s10","glaucoma"],["extra-20261022-q145",3,"bcsc-s10","glaucoma"],["extra-20261022-q146",0,"bcsc-s11","optics-biometry"],["extra-20261022-q147",2,"bcsc-s11","optics-biometry"],["extra-20261022-q148",1,"bcsc-s11","optics-biometry"],["extra-20261022-q149",0,"bcsc-s11","optics-biometry"],["extra-20261022-q150",3,"bcsc-s11","optics-biometry"],["extra-20261022-q151",2,"bcsc-s11","optics-biometry"],["extra-20261022-q152",0,"bcsc-s12","retina"],["extra-20261022-q153",1,"bcsc-s12","retina"],["extra-20261022-q154",2,"bcsc-s12","retina"],["extra-20261022-q155",3,"bcsc-s12","retina"],["extra-20261022-q156",0,"bcsc-s12","retina"],["extra-20261022-q157",1,"bcsc-s12","retina"],["extra-20261022-q158",2,"bcsc-s12","retina"],["extra-20261022-q159",3,"bcsc-s13","optics-biometry"],["extra-20261022-q160",0,"bcsc-s13","cornea-uveitis"],["extra-20261022-q161",1,"bcsc-s13","cornea-uveitis"],["extra-20261022-q162",2,"bcsc-s13","cornea-uveitis"],["extra-20261022-q163",3,"bcsc-s13","optics-biometry"]]},{"bankKind":"extra","file":"content/textbook-depth/additional-practice.json?v=4236e73fd172e9db","rows":[["extra-20261020-q001",0,"bcsc-s06",null],["extra-20261020-q002",3,"bcsc-s06",null],["extra-20261020-q003",2,"bcsc-s06",null],["extra-20261020-q004",1,"bcsc-s06",null],["extra-20261020-q005",0,"bcsc-s06",null],["extra-20261020-q006",3,"bcsc-s06",null],["extra-20261020-q007",2,"bcsc-s12",null],["extra-20261020-q008",1,"bcsc-s12",null],["extra-20261020-q009",0,"bcsc-s12",null],["extra-20261020-q010",3,"bcsc-s12",null],["extra-20261020-q011",2,"bcsc-s12",null],["extra-20261020-q012",1,"bcsc-s12",null],["extra-20261020-q013",0,"bcsc-s10",null],["extra-20261020-q014",3,"bcsc-s10",null],["extra-20261020-q015",2,"bcsc-s10",null],["extra-20261020-q016",1,"bcsc-s10",null],["extra-20261020-q017",0,"bcsc-s08",null],["extra-20261020-q018",3,"bcsc-s08",null],["extra-20261020-q019",2,"bcsc-s08",null],["extra-20261020-q020",1,"bcsc-s08",null],["extra-20261020-q021",0,"bcsc-s06",null],["extra-20261020-q022",3,"bcsc-s06",null],["extra-20261020-q023",2,"bcsc-s06",null],["extra-20261020-q024",1,"bcsc-s06",null],["extra-20261020-q025",0,"bcsc-s06",null],["extra-20261020-q026",3,"bcsc-s06",null],["extra-20261020-q027",2,"bcsc-s08",null],["extra-20261020-q028",1,"bcsc-s08",null],["extra-20261020-q029",0,"bcsc-s08",null],["extra-20261020-q030",3,"bcsc-s08",null],["extra-20261020-q031",2,"bcsc-s08",null],["extra-20261020-q032",1,"bcsc-s08",null],["extra-20261020-q033",0,"bcsc-s10",null],["extra-20261020-q034",3,"bcsc-s10",null],["extra-20261020-q035",2,"bcsc-s10",null],["extra-20261020-q036",1,"bcsc-s10",null],["extra-20261020-q037",0,"bcsc-s10",null],["extra-20261020-q038",3,"bcsc-s10",null],["extra-20261020-q039",2,"bcsc-s09",null],["extra-20261020-q040",1,"bcsc-s09",null],["extra-20261020-q041",0,"bcsc-s08",null],["extra-20261020-q042",3,"bcsc-s08",null],["extra-20261020-q043",2,"bcsc-s08",null],["extra-20261020-q044",1,"bcsc-s08",null],["extra-20261020-q045",0,"bcsc-s10",null],["extra-20261020-q046",3,"bcsc-s10",null],["extra-20261020-q047",2,"bcsc-s10",null],["extra-20261020-q048",1,"bcsc-s10",null],["extra-20261020-q049",0,"bcsc-s12",null],["extra-20261020-q050",3,"bcsc-s12",null],["extra-20261020-q051",2,"bcsc-s12",null],["extra-20261020-q052",1,"bcsc-s12",null],["extra-20261020-q053",0,"bcsc-s12",null],["extra-20261020-q054",3,"bcsc-s12",null],["extra-20261020-q055",2,"bcsc-s12",null],["extra-20261020-q056",1,"bcsc-s12",null],["extra-20261020-q057",0,"bcsc-s12",null],["extra-20261020-q058",3,"bcsc-s12",null],["extra-20261020-q059",2,"bcsc-s12",null],["extra-20261020-q060",1,"bcsc-s12",null],["extra-20261020-q061",0,"bcsc-s01",null],["extra-20261020-q062",3,"bcsc-s01",null],["extra-20261020-q063",2,"bcsc-s01",null],["extra-20261020-q064",1,"bcsc-s01",null],["extra-20261020-q065",0,"bcsc-s02",null],["extra-20261020-q066",3,"bcsc-s02",null],["extra-20261020-q067",2,"bcsc-s02",null],["extra-20261020-q068",1,"bcsc-s02",null],["extra-20261020-q069",0,"bcsc-s03",null],["extra-20261020-q070",3,"bcsc-s03",null],["extra-20261020-q071",2,"bcsc-s03",null],["extra-20261020-q072",1,"bcsc-s03",null],["extra-20261020-q073",0,"bcsc-s03",null],["extra-20261020-q074",3,"bcsc-s03",null],["extra-20261020-q075",2,"bcsc-s03",null],["extra-20261020-q076",1,"bcsc-s03",null],["extra-20261020-q077",0,"bcsc-s04",null],["extra-20261020-q078",3,"bcsc-s04",null],["extra-20261020-q079",2,"bcsc-s04",null],["extra-20261020-q080",1,"bcsc-s04",null],["extra-20261020-q081",0,"bcsc-s05",null],["extra-20261020-q082",3,"bcsc-s05",null],["extra-20261020-q083",2,"bcsc-s05",null],["extra-20261020-q084",1,"bcsc-s05",null],["extra-20261020-q085",0,"bcsc-s05",null],["extra-20261020-q086",3,"bcsc-s05",null],["extra-20261020-q087",2,"bcsc-s05",null],["extra-20261020-q088",1,"bcsc-s05",null],["extra-20261020-q089",0,"bcsc-s05",null],["extra-20261020-q090",3,"bcsc-s05",null],["extra-20261020-q091",2,"bcsc-s05",null],["extra-20261020-q092",1,"bcsc-s05",null],["extra-20261020-q093",0,"bcsc-s05",null],["extra-20261020-q094",3,"bcsc-s05",null],["extra-20261020-q095",2,"bcsc-s07",null],["extra-20261020-q096",1,"bcsc-s07",null],["extra-20261020-q097",0,"bcsc-s07",null],["extra-20261020-q098",3,"bcsc-s07",null],["extra-20261020-q099",2,"bcsc-s07",null],["extra-20261020-q100",1,"bcsc-s07",null],["extra-20261020-q101",0,"bcsc-s09",null],["extra-20261020-q102",3,"bcsc-s09",null],["extra-20261020-q103",2,"bcsc-s09",null],["extra-20261020-q104",1,"bcsc-s09",null],["extra-20261020-q105",0,"bcsc-s09",null],["extra-20261020-q106",3,"bcsc-s09",null],["extra-20261020-q107",2,"bcsc-s09",null],["extra-20261020-q108",1,"bcsc-s09",null],["extra-20261020-q109",0,"bcsc-s09",null],["extra-20261020-q110",3,"bcsc-s09",null],["extra-20261020-q111",2,"bcsc-s11",null],["extra-20261020-q112",1,"bcsc-s11",null],["extra-20261020-q113",0,"bcsc-s11",null],["extra-20261020-q114",3,"bcsc-s11",null],["extra-20261020-q115",2,"bcsc-s11",null],["extra-20261020-q116",1,"bcsc-s11",null],["extra-20261020-q117",0,"bcsc-s13",null],["extra-20261020-q118",3,"bcsc-s13",null],["extra-20261020-q119",2,"bcsc-s13",null],["extra-20261020-q120",1,"bcsc-s13",null]]}];
/* quiz-index:end */
/* layout-shell:start */
// 2026-11 layout: grouped rail, one specialty switcher, the 今日 home, the interview reference column and the phone tab bar.
// Injected by scripts/apply-layout.py into the application script; edit this file, then run the script.
const NAV_LAYOUT=[['',['today','tutor']],['閱讀',['notebook','textbook','cram']],['筆試',['quiz','study','advanced']],['面試',['interview','pbl','workflow','workshop','map','project']],['我的',['schedule','progress','plan','links','sync']]];
// 'tutor' (蘇格拉底家教) sits right under 今日 so it is easy to find; see scripts/apply-tutor.py.
// 'learn' is the chapter page itself: it opens from 章節教材, so it gets no second rail entry.
const NAV_HIDDEN=new Set(['learn']);
// The 12 early quick-review topics now live inside the chapter that teaches them (ophthalmology only).
const LEGACY_TOPICS={examination:'notes-01',optics:'notes-02','red-eye':'notes-14','vision-loss':'notes-14',trauma:'notes-05',glaucoma:'notes-07','vascular-retina':'notes-10','retina-macula':'notes-10',neuro:'notes-03',diplopia:'notes-04',pediatric:'notes-04',cataract:'notes-06'};
const TABBAR=[['today','今日',['today']],['notebook','教材',['notebook','textbook','cram','learn']],['quiz','筆試',['quiz','study','advanced']],['interview','面試',['interview','pbl','workflow','workshop','map','project']]];
const TABBAR_ICON={
  today:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>',
  notebook:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3z"/><path d="M21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/></svg>',
  quiz:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 6l1.2 1.2L7.5 5M4 12l1.2 1.2 2.3-2.2M4 18l1.2 1.2 2.3-2.2"/></svg>',
  interview:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/></svg>',
  more:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>'
};
const EXAM_TYPES={written:'筆試',interview:'面試',exam:'甄試',checkin:'報到'};
const TAIPEI_DAY=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'});
const specState={open:false,tab:null};
let examData=null,examState='idle';

function taipeiDate(t){return TAIPEI_DAY.format(new Date(t));}
function daysUntil(date){return Math.round((Date.parse(date+'T00:00:00Z')-Date.parse(taipeiDate(Date.now())+'T00:00:00Z'))/86400000);}
function shortDate(date){const d=new Date(date+'T00:00:00Z');return (d.getUTCMonth()+1)+'/'+d.getUTCDate()+'（'+'日一二三四五六'[d.getUTCDay()]+'）';}

/* Rail: the build-hooked `groups` list stays the source of known tabs; NAV_LAYOUT only decides order and grouping. */
function navLayout(groups){
  const known=new Set(groups.flatMap(g=>g[1]));known.add('today');
  const placed=new Set(NAV_LAYOUT.flatMap(g=>g[1])),extra=[...known].filter(id=>!placed.has(id)&&!NAV_HIDDEN.has(id));
  return NAV_LAYOUT.map(([label,ids])=>[label,(label==='我的'?[...ids,...extra]:ids).filter(id=>known.has(id)&&navs.some(n=>n[0]===id))]);
}
function navCurrent(id){return id===S.tab||(id==='notebook'&&S.tab==='learn');}

/* One home per subject: folded quick-review topics, their questions and their old links all lead to the chapter. */
function mergedInto(id){const to=SPEC.id==='oph'?LEGACY_TOPICS[id]:null;return to&&D.topics.some(t=>t.id===to)?to:null;}
function topicQuestions(t){return D.questions.filter(q=>q.topicId===t.id||mergedInto(q.topicId)===t.id);}
function chapterLabel(t){return t.chapter?(SPEC.id==='oph'?'共筆 ':'第 ')+String(t.chapter).padStart(2,'0')+(SPEC.id==='oph'?' · ':' 章 · ')+shortTitle(t.id):shortTitle(t.id);}
function topicEyebrow(t){
  const to=mergedInto(t.id);
  if(to)return '快速重點 · 已併入'+esc(chapterLabel(D.topics.find(x=>x.id===to)));
  const list=orderedTopics();
  return (t.chapter&&SPEC.id==='oph'?'共筆 ':'主題 ')+String(list.indexOf(t)+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0');
}
function mergedNotice(t){
  const to=mergedInto(t.id);if(!to)return '';
  return `<p class="merged-note">這個早期快速重點已由「${esc(chapterLabel(D.topics.find(x=>x.id===to)))}」取代，題目也併入該章練習。${btn('打開該章','learn-topic',to,'small')}</p>`;
}
function mergedSupplements(t){
  if(!t.chapter)return '';
  const list=D.topics.filter(x=>mergedInto(x.id)===t.id);if(!list.length)return '';
  return `<section class="lesson-block merged-topics" aria-label="併入本章的快速重點"><h3>併入本章的快速重點</h3><p class="small">早期「主動複習」的快速重點已由本章取代，題目併入本章練習；舊頁與回想紀錄仍保留。</p><ul class="merged-links">${list.map(x=>`<li>${btn(esc(x.title),'learn-topic',x.id,'small')}</li>`).join('')}</ul></section>`;
}
function notebookHeading(){
  const n=D.topics.filter(t=>t.chapter).length;
  return heading('','章節教材',n?`${n} 章整合教材：點章節開始閱讀，或直接搜尋重點、詳解與題目。`:'點主題開始閱讀，或直接搜尋重點與題目。');
}
function specialtySwitcher(){
  if(specState.tab!==S.tab){specState.open=false;specState.tab=S.tab;}
  const open=specState.open,current=SPECIALTY_LIST.find(x=>x[0]===SPEC.id);
  return `<section class="nav-group spec-switch${open?' is-open':''}" aria-label="科別切換"><button type="button" class="spec-toggle" data-action="spec-toggle" aria-expanded="${open}" aria-controls="spec-panel"><span class="spec-text"><span class="spec-meta">科別 · 共 ${SPECIALTY_LIST.length} 科</span><span class="spec-current">${esc(current?current[1]:SPEC.label)}</span></span><span class="spec-hint">${open?'收合':'切換'}</span></button><div class="spec-panel" id="spec-panel"${open?'':' hidden'}><label class="vh" for="spec-filter">搜尋科別</label><input class="input spec-filter" id="spec-filter" type="search" placeholder="搜尋科別" autocomplete="off" data-spec-filter><ul class="spec-list">${SPECIALTY_LIST.map(([id,label,href])=>{const on=id===SPEC.id;return `<li data-spec-name="${esc(label)}"><a class="spec-item${on?' is-active':''}" href="${esc(window.location?.protocol==='file:'?'?s='+id:href)}"${on?' aria-current="page"':''}><span>${esc(label)}</span><span class="spec-state">${on?'目前':'切換'}</span></a></li>`;}).join('')}</ul><p class="small spec-note">切換科別會重新載入；各科進度與雲端同步獨立保存。</p></div></section>`;
}
function scheduleBadge(){
  loadExamSchedule();
  const next=examDays()[0];if(!next)return '';
  const n=daysUntil(next.date);
  return `<span class="nav-badge">${n===0?'今天':n+' 天後'}</span>`;
}

/* Phone tab bar and top-bar menu. Called from render() before the view is drawn. */
function tabbarMarkup(){
  const cur=TABBAR.find(t=>t[2].includes(S.tab)),open=!!$('.rail')?.classList.contains('nav-open');
  return TABBAR.filter(([id])=>tabAllowed(id)).map(([id,label])=>`<button type="button" class="tabbar-item" data-action="tab" data-value="${id}"${cur&&cur[0]===id?' aria-current="page"':''}>${TABBAR_ICON[id]}<span>${label}</span></button>`).join('')+`<button type="button" class="tabbar-item tabbar-more" data-action="more-toggle" aria-controls="nav" aria-expanded="${open}"${cur?'':' aria-current="page"'}>${TABBAR_ICON.more}<span>更多</span></button>`;
}
function setTopMenu(open){const top=$('.topbar');if(!top)return;top.classList.toggle('menu-open',open);$('.top-menu-toggle')?.setAttribute('aria-expanded',String(open));}
/* Map assets stay inert on the study screens. Load in parallel, execute in template order. */
let mapLoadState='idle';
const mapReadyFiles=new Set();
function loadKnowledgeMapAssets(){
  const template=document.getElementById('knowledge-map-assets');
  if(!template?.content||mapLoadState!=='idle')return;
  mapLoadState='loading';
  const files=Array.from(template.content.querySelectorAll('link,script'));
  const tasks=files.filter(file=>!mapReadyFiles.has(file)).map(file=>new Promise(resolve=>{
    const script=file.tagName==='SCRIPT';
    const node=document.createElement(script?'script':'link');
    if(script){node.async=false;node.src=file.getAttribute('src');}
    else{node.rel='stylesheet';node.href=file.getAttribute('href');}
    node.onload=()=>{mapReadyFiles.add(file);resolve();};
    node.onerror=()=>{node.remove();resolve();};
    template.before(node);
  }));
  // Scripts give no progress. After a long wait offer a reload; the map still opens if they arrive.
  let reload=null;
  const slow=typeof setTimeout==='function'?setTimeout(()=>{
    if(S.tab!=='map'||mapLoadState!=='loading')return;
    reload=document.createElement('button');
    reload.type='button';
    reload.className='btn';
    reload.textContent='知識地圖載入較久，可重新載入頁面';
    reload.onclick=()=>window.location.reload();
    document.getElementById('main').prepend(reload);
  },20000):0;
  Promise.all(tasks).then(()=>{
    if(slow)clearTimeout(slow);
    reload?.remove();
    mapLoadState=mapReadyFiles.size===files.length?'ready':'idle';
    if(S.tab!=='map')return;
    if(mapLoadState==='ready'){render();return;}
    const retry=document.createElement('button');
    retry.type='button';
    retry.dataset.mapRetry='';
    retry.className='btn primary';
    retry.textContent='知識地圖未完整載入，按此重試';
    retry.onclick=()=>render();
    document.getElementById('main').prepend(retry);
  });
}
// A blocked defer can hold up all the following tools. Retry the reader alone
// when it is needed. Its own singleton mounts the current root on first success.
let readerTimer=null,readerAttempt=0;
function checkTextbookScript(){
  if(S.tab!=='textbook'||window.OphTextbook){
    if(readerTimer!==null)readerAttempt++;
    clearTimeout(readerTimer);
    readerTimer=null;
    return;
  }
  if(readerTimer===null)readerTimer=setTimeout(()=>retryTextbookScript(true),3000);
}
function retryTextbookScript(automatic=false){
  const root=document.getElementById('textbook-root');
  const source=document.querySelector('script[src^="scripts/textbook-depth.js"]');
  if(!root||S.tab!=='textbook'||window.OphTextbook||!source?.src)return;
  const url=new URL(source.src),script=document.createElement('script');
  const attempt=++readerAttempt;
  url.searchParams.set('retry',String(attempt));
  script.src=url.href;
  root.innerHTML='<p role="status">正在重新載入原文書工具…</p>';
  const failed=()=>{
    if(attempt!==readerAttempt||S.tab!=='textbook'||window.OphTextbook)return;
    readerAttempt++;
    clearTimeout(readerTimer);
    readerTimer=null;
    const target=document.getElementById('textbook-root');
    if(target)target.innerHTML='<p role="alert">原文書工具暫時無法載入，請檢查連線後重試。</p>'+btn('重試載入原文書','retry-textbook');
  };
  readerTimer=setTimeout(failed,5000);
  script.onerror=failed;
  if(automatic&&window.OphPageBoot?.recoverReader())return;
  if(window.OphReaderIntegrity)script.integrity=window.OphReaderIntegrity;
  document.head.append(script);
}
// Only the active view decides what is being timed. Card focus stays in
// memory and never writes a choice, changes SRS, or starts a paused timer.
let studyCardId='',studyReviewId='',studyQuizScope=[];
function studyQuizActivity(){
  if(quizBankMode==='written')return 'quiz';
  if(quizBankMode==='core'){
    const id=S.ids?.[S.qi];
    return ['wrong','due','srs-weak','uncertain'].includes(S.mode)||
      id&&(id===studyReviewId||S.round?.[id]?.correct===false)?'mistakes':'quiz';
  }
  if(!weeklyMock&&['wrong','due','today','srs-weak'].includes(quizAdvStatus))return 'mistakes';
  const id=studyCardId||weeklyMock?.ids.values().next().value;
  if(!id)return 'quiz';
  if(id===studyReviewId)return 'mistakes';
  // Never expose the previous result of a blind mock. An adaptive session
  // can mix targeted retries with new questions on the same screen.
  if(weeklyMock&&!weeklyMock.submitted.has(id))return weeklyMock.reviewIds?.has(id)?'mistakes':'quiz';
  const q=weeklyIndex().get(id);
  if(!q)return 'quiz';
  const choice=quizLastChoice(q);
  return quizValidChoice(choice)&&choice!==q.correctIndex?'mistakes':'quiz';
}
function studyCurrentActivity(){
  if(S.tab==='quiz')return studyQuizActivity();
  if(S.tab==='study')return 'mistakes';
  const view=selector=>document.getElementById(S.tab+'-root')?.querySelector?.(selector);
  if(S.tab==='textbook'){
    if(view('.tb-question-toolbar'))return view('.tb-options .wrong')?'mistakes':'quiz';
    return view('[data-written-slot="bcsc-book"]')?'quiz':'textbook';
  }
  if(S.tab==='advanced'||S.tab==='project'){
    if(view('.advanced-review, .project-result'))return 'mistakes';
    if(view('.project-exam-head, #advanced-written-title'))return 'quiz';
    return S.tab==='advanced'?'learn':'practice';
  }
  if(S.tab==='cram')return ['due','review'].includes(view('[data-cram-filter]')?.value)?'mistakes':'learn';
  if(['notebook','learn','originals','map','tutor'].includes(S.tab))return 'learn';
  if(['interview','pbl','workflow','workshop'].includes(S.tab))return 'practice';
  return 'app';
}
function studyCardFocus(target){
  if(S.tab!=='quiz'||quizBankMode==='core'||quizBankMode==='written')return;
  const id=target?.closest?.('[data-question-id]')?.dataset?.questionId;
  if(!id||studyCardId===id)return;
  studyCardId=id;
  studyActivityChanged();
}
if(SPEC.id==='oph'){
  // These lazy modules replace their own view without navigating the shell.
  // Ignore nested updates (in particular, ticks of the exam countdown).
  if(typeof MutationObserver==='function'&&document.getElementById('main')){
    new MutationObserver(records=>{
      if(['textbook','advanced','project','cram'].includes(S.tab)&&
         records.some(r=>r.target.id===S.tab+'-root'||r.target.id==='main'))studyActivityChanged();
    }).observe(document.getElementById('main'),{childList:true,subtree:true});
  }
  for(const type of ['focusin','pointerdown'])window.addEventListener(type,e=>studyCardFocus(e.target),true);
  window.addEventListener('scroll',()=>{
    if(S.tab==='quiz'&&quizBankMode!=='core'&&quizBankMode!=='written')
      studyCardFocus(document.elementFromPoint?.(window.innerWidth/2,window.innerHeight/2));
  },{passive:true});
}
let prevLayoutTab=null;
function layoutChrome(){
  if(S.tab!=='quiz'||quizBankMode!=='all-banks')weeklyMock=null;
  const scope=S.tab!=='quiz'?[]:quizBankMode==='core'?[quizBankMode,S.ids,S.qi]:
    [quizBankMode,weeklyMock,quizAdvStatus,quizAdvSearch,quizAdvDomain,quizAdvVolume,quizDifficulty,quizAdvSeed];
  if(scope.length!==studyQuizScope.length||scope.some((v,i)=>v!==studyQuizScope[i]))studyCardId=studyReviewId='';
  studyQuizScope=scope;
  if(S.tab==='map')loadKnowledgeMapAssets();
  ensureQuizAdvStudyHook();
  if(prevLayoutTab==='quiz'&&S.tab!=='quiz')window.OphStudy?.leave?.();
  prevLayoutTab=S.tab;
  $('.shell')?.setAttribute('data-tab',S.tab);
  const bar=document.getElementById('tabbar');if(bar)bar.innerHTML=tabbarMarkup();
  setTopMenu(false);
  studyTimerChrome();
}
function layoutDismiss(e){
  const t=e?.target;if(!t||typeof t.closest!=='function')return;
  if(S.tab==='quiz'&&quizBankMode==='core'&&t.closest('[data-action]')?.dataset?.action==='retry'){
    const id=S.ids[S.qi];
    if(S.round[id]?.correct===false)studyReviewId=id;
  }
  if($('.topbar')?.classList.contains('menu-open')&&!t.closest('.top-menu-toggle')&&(!t.closest('.top-actions')||t.closest('[data-action]')||t.closest('.app-install-entry')))setTopMenu(false);
  if(specState.open&&!t.closest('.spec-switch')){specState.open=false;const nav=$('#nav');if(nav)nav.innerHTML=navMarkup();}
}
function layoutAction(a,v,b){
  if(a==='retry-textbook'){retryTextbookScript();return true;}
  if(a==='spec-toggle'){specState.open=!specState.open;specState.tab=S.tab;$('#nav').innerHTML=navMarkup();if(specState.open)document.getElementById('spec-filter')?.focus?.();return true;}
  if(a==='top-menu'){setTopMenu(!$('.topbar')?.classList.contains('menu-open'));return true;}
  if(a==='more-toggle'){const rail=$('.rail'),open=!rail.classList.contains('nav-open');rail.classList.toggle('nav-open',open);$('#nav-toggle').setAttribute('aria-expanded',String(open));b?.setAttribute?.('aria-expanded',String(open));return true;}
  if(a==='today-new'){quizBankMode='core';specQuizMode='mcq';quizAdvFeedbackIds.clear();startQuiz('all','new');return true;}
  if(a==='today-core-quiz'){quizBankMode='core';specQuizMode='mcq';quizAdvFeedbackIds.clear();switchTab('quiz');return true;}
  if(a==='spec-quiz-mode')return setSpecQuizMode(v);
  if(a==='quiz-bank'||a==='quiz-bank-open'){return setQuizBankMode(v);}
  if(a==='quiz-clear-filters'){
    window.OphStudy?.leave?.();
    quizAdvFeedbackIds.clear();quizAdvLimit=25;
    applyQuizDifficulty('all');
    if(quizBankMode==='core'&&(S.mode!=='all'||S.topic!=='all'))startQuiz();
    else{
      if(quizBankMode!=='core'){
        quizAdvStatus=quizAdvVolume=quizAdvDomain='all';quizAdvSearch='';
      }
      render();
    }
    return true;
  }
  if(a==='quiz-adv-answer'){return handleQuizAdvAnswer(v);}
  if(a==='quiz-adv-reveal'||a==='quiz-adv-retry'){
    const q=quizAdvFindQuestion(v);if(!q)return true;
    studyCardId=q.id;
    window.OphStudy?.clearCard?.(quizStudyPool(q),q.id);
    quizAdvFeedbackIds.add(q.id);
    if(weeklyMock)weeklyMock.submitted.delete(q.id);
    else if(a==='quiz-adv-retry')resetQuizCard(q,true);
    else quizAdvRevealed.add(q.id);
    render();return true;
  }
  if(a==='quiz-adv-retry-load'){
    for(const pack of quizPacksFor(quizBankMode))if(pack.state==='error')pack.state='retry';
    render();return true;
  }
  if(a==='quiz-adv-shuffle'){window.OphStudy?.leave?.();quizAdvFeedbackIds.clear();quizAdvSeed=(quizAdvSeed+1)||1;render();return true;}
  if(a==='quiz-adv-reset-shown'){const shown=quizAdvShownQuestions();window.OphStudy?.leave?.();quizAdvFeedbackIds.clear();for(const q of shown)resetQuizCard(q);changed();render();return true;}
  if(a==='quiz-adv-more'){quizAdvLimit+=25;render();return true;}
  if(a==='quiz-hard-timed'){switchTab('advanced');window.OphAdvanced?.action?.('advanced-start');return true;}
  if(a==='quiz-hard-deepdives'){switchTab('advanced');window.OphAdvanced?.action?.('advanced-home');return true;}
  if(a==='quiz-adv-open-source'){if(window.history?.replaceState)window.history.replaceState(null,'',/^bcsc-s/.test(v)?'#textbook-'+v:'#textbook-extra-'+v);switchTab('textbook');return true;}
  return false;
}
function layoutChange(el){
  if(!el)return false;
  if(SPEC.id==='oph'&&weeklyPlanChange(el))return true;
  if(SPEC.id==='oph'&&quizCalibrationChange(el))return true;
  if(el.id==='quiz-progress-bank'&&SPEC.id==='oph'){
    if(!Object.hasOwn(QUIZ_PROGRESS_BANKS,el.value))return true;
    quizProgressBank=el.value;
    render();document.getElementById('quiz-progress-bank')?.focus?.({preventScroll:true});
    return true;
  }
  if(el.id==='quiz-difficulty'&&SPEC.id==='oph'&&quizBankMode!=='written'){
    if(!quizDifficultyValid(el.value))return true;
    window.OphStudy?.leave?.();
    quizAdvFeedbackIds.clear();quizAdvLimit=25;
    applyQuizDifficulty(el.value);
    render();document.getElementById('quiz-difficulty')?.focus?.({preventScroll:true});
    return true;
  }
  if(el.id==='quiz-adv-volume'){window.OphStudy?.leave?.();quizAdvFeedbackIds.clear();quizAdvVolume=el.value||'all';quizAdvLimit=25;render();return true;}
  if(el.id==='quiz-adv-domain'){window.OphStudy?.leave?.();quizAdvFeedbackIds.clear();quizAdvDomain=el.value||'all';quizAdvLimit=25;render();return true;}
  if(el.id==='quiz-adv-status'){window.OphStudy?.leave?.();quizAdvFeedbackIds.clear();quizAdvStatus=el.value||'all';quizAdvLimit=25;render();return true;}
  return false;
}
let quizAdvComposing=false;
document.addEventListener('compositionstart',e=>{if(e?.target?.id==='quiz-adv-search')quizAdvComposing=true;});
document.addEventListener('compositionend',e=>{
  if(e?.target?.id!=='quiz-adv-search')return;
  quizAdvComposing=false;
  layoutInput(e.target,e);
});
function layoutInput(el,e){
  if(!el)return false;
  if(el.form?.id==='study-manual-form'&&SPEC.id==='oph'){studyManualMessage('');return true;}
  if(el.id==='quiz-adv-search'){
    quizAdvSearch=String(el.value||'');quizAdvLimit=25;quizAdvFeedbackIds.clear();
    if(e?.isComposing||quizAdvComposing)return true;
    const start=typeof el.selectionStart==='number'?el.selectionStart:quizAdvSearch.length;
    const end=typeof el.selectionEnd==='number'?el.selectionEnd:start;
    render();
    const next=document.getElementById('quiz-adv-search');
    if(next){
      next.focus?.({preventScroll:true});
      try{next.setSelectionRange?.(start,end);}catch(_){}
      next.selectionStart=start;next.selectionEnd=end;
    }
    try{el.setSelectionRange?.(start,end);}catch(_){}
    el.selectionStart=start;el.selectionEnd=end;
    return true;
  }
  if(el.id!=='spec-filter')return false;
  const q=String(el.value||'').trim();
  for(const li of document.querySelectorAll?.('#spec-panel li[data-spec-name]')||[])li.hidden=!!q&&!li.dataset.specName.includes(q);
  return true;
}
document.addEventListener('submit',e=>{
  const form=e.target;
  if(form?.id==='study-manual-form'&&SPEC.id==='oph'){
    e.preventDefault();
    studyManualSubmit(form);
    return;
  }
  if(!form?.matches?.('[data-top-search-form]'))return;
  e.preventDefault();
  const input=form.querySelector('input');
  S.search=String(input?.value||'').trim();S.searchChapter='all';
  input?.blur?.();switchTab('notebook');
});

/* Advanced Question Banks in #quiz (Issue #148 / #180): BCSC S01-S13 (540), Hard Clinical Reasoning (144), Extra Cases (120) */
const QUIZ_BANK_MODES=['core','bcsc','hard','extra','all-advanced','all-banks','written'];
const QUIZ_DIFFICULTIES={all:'全部難度',basic:'基礎',moderate:'中等',advanced:'進階'};
let quizDifficulty='all',quizCoreBaseIds=null;
function quizDifficultyValid(level){return typeof level==='string'&&Object.hasOwn(QUIZ_DIFFICULTIES,level);}
function quizFilterSnapshot(){
  if(SPEC.id!=='oph')return {};
  const fields=quizCoreBaseIds?{difficulty:quizDifficulty,baseIds:quizCoreBaseIds}:{};
  if(S.tab==='quiz'&&quizBankMode!=='written'&&(quizCoreBaseIds||quizBankMode==='all-banks'))fields.bank=quizBankMode;
  return fields;
}
function resetQuizFilters(){
  weeklyMock=weeklyCoreShown=null;
  quizDifficulty='all';quizCoreBaseIds=null;
  quizProgressBank='all-banks';quizProgressOpen=true;
  quizCalibrationScope='all';quizCalibrationOpen=false;
  quizAdvFeedbackIds.clear();quizAdvRevealed.clear();
}
function quizQuestionLevel(q){
  // The training flags on Hard and Extra questions are independent of the per-ID ratings.
  return q.bankKind==='bcsc'?bcscDifficulty[q.id]:
    q.bankKind==='hard'||q.bankKind==='extra'?extraDifficulty[q.id]:q.difficulty;
}
function quizMatchesDifficulty(q){return quizDifficulty==='all'||quizQuestionLevel(q)===quizDifficulty;}
function applyQuizDifficulty(level,currentId=S.ids[S.qi]){
  // Keep the whole round (including submitted answers) even for an empty intersection.
  quizDifficulty=level;
  const ids=quizCoreBaseIds||S.ids;
  quizCoreBaseIds=level==='all'?null:ids;
  if(quizCoreBaseIds){
    const matching=new Set(D.questions.filter(quizMatchesDifficulty).map(q=>q.id));
    S.ids=ids.filter(id=>matching.has(id));
  }else S.ids=ids;
  S.qi=Math.max(0,S.ids.indexOf(currentId));
  if(S.ids[S.qi]!==currentId){S.selected=null;S.confidence=0;}
}
function startCoreDifficulty(first){
  if(SPEC.id!=='oph')return;
  weeklyCoreRound();
  quizCoreBaseIds=null;
  // Targeted review links and practice from other tabs must reach their own question pool.
  if(first||S.tab!=='quiz')quizDifficulty='all';
  if(quizDifficulty!=='all')applyQuizDifficulty(quizDifficulty);
}
function quizDifficultyMarkup(count,loading=false){
  const options=Object.entries(QUIZ_DIFFICULTIES).map(([id,label])=>`<option value="${id}"${quizDifficulty===id?' selected':''}>${label}</option>`).join('');
  const other=quizBankMode==='core'?S.mode!=='all'||S.topic!=='all':
    quizAdvStatus!=='all'||quizAdvSearch.trim()||quizAdvVolume!=='all'||
      (quizAdvDomain!=='all'&&(quizBankMode==='hard'||quizBankMode==='all-advanced'));
  const clear=quizDifficulty!=='all'||other?btn('清除篩選','quiz-clear-filters','','small subtle'):'';
  return `<div class="quiz-difficulty"><label for="quiz-difficulty">難度</label><select id="quiz-difficulty" class="select">${options}</select><strong role="status" data-quiz-count="${count}">${loading?'搜尋中…':'符合 '+count+' 題'}</strong>${clear}<span class="small">依編輯評級篩選，未經作答資料校正。</span></div>`;
}
const QUIZ_PROGRESS_BANKS={'all-banks':'四庫合計',core:'共筆與歷屆',bcsc:'BCSC',hard:'Hard',extra:'自編陌生病例'};
let quizProgressBank='all-banks',quizProgressOpen=true;
document.addEventListener('toggle',e=>{
  if(e.target.matches?.('[data-quiz-progress]')&&e.target.isConnected)quizProgressOpen=e.target.open;
},true);
function quizProgressMarkup(byBank){
  if(SPEC.id!=='oph')return '';
  // The progress scope is independent of the current practice, search and filters.
  const {levels,answered,total}=quizAdvStatsFor(quizProgressBank,byBank);
  const scope=QUIZ_PROGRESS_BANKS[quizProgressBank];
  const options=Object.entries(QUIZ_PROGRESS_BANKS).map(([id,label])=>
    `<option value="${id}"${id===quizProgressBank?' selected':''}>${label}</option>`).join('');
  const rows=Object.entries(levels).map(([level,{completed,total,correct}])=>{
    const accuracy=completed?Math.round(correct*100/completed)+'%':'—';
    const width=total?completed/total*100:0;
    return `<tr data-progress-level="${level}" data-completed="${completed}" data-total="${total}" data-correct="${correct}">
      <th scope="row">${QUIZ_DIFFICULTIES[level]}</th>
      <td><div class="quiz-progress-count"><span>${completed} / ${total}</span><span class="quiz-progress-track" aria-hidden="true"><span style="width:${width}%"></span></span></div></td>
      <td>${correct}</td><td><strong>${accuracy}</strong></td>
    </tr>`;
  }).join('');
  return `<details class="quiz-progress" data-quiz-progress${quizProgressOpen?' open':''}>
    <summary>難度進度<span>${scope} · ${answered} / ${total} 題</span></summary>
    <select class="select" id="quiz-progress-bank" aria-label="難度進度統計範圍">${options}</select>
    <table aria-label="${scope}各難度作答進度">
      <thead><tr><th scope="col">難度</th><th scope="col">已完成 / 總題數</th><th scope="col">答對</th><th scope="col">正確率</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p>每題只計最近一次送出的答案。正確率為答對題數除以已完成題數，不受練習篩選影響。</p>
  </details>`;
}
const BCSC_VOLUMES=[
  ['bcsc-s01','S01','Update on General Medicine'],
  ['bcsc-s02','S02','Fundamentals & Principles'],
  ['bcsc-s03','S03','Clinical Optics & Vision Rehab'],
  ['bcsc-s04','S04','Ophthalmic Pathology & Intraocular Tumors'],
  ['bcsc-s05','S05','Neuro-Ophthalmology'],
  ['bcsc-s06','S06','Pediatric Ophthalmology & Strabismus'],
  ['bcsc-s07','S07','Oculofacial Plastic & Orbital Surgery'],
  ['bcsc-s08','S08','External Disease & Cornea'],
  ['bcsc-s09','S09','Uveitis & Ocular Inflammation'],
  ['bcsc-s10','S10','Glaucoma'],
  ['bcsc-s11','S11','Lens & Cataract'],
  ['bcsc-s12','S12','Retina & Vitreous'],
  ['bcsc-s13','S13','Refractive Surgery']
];
const HARD_DOMAINS=[
  ['glaucoma','青光眼'],
  ['cornea-uveitis','角膜與眼炎'],
  ['retina','視網膜'],
  ['neuro-pupils','神經眼科與瞳孔'],
  ['peds-strabismus','兒童與斜視'],
  ['optics-biometry','光學與生物測量'],
  ['orbit-trauma','眼眶與外傷'],
  ['diagnostics-systemic','診斷與全身病']
];
let quizBankMode='core',specQuizMode='mcq',quizAdvVolume='all',quizAdvDomain='all',quizAdvStatus='all',quizAdvSearch='',quizAdvLimit=25,quizAdvSeed=0,quizAdvStudyHooked=false;
const quizAdvFeedbackIds=new Set(),quizAdvRevealed=new Set();

function quizAdvClockNow(){return typeof window.OphStudy?.now==='function'?window.OphStudy.now():Date.now();}
function quizStudyPool(q){return q.bankKind==='core'?'shared':q.bankKind==='bcsc'?'book':'extra';}
function quizAdvSrsRec(q){const pool=quizStudyPool(q);return studyEntry('study:srs:'+pool+':'+q.id,entries['study:srs:'+pool+':'+q.id])||null;}
function quizAdvIsDueNow(rec,nowMs){return !!(rec&&studyPlanValid(rec.plan)&&Date.parse(rec.plan.dueAt)<=nowMs);}
function quizAdvIsToday(rec,nowMs){
  if(!rec||!studyPlanValid(rec.plan))return false;
  if(window.OphStudyScheduler?.isToday)return window.OphStudyScheduler.isToday(rec.plan,nowMs);
  const at=Date.parse(rec.plan.dueAt);
  return Number.isFinite(at)&&(at<=nowMs||taipeiDate(at)===taipeiDate(nowMs));
}
function quizAdvIsSrsWeak(rec){return !!(rec&&(rec.attempt?.correct===false||['again','hard'].includes(rec.plan?.rating)));}

function ensureQuizAdvStudyHook(){
  if(quizAdvStudyHooked||!window.OphStudy)return;
  const origContext=window.OphStudy.context?.bind(window.OphStudy);
  if(typeof origContext==='function'){
    window.OphStudy.context=function(pool,id){
      if(SPEC.id==='oph'&&S.tab==='quiz'&&quizBankMode!=='core'&&(pool==='shared'||pool===null)){
        return origContext(null,null);
      }
      return origContext(pool,id);
    };
    quizAdvStudyHooked=true;
  }
  if(window.OphStudyBridge&&!window.OphStudyBridge.__quizAdvWrapped){
    const origRefresh=window.OphStudyBridge.refresh?.bind(window.OphStudyBridge);
    window.OphStudyBridge.refresh=function(pool){
      if(typeof origRefresh==='function')origRefresh(pool);
      if(S.tab==='quiz'&&((SPEC.id==='oph'&&quizBankMode!=='core'&&(pool==='book'||pool==='extra'||pool==='written'))||(SPEC.id!=='oph'&&specQuizMode==='written'&&pool==='written')))render();
    };
    window.OphStudyBridge.__quizAdvWrapped=true;
  }
}
function quizAdvKey(q){return (q.bankKind==='core'?'q:':q.bankKind==='bcsc'?'textbook:question:':'textbook:extra-question:')+q.id;}
// Hide a prior answer on retry without erasing the submitted score. Replacing the
// record on submission, import or sync automatically ends that retry.
const quizRetrying=new WeakSet();
function quizValidChoice(choice){return Number.isInteger(choice)&&choice>=0&&choice<=3;}
function quizAdvRecord(q){
  if(weeklyMock&&!weeklyMock.submitted.has(q.id))return null;
  const r=entries[quizAdvKey(q)];
  return quizValidChoice(r?.choice)&&(q.bankKind==='core'||r.revealed===true)&&!quizRetrying.has(r)?r:null;
}
function quizAdvIsRevealed(q){return !!quizAdvRecord(q)||(!weeklyMock&&quizAdvRevealed.has(q.id));}
function quizLastChoice(q){
  const r=entries[quizAdvKey(q)];
  if(!quizValidChoice(r?.choice))return null;
  if(q.bankKind==='core'||r.revealed===true)return r.choice;
  return r.revealed===false&&quizValidChoice(r.lastSubmittedChoice)?r.lastSubmittedChoice:null;
}
/* Keep filter order and scores stable while only requesting files needed by the visible cards.
   QUIZ_INDEX comes from apply-layout.py, in textbook, Hard, then Extra order. */
let quizAdvPacks,visibleQuizPacks=[];
function quizPacksFor(mode){
  if(!quizAdvPacks)quizAdvPacks=QUIZ_INDEX.map(pack=>({
    ...pack,state:'idle',
    questions:pack.rows.map(([id,correctIndex,bookId,domain])=>({
      id,correctIndex,bookId:bookId||pack.bookId,domain,bankKind:pack.bankKind,_stub:true
    }))
  }));
  return mode==='all-advanced'||mode==='all-banks'?quizAdvPacks:quizAdvPacks.filter(p=>p.bankKind===mode);
}
function hydrateQuizPack(pack,data){
  if(!Array.isArray(data?.questions)||data.questions.length!==pack.rows.length||
     (pack.bookId&&data.bookId!==pack.bookId)||
     data.questions.some((q,i)=>q.id!==pack.rows[i][0]||q.correctIndex!==pack.rows[i][1]||q.options?.length!==4)){
    throw Error('Quiz content does not match the index');
  }
  const chapters=new Map((data.chapters||[]).map(c=>[c.id,c.title]));
  const labels=data.domainLabels||Object.fromEntries(HARD_DOMAINS);
  const updates=Array.isArray(data.clinicalUpdates)?data.clinicalUpdates:[];
  return data.questions.map(q=>{
    const bookId=pack.bookId||q.bookId,vol=BCSC_VOLUMES.find(x=>x[0]===bookId);
    const item={...q,bankKind:pack.bankKind,bookId,bookSection:vol?.[1]||bookId,bookTitle:vol?.[2]||bookId,
      edition:pack.edition||'2025-2026',scopedClinicalUpdates:updates.filter(u=>u.questionIds?.includes(q.id))};
    if(pack.bankKind==='bcsc')item.chapterTitle=(q.chapterIds||[]).map(id=>chapters.get(id)).find(Boolean)||'';
    if(pack.bankKind==='hard')item.domainLabel=labels[q.domain]||q.domain||'';
    return item;
  });
}
async function loadQuizPack(pack){
  const retry=pack.state==='retry';
  if((pack.state!=='idle'&&!retry)||typeof fetch!=='function')return;
  pack.state='loading';
  // A partial deployment or invalid projection can still use the full source volume.
  for(const file of [pack.file,pack.fallback].filter(Boolean)){
    try{
      const response=await (window.OphFetch||fetch)(file,{cache:retry?'reload':'default'});
      if(!response.ok)continue;
      pack.questions=hydrateQuizPack(pack,await response.json());
      pack.state='ready';
      break;
    }catch(error){
      // The larger source volume would stall on the same connection. Show the retry button now.
      if(error?.name==='TimeoutError')break;
    }
  }
  if(pack.state==='loading')pack.state='error';
  // The learner may have changed filters, started composing a search, or left the bank.
  const active=document.activeElement;
  if(S.tab!=='quiz'||!visibleQuizPacks.includes(pack)||
     (quizAdvComposing&&active?.id==='quiz-adv-search'))return;
  const start=active?.selectionStart,end=active?.selectionEnd;
  render();
  if(active?.id==='quiz-difficulty')document.getElementById('quiz-difficulty')?.focus?.({preventScroll:true});
  if(active?.id==='quiz-adv-search'){
    const search=document.getElementById('quiz-adv-search');
    search?.focus({preventScroll:true});
    search?.setSelectionRange(start,end);
  }
}
function ensureQuizAdvLoaded(mode){
  // Text searches need the actual questions, after narrowing by volume, domain and progress.
  const candidates=quizAdvFilteredQuestions(true);
  const needed=new Set((quizAdvSearch.trim()?candidates:candidates.slice(0,quizAdvLimit))
    .map(q=>q.bankKind==='bcsc'?q.bookId:q.bankKind));
  const packs=quizPacksFor(mode).filter(p=>needed.has(p.bookId||p.bankKind));
  for(const pack of packs)loadQuizPack(pack);
  return packs;
}
function setQuizBankMode(mode,week,session){
  if(SPEC.id!=='oph'||!QUIZ_BANK_MODES.includes(mode))return false;
  window.OphStudy?.leave?.();
  weeklyMock=mode==='all-banks'?(session||weeklyRetest(week)):null;
  weeklyRoundStart(session);
  if(mode==='all-banks')quizAdvVolume=quizAdvDomain='all';
  quizBankMode=mode;quizAdvLimit=25;quizAdvFeedbackIds.clear();
  if(mode==='written')window.OphWritten?.ensureLoaded?.('oph');
  if(S.tab!=='quiz')switchTab('quiz');else render();
  return true;
}
function isHospPastExam(q){return Boolean(q&&q.pastExam&&/歷屆/.test(String(q.source||'')));}
let specWrittenScope='all';
function setSpecQuizMode(mode){
  if(SPEC.id==='oph')return false;
  if(mode==='mcq'){
    window.OphStudy?.leave?.();
    const wasPastMcq=S.mode==='kaogu-hosp'||S.mode==='kaogu';
    specQuizMode='mcq';
    if(wasPastMcq){startQuiz('all','all');return true;}
    if(S.tab!=='quiz')switchTab('quiz');else render();
    return true;
  }
  if(mode==='mcq-past-hosp'){
    if(!D.questions.some(isHospPastExam))return false;
    startQuiz('all','kaogu-hosp');
    return true;
  }
  if(mode==='mcq-past'){
    if(!D.questions.some(q=>q.pastExam))return false;
    startQuiz('all','kaogu');
    return true;
  }
  if(mode==='written'){
    window.OphStudy?.leave?.();
    specQuizMode='written';
    specWrittenScope='all';
    window.OphWritten?.setQuizScope?.('all',false);
    window.OphWritten?.ensureLoaded?.(SPEC.id);
    if(S.tab!=='quiz')switchTab('quiz');else render();
    return true;
  }
  if(mode==='written-past'||mode==='written-past-tcvgh'){
    window.OphStudy?.leave?.();
    specQuizMode='written';
    const targetScope=mode==='written-past-tcvgh'?'past-tcvgh':'past';
    specWrittenScope=targetScope;
    window.OphWritten?.setQuizScope?.(targetScope,false);
    window.OphWritten?.ensureLoaded?.(SPEC.id);
    if(S.tab!=='quiz')switchTab('quiz');else render();
    return true;
  }
  return false;
}
window.OphQuizBank={
  getMode(){return SPEC.id==='oph'?quizBankMode:specQuizMode;},
  getWrittenScope(){return window.OphWritten?.getQuizScope?window.OphWritten.getQuizScope():specWrittenScope;},
  setMode(mode){return SPEC.id==='oph'?setQuizBankMode(mode):setSpecQuizMode(mode);},
  setWritten(scope){
    if(scope)window.OphWritten?.setQuizScope?.(scope,false);
    if(SPEC.id==='oph')return setQuizBankMode('written');
    window.OphStudy?.leave?.();
    specQuizMode='written';
    specWrittenScope=scope||(window.OphWritten?.getQuizScope?.()||'all');
    window.OphWritten?.ensureLoaded?.(SPEC.id);
    if(S.tab!=='quiz')switchTab('quiz');else render();
    return true;
  }
};

let coreQuestionBank;
function quizAdvPool(mode=quizBankMode){
  // Core question metadata is immutable. Learner answers live separately in entries.
  if(mode==='core')return coreQuestionBank??=D.questions.map(q=>({...q,bankKind:'core'}));
  const packs=quizPacksFor(mode).flatMap(pack=>pack.questions);
  if(mode!=='all-banks')return packs;
  return quizAdvPool('core').concat(packs);
}
function quizAdvFindQuestion(id){
  if(weeklyMock&&!weeklyMock.ids.has(id))return null;
  const q=quizAdvPool(quizBankMode==='all-banks'?'all-banks':'all-advanced').find(x=>x.id===id&&!x._stub&&quizMatchesDifficulty(x));
  return q||null;
}
function resetQuizCard(q,retry=false){
  const key=quizAdvKey(q);
  if(!retry){weeklyBeforeReset(q);delete entries[key];}
  else if(entries[key])quizRetrying.add(entries[key]);
  quizAdvRevealed.delete(q.id);
  if(q.bankKind==='core'){
    delete S.round[q.id];
    if(S.ids[S.qi]===q.id){S.selected=null;S.confidence=0;}
  }
}
function handleQuizAdvAnswer(val){
  const [id,rawIdx]=String(val||'').split('|'),choice=Number(rawIdx);
  const q=quizAdvFindQuestion(id);
  if(!q||!Number.isInteger(choice)||choice<0||choice>3||quizAdvIsRevealed(q))return true;
  studyCardId=q.id;
  const studyPool=quizStudyPool(q),isCorrect=choice===q.correctIndex;
  quizAdvFeedbackIds.add(q.id);
  ensureQuizAdvStudyHook();
  if(q.bankKind==='core'){
    const key=quizAdvKey(q);
    weeklyTimedWrite(q.id,()=>put(key,{choice,correct:isCorrect}));
    if(meta[key]?.confidence)putMeta(key,{confidence:0});
    if(S.ids.includes(q.id))S.round[q.id]={...entries[key],confidence:0};
    if(S.ids[S.qi]===q.id){S.selected=choice;S.confidence=0;}
  }else{
    const kind=q.bankKind==='bcsc'?'question':'extra-question';
    const edition=q.edition||'2025-2026';
    weeklyTimedWrite(q.id,()=>{
      try{
        if(window.OphTextbookBridge?.write)window.OphTextbookBridge.write(kind,q.id,{choice,revealed:true,edition});
        else put(quizAdvKey(q),{version:1,choice,revealed:true,confidence:0,edition});
      }catch(_){
        put(quizAdvKey(q),{version:1,choice,revealed:true,confidence:0,edition});
      }
    });
  }
  weeklyMock?.submitted.add(q.id);
  if(window.OphStudy?.commitCard)window.OphStudy.commitCard(studyPool,q.id,isCorrect);
  else{window.OphStudy?.context?.(studyPool,q.id);window.OphStudy?.commit?.(studyPool,q.id,isCorrect);}
  render();
  return true;
}
function quizAdvStatsFor(mode,byBank){
  // The progress panel only needs answer metadata. Keep full Core question copies lazy.
  const list=mode==='core'?D.questions:mode==='all-banks'?D.questions.concat(quizAdvPool('all-advanced')):quizAdvPool(mode);
  const levels=Object.fromEntries(['basic','moderate','advanced'].map(level=>[level,{total:0,completed:0,correct:0}]));
  let answered=0,correct=0;
  for(const item of list){
    const q=item.bankKind?item:{id:item.id,bankKind:'core',correctIndex:item.correctIndex,difficulty:item.difficulty};
    const bank=byBank?.[q.bankKind];
    if(bank)bank.total++;
    const row=levels[quizQuestionLevel(q)];
    if(row)row.total++;
    const choice=quizLastChoice(q);
    if(choice===null)continue;
    answered++;if(row)row.completed++;if(bank)bank.answered++;
    if(choice===q.correctIndex){correct++;if(row)row.correct++;}
  }
  return {answered,correct,wrong:answered-correct,total:list.length,levels};
}
function quizAdvFilteredQuestions(skipSearch=false){
  if(weeklyMock){
    const pool=new Map(quizAdvPool('all-banks').map(q=>[q.id,q]));
    return Array.from(weeklyMock.ids,id=>pool.get(id));
  }
  let list=quizAdvPool(quizBankMode).filter(quizMatchesDifficulty);
  if(quizAdvVolume!=='all')list=list.filter(q=>q.bookId===quizAdvVolume);
  if((quizBankMode==='hard'||quizBankMode==='all-advanced')&&quizAdvDomain!=='all')list=list.filter(q=>q.domain===quizAdvDomain);
  if(quizAdvStatus!=='all'){
    const nowMs=quizAdvClockNow();
    list=list.filter(q=>{
      if(quizAdvFeedbackIds.has(q.id))return true;
      const choice=quizLastChoice(q);
      if(quizAdvStatus==='unanswered')return choice===null;
      if(quizAdvStatus==='wrong')return choice!==null&&choice!==q.correctIndex;
      if(quizAdvStatus==='correct')return choice===q.correctIndex;
      const srs=quizAdvSrsRec(q);
      if(quizAdvStatus==='due')return quizAdvIsDueNow(srs,nowMs);
      if(quizAdvStatus==='today')return quizAdvIsToday(srs,nowMs);
      if(quizAdvStatus==='srs-weak')return quizAdvIsSrsWeak(srs);
      return true;
    });
  }
  const qStr=quizAdvSearch.trim().toLocaleLowerCase();
  if(qStr&&!skipSearch){
    const tokens=qStr.split(/\s+/).filter(Boolean);
    list=list.filter(q=>{
      if(q._stub)return false;
      const hay=[q.id,q.stem,q.explanation,q.testConcept,q.chapterTitle,q.bookSection,q.bookTitle,q.domainLabel,q.decisiveDiscriminator,q.counterfactual,...(q.options||[]).map(o=>typeof o==='string'?o:(o.text+' '+(o.rationale||'')+' '+(o.whenTrue||'')))].filter(Boolean).join(' ').toLocaleLowerCase();
      return tokens.every(t=>hay.includes(t));
    });
  }
  if(quizBankMode==='all-banks'&&!quizAdvSeed){
    // Spread each source over the round, keeping the original order within each bank.
    const banks=new Map();
    for(const q of list){
      if(!banks.has(q.bankKind))banks.set(q.bankKind,[]);
      banks.get(q.bankKind).push(q);
    }
    return [...banks.values()].flatMap(rows=>rows.map((q,i)=>({q,position:i/rows.length})))
      .sort((a,b)=>a.position-b.position).map(row=>row.q);
  }
  if(quizAdvSeed){
    const copy=[...list];
    let s=(quizAdvSeed*2654435761)>>>0;
    for(let i=copy.length-1;i>0;i--){s=(Math.imul(s,1664525)+1013904223)>>>0;const j=s%(i+1);[copy[i],copy[j]]=[copy[j],copy[i]];}
    return copy;
  }
  return list;
}
function quizAdvShownQuestions(){
  return quizAdvFilteredQuestions().slice(0,quizAdvLimit).filter(q=>!q._stub);
}
function quizBankSwitcherMarkup(){
  if(SPEC.id!=='oph')return '';
  const items=[
    ['core',`共筆與歷屆（${D.questions.length} 題）`,'基礎必考與歷屆回憶題'],
    ['bcsc','BCSC 第 1–13 卷（540 題）','AAO BCSC 臨床推理 · 四選項條件反轉'],
    ['hard','Hard｜多步臨床推理與限時模考','衝突線索、檢查限制與治療先後（144 題）'],
    ['extra','自編陌生病例（120 題）','跨卷臨床情境題'],
    ['all-advanced','三庫混合（804 題）','BCSC 540 題 + Hard 144 題 + 自編陌生病例 120 題一次刷'],
    ['all-banks',`四庫混合（${(D.questions.length+QUIZ_INDEX.reduce((n,p)=>n+p.rows.length,0)).toLocaleString('en-US')} 題）`,'共筆與歷屆、BCSC、Hard、陌生病例交錯練習'],
    ['written','手寫問答題（含手寫板＋答案）','全章節＋BCSC 1–13＋Hard 申論手寫與文字作答']
  ];
  return `<nav class="quiz-bank-switcher" data-quiz-bank-switcher aria-label="筆試題庫切換">${items.map(([id,title,sub])=>{const on=quizBankMode===id;return `<button type="button" class="quiz-bank-btn${on?' is-active':''}" data-action="quiz-bank" data-value="${id}" data-quiz-bank="${id}" aria-pressed="${on}"><strong>${esc(title)}</strong><span>${esc(sub)}</span></button>`;}).join('')}</nav>`;
}
function quizCoreAdvBannerMarkup(byBank){
  if(SPEC.id!=='oph')return '';
  const st=stats(),bSt=byBank?.bcsc||quizAdvStatsFor('bcsc'),hSt=byBank?.hard||quizAdvStatsFor('hard'),eSt=byBank?.extra||quizAdvStatsFor('extra');
  const doneCore=st.answered>=500;
  return `<section class="card quiz-adv-banner${doneCore?' is-complete':''}" data-quiz-adv-banner aria-label="進階題庫直通車"><div class="quiz-adv-banner-body"><div><p class="eyebrow">${doneCore?`基礎題庫已完成 ${st.answered} / ${D.questions.length} 題 · 進階挑戰`:'進階題庫直通車 · 免離開筆試練習'}</p><h2>${doneCore?'恭喜刷完基礎題庫！立即進入 BCSC 540 題與 Hard 多步臨床推理':'隨時切換 BCSC 第 1–13 卷、Hard 多步推理與自編陌生病例'}</h2><p class="small">BCSC 1–13 卷已練 ${bSt.answered} / ${bSt.total} 題 · Hard 多步推理已練 ${hSt.answered} / ${hSt.total} 題 · 自編陌生病例已練 ${eSt.answered} / ${eSt.total} 題</p></div><div class="quiz-adv-banner-actions">${btn('練 BCSC 540 題','quiz-bank','bcsc','primary small')}${btn('練 Hard 多步推理','quiz-bank','hard','small')}${btn('練自編陌生病例 120 題','quiz-bank','extra','small')}${btn('練手寫問答題','quiz-bank','written','small')}${btn('進階 804 題全混合','quiz-bank','all-advanced','small subtle')}</div></div></section>`;
}
function quizAdvRefSection(q,ref){
  const id=ref.bookId||q.bookId;
  return BCSC_VOLUMES.find(v=>v[0]===id)?.[1]||id||q.bookSection;
}
function quizAdvPdfBadge(q){
  const refs=q.sourceRefs||[];
  if(q.bankKind!=='bcsc'&&refs.length){
    const volumes=new Map();
    for(const ref of refs){
      const code=quizAdvRefSection(q,ref);
      if(!volumes.has(code))volumes.set(code,new Set());
      for(const page of ref.pdfPages||[])volumes.get(code).add(page);
    }
    return 'BCSC '+[...volumes].map(([code,pages])=>pages.size?code+' PDF p.'+[...pages].sort((a,b)=>a-b).join(', '):code).join('；');
  }
  const pages=[...new Set(refs.flatMap(r=>r.pdfPages||[]))].filter(Boolean);
  const sec=q.bookSection||'BCSC';
  return pages.length?`BCSC ${sec} PDF p.${pages.join(', ')}`:`BCSC ${sec}`;
}
function quizAdvSourceText(q){
  const refs=q.sourceRefs||[];
  if(!refs.length)return `${q.bookSection||''} ${q.bookTitle||''}`.trim();
  if(q.bankKind!=='bcsc')return refs.map(r=>quizAdvRefSection(q,r)+(r.pdfPages?.length?' PDF p.'+r.pdfPages.join(', '):'')+(r.chapterHeading?' · '+r.chapterHeading:'')).join('；');
  return refs.map(r=>`${q.bookSection||r.bookId||''}${r.chapterHeading?' · '+r.chapterHeading:''}${(r.pdfPages||[]).length?' · PDF p.'+r.pdfPages.join('、'):''}`).join('；');
}
function quizAdvOptionOrder(q){
  const n=Array.isArray(q?.options)?q.options.length:0;
  const order=Array.from({length:n},(_,i)=>i);
  if(q.bankKind==='core')return order;
  let h=2166136261;
  for(const ch of String(q?.id||''))h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;
  for(let i=order.length-1;i>0;i--){
    h^=h<<13;h^=h>>>17;h^=h<<5;
    const j=(h>>>0)%(i+1);
    [order[i],order[j]]=[order[j],order[i]];
  }
  return order;
}
function quizAdvUpdatesMarkup(items,seen){
  const bag=seen||new Set(),valid=[];
  for(const x of items||[]){
    if(!/^https:\/\//.test(x?.source?.url))continue;
    const k=(x.source.url||'').trim()+'|'+(x.statement||'').trim();
    if(bag.has(k))continue;
    bag.add(k);
    valid.push(x);
  }
  if(!valid.length)return '';
  return `<section class="tb-clinical-updates quiz-adv-updates" data-quiz-adv-updates><h3>與現行臨床建議的差異</h3>${valid.map(x=>`<p>${esc(x.statement)}</p><p class="tb-source"><a href="${esc(x.source.url)}" target="_blank" rel="noopener noreferrer">${esc(x.source.title)}</a>${x.source.checkedAt?' · 核對 '+esc(x.source.checkedAt):''}</p>`).join('')}</section>`;
}
function quizAdvCoreExplanation(item){
  let s=String(item?.explanation||'').trim();
  if(!(Array.isArray(item?.reasoningSteps)&&item.reasoningSteps.length)&&!item?.decisiveDiscriminator)return s;
  const steps=Array.isArray(item?.reasoningSteps)?item.reasoningSteps.map(x=>String(x||'').trim()).filter(Boolean):[];
  const joined=steps.join(' → ');
  if(joined&&s.startsWith(joined))s=s.slice(joined.length).replace(/^[。；，、\s]+/,'');
  const disc=String(item?.decisiveDiscriminator||'').trim();
  if(disc){
    const m=s.match(/^(?:關鍵辨析|辨析)[：:\s]*/);
    const rem=m?s.slice(m[0].length):s;
    if(rem.startsWith(disc))s=rem.slice(disc.length).replace(/^[。；，、\s]+/,'');
    else if(s===disc)s='';
  }
  return s.trim();
}
function quizAdvCardMarkup(q,idx,total){
  const rec=quizAdvRecord(q),hasChoice=!!rec,isRevealed=quizAdvIsRevealed(q);
  const blind=weeklyMock&&!isRevealed;
  if(!hasChoice&&!isRevealed&&SPEC.id==='oph')weeklyShow(q);
  const order=quizAdvOptionOrder(q);
  const corrPos=Math.max(0,order.indexOf(q.correctIndex));
  const isCore=q.bankKind==='core';
  const bankLabel=blind?QUIZ_PROGRESS_BANKS[q.bankKind]:isCore?`共筆與歷屆 · ${shortTitle(q.topicId)}`:q.bankKind==='hard'?`Hard 多步推理 · ${q.domainLabel||q.bookSection}`:q.bankKind==='extra'?`自編病例 · ${q.bookSection} ${q.bookTitle}`:`BCSC ${q.bookSection} · ${q.bookTitle}`;
  const pool=quizStudyPool(q);
  const editorialNote=isCore?(hasChoice?coreDifficultyNote(q):''):
    rec?.revealed?window.OphTextbookBridge.difficultyNote(q.id,pool):'';
  // The personal signal follows the editorial label: only after a submitted answer.
  const difficultyNote=editorialNote&&hasChoice?editorialNote+calibrationPersonalNote(q):editorialNote;
  const concept=!blind&&(q.bankKind==='bcsc'||isRevealed)?(q.testConcept||q.chapterTitle||(q.sourceNumber?`原書題號 #${q.sourceNumber}`:'')):'';
  const hasSteps=q.decisiveDiscriminator||q.counterfactual||(Array.isArray(q.reasoningSteps)&&q.reasoningSteps.length);
  const expText=hasSteps?quizAdvCoreExplanation(q):String(q.explanation||'').trim();
  const closestOpt=Number.isInteger(q.closestDistractorIndex)&&q.options?.[q.closestDistractorIndex];
  const closestPos=Number.isInteger(q.closestDistractorIndex)?order.indexOf(q.closestDistractorIndex):-1;
  const closestText=closestOpt?(typeof closestOpt==='string'?closestOpt:closestOpt.text):'';
  const seenUpdates=new Set();
  const preUpdates=blind?'':quizAdvUpdatesMarkup(q.scopedClinicalUpdates,seenUpdates);
  const postUpdates=quizAdvUpdatesMarkup(q.clinicalUpdates,seenUpdates);
  return `<article class="card question-card quiz-adv-card" data-question-id="${esc(q.id)}" data-bank-kind="${esc(q.bankKind)}"><div class="question-top quiz-adv-top"><div class="quiz-adv-badges"><span class="tag quiz-badge-${esc(q.bankKind)}">${esc(bankLabel)}</span>${concept?`<span class="quiz-adv-concept">${esc(concept)}</span>`:''}${isCore||blind?'':`<span class="quiz-adv-pages">${esc(quizAdvPdfBadge(q))}</span>`}</div><span>第 ${String(idx+1).padStart(2,'0')} / ${String(total).padStart(2,'0')} 題</span></div><div class="question-body">${preUpdates}<h2 class="question-stem" tabindex="-1">${esc(q.stem)}</h2><div class="options quiz-adv-options" role="group" aria-label="請選擇一個答案">${order.map((srcIdx,pos)=>{const opt=q.options[srcIdx];const txt=typeof opt==='string'?opt:opt.text;const isCorr=srcIdx===q.correctIndex,isSel=hasChoice&&rec.choice===srcIdx;const cls=isRevealed?(isCorr?'correct':isSel?'wrong':''):(isSel?'selected':'');return `<button type="button" class="option quiz-adv-option ${cls}" data-action="quiz-adv-answer" data-value="${esc(q.id)}|${srcIdx}" data-option-src="${srcIdx}" data-option-pos="${pos}" aria-pressed="${isSel}"${isRevealed?' disabled':''}><span class="letter">${'ABCD'[pos]}</span><span class="option-text">${esc(txt)}</span>${isRevealed&&isCorr?'<span class="option-status">✓ 正解</span>':isRevealed&&isSel?'<span class="option-status">你的答案</span>':''}</button>`;}).join('')}</div><div class="question-actions quiz-adv-actions">${blind?'':btn(isRevealed?'重做本題':'直接看解析',isRevealed?'quiz-adv-retry':'quiz-adv-reveal',q.id,isRevealed?'small subtle':'small')}${isCore||blind?'':btn('原書章節對照','quiz-adv-open-source',q.id,'small subtle')}</div>${isRevealed?`<section class="feedback quiz-adv-feedback ${hasChoice&&rec.choice!==q.correctIndex?'is-wrong':''}" aria-label="作答解析"><div class="feedback-head" role="status">${hasChoice?(rec.choice===q.correctIndex?'✓ 答對了':'✗ 這一題值得再練一次'):'解析檢閱'} · 正確答案 ${'ABCD'[corrPos]}</div><div class="feedback-content">${difficultyNote}${expText?`<div class="reason-step"><span class="step-number">1</span><div><h3>${isCore?'為什麼是這個答案':'核心臨床推理與解析'}</h3><p class="preline">${esc(expText)}</p></div></div>`:''}${hasSteps?`<div class="quiz-adv-reasoning" data-quiz-adv-reasoning><h3>多步臨床推理與條件反轉</h3>${q.decisiveDiscriminator?`<p><strong>關鍵鑑別點：</strong>${esc(q.decisiveDiscriminator)}</p>`:''}${closestText?`<p><strong>最接近干擾項（${'ABCD'[closestPos>=0?closestPos:q.closestDistractorIndex]}）：</strong>${esc(closestText)}</p>`:''}${Array.isArray(q.reasoningSteps)&&q.reasoningSteps.length?`<div class="quiz-adv-steps"><strong>多步推理步驟：</strong><ol>${q.reasoningSteps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></div>`:''}${q.counterfactual?`<p><strong>條件反轉 Counterfactual：</strong>${esc(q.counterfactual)}</p>`:''}</div>`:''}${isCore?questionSource(q)+medicalReviewNote(q.medicalReview)+refs(q.refs):`<div class="quiz-adv-rationales" data-quiz-adv-rationales><h3>四選項逐一解析與條件反轉（Rationale &amp; When True）</h3><ol class="quiz-rationale-list">${order.map((srcIdx,pos)=>{const opt=q.options[srcIdx];const txt=typeof opt==='string'?opt:opt.text;const rat=opt?.rationale||(Array.isArray(q.rationales)?q.rationales[srcIdx]:'');const wt=opt?.whenTrue||(Array.isArray(q.whenTrue)?q.whenTrue[srcIdx]:'');return `<li class="${srcIdx===q.correctIndex?'is-correct':'is-distractor'}"><div class="rationale-head"><strong>${'ABCD'[pos]} · ${srcIdx===q.correctIndex?'✓ 本題正解':'干擾選項'}</strong><span>${esc(txt)}</span></div>${rat?`<p class="rationale-body"><b>為什麼${srcIdx===q.correctIndex?'選':'不選'}：</b>${esc(rat)}</p>`:''}${wt?`<p class="rationale-whentrue"><b>條件反轉（何時成立）：</b>${esc(wt)}</p>`:''}</li>`;}).join('')}</ol></div>${postUpdates}<p class="small quiz-adv-source">來源頁碼：${esc(quizAdvSourceText(q))}</p>`}${window.OphStudy?.ratingHtml?.(pool,q.id)||''}</div></section>`:''}</div></article>`;
}
function quizAdvPageMarkup(){
  const packs=ensureQuizAdvLoaded(quizBankMode);
  visibleQuizPacks=packs;
  const st=quizAdvStatsFor(quizBankMode);
  const titles={'all-banks':['MIXED PRACTICE','四庫混合練習','共筆與歷屆、BCSC、Hard 與陌生病例交錯出題。每題的作答與複習紀錄沿用原題庫。'],bcsc:['BCSC 01–13 / 540 QUESTIONS','BCSC 第 1–13 卷進階題庫','AAO BCSC 臨床推理題，逐選項附為什麼不選與條件反轉（whenTrue）解析。'],hard:['HARD / MULTISTEP CLINICAL REASONING','Hard｜多步臨床推理與限時模考','專練衝突線索、檢查限制與治療先後順序；可單題深練或啟動 12 題／18 分鐘限時盲測。'],extra:['EXTRA / 120 UNFAMILIAR CASES','自編陌生病例題庫（120 題）','把已讀過的 BCSC 概念換成全新臨床病史線索，檢驗跨章節鑑別能力。'],'all-advanced':['ALL ADVANCED / 804 QUESTIONS','三庫混合（BCSC + Hard + 自編病例）','整合 BCSC 1–13 卷 540 題、Hard 多步推理 144 題與自編陌生病例 120 題一次刷齊。']};
  const [kicker,title,sub]=titles[quizBankMode]||titles.bcsc;
  const head=heading(kicker,title,sub,`<div class="heading-stat"><strong>${st.answered}<i> / ${st.total}</i></strong><span>題已練習<br>${st.wrong} 題待補強</span></div>`);
  const hardHero=quizBankMode==='hard'||quizBankMode==='all-advanced'?`<section class="card quiz-hard-hero" data-quiz-hard-actions aria-label="Hard 限時模考與深度單元"><div class="quiz-hard-hero-body"><div><p class="eyebrow">HARD CLINICAL REASONING · 限時模考與決策單元</p><h2>挑戰 12 題／18 分鐘限時盲測，或先讀 8 大深度鑑別決策單元</h2><p class="small">限時盲測交卷前不揭露正誤；深度鑑別單元整理相似表現、檢查限制與治療分歧。</p></div><div class="quiz-hard-hero-actions">${btn('啟動 12 題／18 分鐘限時盲測','quiz-hard-timed','','primary')}${btn('開啟 8 大深度鑑別單元與原書對照','quiz-hard-deepdives','')}</div></div></section>`:'';
  const volOptions=BCSC_VOLUMES.map(([id,code,name])=>`<option value="${id}" ${quizAdvVolume===id?'selected':''}>${code} · ${esc(name)}</option>`).join('');
  const domSelect=quizBankMode==='hard'||quizBankMode==='all-advanced'?`<label class="small" for="quiz-adv-domain">領域</label><select class="select" id="quiz-adv-domain" data-quiz-adv-filter="domain" aria-label="臨床領域"><option value="all">全部領域</option>${HARD_DOMAINS.map(([id,name])=>`<option value="${id}" ${quizAdvDomain===id?'selected':''}>${esc(name)}</option>`).join('')}</select>`:'';
  const volume=quizBankMode==='all-banks'?'':`<label class="small" for="quiz-adv-volume">卷別</label><select class="select" id="quiz-adv-volume" data-quiz-adv-filter="volume" aria-label="BCSC 卷別"><option value="all">全部卷別 S01–S13</option>${volOptions}</select>`;
  const toolbar=`<div class="toolbar quiz-toolbar quiz-adv-toolbar" data-quiz-adv-toolbar>${volume}${domSelect}<label class="small" for="quiz-adv-status">狀態</label><select class="select" id="quiz-adv-status" data-quiz-adv-filter="status" aria-label="作答狀態"><option value="all" ${quizAdvStatus==='all'?'selected':''}>全部狀態</option><option value="unanswered" ${quizAdvStatus==='unanswered'?'selected':''}>尚未作答</option><option value="wrong" ${quizAdvStatus==='wrong'?'selected':''}>待補強（答錯）</option><option value="correct" ${quizAdvStatus==='correct'?'selected':''}>已答對</option><option value="due" ${quizAdvStatus==='due'?'selected':''}>到期複習（現在到期）</option><option value="today" ${quizAdvStatus==='today'?'selected':''}>今日待複習</option><option value="srs-weak" ${quizAdvStatus==='srs-weak'?'selected':''}>SRS 弱項</option></select><input class="input quiz-adv-search" id="quiz-adv-search" type="search" value="${esc(quizAdvSearch)}" placeholder="搜尋題幹、考點、解析或頁碼…" aria-label="${quizBankMode==='all-banks'?'搜尋四庫':'搜尋進階題庫'}"><button type="button" class="btn subtle small" id="qShuffle" data-action="quiz-adv-shuffle">隨機重排</button><button type="button" class="btn subtle small" id="qResetShown" data-action="quiz-adv-reset-shown" title="只清除本頁答案，保留 26 週學習紀錄">重設本頁作答</button></div>`;
  const filtered=quizAdvFilteredQuestions(),shown=filtered.slice(0,quizAdvLimit),hydrated=shown.filter(q=>!q._stub);
  const isLoading=packs.some(p=>p.state==='loading');
  const isError=packs.some(p=>p.state==='error');
  const hasPartialError=isError&&hydrated.length>0;
  const errBanner=hasPartialError?`<div class="card quiz-adv-partial-error" data-quiz-adv-error><p>部分進階題庫載入失敗 · <button type="button" class="btn small" data-action="quiz-adv-retry-load" data-quiz-adv-retry>重試載入題庫</button></p></div>`:'';
  let listHtml='';
  if(isLoading&&(!hydrated.length||weeklyMock?.adaptive)){
    listHtml='<div class="card empty"><p role="status">正在載入進階題庫…</p></div>';
  }else if(isError&&!hydrated.length){
    listHtml=`<div class="card empty" data-quiz-adv-error><h2>進階題庫暫時無法載入</h2><p>請檢查網路連線後重試載入。</p><p><button type="button" class="btn primary" data-action="quiz-adv-retry-load" data-quiz-adv-retry>重試載入題庫</button></p></div>`;
  }else if(!hydrated.length){
    listHtml=errBanner+`<div class="card empty"><h2>目前篩選條件下沒有符合的題目</h2><p>請調整難度或清除篩選，再試一次。</p></div>`;
  }else{
    listHtml=errBanner+hydrated.map((q,i)=>quizAdvCardMarkup(q,i,filtered.length)).join('')+(isLoading?'<div class="card"><p role="status">正在載入此卷題目…</p></div>':'')+(filtered.length>shown.length?`<div class="quiz-adv-more"><button type="button" class="btn primary" data-action="quiz-adv-more">載入更多題目（已顯示 ${shown.length} / ${filtered.length} 題，顯示下 25 題）</button></div>`:'');
  }
  if(weeklyMock?.daily){
    const count=weeklyMock.submitted.size,done=count===filtered.length;
    const name=weeklyMock.mock?'第 '+weeklyMock.mockWeek+' 週指定再測':'今日適性練習';
    return heading('',name,
      `${weeklyMock.daily}　已答 ${count} / ${filtered.length} 題。離開會保留作答，回到計畫後重新安排。`,
      btn('返回每日計畫','weekly-open','','small'))+
      `<div id="quizList" class="quiz-adv-list" data-quiz-adv-list data-weekly-adaptive-session data-weekly-daily-session="${weeklyMock.daily}">${listHtml}</div>`+
      (done?btn('回到今日查看進度','weekly-open','','primary'):'');
  }
  if(weeklyMock?.adaptive){
    const count=weeklyMock.submitted.size,done=count===filtered.length;
    const back=btn(done?'查看下一組':'返回本週計畫','weekly-open','','small');
    return heading('',`第 ${weeklyMock.week} 週適性練習`,
      `本組已答 ${count} / ${filtered.length} 題。回到計畫後會依最新作答重新選題。`,back)+
      `<div id="quizList" class="quiz-adv-list" data-quiz-adv-list data-weekly-adaptive-session>${listHtml}</div>`+
      (done?btn('回到計畫看本週進度','weekly-open','','primary'):'');
  }
  if(weeklyMock){
    return heading('',`第 ${weeklyMock.week} 週四庫混合再測`,
      `本次已答 ${weeklyMock.submitted.size} / ${filtered.length} 題。先作答再看解析，離開後保留作答紀錄。`,
      btn('結束再測','quiz-bank','all-banks','small'))+weeklyEntryMarkup()+
      `<div id="quizList" class="quiz-adv-list" data-quiz-adv-list>${listHtml}</div>`;
  }
  return head+quizDifficultyMarkup(filtered.length,isLoading&&quizAdvSearch.trim())+weeklyEntryMarkup()+quizProgressMarkup()+quizBankSwitcherMarkup()+hardHero+toolbar+`<div id="quizList" class="quiz-adv-list" data-quiz-adv-list>${listHtml}</div>`;
}
function specQuizModeBarMarkup(){
  if(SPEC.id==='oph')return '';
  const hospPastCount=D.questions.filter(isHospPastExam).length;
  const pastCount=D.questions.filter(q=>q.pastExam).length;
  const wPastCount=window.OphWritten?.pastCount?.(SPEC.id)||(SPEC.id==='ent'?16:0);
  const wIsPast=wPastCount>0&&specQuizMode==='written'&&(window.OphWritten?.getQuizScope?/^past/.test(window.OphWritten.getQuizScope()):/^past/.test(specWrittenScope));
  const items=[
    ['mcq',`單選題練習（${D.questions.length} 題）`,specQuizMode==='mcq'&&S.mode!=='kaogu-hosp'&&S.mode!=='kaogu'],
    ...(hospPastCount>0?[['mcq-past-hosp',`110–113 各院考古單選（${hospPastCount} 題）`,specQuizMode==='mcq'&&S.mode==='kaogu-hosp']]:[]),
    ...(pastCount>0?[['mcq-past',`${hospPastCount>0?'歷屆與講義考點單選':'歷屆考點單選'}（${pastCount} 題）`,specQuizMode==='mcq'&&S.mode==='kaogu']]:[]),
    ...(wPastCount>0?[['written-past',SPEC.id==='ent'?'110–113 筆試申論（16 組 · 中榮為主 · 含完整答案）':`110–113 各院筆試申論（${wPastCount} 組 · 含完整答案）`,wIsPast]]:[]),
    ['written','手寫問答題（手寫板＋文字作答＋標準答案）',specQuizMode==='written'&&!wIsPast]
  ];
  return `<div class="quiz-spec-modes" data-spec-quiz-mode role="group" aria-label="筆試題型切換">${items.map(([id,lbl,active])=>`<button type="button" class="btn small ${active?'primary':'subtle'}" data-action="spec-quiz-mode" data-value="${id}" aria-pressed="${active}">${esc(lbl)}</button>`).join('')}</div>`;
}
function quizPage(){
  visibleQuizPacks=[];
  if(SPEC.id!=='oph'){
    if(specQuizMode==='written'){
      const head=heading('01 / WRITTEN Q&A','手寫問答題（手寫板＋文字作答＋標準答案）','支援 Apple Pencil／觸控手寫板與文字作答，逐題核對必寫得分要點並排入間隔複習。','');
      return head+specQuizModeBarMarkup()+(window.OphWritten?.quizBankHtml?.(SPEC.id)||`<section class="card card-pad" data-written-slot="quiz" data-spec-id="${esc(SPEC.id)}"${specWrittenScope==='past'&&SPEC.id==='ent'?' data-written-scope="past"':''}></section>`);
    }
    const base=quiz();
    const idx=base.indexOf('<div class="grid">');
    return idx<0?base+specQuizModeBarMarkup():base.slice(0,idx)+specQuizModeBarMarkup()+base.slice(idx);
  }
  if(quizBankMode==='written'){
    const head=heading('WRITTEN Q&A / INK & TEXT','手寫問答題（手寫板＋文字作答＋標準答案）','全章節必考簡答、BCSC 1–13 卷推導與 Hard 臨床申論；支援 Apple Pencil／觸控手寫板與文字作答，附標準答案與得分點 Checklist。','');
    return head+quizBankSwitcherMarkup()+(window.OphWritten?.quizBankHtml?.('oph')||'<section class="card card-pad" data-written-slot="quiz"></section>');
  }
  if(quizBankMode!=='core')return quizAdvPageMarkup();
  weeklyCoreShow(question());
  const base=quiz();
  const splitIdx=base.indexOf('<div class="grid">');
  if(splitIdx<0)return quizBankSwitcherMarkup()+base;
  // Share the per-bank counts within this render only, never across answers or syncs.
  const banks=quizProgressBank==='all-banks'?{bcsc:{total:0,answered:0},hard:{total:0,answered:0},extra:{total:0,answered:0}}:null;
  return base.slice(0,splitIdx)+quizDifficultyMarkup(S.ids.length)+weeklyEntryMarkup()+quizProgressMarkup(banks)+quizBankSwitcherMarkup()+quizCoreAdvBannerMarkup(banks)+base.slice(splitIdx);
}

/* Exam schedule for the home page and the rail badge; ophthalmology only, read once per load. */
function loadExamSchedule(){
  if(examState!=='idle'||!tabAllowed('schedule')||typeof fetch!=='function')return;
  examState='loading';
  (window.OphFetch||fetch)('content/exam-schedule.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('schedule');return r.json();}).then(data=>{
    if(window.OphSchedule?.validate)window.OphSchedule.validate(data);
    else if(!data||!Array.isArray(data.hospitals))throw Error('schedule');
    examData=data;examState='ready';
  }).catch(()=>{examData=null;examState='error';}).then(()=>{
    // Do not replace the timer, an open manual entry or a focused menu item.
    const badge=scheduleBadge();
    if(badge)$('#nav [data-value="schedule"]')?.insertAdjacentHTML?.('beforeend',badge);
    if(S.tab!=='today')return;
    const hero=$('#main .exam-hero');
    if(hero)hero.outerHTML=todayExams();
    const deadlines=todayDeadlines();
    if(deadlines)$('#main .today-heading')?.insertAdjacentHTML?.('afterend',deadlines);
  });
}
function examEvents(){
  if(!examData)return [];
  const today=taipeiDate(Date.now());
  return examData.hospitals.flatMap(h=>(h.events||[]).map(e=>({...e,hospitalId:h.id,hospitalName:h.name}))).filter(e=>typeof e.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&e.date>=today).sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'99:99').localeCompare(b.time||'99:99'));
}
function examDays(){
  const groups=new Map();
  for(const e of examEvents()){if(!EXAM_TYPES[e.type])continue;const k=e.hospitalId+'|'+e.date;if(!groups.has(k))groups.set(k,{date:e.date,name:e.hospitalName,events:[]});groups.get(k).events.push(e);}
  return [...groups.values()];
}
function examDetail(g){
  if(!g.events.some(e=>e.time))return [...new Set(g.events.filter(e=>e.type!=='checkin').map(e=>EXAM_TYPES[e.type]))].join('、')+'時間待通知';
  return g.events.filter(e=>e.time||e.type!=='checkin').map(e=>EXAM_TYPES[e.type]+(e.time?' '+e.time:'時間待通知')).join(' · ');
}

/* 今日: what to do now, built only from data the app already has. */
function todayStats(st){
  return `<dl class="today-stats"><div><dt>選擇題已練習</dt><dd>${st.answered}<small> / ${D.questions.length}</small></dd></div><div><dt>待補強</dt><dd>${st.wrong}</dd></div><div><dt>口試已演練</dt><dd>${st.interviews}<small> / ${D.interview.length}</small></dd></div></dl>`;
}
function todayDeadlines(){
  const list=examEvents().filter(e=>e.type==='deadline'&&daysUntil(e.date)<=14);
  if(!list.length)return '';
  return `<div class="deadline-strip" role="note"><strong>報名截止</strong>${list.slice(0,4).map(e=>{const n=daysUntil(e.date);return `<span>${n===0?'今天':shortDate(e.date)}${e.time?' '+esc(e.time):''} · ${esc(e.hospitalName)} ${esc(e.title)}</span>`;}).join('')}</div>`;
}
function todayExams(){
  if(!tabAllowed('schedule'))return '';
  if(examState==='idle'||examState==='loading')return '<section class="exam-hero" aria-label="下一場甄試"><p class="exam-kicker">下一場甄試</p><p class="exam-when" role="status">正在讀取考試時程…</p></section>';
  const days=examDays();
  if(!days.length)return `<section class="exam-hero" aria-label="下一場甄試"><p class="exam-kicker">下一場甄試</p><h2>${examState==='error'?'目前無法讀取考試時程':'近期沒有已排定的甄試'}</h2><div class="exam-foot">${btn('完整考試時程','tab','schedule','exam-link')}</div></section>`;
  const [next,...rest]=days,n=daysUntil(next.date),place=next.events.find(e=>e.location)?.location;
  return `<section class="exam-hero" aria-labelledby="exam-next"><div class="exam-head"><div><p class="exam-kicker">下一場甄試</p><h2 id="exam-next">${esc(next.name)}</h2><p class="exam-when">${shortDate(next.date)} · ${esc(examDetail(next))}${place?' · '+esc(place):''}</p></div><p class="exam-count">${n===0?'<strong>今天</strong>':`<strong>${n}</strong><span>天後</span>`}</p></div>${rest.length?`<ol class="exam-list">${rest.slice(0,3).map(g=>{const d=daysUntil(g.date);return `<li><span class="exam-date">${shortDate(g.date)}</span><span class="exam-name"><strong>${esc(g.name)}</strong><span>${esc(examDetail(g))}</span></span><span class="exam-days">${d===0?'今天':d+' 天'}</span></li>`;}).join('')}</ol>`:''}<div class="exam-foot">${btn('完整考試時程','tab','schedule','exam-link')}<span class="small">時間以院方正式公告為準</span></div></section>`;
}
function todayPlanLine(){
  const today=taipeiDate(Date.now()),plan=Array.isArray(D.plan)?D.plan:[],p=plan.find(x=>x.date===today),ref=p||plan[plan.length-1];
  if(p&&Array.isArray(p.goals)&&p.goals.length)return `<p class="today-plan"><strong>今日計畫</strong>${esc(p.goals.join('；'))}</p>`;
  if(ref&&Array.isArray(ref.normalDayMinutes)&&Array.isArray(ref.onCallMinimumMinutes))return `<p class="today-plan">建議練習量：一般日 ${ref.normalDayMinutes.join('–')} 分鐘 · 值班日 ${ref.onCallMinimumMinutes.join('–')} 分鐘</p>`;
  return '';
}
function todayReview(st){
  if(!tabAllowed('study')||(SPEC.id!=='oph'&&!D.questions.length))return '';
  const now=quizAdvClockNow(),today=taipeiDate(now);
  let bank;
  // Ophthalmology counts written entries directly. Other specialties only need the
  // question list when they have saved written records to reconcile.
  const checkWritten=SPEC.id!=='oph'&&Object.keys(entries).some(k=>k.startsWith('study:srs:written:'));
  const wItems=checkWritten?window.OphWritten?.getItems?.(SPEC.id)||[]:[];
  if(checkWritten&&!wItems.length)window.OphWritten?.ensureLoaded?.(SPEC.id);
  const wBank=new Set(wItems.map(x=>x.id));
  let due=0,later=0,weak=0,totalSrs=0;
  const dueBy={notes:0,kaogu:0,book:0,hard:0,extra:0,cram:0,atlas:0,written:0};
  for(const [k,v] of Object.entries(entries)){
    if(!k.startsWith('study:srs:')||!v||typeof v!=='object')continue;
    const wid=k.startsWith('study:srs:written:')?k.slice(18):'';
    if(SPEC.id!=='oph'&&!k.startsWith('study:srs:shared:')&&!(wid&&(wBank.size?wBank.has(wid):wid.startsWith(SPEC.id+'-wq-'))))continue;
    // Only shared reviews need to resolve current core IDs. A new learner has none.
    if(k.startsWith('study:srs:shared:')){
      bank??=new Map(D.questions.map(q=>[q.id,q]));
      if(!bank.has(k.slice(17)))continue;
    }
    totalSrs++;
    const at=Date.parse(v.plan?.dueAt),isDue=Number.isFinite(at)&&at<=now;
    if(Number.isFinite(at)){if(isDue)due++;else if(taipeiDate(at)===today)later++;}
    if(v.attempt?.correct===false||['again','hard'].includes(v.plan?.rating))weak++;
    if(isDue&&SPEC.id==='oph'){
      if(k.startsWith('study:srs:shared:'))dueBy[bank.get(k.slice(17)).pastExam?'kaogu':'notes']++;
      else if(k.startsWith('study:srs:book:'))dueBy.book++;
      else if(k.startsWith('study:srs:extra:'))dueBy[/^extra-20261022-/.test(k.slice(16))?'hard':'extra']++;
      else if(k.startsWith('study:srs:cram:'))dueBy.cram++;
      else if(k.startsWith('study:srs:atlas:'))dueBy.atlas++;
      else if(k.startsWith('study:srs:written:'))dueBy.written++;
    }
  }
  const bankParts=[['共筆自編',dueBy.notes],['考古考點',dueBy.kaogu],['BCSC 原書',dueBy.book],['Hard 推理',dueBy.hard],['陌生病例',dueBy.extra],['衝刺卡',dueBy.cram],['視覺圖譜',dueBy.atlas],['手寫問答',dueBy.written]].filter(([,n])=>n>0).map(([lbl,n])=>`${lbl} ${n}`);
  const bankLine=SPEC.id==='oph'&&totalSrs>0?`<p class="small today-srs-banks" data-today-srs-banks>${bankParts.length?'到期分佈：'+bankParts.join(' · '):`已建立 ${totalSrs} 筆跨題庫間隔複習排程`}</p>`:'';
  return `<section class="card today-review" aria-labelledby="today-review-title"><div class="today-card-head"><h2 id="today-review-title">今日複習</h2><span class="small">台北時間</span></div><div class="today-counts"><div><span>現在到期</span><strong>${due}</strong></div><div><span>今日稍後</span><strong>${later}</strong></div><div><span>弱項</span><strong>${weak}</strong></div></div>${bankLine}<p class="today-note">${due?`有 ${due} 題到期：先清掉，再練新題。`:'目前沒有到期題目，可以先練新題或錯題。'}</p><div class="today-actions">${btn(due?'開始今日複習':'打開複習清單','tab','study','primary')}${st.wrong?btn('錯題再練 '+st.wrong,'wrong'):btn('從新題開始','today-new')}</div>${todayPlanLine()}</section>`;
}
function todayReading(){
  const t=D.topics.find(x=>x.id===S.learn&&x.chapter)||D.topics.find(x=>x.chapter)||D.topics[0];
  if(!t)return '';
  const started=Object.keys(entries).length>0,qs=topicQuestions(t),done=qs.filter(q=>entries['q:'+q.id]).length;
  return `<article class="card home-card"><p class="today-kicker">${started?'繼續閱讀':'從這裡開始'} · 章節教材</p><h3>${t.chapter?String(t.chapter).padStart(2,'0')+' ':''}${esc(t.title)}</h3><p class="today-summary">${esc(t.summary||'')}</p>${qs.length?`<p class="small">本章已答 ${done} / ${qs.length} 題</p>`:''}<div class="today-actions">${btn(started?'繼續閱讀':'開始閱讀','learn-topic',t.id,'primary')}${qs.length?btn('做本章 '+qs.length+' 題','practice-topic',t.id):''}</div></article>`;
}
function todayQuiz(st){
  if(!D.questions.length)return '';
  const cur=question(),q=cur||D.questions[0];
  const hasHospPast=SPEC.id!=='oph'&&D.questions.some(isHospPastExam);
  const advLinks=SPEC.id==='oph'?`<div class="today-quiz-banks" data-today-quiz-banks aria-label="進階題庫快速啟動">${btn('BCSC 1–13 卷（540 題）','quiz-bank-open','bcsc','small subtle')}${btn('Hard 多步臨床推理','quiz-bank-open','hard','small subtle')}${btn('自編陌生病例（120 題）','quiz-bank-open','extra','small subtle')}${btn('手寫問答題','quiz-bank-open','written','small subtle')}</div>`:`<div class="today-quiz-banks" data-today-spec-written aria-label="手寫問答題快速啟動">${hasHospPast?btn('110–113 各院考古單選','spec-quiz-mode','mcq-past-hosp','small subtle')+btn(SPEC.id==='ent'?'110–113 筆試申論（中榮為主）':'110–113 各院筆試申論','spec-quiz-mode','written-past','small subtle'):''}${btn('手寫問答題','spec-quiz-mode','written','small subtle')}</div>`;
  return `<article class="card home-card"><p class="today-kicker">${cur?`繼續筆試 · 第 ${S.qi+1} / ${S.ids.length} 題`:'筆試練習'}</p><h3>${esc(shortTitle(q.topicId))}</h3><p class="today-summary clamp">${esc(q.stem)}</p><p class="small">已練習 ${st.answered} / ${D.questions.length} · 待補強 ${st.wrong}</p><div class="today-actions">${cur?btn('繼續作答','today-core-quiz','continue','primary'):btn('開始練習','all','','primary')}${btn('換主題','today-core-quiz','topic')}</div>${advLinks}</article>`;
}
function todayInterview(st){
  const i=currentInterview();if(!i)return '';
  const mapLinks=`<div class="today-quiz-banks" data-today-knowledge-map aria-label="知識地圖與簡報工具快速啟動">${btn('知識地圖','knowledge-map-open','#knowledge-map','small subtle')}${btn('Obsidian 285 動態簡報外掛','knowledge-map-open','#knowledge-map-obsidian-motion-285','small subtle')}</div>`;
  return `<article class="card home-card"><p class="today-kicker">面試演練 · ${i.clinical?'臨床口試':'通用面試'}</p><h3>${esc(i.title)}</h3><p class="today-summary clamp">${esc(i.question)}</p><p class="small">目標 ${i.durationSeconds} 秒 · 已演練 ${st.interviews} / ${D.interview.length}</p><div class="today-actions">${btn('開始計時練習','interview',i.id,'primary')}${btn('換一題','tab','interview')}</div>${mapLinks}</article>`;
}
function todayChapters(){
  const ch=D.topics.filter(t=>t.chapter);if(!ch.length)return '';
  // One pass over current answers. Keep the same direct and folded membership as topicQuestions().
  const counts=new Map(ch.map(t=>[t.id,{total:0,done:0}]));
  function count(row,q){
    if(!row)return;
    row.total++;
    if(entries['q:'+q.id])row.done++;
  }
  for(const q of D.questions){
    const direct=counts.get(q.topicId);
    count(direct,q);
    const merged=SPEC.id==='oph'&&counts.get(LEGACY_TOPICS[q.topicId]);
    if(merged!==direct)count(merged,q);
  }
  return `<section class="today-chapters" aria-labelledby="today-chapters-title"><div class="today-section-head"><h2 id="today-chapters-title">${ch.length} 章進度</h2>${btn('全部章節教材','tab','notebook','small subtle')}</div><div class="chapter-tiles">${ch.map(t=>{const {total,done}=counts.get(t.id),pct=total?Math.round(done/total*100):0;return `<button class="chapter-tile" data-action="learn-topic" data-value="${esc(t.id)}"><span class="tile-no">${String(t.chapter).padStart(2,'0')}</span><span class="tile-name">${esc(shortTitle(t.id))}</span><span class="tile-meta">${total?`${done} / ${total} 題`:'閱讀'}</span><span class="tile-bar" aria-hidden="true"><span style="width:${pct}%"></span></span></button>`;}).join('')}</div></section>`;
}
let todayDateFormat;
function todayPage(){
  loadExamSchedule();
  todayDateFormat??=new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',month:'long',day:'numeric',weekday:'long'});
  const date=todayDateFormat.format(new Date());
  const has=D.topics.length||D.questions.length||D.interview.length,st=has&&stats();
  const head=`<div class="heading today-heading"><div><p class="today-date">${esc(date)}</p><h1>今日</h1><p class="subtitle">到期複習、下一場甄試、上次讀到的地方，都在這一頁。</p></div>${has?todayStats(st):''}</div>`;
  if(!has)return head+pendingCard('今日');
  const daily=SPEC.id==='oph'?studyTimerMarkup()+'<button type="button" class="weekly-entry today-daily" data-action="weekly-open">26 週學習計畫<span>查看今日課表及補課 ›</span></button>':'';
  return head+todayDeadlines()+daily+`<div class="today-row">${todayExams()}${todayReview(st)}</div><div class="today-continue">${todayReading()}${todayQuiz(st)}${todayInterview(st)}</div>`+todayChapters();
}
/* layout-shell:end */
/* weekly:start */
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
// Difficulty calibration reads first answers only. It never writes storage, never
// changes an entry and never re-grades a question: the editorial level stays as is.
const CALIBRATION_LEVELS=['basic','moderate','advanced'];
// Same thresholds as the weekly report: 10 first answers overall, 5 in a narrower scope.
const CALIBRATION_MIN={all:10,scope:5};
function calibrationRow(q,today,ledger=entries){
  const record=ledger[WEEKLY_KEY+q.id],level=quizQuestionLevel(q);
  const days=Array.isArray(record?.days)?record.days:[];
  const firstDay=days.length?weeklyFirstDay(record):null;
  // Only a confirmed formal first answer counts; a retry never changes it.
  const first=!days.length||record.legacy||firstDay>today?null:
    record.choice===q.correctIndex?'correct':'wrong';
  const unknown=days.length&&(days[days.length-1]>today||
    Boolean(record.lastAt&&weeklyDate(new Date(record.lastAt))>today));
  const stillWrong=first===null||unknown?null:record.lastChoice!==q.correctIndex;
  const personal=first==='wrong'&&stillWrong===true&&(level==='basic'||level==='moderate')?'harder':
    first==='correct'&&level==='advanced'?'easier':null;
  // The display-to-submit time of the formal first answer, when one was recorded.
  const firstSeconds=first!==null&&weeklySeconds(record.firstSeconds)?record.firstSeconds:null;
  return {id:q.id,bankKind:q.bankKind,pastExam:q.pastExam===true,level,first,
    firstDay:first===null?null:firstDay,retries:Math.max(0,days.length-1),stillWrong,firstSeconds,personal};
}
function calibrationRows(today,ledger=entries){
  const rows=[];
  for(const q of weeklyIndex().values())rows.push(calibrationRow(q,today,ledger));
  return rows;
}
// The anonymous file a learner may send to the maintainer (scripts/calibrate-difficulty.py).
// Exactly these keys: no device, sync settings, free text, time finer than a day or plan settings.
// A row needs a confirmed first answer, a known latest answer and an editorial level.
const CALIBRATION_BANKS=['core','bcsc','hard','extra'];
function calibrationExport(exportedAt,contentVersion,today=weeklyDate(),ledger=entries){
  const rows=calibrationRows(today,ledger).filter(r=>r.first!==null&&r.stillWrong!==null&&
    CALIBRATION_LEVELS.includes(r.level)&&CALIBRATION_BANKS.includes(r.bankKind)).map(r=>({
    id:r.id,bankKind:r.bankKind,pastExam:r.pastExam,level:r.level,first:r.first,retries:r.retries,
    stillWrong:r.stillWrong,firstDay:r.firstDay,firstSeconds:r.firstSeconds}));
  return {schemaVersion:1,kind:'oph-difficulty-calibration',exportedAt,
    contentVersion:typeof contentVersion==='string'&&/^[0-9a-f]{16}$/.test(contentVersion)?contentVersion:null,rows};
}
// The learner's own signal beside the editorial level. It never re-grades the question.
const CALIBRATION_PERSONAL={harder:'對你比評級難',easier:'對你比評級易'};
function calibrationPersonalNote(q){
  if(SPEC.id!=='oph'||!q)return '';
  const indexed=weeklyIndex().get(q.id);
  if(!indexed)return '';
  const row=calibrationRow(indexed,weeklyDate());
  if(row.first===null)return '';
  const parts=['你的首答：'+(row.first==='correct'?'答對':'答錯')];
  if(row.retries)parts.push(`重做 ${row.retries} 次`);
  if(row.stillWrong!==null)parts.push(row.stillWrong?'目前仍錯':'目前已答對');
  const tag=CALIBRATION_PERSONAL[row.personal];
  return `<p class="small calibration-personal" data-calibration-personal="${row.personal||'none'}"><span>${parts.join(' · ')}</span>${tag?`<span class="tag calibration-personal-tag">${tag}</span>`:''}</p>`;
}
const CALIBRATION_MISMATCH_LIMIT=20;
function calibrationMismatchMarkup(today=weeklyDate()){
  if(SPEC.id!=='oph')return '';
  const order={basic:0,moderate:1};
  const blind=weeklyReportBlind(weeklyReport(today));
  const rows=blind?[]:calibrationRows(today).filter(r=>r.personal==='harder').sort((a,b)=>
    order[a.level]-order[b.level]||b.firstDay.localeCompare(a.firstDay)||a.id.localeCompare(b.id));
  const shown=rows.slice(0,CALIBRATION_MISMATCH_LIMIT);
  const list=shown.map(r=>`<li data-calibration-mismatch="${esc(r.id)}">
      <span>${esc(WEEKLY_LABELS[r.bankKind]||r.bankKind)} · 編輯評級${esc(QUIZ_DIFFICULTIES[r.level])}<small>首答 ${esc(r.firstDay)} · 重做 ${r.retries} 次 · ${esc(r.id)}</small></span>
      ${btn('練這題','weekly-review',r.id,'small')}</li>`).join('');
  const count=blind?'指定再測進行中':rows.length>shown.length?`前 ${shown.length} / ${rows.length} 題`:`${rows.length} 題`;
  const body=blind?'<p>完成指定再測後，再查看與評級不符的題目。</p>':
    list?`<ul class="weekly-list calibration-mismatch-list">${list}</ul>`:
      '<p>目前沒有首答答錯且仍答錯的基礎或中等題。</p>';
  return `<details class="quiz-progress calibration-mismatch" id="calibration-mismatch">
    <summary>與評級不符的題目<span>${count}</span></summary>
    <p class="weekly-note">編輯評為基礎或中等、你首答答錯且目前仍錯的題目。先列基礎再列中等，同級依首答日期由新到舊。</p>
    ${body}
    <p class="weekly-note">這些是你個人的作答訊號，不是題目的新分級。</p>
  </details>`;
}
function calibrationSummary(today,ledger=entries){
  const names=['all',...WEEKLY_BANKS,'core-past','core-self'];
  const scopes=Object.fromEntries(names.map(name=>[name,
    Object.fromEntries(CALIBRATION_LEVELS.map(level=>[level,{first:0,correct:0,rate:null}]))]));
  for(const row of calibrationRows(today,ledger)){
    if(row.first===null||!CALIBRATION_LEVELS.includes(row.level))continue;
    const keys=['all',row.bankKind];
    if(row.bankKind==='core')keys.push(row.pastExam?'core-past':'core-self');
    for(const key of keys){
      const cell=scopes[key]?.[row.level];
      if(!cell)continue;
      cell.first++;
      if(row.first==='correct')cell.correct++;
    }
  }
  for(const name of names){
    const min=name==='all'?CALIBRATION_MIN.all:CALIBRATION_MIN.scope;
    for(const level of CALIBRATION_LEVELS){
      const cell=scopes[name][level];
      if(cell.first>=min)cell.rate=cell.correct/cell.first;
    }
  }
  // Compare with integer cross-products so a gap of exactly 10 points is not lost to rounding.
  const below=(a,b,points)=>100*(b.correct*a.first-a.correct*b.first)>=points*a.first*b.first;
  const inversions=[];
  for(const name of names){
    for(let i=0;i<CALIBRATION_LEVELS.length;i++){
      for(let j=i+1;j<CALIBRATION_LEVELS.length;j++){
        const easier=scopes[name][CALIBRATION_LEVELS[i]],harder=scopes[name][CALIBRATION_LEVELS[j]];
        if(easier.rate===null||harder.rate===null||!below(easier,harder,10))continue;
        inversions.push({scope:name,easier:CALIBRATION_LEVELS[i],harder:CALIBRATION_LEVELS[j],
          gap:harder.rate-easier.rate});
      }
    }
  }
  const all=scopes.all,[basic,moderate,advanced]=CALIBRATION_LEVELS.map(level=>all[level]);
  const ordered=basic.rate===null||moderate.rate===null||advanced.rate===null?null:
    basic.correct*moderate.first>=moderate.correct*basic.first&&
    moderate.correct*advanced.first>=advanced.correct*moderate.first;
  return {scopes,inversions,ordered};
}
// 學習進度 panel (issue #298): the learner's own first answers next to the editorial levels.
// Switching its scope only re-renders; it never touches the round, the filters or a timer.
const CALIBRATION_SCOPES={all:'四庫合計',core:'共筆與歷屆',bcsc:'BCSC',hard:'Hard',extra:'自編陌生病例',
  'core-past':'核心：考古題考點','core-self':'核心：自編題'};
const CALIBRATION_LABELS={basic:'基礎',moderate:'中等',advanced:'進階'};
let quizCalibrationScope='all',quizCalibrationOpen=false;
document.addEventListener('toggle',e=>{
  if(e.target.matches?.('[data-quiz-calibration]')&&e.target.isConnected)quizCalibrationOpen=e.target.open;
},true);
function quizCalibrationChange(el){
  if(el?.id!=='quiz-calibration-scope')return false;
  if(!Object.hasOwn(CALIBRATION_SCOPES,el.value))return true;
  quizCalibrationScope=el.value;
  render();document.getElementById('quiz-calibration-scope')?.focus?.({preventScroll:true});
  return true;
}
function quizCalibrationMarkup(today=weeklyDate()){
  if(SPEC.id!=='oph')return '';
  const summary=calibrationSummary(today),name=quizCalibrationScope,cells=summary.scopes[name];
  const min=name==='all'?CALIBRATION_MIN.all:CALIBRATION_MIN.scope,label=CALIBRATION_SCOPES[name];
  const options=Object.entries(CALIBRATION_SCOPES).map(([id,text])=>
    `<option value="${id}"${id===name?' selected':''}>${text}</option>`).join('');
  const rows=CALIBRATION_LEVELS.map(level=>{
    const {first,correct,rate}=cells[level];
    const shown=rate===null?`—<span class="quiz-calibration-low">樣本不足（${first}/${min}）</span>`:
      `<strong>${Math.round(rate*100)}%</strong>`;
    return `<tr data-calibration-level="${level}" data-first="${first}" data-correct="${correct}" data-rate="${rate===null?'':rate}">
      <th scope="row">${CALIBRATION_LABELS[level]}</th><td>${first}</td><td>${correct}</td><td>${shown}</td></tr>`;
  }).join('');
  const inversions=summary.inversions.filter(x=>x.scope===name);
  const missing=CALIBRATION_LEVELS.some(level=>cells[level].rate===null);
  const verdict=inversions.length?inversions.map(x=>
      `<li>${CALIBRATION_LABELS[x.harder]}題的首答正確率比${CALIBRATION_LABELS[x.easier]}題高 ${Math.round(x.gap*100)} 個百分點</li>`).join(''):
    `<li>${missing?'首答樣本不足，暫不判讀':'你的首答正確率與編輯分級順序一致'}</li>`;
  return `<details class="quiz-calibration" data-quiz-calibration${quizCalibrationOpen?' open':''}>
    <summary>難度校準<span>${label}</span></summary>
    <select class="select" id="quiz-calibration-scope" aria-label="難度校準統計範圍">${options}</select>
    <div class="quiz-calibration-scroll"><table aria-label="${label}各難度首答正確率">
      <thead><tr><th scope="col">編輯分級</th><th scope="col">首答題數</th><th scope="col">首答答對</th><th scope="col">首答正確率</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <ul class="quiz-calibration-verdict" data-calibration-verdict="${inversions.length?'inverted':missing?'insufficient':'ordered'}">${verdict}</ul>
    <p>這是你自己的首答資料，只用來對照編輯分級，不能換算成甄審通過率；題目分級本身不會因此改變。</p>
  </details>`;
}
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
// Compare like-for-like, saved changes only. The report triggering the next
// schedule is deliberately excluded, so the same pairs are available in the
// preview and on rollover. No forecasts or inferred plans enter this history.
function weeklyRefinementEmpty(week,reason){
  return {through:Math.max(0,week-2),reason,actions:[],
    delta:{quiz:0,mistakes:0,textbook:0,learn:0,practice:0}};
}
function weeklyPublicRefinement(ref,blind){
  if(!ref||blind&&ref.actions.some(a=>a.bank))return null;
  return ref;
}
function weeklyRefinement(report,week,trend,bank){
  const current=entries[weeklyBaselineKey(report,week)];
  if(current&&current.date<=report.today)return current.impact?.refinement||null;
  if(week<5)return weeklyRefinementEmpty(week,'early');
  const goal=report.hours*3600;
  const groups=new Map();
  let records=0;
  const add=(kind,direction,after,before,retested=0,corrected=0)=>{
    const key=kind+direction,byBank=kind==='bank';
    const change=weeklyDirection(after,before,byBank?5:10);
    if(change==='sparse')return;
    if(!groups.has(key))groups.set(key,{kind,bank:byBank?bank:'',direction,weeks:[],
      before:{first:0,correct:0},after:{first:0,correct:0},
      positive:0,negative:0,neutral:0,retested:0,corrected:0});
    const g=groups.get(key);
    if(g.weeks.length>=6)return;
    g.weeks.unshift(number);
    for(const k of ['first','correct']){
      g.before[k]+=before[k];
      g.after[k]+=after[k];
    }
    g.retested+=retested;g.corrected+=corrected;
    if(change==='up'&&(!byBank||3*corrected>=2*retested))g.positive++;
    else if(change==='down'&&(!byBank||3*corrected<=retested))g.negative++;
    else g.neutral++;
  };
  let number=week-2;
  for(;number>=2;number--){
    const prior=trend[number-2],row=trend[number-1];
    const saved=entries[weeklyBaselineKey(report,number)],a=saved?.impact;
    if(!a?.applied||row.end>=report.today||saved.date>row.end)continue;
    records++;
    if(a.timeChanged){
      for(const kind in a.base){
        const shift=saved.seconds[kind]-a.base[kind];
        if(Math.abs(shift)*100>=goal)add(kind,shift>0?'more':'less',row,prior);
      }
    }
    if(!bank||week>=25||bank!==a.bank||!a.orderChanged||groups.get('bankmore')?.weeks.length===6)continue;
    let targeted=0,retested=0,corrected=0;
    for(const id of a.targets){
      const q=weeklyIndex().get(id);
      if(q.bankKind!==bank)continue;
      targeted++;
      const outcome=weeklyImpactStatus(q,{start:row.start,end:row.end,date:saved.date},row.end);
      if(outcome==='corrected')corrected++;
      if(outcome==='corrected'||outcome==='stillWrong')retested++;
    }
    if(retested>=3&&2*retested>=targeted)add('bank','more',row.banks[bank],prior.banks[bank],retested,corrected);
  }
  const comparable=[...groups.values()].filter(g=>g.weeks.length>=2);
  const actions=[];
  for(const g of comparable){
    const votes=Math.max(g.positive,g.negative);
    if(votes<2||2*votes<=g.weeks.length)continue;
    actions.push({...g,effect:g.positive>g.negative?'reinforce':'revise'});
  }
  if(!actions.length)return weeklyRefinementEmpty(week,!records?'unrecorded':comparable.length?'mixed':'insufficient');
  // Only after the ordinary schedule has been allocated can we match
  // directions in real seconds (a weight change alone is not sufficient).
  return {...weeklyRefinementEmpty(week,'insufficient'),actions,pending:true};
}

function weeklyRefinementKind(a){
  return a.bank?(a.effect==='reinforce'?'mistakes':'textbook'):a.kind;
}
function weeklyRefinementSign(a){
  return a.bank||((a.direction==='more')===(a.effect==='reinforce'))?1:-1;
}
function weeklyRefinementSplit(daily,actions,rate){
  const old=daily.focus,weights={...old.weights},balance={...old.balance};
  const sum=w=>Object.values(w).reduce((n,v)=>n+v,0);
  for(const a of actions)weights[weeklyRefinementKind(a)]*=1+rate*weeklyRefinementSign(a);
  const total=sum(weights),previous=sum(old.weights);
  for(const k in weights){
    balance[k]+=daily.time.goalSeconds*(weights[k]/total-old.weights[k]/previous);
  }
  const focus={...old,weights,balance};
  const days=daily.days.map(day=>day.focus?{...day,focus:dailyAllocateFocus(day,focus)}:day);
  return {days,focus};
}
function weeklyApplyRefinement(daily,ref){
  const a=daily.adjustment;
  if(!ref.pending){
    // Reuse exactly one recorded dose. The ordinary focus still reacts to
    // new work, and a bank no longer prioritized gets no extra emphasis.
    const actions=ref.actions.filter(x=>!x.bank||x.bank===a.bank);
    if(actions.length)weeklyRefinementUpdate(daily,weeklyRefinementSplit(daily,actions,ref.rate));
    return;
  }
  const normal=weeklyPlanTotals(daily),base=weeklyPlanTotals(daily.original);
  const goal=daily.time.goalSeconds;
  const bank=ref.actions.find(x=>x.bank);
  const gap=x=>normal[x.kind]-base[x.kind];
  const votes=x=>Math.max(x.positive,x.negative);
  const candidates=ref.actions.filter(x=>!x.bank&&Math.abs(gap(x))*100>=goal&&
    (gap(x)>0)===(x.direction==='more')&&(!bank||x.kind!==weeklyRefinementKind(bank)))
    .sort((x,y)=>votes(y)-votes(x)||Math.abs(gap(y))-Math.abs(gap(x)));
  const actions=bank?[bank]:[];
  if(candidates.length)actions.push(candidates[0]);
  a.refinement=weeklyRefinementEmpty(daily.week,'insufficient');
  if(!actions.length)return;
  // The same controls apply at 3–12 h/week. Reduce the dose on a tight
  // schedule. Never erase a protected block or reverse the immediate signal.
  for(const selected of bank&&actions.length>1?[actions,[bank]]:[actions]){
    for(const rate of [.05,.025,.0125,.00625]){
      const split=weeklyRefinementSplit(daily,selected,rate),totals=weeklyPlanTotals(split);
      const delta=Object.fromEntries(Object.keys(a.refinement.delta).map(k=>[k,totals[k]-normal[k]]));
      if(Object.values(delta).some(n=>Math.abs(n)*50>goal))continue;
      if(selected.some(x=>{
        const diff=delta[weeklyRefinementKind(x)];
        if(x.bank)return diff<0;
        return diff*weeklyRefinementSign(x)<=0||x.effect==='revise'&&Math.abs(diff)*2>Math.abs(gap(x));
      }))continue;
      weeklyRefinementUpdate(daily,split);
      a.refinement={through:ref.through,reason:'applied',actions:selected,rate,delta};
      return;
    }
  }
}
function weeklyRefinementUpdate(daily,split){
  daily.focus=split.focus;
  for(let i=0;i<daily.days.length;i++)if(split.days[i].focus)daily.days[i].focus=split.days[i].focus;
}

// Optional bounded v3 metadata. A bad extension cannot invalidate a saved
// opening allocation, change a historical target, or supply arbitrary labels.
function weeklyRefinementEntry(value,week,hours,bank,split){
  if(!value||value.reason!=='applied'||week<5||value.through!==week-2||
     ![.05,.025,.0125,.00625].includes(value.rate)||!Array.isArray(value.actions)||
     !value.actions.length||value.actions.length>2||!value.delta||typeof value.delta!=='object'||
     Array.isArray(value.delta)||Object.keys(value.delta).length!==5)return null;
  const ref=weeklyRefinementEmpty(week,'applied'),goal=3600*hours;
  for(const k in ref.delta){
    const n=value.delta[k];
    if(!Number.isInteger(n)||Math.abs(n)*50>goal||split[k]-n<0)return null;
    ref.delta[k]=n;
  }
  if(Object.values(ref.delta).reduce((s,n)=>s+n,0)!==0)return null;
  const count=n=>Number.isInteger(n)&&n>=0&&n<=weeklyIndex().size;
  for(const a of value.actions){
    if(!a||!Array.isArray(a.weeks)||a.weeks.length<2||a.weeks.length>6||
      a.weeks.some((n,i)=>!Number.isInteger(n)||n<2||n>week-2||i&&n<=a.weeks[i-1]))return null;
    const {kind,direction,effect,positive,negative,neutral,retested,corrected,before,after}=a;
    if(typeof kind!=='string'||typeof a.bank!=='string')return null;
    const byBank=kind==='bank',n=a.weeks.length;
    if(byBank?(!bank||bank!==a.bank||week>=25||direction!=='more'):(!Object.hasOwn(split,kind)||a.bank!==''))return null;
    if(!['more','less'].includes(direction)||!['reinforce','revise'].includes(effect)||
       ![positive,negative,neutral,retested,corrected].every(count)||positive+negative+neutral!==n||
       (effect==='reinforce'?positive:negative)*2<=n||corrected>retested||
       (byBank?retested<3*n:retested!==0)||
       ref.actions.some(x=>!!x.bank===byBank||weeklyRefinementKind(x)===weeklyRefinementKind(a)))return null;
    for(const r of [before,after]){
      if(!count(r?.first)||!count(r.correct)||r.correct>r.first||r.first<(byBank?5:10)*n)return null;
    }
    if(byBank&&(corrected<2*positive||retested-corrected<2*negative||retested>before.first-before.correct))return null;
    const change=ref.delta[weeklyRefinementKind(a)]*weeklyRefinementSign(a);
    if(byBank?change<0:change<=0)return null;
    const pair=r=>({first:r.first,correct:r.correct});
    ref.actions.push({kind,bank:a.bank,direction,effect,weeks:[...a.weeks],positive,negative,neutral,
      corrected,retested,before:pair(before),after:pair(after)});
  }
  ref.rate=value.rate;
  return ref;
}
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
/* weekly:end */
function pendingCard(section){return `<section class="card empty specialty-pending" aria-label="內容待補"><p class="eyebrow">${esc(SPEC.appTitle)}</p><h2>${esc(SPEC.label)} · ${esc(section)}：內容待補</h2><p>內容待補 — 僅收錄經核對之真實教材與歷屆考點，整理完成後公開。</p><p class="small">你仍可先使用「故事與證據」、「每日計畫」、「我的連結」與「保存與同步」整理個人備審與面試素材；各科進度獨立保存，互不覆蓋。</p></section>`;}
applySpecialtyBranding();
let entries=Object.create(null),meta=Object.create(null),dirty=false,toastTimer;
let S={workshop:'stories',story:D.storySeeds[0]?.id||'',evidence:D.evidenceSeeds[0]?.id||'',storyTarget:null,tab:'today',original:1,originalQuery:'',originalScope:'all',originalPage:0,originalResultPage:0,originalFocus:0,search:'',searchChapter:'all',topic:'all',mode:'all',ids:D.questions.map(q=>q.id),qi:0,selected:null,confidence:0,round:Object.create(null),learn:D.topics[0]?.id||'',recall:false,learnExpandAll:true,learnDigest:false,revealed:new Set(),interview:D.interview[0]?.id||'',followup:0,seconds:D.interview[0]?.durationSeconds||180,deadline:null,onCall:false};
const put=(key,value)=>{const submitted={...value,at:now()};weeklySubmit(key,submitted);entries[key]=submitted;changed();};
const putMeta=(key,value)=>{meta[key]={...seedMeta(key),...(meta[key]||{}),...value,at:now()};changed();};
function changed(){dirty=true;$('#save-status').textContent='本次進度已更新 · 離開前請匯出';$('.topbar').classList.add('is-dirty');progressChanged();}
function toast(message){$('#toast').textContent=message;$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,3500);}
function refs(urls){const safe=[...new Set(urls||[])].filter(u=>/^https:\/\//.test(u));return safe.length?`<details class="refs"${typeof learnOpenAttr==='function'?learnOpenAttr():''}><summary>查看公開參考來源</summary><ul>${safe.map((u,i)=>`<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(new URL(u).hostname)} · 來源 ${i+1}</a></li>`).join('')}</ul></details>`:'';}

const btn=(text,action,value='',cls='')=>`<button class="btn ${cls}" data-action="${action}" data-value="${esc(value)}">${text}</button>`;
const list=items=>`<ul>${items.map(x=>`<li class="lesson-point">${!S.recall&&typeof hlLearnText==='function'?hlLearnText(esc(x)):esc(x)}</li>`).join('')}</ul>`;
function stats(){const qs=D.questions.filter(q=>entries['q:'+q.id]);return {answered:qs.length,correct:qs.filter(q=>entries['q:'+q.id].correct).length,wrong:qs.filter(q=>!entries['q:'+q.id].correct).length,interviews:D.interview.filter(i=>entries['interview:'+i.id]?.practiced).length,topics:D.topics.filter(t=>entries['topic:'+t.id]?.done).length};}
function heading(k,title,sub,right=''){return `<div class="heading"><div><h1>${title}</h1><p class="subtitle">${sub}</p></div>${right}</div>`;}
function switchTab(tab){if(!navs.some(n=>n[0]===tab)||!tabAllowed(tab))return;$('.rail').classList.remove('nav-open');$('#nav-toggle').setAttribute('aria-expanded','false');if(tab!=='interview'&&S.deadline)pauseTimer();S.tab=tab;render();window.scrollTo({top:0,behavior:'instant'});$('#main').focus({preventScroll:true});}
function question(){return D.questions.find(q=>q.id===S.ids[S.qi]);}
function startQuiz(topic='all',mode='all',first=null){window.OphStudy?.leave();S.topic=topic;S.mode=mode;S.ids=D.questions.filter(q=>(topic==='all'||q.topicId===topic||mergedInto(q.topicId)===topic)&&(mode==='all'||(mode==='new'&&!entries['q:'+q.id])||(mode==='safety'&&q.safety)||(mode==='reserve'&&q.reserve)||(mode==='kaogu-hosp'&&q.pastExam&&/歷屆/.test(String(q.source||'')))||(mode==='kaogu'&&q.pastExam)||(mode==='wrong'&&entries['q:'+q.id]&&!entries['q:'+q.id].correct)||(mode==='due'&&srsDueNow(entries['study:srs:shared:'+q.id]))||(mode==='srs-weak'&&srsWeakEntry(entries['study:srs:shared:'+q.id]))||(mode==='uncertain'&&entries['q:'+q.id]&&meta['q:'+q.id]?.confidence===1))).sort((a,b)=>{const d=(a.topicId!==topic)-(b.topicId!==topic);return d||(SPEC.id!=='oph'&&mode==='kaogu'?(/歷屆/.test(String(b.source||'')))-(/歷屆/.test(String(a.source||''))):0);}).map(q=>q.id);S.qi=Math.max(0,first?S.ids.indexOf(first):0);startCoreDifficulty(first);S.selected=null;S.confidence=0;S.round=Object.create(null);quizBankMode='core';specQuizMode='mcq';switchTab('quiz');}
function moveQuestion(n){window.OphStudy?.leave();S.qi=Math.max(0,Math.min(S.ids.length-1,n));S.selected=null;S.confidence=0;render();$('.question-stem')?.focus({preventScroll:true});}
function pastExamBadge(q){if(SPEC.id==='oph'||!q?.pastExam)return '';const s=Array.isArray(q.source)?q.source.join('；'):String(q.source||'');if(/歷屆/.test(s)){const m=s.match(/[（(]([^）)]+)[）)]/),raw=m?m[1].split(/[：:]/)[0].trim():'',h=raw.length>26?raw.slice(0,25)+'…':raw;return `<span class="tag">歷屆考點${h?' · '+esc(h):''}</span>`;}return '<span class="tag">考古考點</span>';}
function quiz(){if(!D.questions.length)return heading('01 / WRITTEN PRACTICE','筆試練習','先說出你的判斷，再用解析找出下一個要補強的概念。')+pendingCard('筆試練習');const st=stats(),q=question(),response=q?S.round[q.id]:null;const answered=response!==undefined&&response!==null;const hasHospPast=SPEC.id!=='oph'&&D.questions.some(x=>x.pastExam&&/歷屆/.test(String(x.source||'')));const topicOptions=orderedTopics().map(t=>`<option value="${t.id}" ${S.topic===t.id?'selected':''}>${t.chapter?(SPEC.id==='oph'?'共筆 ':'第 ')+String(t.chapter).padStart(2,'0')+(SPEC.id==='oph'?' · ':' 章 · '):'重點 · '}${esc(shortTitle(t.id))}</option>`).join('');
return heading('01 / WRITTEN PRACTICE',S.mode==='wrong'?'錯題再練':S.mode==='uncertain'?'不確定題再練':S.mode==='due'?'到期複習':S.mode==='srs-weak'?'SRS 弱項再練':'筆試練習','先說出你的判斷，再用解析找出下一個要補強的概念。',`<div class="heading-stat"><strong>${st.answered}<i> / ${D.questions.length}</i></strong><span>題已練習<br>${st.wrong} 題待補強</span></div>`)+`<div class="grid"><section><div class="toolbar quiz-toolbar"><label class="small" for="topic-filter">主題</label><select class="select" id="topic-filter"><option value="all">全部主題</option>${topicOptions}</select><select class="select" id="mode-filter" aria-label="練習題目範圍"><option value="all" ${S.mode==='all'?'selected':''}>全部題目</option><option value="new" ${S.mode==='new'?'selected':''}>尚未作答</option><option value="safety" ${S.mode==='safety'?'selected':''}>急症與安全題</option><option value="reserve" ${S.mode==='reserve'?'selected':''}>進階保留題</option>${hasHospPast?`<option value="kaogu-hosp" ${S.mode==='kaogu-hosp'?'selected':''}>110–113 各院考古單選</option><option value="kaogu" ${S.mode==='kaogu'?'selected':''}>歷屆與講義考點</option>`:`<option value="kaogu" ${S.mode==='kaogu'?'selected':''}>考古題考點</option>`}<option value="wrong" ${S.mode==='wrong'?'selected':''}>只練錯題</option><option value="uncertain" ${S.mode==='uncertain'?'selected':''}>不確定的題目</option><option value="due" ${S.mode==='due'?'selected':''}>到期複習（SRS）</option><option value="srs-weak" ${S.mode==='srs-weak'?'selected':''}>SRS 弱項</option></select></div>${q?`<article class="card question-card"><div class="question-progress" aria-hidden="true"><span style="width:${S.ids.filter(id=>S.round[id]).length/S.ids.length*100}%"></span></div><div class="question-top"><span class="tag">${esc(shortTitle(q.topicId))}</span>${pastExamBadge(q)}<span>${q.sourceId?esc(q.sourceId)+' · ':''}第 ${String(S.qi+1).padStart(2,'0')} 題 / ${String(S.ids.length).padStart(2,'0')}</span></div><div class="question-body"><h2 class="question-stem" tabindex="-1">${esc(q.stem)}</h2><fieldset class="options"><legend>請選擇一個答案</legend>${q.options.map((op,i)=>`<label class="option ${answered?(i===q.correctIndex?'correct':i===response.choice?'wrong':''):S.selected===i?'selected':''}"><input type="radio" name="answer" value="${i}" ${(answered?response.choice:S.selected)===i?'checked':''} ${answered?'disabled':''}><span class="letter">${'ABCD'[i]}</span><span class="option-text">${esc(op)}</span>${answered&&i===q.correctIndex?'<span class="option-status">✓ 正解</span>':answered&&i===response.choice?'<span class="option-status">你的答案</span>':''}</label>`).join('')}</fieldset>${!answered?`<fieldset class="confidence"><legend>這一題有多確定？</legend>${[[1,'還不確定'],[2,'有些把握'],[3,'很有把握']].map(([n,label])=>`<button class="chip" data-action="confidence" data-value="${n}" aria-pressed="${S.confidence===n}">${label}</button>`).join('')}</fieldset><div class="question-actions"><button class="btn primary" data-action="submit" ${S.selected===null?'disabled':''}>確認答案</button><span class="small">${q.pastExam&&SPEC.id!=='oph'?'歷屆考點改寫<br>單選練習':'自編單選練習<br>非歷屆試題'}</span></div>`:feedback(q,response)+(window.OphStudy?.ratingHtml('shared',q.id)||'')}</div><div class="question-footer"><button class="btn subtle" data-action="prev" ${S.qi===0?'disabled':''}>上一題</button><span>${S.ids.filter(id=>S.round[id]).length} / ${S.ids.length} 本輪已答</span><button class="btn" data-action="${S.qi===S.ids.length-1?'finish':'next'}">${S.qi===S.ids.length-1?'本輪總結':'下一題'}</button></div></article>`:`<div class="card empty"><h2>目前沒有符合的題目</h2><p>${S.mode==='wrong'?'先完成一輪練習，錯題會出現在這裡。':S.mode==='uncertain'?'選擇「還不確定」後提交答案，就能在這裡再練一次。':S.mode==='due'?'目前沒有到期的複習題目；作答並評分熟悉度後，到期題會出現在這裡。':S.mode==='srs-weak'?'目前沒有 SRS 弱項（答錯、重來或微卡題目會出現在這裡）。':'這個主題可先從主動複習開始。'}</p>${btn('練習全部題目','all','','primary')}</div>`}</section><aside class="quiz-side"><div class="card side-card"><h3>本輪題目</h3><div class="q-grid">${S.ids.map((id,i)=>{const r=S.round[id];return `<button class="q-num ${i===S.qi?'current ':''}${r?(r.correct?'good':'bad'):''} ${r?.confidence===1?'uncertain':''}" data-action="jump" data-value="${i}" aria-label="第 ${i+1} 題${r?(r.correct?'，答對':'，待補強'):''}" ${i===S.qi?'aria-current="step"':''}>${i+1}</button>`;}).join('')}</div><div class="legend"><span>答對</span><span>待補強</span></div><p class="small" style="margin-top:14px">外框為目前題目；下方小點表示作答時不確定。</p></div><div class="card side-card"><h3>把一題練完整</h3><ol class="method-list"><li><div><strong>找出關鍵線索</strong><span>題目在問診斷、定位，還是優先處置？</span></div></li><li><div><strong>解釋你的選擇</strong><span>先想理由，再查看答案。</span></div></li><li><div><strong>留下一句修正</strong><span>把易錯點變成下次會記得的提醒。</span></div></li></ol></div><div class="card side-card today-card"><p class="eyebrow">TODAY’S FOCUS</p><h3>今天，完成一小步</h3><p>${esc(D.plan.find(p=>p.date===day)?.goals[0]||'重練一個錯題主題，再完成一輪面試口述。')}</p>${btn('查看每日計畫','tab','plan')}</div></aside></div>`;
}
function feedback(q,r){const m=meta['q:'+q.id]||{},pieces=q.explanation.split(/\n\n常見陷阱：/),highWrong=r.confidence===3&&!r.correct;return `<section class="feedback ${r.correct?'':'is-wrong'}" aria-label="作答解析"><div class="feedback-head" role="status">${r.correct?'✓ 答對了':'這一題值得再練一次'} · 正確答案 ${'ABCD'[q.correctIndex]}</div><div class="feedback-content">${coreDifficultyNote(q)}${calibrationPersonalNote(q)}${highWrong?'<p class="confidence-note">你剛才很有把握。先找出原本判斷與解析的差異，再重練一次。</p>':r.confidence===1?'<p class="confidence-note">你標記為不確定；可以從「不確定的題目」再練習。</p>':''}<div class="reason-step"><span class="step-number">1</span><div><h3>為什麼是這個答案</h3><p>${esc(pieces[0])}</p></div></div>${pieces[1]?`<div class="trap"><strong>容易混淆的地方</strong><br>${esc(pieces.slice(1).join('\n'))}</div>`:''}<div class="reason-step"><span class="step-number">2</span><div><h3>換你說一次</h3><p>不用看選項，說出支持「${esc(q.options[q.correctIndex])}」的關鍵。再選一個干擾選項，解釋它為什麼不符合題幹。</p></div></div><label class="field-label" for="error-reason">我的判斷卡在哪裡？</label><select class="select" id="error-reason"><option value="">選擇一個原因（選填）</option>${['概念不熟','漏看關鍵線索','優先順序混淆','計算或單位錯誤','答對但不夠確定','已掌握，能解釋'].map(x=>`<option ${m.reason===x?'selected':''}>${x}</option>`).join('')}</select><label class="field-label" for="reflection">留給下次的一句提醒</label><textarea class="input" id="reflection" maxlength="2000" placeholder="例如：先確認題目問的是什麼；再寫下這題要記住的差別。">${esc(m.note||'')}</textarea><div class="actions" style="margin-top:15px">${btn('複習這個概念','learn-topic',q.topicId,'small')}${btn('重新作答','retry','','small subtle')}</div>${questionSource(q)}${medicalReviewNote(q.medicalReview)}${refs(q.refs)}</div></section>`;}
function learn(){if(!D.topics.length)return heading('02 / ACTIVE RECALL','主動複習','讀過之後，遮住答案。能用自己的話說出來，才算完成一次回想。')+pendingCard('主動複習');const t=D.topics.find(x=>x.id===S.learn)||D.topics[0],st=stats();return heading('02 / ACTIVE RECALL','章節教材','閱讀重點，或遮住答案主動回想；能用自己的話說出來，才算記住。',`<div class="heading-stat"><strong>${orderedTopics().filter(x=>entries['topic:'+x.id]?.done).length}<i> / ${orderedTopics().length}</i></strong><span>已複習</span></div>`)+`<div class="two-col"><aside class="card topic-menu" aria-label="複習主題">${orderedTopics().map((x,i)=>`<button class="topic-button ${x.id===t.id?'active':''}" data-action="learn-topic" data-value="${x.id}" ${x.id===t.id?'aria-current="true"':''}><span class="index">${String(i+1).padStart(2,'0')}</span><span>${x.chapter?(SPEC.id==='oph'?'共筆 ':'第 ')+String(x.chapter).padStart(2,'0')+(SPEC.id==='oph'?' · ':' 章 · '):''}${esc(shortTitle(x.id))}</span>${entries['topic:'+x.id]?.done?'<span class="done">✓</span>':''}</button>`).join('')}</aside><article class="card reading-card${S.learnDigest?' is-digest-mode':''}"><p class="eyebrow">${topicEyebrow(t)}</p><h2>${esc(t.title)}</h2><p class="lead">${esc(t.summary)}</p>${mergedNotice(t)}${enrichmentNav(t)}<div class="study-switch" role="group" aria-label="複習方式"><button class="btn ${!S.recall&&!S.learnDigest&&S.learnExpandAll!==false?'active':''}" data-action="recall" data-value="expand" aria-pressed="${!S.recall&&!S.learnDigest&&S.learnExpandAll!==false}">📖 全展開閱讀（免點開）</button><button class="btn ${!S.recall&&S.learnDigest?'active':''}" data-action="recall" data-value="digest" aria-pressed="${!S.recall&&S.learnDigest}">⚡ 速讀記憶骨架（濃縮卡）</button><button class="btn ${!S.recall&&!S.learnDigest&&S.learnExpandAll===false?'active':''}" data-action="recall" data-value="off" aria-pressed="${!S.recall&&!S.learnDigest&&S.learnExpandAll===false}">🗂️ 分段收合閱讀</button><button class="btn ${S.recall?'active':''}" data-action="recall" data-value="on" aria-pressed="${S.recall}">🧠 遮住答案，主動回想</button></div>${typeof chapterHighYieldBar==='function'?chapterHighYieldBar(t):''}${renderLessonContent(t)}${chapterExtras(t)}<p class="learning-note notes-testpoint-section"><strong>${t.chapter?'🎯 勘誤與判讀提醒（必考鐵律）：':''}</strong>${typeof hlLearnText==='function'?hlLearnText(esc(t.notes)):esc(t.notes)}</p>${refs(t.refs)}<div class="reading-actions">${btn(entries['topic:'+t.id]?.done?'✓ 已複習（可取消）':'標記已複習','topic-done',t.id)}${btn('練習此主題','practice-topic',t.id,'primary')}</div></article></div>`;}
function currentInterview(){return D.interview.find(i=>i.id===S.interview)||D.interview[0]||null;}
function ivEntry(){return entries['interview:'+S.interview]||{draft:'',ratings:[false,false,false,false,false],practiced:false};}
function updateIv(patch){put('interview:'+S.interview,{...ivEntry(),...patch});}
function formatTime(n){return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;}
function ivGroups(i){const groups=[['通用面試',D.interview.filter(x=>!x.clinical)],['臨床口試',D.interview.filter(x=>x.clinical)]].filter(g=>g[1].length);return groups.length<2?'':`<div class="iv-groups" role="group" aria-label="題組">${groups.map(([label,list])=>{const on=!list[0].clinical===!i.clinical;return `<button class="iv-group" data-action="interview" data-value="${esc(on?i.id:list[0].id)}" aria-pressed="${on}">${label}<span>${list.length}</span></button>`;}).join('')}</div>`;}
function interview(){const i=currentInterview();if(!i)return heading('03 / INTERVIEW STUDIO','面試演練','先用自己的話回答，再看參考口稿。這裡不錄音，也不自動評分。')+pendingCard('面試演練');const v=ivEntry(),rating=v.ratings.filter(Boolean).length;return heading('03 / INTERVIEW STUDIO','面試演練','先用自己的話回答，再看參考口稿。這裡不錄音，也不自動評分。',`<div class="heading-stat"><strong>${stats().interviews}<i> / ${D.interview.length}</i></strong><span>組已演練</span></div>`)+`${ivGroups(i)}<div class="two-col iv-layout"><aside class="card topic-menu" aria-label="面試題目">${D.interview.filter(x=>!x.clinical===!i.clinical).map((x,n)=>`<button class="topic-button ${x.id===i.id?'active':''}" data-action="interview" data-value="${x.id}" ${x.id===i.id?'aria-current="true"':''}><span class="index">${String(n+1).padStart(2,'0')}</span><span>${esc(x.title)}</span>${entries['interview:'+x.id]?.practiced?'<span class="done">✓</span>':''}</button>`).join('')}</aside><article class="card reading-card iv-practice"><div class="interview-stage"><div class="interview-top"><div><p class="eyebrow">考官提問</p><h2>${esc(i.question)}</h2><p class="subtitle">${esc(i.title)}</p></div><div class="timer-ring ${S.seconds===0?'finished':''}" id="timer-ring" style="--ratio:${S.seconds/i.durationSeconds*100}%"><div class="timer-core"><span id="timer" class="timer-value" role="timer" aria-label="剩餘 ${S.seconds} 秒">${formatTime(S.seconds)}</span><span class="small">練習倒數</span></div></div></div><div class="timer-controls"><button id="timer-toggle" class="btn primary" data-action="timer">${S.deadline?'暫停計時':S.seconds===0?'再練一次':S.seconds===i.durationSeconds?'開始計時':'繼續計時'}</button>${btn('重設','timer-reset','','subtle')}<span class="small">目標 ${i.durationSeconds} 秒 · 非官方時間限制</span></div><p id="timer-notice" class="small" role="status">${S.seconds===0?'時間到。先收好最後一句，再檢查是否直接回答問題。':''}</p></div><section class="framework"><h3>用三段，搭出你的回答</h3><div class="framework-grid"><div><strong><b>01</b> 先回答</strong>第一句直接說你的主張。</div><div><strong><b>02</b> 給證據</strong>${i.clinical?'用病史、檢查和定位支持判斷。':'用真實例子說明你的角色與行動。'}</div><div><strong><b>03</b> 收回主題</strong>${i.clinical?'交代紅旗、求援與下一步。':'說明學到什麼、限制或下一步。'}</div></div></section>${i.clinical?'':personalInterviewTools(i)}<label class="field-label" for="iv-draft">我的回答草稿</label><textarea class="input draft" id="iv-draft" maxlength="12000" placeholder="我想回答的是…&#10;&#10;一個真實的例子：當時的情境、我的角色、我做了什麼…&#10;&#10;這讓我學到…；下一步我會…">${esc(v.draft)}</textarea><div class="draft-meta"><span class="small">文字會自動保存；連上雲端後也會同步到其他裝置。</span><span class="small" id="draft-count">${v.draft.length} 字</span></div><h3>回看這一輪：哪裡已經做到？</h3><div class="rubric">${i.rubric.map((r,n)=>`<label class="check-label"><input type="checkbox" class="rating" data-index="${n}" ${v.ratings[n]?'checked':''}><span>${esc(r)}</span></label>`).join('')}</div><div class="rating-feedback" id="rating-feedback">${ratingText(i,v.ratings)}</div><label class="field-label" for="iv-improve">下一輪只改進一件事</label><textarea id="iv-improve" class="input" maxlength="2000" placeholder="例如：第一句縮短；補清楚自己的角色；把結尾拉回臨床學習。">${esc(meta['interview:'+i.id]?.note||'')}</textarea><div class="reading-actions">${btn(v.practiced?'✓ 更新這輪演練':'完成這輪演練','iv-done','','primary')}${btn('下一個題目','iv-next')}</div></article><aside class="iv-reference" aria-label="參考答案與追問">${i.followups?.length?`<section class="followup"><p class="eyebrow">FOLLOW-UP ${S.followup+1} / ${i.followups.length}</p><p>${esc(i.followups[S.followup%i.followups.length])}</p>${btn('換一個追問','followup','','small')}<label class="field-label" for="iv-followup">追問回答筆記</label><textarea class="input" id="iv-followup" maxlength="3000" placeholder="先直接回答這個追問，再補一個具體例子。">${esc(meta['followup:'+i.id+':'+S.followup]?.note||'')}</textarea>${followupReference(i)}</section>`:''}${i.clinical?clinicalSource(i):''}${interviewSamples(i)}<details class="model"><summary>${i.clinical?'查看臨床參考回答':'查看通用回答架構'}</summary><div><p class="preline">${esc(i.answer)}</p><p class="small">${esc(i.personalizationRequired)}</p></div></details>${interviewDetailed(i)}</aside></div>`;}
function personalInterviewTools(i){return `<section class="personal-answer"><div class="preview-heading"><span class="tag">${esc(i.basis||'演練草稿')}</span><span class="small">公開版空白架構 · 請自行填寫</span></div><h3>從通用架構開始練</h3><p class="preline">${esc(i.shortAnswer||'')}</p><div class="actions">${btn('帶入完整架構','use-model','','small primary')}${btn('帶入短版架構','use-short','','small')}</div><p class="small">架構會附加到下方草稿，請以自己的真實資料填寫。</p>${SPEC.id!=='oph'&&i.source?`<p class="small">依據來源：${esc(Array.isArray(i.source)?i.source.join('；'):i.source)}</p>`:''}<details class="fact-sheet"><summary>填寫與核對提醒</summary><h3>待自行填寫</h3>${list(i.keyFacts||[])}<h3>表達時留意</h3>${list(i.pitfalls||[])}<p class="small">${esc(i.personalizationRequired||'')}</p></details></section>`;}
function personalSourceList(){return `<section class="card reading-card"><h2>自行填寫與核對</h2><p class="lead">公開版不提供個人履歷或私人附件；請依自己的真實資料完成模板。</p></section>`;}

function ratingText(i,ratings){const n=ratings.filter(Boolean).length;return n===5?'5 / 5 項已自評完成。下一輪試著不看草稿，自然說完。':`${n} / 5 項已自評完成。下一輪優先檢查：${esc(i.rubric[ratings.findIndex(x=>!x)])}。`;}
const storyFields=[['title','故事名稱','用一句話辨識這件事，例如一次交班協調。',120],['context','情境與任務','什麼時間、什麼工作情境？保留必要背景，省略病人可識別資訊。',1800],['role','我的角色與督導','我實際負責什麼？誰負責指導或最後決策？',1800],['challenge','困難與重要性','為什麼這件事不容易？若未處理，會影響什麼？',1800],['action','我採取的行動','依順序寫出你實際做的 2–3 件事，區分自己的工作與團隊成果。',1800],['result','結果與證據','發生了什麼可觀察的改變？不知道或沒有數據時，清楚寫出限制。',1800],['reflection','反思與'+SPEC.label+'訓練的連結','下次如何做得更好？這段經歷如何幫助你成為可靠的住院醫師？',1800]];
const qualityLabels=['挑戰是否具體','對他人的影響是否清楚','自己的行動是否清楚','事件的重要性是否清楚'];
const evidenceFields=[['title','研究或經歷名稱','寫正式題名或可核對的經歷名稱。',200],['role','本人負責的工作','寫自己的責任，不把團隊整體工作都歸給自己。',1800],['method','方法或具體行動','用了什麼方法？為什麼選它？保留面試者能理解的關鍵。',1800],['result','主要產出或結果','只填一項能由正式稿或紀錄支持的結果，保留分析單位。',1800],['limits','限制與意義','結果能支持什麼？不能推論什麼？如何連回臨床工作？',1800],['status','目前狀態與核對日期','例如投稿中／修回中／已接受；或任職起訖。請附核對日期。',600],['proof','可核對的依據','記下正式稿版本、表格編號或通知日期，不必貼入私人連結或病人資料。',1000]];
function formFields(fields,value,kind){return fields.map(([key,label,hint,max])=>`<label class="field-label" for="${kind}-${key}">${esc(label)}</label><textarea class="input ${key==='title'?'compact-input':''}" id="${kind}-${key}" data-work-kind="${kind}" data-work-field="${key}" maxlength="${max}" placeholder="${esc(hint)}">${esc(value[key]||'')}</textarea>`).join('');}
function seedMeta(key){const [kind,id]=key.split(':');const source=kind==='story'?D.storySeeds:kind==='evidence'?D.evidenceSeeds:[];return {...(source.find(x=>x.id===id)?.defaults||{}),at:'1970-01-01T00:00:00.000Z'};}
function exportMeta(){const all={};for(const [kind,seeds] of [['story',D.storySeeds],['evidence',D.evidenceSeeds]])for(const seed of seeds)if(seed.defaults)all[kind+':'+seed.id]=seedMeta(kind+':'+seed.id);return {...all,...meta};}
function storyValue(){return {...seedMeta('story:'+S.story),...(meta['story:'+S.story]||{})};}
function evidenceValue(){return {...seedMeta('evidence:'+S.evidence),...(meta['evidence:'+S.evidence]||{})};}
function filled(value,fields){return fields.filter(([k])=>String(value[k]||'').trim()).length;}
function storyOutline(v){return storyFields.filter(([k])=>k!=='title'&&v[k]?.trim()).map(([k,label])=>`${label}：${v[k].trim()}`).join('\n\n');}
function evidenceOutline(v){return evidenceFields.filter(([k])=>v[k]?.trim()).map(([k,label])=>`${label}：${v[k].trim()}`).join('\n\n');}
function workshop(){const started=D.storySeeds.filter(s=>filled({...seedMeta('story:'+s.id),...(meta['story:'+s.id]||{})},storyFields)>0).length;return heading('04 / PERSONAL WORKSHOP','故事與證據','把真實經歷整理成可核對、能說出口的回答。',`<div class="heading-stat"><strong>${started}<i> / ${D.storySeeds.length}</i></strong><span>故事已開始</span></div>`)+`<div class="personal-strip"><span class="personal-monogram">筆</span><div><strong>公開練習版 · 自行填寫</strong><p>練習主軸：可靠的臨床工作、清楚的研究判斷、能接受回饋。</p></div></div><div class="study-switch workshop-tabs" role="group" aria-label="工作坊內容">${[['stories','故事工作坊'],['evidence','履歷證據卡'],['sources','資料來源']].map(([id,label])=>`<button class="btn ${S.workshop===id?'active':''}" data-action="workshop-mode" data-value="${id}" aria-pressed="${S.workshop===id}">${label}</button>`).join('')}</div>${S.workshop==='stories'?storyWorkshop():S.workshop==='evidence'?evidenceWorkshop():courseSources()}`;}
function storyWorkshop(){const seed=D.storySeeds.find(x=>x.id===S.story)||D.storySeeds[0];if(!seed)return pendingCard('故事工作坊');const v=storyValue(),suggested=(seed.interviewIds||[]).filter(id=>D.interview.some(i=>i.id===id));return `<div class="two-col"><aside class="card topic-menu" aria-label="故事類型">${D.storySeeds.map((s,i)=>`<button class="topic-button ${s.id===seed.id?'active':''}" data-action="story-select" data-value="${s.id}" ${s.id===seed.id?'aria-current="true"':''}><span class="index">0${i+1}</span><span>${esc(s.title)}<small class="menu-note">${filled({...seedMeta('story:'+s.id),...(meta['story:'+s.id]||{})},storyFields.slice(1))} / 6 段已填</small></span></button>`).join('')}</aside><article class="card reading-card"><p class="eyebrow">STORY ${D.storySeeds.indexOf(seed)+1} / ${D.storySeeds.length}</p><h2>${esc(seed.title)}</h2><p class="lead">${esc(seed.cue)}</p><p class="learning-note">模板保持空白。請填入自己的真實情境、角色、行動與結果；不要將提示文字當作已發生的經歷。</p>${formFields(storyFields,v,'story')}<section class="quality-panel"><h3>挑選值得多練的故事</h3><p class="small">1 分表示還不清楚，5 分表示具體且能核對。這是自評提示，並非錄取分數。</p><div class="quality-grid">${qualityLabels.map((label,i)=>`<label>${esc(label)}<select class="select story-quality" data-index="${i}" aria-label="${esc(label)}自評">${[0,1,2,3,4,5].map(n=>`<option value="${n}" ${(v.quality?.[i]||0)===n?'selected':''}>${n?n+' 分':'尚未自評'}</option>`).join('')}</select></label>`).join('')}</div><p class="small">優先選擇細節明確、較近期、和職務有關、時間內說得完，且能清楚交代倫理與角色的故事。你可以重用同一經歷，調整回答重點。</p></section><div class="work-preview"><div class="preview-heading"><h3>我的口述提綱</h3><span class="small" id="story-count">${filled(v,storyFields.slice(1))} / 6 段已填</span></div><p class="small">依你填寫的內容組合，不會自動補寫經歷。</p><p class="preline" id="story-preview">${esc(storyOutline(v)||'填入上方欄位，這裡會整理成口述提綱。')}</p></div>${D.interview.length?`<label class="field-label" for="story-target">帶到哪一題練習？</label><select class="select" id="story-target">${D.interview.map(i=>`<option value="${i.id}" ${i.id===(S.storyTarget||suggested[0]||D.interview[0].id)?'selected':''}>${esc(i.title)}</option>`).join('')}</select><div class="reading-actions">${btn('加入該題草稿並演練','send-story','','primary')}</div><p class="small" style="margin-top:12px">會附加到該題原有草稿後方。練習前，刪去與問題無關的細節。</p>${suggested.length?`<div class="suggested-topics"><span class="small">這類經歷也適合練：</span>${suggested.map(id=>btn(esc(D.interview.find(i=>i.id===id).title),'interview',id,'small subtle')).join('')}</div>`:''}`:'<p class="small" style="margin-top:12px">面試題組待補；目前填寫的故事會自動保存在本機與雲端。</p>'}<details class="refs"><summary>練習依據</summary><p>使用自己的真實經歷，說清楚本人角色、督導與團隊貢獻。</p></details></article></div>`;}
function evidenceWorkshop(){const seed=D.evidenceSeeds.find(x=>x.id===S.evidence)||D.evidenceSeeds[0];if(!seed)return pendingCard('履歷證據卡');const v=evidenceValue(),targetIv=D.interview.find(i=>i.id===seed.interviewId)||D.interview[0]||null;return `<div class="two-col"><aside class="card topic-menu" aria-label="證據卡類型">${D.evidenceSeeds.map((s,i)=>`<button class="topic-button ${s.id===seed.id?'active':''}" data-action="evidence-select" data-value="${s.id}" ${s.id===seed.id?'aria-current="true"':''}><span class="index">0${i+1}</span><span>${esc(s.title)}<small class="menu-note">${meta['evidence:'+s.id]?.confirmed?'已自行核對':'待填寫與核對'}</small></span></button>`).join('')}</aside><article class="card reading-card"><p class="eyebrow">EVIDENCE ${D.evidenceSeeds.indexOf(seed)+1} / ${D.evidenceSeeds.length}</p><h2>${esc(seed.title)}</h2><p class="lead">${esc(seed.cue)}</p><div class="notice"><strong>數字、狀態與角色先核對</strong>用正式稿或通知支持每項主張。草稿不預填論文接受狀態，也不將附件中的範例數字套到你的研究。</div>${formFields(evidenceFields,v,'evidence')}<label class="check-label verify-evidence"><input type="checkbox" id="evidence-confirmed" ${v.confirmed?'checked':''}><span>我已依所填的版本與日期，核對角色、結果與狀態。</span></label><p class="small" id="evidence-status">${v.confirmed?'這張卡已由你自行核對；修改文字後會回到待核對。':'尚未核對，送入演練時會標示「待核對」。'}</p><div class="work-preview"><h3>我的證據提綱</h3><p class="preline" id="evidence-preview">${esc(evidenceOutline(v)||'填入上方欄位後，這裡會整理你的研究或經歷證據。')}</p></div>${targetIv?`<div class="reading-actions">${btn('加入面試草稿並演練','send-evidence',targetIv.id,'primary')}</div><p class="small" style="margin-top:12px">附加到「${esc(targetIv.title)}」原有草稿；狀態以你的證據為準。</p>`:'<p class="small" style="margin-top:12px">面試題組待補；目前填寫的證據卡會自動保存在本機與雲端。</p>'}</article></div>`;}
function courseSources(){return `<section class="card reading-card"><h2>公開版練習說明</h2><p class="lead">本版提供通用面試架構與空白故事、證據卡，未預填任何人的個人資料。</p><p>個人內容自動保存在你的瀏覽器；在「保存與同步」連上自己的 GitHub 私人 repo 後也會同步到雲端。公開網站本身不會收到你的草稿。</p><div class="reading-actions">${D.interview.some(i=>i.id==='ask-back')?btn('練習反問老師','interview','ask-back','primary'):''}${btn('查看練習安排','tab','plan')}</div></section>`;}

function updateWorkshopInput(el){const kind=el.dataset?.workKind,key=el.dataset?.workField,fields=kind==='story'?storyFields:kind==='evidence'?evidenceFields:null;if(!fields||!fields.some(([k])=>k===key))return false;const id=kind==='story'?S.story:S.evidence;putMeta(kind+':'+id,{[key]:el.value,...(kind==='evidence'?{confirmed:false}:{})});if(kind==='story'){$('#story-preview').textContent=storyOutline(storyValue())||'填入上方欄位，這裡會整理成口述提綱。';$('#story-count').textContent=filled(storyValue(),storyFields.slice(1))+' / 6 段已填';}else{$('#evidence-preview').textContent=evidenceOutline(evidenceValue())||'填入上方欄位後，這裡會整理你的研究或經歷證據。';$('#evidence-confirmed').checked=false;$('#evidence-status').textContent='內容已更新，請重新核對角色、結果與狀態。';}return true;}
function appendToInterview(id,text,label){if(!text.trim()){toast('請先填入一段真實內容，再加入演練。');return;}const prior=entries['interview:'+id]||{draft:'',ratings:[false,false,false,false,false],practiced:false};const draft=[prior.draft,`【${label}】\n${text}`].filter(Boolean).join('\n\n');if(draft.length>12000){toast('合併後超過 12,000 字，請先縮短提綱或原有草稿。');return;}put('interview:'+id,{...prior,draft,ratings:[false,false,false,false,false],practiced:false});chooseInterview(id);toast('已附加到草稿。回答前先挑選與這題有關的內容。');}
function validateWorkshop(key,v,at){const isStory=key.startsWith('story:')&&D.storySeeds.some(s=>key==='story:'+s.id),isEvidence=key.startsWith('evidence:')&&D.evidenceSeeds.some(s=>key==='evidence:'+s.id);if(!isStory&&!isEvidence)return null;const fields=isStory?storyFields:evidenceFields;const out={at};for(const [k,,hint,max] of fields){if(v[k]!==undefined&&(typeof v[k]!=='string'||v[k].length>max))return null;out[k]=v[k]||'';}if(isStory){if(v.quality!==undefined&&(!Array.isArray(v.quality)||v.quality.length!==4||!v.quality.every(n=>Number.isInteger(n)&&n>=0&&n<=5)))return null;out.quality=v.quality||[0,0,0,0];}else out.confirmed=v.confirmed===true;return out;}

function plan(){const before=D.dayBeforeChecklist||[],exam=D.examDayChecklist||[];if(!D.plan.length&&!before.length&&!exam.length)return heading('05 / STUDY PLAN','每日計畫','練習安排 · 可依自己的班表與目標調整。')+pendingCard('每日計畫');return heading('05 / STUDY PLAN','每日計畫',(SPEC.id==='oph'?'八日練習安排':'練習安排')+' · 可依自己的班表與目標調整。',`<label class="check-label"><input type="checkbox" id="on-call" ${S.onCall?'checked':''}>今天值班</label>`)+`<div class="notice"><strong>${S.onCall?'值班日 · 20–30 分鐘':'一般日 · 90–120 分鐘'}</strong>${S.onCall?'先重練錯題，再做一題短版口述。剩餘項目留到有精神時補齊。':'依當天主題讀重點、閉卷練題，再安排一輪面試口述。'} 這是練習建議，並非官方要求。</div><div class="day-list">${D.plan.map((p,n)=>`<article class="card day-card ${p.date===day?'today':''} ${entries['day:'+p.date]?.done?'is-done':''}"><div class="day-date"><strong>第 ${n+1} 天</strong><span>建議練習</span>${p.date===day?'<span class="tag">今天</span>':''}</div><div class="day-content">${(p.topicIds||[]).length?`<div class="day-topics">${p.topicIds.filter(id=>D.topics.some(t=>t.id===id)).map(id=>`<button class="chip" data-action="learn-topic" data-value="${id}">${esc(shortTitle(id))}</button>`).join('')}</div>`:''}${list(S.onCall?p.goals.slice(0,1):p.goals)}${p.courseTask?`<div class="course-task"><strong>面試練習</strong><p>${esc(p.courseTask.text)}</p>${btn('開始這項練習','course-task',p.courseTask.target,'small subtle')}</div>`:''}${S.onCall?'<p class="small">最低量：先做上列重點，再挑一題面試口述。</p>':''}</div><label class="check-label day-done"><input type="checkbox" class="day-check" data-date="${p.date}" ${entries['day:'+p.date]?.done?'checked':''}>已完成</label></article>`).join('')}</div><div class="check-grid">${[['before','考前一天',before],['exam','考試當天',exam]].map(([key,title,items])=>`<section class="card card-pad"><h3>${title}</h3>${items.map((x,n)=>`<label class="check-label"><input type="checkbox" class="checklist" data-key="${key}:${n}" ${meta['checklist:'+key+':'+n]?.done?'checked':''}><span>${esc(x)}</span></label>`).join('')}</section>`).join('')}</div><div class="sources-card card"><h3>自行核對甄選通知</h3><p>報名期限、報到資訊與評分方式請以目標單位的正式公告為準。</p></div>`;}
function progress(){const st=stats(),review=D.questions.filter(q=>entries['q:'+q.id]&&(!entries['q:'+q.id].correct||meta['q:'+q.id]?.confidence===1)),hasContent=!!(D.questions.length||D.topics.length||D.interview.length);return heading('06 / LEARNING REVIEW','學習進度',(SPEC.id==='oph'?'對照首次與最近作答，找出盲點。':'用最近一次作答找出盲點。')+'這些指標不代表考試成績或錄取機率。',D.questions.length?btn('錯題再練','wrong','','primary'):'')+(SPEC.id==='oph'?weeklyPlanMarkup():'')+quizProgressMarkup()+quizCalibrationMarkup()+calibrationMismatchMarkup()+`<div class="metric-grid"><div class="card metric"><span>${SPEC.id==='oph'?'共筆與歷屆完成題數':'題庫完成'}</span><strong>${st.answered}<small> / ${D.questions.length}</small></strong><p>已作答題數</p><div class="bar"><span style="width:${D.questions.length?st.answered/D.questions.length*100:0}%"></span></div></div><div class="card metric"><span>${SPEC.id==='oph'?'共筆與歷屆正確率':'最近作答正確率'}</span><strong>${st.answered?Math.round(st.correct*100/st.answered)+'%':'—'}</strong><p>${st.answered?`${st.correct} 題答對 / ${st.answered} 題已答`:'完成第一題後開始計算'}</p></div><div class="card metric"><span>主題複習</span><strong>${st.topics}<small> / ${D.topics.length}</small></strong><p>由你標記完成</p><div class="bar"><span style="width:${D.topics.length?st.topics/D.topics.length*100:0}%"></span></div></div><div class="card metric"><span>面試演練</span><strong>${st.interviews}<small> / ${D.interview.length}</small></strong><p>已完成的題組</p><div class="bar"><span style="width:${D.interview.length?st.interviews/D.interview.length*100:0}%"></span></div></div></div>${hasContent?`<h2>下一輪，先練這些</h2><div class="review-list">${review.length?review.map(q=>{const m=meta['q:'+q.id]||{},r=entries['q:'+q.id];return `<article class="card review-item"><div><span class="tag">${esc(shortTitle(q.topicId))} · ${!r.correct?'待補強':'答對但不確定'}</span><p>${esc(q.stem)}</p><p class="note">${m.reason?'錯因：'+esc(m.reason)+'。 ':''}${m.note?esc(m.note):'先寫下一句提醒，再重新作答。'}</p></div>${btn('重練這題','practice-one',q.id,'small')}</article>`;}).join(''):`<div class="card empty"><h3>${st.answered?'目前沒有錯題或不確定題':'從第一輪練習開始'}</h3><p>${st.answered?'可以閉卷再做一輪，確認自己能說明理由。':'答錯或標記不確定的題目，會整理在這裡。'}</p>${D.questions.length?btn('開始筆試練習','all','','primary'):''}</div>`}</div><h2 class="space-top">主題練習分布</h2><div class="card" style="overflow:hidden;margin-top:18px"><table class="progress-table"><thead><tr><th>主題</th><th>最近答對 / 題數</th><th>複習狀態</th></tr></thead><tbody>${orderedTopics().map(t=>{const qs=topicQuestions(t);return `<tr><td><button class="text-button" data-action="learn-topic" data-value="${t.id}">${esc(shortTitle(t.id))}</button></td><td>${qs.length?qs.filter(q=>entries['q:'+q.id]?.correct).length+' / '+qs.length:'口述複習'}</td><td>${entries['topic:'+t.id]?.done?'✓ 已複習':'尚未標記'}</td></tr>`;}).join('')}</tbody></table></div>`:pendingCard('學習進度統計')}<section class="sources-card card"><h3>教材與使用範圍</h3>${btn(SPEC.id==='oph'?'查看共筆整合範圍與來源':'查看教材範圍與來源','tab','notebook','small')}<p>${esc(D.notes?.scope||'')}</p><p>${esc(D.notes?.questionDisclaimer||'')} ${esc(D.notes?.interviewDisclaimer||'')}</p><p>公開版面試與故事卡不預填個人經歷。</p>${refs(D.notes?.sources)}</section>`;}

function orderedTopics(){return [...D.topics.filter(t=>t.chapter),...D.topics.filter(t=>!t.chapter&&!mergedInto(t.id))];}
function medicalReviewNote(r){return r?`<details class="refs"${typeof learnOpenAttr==='function'?learnOpenAttr():''}><summary>2026-10-10 查核補充與依據</summary><p>${esc(r.reason)}</p><ul>${r.sources.map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></li>`).join('')}</ul></details>`:'';}
function questionSource(q){if(SPEC.id==='oph')return q.sourceId?`<div class="refs"><strong>共筆配套題 ${esc(q.sourceId)}</strong><p>${esc(q.source)} · 頁 ${esc(q.sourceRef)}</p><p>${q.safety?'急症與安全題 · ':''}${q.reserve?'進階保留題 · ':''}${esc(q.sourceType)}</p></div>`:'';const src=Array.isArray(q.source)?q.source.join('；'):(q.source||'');if(!q.sourceId&&!src)return '';return `<div class="refs"><strong>${q.sourceId?'題目編號 '+esc(q.sourceId):'題目來源與依據'}</strong><p>${esc(src)}${q.sourceRef?' · '+esc(q.sourceRef):''}</p>${q.pastExam||q.safety||q.reserve||q.sourceType?`<p>${q.pastExam?'考古題考點改寫 · ':''}${q.safety?'急症與安全題 · ':''}${q.reserve?'進階保留題 · ':''}${esc(q.sourceType||'自編單選題')}</p>`:''}</div>`;}
function clinicalSource(i){if(SPEC.id==='oph')return `<div class="learning-note"><strong>臨床口試 · 共筆情境</strong><p>${esc(i.source)} · 頁 ${esc(i.sourceRef)}</p><p>先口述你的判斷、急迫性與下一步，再展開參考回答。</p>${btn('回到這章重點','learn-topic',i.topicId,'small')}</div>`;const src=Array.isArray(i.source)?i.source.join('；'):(i.source||'');return `<div class="learning-note"><strong>臨床口試 · 專科情境</strong>${src?`<p>${esc(src)}${i.sourceRef?' · '+esc(i.sourceRef):''}</p>`:''}<p>先口述你的判斷、急迫性與下一步，再展開參考回答。</p>${i.topicId&&D.topics.some(t=>t.id===i.topicId)?btn('回到這章重點','learn-topic',i.topicId,'small'):''}</div>`;}
function extensionList(ids){const ext=D.notebook?.extensions||[];return ids?.length?`<section class="lesson-block"><h3>延伸來源</h3>${ids.map(id=>{const e=ext.find(x=>x.id===id);return e?`<p class="small"><strong>${esc(id)} · ${esc(e.title||e.name||'延伸參考')}</strong> ${e.url?`<a href="${esc(e.url)}" target="_blank" rel="noopener noreferrer">開啟來源</a>`:''}${e.note?`<br>${esc(e.note)}`:''}</p>`:`<p class="small">${esc(id)} · 對照教材的延伸資料編號；請見答案與解析冊。</p>`;}).join('')}</section>`:'';}
function chapterExtras(t){if(!t.chapter)return '';const cmp=t.compare||[],cs=t.cases||[],imgs=t.images||[];return `${cmp.length?`<section class="lesson-block compare-callout-section" id="${t.id}-compare"><h3>⚠️ 容易混淆的比較（常考鑑別）</h3><div class="table-scroll"><table class="progress-table compare-trap-table"><thead><tr><th>比較項目</th><th>核心差異（必考考點）</th><th>判讀提醒（常混淆陷阱）</th></tr></thead><tbody>${cmp.map(row=>`<tr>${row.map(cell=>`<td>${typeof hlLearnText==='function'?hlLearnText(esc(cell)):esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`:''}${cs.length?`<section class="lesson-block chapter-cases"><h3>臨床口試情境</h3><p class="small">計時、草稿、追問與參考回答都在「面試演練」，這裡只列情境。</p><ol class="case-links">${cs.map((c,n)=>{const id=t.id+'-case-'+(n+1);return D.interview.some(i=>i.id===id)?`<li><span>${esc(c.prompt)}</span>${btn('到面試演練練習','interview',id,'small')}</li>`:`<li><span>${esc(c.prompt)}</span><details class="model"${typeof learnOpenAttr==='function'?learnOpenAttr():''}><summary>查看參考回答</summary><div class="preline">${esc(c.answer)}</div></details></li>`;}).join('')}</ol></section>`:''}${chapterEnrichment(t)?'':`${imgs.length?`<section class="lesson-block"><h3>看圖判讀練習</h3><p class="small">${esc(D.notebook?.imageScope||'')} <span>公開版未提供原 PDF 下載。</span></p>${imgs.map((c,n)=>`<details class="model"><summary>${n+1}. ${esc(c.prompt)}<br><span class="small">${esc(Array.isArray(t.source)?t.source.join('；'):t.source||'')}${c.ref?' · 頁 '+esc(c.ref):''}</span></summary><div class="preline">${esc(c.answer)}</div></details>`).join('')}</section>`:''}`}${mergedSupplements(t)}${extensionList(t.ext)}${renderEnrichment(t)}`;}
function notebookIndex(){const out=[];for(const t of D.topics){const common={topicId:t.id,chapter:t.chapter||0};out.push({...common,type:'章節',title:t.title,body:t.summary,action:'learn-topic',target:t.id});t.sections.forEach((s,n)=>out.push({...common,type:'知識重點',title:s.title,body:s.points.join(' ')+' '+(s.recall||''),ref:s.ref,action:'learn-topic',target:t.id}));(t.compare||[]).forEach(x=>out.push({...common,type:'鑑別比較',title:x[0],body:x.slice(1).join(' '),action:'learn-topic',target:t.id}));(t.cases||[]).forEach((x,n)=>out.push({...common,type:'臨床口試',title:x.prompt,body:x.answer,ref:x.ref,action:'interview',target:t.id+'-case-'+(n+1)}));(t.images||[]).forEach(x=>out.push({...common,type:'看圖提示',title:x.prompt,body:x.answer,ref:x.ref,action:'learn-topic',target:t.id}));if(t.correction)out.push({...common,type:'勘誤',title:t.title+' · 勘誤',body:t.correction,action:'learn-topic',target:t.id});}for(const q of D.questions)out.push({type:'選擇題',title:q.stem,body:[...q.options,q.explanation].join(' '),topicId:q.topicId,chapter:D.topics.find(t=>t.id===q.topicId)?.chapter||0,ref:q.sourceRef,action:'practice-one',target:q.id});return [...out,...enrichmentIndex(),...practiceIndex()];}

function notebookHero(){const st=stats(),started=Object.keys(entries).length>0,t=D.topics.find(x=>x.id===S.learn&&x.chapter)||D.topics.find(x=>x.chapter)||D.topics[0];if(!t)return '';const qs=D.questions.filter(q=>q.topicId===t.id),done=qs.filter(q=>entries['q:'+q.id]).length;return `<h1 class="vh">章節教材</h1><section class="home-hero" aria-label="學習概況"><div class="hero-card"><p class="hero-kicker">${started?'繼續上次的位置':'從這裡開始'}</p><h2>${t.chapter?String(t.chapter).padStart(2,'0')+' ':''}${esc(t.title)}</h2><p class="hero-summary">${esc(t.summary)}</p><div class="hero-bar" role="img" aria-label="本章已答 ${done} / ${qs.length} 題"><span style="width:${qs.length?done/qs.length*100:0}%"></span></div><div class="hero-actions">${btn(started?'繼續閱讀':'開始閱讀','learn-topic',t.id,'hero-primary')}${qs.length?btn('做本章 '+qs.length+' 題','practice-topic',t.id,'hero-ghost'):''}</div></div><div class="hero-stats"><div class="stat-tile"><span>選擇題已練習</span><strong>${st.answered}<i> / ${D.questions.length}</i></strong></div><div class="stat-tile is-warn"><span>待補強</span><strong>${st.wrong}</strong></div><div class="stat-tile"><span>口試已演練</span><strong>${st.interviews}<i> / ${D.interview.length}</i></strong></div></div></section>`;}
function notebook(){if(!D.topics.length)return heading('SPECIALTY PREP',SPEC.appTitle,'專科甄試筆試、主動回想與面試演練。')+pendingCard('章節教材');const chapters=D.topics.filter(t=>t.chapter).length?D.topics.filter(t=>t.chapter):D.topics,text=S.search.trim(),tokens=text.toLocaleLowerCase().split(/\s+/).filter(Boolean),searching=tokens.length||S.searchChapter!=='all';const hits=searching?notebookIndex().filter(x=>(S.searchChapter==='all'||x.topicId===S.searchChapter)&&tokens.every(k=>(x.title+' '+x.body+' '+shortTitle(x.topicId)).toLocaleLowerCase().includes(k))):[];const nSections=chapters.reduce((a,t)=>a+t.sections.length,0),nQuestions=SPEC.id==='oph'?D.questions.filter(q=>q.sourceId).length:D.questions.length,nCases=chapters.reduce((a,t)=>a+(t.cases||[]).length,0),answered=SPEC.id==='oph'?D.questions.filter(q=>q.sourceId&&entries['q:'+q.id]).length:D.questions.filter(q=>entries['q:'+q.id]).length;return notebookHeading()+`<section class="notebook-search" aria-label="搜尋教材"><label class="field-label" for="notebook-search">今天想找哪個概念？</label><div class="search-primary"><span class="search-symbol" aria-hidden="true">⌕</span><input class="select search-input" id="notebook-search" type="search" value="${esc(S.search)}" placeholder="${SPEC.id==='oph'?'搜尋知識、題目與解析，例如 RAPD 或白瞳':'搜尋知識、題目與解析'}" autocomplete="off">${btn('搜尋','notebook-search','','primary')}</div><div class="search-secondary"><label class="small" for="notebook-chapter">範圍</label><select class="select" id="notebook-chapter"><option value="all">全部章節與原有重點</option>${chapters.map((t,idx)=>`<option value="${t.id}" ${S.searchChapter===t.id?'selected':''}>${String(t.chapter||idx+1).padStart(2,'0')} · ${esc(t.title)}</option>`).join('')}</select>${searching?btn('清除搜尋','notebook-reset','','small subtle'):''}<span class="small search-hint">多個詞以空格分隔</span></div></section>${searching?'':advancedHomeLink()+practiceOverview()+enrichmentOverview()}${searching?`<section class="search-section"><div class="section-heading"><h2>搜尋結果</h2><span class="small">${hits.length} 筆符合</span></div><div class="search-results">${hits.length?hits.map(x=>`<article class="search-result"><div class="result-meta"><span class="tag">${esc(x.type)}</span><span class="small">${esc(shortTitle(x.topicId))}${x.ref?' · 原教材頁 '+esc(x.ref):''}</span></div><h3>${esc(x.title)}</h3><p>${esc(x.body.slice(0,190))}${x.body.length>190?'…':''}</p>${btn(x.type==='選擇題'?'開始這題':x.type==='臨床口試'?'進入口試':x.type==='手寫問答'?'開啟手寫題':x.type==='面試詳解'?'進入演練':x.type==='PBL 情境'?'開啟情境':x.type==='臨床流程'?'開啟流程':x.type==='共筆主題詳解'?'閱讀這個主題':'閱讀本章',x.action,x.target,'small')}</article>`).join(''):'<div class="empty"><h3>沒有符合的內容</h3><p>試試疾病中文名、英文縮寫，或減少一個關鍵詞。</p></div>'}</div></section>`:`<section class="chapter-index" aria-label="${SPEC.id==='oph'?'共筆章節索引':'教材章節索引'}"><div class="section-heading"><h2>${chapters.length} 章教材</h2><span class="small">${nSections} 個基礎重點 · ${nQuestions} 題 · ${nCases} 個臨床口試 · 已練習 ${answered} / ${nQuestions} 題</span></div><div class="chapter-list">${chapters.map((t,idx)=>{const qs=D.questions.filter(q=>q.topicId===t.id),done=qs.filter(q=>entries['q:'+q.id]).length;return `<article class="chapter-row"><div class="chapter-number">${String(t.chapter||idx+1).padStart(2,'0')}</div><div class="chapter-copy"><h3><button class="chapter-title" data-action="learn-topic" data-value="${t.id}">${esc(t.title)}</button>${entries['topic:'+t.id]?.done?'<span class="chapter-done" aria-label="已複習">✓</span>':''}</h3><p>${esc(t.summary)}</p><div class="chapter-meta">${t.sections.length} 個基礎重點${chapterCoverage(t)?`<span>${chapterCoverage(t)?.entries.length} 個共筆詳解</span>`:''}<span>${qs.length} 題</span><span>${(t.cases||[]).length} 個口試</span></div></div><div class="chapter-progress"><span class="small">已答 ${done} / ${qs.length}</span><div class="bar"><span style="width:${qs.length?done/qs.length*100:0}%"></span></div></div><div class="chapter-actions">${qs.length?btn('練題','practice-topic',t.id,'small'):btn('閱讀','learn-topic',t.id,'small')}</div></article>`;}).join('')}</div></section>`}<section class="sources-card card notebook-sources"><details><summary>教材範圍、勘誤與來源</summary><div class="source-details"><p>${esc(D.notebook?.scope||'')}</p><p>${esc(D.notebook?.imageScope||'')}</p><p>${esc(D.notebook?.originalCoverage||'')}</p><div class="actions"><span class="small">${esc(D.notebook?.sourceTitle||'')}</span></div>${SPEC.id==='oph'?`<p>原有 ${D.topics.filter(t=>!t.chapter).length} 個快速重點已併入對應章節；${D.questions.filter(q=>!q.sourceId).length} 題與個人面試資料持續保留。題目皆為自編練習，非歷屆題。</p>`:'<p>題目與重點均附經核對之來源依據，皆為自編或考點改寫練習，非歷屆試題原文。</p>'}<details><summary>逐章內容與出處</summary><div class="table-scroll"><table class="progress-table"><thead><tr><th>${SPEC.id==='oph'?'章節／原共筆':'章節／來源'}</th><th>重點</th><th>比較</th><th>題目</th><th>口試／看圖</th></tr></thead><tbody>${chapters.map(t=>{const src=Array.isArray(t.source)?t.source.join('；'):(t.source||'');return `<tr><td>${esc(t.title)}<br><span class="small">${t.sourceUrl?`<a href="${esc(t.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(src)}</a>`:esc(src)}</span></td><td>${t.sections.length}</td><td>${(t.compare||[]).length}</td><td>${D.questions.filter(q=>q.topicId===t.id).length}</td><td>${(t.cases||[]).length} / ${(t.images||[]).length}</td></tr>`;}).join('')}</tbody></table></div></details>${D.notebook?.reviewNote?`<p class="small">${esc(D.notebook.reviewNote)}</p>`:''}</div></details></section>`;}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='notebook-search'){e.preventDefault();S.search=e.target.value;S.searchChapter=$('#notebook-chapter').value;render();}});


const originalLineCache=new Map();
function originalLines(s){if(!originalLineCache.has(s.n))originalLineCache.set(s.n,s.text.split('\n'));return originalLineCache.get(s.n);}
function originalMatches(){const tokens=S.originalQuery.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);if(!tokens.length)return [];const result=[];for(const source of D.originals){if(S.originalScope!=='all'&&source.n!==Number(S.originalScope))continue;originalLines(source).forEach((line,n)=>{if(tokens.every(t=>line.toLocaleLowerCase().includes(t)))result.push({source,line:n+1,text:line});});}return result;}
function originals(){return heading('','原始共筆未公開','公開版提供整理後教材與自編練習，未收錄原始共筆全文、圖片或私人附件。')+`<section class="card empty"><h2>請使用公開版章節教材</h2><p>個人面試模板為空白架構，請依自己的真實經驗填寫。</p>${btn('回到章節教材','tab','notebook','primary')}</section>`;}

document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='original-search'){e.preventDefault();S.originalQuery=e.target.value;S.originalScope=$('#original-scope').value;S.originalResultPage=0;render();}});


function navMarkup(){const groups=[['訓練專案',['project']],['進階訓練',['advanced']],['考試安排',['schedule']],['家教',['tutor']],['閱讀',['study','textbook','cram','notebook','learn','links']],['演練',['quiz','interview','pbl','workflow','workshop','map']],['安排與回顧',['plan','progress','sync']]];return specialtySwitcher()+navLayout(groups).map(([label,ids])=>[label,ids.filter(tabAllowed)]).filter(([,ids])=>ids.length).map(([label,ids])=>`<section class="nav-group${label?'':' nav-home'}" aria-label="${label||'首頁'}">${label?`<p class="nav-group-label">${label}</p>`:''}${ids.map(key=>{const [id,icon,name]=navs.find(n=>n[0]===key);return `<button class="nav-button" data-action="tab" data-value="${id}" ${navCurrent(id)?'aria-current="page"':''}><span class="nav-symbol" aria-hidden="true">${icon}</span><span>${name}</span>${id==='quiz'?`<span class="nav-count" aria-hidden="true">${D.questions.length}</span>`:id==='interview'?`<span class="nav-count" aria-hidden="true">${D.interview.length}</span>`:id==='pbl'?`<span class="nav-count" aria-hidden="true">${D.pbl?.cases?.length||0}</span>`:id==='workflow'?`<span class="nav-count" aria-hidden="true">${D.workflows?.workflows?.length||0}</span>`:''}${id==='schedule'?scheduleBadge():''}</button>`;}).join('')}</section>`).join('');}

/* enrichment-ui:start */
function isLearnOpen(){return S.learnExpandAll!==false&&!S.recall;}
function learnOpenAttr(){return isLearnOpen()?' open':'';}
function hlLearnText(s){
  if(!s)return '';
  return String(s).replace(/(不等於|不能|並非|不可|而非|相反|禁忌|切勿|最常搞混|常混淆|易混淆|誤以為|誤判|陷阱|鑑別)|([±+\-]?\d+(?:\.\d+)?(?:\s*[–~\-]\s*[±+\-]?\d+(?:\.\d+)?)?\s*(?:nm|μm|mmHg|mm|cm|mL|mg|g\/dL|D|Δ|Hz|dB|°|%|小時|分鐘|天|週|歲|倍)|[A-Za-z]\s*[=＝]\s*[A-Za-z0-9+\-*/()^₀₁₂₃₄₅₆₇₈₉\s]{1,16})/g,(m,trap,test)=>trap?`<mark class="hl-trap">${trap}</mark>`:`<mark class="hl-test">${test}</mark>`);
}
function extractChapterMemoryAnchors(t){
  if(!t||!t.chapter)return [];
  const re=/(?<![A-Za-z0-9_\u0370-\u03ff±+\-−＋－.,])(?:(?:1\s+|1[\/／])?[A-Za-z\u0370-\u03ff]{1,6}\s*[=＝]\s*[A-Za-z0-9\u0370-\u03ff+\-−＋－*/／×÷·・,()^₀₁₂₃₄₅₆₇₈₉.%=\s]{1,42}|(?:[<>≤≥＜＞≦≧]=?\s*)?[±+\-−＋－]?\d+(?:,\d{3})*(?:\.\d+)?(?:\s*[–~\-−－]\s*[±+\-−＋－]?\d+(?:,\d{3})*(?:\.\d+)?)?(?:\s*(?:mL\/100g\/min|mL\/min\/1\.73m²?|mL\/min|mL\/kg|mL\/h|mg\/kg\/day|mg\/kg\/d|mg\/kg|mg\/dL|mg\/min|mg\/day|mg\/d|g\/dL|nm|μm|mmHg|mm|cm|mL|mg|Δ|Hz|dB|°|%|小時|分鐘|天(?:[\/／]週)?|週|歲|倍)|\s+D)|[±+\-−＋－]\d+(?:\.\d+)?\s*D|\d+\.\d+\s*D)/g;
  const seen=new Set(),out=[];
  const add=(text,sourceLabel,href,target)=>{
    if(!text||out.length>=10)return;
    const s=String(text);
    for(const m of s.matchAll(re)){
      if(out.length>=10)break;
      const raw=m[0],endIdx=m.index+raw.length,tail=s.slice(endIdx,endIdx+3);
      if(/^[\/／×÷+\-−＋－·・=＝\d\u0370-\u03ffA-Za-z]/.test(tail))continue;
      const token=raw.trim().replace(/[+\-−＋－*/／×÷·・,(=＝\s]+$/,'').trim(),norm=token.replace(/\s+/g,'');
      if(!norm||/^[1\/／A-Za-z\u0370-\u03ff]+$/.test(norm)||(/[=＝]/.test(raw)&&!/[=＝].+/.test(norm))||seen.has(norm))continue;
      seen.add(norm);
      const clauses=s.split(/[。；！？\n]/).filter(Boolean);
      const clause=(clauses.find(c=>c.includes(token))||s).trim();
      const context=clause.length>64?clause.slice(0,64)+'…':clause;
      out.push({token,context,sourceLabel,href,target});
    }
  };
  (t.sections||[]).forEach((b,i)=>{
    const target=`section-${i}`,href=`#${t.id}-${target}`,lbl=`重點 #${i+1} · ${b.title||''}`;
    add(b.title,lbl,href,target);
    if(b.recall)add(b.recall,lbl,href,target);
    for(const pt of b.points||[])add(pt,lbl,href,target);
  });
  for(const e of chapterCoverage(t)?.entries||[]){
    const target=`coverage-${e.id}`,href=`#${t.id}-${target}`,lbl=`共筆 · ${e.title||''}`;
    add(e.title,lbl,href,target);
    add(e.clinicalLink,lbl,href,target);
    add(e.pitfall,lbl,href,target);
    for(const kp of e.keyPoints||[])add(kp,lbl,href,target);
  }
  if(t.notes)add(t.notes,'勘誤與判讀提醒',`#${t.id}-section-0`,'section-0');
  return out;
}
function chapterMemoryStrategy(t){
  if(!t||!t.chapter||S.recall)return '';
  const c=chapterEnrichment(t),cmp=t.compare||[],units=c?.integrated?.units||[];
  const chunkCards=units.length?units.map((unit,n)=>{
    const rawWhy=((unit.synthesis?.[0]||'').split(/[。；！？]/)[0]||'').trim();
    const shortClause=rawWhy.length>55?rawWhy.slice(0,55):rawWhy;
    const d=unit.decisions?.[0];
    return `<div class="mem-chunk-card"><div class="mem-chunk-step">主軸 ${n+1} / ${units.length}</div><a class="mem-chunk-link" href="#${t.id}-${unit.id}" data-action="coverage-focus" data-value="${t.id}|${unit.id}">${esc(unit.title)}</a>${shortClause?`<p class="mem-chunk-why"><strong>🔍 核心邏輯：</strong>${hlLearnText(esc(shortClause))}…</p>`:''}${d?`<div class="mem-chunk-ifthen"><span class="mem-if">👁️ IF ${esc(d.finding)}</span> <span class="mem-arrow">➔</span> <span class="mem-then">🚀 THEN ${esc(d.nextStep)}</span></div>`:''}<div class="mem-chunk-tags">${unit.sectionIndexes.map(i=>`<a class="mem-sec-pill" href="#${t.id}-section-${i}" data-action="coverage-focus" data-value="${t.id}|section-${i}">#${i+1} ${esc(t.sections[i]?.title||'')}</a>`).join('')}</div></div>`;
  }).join(''):(t.sections||[]).slice(0,4).map((s,n)=>`<div class="mem-chunk-card"><div class="mem-chunk-step">重點 ${n+1} / ${Math.min(4,t.sections.length)}</div><a class="mem-chunk-link" href="#${t.id}-section-${n}" data-action="coverage-focus" data-value="${t.id}|section-${n}">${esc(s.title)}</a><p class="mem-chunk-why"><strong>🔍 核心邏輯：</strong>${hlLearnText(esc((s.recall||s.points?.[0]||'').slice(0,55)))}…</p></div>`).join('');
  const anchors=extractChapterMemoryAnchors(t);
  const quantMod=anchors.length?`<div class="mem-module"><div class="mem-module-title">🔢 第二步：本章必背數值與公式速記卡（Dual-Coding &amp; Quantitative Anchors · ${anchors.length} 組必考閾值）</div><div class="mem-quant-grid">${anchors.map(a=>`<a class="mem-quant-card" href="${esc(a.href)}" data-action="coverage-focus" data-value="${t.id}|${esc(a.target)}"><span class="mem-quant-token">${esc(a.token)}</span><span class="mem-quant-context">${hlLearnText(esc(a.context))}</span><span class="mem-quant-src">${esc(a.sourceLabel)}</span></a>`).join('')}</div></div>`:'';
  const contrastMod=cmp.length?`<div class="mem-module"><div class="mem-module-title">⚡ 第三步：常混淆「看到 A ➔ 秒選 B」對比記憶卡（Contrastive Encoding · ${cmp.length} 組考場防呆）</div><div class="mem-contrast-grid">${cmp.map(row=>`<div class="mem-contrast-card"><div class="mem-contrast-vs"><span class="vs-badge">VS 對比</span><strong>${hlLearnText(esc(row[0]||''))}</strong></div><div class="mem-contrast-diff"><span class="mem-tag-test">🎯 秒殺鑑別</span><span>${hlLearnText(esc(row[1]||''))}</span></div><div class="mem-contrast-trap"><span class="mem-tag-trap">⚠️ 防錯口訣</span><span>${hlLearnText(esc(row[2]||''))}</span></div></div>`).join('')}</div></div>`:'';
  const feynmanPrompts=(c?.integrated?.objectives?.length?c.integrated.objectives:(t.sections||[]).slice(0,4).map(s=>s.recall||('不看筆記，用一句話說出「'+s.title+'」的機轉與判讀重點')));
  const doneCount=feynmanPrompts.filter((_,idx)=>meta['memory:'+t.id+':'+idx]?.mastered).length;
  const feynmanMod=`<div class="mem-module mem-feynman-module"><div class="mem-module-title">🎯 第四步：費曼一句話主動提取自測（Testing Effect · 已掌握 ${doneCount} / ${feynmanPrompts.length}）</div><div class="mem-feynman-list">${feynmanPrompts.map((qText,idx)=>{const mKey='memory:'+t.id+':'+idx,isDone=Boolean(meta[mKey]?.mastered);return `<div class="mem-feynman-row ${isDone?'is-mastered':''}"><button type="button" class="btn small ${isDone?'primary':'ghost'} mem-check-btn" data-action="memory-check" data-value="${t.id}|${idx}" aria-pressed="${isDone}">${isDone?'✓ 已能不看講出':'☐ 費曼自測打卡'}</button><span class="mem-feynman-q"><strong>Q${idx+1}（問自己為什麼）：</strong>${hlLearnText(esc(qText))}</span></div>`;}).join('')}</div></div>`;
  return `<section class="memory-strategy-hub" id="${t.id}-memory" aria-label="實證理解與記憶攻略"><div class="memory-strategy-head"><div class="mem-hub-heading"><span class="mem-strategy-badge">🧠 實證記憶科學攻略</span><strong class="mem-hub-title">先抓心智骨架 ➔ 鎖定數值錨點 ➔ 對比秒殺規則 ➔ 費曼提取自測</strong></div><p class="small mem-science-note">依據認知心理學實證（Sweller 認知負荷分塊 · Paivio 雙碼理論 · Dunlosky 對比編碼與精緻化詰問 · Roediger 主動提取效應），先用 30 秒建立全章骨架，記憶留存率遠高於重複被動閱讀。</p></div><div class="mem-module"><div class="mem-module-title">🧩 第一步：30 秒心智骨架圖（Schema Chunking · 先懂全章脈絡再填細節）</div><div class="mem-chunk-flow">${chunkCards}</div></div>${quantMod}${contrastMod}${feynmanMod}</section>`;
}
function chapterHighYieldBar(t){
  if(!t||!t.chapter)return '';
  const c=chapterEnrichment(t),cov=chapterCoverage(t),cmp=t.compare||[];
  const units=c?.integrated?.units?.length||0,entries=cov?.entries?.length||0;
  return `<section class="chapter-hy-bar" aria-label="本章必考考點與常混淆導覽"><div class="chapter-hy-legend"><span class="hy-legend-test">🎯 橘金標記＝必考數值／公式考點</span><span class="hy-legend-trap">⚠️ 玫紅標記＝常混淆鑑別陷阱</span><span class="small">${S.learnDigest?'⚡ 目前為速讀記憶骨架模式（僅顯示核心記憶卡、對照表與問答）':isLearnOpen()?'✓ 目前為全展開閱讀模式（免逐一點開）':S.recall?'目前為主動回想模式':'目前為分段收合模式'}</span></div><div class="actions"><a class="hy-jump-pill nav-pill-memory" href="#${t.id}-memory">🧠 實證記憶攻略（心智圖＋口訣）</a>${units?`<a class="hy-jump-pill" href="#${t.id}-${c.integrated.units[0].id}">🎯 ${units} 個整合必考單元</a>`:''}${cmp.length?`<a class="hy-jump-pill nav-pill-trap" href="#${t.id}-compare">⚠️ 常混淆比較（${cmp.length} 組）</a>`:''}${entries?`<a class="hy-jump-pill" href="#${t.id}-coverage">📄 共筆逐頁考點與陷阱（${entries} 題）</a>`:''}<a class="hy-jump-pill" href="#${t.id}-written">✍️ 手寫問答與詳解</a></div></section>`;
}
function chapterEnrichment(t){return D.enrichment?.chapters?.[t.id]||null;}
function chapterCoverage(t){return D.coverage?.chapters?.[t.id]||null;}
function coveragePageLabel(pages){const sorted=[...new Set(pages)].sort((a,b)=>a-b),ranges=[];for(let i=0;i<sorted.length;i++){const first=sorted[i];let last=first;while(sorted[i+1]===last+1)last=sorted[++i];ranges.push(first===last?String(first):first+'–'+last);}return ranges.join('、');}
function coverageLink(t,label,target,css=''){return `<a class="${esc(css)}" href="#${t.id}-${esc(target)}" data-action="coverage-focus" data-value="${t.id}|${esc(target)}">${esc(label)}</a>`;}
function coverageTarget(t,target){if(target==='written'||target==='memory')return Boolean(t?.chapter);if(target==='compare')return Boolean(t?.chapter&&(t.compare||[]).length);const ec=chapterEnrichment(t);if(target==='tables')return Boolean((ec?.summaryTables||[]).length);if(target==='case')return Boolean(ec?.integrated?.case);if(target==='connections')return Boolean((ec?.integrated?.connections||[]).length);if(target==='resources')return Boolean((ec?.resources||[]).length);if(target==='figure')return Boolean(ec?.figure);if(target==='deep')return Boolean((ec?.deepDive||[]).length);if(target==='challenge')return Boolean(ec?.oralChallenge);const c=chapterCoverage(t);if(!c)return false;if(target==='coverage')return true;if(target.startsWith('coverage-'))return c.entries.some(entry=>target==='coverage-'+entry.id);if(/^section-\d+$/.test(target))return Number(target.slice(8))<t.sections.length;return ec?.integrated?.units.some(unit=>unit.id===target)||false;}
function coverageFocus(value,updateHash=true){
  const [tid,target]=value.split('|'),t=D.topics.find(topic=>topic.id===tid);
  if(!t||!coverageTarget(t,target))return false;
  const digestHidden=S.learnDigest&&target!=='memory'&&target!=='compare'&&target!=='written'&&target!=='tables';
  const needRender=(target==='memory'&&S.recall)||digestHidden;
  if(target==='memory'&&S.recall)S.recall=false;
  if(digestHidden){S.learnDigest=false;S.learnExpandAll=true;}
  if(S.tab!=='learn'||S.learn!==tid){S.learn=tid;switchTab('learn');}
  else if(needRender)render();
  const anchor=tid+'-'+target,node=document.getElementById(anchor);
  if(!node)return false;
  for(let parent=node;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
  const focus=node.tagName==='DETAILS'?node.querySelector('summary'):node;
  if(focus){focus.setAttribute('tabindex','-1');focus.focus({preventScroll:true});}
  node.scrollIntoView({block:'start'});
  if(updateHash&&window.history?.replaceState)window.history.replaceState(null,'','#'+anchor);
  return true;
}
function coverageRestoreHash(){const h=window.location?.hash||'',match=h.match(/^#([a-z]+-\d{2})-(coverage(?:-[a-z][a-z0-9-]*)?|section-\d+|[a-z0-9-]+)$/);if(match&&coverageFocus(match[1]+'|'+match[2],false))return;if(/^#[a-z0-9-]+$/.test(h))for(const t of D.topics)if(h.startsWith('#'+t.id+'-')&&coverageFocus(t.id+'|'+h.slice(t.id.length+2),false))return;}
function coverageEntry(t,entry,c){
  const unit=c.integrated.units.find(unit=>unit.id===entry.unitId),covChap=chapterCoverage(t);
  const isExamPage=(covChap?.reviewedPages||[]).some(r=>r.kind==='exam'&&(entry.pages||[]).some(p=>p>=r.from&&p<=r.to));
  const teaching=`<div class="cov-keypoints-box"><div class="cov-box-label">🎯 必考考點整理</div>${entry.keyPoints.map(paragraph=>`<p>${hlLearnText(esc(paragraph))}</p>`).join('')}</div><div class="coverage-clinical"><div class="cov-testpoint-card"><p><strong>🎯 放進臨床判斷（必考考點）</strong>${hlLearnText(esc(entry.clinicalLink))}</p></div><div class="cov-pitfall-card"><p><strong>⚠️ 容易漏掉的差別（常混淆陷阱）</strong>${hlLearnText(esc(entry.pitfall))}</p></div></div>`;
  const answer=`<details class="coverage-answer"${learnOpenAttr()}><summary>${S.recall?'回想後，查看解析與參考回答':'回答後，查看參考回答'}</summary><div>${S.recall?teaching:''}<p class="coverage-recall-answer">${hlLearnText(esc(entry.recall.answer))}</p>${enrichmentSourceLinks(entry,c)}</div></details>`;
  return `<details class="coverage-entry" id="${t.id}-coverage-${entry.id}"${learnOpenAttr()}><summary><span>${esc(entry.title)}</span>${isExamPage?'<span class="cov-exam-pill">🎯 必考考點頁</span>':''}<span class="coverage-pages">PDF 頁 ${coveragePageLabel(entry.pages)}</span></summary><div class="coverage-entry-body"><p class="coverage-source">${esc(covChap.sourceFile)} · PDF 頁 ${coveragePageLabel(entry.pages)}</p><p class="coverage-terms">${entry.terms.map(x=>`<span class="cov-term-pill">${esc(x)}</span>`).join(' · ')}</p>${S.recall?'':teaching}<p class="coverage-question"><strong>換你整合</strong>${hlLearnText(esc(entry.recall.question))}</p>${answer}<nav class="coverage-backlinks" aria-label="${esc(entry.title)}的相關內容">${coverageLink(t,'回到單元：'+unit.title,entry.unitId)}${entry.sectionIndexes.map(i=>coverageLink(t,'基礎重點：'+t.sections[i].title,'section-'+i)).join('')}${coverageLink(t,'查看全章共筆對照','coverage')}</nav>${linkSaveButton('#'+t.id+'-coverage-'+entry.id)}${entry.relatedTopics.length?`<div class="coverage-related"><span>一起複習</span>${entry.relatedTopics.map(id=>btn(shortTitle(id),'learn-topic',id,'small')).join('')}</div>`:''}</div></details>`;
}
function coverageUnit(t,c,unit){const entries=(chapterCoverage(t)?.entries||[]).filter(entry=>entry.unitId===unit.id);return entries.length?`<section class="coverage-unit" aria-label="本單元共筆主題詳解"><div class="coverage-unit-heading"><h4>把共筆細節放回這個單元</h4><span>${entries.length} 個主題</span></div><p class="small">從原共筆頁面逐項整理，串連機轉、臨床意義與容易混淆的地方。</p>${entries.map(entry=>coverageEntry(t,entry,c)).join('')}</section>`:'';}
function coverageAudit(chapter){const names={teaching:'教學內容',exam:'題目概念',administrative:'編務或重複頁'},limitations=chapter.sourceLimitations||[];return `${limitations.length?`<section class="coverage-limitations" aria-label="原共筆的內容限制"><h4>原檔限制與本版處理</h4>${limitations.map(item=>`<div><p><strong>PDF 頁 ${coveragePageLabel(item.pages)}</strong>${esc(item.reason)}</p><p>${esc(item.handling)}</p></div>`).join('')}</section>`:''}<details class="coverage-audit"${learnOpenAttr()}><summary>頁面核對紀錄</summary><p class="small">頁碼採 PDF 檔案的頁面順序；每頁只歸入一類。題目以概念重述。</p><ul>${chapter.reviewedPages.map(span=>`<li><span>頁 ${span.from===span.to?span.from:span.from+'–'+span.to} · ${names[span.kind]}</span><p>${esc(span.note)}</p></li>`).join('')}</ul></details>`;}
function coverageEntryOutline(t,chapter){const course=chapterEnrichment(t).integrated;return course.units.map(unit=>{const entries=chapter.entries.filter(entry=>entry.unitId===unit.id);return entries.length?`<div class="coverage-outline-unit"><h4>${coverageLink(t,'單元：'+unit.title,unit.id)}</h4><ul>${entries.map(entry=>`<li>${coverageLink(t,entry.title,'coverage-'+entry.id)}<span>頁 ${coveragePageLabel(entry.pages)}</span></li>`).join('')}</ul></div>`:'';}).join('');}
function coverageOutline(t){const chapter=chapterCoverage(t);if(!chapter)return '';const companions=Array.isArray(chapter.companionSources)&&chapter.companionSources.length?`<p class="small">合併對照：${chapter.companionSources.map(s=>esc(s.sourceFile)+'（'+s.pageCount+' 頁）').join('、')}</p>`:'';return `<details class="coverage-outline" id="${t.id}-coverage"${learnOpenAttr()}><summary><span>本章共筆對照</span><span>${chapter.entries.length} 個主題 · 核對 ${chapter.pageCount} 頁</span></summary><div><p class="coverage-scope">逐頁核對主題；教學重述，非原文全文或官方考綱。</p><p class="small">${esc(chapter.sourceFile)} · 查核 ${esc(D.coverage.reviewedDate)}。點選主題可直接打開對應詳解。</p>${companions}${coverageEntryOutline(t,chapter)}${coverageAudit(chapter)}</div></details>`;}
function coverageOverview(){
  const chapters=D.topics.filter(t=>chapterCoverage(t));if(!chapters.length)return '';
  const count=chapters.reduce((n,t)=>n+chapterCoverage(t).entries.length,0),pages=chapters.reduce((n,t)=>n+chapterCoverage(t).pageCount,0);
  return `<section class="coverage-overview" aria-label="原共筆主題對照"><div class="coverage-overview-heading"><h2>從共筆找到每個主題的位置</h2><p>${chapters.length} 章 · 核對 ${pages} 頁 · ${count} 個主題詳解</p></div><p class="coverage-scope">${esc(D.coverage.scopeNote)}</p><details class="coverage-all"><summary>展開全冊共筆對照</summary><p class="small">依章節與學習單元排列。選擇主題，直接前往詳解；各章保留頁面核對紀錄。</p>${chapters.map(t=>{const chapter=chapterCoverage(t);return `<details class="coverage-all-chapter"><summary><span>${esc(t.title)}</span><span>${chapter.entries.length} 個主題 · ${chapter.pageCount} 頁</span></summary><div>${coverageEntryOutline(t,chapter)}<p>${coverageLink(t,'查看本章頁面核對紀錄','coverage')}</p></div></details>`;}).join('')}</details></section>`;
}
function enrichmentSourceLinks(item,chapter){const ids=new Set(item.sourceIds||[]),sources=(chapter.resources||[]).filter(r=>ids.has(r.id));return sources.length?`<div class="enrichment-citations"><span>依據</span>${sources.map(r=>`<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title)}</a>`).join('')}</div>`:'';}
function enrichmentResourceItems(resources){return `<ul>${resources.map(r=>`<li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title)}</a><span class="enrichment-provider">${esc(r.kind)} · ${esc(r.provider)}</span><p>${esc(r.note)}</p></li>`).join('')}</ul>`;}
function enrichmentContextSources(item,c){const ids=new Set(item.sourceIds||[]),resources=(c.resources||[]).filter(r=>ids.has(r.id));return resources.length?`<details class="enrichment-context-sources"${learnOpenAttr()}><summary>搭配圖譜、影片與文獻理解本單元</summary><div class="enrichment-resource-group">${enrichmentResourceItems(resources)}</div></details>`:'';}
function enrichmentNav(t){const c=chapterEnrichment(t),memLink=t.chapter?`<a href="#${t.id}-memory" class="nav-pill-memory">🧠 記憶攻略</a>`:'',wLink=t.chapter?`<a href="#${t.id}-written">手寫問答</a>`:'',cmpLink=(t.compare||[]).length?`<a href="#${t.id}-compare" class="nav-pill-trap">⚠️ 常混淆比較</a>`:'';if(!c)return (memLink||wLink||cmpLink)?`<nav class="enrichment-nav" aria-label="本章延伸學習"><span>延伸學習</span>${memLink}${cmpLink}${wLink}</nav>`:'';const tableLink=(c.summaryTables||[]).length?`<a href="#${t.id}-tables">重點表格</a>`:'';if(c.integrated)return `<nav class="enrichment-nav" aria-label="本章學習路徑"><span>本章路徑</span>${memLink}${chapterCoverage(t)?coverageLink(t,'共筆對照（'+chapterCoverage(t).entries.length+' 主題）','coverage'):''}${tableLink}${cmpLink}${c.integrated.units.map((u,n)=>`<a href="#${t.id}-${u.id}">${n+1}. ${esc(u.title)}</a>`).join('')}${c.integrated.case?`<a href="#${t.id}-case">整合病例</a>`:''}${c.integrated.connections?.length?`<a href="#${t.id}-connections">跨章串連</a>`:''}${wLink}${(c.resources||[]).length?`<a href="#${t.id}-resources">延伸資源</a>`:''}</nav>`;return `<nav class="enrichment-nav" aria-label="本章延伸學習"><span>延伸學習</span>${memLink}${c.figure?`<a href="#${t.id}-figure">圖解</a>`:''}${tableLink}${cmpLink}${(c.deepDive||[]).length?`<a href="#${t.id}-deep">深入理解</a>`:''}${c.oralChallenge?`<a href="#${t.id}-challenge">口述挑戰</a>`:''}${wLink}${(c.resources||[]).length?`<a href="#${t.id}-resources">延伸資源</a>`:''}</nav>`;}
function enrichmentFigure(t,c){const f=c.figure;if(!f)return '';const src=f.src||('assets/figures/'+t.id+'.svg');return `<figure class="enrichment-figure" id="${t.id}-figure"><img class="enrichment-image" src="${esc(src)}" alt="${esc(f.alt)}" width="960" height="560" loading="lazy" decoding="async"><p class="enrichment-image-fallback" hidden>圖解暫時無法顯示，請先閱讀下方圖說與延伸資料。</p><figcaption><div class="enrichment-figure-heading"><strong>${esc(f.title)}</strong><a href="${esc(src)}" target="_blank" rel="noopener noreferrer">放大圖解</a></div><p>${esc(f.caption)}</p><p class="small">概念示意圖，非實際臨床影像。</p>${enrichmentSourceLinks(f,c)}</figcaption></figure>`;}
function enrichmentSummaryTables(t,c){if(!(c.summaryTables||[]).length)return '';return `<section class="enrichment-tables" id="${t.id}-tables" aria-label="本章表格重點整理"><h3>表格重點整理</h3>${c.summaryTables.map(tb=>{const cap=tb.caption?`<p class="small">${esc(tb.caption)}</p>`:'',tbl=`<div class="table-wrap"><table class="progress-table enrichment-summary-table"><thead><tr>${tb.headers.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${tb.rows.map(r=>`<tr>${r.map(cell=>`<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${enrichmentSourceLinks(tb,c)}`;return S.recall?`<details class="enrichment-detail"><summary>回想後，展開「${esc(tb.title)}」表格</summary><div>${cap}${tbl}</div></details>`:`<div class="enrichment-table-item"><h4>${esc(tb.title)}</h4>${cap}${tbl}</div>`;}).join('')}</section>`;}
function enrichmentDeepDive(b,c){const kind=b.heading.startsWith('陷阱')?'trap':b.heading.startsWith('機轉')?'mechanism':'reasoning';return `<details class="enrichment-detail" data-dive-kind="${kind}"${learnOpenAttr()}><summary>${esc(b.heading)}</summary><div>${b.paragraphs.map(p=>`<p>${hlLearnText(esc(p))}</p>`).join('')}${enrichmentSourceLinks(b,c)}</div></details>`;}
function enrichmentChallenge(t,c){if(!c.oralChallenge)return '';return `<section class="enrichment-challenge" id="${t.id}-challenge"><h3>口述挑戰</h3><p>${esc(c.oralChallenge.question)}</p><details class="enrichment-detail"${learnOpenAttr()}><summary>回答後，查看重點</summary><div><p class="preline">${hlLearnText(esc(c.oralChallenge.answer))}</p>${enrichmentSourceLinks(c.oralChallenge,c)}</div></details></section>`;}
function enrichmentResources(t,c){if(!(c.resources||[]).length)return '';return `<section class="enrichment-resources" id="${t.id}-resources" aria-label="延伸學習資源"><h3>本章資源索引</h3><p class="small">依提示找出重點，再回到單元用自己的話解釋。最近查核 ${esc(D.enrichment.reviewedDate||'2026-10-11')}。</p>${['圖譜','影片','期刊','指南'].map(kind=>{const resources=(c.resources||[]).filter(r=>r.kind===kind);return resources.length?`<details class="enrichment-resource-group"${learnOpenAttr()}><summary>${kind} <span class="small">${resources.length} 項</span></summary>${enrichmentResourceItems(resources)}</details>`:'';}).join('')}</section>`;}
function renderEnrichment(t){const c=chapterEnrichment(t);if(!c)return '';return `<section class="enrichment-block" aria-label="本章練習與資源">${c.integrated?'':`${enrichmentFigure(t,c)}${enrichmentSummaryTables(t,c)}${(c.deepDive||[]).length?`<section class="enrichment-deep" id="${t.id}-deep" aria-label="深入理解"><h3>深入理解</h3>${c.deepDive.map(b=>enrichmentDeepDive(b,c)).join('')}</section>`:''}`}${enrichmentChallenge(t,c)}${enrichmentResources(t,c)}</section>`;}
function renderLessonSection(t,b,i,compact=false){const key=t.id+':'+i,shown=S.revealed.has(key),title=`<span class="step-number">${i+1}</span>${esc(b.title)}`,ref=b.ref?`<p class="small source-location">${esc(t.source)} · 頁 ${esc(b.ref)}</p>`:'',testBanner=!S.recall&&b.recall?`<div class="section-test-banner"><strong>🎯 本節必考考點：</strong><span>${hlLearnText(esc(b.recall))}</span></div>`:'';if(compact&&!S.recall)return `<details class="integrated-reference" id="${t.id}-section-${i}"${learnOpenAttr()}><summary>${title}</summary><div>${ref}${medicalReviewNote(b.medicalReview)}${testBanner}${list(b.points)}${linkSaveButton('#'+t.id+'-section-'+i)}</div></details>`;return `<section class="lesson-block" id="${t.id}-section-${i}"><h3>${title}</h3>${ref}${b.medicalReview&&!S.recall?medicalReviewNote(b.medicalReview):''}${testBanner}${S.recall?`<div class="recall-box"><p>${esc(b.recall||'先不看筆記：請說出「'+b.title+'」的核心重點，以及要留意的例外。')}</p><button class="btn small" data-action="reveal" data-value="${key}" aria-expanded="${shown}">${shown?'再次遮住':'查看重點'}</button>${shown?`<div class="recall-answer">${list(b.points)}${medicalReviewNote(b.medicalReview)}</div><div class="actions"><span class="small">剛才的回想：</span>${[[true,'說得出來'],[false,'還要再練']].map(([val,label])=>`<button class="chip" data-action="recall-rating" data-value="${key}|${val}" aria-pressed="${meta['recall:'+key]?.mastered===val}">${label}</button>`).join('')}</div>`:''}</div>`:list(b.points)}${linkSaveButton('#'+t.id+'-section-'+i)}</section>`;}
function integratedDecisionRows(unit){
  let content;
  if(S.recall){
    content=unit.decisions.map(d=>`<details class="integrated-decision-recall"><summary>${esc(d.finding)}<span class="small">先說出解讀與下一步，再展開</span></summary><div><p><strong>怎麼解讀</strong>${esc(d.interpretation)}</p><p><strong>下一步</strong>${esc(d.nextStep)}</p></div></details>`).join('');
  }else{
    const rows=unit.decisions.map(d=>`<div class="integrated-decision-row" role="row"><p role="cell"><span>看到什麼</span>${esc(d.finding)}</p><p role="cell"><span>怎麼解讀</span>${esc(d.interpretation)}</p><p role="cell"><span>下一步</span>${esc(d.nextStep)}</p></div>`).join('');
    content=`<div role="table" aria-label="臨床線索與下一步"><div class="integrated-decision-head" role="row"><span role="columnheader">看到什麼</span><span role="columnheader">怎麼解讀</span><span role="columnheader">下一步</span></div>${rows}</div>`;
  }
  return `<section class="integrated-decisions" aria-label="從發現到下一步"><h4>把線索轉成判斷</h4>${content}</section>`;
}
function integratedCaseStep(step,n,c){
  return `<li><details class="integrated-case-step" ${isLearnOpen()||n===0?'open':''}>
    <summary>階段 ${n+1}</summary><div><p>${esc(step.newInfo)}</p><p class="integrated-case-prompt">${esc(step.prompt)}</p>
      <details class="enrichment-detail integrated-case-answer"${learnOpenAttr()}><summary>回答後，查看推理</summary><div>
        <p><strong>參考回答</strong></p><p class="preline">${hlLearnText(esc(step.answer))}</p>
        <p><strong>推理依據</strong></p><p>${hlLearnText(esc(step.rationale))}</p>${enrichmentSourceLinks(step,c)}
      </div></details>
    </div></details></li>`;
}
function integratedCase(t,c){
  const problem=c.integrated.case;
  return `<section class="integrated-case" id="${t.id}-case" aria-labelledby="${t.id}-case-title">
    <h3 id="${t.id}-case-title">整合病例 · ${esc(problem.title)}</h3>
    <p class="integrated-case-stem">${esc(problem.stem)}</p>
    <p class="small">每一階段先說出判斷與理由，再展開參考回答；完成後再看下一階段。</p>
    <ol class="integrated-case-steps">${problem.steps.map((step,n)=>integratedCaseStep(step,n,c)).join('')}</ol>
  </section>`;
}
function integratedConnections(t,c){return `<section class="integrated-connections" id="${t.id}-connections"><h3>跨章串連</h3><ul>${c.integrated.connections.map(link=>`<li>${btn(shortTitle(link.topicId),'learn-topic',link.topicId,'small')}<p>${esc(link.reason)}</p></li>`).join('')}</ul></section>`;}
function integratedSynthesis(t,c,unit){
  const paragraphs=unit.synthesis.map(p=>`<p>${hlLearnText(esc(p))}</p>`).join('');
  const figure=unit.showFigure?enrichmentFigure(t,c):'';
  if(S.recall)return `<details class="enrichment-detail integrated-synthesis-recall"><summary>回想後，查看概念串連${unit.showFigure?'與圖解':''}</summary><div>${paragraphs}${figure}</div></details>`;
  return `<div class="integrated-synthesis">${paragraphs}</div>${figure}`;
}
function integratedUnit(t,c,unit,n){
  const sections=unit.sectionIndexes.map(i=>renderLessonSection(t,t.sections[i],i,true)).join('');
  const depth=unit.deepDiveIndexes.map(i=>enrichmentDeepDive(c.deepDive[i],c)).join('');
  return `<section class="integrated-unit" id="${t.id}-${unit.id}" aria-labelledby="${t.id}-${unit.id}-title">
    <div class="integrated-unit-heading"><span>學習單元 ${n+1} / ${c.integrated.units.length}</span><h3 id="${t.id}-${unit.id}-title">${esc(unit.title)}</h3>${linkSaveButton('#'+t.id+'-'+unit.id)}</div>
    ${integratedSynthesis(t,c,unit)}
    <div class="integrated-reference-group"><h4>${S.recall?'逐點回想':'回到檢查與知識細節'}</h4>${sections}</div>
    ${depth?`<section class="integrated-depth" aria-label="機轉與例外"><h4>往下追問：機轉與例外</h4>${depth}</section>`:''}
    ${coverageUnit(t,c,unit)}${integratedDecisionRows(unit)}${enrichmentContextSources(unit,c)}
  </section>`;
}
function renderLessonContent(t){
  const c=chapterEnrichment(t),memBlock=chapterMemoryStrategy(t);
  const wBlock=t.chapter?`<section class="written-chapter-wrap" id="${t.id}-written" data-written-slot="chapter" data-topic-id="${esc(t.id)}">${window.OphWritten?.chapterHtml?.(t)||''}</section>`:'';
  if(!c?.integrated)return memBlock+t.sections.map((b,i)=>renderLessonSection(t,b,i)).join('')+wBlock;
  const course=c.integrated;
  const intro=`<section class="integrated-intro" aria-label="本章學習目標"><p class="integrated-framing">${esc(course.framing)}</p><h3>讀完這章，要能回答</h3><ul>${course.objectives.map(objective=>`<li>${esc(objective)}</li>`).join('')}</ul></section>`;
  return memBlock+intro+coverageOutline(t)+enrichmentSummaryTables(t,c)+course.units.map((unit,n)=>integratedUnit(t,c,unit,n)).join('')+integratedCase(t,c)+integratedConnections(t,c)+wBlock;
}
function enrichmentIndex(){
  const out=[];
  for(const t of D.topics){
    const c=chapterEnrichment(t);
    if(!c)continue;
    const common={topicId:t.id,chapter:t.chapter,action:'learn-topic',target:t.id};
    for(const entry of chapterCoverage(t)?.entries||[])out.push({...common,type:'共筆主題詳解',title:entry.title,body:[...entry.terms,...entry.keyPoints,entry.clinicalLink,entry.pitfall,entry.recall.question,entry.recall.answer].join(' '),ref:coveragePageLabel(entry.pages),action:'coverage-focus',target:t.id+'|coverage-'+entry.id});
    for(const tb of c.summaryTables||[])out.push({...common,type:'重點表格',title:tb.title,body:[tb.caption||'',...tb.headers,...tb.rows.flat()].join(' ')});
    if(c.figure)out.push({...common,type:'圖解',title:c.figure.title,body:c.figure.caption+' '+c.figure.alt});
    for(const b of c.deepDive||[])out.push({...common,type:'深入理解',title:b.heading,body:b.paragraphs.join(' ')});
    if(c.oralChallenge)out.push({...common,type:'口述挑戰',title:c.oralChallenge.question,body:c.oralChallenge.answer});
    for(const r of c.resources||[])out.push({...common,type:'延伸資源',title:r.title,body:r.provider+' '+r.kind+' '+r.note});
    if(c.integrated){
      const integrated=c.integrated;
      out.push({...common,type:'學習目標',title:t.title,body:integrated.framing+' '+integrated.objectives.join(' ')});
      for(const u of integrated.units)out.push({...common,type:'整合單元',title:u.title,body:[...u.synthesis,...u.decisions.flatMap(d=>[d.finding,d.interpretation,d.nextStep])].join(' ')});
      for(const step of integrated.case?.steps||[])out.push({...common,type:'整合病例',title:integrated.case.title+' · '+step.prompt,body:[integrated.case.stem,step.newInfo,step.answer,step.rationale].join(' ')});
      for(const link of integrated.connections||[])out.push({...common,type:'跨章串連',title:t.title+' / '+shortTitle(link.topicId),body:link.reason});
    }
  }
  for(const path of D.enrichment?.learningPaths||[]){
    const target=path.topicIds[0],topic=D.topics.find(t=>t.id===target);
    out.push({topicId:target,chapter:topic?.chapter||0,action:'learn-topic',target,type:'學習路徑',title:path.title,body:path.question+' '+path.topicIds.map(shortTitle).join(' ')});
  }
  return out;
}
function enrichmentLearningPaths(){const paths=D.enrichment?.learningPaths||[];return paths.length?`<section class="integrated-paths" aria-labelledby="paths-title"><div class="section-heading"><h2 id="paths-title">從症狀出發</h2><span class="small">每條路線串連數章：症狀 → 檢查 → 機轉 → 處置</span></div><div class="path-grid">${paths.map(path=>`<article class="path-card"><span class="path-count">${path.topicIds.length} 章</span><h3>${esc(path.title)}</h3><p>${esc(path.question)}</p><div class="path-steps">${path.topicIds.map((id,n)=>btn((n+1)+'. '+shortTitle(id),'learn-topic',id,'small')).join('')}</div></article>`).join('')}</div></section>`:'';}
function enrichmentOverview(){
  const chapters=D.topics.filter(t=>chapterEnrichment(t));
  if(!chapters.length)return '';
  const figs=chapters.filter(t=>chapterEnrichment(t).figure).length;
  const sections=chapters.reduce((n,t)=>n+(chapterEnrichment(t).deepDive?.length||0),0);
  const resources=chapters.reduce((n,t)=>n+(chapterEnrichment(t).resources?.length||0),0);
  const integrated=chapters.filter(t=>chapterEnrichment(t).integrated);
  const units=integrated.reduce((n,t)=>n+chapterEnrichment(t).integrated.units.length,0);
  const figNote=figs?`${figs} 張概念圖、`:'';
  const description=integrated.length?`${units} 個整合單元、${integrated.length} 個分階段病例，搭配 ${figNote}${sections} 組深入解析及 ${resources} 筆延伸資源。每章先理解機轉，再用病例練判斷。`:`${figNote}${sections} 組深入理解與 ${resources} 筆延伸資源，已加入各章。可直接搜尋概念、圖解或資源名稱。`;
  return `<section class="enrichment-overview" aria-label="整合學習"><div><strong>${integrated.length?'把知識、圖解與臨床判斷串起來':'圖解與延伸學習'}</strong><p>${description}</p></div>${btn('開始第一章','learn-topic',chapters[0].id,'small')}</section>${enrichmentLearningPaths()}${coverageOverview()}`;
}
document.addEventListener('error',e=>{const image=e.target;if(!image?.classList?.contains('enrichment-image'))return;image.hidden=true;const fallback=image.closest('figure')?.querySelector('.enrichment-image-fallback');if(fallback)fallback.hidden=false;},true);
function interviewSamples(i){const s=D.interviewSamples,list=s?.answers?.[i.id];if(!list)return '';return `<section class="interview-samples" aria-label="三位示範者的回答"><div class="preview-heading"><span class="tag">示範回答</span><span class="small">3 位虛構示範者</span></div><h3>聽聽三個人怎麼回答</h3><p class="small">${esc(i.clinical?s.clinicalNote:s.note)}</p>${list.map((text,n)=>{const v=s.versions[n];return `<details class="interview-sample"><summary>${esc(v.label)}<span class="small">${esc(i.clinical?v.clinicalHint:v.hint)}</span></summary><div><p class="preline">${esc(text)}</p><div class="actions">${btn('帶入此版本改寫','use-sample',String(n),'small')}</div></div></details>`;}).join('')}</section>`;}
/* enrichment-ui:end */
/* course-parts:start */
// Keep quizzes and navigation independent of the long reading and interview texts.
const courseParts=SPEC.id==='oph'&&!D.enrichment
  ? JSON.parse(document.getElementById('oph-parts')?.textContent||'null') : null;
if(courseParts?.clinical)Object.assign(D,courseParts.clinical);
const courseLoads=new Map(),courseAttempts=new Map();
let courseView=0;

function loadCoursePart(name){
  if(courseLoads.has(name))return courseLoads.get(name);
  const load=new Promise((resolve,reject)=>{
    const meta=courseParts.assets[name],script=document.createElement('script');
    const attempt=(courseAttempts.get(name)||0)+1;
    courseAttempts.set(name,attempt);
    script.src='assets/specialty/'+name+'.js?v='+meta.assetSha256.slice(0,12)+(attempt>1?'&retry='+attempt:'');
    if(window.location?.protocol!=='file:')script.integrity=meta.integrity;
    let done=false;
    const timeout=setTimeout(()=>finish(false),15000);
    function finish(ok){
      if(done)return;
      done=true;
      clearTimeout(timeout);
      script.onload=script.onerror=null;
      script.remove?.();
      try{
        // Each response belongs to its own script element. A timed-out request
        // may still execute later, but cannot replace another attempt's data.
        const [id,digest,raw]=script.ophPart||[];
        if(!ok||id!==name||digest!==meta.assetSha256)throw Error('Unexpected course asset');
        const data=JSON.parse(raw);
        const clinical=name==='oph-clinical';
        const keys=clinical?['pbl','workflows']:name==='oph-lessons'?['enrichment','coverage']:['interviewSamples','interviewDetailed'];
        const values=keys.map(key=>JSON.parse(data[key]));
        const expected=name==='oph-lessons'?'chapters':'answers';
        if(clinical){
          for(const [index,key,list,steps] of [[0,'pbl','cases','stages'],[1,'workflows','workflows','steps']]){
            const full=values[index]?.[list],summary=courseParts.clinical[key][list];
            if(!Array.isArray(full)||full.length!==summary.length||summary.some((item,i)=>
              item.id!==full[i]?.id||item[steps].length!==full[i]?.[steps]?.length))throw Error('Incomplete clinical content');
          }
        }else if(values.some(value=>!value?.[expected]))throw Error('Incomplete course data');
        keys.forEach((key,n)=>{D[key]=values[n];});
        resolve();
      }catch(error){reject(error);}
    }
    script.onload=()=>finish(true);
    script.onerror=()=>finish(false);
    document.head.append(script);
  }).finally(()=>courseLoads.delete(name));
  courseLoads.set(name,load);
  return load;
}

function paintCourseNotice(main,notice){
  // An in-progress search must stay editable even when one of the texts is offline.
  const form=S.tab==='notebook'&&main.querySelector?.('.notebook-search');
  if(form){
    const input=form.querySelector('#notebook-search');
    if(input&&input.value!==S.search)input.value=S.search;
    form.querySelector('#notebook-chapter').value=S.searchChapter;
    while(form.nextElementSibling)form.nextElementSibling.remove();
    form.insertAdjacentHTML('afterend',notice);
  }else main.innerHTML=notice;
}

function waitForCoursePart(){
  if(!courseParts)return false;
  const view=++courseView,wanted=[];
  const searching=S.tab==='notebook'&&(S.search.trim()||S.searchChapter!=='all');
  if(!D.enrichment&&['learn','notebook','map'].includes(S.tab))wanted.push('oph-lessons');
  if(!D.interviewDetailed&&(S.tab==='interview'||searching))wanted.push('oph-interview');
  const clinical=S.tab==='pbl'||S.tab==='workflow';
  if(courseParts.clinical&&D.pbl===courseParts.clinical.pbl&&(clinical||searching||S.tab==='map'))wanted.push('oph-clinical');
  if(!wanted.length)return false;
  const main=$('#main');
  main.setAttribute('data-view',S.tab);
  layoutChrome();
  paintCourseNotice(main,'<section class="card card-pad"><p role="status">正在載入'+(searching?'搜尋資料':clinical?'臨床情境與流程':S.tab==='interview'?'口試詳解':'章節教材')+'…</p></section>');
  syncPracticeHash();
  Promise.all(wanted.map(loadCoursePart)).then(()=>{
    if(view!==courseView)return;
    const field=S.tab==='notebook'&&document.activeElement;
    const caret=field?.id==='notebook-search'?[field.selectionStart,field.selectionEnd]:null;
    render();
    if(caret){
      const input=document.getElementById('notebook-search');
      input?.focus({preventScroll:true});
      input?.setSelectionRange(...caret);
    }
    if(S.tab==='learn')coverageRestoreHash();
  },()=>{
    if(view!==courseView)return;
    paintCourseNotice(main,'<section class="card card-pad"><p role="alert">教材載入失敗。請確認網路連線或本機教材檔案，再試一次。</p><button id="retry-course-part" type="button" class="btn">重新載入教材</button></section>');
    document.getElementById('retry-course-part').onclick=()=>{if(view===courseView)render();};
  });
  return true;
}
/* course-parts:end */
/* practice-ui:start */
// PBL cases, clinical workflows and saved links. Injected by scripts/apply-enrichment.py.
Object.assign(S,{pbl:D.pbl?.cases?.[0]?.id||'',pblStage:Object.create(null),workflow:D.workflows?.workflows?.[0]?.id||'',wfMode:'read',wfShuffle:Object.create(null),wfPicked:Object.create(null),wfChecked:Object.create(null),linkDraft:{title:'',url:'',note:'',topicId:''},linkEdit:null,linkFilter:'',mapNode:'',mapRouteExplicit:false});
const APP_URLS=['https://qwwaawwqq.github.io/ophthalmology-interview-public/'];
const LINK_LIMIT=500;
const KM_NODE_LABELS={hub:'知識中樞','obsidian-motion-285':'Obsidian 285 動態設計外掛','obsidian-slides-30':'Slides 動態變形投影片（30 款）','obsidian-canvas-222':'Canvas 無邊際畫布（222 款）','obsidian-excalidraw-33':'Excalidraw 手繪轉動畫（33 款）','reading-core':'核心教材與記憶錨點','srs-banks':'間隔重複 SRS 與題庫演練','written-qa':'筆試簡答與申論架構','interview-flow':'面試演練・PBL・臨床流程','story-workshop':'故事與證據工作坊','training-log':'訓練計畫與時程',flythrough:'知識星圖・鏡頭巡航',slides:'Keynote 變形簡報劇場',sketch:'手繪機轉動畫分鏡'};
let practiceHashReady=false,resourceCache=null;
function coreDifficultyNote(q){
  if(SPEC.id!=='oph')return '';
  const label={basic:'基礎',moderate:'中等',advanced:'進階'}[q.difficulty];
  return label?`<p class="small">編輯難度：${esc(label)}（未經作答資料校正）</p>`:'';
}
function pblCases(){return D.pbl?.cases||[];}
function wfList(){return D.workflows?.workflows||[];}
function pblCase(){return pblCases().find(c=>c.id===S.pbl)||pblCases()[0];}
function wfCurrent(){return wfList().find(w=>w.id===S.workflow)||wfList()[0];}
function wfCategory(w){return (D.workflows?.categories||[]).find(c=>c.id===w.category)||{id:w.category,label:w.category};}
function topicLabel(t){return (t.chapter?(SPEC.id==='oph'?'共筆 ':'第 ')+String(t.chapter).padStart(2,'0')+(SPEC.id==='oph'?' · ':' 章 · '):'')+t.title.split('：')[0];}
function allResources(){if(!resourceCache){resourceCache=new Map((courseParts?.resources||[]).map(r=>[r.id,r]));for(const c of Object.values(D.enrichment?.chapters||{}))for(const r of c.resources||[])resourceCache.set(r.id,r);}return resourceCache;}
function practiceSources(ids,src){const items=(ids||[]).map(id=>allResources().get(id)).filter(r=>r&&/^https:\/\//.test(r.url)),note=SPEC.id!=='oph'&&src?`<p class="small source-location">依據來源：${esc(Array.isArray(src)?src.join('；'):src)}</p>`:'';return note+(items.length?`<details class="refs"><summary>延伸來源</summary><ul>${items.map(r=>`<li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title)}</a><span class="small"> · ${esc(r.provider)}</span></li>`).join('')}</ul></details>`:'');}
function practiceRelated(topicIds,extra=''){return `<div class="practice-related"><span class="small">相關內容</span>${(topicIds||[]).filter(id=>D.topics.some(t=>t.id===id)).map(id=>btn(esc(shortTitle(id)),'learn-topic',id,'small subtle')).join('')}${extra}</div>`;}

/* Routes: every view and lesson anchor can be expressed as a hash so it can be saved and shared. */
function anchorValid(t,target){if(!D.enrichment&&Object.prototype.hasOwnProperty.call(courseParts?.anchors?.[t.id]||{},target))return true;if(target==='written'&&t.chapter)return true;if(target==='compare'&&t.chapter&&(t.compare||[]).length)return true;if(target==='memory'&&t.chapter)return true;if(typeof coverageTarget==='function'&&chapterCoverage(t))return coverageTarget(t,target);if(chapterEnrichment(t)?.integrated?.units.some(u=>u.id===target))return true;const m=target.match(/^section-(\d+)$/);return !!m&&Number(m[1])<t.sections.length;}
function parseRoute(hash){
  if(typeof hash!=='string')return null;
  const h=hash.trim();let m;
  if(SPEC.id!=='oph'&&h.startsWith('#textbook'))return null;
  if(/^#textbook-atlas(?:-bcsc-s(?:0[1-9]|1[0-3])(?:-atlas-s(?:0[1-9]|1[0-3])-(?:0[1-9]|[1-9]\d))?)?$/.test(h))return {kind:'tab',tab:'textbook',hash:h};
  if(/^#textbook-(?:bcsc-s(?:0[1-9]|1[0-3])(?:-(?:rq|ch\d{3}-iq)\d{3})?|extra(?:-extra-\d{8}-q\d{3})?)-review$/.test(h))return {kind:'tab',tab:'textbook',hash:h};
  if(/^#textbook-written(?:-bcsc-s(?:0[1-9]|1[0-3]))?$/.test(h))return {kind:'tab',tab:'textbook',hash:h};
  if(/^#textbook(?:-extra(?:-extra-\d{8}-q\d{3})?|-bcsc-s(?:0[1-9]|1[0-3])(?:-(?:ch\d{3}(?:-iq\d{3}|-u\d{2})?|rq\d{3}))?)?$/.test(h))return {kind:'tab',tab:'textbook',hash:h};
  if(h==='#kaogu')return {kind:'kaogu',hash:h};
  if(h==='#written')return {kind:'written',id:null,hash:h};
  if(h==='#written-past'||h==='#written-past-tcvgh')return {kind:'written',id:null,scope:h==='#written-past-tcvgh'?'past-tcvgh':'past',hash:h};
  if((m=h.match(/^#written-([a-z]+-wq-[a-z0-9-]+)$/))&&m[1].length<=80&&m[1].startsWith(SPEC.id+'-wq-'))return {kind:'written',id:m[1],hash:h};
  if(h==='#cram-written'&&navs.some(n=>n[0]==='cram')&&tabAllowed('cram'))return {kind:'tab',tab:'cram',hash:h};
  if(h==='#knowledge-map'&&navs.some(n=>n[0]==='map')&&tabAllowed('map'))return {kind:'map',tab:'map',id:null,hash:h};
  if((m=h.match(/^#knowledge-map-([a-z0-9-]+)$/))&&navs.some(n=>n[0]==='map')&&tabAllowed('map')&&(window.OphKnowledgeMap?.isValidRouteId?window.OphKnowledgeMap.isValidRouteId(m[1],SPEC.id):window.OphKnowledgeMap?.isValidNodeId?window.OphKnowledgeMap.isValidNodeId(m[1],SPEC.id):Object.prototype.hasOwnProperty.call(KM_NODE_LABELS,m[1])))return {kind:'map',tab:'map',id:m[1],hash:h};
  if(h==='#today'&&navs.some(n=>n[0]==='today')&&tabAllowed('today'))return {kind:'tab',tab:'today',hash:h};
  if(h==='#tab-exam'&&navs.some(n=>n[0]==='quiz')&&tabAllowed('quiz'))return {kind:'tab',tab:'quiz',hash:h};
  if(/^#[a-z0-9-]+$/.test(h)){for(const t of D.topics){if(h.startsWith('#'+t.id+'-')){const target=h.slice(t.id.length+2);if(anchorValid(t,target))return {kind:'anchor',topicId:t.id,target,hash:h};}}}
  if((m=h.match(/^#topic-([a-z0-9-]+)$/))&&D.topics.some(t=>t.id===m[1]))return {kind:'topic',id:m[1],hash:h};
  if(h==='#pbl')return {kind:'pbl',id:null,hash:h};
  if(/^#pbl-[a-z0-9-]+$/.test(h)&&pblCases().some(c=>'#'+c.id===h))return {kind:'pbl',id:h.slice(1),hash:h};
  if(h==='#workflow')return {kind:'workflow',id:null,hash:h};
  if(/^#wf-[a-z0-9-]+$/.test(h)&&wfList().some(w=>'#'+w.id===h))return {kind:'workflow',id:h.slice(1),hash:h};
  if(h==='#links')return {kind:'tab',tab:'links',hash:h};
  if((m=h.match(/^#interview-([a-z0-9-]+)$/))&&D.interview.some(i=>i.id===m[1]))return {kind:'interview',id:m[1],hash:h};
  if((m=h.match(/^#tab-([a-z]+)$/))&&navs.some(n=>n[0]===m[1])&&tabAllowed(m[1]))return {kind:'tab',tab:m[1],hash:h};
  return null;
}
function routeLabel(route){
  if(!route)return '';
  if(route.kind==='anchor'||route.kind==='topic'){
    const t=D.topics.find(x=>x.id===(route.topicId||route.id)),name=topicLabel(t);
    if(route.kind==='topic')return name;
    const target=route.target;
    if(target.startsWith('section-'))return name+' · '+t.sections[Number(target.slice(8))].title;
    if(target==='coverage')return name+' · 共筆對照';
    if(target==='written')return name+' · 手寫問答';
    if(target==='compare')return name+' · 常混淆比較';
    if(target==='memory')return name+' · 實證記憶攻略';
    if(target==='tables')return name+' · 重點表格';
    if(target==='case')return name+' · 整合病例';
    if(target==='connections')return name+' · 跨章串連';
    if(target==='resources')return name+' · 延伸資源';
    if(target==='figure')return name+' · 圖解';
    if(target==='deep')return name+' · 深入理解';
    if(target==='challenge')return name+' · 口述挑戰';
    if(target.startsWith('coverage-'))return name+' · '+(chapterCoverage(t)?.entries.find(e=>'coverage-'+e.id===target)?.title||courseParts?.anchors?.[t.id]?.[target]||'共筆詳解');
    return name+' · '+(chapterEnrichment(t)?.integrated?.units.find(u=>u.id===target)?.title||courseParts?.anchors?.[t.id]?.[target]||'學習單元');
  }
  if(route.kind==='kaogu')return kaoguRouteMode()==='kaogu-hosp'?'筆試練習 · 110–113 各院考古單選':'筆試練習 · 歷屆考點單選';
  if(route.kind==='map'){const sub=route.id&&(window.OphKnowledgeMap?.routeLabel?.(route.id,SPEC.id)||KM_NODE_LABELS[route.id]);return sub?'知識地圖 · '+sub:'知識地圖';}
  if(route.kind==='written')return route.scope==='past-tcvgh'?'手寫問答 · 中榮 110–113 核心申論':route.scope==='past'?'手寫問答 · 110–113 各院筆試申論':(window.OphWritten?.routeLabel?.(route.id)||(route.id?'手寫問答 · '+route.id:'手寫問答題庫'));
  if(route.kind==='pbl')return route.id?'PBL · '+pblCases().find(c=>c.id===route.id).title:'PBL 情境討論';
  if(route.kind==='workflow')return route.id?'臨床流程 · '+wfList().find(w=>w.id===route.id).title:'臨床流程';
  if(route.kind==='interview')return '面試演練 · '+D.interview.find(i=>i.id===route.id).title;
  if(route.hash==='#cram-written')return '共筆考前衝刺 · 手寫問答';
  return navs.find(n=>n[0]===route.tab)?.[2]||'練習室';
}
function kaoguRouteMode(){return D.questions.some(x=>x.pastExam&&/歷屆/.test(String(x.source||'')))?'kaogu-hosp':'kaogu';}
function routeMatchesView(route){
  if(!route)return false;
  if(route.kind==='kaogu')return S.tab==='quiz'&&(!window.OphQuizBank?.getMode||['core','mcq'].includes(window.OphQuizBank.getMode()))&&S.mode===kaoguRouteMode();
  if(route.kind==='map'||route.tab==='map'){
    if(S.tab!=='map')return false;
    const kmRoot=typeof document!=='undefined'&&typeof document.getElementById==='function'?document.getElementById('knowledge-map-root'):null;
    if(kmRoot&&typeof kmRoot.getAttribute==='function'&&kmRoot.getAttribute('data-km-mounted')!=='1')return false;
    return route.kind==='map'?(route.id?S.mapNode===route.id:!S.mapNode):!S.mapNode;
  }
  if(route.kind==='written'){
    if(typeof window.OphWritten?.matchesRoute==='function')return window.OphWritten.matchesRoute(route);
    const wPast=window.OphQuizBank?.getWrittenScope?.()==='past'&&SPEC.id==='ent';
    return S.tab==='quiz'&&window.OphQuizBank?.getMode?.()==='written'&&!route.id&&(route.scope==='past'?wPast:!wPast);
  }
  if(route.kind==='anchor')return S.tab==='learn'&&S.learn===route.topicId;
  if(route.kind==='topic')return S.tab==='learn'&&S.learn===route.id;
  if(route.kind==='pbl')return S.tab==='pbl'&&(!route.id||route.id===S.pbl);
  if(route.kind==='workflow')return S.tab==='workflow'&&(!route.id||route.id===S.workflow);
  if(route.kind==='interview')return S.tab==='interview'&&S.interview===route.id;
  if(route.hash==='#tab-quiz')return S.tab==='quiz'&&window.OphQuizBank?.getMode?.()!=='written'&&S.mode!=='kaogu-hosp';
  return S.tab===route.tab;
}
function currentViewHash(){if(S.tab==='quiz'&&window.OphQuizBank?.getMode?.()==='written')return window.OphWritten?.currentHash?.()||(window.OphQuizBank?.getWrittenScope?.()==='past'&&SPEC.id==='ent'?'#written-past':'#written');if(S.tab==='quiz')return (!window.OphQuizBank?.getMode||['core','mcq'].includes(window.OphQuizBank.getMode()))&&S.mode==='kaogu-hosp'?'#kaogu':'#tab-quiz';return S.tab==='learn'?(S.learn?'#topic-'+S.learn:'#tab-learn'):S.tab==='pbl'?(S.pbl?'#'+S.pbl:'#pbl'):S.tab==='workflow'?(S.workflow?'#'+S.workflow:'#workflow'):S.tab==='interview'?(S.interview?'#interview-'+S.interview:'#tab-interview'):S.tab==='map'?(S.mapNode?'#knowledge-map-'+S.mapNode:'#knowledge-map'):S.tab==='links'?'#links':S.tab==='today'?'':'#tab-'+S.tab;}
function currentLocationHash(){const route=parseRoute(window.location?.hash||'');return route&&routeMatchesView(route)?route.hash:(currentViewHash()||'#tab-today');}
function syncPracticeHash(){
  checkTextbookScript();
  if(S.tab!=='map')window.OphKnowledgeMap?.unmount?.();
  window.OphKnowledgeGraph?.sync?.(S.tab==='map'?{specialtyLabel:SPEC.label,topics:D.topics,questions:D.questions,questionCount:t=>topicQuestions(t).length,enrichment:D.enrichment,openRoute}:null);
  rememberWorkspace();
  if(!practiceHashReady||!window.history?.replaceState||!window.location)return;
  const route=parseRoute(window.location.hash||'');
  // Keep a deep link's question id until the written-question module can read it.
  if(route?.kind==='written'&&!window.OphWritten&&S.tab==='quiz'&&window.OphQuizBank?.getMode()==='written')return;
  if(route&&routeMatchesView(route))return;
  const next=currentViewHash();
  if(next){if(window.location.hash!==next)window.history.replaceState(null,'',next);}
  else if(window.location.hash){const base=typeof window.location.pathname==='string'?window.location.pathname+(window.location.search||''):'#';window.history.replaceState(null,'',base);}
}
function openRoute(hash,updateHash=true){
  const route=parseRoute(hash);
  if(!route)return false;
  if(route.kind==='anchor'){
    const t=D.topics.find(x=>x.id===route.topicId);
    if(chapterCoverage(t))return coverageFocus(t.id+'|'+route.target,updateHash);
    const digestHidden=S.learnDigest&&route.target!=='memory'&&route.target!=='compare'&&route.target!=='written'&&route.target!=='tables';
    const needRender=(route.target==='memory'&&S.recall)||digestHidden;
    if(route.target==='memory'&&S.recall)S.recall=false;
    if(digestHidden){S.learnDigest=false;S.learnExpandAll=true;}
    if(S.tab!=='learn'||S.learn!==t.id){S.learn=t.id;switchTab('learn');}
    else if(needRender)render();
    if(updateHash&&window.history?.replaceState)window.history.replaceState(null,'',route.hash);
    const node=document.getElementById(t.id+'-'+route.target);if(node)node.scrollIntoView({block:'start'});
    return true;
  }
  if(route.kind==='kaogu'){
    const m=kaoguRouteMode();
    if(!updateHash&&S.mode===m&&S.ids.length){quizBankMode='core';specQuizMode='mcq';switchTab('quiz');}
    else startQuiz('all',m);
  }
  else if(route.kind==='map'){
    S.mapNode=route.id||'';S.mapRouteExplicit=true;
    if(updateHash&&window.history?.replaceState&&route.hash&&window.location?.hash!==route.hash)window.history.replaceState(null,'',route.hash);
    if(S.tab!=='map')switchTab('map');
    else{window.OphKnowledgeMap?.selectNode?.(route.id||'obsidian-motion-285',{silent:true});render();}
  }
  else if(route.tab==='map'){
    S.mapNode='';S.mapRouteExplicit=true;
    if(updateHash&&window.history?.replaceState&&route.hash&&window.location?.hash!==route.hash)window.history.replaceState(null,'',route.hash);
    if(S.tab!=='map')switchTab('map');
    else{window.OphKnowledgeMap?.selectNode?.('obsidian-motion-285',{silent:true});render();}
  }
  else if(route.kind==='written'){
    if(route.scope==='past'||route.scope==='past-tcvgh'){
      window.OphWritten?.setQuizScope?.(route.scope,false);
      if(window.OphQuizBank?.setWritten)window.OphQuizBank.setWritten(route.scope);
      else switchTab('quiz');
    }else if(route.id){
      window.OphWritten?.focusQuestion?.(route.id);
      if(window.OphQuizBank?.setWritten)window.OphQuizBank.setWritten();
      else switchTab('quiz');
      document.getElementById?.('written-'+route.id)?.scrollIntoView?.({block:'start'});
    }else{
      window.OphWritten?.setQuizScope?.('all',false);
      if(window.OphQuizBank?.setWritten)window.OphQuizBank.setWritten('all');
      else switchTab('quiz');
    }
  }
  else if(route.kind==='topic'){S.learn=route.id;S.learnExpandAll=true;S.learnDigest=false;S.recall=false;switchTab('learn');}
  else if(route.kind==='pbl'){if(route.id)S.pbl=route.id;switchTab('pbl');}
  else if(route.kind==='workflow'){if(route.id)S.workflow=route.id;switchTab('workflow');}
  else if(route.kind==='interview')chooseInterview(route.id);
  else if((route.hash==='#tab-quiz'||route.hash==='#tab-exam')&&(window.OphQuizBank?.getMode?.()==='written'||S.mode==='kaogu-hosp')){
    if(window.OphQuizBank?.setMode)window.OphQuizBank.setMode(SPEC.id==='oph'?'core':'mcq');
    else switchTab('quiz');
  }
  else switchTab(route.tab);
  const nextHash=route.kind==='written'&&!routeMatchesView(route)?(currentViewHash()||route.hash):route.hash;
  if(updateHash&&window.history?.replaceState&&nextHash&&window.location?.hash!==nextHash)window.history.replaceState(null,'',nextHash);
  return true;
}
function appRestoreHash(){
  practiceHashReady=true;
  const route=parseRoute(window.location?.hash||'');
  if(!route)return;
  if(route.kind==='anchor'&&chapterCoverage(D.topics.find(x=>x.id===route.topicId))){coverageRestoreHash();return;}
  if(!routeMatchesView(route)||(route.kind==='anchor'&&S.learnDigest))openRoute(route.hash,false);
}

/* Saved links: stored in meta as link:<id>, exported and imported with progress. Deletions keep a tombstone so an older import cannot bring them back. */
function normalizeLinkUrl(raw){
  const s=String(raw??'').trim();
  if(!s||s.length>2000)return null;
  if(s.startsWith('#'))return parseRoute(s)?s:null;
  const bases=[...APP_URLS];
  if(typeof window.location?.href==='string'&&/^https?:/.test(window.location.href))bases.push(window.location.origin+window.location.pathname);
  for(const base of bases){
    const root=base.replace(/index\.html$/,'');
    if(SPEC.query){
      const trimmed=root.replace(/\/$/,'');
      if(s===root+SPEC.query||s===trimmed+SPEC.query||s.startsWith(root+SPEC.query+'#')||s.startsWith(trimmed+SPEC.query+'#')||s.startsWith(root+'index.html'+SPEC.query)){const i=s.indexOf('#');if(i<0)return '#tab-today';const hash=s.slice(i);return parseRoute(hash)?hash:null;}
    }else if(s===root||s===root.replace(/\/$/,'')||s.startsWith(root+'#')||s.startsWith(root+'index.html')){const i=s.indexOf('#');if(i<0)return '#tab-today';const hash=s.slice(i);return parseRoute(hash)?hash:null;}
  }
  let url;
  try{url=new URL(/^[a-z][a-z0-9+.-]*:/i.test(s)?s:'https://'+s);}catch{return null;}
  if(!['https:','http:'].includes(url.protocol)||!url.hostname)return null;
  return url.href.length<=2000?url.href:null;
}
function linkItems(){return Object.entries(meta).filter(([key,v])=>key.startsWith('link:')&&v&&!v.deleted&&v.url).map(([key,v])=>({id:key.slice(5),...v})).sort((a,b)=>String(b.at).localeCompare(String(a.at)));}
function findLink(url){return linkItems().find(item=>item.url===url);}
function newLinkId(){return 'l'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
function linkDefaultTitle(url){if(url.startsWith('#'))return routeLabel(parseRoute(url));try{return new URL(url).hostname;}catch{return url;}}
function saveLink(value,id=null){
  if(!id&&linkItems().length>=LINK_LIMIT){toast('連結已達 '+LINK_LIMIT+' 筆上限，請先刪除不需要的連結。');return null;}
  const key='link:'+(id||newLinkId());
  meta[key]={title:String(value.title||'').trim().slice(0,120)||linkDefaultTitle(value.url).slice(0,120),url:value.url,note:String(value.note||'').slice(0,1000),topicId:D.topics.some(t=>t.id===value.topicId)?value.topicId:'',at:now()};
  changed();
  return key.slice(5);
}
function deleteLink(id){meta['link:'+id]={deleted:true,at:now()};changed();}
function linkSaveButton(hash){if(!parseRoute(hash))return '';const saved=!!findLink(hash);return `<button class="link-save" data-action="link-save" data-value="${esc(hash)}" aria-pressed="${saved}">${saved?'★ 已收藏':'☆ 收藏連結'}</button>`;}
function linkTopicOf(url){const route=url.startsWith('#')?parseRoute(url):null;return route?.topicId||(route?.kind==='topic'?route.id:'')||'';}

/* Progress import validation for the new keys. Returns undefined for keys this module does not own. */
function practiceEntry(key,v){
  const at=validDate(v?.at);
  if(key.startsWith('pbl:')){if(!pblCases().some(c=>'pbl:'+c.id===key)||typeof v?.done!=='boolean')return null;return {done:v.done,at};}
  if(key.startsWith('workflow:')){const w=wfList().find(x=>'workflow:'+x.id===key);if(!w||!v||typeof v.practiced!=='boolean')return null;const total=w.steps.length,best=Number.isInteger(v.best)&&v.best>=0&&v.best<=total?v.best:0;return {practiced:v.practiced,best,total,at};}
  if(key.startsWith('written:')){
    const wid=key.slice(8);
    if(wid.length>80||!/^[a-z]+-wq-[a-z0-9-]+$/.test(wid)||!wid.startsWith(SPEC.id+'-wq-')||!v||typeof v!=='object'||Array.isArray(v))return null;
    const completed=Boolean(v.completed);
    const selfScore=Number.isInteger(v.selfScore)&&v.selfScore>=0&&v.selfScore<=5?v.selfScore:(completed?2:0);
    const checks=Array.isArray(v.checks)?v.checks.slice(0,20).map(Boolean):[];
    return {completed,selfScore,checks,revealed:Boolean(v.revealed),at};
  }
  return undefined;
}
function practiceMeta(key,v){
  if(!v||typeof v!=='object'||Array.isArray(v))return key.startsWith('link:')||key.startsWith('pbl:')||key.startsWith('written:')?null:undefined;
  const at=validDate(v.at),text=(s,max)=>typeof s==='string'?s.slice(0,max):'';
  if(key.startsWith('link:')){
    if(!/^link:[a-z0-9]{6,32}$/.test(key))return null;
    if(v.deleted===true)return {deleted:true,at};
    const url=normalizeLinkUrl(v.url);
    if(!url)return null;
    return {title:text(v.title,120).trim()||linkDefaultTitle(url).slice(0,120),url,note:text(v.note,1000),topicId:D.topics.some(t=>t.id===v.topicId)?v.topicId:'',at};
  }
  if(key.startsWith('pbl:')){
    const c=pblCases().find(x=>'pbl:'+x.id===key);
    if(!c)return null;
    const notes=Array.isArray(v.notes)?c.stages.map((_,n)=>text(v.notes[n],4000)):c.stages.map(()=>'');
    return {notes,issues:text(v.issues,4000),at};
  }
  if(key.startsWith('written:')){
    const wid=key.slice(8);
    if(wid.length>80||!/^[a-z]+-wq-[a-z0-9-]+$/.test(wid)||!wid.startsWith(SPEC.id+'-wq-'))return null;
    return {text:text(v.text,8000),note:text(v.note,2000),hasInk:Boolean(v.hasInk),at};
  }
  return undefined;
}

/* PBL */
function pblNotes(id){const c=pblCases().find(x=>x.id===id);const m=meta['pbl:'+id]||{};return {notes:c.stages.map((_,n)=>m.notes?.[n]||''),issues:m.issues||''};}
function pblStageMarkup(c,stage,n,notes){
  return `<section class="pbl-stage" id="pbl-stage-${n+1}" aria-labelledby="pbl-stage-${n+1}-title">
    <div class="pbl-stage-head"><span class="step-number">${n+1}</span><h3 id="pbl-stage-${n+1}-title">${esc(stage.title)}</h3></div>
    <p>${esc(stage.info)}</p>
    <div class="pbl-prompts"><strong>導師提問</strong><ol>${stage.prompts.map(p=>`<li>${esc(p)}</li>`).join('')}</ol></div>
    <label class="field-label" for="pbl-note-${n}">我的討論筆記</label>
    <textarea class="input" id="pbl-note-${n}" maxlength="4000" placeholder="事實：…&#10;假說：…&#10;還需要知道：…">${esc(notes[n])}</textarea>
    <details class="model pbl-reference"><summary>寫完後，對照導師參考</summary><div>
      <div class="pbl-reference-grid"><div><h4>關鍵事實</h4>${list(stage.facts)}</div><div><h4>合理假說</h4>${list(stage.hypotheses)}</div><div><h4>還需要的資訊</h4>${list(stage.needToKnow)}</div></div>
      <p class="pbl-discussion"><strong>導師希望聽到</strong>${esc(stage.discussion)}</p>
    </div></details>
  </section>`;
}
function pblPage(){
  const cases=pblCases();
  if(!cases.length)return heading('','PBL 情境討論','逐幕揭露臨床情境：整理事實、提出假說、列出還需要的資訊。')+pendingCard('PBL 情境討論');
  const c=pblCase(),n=cases.indexOf(c),shown=Math.min(c.stages.length,S.pblStage[c.id]||1),v=pblNotes(c.id),done=cases.filter(x=>entries['pbl:'+x.id]?.done).length;
  const flows=(c.workflowIds||[]).map(id=>wfList().find(w=>w.id===id)).filter(Boolean).map(w=>btn('流程：'+esc(w.title.split('：')[0]),'workflow-open',w.id,'small subtle')).join('');
  const finished=shown>=c.stages.length;
  return heading('','PBL 情境討論',esc(D.pbl.intro),`<div class="heading-stat"><strong>${done}<i> / ${cases.length}</i></strong><span>個情境已完成</span></div>`)
  +`<section class="pbl-method" aria-label="PBL 討論五步"><ol>${(D.pbl.method||[]).map((m,i)=>`<li><span>${i+1}</span><strong>${esc(m.step)}</strong><small>${esc(m.hint)}</small></li>`).join('')}</ol></section>`
  +`<div class="two-col"><aside class="card topic-menu" aria-label="PBL 情境">${cases.map((x,i)=>`<button class="topic-button ${x.id===c.id?'active':''}" data-action="pbl-open" data-value="${x.id}" ${x.id===c.id?'aria-current="true"':''}><span class="index">${String(i+1).padStart(2,'0')}</span><span>${esc(x.title)}<small class="menu-note">${esc(x.theme)}</small></span>${entries['pbl:'+x.id]?.done?'<span class="done">✓</span>':''}</button>`).join('')}</aside>
  <article class="card reading-card pbl-card"><p class="eyebrow">PBL ${String(n+1).padStart(2,'0')} / ${cases.length}</p><p class="pbl-theme"><span class="tag">${esc(c.theme)}</span></p><h2>${esc(c.title)}</h2><p class="lead">${esc(c.trigger)}</p>${practiceRelated(c.topicIds,flows)}
  <ol class="pbl-progress" aria-label="已揭露 ${shown} / ${c.stages.length} 幕">${c.stages.map((_,i)=>`<li class="${i<shown?'is-open':''}"></li>`).join('')}</ol>
  ${c.stages.slice(0,shown).map((stage,i)=>pblStageMarkup(c,stage,i,v.notes)).join('')}
  ${finished?`<section class="pbl-wrap" id="pbl-wrap" aria-labelledby="pbl-wrap-title"><h3 id="pbl-wrap-title">學習議題</h3><ol class="pbl-issues">${c.learningIssues.map(x=>`<li><strong>${esc(x.issue)}</strong><span>${esc(x.why)}</span></li>`).join('')}</ol>
    <label class="field-label" for="pbl-issues">我的學習議題與查證結果</label><textarea class="input" id="pbl-issues" maxlength="4000" placeholder="我還不確定的是…&#10;查證後的答案與來源…">${esc(v.issues)}</textarea>
    <section class="learning-note pbl-humanities"><strong>${esc(c.humanities.title)}</strong>${list(c.humanities.points)}</section>
    <h3>考官可能追問</h3>${c.examinerFollowups.map(f=>`<details class="model"><summary>${esc(f.q)}</summary><div><p>${esc(f.a)}</p></div></details>`).join('')}
    <p class="practice-takeaway"><strong>帶走一句</strong>${esc(c.takeaway)}</p></section>`
  :`<div class="pbl-advance">${btn('進入'+esc(c.stages[shown].title.split(' · ')[0]),'pbl-stage','','primary')}${btn('一次展開全部','pbl-all','','subtle')}</div><p class="small">先寫下這一幕的事實、假說與還需要的資訊，再進入下一幕。</p>`}
  <div data-written-slot="pbl" data-context-id="${esc(c.id)}" data-topic-ids="${esc((c.topicIds||[]).join(','))}">${window.OphWritten?.contextHtml?.('pbl',c.id,c.topicIds)||''}</div>
  ${practiceSources(c.sourceIds,c.source)}
  <div class="reading-actions">${btn(entries['pbl:'+c.id]?.done?'✓ 已完成（可取消）':'標記完成','pbl-done')}${shown>1?btn('從第一幕重來','pbl-restart','','subtle'):''}${btn('下一個情境','pbl-next','','primary')}</div>
  <p class="small practice-disclaimer">${esc(D.pbl.disclaimer)}</p></article></div>`;
}

/* Workflows */
function wfEntry(w){return entries['workflow:'+w.id]||null;}
function shuffledOrder(n){const order=[...Array(n).keys()];for(let tries=0;tries<5;tries++){for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}if(n<2||order.some((x,i)=>x!==i))break;}return order;}
function ensureShuffle(w){if(!Array.isArray(S.wfShuffle[w.id])||S.wfShuffle[w.id].length!==w.steps.length){S.wfShuffle[w.id]=shuffledOrder(w.steps.length);S.wfPicked[w.id]=[];S.wfChecked[w.id]=false;}}
// Longest increasing subsequence of the picked step indices: the steps already in the right relative order.
function inOrderPositions(seq){
  const tails=[],tailPos=[],prev=new Array(seq.length).fill(-1);
  seq.forEach((value,pos)=>{let lo=0,hi=tails.length;while(lo<hi){const mid=(lo+hi)>>1;if(tails[mid]<value)lo=mid+1;else hi=mid;}tails[lo]=value;tailPos[lo]=pos;prev[pos]=lo>0?tailPos[lo-1]:-1;});
  const keep=new Set();for(let pos=tails.length?tailPos[tails.length-1]:-1;pos>=0;pos=prev[pos])keep.add(pos);
  return keep;
}
function wfStepsRead(w){return `<ol class="wf-steps">${w.steps.map((s,i)=>`<li class="${s.critical?'is-critical':''}"><div class="wf-step-head"><span class="step-number">${i+1}</span><h3>${esc(s.title)}</h3>${s.critical?'<span class="wf-critical">不可省略</span>':''}</div><p>${esc(s.detail)}</p><p class="wf-why"><strong>為什麼</strong>${esc(s.why)}</p></li>`).join('')}</ol>`;}
function wfStepsRecall(w){return `<p class="small">先說出每一步具體怎麼做、為什麼，再展開核對。</p><ol class="wf-steps is-recall">${w.steps.map((s,i)=>`<li class="${s.critical?'is-critical':''}"><details><summary><span class="step-number">${i+1}</span>${esc(s.title)}${s.critical?'<span class="wf-critical">不可省略</span>':''}</summary><div><p>${esc(s.detail)}</p><p class="wf-why"><strong>為什麼</strong>${esc(s.why)}</p></div></details></li>`).join('')}</ol>`;}
function wfOrderPractice(w){
  ensureShuffle(w);
  const order=S.wfShuffle[w.id],picked=S.wfPicked[w.id]||[],checked=!!S.wfChecked[w.id],total=w.steps.length,left=order.filter(i=>!picked.includes(i));
  const keep=checked?inOrderPositions(picked):new Set(),right=keep.size;
  return `<section class="wf-order" aria-label="排序練習"><p class="small">依你會執行的順序點選右側步驟。排完後按「檢查順序」；系統會找出相對順序已正確的步驟，標出需要移動的步驟。</p>
  <div class="wf-order-grid"><div><h4>你的順序（${picked.length} / ${total}）</h4>${picked.length?`<ol class="wf-picked">${picked.map((s,pos)=>`<li class="${checked?(keep.has(pos)?'is-right':'is-moved'):''}"><span>${esc(w.steps[s].title)}</span>${checked?`<small>${keep.has(pos)?'順序正確':'應在第 '+(s+1)+' 步'}</small>`:''}</li>`).join('')}</ol>`:'<p class="wf-picked is-empty">尚未選擇步驟。</p>'}</div>
  <div><h4>候選步驟</h4><div class="wf-candidates">${left.length?left.map(i=>`<button class="wf-candidate" data-action="wf-pick" data-value="${i}">${esc(w.steps[i].title)}</button>`).join(''):'<p class="small">已全部排入。</p>'}</div></div></div>
  <div class="actions"><button class="btn small" data-action="wf-undo" ${picked.length&&!checked?'':'disabled'}>復原一步</button>${btn('重新洗牌','wf-reshuffle','','small subtle')}<button class="btn small primary" data-action="wf-check" ${picked.length===total&&!checked?'':'disabled'}>檢查順序</button></div>
  ${checked?`<div class="wf-score ${right===total?'':'is-partial'}" role="status"><strong>${right} / ${total}</strong> 步的相對順序正確${right===total?'，完全正確。':'；移動 '+(total-right)+' 步即可排對。'}</div><h4>正確順序</h4>${wfStepsRead(w)}`:''}
  </section>`;
}
function workflowPage(){
  const all=wfList();
  if(!all.length)return heading('','臨床流程','急症處置、操作安全與照會流程排序練習。')+pendingCard('臨床流程');
  const w=wfCurrent(),cat=wfCategory(w),practiced=all.filter(x=>wfEntry(x)?.practiced).length,mode=['read','recall','order'].includes(S.wfMode)?S.wfMode:'read',e=wfEntry(w);
  const cases=pblCases().filter(c=>(c.workflowIds||[]).includes(w.id)).map(c=>btn('PBL：'+esc(c.title),'pbl-open',c.id,'small subtle')).join('');
  const categories=D.workflows.categories?.length?D.workflows.categories:[...new Set(all.map(x=>x.category))].map(id=>({id,label:id}));
  const menu=categories.map(category=>{const items=all.filter(x=>x.category===category.id);return items.length?`<p class="menu-category">${esc(category.label)}</p>${items.map(x=>`<button class="topic-button ${x.id===w.id?'active':''}" data-action="workflow-open" data-value="${x.id}" ${x.id===w.id?'aria-current="true"':''}><span class="index">${String(all.indexOf(x)+1).padStart(2,'0')}</span><span>${esc(x.title)}<small class="menu-note">${esc(x.urgency)}</small></span>${wfEntry(x)?.practiced?'<span class="done">✓</span>':''}</button>`).join('')}`:'';}).join('');
  const handoff=w.handoff.split(/；(?=[SBAR]：)/).join('\n');
  return heading('','臨床流程',esc(D.workflows.intro),`<div class="heading-stat"><strong>${practiced}<i> / ${all.length}</i></strong><span>個流程已練習</span></div>`)
  +`<div class="two-col"><aside class="card topic-menu" aria-label="臨床流程">${menu}</aside>
  <article class="card reading-card wf-card"><p class="eyebrow">WORKFLOW ${String(all.indexOf(w)+1).padStart(2,'0')} / ${all.length}</p><div class="wf-meta"><span class="tag">${esc(cat.label)}</span><span class="wf-urgency is-${esc(w.category)}">時效：${esc(w.urgency)}</span></div><h2>${esc(w.title)}</h2><p class="lead">${esc(w.trigger)}</p>${practiceRelated(w.topicIds,cases)}
  <div class="study-switch" role="group" aria-label="流程練習方式">${[['read','閱讀流程'],['recall','遮住細節'],['order','排序練習']].map(([id,label])=>`<button class="btn ${mode===id?'active':''}" data-action="wf-mode" data-value="${id}" aria-pressed="${mode===id}">${label}</button>`).join('')}</div>
  ${mode==='order'?wfOrderPractice(w):mode==='recall'?wfStepsRecall(w):wfStepsRead(w)}
  ${e?.best?`<p class="small wf-best">排序最佳紀錄：${e.best} / ${e.total} 步相對順序正確。</p>`:''}
  <section class="wf-flags" aria-labelledby="wf-flags-title"><h3 id="wf-flags-title">紅旗：出現就升級處置</h3>${list(w.redFlags)}</section>
  <section class="trap wf-pitfalls"><strong>常見錯誤與考官陷阱</strong>${list(w.pitfalls)}</section>
  <h3>考官可能問</h3>${w.examQuestions.map(q=>`<details class="model"><summary>${esc(q.q)}</summary><div><p>${esc(q.a)}</p></div></details>`).join('')}
  <details class="model wf-handoff"><summary>向主治醫師回報（SBAR 範例）</summary><div><p class="preline">${esc(handoff)}</p></div></details>
  <div data-written-slot="workflow" data-context-id="${esc(w.id)}" data-topic-ids="${esc((w.topicIds||[]).join(','))}">${window.OphWritten?.contextHtml?.('workflow',w.id,w.topicIds)||''}</div>
  ${practiceSources(w.sourceIds,w.source)}
  <div class="reading-actions">${btn(e?.practiced?'✓ 已練習（可取消）':'標記已練習','wf-done')}${btn('下一個流程','wf-next','','primary')}</div>
  <p class="small practice-disclaimer">${esc(D.workflows.disclaimer)}</p></article></div>`;
}

/* Links page */
function linkItemMarkup(item){
  const internal=item.url.startsWith('#'),route=internal?parseRoute(item.url):null,topic=D.topics.find(t=>t.id===item.topicId);
  const title=internal?`<button class="link-title" data-action="link-open" data-value="${esc(item.id)}">${esc(item.title)}</button>`:`<a class="link-title" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.title)}</a>`;
  return `<article class="link-item"><div class="link-body">${title}<span class="link-url">${internal?(route?(item.title===routeLabel(route)?'App 內位置':esc(routeLabel(route)))+' · '+esc(item.url):'已失效的 App 內位置 · '+esc(item.url)):esc(item.url)}</span>${item.note?`<p class="link-note preline">${esc(item.note)}</p>`:''}${topic?`<span class="tag">${esc(shortTitle(topic.id))}</span>`:''}</div><div class="link-actions">${btn('編輯','link-edit',item.id,'small subtle')}${btn('刪除','link-delete',item.id,'small subtle')}</div></article>`;
}
function linkListMarkup(){
  const tokens=S.linkFilter.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const items=linkItems().filter(item=>tokens.every(k=>[item.title,item.url,item.note,item.topicId?shortTitle(item.topicId):''].join(' ').toLocaleLowerCase().includes(k)));
  if(!linkItems().length)return '<div class="card empty"><h3>還沒有收藏的連結</h3><p>在章節段落按「☆ 收藏連結」，或用上方表單貼上網址。</p></div>';
  if(!items.length)return '<div class="empty"><h3>沒有符合的連結</h3><p>試試其他關鍵詞。</p></div>';
  const inApp=items.filter(x=>x.url.startsWith('#')),outside=items.filter(x=>!x.url.startsWith('#'));
  return `${inApp.length?`<section class="link-group"><h3>App 內位置（${inApp.length}）</h3>${inApp.map(linkItemMarkup).join('')}</section>`:''}${outside.length?`<section class="link-group"><h3>外部網址（${outside.length}）</h3>${outside.map(linkItemMarkup).join('')}</section>`:''}`;
}
function linksPage(){
  const d=S.linkDraft,count=linkItems().length,editing=S.linkEdit&&meta['link:'+S.linkEdit]&&!meta['link:'+S.linkEdit].deleted;
  const exAnchor=SPEC.id==='oph'?'#notes-02-section-2':'#tab-learn',exHint=SPEC.id==='oph'?'#notes-02-section-2、#pbl-dr、#wf-chemical':'#tab-learn、#pbl、#workflow';
  return heading('','我的連結','收藏 App 內的章節段落、PBL、流程，或任何外部網址並加上備註。連結和其他進度一樣會自動保存；連上雲端後也會同步到你的其他裝置。',`<div class="heading-stat"><strong>${count}</strong><span>個連結</span></div>`)
  +`<section class="card link-form" aria-label="${editing?'編輯連結':'新增連結'}"><h2 class="full">${editing?'編輯連結':'新增連結'}</h2>
  <div class="full"><label class="field-label" for="link-url">網址</label><input class="select" id="link-url" type="text" inputmode="url" autocomplete="off" maxlength="2000" value="${esc(d.url)}" placeholder="https://… 或 App 內位置，例如 ${exAnchor}"></div>
  <div><label class="field-label" for="link-title">標題</label><input class="select" id="link-title" type="text" maxlength="120" value="${esc(d.title)}" placeholder="留空時自動使用頁面名稱或網域"></div>
  <div><label class="field-label" for="link-topic">分類</label><select class="select" id="link-topic"><option value="">未分類</option>${orderedTopics().map(t=>`<option value="${t.id}" ${d.topicId===t.id?'selected':''}>${esc(topicLabel(t))}</option>`).join('')}</select></div>
  <div class="full"><label class="field-label" for="link-note">備註</label><textarea class="input" id="link-note" maxlength="1000" placeholder="為什麼收藏、下次要看哪一段">${esc(d.note)}</textarea></div>
  <div class="full actions">${btn(editing?'儲存修改':'儲存連結','link-add','','primary')}${editing?btn('取消編輯','link-cancel','','subtle'):''}${btn('收藏目前位置','link-save-current','','subtle')}</div>
  <p class="full small">App 內位置以 # 開頭，例如 ${exHint}；也可直接貼上本站完整網址。外部網址會在新分頁開啟。</p></section>
  <section class="link-list-wrap" aria-label="已收藏的連結"><div class="section-heading"><h2>已收藏</h2><label class="vh" for="link-filter">篩選連結</label><input class="select link-filter" id="link-filter" type="search" value="${esc(S.linkFilter)}" placeholder="篩選標題、網址或備註" autocomplete="off"></div><div id="link-list">${linkListMarkup()}</div></section>`;
}

/* Detailed interview answers */
function detailedAnswer(i){return D.interviewDetailed?.answers?.[i.id]||null;}
function followupReference(i){const d=detailedAnswer(i),text=d?.followupAnswers?.[S.followup%i.followups.length]||i.followupAnswers?.[S.followup];return text?`<details class="followup-model"><summary>回答後，查看追問回應參考</summary><p class="preline">${esc(text)}</p></details>`:'';}
function interviewDetailed(i){
  const d=detailedAnswer(i);
  if(!d)return '';
  const followups=i.followups.map((q,n)=>({q,a:d.followupAnswers[n]})).concat(d.moreFollowups||[]);
  return `<section class="iv-detailed" aria-labelledby="iv-detailed-title"><div class="preview-heading"><span class="tag">詳細參考答案</span><span class="small">先用自己的話回答，再展開比對</span></div><h3 id="iv-detailed-title">${i.clinical?'臨床口試完整答法':'完整示範說法'}</h3><p class="small">${esc(i.clinical?D.interviewDetailed.clinicalNote:D.interviewDetailed.note)}</p>
  <details class="model"><summary>30 秒版與答題骨架</summary><div><p class="iv-summary">${esc(d.summary)}</p><ol class="iv-outline">${d.outline.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div></details>
  <details class="model"><summary>完整口述參考答案（約 ${d.answer.replace(/\s/g,'').length} 字）</summary><div><p class="preline">${esc(d.answer)}</p><div class="actions">${btn('帶入完整答案改寫','use-detailed','','small')}</div></div></details>
  <details class="model"><summary>追問與參考回答（${followups.length} 題）</summary><div class="iv-followups">${followups.map((f,n)=>`<div class="iv-followup"><p class="iv-followup-q"><span>${n+1}</span>${esc(f.q)}</p><p>${esc(f.a)}</p></div>`).join('')}</div></details>
  <div class="iv-focus-grid"><section><h4>考官在聽什麼</h4>${list(d.examinerFocus)}</section><section><h4>常見失分</h4>${list(d.pitfalls)}</section></div>
  ${d.personalize?.length?`<details class="fact-sheet"><summary>換成自己的版本</summary>${list(d.personalize)}</details>`:''}</section>`;
}

/* Home overview and search */
function practiceOverview(){
  const cases=pblCases().length,flows=wfList().length;
  if(!cases&&!flows)return '';
  return `<section class="practice-overview" aria-labelledby="practice-title"><div class="section-heading"><h2 id="practice-title">情境與流程演練</h2><span class="small">口試常問：「接下來你會怎麼做？」</span></div><div class="practice-cards">
  <article class="practice-card"><span class="practice-count">${cases} 個三幕情境</span><h3>PBL 情境討論</h3><p>逐幕揭露病例：整理事實、提出假說、列出還需要的資訊，再延伸到溝通、倫理與制度。</p>${btn('開始討論','tab','pbl','small')}</article>
  <article class="practice-card"><span class="practice-count">${flows} 個流程</span><h3>臨床流程</h3><p>急症、當日轉介、操作安全與篩檢照會；可遮住細節，或把打亂的步驟排回正確順序。</p>${btn('開始練習','tab','workflow','small')}</article>
  <article class="practice-card" data-written-slot="overview"><span class="practice-count">${esc(window.OphWritten?.countLabel?.()||'手寫板＋文字作答')}</span><h3>手寫問答題</h3><p>手寫板＋文字作答，每題附標準答案與得分要點；支援一鍵展開核對與間隔複習排程。</p>${btn('開始作答','written-bank-open','','small')}</article>
  <article class="practice-card" data-knowledge-map-card><span class="practice-count">285 款免費外掛 · 全站導覽</span><h3>知識地圖與動態簡報</h3><p>串聯閱讀、SRS 題庫、口試敘事與 Obsidian 285 款免費動態簡報外掛（Slides・Canvas・Excalidraw）。</p>${btn('開啟知識地圖','knowledge-map-open','#knowledge-map','small')}</article>
  <article class="practice-card"><span class="practice-count">${linkItems().length} 個收藏</span><h3>我的連結</h3><p>收藏章節段落、流程或外部網址並加註；與其他進度一起自動保存。</p>${btn('管理連結','tab','links','small')}</article></div></section>`;
}
function practiceIndex(){
  const out=[];
  for(const c of pblCases()){const topic=D.topics.find(t=>t.id===c.topicIds[0]);out.push({topicId:c.topicIds[0],chapter:topic?.chapter||0,type:'PBL 情境',title:c.title,body:[c.theme,c.trigger,...c.stages.flatMap(s=>[s.title,s.info,...s.prompts,...s.facts,...s.hypotheses,...s.needToKnow,s.discussion]),...c.learningIssues.flatMap(x=>[x.issue,x.why]),...c.humanities.points,...c.examinerFollowups.flatMap(f=>[f.q,f.a]),c.takeaway].join(' '),action:'pbl-open',target:c.id});}
  for(const w of wfList()){const topic=D.topics.find(t=>t.id===w.topicIds[0]);out.push({topicId:w.topicIds[0],chapter:topic?.chapter||0,type:'臨床流程',title:w.title,body:[w.urgency,w.trigger,...w.steps.flatMap(s=>[s.title,s.detail,s.why]),...w.redFlags,...w.pitfalls,...w.examQuestions.flatMap(q=>[q.q,q.a]),w.handoff].join(' '),action:'workflow-open',target:w.id});}
  for(const i of D.interview){const d=detailedAnswer(i);if(!d)continue;const topic=D.topics.find(t=>t.id===i.topicId);out.push({topicId:i.topicId||'',chapter:topic?.chapter||0,type:'面試詳解',title:i.title+'：'+i.question,body:[d.summary,d.answer,...d.followupAnswers,...(d.moreFollowups||[]).flatMap(f=>[f.q,f.a]),...d.examinerFocus,...d.pitfalls].join(' '),action:'interview',target:i.id});}
  return [...out,...(window.OphWritten?.searchIndex?.()||[])];
}

/* Events routed from the app's existing handlers. */
function practiceInput(el){
  // The interview panel is part of the shell, so it can accept text before
  // the deferred training journal has registered its own input handlers.
  if(!window.OphProject&&SPEC.id==='oph'&&S.tab==='interview'){
    if(el.id==='project-reflection'){projectOralWrite({reflection:el.value.slice(0,2000)});return true;}
    if(el.id==='iv-draft'){
      const oral=projectOral();
      if(oral.runningAt||oral.timerDone)projectOralWrite({draftTouched:true});
    }
  }
  if(syncInput(el))return true;
  if(window.OphWritten?.input?.(el))return true;
  if(window.OphKnowledgeMap?.input?.(el))return true;
  const id=el?.id||'';
  if(id==='link-url'||id==='link-title'||id==='link-note'){S.linkDraft[id.slice(5)]=el.value;return true;}
  if(id==='link-filter'){S.linkFilter=el.value;const box=$('#link-list');if(box)box.innerHTML=linkListMarkup();return true;}
  if(/^pbl-note-\d$/.test(id)){const c=pblCase(),v=pblNotes(c.id),n=Number(id.slice(9));if(n<c.stages.length){v.notes[n]=el.value;putMeta('pbl:'+c.id,{notes:v.notes,issues:v.issues});}return true;}
  if(id==='pbl-issues'){const c=pblCase(),v=pblNotes(c.id);putMeta('pbl:'+c.id,{notes:v.notes,issues:el.value});return true;}
  return false;
}
function practiceChange(el){if(window.OphAdvanced?.change(el))return true;
  if(!window.OphProject&&SPEC.id==='oph'&&S.tab==='interview'&&el?.id==='project-oral-reviewed'){
    projectOralWrite({reviewed:el.checked});return true;
  }
  if(window.OphWritten?.change?.(el))return true;
  if(syncChange(el))return true;
  if(el?.id==='link-topic'){S.linkDraft.topicId=el.value;return true;}
  return false;
}
function practiceAction(a,v,b){if(window.OphAdvanced?.action(a,v,b))return true;
  if(!window.OphProject&&a==='project-oral-complete'&&SPEC.id==='oph'&&S.tab==='interview'){
    window.OphProjectBridge.finishOral();return true;
  }
  if(a==='written-bank-open'){openRoute('#written');return true;}
  if(a==='knowledge-map-open'){openRoute(v&&v.startsWith('#')?v:'#knowledge-map');return true;}
  if(window.OphKnowledgeMap?.action?.(a,v,b))return true;
  if(window.OphWritten?.action?.(a,v,b))return true;
  if(syncAction(a))return;
  switch(a){
  case'pbl-open':if(pblCases().some(c=>c.id===v)){S.pbl=v;switchTab('pbl');}break;
  case'pbl-stage':{const c=pblCase();if(!c)break;const next=Math.min(c.stages.length,(S.pblStage[c.id]||1)+1);S.pblStage[c.id]=next;render();document.getElementById('pbl-stage-'+next)?.scrollIntoView?.({block:'start'});break;}
  case'pbl-all':{const c=pblCase();if(!c)break;S.pblStage[c.id]=c.stages.length;render();break;}
  case'pbl-restart':{const c=pblCase();if(!c)break;S.pblStage[c.id]=1;render();window.scrollTo?.({top:0,behavior:'instant'});break;}
  case'pbl-done':{const c=pblCase();if(!c)break;put('pbl:'+c.id,{done:!entries['pbl:'+c.id]?.done});render();break;}
  case'pbl-next':{const cases=pblCases();if(!cases.length)break;S.pbl=cases[(cases.indexOf(pblCase())+1)%cases.length].id;switchTab('pbl');break;}
  case'workflow-open':if(wfList().some(w=>w.id===v)){S.workflow=v;switchTab('workflow');}break;
  case'wf-mode':if(['read','recall','order'].includes(v)&&wfCurrent()){S.wfMode=v;if(v==='order')ensureShuffle(wfCurrent());render();}break;
  case'wf-pick':{const w=wfCurrent();if(!w)break;const i=Number(v),picked=S.wfPicked[w.id]||(S.wfPicked[w.id]=[]);if(Number.isInteger(i)&&i>=0&&i<w.steps.length&&!picked.includes(i)&&!S.wfChecked[w.id]){picked.push(i);render();}break;}
  case'wf-undo':{const w=wfCurrent();if(!w)break;if(!S.wfChecked[w.id]){(S.wfPicked[w.id]||[]).pop();render();}break;}
  case'wf-reshuffle':{const w=wfCurrent();if(!w)break;S.wfShuffle[w.id]=shuffledOrder(w.steps.length);S.wfPicked[w.id]=[];S.wfChecked[w.id]=false;render();break;}
  case'wf-check':{const w=wfCurrent();if(!w)break;const picked=S.wfPicked[w.id]||[];if(picked.length!==w.steps.length||S.wfChecked[w.id])break;S.wfChecked[w.id]=true;const right=inOrderPositions(picked).size,prior=wfEntry(w);put('workflow:'+w.id,{practiced:true,best:Math.max(prior?.best||0,right),total:w.steps.length});render();break;}
  case'wf-done':{const w=wfCurrent();if(!w)break;const prior=wfEntry(w);put('workflow:'+w.id,{practiced:!prior?.practiced,best:prior?.best||0,total:w.steps.length});render();break;}
  case'wf-next':{const all=wfList();if(!all.length)break;S.workflow=all[(all.indexOf(wfCurrent())+1)%all.length].id;switchTab('workflow');break;}
  case'link-save':{const url=normalizeLinkUrl(v);if(!url)break;if(findLink(url)){toast('這個位置已在「我的連結」。');break;}if(saveLink({url,title:'',note:'',topicId:linkTopicOf(url)})){if(b){b.textContent='★ 已收藏';b.setAttribute?.('aria-pressed','true');}toast('已收藏：'+linkDefaultTitle(url)+'。可到「我的連結」加上備註。');}break;}
  case'link-save-current':{const url=currentLocationHash();if(findLink(url)){toast('這個位置已在「我的連結」。');break;}if(saveLink({url,title:'',note:'',topicId:linkTopicOf(url)})){toast('已收藏：'+linkDefaultTitle(url)+'。');if(S.tab==='links')render();}break;}
  case'link-add':{const d=S.linkDraft,url=normalizeLinkUrl(d.url);if(!url){toast('請輸入 http(s):// 網址，或 App 內位置（例如 #notes-02-section-2）。');break;}const existing=findLink(url);if(existing&&existing.id!==S.linkEdit){toast('這個網址已收藏為「'+existing.title+'」。');break;}const id=saveLink({...d,url},S.linkEdit);if(id){toast(S.linkEdit?'已更新連結。':'已儲存連結。');S.linkEdit=null;S.linkDraft={title:'',url:'',note:'',topicId:''};render();}break;}
  case'link-edit':{const item=linkItems().find(x=>x.id===v);if(item){S.linkEdit=v;S.linkDraft={title:item.title,url:item.url,note:item.note||'',topicId:item.topicId||''};render();$('#link-url')?.focus?.();}break;}
  case'link-cancel':S.linkEdit=null;S.linkDraft={title:'',url:'',note:'',topicId:''};render();break;
  case'link-delete':{const item=linkItems().find(x=>x.id===v);if(item&&window.confirm('刪除「'+item.title+'」？')){deleteLink(v);if(S.linkEdit===v){S.linkEdit=null;S.linkDraft={title:'',url:'',note:'',topicId:''};}render();toast('已刪除連結。');}break;}
  case'use-detailed':{const i=D.interview.find(x=>x.id===S.interview),d=i&&detailedAnswer(i);if(d)appendToInterview(i.id,d.answer,'詳細參考答案（請改寫成自己的版本）');break;}
  case'link-open':{const item=linkItems().find(x=>x.id===v);if(item&&item.url.startsWith('#')&&!openRoute(item.url,true))toast('這個 App 內位置已不存在，請編輯或刪除。');break;}
  }
}
window.OphWrittenBridge={get S(){return S;},get D(){return D;},get entries(){return entries;},get meta(){return meta;},put,putMeta,save:changed,render,switchTab,openRoute,toast,setQuizWritten(){return window.OphQuizBank?.setWritten?.();}};
// Replaces the coverage-only hash listeners; coverage anchors are still restored through coverageRestoreHash.
// Restore the current address once the inline course and local workspace are
// ready. Deferred tools and images may still be loading when the user answers.
let practiceStarted=false;
function startPractice(){
  if(practiceStarted)return;
  practiceStarted=true;
  if(window.location?.hash==='#tutor')window.history?.replaceState?.(null,'','#tab-tutor');
  // An early #tab-study can have a catalog built from the legacy extra pack.
  // The scheduler refreshes an existing catalog only and leaves other views alone.
  if(SPEC.id==='oph'&&!window.OphAdvancedCatalog){
    document.querySelector('script[src="scripts/advanced-practice.js"]')?.addEventListener?.('load',()=>{
      window.OphStudy?.refreshCatalog?.();
    },{once:true});
  }
  if(!window.OphWritten){
    // The footer starts these scripts after the course. A cached script can
    // already be available when the parser finishes.
    const writtenReady=()=>{
      if(S.tab==='quiz'&&window.OphQuizBank?.getMode()==='written'){
        const route=parseRoute(window.location.hash);
        if(route?.kind==='written'){openRoute(route.hash,false);return;}
      }
      // The user may already be reading a chapter, PBL case or workflow.
      // Let the module fill the slots that are still visible.
      window.OphWritten?.hydrateSlots?.();
    };
    const bindWritten=()=>window.OphWritten?writtenReady():
      document.querySelector('script[src$="/written-qa.js"]')?.addEventListener?.('load',writtenReady,{once:true});
    if(document.readyState==='loading')document.addEventListener('readystatechange',bindWritten,{once:true});
    else bindWritten();
  }
  appRestoreHash();
}
window.addEventListener('hashchange',appRestoreHash);
window.queueMicrotask?.(startPractice);
window.addEventListener('load',startPractice,{once:true});
/* practice-ui:end */
/* learning-project:start */
(function(g){
 'use strict';
 const DAY=86400000,POOL=['shared','book','extra'],ID=/^[A-Za-z0-9][A-Za-z0-9_-]{0,119}$/;
 const iso=s=>typeof s==='string'&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s;
 function dateValid(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;}
 function day(n){return new Date(n+8*3600000).toISOString().slice(0,10);}
 function config(v){return {targetDate:dateValid(v?.targetDate)?v.targetDate:'',dailyMinutes:Number.isInteger(v?.dailyMinutes)&&v.dailyMinutes>=15&&v.dailyMinutes<=120?v.dailyMinutes:30};}
 function eligible(q){return !!q&&ID.test(q.id)&&typeof q.stem==='string'&&Array.isArray(q.options)&&q.options.length>=2&&q.options.length<=6&&q.options.every(o=>typeof o==='string'&&o.trim())&&Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<q.options.length&&typeof q.explanation==='string'&&!!q.explanation.trim()&&!/(如圖|下圖|附圖|圖中|照片|缺圖|無圖|圖像缺|影像缺|無法判讀|無法辨識|待確認|未確認|unresolved|missing.image)/i.test(q.stem+' '+q.explanation);}
 function hash(s){let n=2166136261;for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
 function select(questions,seed,count=10){return questions.filter(eligible).map(q=>({q,n:hash(seed+'|'+q.id)})).sort((a,b)=>a.n-b.n||a.q.id.localeCompare(b.q.id)).slice(0,count).map(x=>x.q.id);}
 function rewardKey(kind,date,pool,id){return 'project:reward:'+date+':'+kind+(kind==='question'?':'+pool+':'+id:'');}
 function rewards(entries){return Object.entries(entries).filter(([k,v])=>k.startsWith('project:reward:')&&validateEntry(k,v)).map(([k,v])=>({key:k,...v}));}
 function totals(entries,today){const raw=rewards(entries).sort((a,b)=>a.at.localeCompare(b.at)||a.key.localeCompare(b.key)),counts={};const list=raw.filter(v=>{const k=v.day+':'+v.kind;counts[k]=(counts[k]||0)+1;return counts[k]<=(v.kind==='question'?20:1);}),dates=new Set(list.map(x=>x.day));let streak=0,cursor=today;if(!dates.has(cursor))cursor=day(Date.parse(cursor+'T00:00:00Z')-DAY);while(dates.has(cursor)){streak++;cursor=day(Date.parse(cursor+'T00:00:00Z')-DAY);}const xp=list.reduce((n,v)=>n+v.xp,0);return {xp,level:1+Math.floor(xp/100),next:100-xp%100,streak,today:list.filter(v=>v.day===today),badges:[{id:'start',title:'開始行動',earned:list.length>0},{id:'review',title:'回頭修補',earned:list.some(v=>v.wasDue)},{id:'written',title:'完成筆試小關',earned:list.some(v=>v.kind==='written')},{id:'oral',title:'口述與反思',earned:list.some(v=>v.kind==='oral')},{id:'steady',title:'三日有練',earned:dates.size>=3}]};}
 function award(entries,kind,at,detail={}){if(!iso(at)||!['question','written','oral'].includes(kind))return null;const date=day(Date.parse(at)),key=rewardKey(kind,date,detail.pool,detail.id);if(entries[key])return null;const today=rewards(entries).filter(v=>v.day===date);if(kind==='question'&&(!POOL.includes(detail.pool)||!ID.test(detail.id)||today.filter(v=>v.kind==='question').length>=20))return null;return {key,value:{version:1,kind,day:date,xp:kind==='question'?10:kind==='oral'?20:0,at,...(kind==='question'?{pool:detail.pool,id:detail.id,wasDue:!!detail.wasDue,correct:!!detail.correct}:{})}};}
 function createExam(questions,date,at){const ids=select(questions,'oph-project-v1|'+date,10);if(ids.length!==10)throw Error('可用題目不足，請先使用原筆試練習。');return {version:1,id:'written-'+date,day:date,startedAt:at,deadline:new Date(Date.parse(at)+600000).toISOString(),ids,items:ids.map(id=>{const q=questions.find(q=>q.id===id);return {id:q.id,stem:q.stem,options:[...q.options],correctIndex:q.correctIndex,explanation:q.explanation};}),answers:{},status:'active',at};}
 function choose(session,id,choice,at,questions){if(session.status!=='active'||Date.parse(at)>=Date.parse(session.deadline)||!session.ids.includes(id))return session;const q=questions.find(q=>q.id===id);if(!q||!Number.isInteger(choice)||choice<0||choice>=q.options.length)return session;return {...session,answers:{...session.answers,[id]:choice},at};}
 function finish(session,questions,at){if(session.status==='finished')return session;const correct=session.ids.filter(id=>{const q=questions.find(q=>q.id===id);return q&&session.answers[id]===q.correctIndex;}).length;return {...session,status:'finished',finishedAt:at,correct,at};}
 function examValid(v){return v?.version===1&&dateValid(v.day)&&v.id==='written-'+v.day&&iso(v.startedAt)&&day(Date.parse(v.startedAt))===v.day&&iso(v.deadline)&&Date.parse(v.deadline)-Date.parse(v.startedAt)===600000&&Array.isArray(v.ids)&&v.ids.length===10&&new Set(v.ids).size===10&&v.ids.every(id=>ID.test(id))&&Array.isArray(v.items)&&v.items.length===10&&v.items.every((q,i)=>eligible(q)&&q.id===v.ids[i]&&q.stem.length<=5000&&q.explanation.length<=12000&&q.options.every(x=>x.length<=3000))&&v.answers&&typeof v.answers==='object'&&!Array.isArray(v.answers)&&Object.entries(v.answers).every(([id,c])=>v.ids.includes(id)&&Number.isInteger(c)&&c>=0&&c<6)&&['active','finished'].includes(v.status)&&iso(v.at)&&Date.parse(v.at)>=Date.parse(v.startedAt)&&(v.status==='active'||iso(v.finishedAt)&&Number.isInteger(v.correct)&&v.correct>=0&&v.correct<=10);}
 function validateEntry(key,v){
  if(!key.startsWith('project:'))return undefined;
  if(!v||typeof v!=='object'||Array.isArray(v)||v.version!==1||!iso(v.at))return null;
  let m=key.match(/^project:reward:(\d{4}-\d{2}-\d{2}):(question|written|oral)(?::(shared|book|extra):([A-Za-z0-9][A-Za-z0-9_-]{0,119}))?$/);
  if(m){if(!dateValid(m[1])||v.day!==m[1]||day(Date.parse(v.at))!==m[1]||v.kind!==m[2]||v.xp!==(m[2]==='question'?10:m[2]==='oral'?20:0))return null;if(m[2]==='question'&&(!m[3]||v.pool!==m[3]||v.id!==m[4]||typeof v.correct!=='boolean'||typeof v.wasDue!=='boolean'))return null;if(m[2]!=='question'&&m[3])return null;return {version:1,kind:v.kind,day:v.day,xp:v.xp,at:v.at,...(v.kind==='question'?{pool:v.pool,id:v.id,correct:v.correct,wasDue:v.wasDue}:{})};}
  m=key.match(/^project:exam:(\d{4}-\d{2}-\d{2})$/);if(m)return examValid(v)&&v.day===m[1]?{...v,ids:[...v.ids],items:v.items.map(q=>({id:q.id,stem:q.stem,options:[...q.options],correctIndex:q.correctIndex,explanation:q.explanation})),answers:{...v.answers}}:null;
  m=key.match(/^project:mission:(\d{4}-\d{2}-\d{2})$/);if(m)return dateValid(m[1])&&v.day===m[1]&&Array.isArray(v.items)&&v.items.length<=10&&v.items.every(q=>POOL.includes(q.pool)&&ID.test(q.id)&&typeof q.reason==='string'&&q.reason.length<=30)?{version:1,day:v.day,items:v.items.map(q=>({pool:q.pool,id:q.id,reason:q.reason})),at:v.at}:null;
  m=key.match(/^project:oral:(\d{4}-\d{2}-\d{2}):([A-Za-z0-9][A-Za-z0-9_-]{0,119})$/);
  if(m){if(!dateValid(m[1])||v.day!==m[1]||v.interviewId!==m[2]||!Number.isFinite(v.elapsed)||v.elapsed<0||v.elapsed>7200||typeof v.timerDone!=='boolean'||typeof v.reflection!=='string'||v.reflection.length>2000||typeof v.reviewed!=='boolean'||typeof v.draftTouched!=='boolean'||v.runningAt!==null&&!iso(v.runningAt)||v.deadline!==null&&!iso(v.deadline)||v.completedAt!==null&&!iso(v.completedAt))return null;return {version:1,day:v.day,interviewId:v.interviewId,elapsed:v.elapsed,timerDone:v.timerDone,reflection:v.reflection,reviewed:v.reviewed,draftTouched:v.draftTouched,runningAt:v.runningAt,deadline:v.deadline,completedAt:v.completedAt,at:v.at};}
  // Future project namespaces stay isolated from legacy records. Add explicit validators before use.
  return null;
 }
 const CHECKS=['announcement','deadline','documents','portfolio','research','logistics'];
 function validateMeta(key,v){if(!key.startsWith('project:'))return undefined;if(!v||!iso(v.at))return null;if(key==='project:config'){const c=config(v);return c.targetDate===v.targetDate&&c.dailyMinutes===v.dailyMinutes?{...c,at:v.at}:null;}if(key.startsWith('project:check:')&&CHECKS.includes(key.slice(14))&&typeof v.done==='boolean'&&typeof v.note==='string'&&v.note.length<=2000)return {done:v.done,note:v.note,at:v.at};return null;}
 function queue(records,now,minutes){const due=records.filter(q=>q.record?.plan&&Date.parse(q.record.plan.dueAt)<=now),weak=records.filter(q=>q.record&&(q.record.attempt.correct===false||['again','hard'].includes(q.record.plan?.rating))),fresh=records.filter(q=>!q.record).sort((a,b)=>Number(b.difficulty==='advanced')-Number(a.difficulty==='advanced')),quota=minutes<=15?3:minutes<=30?5:minutes<=45?8:10;const chosen=[],seen=new Set();for(const q of [...due.filter(q=>q.record.attempt.correct===false),...due,...fresh,...weak]){const k=q.pool+':'+q.id;if(!seen.has(k)){seen.add(k);chosen.push({...q,reason:due.includes(q)?'到期複習':weak.includes(q)?'弱點再練':'新題探索'});}if(chosen.length===quota)break;}return {chosen,due:due.length,weak:weak.length,fresh:fresh.length,quota};}
 const api={day,dateValid,config,eligible,select,rewardKey,rewards,totals,award,createExam,choose,finish,examValid,validateEntry,validateMeta,queue,CHECKS};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;g.OphProjectCore=api;
})(typeof window!=='undefined'?window:globalThis);
/* learning-project-bridge:start */
function projectEntry(key,v){const advanced=window.OphAdvancedCore?.validateEntry(key,v);if(advanced!==undefined)return advanced;return window.OphProjectCore.validateEntry(key,v);}
function projectMeta(key,v){return window.OphProjectCore.validateMeta(key,v);}
function projectMerge(key,old,value){if(!old)return value;const earlier=(a,b,field)=>Date.parse(a[field])!==Date.parse(b[field])?(Date.parse(a[field])<Date.parse(b[field])?a:b):(canonical(a)<=canonical(b)?a:b);if(key.startsWith('project:reward:'))return earlier(old,value,'at');if(key.startsWith('project:exam:')||key.startsWith('project:challenge:')){if(old.status==='finished'&&value.status==='finished')return earlier(old,value,'finishedAt');if(old.status==='finished')return old;if(value.status==='finished')return value;}return Date.parse(value.at)>=Date.parse(old.at)?value:old;}
function projectPage(){return heading('LEARNING PROJECT','我的甄試訓練日誌','把複習、筆試與口述接成一段可持續的準備。')+'<section id="project-root" aria-label="甄試學習專案"><p role="status">正在整理今日訓練…</p></section>';}
function projectAward(kind,detail){const x=window.OphProjectCore.award(entries,kind,now(),detail);if(x){entries[x.key]=x.value;changed();}return !!x;}
function projectAnswer(pool,id,correct,wasDue,first){if(first||wasDue)projectAward('question',{pool,id,correct,wasDue});window.OphProject?.refresh();}
function projectOralKey(){return 'project:oral:'+window.OphProjectCore.day(Date.now())+':'+S.interview;}
function projectOral(){return entries[projectOralKey()]||{version:1,day:window.OphProjectCore.day(Date.now()),interviewId:S.interview,elapsed:0,timerDone:false,reflection:'',reviewed:false,draftTouched:false,runningAt:null,deadline:null,completedAt:null,at:now()};}
function projectOralWrite(patch){const v={...projectOral(),...patch,at:now()},k=projectOralKey();if(!projectEntry(k,v))throw Error('口述練習紀錄無效');entries[k]=v;changed();return v;}
function projectTimer(action){if(!currentInterview())return;const v=projectOral();if(v.completedAt)return;const elapsed=v.elapsed+(v.runningAt?Math.max(0,Math.min(7200,(Date.now()-Date.parse(v.runningAt))/1000)):0);if(action==='start')projectOralWrite({runningAt:now(),deadline:new Date(S.deadline).toISOString(),...(!v.elapsed&&!v.timerDone?{draftTouched:false,reviewed:false,reflection:''}:{})});else if(action==='finish')projectOralWrite({elapsed:Math.min(7200,elapsed),runningAt:null,deadline:null,timerDone:true});else if(action==='reset')projectOralWrite({elapsed:0,runningAt:null,deadline:null,timerDone:false,draftTouched:false,reviewed:false,reflection:''});else projectOralWrite({elapsed:Math.min(7200,elapsed),runningAt:null,deadline:null});}
function projectOralPanel(){if(SPEC.id!=='oph'||!currentInterview())return '';const v=projectOral();return '<section class="card card-pad project-oral" aria-label="專案口述紀錄"><h3>口述後，留下下一輪的改進</h3><p class="small">沿用上方計時、你的草稿與五項自評。完成一輪倒數後再記錄反思；自評與口述皆由你自行回報，並非客觀能力檢定。</p><label class="field-label" for="project-reflection">下次要改進的一件事</label><textarea id="project-reflection" class="select" rows="3" maxlength="2000">'+esc(v.reflection)+'</textarea><label class="check-label"><input type="checkbox" id="project-oral-reviewed" '+(v.reviewed?'checked':'')+'>我已逐項核對上方五項自評（可全部未達成）</label><p class="small" id="project-oral-status">'+(v.timerDone?'✓ 已完成本輪倒數':'先完成一次上方倒數')+' · '+(v.completedAt?'✓ 本輪已記錄':'本輪請編輯至少20字草稿，反思至少10字後可記錄')+'</p>'+btn(v.completedAt?'已記錄本輪':'記錄口述與反思','project-oral-complete','','small primary')+btn('回到訓練日誌','tab','project','small subtle')+'</section>';}
window.OphProjectBridge={
 difficultyNote(item){
  const q=D.questions.find(q=>q.id===item.id);
  if(!q||q.stem!==item.stem||q.correctIndex!==item.correctIndex||JSON.stringify(q.options)!==JSON.stringify(item.options))return '';
  return coreDifficultyNote(q);
 },
 snapshot(){return {entries,meta,questions:D.questions,interviews:D.interview.map(i=>({id:i.id,title:i.title,question:i.question,durationSeconds:i.durationSeconds})),topics:D.topics.map(t=>({id:t.id,title:t.title})),oral:projectOral()};},
 save(key,value){const v=projectEntry(key,value);if(!v)throw Error('專案紀錄無效');entries[key]=projectMerge(key,entries[key],v);changed();return entries[key];},
 config(value){const v=projectMeta('project:config',{...value,at:now()});if(!v)throw Error('請確認目標日期與每日分鐘（15–120）。');meta['project:config']=v;changed();},
 checklist(id,patch){const k='project:check:'+id,v=projectMeta(k,{done:false,note:'',...meta[k],...patch,at:now()});if(!v)throw Error('清單項目無效');meta[k]=v;changed();},
 award:projectAward,answer:projectAnswer,oralWrite:projectOralWrite,
 open(pool,id){window.OphStudyBridge.open(pool,id);},
 route(hash){return openRoute(hash);},
 tab:switchTab,
 oral(id){chooseInterview(id);},
 finishOral(){const v=projectOral(),iv=ivEntry();if(v.completedAt)return false;if(!v.timerDone||!v.draftTouched||iv.draft.trim().length<20||v.reflection.trim().length<10||!v.reviewed){toast('請完成倒數、20字草稿、逐項自評確認與10字反思。');return false;}projectOralWrite({completedAt:now()});updateIv({practiced:true});projectAward('oral');render();toast('已記錄口述與反思；這是自行回報的練習。');return true;},
 writtenAttempt(id,choice,snapshot){const q=D.questions.find(q=>q.id===id);if(!q||q.correctIndex!==snapshot.correctIndex||JSON.stringify(q.options)!==JSON.stringify(snapshot.options))return;if(!window.OphStudy?.sessionCommit('shared',id,choice===q.correctIndex))return;put('q:'+id,{choice,correct:choice===q.correctIndex});},
 notify:toast
};
/* learning-project-bridge:end */
/* learning-project:end */
/* advanced-training:start */
(function(g){
 'use strict';
 const PACK='advanced-20261022',PATH='content/textbook-depth/advanced-practice.json',ID=/^extra-20261022-q\d{3}$/,DAY=/^\d{4}-\d{2}-\d{2}$/;
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),iso=x=>typeof x==='string'&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
 const day=n=>new Date(n+28800000).toISOString().slice(0,10),date=x=>typeof x==='string'&&DAY.test(x)&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
 const text=(x,max=12000)=>typeof x==='string'&&!!x.trim()&&x.length<=max;
 const hash=s=>{let n=2166136261;for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;};
 function eligible(q){return obj(q)&&ID.test(q.id)&&q.questionScope==='original-practice'&&q.difficulty==='advanced'&&q.status==='source-checked'&&q.readiness==='ready'&&q.requiresImage===false&&q.imageStatus==='not-applicable'&&text(q.domain,60)&&/^[a-z][a-z0-9-]*$/.test(q.domain)&&text(q.stem,6000)&&text(q.explanation)&&Array.isArray(q.options)&&q.options.length===4&&q.options.every(o=>obj(o)&&text(o.text,3000)&&text(o.rationale,5000)&&text(o.whenTrue,5000))&&new Set(q.options.map(o=>o.text)).size===4&&Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<4&&Array.isArray(q.reasoningSteps)&&q.reasoningSteps.length>=2&&q.reasoningSteps.length<=8&&q.reasoningSteps.every(x=>text(x,4000))&&Array.isArray(q.sourceRefs)&&q.sourceRefs.length>0;}
 function packValid(p){return obj(p)&&p.schemaVersion===1&&p.packId===PACK&&p.origin==='original-extra-practice'&&p.officialCoverageCredit===false&&Array.isArray(p.questions)&&p.questions.length<=200&&new Set(p.questions.map(q=>q.id)).size===p.questions.length&&p.questions.every(q=>obj(q)&&ID.test(q.id));}
 function tier(q,entries,now){const r=entries['study:srs:extra:'+q.id];if(r?.plan&&Number.isFinite(Date.parse(r.plan.dueAt))&&Date.parse(r.plan.dueAt)<=now)return 0;if(!r)return 1;return r.attempt?.correct===false||['again','hard'].includes(r.plan?.rating)?2:3;}
 function select(questions,entries,now,seed,count=12){
  const ready=questions.filter(eligible),groups=new Map();for(const q of ready){if(!groups.has(q.domain))groups.set(q.domain,[]);groups.get(q.domain).push(q);}
  const domains=[...groups.keys()].sort((a,b)=>hash(seed+'|domain|'+a)-hash(seed+'|domain|'+b)||a.localeCompare(b));
  for(const domain of domains)groups.get(domain).sort((a,b)=>tier(a,entries,now)-tier(b,entries,now)||hash(seed+'|item|'+a.id)-hash(seed+'|item|'+b.id)||a.id.localeCompare(b.id));
  const wanted=Math.min(Math.max(0,count),ready.length),chosen=[],active=domains.slice(0,wanted),positions=new Map(active.map(d=>[d,0]));
  while(chosen.length<wanted){let added=false;for(const d of active){const i=positions.get(d),q=groups.get(d)[i];if(q){chosen.push(q);positions.set(d,i+1);added=true;if(chosen.length===wanted)break;}}if(!added)break;}
  // When domains exceed the requested count, the seeded first-domain pass is the complete paper.
  return chosen;
 }
 function snapshot(q,seed){if(!eligible(q))throw Error('進階題尚未通過審核');const order=[0,1,2,3].sort((a,b)=>hash(seed+'|option|'+q.id+'|'+a)-hash(seed+'|option|'+q.id+'|'+b)||a-b);return {pool:'extra',id:q.id,domain:q.domain,difficulty:'advanced',stem:q.stem,options:order.map(i=>q.options[i].text),sourceOrder:order,sourceOptions:q.options.map(o=>o.text),sourceCorrectIndex:q.correctIndex,sourceClosestDistractorIndex:q.closestDistractorIndex??null,sourceCounterfactualIndex:q.counterfactualIndex??null,decisiveDiscriminator:q.decisiveDiscriminator||'',counterfactual:q.counterfactual||'',correctIndex:order.indexOf(q.correctIndex),rationales:order.map(i=>q.options[i].rationale),whenTrue:order.map(i=>q.options[i].whenTrue),explanation:q.explanation,reasoningSteps:[...q.reasoningSteps],sourceRefs:q.sourceRefs.map(x=>({...x})),externalRefs:(q.externalRefs||[]).map(x=>({...x})),bookId:q.bookId,unitIds:[...(q.unitIds||[])]};}
 function create(questions,entries,dateValue,at){if(!date(dateValue)||!iso(at)||day(Date.parse(at))!==dateValue)throw Error('進階訓練日期無效');const seed=PACK+'|'+dateValue,chosen=select(questions,entries,Date.parse(at),seed,12);if(!chosen.length)throw Error('目前沒有已審核的進階題；不以基礎題替代。');return {version:2,variant:'advanced',id:'advanced-'+dateValue,day:dateValue,requestedCount:12,startedAt:at,deadline:new Date(Date.parse(at)+1080000).toISOString(),ids:chosen.map(q=>q.id),items:chosen.map(q=>snapshot(q,seed)),answers:{},status:'active',at};}
 function choose(v,id,choice,at){if(v.status!=='active'||!iso(at)||Date.parse(at)>=Date.parse(v.deadline)||!v.ids.includes(id)||!Number.isInteger(choice)||choice<0||choice>3)return v;return {...v,answers:{...v.answers,[id]:choice},at};}
 function finish(v,at){if(v.status==='finished')return v;const correct=v.items.filter(q=>v.answers[q.id]===q.correctIndex).length;return {...v,status:'finished',finishedAt:at,correct,at};}
 function itemValid(q){return obj(q)&&q.pool==='extra'&&ID.test(q.id)&&text(q.domain,60)&&q.difficulty==='advanced'&&text(q.stem,6000)&&Array.isArray(q.options)&&q.options.length===4&&q.options.every(x=>text(x,3000))&&Array.isArray(q.sourceOptions)&&q.sourceOptions.length===4&&q.sourceOptions.every(x=>text(x,3000))&&Array.isArray(q.sourceOrder)&&q.sourceOrder.length===4&&new Set(q.sourceOrder).size===4&&q.sourceOrder.every(i=>Number.isInteger(i)&&i>=0&&i<4)&&Number.isInteger(q.sourceCorrectIndex)&&q.sourceCorrectIndex>=0&&q.sourceCorrectIndex<4&&q.correctIndex===q.sourceOrder.indexOf(q.sourceCorrectIndex)&&q.options.every((x,i)=>x===q.sourceOptions[q.sourceOrder[i]])&&(q.sourceClosestDistractorIndex==null||Number.isInteger(q.sourceClosestDistractorIndex)&&q.sourceClosestDistractorIndex>=0&&q.sourceClosestDistractorIndex<4)&&(q.sourceCounterfactualIndex==null||Number.isInteger(q.sourceCounterfactualIndex)&&q.sourceCounterfactualIndex>=0&&q.sourceCounterfactualIndex<4)&&(q.decisiveDiscriminator===undefined||typeof q.decisiveDiscriminator==='string'&&q.decisiveDiscriminator.length<=12000)&&(q.counterfactual===undefined||typeof q.counterfactual==='string'&&q.counterfactual.length<=12000)&&Array.isArray(q.rationales)&&q.rationales.length===4&&q.rationales.every(x=>text(x,5000))&&Array.isArray(q.whenTrue)&&q.whenTrue.length===4&&q.whenTrue.every(x=>text(x,5000))&&text(q.explanation)&&Array.isArray(q.reasoningSteps)&&q.reasoningSteps.length>=2&&q.reasoningSteps.every(x=>text(x,4000))&&Array.isArray(q.sourceRefs)&&q.sourceRefs.length>0;}
 function sessionValid(v){return obj(v)&&v.version===2&&v.variant==='advanced'&&date(v.day)&&v.id==='advanced-'+v.day&&v.requestedCount===12&&iso(v.startedAt)&&day(Date.parse(v.startedAt))===v.day&&iso(v.deadline)&&Date.parse(v.deadline)-Date.parse(v.startedAt)===1080000&&Array.isArray(v.ids)&&v.ids.length>=1&&v.ids.length<=12&&new Set(v.ids).size===v.ids.length&&Array.isArray(v.items)&&v.items.length===v.ids.length&&v.items.every((q,i)=>itemValid(q)&&q.id===v.ids[i])&&obj(v.answers)&&Object.entries(v.answers).every(([id,c])=>v.ids.includes(id)&&Number.isInteger(c)&&c>=0&&c<4)&&['active','finished'].includes(v.status)&&iso(v.at)&&Date.parse(v.at)>=Date.parse(v.startedAt)&&(v.status==='active'||iso(v.finishedAt)&&Number.isInteger(v.correct)&&v.correct===v.items.filter(q=>v.answers[q.id]===q.correctIndex).length);}
 function validateEntry(k,v){if(!k.startsWith('project:challenge:'))return undefined;const m=k.match(/^project:challenge:(\d{4}-\d{2}-\d{2}):advanced$/);return m&&sessionValid(v)&&v.day===m[1]?JSON.parse(JSON.stringify(v)):null;}
 function domains(v){const out=new Map();for(const q of v.items){if(!out.has(q.domain))out.set(q.domain,{domain:q.domain,total:0,answered:0,correct:0,unanswered:0});const d=out.get(q.domain);d.total++;if(own(v.answers,q.id)){d.answered++;if(v.answers[q.id]===q.correctIndex)d.correct++;}else d.unanswered++;}return [...out.values()];}
 const api={PACK,PATH,day,eligible,packValid,tier,select,snapshot,create,choose,finish,itemValid,sessionValid,validateEntry,domains};if(typeof module!=='undefined'&&module.exports)module.exports=api;g.OphAdvancedCore=api;
})(typeof window!=='undefined'?window:globalThis);
/* advanced-training-bridge:start */
function advancedPage(){return heading('HARD / CLINICAL REASONING','Hard｜臨床推理','整合線索、辨別最接近的選項，再決定下一步。')+'<section id="advanced-root" aria-label="進階臨床推理訓練"><p role="status">正在載入已審核的進階題…</p></section>';}
function advancedHomeLink(){if(SPEC.id!=='oph')return '';return '<section class="tb-extra-entry"><h2>Hard｜臨床推理</h2><p>以多步整合與接近正解的干擾選項深練；可選不計時，或12題／18分鐘混合訓練。這是作者設定，尚未以實際甄試校準。</p>'+btn('進入Hard臨床推理','tab','advanced','primary')+'</section>';}
window.OphAdvancedBridge={
 state(){return {entries,meta};},
 read(key){return entries[key]||null;},
 save(key,value){return window.OphProjectBridge.save(key,value);},
 open(id){window.OphStudyBridge.open('extra',id);},
 show(){switchTab('advanced');},
 standard(){switchTab('project');window.OphProject?.action('project-written','');},
 apply(item,displayChoice){const pending=window.OphTextbookBridge.read('extra-question',item.id);if(pending&&Number.isInteger(pending.choice)&&!pending.revealed)return false;const q=window.OphAdvancedCatalog?.get(item.id),choice=item.sourceOrder[displayChoice];if(!q||!window.OphAdvancedCore.eligible(q)||q.correctIndex!==item.sourceCorrectIndex||JSON.stringify(q.options.map(o=>o.text))!==JSON.stringify(item.sourceOptions))return false;if(!window.OphStudy?.sessionCommit('extra',q.id,choice===q.correctIndex))return false;window.OphTextbookBridge.write('extra-question',q.id,{choice,revealed:true,edition:window.OphAdvancedCore.PACK});return true;},
 completed(){projectAward('written');},
 notify:toast
};
/* advanced-training-bridge:end */
/* advanced-training:end */
/* progress-sync:start */
// Automatic saving. Every change is kept in this browser, and when the learner connects their own
// private GitHub repo, progress.json in that repo is merged and updated automatically.
// Injected by scripts/apply-enrichment.py; the export/import file format is unchanged (v3).
// Keys, sync file and formats come from the specialty registry (SPEC); oph keeps the original literals.
const STORE={state:SPEC.stateKey,study:SPEC.storePrefix+'study-time-v1',cloud:SPEC.storePrefix+'cloud',token:SPEC.storePrefix+'cloud-token',settings:SPEC.storePrefix+'settings'};
const SYNC_FILE=SPEC.syncFile,SYNC_DELAY=30000,PROGRESS_FORMATS=[...SPEC.formats];
const syncState={storage:false,restored:false,lastLocal:null,localError:false,busy:false,again:false,pending:false,verified:false,lastSync:null,error:'',authError:false,remoteUpdate:false};
let localTimer=null,cloudTimer=null,progressRevision=0;
S.syncDraft={owner:'',repo:SPEC.defaultRepo,token:'',remember:true};
{const c=(()=>{try{return JSON.parse(window.localStorage?.getItem(STORE.cloud)||'null');}catch{return null;}})();if(c?.owner)S.syncDraft.owner=c.owner;if(c?.repo)S.syncDraft.repo=c.repo;}

function storage(kind){try{const s=kind==='session'?window.sessionStorage:window.localStorage;if(!s)return null;s.setItem(SPEC.storePrefix+'probe','1');s.removeItem(SPEC.storePrefix+'probe');return s;}catch{return null;}}
function readJSON(s,key){try{const v=s?.getItem(key);return v?JSON.parse(v):null;}catch{return null;}}
function writeJSON(s,key,value){try{s.setItem(key,JSON.stringify(value));return true;}catch{return false;}}
function removeKey(key){for(const s of [storage(),storage('session')])try{s?.removeItem(key);}catch{}}
// An explicit clear invalidates older tabs even before the browser delivers
// storage events. Keep an old tab's unsaved work available for manual export.
function rawSettings(){
  try{return readJSON(window.localStorage,STORE.settings)||{};}catch{return {};}
}
let deviceGeneration=rawSettings().clearGeneration||0;
function deviceDetached(settings=rawSettings()){
  return SPEC.id==='oph'&&(syncState.detached||(settings.clearGeneration||0)!==deviceGeneration);
}
function deviceSettings(){
  const settings=rawSettings();
  return deviceDetached(settings)?{autosave:false,autoSync:false}:{autosave:true,autoSync:true,...settings};
}
function setDeviceSetting(key,value){
  const s=storage();
  if(s&&!deviceDetached())writeJSON(s,STORE.settings,{...deviceSettings(),[key]:value});
}
function detachDevice(){
  if(syncState.detached)return;
  syncState.detached=true;
  clearTimeout(localTimer);localTimer=null;
  clearTimeout(workspaceTimer);workspaceTimer=null;
  cancelAutoSync();
  syncState.pending=false;
  studyTimerReset();
  for(const key of Object.keys(entries))if(studyTimeKey(key)||key.startsWith(WEEKLY_BASELINE))delete entries[key];
  if(S.tab==='sync')render();
  syncStatus();
  toast('其他分頁已清除此裝置資料。請匯出要保留的進度，再重新整理。');
}
function progressPayload(){return {format:SPEC.exportFormat,exportedAt:now(),entries,meta:exportMeta()};}
function canonical(value){return JSON.stringify(value,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((o,key)=>(o[key]=v[key],o),{}):v);}
// Compare the validated form of both copies, so stored defaults and older field layouts do not cause needless writes.
function normalizedProgress(p){const out={entries:{},meta:{}};for(const [k,v] of Object.entries(p?.entries||{})){const x=validateEntry(k,v);if(x)out.entries[k]=x;}for(const [k,v] of Object.entries(p?.meta||{})){const x=validateMeta(k,v);if(x)out.meta[k]=x;}return out;}
function sameProgress(a,b){return canonical(normalizedProgress(a))===canonical(normalizedProgress(b));}
// The file importer and local/cloud restore share validation and merging.
// A newer last answer must not destroy an older first attempt on another device.
function mergeAnswerEntries(incoming,replaceEqual=false){
  let count=0,skipped=0;
  for(const [key,v] of Object.entries(incoming)){
    const value=validateEntry(key,v);
    if(!value){skipped++;continue;}
    const old=entries[key];
    let next;
    if(key.startsWith('weekly:'))next=weeklyMerge(key,old,value);
    else{
      weeklyRemember(key,value,incoming);
      if(key.startsWith('project:'))next=projectMerge(key,old,value);
      else if(!old||Date.parse(value.at)>Date.parse(old.at)||(replaceEqual&&Date.parse(value.at)===Date.parse(old.at)))next=value;
    }
    if(next&&next!==old){entries[key]=next;count++;}
  }
  count+=weeklyReconcile();
  return {count,skipped};
}
function absorbProgress(payload){
  if(!payload||!PROGRESS_FORMATS.includes(payload.format)||!payload.entries||typeof payload.entries!=='object'||Array.isArray(payload.entries))throw syncError('保存的進度格式不符。');
  let {count}=mergeAnswerEntries(payload.entries);
  if(payload.meta&&typeof payload.meta==='object'&&!Array.isArray(payload.meta))for(const [key,v] of Object.entries(payload.meta)){const value=validateMeta(key,v);if(value&&(!meta[key]||Date.parse(value.at)>Date.parse(meta[key].at))){meta[key]=value;count++;}}
  return count;
}

/* This device */
// Keep clock checkpoints separate from answers. localStorage does not make a
// read followed by a write atomic: a peer may have just saved a draft or answer.
// Only this timer record is repaired on storage events; it cannot carry drafts.
function studyMergeStored(saved,clockOnly){
  if(!saved||!PROGRESS_FORMATS.includes(saved.format)||!saved.entries||typeof saved.entries!=='object'||Array.isArray(saved.entries))return false;
  if(clockOnly&&saved.generation!==deviceGeneration)return false;
  // Timer checkpoints carry only time records and the original allocations,
  // never answer cards or drafts. Validate the separate metadata as on import.
  const source=clockOnly?{...saved.entries}:saved.entries;
  if(clockOnly&&saved.baselines&&typeof saved.baselines==='object'){
    for(const [key,item] of Object.entries(saved.baselines)){
      if(key.startsWith(WEEKLY_BASELINE))source[key]=item;
    }
  }
  for(const [key,item] of Object.entries(source)){
    // Keep a peer's weekly ledger (including dated retries) during a normal
    // save, never in the clock checkpoint. Leave drafts and answer cards alone.
    const question=!clockOnly&&key.startsWith(WEEKLY_KEY);
    if(!question&&key!=='weekly:plan'&&!studyTimeKey(key)&&!key.startsWith(WEEKLY_BASELINE))continue;
    const value=weeklyEntry(key,item);
    if(!value)continue;
    if(key==='weekly:plan'&&value.manual){
      if(clockOnly)continue;
      // An explicit plan edit made in the same clock tick wins on this tab.
      if(entries[key]?.manual&&entries[key].at===value.at)continue;
    }
    entries[key]=weeklyMerge(key,entries[key],value);
  }
  return true;
}
function saveStudyTime(repair=false){
  const s=storage();
  if(!s||!deviceSettings().autosave)return false;
  const saved=readJSON(s,STORE.study);
  const valid=studyMergeStored(saved,true);
  const times={},baselines={};
  let missing=false;
  for(const [key,value] of Object.entries(entries)){
    if(key==='weekly:plan'&&!value.manual)times[key]=value;
    if(key.startsWith(WEEKLY_BASELINE)){
      baselines[key]=value;
      if(!valid||canonical(value)!==canonical(saved.baselines?.[key]))missing=true;
      continue;
    }
    if(!studyTimeKey(key))continue;
    times[key]=value;
    if(!valid||!saved.entries[key])missing=true;
    else if(key.startsWith(STUDY_MANUAL_KEY)){
      if(canonical(value)!==canonical(saved.entries[key]))missing=true;
    }else if(value.at!==saved.entries[key].at||JSON.stringify(value.spans)!==JSON.stringify(saved.entries[key].spans)||
      JSON.stringify(value.activities)!==JSON.stringify(saved.entries[key].activities))missing=true;
  }
  if(repair&&!missing)return true;
  const payload={format:SPEC.exportFormat,exportedAt:now(),generation:deviceGeneration,entries:times,baselines};
  const ok=deviceSettings().autosave&&writeJSON(s,STORE.study,payload);
  // A successful timer checkpoint cannot mark a pending draft as saved.
  if(ok)syncState.lastLocal=Date.now();
  else syncState.localError=true;
  return ok;
}
function saveLocal(){
  clearTimeout(localTimer);localTimer=null;
  const s=storage();
  if(!deviceSettings().autosave){syncStatus();return false;}
  if(!s){syncState.localError=true;syncStatus();return false;}
  if(SPEC.id==='oph'){
    studyMergeStored(readJSON(s,STORE.state),false);
    studyMergeStored(readJSON(s,STORE.study),true);
  }
  const ok=deviceSettings().autosave&&writeJSON(s,STORE.state,progressPayload());
  syncState.localError=!ok;
  if(ok){syncState.lastLocal=Date.now();dirty=false;$('.topbar').classList.remove('is-dirty');}
  syncStatus();
  return ok;
}
function flushLocal(){if(localTimer)saveLocal();}
function progressChanged(){
  progressRevision++;
  clearTimeout(localTimer);localTimer=setTimeout(saveLocal,400);
  const connected=!!cloudConfig();
  if(connected){syncState.pending=true;if(deviceSettings().autoSync)scheduleSync(SYNC_DELAY);}
  syncStatus(connected);
}
function clearReaderDrafts(){
  if(SPEC.id!=='oph')return;
  try{
    const s=window.localStorage;
    for(const key of Object.keys(s))if(key.startsWith(SPEC.storePrefix+'reader-journal-v1:'))s.removeItem(key);
  }catch{}
}
function clearDevice(){
  if(SPEC.id==='oph'){
    studyTimerReset();
    setDeviceSetting('clearGeneration',Number(deviceGeneration)+1);
    clearReaderDrafts();
    deviceGeneration=rawSettings().clearGeneration||0;
    if(deviceSettings().studyPaused)setDeviceSetting('studyPaused',false);
  }
  const inkKey=SPEC.storePrefix+'written-ink-v1';
  removeKey(STORE.study);removeKey(STORE.state);removeKey(STORE.token);removeKey(STORE.cloud);removeKey(WORKSPACE_KEY);removeKey(CRAM_KEY);removeKey(inkKey);
  try{window.localStorage?.removeItem?.(inkKey);}catch{}
  window.OphWritten?.clearLocalCache?.();
  clearTimeout(workspaceTimer);workspaceTimer=null;
  clearTimeout(localTimer);clearTimeout(cloudTimer);localTimer=cloudTimer=null;
  weeklyPrior.clear();
  entries=Object.create(null);meta=Object.create(null);dirty=false;
  Object.assign(syncState,{restored:false,lastLocal:null,pending:false,verified:false,lastSync:null,error:'',authError:false});
  S.round=Object.create(null);S.selected=null;S.confidence=0;S.ids=D.questions.map(q=>q.id);S.qi=0;S.topic='all';S.mode='all';
  if(typeof resetQuizFilters==='function')resetQuizFilters();
}

/* GitHub private repo */
const OWNER_RE=/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/,REPO_RE=/^[A-Za-z0-9._-]{1,100}$/;
function validRepo(owner,repo){return OWNER_RE.test(owner||'')&&REPO_RE.test(repo||'')&&repo!=='.'&&repo!=='..';}
function cloudConfig(){
  if(deviceDetached())return null;
  // Read-only checks on a local-only device should not write a probe to
  // either store. Never cache a connection across events or sync requests.
  try{
    const c=readJSON(window.localStorage,STORE.cloud);
    if(!c||!validRepo(c.owner,c.repo))return null;
    const local=storage();
    if(!local)return null;
    const token=local.getItem(STORE.token)||storage('session')?.getItem(STORE.token);
    return token?{owner:c.owner,repo:c.repo,token,lastSync:c.lastSync||null}:null;
  }catch{return null;}
}
function syncError(message,extra={}){return Object.assign(new Error(message),extra);}
function gh(cfg,method,path,body,accept){
  return fetch('https://api.github.com/repos/'+encodeURIComponent(cfg.owner)+'/'+encodeURIComponent(cfg.repo)+path,{method,cache:'no-store',headers:{Authorization:'Bearer '+cfg.token,Accept:accept||'application/vnd.github+json',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
}
async function ghError(res,context){
  let detail='';try{detail=String((await res.json()).message||'').slice(0,120);}catch{}
  if(res.status===401)return syncError('GitHub token 無效或已過期。請建立新的 token 後重新連線。',{auth:true});
  if(res.status===403&&res.headers?.get?.('x-ratelimit-remaining')==='0')return syncError('已達 GitHub 每小時的請求上限，稍後會自動重試。',{retry:true});
  if(res.status===403)return syncError('這個 token 不能寫入：請確認 token 的 Repository access 選到這個 repo，且 Contents 設為 Read and write。',{auth:true});
  if(res.status===404&&context==='repo')return syncError('找不到這個 repo，或 token 沒有授權存取它。請檢查帳號、repo 名稱與 token 的 Repository access。',{auth:true});
  if(res.status>=500)return syncError('GitHub 暫時無法回應，稍後會自動重試。',{retry:true});
  return syncError('同步失敗（GitHub '+res.status+(detail?'：'+detail:'')+'）。');
}
function encodeBase64(text){const bytes=new TextEncoder().encode(text);let bin='';for(let i=0;i<bytes.length;i+=0x8000)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));return btoa(bin);}
function decodeBase64(b64){const bin=atob(String(b64).replace(/\s/g,''));const bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return new TextDecoder().decode(bytes);}
async function verifyRepo(cfg){
  const res=await gh(cfg,'GET','');
  if(!res.ok)throw await ghError(res,'repo');
  const info=await res.json();
  if(info.private!==true)throw syncError('這個 repo 是公開的。進度含有你的草稿與筆記，請改用 Private repo。',{auth:true});
  return info;
}
async function pullRemote(cfg){
  const res=await gh(cfg,'GET','/contents/'+SYNC_FILE);
  if(res.status===404)return {sha:null,payload:null};
  if(!res.ok)throw await ghError(res,'file');
  const info=await res.json();
  let text;
  if(info.encoding==='base64'&&info.content)text=decodeBase64(info.content);
  else{const raw=await gh(cfg,'GET','/contents/'+SYNC_FILE,null,'application/vnd.github.raw+json');if(!raw.ok)throw await ghError(raw,'file');text=await raw.text();}
  try{return {sha:info.sha,payload:JSON.parse(text)};}catch{throw syncError('雲端的 '+SYNC_FILE+' 無法讀取，請到 GitHub 檢查這個檔案。');}
}
function deviceName(){const ua=String(globalThis.navigator?.userAgent||'');return /iPhone/.test(ua)?'iPhone':/iPad/.test(ua)?'iPad':/Android/.test(ua)?'Android':/Macintosh/.test(ua)?'Mac':/Windows/.test(ua)?'Windows':'瀏覽器';}
function syncTime(t){return t?new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(t)):'';}
function cancelAutoSync(){
  clearTimeout(cloudTimer);cloudTimer=null;syncState.again=false;
}
function scheduleSync(ms){
  clearTimeout(cloudTimer);
  if(!deviceSettings().autoSync){cloudTimer=null;return;}
  cloudTimer=setTimeout(()=>{
    cloudTimer=null;
    if(deviceSettings().autoSync)syncNow('auto');
  },ms);
}
function afterRemoteMerge(){
  syncState.remoteUpdate=true;
  const active=document.activeElement,typing=active&&/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName||'');
  if(!typing){render();syncState.remoteUpdate=false;}
}
async function syncNow(reason='manual'){
  const cfg=cloudConfig();
  const explicit=reason==='manual'||reason==='connect';
  if(!cfg||(!explicit&&!deviceSettings().autoSync))return false;
  // A learner can disable sync, disconnect, or change accounts during a GET.
  const allowed=()=>{
    const current=cloudConfig();
    return current&&current.owner===cfg.owner&&current.repo===cfg.repo&&current.token===cfg.token&&
      (explicit||deviceSettings().autoSync);
  };
  if(syncState.busy){syncState.again=true;return false;}
  clearTimeout(cloudTimer);cloudTimer=null;
  flushLocal();
  syncState.busy=true;syncState.error='';syncStatus();
  try{
    if(!syncState.verified){await verifyRepo(cfg);if(!allowed())return false;syncState.verified=true;}
    for(let attempt=0;attempt<3;attempt++){
      const remote=await pullRemote(cfg);
      if(!allowed())return false;
      if(remote.payload&&absorbProgress(remote.payload)){saveLocal();afterRemoteMerge();}
      const revision=progressRevision;
      const local={...progressPayload(),...normalizedProgress(progressPayload())};
      if(!remote.payload||!sameProgress(remote.payload,local)){
        const res=await gh(cfg,'PUT','/contents/'+SYNC_FILE,{message:'同步進度 · '+deviceName()+' · '+syncTime(Date.now()),content:encodeBase64(JSON.stringify(local,null,1)),...(remote.sha?{sha:remote.sha}:{})});
        if(!allowed())return false;
        if(res.status===409||res.status===422)continue;
        if(!res.ok)throw await ghError(res,'file');
      }
      // A second checkpoint or edit can occur while the previous PUT is
      // in flight. Only acknowledge the changes actually sent.
      syncState.pending=progressRevision!==revision;
      if(syncState.pending&&!cloudTimer&&deviceSettings().autoSync)scheduleSync(SYNC_DELAY);
      syncState.authError=false;syncState.lastSync=Date.now();
      const saved=readJSON(storage(),STORE.cloud);if(saved)writeJSON(storage(),STORE.cloud,{...saved,lastSync:syncState.lastSync});
      if(!syncState.pending&&!deviceSettings().autosave){dirty=false;$('.topbar').classList.remove('is-dirty');}
      return true;
    }
    throw syncError('雲端檔案剛被其他裝置更新，稍後會自動再試。',{retry:true});
  }catch(error){
    if(!allowed())return false;
    const offline=error instanceof TypeError||!('message' in Object(error));
    syncState.error=offline?'目前無法連到 GitHub，恢復連線後會自動同步。':error.message||'同步失敗。';
    syncState.authError=!!error.auth;
    if(offline||error.retry)scheduleSync(60000);
    return false;
  }finally{
    syncState.busy=false;syncStatus();
    if(S.tab==='sync'&&cloudConfig())render();
    if(syncState.again){syncState.again=false;scheduleSync(1500);}
  }
}
async function connectCloud(){
  const d=S.syncDraft,owner=d.owner.trim(),repo=d.repo.trim().replace(/\.git$/,''),token=d.token.trim();
  if(!validRepo(owner,repo)){toast('請填入正確的 GitHub 帳號與 repo 名稱。');return;}
  if(!token||/\s/.test(token)){toast('請貼上 GitHub token。');return;}
  syncState.busy=true;syncState.error='';syncStatus();render();
  try{await verifyRepo({owner,repo,token});}
  catch(error){syncState.busy=false;syncState.error=error instanceof TypeError?'目前無法連到 GitHub，請確認網路後再試。':error.message;syncStatus();render();return;}
  syncState.busy=false;
  if(deviceDetached())return;
  removeKey(STORE.token);
  const s=storage(),target=d.remember?s:storage('session');
  if(!s||!target){syncState.error='這個瀏覽器不允許保存設定，無法啟用雲端同步。';syncStatus();render();return;}
  writeJSON(s,STORE.cloud,{owner,repo,connectedAt:now()});
  try{target.setItem(STORE.token,token);}catch{}
  S.syncDraft={...d,owner,repo,token:'',fromLink:false};
  Object.assign(syncState,{verified:true,pending:true,authError:false,error:''});
  const ok=await syncNow('connect');
  render();
  toast(ok?'已連線，進度已同步到你的私人 repo。':'已連線，但這次同步沒有完成：'+syncState.error);
}
function disconnectCloud(){S.syncShare=false;clearTimeout(shareTimer);removeKey(STORE.token);removeKey(STORE.cloud);clearTimeout(cloudTimer);cloudTimer=null;Object.assign(syncState,{verified:false,pending:false,lastSync:null,error:'',authError:false});}

/* Connecting another device. The connected device shows a QR code / link whose #fragment carries owner, repo and token
   (fragments never reach a server). Opening it only pre-fills the form; the learner still confirms, so a link from
   someone else cannot silently redirect their progress to a foreign repo. */
const JOIN_PREFIX='#sync-join=',JOIN_RE=/^([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))\/([A-Za-z0-9._-]{1,100})\/([A-Za-z0-9_]{20,255})$/;
let shareTimer=null;
function joinLink(cfg){const base=typeof window.location?.href==='string'&&/^https?:/.test(window.location.href)?window.location.origin+window.location.pathname:'https://qwwaawwqq.github.io/ophthalmology-interview-public/';return base+SPEC.query+JOIN_PREFIX+cfg.owner+'/'+cfg.repo+'/'+cfg.token;}
function readJoinLink(){
  const hash=String(window.location?.hash||'');
  if(!hash.startsWith(JOIN_PREFIX))return false;
  window.history?.replaceState?.(null,'','#tab-sync');
  const m=decodeURIComponent(hash.slice(JOIN_PREFIX.length)).match(JOIN_RE);
  if(!m||!validRepo(m[1],m[2]))return false;
  Object.assign(S.syncDraft,{owner:m[1],repo:m[2],token:m[3],remember:true,fromLink:true});
  return true;
}
function loadQrLibrary(){
  if(window.qrcode)return Promise.resolve();
  if(!loadQrLibrary.pending)loadQrLibrary.pending=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='scripts/vendor/qrcode.js?v=2.0.4';s.onload=resolve;s.onerror=()=>{loadQrLibrary.pending=null;reject(Error('qr'));};document.head.appendChild(s);});
  return loadQrLibrary.pending;
}
function qrMarkup(text){try{const qr=window.qrcode(0,'M');qr.addData(text);qr.make();return qr.createSvgTag({cellSize:4,margin:4,scalable:true,alt:'在另一台裝置連線雲端同步的 QR code'});}catch{return '';}}
function sharePanel(cfg){
  if(!S.syncShare)return '';
  const link=joinLink(cfg),svg=window.qrcode?qrMarkup(link):'';
  return `<div class="sync-share" role="region" aria-label="連線另一台裝置"><div class="sync-qr">${svg||'<p class="small">正在產生 QR code…</p>'}</div><div><p><strong>用手機相機掃描</strong>，會開啟本網站並帶入同步設定；確認 repo 名稱後按「連線並同步」即可。也可以按下方按鈕複製連結，在其他電腦的瀏覽器貼上開啟。</p><p class="small sync-error-text">這個 QR code 與連結含有你的 token：只給自己的裝置掃描，不要截圖或傳給別人。2 分鐘後自動隱藏。</p><div class="actions">${btn('複製設定連結','sync-copy-link','','small')}${btn('隱藏','sync-share-hide','','small subtle')}</div></div></div>`;
}

/* Where you left off on this device: current screen, quiz round and position, open PBL stages.
   Kept beside the progress (not exported or synced), so reopening the app looks exactly as you left it. */
const WORKSPACE_KEY=SPEC.storePrefix+'workspace-v1',CRAM_KEY=SPEC.storePrefix+'cram-review-v1',QUIZ_MODES=['all','new','safety','reserve','kaogu','kaogu-hosp','wrong','uncertain','due','srs-weak'];
let workspaceTimer=null;
function workspaceSnapshot(){return {v:1,at:now(),hash:currentLocationHash(),quiz:{topic:S.topic,mode:S.mode,ids:S.ids,qi:S.qi,round:S.round,...(typeof quizFilterSnapshot==='function'?quizFilterSnapshot():{})},learn:S.learn,interview:S.interview,pbl:S.pbl,pblStage:S.pblStage,workflow:S.workflow,wfMode:S.wfMode,recall:S.recall,workshop:S.workshop,story:S.story,evidence:S.evidence};}
function saveWorkspace(){clearTimeout(workspaceTimer);workspaceTimer=null;const s=storage();if(s&&deviceSettings().autosave)writeJSON(s,WORKSPACE_KEY,workspaceSnapshot());}
// Called after every render; waits until the opening screen has been restored so it never overwrites it.
function rememberWorkspace(){if(!practiceHashReady||!syncState.storage)return;clearTimeout(workspaceTimer);workspaceTimer=setTimeout(saveWorkspace,300);}
function flushWorkspace(){if(workspaceTimer)saveWorkspace();}
function restoreWorkspace(s=storage()){
  if(!s||!deviceSettings().autosave)return null;
  const w=readJSON(s,WORKSPACE_KEY);
  if(!w||w.v!==1||typeof w!=='object')return null;
  if(D.topics.some(t=>t.id===w.learn))S.learn=w.learn;
  const iv=D.interview.find(i=>i.id===w.interview);if(iv){S.interview=iv.id;S.seconds=iv.durationSeconds;}
  if(pblCases().some(c=>c.id===w.pbl))S.pbl=w.pbl;
  if(w.pblStage&&typeof w.pblStage==='object')for(const c of pblCases()){const n=w.pblStage[c.id];if(Number.isInteger(n)&&n>=1&&n<=c.stages.length)S.pblStage[c.id]=n;}
  if(wfList().some(x=>x.id===w.workflow))S.workflow=w.workflow;
  if(['read','recall','order'].includes(w.wfMode))S.wfMode=w.wfMode;
  if(typeof w.recall==='boolean')S.recall=w.recall;
  if(['stories','evidence','sources'].includes(w.workshop))S.workshop=w.workshop;
  if(D.storySeeds.some(x=>x.id===w.story))S.story=w.story;
  if(D.evidenceSeeds.some(x=>x.id===w.evidence))S.evidence=w.evidence;
  const q=w.quiz,byId=new Map(D.questions.map(x=>[x.id,x]));
  if(q&&Array.isArray(q.ids)){
    const supportsFilters=SPEC.id==='oph'&&typeof quizDifficultyValid==='function';
    const filtered=supportsFilters&&Array.isArray(q.baseIds)&&quizDifficultyValid(q.difficulty);
    if(supportsFilters&&q.bank!=='written'&&QUIZ_BANK_MODES.includes(q.bank))quizBankMode=q.bank;
    const ids=[...new Set((filtered?q.baseIds:q.ids).filter(id=>byId.has(id)))];
    if(ids.length||filtered){
      S.topic=q.topic==='all'||D.topics.some(t=>t.id===q.topic)?q.topic:'all';S.mode=QUIZ_MODES.includes(q.mode)?q.mode:'all';
      if(['all','kaogu','kaogu-hosp','safety','reserve'].includes(S.mode)){
        const poolIds=D.questions.filter(x=>(S.topic==='all'||x.topicId===S.topic||(typeof mergedInto==='function'&&mergedInto(x.topicId)===S.topic))&&(S.mode==='all'||(S.mode==='safety'&&x.safety)||(S.mode==='reserve'&&x.reserve)||(S.mode==='kaogu-hosp'&&x.pastExam&&/歷屆/.test(String(x.source||'')))||(S.mode==='kaogu'&&x.pastExam))).sort((a,b)=>{const d=(a.topicId!==S.topic)-(b.topicId!==S.topic);return d||(SPEC.id!=='oph'&&S.mode==='kaogu'?(/歷屆/.test(String(b.source||'')))-(/歷屆/.test(String(a.source||''))):0);}).map(x=>x.id);
        const seen=new Set(ids);for(const id of poolIds)if(!seen.has(id)){seen.add(id);ids.push(id);}
      }
      S.ids=ids;
      S.qi=Number.isInteger(q.qi)?Math.max(0,Math.min(ids.length-1,q.qi)):0;
      const round=Object.create(null),inRound=new Set(ids);
      if(q.round&&typeof q.round==='object')for(const [id,r] of Object.entries(q.round)){const item=byId.get(id);if(item&&inRound.has(id)&&r&&Number.isInteger(r.choice)&&r.choice>=0&&r.choice<item.options.length)round[id]={choice:r.choice,correct:r.choice===item.correctIndex,confidence:[0,1,2,3].includes(r.confidence)?r.confidence:0,at:validDate(r.at)};}
      S.round=round;
      if(filtered)applyQuizDifficulty(q.difficulty,q.ids[q.qi]);
    }
  }
  return typeof w.hash==='string'&&parseRoute(w.hash)?w.hash:null;
}

/* Status line and settings page */
function syncStatus(cfg=!!cloudConfig()){
  const el=$('#save-status'),bar=$('.topbar');
  if(!el||!bar)return;
  const autosave=syncState.storage&&deviceSettings().autosave;
  const locallySaved=autosave&&!dirty&&!syncState.localError&&syncState.lastLocal!==null;
  let text,state;
  if(deviceDetached()){text='其他分頁已清除此裝置，這頁暫停保存。請先匯出再重新整理。';state='error';}
  else if(syncState.busy){text='同步中…';state='busy';}
  else if(cfg&&syncState.error){text='雲端同步暫停'+(locallySaved?' · 已保存在此裝置':' · 本機尚未保存');state='error';}
  else if(syncState.localError&&deviceSettings().autosave){text=syncState.storage?'此裝置無法保存 · 請到「保存與同步」查看':'此瀏覽器無法自動保存 · 離開前請匯出';state='error';}
  else if(dirty&&autosave){text='正在保存…';state='dirty';}
  else if(cfg&&syncState.pending){text=(locallySaved?'已保存在此裝置':'尚未保存')+(deviceSettings().autoSync?' · 稍後同步到雲端':' · 雲端待手動同步');state=autosave?'saved':'dirty';}
  else if(cfg&&syncState.lastSync){text='已同步到雲端 · '+syncTime(syncState.lastSync);state='synced';}
  else if(cfg){text='已連上雲端 · 等待同步';state='saved';}
  else if(autosave){text='已自動保存在此裝置';state='saved';}
  else{text=syncState.storage?'未自動保存 · 離開前請匯出或連上雲端':'此瀏覽器無法自動保存 · 離開前請匯出';state='dirty';}
  el.textContent=text;
  bar.classList.toggle('is-dirty',state==='dirty');
  bar.classList.toggle('is-sync-error',state==='error');
  bar.classList.toggle('is-synced',state==='synced'||state==='saved');
}
function cloudStatusMarkup(){
  const cfg=cloudConfig();
  if(!cfg)return '';
  const history='https://github.com/'+encodeURIComponent(cfg.owner)+'/'+encodeURIComponent(cfg.repo)+'/commits/HEAD/'+SYNC_FILE;
  return `<dl class="sync-facts"><div><dt>同步位置</dt><dd><a href="${esc(history)}" target="_blank" rel="noopener noreferrer">${esc(cfg.owner)}/${esc(cfg.repo)} · ${SYNC_FILE}</a></dd></div><div><dt>狀態</dt><dd>${syncState.busy?'同步中…':syncState.error?'<span class="sync-error-text">'+esc(syncState.error)+'</span>':syncState.pending?(deviceSettings().autoSync?'有新的變更，稍後自動同步':'有新的變更，請手動同步'):syncState.lastSync?'已同步 · '+esc(syncTime(syncState.lastSync)):'等待第一次同步'}</dd></div></dl>`;
}
function syncPage(){
  if(deviceDetached())return heading('','此分頁已停止保存','另一個分頁已清除此裝置的資料。若要保留本頁內容，請先匯出進度，再重新整理。')+btn('匯出進度','export','','primary');
  const cfg=cloudConfig(),settings=deviceSettings(),d=S.syncDraft,host=String(window.location?.hostname||'');
  if(!d.owner&&/\.github\.io$/.test(host))d.owner=host.split('.')[0];
  const saved=syncState.storage&&settings.autosave;
  return heading('','保存與同步','進度會自動保存在這個瀏覽器；連上你自己的 GitHub 私人 repo 後，也會自動同步到雲端，手機和電腦可以接著練，不必再匯出或匯入。',`<div class="heading-stat"><strong>${cfg?'雲端':saved?'本機':'—'}</strong><span>${cfg?'已啟用同步':saved?'自動保存中':'尚未保存'}</span></div>`)
  +`<section class="card sync-card" aria-labelledby="sync-device-title"><h2 id="sync-device-title">這個裝置</h2>
  ${syncState.storage?`<p>${saved?`每次作答、勾選或輸入文字後，幾秒內就自動保存在這個瀏覽器${syncState.lastLocal?'（最近一次：'+esc(syncTime(syncState.lastLocal))+'）':''}。重新整理或關閉分頁都不會遺失，再次開啟會回到上次的畫面與題目。`:'自動保存已關閉：離開前請連上雲端或匯出備份。'}</p>
  <label class="check-label"><input type="checkbox" id="sync-autosave" ${settings.autosave?'checked':''}><span>自動保存在這個瀏覽器</span></label>
  <p class="small">共用或公用電腦請關閉自動保存，用完按下方「清除此裝置資料」。</p>
  <div class="actions">${btn('清除此裝置資料','sync-clear','','small subtle')}</div>`:`<p class="sync-error-text">這個瀏覽器（例如部分無痕模式）不允許網站保存資料，只能在離開前匯出備份。</p>`}</section>
  <section class="card sync-card" aria-labelledby="sync-cloud-title"><h2 id="sync-cloud-title">雲端同步（你的 GitHub 私人 repo）</h2>
  ${cfg?`<div id="sync-cloud-status">${cloudStatusMarkup()}</div>
  <label class="check-label"><input type="checkbox" id="sync-auto" ${settings.autoSync?'checked':''}><span>自動同步（變更後約 30 秒、切換分頁或重新開啟時）</span></label>
  <div class="actions">${btn(syncState.busy?'同步中…':'立即同步','sync-now','','small primary')}${btn(S.syncShare?'隱藏 QR code':'連線另一台裝置','sync-share','','small')}${btn('中斷連線','sync-disconnect','','small subtle')}</div>
  ${sharePanel(cfg)}
  ${syncState.authError?`<p class="small">若 token 已過期或權限不足，先按「中斷連線」，再用新的 token 重新連線。</p>`:''}
  <p class="small">每次同步都會在 repo 留下一筆 commit，可在 GitHub 查看或還原較早的版本。其他裝置用同一個 repo 與各自的 token 連線即可接著練。</p>`
  :`${d.fromLink?`<div class="notice sync-from-link" role="status"><strong>已從設定連結帶入同步設定</strong>將同步到 <b>${esc(d.owner)}/${esc(d.repo)}</b>。請確認這是你自己的私人 repo，再按下方「連線並同步」。若不是你建立的連結，請勿連線。</div>`:''}<ol class="sync-steps">
    <li><strong>建立私人 repo</strong>開啟 <a href="https://github.com/new" target="_blank" rel="noopener noreferrer">github.com/new</a>，名稱例如 <code>ophthalmology-progress</code>，一定要選 <b>Private</b>，並勾選 Add a README file。</li>
    <li><strong>建立只能用在這個 repo 的 token</strong>開啟 <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer">Fine-grained token</a>：Repository access 選 <b>Only select repositories</b> → 剛建立的 repo；Permissions → Repository permissions → <b>Contents</b> 設為 <b>Read and write</b>；設定到期日後產生並複製 token。</li>
    <li><strong>貼到下方並連線</strong>每台裝置第一次使用時輸入一次；之後會自動同步。</li></ol>
  <div class="sync-form"><div><label class="field-label" for="sync-owner">GitHub 帳號</label><input class="select" id="sync-owner" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="39" value="${esc(d.owner)}" placeholder="例如 your-name"></div>
  <div><label class="field-label" for="sync-repo">私人 repo 名稱</label><input class="select" id="sync-repo" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="100" value="${esc(d.repo)}"></div>
  <div class="full"><label class="field-label" for="sync-token">Token</label><input class="select" id="sync-token" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="300" value="${esc(d.token)}" placeholder="github_pat_…"></div>
  <label class="check-label full"><input type="checkbox" id="sync-remember" ${d.remember?'checked':''}><span>在這個瀏覽器記住 token（共用電腦請取消勾選，關閉分頁後就會忘記）</span></label>
  <div class="full actions">${btn(syncState.busy?'連線中…':'連線並同步','sync-connect','','primary')}</div>
  ${syncState.error?`<p class="full sync-error-text" role="alert">${esc(syncState.error)}</p>`:''}</div>
  <p class="small">進度包含你的草稿與筆記，只會寫入你自己的私人 repo，公開 repo 會被拒絕。Token 只用來連線 api.github.com，保存在這個瀏覽器，不會放進匯出檔；可隨時在 GitHub 撤銷。</p>`}</section>
  <section class="card sync-card" aria-labelledby="sync-backup-title"><h2 id="sync-backup-title">手動備份（選用）</h2><p>需要另存一份時，仍可下載進度檔；在其他瀏覽器按「匯入進度」即可合併，較新的紀錄會保留。</p><div class="actions">${btn('匯出進度','export','','small')}${btn('匯入進度','import','','small subtle')}</div>${SPEC.id==='oph'?`<div class="actions">${btn('匯出難度校準資料','sync-calibration-export','','small subtle')}</div><p class="small">只含逐題首答對錯與編輯分級，沒有裝置或帳號資訊；可寄給維護者協助校準題目難度。</p>`:''}</section>`;
}

/* Anonymous difficulty-calibration file: first answers and editorial levels only. Nothing is uploaded. */
// The cache version (16 hex) of the app script this page loaded, or null.
function calibrationContentVersion(){
  try{const m=String(document.querySelector('script[src*="assets/app/start.js?v="]')?.src||'').match(/[?&]v=([0-9a-f]{16})(?:&|$)/);return m?m[1]:null;}catch{return null;}
}
function exportCalibration(){
  const day=taipeiDate(Date.now()),payload=calibrationExport(day,calibrationContentVersion());
  const blob=new Blob([JSON.stringify(payload,null,1)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='oph-difficulty-calibration-'+day+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  toast(payload.rows.length?`已匯出 ${payload.rows.length} 題的首答結果。`:'目前沒有可確認的首答，檔案不含任何題目。');
  return payload;
}

/* Events, delegated from the practice handlers */
function syncInput(el){
  const map={'sync-owner':'owner','sync-repo':'repo','sync-token':'token'},key=map[el?.id];
  if(!key)return false;
  S.syncDraft[key]=el.value;return true;
}
function syncChange(el){
  const id=el?.id;
  if(id?.startsWith('sync-')&&deviceDetached()){detachDevice();return true;}
  if(id==='sync-remember'){S.syncDraft.remember=el.checked;return true;}
  if(id==='sync-autosave'){setDeviceSetting('autosave',el.checked);if(!el.checked&&deviceSettings().studyPaused)setDeviceSetting('studyPaused',false);if(el.checked)saveLocal();else{clearReaderDrafts();clearTimeout(localTimer);localTimer=null;clearTimeout(workspaceTimer);workspaceTimer=null;removeKey(STORE.study);removeKey(STORE.state);removeKey(WORKSPACE_KEY);syncState.lastLocal=null;dirty=true;}render();syncStatus();return true;}
  if(id==='sync-auto'){setDeviceSetting('autoSync',el.checked);if(!el.checked)cancelAutoSync();else if(syncState.pending)scheduleSync(2000);syncStatus();return true;}
  return false;
}
function syncAction(a){
  if(a?.startsWith('sync-')&&deviceDetached()){detachDevice();return true;}
  switch(a){
  case'sync-connect':if(!syncState.busy)connectCloud();return true;
  case'sync-now':if(!syncState.busy){syncState.verified=false;syncNow('manual').then(ok=>{render();toast(ok?'已同步。':syncState.error);});}return true;
  case'sync-share':{
    S.syncShare=!S.syncShare;clearTimeout(shareTimer);
    if(S.syncShare){shareTimer=setTimeout(()=>{S.syncShare=false;if(S.tab==='sync')render();},120000);loadQrLibrary().then(()=>{if(S.tab==='sync'&&S.syncShare)render();},()=>toast('無法載入 QR code，請改用「複製設定連結」。'));}
    render();return true;}
  case'sync-share-hide':S.syncShare=false;clearTimeout(shareTimer);render();return true;
  case'sync-copy-link':{const cfg=cloudConfig();if(!cfg)return true;const link=joinLink(cfg);Promise.resolve(globalThis.navigator?.clipboard?.writeText?.(link)).then(()=>toast('已複製設定連結。只在自己的裝置開啟。'),()=>toast('無法自動複製，請改用 QR code。'));return true;}
  case'sync-disconnect':if(window.confirm('中斷這個瀏覽器的雲端同步並刪除保存的 token？雲端 repo 中的資料不受影響。')){disconnectCloud();render();toast('已中斷連線。雲端的進度仍在你的 repo。');}return true;
  case'sync-calibration-export':if(SPEC.id==='oph')exportCalibration();return true;
  case'sync-clear':if(window.confirm('清除這個瀏覽器保存的全部進度、草稿與 GitHub token？雲端 repo 中的資料不受影響。')){clearDevice();render();toast('已清除此裝置的資料。');}return true;
  }
  return false;
}

/* Boot: restore this device's copy before the first render, then pull from the cloud. */
{
  // These synchronous restores use the same writable store. Later real
  // saves, account changes and other tabs still recheck access.
  const local=storage();
  syncState.storage=!!local;
  if(local&&deviceSettings().autosave){
    const saved=readJSON(local,STORE.state);
    if(saved)try{absorbProgress(saved);syncState.restored=true;syncState.lastLocal=Date.parse(saved.exportedAt)||null;}catch{}
    if(SPEC.id==='oph'){
      const clock=readJSON(local,STORE.study);
      if(studyMergeStored(clock,true)){
        syncState.restored=true;
        syncState.lastLocal=Math.max(syncState.lastLocal||0,Date.parse(clock.exportedAt)||0)||null;
      }
    }
  }
  // If the first probe failed, preserve the independent retries for metadata and navigation.
  const cfg=readJSON(local||storage(),STORE.cloud);
  if(cfg?.lastSync)syncState.lastSync=cfg.lastSync;
  readJoinLink();
  // Reopen the last screen only when no explicit route was requested.
  const resume=restoreWorkspace(local||storage());
  if(resume&&!window.location?.hash&&resume!=='#tab-notebook')window.history?.replaceState?.(null,'',resume);
}
window.addEventListener('beforeunload',()=>{flushLocal();flushWorkspace();});
window.addEventListener('pagehide',()=>{flushLocal();flushWorkspace();});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){flushLocal();flushWorkspace();if(syncState.pending&&deviceSettings().autoSync)syncNow('hidden');}else if(cloudConfig()&&deviceSettings().autoSync&&(!syncState.lastSync||Date.now()-syncState.lastSync>60000))syncNow('visible');});
window.addEventListener('online',()=>{if(deviceSettings().autoSync&&cloudConfig()&&(syncState.pending||syncState.error))syncNow('online');});
setTimeout(()=>{
  const connected=!!cloudConfig();
  syncStatus(connected);
  if(connected&&deviceSettings().autoSync)syncNow('load');
},0);
/* progress-sync:end */
function cramPage(){return '<section id="cram-root" aria-label="共筆考前衝刺"><p role="status">正在載入共筆考前衝刺…</p></section>'; }
/* textbook-bridge:start */
// Shape validation deliberately does not depend on a lazily loaded book.
function textbookQuestionEntry(v){
  if(!v||typeof v!=='object'||Array.isArray(v)||!Number.isInteger(v.choice)||v.choice<0||v.choice>3)return null;
  const value={version:1,choice:v.choice,revealed:v.revealed===true,confidence:[0,1,2,3].includes(v.confidence)?v.confidence:0,edition:typeof v.edition==='string'?v.edition.slice(0,40):'',at:validDate(v.at)};
  if(v.revealed===false&&Number.isInteger(v.lastSubmittedChoice)&&v.lastSubmittedChoice>=0&&v.lastSubmittedChoice<=3){
    value.lastSubmittedChoice=v.lastSubmittedChoice;
  }
  return value;
}
function textbookEntry(key,v){
  if(!key.startsWith('textbook:'))return undefined;
  if(/^textbook:extra-question:extra-\d{8}-q\d{3}$/.test(key))return textbookQuestionEntry(v);
  if(!/^textbook:(unit|question):bcsc-s(?:0[1-9]|1[0-3])-(?:ch\d{3}-u\d{2}|rq\d{3}|ch\d{3}-iq\d{3})$/.test(key)||!v||typeof v!=='object'||Array.isArray(v))return null;
  if(key.startsWith('textbook:unit:')&&!/-ch\d{3}-u\d{2}$/.test(key))return null;
  if(key.startsWith('textbook:question:')&&/-u\d{2}$/.test(key))return null;
  if(key.startsWith('textbook:unit:')){
    if(!['review','known'].includes(v.rating))return null;
    const at=validDate(v.at),edition=typeof v.edition==='string'?v.edition.slice(0,40):'';
    return {version:1,rating:v.rating,edition,at};
  }
  return textbookQuestionEntry(v);
}
function textbookPage(){return '<p class="tb-small">原創教材與題目涵蓋原書主要主題與章節重點；每卷另有原創圖解與進階推演。原書全文與圖表可選取自己的本機 PDF 查看。</p><section id="textbook-root" aria-label="原文書進階"><p role="status">正在開啟原文書書架…</p></section>';}
// Filled by apply-textbook.py. Ratings never enter the answer or SRS records.
const bcscDifficulty = Object.freeze({"bcsc-s01-rq001":"moderate","bcsc-s01-rq002":"basic","bcsc-s01-rq003":"moderate","bcsc-s01-rq004":"basic","bcsc-s01-rq005":"moderate","bcsc-s01-rq006":"moderate","bcsc-s01-rq007":"basic","bcsc-s01-rq008":"basic","bcsc-s01-rq009":"basic","bcsc-s01-rq010":"basic","bcsc-s01-rq011":"moderate","bcsc-s01-rq012":"basic","bcsc-s01-rq013":"moderate","bcsc-s01-rq014":"moderate","bcsc-s01-rq015":"basic","bcsc-s01-rq016":"moderate","bcsc-s01-rq017":"moderate","bcsc-s01-rq018":"basic","bcsc-s01-rq019":"moderate","bcsc-s01-rq020":"moderate","bcsc-s01-rq021":"basic","bcsc-s01-rq022":"moderate","bcsc-s01-rq023":"advanced","bcsc-s01-rq024":"basic","bcsc-s01-rq025":"basic","bcsc-s01-rq026":"basic","bcsc-s01-rq027":"basic","bcsc-s01-rq028":"basic","bcsc-s01-rq029":"basic","bcsc-s01-rq030":"moderate","bcsc-s01-rq031":"moderate","bcsc-s01-rq032":"basic","bcsc-s01-rq033":"basic","bcsc-s01-rq034":"basic","bcsc-s01-rq035":"moderate","bcsc-s01-rq036":"basic","bcsc-s01-rq037":"basic","bcsc-s01-rq038":"moderate","bcsc-s02-rq001":"moderate","bcsc-s02-rq002":"moderate","bcsc-s02-rq003":"basic","bcsc-s02-rq004":"basic","bcsc-s02-rq005":"basic","bcsc-s02-rq006":"moderate","bcsc-s02-rq007":"moderate","bcsc-s02-rq008":"basic","bcsc-s02-rq009":"moderate","bcsc-s02-rq010":"basic","bcsc-s02-rq011":"moderate","bcsc-s02-rq012":"moderate","bcsc-s02-rq013":"moderate","bcsc-s02-rq014":"moderate","bcsc-s02-rq015":"moderate","bcsc-s02-rq016":"basic","bcsc-s02-rq017":"moderate","bcsc-s02-rq018":"moderate","bcsc-s02-rq019":"basic","bcsc-s02-rq020":"basic","bcsc-s02-rq021":"moderate","bcsc-s02-rq022":"moderate","bcsc-s02-rq023":"moderate","bcsc-s02-rq024":"moderate","bcsc-s02-rq025":"moderate","bcsc-s02-rq026":"basic","bcsc-s02-rq027":"basic","bcsc-s02-rq028":"basic","bcsc-s02-rq029":"basic","bcsc-s02-rq030":"moderate","bcsc-s02-rq031":"basic","bcsc-s02-rq032":"moderate","bcsc-s02-rq033":"moderate","bcsc-s02-rq034":"moderate","bcsc-s02-rq035":"basic","bcsc-s02-rq036":"moderate","bcsc-s02-rq037":"basic","bcsc-s02-rq038":"moderate","bcsc-s02-rq039":"basic","bcsc-s02-rq040":"basic","bcsc-s03-ch002-iq001":"basic","bcsc-s03-ch002-iq002":"moderate","bcsc-s03-ch002-iq003":"basic","bcsc-s03-ch002-iq004":"moderate","bcsc-s03-ch002-iq005":"basic","bcsc-s03-ch002-iq006":"basic","bcsc-s03-ch003-iq001":"moderate","bcsc-s03-ch003-iq002":"moderate","bcsc-s03-ch003-iq003":"moderate","bcsc-s03-ch003-iq004":"basic","bcsc-s03-ch003-iq005":"basic","bcsc-s03-ch003-iq006":"moderate","bcsc-s03-ch004-iq001":"moderate","bcsc-s03-ch004-iq002":"moderate","bcsc-s03-ch004-iq003":"moderate","bcsc-s03-ch005-iq001":"basic","bcsc-s03-ch005-iq002":"moderate","bcsc-s03-ch005-iq003":"basic","bcsc-s03-ch005-iq004":"basic","bcsc-s03-ch005-iq005":"moderate","bcsc-s03-ch005-iq006":"moderate","bcsc-s03-ch005-iq007":"moderate","bcsc-s03-ch005-iq008":"moderate","bcsc-s03-ch005-iq009":"moderate","bcsc-s03-ch005-iq010":"moderate","bcsc-s03-ch005-iq011":"moderate","bcsc-s03-ch005-iq012":"moderate","bcsc-s03-ch006-iq001":"moderate","bcsc-s03-ch006-iq002":"basic","bcsc-s03-ch006-iq003":"moderate","bcsc-s03-ch006-iq004":"moderate","bcsc-s03-ch006-iq005":"moderate","bcsc-s03-ch006-iq006":"moderate","bcsc-s03-ch007-iq001":"moderate","bcsc-s03-ch007-iq002":"moderate","bcsc-s03-ch007-iq003":"moderate","bcsc-s03-ch007-iq004":"basic","bcsc-s03-ch007-iq005":"moderate","bcsc-s03-ch008-iq001":"advanced","bcsc-s03-ch008-iq002":"moderate","bcsc-s03-ch008-iq003":"moderate","bcsc-s03-ch008-iq004":"moderate","bcsc-s03-ch008-iq005":"moderate","bcsc-s03-ch009-iq001":"basic","bcsc-s03-ch009-iq002":"moderate","bcsc-s03-ch009-iq003":"moderate","bcsc-s03-ch009-iq004":"moderate","bcsc-s03-ch009-iq005":"moderate","bcsc-s03-ch009-iq006":"advanced","bcsc-s03-ch010-iq001":"advanced","bcsc-s03-ch010-iq002":"moderate","bcsc-s03-ch010-iq003":"basic","bcsc-s03-rq001":"basic","bcsc-s03-rq002":"moderate","bcsc-s03-rq003":"moderate","bcsc-s03-rq004":"basic","bcsc-s03-rq005":"moderate","bcsc-s03-rq006":"moderate","bcsc-s03-rq007":"moderate","bcsc-s03-rq008":"advanced","bcsc-s03-rq009":"moderate","bcsc-s03-rq010":"basic","bcsc-s03-rq011":"basic","bcsc-s03-rq012":"basic","bcsc-s03-rq013":"advanced","bcsc-s03-rq014":"moderate","bcsc-s03-rq015":"moderate","bcsc-s03-rq016":"moderate","bcsc-s03-rq017":"moderate","bcsc-s03-rq018":"moderate","bcsc-s03-rq019":"moderate","bcsc-s03-rq020":"moderate","bcsc-s03-rq021":"moderate","bcsc-s03-rq022":"moderate","bcsc-s03-rq023":"advanced","bcsc-s03-rq024":"moderate","bcsc-s03-rq025":"moderate","bcsc-s03-rq026":"moderate","bcsc-s03-rq027":"moderate","bcsc-s03-rq028":"moderate","bcsc-s03-rq029":"moderate","bcsc-s03-rq030":"moderate","bcsc-s03-rq031":"basic","bcsc-s03-rq032":"basic","bcsc-s03-rq033":"moderate","bcsc-s03-rq034":"advanced","bcsc-s03-rq035":"moderate","bcsc-s04-rq001":"basic","bcsc-s04-rq002":"moderate","bcsc-s04-rq003":"basic","bcsc-s04-rq004":"basic","bcsc-s04-rq005":"basic","bcsc-s04-rq006":"basic","bcsc-s04-rq007":"moderate","bcsc-s04-rq008":"moderate","bcsc-s04-rq009":"advanced","bcsc-s04-rq010":"basic","bcsc-s04-rq011":"moderate","bcsc-s04-rq012":"basic","bcsc-s04-rq013":"moderate","bcsc-s04-rq014":"moderate","bcsc-s04-rq015":"moderate","bcsc-s04-rq016":"basic","bcsc-s04-rq017":"basic","bcsc-s04-rq018":"moderate","bcsc-s04-rq019":"moderate","bcsc-s04-rq020":"moderate","bcsc-s04-rq021":"moderate","bcsc-s04-rq022":"moderate","bcsc-s04-rq023":"moderate","bcsc-s04-rq024":"basic","bcsc-s04-rq025":"moderate","bcsc-s04-rq026":"moderate","bcsc-s04-rq027":"moderate","bcsc-s04-rq028":"moderate","bcsc-s04-rq029":"basic","bcsc-s04-rq030":"moderate","bcsc-s04-rq031":"moderate","bcsc-s04-rq032":"moderate","bcsc-s04-rq033":"moderate","bcsc-s04-rq034":"moderate","bcsc-s04-rq035":"basic","bcsc-s04-rq036":"moderate","bcsc-s05-rq001":"moderate","bcsc-s05-rq002":"basic","bcsc-s05-rq003":"moderate","bcsc-s05-rq004":"basic","bcsc-s05-rq005":"moderate","bcsc-s05-rq006":"basic","bcsc-s05-rq007":"basic","bcsc-s05-rq008":"moderate","bcsc-s05-rq009":"moderate","bcsc-s05-rq010":"basic","bcsc-s05-rq011":"moderate","bcsc-s05-rq012":"moderate","bcsc-s05-rq013":"moderate","bcsc-s05-rq014":"moderate","bcsc-s05-rq015":"moderate","bcsc-s05-rq016":"moderate","bcsc-s05-rq017":"basic","bcsc-s05-rq018":"moderate","bcsc-s05-rq019":"moderate","bcsc-s05-rq020":"moderate","bcsc-s05-rq021":"advanced","bcsc-s05-rq022":"moderate","bcsc-s05-rq023":"advanced","bcsc-s05-rq024":"moderate","bcsc-s05-rq025":"moderate","bcsc-s05-rq026":"moderate","bcsc-s05-rq027":"advanced","bcsc-s05-rq028":"basic","bcsc-s05-rq029":"moderate","bcsc-s05-rq030":"basic","bcsc-s05-rq031":"moderate","bcsc-s05-rq032":"moderate","bcsc-s05-rq033":"basic","bcsc-s05-rq034":"basic","bcsc-s05-rq035":"moderate","bcsc-s05-rq036":"moderate","bcsc-s05-rq037":"moderate","bcsc-s05-rq038":"moderate","bcsc-s05-rq039":"moderate","bcsc-s05-rq040":"moderate","bcsc-s06-rq001":"moderate","bcsc-s06-rq002":"moderate","bcsc-s06-rq003":"basic","bcsc-s06-rq004":"moderate","bcsc-s06-rq005":"basic","bcsc-s06-rq006":"moderate","bcsc-s06-rq007":"moderate","bcsc-s06-rq008":"moderate","bcsc-s06-rq009":"moderate","bcsc-s06-rq010":"moderate","bcsc-s06-rq011":"moderate","bcsc-s06-rq012":"moderate","bcsc-s06-rq013":"moderate","bcsc-s06-rq014":"advanced","bcsc-s06-rq015":"moderate","bcsc-s06-rq016":"moderate","bcsc-s06-rq017":"moderate","bcsc-s06-rq018":"moderate","bcsc-s06-rq019":"moderate","bcsc-s06-rq020":"moderate","bcsc-s06-rq021":"moderate","bcsc-s06-rq022":"moderate","bcsc-s06-rq023":"moderate","bcsc-s06-rq024":"moderate","bcsc-s06-rq025":"moderate","bcsc-s06-rq026":"basic","bcsc-s06-rq027":"basic","bcsc-s06-rq028":"basic","bcsc-s06-rq029":"moderate","bcsc-s06-rq030":"moderate","bcsc-s06-rq031":"moderate","bcsc-s06-rq032":"moderate","bcsc-s06-rq033":"moderate","bcsc-s06-rq034":"moderate","bcsc-s06-rq035":"moderate","bcsc-s06-rq036":"moderate","bcsc-s06-rq037":"basic","bcsc-s06-rq038":"moderate","bcsc-s06-rq039":"moderate","bcsc-s06-rq040":"basic","bcsc-s06-rq041":"basic","bcsc-s06-rq042":"basic","bcsc-s06-rq043":"moderate","bcsc-s06-rq044":"moderate","bcsc-s07-rq001":"moderate","bcsc-s07-rq002":"basic","bcsc-s07-rq003":"moderate","bcsc-s07-rq004":"moderate","bcsc-s07-rq005":"basic","bcsc-s07-rq006":"moderate","bcsc-s07-rq007":"basic","bcsc-s07-rq008":"moderate","bcsc-s07-rq009":"basic","bcsc-s07-rq010":"basic","bcsc-s07-rq011":"moderate","bcsc-s07-rq012":"moderate","bcsc-s07-rq013":"moderate","bcsc-s07-rq014":"basic","bcsc-s07-rq015":"moderate","bcsc-s07-rq016":"moderate","bcsc-s07-rq017":"moderate","bcsc-s07-rq018":"basic","bcsc-s07-rq019":"moderate","bcsc-s07-rq020":"moderate","bcsc-s07-rq021":"moderate","bcsc-s07-rq022":"moderate","bcsc-s07-rq023":"moderate","bcsc-s07-rq024":"moderate","bcsc-s07-rq025":"moderate","bcsc-s07-rq026":"moderate","bcsc-s07-rq027":"basic","bcsc-s07-rq028":"moderate","bcsc-s07-rq029":"basic","bcsc-s07-rq030":"moderate","bcsc-s08-rq001":"moderate","bcsc-s08-rq002":"moderate","bcsc-s08-rq003":"moderate","bcsc-s08-rq004":"moderate","bcsc-s08-rq005":"basic","bcsc-s08-rq006":"moderate","bcsc-s08-rq007":"basic","bcsc-s08-rq008":"basic","bcsc-s08-rq009":"moderate","bcsc-s08-rq010":"basic","bcsc-s08-rq011":"moderate","bcsc-s08-rq012":"moderate","bcsc-s08-rq013":"moderate","bcsc-s08-rq014":"moderate","bcsc-s08-rq015":"moderate","bcsc-s08-rq016":"basic","bcsc-s08-rq017":"moderate","bcsc-s08-rq018":"moderate","bcsc-s08-rq019":"basic","bcsc-s08-rq020":"moderate","bcsc-s08-rq021":"moderate","bcsc-s08-rq022":"basic","bcsc-s08-rq023":"moderate","bcsc-s08-rq024":"basic","bcsc-s08-rq025":"basic","bcsc-s08-rq026":"basic","bcsc-s08-rq027":"basic","bcsc-s08-rq028":"moderate","bcsc-s08-rq029":"basic","bcsc-s08-rq030":"basic","bcsc-s08-rq031":"basic","bcsc-s08-rq032":"moderate","bcsc-s08-rq033":"moderate","bcsc-s08-rq034":"moderate","bcsc-s08-rq035":"moderate","bcsc-s08-rq036":"moderate","bcsc-s08-rq037":"advanced","bcsc-s08-rq038":"basic","bcsc-s08-rq039":"moderate","bcsc-s08-rq040":"moderate","bcsc-s08-rq041":"moderate","bcsc-s09-rq001":"basic","bcsc-s09-rq002":"basic","bcsc-s09-rq003":"basic","bcsc-s09-rq004":"moderate","bcsc-s09-rq005":"basic","bcsc-s09-rq006":"moderate","bcsc-s09-rq007":"basic","bcsc-s09-rq008":"basic","bcsc-s09-rq009":"moderate","bcsc-s09-rq010":"moderate","bcsc-s09-rq011":"moderate","bcsc-s09-rq012":"moderate","bcsc-s09-rq013":"moderate","bcsc-s09-rq014":"basic","bcsc-s09-rq015":"advanced","bcsc-s09-rq016":"moderate","bcsc-s09-rq017":"basic","bcsc-s09-rq018":"moderate","bcsc-s09-rq019":"moderate","bcsc-s09-rq020":"moderate","bcsc-s09-rq021":"moderate","bcsc-s09-rq022":"moderate","bcsc-s09-rq023":"moderate","bcsc-s09-rq024":"basic","bcsc-s09-rq025":"basic","bcsc-s09-rq026":"moderate","bcsc-s09-rq027":"moderate","bcsc-s09-rq028":"moderate","bcsc-s09-rq029":"moderate","bcsc-s09-rq030":"moderate","bcsc-s09-rq031":"moderate","bcsc-s09-rq032":"moderate","bcsc-s09-rq033":"moderate","bcsc-s09-rq034":"moderate","bcsc-s09-rq035":"moderate","bcsc-s09-rq036":"basic","bcsc-s10-rq001":"basic","bcsc-s10-rq002":"moderate","bcsc-s10-rq003":"moderate","bcsc-s10-rq004":"basic","bcsc-s10-rq005":"moderate","bcsc-s10-rq006":"moderate","bcsc-s10-rq007":"moderate","bcsc-s10-rq008":"moderate","bcsc-s10-rq009":"moderate","bcsc-s10-rq010":"moderate","bcsc-s10-rq011":"basic","bcsc-s10-rq012":"moderate","bcsc-s10-rq013":"moderate","bcsc-s10-rq014":"moderate","bcsc-s10-rq015":"moderate","bcsc-s10-rq016":"moderate","bcsc-s10-rq017":"basic","bcsc-s10-rq018":"moderate","bcsc-s10-rq019":"moderate","bcsc-s10-rq020":"moderate","bcsc-s10-rq021":"moderate","bcsc-s10-rq022":"moderate","bcsc-s10-rq023":"moderate","bcsc-s10-rq024":"moderate","bcsc-s10-rq025":"moderate","bcsc-s10-rq026":"moderate","bcsc-s10-rq027":"advanced","bcsc-s10-rq028":"basic","bcsc-s10-rq029":"moderate","bcsc-s10-rq030":"moderate","bcsc-s10-rq031":"advanced","bcsc-s10-rq032":"advanced","bcsc-s11-rq001":"basic","bcsc-s11-rq002":"basic","bcsc-s11-rq003":"basic","bcsc-s11-rq004":"basic","bcsc-s11-rq005":"basic","bcsc-s11-rq006":"basic","bcsc-s11-rq007":"moderate","bcsc-s11-rq008":"basic","bcsc-s11-rq009":"moderate","bcsc-s11-rq010":"basic","bcsc-s11-rq011":"moderate","bcsc-s11-rq012":"moderate","bcsc-s11-rq013":"moderate","bcsc-s11-rq014":"moderate","bcsc-s11-rq015":"moderate","bcsc-s11-rq016":"basic","bcsc-s11-rq017":"moderate","bcsc-s11-rq018":"moderate","bcsc-s11-rq019":"basic","bcsc-s11-rq020":"moderate","bcsc-s11-rq021":"moderate","bcsc-s11-rq022":"moderate","bcsc-s11-rq023":"moderate","bcsc-s11-rq024":"moderate","bcsc-s11-rq025":"moderate","bcsc-s11-rq026":"basic","bcsc-s11-rq027":"moderate","bcsc-s11-rq028":"advanced","bcsc-s11-rq029":"moderate","bcsc-s11-rq030":"moderate","bcsc-s12-rq001":"basic","bcsc-s12-rq002":"moderate","bcsc-s12-rq003":"moderate","bcsc-s12-rq004":"basic","bcsc-s12-rq005":"moderate","bcsc-s12-rq006":"basic","bcsc-s12-rq007":"moderate","bcsc-s12-rq008":"moderate","bcsc-s12-rq009":"basic","bcsc-s12-rq010":"moderate","bcsc-s12-rq011":"basic","bcsc-s12-rq012":"moderate","bcsc-s12-rq013":"advanced","bcsc-s12-rq014":"moderate","bcsc-s12-rq015":"moderate","bcsc-s12-rq016":"basic","bcsc-s12-rq017":"basic","bcsc-s12-rq018":"moderate","bcsc-s12-rq019":"moderate","bcsc-s12-rq020":"moderate","bcsc-s12-rq021":"moderate","bcsc-s12-rq022":"basic","bcsc-s12-rq023":"moderate","bcsc-s12-rq024":"basic","bcsc-s12-rq025":"moderate","bcsc-s12-rq026":"moderate","bcsc-s12-rq027":"moderate","bcsc-s12-rq028":"moderate","bcsc-s12-rq029":"moderate","bcsc-s12-rq030":"moderate","bcsc-s12-rq031":"moderate","bcsc-s12-rq032":"moderate","bcsc-s12-rq033":"basic","bcsc-s12-rq034":"moderate","bcsc-s12-rq035":"moderate","bcsc-s12-rq036":"moderate","bcsc-s12-rq037":"moderate","bcsc-s12-rq038":"moderate","bcsc-s12-rq039":"moderate","bcsc-s12-rq040":"basic","bcsc-s12-rq041":"moderate","bcsc-s12-rq042":"basic","bcsc-s12-rq043":"basic","bcsc-s12-rq044":"moderate","bcsc-s12-rq045":"moderate","bcsc-s12-rq046":"moderate","bcsc-s13-rq001":"moderate","bcsc-s13-rq002":"moderate","bcsc-s13-rq003":"moderate","bcsc-s13-rq004":"moderate","bcsc-s13-rq005":"moderate","bcsc-s13-rq006":"moderate","bcsc-s13-rq007":"basic","bcsc-s13-rq008":"moderate","bcsc-s13-rq009":"advanced","bcsc-s13-rq010":"basic","bcsc-s13-rq011":"moderate","bcsc-s13-rq012":"basic","bcsc-s13-rq013":"moderate","bcsc-s13-rq014":"moderate","bcsc-s13-rq015":"moderate","bcsc-s13-rq016":"moderate","bcsc-s13-rq017":"moderate","bcsc-s13-rq018":"basic","bcsc-s13-rq019":"basic","bcsc-s13-rq020":"basic","bcsc-s13-rq021":"basic","bcsc-s13-rq022":"basic","bcsc-s13-rq023":"moderate","bcsc-s13-rq024":"basic","bcsc-s13-rq025":"moderate","bcsc-s13-rq026":"moderate","bcsc-s13-rq027":"basic","bcsc-s13-rq028":"moderate","bcsc-s13-rq029":"moderate","bcsc-s13-rq030":"basic","bcsc-s13-rq031":"basic","bcsc-s13-rq032":"basic","bcsc-s13-rq033":"moderate","bcsc-s13-rq034":"moderate","bcsc-s13-rq035":"moderate","bcsc-s13-rq036":"moderate","bcsc-s13-rq037":"moderate","bcsc-s13-rq038":"moderate","bcsc-s13-rq039":"basic","bcsc-s13-rq040":"moderate"});
const extraDifficulty = Object.freeze({"extra-20261020-q001":"moderate","extra-20261020-q002":"moderate","extra-20261020-q003":"moderate","extra-20261020-q004":"basic","extra-20261020-q005":"moderate","extra-20261020-q006":"moderate","extra-20261020-q007":"moderate","extra-20261020-q008":"basic","extra-20261020-q009":"moderate","extra-20261020-q010":"moderate","extra-20261020-q011":"basic","extra-20261020-q012":"moderate","extra-20261020-q013":"moderate","extra-20261020-q014":"moderate","extra-20261020-q015":"advanced","extra-20261020-q016":"moderate","extra-20261020-q017":"moderate","extra-20261020-q018":"basic","extra-20261020-q019":"moderate","extra-20261020-q020":"basic","extra-20261020-q021":"moderate","extra-20261020-q022":"moderate","extra-20261020-q023":"moderate","extra-20261020-q024":"basic","extra-20261020-q025":"moderate","extra-20261020-q026":"basic","extra-20261020-q027":"moderate","extra-20261020-q028":"moderate","extra-20261020-q029":"moderate","extra-20261020-q030":"moderate","extra-20261020-q031":"moderate","extra-20261020-q032":"basic","extra-20261020-q033":"basic","extra-20261020-q034":"moderate","extra-20261020-q035":"moderate","extra-20261020-q036":"moderate","extra-20261020-q037":"moderate","extra-20261020-q038":"basic","extra-20261020-q039":"moderate","extra-20261020-q040":"moderate","extra-20261020-q041":"basic","extra-20261020-q042":"moderate","extra-20261020-q043":"moderate","extra-20261020-q044":"basic","extra-20261020-q045":"moderate","extra-20261020-q046":"moderate","extra-20261020-q047":"moderate","extra-20261020-q048":"moderate","extra-20261020-q049":"basic","extra-20261020-q050":"basic","extra-20261020-q051":"moderate","extra-20261020-q052":"moderate","extra-20261020-q053":"basic","extra-20261020-q054":"moderate","extra-20261020-q055":"moderate","extra-20261020-q056":"moderate","extra-20261020-q057":"moderate","extra-20261020-q058":"moderate","extra-20261020-q059":"moderate","extra-20261020-q060":"moderate","extra-20261020-q061":"basic","extra-20261020-q062":"basic","extra-20261020-q063":"basic","extra-20261020-q064":"basic","extra-20261020-q065":"basic","extra-20261020-q066":"basic","extra-20261020-q067":"moderate","extra-20261020-q068":"moderate","extra-20261020-q069":"moderate","extra-20261020-q070":"moderate","extra-20261020-q071":"moderate","extra-20261020-q072":"moderate","extra-20261020-q073":"basic","extra-20261020-q074":"moderate","extra-20261020-q075":"moderate","extra-20261020-q076":"moderate","extra-20261020-q077":"moderate","extra-20261020-q078":"basic","extra-20261020-q079":"basic","extra-20261020-q080":"moderate","extra-20261020-q081":"basic","extra-20261020-q082":"moderate","extra-20261020-q083":"basic","extra-20261020-q084":"moderate","extra-20261020-q085":"basic","extra-20261020-q086":"moderate","extra-20261020-q087":"moderate","extra-20261020-q088":"basic","extra-20261020-q089":"moderate","extra-20261020-q090":"moderate","extra-20261020-q091":"basic","extra-20261020-q092":"moderate","extra-20261020-q093":"moderate","extra-20261020-q094":"moderate","extra-20261020-q095":"moderate","extra-20261020-q096":"basic","extra-20261020-q097":"basic","extra-20261020-q098":"moderate","extra-20261020-q099":"moderate","extra-20261020-q100":"moderate","extra-20261020-q101":"basic","extra-20261020-q102":"basic","extra-20261020-q103":"basic","extra-20261020-q104":"moderate","extra-20261020-q105":"moderate","extra-20261020-q106":"moderate","extra-20261020-q107":"moderate","extra-20261020-q108":"moderate","extra-20261020-q109":"basic","extra-20261020-q110":"moderate","extra-20261020-q111":"moderate","extra-20261020-q112":"moderate","extra-20261020-q113":"moderate","extra-20261020-q114":"moderate","extra-20261020-q115":"moderate","extra-20261020-q116":"moderate","extra-20261020-q117":"moderate","extra-20261020-q118":"moderate","extra-20261020-q119":"moderate","extra-20261020-q120":"moderate","extra-20261022-q013":"advanced","extra-20261022-q014":"advanced","extra-20261022-q016":"advanced","extra-20261022-q017":"advanced","extra-20261022-q018":"advanced","extra-20261022-q019":"advanced","extra-20261022-q021":"advanced","extra-20261022-q022":"advanced","extra-20261022-q023":"advanced","extra-20261022-q024":"advanced","extra-20261022-q025":"advanced","extra-20261022-q027":"advanced","extra-20261022-q028":"advanced","extra-20261022-q029":"advanced","extra-20261022-q031":"advanced","extra-20261022-q032":"advanced","extra-20261022-q033":"advanced","extra-20261022-q034":"advanced","extra-20261022-q037":"advanced","extra-20261022-q039":"moderate","extra-20261022-q040":"advanced","extra-20261022-q041":"advanced","extra-20261022-q042":"advanced","extra-20261022-q043":"advanced","extra-20261022-q044":"advanced","extra-20261022-q045":"moderate","extra-20261022-q046":"advanced","extra-20261022-q047":"moderate","extra-20261022-q048":"advanced","extra-20261022-q049":"advanced","extra-20261022-q050":"advanced","extra-20261022-q051":"moderate","extra-20261022-q052":"advanced","extra-20261022-q053":"moderate","extra-20261022-q054":"advanced","extra-20261022-q055":"advanced","extra-20261022-q056":"advanced","extra-20261022-q057":"moderate","extra-20261022-q058":"moderate","extra-20261022-q059":"moderate","extra-20261022-q060":"moderate","extra-20261022-q061":"advanced","extra-20261022-q062":"moderate","extra-20261022-q063":"advanced","extra-20261022-q064":"advanced","extra-20261022-q065":"advanced","extra-20261022-q066":"moderate","extra-20261022-q067":"advanced","extra-20261022-q068":"advanced","extra-20261022-q069":"advanced","extra-20261022-q070":"advanced","extra-20261022-q071":"advanced","extra-20261022-q072":"advanced","extra-20261022-q073":"advanced","extra-20261022-q074":"moderate","extra-20261022-q075":"moderate","extra-20261022-q076":"advanced","extra-20261022-q077":"moderate","extra-20261022-q078":"moderate","extra-20261022-q079":"moderate","extra-20261022-q080":"advanced","extra-20261022-q081":"moderate","extra-20261022-q082":"advanced","extra-20261022-q083":"moderate","extra-20261022-q084":"advanced","extra-20261022-q085":"advanced","extra-20261022-q086":"moderate","extra-20261022-q087":"advanced","extra-20261022-q088":"advanced","extra-20261022-q089":"moderate","extra-20261022-q090":"advanced","extra-20261022-q091":"moderate","extra-20261022-q092":"moderate","extra-20261022-q093":"moderate","extra-20261022-q094":"moderate","extra-20261022-q095":"advanced","extra-20261022-q096":"moderate","extra-20261022-q097":"advanced","extra-20261022-q098":"advanced","extra-20261022-q099":"advanced","extra-20261022-q100":"moderate","extra-20261022-q101":"advanced","extra-20261022-q102":"advanced","extra-20261022-q103":"advanced","extra-20261022-q104":"advanced","extra-20261022-q105":"advanced","extra-20261022-q106":"moderate","extra-20261022-q107":"moderate","extra-20261022-q108":"advanced","extra-20261022-q109":"moderate","extra-20261022-q110":"moderate","extra-20261022-q111":"moderate","extra-20261022-q112":"moderate","extra-20261022-q113":"moderate","extra-20261022-q114":"moderate","extra-20261022-q115":"moderate","extra-20261022-q116":"moderate","extra-20261022-q117":"advanced","extra-20261022-q118":"advanced","extra-20261022-q119":"advanced","extra-20261022-q120":"basic","extra-20261022-q121":"advanced","extra-20261022-q122":"moderate","extra-20261022-q123":"moderate","extra-20261022-q124":"advanced","extra-20261022-q125":"advanced","extra-20261022-q126":"advanced","extra-20261022-q127":"moderate","extra-20261022-q128":"advanced","extra-20261022-q129":"advanced","extra-20261022-q130":"advanced","extra-20261022-q131":"moderate","extra-20261022-q132":"advanced","extra-20261022-q133":"advanced","extra-20261022-q134":"advanced","extra-20261022-q135":"advanced","extra-20261022-q136":"advanced","extra-20261022-q137":"moderate","extra-20261022-q138":"advanced","extra-20261022-q139":"advanced","extra-20261022-q140":"moderate","extra-20261022-q141":"advanced","extra-20261022-q142":"moderate","extra-20261022-q143":"moderate","extra-20261022-q144":"moderate","extra-20261022-q145":"moderate","extra-20261022-q146":"advanced","extra-20261022-q147":"moderate","extra-20261022-q148":"moderate","extra-20261022-q149":"moderate","extra-20261022-q150":"advanced","extra-20261022-q151":"moderate","extra-20261022-q152":"advanced","extra-20261022-q153":"moderate","extra-20261022-q154":"moderate","extra-20261022-q155":"advanced","extra-20261022-q156":"advanced","extra-20261022-q157":"moderate","extra-20261022-q158":"advanced","extra-20261022-q159":"advanced","extra-20261022-q160":"advanced","extra-20261022-q161":"moderate","extra-20261022-q162":"moderate","extra-20261022-q163":"moderate"});
// Filled by apply-textbook.py: the figures of one volume, so a chapter does not wait for all thirteen.
const atlasIndex = Object.freeze({"bcsc-s01":{"file":"assets/atlas/bcsc-s01.json?v=e0756085b1e8d82b","units":28},"bcsc-s02":{"file":"assets/atlas/bcsc-s02.json?v=98663607ed7ef02c","units":12},"bcsc-s03":{"file":"assets/atlas/bcsc-s03.json?v=af8f0ea537299fb4","units":10},"bcsc-s04":{"file":"assets/atlas/bcsc-s04.json?v=96bcdd5d0174ae3e","units":10},"bcsc-s05":{"file":"assets/atlas/bcsc-s05.json?v=62f886a5f2d6cb3e","units":10},"bcsc-s06":{"file":"assets/atlas/bcsc-s06.json?v=94f4cdff88f07d94","units":10},"bcsc-s07":{"file":"assets/atlas/bcsc-s07.json?v=a24dee0e34acda3c","units":10},"bcsc-s08":{"file":"assets/atlas/bcsc-s08.json?v=d166c8b72b4b8274","units":10},"bcsc-s09":{"file":"assets/atlas/bcsc-s09.json?v=2ff014d62cef75e0","units":10},"bcsc-s10":{"file":"assets/atlas/bcsc-s10.json?v=ff9b7303bc03b148","units":10},"bcsc-s11":{"file":"assets/atlas/bcsc-s11.json?v=dc86a13237741585","units":10},"bcsc-s12":{"file":"assets/atlas/bcsc-s12.json?v=4beb5369431b9552","units":14},"bcsc-s13":{"file":"assets/atlas/bcsc-s13.json?v=bddeee23a9ad4e74","units":11}});
window.OphTextbookBridge={
  manifestVersion:"9792de0246dc2e94",
  atlasVolume(id){return Object.hasOwn(atlasIndex,id)?atlasIndex[id]:null;},
  // Reuse the full-volume version that apply-layout.py generated for quiz fallback.
  practiceVersion(id){
    const version=this.bookVersion('content/textbook-depth/'+id+'.json');
    return version&&version+'-'+this.manifestVersion+'-p1';
  },
  quizIndex(id){return QUIZ_INDEX.find(p=>p.bookId===id);},
  bookVersion(path){return QUIZ_INDEX.find(p=>p.fallback?.startsWith(path+'?v='))?.fallback.split('?v=')[1];},
  difficultyNote(id,pool='book'){
    const ratings=pool==='extra'?extraDifficulty:bcscDifficulty;
    return coreDifficultyNote({difficulty:ratings[id]});
  },
  read(kind,id){const key='textbook:'+kind+':'+id;return textbookEntry(key,entries[key])||null;},
  all(){return Object.fromEntries(Object.entries(entries).filter(([key])=>key.startsWith('textbook:')));},
  write(kind,id,value){
    const key='textbook:'+kind+':'+id;
    // A new draft replaces the previous choice in this same record. Keep its submitted
    // result until the learner confirms a new answer, even across reloads or exports.
    const old=entries[key],lastSubmittedChoice=old?.revealed?old.choice:old?.lastSubmittedChoice;
    const valid=textbookEntry(key,{...value,lastSubmittedChoice,at:now()});
    if(!valid)throw Error('原文書進度格式無效');
    put(key,valid);
  },
  activityChanged(){studyActivityChanged();},
  rememberLocation(){rememberWorkspace();},
  saveStatus(){return document.getElementById('save-status')?.textContent||'';}
};
// Replay validated reader events through the same validators, weekly
// accounting and award rules. A journal is retired only after a durable save.
function resumeTextbook(){
  if(SPEC.id!=='oph')return false;
  const early=window.OphEarlyReader;
  let s;
  const drafts=new Map(),prefix=SPEC.storePrefix+'reader-journal-v1:';
  try{
    s=window.localStorage;
    for(const key of Object.keys(s||{})){
      if(!key.startsWith(prefix)||!deviceSettings().autosave)continue;
      const doc=readJSON(s,key);
      if(doc?.generation===deviceGeneration&&Array.isArray(doc.events))
        drafts.set(key,{doc,raw:JSON.stringify(doc)});
    }
  }catch{}
  if(early&&early.pending.generation===deviceGeneration)
    drafts.set(early.key,{doc:early.pending,raw:JSON.stringify(early.pending)});
  let modified=false;
  if(drafts.size){
    const rows=new Map(QUIZ_INDEX.filter(p=>p.bankKind==='bcsc').flatMap(p=>p.rows));
    const events=[...drafts.values()].flatMap(({doc})=>doc.events.filter((e,i,list)=>{
      if(!Array.isArray(e)||typeof e[0]!=='string'||!studyISO(e[1]?.at))return false;
      if(!e[0].startsWith('study:srs:book:'))return true;
      const id=e[0].split(':').pop(),v=e[1],next=list[i+1];
      // A grade changes the plan on a prior attempt. A new attempt must
      // be paired with its actual submitted answer in this same journal.
      if(v.attempt?.correct&&v.attempt?.rated)return true;
      if(next?.[0]!=='textbook:question:'+id||next[1]?.revealed!==true||!studyISO(next[1].at))return false;
      const answer=textbookEntry(next[0],next[1]);
      return answer&&v.attempt?.correct===(answer.choice===rows.get(id))&&!(entries[next[0]]?.at>answer.at);
    }))
      .sort((a,b)=>Date.parse(a[1].at)-Date.parse(b[1].at));
    for(const [key,v] of events){
      const study=key.startsWith('study:srs:book:');
      const value=study?studyEntry(key,v):textbookEntry(key,v);
      if(!value)continue;
      const id=key.split(':').pop(),old=entries[key];
      if((study||key.startsWith('textbook:question:'))&&!rows.has(id))continue;
      const same=study&&old?.attempt?.id===value.attempt.id;
      if(old&&(old.at>value.at||old.at===value.at&&!(same&&!old.attempt.rated&&value.attempt.rated)))continue;
      if(study){
        if(!same&&value.attempt.correct&&value.attempt.rated)continue;
        if(old&&value.answerCount<old.answerCount)continue;
        const wasDue=srsDueNow(old,Date.parse(value.attempt.at));
        if(!same&&(!old||wasDue)){
          const award=window.OphProjectCore.award(entries,'question',value.attempt.at,
            {pool:'book',id,correct:value.attempt.correct,wasDue});
          if(award)entries[award.key]=award.value;
        }
      }else weeklySubmit(key,value);
      entries[key]=value;
      modified=true;
    }
    if(modified)changed();
    if(!modified||saveLocal()){
      for(const [key,{raw}] of drafts)try{if(s?.getItem(key)===raw)s.removeItem(key);}catch{}
    }
  }
  if(!early)return false;
  window.OphEarlyReader=null;
  for(const [key,value] of early.values){
    if(entries[key]?.at>value.at)return false;
  }
  if(early.waiting||early.pending.generation!==deviceGeneration||!early.target.isConnected||
     early.target!==document.getElementById('textbook-root')||parseRoute(window.location.hash)?.tab!=='textbook')return false;
  // Keep the live reader, focus, in-flight downloads, and the SRS attempt token.
  S.tab='textbook';
  $('#nav').innerHTML=navMarkup();
  $('#section-label').textContent=navs.find(n=>n[0]===S.tab)[2];
  layoutChrome();
  syncPracticeHash();
  window.OphWritten?.bindContainer?.($('#main'));
  early.adopt();
  if(early.lastInput&&Date.now()-early.lastInput<STUDY_IDLE_MS)studyActivity({});
  return true;
}
/* textbook-bridge:end */
/* study-bridge:start */
function studyISO(s){try{return typeof s==='string'&&new Date(s).toISOString()===s;}catch(_){return false;}}
function studyPlanValid(p){return !!p&&typeof p==='object'&&!Array.isArray(p)&&Number.isInteger(p.step)&&p.step>=-1&&p.step<=4&&studyISO(p.dueAt)&&['again','hard','good','easy'].includes(p.rating)&&Number.isSafeInteger(p.reviewCount)&&p.reviewCount>=1&&Number.isSafeInteger(p.lapses)&&p.lapses>=0&&p.lapses<=p.reviewCount&&(p.rating==='again'?p.step===-1:p.rating==='hard'?p.step===0:p.rating==='easy'?p.step>=1:p.step>=0);}
function studyEntry(key,v){
 if(!key.startsWith('study:srs:'))return undefined;
 if(!/^study:srs:[a-z][a-z0-9-]{0,31}:[A-Za-z0-9][A-Za-z0-9_-]{0,119}$/.test(key)||!v||typeof v!=='object'||Array.isArray(v)||v.version!==1||!studyISO(v.at)||!Number.isSafeInteger(v.answerCount)||v.answerCount<1)return null;
 const a=v.attempt,p=v.plan;
 if(!a||typeof a!=='object'||typeof a.id!=='string'||a.id.length>100||!a.id||!studyISO(a.at)||typeof a.correct!=='boolean'||typeof a.rated!=='boolean'||p!==null&&!studyPlanValid(p)||a.rated&&!p||!a.correct&&(!a.rated||p?.rating!=='again')||p&&p.reviewCount>v.answerCount)return null;
 return {version:1,at:v.at,answerCount:v.answerCount,attempt:{id:a.id,at:a.at,correct:a.correct,rated:a.rated},plan:p?{step:p.step,dueAt:p.dueAt,rating:p.rating,reviewCount:p.reviewCount,lapses:p.lapses}:null};
}
function studyClockNow(){return typeof window.OphStudy?.now==='function'?window.OphStudy.now():Date.now();}
function srsDueNow(v,nowMs=studyClockNow()){return !!(v&&studyPlanValid(v.plan)&&Date.parse(v.plan.dueAt)<=nowMs);}
function srsWeakEntry(v){return !!(v&&(v.attempt?.correct===false||['again','hard'].includes(v.plan?.rating)));}
function studyPage(){if(SPEC.id!=='oph'&&!D.questions.length)return heading('SPACED REVIEW','今日複習','先有效作答，再評熟悉度。答錯提早重練，答對並熟悉才延長間隔；看過解析不等於已學會。')+pendingCard('今日複習');return heading('SPACED REVIEW','今日複習','先有效作答，再評熟悉度。答錯提早重練，答對並熟悉才延長間隔；看過解析不等於已學會。')+'<section id="study-root" aria-label="間隔複習與學習進度"><p role="status">正在讀取複習清單…</p></section>';}
window.OphStudyBridge={
 read(key){return studyEntry(key,entries[key])||null;},
 save(key,value){const valid=studyEntry(key,value);if(!valid)throw Error('複習紀錄格式無效');entries[key]=valid;changed();},
 remove(key){if(/^study:srs:[a-z][a-z0-9-]{0,31}:[A-Za-z0-9][A-Za-z0-9_-]{0,119}$/.test(key)&&Object.prototype.hasOwnProperty.call(entries,key)){delete entries[key];changed();}},
 shared(){return D.questions.map(q=>({pool:'shared',id:q.id,title:q.stem,pastExam:!!q.pastExam}));},
 open(pool,id,mode){window.OphStudy?.leave();if(pool==='shared'){if(D.questions.some(q=>q.id===id)){const rec=entries['study:srs:shared:'+id],qMode=mode==='due'&&srsDueNow(rec)?'due':(mode==='weak'||mode==='srs-weak')&&srsWeakEntry(rec)?'srs-weak':'all';startQuiz('all',qMode,id);}}else if(pool==='book')openRoute('#textbook-'+id);else if(pool==='extra')openRoute('#textbook-extra-'+id);else if(pool==='cram'){window.OphCram?.openCard?.(id);openRoute('#tab-cram');}else if(pool==='atlas'){const m=String(id||'').match(/^(atlas-s(0[1-9]|1[0-3])-(?:0[1-9]|[1-9]\d))-(?:case|recall|item)(?:-\d+)?$/);if(m){const h='#textbook-atlas-bcsc-s'+m[2]+'-'+m[1];window.OphTextbookAtlas?.focusItem?.(id);window.history?.replaceState?.(null,'',h);openRoute(h);}}else if(pool==='written'){window.OphWritten?.openQuestion?.(id,mode);openRoute('#written-'+id);}},
 refresh(pool){if(pool==='shared'&&S.tab==='quiz')render();else if(pool==='cram'&&S.tab==='cram')window.OphCram?.refresh?.();else if(pool==='atlas'&&S.tab==='textbook')window.OphTextbook?.refresh?.();else if(pool==='written'){window.OphWritten?.refresh?.();if(S.tab==='quiz')render();}}
};
/* study-bridge:end */
function mapPage(){return '<section id="knowledge-map-root" class="km-shell" aria-label="知識地圖"><p class="km-loading" role="status">正在載入知識地圖…</p></section>';}
function schedulePage(){setTimeout(()=>window.OphSchedule?.mount(document.getElementById('schedule-root')),0);return heading('','考試時程','報名截止、筆試與面試，按日期整理。')+'<section id="schedule-root" aria-label="考試時程"><p role="status">正在讀取時程…</p></section>';}
function render(){window.OphStudy?.context(S.tab==='quiz'&&question()?'shared':null,S.tab==='quiz'&&question()?question().id:null);const active=navs.find(n=>n[0]===S.tab);$('#nav').innerHTML=navMarkup();$('#section-label').textContent=active[2];if(waitForCoursePart())return;$('#main').setAttribute('data-view',S.tab);layoutChrome();$('#main').innerHTML=({schedule:schedulePage,notebook,today:todayPage,originals,quiz:quizPage,learn,interview,workshop,plan,progress,tutor:()=>(setTimeout(()=>window.OphTutor?.mount(document.getElementById('tutor-root')),0),heading('','蘇格拉底家教','一次問一題，帶你把一個主題真的學會。回答來自你 Mac 上的 Claude Code（自己的 Claude 訂閱）。')+'<section id="tutor-root" class="tutor-root" aria-label="蘇格拉底家教"><p class="small" role="status">正在載入家教…</p></section>'),pbl:pblPage,workflow:workflowPage,map:mapPage,links:linksPage,sync:syncPage,advanced:advancedPage,cram:cramPage,project:projectPage,textbook:textbookPage,study:studyPage})[S.tab]();if(S.tab==='advanced')window.OphAdvanced?.mount(document.getElementById('advanced-root'));if(S.tab==='interview')$('#main').innerHTML+=projectOralPanel();if(S.tab==='project')window.OphProject?.mount(document.getElementById('project-root'));syncPracticeHash();if(S.tab==='cram'&&window.OphCram)window.OphCram.mount(document.getElementById('cram-root'));window.OphWritten?.bindContainer?.($('#main'));if(S.tab==='map'&&window.OphKnowledgeMap)window.OphKnowledgeMap.mount(document.getElementById('knowledge-map-root'),{specialty:SPEC.id,specialtyLabel:SPEC.label,appTitle:SPEC.appTitle,selectedNodeId:S.mapNode||'',nodeId:S.mapNode||'',explicitRoute:Boolean(S.mapRouteExplicit),topics:D.topics,questions:D.questions,interview:D.interview,pbl:D.pbl,workflows:D.workflows,openRoute,switchTab,tabAllowed,onSelectNode(id){S.mapNode=id||'';S.mapRouteExplicit=true;syncPracticeHash();}});if(S.tab==='textbook'&&window.OphTextbook)window.OphTextbook.mount(document.getElementById('textbook-root'));if(S.tab==='study'&&window.OphStudy)window.OphStudy.mount(document.getElementById('study-root'));}
function pauseTimer(){if(S.deadline)projectTimer('pause');if(S.deadline)S.seconds=Math.max(0,Math.ceil((S.deadline-Date.now())/1000));S.deadline=null;}
function chooseInterview(id){if(!D.interview.some(i=>i.id===id))return;if(S.deadline)pauseTimer();S.deadline=null;S.interview=id;S.seconds=currentInterview().durationSeconds;S.followup=0;switchTab('interview');}
document.addEventListener('click',e=>{layoutDismiss(e);const b=e.target.closest('[data-action]');if(!b||b.disabled)return;if(SPEC.id==='oph'&&b.dataset.action?.startsWith('weekly-')){weeklyPlanAction(b.dataset.action,b.dataset.value,b);return;}const a=b.dataset.action,v=b.dataset.value;if(window.OphProject?.action(a,v,b))return;switch(a){
case'spec-toggle':case'top-menu':case'more-toggle':case'today-new':case'today-core-quiz':case'spec-quiz-mode':case'quiz-clear-filters':case'retry-textbook':case'quiz-bank':case'quiz-bank-open':case'quiz-adv-answer':case'quiz-adv-reveal':case'quiz-adv-retry':case'quiz-adv-retry-load':case'quiz-adv-shuffle':case'quiz-adv-reset-shown':case'quiz-adv-more':case'quiz-hard-timed':case'quiz-hard-deepdives':case'quiz-adv-open-source':layoutAction(a,v,b);break;
case'nav-toggle':{const rail=$('.rail'),open=!rail.classList.contains('nav-open');rail.classList.toggle('nav-open',open);$('#nav-toggle').setAttribute('aria-expanded',String(open));break;}
case'tab':switchTab(v);break;
case'original-search':S.originalQuery=$('#original-search').value;S.originalScope=$('#original-scope').value;S.originalResultPage=0;render();break;
case'original-clear':S.originalQuery='';S.originalResultPage=0;S.originalFocus=0;render();break;
case'original-page':S.originalPage=Math.max(0,Number(v));S.originalFocus=0;render();$('#original-content')?.scrollIntoView({block:'start'});break;
case'original-results-page':S.originalResultPage=Math.max(0,Number(v));render();break;
case'original-open':{const [n,line]=v.split(':').map(Number);S.original=n;S.originalPage=Math.floor((line-1)/120);S.originalFocus=line;S.originalQuery='';switchTab('originals');break;}
case'notebook-reset':S.search='';S.searchChapter='all';render();break;
case'notebook-search':S.search=$('#notebook-search').value;S.searchChapter=$('#notebook-chapter').value;render();break;
case'use-model':if(currentInterview())appendToInterview(S.interview,currentInterview().answer,'通用回答架構');break;
case'use-sample':appendToInterview(S.interview,D.interviewSamples?.answers?.[S.interview]?.[+v]||'','示範回答：'+(D.interviewSamples?.versions?.[+v]?.label||''));break;
case'use-short':if(currentInterview())appendToInterview(S.interview,currentInterview().shortAnswer||'','短版口稿');break;
case'workshop-mode':if(['stories','evidence','sources'].includes(v)){S.workshop=v;switchTab('workshop');}break;
case'story-select':if(D.storySeeds.some(x=>x.id===v)){S.story=v;S.storyTarget=null;render();}break;
case'evidence-select':if(D.evidenceSeeds.some(x=>x.id===v)){S.evidence=v;render();}break;
case'course-task':if(v==='ask-back')chooseInterview(v);else if(['stories','evidence'].includes(v)){S.workshop=v;switchTab('workshop');}break;
case'send-story':{const seed=D.storySeeds.find(x=>x.id===S.story);if(!seed||!D.interview.length)break;const value=storyValue(),tid=S.storyTarget||seed.interviewIds?.[0]||D.interview[0].id;appendToInterview(tid,storyOutline(value),value.title||seed.title);break;}
case'send-evidence':{const seed=D.evidenceSeeds.find(x=>x.id===S.evidence);if(!seed||!D.interview.length)break;const value=evidenceValue(),tid=v||seed.interviewId||D.interview[0].id;appendToInterview(tid,evidenceOutline(value),(value.confirmed?'已自行核對':'待核對')+' · '+(value.title||seed.title));break;}

case'confidence':S.confidence=Number(v);render();break;
case'submit':{const q=question();if(!q||S.selected===null||S.round[q.id])return;const value={choice:S.selected,correct:S.selected===q.correctIndex,confidence:S.confidence,at:now()};S.round[q.id]=value;weeklyTimedWrite(q.id,()=>put('q:'+q.id,{choice:value.choice,correct:value.correct}),weeklyCoreShown);putMeta('q:'+q.id,{confidence:S.confidence});window.OphStudy?.commit('shared',q.id,value.correct);render();break;}
case'prev':moveQuestion(S.qi-1);break;
case'next':moveQuestion(S.qi+1);break;
case'jump':moveQuestion(Number(v));break;
case'finish':{const answered=S.ids.filter(id=>S.round[id]);const n=answered.filter(id=>S.round[id].correct).length;toast(`本輪已答 ${answered.length} / ${S.ids.length} 題，答對 ${n} 題。未作答題目可稍後補練。`);switchTab('progress');break;}
case'retry':window.OphStudy?.leave();delete S.round[question().id];S.selected=null;S.confidence=0;render();break;
case'all':quizDifficulty='all';startQuiz();break;
case'wrong':startQuiz('all','wrong');break;
case'practice-one':startQuiz('all','all',v);break;
case'practice-topic':startQuiz(v);break;
case'coverage-focus':e.preventDefault?.();coverageFocus(v);break;
case'learn-topic':if(!D.topics.some(t=>t.id===v))return;S.learn=v;S.learnExpandAll=true;S.learnDigest=false;S.recall=false;switchTab('learn');break;
case'topic-done':put('topic:'+v,{done:!entries['topic:'+v]?.done});render();break;
case'recall':if(v==='expand'){S.recall=false;S.learnExpandAll=true;S.learnDigest=false;}else if(v==='digest'){S.recall=false;S.learnExpandAll=true;S.learnDigest=true;}else if(v==='on'){S.recall=true;S.learnExpandAll=false;S.learnDigest=false;}else{S.recall=false;S.learnExpandAll=false;S.learnDigest=false;}S.revealed.clear();render();break;
case'reveal':S.revealed.has(v)?S.revealed.delete(v):S.revealed.add(v);render();break;
case'memory-check':{const [tid,idx]=v.split('|'),k='memory:'+tid+':'+idx;putMeta(k,{mastered:!meta[k]?.mastered});render();break;}
case'recall-rating':{const [key,rating]=v.split('|');putMeta('recall:'+key,{mastered:rating==='true'});render();break;}
case'interview':chooseInterview(v);break;
case'timer':if(!currentInterview())break;if(S.deadline)pauseTimer();else{if(!S.seconds)S.seconds=currentInterview().durationSeconds;S.deadline=Date.now()+S.seconds*1000;projectTimer('start');}render();break;
case'timer-reset':projectTimer('reset');S.deadline=null;if(!currentInterview())break;S.seconds=currentInterview().durationSeconds;render();break;
case'followup':if(currentInterview()?.followups?.length){S.followup=(S.followup+1)%currentInterview().followups.length;render();}break;
case'iv-done':if(!currentInterview())break;updateIv({practiced:true});render();toast('已更新這輪演練。');break;
case'iv-next':if(D.interview.length)chooseInterview(D.interview[(D.interview.findIndex(i=>i.id===S.interview)+1)%D.interview.length].id);break;
case'export':exportProgress();break;
case'import':$('#import-file').click();break;
default:practiceAction(a,v,b);break;
}});
document.addEventListener('change',e=>{const el=e.target;if(window.OphProject?.change(el))return;if(layoutChange(el))return;if(practiceChange(el))return;if(el.id==='original-book'){S.original=Number(el.value);S.originalPage=0;S.originalFocus=0;render();return;}if(el.id==='original-scope'){S.originalScope=el.value;return;}if(el.id==='notebook-chapter'){S.searchChapter=el.value;S.search=$('#notebook-search').value;render();return;}if(el.id==='story-target'){if(D.interview.some(i=>i.id===el.value))S.storyTarget=el.value;}else if(el.classList.contains('story-quality')){const quality=[...(storyValue().quality||[0,0,0,0])];quality[Number(el.dataset.index)]=Number(el.value);putMeta('story:'+S.story,{quality});}else if(el.id==='evidence-confirmed'){putMeta('evidence:'+S.evidence,{confirmed:el.checked});$('#evidence-status').textContent=el.checked?'已依你記錄的版本與日期自行核對。':'尚未核對，送入演練時會標示「待核對」。';}else if(el.name==='answer'){S.selected=Number(el.value);render();}else if(el.id==='topic-filter')startQuiz(el.value,S.mode);else if(el.id==='mode-filter')startQuiz(S.topic,el.value);else if(el.id==='error-reason')putMeta('q:'+question().id,{reason:el.value});else if(el.classList.contains('rating')){const r=[...ivEntry().ratings];r[Number(el.dataset.index)]=el.checked;updateIv({ratings:r});$('#rating-feedback').innerHTML=ratingText(currentInterview(),r);}else if(el.id==='on-call'){S.onCall=el.checked;render();}else if(el.classList.contains('day-check')){put('day:'+el.dataset.date,{done:el.checked});render();}else if(el.classList.contains('checklist'))putMeta('checklist:'+el.dataset.key,{done:el.checked});});
document.addEventListener('input',e=>{const el=e.target;if(window.OphProject?.input(el))return;if(layoutInput(el,e))return;if(practiceInput(el))return;if(el.id==='original-search'){S.originalQuery=el.value;return;}if(el.id==='notebook-search'){S.search=el.value;return;}if(updateWorkshopInput(el))return;if(el.id==='reflection')putMeta('q:'+question().id,{note:el.value});else if(el.id==='iv-draft'){updateIv({draft:el.value});$('#draft-count').textContent=el.value.length+' 字';}else if(el.id==='iv-followup')putMeta('followup:'+S.interview+':'+S.followup,{note:el.value});else if(el.id==='iv-improve')putMeta('interview:'+S.interview,{note:el.value});});
setInterval(()=>{if(!S.deadline||!currentInterview())return;S.seconds=Math.max(0,Math.ceil((S.deadline-Date.now())/1000));if(S.tab==='interview'){$('#timer').textContent=formatTime(S.seconds);$('#timer').setAttribute('aria-label','剩餘 '+S.seconds+' 秒');$('#timer-ring').style.setProperty('--ratio',S.seconds/currentInterview().durationSeconds*100+'%');}if(S.seconds===0){projectTimer('finish');S.deadline=null;if(S.tab==='interview'){$('#timer-ring').classList.add('finished');$('#timer-toggle').textContent='再練一次';$('#timer-notice').textContent='時間到。先收好最後一句，再檢查是否直接回答問題。';}toast('口述時間到，現在回看這輪的表達。');}},250);
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
function exportProgress(){const payload={format:SPEC.exportFormat,exportedAt:now(),entries,meta:exportMeta()};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=SPEC.exportName+day+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);dirty=false;$('.topbar').classList.remove('is-dirty');$('#save-status').textContent='已啟動下載。請確認進度檔已保存；下次開啟 App 時匯入即可。';toast('已匯出進度與文字草稿。');}
function validDate(v){return typeof v==='string'&&Number.isFinite(Date.parse(v))?v:'1970-01-01T00:00:00.000Z';}
function validateEntry(key,v){const study=studyEntry(key,v);if(study!==undefined)return study;const textbook=textbookEntry(key,v);if(textbook!==undefined)return textbook;const project=projectEntry(key,v);if(project!==undefined)return project;const weekly=weeklyEntry(key,v);if(weekly!==undefined)return weekly;const extra=practiceEntry(key,v);if(extra!==undefined)return extra;if(!v||typeof v!=='object'||Array.isArray(v))return null;const at=validDate(v.at);if(key.startsWith('q:')){const q=D.questions.find(q=>q.id===key.slice(2));return q&&Number.isInteger(v.choice)&&v.choice>=0&&v.choice<q.options.length?{choice:v.choice,correct:v.choice===q.correctIndex,at}:null;}if((key.startsWith('topic:')&&D.topics.some(t=>t.id===key.slice(6)))||(key.startsWith('day:')&&D.plan.some(p=>p.date===key.slice(4))))return typeof v.done==='boolean'?{done:v.done,at}:null;if(key.startsWith('interview:')&&D.interview.some(i=>i.id===key.slice(10))&&typeof v.draft==='string'&&v.draft.length<=12000&&Array.isArray(v.ratings)&&v.ratings.length===5&&v.ratings.every(x=>typeof x==='boolean')&&typeof v.practiced==='boolean')return {draft:v.draft,ratings:v.ratings,practiced:v.practiced,at};return null;}
function validateMeta(key,v){const project=projectMeta(key,v);if(project!==undefined)return project;const extra=practiceMeta(key,v);if(extra!==undefined)return extra;if(!v||typeof v!=='object'||Array.isArray(v))return null;const work=validateWorkshop(key,v,validDate(v.at));if(work)return work;const at=validDate(v.at),text=(s,max)=>typeof s==='string'?s.slice(0,max):'';if(key.startsWith('q:')&&D.questions.some(q=>q.id===key.slice(2)))return {at,confidence:[0,1,2,3].includes(v.confidence)?v.confidence:0,note:text(v.note,2000),reason:text(v.reason,60)};if(key.startsWith('interview:')&&D.interview.some(i=>i.id===key.slice(10)))return {at,note:text(v.note,2000)};if(key.startsWith('followup:')&&D.interview.some(i=>i.followups.some((_,n)=>key==='followup:'+i.id+':'+n)))return {at,note:text(v.note,3000)};if(key.startsWith('recall:')&&D.topics.some(t=>t.sections.some((_,n)=>key==='recall:'+t.id+':'+n))&&typeof v.mastered==='boolean')return {at,mastered:v.mastered};if(key.startsWith('memory:')&&D.topics.some(t=>t.chapter&&/^memory:[a-z0-9-]+:\d+$/.test(key)&&key.startsWith('memory:'+t.id+':')&&Number(key.slice(8+t.id.length))<8)&&typeof v.mastered==='boolean')return {at,mastered:v.mastered};if(key.startsWith('checklist:')&&[['before',D.dayBeforeChecklist],['exam',D.examDayChecklist]].some(([name,items])=>items.some((_,n)=>key==='checklist:'+name+':'+n))&&typeof v.done==='boolean')return {at,done:v.done};return null;}
function mergeProgress(payload){window.OphStudy?.leave();if(!payload||!SPEC.formats.includes(payload.format)||!payload.entries||typeof payload.entries!=='object'||Array.isArray(payload.entries))throw Error('請選擇本 App 匯出的進度 JSON 檔。');let {count,skipped}=mergeAnswerEntries(payload.entries,true);if(payload.meta&&typeof payload.meta==='object'&&!Array.isArray(payload.meta))for(const [key,v] of Object.entries(payload.meta)){const value=validateMeta(key,v);if(value){if(!meta[key]||Date.parse(value.at)>=Date.parse(meta[key].at)){meta[key]=value;count++;}}else skipped++;}S.round=Object.create(null);S.selected=null;S.confidence=0;changed();render();return {count,skipped};}
$('#import-file').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{const payload=JSON.parse(await file.text());if((Object.keys(entries).length||Object.keys(meta).length)&&!window.confirm('將合併進度；同一項目保留時間較新的版本。繼續？'))return;const result=mergeProgress(payload);toast(`已合併 ${result.count} 筆記錄${result.skipped?'，略過 '+result.skipped+' 筆無效資料':''}。`);}catch(e){toast(e instanceof SyntaxError?'無法讀取 JSON，請確認選擇的是進度檔。':e.message);}finally{e.target.value='';}});
if(resumeTextbook())return;
render();
})();
});
} else { document.currentScript.onerror(); }
