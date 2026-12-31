(async function () {
  'use strict';
  const E=window.TownEngine,icon=window.TownArt.icon,$=id=>document.getElementById(id);
  const bridge=window.TownIntegration;
  if(bridge)await bridge.ready;
  const SAVE_KEY='little-town.finance.v2';
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let state,storageAvailable=true;
  try{state=E.restore(JSON.parse(localStorage.getItem(SAVE_KEY)));}catch{state=E.fresh();}
  if(bridge)state=bridge.createState(E);
  let currentPanel='',movement=0,toastTimer,audioContext,previousFocus,quizResult=null,importRows=null,importError='',editingId='',entryCategory='coffee';
  let position=E.nearest(state.position);
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const places=[
    {id:'market',name:'Market',x:105,y:95,roof:'#f6cf63',awning:'#54a47d',emblem:'#fff5cd',icon:'basket',category:'GROCERIES & HOUSEHOLD'},
    {id:'academy',name:'Academy',x:335,y:95,roof:'#b5a0e9',awning:'#8b78bc',emblem:'#fff9e9',icon:'book',category:'LEARN FROM YOUR SPENDING'},
    {id:'coffee',name:'Coffee Shop',x:75,y:272,roof:'#f4b38b',awning:'#649d79',emblem:'#fff9e9',icon:'cup',category:'COFFEE & CAFÉ VISITS'},
    {id:'hub',name:'Money Hub',x:220,y:270,roof:'#43b5a0',awning:'#268d7b',emblem:'#fff9e9',icon:'star',category:'WHERE YOUR MONEY GOES'},
    {id:'restaurant',name:'Restaurant',x:365,y:272,roof:'#ef9c90',awning:'#db8078',emblem:'#8e6545',icon:'utensils',category:'DINING & TAKEAWAY'},
    {id:'savings',name:'Plan House',x:108,y:451,roof:'#83c8e5',awning:'#64add0',emblem:'#fffaf1',icon:'pig',category:'SPEND WITH INTENTION'},
    {id:'rewards',name:'Rewards',x:333,y:451,roof:'#eba9c8',awning:'#d486aa',emblem:'#ffe28a',icon:'gift',category:'LEARNING HAS ITS REWARDS'}
  ];
  const cash=n=>E.money(n,state.currency);
  const periodLabel=()=>new Date(Number(state.period.slice(0,4)),Number(state.period.slice(5))-1,1).toLocaleDateString('en',{month:'long',year:'numeric'});
  function save(){if(bridge)return;try{localStorage.setItem(SAVE_KEY,JSON.stringify(state));storageAvailable=true;}catch{if(storageAvailable)notify('Browser storage is full or unavailable. New changes will not survive closing this tab.');storageAvailable=false;}}

  function artMap() {
    const tree = '<ellipse cx="0" cy="4" rx="18" ry="17" fill="#437c5516"/><path d="M-18 0c-6-9 0-18 7-17 3-10 17-10 20-2 12-2 17 8 13 15 6 10-3 20-12 18-7 8-19 4-20-2-9 2-15-6-8-12" fill="#5caa70"/><path d="M-12-5c-2-8 5-14 11-11 7-7 16-1 14 6 9 4 5 14-3 14-1 8-12 11-15 2-9 1-12-6-7-11" fill="#72ba7c"/>';
    const flower = '<path d="M0-4c-6-6-9 4-3 5-5 6 5 9 6 3 7 2 8-8 2-8 1-6-7-6-5 0" fill="#fff9e4"/><circle cx="1" cy="0" r="2" fill="#eeca67"/>';
    const trees = [[16,19,1.15],[49,56,1.1],[160,22,.9],[275,29,1],[422,37,1.3],[17,110,.7],[188,87,.8],[265,117,.65],[426,122,.8],[15,222,.7],[39,194,.72],[111,210,.7],[330,211,.7],[421,217,.85],[9,307,1],[183,212,.52],[259,212,.52],[183,300,.52],[259,300,.52],[20,408,.65],[158,403,.64],[284,409,.75],[428,407,.75],[40,467,.8],[179,474,.75],[265,483,.7],[415,493,1],[66,538,1.1],[163,548,1],[296,553,.7],[430,555,1.2]];
    const flowers = [[20,73],[149,84],[290,65],[390,73],[186,121],[264,141],[112,230],[49,298],[321,297],[409,269],[179,319],[263,318],[62,421],[155,475],[285,462],[386,443],[353,534],[98,545],[184,34],[38,13]];
    let sprigs = '';
    for(let i=0;i<85;i++) {
      const x=(i*113+43)%438,y=(i*89+12)%548;
      if(E.nearest({x,y}).distance<20) continue;
      sprigs+=`<path d="M${x} ${y}l-2-4m3 4 1-5m2 5 2-3" stroke="#82bb79" stroke-width="1.7" stroke-linecap="round" opacity=".6"/>`;
    }
    const roads = E.edges.map(([a,b])=>`M${E.nodes[a].join(' ')}L${E.nodes[b].join(' ')}`).join(' ');
    $('landscape').innerHTML = `<defs><pattern id="grass" width="34" height="34" patternUnits="userSpaceOnUse"><circle cx="7" cy="15" r="1" fill="#92be8130"/><circle cx="24" cy="29" r="1.1" fill="#d3e7b844"/></pattern><g id="tree">${tree}</g><g id="flower">${flower}</g></defs>
      <rect width="440" height="550" fill="#b8daa0"/><rect width="440" height="550" fill="url(#grass)"/>
      <path d="M411-10c-40 15-29 51-7 64 14 8 36 5 49 16V-10Z" fill="#aecbb0"/><path d="M418-10c-38 17-27 47-5 56 18 8 36 9 40 16V-10Z" fill="#7ecadb"/><path d="M426-10c-25 20-29 41-5 50" fill="none" stroke="#a4dce5" stroke-width="3"/>
      <path d="M-10 490c47-8 67 24 62 71h-62Z" fill="#a9c8ad"/><path d="M-10 498c40-7 56 24 55 63h-55Z" fill="#86cede"/>
      <ellipse cx="422" cy="27" rx="8" ry="5" fill="#8ebd71"/><ellipse cx="27" cy="530" rx="7" ry="5" fill="#8ebd71"/>
      ${sprigs}<path d="${roads}" fill="none" stroke="#b1cd8e" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/><path d="${roads}" fill="none" stroke="#f6e8c7" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M220 40v152M30 365h380M220 365v180" fill="none" stroke="#ecdbb7" stroke-width="3" stroke-dasharray="1 23" stroke-linecap="round"/>
      <rect x="165" y="200" width="110" height="126" rx="28" fill="#e5dfbd"/><rect x="171" y="206" width="98" height="114" rx="23" fill="#eee8ce"/><path d="M171 231h98m-98 62h98m-70-87v114m42-114v114" stroke="#e2dbb9" stroke-width="2"/>
      ${trees.map(([x,y,s])=>`<use href="#tree" transform="translate(${x} ${y}) scale(${s})"/>`).join('')}
      ${flowers.map(([x,y])=>`<g transform="translate(${x} ${y})"><use href="#flower"/><use href="#flower" transform="translate(6 7) scale(.65)"/><use href="#flower" transform="translate(-5 6) scale(.7)"/></g>`).join('')}
      <g transform="translate(27 277)"><circle r="12" fill="#dcc59c"/><circle r="10" fill="#fff4d1"/><path d="M0-10v20m-10-10h20m-17-7 14 14m-14 0L7-7" stroke="#e9d9b0" stroke-width="2"/><circle r="2" fill="#b8a482"/></g>
      <g transform="translate(20 305)"><circle r="8" fill="#a88856"/><circle r="6" fill="#cfae75"/><circle cx="1" cy="-1" r="2" fill="#fff4d1"/></g>
      <g transform="translate(41 91) rotate(-30)"><rect x="-14" y="-4" width="28" height="8" rx="2" fill="#a98352"/><path d="M-12-1h24m-20-3v-3m16 3v-3" stroke="#d1ab71" stroke-width="2"/></g>
      <g transform="translate(385 517) rotate(20)"><rect x="-14" y="-4" width="28" height="8" rx="2" fill="#a98352"/><path d="M-12-1h24m-20-3v-3m16 3v-3" stroke="#d1ab71" stroke-width="2"/></g>`;
    $('buildings').innerHTML = places.map(p=>`<button class="building ${p.id}" id="building-${p.id}" data-building="${p.id}" aria-label="Visit ${p.name}" style="left:${p.x/440*100}%;top:${p.y/550*100}%;--roof:${p.roof};--awning:${p.awning};--emblem:${p.emblem}"><span class="building-status" id="status-${p.id}"></span><span class="roof"><span class="roof-emblem"></span>${icon(p.icon)}${p.id!=='hub'?'<span class="awning"></span>':''}</span><span class="building-label">${p.name}</span></button>`).join('');
  }
  function setPosition(p) { position={x:p.x,y:p.y}; $('player').style.left=`${p.x/440*100}%`; $('player').style.top=`${p.y/550*100}%`; }
  function cancelWalk() { movement++; $('player').classList.remove('walking'); $('route-path').setAttribute('d',''); $('destination').hidden=true; state.position={...position}; }
  function walkTo(point, done) {
    cancelWalk(); const token=movement; const route=E.route(position,point);
    if(!route.length) return;
    const destination=route[route.length-1];
    $('destination').hidden=false; $('destination').style.left=`${destination.x/440*100}%`; $('destination').style.top=`${destination.y/550*100}%`;
    $('route-path').setAttribute('d',route.map((p,i)=>`${i?'L':'M'}${p.x} ${p.y}`).join(' '));
    const finish=()=>{setPosition(destination);cancelWalk();save();if(done)done();};
    if(reducedMotion) { finish(); return; }
    let segment=1,last=performance.now(); setPosition(route[0]); $('player').classList.add('walking');
    function step(now) {
      if(token!==movement) return;
      let budget=Math.min(50,now-last)/1000*205; last=now;
      while(budget>0 && segment<route.length) {
        const target=route[segment], distance=Math.hypot(target.x-position.x,target.y-position.y);
        if(distance<=budget) {setPosition(target);segment++;budget-=distance;}
        else {setPosition({x:position.x+(target.x-position.x)*budget/distance,y:position.y+(target.y-position.y)*budget/distance});budget=0;}
      }
      if(segment>=route.length) finish(); else requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function visit(id) {
    const p=places.find(p=>p.id===id); if(!p)return;
    closePanel(); document.querySelectorAll('.building').forEach(el=>el.classList.toggle('selected',el.dataset.building===id));
    $('map-caption').textContent=`On your way to ${p.name}…`;
    // Stop on the street beside each entrance so the character leaves labels readable.
    const arrivals={market:[105,170],academy:[335,170],coffee:[75,365],hub:[220,365],restaurant:[365,365],savings:[171,523],rewards:[270,523]};
    walkTo({x:arrivals[id][0],y:arrivals[id][1]},()=>{E.act(state,'visit',{id});save();update();openPanel(id);});
  }
  function update(){
    if(bridge){bridge.update({state,openPanel,closePanel,visit,notify,celebrate,renderPanel,cancelWalk});return;}
    const progress=E.progress(state),total=E.totals(state),tasks=E.quests(state),info=E.insight(state);
    $('coins').textContent=state.coins.toLocaleString();$('level').textContent=`Level ${progress.level}`;$('avatar-level').textContent=progress.level;
    $('xp-count').textContent=`${progress.xp} / 200 XP`;$('xp-fill').style.width=`${progress.xp/2}%`;$('xp-progress').setAttribute('aria-valuenow',progress.xp);$('streak').textContent=`${state.streak} ${state.streak===1?'day':'days'}`;
    $('spending-total').textContent=cash(total.net);$('spending-period').textContent=periodLabel();$('data-mode').textContent=state.mode==='demo'?'SAMPLE SPENDING':'YOUR RECORDED SPENDING';
    $('demo-banner').hidden=state.mode!=='demo';$('map-caption').textContent='Each place shows a part of your spending';
    for(const id of ['market','coffee','restaurant']){
      const t=E.totals(state,id),el=$(`building-${id}`),share=total.spent?t.spent/total.spent:0;
      $(`status-${id}`).textContent=t.records?cash(t.net):'No spending';el.style.setProperty('--spend-share',`${Math.round(share*100)}%`);el.setAttribute('aria-label',`Visit ${E.CATEGORIES[id].name}, ${cash(t.net)} recorded this month`);
    }
    $('status-hub').textContent=`${total.records} ${total.records===1?'record':'records'}`;$('status-academy').textContent=state.daily.quiz.length===3?'Done today':'+50 XP';
    $('status-savings').textContent=state.daily.planned?'Plan set':'Set a limit';$('status-rewards').textContent=`${state.coins} game coins`;$('quest-dot').hidden=state.daily.claimed;
    $('insight-title').textContent=info.title;$('insight-text').textContent=info.body;$('insight').dataset.go=info.category==='other'?'hub':info.category;
    document.querySelector('.game').classList.toggle('violet-trail',state.unlocks.includes('violet-trail'));
  }
  function heading(title,eyebrow,symbol,tint='#dff0df',accent='#268d73'){return `<div class="panel-heading"><div class="panel-emblem" style="--tint:${tint};--accent:${accent}">${icon(symbol)}</div><div><span class="eyebrow">${esc(eyebrow)}</span><h2 id="panel-title">${esc(title)}</h2></div></div>`;}
  function rewards(coins,xp){return `<div class="reward-line"><span class="reward-chip">${icon('coin')}+${coins} game coins</span><span class="reward-chip xp">${icon('star')}+${xp} XP</span></div>`;}
  function primary(text,action,disabled=false){return `<button class="primary" data-action="${action}" ${disabled?'disabled':''}>${text}</button>`;}
  function goButton(text,id){return `<button class="secondary" data-go="${id}">${esc(text)}${icon('arrow')}</button>`;}
  function modeNote(){return state.mode==='demo'?'<div class="demo-note">Fictional sample data · <button data-action="start-real">Use my own spending</button></div>':'<p class="source-note">Based on entries saved in this browser.</p>';}
  function empty(text='Add your spending to bring this place to life.'){return `<div class="empty-state">${icon('leaf')}<p>${esc(text)}</p></div>`;}
  function categoryOptions(selected){return Object.entries(E.CATEGORIES).map(([id,c])=>`<option value="${id}" ${id===selected?'selected':''}>${c.name}</option>`).join('');}
  function recordsHTML(category=null){const rows=E.rows(state,category);return rows.length?`<div class="record-list">${rows.slice(0,60).map(t=>`<button class="record-row" data-edit="${esc(t.id)}" aria-label="Edit ${esc(t.description)}, ${esc(cash(t.amount))}"><span class="record-icon ${t.category}">${icon(E.CATEGORIES[t.category].icon)}</span><span class="record-copy"><strong>${esc(t.description)}</strong><small>${esc(t.date)} · ${t.amount<0?'Refund':E.CATEGORIES[t.category].detail}</small></span><span class="record-amount ${t.amount<0?'refund':''}">${esc(cash(t.amount))}</span>${icon('arrow')}</button>`).join('')}</div>${rows.length>60?'<p class="fine-print">Showing the latest 60 records. Totals include all records for this month.</p>':''}`:empty();}
  function breakdownHTML(){return `<div class="spending-breakdown">${E.breakdown(state).map(c=>`<button class="spending-row" data-category="${c.id}"><span class="record-icon ${c.id}">${icon(c.icon)}</span><span class="spending-copy"><span><strong>${c.name}</strong><b>${esc(cash(c.net))}</b></span><span class="spending-bar"><i style="width:${Math.round(c.share*100)}%;background:${c.id==='market'?'#e4bd51':c.id==='coffee'?'#df9e75':c.id==='restaurant'?'#df9186':'#8da9bb'}"></i></span><small>${Math.round(c.share*100)}% of purchases · ${c.count} ${c.count===1?'visit':'visits'}</small></span></button>`).join('')}</div>`;}
  function questsHTML(){const quests=E.quests(state),done=quests.filter(q=>q.done).length;return `<div class="section-heading"><h3>Your daily missions</h3><span>${done} / 3 COMPLETE</span></div><div class="quest-list">${quests.map(q=>`<button class="quest-row ${q.done?'done':''}" data-go="${q.building}"><span class="quest-check">${q.done?icon('check'):''}</span><span class="quest-copy"><strong>${q.title}</strong><span>${esc(q.detail)}</span></span>${q.done?'':icon('arrow')}</button>`).join('')}</div>${rewards(50,40)}${primary(state.daily.claimed?'Mission reward collected':done===3?'Collect mission reward':'Finish 3 missions to unlock','quests',state.daily.claimed||done!==3)}`;}
  function badgesHTML(){return `<div class="badge-grid">${E.badges(state).map(b=>`<div class="badge-card ${b.earned?'earned':'locked'}">${icon(b.icon)}<strong>${b.title}</strong><span>${b.earned?'✓ Earned':b.detail}</span></div>`).join('')}</div>`;}
  function categoryPanel(id){
    const t=E.totals(state,id),all=E.totals(state),budget=state.budgets[`${state.period}:${id}`]||0,share=all.spent?Math.round(t.spent/all.spent*100):0;
    return `${modeNote()}<div class="spend-hero ${id}"><span>${periodLabel()} · net spending</span><strong>${esc(cash(t.net))}</strong><div>${t.count} ${t.count===1?'purchase':'purchases'} · ${share}% of recorded purchases</div>${t.refunded?`<small>${cash(t.spent)} purchases − ${cash(t.refunded)} refunds</small>`:''}</div><div class="category-insight">${icon('bulb')}<p>${t.count?`Your average purchase was <strong>${esc(cash(t.average))}</strong>. ${budget?`Your monthly limit is <strong>${esc(cash(budget))}</strong>.`:'Open Plan House to choose a monthly limit.'}`:'Add a real-world purchase here. This place tracks spending; it does not sell items.'}</p></div>${budget?`<div class="budget-status ${t.net>budget?'over':''}"><span>${t.net>budget?`${cash(t.net-budget)} over your chosen limit`:`${cash(budget-Math.max(0,t.net))} left in your chosen limit`}</span><div class="budget-track"><i style="width:${Math.max(0,Math.min(100,t.net/budget*100))}%"></i></div></div>`:''}<div class="button-row">${primary('Add spending','add')}<button class="secondary" data-panel="savings">Set a limit</button></div><div class="section-heading"><h3>Recent spending</h3><span>Tap a record to edit</span></div>${recordsHTML(id)}<div class="review-action">${rewards(5,10)}<button class="primary" data-review="${id}" ${!t.records||state.daily.reviewed.includes(id)?'disabled':''}>${state.daily.reviewed.includes(id)?'Reviewed today':'I’ve reviewed this spending'}</button></div>`;
  }
  function renderPanel(){
    if(bridge){$('panel-content').innerHTML=bridge.renderPanel(currentPanel);return;}
    const p=places.find(p=>p.id===currentPanel);let content=p?heading(p.name,p.category,p.icon,p.roof+'55',p.awning):'';
    if(E.CATEGORIES[currentPanel]){
      if(currentPanel==='other')content=heading('Other spending','THE REST OF YOUR MONEY MAP','compass');
      content+=categoryPanel(currentPanel);
    }else if(currentPanel==='hub'){
      const total=E.totals(state);content+=`${modeNote()}<div class="month-control"><label for="view-month">View month</label><input id="view-month" type="month" value="${state.period}" max="${E.monthKey()}" min="1900-01"></div><div class="spend-hero hub"><span>Total recorded net spending</span><strong>${esc(cash(total.net))}</strong><div>${total.records} records · ${periodLabel()}</div>${total.refunded?`<small>${cash(total.spent)} purchases − ${cash(total.refunded)} refunds</small>`:''}</div><p class="panel-intro">Your real-world purchases become places in your town. Explore a place to see its share of your spending.</p>${breakdownHTML()}<div class="button-row">${primary('Add spending','add')}<button class="secondary" data-action="open-import">Import CSV</button></div><div class="section-heading"><h3>All records</h3><span>${total.records} this month</span></div>${recordsHTML()}`;
    }else if(currentPanel==='quests'){
      content+=heading('Your missions','A LITTLE MORE AWARE, EVERY DAY','clipboard')+modeNote()+`<p class="panel-intro">Learn, reflect, and plan. Spending more never earns you rewards.</p>${questsHTML()}`;
    }else if(currentPanel==='academy'){
      const lesson=E.lesson(state);content+=modeNote();
      if(!lesson)content+=empty('Add a purchase to unlock questions about your own spending.')+primary('Add my first purchase','add');
      else if(quizResult)content+=`<div class="success-card"><div class="success-icon">${icon('check')}</div><h3>You know your money a little better.</h3><p>${esc(quizResult)}</p>${rewards(20,50)}</div>${primary(state.daily.quiz.length===3?'Back to your missions':'Next question',state.daily.quiz.length===3?'open-quests':'next-quiz')}`;
      else{
        content+=`<div class="lesson-card"><span class="eyebrow">FROM YOUR RECORDED SPENDING</span><h3>${lesson.title}</h3><p>${esc(lesson.body)}</p></div>`;
        const q=E.questions(state).find(q=>!state.daily.quiz.includes(q.id));
        if(!q)content+='<div class="success-card"><div class="success-icon">'+icon('book')+'</div><h3>Today’s questions are complete.</h3><p>Keep noticing your spending. New questions unlock tomorrow.</p></div>'+primary('See my missions','open-quests');
        else content+=`<div class="section-heading"><h3>Your numbers, your question</h3><span>${state.daily.quiz.length+1} / 3</span></div><h3>${esc(q.question)}</h3><div class="quiz-options">${q.answers.map((a,i)=>`<button class="quiz-option" data-answer="${i}" data-question="${q.id}"><span>${String.fromCharCode(65+i)}</span>${esc(a)}</button>`).join('')}</div><div id="quiz-feedback" role="status"></div>${rewards(20,50)}`;
      }
      content+='<p class="fine-print">Questions use your recorded totals and built-in lesson templates. AI coaching is not connected yet.</p>';
    }else if(currentPanel==='savings'){
      const f=E.focus(state),selected=entryCategory||f?.id||'coffee';
      content+=`${modeNote()}<p class="panel-intro">Choose how much you want to spend in a category this month. A limit is a plan — it does not move money or change your game coins.</p><div class="month-control"><span>Planning for</span><strong>${periodLabel()}</strong></div><form id="budget-form"><label class="form-label" for="budget-category">Spending category</label><select class="amount-input" id="budget-category">${categoryOptions(selected)}</select><label class="form-label" for="budget-amount">Monthly limit (${state.currency})</label><input class="amount-input" id="budget-amount" inputmode="decimal" type="text" placeholder="e.g. 100.00" value="${state.budgets[`${state.period}:${selected}`]?state.budgets[`${state.period}:${selected}`]/100:''}" required><div id="form-feedback" role="status"></div><button class="primary" type="submit">Save my monthly limit</button></form>${rewards(10,15)}<p class="fine-print">A planning reward is available once a day. No real money moves.</p><div class="section-heading"><h3>Your plans</h3></div>${E.breakdown(state).filter(c=>c.budget).map(c=>`<div class="plan-row"><strong>${c.name}</strong><span>${esc(cash(c.net))} / ${esc(cash(c.budget))}</span></div>`).join('')||empty('Your chosen limits will appear here.')}`;
    }else if(currentPanel==='rewards'){
      content+=`<div class="balance-card"><p>GAME COINS · NOT REAL MONEY</p><div class="balance-number">${icon('coin')}${state.coins}</div></div><p class="panel-intro">Earn game coins and XP by learning about your spending. Coins cannot be withdrawn or spent at real shops.</p><div class="cosmetic-card"><span class="trail-preview"></span><div><strong>Violet explorer trail</strong><p>A little color for your next discovery.</p></div></div>${primary(state.unlocks.includes('violet-trail')?'Violet trail unlocked':'Unlock trail · 50 game coins','unlock',state.unlocks.includes('violet-trail')||state.coins<50)}<div class="section-heading"><h3>Your awareness badges</h3><span>${E.badges(state).filter(b=>b.earned).length} / 4</span></div>${badgesHTML()}<div class="partner-note"><strong>Partner discounts</strong><span>Not available yet. Real offers will appear here when partners are connected.</span></div>`;
    }else if(currentPanel==='profile'){
      const progress=E.progress(state);content+=heading('Your money journey','SMALL STEPS, REAL AWARENESS','person')+modeNote()+`<div class="profile-stats"><div><strong>${progress.level}</strong><span>LEVEL</span></div><div><strong>${state.streak}</strong><span>DAY STREAK</span></div><div><strong>${state.lifetime.quizzes}</strong><span>LESSONS LEARNED</span></div></div>${badgesHTML()}<div class="settings-row"><span>Reward sounds</span><button class="toggle ${state.muted?'':'on'}" data-action="sound" aria-pressed="${!state.muted}">${state.muted?'Off':'On'}</button></div><p class="panel-intro">Currency: <strong>${state.currency}</strong>. Spending records and progress stay in this browser. No bank is connected.</p><button class="secondary" data-action="export">Export my spending CSV</button><p class="fine-print ${storageAvailable?'':'storage-warning'}">${storageAvailable?'Saved on this device. Clearing browser storage removes these records. Export a copy to keep a backup.':'Storage is unavailable. Export your records before closing this tab.'}</p><p class="fine-print">AI-generated coaching and partner discounts are not active in this version.</p>`;
    }else if(currentPanel==='setup'){
      content+=heading('Make this your town','START WITH YOUR REAL SPENDING','leaf')+'<p class="panel-intro">Choose your currency, then record a purchase or import a CSV. The sample records and sample rewards will be replaced with an empty personal town.</p><form id="setup-form"><label class="form-label" for="setup-currency">Your currency</label><select id="setup-currency" class="amount-input" required><option value="">Choose a currency</option>'+E.CURRENCIES.map(c=>`<option value="${c}">${c}</option>`).join('')+'</select><button class="primary" type="submit">Start my money town</button></form><p class="fine-print">Only one currency per town. No conversion or bank connection. Records stay in your browser.</p>';
    }else if(currentPanel==='entry'){
      const t=state.transactions.find(t=>t.id===editingId);content+=heading(t?'Edit spending':'Record spending','A REAL PURCHASE, A CLEARER PICTURE','clipboard')+`<p class="panel-intro">Record money you already spent. This does not make a purchase or earn rewards.</p><form id="entry-form"><div class="form-columns"><div><label class="form-label" for="entry-amount">Amount (${state.currency})</label><input id="entry-amount" class="amount-input" type="text" inputmode="decimal" placeholder="0.00" value="${t?Math.abs(t.amount)/100:''}" required></div><div><label class="form-label" for="entry-kind">Record type</label><select class="amount-input" id="entry-kind"><option value="expense" ${t?.amount>0?'selected':''}>Purchase</option><option value="refund" ${t?.amount<0?'selected':''}>Refund</option></select></div></div><label class="form-label" for="entry-category">Place / category</label><select id="entry-category" class="amount-input">${categoryOptions(t?.category||entryCategory)}</select><label class="form-label" for="entry-description">Description</label><input id="entry-description" class="amount-input" maxlength="100" placeholder="e.g. Lunch at the café" value="${esc(t?.description||'')}" required><label class="form-label" for="entry-date">Date</label><input id="entry-date" class="amount-input" type="date" max="${E.dayKey()}" value="${t?.date||E.dayKey()}" required><div id="form-feedback" role="status"></div><button class="primary" type="submit">${t?'Save changes':'Save spending'}</button></form><p class="fine-print">This updates your spending map. Game coins are unaffected.</p>`;
    }else if(currentPanel==='import'){
      content+=heading('Import spending','YOUR RECORDS, YOUR MONEY MAP','clipboard')+`<p class="panel-intro">Choose a CSV with <strong>date, amount, category, description</strong>. Dates use YYYY-MM-DD. Amounts use decimal points; positive is a purchase, negative is a refund. Categories: market, restaurant, coffee, other.</p><p class="source-note">Currency: ${state.currency}. An optional currency column must match. An optional external_id column improves duplicate matching.</p><button class="secondary" data-action="csv-template">Download CSV template</button><label class="file-picker" for="csv-file">Choose CSV file<input id="csv-file" type="file" accept=".csv,text/csv"></label>${importError?`<p class="quiz-feedback" role="alert">${esc(importError)}</p>`:''}`;
      if(importRows){const preview=E.importPreview(state,importRows);content+=`<div class="import-summary"><strong>${preview.additions.length} new records</strong><span>${preview.duplicates} matching records will be skipped.</span><span>No game coins or XP are awarded for spending.</span></div><div class="record-list">${preview.additions.slice(0,5).map(t=>`<div class="record-row"><span class="record-copy"><strong>${esc(t.description)}</strong><small>${t.date} · ${E.CATEGORIES[t.category].name}</small></span><strong>${esc(cash(t.amount))}</strong></div>`).join('')}</div>${primary(`Import ${preview.additions.length} records`,'confirm-import',!preview.additions.length)}`;}
      content+='<p class="fine-print">Files are processed on your device. Without external_id, matching date, amount, category, and description are treated as duplicates. CSV is limited to 1 MB and 5,000 records.</p>';
    }
    $('panel-content').innerHTML=content;
  }
  function openPanel(id){cancelWalk();if(bridge?.openFeature(id))return;currentPanel=id;if(E.CATEGORIES[id])entryCategory=id;quizResult=null;previousFocus=document.activeElement;renderPanel();const nav=id==='hub'?'explore':id;document.querySelectorAll('.nav-button').forEach(el=>{el.classList.toggle('active',el.dataset.nav===nav);if(el.dataset.nav===nav)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});if(!$('panel').open)$('panel').showModal();$('panel').scrollTop=0;}
  function closePanel(){bridge?.closed();if($('panel').open)$('panel').close();currentPanel='';quizResult=null;document.querySelectorAll('.nav-button').forEach(el=>{el.classList.toggle('active',el.dataset.nav==='explore');if(el.dataset.nav==='explore')el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});if(previousFocus&&document.contains(previousFocus))previousFocus.focus({preventScroll:true});}
  function notify(message){if(!message)return;const toast=$('toast');clearTimeout(toastTimer);($('panel').open?$('panel'):document.querySelector('.game')).append(toast);toast.textContent=message;toast.classList.add('visible');toastTimer=setTimeout(()=>toast.classList.remove('visible'),3600);}
  function chime(){if(state.muted)return;try{audioContext??=new(window.AudioContext||window.webkitAudioContext)();audioContext.resume().catch(()=>{});[523.25,659.25,783.99].forEach((frequency,i)=>{const o=audioContext.createOscillator(),g=audioContext.createGain(),t=audioContext.currentTime+i*.075;o.frequency.value=frequency;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+.24);o.connect(g);g.connect(audioContext.destination);o.start(t);o.stop(t+.25);});}catch{}}
  function celebrate(){chime();if(reducedMotion)return;const holder=$('particles');($('panel').open?$('panel'):document.querySelector('.game')).append(holder);holder.innerHTML=Array.from({length:20},(_,i)=>`<i class="confetti" style="--dx:${Math.cos(i*2.4)*(70+i*6)}px;--dy:${-80+Math.sin(i*1.7)*170}px;--spin:${i*49}deg;background:${['#6bc9a3','#f5ca59','#c4a6e9','#eea0a0'][i%4]}"></i>`).join('');setTimeout(()=>holder.replaceChildren(),1100);}
  function resultAction(action,payload={}){const result=E.act(state,action,payload);if(result.ok){save();update();renderPanel();if(result.coins||result.xp)celebrate();}notify((result.levelUp?`Level ${E.progress(state).level} unlocked! `:'')+result.message);return result;}
  function addEntry(){if(E.CATEGORIES[currentPanel])entryCategory=currentPanel;editingId='';openPanel(state.mode==='demo'?'setup':'entry');}
  function download(name,text){const blob=new Blob([text],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function csvCell(value){let v=String(value);if(/^[=+\-@\t\r]/.test(v)&&!/^\-?\d+(\.\d+)?$/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';}
  function doAction(action){
    if(action==='add'){addEntry();return;}if(action==='start-real'){openPanel('setup');return;}
    if(action==='open-import'){importRows=null;importError='';openPanel(state.mode==='demo'?'setup':'import');return;}
    if(action==='next-quiz'){quizResult=null;renderPanel();return;}if(action==='open-quests'){openPanel('quests');return;}
    if(action==='sound'){state.muted=!state.muted;save();renderPanel();if(!state.muted)chime();return;}
    if(action==='confirm-import'){const result=resultAction('import',{rows:importRows});if(result.ok){importRows=null;openPanel('hub');notify(result.message);}return;}
    if(action==='csv-template'){download('spending-template.csv',`date,amount,category,description,currency,external_id\n${E.dayKey()},4.50,coffee,Example coffee,${state.currency},example-1\n${E.dayKey()},25.00,market,Example groceries,${state.currency},example-2\n`);return;}
    if(action==='export'){download('my-spending.csv','date,amount,category,description,currency,external_id\n'+state.transactions.map(t=>[t.date,(t.amount/100).toFixed(2),t.category,t.description,state.currency,t.externalId||t.id].map(csvCell).join(',')).join('\n'));return;}
    resultAction(action);
  }
  document.addEventListener('click',event=>{
    const target=event.target.closest('button');if(!target)return;
    if(target.dataset.building){visit(target.dataset.building);return;}if(target.dataset.go){visit(target.dataset.go);return;}
    if(target.dataset.panel){openPanel(target.dataset.panel);return;}if(target.dataset.category){openPanel(target.dataset.category);return;}
    if(target.dataset.nav){if(target.dataset.nav==='explore'){closePanel();cancelWalk();}else openPanel(target.dataset.nav);return;}
    if(target.dataset.edit){editingId=target.dataset.edit;openPanel('entry');return;}
    if(target.dataset.review){resultAction('review',{category:target.dataset.review});return;}
    if(target.dataset.action){doAction(target.dataset.action);return;}
    if(target.dataset.answer!==undefined){const result=E.act(state,'answer',{id:target.dataset.question,answer:Number(target.dataset.answer)});if(result.ok){quizResult=result.message;save();update();renderPanel();celebrate();if(result.levelUp)notify(`Level ${E.progress(state).level} unlocked!`);}else if(result.incorrect){target.disabled=true;target.classList.add('incorrect');$('quiz-feedback').className='quiz-feedback';$('quiz-feedback').textContent=result.message;}else notify(result.message);}
  });
  document.addEventListener('submit',event=>{
    event.preventDefault();const form=event.target;
    if(form.id==='setup-form'){const currency=$('setup-currency').value;if(!E.CURRENCIES.includes(currency))return;state=E.fresh(Date.now(),false,currency);setPosition(state.position);save();update();openPanel('hub');return;}
    let result;
    if(form.id==='entry-form'){
      const amount=E.parseAmount($('entry-amount').value);
      if(amount===null||amount<=0){$('form-feedback').className='quiz-feedback';$('form-feedback').textContent='Enter a positive amount with at most two decimal places.';return;}
      const date=$('entry-date').value,old=state.transactions.find(t=>t.id===editingId);
      result=E.act(state,'transaction',{id:editingId,date,category:$('entry-category').value,amount:$('entry-kind').value==='refund'?-amount:amount,description:$('entry-description').value,externalId:old?.externalId||''});
      if(result.ok){state.period=date.slice(0,7);save();update();openPanel($('entry-category').value);notify(result.message);return;}
    }else if(form.id==='budget-form'){
      result=E.act(state,'budget',{category:$('budget-category').value,amount:E.parseAmount($('budget-amount').value)});
      if(result.ok){save();update();renderPanel();if(result.xp)celebrate();notify(result.message);return;}
    }
    if(result&&!result.ok){$('form-feedback').className='quiz-feedback';$('form-feedback').textContent=result.message;}
  });
  document.addEventListener('change',async event=>{
    if(event.target.id==='view-month'){const month=event.target.value;if(/^\d{4}-(0[1-9]|1[0-2])$/.test(month)&&month<=E.monthKey()){state.period=month;save();update();renderPanel();}return;}
    if(event.target.id==='budget-category'){entryCategory=event.target.value;$('budget-amount').value=state.budgets[`${state.period}:${entryCategory}`]?state.budgets[`${state.period}:${entryCategory}`]/100:'';return;}
    if(event.target.id==='csv-file'){
      const file=event.target.files?.[0];if(!file)return;importRows=null;importError='';
      try{if(file.size>1000000)throw new Error('Use a CSV smaller than 1 MB.');importRows=E.parseCSV(await file.text(),state.currency);}catch(error){importError=error.message;}
      if(currentPanel==='import')renderPanel();
    }
  });
  $('world').addEventListener('click',event=>{if(event.target.closest('button'))return;const rect=$('world').getBoundingClientRect();document.querySelectorAll('.building').forEach(el=>el.classList.remove('selected'));walkTo({x:(event.clientX-rect.left)/rect.width*440,y:(event.clientY-rect.top)/rect.height*550});});
  $('close-panel').addEventListener('click',closePanel);$('panel').addEventListener('cancel',event=>{event.preventDefault();closePanel();});
  $('panel').addEventListener('click',event=>{if(event.target===$('panel')){const r=$('panel').getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closePanel();}});
  function refreshDay(){if(bridge)return;const day=state.daily.day;E.rollDay(state);if(day!==state.daily.day){save();update();if(currentPanel){quizResult=null;renderPanel();}}}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDay();else{state.position={...position};save();}});window.addEventListener('pagehide',()=>{state.position={...position};save();});
  artMap();setPosition(position);update();save();setInterval(refreshDay,30000);
})();
