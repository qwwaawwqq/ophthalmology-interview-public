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
