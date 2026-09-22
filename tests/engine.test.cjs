const { test } = require('node:test');
const assert = require('node:assert/strict');
const E = require('../engine.js');
const now = new Date(2026, 8, 22, 12).getTime();

test('market-to-restaurant loop preserves inventory and pays once per basket', () => {
  const s = E.fresh(now);
  assert.equal(E.act(s, 'deliver', {}, now).ok, false);
  E.act(s, 'buy', {}, now);
  assert.equal(s.coins, 220); assert.equal(s.baskets, 1);
  E.act(s, 'deliver', {}, now);
  assert.equal(s.coins, 280); assert.equal(s.baskets, 0); assert.equal(s.xp, 20);
  assert.equal(E.act(s, 'deliver', {}, now).ok, false);
  assert.equal(s.coins, 280);
});
test('unaffordable purchases cannot make the wallet negative', () => {
  const s = E.fresh(now); s.coins = 29;
  assert.equal(E.act(s, 'buy', {}, now).ok, false);
  assert.equal(s.coins, 29); assert.equal(s.baskets, 0);
});
test('daily gifts cannot be claimed twice, including after reload', () => {
  let s = E.fresh(now);
  assert.equal(E.act(s, 'gift', {}, now).ok, true);
  s = E.restore(JSON.parse(JSON.stringify(s)), now);
  assert.equal(E.act(s, 'gift', {}, now).ok, false);
  assert.equal(s.coins, 350); assert.equal(s.xp, 25);
});
test('quiz retries are allowed but only the first correct answer earns rewards', () => {
  const s = E.fresh(now);
  assert.equal(E.act(s, 'answer', { index: 0, answer: 2 }, now).incorrect, true);
  assert.equal(s.xp, 0);
  assert.equal(E.act(s, 'answer', { index: 0, answer: 0 }, now).ok, true);
  assert.equal(E.act(s, 'answer', { index: 0, answer: 0 }, now).ok, false);
  assert.equal(s.xp, 50); assert.equal(s.coins, 290);
  assert.equal(E.act(s, 'answer', { index: '__proto__', answer: 0 }, now).ok, false);
});
test('coffee requires a completed timer, persists across reload, and pays once', () => {
  let s = E.fresh(now);
  assert.equal(E.act(s, 'coffee', {}, now).ok, false);
  E.act(s, 'brew', {}, now);
  assert.equal(E.act(s, 'brew', {}, now+1000).ok, false);
  assert.equal(E.act(s, 'coffee', {}, now+14999).ok, false);
  s = E.restore(JSON.parse(JSON.stringify(s)), now+15000);
  assert.equal(E.act(s, 'coffee', {}, now+15000).ok, true);
  assert.equal(E.act(s, 'coffee', {}, now+15001).ok, false);
  assert.equal(s.coins, 270); assert.equal(s.xp, 10);
});
test('savings transfers conserve coins and reject invalid amounts', () => {
  const s = E.fresh(now);
  for(const amount of [-5,0,1.5,NaN,Infinity,'50',251]) assert.equal(E.act(s, 'deposit', {amount}, now).ok, false);
  E.act(s, 'deposit', {amount:100}, now);
  assert.equal(s.coins,150);assert.equal(s.savings,100);
  assert.equal(E.act(s, 'withdraw', {amount:101}, now).ok, false);
  E.act(s, 'withdraw', {amount:50}, now);
  assert.equal(s.coins+s.savings,250);assert.equal(s.coins,200);assert.equal(s.savings,50);
  assert.equal(E.badges(s).find(b=>b.title==='Little nest egg').earned,true,'earned savings badge survives withdrawals');
});
test('quest reward requires all tasks and cannot be replayed', () => {
  const s = E.fresh(now);
  assert.equal(E.act(s, 'quests', {}, now).ok, false);
  E.act(s, 'gift', {}, now); E.act(s, 'answer', {index:0,answer:0}, now); E.act(s, 'buy', {}, now); E.act(s, 'deliver', {}, now);
  assert.ok(E.quests(s).every(q=>q.done));
  assert.equal(E.act(s, 'quests', {}, now).ok, true);
  assert.equal(s.coins,600);assert.equal(s.xp,175);
  assert.equal(E.act(s, 'quests', {}, now).ok, false);
});
test('local calendar rollover resets daily quests and advances consecutive streaks', () => {
  const end = new Date(2026, 8, 30, 23, 59).getTime(), next = new Date(2026, 9, 1, 0, 1).getTime();
  const s=E.fresh(end);E.act(s,'gift',{},end);s.savings=100;
  E.rollDay(s,next);assert.equal(s.streak,2);assert.equal(s.daily.gift,false);assert.equal(s.savings,100);
  E.rollDay(s,next);assert.equal(s.streak,2);
  E.rollDay(s,new Date(2026,9,3,12).getTime());assert.equal(s.streak,1);
});
test('restoring malformed saves prevents invalid balances and duplicate progress', () => {
  const raw={...E.fresh(now),coins:-1,xp:'bad',savings:Infinity,baskets:1.2,visits:['hub','hub','fake'],daily:{day:E.dayKey(now),quiz:[0,0,100,'2'],gift:false},position:{x:-500,y:10000}};
  const s=E.restore(raw,now);assert.equal(s.coins,250);assert.equal(s.xp,0);assert.equal(s.savings,0);assert.equal(s.baskets,0);
  assert.deepEqual(s.visits,['hub']);assert.deepEqual(s.daily.quiz,[0]);assert.deepEqual(s.position,{x:22,y:545});
});
test('experience carries across levels', () => {
  const s=E.fresh(now);s.xp=175;const r=E.act(s,'answer',{index:0,answer:0},now);
  assert.equal(r.levelUp,true);assert.deepEqual(E.progress(s),{level:2,xp:25,target:200});
});
test('every building is reachable and every route segment stays on the road graph', () => {
  const destinations=['market','academy','coffee','hub','restaurant','savings','rewards'];
  for(const start of destinations)for(const end of destinations){
    const a=E.nodes[start],b=E.nodes[end],route=E.route({x:a[0],y:a[1]},{x:b[0],y:b[1]});
    assert.ok(route.length>=2);assert.deepEqual(route.at(-1),{x:b[0],y:b[1]});
    for(let i=1;i<route.length;i++){
      assert.ok(route[i].x===route[i-1].x||route[i].y===route[i-1].y,'walks orthogonally');
      const midpoint={x:(route[i].x+route[i-1].x)/2,y:(route[i].y+route[i-1].y)/2};assert.ok(E.nearest(midpoint).distance<0.001,'segment stays on a road');
    }
  }
});
test('arbitrary ground taps snap to the path network', () => {
  const route=E.route({x:220,y:395},{x:400,y:51});
  assert.ok(route.length); assert.ok(E.nearest(route.at(-1)).distance<0.001);
});
