(function(root){
  'use strict';
  const rewardCatalog=[
    {id:'card-dining',group:'card',brand:'Dining offer',title:'15% at a participating restaurant',eligibility:'Demo cardholders',terms:'Minimum AED 100 purchase; maximum AED 30 discount. Single use.',expiry:'2026-12-31',required:0,icon:'restaurant',color:'#79274f'},
    {id:'card-travel',group:'card',brand:'Travel offer',title:'10% off a hotel booking',eligibility:'Demo cardholders booking through the eligible channel',terms:'Selected properties only; maximum AED 100 discount. Single use.',expiry:'2026-12-31',required:0,icon:'globe',color:'#426b91'},
    {id:'quest-discovery',group:'quest',brand:'Discovery unlock',title:'Illustrative merchant discount coupon',eligibility:'Complete a discovery Quest',terms:'Prototype eligibility only. Offer details would be confirmed by the merchant.',expiry:'2026-12-31',required:1,icon:'gift',color:'#83618e'},
    {id:'quest-explorer',group:'quest',brand:'Explorer unlock',title:'Illustrative transport offer',eligibility:'Complete two discovery Quests',terms:'Prototype eligibility only. No cash value or guaranteed transport credit.',expiry:'2026-12-31',required:2,icon:'car',color:'#338c83'},
    {id:'quest-path',group:'quest',brand:'Learning path unlock',title:'Bonus loyalty reward opportunity',eligibility:'Complete all three discovery Quests and finish the path',terms:'Illustrative opportunity; no loyalty points or money are automatically credited.',expiry:'2026-12-31',required:3,icon:'star',color:'#8c7351'}
  ];
  function fallbackExtras(q){return {learning_card:{title:q.title,text:`${q.count} purchases totaled AED ${(q.actual/100).toLocaleString('en')}. ${q.learning}`},mcq:{question:`What makes your ${q.category==='delivery'?'food delivery':q.category} category total useful?`,choices:['It combines purchases that are easy to remember separately.','It decides whether each purchase was worthwhile.','It tells you what to spend next month.'],correct_option_index:0,explanation:'A total reveals the pattern. Your priorities determine what the purchases mean.'},awareness_message:`Your ${q.count} purchases have a monthly story. Take a guess before seeing the total.`,mission:{title:q.title,description:'Make a prediction, then inspect the supporting transactions.'},next_topic:({coffee:'delivery',delivery:'restaurants',restaurants:'coffee'})[q.category]};}
  function questionSpecs(profile){return [
    {id:'coffee-awareness',category:'coffee',actual:profile.categories.coffee.amount,count:profile.categories.coffee.count,choices:[25000,38000,48700,62000],title:'Your daily coffee, added up',question:'What do you think your coffee purchases added up to in August?',learning:'Small purchases are easier to remember individually than as a monthly total.'},
    {id:'delivery-awareness',category:'delivery',actual:profile.categories.delivery.amount,count:profile.categories.delivery.count,choices:[46000,64000,82000,105000],title:'The doorstep total',question:'How much did food delivery add up to in August?',learning:'A category total helps you notice a pattern that individual receipts can hide.'},
    {id:'restaurant-awareness',category:'restaurants',actual:profile.categories.restaurants.amount,count:profile.categories.restaurants.count,choices:[42000,55000,69000,91000],title:'The bigger dining picture',question:'What was your restaurant total, excluding food delivery?',learning:'Separating dining out from delivery makes each part of your spending easier to see.'}
  ].map(q=>({...q,choices:[...new Set(q.choices.includes(q.actual)?q.choices:[...q.choices.slice(0,3),q.actual])],explanation:`${q.count} purchases added up to AED ${(q.actual/100).toLocaleString('en')}.`,evidenceIds:profile.categories[q.category].evidenceIds,ai:fallbackExtras(q)}));}
  function validateContent(candidate,specs){
    if(!candidate||!Array.isArray(candidate.questions)||candidate.questions.length!==specs.length)throw new Error('Invalid lesson structure');
    return {source:candidate.source==='live'?'live':'demo',questions:specs.map(spec=>{
      const q=candidate.questions.find(q=>q.id===spec.id);
      if(!q||q.actual_value!==spec.actual||JSON.stringify(q.choices)!==JSON.stringify(spec.choices))throw new Error('Lesson changed a financial fact');
      for(const key of ['title','question','learning_point'])if(typeof q[key]!=='string'||!q[key].trim()||q[key].length>360||/[<>]/.test(q[key]))throw new Error('Invalid lesson text');
      // Financial facts and evidence always come from the deterministic engine.
      return {...spec,title:q.title,question:q.question,learning:q.learning_point};
    })};
  }
  function contentInput(profile){
    return {currency:'AED',period:profile.period,monthly_income:profile.income/100,monthly_expenses:profile.expenses/100,monthly_surplus:profile.surplus/100,savings_rate:profile.savingsRate,credit_utilization:profile.creditUtilization,recurring_summary:{amount:profile.recurringTotal/100,count:profile.recurring.length},categories:Object.fromEntries(['coffee','delivery','restaurants'].map(id=>{const c=profile.categories[id];return [id,{amount:c.amount/100,transaction_count:c.count,previous_month:c.previous/100,change_percent:c.change,income_share_percent:c.incomeShare}];})),patterns:profile.patterns.map(({id,category,reason})=>({id,category,reason}))};
  }
  async function personalize(profile,provider){
    const specs=questionSpecs(profile);
    if(provider){try{return validateContent(await provider(contentInput(profile)),specs);}catch{return {source:'demo',fallback:true,questions:specs};}}
    return {source:'demo',fallback:false,questions:specs};
  }
  async function load(profile){
    try{
      const response=await fetch('/api/money-quest',{signal:AbortSignal.timeout(30000),cache:'no-store'});if(!response.ok)throw Error('unavailable');
      const result=await response.json(),specs=questionSpecs(profile);
      if(!['live','demo'].includes(result.source)||!Array.isArray(result.questions)||result.questions.length!==specs.length)throw Error('invalid');
      const questions=specs.map(spec=>{const q=result.questions.find(q=>q.id===spec.id);if(!q||q.actual!==spec.actual||JSON.stringify(q.choices)!==JSON.stringify(spec.choices))throw Error('financial mismatch');return {...q,...spec,title:q.title,question:q.question,learning:q.learning,explanation:q.explanation,ai:q.ai};});
      return {...result,questions};
    }catch{return {source:'demo',status:'unavailable',questions:questionSpecs(profile)};}
  }
  // Optional activities share the existing XP ledger and can each pay out once.
  const activityIds=['quiz','simulation','largest','recurring','dining'];
  function challenges(p){
    const discretionary=Object.values(p.categories).filter(c=>c.type==='discretionary');
    const highest=[...discretionary].sort((a,b)=>b.amount-a.amount)[0];
    const dining=[p.categories.delivery,p.categories.restaurants];
    const amount=n=>'AED '+(n/100).toLocaleString('en',{maximumFractionDigits:2});
    const choice=c=>({id:c.id,label:c.name});
    return [
      {id:'dining',title:'Delivery detective',question:'Which cost more in August?',
       choices:[...dining.map(choice),{id:'same',label:'They were equal'}],
       correct:dining[0].amount===dining[1].amount?'same':dining[dining[0].amount>dining[1].amount?0:1].id,
       explanation:dining.map(c=>c.name+' · '+amount(c.amount)).join('  /  '),topic:'delivery'},
      {id:'largest',title:'Where did it go?',question:'Which discretionary category had the highest total?',
       choices:discretionary.map(choice),correct:highest.id,
       explanation:highest.name+' accounted for '+amount(highest.amount)+' across '+highest.count+' purchases.',topic:highest.id},
      {id:'recurring',title:'Pattern hunter',question:'How many August expenses were marked as recurring?',
       choices:[...new Set([Math.max(0,p.recurring.length-2),p.recurring.length,p.recurring.length+2])].map(n=>({id:String(n),label:String(n)})),
       correct:String(p.recurring.length),explanation:p.recurring.length+' recurring payments totaled '+amount(p.recurringTotal)+'.',topic:'recurring'}
    ];
  }
  const fresh=()=>({version:2,activities:{},xp:1240,answers:{},read:[],explored:[],completed:false,events:[],redemptions:[],legacyRedemptions:[],cards:{frozen:false,online:true,international:false,limit:5000},consent:false});
  function restore(raw){const s=fresh();if(!raw||![1,2].includes(raw.version))return s;for(const k of ['xp'])if(Number.isSafeInteger(raw[k])&&raw[k]>=0&&raw[k]<100000)s[k]=raw[k];if(raw.version===1)s.xp+=640;s.legacyRedemptions=raw.version===1?(raw.redemptions||[]):(raw.legacyRedemptions||[]);s.answers=Object.fromEntries(Object.entries(raw.answers||{}).filter(([k,v])=>['coffee-awareness','delivery-awareness','restaurant-awareness'].includes(k)&&Number.isSafeInteger(v)&&v>=0));s.read=[...new Set((raw.read||[]).filter(id=>id in s.answers))];s.explored=[...new Set((raw.explored||[]).filter(id=>['coffee','restaurant','market','hub','academy','savings','rewards'].includes(id)))];for(const id of activityIds)if(typeof raw.activities?.[id]==='string'&&/^[a-z0-9_-]{1,40}$/.test(raw.activities[id]))s.activities[id]=raw.activities[id];s.completed=raw.completed===true&&s.read.length===3;s.redemptions=(raw.redemptions||[]).filter(r=>rewardCatalog.some(x=>x.id===r.id)&&typeof r.code==='string').slice(0,20);s.events=Array.isArray(raw.events)?raw.events.slice(-100):[];if(raw.cards){for(const k of ['frozen','online','international'])s.cards[k]=raw.cards[k]===true;if(Number.isInteger(raw.cards.limit)&&raw.cards.limit>=0&&raw.cards.limit<=10000)s.cards.limit=raw.cards.limit;}s.consent=raw.consent===true;return s;}
  function applyEvent(s,event,questions,profile){
    if(!event||typeof event.event!=='string')return {ok:false};
    let xp=0;const q=questions.find(q=>q.id===event.question_id);
    if(event.event==='question_answered'){
      if(!q||!q.choices.includes(event.answer)||Object.hasOwn(s.answers,q.id))return {ok:false};
      s.answers[q.id]=event.answer;xp=25;
    }else if(event.event==='learning_card_viewed'){
      if(!q||!Object.hasOwn(s.answers,q.id)||s.read.includes(q.id))return {ok:false};
      s.read.push(q.id);xp=15;
    }else if(event.event==='area_completed'){
      if(!['coffee','restaurant','market','hub','academy','savings','rewards'].includes(event.area)||s.explored.includes(event.area))return {ok:false};
      s.explored.push(event.area);xp=5;
    }else if(event.event==='activity_completed'){
      const {activity,answer}=event;
      if(!activityIds.includes(activity)||Object.hasOwn(s.activities,activity))return {ok:false};
      if(activity==='quiz'){
        if(!q||!Number.isInteger(answer)||!q.ai?.mcq?.choices?.[answer])return {ok:false};
      }else if(activity==='simulation'){
        const saving=event.topic==='all';
        if(!Number.isInteger(answer)||answer<1||answer>(saving?100000:100)||
          (!saving&&!['coffee','delivery','restaurants','shopping','groceries','transport','entertainment','recurring'].includes(event.topic)))return {ok:false};
      }else{
        const challenge=profile&&challenges(profile).find(c=>c.id===activity);
        if(!challenge?.choices.some(c=>c.id===answer))return {ok:false};
      }
      s.activities[activity]=String(answer);xp=10;
    }else if(event.event==='quest_completed'){
      if(s.completed||!questions.every(q=>s.read.includes(q.id)))return {ok:false};
      s.completed=true;xp=50;
    }else if(event.event!=='quest_started')return {ok:false};
    s.xp+=xp;s.events.push({event:event.event,activity:event.activity,question_id:event.question_id,area:event.area,answer:event.answer,xp});s.events=s.events.slice(-100);
    return {ok:true,xp,complete:s.completed};
  }
  function eligible(s,reward,asOf='2026-09-01'){return !!reward&&reward.expiry>=asOf&&(reward.group==='card'||s.read.length>=reward.required&&(reward.required<3||s.completed));}
  function redeem(s,id){const reward=rewardCatalog.find(r=>r.id===id);if(!eligible(s,reward)||s.redemptions.some(r=>r.id===id))return {ok:false};const r={id,code:'DEMO-'+id.toUpperCase()+'-'+String(s.redemptions.length+1).padStart(3,'0')};s.redemptions.push(r);return {ok:true,...r};}
  function context(data,profile,content,state,sessionId){return {version:1,sessionId,player:{name:data.customer.firstName,xp:state.xp,level:Math.floor(state.xp/400)+1},period:data.period,periodLabel:data.periodLabel,currency:'AED',financial_state:{income:profile.income,expenses:profile.expenses,surplus:profile.surplus,savings_rate:profile.savingsRate,savings_balance:data.accounts.savings.balance},categories:profile.categories,personalized_content:content,challenges:challenges(profile),unclaimed:rewardCatalog.filter(r=>r.group==='quest'&&eligible(state,r)&&!state.redemptions.some(v=>v.id===r.id)).length,progress:{answers:state.answers,read:state.read,completed:state.completed,activities:state.activities},transactions:data.transactions.filter(t=>t.direction==='debit'),amount_unit:'fils'};}
function recommend(qs,progress,preferred){
 const pending=qs.filter(q=>!progress.read.includes(q.id));
 const last=qs.find(q=>q.id===progress.read.at(-1));
 const needsReview=last&&progress.answers[last.id]!==last.actual;
 const topic=needsReview?last.ai?.next_topic:preferred||last?.ai?.next_topic;
 return pending.find(q=>Object.hasOwn(progress.answers,q.id))||pending.find(q=>q.category===topic)||pending[0]
}
  const api={challenges,recommend,rewardCatalog,questionSpecs,contentInput,validateContent,personalize,load,fresh,restore,applyEvent,eligible,redeem,context};
  if(typeof module!=='undefined')module.exports=api;else root.QuestEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this);
