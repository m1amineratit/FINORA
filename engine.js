(function (root) {
  'use strict';
  const VERSION = 1;
  const BREW_MS = 15000;
  const QUIZZES = [
    { question: 'What helps you reach a savings goal?', answers: ['Save a small amount regularly', 'Spend every coin you earn', 'Never check your balance'], correct: 0, explanation: 'Small, regular contributions add up over time.' },
    { question: 'What is a budget?', answers: ['A list of things to buy', 'A plan for income and spending', 'A reward for shopping'], correct: 1, explanation: 'A budget helps you decide how to use the money you have.' },
    { question: 'Which is usually a need?', answers: ['A new game skin', 'A second pair of headphones', 'Food and drinking water'], correct: 2, explanation: 'Needs are essentials. Wants are the extras you can plan for.' }
  ];
  function dayKey(now = Date.now()) {
    const d = new Date(now);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function daily(now) { return { day: dayKey(now), gift: false, quiz: [], orders: 0, questClaimed: false }; }
  function fresh(now = Date.now()) {
    return { version: VERSION, coins: 250, xp: 0, savings: 0, baskets: 0, brewAt: null, visits: [], position: { x: 220, y: 395 }, daily: daily(now), streak: 1, lastDay: dayKey(now), lifetime: { quizzes: 0, orders: 0, coffee: 0, maxSavings: 0 }, muted: false };
  }
  const integer = (n, fallback = 0, max = 1000000000) => Number.isSafeInteger(n) && n >= 0 && n <= max ? n : fallback;
  const buildings = ['market', 'academy', 'coffee', 'hub', 'restaurant', 'savings', 'rewards'];
  function restore(raw, now = Date.now()) {
    const s = fresh(now);
    if (!raw || raw.version !== VERSION) return s;
    for (const key of ['coins', 'xp', 'savings', 'baskets']) s[key] = integer(raw[key], s[key]);
    s.brewAt = typeof raw.brewAt === 'number' && Number.isFinite(raw.brewAt) && raw.brewAt > 0 && raw.brewAt <= now + BREW_MS ? raw.brewAt : null;
    s.visits = Array.isArray(raw.visits) ? [...new Set(raw.visits.filter(x => buildings.includes(x)))] : [];
    s.streak = Math.max(1, integer(raw.streak, 1, 100000));
    s.lastDay = /^\d{4}-\d{2}-\d{2}$/.test(raw.lastDay) ? raw.lastDay : s.lastDay;
    s.muted = raw.muted === true;
    if (raw.position && Number.isFinite(raw.position.x) && Number.isFinite(raw.position.y)) s.position = { x: Math.max(22, Math.min(418, raw.position.x)), y: Math.max(35, Math.min(545, raw.position.y)) };
    if (raw.lifetime) for (const key of Object.keys(s.lifetime)) s.lifetime[key] = integer(raw.lifetime[key]);
    s.lifetime.maxSavings = Math.max(s.lifetime.maxSavings, s.savings);
    if (raw.daily && raw.daily.day === dayKey(now)) {
      s.daily = { day: dayKey(now), gift: raw.daily.gift === true, quiz: Array.isArray(raw.daily.quiz) ? [...new Set(raw.daily.quiz.filter(n => Number.isInteger(n) && n >= 0 && n < QUIZZES.length))] : [], orders: integer(raw.daily.orders), questClaimed: raw.daily.questClaimed === true };
    }
    rollDay(s, now);
    return s;
  }
  function rollDay(s, now = Date.now()) {
    const day = dayKey(now);
    if (s.daily.day !== day) s.daily = daily(now);
    if (s.lastDay !== day) {
      const yesterday = new Date(now); yesterday.setDate(yesterday.getDate() - 1);
      s.streak = s.lastDay === dayKey(yesterday) ? s.streak + 1 : 1;
      s.lastDay = day;
    }
  }
  function progress(s) { return { level: Math.floor(s.xp / 200) + 1, xp: s.xp % 200, target: 200 }; }
  function quests(s) {
    return [
      { id: 'gift', title: 'A gift to get you going', detail: 'Claim your gift at the Rewards Shop', building: 'rewards', done: s.daily.gift },
      { id: 'quiz', title: 'Learn something little', detail: 'Answer one question at the Academy', building: 'academy', done: s.daily.quiz.length > 0 },
      { id: 'order', title: 'From market to table', detail: 'Buy a basket, then deliver it to the Restaurant', building: s.baskets > 0 ? 'restaurant' : 'market', done: s.daily.orders > 0 }
    ];
  }
  function badges(s) { return [
    { title: 'Town explorer', detail: 'Visit all 7 buildings', earned: s.visits.length === 7, icon: 'compass' },
    { title: 'Curious mind', detail: 'Complete 3 quiz questions', earned: s.lifetime.quizzes >= 3, icon: 'book' },
    { title: 'Little nest egg', detail: 'Save 100 coins', earned: s.lifetime.maxSavings >= 100, icon: 'pig' },
    { title: 'Neighborhood chef', detail: 'Deliver 3 restaurant orders', earned: s.lifetime.orders >= 3, icon: 'utensils' }
  ]; }
  function act(s, action, payload = {}, now = Date.now()) {
    rollDay(s, now);
    const previousLevel = progress(s).level;
    let message = '', coins = 0, xp = 0;
    const fail = message => ({ ok: false, message });
    switch (action) {
      case 'visit':
        if (!buildings.includes(payload.id)) return fail('That building is unavailable.');
        if (!s.visits.includes(payload.id)) s.visits.push(payload.id);
        return { ok: true };
      case 'gift':
        if (s.daily.gift) return fail('Your next gift arrives tomorrow.');
        s.daily.gift = true; coins = 100; xp = 25; message = 'Daily gift collected!'; break;
      case 'buy':
        if (s.coins < 30) return fail('You need 30 coins for a produce basket.');
        s.coins -= 30; s.baskets++; message = 'Basket packed. Next stop: the Restaurant.'; break;
      case 'deliver':
        if (s.baskets < 1) return fail('Pick up a produce basket at the Market first.');
        s.baskets--; s.daily.orders++; s.lifetime.orders++; coins = 60; xp = 20; message = 'Order delivered. Fresh food, happy neighbors!'; break;
      case 'brew':
        if (s.brewAt !== null) return fail('Your coffee is already brewing.');
        s.brewAt = now + BREW_MS; message = 'Coffee is brewing. Come back in 15 seconds.'; break;
      case 'coffee':
        if (s.brewAt === null || now < s.brewAt) return fail('Your coffee is not ready yet.');
        s.brewAt = null; s.lifetime.coffee++; coins = 20; xp = 10; message = 'A fresh cup, on the house.'; break;
      case 'answer': {
        if (!Number.isInteger(payload.index) || payload.index < 0 || payload.index >= QUIZZES.length) return fail('Choose a valid question.');
        const q = QUIZZES[payload.index];
        if (!q || !Number.isInteger(payload.answer) || payload.answer < 0 || payload.answer >= q.answers.length) return fail('Choose an answer.');
        if (s.daily.quiz.includes(payload.index)) return fail('You have already earned this reward today.');
        if (q.correct !== payload.answer) return { ok: false, incorrect: true, message: 'Not quite. Try another answer.' };
        s.daily.quiz.push(payload.index); s.lifetime.quizzes++; coins = 40; xp = 50; message = q.explanation; break;
      }
      case 'deposit':
      case 'withdraw': {
        const amount = payload.amount;
        if (!Number.isSafeInteger(amount) || amount <= 0) return fail('Enter a whole number above zero.');
        const source = action === 'deposit' ? 'coins' : 'savings';
        const target = action === 'deposit' ? 'savings' : 'coins';
        if (s[source] < amount) return fail(action === 'deposit' ? 'You do not have enough coins.' : 'You do not have enough saved coins.');
        s[source] -= amount; s[target] += amount; s.lifetime.maxSavings = Math.max(s.lifetime.maxSavings, s.savings); message = action === 'deposit' ? 'A little closer to your goal.' : 'Coins moved back to your wallet.'; break;
      }
      case 'quests':
        if (s.daily.questClaimed) return fail('Today’s quest reward is already collected.');
        if (!quests(s).every(q => q.done)) return fail('Complete all three daily quests first.');
        s.daily.questClaimed = true; coins = 180; xp = 80; message = 'All daily quests complete!'; break;
      default: return fail('This action is unavailable.');
    }
    s.coins += coins; s.xp += xp;
    return { ok: true, message, coins, xp, levelUp: progress(s).level > previousLevel };
  }
  // The same graph draws the roads and routes the player, keeping movement on paths.
  const nodes = {
    n: [220, 40], nt: [220, 170], ne: [220, 200],
    tl: [30, 170], t1: [105, 170], t2: [154, 170], t3: [286, 170], t4: [335, 170], tr: [410, 170],
    ml: [30, 365], m1: [75, 365], m2: [154, 365], mc: [220, 365], m3: [286, 365], m4: [365, 365], mr: [410, 365],
    bl: [30, 523], b1: [108, 523], bc: [220, 523], b2: [333, 523], br: [410, 523], end: [220, 545],
    market: [105, 147], academy: [335, 147], coffee: [75, 330], hub: [220, 327], restaurant: [365, 330], savings: [108, 501], rewards: [333, 501]
  };
  const edges = [
    ['n','nt'], ['nt','ne'], ['tl','t1'], ['t1','t2'], ['t2','nt'], ['nt','t3'], ['t3','t4'], ['t4','tr'],
    ['tl','ml'], ['t2','m2'], ['t3','m3'], ['tr','mr'],
    ['ml','m1'], ['m1','m2'], ['m2','mc'], ['mc','m3'], ['m3','m4'], ['m4','mr'],
    ['ml','bl'], ['mc','bc'], ['mr','br'], ['bl','b1'], ['b1','bc'], ['bc','b2'], ['b2','br'], ['bc','end'],
    ['t1','market'], ['t4','academy'], ['m1','coffee'], ['mc','hub'], ['m4','restaurant'], ['b1','savings'], ['b2','rewards']
  ];
  function nearest(point) {
    let best;
    edges.forEach(([a, b], i) => {
      const [ax, ay] = nodes[a], [bx, by] = nodes[b];
      const t = Math.max(0, Math.min(1, ((point.x-ax)*(bx-ax)+(point.y-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2)));
      const p = { x: ax+t*(bx-ax), y: ay+t*(by-ay), edge: i };
      const d = Math.hypot(point.x-p.x, point.y-p.y);
      if (!best || d < best.distance) best = { ...p, distance: d };
    });
    return best;
  }
  function route(from, to) {
    const start = nearest(from), finish = nearest(to);
    if (start.edge === finish.edge) return [{x: start.x, y: start.y}, {x: finish.x, y: finish.y}];
    const points = { ...nodes, start: [start.x,start.y], finish: [finish.x,finish.y] };
    const links = [...edges, ...edges[start.edge].map(n => ['start',n]), ...edges[finish.edge].map(n => ['finish',n])];
    const adjacency = Object.fromEntries(Object.keys(points).map(n => [n, []]));
    for (const [a,b] of links) { const distance = Math.hypot(points[a][0]-points[b][0],points[a][1]-points[b][1]); adjacency[a].push([b,distance]); adjacency[b].push([a,distance]); }
    const distances = {start: 0}, previous = {}, pending = new Set(Object.keys(points));
    while (pending.size) {
      const current = [...pending].reduce((a,b) => (distances[a] ?? Infinity) < (distances[b] ?? Infinity) ? a : b);
      if (!Number.isFinite(distances[current])) return [];
      pending.delete(current);
      if (current === 'finish') break;
      for (const [next, weight] of adjacency[current]) if ((distances[next] ?? Infinity) > distances[current] + weight) { distances[next] = distances[current]+weight; previous[next] = current; }
    }
    const result = []; let current = 'finish';
    while (current) { result.unshift({x: points[current][0], y: points[current][1]}); current = previous[current]; }
    return result;
  }
  const api = { VERSION, BREW_MS, QUIZZES, fresh, restore, rollDay, dayKey, progress, quests, badges, act, nodes, edges, nearest, route };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TownEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
