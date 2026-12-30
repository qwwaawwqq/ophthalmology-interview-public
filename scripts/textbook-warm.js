// Only a textbook deep link knows its volume before the main app loads.
// Share these requests with the reader, including responses still in flight.
(function(w){
  if(location.protocol==='file:')return;
  w.OphReaderIntegrity='READER_INTEGRITY';
  w.OphReaderMirror='READER_MIRROR';
  const textbook=w.OphSpecialty?.id==='oph'&&w.OphFetch;
  const read=async(url,options,onBody=()=>{},onHeaders)=>{
    const r=await w.OphFetch(url,options,8000,onBody);
    if(!r.ok)throw Error('無法讀取教材');
    onHeaders?.();
    return r.json();
  };
  if(textbook){
    w.OphTextbookWarm=new Map();
    // A chapter can stall before the reader mounts or midway through the body.
    // Share one retry budget across both phases, including ordinary chapter changes.
    w.OphReadTextbookPart=(url,options,onBody,onHeaders)=>{
      const hash=location.hash;
      const chapter=url.pathname.split('/').pop().slice(0,-5);
      const sameTarget=()=>location.hash===hash||
        (/^bcsc-s\d{2}$/.test(chapter)&&location.hash.startsWith('#textbook-'+chapter+'-'))||
        location.hash.replace(/-u\d{2}$/,'')==='#textbook-'+chapter||
        chapter.endsWith('-ch001')&&location.hash==='#textbook-'+chapter.slice(0,-6);
      return read(url,options,onBody,onHeaders).catch(error=>{
        if(error?.name!=='TimeoutError'||!sameTarget())throw error;
        // Use a fresh stream without changing the pinned content version.
        const retry=new URL(url.href);
        retry.searchParams.set('retry','1');
        return read(retry,{...options,cache:'reload'},onBody);
      });
    };
  }
  const route=textbook&&/^#textbook-(bcsc-s(?:0[1-9]|1[0-3]))(?:-(ch\d{3})(?:-u\d{2})?|-(?:ch\d{3}-iq|rq)\d{3}(?:-review)?|-review)?$/.exec(location.hash);
  if(!route){
    // On the homepage the footer tags are early enough for these tools.
    // Keep the existing early requests when opening other views directly.
    if(textbook&&(!location.hash||location.hash==='#tab-today'))return;
    for(const file of /* secondary-scripts */[]){
      const link=document.createElement('link');
      link.rel='preload';
      link.as='script';
      link.href='scripts/'+file;
      document.head.append(link);
    }
    return;
  }
  const requests=w.OphTextbookWarm;
  const id=route[1],versions=/* textbook-versions */{};
  const volume=versions[id];
  const reader=document.createElement('script');
  reader.async=true;
  reader.src='scripts/textbook-depth.js?v=READER_VERSION';
  reader.fetchPriority='high';
  reader.integrity=w.OphReaderIntegrity;
  reader.onerror=()=>w.OphPageBoot?.error('reader');
  w.OphReaderRequest=reader;
  document.head.append(reader);
  const start=(path,version)=>{
    const url=new URL(path,location.href);
    url.searchParams.set('v',version);
    const entry={started:performance.now(),waitingForBody:true};
    const progress=()=>{entry.waitingForBody=false;};
    entry.result=w.OphReadTextbookPart(url,{priority:'high'},progress,()=>{entry.receivedHeaders=true;})
      .then(data=>{progress();return {data};},error=>{progress();return {error};});
    requests.set(url.href,entry);
  };
  const chapter=route[2]||(location.hash==='#textbook-'+id?'ch001':null);
  if(chapter){
    start('assets/textbook/'+id+'-'+chapter+'.json',volume+'-MANIFEST_VERSION-r1');
    w.OphChapterSeed={id,volume,manifestVersion:'MANIFEST_VERSION',hash:location.hash,request:requests.values().next().value};
  }
  start('assets/textbook-workbook/'+id+'.json',volume+'-MANIFEST_VERSION-p2');
})(window);
