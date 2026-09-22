(function () {
  'use strict';
  const E = window.TownEngine, icon = window.TownArt.icon;
  const $ = id => document.getElementById(id);
  const SAVE_KEY = 'little-town.save.v1';
  let state, storageAvailable = true;
  try { state = E.restore(JSON.parse(localStorage.getItem(SAVE_KEY))); }
  catch { state = E.fresh(); }
  let currentPanel = '', movement = 0, toastTimer, audioContext, previousFocus;
  let position = E.nearest(state.position);
  let quizResult = null;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const places = [
    { id:'market', name:'Market', x:105, y:95, roof:'#f6cf63', awning:'#54a47d', emblem:'#fff5cd', icon:'basket', category:'FRESH FINDS' },
    { id:'academy', name:'Academy', x:335, y:95, roof:'#b5a0e9', awning:'#8b78bc', emblem:'#fff9e9', icon:'book', category:'A LITTLE KNOWLEDGE' },
    { id:'coffee', name:'Coffee Shop', x:75, y:272, roof:'#f4b38b', awning:'#649d79', emblem:'#fff9e9', icon:'cup', category:'TAKE A LITTLE BREAK' },
    { id:'hub', name:'Town Hub', x:220, y:270, roof:'#43b5a0', awning:'#268d7b', emblem:'#fff9e9', icon:'star', category:'THE HEART OF YOUR TOWN' },
    { id:'restaurant', name:'Restaurant', x:365, y:272, roof:'#ef9c90', awning:'#db8078', emblem:'#8e6545', icon:'utensils', category:'FRESH FROM THE MARKET' },
    { id:'savings', name:'Savings House', x:108, y:451, roof:'#83c8e5', awning:'#64add0', emblem:'#fffaf1', icon:'pig', category:'SMALL STEPS, BIG GOALS' },
    { id:'rewards', name:'Rewards Shop', x:333, y:451, roof:'#eba9c8', awning:'#d486aa', emblem:'#ffe28a', icon:'gift', category:'A LITTLE SOMETHING FOR YOU' }
  ];
  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); storageAvailable = true; }
    catch { if(storageAvailable) notify('Progress cannot be saved in this browser. Keep this tab open to continue.'); storageAvailable = false; }
  }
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
  function update() {
    const progress=E.progress(state), tasks=E.quests(state), completed=tasks.filter(q=>q.done).length;
    $('coins').textContent=state.coins.toLocaleString(); $('level').textContent=`Level ${progress.level}`; $('avatar-level').textContent=progress.level;
    $('xp-count').textContent=`${progress.xp} / ${progress.target} XP`; $('xp-fill').style.width=`${progress.xp/progress.target*100}%`; $('xp-progress').setAttribute('aria-valuenow',progress.xp);
    $('streak').textContent=`${state.streak} ${state.streak===1?'day':'days'}`;
    $('status-market').textContent=state.baskets?'Stocked up':'Fresh finds';
    $('status-academy').textContent=state.daily.quiz.length===E.QUIZZES.length?'All done':'+50 XP';
    $('status-hub').textContent=state.daily.questClaimed?'✓ Complete':`${completed}/3 quests`;
    $('status-coffee').textContent=state.brewAt===null?'':state.brewAt<=Date.now()?'Ready!':`${Math.max(1,Math.ceil((state.brewAt-Date.now())/1000))}s`;
    $('status-restaurant').textContent=state.baskets?'Order ready':'Open';
    $('status-savings').textContent=state.savings?`${state.savings.toLocaleString()} saved`:'';
    $('status-rewards').textContent=state.daily.gift?'Tomorrow':'Free gift';
    $('quest-dot').hidden=state.daily.questClaimed;
    $('map-caption').textContent='Small steps. A happier little town.';
    let target='academy',title='A little progress, every day',text='Visit the Academy. Learn & earn 50 XP.';
    if(!state.daily.gift) {target='rewards';text='Your daily gift is ready. Go say hello.';}
    else if(state.baskets) {target='restaurant';title='Fresh ingredients, happy neighbors';text='Your basket is ready for the Restaurant.';}
    else if(completed===3&&!state.daily.questClaimed) {target='hub';title='Look at you, getting things done';text='Collect your daily quest reward at the Hub.';}
    else if(state.daily.quiz.length===3) {target='coffee';title='You’ve earned a little break';text='Stop by the Coffee Shop for a fresh cup.';}
    $('insight').dataset.go=target;$('insight-title').textContent=title;$('insight-text').textContent=text;
  }
  function heading(title,eyebrow,symbol,tint='#dff0df',accent='#268d73') {return `<div class="panel-heading"><div class="panel-emblem" style="--tint:${tint};--accent:${accent}">${icon(symbol)}</div><div><span class="eyebrow">${eyebrow}</span><h2 id="panel-title">${title}</h2></div></div>`;}
  function rewards(coins,xp) {return `<div class="reward-line"><span class="reward-chip">${icon('coin')}+${coins} coins</span><span class="reward-chip xp">${icon('star')}+${xp} XP</span></div>`;}
  function primary(text,action,disabled=false) {return `<button class="primary" data-action="${action}" ${disabled?'disabled':''}>${text}</button>`;}
  function goButton(text,id) {return `<button class="secondary" data-go="${id}">${text}${icon('arrow')}</button>`;}
  function questsHTML() {
    const quests=E.quests(state),done=quests.filter(q=>q.done).length;
    return `<div class="section-heading"><h3>Your daily quests</h3>${done} / 3 COMPLETE</div><div class="quest-list">${quests.map(q=>`<button class="quest-row ${q.done?'done':''}" data-go="${q.building}" aria-label="${q.title}${q.done?', completed':''}"><span class="quest-check">${q.done?icon('check'):''}</span><span class="quest-copy"><strong>${q.title}</strong><span>${q.detail}</span></span>${!q.done?icon('arrow'):''}</button>`).join('')}</div>${rewards(180,80)}${primary(state.daily.questClaimed?'Reward collected · See you tomorrow':done===3?'Collect quest reward':'Complete all 3 to unlock','quests',state.daily.questClaimed||done!==3)}`;
  }
  function renderPanel() {
    const p=places.find(p=>p.id===currentPanel); let content='';
    if(p)content+=heading(p.name,p.category,p.icon,p.roof+'55',p.id==='rewards'?'#e6ad45':p.awning);
    if(currentPanel==='hub'||currentPanel==='quests') {
      if(currentPanel==='quests')content+=heading('Your quests','MAKE TODAY A GOOD DAY','clipboard');
      content+='<p class="panel-intro">Three little adventures. One lovely reward. Your quests refresh each day.</p>'+questsHTML();
    } else if(currentPanel==='market') {
      content+='<p class="panel-intro">Fresh picks for the neighborhood. Grab a produce basket and deliver it to the Restaurant.</p>';
      content+=`<div class="inventory">${icon('basket')}<div><strong>Market produce basket</strong><span>A little bit of everything, grown locally.</span></div></div><div class="balance-card"><p>IN YOUR BAG</p><div class="balance-number">${state.baskets}<span style="font-size:13px;letter-spacing:0">${state.baskets===1?'basket':'baskets'}</span></div></div>`;
      content+=primary(`${icon('coin')} Buy a basket · 30 coins`,'buy',state.coins<30);
      if(state.baskets)content+=goButton('Deliver to the Restaurant','restaurant');
      if(state.coins<30)content+='<p class="fine-print">Earn more coins at the Academy or Coffee Shop.</p>';
    } else if(currentPanel==='restaurant') {
      content+='<p class="panel-intro">The lunch crowd is arriving. Bring one produce basket from the Market to help our kitchen.</p>';
      content+=`<div class="inventory">${icon('utensils')}<div><strong>The neighborhood lunch</strong><span>Needs 1 produce basket · You have ${state.baskets}</span></div></div>${rewards(60,20)}`;
      content+=primary('Deliver a basket','deliver',state.baskets<1);
      if(!state.baskets)content+=goButton('Pick up a basket · 30 coins','market');
    } else if(currentPanel==='coffee') {
      content+='<p class="panel-intro">A little pause goes a long way. Put on a fresh pot, explore the town, and return for your reward.</p><div class="brew-scene">'+icon('cup')+'<strong id="brew-title"></strong><span id="brew-description"></span><div class="brew-track" id="brew-track"><span id="brew-fill"></span></div></div>';
      content+=rewards(20,10)+'<button id="brew-button" class="primary"></button>';
    } else if(currentPanel==='academy') {
      if(quizResult) {
        content+=`<div class="success-card"><div class="success-icon">${icon('check')}</div><h3>That’s a little more you know.</h3><p>${quizResult}</p>${rewards(40,50)}</div>${primary(state.daily.quiz.length===3?'All done for today':'Next question',state.daily.quiz.length===3?'close':'next-quiz')}`;
      } else {
        const index=E.QUIZZES.findIndex((q,i)=>!state.daily.quiz.includes(i));
        if(index===-1)content+='<div class="success-card"><div class="success-icon">'+icon('book')+'</div><h3>Class dismissed!</h3><p>You’ve answered all three questions today. Come back tomorrow for more practice and rewards.</p></div>'+goButton('Explore your daily quests','hub');
        else {const q=E.QUIZZES[index];content+=`<p class="panel-intro">A quick question for a brighter day. No pressure — you can always try again.</p><div class="section-heading"><h3>Question ${state.daily.quiz.length+1} of 3</h3><span>+50 XP</span></div><h3>${q.question}</h3><div class="quiz-options">${q.answers.map((answer,i)=>`<button class="quiz-option" data-answer="${i}" data-question="${index}"><span>${String.fromCharCode(65+i)}</span>${answer}</button>`).join('')}</div><div id="quiz-feedback" role="status"></div>${rewards(40,50)}`;}
      }
    } else if(currentPanel==='savings') {
      content+='<p class="panel-intro">Set a few coins aside for something good. Move them back to your wallet whenever you like.</p>';
      content+=`<div class="split-balance"><div class="balance-card"><p>YOUR WALLET</p><div class="balance-number">${icon('coin')}${state.coins.toLocaleString()}</div></div><div class="balance-card"><p>YOUR SAVINGS</p><div class="balance-number">${icon('pig')}${state.savings.toLocaleString()}</div></div></div><label class="form-label" for="transfer-amount">How many coins?</label><input class="amount-input" id="transfer-amount" type="number" inputmode="numeric" min="1" step="1" value="50"><div class="button-row">${primary('Save coins','deposit')}<button class="secondary" data-action="withdraw">Withdraw</button></div><p class="fine-print">Reach 100 saved coins to earn the Little nest egg badge.</p>`;
    } else if(currentPanel==='rewards') {
      content+=state.daily.gift?'<div class="success-card"><div class="success-icon">'+icon('check')+'</div><h3>Your gift is all yours.</h3><p>Another little surprise is waiting tomorrow. Keep your streak going!</p></div>':'<p class="panel-intro">Thanks for stopping by. A fresh handful of coins and a little extra XP, just for showing up.</p><div class="brew-scene" style="background:#fae9ee">'+icon('gift')+'<strong>Your daily gift</strong><span>One small reason to visit every day.</span></div>'+rewards(100,25);
      content+=primary(state.daily.gift?'Collected · Back tomorrow':'Unwrap your daily gift','gift',state.daily.gift);
      content+=`<div class="section-heading"><h3>A few things to be proud of</h3><span>${E.badges(state).filter(b=>b.earned).length} / 4</span></div>`+badgesHTML();
    } else if(currentPanel==='profile') {
      const progress=E.progress(state);
      content+=heading('Hello, explorer','THIS IS YOUR LITTLE CORNER','person');
      content+=`<div class="profile-stats"><div><strong>${progress.level}</strong><span>YOUR LEVEL</span></div><div><strong>${state.streak}</strong><span>DAY STREAK</span></div><div><strong>${state.visits.length}/7</strong><span>PLACES VISITED</span></div></div><h3>Small steps, collected</h3>${badgesHTML()}<div class="settings-row"><span>Reward sounds</span><button class="toggle ${state.muted?'':'on'}" data-action="sound" aria-pressed="${!state.muted}">${state.muted?'Off':'On'}</button></div><div class="map-help">${icon('compass')}<span>Tap a building to visit. Tap a path to explore. Your character follows the roads.</span></div><p class="fine-print ${storageAvailable?'':'storage-warning'}">${storageAvailable?'Progress is saved automatically in this browser.':'Browser storage is unavailable. Progress lasts only in this tab.'}</p>`;
    }
    $('panel-content').innerHTML=content;
    if(currentPanel==='coffee')updateBrew();
  }
  function badgesHTML() {return `<div class="badge-grid">${E.badges(state).map(b=>`<div class="badge-card ${b.earned?'earned':'locked'}">${icon(b.icon)}<strong>${b.title}</strong><span>${b.earned?'✓ Earned':b.detail}</span></div>`).join('')}</div>`;}
  function openPanel(id) {
    cancelWalk(); currentPanel=id; quizResult=null; previousFocus=document.activeElement;renderPanel();
    const nav=id==='hub'?'quests':id;
    document.querySelectorAll('.nav-button').forEach(el=>{el.classList.toggle('active',el.dataset.nav===nav);if(el.dataset.nav===nav)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});
    if(!$('panel').open)$('panel').showModal();$('panel').scrollTop=0;
  }
  function closePanel() {
    if($('panel').open)$('panel').close();currentPanel='';quizResult=null;
    document.querySelectorAll('.nav-button').forEach(el=>{el.classList.toggle('active',el.dataset.nav==='explore');if(el.dataset.nav==='explore')el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});
    if(previousFocus&&document.contains(previousFocus))previousFocus.focus({preventScroll:true});
  }
  function updateBrew() {
    if(!$('brew-title'))return;
    const remaining=state.brewAt===null?0:Math.max(0,Math.ceil((state.brewAt-Date.now())/1000));
    $('brew-title').textContent=state.brewAt===null?'There’s always time for coffee':remaining?`Something good is brewing… ${remaining}s`:'Your coffee is ready!';
    $('brew-description').textContent=state.brewAt===null?'Your next cup takes 15 seconds.':remaining?'Feel free to explore while you wait.':'A warm cup and a little reward.';
    $('brew-track').hidden=state.brewAt===null;$('brew-fill').style.width=state.brewAt===null?'0%':`${Math.min(100,100-(state.brewAt-Date.now())/E.BREW_MS*100)}%`;
    $('brew-button').disabled=state.brewAt!==null&&remaining>0;$('brew-button').dataset.action=state.brewAt===null?'brew':'coffee';
    $('brew-button').textContent=state.brewAt===null?'Brew a fresh cup':remaining?`Brewing · ${remaining}s`:'Collect your coffee reward';
  }
  function notify(message) {
    if(!message)return;
    const toast=$('toast'); clearTimeout(toastTimer);
    ($('panel').open?$('panel'):document.querySelector('.game')).append(toast);
    toast.textContent=message;toast.classList.add('visible');toastTimer=setTimeout(()=>toast.classList.remove('visible'),3600);
  }
  function chime() {
    if(state.muted)return;
    try {
      audioContext??=new (window.AudioContext||window.webkitAudioContext)();
      audioContext.resume().catch(()=>{});
      [523.25,659.25,783.99].forEach((frequency,i)=>{const o=audioContext.createOscillator(),g=audioContext.createGain(),t=audioContext.currentTime+i*.075;o.type='sine';o.frequency.value=frequency;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+.24);o.connect(g);g.connect(audioContext.destination);o.start(t);o.stop(t+.25);});
    } catch { /* Sound is optional; blocked audio never interrupts play. */ }
  }
  function celebrate() {
    chime();if(reducedMotion)return;
    const holder=$('particles'); ($('panel').open?$('panel'):document.querySelector('.game')).append(holder);
    holder.innerHTML=Array.from({length:22},(_,i)=>`<i class="confetti" style="--dx:${Math.cos(i*2.4)*(70+i*6)}px;--dy:${-80+Math.sin(i*1.7)*170}px;--spin:${i*49}deg;background:${['#6bc9a3','#f5ca59','#c4a6e9','#eea0a0'][i%4]}"></i>`).join('');setTimeout(()=>holder.replaceChildren(),1100);
  }
  function doAction(action) {
    if(action==='close'){closePanel();return;}
    if(action==='next-quiz'){quizResult=null;renderPanel();return;}
    if(action==='sound'){state.muted=!state.muted;save();renderPanel();if(!state.muted)chime();return;}
    const payload={};if(action==='deposit'||action==='withdraw')payload.amount=Number($('transfer-amount').value);
    const result=E.act(state,action,payload);save();update();
    if(result.ok){renderPanel();if(result.coins||result.xp)celebrate();}
    notify((result.levelUp?`Level ${E.progress(state).level} unlocked! `:'')+result.message);
  }
  document.addEventListener('click',event=>{
    const target=event.target.closest('button');if(!target)return;
    if(target.dataset.building){visit(target.dataset.building);return;}
    if(target.dataset.go){visit(target.dataset.go);return;}
    if(target.dataset.panel){openPanel(target.dataset.panel);return;}
    if(target.dataset.nav){if(target.dataset.nav==='explore'){closePanel();cancelWalk();}else openPanel(target.dataset.nav);return;}
    if(target.dataset.action){doAction(target.dataset.action);return;}
    if(target.dataset.answer!==undefined){
      const index=Number(target.dataset.question),answer=Number(target.dataset.answer),result=E.act(state,'answer',{index,answer});
      if(result.ok){quizResult=result.message;save();update();renderPanel();celebrate();if(result.levelUp)notify(`Level ${E.progress(state).level} unlocked!`);}
      else if(result.incorrect){target.classList.add('incorrect');target.disabled=true;$('quiz-feedback').className='quiz-feedback';$('quiz-feedback').textContent=result.message;}
      else notify(result.message);
    }
  });
  $('world').addEventListener('click',event=>{
    if(event.target.closest('button'))return;
    const rect=$('world').getBoundingClientRect();
    document.querySelectorAll('.building').forEach(el=>el.classList.remove('selected'));
    walkTo({x:(event.clientX-rect.left)/rect.width*440,y:(event.clientY-rect.top)/rect.height*550},()=>{$('map-caption').textContent='Where will you wander next?';});
  });
  $('close-panel').addEventListener('click',closePanel);
  $('panel').addEventListener('cancel',event=>{event.preventDefault();closePanel();});
  $('panel').addEventListener('click',event=>{if(event.target===$('panel')){const r=$('panel').getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closePanel();}});
  function refreshTime() {
    const previousDay=state.daily.day;E.rollDay(state);
    if(previousDay!==state.daily.day){save();update();if(currentPanel){quizResult=null;renderPanel();}}
    $('status-coffee').textContent=state.brewAt===null?'':state.brewAt<=Date.now()?'Ready!':`${Math.max(1,Math.ceil((state.brewAt-Date.now())/1000))}s`;
    if(currentPanel==='coffee')updateBrew();
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshTime();else{state.position={...position};save();}});
  window.addEventListener('pagehide',()=>{state.position={...position};save();});
  artMap();setPosition(position);update();save();setInterval(refreshTime,1000);
})();
