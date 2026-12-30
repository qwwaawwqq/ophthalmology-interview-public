// Only a textbook deep link knows its volume before the main app loads.
// Share these requests with the reader, including responses still in flight.
(function(w){
  if(location.protocol==='file:')return;
  const textbook=w.OphSpecialty?.id==='oph'&&w.OphFetch;
  if(textbook)w.OphTextbookWarm=new Map();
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
  const reader=document.createElement('link');
  reader.rel='preload';
  reader.as='script';
  reader.href='scripts/textbook-depth.js?v=READER_VERSION';
  reader.fetchPriority='high';
  document.head.append(reader);
  const start=(path,version,priority)=>{
    const url=new URL(path,location.href);
    url.searchParams.set('v',version);
    const result=w.OphFetch(url,{priority},8000).then(r=>{
      if(!r.ok)throw Error('無法讀取教材');
      return r.json();
    }).then(data=>({data}),error=>({error}));
    requests.set(url.href,{started:performance.now(),result});
  };
  const chapter=route[2]||(location.hash==='#textbook-'+id?'ch001':null);
  if(chapter)start('assets/textbook/'+id+'-'+chapter+'.json',volume,'high');
  start('assets/textbook-workbook/'+id+'.json',volume+'-MANIFEST_VERSION-p2','high');
})(window);
