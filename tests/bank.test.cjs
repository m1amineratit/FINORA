const test=require('node:test');
const assert=require('node:assert/strict');
const D=require('../bank-data.js'),F=require('../bank-engine.js'),Q=require('../quest-engine.js');
const P=F.analyze(D),questions=Q.questionSpecs(P);
test('48 transaction ledger reconciles current, savings and total balance',()=>{
  assert.equal(D.transactions.length,48);assert.equal(new Set(D.transactions.map(t=>t.id)).size,48);
  assert.equal(P.income,1200000);assert.equal(P.expenses,922700);assert.equal(P.surplus,277300);
  assert.equal(P.savingsRate,23.11);assert.equal(P.totalBalance,1864025);assert.ok(F.reconcile(D,P));
});
test('all specified category amounts and evidence match to the fils',()=>{
  const expected={rent:400000,utilities:55000,telecom:32000,transport:65000,coffee:48700,delivery:82000,restaurants:69000,entertainment:34000,shopping:62000,groceries:75000};
  for(const [id,amount]of Object.entries(expected)){const c=P.categories[id];assert.equal(c.amount,amount);const rows=F.evidence(D,c.evidenceIds);assert.equal(rows.reduce((n,t)=>n+t.amount,0),amount);assert.equal(rows.length,c.count);}
  assert.equal(P.categories.coffee.count,17);assert.equal(P.categories.delivery.count,11);
});
test('fixed, essential and discretionary expenses are exhaustive without double counting',()=>{
  assert.equal(P.fixed,552000);assert.equal(P.discretionary,295700);assert.equal(P.essential,75000);assert.equal(P.fixed+P.discretionary+P.essential,P.expenses);
  assert.equal(P.creditUtilization,34.2);assert.equal(P.availableCredit,658000);assert.equal(P.recurringTotal,494800);
  assert.equal(P.categories.coffee.change,30.91);assert.ok(P.patterns.every(p=>p.severity==='discovery'));
});
test('provider input contains only relevant aggregate facts and no transaction evidence or identity',()=>{
  const input=Q.contentInput(P),json=JSON.stringify(input);assert.deepEqual(Object.keys(input.categories),['coffee','delivery','restaurants']);
  for(const forbidden of ['Adam','Hassan','Starbucks','4821','6384','aug-','merchant','evidenceIds','transactions','customer','account'])assert.equal(json.includes(forbidden),false,forbidden);
  assert.equal(input.categories.coffee.amount,487);assert.equal(input.currency,'AED');
});
test('untrusted personalization cannot alter answers or invent transaction evidence',async()=>{
  const candidate={source:'live',questions:questions.map(q=>({id:q.id,title:q.title,question:q.question,choices:q.choices,actual_value:q.actual,learning_point:q.learning,evidenceIds:['invented']}))};
  const valid=Q.validateContent(candidate,questions);assert.deepEqual(valid.questions[0].evidenceIds,P.categories.coffee.evidenceIds);
  candidate.questions[0].actual_value=48000;assert.throws(()=>Q.validateContent(candidate,questions));
  const fallback=await Q.personalize(P,async()=>candidate);assert.equal(fallback.source,'demo');assert.equal(fallback.fallback,true);assert.equal(fallback.questions[0].actual,48700);
  const offline=await Q.personalize(P);assert.equal(offline.source,'demo');
});
test('every valid guess earns the same XP regardless of correctness or cost',()=>{
  for(const choice of questions[0].choices){const s=Q.fresh();const result=Q.applyEvent(s,{event:'question_answered',question_id:questions[0].id,answer:choice},questions);assert.equal(result.xp,25);assert.equal(s.xp,1265);}
});
test('out-of-order, forged, repeated and incomplete events cannot create rewards',()=>{
  const s=Q.fresh();assert.equal(Q.applyEvent(s,{event:'learning_card_viewed',question_id:questions[0].id},questions).ok,false);
  assert.equal(Q.applyEvent(s,{event:'question_answered',question_id:questions[0].id,answer:1},questions).ok,false);
  assert.equal(Q.applyEvent(s,{event:'reward_earned',points:99999},questions).ok,false);
  assert.equal(Q.applyEvent(s,{event:'quest_completed'},questions).ok,false);
  const event={event:'question_answered',question_id:questions[0].id,answer:25000};Q.applyEvent(s,event,questions);assert.equal(Q.applyEvent(s,event,questions).ok,false);assert.equal(s.xp,1265);
});
test('complete quest earns exactly 170 XP once and survives restore',()=>{
  const s=Q.fresh();for(const q of questions){Q.applyEvent(s,{event:'question_answered',question_id:q.id,answer:q.choices[0]},questions);Q.applyEvent(s,{event:'learning_card_viewed',question_id:q.id},questions);}
  assert.equal(Q.applyEvent(s,{event:'quest_completed'},questions).ok,true);assert.equal(s.xp,1410);
  const loaded=Q.restore(JSON.parse(JSON.stringify(s)));assert.equal(loaded.completed,true);assert.equal(Q.applyEvent(loaded,{event:'quest_completed'},questions).ok,false);assert.equal(loaded.xp,1410);
});
test('demo coupons depend on completion, never spend XP or change the ledger',()=>{
  const before=JSON.stringify(D),s=Q.fresh();assert.equal(Q.redeem(s,'quest-discovery').ok,false);assert.ok(Q.redeem(s,'card-dining').ok);assert.equal(s.xp,1240);assert.equal(Q.redeem(s,'card-dining').ok,false);Q.applyEvent(s,{event:'question_answered',question_id:questions[0].id,answer:questions[0].choices[0]},questions);Q.applyEvent(s,{event:'learning_card_viewed',question_id:questions[0].id},questions);assert.ok(Q.redeem(s,'quest-discovery').ok);assert.equal(s.xp,1280);assert.equal(Q.redeem(s,'quest-path').ok,false);assert.equal(Q.eligible(s,Q.rewardCatalog[0],'2027-01-01'),false);assert.equal(JSON.stringify(D),before);
});
test('game contract carries exact banking totals separately from map code',()=>{
  const c=Q.context(D,P,{source:'demo',questions},Q.fresh(),'test-session');assert.equal(c.version,1);assert.equal(c.amount_unit,'fils');assert.equal(c.financial_state.expenses,922700);assert.equal(c.player.xp,1240);assert.equal(c.transactions.length,47);assert.equal(c.categories.coffee.amount,48700);assert.equal(c.financial_state.savings_balance,382000);
});

test('legacy saves preserve discoveries and migrate XP without buying benefits',()=>{const old={...Q.fresh(),version:1,xp:600,points:900,redemptions:[{id:'vox',code:'old'}]};const next=Q.restore(old);assert.equal(next.xp,1240);assert.equal(next.version,2);assert.equal(next.points,undefined);assert.equal(next.legacyRedemptions.length,1);assert.equal(next.redemptions.length,0);assert.equal(Q.restore(next).xp,1240);});

test('bonus missions derive correct choices from the ledger and pay once for any guess',()=>{
 const missions=Q.challenges(P);
 assert.deepEqual(missions.map(m=>m.correct),['delivery','delivery','5']);
 const changed=structuredClone(P);
 changed.categories.restaurants.amount=changed.categories.delivery.amount+1;
 changed.recurring.pop();
 assert.deepEqual(Q.challenges(changed).map(m=>m.correct),['restaurants','restaurants','4']);
 const s=Q.restore({version:2,xp:1240});
 for(const mission of missions){
   const e={event:'activity_completed',activity:mission.id,answer:mission.choices.find(c=>c.id!==mission.correct).id};
   assert.equal(Q.applyEvent(s,{...e,answer:'bogus'},questions,P).ok,false);
   assert.equal(Q.applyEvent(s,e,questions,P).xp,10);
   assert.equal(Q.applyEvent(Q.restore(JSON.parse(JSON.stringify(s))),e,questions,P).ok,false);
 }
 assert.equal(s.xp,1270);
 assert.equal(Q.redeem(s,'quest-discovery').ok,false);
});
test('simulation and quiz XP are independent of amounts, grades and repeat plays',()=>{
 for(const answer of [1,21,100]){
   const s=Q.fresh(),sim={event:'activity_completed',activity:'simulation',topic:'coffee',answer};
   assert.equal(Q.applyEvent(s,{...sim,answer:101},questions,P).ok,false);
   assert.equal(Q.applyEvent(s,{...sim,topic:'anything'},questions,P).ok,false);
   assert.equal(Q.applyEvent(s,sim,questions,P).xp,10);
   assert.equal(Q.applyEvent(s,{...sim,topic:'all',answer:500},questions,P).ok,false);
   const quiz={event:'activity_completed',activity:'quiz',question_id:questions[0].id,answer:1};
   assert.equal(Q.applyEvent(s,{...quiz,answer:10},questions,P).ok,false);
   assert.equal(Q.applyEvent(s,quiz,questions,P).xp,10);
   assert.equal(Q.applyEvent(s,{...quiz,answer:0},questions,P).ok,false);
   assert.equal(s.xp,1260);
   assert.deepEqual(s.read,[]);
 }
});
test('bank and town share unlocked coupons without duplicating a claim or reducing XP',()=>{
 const s=Q.fresh(),q=questions[0];
 const context=()=>Q.context(D,P,{questions},s,'demo');
 assert.equal(context().unclaimed,0);
 Q.applyEvent(s,{event:'question_answered',question_id:q.id,answer:q.choices[0]},questions);
 Q.applyEvent(s,{event:'learning_card_viewed',question_id:q.id},questions);
 assert.equal(context().unclaimed,1);
 const xp=s.xp;
 assert.ok(Q.redeem(s,'quest-discovery').ok);
 assert.equal(context().unclaimed,0);
 assert.equal(context().player.xp,xp);
 assert.equal(Q.redeem(Q.restore(s),'quest-discovery').ok,false);
});
