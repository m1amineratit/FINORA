(function (root) {
  'use strict';
  const VERSION = 2;
  const CURRENCIES = ['USD','EUR','GBP','MAD','CAD','AUD','CHF','AED','SAR','INR'];
  const CATEGORIES = Object.assign(Object.create(null), {
    market: {name:'Market', detail:'Groceries & household', icon:'basket'},
    restaurant: {name:'Restaurant', detail:'Dining & takeaway', icon:'utensils'},
    coffee: {name:'Coffee Shop', detail:'Coffee & café visits', icon:'cup'},
    other: {name:'Other spending', detail:'Everything else', icon:'compass'}
  });
  const integer = (n, fallback=0) => Number.isSafeInteger(n)&&n>=0&&n<=100000000000 ? n : fallback;
  function dayKey(now=Date.now()) { const d=new Date(now); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
  function monthKey(now=Date.now()) {return dayKey(now).slice(0,7);}
  function validDate(value) {if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const [y,m,d]=value.split('-').map(Number);return y>=1900&&dayKey(new Date(y,m-1,d).getTime())===value;}
  function money(minor,currency='USD') {return new Intl.NumberFormat('en',{style:'currency',currency,currencyDisplay:'code',minimumFractionDigits:2,maximumFractionDigits:2}).format(minor/100);}
  function parseAmount(value) {const text=String(value).trim();if(!/^-?\d{1,7}(\.\d{1,2})?$/.test(text))return null;const negative=text[0]==='-',parts=text.replace('-','').split('.');const n=Number(parts[0])*100+Number((parts[1]||'').padEnd(2,'0'));return n>0&&n<=100000000 ? (negative?-n:n) : null;}
  function daily(now) {return {day:dayKey(now),reviewed:[],quiz:[],planned:false,claimed:false};}
  function samples(now) {
    const month=monthKey(now),today=Number(dayKey(now).slice(-2));
    return [['market',7800,'Weekly groceries',1],['coffee',450,'Morning coffee',2],['restaurant',2800,'Lunch with friends',3],['market',4260,'Fresh produce',4],['coffee',520,'Café stop',5],['other',2400,'Bus pass',6],['restaurant',3650,'Dinner out',8],['coffee',450,'Morning coffee',9],['coffee',680,'Coffee and a snack',12],['market',5920,'Household shopping',14],['coffee',500,'Afternoon coffee',16],['restaurant',1950,'Takeaway',18],['coffee',450,'Morning coffee',20]].map(([category,amount,description,d],i)=>({id:`demo-${i}`,date:`${month}-${String(Math.min(d,today)).padStart(2,'0')}`,category,amount,description,externalId:''}));
  }
  function fresh(now=Date.now(),demo=true,currency='USD') {
    return {version:VERSION,mode:demo?'demo':'real',currency,period:monthKey(now),coins:0,xp:0,transactions:demo?samples(now):[],budgets:{},visits:[],position:{x:220,y:395},daily:daily(now),streak:1,lastDay:dayKey(now),lifetime:{reviews:0,quizzes:0,plans:0,missions:0},unlocks:[],muted:false};
  }
  function normalizeTransaction(raw,currency,now=Date.now()) {
    if(!raw||!CATEGORIES[raw.category])throw new Error('Choose a spending category.');
    if(!validDate(raw.date)||raw.date>dayKey(now))throw new Error('Use a valid date that is not in the future.');
    if(!Number.isSafeInteger(raw.amount)||raw.amount===0||Math.abs(raw.amount)>100000000)throw new Error('Enter an amount from 0.01 to 1,000,000, with at most two decimal places.');
    if(raw.currency&&raw.currency!==currency)throw new Error(`This town uses ${currency}. Mixed currencies cannot be combined.`);
    return {id:String(raw.id||'').slice(0,100),date:raw.date,category:raw.category,amount:raw.amount,description:String(raw.description||CATEGORIES[raw.category].name).trim().slice(0,100),externalId:String(raw.externalId||'').slice(0,100)};
  }
  function restore(raw,now=Date.now()) {
    if(!raw||raw.version!==VERSION)return fresh(now);
    const s=fresh(now,raw.mode!=='real',CURRENCIES.includes(raw.currency)?raw.currency:'USD');
    s.transactions=[];const ids=new Set();
    if(Array.isArray(raw.transactions))for(const t of raw.transactions.slice(0,5000)){try{const clean=normalizeTransaction(t,s.currency,now);if(clean.id&&!ids.has(clean.id)){ids.add(clean.id);s.transactions.push(clean);}}catch{}}
    s.coins=integer(raw.coins);s.xp=integer(raw.xp);s.muted=raw.muted===true;
    s.period=/^\d{4}-(0[1-9]|1[0-2])$/.test(raw.period)?raw.period:monthKey(now);
    s.visits=Array.isArray(raw.visits)?[...new Set(raw.visits.filter(x=>['market','restaurant','coffee','hub','academy','savings','rewards'].includes(x)))]:[];
    s.unlocks=Array.isArray(raw.unlocks)?raw.unlocks.filter(x=>x==='violet-trail'):[];
    if(raw.budgets&&typeof raw.budgets==='object')for(const [key,value]of Object.entries(raw.budgets)){if(/^\d{4}-(0[1-9]|1[0-2]):(market|restaurant|coffee|other)$/.test(key)&&integer(value)>0)s.budgets[key]=value;}
    if(raw.lifetime)for(const key of Object.keys(s.lifetime))s.lifetime[key]=integer(raw.lifetime[key]);
    if(raw.position&&Number.isFinite(raw.position.x)&&Number.isFinite(raw.position.y))s.position={x:Math.max(22,Math.min(418,raw.position.x)),y:Math.max(35,Math.min(545,raw.position.y))};
    s.lastDay=validDate(raw.lastDay)?raw.lastDay:s.lastDay;s.streak=Math.max(1,integer(raw.streak,1));
    if(raw.daily?.day===dayKey(now))s.daily={day:raw.daily.day,reviewed:Array.isArray(raw.daily.reviewed)?[...new Set(raw.daily.reviewed.filter(x=>CATEGORIES[x]))]:[],quiz:Array.isArray(raw.daily.quiz)?[...new Set(raw.daily.quiz.filter(x=>['amount','average','share'].includes(x)))]:[],planned:raw.daily.planned===true,claimed:raw.daily.claimed===true};
    rollDay(s,now);return s;
  }
  function rollDay(s,now=Date.now()) {
    const day=dayKey(now);if(s.daily.day!==day)s.daily=daily(now);
    if(s.lastDay!==day){const yesterday=new Date(now);yesterday.setDate(yesterday.getDate()-1);s.streak=s.lastDay===dayKey(yesterday)?s.streak+1:1;s.lastDay=day;}
  }
  function progress(s) {return {level:Math.floor(s.xp/200)+1,xp:s.xp%200,target:200};}
  function rows(s,category=null,period=s.period) {return s.transactions.filter(t=>t.date.startsWith(period)&&(!category||t.category===category)).sort((a,b)=>b.date.localeCompare(a.date));}
  function totals(s,category=null,period=s.period) {const tx=rows(s,category,period),purchases=tx.filter(t=>t.amount>0);const spent=purchases.reduce((n,t)=>n+t.amount,0),refunded=-tx.filter(t=>t.amount<0).reduce((n,t)=>n+t.amount,0);return {spent,refunded,net:spent-refunded,count:purchases.length,records:tx.length,average:purchases.length?Math.round(spent/purchases.length):0};}
  function breakdown(s) {const total=totals(s);return Object.keys(CATEGORIES).map(id=>({id,...CATEGORIES[id],...totals(s,id),budget:s.budgets[`${s.period}:${id}`]||0,share:total.spent?totals(s,id).spent/total.spent:0})).sort((a,b)=>b.spent-a.spent);}
  function focus(s) {return breakdown(s).find(x=>x.spent>0)||null;}
  function insight(s,category=null) {
    const f=category?breakdown(s).find(x=>x.id===category):focus(s);
    if(!f||!f.count)return {title:'Make your money visible',body:'Add a purchase to see where your spending goes.',category:category||'hub'};
    return {title:`${f.name}: ${money(f.net,s.currency)}`,body:`${f.count} ${f.count===1?'purchase':'purchases'} · ${Math.round(f.share*100)}% of your recorded purchases.`,category:f.id};
  }
  function lesson(s) {
    const f=focus(s);if(!f)return null;
    const repeated=breakdown(s).find(c=>c.count>=3)||f;
    return {title:'Small purchases, a bigger picture',body:`Your ${repeated.count} ${repeated.name.toLowerCase()} ${repeated.count===1?'purchase adds':'purchases add'} up to ${money(repeated.spent,s.currency)} this month. The average is ${money(repeated.average,s.currency)}. Decide which purchases feel worthwhile before choosing a limit.`,mission:`Review your ${f.name.toLowerCase()} spending, then choose a monthly limit that fits your priorities.`,category:f.id};
  }
  function questions(s) {
    const f=focus(s);if(!f)return [];
    const rotate=(answers,n)=>answers.slice(n).concat(answers.slice(0,n));
    const amountOptions=rotate([f.spent,f.spent+500,Math.max(0,f.spent-100)].map(x=>money(x,s.currency)),1);
    const averageOptions=rotate([f.average,f.average+300,f.average+900].map(x=>money(x,s.currency)),2);
    const share=Math.round(f.share*100),shareWrong=share===100?80:100,otherWrong=share===0||shareWrong===0?20:0;
    return [
      {id:'amount',question:`How much did your ${f.name.toLowerCase()} purchases add up to this month?`,answers:amountOptions,correct:amountOptions.indexOf(money(f.spent,s.currency)),explanation:`${f.count} ${f.count===1?'purchase totals':'purchases total'} ${money(f.spent,s.currency)} before refunds. Seeing the total helps you decide what fits your priorities.`},
      {id:'average',question:`What was the average cost of a ${f.name.toLowerCase()} purchase?`,answers:averageOptions,correct:averageOptions.indexOf(money(f.average,s.currency)),explanation:`${money(f.spent,s.currency)} divided by ${f.count} purchases is about ${money(f.average,s.currency)} per purchase.`},
      {id:'share',question:`About how much of your recorded purchases went to ${f.name.toLowerCase()}?`,answers:[`${shareWrong}%`,`${share}%`,`${otherWrong}%`],correct:1,explanation:`${f.name} accounts for ${share}% of recorded purchase amounts. This describes your entries, not your entire bank account.`}
    ];
  }
  function quests(s) {const f=focus(s);return [
    {id:'review',title:'See where your money went',detail:f?`Review the ${f.name.toLowerCase()} breakdown.`:'Add spending, then review a category.',building:f?.id==='other'?'hub':f?.id||'hub',done:s.daily.reviewed.length>0},
    {id:'learn',title:'Understand one spending pattern',detail:'Answer a question about your own numbers.',building:'academy',done:s.daily.quiz.length>0},
    {id:'plan',title:'Choose your next small step',detail:'Set a monthly limit for one category.',building:'savings',done:s.daily.planned}
  ];}
  function badges(s) {return [
    {title:'Money detective',detail:'Review 3 category breakdowns',earned:s.lifetime.reviews>=3,icon:'compass'},
    {title:'Know your numbers',detail:'Answer 3 spending questions',earned:s.lifetime.quizzes>=3,icon:'book'},
    {title:'Intentional planner',detail:'Set your first spending limit',earned:s.lifetime.plans>=1,icon:'pig'},
    {title:'A thoughtful day',detail:'Finish your daily missions',earned:s.lifetime.missions>=1,icon:'star'}
  ];}
  function fingerprint(t) {return t.externalId?`external:${t.externalId}`:JSON.stringify([t.date,t.category,t.amount,t.description.toLowerCase()]);}
  function parseCSV(text,currency,now=Date.now()) {
    if(text.length>1000000)throw new Error('Use a CSV smaller than 1 MB.');
    const table=[];let row=[],field='',quoted=false;
    for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}else if(c===','&&!quoted){row.push(field);field='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);if(row.some(x=>x.trim()))table.push(row);row=[];field='';}else field+=c;}
    if(quoted)throw new Error('The CSV has an unclosed quoted field.');row.push(field);if(row.some(x=>x.trim()))table.push(row);
    const headers=(table.shift()||[]).map(x=>x.replace(/^\uFEFF/,'').trim().toLowerCase());
    for(const required of ['date','amount','category','description'])if(!headers.includes(required))throw new Error(`Missing CSV column: ${required}.`);
    if(new Set(headers).size!==headers.length)throw new Error('CSV column names must be unique.');
    if(table.length>5000)throw new Error('Import at most 5,000 records at a time.');
    const parsed=table.map((r,i)=>{if(r.length!==headers.length)throw new Error(`Row ${i+2}: wrong number of columns.`);const obj=Object.fromEntries(headers.map((h,j)=>[h,r[j].trim()]));try{return normalizeTransaction({date:obj.date,amount:parseAmount(obj.amount),category:obj.category.toLowerCase(),description:obj.description,currency:obj.currency?.toUpperCase(),externalId:obj.external_id},currency,now);}catch(e){throw new Error(`Row ${i+2}: ${e.message}`);}});
    if(!parsed.length)throw new Error('The CSV has no transactions.');return parsed;
  }
  function importPreview(s,candidates) {
    const existing=new Map(),seen=new Map();for(const t of s.transactions){const k=fingerprint(t);existing.set(k,(existing.get(k)||0)+1);if(t.id&&!t.externalId)existing.set(`external:${t.id}`,1);}
    const additions=[];let duplicates=0;
    for(const t of candidates){const k=fingerprint(t),count=(seen.get(k)||0)+1;seen.set(k,count);if(t.externalId?(existing.has(k)||count>1):count<=(existing.get(k)||0)){duplicates++;}else additions.push(t);}
    return {additions,duplicates};
  }
  function act(s,action,payload={},now=Date.now()) {
    rollDay(s,now);const previous=progress(s).level;let coins=0,xp=0,message='';const fail=message=>({ok:false,message});
    switch(action){
      case 'visit':if(!['market','restaurant','coffee','hub','academy','savings','rewards'].includes(payload.id))return fail('Unknown place.');if(!s.visits.includes(payload.id))s.visits.push(payload.id);return {ok:true};
      case 'transaction':{
        let t;try{t=normalizeTransaction(payload,s.currency,now);}catch(e){return fail(e.message);}
        const index=s.transactions.findIndex(x=>x.id===t.id);if(index<0&&s.transactions.length>=5000)return fail('This prototype supports 5,000 transactions.');
        if(index<0){t.id=t.id||`txn-${now}-${Math.random().toString(36).slice(2,10)}`;s.transactions.push(t);}else{s.transactions[index]=t;}
        message=index<0?'Spending recorded. Your map has updated.':'Transaction updated.';break;
      }
      case 'import':{
        let candidates;try{candidates=payload.rows.map(t=>normalizeTransaction(t,s.currency,now));}catch(e){return fail(e.message);}
        const preview=importPreview(s,candidates);if(s.transactions.length+preview.additions.length>5000)return fail('This prototype supports 5,000 transactions.');
        preview.additions.forEach((t,i)=>s.transactions.push({...t,id:`csv-${now}-${i}-${Math.random().toString(36).slice(2,8)}`}));message=`Imported ${preview.additions.length} records. Skipped ${preview.duplicates} duplicates.`;break;
      }
      case 'review':if(!CATEGORIES[payload.category]||!totals(s,payload.category).records)return fail('Add a transaction in this category first.');if(s.daily.reviewed.includes(payload.category))return fail('You have already reviewed this category today.');s.daily.reviewed.push(payload.category);s.lifetime.reviews++;coins=5;xp=10;message='A clearer picture. Category reviewed.';break;
      case 'answer':{
        const q=questions(s).find(q=>q.id===payload.id);if(!q)return fail('Add spending to unlock a personalized question.');if(s.daily.quiz.includes(q.id))return fail('This question is already complete today.');
        if(!Number.isInteger(payload.answer)||payload.answer<0||payload.answer>=q.answers.length)return fail('Choose an answer.');if(q.correct!==payload.answer)return {ok:false,incorrect:true,message:'Not quite. Check the figures and try again.'};
        s.daily.quiz.push(q.id);s.lifetime.quizzes++;coins=20;xp=50;message=q.explanation;break;
      }
      case 'budget':if(!CATEGORIES[payload.category]||!Number.isSafeInteger(payload.amount)||payload.amount<=0||payload.amount>100000000)return fail('Choose a category and enter a positive monthly limit.');s.budgets[`${s.period}:${payload.category}`]=payload.amount;if(!s.daily.planned){s.daily.planned=true;s.lifetime.plans++;coins=10;xp=15;}message='Your monthly limit is saved. No money has moved.';break;
      case 'quests':if(s.daily.claimed)return fail('Today’s mission reward is already collected.');if(!quests(s).every(q=>q.done))return fail('Finish the three learning missions first.');s.daily.claimed=true;s.lifetime.missions++;coins=50;xp=40;message='A thoughtful day. Missions complete.';break;
      case 'unlock':if(s.unlocks.includes('violet-trail'))return fail('This trail is already unlocked.');if(s.coins<50)return fail('Earn 50 game coins through learning first.');s.coins-=50;s.unlocks.push('violet-trail');message='Violet trail unlocked using game coins.';break;
      default:return fail('That activity is no longer available.');
    }
    s.coins+=coins;s.xp+=xp;return {ok:true,message,coins,xp,levelUp:progress(s).level>previous};
  }

  // The same graph draws the roads and routes the player, keeping movement on paths.
  const nodes = {
    n: [220, 40], nt: [220, 170], ne: [220, 200],
    tl: [30, 170], t1: [105, 170], t2: [154, 170], t3: [286, 170], t4: [335, 170], tr: [410, 170],
    ml: [30, 365], m1: [75, 365], m2: [154, 365], mc: [220, 365], m3: [286, 365], m4: [365, 365], mr: [410, 365],
    bl: [30, 523], b1: [108, 523], bc: [220, 523], b2: [333, 523], br: [410, 523], end: [220, 545],
    market: [105, 147], academy: [335, 147], coffee: [75, 330], hub: [220, 327], restaurant: [365, 330], savings: [108, 501], rewards: [333, 501]
  };
  const edges = [
    ['n','nt'], ['nt','ne'], ['tl','t1'], ['t1','t2'], ['t2','nt'], ['nt','t3'], ['t3','t4'], ['t4','tr'],
    ['tl','ml'], ['t2','m2'], ['t3','m3'], ['tr','mr'],
    ['ml','m1'], ['m1','m2'], ['m2','mc'], ['mc','m3'], ['m3','m4'], ['m4','mr'],
    ['ml','bl'], ['mc','bc'], ['mr','br'], ['bl','b1'], ['b1','bc'], ['bc','b2'], ['b2','br'], ['bc','end'],
    ['t1','market'], ['t4','academy'], ['m1','coffee'], ['mc','hub'], ['m4','restaurant'], ['b1','savings'], ['b2','rewards']
  ];
  function nearest(point) {
    let best;
    edges.forEach(([a, b], i) => {
      const [ax, ay] = nodes[a], [bx, by] = nodes[b];
      const t = Math.max(0, Math.min(1, ((point.x-ax)*(bx-ax)+(point.y-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2)));
      const p = { x: ax+t*(bx-ax), y: ay+t*(by-ay), edge: i };
      const d = Math.hypot(point.x-p.x, point.y-p.y);
      if (!best || d < best.distance) best = { ...p, distance: d };
    });
    return best;
  }
  function route(from, to) {
    const start = nearest(from), finish = nearest(to);
    if (start.edge === finish.edge) return [{x: start.x, y: start.y}, {x: finish.x, y: finish.y}];
    const points = { ...nodes, start: [start.x,start.y], finish: [finish.x,finish.y] };
    const links = [...edges, ...edges[start.edge].map(n => ['start',n]), ...edges[finish.edge].map(n => ['finish',n])];
    const adjacency = Object.fromEntries(Object.keys(points).map(n => [n, []]));
    for (const [a,b] of links) { const distance = Math.hypot(points[a][0]-points[b][0],points[a][1]-points[b][1]); adjacency[a].push([b,distance]); adjacency[b].push([a,distance]); }
    const distances = {start: 0}, previous = {}, pending = new Set(Object.keys(points));
    while (pending.size) {
      const current = [...pending].reduce((a,b) => (distances[a] ?? Infinity) < (distances[b] ?? Infinity) ? a : b);
      if (!Number.isFinite(distances[current])) return [];
      pending.delete(current);
      if (current === 'finish') break;
      for (const [next, weight] of adjacency[current]) if ((distances[next] ?? Infinity) > distances[current] + weight) { distances[next] = distances[current]+weight; previous[next] = current; }
    }
    const result = []; let current = 'finish';
    while (current) { result.unshift({x: points[current][0], y: points[current][1]}); current = previous[current]; }
    return result;
  }
  const api = { VERSION, CURRENCIES, CATEGORIES, fresh, restore, dayKey, monthKey, money, parseAmount, validDate, rollDay, progress, rows, totals, breakdown, focus, insight, lesson, questions, quests, badges, parseCSV, importPreview, act, nodes, edges, nearest, route };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TownEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
