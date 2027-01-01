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
