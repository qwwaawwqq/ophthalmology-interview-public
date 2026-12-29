(function () {
  'use strict';
  if (window.OphTextbookAtlas) { window.TextbookAtlas ||= window.OphTextbookAtlas; return; }
  const base = new URL('../', document.currentScript.src);
  const version = 'volume-atlas-20261028';
  const palette = {ink:'#20324a',muted:'#60758a',teal:'#187b78',blue:'#366cb1',red:'#bf4f5b',amber:'#9d6c15','pale-teal':'#dcefed','pale-blue':'#e2ecf8','pale-red':'#f6e2e5','pale-amber':'#f6edce',white:'#ffffff',none:'none'};
  const volumes = new Map(), volumesPending = new Map();
  let pack, pending, activeRoot = null, focusedItemId = null;
  const openSrsItems = new Set();
  const contexts = new WeakMap();
  const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const finite = n => typeof n === 'number' && Number.isFinite(n);
  const color = (value, fallback) => palette[value] || palette[fallback];
  const button = (label, action, value='', extra='') => '<button type="button" data-atlas-action="'+action+'" data-value="'+esc(value)+'" '+extra+'>'+esc(label)+'</button>';
  const hasBridge = () => Boolean(window.OphStudyBridge && (!window.OphSpecialty || window.OphSpecialty.id === 'oph'));
  const nowMs = () => (typeof window.OphStudy?.now === 'function' ? window.OphStudy.now() : Date.now());
  const fmtDue = t => new Intl.DateTimeFormat('zh-TW', {timeZone:'Asia/Taipei', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23'}).format(new Date(t));
  const DAYS = [1, 3, 7, 14, 30];
  function atlasItems(unit) {
    const list = Array.isArray(unit?.retrieval) ? unit.retrieval : [];
    const counts = Object.create(null);
    return list.map(r => {
      const kind = r?.type === 'case' ? 'case' : r?.type === 'recall' ? 'recall' : 'item';
      counts[kind] = (counts[kind] || 0) + 1;
      const totalOfKind = list.filter(x => (x?.type === 'case' ? 'case' : x?.type === 'recall' ? 'recall' : 'item') === kind).length;
      return {itemId: unit.id + '-' + kind + (totalOfKind > 1 ? '-' + counts[kind] : ''), kind, item: r};
    });
  }
  function scheduleAtlas(prev, rating, now) {
    if (window.OphStudyScheduler?.schedule) {
      const validPrev = window.OphStudyScheduler.planValid(prev) ? prev : null;
      return window.OphStudyScheduler.schedule(validPrev, rating !== 'again', rating, now);
    }
    let step = -1, delay = 600000;
    if (rating === 'hard') { step = 0; delay = 86400000; }
    if (rating === 'good') { step = Math.min(4, Math.max(0, (prev?.step ?? -1) + 1)); delay = DAYS[step] * 86400000; }
    if (rating === 'easy') { step = Math.min(4, Math.max(1, (prev?.step ?? -1) + 2)); delay = DAYS[step] * 86400000; }
    return {step, dueAt: new Date(now + delay).toISOString(), rating, reviewCount: (prev?.reviewCount || 0) + 1, lapses: (prev?.lapses || 0) + (rating === 'again' ? 1 : 0)};
  }
  function srsBarHtml(itemId) {
    if (!hasBridge()) return '';
    const rec = window.OphStudyBridge.read('study:srs:atlas:' + itemId);
    const now = nowMs();
    const due = Boolean(rec?.plan && Number.isFinite(Date.parse(rec.plan.dueAt)) && Date.parse(rec.plan.dueAt) <= now);
    const statusText = rec?.plan ? '下次複習：' + fmtDue(rec.plan.dueAt) + (due ? '（現在到期）' : '（已排程）') : '尚未排程';
    return '<div class="atlas-srs-bar" data-atlas-srs-bar="' + esc(itemId) + '">' +
      '<span class="atlas-srs-status">' + esc(statusText) + '</span>' +
      '<div class="atlas-srs-actions">' +
        '<button type="button" data-atlas-srs-rate="again" data-item-id="' + esc(itemId) + '">不熟 10分</button>' +
        '<button type="button" data-atlas-srs-rate="hard" data-item-id="' + esc(itemId) + '">微卡 1天</button>' +
        '<button type="button" data-atlas-srs-rate="good" data-item-id="' + esc(itemId) + '">記得</button>' +
        '<button type="button" data-atlas-srs-rate="easy" data-item-id="' + esc(itemId) + '">很熟</button>' +
      '</div>' +
    '</div>';
  }
  function rateAtlasItem(itemId, rating) {
    if (!hasBridge() || !/^atlas-s(?:0[1-9]|1[0-3])-(?:0[1-9]|[1-9]\d)-(?:case|recall|item)(?:-\d+)?$/.test(String(itemId || '')) || !['again','hard','good','easy'].includes(rating)) return false;
    const key = 'study:srs:atlas:' + itemId;
    const old = window.OphStudyBridge.read(key);
    const now = nowMs(), at = new Date(now).toISOString();
    const plan = scheduleAtlas(old?.plan || null, rating, now);
    const count = Math.max((old?.answerCount || 0) + 1, plan.reviewCount);
    window.OphStudyBridge.save(key, {version: 1, at, answerCount: count, attempt: {id: 'atlas-' + at + '-' + count, at, correct: rating !== 'again', rated: true}, plan});
    openSrsItems.add(itemId);
    const ctx = activeRoot && contexts.get(activeRoot);
    if (activeRoot?.isConnected && ctx?.isCurrent?.()) render(activeRoot, {...ctx, focus: false});
    else window.OphTextbook?.refresh?.();
    return true;
  }
  function handleSrsClick(event) {
    if (!event || event.__atlasSrsHandled) return false;
    const btn = event.target?.closest?.('[data-atlas-srs-rate]');
    if (!btn || btn.disabled) return false;
    event.__atlasSrsHandled = true;
    rateAtlasItem(btn.dataset.itemId, btn.dataset.atlasSrsRate);
    return true;
  }
  function focusItem(itemId) {
    const id = String(itemId || '');
    if (!/^atlas-s(?:0[1-9]|1[0-3])-(?:0[1-9]|[1-9]\d)-(?:case|recall|item)(?:-\d+)?$/.test(id)) return;
    focusedItemId = id;
    openSrsItems.add(id);
  }
  function formatInline(raw) {
    return esc(raw).split(/(`[^`\n]+`)/g).map(part=>part.startsWith('`')&&part.endsWith('`')&&part.length>2?'<code class="tb-formula-chip">'+part.slice(1,-1).replace(/\*/g,'&#42;')+'</code>':part).join('').replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/&#42;/g,'*');
  }
  function balancedParens(s) {
    return (s.match(/（/g)||[]).length===(s.match(/）/g)||[]).length&&(s.match(/\(/g)||[]).length===(s.match(/\)/g)||[]).length;
  }
  function applyLead(str, allowColon) {
    const s=String(str??'');
    const b=s.match(/^(【[^】\n]+】：?)([\s\S]*)$/);
    if(b) return '<strong class="tb-lead-term">'+formatInline(b[1])+'</strong>'+formatInline(b[2]);
    if(allowColon) {
      const idx=s.indexOf('：');
      if(idx>0&&idx<=28) {
        const head=s.slice(0,idx), tail=s.slice(idx+1);
        if(!/https?:/i.test(head)&&balancedParens(head)) return '<strong class="tb-lead-term">'+formatInline(head+'：')+'</strong>'+formatInline(tail);
      }
    }
    return formatInline(s);
  }
  function findSubstepMatches(s) {
    for(const re of [/（[1-9]）/g, /[①②③④⑤⑥⑦⑧⑨]/g]) {
      const m=[...s.matchAll(re)];
      if(m.length>=2) return m;
    }
    if(s.includes('第一是')&&s.includes('第二是')) {
      const m=[...s.matchAll(/第[一二三四五六七八九]是/g)];
      if(m.length>=2) return m;
    }
    return null;
  }
  function formatRich(raw, opts={}) {
    const s=String(raw??''), allowColon=Boolean(opts.lead), matches=findSubstepMatches(s);
    if(!matches) return applyLead(s, allowColon);
    const pre=s.slice(0,matches[0].index).trim();
    const steps=matches.map((m,i)=>s.slice(m.index,i+1<matches.length?matches[i+1].index:s.length).trim()).filter(Boolean);
    return (pre?applyLead(pre,allowColon):'')+'<span class="tb-substeps">'+steps.map(p=>'<span class="tb-substep">'+applyLead(p,false)+'</span>').join('')+'</span>';
  }
  const formatBullet = raw => formatRich(raw, {lead:true});
  const paragraph = text => '<p>'+formatRich(text)+'</p>';
  const list = items => '<ul class="atlas-rich-list">'+items.map(x=>'<li>'+formatBullet(x)+'</li>').join('')+'</ul>';
  function shape(e, prefix) {
    if(!e||typeof e!=='object')return '';
    const numeric = keys => keys.filter(k=>finite(e[k])).map(k=>' '+k.replace('strokeWidth','stroke-width')+'="'+e[k]+'"').join('');
    const style = ' fill="'+color(e.fill,'none')+'" stroke="'+color(e.stroke,'ink')+'"'+numeric(['strokeWidth','opacity'])+(e.dash?' stroke-dasharray="8 6"':'');
    const arrow = e.arrow && ['line','path','polyline'].includes(e.type) ? ' marker-end="url(#'+prefix+'-'+(Object.prototype.hasOwnProperty.call(palette,e.stroke)?e.stroke:'ink')+')"' : '';
    if(e.type==='text') {
      if(!finite(e.x)||!finite(e.y)||!Array.isArray(e.lines)) return '';
      const size=finite(e.fontSize)&&e.fontSize>=18&&e.fontSize<=28?e.fontSize:22;
      const anchor=['start','middle','end'].includes(e.anchor)?e.anchor:'start';
      return '<text x="'+e.x+'" y="'+e.y+'" fill="'+color(e.fill,'ink')+'" font-size="'+size+'" text-anchor="'+anchor+'">'+e.lines.map((line,i)=>'<tspan x="'+e.x+'" dy="'+(i?Math.round(size*1.35):0)+'">'+esc(line)+'</tspan>').join('')+'</text>';
    }
    if(e.type==='rect') return '<rect'+numeric(['x','y','width','height','rx'])+style+'/>';
    if(e.type==='ellipse') return '<ellipse'+numeric(['cx','cy','rx','ry'])+style+'/>';
    if(e.type==='circle') return '<circle'+numeric(['cx','cy','r'])+style+'/>';
    if(e.type==='line') return '<line'+numeric(['x1','y1','x2','y2'])+style+arrow+'/>';
    if(['polyline','polygon'].includes(e.type)&&typeof e.points==='string'&&/^[\d\s.,+eE-]+$/.test(e.points)) return '<'+e.type+' points="'+esc(e.points)+'"'+style+arrow+'/>';
    if(e.type==='path'&&typeof e.d==='string'&&/^[MmLlHhVvCcSsQqTtAaZz\d\s.,+eE-]+$/.test(e.d)) return '<path d="'+esc(e.d)+'"'+style+arrow+'/>';
    return '';
  }
  function svg(unit, preview=false) {
    const d=unit.diagram||unit, uid=esc(unit.id||'figure'), suffix=preview===true?'-preview':typeof preview==='string'&&preview?'-'+esc(preview):'';
    const prefix='atlas-arrow-'+uid+suffix;
    const title=uid+suffix+'-title', description=uid+suffix+'-description';
    const markers=Object.entries(palette).filter(([key])=>key!=='none').map(([key,fill])=>'<marker id="'+prefix+'-'+key+'" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M 0 0 L 8 4 L 0 8 Z" fill="'+fill+'"/></marker>').join('');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 460" role="img" aria-labelledby="'+title+' '+description+'"><title id="'+title+'">'+esc(d.title)+'</title><desc id="'+description+'">'+esc(d.alt)+'</desc><defs>'+markers+'</defs><rect width="900" height="460" fill="#fff"/>'+d.elements.map(e=>shape(e,prefix)).join('')+'</svg>';
  }
  function validVolume(v){
    return Boolean(v)&&/^bcsc-s(?:0[1-9]|1[0-3])$/.test(v.bookId)&&Array.isArray(v.units)&&v.units.length>=2&&!v.units.some(u=>!/^atlas-s(?:0[1-9]|1[0-3])-(?:0[1-9]|[1-9]\d)$/.test(u.id)||!Array.isArray(u.diagram?.elements)||(u.unitIds!==undefined&&(!Array.isArray(u.unitIds)||u.unitIds.some(id=>typeof id!=='string'))));
  }
  const volumeOf=bookId=>volumes.get(bookId)||pack?.volumes.find(v=>v.bookId===bookId);
  // One volume's figures for reading a chapter. The full pack stays the source for the atlas pages.
  async function loadVolume(bookId,file) {
    const known=volumeOf(bookId);
    if(known) return known;
    if(!volumesPending.has(bookId)) volumesPending.set(bookId,(window.OphFetch||fetch)(new URL(file,base)).then(async response=>{
      if(!response.ok) throw Error('圖解教材載入失敗');
      const data=await response.json();
      if(data.schemaVersion!==1||data.id!==version||data.volume?.bookId!==bookId||!validVolume(data.volume)) throw Error('圖解教材格式不符');
      volumes.set(bookId,data.volume); return data.volume;
    }).finally(()=>volumesPending.delete(bookId)));
    return volumesPending.get(bookId);
  }
  async function load() {
    if(pack) return pack;
    pending ||= (window.OphFetch||fetch)(new URL('content/textbook-depth/visual-atlas.json?v='+version,base)).then(async response=>{
      if(!response.ok) throw Error('圖解教材載入失敗');
      const data=await response.json();
      if(data.schemaVersion!==1||data.id!==version||!Array.isArray(data.volumes)||data.volumes.length!==13||data.volumes.some(v=>!validVolume(v))) throw Error('圖解教材格式不符');
      pack=data; return data;
    }).catch(error=>{pending=null;throw error;});
    return pending;
  }
  function unitsForChapter(bookId, chapterId) {
    if(!bookId||!chapterId) return [];
    const volume=volumeOf(bookId);
    return volume?volume.units.filter(u=>Array.isArray(u.chapterIds)&&u.chapterIds.includes(chapterId)):[];
  }
  function unitsForUnit(bookId, unitId) {
    if(!bookId||!unitId) return [];
    const volume=volumeOf(bookId);
    return volume?volume.units.filter(u=>Array.isArray(u.unitIds)&&u.unitIds.includes(unitId)):[];
  }
  function renderInlineCard(u, opts) {
    const zoomed=Boolean(opts.zoomed);
    const readings=Array.isArray(u.figureReading)?u.figureReading:[];
    const steps=Array.isArray(u.decisionSteps)?u.decisionSteps:[];
    const retrievalsHtml=hasBridge()&&Array.isArray(u.retrieval)&&u.retrieval.length?'<div class="tb-inline-atlas-retrievals">'+atlasItems(u).map(it=>'<details class="tb-inline-atlas-retrieval" data-atlas-srs-item="'+esc(it.itemId)+'"'+((focusedItemId===it.itemId||openSrsItems.has(it.itemId))?' open':'')+'><summary>'+(it.kind==='case'?'病例推演':'主動回想')+'：'+formatRich(it.item.question)+'</summary><div class="tb-inline-atlas-retrieval-body">'+paragraph(it.item.answer)+srsBarHtml(it.itemId)+'</div></details>').join('')+'</div>':'';
    return '<figure class="tb-inline-atlas-card'+(opts.extraClass||'')+'" data-inline-atlas="'+esc(u.id)+'" data-expanded="'+zoomed+'">' +
      '<div class="tb-inline-atlas-head"><span class="tb-inline-atlas-badge">'+opts.badge+'</span><h3>'+esc(u.title)+'</h3><p class="tb-small">'+formatRich(u.clinicalQuestion)+'</p></div>' +
      '<div class="atlas-svg-scroll'+(zoomed?' is-zoomed':'')+'" tabindex="0" aria-label="'+esc(u.diagram.title)+'，可橫向捲動檢視圖解">'+svg(u,opts.suffix)+'</div>' +
      '<figcaption class="tb-small">原創醫學示意，非患者影像、非按比例。'+esc(u.diagram.alt)+'</figcaption>' +
      '<div class="tb-inline-atlas-actions">' +
        '<button type="button" data-tb-action="inline-atlas-zoom" data-value="'+esc(u.id)+'" aria-pressed="'+zoomed+'">'+(zoomed?'標準尺寸':'放大圖解')+'</button>' +
        '<button type="button" data-tb-action="open-atlas-unit" data-value="'+esc(u.id)+'">'+opts.openLabel+'</button>' +
      '</div>' +
      '<details class="tb-inline-atlas-key"><summary>'+opts.summaryLabel+'（'+readings.length+' 項標記 · '+steps.length+' 步決策）</summary>' +
        '<div class="tb-inline-atlas-key-body">' +
          '<div><h4>'+opts.readingHeading+'</h4><dl class="tb-inline-atlas-dl">'+readings.map(r=>'<div><dt>'+esc(r.label)+'</dt><dd>'+formatRich(r.meaning)+'</dd></div>').join('')+'</dl></div>' +
          '<div><h4>'+opts.stepsHeading+'</h4><ol class="tb-inline-atlas-steps">'+steps.map(s=>'<li><strong>'+esc(s.condition)+'</strong><span> → '+formatRich(s.action)+'</span></li>').join('')+'</ol></div>' +
        '</div>' +
      '</details>' +
      retrievalsHtml +
    '</figure>';
  }
  function renderInlineChapterCards(bookId, chapterId, chapterUnitIds, zoomedSet) {
    let unitIdsArg=chapterUnitIds, zoom=zoomedSet;
    if(unitIdsArg&&!Array.isArray(unitIdsArg)&&typeof unitIdsArg.has==='function'&&zoom===undefined){zoom=unitIdsArg;unitIdsArg=undefined;}
    const unitSet=Array.isArray(unitIdsArg)&&unitIdsArg.length?new Set(unitIdsArg):null;
    const units=unitsForChapter(bookId,chapterId).filter(u=>{
      if(!Array.isArray(u.unitIds)||!u.unitIds.length)return true;
      return !u.unitIds.some(id=>typeof id==='string'&&(unitSet?unitSet.has(id):id.startsWith(chapterId+'-')));
    });
    if(!units.length) return '';
    return '<section class="tb-chapter-visuals" aria-label="本章原創醫學圖解">'+units.map(u=>renderInlineCard(u,{
      zoomed:Boolean(zoom&&typeof zoom.has==='function'&&zoom.has(u.id)),
      suffix:'inline',
      badge:'原創醫學圖解',
      summaryLabel:'讀圖標記與決策步驟',
      readingHeading:'讀圖標記',
      stepsHeading:'決策步驟',
      openLabel:'開啟完整圖解與臨床問答',
      extraClass:''
    })).join('')+'</section>';
  }
  function renderInlineUnitCards(bookId, unitId, zoomedSet, seenSet) {
    const units=unitsForUnit(bookId,unitId).filter(u=>!(seenSet&&typeof seenSet.has==='function'&&seenSet.has(u.id)));
    if(!units.length) return '';if(seenSet&&typeof seenSet.add==='function')for(const u of units)seenSet.add(u.id);
    return '<div class="atlas-inline-wrap atlas-unit-inline-wrap" data-unit-atlas="'+esc(unitId)+'" aria-label="本單元原創醫學圖解">'+units.map(u=>renderInlineCard(u,{
      zoomed:Boolean(zoomedSet&&typeof zoomedSet.has==='function'&&zoomedSet.has(u.id)),
      suffix:'unit-'+unitId,
      badge:'單元專屬圖解',
      summaryLabel:'讀圖重點與臨床決策步驟',
      readingHeading:'讀圖重點',
      stepsHeading:'臨床決策步驟',
      openLabel:'開啟完整圖解與臨床問答 →',
      extraClass:' tb-unit-atlas-card'
    })).join('')+'</div>';
  }
  const inlineChapterHtml=renderInlineChapterCards;
  function selector(context, value='') {
    return '<label class="atlas-selector">選擇卷別<select data-atlas-volume><option value="">全部圖解卷別</option>'+context.manifest.books.map(b=>'<option value="'+esc(b.bookId)+'" '+(value===b.bookId?'selected':'')+'>第 '+b.section+' 卷　'+esc(b.title)+'</option>').join('')+'</select></label>';
  }
  function overview(context) {
    const count=pack.volumes.reduce((sum,v)=>sum+v.units.length,0);
    return '<div class="atlas-back">'+button('返回全部卷別','back')+'</div><header class="atlas-heading" tabindex="-1"><h1>各卷圖解與進階推演</h1><p>收錄各卷原創醫學圖解單元，把空間關係、機轉因果、數字判讀與臨床決策放進同一頁，接回原本章節再用病例檢驗推理。</p><p class="atlas-scope">'+pack.volumes.length+' 卷 · '+count+' 個原創圖解單元</p></header>'+selector(context)+'<div class="atlas-library">'+pack.volumes.map(v=>{
      const book=context.manifest.books.find(b=>b.bookId===v.bookId);
      return '<article class="atlas-volume"><header><p class="atlas-volume-number">第 '+book.section+' 卷 · '+v.units.length+' 個圖解單元</p><h2>'+esc(book.title)+'</h2></header><div class="atlas-preview">'+svg(v.units[0],true)+'</div><div class="atlas-volume-units">'+v.units.map(u=>button(u.title,'unit',v.bookId+'|'+u.id)).join('')+'</div></article>';
    }).join('')+'</div><p class="atlas-note">'+esc(pack.notice)+'</p>';
  }
  function references(items) {
    return '<ol class="atlas-references">'+items.map(r=>'<li>'+(typeof r.url==='string'&&/^https:\/\//.test(r.url)?'<a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.title)+'</a>':esc(r.title))+(r.year?' ('+esc(r.year)+')':'')+(r.note?paragraph(r.note):'')+'</li>').join('')+'</ol>';
  }
  function detail(context) {
    const volume=pack.volumes.find(v=>v.bookId===context.bookId), book=context.manifest.books.find(b=>b.bookId===context.bookId);
    const unit=volume.units.find(u=>u.id===context.unitId)||volume.units[0];
    const chapters=context.book?.chapters||[];
    return '<div class="atlas-back">'+button('全部圖解卷別','overview')+button('返回本卷章節','chapter',context.bookId)+'</div><header class="atlas-heading" tabindex="-1"><p>第 '+book.section+' 卷 · '+esc(book.title)+'</p><h1>'+esc(unit.title)+'</h1></header>'+selector(context,volume.bookId)+'<nav class="atlas-unit-nav" aria-label="本卷圖解單元">'+volume.units.map(u=>button(u.title,'unit',volume.bookId+'|'+u.id,'aria-pressed="'+(u.id===unit.id)+'"')).join('')+'</nav><article class="atlas-lesson"><section class="atlas-goals"><h2>讀完要能解釋</h2>'+list(unit.learningGoals)+'<p class="atlas-clinical-question">'+formatRich(unit.clinicalQuestion)+'</p></section><figure class="atlas-figure" data-atlas-figure="'+unit.id+'"><div class="atlas-figure-toolbar"><h2>'+esc(unit.diagram.title)+'</h2>'+button('放大圖解','zoom',unit.id,'aria-expanded="false"')+'</div><div class="atlas-svg-scroll" tabindex="0" aria-label="'+esc(unit.diagram.title)+'，可橫向捲動放大圖解">'+svg(unit)+'</div><figcaption>原創醫學示意，非患者影像、非按比例。'+esc(unit.diagram.alt)+'</figcaption></figure><section class="atlas-reading"><h2>讀圖與判斷</h2><dl>'+unit.figureReading.map(r=>'<div><dt>'+esc(r.label)+'</dt><dd>'+formatRich(r.meaning)+'</dd></div>').join('')+'</dl></section><section><h2>機轉：為什麼會這樣</h2>'+unit.mechanism.map(paragraph).join('')+'</section><section><h2>把相似情況分開</h2><div class="atlas-table-scroll" tabindex="0" aria-label="'+esc(unit.title)+'的鑑別比較"><table><thead><tr>'+unit.comparison.columns.map(c=>'<th scope="col">'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+unit.comparison.rows.map(row=>'<tr>'+row.map((cell,i)=>i?'<td>'+formatRich(cell)+'</td>':'<th scope="row">'+formatRich(cell)+'</th>').join('')+'</tr>').join('')+'</tbody></table></div></section><section><h2>決策順序與理由</h2><ol class="atlas-decisions">'+unit.decisionSteps.map(step=>'<li><h3>'+esc(step.condition)+'</h3>'+paragraph(step.action)+'<p class="atlas-why">'+formatRich(step.why)+'</p></li>').join('')+'</ol></section><section><h2>容易誤判的地方</h2>'+list(unit.pitfalls)+'</section><section><h2>改一個條件，決策如何改變</h2><dl class="atlas-counterfactuals">'+unit.counterfactuals.map(c=>'<div><dt>'+formatRich(c.change)+'</dt><dd>'+formatRich(c.consequence)+'</dd></div>').join('')+'</dl></section><section><h2>病例推演與主動回想</h2>'+atlasItems(unit).map(it=>'<div class="atlas-retrieval"><h3>'+(it.item.type==='case'?'病例推演':'主動回想')+'</h3>'+paragraph(it.item.question)+'<details data-atlas-srs-item="'+esc(it.itemId)+'"'+((focusedItemId===it.itemId||openSrsItems.has(it.itemId))?' open':'')+'><summary>展開推理與答案</summary>'+paragraph(it.item.answer)+(it.item.reasoning?'<ol>'+it.item.reasoning.map(x=>'<li>'+formatBullet(x)+'</li>').join('')+'</ol>':'')+srsBarHtml(it.itemId)+'</details></div>').join('')+'</section><section class="atlas-links"><h2>回到原章節</h2><p>原有章節、概念題及本機 PDF 圖頁仍可搭配閱讀。</p>'+unit.chapterIds.map(id=>button(chapters.find(c=>c.id===id)?.title||id,'chapter',id)).join('')+'</section><section><h2>證據與適用範圍</h2>'+references(unit.references)+'</section></article>';
  }
  function render(root,context) {
    activeRoot=root;
    root.innerHTML='<div class="atlas-root">'+(context.bookId?detail(context):overview(context))+'</div>';
    if(context.bookId&&focusedItemId){
      const target=root.querySelector?.('[data-atlas-srs-item="'+focusedItemId+'"]');
      if(target){focusedItemId=null;target.scrollIntoView?.({block:'center',behavior:'auto'});target.querySelector?.('summary')?.focus?.({preventScroll:true});return;}
      if(root.innerHTML.includes('data-atlas-srs-item="'+focusedItemId+'"'))focusedItemId=null;
    }
    if(context.focus){const heading=root.querySelector('.atlas-heading');heading?.focus({preventScroll:true});heading?.scrollIntoView({block:'start',behavior:'auto'});}
  }
  function bind(root) {
    if(root.dataset.atlasBound) return;
    root.dataset.atlasBound='true';
    root.addEventListener('click',event=>{
      if(handleSrsClick(event))return;
      const target=event.target.closest('[data-atlas-action]'),context=contexts.get(root);
      if(!target||!context||target.disabled)return;
      const {atlasAction:action,value}=target.dataset;
      if(action==='back')context.onBack();
      if(action==='overview')context.onSelect(null,null);
      if(action==='retry')context.onSelect(context.bookId,context.unitId);
      if(action==='unit'){const [bookId,unitId]=value.split('|');if(pack.volumes.some(v=>v.bookId===bookId&&v.units.some(u=>u.id===unitId)))context.onSelect(bookId,unitId);}
      if(action==='chapter'&&/^bcsc-s(?:0[1-9]|1[0-3])(?:-ch\d{3})?$/.test(value))context.onChapter(value);
      if(action==='zoom'){
        const figure=root.querySelector('[data-atlas-figure="'+value+'"]');
        if(!figure)return;
        const expanded=figure.dataset.expanded!=='true';figure.dataset.expanded=String(expanded);target.setAttribute('aria-expanded',String(expanded));target.textContent=expanded?'縮回圖解':'放大圖解';
      }
    });
    root.addEventListener('change',event=>{if(event.target.matches('[data-atlas-volume]'))contexts.get(root)?.onSelect(event.target.value||null,null);});
    root.addEventListener('keydown',event=>{
      if(event.key!=='Escape')return;
      const figure=root.querySelector('[data-atlas-figure][data-expanded="true"]');
      if(!figure)return;
      figure.dataset.expanded='false';
      const control=figure.querySelector('[data-atlas-action="zoom"]');
      control?.setAttribute('aria-expanded','false');if(control)control.textContent='放大圖解';control?.focus();event.preventDefault();
    });
  }
  document.addEventListener?.('click',handleSrsClick);
  async function mount(root,context) {
    contexts.set(root,context);bind(root);
    try{await load();if(contexts.get(root)!==context||!root.isConnected||!context.isCurrent())return;render(root,context);return pack;}
    catch(error){if(contexts.get(root)!==context||!root.isConnected||!context.isCurrent())return;root.innerHTML='<div class="atlas-root atlas-error"><h1>圖解教材暫時無法載入</h1><p>請重新載入，或先回原有卷別閱讀。</p>'+button('重試圖解','retry')+button('返回全部卷別','back')+'</div>';}
  }
  window.OphTextbookAtlas={mount,load,unitsForChapter,inlineChapterHtml};
  Object.assign(window.OphTextbookAtlas,{loadVolume,hasVolume:bookId=>Boolean(volumeOf(bookId)),unitsForUnit,inlineUnitHtml:renderInlineUnitCards,renderInlineChapterCards,renderInlineUnitCards,focusItem});
  window.TextbookAtlas=window.OphTextbookAtlas;
})();
