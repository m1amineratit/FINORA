(function(){
  'use strict';
  if(window.parent===window||new URLSearchParams(location.search).get('embed')!=='bank')return;
  let context,ui,resolveReady,panel='',selectedQuestion='',evidenceCategory='',whyOpen=false,asked=false;
  const ready=new Promise(resolve=>resolveReady=resolve),$=id=>document.getElementById(id);
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const cash=n=>`AED ${(n/100).toLocaleString('en',{maximumFractionDigits:2})}`;
  const send=payload=>parent.postMessage({type:'finora:event',sessionId:context.sessionId,payload},location.origin);
  const navigate=(route,category='')=>parent.postMessage({type:'finora:bank-navigation',sessionId:context.sessionId,route,category},location.origin);
  let arrival='',pendingQuestion='',extra='',academyQuiz=false;
  function closed(){
    panel='';selectedQuestion='';evidenceCategory='';whyOpen=false;asked=false;extra='';academyQuiz=false;
  }
  function openFeature(id){
    if(id!=='rewards')return false;
    send({event:'area_completed',area:'rewards'});
    navigate('rewards');
    return true;
  }
  const buildingFor=q=>q.category==='coffee'?'coffee':'restaurant';
  function tools(topic){
    return `<div class="town-tools" role="group" aria-label="${esc(context.categories[topic]?.name||topic||'Monthly spending')} tools">
      <button data-tool="companion" data-topic="${topic}"><img src="finn.svg" alt="">Ask Fin</button>
      <button data-tool="simulate" data-topic="${topic}">${window.TownArt.icon('pig')}${topic==='savings'?'Set a goal':'Simulate'}</button>
    </div>`;
  }
  function comparison(id){
    const c=context.categories[id];
    if(!c)return '';
    return `<div class="town-comparison"><span>July <b>${cash(c.previous)}</b></span><span>August <b>${cash(c.amount)}</b></span><strong>${c.change==null?'':(c.change>0?'+':'')+c.change+'%'}</strong></div>`;
  }
  function finishOrNext(){
    if(nextQuestion())return btn('Continue my discoveries','next');
    return context.progress.completed?btn('See my results','results'):btn('Finish quest · +50 XP','finish');
  }
  const bonusList=()=>[...context.challenges,
    {id:'simulation',title:'Future explorer',question:'Try a spending change or monthly savings goal.'},
    {id:'quiz',title:'Academy quiz',question:'Answer a learning question about your spending.'}];
  function bonusRow(item){
    const done=Object.hasOwn(context.progress.activities,item.id);
    return `<button class="quest-row ${done?'done':''}" data-bonus="${item.id}"><span class="quest-check">${done?'✓':window.TownArt.icon('star')}</span><span class="quest-copy"><strong>${esc(item.title)}</strong><span>${esc(item.question)}</span><span>${done?'Completed':'+10 Quest XP'}</span></span></button>`;
  }
  function challenge(item){
    const answer=context.progress.activities[item.id];
    const topic=item.topic;
    return heading(item.title,'BONUS MISSION','clipboard')+`<div class="lesson-card"><h3>${esc(item.question)}</h3>
      <div class="quiz-options">${item.choices.map(c=>`<button class="quiz-option" data-choice="${c.id}" ${answer?'disabled':''}>${esc(c.label)}${answer&&c.id===item.correct?' ✓':''}</button>`).join('')}</div></div>
      ${answer?`<div class="category-insight" role="status">${window.TownArt.icon('bulb')}<p>${answer===item.correct?'That’s right.':'Here’s the breakdown.'} ${esc(item.explanation)}</p></div><p class="bank-earned">Mission completed · 10 XP earned</p>${tools(topic)}`:'<p class="fine-print">Any answer earns 10 XP the first time you play.</p>'}
      ${secondary('View all missions','missions')}`;
  }
  function academy(){
    const mission=Object.hasOwn(context.progress.activities,'quiz')?'Quiz mission complete':'Earn 10 XP on your first quiz';
    return heading('Academy','QUIZZES & LESSONS','book')+`<p class="panel-intro">${mission}. Choose a topic to practice.</p>
    <div class="quest-list">${questions().map(q=>`<button class="quest-row" data-quiz="${q.id}"><span class="quest-check">${window.TownArt.icon(q.category==='coffee'?'cup':'utensils')}</span><span class="quest-copy"><strong>${esc(context.categories[q.category].name)}</strong><span>${esc(q.ai?.mcq.question||q.title)}</span></span>${window.TownArt.icon('arrow')}</button>`).join('')}</div>
    ${secondary('All missions','missions')}${finishOrNext()}`;
  }
  function openBonus(id){
    if(id==='simulation'){navigate('simulate','savings');return;}
    if(id==='quiz'){ui.visit('academy');return;}
    extra=id;evidenceCategory='';whyOpen=false;ui.renderPanel();$('panel').scrollTop=0;
  }
  const heading=(title,sub,icon='book')=>`<div class="panel-heading"><div class="panel-emblem" style="--tint:#e9e0f2;--accent:#806694">${window.TownArt.icon(icon)}</div><div><span class="eyebrow">${esc(sub)}</span><h2 id="panel-title">${esc(title)}</h2></div></div>`;
  const btn=(text,action,extra='')=>`<button class="primary" data-bank-action="${action}" ${extra}>${text}</button>`;
  const secondary=(text,action,extra='')=>`<button class="secondary" data-bank-action="${action}" ${extra}>${text}</button>`;
  const note=()=>'<p class="source-note">August 2026 · Finora demo data</p>';
  const mcqAnswers={};
  const contentNote=()=>context.personalized_content.source==='live'?'AI-personalized lesson · Verified demo figures.':'Template lesson · Personalized generation is unavailable.';
  function learningQuiz(q){
 const quiz=q.ai?.mcq;if(!quiz)return '';
 return `<div class="lesson-card"><h3>${esc(quiz.question)}</h3><div class="quiz-options">${quiz.choices.map((choice,i)=>`<button class="quiz-option" data-bank-mcq="${i}" ${mcqAnswers[q.id]!==undefined?'disabled':''}><span>${String.fromCharCode(65+i)}</span>${esc(choice)}</button>`).join('')}</div>${mcqAnswers[q.id]!==undefined?`<p role="status">${mcqAnswers[q.id]===quiz.correct_option_index?'Correct.':'A useful distinction.'} ${esc(quiz.explanation)}</p>`:''}<p class="fine-print">${context.progress.activities.quiz?'Academy mission complete · 10 XP earned.':'Your first quiz earns 10 XP for taking part.'}</p></div>`;
}
  const questions=()=>context.personalized_content.questions;
  function nextQuestion(){return questions().find(q=>q.id===context.recommended)||questions().find(q=>!context.progress.read.includes(q.id));}
  function evidence(category){const c=context.categories[category],rows=context.transactions.filter(t=>c.evidenceIds.includes(t.id));return `${heading(c.name,'THE TRANSACTIONS BEHIND THE TOTAL','clipboard')}${note()}<div class="record-list">${rows.map(t=>`<div class="record-row"><span class="record-icon">${window.TownArt.icon('coin')}</span><span class="record-copy"><strong>${esc(t.merchant)}</strong><small>${esc(t.date)}</small></span><strong>${cash(t.amount)}</strong></div>`).join('')}</div><div class="bank-evidence-total"><span>${rows.length} transactions</span><strong>${cash(rows.reduce((n,t)=>n+t.amount,0))}</strong></div><p class="fine-print">Every amount comes directly from the fictional banking ledger.</p>${secondary('Back to discovery','back-discovery')}`;}
  function discovery(q){
    selectedQuestion=q.id;const answered=Object.hasOwn(context.progress.answers,q.id),read=context.progress.read.includes(q.id);
    if(whyOpen)return `${heading('Why this discovery?','YOUR DATA, EXPLAINED','bulb')}<p class="panel-intro">${q.category==='coffee'?'Coffee was your most frequent discretionary purchase category.':'This category adds another perspective to your everyday spending.'} This is an invitation to notice, not a judgment.</p><div class="lesson-card"><h3>Data used</h3><p>${q.count} ${esc(context.categories[q.category].name.toLowerCase())} purchases<br>1–31 August 2026<br>Total: ${cash(q.actual)}</p></div><p class="panel-intro">Not used: contacts, messages, location history or personal communications. Only aggregate statistics are sent through the backend for personalization. Individual transactions and identity stay out.</p>${secondary('Back to discovery','back-discovery')}`;
    if(!answered)return `${heading(q.title,'MONEY QUEST · MAKE A PREDICTION',q.category==='coffee'?'cup':'book')}${note()}<div class="lesson-card"><span class="eyebrow">${q.count} EVERYDAY PURCHASES</span><h3>${esc(q.question)}</h3><p>${context.hint?'Hint · Compare the number of purchases with what you remember paying each time.':context.progress.read.length?'Challenge · Estimate the average purchase before guessing the total.':'Every guess earns the same 25 Quest XP.'}</p></div><div class="quiz-options">${q.choices.map((n,i)=>`<button class="quiz-option" data-bank-answer="${n}" data-q="${q.id}"><span>${String.fromCharCode(65+i)}</span>${cash(n)}</button>`).join('')}</div>${secondary('Why am I seeing this?','why')}<button class="town-prompt" data-tool="companion" data-topic="${q.category}"><img src="finn.svg" width="30" alt="">Ask Fin about ${esc(context.categories[q.category].name.toLowerCase())}</button><p class="fine-print">${contentNote()}</p>`;
    const guess=context.progress.answers[q.id],delta=q.actual-guess;
    return `${heading('Here’s what happened.','YOUR SPENDING, REVEALED','bulb')}${note()}<div class="spend-hero coffee"><span>${esc(context.categories[q.category].name)} · ${q.count} purchases</span><strong>${cash(q.actual)}</strong><div>Your guess: ${cash(guess)}</div></div><div class="category-insight">${window.TownArt.icon('bulb')}<p>${delta===0?'You had a clear sense of the total.':`That is ${cash(Math.abs(delta))} ${delta>0?'more':'less'} than your guess.`} ${esc(q.explanation)}</p></div>${comparison(q.category)}${tools(q.category)}<div class="lesson-card"><h3>${esc(q.ai?.learning_card.title||"A small discovery")}</h3><p>${esc(q.ai?.learning_card.text||q.learning)}</p></div><p class="bank-earned">+25 Quest XP for taking part${read?' · +15 for reflecting':''}</p>${secondary(`See all ${q.count} transactions`,'evidence',`data-category="${q.category}"`)}${!read?btn('I see the pattern · +15 XP','read',`data-q="${q.id}"`):nextQuestion()?btn('Next discovery','next'):btn(context.progress.completed?'See my results':'Finish quest · +50 XP',context.progress.completed?'results':'finish')}${secondary(asked?'Hide learning question':'Try a learning question','ask')}${asked?`<p class="panel-intro">${esc(q.learning)}</p>${learningQuiz(q)}<p class="fine-print">Next discovery: ${esc(context.categories[q.ai?.next_topic||q.category].name)}</p>`:''}<p class="fine-print">Your total was calculated by the financial engine. ${contentNote()}</p>`;
  }
  function renderPanel(id){
    if(panel!==id){
      closed();panel=id;
      if(arrival===id)selectedQuestion=pendingQuestion;
      arrival=pendingQuestion='';
      if(['coffee','restaurant','academy','market','hub','savings'].includes(id))send({event:'area_completed',area:id});
    }
    if(evidenceCategory)return evidence(evidenceCategory);
    if(extra)return challenge(context.challenges.find(c=>c.id===extra));
    const selected=questions().find(q=>q.id===selectedQuestion);
    if(id==='academy'){
      if(!academyQuiz||!selected)return academy();
      return heading(context.categories[selected.category].name,'ACADEMY QUIZ','book')+learningQuiz(selected)+tools(selected.category)+secondary('Choose a topic','topics')+finishOrNext();
    }
    if(id==='restaurant'){
      const options=questions().filter(q=>q.category==='restaurants'||q.category==='delivery');
      const picked=selected||options.find(q=>q.id===nextQuestion()?.id)||options.find(q=>!context.progress.read.includes(q.id))||options[0];
      const tabs=`<div class="dish-tabs">${options.map(q=>`<button data-dish="${q.id}" aria-pressed="${picked.id===q.id}">${esc(context.categories[q.category].name)}</button>`).join('')}</div>`;
      return tabs+discovery(picked)+bonusRow(context.challenges.find(c=>c.id==='dining'));
    }
    if(id==='coffee')return discovery(questions().find(q=>q.category==='coffee'));
    if(id==='market'){
      const c=context.categories.groceries;
      return `${heading('Market','YOUR GROCERY STORY','basket')}${note()}<div class="spend-hero market"><span>Groceries · August</span><strong>${cash(c.amount)}</strong><div>${c.count} purchases · ${c.share}% of expenses</div></div>
        ${comparison('groceries')}${tools('groceries')}${secondary('See grocery transactions','evidence','data-category="groceries"')}
        <h3 class="side-heading">Shopping</h3>${comparison('shopping')}${tools('shopping')}${secondary('See shopping transactions','evidence','data-category="shopping"')}${finishOrNext()}`;
    }
    if(id==='hub')return `${heading('Money Hub','YOUR MONTH AT A GLANCE','star')}${note()}<div class="spend-hero hub"><span>August expenses</span><strong>${cash(context.financial_state.expenses)}</strong><div>${context.transactions.length} purchases and bills</div></div>
      <div class="bank-summary-row"><span>Income</span><strong>${cash(context.financial_state.income)}</strong></div><div class="bank-summary-row"><span>Monthly surplus</span><strong>${cash(context.financial_state.surplus)}</strong></div>
      ${tools('')}${btn('Financial insights','stats')}<h3 class="side-heading">Bonus missions</h3><div class="quest-list">${context.challenges.filter(c=>c.id!=='dining').map(bonusRow).join('')}</div>${secondary('See all missions','missions')}`;
    if(id==='savings')return `${heading('Savings House','NOTICE THE BIGGER PICTURE','pig')}${note()}<div class="spend-hero hub"><span>August surplus</span><strong>${cash(context.financial_state.surplus)}</strong><div>${context.financial_state.savings_rate}% of income</div></div><div class="lesson-card"><h3>Surplus and savings are different.</h3><p>A surplus is income minus expenses for the month. It does not mean that amount was transferred to a savings account.</p></div><p class="panel-intro">The demo savings account holds ${cash(context.financial_state.savings_balance)}. Try a savings goal to see what would remain unallocated.</p>${tools('savings')}${finishOrNext()}`;
    if(id==='profile')return `${heading('Adam’s journey','LEVEL '+context.player.level,'person')}<div class="profile-stats"><div><strong>${context.player.xp}</strong><span>QUEST XP</span></div><div><strong>${context.progress.read.length}/3</strong><span>DISCOVERIES</span></div><div><strong>${context.player.level}</strong><span>LEVEL</span></div></div><p class="panel-intro">Your progress belongs to the Finora concept demo. No real bank is connected.</p>${secondary('Privacy & explainability','privacy')}`;
    return `${heading('Your discoveries','A LITTLE MORE AWARE','clipboard')}<p class="panel-intro">Explore three everyday patterns. Guess, reveal, and read the short explanation.</p><div class="quest-list">${questions().map((q,i)=>`<button class="quest-row ${context.progress.read.includes(q.id)?'done':''}" data-bank-question="${q.id}"><span class="quest-check">${context.progress.read.includes(q.id)?'✓':i+1}</span><span class="quest-copy"><strong>${esc(q.ai?.mission.title||q.title)}</strong><span>${esc(q.ai?.mission.description||q.learning)}</span><span>${context.progress.read.includes(q.id)?'Discovered':'+40 Quest XP'}</span></span></button>`).join('')}</div>${finishOrNext()}<h3 class="side-heading">Bonus missions</h3><div class="quest-list">${bonusList().map(bonusRow).join('')}</div>`;
  }
  function update(api){
    ui=api;const p=context.player;ui.state.coins=p.xp;ui.state.xp=p.xp;
    $('coins').textContent=p.xp.toLocaleString();$('level').textContent=`Level ${p.level}`;$('avatar-level').textContent=p.level;$('xp-count').textContent=`${p.xp%400} / 400 XP`;$('xp-fill').style.width=p.xp%400/4+'%';$('xp-progress').setAttribute('aria-valuenow',p.xp%400);$('xp-progress').setAttribute('aria-valuemax',400);
    $('spending-total').textContent=cash(context.financial_state.expenses);$('spending-period').textContent=context.periodLabel;$('data-mode').textContent='FINORA · DEMO SPENDING';$('demo-banner').hidden=true;document.querySelector('.add-spend').hidden=true;document.querySelector('.streak').hidden=true;document.querySelector('.coin-stack small').textContent='QUEST XP';document.querySelector('.wallet').setAttribute('aria-label','View Quest XP');
    $('map-caption').textContent='Tap to explore';
    $('status-market').textContent=cash(context.categories.groceries.amount);$('status-coffee').textContent=context.progress.answers['coffee-awareness']!==undefined?cash(context.categories.coffee.amount):context.categories.coffee.count+' purchases';$('status-restaurant').textContent='Dining & delivery';$('status-hub').textContent='Your month';$('status-academy').textContent=context.progress.read.length+'/3 discoveries';$('status-savings').textContent='Your surplus';$('status-rewards').textContent=p.xp+' XP';
    $('building-savings').setAttribute('aria-label','Visit Savings House');
    document.querySelector('#building-savings .building-label').textContent='Savings House';
    $('quest-dot').hidden=context.progress.completed&&bonusList().every(item=>Object.hasOwn(context.progress.activities,item.id));
    if(!$('town-fin')){
      document.querySelector('.money-overview').insertAdjacentHTML('beforeend',
        '<button class="town-fin" id="town-fin" data-tool="companion"><img src="finn.svg" alt=""><span>Ask Fin</span></button>');
    }
    const next=nextQuestion(),done=context.progress.completed;
    const target=next?buildingFor(next):done?'rewards':'academy';
    const awaiting=next&&Object.hasOwn(context.progress.answers,next.id);
    const title=next?(next.ai?.mission.title||next.title):done?'Three discoveries complete':'Collect 50 XP';
    const message=next?(awaiting?'Read the explanation to finish this discovery.':next.ai?.awareness_message||next.question)
      :done?(context.unclaimed?'View your unlocked offers and badge.':'Review your rewards and try a bonus mission.'):'Finish your learning path in Missions.';
    $('insight-title').textContent=title;
    $('insight-text').textContent=message;
    $('insight').dataset.go=target;
    $('status-rewards').textContent=context.unclaimed?context.unclaimed+' unlocked':p.xp+' XP';
    for(const id of ['coffee','restaurant','academy','rewards']){
      $('status-'+id).classList.toggle('mission-light',id===target&&!done||id==='rewards'&&context.unclaimed>0);
    }
  }
  function chooseQuestion(id){
    const q=questions().find(q=>q.id===id);if(!q)return;
    pendingQuestion=id;arrival=buildingFor(q);ui.visit(arrival);
  }
  document.addEventListener('click',event=>{
    const b=event.target.closest('button');if(!b||!ui)return;
    if(b.dataset.tool){
      event.stopImmediatePropagation();ui.cancelWalk();
      const place=document.querySelector('[data-building].selected')?.dataset.building;
      const lastTopic=({coffee:'coffee',market:'groceries',restaurant:'delivery',savings:'savings'})[place];
      navigate(b.dataset.tool,b.dataset.topic??lastTopic??'');return;
    }
    if(b.id==='insight'){
      event.stopImmediatePropagation();
      const q=nextQuestion();
      if(q)chooseQuestion(q.id);
      else if(context.progress.completed)ui.visit('rewards');
      else ui.openPanel('quests');
      return;
    }
    if(b.dataset.building||b.dataset.nav||b.dataset.panel)arrival=pendingQuestion='';
    if(b.dataset.dish||b.dataset.quiz){
      event.stopImmediatePropagation();selectedQuestion=b.dataset.dish||b.dataset.quiz;
      academyQuiz=!!b.dataset.quiz;whyOpen=asked=false;ui.renderPanel();$('panel').scrollTop=0;return;
    }
    if(b.dataset.bonus){event.stopImmediatePropagation();openBonus(b.dataset.bonus);return;}
    if(b.dataset.choice){
      event.stopImmediatePropagation();send({event:'activity_completed',activity:extra,answer:b.dataset.choice});return;
    }
    if(b.dataset.bankAnswer!==undefined){event.preventDefault();event.stopImmediatePropagation();send({event:'question_answered',question_id:b.dataset.q,answer:Number(b.dataset.bankAnswer)});return;}
    if(b.dataset.bankMcq!==undefined){event.preventDefault();event.stopImmediatePropagation();if(mcqAnswers[selectedQuestion]===undefined){mcqAnswers[selectedQuestion]=Number(b.dataset.bankMcq);send({event:'activity_completed',activity:'quiz',question_id:selectedQuestion,answer:mcqAnswers[selectedQuestion]});}ui.renderPanel();return;}
    if(b.dataset.bankQuestion){event.stopImmediatePropagation();chooseQuestion(b.dataset.bankQuestion);return;}
    const a=b.dataset.bankAction;if(!a)return;event.preventDefault();event.stopImmediatePropagation();
    if(a==='missions'){closed();ui.openPanel('quests');return;}
    if(a==='topics'){selectedQuestion='';academyQuiz=false;}
    if(a==='evidence')evidenceCategory=b.dataset.category;
    if(a==='back-discovery'){evidenceCategory='';whyOpen=false;}
    if(a==='why')whyOpen=true;
    if(a==='ask')asked=!asked;
    if(a==='read')send({event:'learning_card_viewed',question_id:b.dataset.q});
    if(a==='next'){const q=nextQuestion();if(q){chooseQuestion(q.id);return;}if(!context.progress.completed)send({event:'quest_completed'});else navigate('complete');return;}
    if(a==='finish'){send({event:'quest_completed'});return;}
    if(a==='results'){navigate('complete');return;}
    if(['rewards','privacy','stats'].includes(a)){navigate(a);return;}
    ui.renderPanel();
    if(a==='ask'&&asked)$('panel').querySelector('.quiz-options')?.scrollIntoView({block:'center'});
    else if(a!=='read')$('panel').scrollTop=0;
  },true);
  window.addEventListener('message',event=>{
    if(event.source!==parent||event.origin!==location.origin)return;
    const m=event.data;
    if(m?.type==='finora:command'&&ui&&context&&m.sessionId===context.sessionId){
      if(m.action==='map'){ui.cancelWalk();ui.closePanel();}
      if(m.action==='next'){
        const q=nextQuestion();if(q)chooseQuestion(q.id);else ui.openPanel('quests');
      }
      return;
    }
    if(m?.type!=='finora:context')return;
    const c=m.context;if(c?.version!==1||c.amount_unit!=='fils'||!Array.isArray(c.personalized_content?.questions)||!c.sessionId)return;
    if(context&&c.sessionId!==context.sessionId)return;
    const old=context;context=c;
    if(!old)resolveReady();
    else if(ui){
      update(ui);
      if($('panel').open&&old.player.xp!==c.player.xp){
        const offset=$('panel').scrollTop;
        ui.renderPanel();
        const delta=c.player.xp-old.player.xp;
        $('panel').scrollTop=delta===25?0:offset;
        if(delta===25||delta===15)ui.celebrate();
      }
    }
  });
  const style=document.createElement('style');style.textContent='.bank-evidence-total,.bank-summary-row{display:flex;justify-content:space-between;gap:10px;padding:15px;background:#f1f3e8;border-radius:12px;margin:12px 0;font-size:14px}.bank-earned{font-size:13px;color:#27876f;text-align:center;font-weight:bold;margin:15px 0}.panel-intro,.lesson-card p,.category-insight p{font-size:14px!important}.panel h3{font-size:17px}.quiz-option{font-size:16px!important}.game{min-height:100svh}.hud{padding-top:14px}.money-overview{margin-top:12px}.demo-banner[hidden],.add-spend[hidden]{display:none!important}';document.head.append(style);
  window.TownIntegration={ready,closed,openFeature,createState(E){const s=E.fresh(Date.now(),false,'AED');s.period=context.period;s.coins=context.player.xp;s.xp=context.player.xp;s.transactions=context.transactions.map(t=>({id:t.id,date:t.date,amount:t.amount,category:({groceries:'market',coffee:'coffee',delivery:'restaurant',restaurants:'restaurant'})[t.category]||'other',description:t.merchant,externalId:t.id}));return s;},update,renderPanel};
  parent.postMessage({type:'finora:ready'},location.origin);
})();
