'use strict';
const Data=require('./bank-data.js');
const Finance=require('./bank-engine.js');
const Quest=require('./quest-engine.js');
const VERSION='money-quest-ai-v3';
const CATEGORIES=['coffee','delivery','restaurants'];
const schemaObject=properties=>({type:'object',properties,required:Object.keys(properties),additionalProperties:false});
const string={type:'string'};
const packSchema=schemaObject({awareness_question:schemaObject({question:string}),mcq:schemaObject({question:string,choices:{type:'array',items:string,minItems:2,maxItems:4},correct_option_index:{type:'integer',minimum:0,maximum:3},explanation:string}),learning_card:schemaObject({title:string,text:string}),awareness_message:string,mission:schemaObject({title:string,description:string}),learning_point:string,explanation:string,next_topic:{type:'string',enum:CATEGORIES}});
const schema=schemaObject(Object.fromEntries(CATEGORIES.map(id=>[id,packSchema])));
const SYSTEM=`You create short personalized financial-awareness content for a banking game. Use only the verified aggregate context supplied. Create a pack for each requested category in one response. Keep every question to one sentence, every explanation/card to at most two short sentences, and each mission to one objective in the existing game (predict, inspect evidence or reflect). No advice, projections, recommendations, judgment, shame, or assumptions that high spending is bad. No invented financial facts. No merchant names or personal identifiers. Use curiosity, not financial advice. The awareness question MUST ask the customer to predict how much their monthly purchases totaled in the relevant category: the existing game presents numeric amount choices. Do not ask an open-ended patterns question. Include the relevant category and the phrase how much, total, or added up. Use the detected frequency or change pattern to shape the short reflection and MCQ. Never write a numerical value, percentage, currency amount, or a number spelled in words. Financial facts will be inserted by the backend: include the exact placeholder {{fact}} in learning_card.text and explanation. This placeholder becomes a complete verified sentence for that category. Do not use any other placeholder. MCQ choices must be distinct and have exactly one correct answer. Prefer personal spending awareness over generic literacy. Mission must be achievable by exploring the existing category and its transaction evidence. Return only the strict JSON. Titles under 55 characters, questions under 170, other text under 240. Avoid mentioning specific dates; the interface displays the statement period.`;
function safeContext(profile){return Quest.contentInput(profile);}
async function fingerprint(context,model){const bytes=new TextEncoder().encode(JSON.stringify({version:VERSION,model,context}));return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');}
function exactKeys(value,keys){if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).sort().join('|')!==[...keys].sort().join('|'))throw Error('schema');}
function text(value,max=240,requireFact=false,verifiedCount=''){
  if(typeof value!=='string'||!value.trim()||value.length>max||/[<>\u0000-\u001f]/.test(value))throw Error('text');
  // A model may echo the supplied count. Accept only the exact category-bound
  // fragment, then reject every remaining numeric value, including other counts.
  const withoutFact=(verifiedCount?value.replaceAll(verifiedCount,''):value).replaceAll('{{fact}}','');
  if(/[{}\p{N}%$€£]/u.test(withoutFact)||/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|dozen|hundred|thousand|million|half|quarter|double|triple|percent)\b/i.test(withoutFact))throw Error('untrusted_number');
  if(requireFact&&!value.includes('{{fact}}'))throw Error('missing_fact');
  return value.trim();
}
function validate(raw,profile){
  exactKeys(raw,CATEGORIES);const specs=Quest.questionSpecs(profile);
  return specs.map(spec=>{
    const p=raw[spec.category];exactKeys(p,['awareness_question','mcq','learning_card','awareness_message','mission','learning_point','explanation','next_topic']);
    exactKeys(p.awareness_question,['question']);exactKeys(p.mcq,['question','choices','correct_option_index','explanation']);exactKeys(p.learning_card,['title','text']);exactKeys(p.mission,['title','description']);
    const categoryLabel=spec.category==='restaurants'?'restaurant':profile.categories[spec.category].name.toLowerCase();
    const verifiedCount=`${spec.count} ${categoryLabel} purchases`;
    const question=text(p.awareness_question.question,170,false,verifiedCount);
    const word=spec.category==='restaurants'?'restaurant':spec.category;
    if(!question.toLowerCase().includes(word)||!/(how much|total|add(?:ed)? up)/i.test(question))throw Error('not_personalized');
    if(!Array.isArray(p.mcq.choices)||p.mcq.choices.length<2||p.mcq.choices.length>4||new Set(p.mcq.choices).size!==p.mcq.choices.length||!Number.isInteger(p.mcq.correct_option_index)||p.mcq.correct_option_index<0||p.mcq.correct_option_index>=p.mcq.choices.length||!CATEGORIES.includes(p.next_topic))throw Error('mcq');
    const fact=`${spec.count} ${categoryLabel} purchases totaled AED ${(spec.actual/100).toLocaleString('en')}.`;
    const render=(v,max=240,required=false)=>text(v,max,required,verifiedCount).replaceAll('{{fact}}',fact);
    return {...spec,title:render(p.learning_card.title,55),question,learning:render(p.learning_point),explanation:render(p.explanation,240,true),ai:{learning_card:{title:render(p.learning_card.title,55),text:render(p.learning_card.text,240,true)},mcq:{question:render(p.mcq.question,170),choices:p.mcq.choices.map(c=>render(c,100)),correct_option_index:p.mcq.correct_option_index,explanation:render(p.mcq.explanation)},awareness_message:render(p.awareness_message),mission:{title:render(p.mission.title,55),description:render(p.mission.description)},next_topic:p.next_topic}};
  });
}
function fallback(profile,reason='unavailable',hash=''){return {source:'demo',status:reason,fingerprint:hash,cache:'fallback',questions:Quest.questionSpecs(profile)};}
class SqlCache {
  constructor(db){this.db=db;}
  async get(key){return this.db.prepare('SELECT * FROM ai_cache WHERE key = ?').bind(key).first();}
  async acquire(key,now){const r=await this.db.prepare("INSERT INTO ai_cache (key,status,lease_until,retry_after,attempts,updated_at) VALUES (?, 'pending', ?, 0, 1, ?) ON CONFLICT(key) DO UPDATE SET status='pending',lease_until=excluded.lease_until,attempts=ai_cache.attempts+1,updated_at=excluded.updated_at WHERE ai_cache.status != 'ready' AND ai_cache.lease_until < ? AND ai_cache.retry_after <= ? AND ai_cache.attempts < 3 RETURNING key").bind(key,now+60000,now,now,now).first();return !!r;}
  async finish(key,content,status,now){await this.db.prepare('UPDATE ai_cache SET content=?,status=?,lease_until=0,retry_after=?,updated_at=? WHERE key=?').bind(content,status,status==='ready'?0:now+3600000,now,key).run();}
}
async function personalize({env,cache,fetcher=fetch,now=Date.now(),data=Data}){
  const profile=Finance.analyze(data),context=safeContext(profile),model=env.OPENAI_MODEL||'gpt-6-luna',hash=await fingerprint(context,model);
  if(!cache)return fallback(profile,'cache_unavailable',hash); // Never spend without durable cache protection.
  try{
    const cached=await cache.get(hash);
    if(cached?.status==='ready'&&cached.content){try{return {source:'live',status:'ready',fingerprint:hash,cache:'hit',questions:validate(JSON.parse(cached.content),profile)};}catch{return fallback(profile,'cached_content_invalid',hash);}}
    if(!env.OPENAI_API_KEY)return fallback(profile,'not_configured',hash);
    if(!await cache.acquire(hash,now))return fallback(profile,cached?.status==='pending'?'preparing':'retry_limited',hash);
  }catch{return fallback(profile,'cache_unavailable',hash);}
  try{
    const response=await fetcher('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:`Bearer ${env.OPENAI_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({model,store:false,reasoning:{effort:'none'},max_output_tokens:2600,instructions:SYSTEM,input:JSON.stringify(context),text:{format:{type:'json_schema',name:'money_quest',strict:true,schema}}}),signal:AbortSignal.timeout(25000)});
    if(!response.ok)throw Error('provider');
    const result=await response.json();if(result.status!=='completed')throw Error('incomplete');
    const rawText=(result.output||[]).flatMap(o=>o.content||[]).filter(c=>c.type==='output_text').map(c=>c.text).join('');
    if(rawText.length>18000)throw Error('size');
    const raw=JSON.parse(rawText),questions=validate(raw,profile);
    await cache.finish(hash,JSON.stringify(raw),'ready',now);
    return {source:'live',status:'ready',fingerprint:hash,cache:'miss',questions};
  }catch{
    try{await cache.finish(hash,null,'fallback',now);}catch{}
    return fallback(profile,'unavailable',hash);
  }
}
async function handle(request,env,cache){
  const url=new URL(request.url);
  if(url.pathname!=='/api/money-quest')return new Response('Not found',{status:404});
  if(request.method!=='GET'||url.search)return new Response('Unsupported request',{status:400});
  const origin=request.headers.get('Origin');if(origin&&origin!==url.origin)return new Response('Forbidden',{status:403});
  if(request.headers.get('Sec-Fetch-Site')==='cross-site')return new Response('Forbidden',{status:403});
  const result=await personalize({env,cache});
  return Response.json(result,{headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
module.exports={safeContext,fingerprint,validate,fallback,personalize,handle,SqlCache,VERSION};
