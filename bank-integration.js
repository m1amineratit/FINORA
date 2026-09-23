(function(){
  'use strict';
  if(window.parent===window||new URLSearchParams(location.search).get('embed')!=='bank')return;
  let context,ui,resolveReady,panel='',selectedQuestion='',evidenceCategory='',whyOpen=false,asked=false;
  const ready=new Promise(resolve=>resolveReady=resolve),$=id=>document.getElementById(id);
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const cash=n=>`AED ${(n/100).toLocaleString('en',{maximumFractionDigits:2})}`;
  const send=payload=>parent.postMessage({type:'cbi:event',sessionId:context.sessionId,payload},location.origin);
  const navigate=route=>parent.postMessage({type:'cbi:bank-navigation',sessionId:context.sessionId,route},location.origin);
  const heading=(title,sub,icon='book')=>`<div class="panel-heading"><div class="panel-emblem" style="--tint:#e9e0f2;--accent:#806694">${window.TownArt.icon(icon)}</div><div><span class="eyebrow">${esc(sub)}</span><h2 id="panel-title">${esc(title)}</h2></div></div>`;
  const btn=(text,action,extra='')=>`<button class="primary" data-bank-action="${action}" ${extra}>${text}</button>`;
  const secondary=(text,action,extra='')=>`<button class="secondary" data-bank-action="${action}" ${extra}>${text}</button>`;
  const note=()=>'<p class="source-note">August 2026 · Fictional CBI banking data</p>';
  const mcqAnswers={};
  const contentNote=()=>context.personalized_content.source==='live'?'AI-personalized lesson · Verified banking facts.':'Template lesson · Personalized generation is unavailable.';
  function learningQuiz(q){
 const quiz=q.ai?.mcq;if(!quiz)return '';
 return `<div class="lesson-card"><h3>${esc(quiz.question)}</h3><div class="quiz-options">${quiz.choices.map((choice,i)=>`<button class="quiz-option" data-bank-mcq="${i}" ${mcqAnswers[q.id]!==undefined?'disabled':''}><span>${String.fromCharCode(65+i)}</span>${esc(choice)}</button>`).join('')}</div>${mcqAnswers[q.id]!==undefined?`<p role="status">${mcqAnswers[q.id]===quiz.correct_option_index?'Correct.':'A useful distinction.'} ${esc(quiz.explanation)}</p>`:''}<p class="fine-print">For reflection. Your answer does not change XP or offer eligibility.</p></div>`;
}
  const questions=()=>context.personalized_content.questions;
  function nextQuestion(){return questions().find(q=>!context.progress.read.includes(q.id));}
  function evidence(category){const c=context.categories[category],rows=context.transactions.filter(t=>c.evidenceIds.includes(t.id));return `${heading(c.name,'THE TRANSACTIONS BEHIND THE TOTAL','clipboard')}${note()}<div class="record-list">${rows.map(t=>`<div class="record-row"><span class="record-icon">${window.TownArt.icon('coin')}</span><span class="record-copy"><strong>${esc(t.merchant)}</strong><small>${esc(t.date)}</small></span><strong>${cash(t.amount)}</strong></div>`).join('')}</div><div class="bank-evidence-total"><span>${rows.length} transactions</span><strong>${cash(rows.reduce((n,t)=>n+t.amount,0))}</strong></div><p class="fine-print">Every amount comes directly from the fictional banking ledger.</p>${secondary('Back to discovery','back-discovery')}`;}
  function discovery(q){
    selectedQuestion=q.id;const answered=Object.hasOwn(context.progress.answers,q.id),read=context.progress.read.includes(q.id);
    if(whyOpen)return `${heading('Why this discovery?','YOUR DATA, EXPLAINED','bulb')}<p class="panel-intro">${q.category==='coffee'?'Coffee was your most frequent discretionary purchase category.':'This category adds another perspective to your everyday spending.'} This is an invitation to notice, not a judgment.</p><div class="lesson-card"><h3>Data used</h3><p>${q.count} ${esc(context.categories[q.category].name.toLowerCase())} purchases<br>1–31 August 2026<br>Total: ${cash(q.actual)}</p></div><p class="panel-intro">Not used: contacts, messages, location history or personal communications. Only aggregate statistics are sent through the backend for personalization. Individual transactions and identity stay out.</p>${secondary('Back to discovery','back-discovery')}`;
    if(!answered)return `${heading(q.title,'MONEY QUEST · MAKE A PREDICTION',q.category==='coffee'?'cup':'book')}${note()}<div class="lesson-card"><span class="eyebrow">${q.count} EVERYDAY PURCHASES</span><h3>${esc(q.question)}</h3><p>A guess is all it takes. Every answer earns the same 25 Quest XP.</p></div><div class="quiz-options">${q.choices.map((n,i)=>`<button class="quiz-option" data-bank-answer="${n}" data-q="${q.id}"><span>${String.fromCharCode(65+i)}</span>${cash(n)}</button>`).join('')}</div>${secondary('Why am I seeing this?','why')}<p class="fine-print">${contentNote()}</p>`;
    const guess=context.progress.answers[q.id],delta=q.actual-guess;
    return `${heading('Here’s what happened.','YOUR SPENDING, REVEALED','bulb')}${note()}<div class="spend-hero coffee"><span>${esc(context.categories[q.category].name)} · ${q.count} purchases</span><strong>${cash(q.actual)}</strong><div>Your guess: ${cash(guess)}</div></div><div class="category-insight">${window.TownArt.icon('bulb')}<p>${delta===0?'You had a clear sense of the total.':`That is ${cash(Math.abs(delta))} ${delta>0?'more':'less'} than your guess.`} ${esc(q.explanation)}</p></div><div class="lesson-card"><h3>${esc(q.ai?.learning_card.title||"A small discovery")}</h3><p>${esc(q.ai?.learning_card.text||q.learning)}</p></div><p class="bank-earned">+25 Quest XP for taking part${read?' · +15 for reflecting':''}</p>${secondary(`See all ${q.count} transactions`,'evidence',`data-category="${q.category}"`)}${!read?btn('I see the pattern · +15 XP','read',`data-q="${q.id}"`):nextQuestion()?btn('Next discovery','next'):btn(context.progress.completed?'See my results':'Finish quest · +50 XP',context.progress.completed?'results':'finish')}${secondary('Try a learning question','ask')}${asked?`<p class="panel-intro">${esc(q.learning)}</p>${learningQuiz(q)}<p class="fine-print">Next discovery: ${esc(context.categories[q.ai?.next_topic||q.category].name)}</p>`:''}<p class="fine-print">Your total was calculated by the financial engine. ${contentNote()}</p>`;
  }
  function renderPanel(id){
    if(panel!==id){panel=id;selectedQuestion='';evidenceCategory='';whyOpen=false;asked=false;send({event:'area_completed',area:id});}
    if(evidenceCategory)return evidence(evidenceCategory);
    const q=questions().find(q=>q.id===selectedQuestion)||(id==='coffee'?questions()[0]:id==='restaurant'?(questions().find(q=>q.category==='delivery'&&!context.progress.read.includes(q.id))||questions()[2]):nextQuestion()||questions()[0]);
    if(['coffee','restaurant','academy'].includes(id))return discovery(q);
    if(id==='market'){const c=context.categories.groceries;return `${heading('Market','YOUR GROCERY STORY','basket')}${note()}<div class="spend-hero market"><span>Groceries · August</span><strong>${cash(c.amount)}</strong><div>${c.count} purchases · ${c.share}% of expenses</div></div><p class="panel-intro">Your market represents groceries and household essentials from the demo account.</p>${secondary('See grocery transactions','evidence','data-category="groceries"')}${btn('Continue my discoveries','next')}`;}
    if(id==='hub')return `${heading('Money Hub','YOUR MONTH AT A GLANCE','star')}${note()}<div class="spend-hero hub"><span>August expenses</span><strong>${cash(context.financial_state.expenses)}</strong><div>${context.transactions.length} purchases and bills</div></div><div class="bank-summary-row"><span>Income</span><strong>${cash(context.financial_state.income)}</strong></div><div class="bank-summary-row"><span>Monthly surplus</span><strong>${cash(context.financial_state.surplus)}</strong></div><p class="panel-intro">Each place represents a part of your money. Restaurant includes dining and delivery, shown separately inside. Market shows groceries. The full banking breakdown includes rent, bills and other spending.</p>${btn('Continue my discoveries','next')}${secondary('Open financial overview','stats')}`;
    if(id==='savings')return `${heading('Savings House','NOTICE THE BIGGER PICTURE','pig')}${note()}<div class="spend-hero hub"><span>August surplus</span><strong>${cash(context.financial_state.surplus)}</strong><div>${context.financial_state.savings_rate}% of income</div></div><div class="lesson-card"><h3>Surplus and savings are different.</h3><p>A surplus is income minus expenses for the month. It does not mean that amount was transferred to a savings account.</p></div><p class="panel-intro">The demo savings account holds ${cash(context.financial_state.savings_balance)}. Your priorities decide what savings means to you.</p>${btn('Continue my discoveries','next')}`;
    if(id==='rewards')return `${heading('Learning has its rewards','CBI QUEST XP','gift')}<div class="balance-card"><p>YOUR QUEST XP</p><div class="balance-number">${context.player.xp.toLocaleString()}</div></div><p class="panel-intro">25 XP for each prediction. 15 for each reflection. 50 for finishing the path. XP has no monetary value. Complete discoveries to unlock illustrative offers.</p>${btn('Explore bank rewards','rewards')}<p class="fine-print">Illustrative rewards only. No real partner vouchers.</p>`;
    if(id==='profile')return `${heading('Adam’s journey','LEVEL '+context.player.level,'person')}<div class="profile-stats"><div><strong>${context.player.xp}</strong><span>QUEST XP</span></div><div><strong>${context.progress.read.length}/3</strong><span>DISCOVERIES</span></div><div><strong>${context.player.level}</strong><span>LEVEL</span></div></div><p class="panel-intro">Your progress belongs to the CBI concept demo. No real bank is connected.</p>${secondary('Privacy & explainability','privacy')}`;
    return `${heading('Your discoveries','A LITTLE MORE AWARE','clipboard')}<p class="panel-intro">Explore three everyday patterns. Guess, reveal, and read the short explanation.</p><div class="quest-list">${questions().map((q,i)=>`<button class="quest-row ${context.progress.read.includes(q.id)?'done':''}" data-bank-question="${q.id}"><span class="quest-check">${context.progress.read.includes(q.id)?'✓':i+1}</span><span class="quest-copy"><strong>${esc(q.ai?.mission.title||q.title)}</strong><span>${esc(q.ai?.mission.description||q.learning)}</span><span>${context.progress.read.includes(q.id)?'Discovered':'+40 Quest XP'}</span></span></button>`).join('')}</div>${nextQuestion()?btn('Continue my discoveries','next'):btn(context.progress.completed?'See my results':'Finish quest · +50 XP',context.progress.completed?'results':'finish')}`;
  }
  function update(api){
    ui=api;const p=context.player;ui.state.coins=p.xp;ui.state.xp=p.xp;
    $('coins').textContent=p.xp.toLocaleString();$('level').textContent=`Level ${p.level}`;$('avatar-level').textContent=p.level;$('xp-count').textContent=`${p.xp%400} / 400 XP`;$('xp-fill').style.width=p.xp%400/4+'%';$('xp-progress').setAttribute('aria-valuenow',p.xp%400);$('xp-progress').setAttribute('aria-valuemax',400);
    $('spending-total').textContent=cash(context.financial_state.expenses);$('spending-period').textContent=context.periodLabel;$('data-mode').textContent='YOUR DEMO BANKING WORLD';$('demo-banner').hidden=true;document.querySelector('.add-spend').hidden=true;document.querySelector('.streak').hidden=true;document.querySelector('.coin-stack small').textContent='QUEST XP';document.querySelector('.wallet').setAttribute('aria-label','View Quest XP');
    $('map-caption').textContent='Explore a place. Discover a spending story.';
    $('status-market').textContent=cash(context.categories.groceries.amount);$('status-coffee').textContent=context.progress.answers['coffee-awareness']!==undefined?cash(context.categories.coffee.amount):context.categories.coffee.count+' purchases';$('status-restaurant').textContent='Dining & delivery';$('status-hub').textContent='Your month';$('status-academy').textContent=context.progress.read.length+'/3 discoveries';$('status-savings').textContent='Your surplus';$('status-rewards').textContent=p.xp+' XP';
    document.querySelector('#building-savings .building-label').textContent='Savings House';$('quest-dot').hidden=context.progress.completed;
    const next=nextQuestion(),place=next?.category==='coffee'?'coffee':next?.category==='delivery'?'restaurant':'academy';
    $('insight-title').textContent=context.progress.completed?'Three discoveries. A clearer picture.':next?.title||'Your discoveries are ready';$('insight-text').textContent=context.progress.completed?'Explore your results and earned Quest XP.':next?(next.ai?.awareness_message||'Tap to continue. A guess is all it takes.'):'Open Missions to collect your completion reward.';$('insight').dataset.go=context.progress.completed?'rewards':next?place:'academy';
  }
  function chooseQuestion(id){selectedQuestion=id;whyOpen=false;evidenceCategory='';asked=false;const q=questions().find(q=>q.id===id);const destination=q.category==='coffee'?'coffee':q.category==='delivery'?'restaurant':'academy';panel=destination;send({event:'area_completed',area:destination});ui.visit(destination);}
  document.addEventListener('click',event=>{
    const b=event.target.closest('button');if(!b||!ui)return;
    if(b.dataset.bankAnswer!==undefined){event.preventDefault();event.stopImmediatePropagation();send({event:'question_answered',question_id:b.dataset.q,answer:Number(b.dataset.bankAnswer)});return;}
    if(b.dataset.bankMcq!==undefined){event.preventDefault();event.stopImmediatePropagation();if(mcqAnswers[selectedQuestion]===undefined)mcqAnswers[selectedQuestion]=Number(b.dataset.bankMcq);ui.renderPanel();return;}
    if(b.dataset.bankQuestion){event.stopImmediatePropagation();chooseQuestion(b.dataset.bankQuestion);return;}
    const a=b.dataset.bankAction;if(!a)return;event.preventDefault();event.stopImmediatePropagation();
    if(a==='evidence')evidenceCategory=b.dataset.category;
    if(a==='back-discovery'){evidenceCategory='';whyOpen=false;}
    if(a==='why')whyOpen=true;
    if(a==='ask')asked=!asked;
    if(a==='read')send({event:'learning_card_viewed',question_id:b.dataset.q});
    if(a==='next'){const q=nextQuestion();if(q){chooseQuestion(q.id);return;}navigate('complete');return;}
    if(a==='finish'){send({event:'quest_completed'});return;}
    if(a==='results'){navigate('complete');return;}
    if(['rewards','privacy','stats'].includes(a)){navigate(a);return;}
    ui.renderPanel();
  },true);
  window.addEventListener('message',event=>{
    if(event.source!==parent||event.origin!==location.origin||event.data?.type!=='cbi:context')return;
    const c=event.data.context;if(c?.version!==1||c.amount_unit!=='fils'||!Array.isArray(c.personalized_content?.questions)||!c.sessionId)return;
    if(context&&c.sessionId!==context.sessionId)return;
    const first=!context;context=c;
    if(first)resolveReady();else if(ui){update(ui);if($('panel').open)ui.renderPanel();}
  });
  const style=document.createElement('style');style.textContent='.bank-evidence-total,.bank-summary-row{display:flex;justify-content:space-between;gap:10px;padding:15px;background:#f1f3e8;border-radius:12px;margin:12px 0;font-size:14px}.bank-earned{font-size:13px;color:#27876f;text-align:center;font-weight:bold;margin:15px 0}.panel-intro,.lesson-card p,.category-insight p{font-size:14px!important}.panel h3{font-size:17px}.quiz-option{font-size:16px!important}.game{min-height:100svh}.hud{padding-top:14px}.money-overview{margin-top:12px}.demo-banner[hidden],.add-spend[hidden]{display:none!important}';document.head.append(style);
  window.TownIntegration={ready,createState(E){const s=E.fresh(Date.now(),false,'AED');s.period=context.period;s.coins=context.player.xp;s.xp=context.player.xp;s.transactions=context.transactions.map(t=>({id:t.id,date:t.date,amount:t.amount,category:({groceries:'market',coffee:'coffee',delivery:'restaurant',restaurants:'restaurant'})[t.category]||'other',description:t.merchant,externalId:t.id}));return s;},update,renderPanel};
  parent.postMessage({type:'cbi:ready'},location.origin);
})();
