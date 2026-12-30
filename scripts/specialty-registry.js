/* specialty-registry:start */
// Specialty registry. Picks the active specialty from ?s= (missing or unknown means oph) and exposes
// window.OphSpecialty before the app boots. Injected inline by scripts/apply-enrichment.py as the
// script element with id specialty-boot; it must keep that attribute because the build rewrites
// every attribute-less script element. Never write a literal script tag in this file.
// The oph entry keeps the original storage keys, sync file, formats and export name byte-identical.
(function(w){
  'use strict';
  const other=(id,label,exportName)=>({id,label,appTitle:label+'甄選練習室',storePrefix:id+'-prep:',stateKey:id+'-prep:progress-v1',syncFile:'progress-'+id+'.json',formats:[id+'-prep-progress-v1'],exportFormat:id+'-prep-progress-v1',defaultRepo:'ophthalmology-progress',exportName,dataId:'course-data-'+id,contentBase:'content/'+id+'/',query:'?s='+id});
  const list=[
    {id:'oph',label:'眼科',appTitle:'眼科甄選練習室',storePrefix:'oph-prep:',stateKey:'oph-prep:progress-v3',syncFile:'progress.json',formats:['ophthalmology-prep-progress-v1','ophthalmology-prep-progress-v2','ophthalmology-prep-progress-v3'],exportFormat:'ophthalmology-prep-progress-v3',defaultRepo:'ophthalmology-progress',exportName:'Ophthalmology_Progress_',dataId:'course-data',contentBase:'content/',query:''},
    other('ent','耳鼻喉科','ENT_Progress_'),
    other('rad','放射診斷科','Radiology_Progress_'),
    other('nm','核子醫學科','NuclearMedicine_Progress_'),
    other('neuro','神經內科','Neurology_Progress_')
  ];
  const REG=Object.create(null);
  for(const s of list){Object.freeze(s.formats);REG[s.id]=Object.freeze(s);}
  let key='oph';
  try{const q=new URLSearchParams(w.location&&w.location.search||'').get('s');if(q&&Object.prototype.hasOwnProperty.call(REG,q))key=q;}catch(_){key='oph';}
  w.OphSpecialties=Object.freeze(REG);
  w.OphSpecialty=REG[key];

  // Lazy content must fail visibly instead of waiting forever. The limit is the time without any
  // new data, so a slow connection that still makes progress is never cut off.
  w.OphFetch=function(url,options,idleMs,onBody){
    if(typeof AbortController!=='function'||typeof setTimeout!=='function')return fetch(url,options);
    const control=new AbortController();
    let timer,stalled=false;
    const done=()=>clearTimeout(timer);
    const wait=()=>{done();timer=setTimeout(()=>{stalled=true;control.abort();},idleMs||15000);};
    const fail=error=>{
      done();
      if(!stalled)throw error;
      const late=new Error('連線逾時，請檢查網路後重試。');
      late.name='TimeoutError';
      throw late;
    };
    wait();
    return fetch(url,{...options,signal:control.signal}).then(response=>{
      if(!response.ok){done();return response;}
      // For readers that track body progress, headers alone do not renew the timer.
      if(!onBody)wait();
      return {ok:true,status:response.status,headers:response.headers,async json(){
        try{
          const reader=response.body?.getReader?.();
          if(!reader)return await response.json();
          const parts=[];
          for(;;){
            const {done:end,value}=await reader.read();
            if(end)break;
            if(onBody&&!value?.byteLength)continue;
            parts.push(value);
            wait();
            onBody?.();
          }
          return JSON.parse(await new Blob(parts).text());
        }catch(error){return fail(error);}
        finally{done();}
      }};
    },fail);
  };

  // A classic script works both on GitHub Pages and when opening a local copy via file://.
  // Only the selected registry entry can determine the URL, never the raw query parameter.
  w.OphLoadSpecialty=function(manifest,start){
    const spec=REG[key];
    const main=document.getElementById('main');
    const home=document.createElement('a');
    home.href='?s=oph';
    home.textContent='回眼科';
    function failed(){
      main.innerHTML='<p role="alert">教材載入失敗。請檢查網路或本機教材檔案後重試。</p>';
      const retry=document.createElement('button');
      retry.className='btn';
      retry.textContent='重新載入';
      retry.addEventListener('click',()=>w.location.reload());
      main.append(retry,' ',home);
    }
    if(key==='oph'||!/^[a-f0-9]{64}$/.test(manifest?.assetSha256)||
       !/^sha256-[A-Za-z0-9+/]{43}=$/.test(manifest?.integrity))return failed();
    main.innerHTML='<p role="status">正在載入'+spec.label+'教材…</p>';
    main.append(home);
    // A stalled script reports neither load nor error. Offer a reload, and still start if it arrives.
    const slow=typeof setTimeout==='function'?setTimeout(()=>{
      const note=document.createElement('p');
      note.setAttribute('role','alert');
      note.textContent='載入時間較長。可以繼續等候，或檢查網路後重新載入。';
      const reload=document.createElement('button');
      reload.className='btn';
      reload.textContent='重新載入';
      reload.addEventListener('click',()=>w.location.reload());
      main.append(note,reload);
    },20000):0;
    const settled=()=>{if(slow)clearTimeout(slow);};
    const script=document.createElement('script');
    script.src='assets/specialty/'+spec.id+'.js?v='+manifest.assetSha256;
    // Local files have opaque origins and cannot use cross-origin integrity checks.
    if(w.location.protocol!=='file:')script.integrity=manifest.integrity;
    script.onerror=()=>{settled();failed();};
    script.onload=()=>{
      settled();
      const asset=w.OphSpecialtyAsset;
      delete w.OphSpecialtyAsset;
      if(!Array.isArray(asset)||asset[0]!==spec.id||asset[1]!==manifest.assetSha256)return failed();
      let data;
      try{data=JSON.parse(asset[2]);}catch(_){return failed();}
      if(!Array.isArray(data?.topics)||!Array.isArray(data.questions)||!Array.isArray(data.interview))return failed();
      start(data);
    };
    document.head.append(script);
  };
})(typeof window!=='undefined'?window:globalThis);
/* specialty-registry:end */
