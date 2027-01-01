(function(){
  'use strict';
  if(window.OphTextbook)return;
  const base=new URL('../',document.currentScript.src),books=new Map(),pending=new Map(),localPdfs=new Map(),pdfMessages=new Map(),pdfChanges=new Map(),openFigures=new Set(),atlasFailed=new Set(),zoomedInlineAtlas=new Set();
  let manifest,manifestPending,root,request=0,extraPack,extraPending,atlasPack,atlasPending=null,readStyle='full';
  // Books and the manifest are cached after validation. Only a second fetch
  // of the same URL (e.g. after a failed download) bypasses the HTTP cache.
  const requested=new Set(),prepared=new Map();
  let opening=null,readingCopy=null;
  // Only complete books may serve quizzes, figure lookups and coverage.
  const chapterParts=new Map(),practice=new Map();
  const view={bookId:null,chapterId:null,questionId:null,mode:'read',filter:'all',extra:false,feedbackId:null,figure:null,atlasId:null};
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const bridge=()=>window.OphTextbookBridge;
  const imageLabels={'not-reviewed':'原圖尚未核對',missing:'原圖缺失',unreadable:'原圖無法辨讀',verified:'原圖已核對','not-applicable':'本題不依賴原圖'};
  const statusLabels={unreviewed:'尚待補入',unmapped:'尚未對應',draft:'初稿',partial:'已核部分單元，章內仍有缺口', 'source-checked':'已對照來源','independently-reviewed':'已獨立核對'};
  const CHAPTER_ZH_TITLES={
    'bcsc-s13-ch001':'屈光手術科學基礎：角膜生物力學、光學像差與雷射組織交互作用',
    'bcsc-s13-ch002':'屈光手術術前評估：目標屈光設定、擴張風險篩檢與組織安全預算',
    'bcsc-s13-ch003':'角膜切開屈光手術：放射狀切開（RK）長期演變與弧形鬆弛切口散光矯正',
    'bcsc-s13-ch004':'準分子雷射光消融技術與療效：表層切削、LASIK、波前導引與術後照護',
    'bcsc-s13-ch005':'光消融併發症與處置：視覺品質異常、角膜瓣機械意外、DLK／IFS 與醫源性外膨',
    'bcsc-s13-ch006':'飛秒雷射微透鏡萃取術（SMILE）：深層透鏡幾何、前基質力學優勢與分離併發症',
    'bcsc-s13-ch007':'合併眼部或全身疾病之屈光手術評估：角膜失養症、乾眼、青光眼與自體免疫風險',
    'bcsc-s13-ch008':'屈光手術後之繼發臨床考量：白內障人工水晶體度數計算、眼壓校正與後續角膜手術',
    'bcsc-s13-ch009':'眼內屈光手術：有晶狀體眼人工水晶體（Phakic IOL）、透明晶狀體置換與散光軸位管理',
    'bcsc-s13-ch010':'老花眼之調節性與非調節性治療：單眼視、多焦光學、角膜嵌入片與老花藥物機轉'
  };
  const label=x=>statusLabels[x]||'待核對';
  function formatInline(raw){
    return esc(raw).split(/(`[^`\n]+`)/g).map(part=>part.startsWith('`')&&part.endsWith('`')&&part.length>2?'<code class="tb-formula-chip">'+part.slice(1,-1).replace(/\*/g,'&#42;')+'</code>':part).join('').replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/&#42;/g,'*');
  }
  function balancedParens(s){
    return (s.match(/（/g)||[]).length===(s.match(/）/g)||[]).length&&(s.match(/\(/g)||[]).length===(s.match(/\)/g)||[]).length;
  }
  function applyLead(str,allowColon){
    const s=String(str??'');
    const b=s.match(/^(【[^】\n]+】：?)([\s\S]*)$/);
    if(b)return '<strong class="tb-lead-term">'+formatInline(b[1])+'</strong>'+formatInline(b[2]);
    if(allowColon){
      const idx=s.indexOf('：');
      if(idx>0&&idx<=28){
        const head=s.slice(0,idx),tail=s.slice(idx+1);
        if(!/https?:/i.test(head)&&balancedParens(head))return '<strong class="tb-lead-term">'+formatInline(head+'：')+'</strong>'+formatInline(tail);
      }
    }
    return formatInline(s);
  }
  function findSubstepMatches(s){
    for(const re of [/（[1-9]）/g,/[①②③④⑤⑥⑦⑧⑨]/g]){
      const m=[...s.matchAll(re)];
      if(m.length>=2)return m;
    }
    if(s.includes('第一是')&&s.includes('第二是')){
      const m=[...s.matchAll(/第[一二三四五六七八九]是/g)];
      if(m.length>=2)return m;
    }
    return null;
  }
  function formatRich(raw,opts={}){
    const s=String(raw??''),allowColon=Boolean(opts.lead),matches=findSubstepMatches(s);
    if(!matches)return applyLead(s,allowColon);
    const pre=s.slice(0,matches[0].index).trim();
    const steps=matches.map((m,i)=>s.slice(m.index,i+1<matches.length?matches[i+1].index:s.length).trim()).filter(Boolean);
    return (pre?applyLead(pre,allowColon):'')+'<span class="tb-substeps">'+steps.map(p=>'<span class="tb-substep">'+applyLead(p,false)+'</span>').join('')+'</span>';
  }
  const formatBullet=raw=>formatRich(raw,{lead:true});
  const list=items=>'<ul class="tb-mech-list">'+items.map(x=>'<li>'+formatBullet(x)+'</li>').join('')+'</ul>';
  function prettyExpr(expr){
    const sup={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
    return String(expr??'').trim()
      .replace(/\s*\*\*\s*\(\s*-(\d+)\s*\)/g,(_,d)=>'⁻'+[...d].map(c=>sup[c]||c).join(''))
      .replace(/\s*\*\*\s*([234])(?![\d.])/g,(_,d)=>sup[d])
      .replace(/\s*\*\*\s*/g,'^')
      .replace(/\s*\*\s*/g,' × ')
      .replace(/\s*\/\s*/g,' ÷ ')
      .replace(/(?<=[\d.)⁰¹²³⁴⁵⁶⁷⁸⁹])\s*\+\s*/g,' + ')
      .replace(/(?<=[\d.)⁰¹²³⁴⁵⁶⁷⁸⁹])\s*-\s*/g,' − ')
      .replace(/(^|[(\s×÷+−^])-\s*/g,'$1−')
      .replace(/\(\s+/g,'(')
      .replace(/\s+\)/g,')')
      .replace(/\s{2,}/g,' ')
      .trim();
  }
  function formatExpected(val){
    if(typeof val!=='number'||!Number.isFinite(val))return String(val??'');
    if(val===0)return '0';
    const abs=Math.abs(val),raw=String(val);
    let out=raw;
    if(abs<1e-6)out=val.toExponential(3).replace(/\.?0+e/,'e');
    else if(/\.\d{7,}/.test(raw)||/e/i.test(raw)){
      out=abs>=10?String(Number(val.toFixed(2))):abs>=1?String(Number(val.toFixed(3))):String(Number(val.toPrecision(4)));
    }
    return out.replace(/^-/,'−');
  }
  function inferCalcHint(expr){
    const s=String(expr??'').trim();
    if(/^\d+(?:\.\d+)?\s*\*\s*\d+(?:\.\d+)?\s*\*\*\s*2\s*\/\s*3(?:\.0)?$/.test(s))return 'Munnerlyn 切削深度估算（D × OZ² ÷ 3，μm）';
    if(/^\(\s*\d+\s*\+\s*\d+\s*\)\s*\/\s*(?:4\d\d|5\d\d|6\d\d)\s*\*\s*100$/.test(s))return '組織改變百分比 PTA（(瓣厚 + 消融) ÷ CCT × 100%）';
    if(/^(?:4\d\d|5\d\d|6\d\d)\s*-\s*\d+\s*-\s*\d+$/.test(s))return '殘餘基質床厚度 RSB（CCT − 瓣厚 − 消融，μm）';
    if(/0\.01[2-4]\s*\*/.test(s))return '鏡框至角膜平面頂點距離換算';
    if(/^4\d(?:\.\d+)?\s*-\s*\d+(?:\.\d+)?\s*\*\s*0\.8$/.test(s))return '近視消融後預期角膜曲率 K（D）';
    if(/^4\d(?:\.\d+)?\s*\+\s*\d+(?:\.\d+)?\s*\*\s*1(?:\.0)?$/.test(s))return '遠視消融後預期角膜曲率 K（D）';
    return '';
  }
  function cleanCalcUnit(u){
    return typeof u==='string'&&u&&!/[_]/.test(u)&&!/^(proportion|ratio|entities|percent|pct|fold|applications|doses|arteries|muscle|days|years|degrees|deg|rad|um|x)$/.test(u)?u:'';
  }
  function renderCalcChecks(checks){
    if(!Array.isArray(checks)||!checks.length)return '';
    return '<div class="tb-calc-box" aria-label="臨床公式與床邊驗算"><h5>臨床公式與數值驗算</h5><div class="tb-calc-grid">'+checks.map((c,i)=>{
      const hint=c.label||inferCalcHint(c.expression),u=cleanCalcUnit(c.unit);
      return '<div class="tb-calc-item"><div class="tb-calc-meta"><span class="tb-calc-idx">驗算 '+(i+1)+'</span>'+(hint?'<span class="tb-calc-label">'+formatRich(hint)+'</span>':'')+'</div><div class="tb-calc-math"><code class="tb-calc-expr">'+esc(prettyExpr(c.expression))+'</code><span class="tb-calc-eq"> = <strong>'+esc(formatExpected(c.expected))+'</strong>'+(u?' <span class="tb-calc-unit">'+esc(u)+'</span>':'')+'</span></div>'+(c.note?'<p class="tb-calc-note">'+formatRich(c.note)+'</p>':'')+'</div>';
    }).join('')+'</div></div>';
  }
  function splitRecallParts(raw,defaultPrefix){
    const s=String(raw??'').trim();
    const kw=[...s.matchAll(/【([^】]+)】/g)];
    if(kw.length>=2){
      const pre=s.slice(0,kw[0].index).trim();
      const items=kw.map((m,i)=>({badge:m[1],body:s.slice(m.index+m[0].length,i+1<kw.length?kw[i+1].index:s.length).trim()})).filter(x=>x.body);
      return {pre,items};
    }
    const pn=[...s.matchAll(/（([1-9])）/g)];
    if(pn.length>=2){
      const pre=s.slice(0,pn[0].index).trim();
      const items=pn.map((m,i)=>({badge:defaultPrefix+' '+m[1],body:s.slice(m.index+m[0].length,i+1<pn.length?pn[i+1].index:s.length).trim()})).filter(x=>x.body);
      return {pre,items};
    }
    return {pre:'',items:[]};
  }
  function renderRecall(recall){
    if(!recall)return '';
    const qParts=splitRecallParts(recall.prompt,'問題');
    const aParts=splitRecallParts(recall.answer,'解析');
    const promptHtml=qParts.items.length
      ?(qParts.pre?'<p class="tb-recall-intro">'+formatRich(qParts.pre)+'</p>':'')+'<ol class="tb-recall-list tb-recall-prompts">'+qParts.items.map(it=>'<li class="tb-recall-item"><span class="tb-recall-badge">'+esc(it.badge)+'</span><div class="tb-recall-text">'+formatRich(it.body)+'</div></li>').join('')+'</ol>'
      :'<p class="tb-recall-single">'+formatRich(recall.prompt)+'</p>';
    const answerHtml=aParts.items.length
      ?(aParts.pre?'<p class="tb-recall-intro">'+formatRich(aParts.pre)+'</p>':'')+'<ol class="tb-recall-list tb-recall-answers">'+aParts.items.map(it=>'<li class="tb-recall-item"><span class="tb-recall-badge tb-recall-ans-badge">'+esc(it.badge)+'</span><div class="tb-recall-text">'+formatRich(it.body)+'</div></li>').join('')+'</ol>'
      :'<p class="tb-recall-ans-single">'+formatRich(recall.answer)+'</p>';
    return '<section class="tb-recall"><h3>不看字，自己講一次</h3>'+promptHtml+'<details class="tb-recall-details"><summary>展開參考推理</summary>'+answerHtml+'</details></section>';
  }
  function optionOrder(q){const a=[0,1,2,3];let seed=2166136261;for(const c of q.id){seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;}for(let i=3;i>0;i--){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;const j=(seed>>>0)%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
  const updateKey=x=>(x?.source?.url||'').trim()+'|'+(x?.statement||'').trim();function updates(item,scoped=[],seen=null){const bag=seen||new Set(),all=[];for(const x of [...(item?.clinicalUpdates||[]),...scoped]){if(!/^https:\/\//.test(x?.source?.url))continue;const k=updateKey(x);if(bag.has(k))continue;bag.add(k);all.push(x);}return all.length?'<section class="tb-clinical-updates"><h3>與現行臨床建議的差異</h3>'+all.map(x=>'<p>'+esc(x.statement)+'</p><p class="tb-source"><a href="'+esc(x.source.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.source.title)+'</a> · 核對 '+esc(x.source.checkedAt)+'</p>').join('')+'</section>':'';}function coreExplanation(item){let s=String(item?.explanation||'').trim();if(!(Array.isArray(item?.reasoningSteps)&&item.reasoningSteps.length)&&!item?.decisiveDiscriminator)return s;const steps=Array.isArray(item?.reasoningSteps)?item.reasoningSteps.map(x=>String(x||'').trim()).filter(Boolean):[],joined=steps.join(' → ');if(joined&&s.startsWith(joined))s=s.slice(joined.length).replace(/^[。；，、\s]+/,'');const disc=String(item?.decisiveDiscriminator||'').trim();if(disc){const m=s.match(/^(?:關鍵辨析|辨析)[：:\s]*/),rem=m?s.slice(m[0].length):s;if(rem.startsWith(disc))s=rem.slice(disc.length).replace(/^[。；，、\s]+/,'');else if(s===disc)s='';}return s.trim();}
  function scopedUpdates(b,key,id){return (b.scoped?.get(id)||b.clinicalUpdates||[]).filter(x=>x[key]?.includes(id));}
  const button=(text,action,value='',extra='')=>'<button type="button" data-tb-action="'+action+'" data-value="'+esc(value)+'" '+extra+'>'+text+'</button>';
  function pdfPicker(b){const selected=localPdfs.get(b.bookId),message=pdfMessages.get(b.bookId);return '<details class="tb-method"><summary>開啟自己的原書核對頁碼</summary><p>選擇這一卷的PDF後，可點來源頁碼開啟。檔案只在本機使用，不上傳；重新整理後需再選。版次與頁序尚未比對，請先確認與本卷相符。開啟原書不會改變原圖核對狀態。</p><label>本卷PDF <input type="file" accept="application/pdf,.pdf" data-tb-pdf data-book="'+esc(b.bookId)+'"></label><p role="status">'+esc(message||(selected?'已選擇：'+selected.name:'尚未選擇原書'))+'</p></details>';}
  async function choosePdf(input){const id=input.dataset.book,file=input.files?.[0];if(!file||!manifest?.books.some(b=>b.bookId===id))return;const token={};pdfChanges.set(id,token);try{if(file.type&&file.type!=='application/pdf')throw Error('請選擇PDF檔案；原來的選檔仍保留。');const header=new Uint8Array(await file.slice(0,5).arrayBuffer());if(header.length!==5||String.fromCharCode(...header)!=='%PDF-')throw Error('無法辨識PDF檔頭；原來的選檔仍保留。');if(pdfChanges.get(id)!==token)return;const pdf=new Blob([file],{type:'application/pdf'}),url=URL.createObjectURL(pdf),old=localPdfs.get(id);localPdfs.set(id,{url,name:file.name||'本機PDF'});pdfMessages.delete(id);if(old)URL.revokeObjectURL(old.url);}catch(error){if(pdfChanges.get(id)===token)pdfMessages.set(id,error.message||'無法開啟這個PDF；原來的選檔仍保留。');}finally{input.value='';if(pdfChanges.get(id)===token&&(view.bookId===id||view.extra))render();}}
  function disposePdfs(){for(const pdf of localPdfs.values())URL.revokeObjectURL(pdf.url);localPdfs.clear();pdfMessages.clear();pdfChanges.clear();}
  function sourceRefs(refs,bookId=view.bookId){return '<p class="tb-source">'+(refs||[]).map(r=>{const bid=view.extra?(r.bookId||bookId):bookId,pdf=localPdfs.get(bid),item=books.get(bid)||manifest?.books.find(b=>b.bookId===bid),count=item?.source.pdfPageCount;return (view.extra&&bid!==bookId?'第 '+esc(manifest.books.find(b=>b.bookId===bid)?.section)+' 卷 · ':'')+'PDF p. '+(r.pdfPages||[]).map(n=>pdf&&Number.isInteger(n)&&n>0&&n<=count?'<a href="'+esc(pdf.url+'#page='+n)+'" target="_blank" rel="noopener noreferrer">'+n+'</a>':esc(n)).join('、')+(r.printedPages?.length?'；書頁 '+esc(r.printedPages.join('、')):'；印刷頁碼未另核對')+(r.chapterHeading?' · '+esc(r.chapterHeading):'');}).join('<br>')+'</p>';}
  function pageUrl(bid,n){const pdf=localPdfs.get(bid),item=books.get(bid)||manifest?.books.find(b=>b.bookId===bid),count=item?.source.pdfPageCount;return pdf&&Number.isInteger(n)&&n>0&&n<=count?pdf.url+'#page='+n:null;}
  function inlinePdf(){const nav=window.navigator;if(!nav)return true;if(nav.pdfViewerEnabled===false)return false;return !/iP(hone|ad|od)/.test(nav.userAgent||'')&&!(nav.platform==='MacIntel'&&nav.maxTouchPoints>1);}
  function figureFrame(bid,n){const url=pageUrl(bid,n),section=manifest?.books.find(b=>b.bookId===bid)?.section,message=pdfMessages.get(bid);if(!localPdfs.has(bid))return '<div class="tb-figure tb-figure-empty"><p>原書圖頁 PDF p. '+esc(n)+'：尚未選擇第 '+esc(section)+' 卷PDF。</p><label class="tb-figure-load">選擇本卷PDF以顯示圖頁<input type="file" accept="application/pdf,.pdf" data-tb-pdf data-book="'+esc(bid)+'"></label>'+(message?'<p role="status">'+esc(message)+'</p>':'')+'<p class="tb-small">檔案只在本機顯示，不上傳、不存入進度；重新整理後需再選。</p></div>';if(!url)return '<div class="tb-figure tb-figure-empty"><p>PDF p. '+esc(n)+' 不在本卷PDF頁數內，無法顯示。</p></div>';return '<figure class="tb-figure">'+(inlinePdf()?'<iframe src="'+esc(url)+'" title="原書 PDF 第 '+n+' 頁" loading="lazy"></iframe>':'<p class="tb-small">這個瀏覽器無法在頁內顯示PDF，請改用新分頁開啟。</p>')+'<figcaption>第 '+esc(section)+' 卷 PDF p. '+n+' · 只在本機顯示，版次與頁序請自行確認 · <a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">在新分頁開啟</a></figcaption></figure>';}
  function questionFigures(q,bid){const out=[],seen=new Set(),add=(book,n)=>{if(Number.isInteger(n)&&n>0&&!seen.has(book+'|'+n)){seen.add(book+'|'+n);out.push({bid:book,n});}};
    const quiz=!view.extra&&practice.get(bid),pages=quiz?.pages?.[q.id];
    if(q.requiresImage)for(const r of q.sourceRefs||[])for(const n of r.pdfPages||[])add(view.extra?(r.bookId||bid):bid,n);
    if(pages){for(const n of pages)add(bid,n);return out;}
    const missing=[...new Set((q.unitIds||[]).map(id=>String(id).match(/^bcsc-s\d{2}/)?.[0]).filter(b=>b&&!books.has(b)))];if(missing.length){const token=request;const current=()=>token===request&&view.mode==='questions'&&view.questionId===q.id&&root?.isConnected;
      Promise.all(missing.map(async id=>{
        if(current()&&!quiz?.pages)await loadBook(id);
      })).then(()=>{if(current())render();},()=>{});
    }
    for(const id of q.unitIds||[]){const book=String(id).match(/^bcsc-s\d{2}/)?.[0],u=books.get(book)?.chapters.flatMap(c=>c.units).find(u=>u.id===id);for(const i of u?.imageClues||[])add(book,i.pdfPage);}return out;}
  function withFigures(q,bid,article){const figures=questionFigures(q,bid);if(!figures.length)return article;const key=view.figure?.startsWith(q.id+'|')?view.figure.slice(q.id.length+1):'',current=figures.find(f=>f.bid+'|'+f.n===key)||figures[0];return '<div class="tb-question-layout">'+article+'<aside class="tb-figure-panel" aria-label="原書圖頁"><h3>原書圖頁</h3>'+(figures.length>1?'<div class="tb-figure-pages">'+figures.map(f=>button('p. '+f.n,'figure',q.id+'|'+f.bid+'|'+f.n,'aria-pressed="'+(f===current)+'"')).join('')+'</div>':'')+figureFrame(current.bid,current.n)+'</aside></div>';}
  function record(kind,id){return bridge()?.read(kind,id)||null;}
  function data(){
    if(view.extra)return extraPack;
    const id=view.bookId,quiz=practice.get(id)?.book;
    return books.get(id)||(view.mode==='questions'&&quiz)||(readingCopy?.bookId===id&&readingCopy)||quiz;
  }
  function chapter(){const b=data();return b?.chapters.find(c=>c.id===view.chapterId)||b?.chapters[0];}
  const atlasApi=()=>window.TextbookAtlas||window.OphTextbookAtlas;
  const atlasVolume=bid=>bridge()?.atlasVolume?.(bid)||null;
  const atlasReady=bid=>Boolean(atlasPack||atlasApi()?.hasVolume?.(bid));
  // With a volume id only that volume's figures are fetched. A failure returns null and can be retried.
  function ensureAtlas(bid=null){
    const atlas=atlasApi(),item=bid&&atlasVolume(bid);
    if(atlasPack)return Promise.resolve(atlasPack);
    if(item&&atlas?.loadVolume)return atlas.loadVolume(bid,item.file).catch(e=>e?.name==='TimeoutError'?null:ensureAtlas());
    if(!atlas?.load)return Promise.resolve(null);
    atlasPending||=atlas.load().then(d=>(atlasPack=d),()=>{atlasPending=null;return null;});
    return atlasPending;
  }
  function lateAtlas(bid){
    if(!atlasVolume(bid)||atlasReady(bid))return '';
    const message=!atlasApi()?'圖解工具尚未載入，可先閱讀內文。'+button('重新載入此頁','atlas-retry'):
      atlasFailed.has(bid)?atlasNotes.failed():atlasNotes.loading;
    return '<p class="tb-small" role="status" data-tb-atlas-note>'+message+'</p>';
  }
  const atlasNotes={loading:'圖解仍在載入，可先閱讀內文。',ready:()=>atlasApi().unitsForChapter(view.bookId,chapter()?.id).length?'圖解已載入。'+button('顯示本章圖解','atlas-show'):'圖解已載入，本章沒有專屬圖解。',failed:()=>'圖解暫時無法載入，內文不受影響。'+button('重試圖解','atlas-retry')};
  // Text that is being read never moves by itself: late figures wait for the reader's click.
  function watchAtlas(bid,wanted){
    const token=request;
    atlasFailed.delete(bid);
    void wanted.then(()=>{
      if(token!==request)return;
      if(!atlasReady(bid))atlasFailed.add(bid);
      const note=view.bookId===bid&&view.mode==='read'&&root?.isConnected?root.querySelector('[data-tb-atlas-note]'):null;
      if(note)note.innerHTML=atlasReady(bid)?atlasNotes.ready():atlasNotes.failed();
    });
  }
  function requestChapterAtlas(){
    const bid=view.bookId;
    if(!bid||view.extra||view.mode!=='read'||opening?.token===request||!root?.isConnected)return;
    const note=root.querySelector('[data-tb-atlas-note]');
    if(!note||!atlasApi())return;
    note.textContent=atlasNotes.loading;
    watchAtlas(bid,ensureAtlas(bid));
  }
  // The atlas script may finish after the library or a direct atlas link.
  // Only resume an explicit atlas request if that exact view is still open.
  let atlasScript=null,atlasLoading=false,waitingForAtlas=null;
  function watchAtlasScript(){
    if(atlasApi()||atlasScript)return;
    // A deep-link reader may execute in the head, before the tools are added.
    atlasScript=document.querySelector?.('script[src^="scripts/textbook-atlas.js"]');
    if(!atlasScript)return;
    atlasLoading=true;
    const settled=()=>{
      atlasLoading=false;
      const pending=waitingForAtlas;
      waitingForAtlas=null;
      if(pending?.token===request&&view.mode==='atlas'&&root?.isConnected){
        void openAtlas(view.bookId,view.atlasId,pending.focus);
      }else requestChapterAtlas();
    };
    atlasScript.addEventListener('load',settled,{once:true});
    atlasScript.addEventListener('error',settled,{once:true});
  }
  watchAtlasScript();
  function atlasCount(bid){const item=atlasVolume(bid);if(item)return item.units;const v=atlasPack?.volumes?.find(x=>x.bookId===bid);return v?v.units.length:null;}
  function route(hash){
    // Keep the original id parser and never pass a filter suffix to the ledger.
    if(/-(?:rq|iq|q)\d{3}-review$/.test(hash)){
      const item=route(String(hash).slice(0,-7));
      return item?.target?{...item,review:true}:null;
    }
    const review=String(hash||'').match(/^#textbook-(bcsc-s(?:0[1-9]|1[0-3])|extra)-review$/);
    if(review)return review[1]==='extra'?{extra:true,target:'review'}:{bookId:review[1],review:true};
    const w=String(hash||'').match(/^#textbook-written(?:-(bcsc-s(?:0[1-9]|1[0-3])))?$/);if(w)return {written:true,bookId:w[1]||null};const atlas=String(hash||'').match(/^#textbook-atlas(?:-(bcsc-s(?:0[1-9]|1[0-3]))(?:-(atlas-s(?:0[1-9]|1[0-3])-(?:0[1-9]|[1-9]\d)))?)?$/);if(atlas)return {atlas:true,bookId:atlas[1]||null,unitId:atlas[2]||null};const x=String(hash||'').match(/^#textbook-extra(?:-(extra-\d{8}-q\d{3}))?$/);if(x)return {extra:true,target:x[1]||null};const m=String(hash||'').match(/^#textbook(?:-(bcsc-s(?:0[1-9]|1[0-3]))(?:-(ch\d{3}(?:-iq\d{3}|-u\d{2})?|rq\d{3}))?)?$/);if(!m)return null;return {bookId:m[1]||null,target:m[2]?m[1]+'-'+m[2]:null};}
  function setHash(target=''){
    const hash=view.mode==='written'?'#textbook-written'+(view.bookId?'-'+view.bookId:''):view.extra?'#textbook-extra'+(target?'-'+target:''):view.bookId?'#textbook-'+view.bookId+(target?'-'+target.slice(view.bookId.length+1):''):'#textbook';
    window.history?.replaceState(null,'',hash);bridge()?.rememberLocation();
  }
  function questionHash(id){
    const target=id?id+(view.filter==='review'?'-review':''):(view.extra?'review':view.bookId+'-review');
    if(window.location?.hash!=='#textbook-'+(view.extra?'extra-':'')+target)setHash(target);
  }
  function restoreQuestion(id,review){
    view.questionId=id;view.filter=review?'review':'all';
    // Only the learner's own confirmed answer can keep a solved item visible.
    // This is the same temporary exception as a reveal, with no new attempt.
    view.feedbackId=review&&record(view.extra?'extra-question':'question',id)?.revealed?id:null;
  }
  async function openAtlas(bookId=null,unitId=null,focus=true){
    if(unitId&&(!bookId||!unitId.startsWith('atlas-'+bookId.slice(5)+'-')))unitId=null;
    view.extra=false;view.mode='atlas';view.bookId=bookId;view.atlasId=unitId;view.feedbackId=null;
    const token=++request;window.OphStudy?.leave();window.OphStudy?.context(null,null);
    window.history?.replaceState(null,'','#textbook-atlas'+(bookId?'-'+bookId:'')+(unitId?'-'+unitId:''));bridge()?.rememberLocation();
    root.innerHTML='<p role="status">正在開啟圖解與進階內容…</p>';
    // The atlas links back by chapter id and title, both already in the manifest.
    try{if(manifest.partial)await catalog();const book=manifest.books.find(b=>b.bookId===bookId);if(token!==request||!root?.isConnected)return;
      if(!window.OphTextbookAtlas&&atlasLoading){
        waitingForAtlas={token,focus};
        root.innerHTML+=button('重試圖解（重新載入此頁）','retry-open-atlas')+button('全部卷別','library');
        return;
      }
      if(!window.OphTextbookAtlas)throw Error('圖解元件尚未載入');
      const loaded=await window.OphTextbookAtlas.mount(root,{manifest,book,bookId,unitId,focus,isCurrent:()=>token===request&&view.mode==='atlas',onSelect:(bid,uid)=>{void openAtlas(bid,uid);},onBack:()=>{request++;view.mode='read';view.extra=false;view.bookId=null;view.atlasId=null;setHash();render();root.querySelector('.tb-heading')?.scrollIntoView({block:'start'});},onChapter:async id=>{const bid=id.match(/^bcsc-s\d{2}/)?.[0];if(!bid)return;view.bookId=bid;view.extra=false;view.mode='read';setHash(id===bid?'':id);if(!await openBook(bid,id===bid?null:id))return;const heading=root?.querySelector('.tb-chapter-heading');heading?.setAttribute('tabindex','-1');heading?.focus({preventScroll:true});heading?.scrollIntoView({block:'start',behavior:'auto'});}});
      if(loaded)atlasPack=loaded;
    }catch(_){
      const retry=window.OphTextbookAtlas?'重試圖解':'重試圖解（重新載入此頁）';
      if(token===request&&root?.isConnected)root.innerHTML='<div class="tb-empty"><h2>圖解暫時無法開啟</h2><p>請重試，或先讀原有章節。</p>'+button(retry,'retry-open-atlas')+button('全部卷別','library')+'</div>';
    }
  }
  async function json(path,version=bridge()?.bookVersion?.(path),priority){
    const url=new URL(path,base);
    if(version&&url.protocol!=='file:')url.searchParams.set('v',version);
    const job=prepared.get(url.href);
    if(job){
      prepared.delete(url.href);
      return job;
    }
    const warm=window.OphTextbookWarm?.get(url.href);
    if(warm){
      window.OphTextbookWarm.delete(url.href);
      requested.add(url.href);
      const {data,error}=await warm.result;
      if(error)throw error;
      return data;
    }
    const options=url.protocol!=='file:'&&requested.has(url.href)?{cache:'reload'}:undefined;
    requested.add(url.href);
    if(window.OphReadTextbookPart&&(path.startsWith('assets/textbook/')||path.startsWith('assets/textbook-workbook/'))){
      return window.OphReadTextbookPart(url,{...options,priority});
    }
    // Each received chunk resets the idle deadline, including in the JSON body.
    const r=await (window.OphFetch||fetch)(url,priority?{...options,priority}:options,8000);
    if(!r.ok)throw Error('無法讀取教材');
    return r.json();
  }
  async function catalog(){if(manifest&&!manifest.partial)return manifest;manifestPending||=json('content/textbook-manifest.json',bridge()?.manifestVersion).then(d=>{if(d.schemaVersion!==1||!Array.isArray(d.books)||!d.books.length||d.books.some(b=>!b?.expected||!Array.isArray(b.chapters)))throw Error('教材清單格式不符');manifest=d;return d;}).catch(e=>{manifestPending=null;throw e;});return manifestPending;}
  async function loadBook(id){
    if(books.has(id))return books.get(id);
    const item=manifest.books.find(x=>x.bookId===id);
    if(!item||item.file!=='content/textbook-depth/'+id+'.json')throw Error('找不到這卷教材');
    if(!pending.has(id))pending.set(id,json(item.file).then(b=>{
      if(b.schemaVersion!==1||b.bookId!==id||!b.source||!b.coverage?.summary||
         !Array.isArray(b.coverage.chapterRows)||!Array.isArray(b.coverage.questionRows)||
         !Array.isArray(b.chapters)||!b.chapters.length||!Array.isArray(b.questions)||
         b.chapters.some(c=>!Array.isArray(c?.units))||
         (item.coverage?.authoredChapters===item.expected.chapters&&
           (b.chapters.length!==item.chapters.length||b.chapters.some((c,i)=>c.id!==item.chapters[i].id||!c.units.length)))||
         (item.coverage?.authoredQuestions&&!b.questions.length))throw Error('教材內容格式不符');
      books.set(id,b);return b;
    }).finally(()=>pending.delete(id)));
    return pending.get(id);
  }
  // Fetch just the selected chapter in parallel with the directory. The route
  // is parsed first, so a question deep link never requests a chapter file.
  const clock=()=>globalThis.performance?.now?.()??0;
  function startChapter(id,target){
    if(base.protocol==='file:'||books.has(id))return null;
    const cid=target?target.replace(/-u\d{2}$/,''):id+'-ch001';
    if(!/^bcsc-s(?:0[1-9]|1[0-3])-ch\d{3}$/.test(cid)||!cid.startsWith(id+'-'))return null;
    const version=bridge()?.bookVersion?.('content/textbook-depth/'+id+'.json');
    if(!version)return null;
    const path='assets/textbook/'+cid+'.json';
    const revision=version+'-'+bridge().manifestVersion+'-r1';
    const warm=window.OphTextbookWarm?.get(new URL(path+'?v='+revision,base).href);
    const started=warm?.started??clock();
    if(!paper(id))requestQuiz(id);
    if(!chapterParts.has(cid)){
      const task=json(path,revision,'high').catch(error=>{
        chapterParts.delete(cid);
        return {error};
      });
      chapterParts.set(cid,task);
    }
    return {cid,version,started,warm:!!warm,task:chapterParts.get(cid)};
  }
  async function loadReading(id,target,current,part){
    if(!part||books.has(id))return loadBook(id);
    // Only after the directory arrives, warm two more groups behind the
    // chapter. Neither request is on the path to rendering the text.
    if(!practice.get(id)?.paper){
      requestQuiz(id,null,groupSize);
      requestQuiz(id,null,groupSize*2);
    }
    const {cid,version,task}=part,packet=await task,ch=packet?.chapter;
    const item=manifest.books.find(x=>x.bookId===id),row=item?.chapters.find(x=>x.id===cid);
    if(!current())return null;
    if(books.has(id))return books.get(id);
    // A stalled connection needs a visible retry, not another larger transfer.
    if(packet?.error?.name==='TimeoutError')throw packet.error;
    const validUnit=u=>typeof u?.title==='string'&&u.title&&typeof u.id==='string'&&
      u.id.startsWith(cid+'-u')&&/-u\d{2}$/.test(u.id)&&
      ['sourceRefs','mechanism','differential','clinicalClues','investigations','management','pitfalls','imageClues']
        .every(k=>Array.isArray(u[k])||u.notApplicable?.[k]);
    if(!row||!item.source||!item.coverage||packet?.version!==version||ch?.id!==cid||
       ch.title!==row.title||ch.number!==row.number||!Array.isArray(ch.sourceRefs)||
       !Array.isArray(packet.clinicalUpdates)||!packet.clinicalUpdates.every(x=>Array.isArray(x?.chapterIds)&&x.chapterIds.includes(cid))||
       !Array.isArray(ch.units)||!ch.units.length||!ch.units.every(validUnit)||
       (target&&target!==cid&&!ch.units.some(u=>u.id===target))){
      if(chapterParts.get(cid)===task)chapterParts.delete(cid);
      return loadBook(id); // old deployment, invalid response or missing part
    }
    // The catalog can win the directory race before the chapter. Its first
    // question still works even if the group and both papers are stalled.
    const state=practice.get(id);
    if(part.warm&&state&&(state.expired&&state.slots[0].stub||
       bridge()?.early&&state.slots[0].brief))chapterStarter(packet,part,state);
    return {bookId:id,source:item.source,coverage:{summary:item.coverage},
      chapters:item.chapters.map(c=>c.id===cid?ch:c),clinicalUpdates:packet.clinicalUpdates};
  }
  // Each group contains complete, independently answerable questions.
  // The slots allow filtering and navigation before every group has arrived.
  const groupSize=8;
  function startPractice(id){
    if(practice.has(id))return practice.get(id);
    const index=base.protocol!=='file:'&&bridge()?.quizIndex?.(id);
    if(!index)return null;
    const {rows,file}=index,version=bridge().bookVersion('content/textbook-depth/'+id+'.json')+'-g'+groupSize;
    const text=x=>typeof x==='string'&&x.trim(),ids=a=>Array.isArray(a)&&a.every(k=>text(k)&&k.startsWith(id+'-'));
    const pages=a=>Array.isArray(a)&&a.every(n=>Number.isInteger(n)&&n>0);
    const updates=a=>Array.isArray(a)&&a.every(u=>text(u?.statement)&&text(u.source?.title)&&text(u.source.checkedAt)&&
      text(u.source.url)&&u.source.url.startsWith('https://')&&(u.questionIds===undefined||ids(u.questionIds))&&
      (u.chapterIds===undefined||ids(u.chapterIds)));
    // Missing readiness would otherwise expose the rationale as a draft.
    const matches=(q,previous)=>previous.stub||q.stem===previous.stem&&
      previous.options.every((opt,k)=>opt.text===q.options[k].text);
    const valid=(d,n,offset=0,brief=false)=>Array.isArray(d?.questions)&&d.questions.length===n&&updates(d.clinicalUpdates)&&d.questions.every((q,i)=>
      q?.id===rows[offset+i][0]&&q.correctIndex===rows[offset+i][1]&&q.readiness==='ready'&&text(q.stem)&&(brief||text(q.explanation))&&
      Array.isArray(q.options)&&q.options.length===4&&q.options.every(o=>brief?text(o):text(o?.text)&&text(o.rationale))&&
      (brief||matches(q,slots[offset+i]))&&ids(q.chapterIds)&&ids(q.unitIds)&&(q.clinicalUpdates===undefined||updates(q.clinicalUpdates))&&
      Array.isArray(q.sourceRefs)&&q.sourceRefs.length&&q.sourceRefs.every(r=>pages(r?.pdfPages)&&Array.isArray(r.printedPages)));
    const slots=rows.map(([key,correctIndex])=>({id:key,correctIndex,stub:true}));
    const offset=key=>Math.floor(rows.findIndex(([qid])=>qid===key)/groupSize)*groupSize;
    const state={id,rows,file,version,valid,slots,offset,scoped:new Map(),parts:new Map(),
      validPages:map=>rows.every(([key])=>pages(map?.[key]))};
    practice.set(id,state);
    return state;
  }
  function validDirectory(m,id,n){
    return m?.bookId===id&&m.file==='content/textbook-depth/'+id+'.json'&&
      m.source?.edition&&m.coverage&&m.expected?.questions===n&&Array.isArray(m.sourceQuestions)&&m.sourceQuestions.length===n&&
      Array.isArray(m.chapters)&&m.chapters.length&&m.chapters.length===m.expected.chapters&&
      m.chapters.every(c=>typeof c?.id==='string'&&c.id.startsWith(id+'-ch')&&c.title);
  }
  // Fall back to the directory and first full question bundled with this
  // chapter. The ordinary group, paper and workbook still share the slots.
  function chapterStarter(packet,part,s){
    if(packet?.version!==part.version||packet.chapter?.id!==part.cid)return null;
    const d=packet.starter,m=d?.book,q=d?.questions?.[0],source=m?.sourceQuestions?.[0];
    if(!d||d.version!==bridge().practiceVersion(s.id).replace(/-p1$/,'-p2')||
       !validDirectory(m,s.id,s.rows.length)||!s.valid(d,1)||!s.validPages(d.pages)||
       !m.sourceQuestions.every((row,i)=>row?.sourceQuestionKey===s.rows[i][0])||
       !source.sourceNumber||!source.questionScope||q.sourceNumber!==source.sourceNumber||q.questionScope!==source.questionScope||
       typeof q.requiresImage!=='boolean'||!imageLabels[q.imageStatus]||!q.chapterIds.length||!q.unitIds.length||
       !m.chapters.some(c=>c.id===part.cid&&c.number===packet.chapter.number&&c.title===packet.chapter.title))return null;
    if(s.slots[0].stub||s.slots[0].brief){
      s.pages=d.pages;
      s.slots[0]=q;
      s.scoped.set(q.id,d.clinicalUpdates);
    }
    return m;
  }
  // One volume directory and all of its playable questions. A malformed or
  // old file falls back to the original directory and complete groups.
  function paper(id){
    const version=bridge()?.practiceVersion?.(id);
    if(!version||books.has(id))return;
    const s=startPractice(id);
    if(!s)return;
    if(s.paper||s.complete)return s.paper;
    const load=(full)=>json(full?'assets/textbook-workbook/'+id+'.json':'assets/textbook-practice/'+id+'.json',
      full?workbookVersion:version,'high').then(d=>{
      const m=d.book,n=s.rows.length;
      if(d.version!==(full?workbookVersion:version)||!validDirectory(m,id,n)||
         !s.valid(d,n,0,!full)||!s.validPages(d.pages)||d.questions.some((q,i)=>
           q.id!==m.sourceQuestions[i]?.sourceQuestionKey||typeof q.requiresImage!=='boolean'||
           !/^\d+(?:\.\d+)?$/.test(m.sourceQuestions[i].sourceNumber)||!m.sourceQuestions[i].questionScope||
           full&&(q.sourceNumber!==m.sourceQuestions[i].sourceNumber||q.questionScope!==m.sourceQuestions[i].questionScope)||
           !imageLabels[q.imageStatus]||!q.chapterIds.length||!q.unitIds.length))return null;
      if(!s.complete){
        s.pages=d.pages;
        d.questions.forEach((q,i)=>{
          if(!full&&!s.slots[i].stub)return;
          const {questionScope,sourceNumber}=m.sourceQuestions[i];
          s.slots[i]=full?q:{...q,questionScope,sourceNumber,brief:true,options:q.options.map(text=>({text}))};
          s.scoped.set(q.id,d.clinicalUpdates);
        });
        s.playable=true;
        if(full)s.complete=true;
      }
      return m;
    }).catch(()=>null);
    const workbookVersion=version.replace(/-p1$/,'-p2');
    if(!window.OphTextbookWarm)return s.paper=load(false);
    const path='assets/textbook-workbook/'+id+'.json?v='+workbookVersion;
    const started=window.OphTextbookWarm.get(new URL(path,base).href)?.started??clock();
    s.warm=load(true);
    // A slow workbook cannot hold a playable paper hostage. On a deep
    // link the clock starts in head, not when the deferred reader arrives.
    return s.paper=(async()=>{
      let timer,item;
      try{
        item=typeof setTimeout!=='function'?await s.warm:await Promise.race([s.warm,
          new Promise(done=>{timer=setTimeout(()=>done(null),Math.max(0,350-(clock()-started)));})]);
      }finally{if(timer!==undefined&&typeof clearTimeout==='function')clearTimeout(timer);}
      if(item)return item;
      // If both startup scripts and the workbook have stalled, recover the
      // linked question's explanation alongside the playable paper. The
      // validated group is shared with grading and never blocks navigation.
      if(window.OphPageBoot?.recovering?.()){
        const link=route(window.location.hash);
        if(link?.bookId===id&&link.target)requestQuiz(id,link.target);
      }
      try{return await Promise.any([validPaper(s.warm),validPaper(load(false))]);}
      catch(_){return null;}
    })();
  }
  // A slow valid sheet can still win while either legacy route is in flight.
  // A failed request must never outrun a successful one.
  function validPaper(job){
    return job.then(item=>{if(!item)throw Error('無法讀取練習題');return item;});
  }
  async function earlyPaper(job,part){
    if(!job||typeof setTimeout!=='function')return job;
    // Cap this short head start at eight seconds from the warm request.
    // Body progress and retries are handled separately by the network layer.
    const wait=part?.warm&&bridge()?.early?0:part?.warm?Math.max(0,Math.min(850,8000-(clock()-part.started))):850;
    let timer;
    try{return await Promise.race([job,new Promise(done=>{timer=setTimeout(()=>done(null),wait);})]);}
    finally{if(typeof clearTimeout==='function')clearTimeout(timer);}
  }
  function groupRequest(s,offset,priority='high'){
    if(!s.parts.has(offset)){
      const suffix=offset?'-q'+String(offset+1).padStart(3,'0'):'';
      const file='assets/textbook-quiz/'+s.id+suffix+'.json';
      const part=json(file,s.version,priority).then(d=>{
        const n=Math.min(groupSize,s.rows.length-offset);
        if(d.version!==s.version||d.offset!==offset||!s.valid(d,n,offset)||!s.validPages(d.pages))
          throw Error('分組題目與索引不符');
        if(s.complete)return;
        s.pages=d.pages;
        s.slots.splice(offset,n,...d.questions);
        for(const q of d.questions)s.scoped.set(q.id,d.clinicalUpdates);
      }).catch(error=>error);
      s.parts.set(offset,part);
    }
    return s.parts.get(offset);
  }
  function requestQuiz(id,target,start=0){
    const s=startPractice(id);
    if(!s||s.complete)return;
    const offset=target?s.offset(target):start;
    if(offset>=0&&offset<s.rows.length)groupRequest(s,offset,start?'low':'high');
  }
  function nextGroup(b,q,available){
    const state=practice.get(b.bookId);
    if(state.complete)return;
    // The early paper already has every stem. Bring explanations only
    // after practice starts, and slide the window with the filtered order.
    if(state.playable&&(!bridge()?.early||seed?.id!==b.bookId||window.navigator?.connection?.saveData||
       document.visibilityState==='hidden'))return;
    const limit=state.playable?2:3;
    let offset=state.offset(q.id),ahead=0;
    if(q.brief)groupRequest(state,offset);
    for(let i=available.indexOf(q)+1;i<available.length&&ahead<limit;i++){
      const next=state.offset(available[i].id);
      if(next!==offset){groupRequest(state,next,state.playable?'low':'high');offset=next;ahead++;}
    }
  }
  function completePractice(s,d){
    if(d?.bookId!==s.id||!s.valid(d,s.rows.length))throw Error('分冊題目與索引不符');
    s.slots.splice(0,s.rows.length,...d.questions);
    s.scoped.clear();
    s.book.clinicalUpdates=d.clinicalUpdates;
    s.complete=true;
  }
  function compactFallback(s){
    return s.backup||=json(s.file,undefined,'high').then(d=>completePractice(s,d)).catch(error=>error);
  }
  function practiceBook(s){
    if(s.book)return s.book;
    const item=manifest.books.find(b=>b.bookId===s.id);
    return s.book={bookId:s.id,source:item.source,chapters:item.chapters,coverage:{summary:item.coverage},
      questions:s.slots,scoped:s.scoped,practice:true};
  }
  async function loadPractice(id,target,current){
    if(books.has(id))return books.get(id);
    const s=startPractice(id);
    if(!s)return loadBook(id);
    const sheet=paper(id);
    if(sheet&&!s.playable&&!s.expired){
      if(!await earlyPaper(sheet))s.expired=true;
    }
    practiceBook(s);
    const q=target?s.slots.find(row=>row.id===target):selection(s.book).q;
    if(!q?.stub)return s.book;
    const group=loadGroup(s,q,()=>current()&&!s.playable);
    return sheet?Promise.any([validPaper(sheet).then(()=>s.book),group]):group;
  }
  async function loadGroup(s,q,current){
    const id=s.id,offset=s.offset(q.id),part=groupRequest(s,offset);
    // Only a requested question may start a fallback, never a speculative
    // download. The normal idle timeout and in-place retry remain in force.
    let timer;
    const error=typeof setTimeout==='function'?await Promise.race([part,
      new Promise(done=>{timer=setTimeout(()=>done('slow'),850);})]):await part;
    if(timer!==undefined&&typeof clearTimeout==='function')clearTimeout(timer);
    if(!current()||!error||s.complete)return s.book;
    if(error.name==='TimeoutError'){s.parts.delete(offset);throw error;}
    const backup=compactFallback(s);
    // The first failure does not settle the race: the other request may
    // still return valid questions. Only two failed requests need recovery.
    if(error==='slow'&&!await Promise.race([part,backup]))return s.book;
    const [primary,failed]=await Promise.all([part,backup]);
    // A chapter may supply just the first question. Only the requested
    // question proves this group has recovered.
    if(!current()||!failed||s.slots.some(row=>row.id===q.id&&!row.stub))return s.book;
    s.parts.delete(offset);
    s.backup=null;
    if(primary?.name==='TimeoutError')throw primary;
    if(failed.name==='TimeoutError')throw failed;
    return loadBook(id);
  }
  async function loadExtra(){if(window.OphAdvancedCatalog){const merged=await window.OphAdvancedCatalog.extra();extraPack={...merged,source:{edition:merged.packId},chapters:[]};return extraPack;}if(extraPack)return extraPack;extraPending||=json('content/textbook-depth/additional-practice.json').then(p=>{if(p.schemaVersion!==1||p.packId!=='additional-20261020'||p.origin!=='original-extra-practice'||!Array.isArray(p.questions)||p.questions.some(q=>!/^extra-20261020-q\d{3}$/.test(q.id)||!manifest.books.some(b=>b.bookId===q.bookId)||!Array.isArray(q.options)||q.options.length!==4))throw Error('自編練習格式不符');extraPack={...p,source:{edition:p.packId},chapters:[]};return extraPack;}).catch(e=>{extraPending=null;throw e;});return extraPending;}
  function extraHeader(){return '<div class="tb-back">'+button('全部卷別','library')+'</div><header class="tb-heading"><h1>自編陌生病例</h1><p>'+esc(String(extraPack.notice||'全新原創練習，非原書題').replace(/[。.\s]+$/,''))+'。本區額外 '+extraPack.questions.length+' 題，與原書540個題目概念分開記錄。</p><p>先選答案再看逐選項推理；看過解答與掌握相關單元分開記錄。</p></header>';}
  async function openExtra(target,review=false){view.feedbackId=null;view.extra=true;view.bookId=null;view.mode='questions';const token=++request;root.innerHTML='<p role="status">正在載入自編陌生病例…</p>';try{const p=await loadExtra();if(token!==request||!root?.isConnected)return;if(target&&/^extra-20261022-/.test(target)&&!p.questions.some(q=>q.id===target))throw Error('指定進階題目前無法載入');if(target==='review'){view.questionId=null;view.filter='review';}
      else restoreQuestion(p.questions.some(q=>q.id===target)?target:p.questions[0]?.id,review);
      render();}catch(_){if(token===request&&root?.isConnected)root.innerHTML='<div class="tb-empty"><h2>自編練習暫時無法載入</h2><p>請重試，或先回原文書書架。</p>'+button('重試','extra',review?target+'-review':target||'')+button('全部卷別','library')+'</div>';}}
  function totals(){return manifest.books.reduce((a,b)=>{const c=b.coverage||{};a.chapters+=b.expected.chapters;a.questions+=b.expected.questions;a.taught+=c.taughtChapters||0;a.concepts+=c.readyQuestions||0;a.images+=c.verifiedImages||0;return a;},{chapters:0,questions:0,taught:0,concepts:0,images:0});}
  function library(){const t=totals();return '<section class="tb-atlas-entry"><h2>各卷圖解與進階推演</h2><p>收錄各卷原創醫學圖解，搭配鑑別比較、決策理由與病例推演；不需先選取PDF。</p>'+button('瀏覽全部卷別圖解','atlas')+'</section><section class="tb-extra-entry advanced-deep-library"><h2>深度臨床推理</h2><p>把分散章節接成臨床決策：比對衝突線索、檢查限制與治療先後，再練全新Hard病例。</p><a class="btn primary" href="#tab-advanced">開啟深度單元與新病例</a></section><section class="tb-extra-entry"><h2>自編陌生病例</h2><p>把已讀過的概念換成新的病例線索，與原書概念題分開練習。</p>'+button('開始自編陌生題','extra')+'</section><header class="tb-heading"><h1>原文書進階</h1><p>把原書章節讀成機轉、判斷與下一步。從一卷開始，先回想，再看推理。</p></header><div class="tb-scope"><strong>BCSC '+esc(manifest.edition)+'</strong><span>'+t.chapters+' 章來源對照 · '+t.questions+' 個原書題目概念</span><p>教材已補入 '+t.taught+' 章；已重述 '+t.concepts+' 個題目概念。原圖核對另列，與自評掌握分開記錄。</p></div><div class="tb-library">'+manifest.books.map(b=>{const c=b.coverage||{},ac=atlasCount(b.bookId);return '<article class="tb-book"><div class="tb-book-number">'+String(b.section).padStart(2,'0')+'</div><div><h2>'+esc(b.title)+'</h2><p>'+b.expected.chapters+' 章 · '+b.expected.questions+' 個題目概念</p><p class="tb-small">已編寫 '+(c.authoredChapters||0)+' 章／已核對 '+(c.taughtChapters||0)+' 章；題解已編寫 '+(c.authoredQuestions||0)+'／已核對 '+(c.readyQuestions||0)+'；原圖已核對 '+(c.verifiedImages||0)+' 項</p></div>'+'<div class="tb-book-actions">'+button('開啟這卷','book',b.bookId)+button(ac!==null?'圖解與進階 · '+ac+' 個':'圖解與進階','atlas',b.bookId)+'</div></article>';}).join('')+'</div><details class="tb-method"><summary>來源與完成狀態怎麼看</summary><p>章名與題號是來源範圍。只有具體教材或原創題解通過檢查後，才列入已補入或已重述；它們不等於你已掌握，也不表示原圖已核對。文字重述供學習，不能代替最新指引與臨床督導。</p><p>共筆教材保留原來的來源對照；本區另外追溯原文書版次、章節與頁碼。原書全文及未授權圖像未公開。</p></details>';}
  function bookHeader(b){const summary=manifest.books.find(x=>x.bookId===b.bookId),c=b.coverage.summary,ac=atlasCount(b.bookId);return '<div class="tb-back">'+button('全部卷別','library')+'</div><header class="tb-heading"><p class="tb-section">BCSC 第 '+summary.section+' 卷 · '+esc(b.source.edition)+'</p><h1>'+esc(b.source.title)+'</h1><p>教材已編寫 '+c.authoredChapters+' / '+b.chapters.length+' 章，已核對 '+c.taughtChapters+' 章；題解已編寫 '+c.authoredQuestions+' / '+summary.expected.questions+'，已核對 '+c.readyQuestions+'；原圖已核對 '+c.verifiedImages+' 項。</p><div class="tb-atlas-summary"><strong>'+(ac!==null?'原創圖解 '+ac+' 個':'原創醫學圖解')+'</strong><span>搭配進階比較與病例推演</span>'+button('開啟本卷圖解與進階','atlas',b.bookId)+'</div></header>'+pdfPicker(b)+'<nav class="tb-modes" aria-label="本卷閱讀方式">'+[['read','章節深讀'],['atlas','圖解與進階'],['questions','題目推理'],['written','手寫問答'],['coverage','來源與缺口']].map(([m,t])=>button(t,'mode',m,'aria-pressed="'+(view.mode===m)+'"')).join('')+'</nav>';}
  function memoryAidHtml(u){const ma=u.memoryAid;if(!ma)return '';const flow=Array.isArray(ma.visualFlow)?ma.visualFlow:[];return '<section class="tb-memory-card" aria-label="秒懂與速記卡"><div class="tb-ma-grid"><div class="tb-ma-item tb-ma-oneliner"><span class="tb-ma-tag">一句話秒懂</span><p>'+formatRich(ma.oneLiner)+'</p></div><div class="tb-ma-item tb-ma-mnemonic"><span class="tb-ma-tag">記憶口訣</span><p><strong>'+esc(ma.mnemonic)+'</strong></p></div></div>'+(flow.length?'<div class="tb-ma-flow-wrap"><span class="tb-ma-tag">視覺流程圖</span><ol class="tb-visual-flow">'+flow.map((f,i)=>'<li class="tb-vf-node"><div class="tb-vf-step"><span class="tb-vf-num">'+(i+1)+'</span><strong>'+esc(f.step)+'</strong></div><p class="tb-vf-detail">'+formatRich(f.detail)+'</p></li>').join('')+'</ol></div>':'')+'<div class="tb-ma-trigger"><span class="tb-ma-tag">考題秒判</span><p>'+formatRich(ma.examTrigger)+'</p></div></section>';}
  function studyGuideHtml(ch){const sg=ch.studyGuide;if(!sg)return '';const mnemonics=Array.isArray(sg.masterMnemonics)?sg.masterMnemonics:[],contrasts=Array.isArray(sg.quickContrasts)?sg.quickContrasts:[];return '<section class="tb-study-guide" aria-label="本章速記總覽"><div class="tb-sg-header"><span class="tb-sg-badge">本章速記總覽</span><p class="tb-sg-tagline">'+formatRich(sg.chapterTagline)+'</p></div>'+(mnemonics.length?'<div class="tb-sg-mnemonics">'+mnemonics.map(m=>'<div class="tb-sg-card"><span class="tb-sg-label">'+esc(m.label)+'</span><strong class="tb-sg-formula">'+esc(m.formula)+'</strong><p>'+formatRich(m.meaning)+'</p></div>').join('')+'</div>':'')+(contrasts.length?'<div class="tb-sg-contrasts"><h3>秒辨對照</h3><dl>'+contrasts.map(c=>'<div><dt>'+formatRich(c.pair)+'</dt><dd>'+formatRich(c.rule)+'</dd></div>').join('')+'</dl></div>':'')+'</section>';}
  function chapterToolbar(b,ch){if(!ch.units.length)return '<p class="tb-chapter-atlas">'+button('搭配本卷圖解延伸閱讀','atlas',b.bookId)+button('本章手寫問答','jump-written',ch.id,'class="tb-atlas-link-btn"')+'</p>';return '<div class="tb-read-toolbar" role="region" aria-label="本章學習工具"><div class="tb-style-switch"><span>學習視圖：</span>'+button('完整精讀','read-style','full','aria-pressed="'+(readStyle==='full')+'"')+button('圖解速記（好背模式）','read-style','digest','aria-pressed="'+(readStyle==='digest')+'"')+button('搭配本卷圖解延伸閱讀','atlas',b.bookId,'class="tb-atlas-link-btn"')+button('本章手寫問答','jump-written',ch.id,'class="tb-atlas-link-btn"')+'</div><nav class="tb-unit-pills" aria-label="本章單元快速跳轉">'+ch.units.map((u,i)=>button((i+1)+'. '+esc(u.title),'jump-unit',u.id,'class="tb-unit-pill"')).join('')+'</nav></div>';}
  function unit(u,book=data(),seenAtlas=null,seenUpdates=null){const mark=record('unit',u.id);const na=u.notApplicable||{};const bookId=book?.bookId||view.bookId,unitVisuals=window.TextbookAtlas?.renderInlineUnitCards?window.TextbookAtlas.renderInlineUnitCards(bookId,u.id,zoomedInlineAtlas,seenAtlas):(window.OphTextbookAtlas?.renderInlineUnitCards?.(bookId,u.id,zoomedInlineAtlas,seenAtlas)||'');function section(title,key,body){if(u[key]?.length){const inner='<section class="tb-domain"><h3>'+title+'</h3>'+body+'</section>';if(readStyle==='digest'&&key!=='differential'){const keepOpen=key==='imageClues'&&(u.imageClues||[]).some((_,n)=>openFigures.has(u.id+'|'+n));return '<details class="tb-digest-fold"'+(keepOpen?' open':'')+'><summary>展開詳讀：'+title+'（'+u[key].length+' 項）</summary>'+inner+'</details>';}return inner;}return na[key]?'<p class="tb-na">'+title+'：'+esc(na[key])+'</p>':'';}
    return '<article class="tb-unit" id="'+esc(u.id)+'"><header><h2>'+esc(u.title)+'</h2><span class="tb-status">'+label(u.status)+'</span></header>'+sourceRefs(u.sourceRefs)+memoryAidHtml(u)+unitVisuals+section('機轉與因果','mechanism',list(u.mechanism||[])+renderCalcChecks(u.calculationChecks))+section('看到什麼，代表什麼','clinicalClues','<dl class="tb-clues tb-clinical-clues">'+(u.clinicalClues||[]).map(c=>'<div><dt>'+formatRich(c.finding)+'</dt><dd>'+formatRich(c.meaning)+'</dd></div>').join('')+'</dl>')+section('鑑別與分辨線索','differential','<div class="tb-table-wrap"><table><thead><tr><th>鑑別</th><th>支持／反對</th><th>下一個分辨點</th></tr></thead><tbody>'+(u.differential||[]).map(d=>'<tr><th>'+formatRich(d.diagnosis)+'</th><td><b>支持：</b>'+formatRich(d.for)+'<br><b>反對：</b>'+formatRich(d.against)+'</td><td>'+formatRich(d.discriminator)+'</td></tr>').join('')+'</tbody></table></div>')+section('檢查要回答的問題','investigations','<div class="tb-investigations">'+(u.investigations||[]).map(i=>'<section><h4>'+formatRich(i.test)+'</h4><p><b>目的：</b>'+formatBullet(i.purpose)+'</p><p><b>解讀：</b>'+formatBullet(i.interpretation)+'</p><p class="tb-small"><b>限制：</b>'+formatBullet(i.limitation)+'</p></section>').join('')+'</div>')+section('分層處置與理由','management','<ol class="tb-management">'+(u.management||[]).map(m=>'<li><strong>'+formatRich(m.stage)+'</strong><p class="tb-condition">'+formatRich(m.condition)+'</p><p>'+formatBullet(m.action)+'</p><p><b>理由：</b>'+formatBullet(m.rationale)+'</p><p class="tb-small"><b>留意：</b>'+formatBullet(m.caution)+'</p></li>').join('')+'</ol>')+section('圖像判讀線索','imageClues',(u.imageClues||[]).map((i,n)=>'<div class="tb-image-clue"><span class="tb-image-status">'+esc(imageLabels[i.status]||imageLabels['not-reviewed'])+'</span><h4>'+esc(i.modality)+'</h4><p><b>找：</b>'+formatRich(i.clue)+'</p><p><b>解讀：</b>'+formatRich(i.interpretation)+'</p>'+(i.figureId||i.pdfPage?'<p class="tb-source">'+esc(i.figureId||'')+(i.pdfPage?' · PDF p. '+esc(i.pdfPage):'')+'</p>':'')+(Number.isInteger(i.pdfPage)&&i.pdfPage>0?(openFigures.has(u.id+'|'+n)?button('收起原書圖頁','unit-figure',u.id+'|'+n,'aria-expanded="true"')+figureFrame(view.bookId,i.pdfPage):button('在這裡顯示原書圖頁 p. '+i.pdfPage,'unit-figure',u.id+'|'+n,'aria-expanded="false"')):'')+'</div>').join(''))+section('易錯之處','pitfalls','<dl class="tb-clues tb-pitfalls">'+(u.pitfalls||[]).map(p=>'<div class="tb-pitfall-card"><dt><span class="tb-pf-tag tb-pf-mistake">✗ 常見誤區</span>'+formatRich(p.mistake)+'</dt><dd><span class="tb-pf-tag tb-pf-correct">✓ 臨床正解</span>'+formatRich(p.correction)+'</dd></div>').join('')+'</dl>')+updates(u,[],seenUpdates)+renderRecall(u.recall)+'<div class="tb-self"><span>這一單元的自評</span>'+button('待複習','rate',u.id+'|review','aria-pressed="'+(mark?.rating==='review')+'"')+button('能解釋','rate',u.id+'|known','aria-pressed="'+(mark?.rating==='known')+'"')+'</div></article>';}
  function reading(b){const ch=chapter();if(!ch)return '<p>這卷章節尚未補入。</p>';const seenAtlas=new Set(),seenUpdates=new Set(),zhTitle=CHAPTER_ZH_TITLES[ch.id]||'',chapterUnitIds=ch.units.map(u=>u.id),atlas=window.TextbookAtlas||window.OphTextbookAtlas,visuals=atlas?.renderInlineChapterCards?atlas.renderInlineChapterCards(b.bookId,ch.id,chapterUnitIds,zoomedInlineAtlas):(atlas?.inlineChapterHtml?.(b.bookId,ch.id,zoomedInlineAtlas)||''),writtenInline=window.OphWritten?.bcscChapterHtml?.(b.bookId,ch.id)??'<div data-written-slot="bcsc-chapter" data-book-id="'+esc(b.bookId)+'" data-chapter-id="'+esc(ch.id)+'"></div>';return '<div class="tb-reading"><aside class="tb-chapter-nav" aria-label="本卷章節">'+b.chapters.map(c=>{const czh=CHAPTER_ZH_TITLES[c.id];return button('<span>'+c.number+'</span><span class="tb-nav-label">'+esc(c.title)+(czh?'<small class="tb-nav-zh">'+esc(czh.split('：')[0])+'</small>':'')+'</span>','chapter',c.id,(c.id===ch.id?'aria-current="page"':''));}).join('')+'</aside><div class="tb-chapter"><header class="tb-chapter-heading"><p>第 '+ch.number+' 章</p><h2>'+esc(ch.title)+'</h2>'+(zhTitle?'<p class="tb-chapter-zh">'+esc(zhTitle)+'</p>':'')+sourceRefs(ch.sourceRefs)+'</header>'+chapterToolbar(b,ch)+lateAtlas(b.bookId)+studyGuideHtml(ch)+visuals+updates({},scopedUpdates(b,'chapterIds',ch.id),seenUpdates)+(ch.units.length?ch.units.map(u=>unit(u,b,seenAtlas,seenUpdates)).join(''):'<p class="tb-empty">這一章只有來源對照，教材尚待補入；不列為已完成。</p>')+(writtenInline?'<div id="tb-written-'+esc(ch.id)+'">'+writtenInline+'</div>':'')+'</div></div>';}
  function selection(b){const progressKind=view.extra?'extra-question':'question',all=b.questions;const available=view.filter==='review'?all.filter(q=>{const r=record(progressKind,q.id);return q.id===view.feedbackId||!r?.revealed||r.choice!==q.correctIndex;}):all;const q=available.find(q=>q.id===view.questionId)||available[0];return {progressKind,available,q};}
  function explanation(q,order=optionOrder(q)){
    const adv=window.OphAdvanced?.reasoningHtml(q,true)||'';
    const text=adv?coreExplanation(q):String(q.explanation||'');
    return (text?'<p>'+esc(text)+'</p>':'')+adv+'<ol class="tb-rationales">'+order.map((i,position)=>{const o=q.options[i];return '<li><strong>'+String.fromCharCode(65+position)+' · '+(i===q.correctIndex?'本題正確':'本題不選')+'</strong><p>'+esc(o.rationale)+'</p>'+(o.whenTrue?'<p class="tb-small"><b>在哪種設定可能成立：</b>'+esc(o.whenTrue)+'</p>':'')+'</li>';}).join('')+'</ol>';
  }
  // Only the explanation slot changes after a submission. A stale response
  // must never grade again, move focus or replace another question.
  function pendingExplanation(b,q,seen){
    const token=request;
    Promise.resolve().then(async()=>{
      const slot=root?.querySelector('[data-tb-explanation="'+q.id+'"]');
      const current=()=>slot?.isConnected&&token===request&&view.mode==='questions'&&
        view.questionId===q.id&&view.bookId===b.bookId&&record('question',q.id)?.revealed;
      if(!current())return;
      const state=practice.get(b.bookId),offset=state.offset(q.id);
      try{
        const part=state.complete?null:groupRequest(state,offset);
        // Return the first *valid* answer. A failed group must not start
        // a second transfer while the same volume is already in flight.
        const error=await (state.warm?Promise.race([part,state.warm.then(()=>state.complete?null:part)]):part);
        if(error&&state.warm)await state.warm;
        if(error&&!state.complete){
          state.parts.delete(offset);
          if(!current())return;
          if(error.name==='TimeoutError')throw error;
          const failed=await compactFallback(state);
          if(failed){
            state.backup=null;
            if(!current())return;
            if(failed.name==='TimeoutError')throw failed;
            try{completePractice(state,{clinicalUpdates:[],...await loadBook(state.id)});}
            catch(e){books.delete(state.id);throw e;}
          }
        }
        if(!current())return;
        const full=state.slots.find(x=>x.id===q.id);
        slot.innerHTML=explanation(full)+updates(full,[],seen);
        slot.closest('.tb-grade').className='tb-feedback';
      }catch(_){
        if(current())slot.innerHTML='解析暫時無法載入。'+button('重試解析','retry-explanation',q.id);
      }
    });
    return '<div role="status" data-tb-explanation="'+esc(q.id)+'">正在載入逐選項推理…</div>';
  }
  function answerClass(q,selected,i){return i===q.correctIndex?'correct':i===selected?'wrong':'';}
  function answerFeedback(b,q,rec,seenUpdates,order){
    const selected=rec?.choice,verified=q.readiness==='ready',revealed=!verified||rec?.revealed===true;
    return '<div class="tb-question-actions">'+(verified?button(revealed?'重新作答':'看逐選項推理',revealed?'retry':'reveal',q.id,selected===undefined?'disabled':''):'')+'</div>'+(revealed?'<section class="'+(q.brief?'tb-grade':'tb-feedback')+'"><h3>'+(!verified?'待核對的原創題解':selected===q.correctIndex?'答對了，確認理由是否相同':'先找出改變答案的線索')+'</h3>'+(verified&&rec?.revealed&&Number.isInteger(selected)?bridge()?.difficultyNote?.(q.id,view.extra?'extra':'book')||'':'')+(q.brief?pendingExplanation(b,q,seenUpdates):explanation(q,order))+(window.OphStudy?.ratingHtml(view.extra?'extra':'book',q.id)||'')+updates(q,[],seenUpdates)+sourceRefs(q.sourceRefs,view.extra?q.bookId:view.bookId)+'<div class="tb-related">'+(view.extra?q.unitIds.map((id,i)=>button('回讀相關單元 '+(i+1),'linked-unit',id.match(/^bcsc-s\d{2}/)[0]+'|'+id)):q.chapterIds.map(id=>{const c=b.chapters.find(c=>c.id===id);return c?button('回讀：'+esc(c.title),'chapter',id):'';})).join('')+'</div></section>':'');
  }
  // The normal all-questions view keeps its order when an answer is marked.
  // Update only the answer controls and feedback after the saved choice matches.
  function showAnswer(b,q,a){
    if(view.mode!=='questions'||view.extra||view.filter!=='all'||view.questionId!==q.id||
       view.bookId!==b.bookId||window.location?.hash!=='#textbook-'+q.id||q.brief||
       opening?.token===request||!root?.isConnected||!root.contains?.(a)||
       scopedUpdates(b,'questionIds',q.id).length)return false;
    const actions=a.closest('.tb-question-actions'),options=actions?.previousElementSibling;
    if(!options?.matches('.tb-options')||!actions.nextElementSibling?.matches('.tb-question-nav'))return false;
    const buttons=options.children,order=optionOrder(q),rec=record('question',q.id);
    if(!rec?.revealed||!order.includes(rec.choice)||buttons.length!==order.length||
       !order.every((i,n)=>buttons[n].dataset.value===q.id+'|'+i&&
         buttons[n].getAttribute('aria-pressed')===String(i===rec.choice)))return false;
    window.OphStudy?.context('book',q.id);
    order.forEach((i,n)=>{
      buttons[n].disabled=true;
      buttons[n].className=answerClass(q,rec.choice,i);
    });
    actions.outerHTML=answerFeedback(b,q,rec,new Set(),order);
    return true;
  }
  // A draft changes only the pressed answer and the submit button. Keep
  // keyboard focus, the open PDF, and the rest of the reader in place.
  function showChoice(b,q,a){
    if(view.extra||view.filter!=='all'||view.questionId!==q.id||view.bookId!==b.bookId||
       !b.practice||!practice.get(b.bookId)?.complete||window.location?.hash!=='#textbook-'+q.id||
       opening?.token===request||!root?.isConnected||!root.contains?.(a))return false;
    const options=a.closest('.tb-options'),actions=options?.nextElementSibling;
    const submit=actions?.firstElementChild,rec=record('question',q.id);
    if(!actions?.matches('.tb-question-actions')||!actions.nextElementSibling?.matches('.tb-question-nav')||
       submit?.dataset.tbAction!=='reveal'||submit.dataset.value!==q.id||rec?.revealed||
       a.dataset.value!==q.id+'|'+rec?.choice)return false;
    const order=optionOrder(q),buttons=options.children;
    if(buttons.length!==order.length||!order.every((i,n)=>buttons[n].dataset.value===q.id+'|'+i&&!buttons[n].disabled))return false;
    order.forEach((i,n)=>buttons[n].setAttribute('aria-pressed',String(i===rec.choice)));
    submit.disabled=false;
    return true;
  }
  // Keep the stem, PDF and options mounted. Older shells need a whole-card
  // swap so their root observer can switch from reviewing a mistake to practice.
  function retryCard(b,q,a){
    const panel=root?.lastElementChild;
    if(view.extra||view.filter!=='all'||view.questionId!==q.id||view.bookId!==b.bookId||
       !b.practice||!practice.get(b.bookId)?.complete||window.location?.hash!=='#textbook-'+q.id||
       opening?.token===request||!root.isConnected||!panel?.matches?.('.tb-question,.tb-question-layout')||
       !panel.previousElementSibling?.matches('.tb-question-toolbar')||!panel.contains(a)||
       !a.closest('.tb-question-actions')||record('question',q.id)?.revealed!==false)return false;
    const focused=document.activeElement===a,actions=a.closest('.tb-question-actions');
    const feedback=actions.nextElementSibling,options=actions.previousElementSibling;
    const shell=bridge(),rec=record('question',q.id),order=optionOrder(q);
    if(typeof shell?.activityChanged==='function'&&actions.firstElementChild===a&&
       feedback?.matches('.tb-feedback')&&feedback.nextElementSibling?.matches('.tb-question-nav')&&
       options?.matches('.tb-options')&&options.children.length===order.length&&
       order.includes(rec.choice)&&order.every((i,n)=>{
         const button=options.children[n];
         return button.disabled&&button.dataset.value===q.id+'|'+i&&
           button.getAttribute('aria-pressed')===String(i===rec.choice);
       })){
      window.OphStudy?.context('book',q.id);
      for(const button of options.children){
        button.disabled=false;
        button.className='';
      }
      feedback.remove();
      actions.outerHTML=answerFeedback(b,q,rec,new Set());
      shell.activityChanged();
    }else panel.outerHTML=questions(b,true);
    const first=root.querySelector('.tb-options button'),nearest={block:'nearest',inline:'nearest',behavior:'instant'};
    first?.scrollIntoView?.(nearest);
    if(focused){
      const selected=root.querySelector('.tb-options [aria-pressed="true"]');
      selected?.focus({preventScroll:true});
      if(selected!==first)selected?.scrollIntoView?.(nearest);
    }
    return true;
  }
  function questions(b,articleOnly=false){
    const {progressKind,available,q}=selection(b);
    view.questionId=q?.id||null;
    questionHash(view.questionId);
    if(q&&b.practice)nextGroup(b,q,available);
    window.OphStudy?.context(q?(view.extra?'extra':'book'):null,q?.id);const rec=q?record(progressKind,q.id):null;const selected=rec?.choice;const verified=q?.readiness==='ready';const revealed=!verified||rec?.revealed===true;const seenUpdates=new Set();
    const order=q?optionOrder(q):null,index=available.indexOf(q);
    const toolbar=articleOnly?'':(!verified&&q?'<p class="tb-draft-notice">本題已編寫，仍待來源與醫學核對；目前只供檢閱推理，不記錄答題成績。</p>':'')+'<div class="tb-question-toolbar"><label>練習範圍 <select data-tb-filter><option value="all" '+(view.filter==='all'?'selected':'')+'>全部已補入概念</option><option value="review" '+(view.filter==='review'?'selected':'')+'>未答與待複習</option></select></label><span>'+available.length+' 題可練習</span></div>';
    return toolbar+(q?withFigures(q,view.extra?q.bookId:view.bookId,'<article class="tb-question"><div class="tb-question-meta"><span>'+(index+1)+' / '+available.length+'</span><span>'+(view.extra?'自編原創練習 · '+esc(manifest.books.find(x=>x.bookId===q.bookId)?.title||''):esc(q.questionScope==='chapter-inline'?'章內練習':'卷末練習')+' · 原書題號 '+esc(q.sourceNumber))+'</span><span>'+esc(imageLabels[q.imageStatus]||imageLabels['not-reviewed'])+'</span></div>'+updates({},scopedUpdates(b,'questionIds',q.id),seenUpdates)+'<h2>'+esc(q.stem)+'</h2><div class="tb-options" role="group" aria-label="答案選項">'+order.map((i,position)=>{const o=q.options[i];return button('<span class="tb-option-letter">'+String.fromCharCode(65+position)+'</span><span>'+esc(o.text)+'</span>','answer',q.id+'|'+i,'aria-pressed="'+(selected===i)+'" '+(revealed?'disabled':'')+' class="'+(revealed?answerClass(q,selected,i):'')+'"');}).join('')+'</div>'+answerFeedback(b,q,rec,seenUpdates,order)+'<div class="tb-question-nav">'+button('上一題','question',available[(index-1+available.length)%available.length].id)+button('下一題','question',available[(index+1)%available.length].id)+'</div></article>'):'<p class="tb-empty">這個範圍沒有待複習題。可切回全部概念，或回章節練習解釋。</p>');}
  function coverage(b){const c=b.coverage;return '<section class="tb-coverage"><h2>來源對照與仍待補的部分</h2><p>原書題目概念使用重新編寫的題幹與選項。原圖核對、來源答案核對與學習自評各自記錄。</p><p class="tb-source">'+esc(b.source.title)+' · '+esc(b.source.edition)+' · PDF '+b.source.pdfPageCount+' 頁</p><div class="tb-table-wrap"><table><thead><tr><th>章節</th><th>教材</th><th>原圖</th><th>仍待補</th></tr></thead><tbody>'+c.chapterRows.map(r=>{const ch=b.chapters.find(c=>c.id===r.chapterId);return '<tr><th>'+esc(ch?.title||r.chapterId)+'</th><td>'+label(r.teachingStatus)+'</td><td>'+esc(imageLabels[r.originalImageStatus])+'</td><td>'+esc(r.gaps.join('；')||'目前未另列')+'</td></tr>';}).join('')+'</tbody></table></div><h3>題目概念對照</h3><div class="tb-table-wrap"><table><thead><tr><th>原題號</th><th>概念重述</th><th>來源答案</th><th>原圖與缺口</th></tr></thead><tbody>'+c.questionRows.map(r=>'<tr><th>'+esc(r.questionScope==='chapter-inline'?'章內 ':'卷末 ')+esc(r.sourceNumber)+'</th><td>'+(r.questionId?button(label(r.conceptStatus),'question',r.questionId):label(r.conceptStatus))+'</td><td>'+esc({matched:'已對照',missing:'來源缺答案',unverified:'尚未核對'}[r.sourceAnswerStatus]||'尚未核對')+'</td><td>'+esc(imageLabels[r.originalImageStatus])+(r.gaps.length?'<br>'+esc(r.gaps.join('；')):'')+'</td></tr>').join('')+'</tbody></table></div></section>';}
  function render(){if(!root?.isConnected||!manifest||opening?.token===request)return;
    if(view.mode==='questions'&&!view.extra&&data()?.practice&&selection(data()).q?.stub){
      void openBook(view.bookId,view.chapterId,'questions');return;
    }
    if(view.mode==='atlas'){void openAtlas(view.bookId,view.atlasId,false);return;}if(!data()||!view.extra&&view.mode!=='questions')window.OphStudy?.context(null,null);root.innerHTML=view.extra&&data()?extraHeader()+questions(data()):view.bookId&&data()?bookHeader(data())+(view.mode==='read'?reading(data()):view.mode==='questions'?questions(data()):view.mode==='written'?(window.OphWritten?.bcscBookHtml?.(data().bookId)||'<div data-written-slot="bcsc-book" data-book-id="'+esc(data().bookId)+'"></div>'):coverage(data())):(!view.bookId&&view.mode==='written'?'<div class="tb-back">'+button('全部卷別','library')+'</div>'+(window.OphWritten?.bcscBookHtml?.(null)||'<div data-written-slot="bcsc-book" data-book-id="all"></div>'):library());if(view.mode!=='questions')window.OphWritten?.bindContainer?.(root);}
  async function openBook(id,target,initialMode='read',prefetched=null,review=false){
    if(view.bookId!==id){view.questionId=null;if(initialMode==='read')view.filter='all';}
    view.feedbackId=null;view.extra=false;view.bookId=id;
    const token=++request;
    opening={token,id,target,initialMode,review};
    const current=()=>token===request&&root?.isConnected;
    // A reader can resume the previous chapter even while a new download is pending.
    const previous=readingCopy?.bookId===id?readingCopy.chapters.find(c=>c.units)?.id:null;
    const back=previous?button('回到已開啟的章節','chapter',previous):'';
    root.innerHTML='<div class="tb-back">'+button('全部卷別','library')+back+'</div><p role="status">正在開啟這卷教材…</p>';
    let grace;
    try{
      const questionLink=target&&manifest.books.find(b=>b.bookId===id)?.sourceQuestions?.some(q=>q.sourceQuestionKey===target);
      const needsFigures=!questionLink&&initialMode==='read';
      const book=needsFigures?loadReading(id,target,current,prefetched||startChapter(id,target)):
        questionLink||initialMode==='questions'?loadPractice(id,questionLink?target:null,current):loadBook(id);
      // At slow speeds the much larger figures should not compete with the
      // last part of the chapter. Keep the original grace deadline.
      const figures=needsFigures&&atlasApi()?book.then(()=>current()?ensureAtlas(id):null,()=>null):null;
      // Count the parallel chapter request toward the same 250 ms window.
      // Late figures remain opt-in, without moving text already being read.
      const elapsed=prefetched?clock()-prefetched.started:0;
      const early=figures&&atlasVolume(id)&&typeof setTimeout==='function'?
        prefetched?.warm&&elapsed>=250?null:Promise.race([figures,new Promise(done=>{grace=setTimeout(done,Math.max(0,250-elapsed));})]):figures;
      const [b]=await Promise.all([book,early]);
      if(!current())return false;
      // The module may also have arrived during the book download.
      if(needsFigures&&atlasVolume(id)&&atlasApi()&&!atlasReady(id))watchAtlas(id,figures||ensureAtlas(id));
      if(!b.questions)readingCopy=b;
      if(initialMode!=='read'){
        view.mode=initialMode;
        view.chapterId=b.chapters.find(c=>c.id===target)?.id||b.chapters[0]?.id;
      }else if(target&&b.questions?.some(q=>q.id===target)){
        view.mode='questions';restoreQuestion(target,review);
        if(!b.chapters.some(c=>c.id===view.chapterId))view.chapterId=b.chapters[0]?.id;
      }else{
        view.mode='read';view.chapterId=b.chapters.find(c=>c.id===target||c.units?.some(u=>u.id===target))?.id||b.chapters[0]?.id;
      }
      opening=null;
      render();
      if(b.questions&&!b.practice)readingCopy=null;
      if(target&&/-u\d{2}$/.test(target))root.querySelector('#'+target)?.scrollIntoView({block:'start'});
      return true;
    }catch(_){
      if(!current())return false;
      if(!opening){
        // Rendering a malformed response failed. Invalidate only that data,
        // never the chapter being left for a still-unavailable quiz.
        if(view.mode==='questions')practice.delete(id);
        if(!books.delete(id))chapterParts.delete(view.chapterId);
      }
      opening={token,id,target,initialMode,review};
      root.innerHTML='<div class="tb-empty"><h2>這卷暫時無法開啟</h2><p>請重試載入，或先回書架選擇其他卷。</p>'+button('重試','retry-book')+back+button('全部卷別','library')+'</div>';
      return false;
    }finally{
      if(grace!==undefined&&typeof clearTimeout==='function')clearTimeout(grace);
    }
  }
  function action(e){const a=e.target.closest('[data-tb-action]');if(!a||a.disabled)return;const value=a.dataset.value,kind=a.dataset.tbAction;if(['library','book','mode','chapter','question','linked-unit','extra','retry','open-atlas-unit','jump-written'].includes(kind))window.OphStudy?.leave();const b=data();
    if(bridge()?.early){
      // Other tools need the full app. Preserve the requested URL for
      // handoff instead of grading a different bank against this volume.
      if(kind==='library'){window.location.hash='#textbook';return;}
      if(kind==='jump-written'||kind==='mode'&&value==='written'){
        window.location.hash='#textbook-written-'+view.bookId;return;
      }
      if(kind==='open-atlas-unit'||kind==='mode'&&value==='atlas'){
        window.location.hash='#textbook-atlas-'+view.bookId+(kind==='open-atlas-unit'?'-'+value:'');return;
      }
    }
    if(kind==='reload'||kind==='retry-book'){
      const s=practice.get(kind==='reload'?route(window.location.hash)?.bookId:opening?.id);
      if(s?.expired&&!s.playable){s.paper=null;s.expired=false;}
    }
    if(kind==='reload'){void mount(root);return;}
    if(kind==='retry-explanation'&&view.questionId===value){render();return;}
    if(kind==='retry-book'&&opening?.token===request){
      void openBook(opening.id,opening.target,opening.initialMode,null,opening.review);return;
    }
    if(kind==='retry-open-atlas'&&view.mode==='atlas'){
      // A failed script cannot retry its JSON loader. Reload the same deep link.
      if(!window.OphTextbookAtlas)window.location.reload();
      else void openAtlas(view.bookId,view.atlasId);
      return;
    }
    if(kind==='atlas'){void openAtlas(value||null);return;}
    if(kind==='atlas-show'){render();root.querySelector('.tb-chapter-heading')?.scrollIntoView({block:'start'});return;}
    if(kind==='atlas-retry'){
      if(!atlasApi())window.location.reload();
      else requestChapterAtlas();
      return;
    }
    if(kind==='read-style'){readStyle=value==='digest'?'digest':'full';render();return;}
    if(kind==='inline-atlas-zoom'){if(!/^atlas-s(?:0[1-9]|1[0-3])-(?:0[1-9]|[1-9]\d)$/.test(value))return;if(zoomedInlineAtlas.has(value))zoomedInlineAtlas.delete(value);else zoomedInlineAtlas.add(value);render();return;}
    if(kind==='open-atlas-unit'){if(!view.bookId||!/^atlas-s(?:0[1-9]|1[0-3])-(?:0[1-9]|[1-9]\d)$/.test(value)||!value.startsWith('atlas-'+view.bookId.slice(5)+'-'))return;void openAtlas(view.bookId,value);return;}
    if(kind==='jump-unit'){if(!/^bcsc-s(?:0[1-9]|1[0-3])-ch\d{3}-u\d{2}$/.test(value))return;setHash(value);const id=typeof CSS!=='undefined'&&CSS.escape?CSS.escape(value):value;root.querySelector('#'+id)?.scrollIntoView?.({block:'start'});return;}
    if(kind==='jump-written'){const el=value?root.querySelector('#tb-written-'+value):null;if(el){el.scrollIntoView?.({block:'start'});}else{view.mode='written';setHash();render();}return;}
    if(kind==='library'){request++;view.filter='all';view.mode='read';view.atlasId=null;view.feedbackId=null;view.extra=false;view.bookId=null;setHash();if(manifest?.partial||!atlasPack&&!atlasVolume('bcsc-s01'))void mount(root);else render();}
    if(kind==='extra'){
      view.questionId=null;view.extra=true;view.bookId=null;view.mode='questions';
      setHash(value);
      const link=route('#textbook-extra-'+value);
      void openExtra(link?.target||value,link?.review);
    }
    if(kind==='linked-unit'){const [bid,uid]=value.split('|');if(!/^bcsc-s(?:0[1-9]|1[0-3])$/.test(bid)||!/^bcsc-s\d{2}-ch\d{3}-u\d{2}$/.test(uid)||!uid.startsWith(bid+'-'))return;view.extra=false;view.questionId=null;view.filter='all';view.bookId=bid;setHash(uid);void openBook(bid,uid);}
    if(kind==='book'){view.extra=false;view.mode='read';view.questionId=null;view.chapterId=null;view.bookId=value;setHash();openBook(value);}
    if(kind==='mode'){
      if(value==='atlas'){void openAtlas(view.bookId);return;}
      const returning=value==='questions'&&view.mode==='read'&&view.filter==='all'&&view.questionId;
      view.feedbackId=null;view.mode=value;
      const cid=chapter()?.id;
      // A solved review item may just have left the list. Publish the next
      // eligible target before waiting for its group, including on retry.
      if(value==='questions'&&data()?.questions)questionHash(selection(data()).q?.id);
      else setHash(value==='read'?cid:'');
      if((value==='questions'||value==='coverage')&&!books.has(view.bookId)){
        const state=practice.get(view.bookId);
        if(value==='questions'&&view.filter==='all'&&state?.complete&&opening?.token!==request){
          // The complete workbook was already checked against the answer
          // index. Invalidate old atlas callbacks without flashing a loader.
          request++;
          practiceBook(state);
          render();
          // Resume only the same graded item after reading. The smallest
          // scroll to its action leaves space above for the existing options.
          if(returning&&view.questionId===returning){
            const retry=root.querySelector('.tb-question-actions [data-tb-action="retry"]');
            if(retry?.dataset.value===returning)
              retry.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
          }
          return;
        }
        void openBook(view.bookId,cid,value);return;
      }
      if(value==='read'){
        const pending=!atlasReady(view.bookId)&&!atlasFailed.has(view.bookId);
        if(!chapter()?.units||opening?.token===request||pending&&!atlasVolume(view.bookId)){
          void openBook(view.bookId,cid);return;
        }
        // Returning to a validated chapter needs no second grace period.
        // Keep late diagrams opt-in, just like a chapter already on screen.
        render();
        if(pending)requestChapterAtlas();
        return;
      }
      render();
    }
    if(kind==='chapter'){
      if(!b?.chapters.some(c=>c.id===value))return;
      view.mode='read';setHash(value);
      const show=()=>root.querySelector('.tb-chapter-heading')?.scrollIntoView({block:'start'});
      if(opening?.token===request||!books.has(view.bookId)){
        void openBook(view.bookId,value).then(done=>{if(done)show();});return;
      }
      view.chapterId=value;render();show();
    }
    if(kind==='question'){
      // The all-questions list retains its header, filter and count. Replace
      // the article and any figure together, using the same renderer as a reload.
      const panel=root.lastElementChild;
      const direct=view.mode==='questions'&&!view.extra&&view.filter==='all'&&b?.practice&&
        view.bookId===b.bookId&&window.location?.hash==='#textbook-'+view.questionId&&
        opening?.token!==request&&root.isConnected&&panel?.matches?.('.tb-question,.tb-question-layout')&&
        panel.previousElementSibling?.matches('.tb-question-toolbar')&&panel.contains(a)&&
        a.closest('.tb-question-nav')&&b.questions.some(q=>q.id===value&&q.readiness==='ready'&&!q.stub);
      view.feedbackId=null;view.questionId=value;view.mode='questions';questionHash(value);
      if(direct){
        const keyboard=e.detail===0&&document.activeElement===a;
        const position=keyboard&&a===a.parentElement.firstElementChild?'first':'last';
        panel.outerHTML=questions(b,true);
        if(keyboard)root.querySelector('.tb-question-nav button:'+position+'-child')?.focus({preventScroll:true});
      }else render();
      root.querySelector('.tb-question')?.scrollIntoView({block:'start'});
    }
    if(kind==='figure'){view.figure=value;render();}
    if(kind==='unit-figure'){if(!/^bcsc-s\d{2}-ch\d{3}-u\d{2}\|\d+$/.test(value))return;if(openFigures.has(value))openFigures.delete(value);else openFigures.add(value);render();}
    if(kind==='rate'){const [id,rating]=value.split('|');if(view.mode!=='read'||!chapter()?.units?.some(u=>u.id===id))return;bridge()?.write('unit',id,{rating,edition:b.source.edition});render();root.querySelector('#'+id+' .tb-self button[aria-pressed="true"]')?.focus();}
    if(kind==='answer'){
      const [id,n]=value.split('|'),q=b?.questions?.find(item=>item.id===id&&item.readiness==='ready');
      if(view.mode!=='questions'||!q)return;
      bridge()?.write(view.extra?'extra-question':'question',id,{choice:Number(n),revealed:false,edition:b.source.edition});
      if(!showChoice(b,q,a))render();
    }
    if(kind==='reveal'||kind==='retry'){
      const q=b?.questions?.find(q=>q.id===value&&q.readiness==='ready');
      if(view.mode!=='questions'||!q)return;
      const progressKind=view.extra?'extra-question':'question',old=record(progressKind,value);
      if(!old)return;
      const reveal=kind==='reveal';
      if(reveal){
        if(old.revealed)return;
        window.OphStudy?.commit(view.extra?'extra':'book',value,old.choice===q.correctIndex);
      }
      view.feedbackId=reveal?value:null;
      bridge()?.write(progressKind,value,{...old,revealed:reveal,edition:b.source.edition});
      if(!(reveal?showAnswer(b,q,a):retryCard(b,q,a)))render();
    }
  }
  async function mount(target){watchAtlasScript();root=target;if(!root)return;if(!root.dataset.tbBound){root.dataset.tbBound='true';root.addEventListener('click',action);root.addEventListener('change',e=>{if(e.target.matches('[data-tb-pdf]')){void choosePdf(e.target);return;}if(e.target.matches('[data-tb-filter]')){if(view.mode!=='questions'||!data()?.questions)return;window.OphStudy?.leave();view.feedbackId=null;view.filter=e.target.value;view.questionId=null;
        questionHash(selection(data()).q?.id);
        render();}});}const token=++request;
    try{
      const hash=window.location?.hash,hint=route(hash);
      if(bridge()?.early){
        const waiting=hint?.bookId!==seed.id||hint.atlas||hint.written;
        window.OphEarlyReader.waiting=waiting;
        if(waiting){
          root.innerHTML='<p role="status">正在載入其他教材…</p><a href="'+esc(seed.hash)+'">回到原章節</a>';
          return;
        }
      }
      const id=hint?.bookId&&!hint.atlas&&!hint.written?hint.bookId:null;
      const part=id&&!hint.review?startChapter(id,hint.target):null;
      const sheet=id&&paper(id);
      if(!sheet&&!manifest&&id&&/-(?:rq|iq)\d{3}$/.test(hint.target))requestQuiz(id,hint.target);
      const current=()=>token===request&&root?.isConnected&&hash===window.location?.hash;
      if(!manifest||manifest.partial&&!manifest.books.some(book=>book.bookId===id)){
        // Refreshes from the written exercises must not restore the previous
        // question or a one-volume library during this navigation.
        opening={token};
        root.innerHTML='<p role="status">正在開啟原文書…</p>';
        let item=sheet&&await earlyPaper(sheet,part);
        if(!current())return;
        if(!item&&sheet){
          const state=practice.get(id);
          state.expired=true;
          // Early reading already has the chapter in memory. Use its
          // directory before spending bandwidth on the entire catalog.
          const local=part?.warm&&bridge()?.early;
          const fallback=()=>current()?catalog().then(()=>null):null;
          const choices=[validPaper(sheet)];
          if(!local)choices.push(fallback());
          if(part?.warm){
            // Prepare the next questions while the chapter finishes, never
            // holding the reader or the first answer on another transfer.
            requestQuiz(id);
            const starter=validPaper(part.task.then(packet=>current()&&chapterStarter(packet,part,state)));
            choices.push(local?starter.catch(fallback):starter);
          }
          item=await Promise.any(choices);
          // Only a bundled starter can win without a playable paper.
          // Move the usual three groups ahead of the much larger attachments.
          if(item&&part?.warm&&current()&&!state.playable&&!state.complete&&
             !window.navigator?.connection?.saveData&&document.visibilityState!=='hidden'){
            for(let offset=groupSize;offset<=3*groupSize;offset+=groupSize){
              if(state.slots[offset]?.stub)requestQuiz(id,null,offset);
            }
          }
        }else if(!sheet)await catalog();
        if(!current())return;
        if(item&&(!manifest||manifest.partial))manifest={partial:true,books:[item]};
        opening=null;
      }
      if(!current())return;
      const r=hint;
      if(r?.review&&!r.target){view.filter='review';view.questionId=null;await openBook(r.bookId,null,'questions');}
      else if(r?.atlas){await openAtlas(r.bookId,r.unitId,false);}else if(r?.written){if(r.bookId){await openBook(r.bookId,null,'written');}else{view.extra=false;view.bookId=null;view.atlasId=null;view.mode='written';render();}}else if(r?.extra){await openExtra(r.target,r.review);}else if(r?.bookId){await openBook(r.bookId,r.target,'read',hash===window.location?.hash?part:null,r.review);}else{view.extra=false;view.mode='read';view.bookId=null;view.atlasId=null;render();if(!atlasVolume('bcsc-s01'))void ensureAtlas().then(d=>{if(d&&token===request&&root?.isConnected&&!view.bookId&&!view.extra&&view.mode!=='atlas')render();});}}catch(_){if(token===request&&root?.isConnected)root.innerHTML='<div class="tb-empty"><h1>原文書書架暫時無法載入</h1><p>請重新開啟本頁。原來的共筆與練習功能仍可使用。</p>'+button('重試','reload')+'</div>';}}
  window.addEventListener('hashchange',()=>{if(root?.isConnected&&route(window.location?.hash))mount(root);});
  window.addEventListener('pagehide',disposePdfs);
  window.addEventListener('beforeunload',disposePdfs);
  window.addEventListener('pageshow',e=>{if(e.persisted)render();});
  window.OphTextbook={mount};window.OphTextbook.refresh=render;
  const initial=document.getElementById('textbook-root');if(initial)mount(initial);
  // The actual reader and inline study scheduler may both be available
  // before the full course. Use the same mount, grading and controls.
  function openEarly(seed,packet){
    const spec=window.OphSpecialty,main=document.getElementById('main');
    if(!main||!document.getElementById('app-status')||bridge()||!window.OphStudy||
       spec?.id!=='oph'||window.location.hash!==seed.hash||document.visibilityState==='hidden')return;
    const {id,volume,manifestVersion}=seed;
    // Generated by apply-textbook.py. Keep this index off the homepage's critical path.
    const info=(/* chapter-index:start */{"bcsc-s01":["10101100001011011011012000000110001001","32c3ae04af34786f",28,"e0756085b1e8d82b"],"bcsc-s02":["1100011010111110110011111000010111010100","ed0c38ec885f768a",12,"98663607ed7ef02c"],"bcsc-s03":["011011121000211111111121111111001210101001110011110100111111111011111110121111011112210","e0f6f2751852683c",10,"af8f0ea537299fb4",{"35":"bcsc-s03-ch002-iq001","36":"bcsc-s03-ch002-iq002","37":"bcsc-s03-ch002-iq003","38":"bcsc-s03-ch002-iq004","39":"bcsc-s03-ch002-iq005","40":"bcsc-s03-ch002-iq006","41":"bcsc-s03-ch003-iq001","42":"bcsc-s03-ch003-iq002","43":"bcsc-s03-ch003-iq003","44":"bcsc-s03-ch003-iq004","45":"bcsc-s03-ch003-iq005","46":"bcsc-s03-ch003-iq006","47":"bcsc-s03-ch004-iq001","48":"bcsc-s03-ch004-iq002","49":"bcsc-s03-ch004-iq003","50":"bcsc-s03-ch005-iq001","51":"bcsc-s03-ch005-iq002","52":"bcsc-s03-ch005-iq003","53":"bcsc-s03-ch005-iq004","54":"bcsc-s03-ch005-iq005","55":"bcsc-s03-ch005-iq006","56":"bcsc-s03-ch005-iq007","57":"bcsc-s03-ch005-iq008","58":"bcsc-s03-ch005-iq009","59":"bcsc-s03-ch005-iq010","60":"bcsc-s03-ch005-iq011","61":"bcsc-s03-ch005-iq012","62":"bcsc-s03-ch006-iq001","63":"bcsc-s03-ch006-iq002","64":"bcsc-s03-ch006-iq003","65":"bcsc-s03-ch006-iq004","66":"bcsc-s03-ch006-iq005","67":"bcsc-s03-ch006-iq006","68":"bcsc-s03-ch007-iq001","69":"bcsc-s03-ch007-iq002","70":"bcsc-s03-ch007-iq003","71":"bcsc-s03-ch007-iq004","72":"bcsc-s03-ch007-iq005","73":"bcsc-s03-ch008-iq001","74":"bcsc-s03-ch008-iq002","75":"bcsc-s03-ch008-iq003","76":"bcsc-s03-ch008-iq004","77":"bcsc-s03-ch008-iq005","78":"bcsc-s03-ch009-iq001","79":"bcsc-s03-ch009-iq002","80":"bcsc-s03-ch009-iq003","81":"bcsc-s03-ch009-iq004","82":"bcsc-s03-ch009-iq005","83":"bcsc-s03-ch009-iq006","84":"bcsc-s03-ch010-iq001","85":"bcsc-s03-ch010-iq002","86":"bcsc-s03-ch010-iq003"}],"bcsc-s04":["010000112010111001111110111101111101","ab94a561240de08c",10,"96bcdd5d0174ae3e"],"bcsc-s05":["1010100110111111011121211120101100111111","d5276851780f51cd",10,"62f886a5f2d6cb3e"],"bcsc-s06":["a7319741a741a841a741a741a630a741a74197409641","2ff3a7ec1f71f9d3",10,"94f4cdff88f07d94"],"bcsc-s07":["a64197319641a641a641a741a73197","13c1b6f6b0a79234",10,"a24dee0e34acda3c"],"bcsc-s08":["a7419730a641a740a731a64096319631a741b641a","104fd4004bb6adec",10,"d166c8b72b4b8274"],"bcsc-s09":["96319730a741a6519741a7409741a741a740","a36d5301b620b6fe",10,"2ff014d62cef75e0"],"bcsc-s10":["9740a741a731a7419741a741a750a752","5de770588b06a130",10,"ff9b7303bc03b148"],"bcsc-s11":["96309640a641a740a731a741a642a7","e7785eca5b7890a1",10,"dc86a13237741585"],"bcsc-s12":["0110101101012110011110101111111101111110100111","6b22e689c943e562",14,"4beb5369431b9552"],"bcsc-s13":["1111110120101111100000101101100011111101","c2616b8d8281fe0f",11,"bddeee23a9ad4e74"]}/* chapter-index:end */)[id];
    const d=packet?.starter,m=d?.book;
    if(!info||packet?.version!==volume||d?.version!==volume+'-'+manifestVersion+'-p2'||
       !validDirectory(m,id,info[0].length)||!m.sourceQuestions.every((x,i)=>
         x?.sourceQuestionKey===(info[4]?.[i]||id+'-rq'+String(i+1).padStart(3,'0'))))return;
    const [codes,quiz,units,atlas]=info;
    const rows=m.sourceQuestions.map((q,i)=>[q.sourceQuestionKey,Math.floor(parseInt(codes[i],16)/3)]);
    const prefix=spec.storePrefix,queue=prefix+'reader-journal-v1:';
    const pending={generation:0,events:[]},values=new Map();
    const key=queue+Date.now()+'-'+Math.random().toString(36).slice(2);
    let store;
    const settings=()=>JSON.parse(store?.getItem(prefix+'settings')||'{}');
    function remember(k,v){
      if(typeof v?.at!=='string'||!Number.isFinite(Date.parse(v.at))||
         Date.parse(values.get(k)?.at)>Date.parse(v.at))return;
      if(k.startsWith('textbook:question:')&&(!Number.isInteger(v.choice)||v.choice<0||v.choice>3))return;
      if(k.startsWith('study:srs:')&&(typeof v.attempt?.id!=='string'||
         !Number.isSafeInteger(v.answerCount)||v.answerCount<1||
         v.plan&&!window.OphStudy.planValid(v.plan)))return;
      if(k.startsWith('textbook:')||k.startsWith('study:srs:'))values.set(k,v);
    }
    try{
      store=window.localStorage;
      const options=settings();
      pending.generation=options.clearGeneration||0;
      if(options.autosave===false)store=null;
      else{
        const local=name=>{try{return JSON.parse(store.getItem(name));}catch{return null;}};
        const saved=local(spec.stateKey);
        if(spec.formats.includes(saved?.format))
          for(const [k,v] of Object.entries(saved.entries||{}))remember(k,v);
        for(const name of Object.keys(store).filter(k=>k.startsWith(queue))){
          const draft=local(name);
          if(draft?.generation===pending.generation&&Array.isArray(draft.events))
            for(const e of draft.events)if(Array.isArray(e)&&typeof e[0]==='string')remember(e[0],e[1]);
        }
      }
    }catch(_){store=null;}
    function save(k,v){
      const old=values.get(k);
      values.set(k,v);
      pending.events.push([k,v]);
      // The scheduler commits synchronously just before the answer. Persist
      // both together so another tab never receives half a submission.
      if(k.startsWith('study:srs:book:')&&v.attempt.id!==old?.attempt?.id)return;
      let saved=false;
      try{
        const options=settings();
        if(store&&options.autosave!==false&&(options.clearGeneration||0)===pending.generation){
          store.setItem(key,JSON.stringify(pending));saved=true;
        }
      }catch(_){}
      const status=document.getElementById('save-status');
      if(status)status.textContent=saved?'作答已暫存，等待主程式載入':'進度暫存於本頁，請保持開啟';
    }
    window.OphStudyBridge={read:k=>values.get(k)||null,save,refresh(){}};
    window.OphTextbookBridge={
      early:true,manifestVersion,
      bookVersion:path=>path==='content/textbook-depth/'+id+'.json'?volume:null,
      quizIndex:bid=>bid===id?{rows,file:'content/quiz/'+id+'.json?v='+quiz}:null,
      practiceVersion:bid=>bid===id?volume+'-'+manifestVersion+'-p1':null,
      atlasVolume:bid=>bid===id?{units,file:'assets/atlas/'+id+'.json?v='+atlas}:null,
      difficultyNote(qid){
        const i=rows.findIndex(r=>r[0]===qid);
        const level=['基礎','中等','進階'][parseInt(codes[i],16)%3];
        return level?'<p class="small">編輯難度：'+level+'（未經作答資料校正）</p>':'';
      },
      read:(kind,item)=>values.get('textbook:'+kind+':'+item)||null,
      write(kind,item,v){
        const k='textbook:'+kind+':'+item,old=values.get(k);
        const at=new Date(Math.max(Date.now(),(Date.parse(old?.at)||0)+1)).toISOString();
        const last=old?.revealed?old.choice:old?.lastSubmittedChoice;
        save(k,{...v,at,...(v.revealed===false&&Number.isInteger(last)?{lastSubmittedChoice:last}:{})});
      },
      rememberLocation(){}
    };
    if(prepared.size)requestQuiz(id);
    main.setAttribute('data-view','textbook');
    document.querySelector('.shell')?.setAttribute('data-tab','textbook');
    document.getElementById('section-label').textContent='原文書進階';
    main.innerHTML='<section id="textbook-root" aria-label="原文書進階"></section>';
    const target=document.getElementById('textbook-root');
    const input=e=>{if(e.isTrusted&&window.OphEarlyReader)window.OphEarlyReader.lastInput=Date.now();};
    target.addEventListener('click',input,true);
    window.OphEarlyReader={pending,key,target,values,adopt(){
      target.removeEventListener('click',input,true);
      watchAtlasScript();
      if(atlasApi())requestChapterAtlas();
    }};
    void mount(target);
  }
  const seed=window.OphChapterSeed;
  if(seed&&!bridge()){
    const {id,volume,manifestVersion}=seed;
    const version=volume+'-'+manifestVersion+'-p2';
    const path='assets/textbook-workbook/'+id+'.json?v='+version;
    const workbook=()=>window.OphTextbookWarm?.get(new URL(path,base).href);
    // Keep the six-second recovery path independent of the full workbook.
    const prepare=async()=>{
      const sheet=workbook();
      if(!sheet||await Promise.race([seed.request.result,sheet.result,null]))return;
      if(bridge()||window.location.hash!==seed.hash||window.OphSpecialty?.id!=='oph'||
         window.navigator?.connection?.saveData||document.visibilityState==='hidden')return;
      for(const [file,version] of [
        ['assets/textbook-quiz/'+id+'.json',volume+'-g'+groupSize],
        ['assets/textbook-practice/'+id+'.json',volume+'-'+manifestVersion+'-p1']
      ]){
        const href=new URL(file+'?v='+version,base).href;
        const job=json(file,version,'low');
        prepared.set(href,job);
        // An unused failure must not spend the normal on-demand attempt.
        job.catch(()=>prepared.delete(href));
      }
    };
    const launch=()=>{
      void prepare();
      seed.request.result.then(({data})=>{
        if(data&&!bridge())openEarly(seed,data);
      });
    };
    const ready=()=>{
      if(bridge())return;
      const delay=Math.max(0,6000-(clock()-seed.request.started));
      const timer=setTimeout(launch,delay);
      const sheet=workbook();
      if(!delay||!sheet)return;
      // Use the two already-downloaded responses. The reader still validates
      // the chapter and grades against the same embedded answer index.
      Promise.all([seed.request.result,sheet.result]).then(([{data:packet},{data:book}])=>{
        if(bridge()||!packet||book?.version!==version||!Array.isArray(book.questions)||
           !validDirectory(book.book,id,book.questions.length))return;
        const show=()=>{
          if(bridge())return;
          openEarly(seed,packet);
          if(bridge())clearTimeout(timer);
        };
        // Layout and the base styles block parsing. The chapter stylesheet
        // is activated separately at the foot of the document.
        const style=document.querySelector('link[data-view-style][href^="scripts/textbook-depth.css"]');
        if(style&&!style.sheet)style.addEventListener('load',show,{once:true});
        else show();
      });
    };
    if(document.readyState==='loading')document.addEventListener('readystatechange',ready,{once:true});
    else ready();
  }

})();
