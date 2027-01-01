// The page, the two app scripts and the BCSC reader can finish in any order.
(function(w){
  const assets=/* startup-assets */{};
  const ready=new Map(), retried=new Set();
  const deep=w.OphTextbookWarm?.size>0, hash=location.hash;
  let onFirstReady,mountTools,started=false,failed=false;
  const available=name=>name==='reader'?!!w.OphTextbook:ready.has(name);
  const current=()=>deep&&location.hash===hash;
  function showFailure(){
    const message=document.getElementById('app-status');
    if(message&&!started&&failed)message.textContent='啟動資料載入失敗。請確認網路或本機檔案後重試。';
  }
  function recover(name){
    if(!current()||available(name)||retried.has(name))return false;
    retried.add(name);
    request(name,true);
    return true;
  }
  function request(name,backup=false){
    const [src,version]=assets[name], script=document.createElement('script');
    // The reader can recover on an independent, immutable path with
    // exactly the original integrity requirement and relative asset base.
    script.async=true;
    script.fetchPriority=!backup&&w.OphChapterSeed?'low':'high';
    script.src=backup?(name==='reader'&&w.OphReaderMirror||src+'&retry=1'):src;
    if(name==='reader')script.integrity=w.OphReaderIntegrity;
    else script.dataset.version=version;
    script.onerror=()=>error(name,backup);
    document.head.append(script);
  }
  function error(name,backup=false){
    if(available(name)||started&&name!=='reader')return;
    if(!backup&&recover(name))return;
    // A late failure must not erase a healthy page or restart the app.
    if(name!=='reader'){failed=true;showFailure();}
  }
  function run(){
    if(!mountTools||started||!ready.has('course')||!ready.has('start'))return;
    started=true;
    ready.get('course')();
    // Bind the script elements before the first render can request an atlas or a written prompt.
    mountTools();
    ready.get('start')();
  }
  let requested=false;
  function load(){
    if(requested)return;
    requested=true;
    const start=()=>{request('start');request('course');};
    // On a direct chapter the reader can already grade from the same two
    // responses. Give them a short head start, without another fetch.
    const seed=w.OphChapterSeed, parts=w.OphTextbookWarm;
    if(!seed?.request||!current()||hash!==seed.hash||parts.size!==2||typeof parts.get!=='function'||
       document.visibilityState==='hidden')return start();
    const {id,volume,manifestVersion}=seed;
    const chapter=hash==='#textbook-'+id?id+'-ch001':hash.slice('#textbook-'.length).replace(/-u\d{2}$/,'');
    const version=volume+'-'+manifestVersion;
    const warm=path=>parts.get(new URL('assets/textbook'+path,location.href).href);
    const ch=warm('/'+chapter+'.json?v='+version+'-r1');
    const book=warm('-workbook/'+id+'.json?v='+version+'-p2');
    if(ch!==seed.request||typeof ch.result?.then!=='function'||typeof book?.result?.then!=='function')return start();
    let done=false;
    function release(){
      if(done)return;
      done=true;
      clearTimeout(check);
      clearTimeout(limit);
      w.removeEventListener('hashchange',release);
      document.removeEventListener('visibilitychange',release);
      start();
    }
    // Existing recovery deadlines run from navigation, independent of this bound.
    const check=setTimeout(()=>{
      if(ch.waitingForBody!==false||book.waitingForBody!==false)release();
    },1600);
    const limit=setTimeout(release,2000);
    w.addEventListener('hashchange',release);
    document.addEventListener('visibilitychange',release);
    // The first response also releases cached or fast connections immediately.
    Promise.race([ch.result,book.result]).then(release,release);
  }
  w.OphPageBoot={
    load,
    whenFirstReady(fn){
      if(ready.size)fn();else onFirstReady=fn;
    },
    register(name,fn){
      if(ready.has(name))return;
      ready.set(name,fn);
      if(ready.size===1)onFirstReady?.();
      run();
    },
    error,
    recovering:()=>current()&&retried.size>0,
    recoverReader(){
      return retried.has('reader')||recover('reader');
    },
    mount(fn){mountTools=fn;showFailure();run();}
  };
  if(deep){
    // On a stalled connection allow one fresh stream per critical script.
    // If the small reader or either app script arrived, the page is making progress.
    const critical=['reader','start','course'];
    // A stylesheet can delay the parser even after preload has succeeded.
    const timings=name=>w.performance?.getEntriesByName?.(new URL(assets[name][0],location.href).href,'resource')||[];
    const downloaded=name=>timings(name).some(entry=>entry.decodedBodySize>0&&(!entry.responseStatus||entry.responseStatus===200));
    const fromNetwork=entry=>entry.responseStatus===200&&entry.transferSize>300&&
      entry.decodedBodySize>0&&entry.deliveryType!=='cache';
    // If another script from this page actually crossed the wire, the
    // connection is making progress. Leave missing files to the 8 s check.
    const transferring=()=>Array.from(document.querySelectorAll?.('link[data-order][rel="preload"][as="script"]')||[])
      .some(link=>new URL(link.href).origin===location.origin&&
        w.performance?.getEntriesByName?.(link.href,'resource').some(fromNetwork));
    setTimeout(()=>{
      if(!current())return;
      const missing=critical.filter(name=>!available(name)&&!downloaded(name));
      // One script may finish while both other scripts and both reading
      // streams are stuck. A single byte from either JSON prevents this path.
      const parts=w.OphTextbookWarm;
      const stalled=()=>parts?.size===2&&typeof parts.values==='function'&&[...parts.values()].every(part=>part.waitingForBody===true);
      if(missing.length===2&&stalled()){
        // Only wait if both JSON streams have responded AND a large
        // script has just finished. Headers never reset the body timeout.
        const first=critical.find(name=>!missing.includes(name));
        const responding=[...parts.values()].every(part=>part.receivedHeaders);
        if(responding&&first!=='reader'&&timings(first).some(e=>fromNetwork(e)&&w.performance.now?.()-e.responseEnd<2000)){
          setTimeout(()=>{
            if(current()&&stalled()&&missing.every(name=>!available(name)&&!downloaded(name)))missing.forEach(recover);
          },1500);
        }else missing.forEach(recover);
      }else if(missing.length===3&&!transferring())missing.forEach(recover);
    },5100);
    // One file can stall by itself. The second check shares the same retry
    // budget with explicit errors and the in-app reader timeout.
    setTimeout(()=>{
      if(!current())return;
      for(const name of critical)if(!available(name)&&!downloaded(name))recover(name);
    },8000);
  }
})(window);
