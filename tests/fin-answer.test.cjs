'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{DatabaseSync}=require('node:sqlite');
const A=require('../ai-service.cjs'),Fin=require('../fin-answer.cjs'),screen=require('../fin-privacy.js');
const profile=require('../bank-engine.js').analyze(require('../bank-data.js'));
const env={OPENAI_API_KEY:'test-only'};
function dbCache(t){
 const db=new DatabaseSync(':memory:');
 db.exec(fs.readFileSync(path.join(__dirname,'../drizzle/0000_light_fabian_cortez.sql'),'utf8'));
 t.after(()=>db.close());
 return new A.SqlCache({prepare(sql){return {bind(...args){return {
   async first(){return db.prepare(sql).get(...args)||null},async run(){return db.prepare(sql).run(...args)}
 }}}}});
}
function post(question,previous=null){
 return new Request('https://demo.test/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,previous})});
}
const response=answer=>Response.json({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify({answer,kind:'answer',topic:'coffee'})}]}]});
const run=async (cache,request,fetcher,other={})=>(await Fin.ask({request,env,cache,profile,fetcher,fingerprint:A.fingerprint,checkText:A.checkText,...other})).json();
test('real question text distinguishes an amount, a change and a comparison, with conditional evidence',async t=>{
 const cache=dbCache(t),calls=[];
 const questions=['How much did I spend on coffee?','Why did my coffee spending increase?','Compare coffee and delivery'];
 const replies=['Your coffee came to {{coffee_total}}.','Coffee rose by {{coffee_delta}} from July.','Food delivery exceeded coffee by {{gap}}.'];
 const fetcher=async(url,opt)=>{
   const req=JSON.parse(opt.body),modelInput=JSON.parse(req.input);
   assert.equal(req.store,false);assert.equal(req.text.format.strict,true);
   assert.doesNotMatch(req.input,/Adam|Hassan|Starbucks|Deliveroo|4821|6384|evidenceIds|aug-|merchant|transactions|balance|income":\s*"AED/i);
   calls.push(modelInput.question);return response(replies[calls.length-1]);
 };
 for(const [i,q] of questions.entries()){
   const answer=await run(cache,post(q),fetcher);
   assert.equal(answer.source,'generated');assert.match(answer.answer,[/AED 487/,/AED 115/,/AED 333/][i]);
   assert.equal(answer.cache,'miss');
 }
 assert.equal((await run(cache,post(' HOW  MUCH did I spend on coffee '),fetcher)).cache,'hit');
 assert.deepEqual(calls,questions);
 const modified=structuredClone(profile);modified.categories.coffee.amount+=100;
 assert.equal((await run(cache,post(questions[0]),async()=>response(replies[0]),{profile:modified})).cache,'miss');
});
test('context keeps follow-ups linked and resets on a new topic',()=>{
 const coffee=Fin.prepare('Coffee spending',profile).meta;
 const change=Fin.prepare('Why did that go up?',profile,coffee);
 assert.equal(change.input.verified.coffee_delta,'AED 115');
 const custom=Fin.prepare('What if I cut it by 25%?',profile,change.meta);
 assert.equal(custom.input.verified.new_surplus,'AED 2,894.75');
 assert.equal(custom.input.verified.freed,'AED 121.75');
 const other=Fin.prepare('And the same for delivery?',profile,custom.meta);
 assert.equal(other.input.verified.freed,'AED 205');
 assert.deepEqual(Fin.prepare('Compare that with restaurants',profile,coffee).meta.topics,['coffee','restaurants']);
 assert.equal(Fin.prepare('What if I set aside AED 825?',profile,coffee).input.verified.annual_deposits,'AED 9,900');
 assert.equal(Fin.prepare('What was my biggest expense?',profile,coffee).input.verified.largest_category,'Rent');
 assert.equal(Fin.prepare('How is my credit utilization?',profile,coffee).input.verified.credit_utilization,'34.2%');
});
test('follow-up cache respects the referenced category, validation runs on every hit',async t=>{
 const cache=dbCache(t),q='How much was that?',coffee=Fin.prepare('Coffee',profile).meta,food=Fin.prepare('Delivery',profile).meta;
 const first=await run(cache,post(q,coffee),async()=>response('You spent {{coffee_total}} on coffee.'));
 const second=await run(cache,post(q,food),async()=>response('Your delivery total was {{delivery_total}}.'));
 assert.match(first.answer,/487/);assert.match(second.answer,/820/);
 const damaged={get:async()=>({status:'ready',content:'{"answer":"AED 888","kind":"answer","topic":"coffee"}'})};
 assert.equal((await run(damaged,post(q,coffee),async()=>assert.fail())).source,'local');
});
test('rejects malformed inputs, cross-site requests, and likely identifiers before the model',async()=>{
 for(const s of ['Contact a@demo.test','my password is test','Card number 1111 2222 3333 4444','My OTP is 123456','my IBAN is something','01 23 456 789','a'.repeat(281)]){
   assert.equal(screen(s),'');assert.equal((await A.handle(post(s),env,null)).status,422);
 }
 assert.equal((await A.handle(post('coffee',{topics:['private'],value:0,mode:'review'}),env,null)).status,400);
 const bad=post('coffee');bad.headers.set('Origin','https://elsewhere.test');
 assert.equal((await A.handle(bad,env,null)).status,403);
 const fake=new Request('https://demo.test/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"question":"coffee","income":100000}'});
 assert.equal((await A.handle(fake,env,null)).status,400);
 const long=new Request(fake.url,{method:'POST',headers:{'Content-Type':'application/json'},body:'x'.repeat(2200)});
 assert.equal((await A.handle(long,env,null)).status,413);
 assert.equal((await A.handle(new Request(fake.url),env,null)).status,405);
});
test('untrusted syntax, advice, fiction, missing evidence, timeouts and missing key leave usable figures',async t=>{
 const cache=dbCache(t);
 for(const [i,s] of ['Your {{bogus}}.','{{coffee_total}} and AED 29','{{coffee_total}} <b>coffee</b>','You should invest {{coffee_total}}','Twenty more than {{coffee_total}}','Nothing to see here.',''].entries()){
   const res=await run(cache,post('Coffee '+i),async()=>{if(!s)throw Error('timeout');return response(s)});
   assert.equal(res.source,'local');assert.equal(res.rows[1][1],48700);assert.equal(res.answer,undefined);
 }
 const offline=await run(cache,post('Cut coffee by 25%'),async()=>assert.fail(),{env:{}});
 assert.equal(offline.source,'local');assert.equal(offline.rows.at(-1)[1],289475);
});
test('one concurrent request per key, bounded requests on the public demo, cached responses stay available',async t=>{
 const cache=dbCache(t);let calls=0;
 const f=async()=>{calls++;return response('You spent {{coffee_total}} on coffee.')};
 await Promise.all([run(cache,post('Coffee'),f),run(cache,post('Coffee'),f)]);
 assert.equal(calls,1);
 for(let i=1;i<=39;i++)assert.ok(await cache.acquireQuestion('ask:q'+i,Date.now()));
 assert.equal((await run(cache,post('Coffee total'),f)).status,'limited');
 assert.equal((await run(cache,post('Coffee'),f)).cache,'hit');
 assert.equal(calls,1);
});

test('building context resolves follow-ups and private merchant names stay outside generated inputs',async t=>{
 const prior={topics:['coffee'],mode:'review',value:0};
 const cache=dbCache(t);
 const q='Which coffee shop did I visit most?';
 for(const input of [q,'Which place did I visit most?','Which coffee merchant did I visit most?']){
   const prepared=Fin.prepare(input,profile,prior);
   assert.equal(prepared.input.verified.top_visits,'7');
   assert.doesNotMatch(JSON.stringify(prepared.input),/Starbucks|Costa Coffee|evidenceIds|aug-/);
 }
 const generated=await run(cache,post(q,prior),async(url,options)=>{
   assert.doesNotMatch(options.body,/Starbucks|Costa Coffee|evidenceIds|aug-/);
   return response('You visited {{top_place}} most often, with {{top_visits}} purchases.');
 });
 assert.equal(generated.source,'generated');
 assert.match(generated.answer,/Starbucks.*7/);
 assert.equal((await run(cache,post(q,prior),async()=>assert.fail())).cache,'hit');
 const fallback=await run(null,post(q,prior),async()=>assert.fail());
 assert.equal(fallback.source,'local');
 assert.match(fallback.answer,/Starbucks.*7/);
 assert.equal(Fin.prepare('Did I spend more than in July?',profile,prior).input.verified.coffee_delta,'AED 115');
});
test('simulator explanations use the same financial engine for every supported scenario',()=>{
 const engine=require('../bank-engine.js');
 for(const topic of ['coffee','delivery','restaurants','groceries','shopping','transport','entertainment','recurring']){
   const label=topic==='recurring'?'recurring expenses':profile.categories[topic].name;
   const prepared=Fin.prepare('What if I spent 21% less on '+label+'?',profile,{topics:[topic],mode:'review',value:0});
   assert.deepEqual(prepared.rows,engine.insight(profile,'cut',topic,21).rows);
 }
 assert.deepEqual(Fin.prepare('What if I set aside AED 500 each month?',profile).rows,engine.insight(profile,'save','all',500).rows);
});
