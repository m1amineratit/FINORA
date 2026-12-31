const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const A=require('../ai-service.cjs'),D=require('../bank-data.js'),F=require('../bank-engine.js'),Q=require('../quest-engine.js');
const profile=F.analyze(D),env={OPENAI_API_KEY:'test-only',OPENAI_MODEL:'gpt-6-luna'};
function raw(){return Object.fromEntries(['coffee','delivery','restaurants'].map(category=>[category,{
 awareness_question:{question:'What do you think your '+category+' purchases added up to?'},
 mcq:{question:'What can your '+category+' total reveal?',choices:['The combined pattern of purchases.','Whether every purchase was worthwhile.'],correct_option_index:0,explanation:'Your total helps you notice the pattern.'},
 learning_card:{title:'Your '+category+' story',text:'{{fact}} Does the total match your impression?'},
 awareness_message:'Discover how your '+category+' purchases add up.',
 mission:{title:'Explore your '+category+' story',description:'Inspect the transactions behind your category total.'},
 learning_point:'Your purchase history gives context to your impression.',
 explanation:'{{fact}} Compare the total with your prediction.',
 next_topic:'delivery'
}]))}
function database(t){const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync(path.join(__dirname,'../drizzle/0000_light_fabian_cortez.sql'),'utf8'));t.after(()=>db.close());return {prepare(sql){return {bind(...args){return {async first(){return db.prepare(sql).get(...args)||null},async run(){return db.prepare(sql).run(...args)}}}}}}}
function fetcher(counter,candidate=raw()){return async(url,options)=>{counter.calls++;counter.body=JSON.parse(options.body);return Response.json({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify(candidate)}]}]});};}
test('allowlist uses verified aggregate data without identity, merchants, evidence or account values',()=>{
 const c=A.safeContext(profile);assert.deepEqual(c,Q.contentInput(profile));assert.equal(c.monthly_expenses,9227);assert.equal(c.monthly_surplus,2773);assert.equal(c.categories.coffee.amount,487);assert.equal(c.categories.coffee.transaction_count,17);assert.equal(c.categories.coffee.previous_month,372);assert.equal(c.savings_rate,23.11);
 const json=JSON.stringify(c);for(const forbidden of ['Adam','Hassan','Starbucks','4821','6384','aug-','merchant','evidenceIds','transactions','customer','account','card'])assert.equal(json.includes(forbidden),false,forbidden);
});
test('fingerprint is stable, changes with financial context/model, ignores identity',async()=>{
 const context=A.safeContext(profile),hash=await A.fingerprint(context,env.OPENAI_MODEL);
 assert.equal(hash,await A.fingerprint(A.safeContext(F.analyze({...D,customer:{firstName:'Other'}})),env.OPENAI_MODEL));
 assert.notEqual(hash,await A.fingerprint({...context,monthly_income:13000},env.OPENAI_MODEL));
 assert.notEqual(hash,await A.fingerprint(context,'other-model'));assert.equal(hash.length,64);
});
test('strict output attaches trusted amounts and evidence; no model numbers are accepted',()=>{
 const q=A.validate(raw(),profile)[0];assert.equal(q.actual,48700);assert.match(q.explanation,/17 coffee purchases totaled AED 487/);assert.deepEqual(q.evidenceIds,profile.categories.coffee.evidenceIds);assert.equal(q.ai.mcq.correct_option_index,0);
 for(const value of ['You spent AED 999.','You spent seventeen dirhams.','You spent ٤٨٧.','{{amount}}','<script>bad</script>']){
 const candidate=raw();candidate.coffee.awareness_message=value;assert.throws(()=>A.validate(candidate,profile));}
 const unknown=raw();unknown.coffee.balance=1;assert.throws(()=>A.validate(unknown,profile));
 const noFact=raw();noFact.coffee.explanation='A general lesson.';assert.throws(()=>A.validate(noFact,profile));
 const badChoice=raw();badChoice.delivery.mcq.correct_option_index=3;assert.throws(()=>A.validate(badChoice,profile));
 const count=raw();count.coffee.awareness_message='Your 17 coffee purchases have a story.';assert.doesNotThrow(()=>A.validate(count,profile));count.coffee.awareness_message='Your 18 coffee purchases have a story.';assert.throws(()=>A.validate(count,profile));
});
test('one strict provider request generates every pack; reopening uses durable cache',async t=>{
 const db=database(t),counter={calls:0},fetch=fetcher(counter),cache=new A.SqlCache(db);
 const first=await A.personalize({env,cache,fetcher:fetch});assert.equal(first.source,'live');assert.equal(first.cache,'miss');
 const again=await A.personalize({env,cache:new A.SqlCache(db),fetcher:fetch});assert.equal(again.cache,'hit');assert.equal(counter.calls,1);
 assert.equal(counter.body.store,false);assert.equal(counter.body.text.format.strict,true);assert.equal(counter.body.model,'gpt-6-luna');assert.equal(first.questions.length,3);
 assert.equal((await cache.get(first.fingerprint)).attempts,1);assert.equal(JSON.stringify(first).includes('test-only'),false);
});
test('simultaneous launches acquire one atomic generation lease',async t=>{
 const db=database(t),counter={calls:0};let release,entered;
 const held=new Promise(resolve=>release=resolve),started=new Promise(resolve=>entered=resolve);
 const fetch=async(...args)=>{entered();await held;return fetcher(counter)(...args)};
 const first=A.personalize({env,cache:new A.SqlCache(db),fetcher:fetch});await started;
 const others=await Promise.all(Array.from({length:5},()=>A.personalize({env,cache:new A.SqlCache(db),fetcher:fetch})));
 assert.ok(others.every(r=>r.status==='preparing'&&r.questions.length===3));release();assert.equal((await first).source,'live');assert.equal(counter.calls,1);
 const after=await A.personalize({env,cache:new A.SqlCache(db),fetcher:fetch});assert.equal(after.cache,'hit');assert.equal(counter.calls,1);
});
test('provider failures are cooled down and capped at three calls per fingerprint',async t=>{
 const cache=new A.SqlCache(database(t));let calls=0;const fetch=async()=>{calls++;return new Response('quota exhausted',{status:429})};
 for(let i=0;i<4;i++){const now=1000000+i*3600001;const result=await A.personalize({env,cache,fetcher:fetch,now});assert.equal(result.source,'demo');assert.equal(result.questions[0].actual,48700);}
 assert.equal(calls,3);
});
test('invalid JSON, invalid financial values and network failure preserve the game',async t=>{
 for(const mode of ['json','number','network']){
 const cache=new A.SqlCache(database(t));let calls=0;
 const fetch=async()=>{calls++;if(mode==='network')throw Error('network');if(mode==='json')return Response.json({status:'completed',output:[{content:[{type:'output_text',text:'{'}]}]});const v=raw();v.coffee.explanation='{{fact}} You spent AED 999.';return fetcher({calls:0},v)('',{body:'{}'});};
 const result=await A.personalize({env,cache,fetcher:fetch,now:1000});assert.equal(result.source,'demo');assert.equal(result.questions[0].ai.mcq.choices.length,3);
 await A.personalize({env,cache,fetcher:fetch,now:2000});assert.equal(calls,1);
 }
});
test('no API key or durable cache means no paid request',async t=>{
 let calls=0;const fetch=async()=>{calls++;throw Error('unexpected')};
 assert.equal((await A.personalize({env:{},cache:new A.SqlCache(database(t)),fetcher:fetch})).status,'not_configured');
 assert.equal((await A.personalize({env,cache:null,fetcher:fetch})).status,'cache_unavailable');assert.equal(calls,0);
});
test('endpoint refuses injected context, methods and cross-origin calls',async()=>{
 for(const [request,status]of [[new Request('https://demo.test/api/money-quest?income=1'),400],[new Request('https://demo.test/api/money-quest',{method:'POST',body:'{}'}),400],[new Request('https://demo.test/api/money-quest',{headers:{Origin:'https://other.test'}}),403],[new Request('https://demo.test/api/money-quest',{headers:{'Sec-Fetch-Site':'cross-site'}}),403]]){
 assert.equal((await A.handle(request,env,null)).status,status);}
 const response=await A.handle(new Request('https://demo.test/api/money-quest'),{},null);
 assert.equal(response.status,200);assert.equal(response.headers.get('Cache-Control'),'no-store');assert.equal((await response.json()).questions[0].actual,48700);
});
test('pattern selection follows actual transaction frequency instead of a fixed coffee assumption',()=>{
 const p=structuredClone(profile);p.categories.coffee.count=2;p.categories.delivery.count=18;
 assert.equal(F.detect(p)[0].category,'delivery');
});

test('scenario deltas in fils leave the original ledger intact',()=>{
 const before=JSON.stringify(profile);
 for(const [id,expected] of [['coffee',287040],['delivery',293700],['recurring',376260]])assert.equal(F.insight(profile,'cut',id,20).rows.at(-1)[1],expected);
 assert.equal(F.insight(profile,'save','all',500).rows.at(-1)[1],600000);
 assert.equal(JSON.stringify(profile),before);
 for(const bad of [-1,0,101,0.2])assert.throws(()=>F.insight(profile,'cut','coffee',bad))
});
test('guide restricts tool paths and uses offline results',async t=>{
 const cache=new A.SqlCache(database(t));let calls=0;
 const run=path=>A.companion('/api/guide/'+path,env,cache,async()=>{calls++;throw Error()});
 for(const bad of ['execute/all/0','cut/customer/20','cut/coffee/200','summary/all/0/extra'])assert.equal((await run(bad)).status,400);
 assert.equal((await (await run('cut/coffee/25')).json()).guide,null);assert.equal(calls,0);
 for(let i=0;i<2;i++)assert.equal((await (await run('cut/coffee/20')).json()).rows[3][1],287040);
 assert.equal(calls,1)
});
test('guide sends a minimal result, validates model selection and caches it',async t=>{
 const cache=new A.SqlCache(database(t));let calls=0;
 const run=()=>A.companion('/api/guide/category/delivery/0',env,cache,async(_,options)=>{
 calls++;const req=JSON.parse(options.body);assert.doesNotMatch(req.input,/Adam|merchant|evidence|customer|Deliveroo|income|card/i);
 const guide={why:'Delivery totals bring separate purchases together.',topic:'delivery',explanation:'comparison',reflection:req.text.format.schema.properties.reflection.enum[0]};
 return Response.json({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify(guide)}]}]})});
 for(let i=0;i<2;i++)assert.equal((await (await run()).json()).guide.topic,'delivery');
 assert.equal(calls,1)
});
test('adaptive selection follows missed answers and skips completed lessons',()=>{
 const qs=Q.questionSpecs(profile),s=Q.fresh();
 assert.equal(Q.recommend(qs,s,'restaurants'),qs[2]);
 s.read.push(qs[0].id);s.answers[qs[0].id]=25000;
 assert.equal(Q.recommend(qs,s,'restaurants'),qs[1]);
 s.answers[qs[0].id]=48700;assert.equal(Q.recommend(qs,s,'restaurants'),qs[2])
});
