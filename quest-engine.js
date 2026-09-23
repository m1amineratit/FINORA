(function(root){
  'use strict';
  const rewardCatalog=[{id:'vox',brand:'VOX Cinemas',title:'Free regular ticket',cost:500,icon:'play',color:'#1b2349'},{id:'careem',brand:'Careem',title:'AED 20 ride credit',cost:650,icon:'car',color:'#217f58'},{id:'costa',brand:'Costa Coffee',title:'Buy 1 Get 1',cost:400,icon:'coffee',color:'#9b2242'},{id:'noon',brand:'Noon',title:'AED 25 voucher',cost:750,icon:'shopping',color:'#958318'}];
  function questionSpecs(profile){return [
    {id:'coffee-awareness',category:'coffee',actual:profile.categories.coffee.amount,count:profile.categories.coffee.count,choices:[25000,38000,48700,62000],title:'Your daily coffee, added up',question:'What do you think your coffee purchases added up to in August?',learning:'Small purchases are easier to remember individually than as a monthly total.'},
    {id:'delivery-awareness',category:'delivery',actual:profile.categories.delivery.amount,count:profile.categories.delivery.count,choices:[46000,64000,82000,105000],title:'The doorstep total',question:'How much did food delivery add up to in August?',learning:'A category total helps you notice a pattern that individual receipts can hide.'},
    {id:'restaurant-awareness',category:'restaurants',actual:profile.categories.restaurants.amount,count:profile.categories.restaurants.count,choices:[42000,55000,69000,91000],title:'The bigger dining picture',question:'What was your restaurant total, excluding food delivery?',learning:'Separating dining out from delivery makes each part of your spending easier to see.'}
  ].map(q=>({...q,choices:[...new Set(q.choices.includes(q.actual)?q.choices:[...q.choices.slice(0,3),q.actual])],explanation:`${q.count} purchases added up to AED ${(q.actual/100).toLocaleString('en')}.`,evidenceIds:profile.categories[q.category].evidenceIds}));}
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
    const ids=['coffee','delivery','restaurants'];
    return {period:profile.period,amount_unit:'fils',category_totals:Object.fromEntries(ids.map(id=>[id,profile.categories[id].amount])),transaction_counts:Object.fromEntries(ids.map(id=>[id,profile.categories[id].count])),monthly_changes:Object.fromEntries(ids.map(id=>[id,profile.categories[id].change])),questions:questionSpecs(profile).map(q=>({id:q.id,actual_value:q.actual,choices:q.choices}))};
  }
  async function personalize(profile,provider){
    const specs=questionSpecs(profile);
    if(provider){try{return validateContent(await provider(contentInput(profile)),specs);}catch{return {source:'demo',fallback:true,questions:specs};}}
    return {source:'demo',fallback:false,questions:specs};
  }
  const fresh=()=>({version:1,points:1240,xp:600,answers:{},read:[],explored:[],completed:false,events:[],redemptions:[],cards:{frozen:false,online:true,international:false,limit:5000},consent:false});
  function restore(raw){const s=fresh();if(!raw||raw.version!==1)return s;for(const k of ['points','xp'])if(Number.isSafeInteger(raw[k])&&raw[k]>=0&&raw[k]<100000)s[k]=raw[k];s.answers=Object.fromEntries(Object.entries(raw.answers||{}).filter(([k,v])=>['coffee-awareness','delivery-awareness','restaurant-awareness'].includes(k)&&Number.isSafeInteger(v)&&v>=0));s.read=[...new Set((raw.read||[]).filter(id=>id in s.answers))];s.explored=[...new Set((raw.explored||[]).filter(id=>['coffee','restaurant','market','hub','academy','savings','rewards'].includes(id)))];s.completed=raw.completed===true&&s.read.length===3;s.redemptions=(raw.redemptions||[]).filter(r=>rewardCatalog.some(x=>x.id===r.id)&&typeof r.code==='string').slice(0,20);s.events=Array.isArray(raw.events)?raw.events.slice(-100):[];if(raw.cards){for(const k of ['frozen','online','international'])s.cards[k]=raw.cards[k]===true;if(Number.isInteger(raw.cards.limit)&&raw.cards.limit>=0&&raw.cards.limit<=10000)s.cards.limit=raw.cards.limit;}s.consent=raw.consent===true;return s;}
  function applyEvent(s,event,questions){
    if(!event||typeof event.event!=='string')return {ok:false};
    let points=0,xp=0;const q=questions.find(q=>q.id===event.question_id);
    if(event.event==='question_answered'){
      if(!q||!q.choices.includes(event.answer)||Object.hasOwn(s.answers,q.id))return {ok:false};
      s.answers[q.id]=event.answer;points=20;xp=25;
    }else if(event.event==='learning_card_viewed'){
      if(!q||!Object.hasOwn(s.answers,q.id)||s.read.includes(q.id))return {ok:false};
      s.read.push(q.id);points=10;xp=15;
    }else if(event.event==='area_completed'){
      if(!['coffee','restaurant','market','hub','academy','savings','rewards'].includes(event.area)||s.explored.includes(event.area))return {ok:false};
      s.explored.push(event.area);xp=5;
    }else if(event.event==='quest_completed'){
      if(s.completed||!questions.every(q=>s.read.includes(q.id)))return {ok:false};
      s.completed=true;points=30;xp=50;
    }else if(event.event!=='quest_started')return {ok:false};
    s.points+=points;s.xp+=xp;s.events.push({event:event.event,question_id:event.question_id,area:event.area,answer:event.answer,points,xp});s.events=s.events.slice(-100);
    return {ok:true,points,xp,complete:s.completed};
  }
  function redeem(s,id){const reward=rewardCatalog.find(r=>r.id===id);if(!reward||s.points<reward.cost||s.redemptions.some(r=>r.id===id))return {ok:false};s.points-=reward.cost;const r={id,code:`DEMO-${id.toUpperCase()}-${String(s.redemptions.length+1).padStart(3,'0')}`};s.redemptions.push(r);return {ok:true,...r};}
  function context(data,profile,content,state,sessionId){return {version:1,sessionId,player:{name:data.customer.firstName,points:state.points,xp:state.xp,level:Math.floor(state.xp/200)+1},period:data.period,periodLabel:data.periodLabel,currency:'AED',financial_state:{income:profile.income,expenses:profile.expenses,surplus:profile.surplus,savings_rate:profile.savingsRate,savings_balance:data.accounts.savings.balance},categories:profile.categories,personalized_content:content,progress:{answers:state.answers,read:state.read,completed:state.completed},transactions:data.transactions.filter(t=>t.direction==='debit'),amount_unit:'fils'};}
  const api={rewardCatalog,questionSpecs,contentInput,validateContent,personalize,fresh,restore,applyEvent,redeem,context};
  if(typeof module!=='undefined')module.exports=api;else root.QuestEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this);
