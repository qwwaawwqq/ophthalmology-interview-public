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
