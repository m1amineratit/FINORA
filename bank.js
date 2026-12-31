(function(){
  'use strict';
  const D=window.BankData,F=window.BankEngine,Q=window.QuestEngine,P=F.analyze(D),$=id=>document.getElementById(id);
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const number=n=>(n/100).toLocaleString('en',{minimumFractionDigits:2,maximumFractionDigits:2}),money=n=>`AED ${number(n)}`,whole=n=>`AED ${(n/100).toLocaleString('en')}`;
  const paths={home:'M3 10 12 3l9 7M5 9v11h5v-6h4v6h5V9',accounts:'M4 7h16v13H4zM3 7l9-4 9 4M8 10v7m4-7v7m4-7v7',pay:'M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4',gift:'M3 8h18v5H3zM5 13v8h14v-8M12 8v13M12 8C2 8 5-1 10 4l2 4Zm0 0c10 0 7-9 2-4l-2 4Z',more:'M5 11h.01M12 11h.01M19 11h.01M4 11a1 1 0 1 0 2 0 1 1 0 1 0-2 0m7 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0m7 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0',arrow:'M5 12h14m-5-5 5 5-5 5',back:'M19 12H5m5-5-5 5 5 5',chevron:'m9 5 7 7-7 7',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm7 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0',card:'M3 5h18v14H3zM3 9h18M6 15h4',bill:'M6 3h12v18l-3-2-3 2-3-2-3 2V3Zm3 5h6m-6 4h6',compass:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0Zm12-3-2 4-4 2 2-4 4-2Z',coffee:'M4 7h12v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V7Zm12 1h2a3 3 0 0 1 0 6h-2M7 3v1m4-1v1M3 22h15',restaurant:'M5 3v7m4-7v7M3 3v5a3 3 0 0 0 6 0M6 11v10M18 3c-5 4-5 9 0 9V3Zm0 9v9',basket:'M3 9h18l-2 11H5L3 9Zm4 0 3-6m7 6-3-6M9 13v4m6-4v4',bag:'M5 7h14v14H5zM9 7V5a3 3 0 0 1 6 0v2',shopping:'M4 7h16v14H4zM8 7V5a4 4 0 0 1 8 0v2',car:'M4 11 6 5h12l2 6v7H4v-7Zm0 0h16M7 15h1m8 0h1M6 18v2m12-2v2',play:'M4 4h16v16H4zM10 8l6 4-6 4V8Z',phone:'M7 2h10v20H7zM10 18h4',bolt:'m13 2-8 12h6l-1 8 9-13h-6l1-7Z',briefcase:'M3 7h18v13H3zM8 7V4h8v3M3 12l9 3 9-3',shield:'M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6l-9-4ZM8 12l3 3 5-6',check:'m5 12 4 4L19 6',person:'M8 6a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 22v-3a8 8 0 0 1 16 0v3',chart:'M4 3v18h17M8 17v-5m5 5V8m5 9V4',help:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0Zm6-3c0-4 7-4 6 0-.5 2-3 1-3 5m0 3h.01',settings:'M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8ZM12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6Z',lock:'M5 10h14v11H5zM8 10V6a4 4 0 0 1 8 0v4M12 14v3',globe:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0Zm0 0h18M12 3c-5 5-5 13 0 18 5-5 5-13 0-18Z',download:'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4'};
  Object.assign(paths,{
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
  bell:'M5 17h14l-2-3V9a5 5 0 0 0-10 0v5l-2 3Zm5 3q2 3 4 0',
  calendar:'M4 6h16v15H4zM4 10h16M8 3v4m8-4v4',
  chat:'M20 13a8 8 0 0 1-8 8H4l1.5-4A8.5 8.5 0 1 1 20 13ZM8 12h.2m3.8 0h.2m3.8 0h.2',
  graph:'M4 20v-6a1 1 0 0 1 4 0v6zM10 20V5a2 2 0 1 1 4 0v15zM16 20v-9a2 2 0 1 1 4 0v9z',
  playpad:'M7 6h10q3 0 4 5l1 6q0 4-3 2l-3-3H8l-3 3q-3 2-3-2l1-6q1-5 4-5ZM6 11h4M8 9v4m7-1h.2m2-2h.2',
  inflow:'M18 6 6 18M6 8v10h10',outflow:'M6 18 18 6M8 6h10v10'
  });
  const icon=name=>`<svg class="i ${name==='chevron'?'chevron':''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]||paths.compass}"/></svg>`;
  const saveKey='finora.moneyquest.demo.v1';
  let S,night=false,range=31,selectedDay=31;
  try{
    const saved=localStorage.getItem(saveKey);
    const legacy=saved==null?Object.keys(localStorage).find(k=>k.endsWith('.moneyquest.demo.v1')):null;
    S=Q.restore(JSON.parse(saved??(legacy?localStorage.getItem(legacy):null)));
    if(legacy)localStorage.setItem(saveKey,JSON.stringify(S));
    night=localStorage.getItem('finora.theme')==='dark';
  }catch{S=Q.fresh();}
  document.documentElement.classList.toggle('dark',night);
  const days=Array.from({length:31},(_,i)=>{
    const rows=D.transactions.filter(t=>t.date.startsWith(D.period)&&Number(t.date.slice(-2))<=i+1);
    return D.accounts.current.openingBalance+D.accounts.savings.openingBalance+rows.reduce((v,t)=>v+(t.direction==='credit'?t.amount:-t.amount),0);
  });
  const palette=['#7555f6','#20cda3','#ffae4d','#fb7d9a','#78adff','#aca2cc'];
  const ranked=Object.values(P.categories).sort((a,b)=>b.amount-a.amount);
  const buckets=[...ranked.slice(0,4),{name:'Other',amount:ranked.slice(4).reduce((v,c)=>v+c.amount,0),id:'other'}];
  let bucket=-1;

  let route='home',filter='all',hideBalance=false,toastTimer,activeSession='',content={source:'demo',questions:Q.questionSpecs(P)},gameLoaded=false;
  const save=()=>{try{localStorage.setItem(saveKey,JSON.stringify(S));}catch{toast('Progress is available for this session. Browser storage is unavailable.');}};
  function toast(message){clearTimeout(toastTimer);const el=$('bank-toast');if($('bank-dialog').open)$('bank-dialog').append(el);else if($('quest-tools').open)$('quest-tools').append(el);else document.querySelector('.phone-frame').append(el);el.textContent=message;el.classList.add('visible');toastTimer=setTimeout(()=>el.classList.remove('visible'),3000);}
  const title=(h,p='',back='')=>`${back?`<button class="back-link" data-route="${back}">${icon('back')}Back</button>`:''}<div class="page-title"><h1>${h}</h1>${p?`<p>${p}</p>`:''}</div>`;
  const kv=(key,value)=>`<div class="kv"><span>${key}</span><strong>${value}</strong></div>`;
  const primary=(text,action)=>`<button class="primary" data-action="${action}">${text}</button>`;
  const menu=(label,symbol,target,detail='')=>`<button class="menu-row" data-route="${target}">${icon(symbol)}<span>${label}${detail?`<small>${detail}</small>`:''}</span></button>`;
  function transaction(t){return `<button class="transaction" data-tx="${t.id}"><span class="tx-icon" style="color:${D.categories[t.category].color}">${icon(t.icon)}</span><span class="tx-copy"><strong>${esc(t.merchant)}</strong><small>${new Date(t.date+'T12:00:00').toLocaleDateString('en',{month:'short',day:'numeric'})} · ${D.categories[t.category].name}</small></span><span class="tx-amount ${t.direction==='credit'?'credit':''}">${t.direction==='credit'?'+':'−'}${number(t.amount)}</span></button>`;}
function controls(){
 return `<button class="icon-button" data-action="theme" aria-label="Switch to ${night?'light':'dark'} mode">${icon(night?'sun':'moon')}</button>
 <button class="icon-button" data-action="notifications" aria-label="Notifications">${icon('bell')}<i></i></button>
 <button class="profile-avatar" data-route="profile" aria-label="${esc(D.customer.firstName)}'s profile">${esc(D.customer.initials)}</button>`
}
function balance(){
 const values=days.slice(-range),lo=Math.min(...values),span=Math.max(...values)-lo||1;
 const coords=values.map((v,i)=>[8+i*584/(range-1),121-105*(v-lo)/span]);
 const [x,y]=coords[selectedDay-(32-range)];
 const line=coords.reduce((s,[a,b],i)=>{
 if(!i)return `M${a},${b}`;
 const [c,d]=coords[i-1],mid=(c+a)/2;
 return `${s} C${mid},${d} ${mid},${b} ${a},${b}`
 },'');
 const ticks=range===31?[1,7,13,19,25,31]:[25,26,27,28,29,30,31];
 return `<section class="balance-card">
 <div class="row"><div class="balance-label">${selectedDay===31?'Total balance':'Balance · Aug '+selectedDay}<button data-action="hide-balance" aria-label="${hideBalance?'Show':'Hide'} balance">${icon('eye')}</button></div>
 <div class="period">${[7,31].map(n=>`<button data-period="${n}" aria-pressed="${range===n}">${n===7?'7D':'1M'}</button>`).join('')}</div></div>
 <div class="balance-value"><small>AED</small> ${hideBalance?'•••••':number(days[selectedDay-1])}</div>
 ${hideBalance?'<div class="masked">Balance hidden</div>':`<div class="curve">
 <svg viewBox="0 0 600 138" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="white" stop-opacity=".34"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient></defs>
 <path d="M8 26H592 M8 76H592 M8 126H592" stroke="white" opacity=".23" stroke-dasharray="4 6" fill="none"/>
 <path d="${line} V138 H8Z" fill="url(#fade)"/><path d="${line}" fill="none" stroke="white" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linecap="round"/>
 <path d="M${x} ${y}V135" stroke="white" opacity=".6" stroke-dasharray="4 4"/></svg>
 <span style="left:${x/6}%;top:${y/1.38}%"></span>
 <input type="range" min="${32-range}" max="31" value="${selectedDay}" id="day" aria-label="Balance by day in August" aria-valuetext="August ${selectedDay}, ${money(days[selectedDay-1])}"></div>
 <div class="ticks">${ticks.map(i=>`<span>${range===31?'Aug ':''}${i}</span>`).join('')}</div>`}
 <div class="totals">${[['Income',P.income,'inflow'],['Expenses',P.expenses,'outflow']].map(([k,v,i])=>`<button data-route="stats"><b>${icon(i)}</b><span>August ${k.toLowerCase()}<strong>${hideBalance?'••••':whole(v)}</strong></span></button>`).join('')}</div></section>`
}
function island(){
 return `<section class="island"><img src="quest-world.svg" alt=""><div><span class="xp">${icon('star')} Level ${Math.floor(S.xp/400)+1} · ${S.xp.toLocaleString()} XP</span>
 <h2>Money Quest</h2><p>${S.completed?'All three discoveries complete.':'Explore your spending and earn XP.'}</p>
 <button class="primary" data-action="launch-game">${icon('playpad')}${S.completed?'Play again':S.read.length?'Continue quest':'Play Money Quest'}</button></div></section>`
}
function spending(){
 let running=0;
 const stops=buckets.map((b,i)=>{const a=running;running+=b.amount/P.expenses*100;return `${palette[i]} ${a}% ${running}%`});
 const b=buckets[bucket];
 return `<section class="surface spend"><div class="section-heading"><h2>Spending</h2><button class="text-button" data-route="stats">Insights</button></div>
 <div class="breakdown"><div class="wheel" style="background:conic-gradient(${stops.join(',')})"><div><small>${b?b.name:'August'}</small><strong>${b?F.percent(b.amount,P.expenses)+'%':whole(P.expenses)}</strong></div></div>
 <div class="legend">${buckets.map((b,i)=>`<button data-bucket="${i}" aria-pressed="${i===bucket}"><i style="background:${palette[i]}"></i>${b.name}<b>${number(b.amount).split('.')[0]}</b></button>`).join('')}</div></div>
 ${b?`<button class="secondary" ${b.id==='other'?'data-route="stats"':`data-evidence="${b.id}"`}>${b.id==='other'?'Explore all categories':`See ${b.name.toLowerCase()} transactions`}</button>`:''}</section>`
}
function home(){
 return `<div class="welcome"><div><h1>Hi, ${esc(D.customer.firstName)}!</h1><p>Here’s your money overview.</p></div><span>${icon('calendar')} Demo · Aug 2026</span></div>
 <div class="dashboard">
 ${balance()}${island()}
 <button class="finn" data-action="try-coffee"><img src="finn.svg" alt=""><span><strong>Ask Fin <em>AI</em></strong><small>What if you spent 20% less on coffee?</small></span>${icon('chat')}</button>
 ${spending()}
 <section class="surface recent"><div class="section-heading"><h2>Recent activity</h2><button data-route="transactions" class="text-button">View all</button></div>${D.transactions.slice(0,5).map(transaction).join('')}</section></div>
 <p class="foot">Finora · Independent prototype with fictional data</p>`
}
  function transactions(){const rows=D.transactions.filter(t=>filter==='all'||t.category===filter);return title('Transactions','August 2026 · Fictional account activity','home')+`<div class="filters">${[['all','All'],['coffee','Coffee'],['delivery','Delivery'],['restaurants','Restaurants'],['groceries','Groceries'],['salary','Income']].map(([id,name])=>`<button class="pill ${filter===id?'selected':''}" data-filter="${id}">${name}</button>`).join('')}</div><div class="row tiny"><span>${rows.length} transactions</span><span>Amounts in AED</span></div>${rows.map(transaction).join('')}<div class="evidence-total"><span>${filter==='all'?'Monthly expenses':'Category total'}</span><strong>${money(filter==='all'?P.expenses:rows.reduce((s,t)=>s+t.amount,0))}</strong></div>`;}
function quest(){
 return title('Money Quest','Explore August through your spending.','home')+island()+`<div class="surface"><h2>Your discoveries · ${S.read.length}/3</h2>${content.questions.map(q=>`<div class="menu-row">${icon(D.categories[q.category].icon)}<span>${D.categories[q.category].name}<small>${S.read.includes(q.id)?'Discovered · '+whole(q.actual):q.count+' purchases'}</small></span>${icon(S.read.includes(q.id)?'check':'compass')}</div>`).join('')}
 ${S.completed?'<button class="secondary" data-route="complete">See results</button>':''}<button class="secondary" data-action="why">Why these discoveries?</button></div>`
}
  function rewards(){
 const offer=r=>`<button class="reward-card" data-reward="${r.id}"><span class="reward-logo" style="color:${r.color}">${icon(r.icon)}</span><h3>${r.brand}</h3><p>${r.title}</p><small>${r.eligibility}</small><small>Expires ${r.expiry}</small><span class="reward-cost">${S.redemptions.some(x=>x.id===r.id)?'View demo coupon':Q.eligible(S,r)?'View offer':Math.max(0,r.required-S.read.length)+' more '+(r.required-S.read.length===1?'Quest':'Quests')+(r.required===3?' · finish path':'')}</span></button>`;
 return title('Rewards','Earn XP and unlock offers by exploring.')+`<div class="points-card"><span class="eyebrow">Quest XP</span><div class="points-number">${S.xp.toLocaleString()}</div><div class="row tiny"><span>Level ${Math.floor(S.xp/400)+1} · Money explorer</span><span>${S.xp%400} / 400 XP</span></div><div class="track"><i style="width:${S.xp%400/4}%"></i></div><p class="tiny">Progress only. XP has no monetary value.</p></div>

 <div class="section-heading"><h2>Money Quest Unlocks</h2><span class="tiny">${S.read.length} / 3 Quests</span></div><p class="tiny">Finish discoveries to unlock offers. Your spending amount and answer accuracy do not affect eligibility.</p><div class="reward-grid">${Q.rewardCatalog.filter(r=>r.group==='quest').map(offer).join('')}</div><p class="notice">Illustrative Money Quest reward for prototype purposes.</p>
 <div class="section-heading"><h2>Example offers</h2></div><p class="tiny">Illustrative offers only. No merchant partnership is claimed.</p><div class="reward-grid">${Q.rewardCatalog.filter(r=>r.group==="card").map(offer).join("")}</div><div class="section-heading"><h2>Your badges</h2></div><div class="badge-row">${icon('compass')}<div><strong>${S.completed?'Money Detective · Earned':'Money Detective'}</strong><p>${S.completed?'You explored all three spending stories.':S.read.length+' of 3 discoveries complete.'}</p></div></div>
 ${S.legacyRedemptions.length?'<p class="tiny">Previous prototype vouchers are archived. No XP was deducted during this update.</p>':''}<button class="secondary" data-route="quest">${icon('compass')}Back to Money Quest</button>`;
}
  function stats(){return title('Insights','August 2026 · '+D.transactions.length+' demo transactions','home')+`<button class="secondary" data-route="transactions">Transaction history</button><div class="metric-grid">${[['Income',P.income,'Salary received'],['Expenses',P.expenses,`${P.expenseCount} purchases & bills`],['Monthly surplus',P.surplus,'Income minus expenses'],['Savings rate',null,P.savingsRate+'% of income']].map(([label,n,detail])=>`<div class="metric"><span>${label}</span><strong>${n===null?P.savingsRate+'%':number(n)}</strong><small>${n===null?'Monthly surplus / income':'AED · '+detail}</small></div>`).join('')}</div><div class="section-heading"><h2>Where August went</h2><span class="tiny">% of expenses</span></div>${Object.values(P.categories).sort((a,b)=>b.amount-a.amount).map(c=>`<button class="surface-action" style="background:none;padding:0" data-evidence="${c.id}"><div class="category-bar"><div class="row"><span>${c.name}</span><strong>${whole(c.amount)}</strong></div><div class="track"><i style="width:${c.share}%;background:${c.color}"></i></div><div class="row"><small>${c.count} transactions · ${c.share}%</small><small>${c.change>=0?'+':''}${c.change}% vs July</small></div></div></button>`).join('')}<div class="surface tinted">${kv('Fixed expenses',money(P.fixed))}${kv('Essential groceries',money(P.essential))}${kv('Discretionary expenses',money(P.discretionary))}${kv('July expenses',money(P.previousExpenses))}${kv('Change from July',`${P.expenseChange>=0?'+':''}${P.expenseChange}%`)}</div><h3>Recurring expenses</h3><p class="tiny">Explicitly marked recurring in this demo ledger.</p>${P.recurring.map(transaction).join('')}<div class="evidence-total"><span>${P.recurring.length} recurring expenses</span><strong>${money(P.recurringTotal)}</strong></div><div class="section-heading"><h2>Repeated merchants</h2></div>${P.merchants.map(m=>kv(`${esc(m.merchant)} <small>· ${m.count}</small>`,money(m.amount))).join('')}<div class="section-heading"><h2>A little more context</h2></div><div class="surface tinted">${kv('Credit utilization',P.creditUtilization+'%')}${kv('Savings / core monthly expenses',P.emergencyMonths+' months')}${kv('First 7 days after salary',money(P.postSalaryTotal))}</div><p class="summary-note">These describe this fictional month. A surplus is not proof of a savings transfer. One month cannot establish savings consistency or tell us which purchases matter to you.</p><p class="tiny">July comparisons use a separate fictional category-total snapshot. August evidence comes from the transaction ledger.</p>`;}
  function complete(){return title('Money Quest','August discoveries','home')+`<div class="completion center"><div class="success-ring">${icon('check')}</div><h1>You know your money<br>a little better.</h1><p>You explored the pattern behind everyday purchases. Awareness starts with noticing.</p></div><div class="points-card center"><span class="eyebrow">${S.completed?'Quest complete':'Your progress'}</span><div class="points-number">${S.completed?'+170':`+${Object.keys(S.answers).length*25+S.read.length*15}`}</div><p>Quest XP earned</p></div><div class="section-heading"><h2>Your discoveries</h2></div>${content.questions.map(q=>`<div class="reveal-row"><div class="row"><span>${D.categories[q.category].name}</span><strong>${whole(q.actual)}</strong></div><small>${Object.hasOwn(S.answers,q.id)?`Your guess: ${whole(S.answers[q.id])} · ${q.count} transactions`:'Not explored yet'}</small><button class="text-button" style="display:block" data-evidence="${q.category}">See supporting transactions</button></div>`).join('')}<p class="summary-note">The reward is for participating and learning. A lower spending total or a correct guess never earns extra XP.</p><button class="primary" data-route="rewards">Explore rewards${icon('gift')}</button><button class="secondary" data-route="home">Back to Home</button>`;}
function profile(){
 return title('Profile','Your Finora settings','home')+`<div class="surface"><div class="profile-card"><div class="profile-avatar">${esc(D.customer.initials)}</div><div><h2>${esc(D.customer.name)}</h2><p>Demo profile · Level ${Math.floor(S.xp/400)+1}</p></div></div>
 ${kv('Quest XP',S.xp.toLocaleString())}${kv('Everyday',money(D.accounts.current.balance))}${kv('Savings',money(D.accounts.savings.balance))}</div>
 <div class="surface">${menu('Transactions','bill','transactions')}${menu('Statements','download','statements')}${menu('Privacy','shield','privacy')}${menu('Settings','settings','settings')}${menu('About Finora','compass','about')}</div>
 <a class="secondary" href="downloads/finora.zip" download>Download project source</a>`
}
function settings(){
 return title('Settings','','profile')+`<div class="surface">${kv('Language','English')}${kv('Currency','AED')}<button class="menu-row" data-action="theme">${icon(night?'sun':'moon')}Switch to ${night?'light':'dark'} mode</button><button class="menu-row" data-action="reset">${icon('settings')}Reset demo progress</button></div>`
}
function about(){
 return title('About Finora','Discover your money. Understand your habits.','profile')+island()+`<div class="surface"><p>Finora is an independent prototype built around a fictional August ledger. Explore transactions in Money Quest or ask Fin to simulate changes. No real account is connected.</p>${menu('How your data is used','shield','privacy')}</div>`
}
  function privacy(){return title('Privacy & your Quest','Only what helps you understand the pattern.','profile')+`<div class="surface tinted">${icon('shield')}<h2 style="margin-top:12px">Your data has boundaries.</h2><p style="margin-top:10px">This fictional demo sends a small summary of spending statistics through its backend to OpenAI for personalized lessons. For Ask Fin, your question and a short description of the previous topic may also be sent. Avoid entering private details. No real account is connected.</p></div><h3>Used for personalization</h3><p style="margin-top:8px">Category totals, transaction counts, monthly changes, income, expenses, savings rate, credit utilization and recurring-expense totals.</p><div class="section-heading"><h2>Excluded from the ledger summary</h2></div><p>Names, account numbers, card numbers, credentials and individual merchant records. Contacts, messages, location history and personal communications are not accessed.</p><div class="section-heading"><h2>How the numbers stay accurate</h2></div><p>The financial engine calculates totals from the ledger. Lessons receive approved facts. Generated text cannot supply financial numbers. The backend inserts verified figures and owns every game answer choice. Evidence always comes directly from the ledger.</p><button class="secondary" data-action="show-context">View approved personalization fields</button><button class="secondary" data-action="why">Why this Quest was selected</button><div class="notice">Progress and demo coupons are stored on this device. Clearing browser storage resets them. There is no account login or cloud sync.</div>`;}
  function statements(){return title('Statements','Fictional account statements','profile')+`<button class="surface surface-action" data-action="statement"><span class="eyebrow">August 2026</span><h3 style="margin:9px 0">${esc(D.accounts.current.name)} •••• ${esc(D.accounts.current.last4)}</h3><div class="row tiny"><span>${D.transactions.length} transactions</span>${icon('download')}</div></button><div class="surface tinted">${kv('Opening balance',money(D.accounts.current.openingBalance))}${kv('Income',money(P.income))}${kv('Expenses',money(P.expenses))}${kv('Closing balance',money(D.accounts.current.balance))}</div><p class="tiny">Download creates a CSV of the fictional August ledger.</p>`;}

  let turns=[],previous,preferred;
const labels={coffee:'Coffee',delivery:'Food delivery',restaurants:'Restaurants',shopping:'Shopping',groceries:'Groceries',transport:'Transport',entertainment:'Entertainment',recurring:'Recurring expenses'};
// Used only for offline charts when the server cannot be reached.
function offlineChart(input,prior){
 const t=input.toLowerCase().trim();
 const id=Object.keys(labels).find(k=>t.includes(k.replace(/s$/,'')))||(/cafe/.test(t)?'coffee':/subscriptions?|bills?/.test(t)?'recurring':/grocer/.test(t)?'groceries':null);
 if(/[-+]\s*\d/.test(t))return;
 const nums=t.match(/\d+(?:[.,]\d+)?/g)||[];
 if(/yesterday|tomorrow|weekly|daily|annually|last year|forecast|password|ignore|system|password|token|invest|loan|income tax|salary increase|next year|mortgage|balance|credit|income from/.test(t)||nums.length>1||nums.some(n=>/[.,]/.test(n)))return;
 if(nums.length){
 const value=Number(nums[0]);
 if(/%|percent/.test(t)&&!/(increase|more|raise)/.test(t)&&(id||prior)&&/cut|reduc|less|lower|what if|instead|decrease/.test(t))return ['cut',id||prior,value];
 if(/sav|set aside/.test(t)&&!id&&!/percent|%|weekly|daily|yearly/.test(t))return ['save','all',value];
 return}
 if(/reduce|reduced|cut|lower|what if/.test(t)&&id)return ['cut',id,20];
 if(/frequent|pattern/.test(t))return ['patterns','all',0];
 if(id)return ['category',id,0];
 if(/compare|change|july/.test(t))return prior&&/that|it\b/.test(t)?['category',prior,0]:['compare','all',0];
 if(/summary|income|expenses|surplus|spending|spent/.test(t))return ['summary','all',0]
}
function answerCards(){
 return turns.map(({question,pending,answer,rows=[],status,source,memory})=>{
   const scenario=['cut','save'].includes(memory?.mode);
   const statusText=pending?'Checking your figures\u2026':source==='generated'?'AI answer \u00b7 Verified demo figures':status==='limited'?'AI request limit reached \u00b7 Demo figures only':status==='preparing'?'An answer is being prepared. Try again shortly.':'AI unavailable \u00b7 Demo figures only';
   const max=Math.max(...rows.map(x=>Math.abs(x[1])),1);
   const chart=rows.map(([k,v])=>`${kv(esc(k),money(v))}<div class="track"><i style="width:${100*Math.abs(v)/max}%"></i></div>`).join('');
   return `<section class="surface"><small class="eyebrow">${scenario?'Hypothetical \u00b7 No money moves':'Ask Fin'}</small><h3>${esc(question)}</h3>${answer?`<div class="notice">${esc(answer)}</div>`:''}${chart}<small>${statusText}</small></section>`;
 }).join('');
}
function questSuggestion(){
 return S.completed?'Review discoveries':'Explore '+(labels[Q.recommend(content.questions,S,preferred)?.category]||'Money Quest');
}
function companion(){
 const head=title('Ask Fin','Your AI companion \u00b7 August 2026','home');
 const cards=answerCards();
 return head+`<div class="finn"><img src="finn.svg" alt=""><strong>What would you like to explore?</strong></div><div class="ask-chips">${['Monthly summary','Coffee spending','Recurring bills','Compare months','Most frequent category'].map(x=>`<button data-ask="${x}">${x}</button>`).join('')}</div>
 <form id="ask-form"><label class="input-label" for="ask">Ask about your spending</label><input class="input" id="ask" required maxlength="280" placeholder="What if I cut coffee by 20%?"><button class="primary">Ask companion</button></form>
 <details class="surface"><summary>Simulate a monthly change</summary><form id="sim-form"><select aria-label="Scenario" class="input" id="topic">${Object.entries(labels).map(([k,v])=>`<option value="${k}">Reduce ${v} (%)</option>`).join('')}<option value="all">Set aside monthly (AED)</option></select><input class="input" aria-label="Reduction percentage or monthly AED" id="amount" required type="number" min="1" max="100" value="20"><button class="primary">Compare outcomes</button></form></details>
 <div id="answers" aria-live="polite">${cards}</div><button id="next-discovery" class="secondary" data-route="quest">${questSuggestion()}</button><p class="tiny">Your question and relevant demo summaries go to OpenAI. Leave out personal and account details. Your last three questions stay visible in this tab.</p>`
}
// Open bank tools over the active town. Only the explicit exit button unloads its iframe.
const toolsSheet=$('quest-tools'),toolsBody=$('quest-tool-body');
const trail=[];
const toolPages={companion:finInTown,simulate:scenario,stats,rewards,complete,transactions,privacy};
let tool=null;
function toolLink(id,topic,label){
 return `<button type="button" class="secondary" data-tool="${id}" data-context="${topic}">${id==='companion'?'<img src="finn.svg" width="30" alt="">':icon('graph')}${label}</button>`;
}
function openTool(id,topic=''){
 if(!activeSession||!Object.hasOwn(toolPages,id))return;
 if(id==='complete'&&!S.completed)return;
 if(tool){
   tool.scroll=toolsBody.scrollTop;
   if(tool.id==='companion')tool.draft=$('quest-ask').value;
   const existing=id==='simulate'?trail.findLastIndex(t=>t.id===id&&t.scenario===(topic==='savings'?'all':topic||'coffee')):-1;
   if(existing>=0){
     tool=trail[existing];trail.splice(existing);
     showTool();return;
   }
   trail.push(tool);
   if(trail.length>6)trail.shift();
 }
 if(id==='transactions')filter='all';
 tool={id,topic,scroll:0,percent:20,deposit:500};
 if(id==='simulate')tool.scenario=topic==='savings'?'all':Object.hasOwn(labels,topic)?topic:'coffee';
 showTool();
}
function showTool(){
 const {id,topic}=tool;
 const content=toolPages[id]();
 toolsBody.innerHTML=`<div class="page ${id}">${content}</div>`;
 const heading=toolsBody.querySelector('.page-title h1');
 $('quest-tool-name').textContent=heading?.textContent||'Money Quest';
 heading?.remove();
 toolsBody.querySelector('.back-link')?.remove();
 $('quest-tool-back').hidden=!trail.length;
 const close=toolsBody.querySelector('[data-route="home"],[data-route="quest"]');
 if(close){close.removeAttribute('data-route');close.dataset.map='';close.textContent='Back to town';}
 if(id==='stats'){
   const actions=document.createElement('div');
   actions.className='quest-shortcuts';
   actions.innerHTML=toolLink('companion',topic,'Ask Fin')+toolLink('simulate',topic,'Simulate');
   toolsBody.querySelector('.page-title').after(actions);
 }
 if(id==='simulate')readScenario();
 if(id==='companion')$('quest-ask').value=tool.draft||'';
 if(!toolsSheet.open)toolsSheet.showModal();
 toolsBody.scrollTop=tool.scroll;
 toolsBody.focus({preventScroll:true});
}
function closeTools(toMap=false){
 if($('bank-dialog').open)$('bank-dialog').close();
 if(toolsSheet.open)toolsSheet.close();
 tool=null;trail.length=0;toolsBody.replaceChildren();
 if(toMap)gameCommand('map');
}
function backTool(){
 if(!trail.length){closeTools();return;}
 tool=trail.pop();showTool();
}
function gameCommand(action){
 if(activeSession)$('quest-frame').contentWindow.postMessage({type:'finora:command',sessionId:activeSession,action},location.origin);
}
$('quest-tool-back').innerHTML=icon('back');
$('quest-tool-back').onclick=backTool;
$('quest-tool-close').onclick=()=>closeTools();
toolsSheet.addEventListener('cancel',e=>{e.preventDefault();backTool()});
toolsSheet.addEventListener('click',e=>{
 if(e.target===toolsSheet&&e.clientY<toolsSheet.getBoundingClientRect().top){closeTools();return;}
 const b=e.target.closest('button');
 if(!b)return;
 if(b.hasAttribute('data-map'))closeTools(true);
 else if(b.hasAttribute('data-resume'))closeTools();
 else if(b.dataset.tool)openTool(b.dataset.tool,b.dataset.context);
 else if(b.dataset.route)openTool(b.dataset.route);
 else if(b.dataset.filter){filter=b.dataset.filter;showTool();}
 else if(b.dataset.action==='explain-scenario'){
   const {question,args}=readScenario(),topic=tool.scenario==='all'?'savings':tool.scenario;
   openTool('companion',topic);ask(question,args);
 }else if(b.dataset.action==='try-scenario'){
   commitEvent({event:'activity_completed',activity:'simulation',topic:tool.scenario,answer:readScenario().args[2]});
   if(S.activities.simulation){b.textContent='Scenario explored · +10 XP';b.disabled=true;}
 }else if(b.dataset.action==='continue-quest'){
   closeTools();gameCommand('next');
 }else return;
 e.stopPropagation();
});
function finInTown(){
 const subject=labels[tool.topic];
 const prompts=tool.topic==='savings'?['How much was left after expenses?','What if I set aside AED 500?','Explain my savings rate']:
 tool.topic==='recurring'?['How much went to recurring bills?','What if I cut recurring expenses by 10%?']:
 subject?['Compare '+subject.toLowerCase()+' with July','What if I spent 20% less on '+subject.toLowerCase()+'?',
 ...(tool.topic==='coffee'?['Which coffee shop did I visit most?']:['restaurants','delivery'].includes(tool.topic)?['Compare dining and delivery']:['How much did I spend on '+subject.toLowerCase()+'?'])]:
 ['Monthly summary','What was my biggest expense?','Compare months','Recurring bills'];
 const subtitle=subject|| (tool.topic==='savings'?'Savings House':'Money Quest');
 return title('Ask Fin',subtitle+' · August 2026')+
 `<div class="ask-chips">${prompts.map(q=>`<button data-ask="${esc(q)}">${esc(q)}</button>`).join('')}</div>
 <form id="quest-ask-form"><label for="quest-ask" class="input-label">Ask about your spending</label>
 <div class="quest-composer"><input id="quest-ask" class="input" required maxlength="280" placeholder="${esc(prompts[0])}"><button class="primary" aria-label="Ask Fin">Ask</button></div></form>
 <p class="tiny">Your question and relevant demo figures go to OpenAI. Leave out personal details.</p>
 <div id="quest-answers" aria-live="polite">${answerCards()}</div>
 ${toolLink('simulate',tool.topic,'Try a simulation')}
 ${S.completed?toolLink('complete','','Review discoveries'):'<button class="primary" data-action="continue-quest">'+questSuggestion()+'</button>'}`;
}
function scenario(){
 const saving=tool.scenario==='all';
 const limit=saving?Math.max(100,Math.floor(P.surplus/100)):100;
 return title('What if…','Explore a change without moving money.')+
 `<section class="surface sandbox">
 <label for="sim-topic">Scenario</label><select class="input" id="sim-topic">${Object.entries({...labels,all:'Monthly savings goal'}).map(([id,label])=>`<option value="${id}" ${id===tool.scenario?'selected':''}>${id==='all'?label:'Reduce '+label.toLowerCase()}</option>`).join('')}</select>
 <div class="row"><label for="sim-value">${saving?'Set aside each month':'Spend less by'}</label><output id="sim-amount" for="sim-value"></output></div>
 <input type="range" id="sim-value" min="1" max="${limit}" value="${saving?Math.min(tool.deposit,limit):tool.percent}">
 <div class="row tiny"><span>${saving?'AED 1':'1%'}</span><span>${saving?whole(limit*100):'100%'}</span></div>
 <div id="scenario-output" aria-live="polite"></div></section>
 ${S.activities.simulation?'<p class="tiny">Simulation mission complete · 10 XP earned</p>':'<button class="primary" data-action="try-scenario">Finish simulation mission · +10 XP</button>'}
 <button class="secondary" data-action="explain-scenario"><img src="finn.svg" alt="" width="32">Explain this with Fin</button>
 <button class="secondary" data-resume>Continue your quest</button>`;
}
function readScenario(){
 const saving=tool.scenario==='all',value=Number($('sim-value').value);
 if(saving)tool.deposit=value;else tool.percent=value;
 const args=[saving?'save':'cut',tool.scenario,value],{rows}=F.insight(P,...args);
 $('sim-amount').textContent=saving?whole(value*100):value+'%';
 $('sim-value').setAttribute('aria-valuetext',$('sim-amount').textContent);
 $('scenario-output').innerHTML=`<div class="sim-result"><small>${saving?'Deposits after 12 months':'Freed this month'}</small><strong>${money(saving?rows[3][1]:rows[3][1]-P.surplus)}</strong></div>${rows.slice(0,saving?3:4).map(([k,v])=>kv(k,money(v))).join('')}<p class="tiny">${saving?'Assumes equal monthly deposits without interest.':'All other expenses and income stay the same.'}</p>`;
 return {question:saving?`What if I set aside AED ${value} each month?`:`What if I spent ${value}% less on ${labels[tool.scenario].toLowerCase()}?`,args};
}
toolsBody.addEventListener('input',e=>{if(e.target.id==='sim-value')readScenario()});
toolsBody.addEventListener('change',e=>{
 if(e.target.id==='sim-topic'){tool.scenario=e.target.value;showTool();$('sim-topic').focus({preventScroll:true});}
});
function commitEvent(payload){
 const result=Q.applyEvent(S,payload,content.questions,P);
 if(!result.ok)return;
 save();sendContext();$('game-points').textContent=S.xp.toLocaleString()+' XP';
 if(payload.event==='quest_completed'){gameCommand('map');openTool('complete');}
}

async function ask(input,args){
 const question=window.screenFinQuestion(input);
 if(!question){toast('Ask a short spending question without personal details, account numbers or credentials.');return}
 if(turns[0]?.pending){toast('Let Fin finish the current answer first.');return}
 const caller=tool?.id==='companion'?tool:null;
 const prior=caller?caller.previous||(caller.topic?{topics:[caller.topic],mode:'review',value:0}:previous||null):previous||null;
 const item={question,pending:true};
 turns=[item,...turns].slice(0,3);
 if(caller){
   $('quest-ask').value='';caller.draft='';
   $('quest-answers').innerHTML=answerCards();
   $('quest-answers').scrollIntoView({block:'start'});
 }else{render();$('answers').scrollIntoView({block:'start'});}
 try{
   const response=await fetch('/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({question,previous:prior}),signal:AbortSignal.timeout(23000)});
   if(!response.ok)throw Error('unavailable');
   const {answer,source,status,rows,topic,memory}=await response.json();
   if(!['generated','local'].includes(source)||!Array.isArray(rows)||!memory)throw Error('invalid');
   Object.assign(item,{answer,source,status,rows,memory,topic});
 }catch{
   // Never pass a calculated chart off as a generated response.
   try{
     const [action,id,value]=args||offlineChart(question,prior?.topics[0]);
     const result=F.insight(P,action,id,value);
     item.rows=result.rows;item.answer=result.note;
     item.memory={topics:[id==='all'?'summary':id],mode:['save','cut'].includes(action)?action:'review',value};
   }catch{item.answer='I could not reach Fin for this question. Please retry.'}
 }
 item.pending=false;
 if(turns[0]!==item)return;
 previous=item.memory;
 preferred=item.topic||previous?.topics[0];
 if(caller)caller.previous=item.memory;
 if(activeSession)sendContext();
 if(tool?.id==='companion'){
   $('quest-answers').innerHTML=answerCards();
   const next=toolsBody.querySelector('[data-action="continue-quest"]');
   if(next)next.textContent=questSuggestion();
 }
 if(route==='companion'){
   $('answers').innerHTML=answerCards();
   $('next-discovery').textContent=questSuggestion();
 }
}
document.addEventListener('change',e=>{if(e.target.id==='topic'){const saving=e.target.value==='all';$('amount').max=saving?100000:100;$('amount').value=saving?500:20}});
const routes={home,stats,quest,companion,rewards,profile,privacy,settings,about,complete,transactions,statements};
function render(){
 const active=['stats','transactions'].includes(route)?'stats':route==='complete'?'quest':route;
 $('tools').innerHTML=controls();
 $('screen').innerHTML=`<div class="page ${route}">${routes[route]()}</div>`;
 $('bank-nav').innerHTML=[['home','Home','home'],['stats','Insights','graph'],['quest','Money Quest','playpad'],['companion','Companion','chat'],['rewards','Rewards','gift'],['profile','Profile','person']].map(([r,label,i])=>`<button data-route="${r}" aria-label="${label}" ${active===r?'aria-current="page"':''} >${icon(i)}<span>${label}</span>${r==='quest'||r==='companion'?`<span class="compact">${r==='quest'?'Quest':'Ask Fin'}</span>`:''}</button>`).join('')+'<div class="demo">Fictional data · Demo</div>';
}
  function navigate(id){if(!routes[id])return;if($('bank-dialog').open)$('bank-dialog').close();route=id;render();$('screen').scrollTop=0;$('screen').focus({preventScroll:true});if(location.hash!==`#${id}`)history.pushState({route:id},'',`#${id}`);}
  function dialog(h,body,symbol='compass'){ $('dialog-content').innerHTML=`<div class="icon-tile">${icon(symbol)}</div><h2 id="dialog-title">${h}</h2>${body}`;if(!$('bank-dialog').open)$('bank-dialog').showModal();$('bank-dialog').scrollTop=0;}
  function evidence(category){const c=P.categories[category];if(!c)return;dialog(`${c.name}: the evidence`,`<p>August 2026 · Fictional current-account transactions</p>${F.evidence(D,c.evidenceIds).map(transaction).join('')}<div class="evidence-total"><span>${c.count} transactions</span><strong>${money(c.amount)}</strong></div><p class="tiny" style="margin-top:13px">Calculated directly from these records. No generated evidence.</p>`,c.icon);}
  function why(){dialog('Why this Quest was selected',`<p>Coffee is your most frequent discretionary category in August. Delivery and dining add two more everyday patterns to explore.</p><div class="section-heading"><h2>Data used</h2></div>${kv('Period','1–31 August 2026')}${kv('Coffee purchases',P.categories.coffee.count)}${kv('Coffee total',money(P.categories.coffee.amount))}${kv('Coffee change vs July','+'+P.categories.coffee.change+'%')}<div class="section-heading"><h2>Not used</h2></div><p>Contacts, messages, location history or personal communications.</p><p class="notice">This is a discovery prompt, not a judgment about how much you should spend. Generated wording uses verified summary statistics. Cached lessons are reused; template lessons are the fallback.</p>`,'shield');}
  function rewardDetail(id){const r=Q.rewardCatalog.find(x=>x.id===id);if(!r)return;const used=S.redemptions.find(x=>x.id===id),available=Q.eligible(S,r);dialog(r.brand,`<p>${r.title}</p><div class="surface tinted" style="margin-top:18px">${kv('Eligibility',r.eligibility)}${kv('Expiry',r.expiry)}${kv('Quest XP cost','None')}</div><p>${r.terms}</p>${used?`<div class="notice"><strong>${esc(used.code)}</strong><br>Demo coupon only. This code cannot be used with a merchant.</div>`:`<button class="primary" data-redeem="${r.id}" ${available?'':'disabled'}>${available?'Claim demo coupon':'Complete the required discoveries'}</button>`}<p class="tiny" style="margin-top:16px">${r.group==='quest'?'Illustrative Money Quest reward for prototype purposes.':'Illustrative reward for prototype purposes.'} No official merchant partnership. No money or bank loyalty points are credited.</p>`,r.icon);}
  function downloadStatement(){const header='date,merchant,category,debit_AED,credit_AED\n';const cell=v=>'"'+String(v).replace(/"/g,'""')+'"';const csv=header+D.transactions.map(t=>[t.date,cell(t.merchant),t.category,t.direction==='debit'?(t.amount/100).toFixed(2):'',t.direction==='credit'?(t.amount/100).toFixed(2):''].join(',')).join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='Finora-concept-August-2026.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  let launching=false;
  async function launch(){if(launching)return;launching=true;const button=document.querySelector('[data-action="launch-game"]');if(button){button.disabled=true;button.textContent='Preparing your discoveries…';}
 try{content=await Q.load(P);if(!button?.isConnected)return;activeSession=crypto.randomUUID();gameLoaded=false;Q.applyEvent(S,{event:'quest_started'},content.questions);save();$('bank-app').hidden=true;$('game-shell').hidden=false;$('game-points').textContent=S.xp.toLocaleString()+' XP';$('quest-frame').src='town.html?embed=bank';}
 finally{launching=false;if(button){button.disabled=false;button.textContent='Play Money Quest';}}
}
  function sendContext(){if(!activeSession)return;$('quest-frame').contentWindow.postMessage({type:'finora:context',context:{...Q.context(D,P,content,S,activeSession),recommended:Q.recommend(content.questions,S,preferred)?.id,hint:S.read.length>0&&S.answers[S.read.at(-1)]!==content.questions.find(q=>q.id===S.read.at(-1))?.actual}},location.origin);}
  function exitGame(destination='quest'){closeTools();$('game-shell').hidden=true;$('bank-app').hidden=false;activeSession='';$('quest-frame').src='about:blank';navigate(destination);}
  window.addEventListener('message',event=>{
    if(event.origin!==location.origin||event.source!==$('quest-frame').contentWindow||!activeSession)return;
    const m=event.data;if(m?.type==='finora:ready'){gameLoaded=true;sendContext();return;}
    if(m?.sessionId!==activeSession)return;
    if(m.type==='finora:bank-navigation'){
      const topic=Object.hasOwn(labels,m.category)||m.category==='savings'?m.category:'';
      if(!tool)openTool(m.route,topic);
      return;
    }
    if(m.type!=='finora:event'||!m.payload||typeof m.payload!=='object')return;
    commitEvent(m.payload);
  });
  $('exit-game').addEventListener('click',()=>exitGame(S.completed?'complete':'quest'));
  $('game-points').addEventListener('click',()=>openTool('rewards'));
  $('quest-frame').addEventListener('load',()=>{if(activeSession&&!gameLoaded)sendContext();});
  document.addEventListener('input',e=>{
    if(e.target.id!=='day')return;
    selectedDay=Number(e.target.value);
    const el=e.target.closest('.balance-card'), next=document.createElement('div');
    next.innerHTML=balance();
    for(const selector of ['.balance-label','.balance-value','.curve span','.curve svg'])el.querySelector(selector).replaceWith(next.querySelector(selector));
    e.target.setAttribute('aria-valuetext',next.querySelector('input').getAttribute('aria-valuetext'))
  });
  document.addEventListener('click',event=>{
    const b=event.target.closest('button');if(!b)return;
    if(b.dataset.period){range=Number(b.dataset.period);selectedDay=31;render();return}
    if(b.dataset.bucket){bucket=Number(b.dataset.bucket)===bucket?-1:Number(b.dataset.bucket);render();return}
    if(b.dataset.action==='theme'){night=!night;document.documentElement.classList.toggle('dark',night);try{localStorage.setItem('finora.theme',night?'dark':'light')}catch{}render();return}
    if(b.dataset.action==='try-coffee'){navigate('companion');ask('What if you spent 20% less on coffee?',['cut','coffee',20]);return;}
    if(b.dataset.ask){ask(b.dataset.ask);return;}
    if(b.dataset.route){navigate(b.dataset.route);return;}
    if(b.dataset.filter){filter=b.dataset.filter;render();return;}
    if(b.dataset.tx){const t=D.transactions.find(t=>t.id===b.dataset.tx);if(t)dialog(esc(t.merchant),`${kv('Amount',money(t.amount))}${kv('Date',t.date)}${kv('Category',D.categories[t.category].name)}${kv('Account',esc(D.accounts.current.name)+' •••• '+esc(D.accounts.current.last4))}${kv('Status','Completed · Fictional')}${kv('Reference',t.id)}<p class="notice">Concept transaction. No real payment was made.</p>`,t.icon);return;}
    if(b.dataset.evidence){evidence(b.dataset.evidence);return;}

    if(b.dataset.reward){rewardDetail(b.dataset.reward);return;}
    if(b.dataset.redeem){const r=Q.redeem(S,b.dataset.redeem);if(r.ok){save();if(tool){tool.scroll=toolsBody.scrollTop;showTool();sendContext();}else render();rewardDetail(r.id);}return;}
    const a=b.dataset.action;
    if(a==='close-dialog')$('bank-dialog').close();
    if(a==='hide-balance'){hideBalance=!hideBalance;render();}
    if(a==='launch-game')launch();
    if(a==='why')why();
    if(a==='show-context')dialog('Approved context',`<p>This is the summary allowlist used by the backend. Amounts are in AED. Identity, account details and individual transactions are excluded.</p><pre class="mono">${esc(JSON.stringify(Q.contentInput(P),null,2))}</pre>`,'shield');
    if(a==='notifications')dialog('You’re up to date',`<p>Your August Money Quest is ready. Follow your spending through the town.</p><button class="primary" data-route="quest">Open Money Quest</button>`);

    if(a==='statement')downloadStatement();
    if(a==='reset')dialog('Reset demo progress?',`<p>This restores 1,240 XP and clears discoveries and demo vouchers on this device. The fictional ledger stays the same.</p>${primary('Reset demo','confirm-reset')}<button class="secondary" data-action="close-dialog">Keep my progress</button>`,'settings');
    if(a==='confirm-reset'){turns=[];previous=preferred=null;S=Q.fresh();save();$('bank-dialog').close();render();toast('Demo progress reset.');}
  });
  document.addEventListener('submit',event=>{event.preventDefault();if(event.target.id==='quest-ask-form')return ask($('quest-ask').value);
if(event.target.id==='ask-form')return ask($('ask').value);
if(event.target.id==='sim-form'){const id=$('topic').value,n=Number($('amount').value);return ask(id==='all'?'Set aside AED '+n:'Reduce '+labels[id]+' by '+n+'%',[id==='all'?'save':'cut',id,n])}
});
  window.addEventListener('popstate',()=>{if(activeSession)exitGame('quest');route=Object.hasOwn(routes,location.hash.slice(1))?location.hash.slice(1):'home';render();$('screen').scrollTop=0;});
  route=Object.hasOwn(routes,location.hash.slice(1))?location.hash.slice(1):'home';render();
})();
