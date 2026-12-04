'use strict';
// ============================================================
//  EXTRA SYSTEMS 2 — reviews, plumber partners, product designer, forecast,
//  promotions, districts, construction, inspectors, neighbours, regulars,
//  family & worker events, more rivals, spying, trade fair, museum, duel
// ============================================================

// ---------- data ----------
const REVIEWERS = ['@shataf_lover', '@abu_fahd88', '@clean_queen', '@plumber_pro', '@bathroom_guru', '@umm_yousef', '@techie_tariq', '@sara.home', '@hajj_sameer', '@dana_designs'];
const REGULARS = [
  {id: 'khalil', kind: 'basic', skin: '#c68a5e', shirt: '#6d4c41', pants: '#3e2723', hair: '#cfcfcf', grumpy: true},
  {id: 'ahmad', kind: 'basic', skin: '#e0ac83', shirt: '#7a2d3a', pants: '#37474f', scarf: '#7a2d3a', bargain: true},
  {id: 'sami', kind: 'chrome', skin: '#f1c9a5', shirt: '#1565c0', pants: '#263238', hair: '#1b1b1b'},
  {id: 'mahmoud', kind: 'gold', skin: '#a86b43', shirt: '#fafafa', pants: '#fafafa', scarf: '#ffffff'},
  {id: 'layla', kind: 'chrome', skin: '#f5d6bb', shirt: '#00897b', pants: '#37474f', scarf: '#2d6a4f'},
  {id: 'kareem', kind: 'basic', skin: '#e0ac83', shirt: '#f39c12', pants: '#1b2631', hair: '#3b2416'},
];
const PARTNERS = {fahd: {cost: 300, rate: .05}, nabil: {cost: 600, rate: .08}, rami: {cost: 1000, rate: .11}};
const COMMISSION = 0.15;
const DESIGN_OPTS = {
  color: ['white', 'black', 'gold', 'rose', 'blue'],
  nozzle: {std: [1, 1], rain: [1.15, 1.06], jet: [1.25, 1.1], massage: [1.4, 1.14]},
  hose: {s12: [1, 1], s15: [1.05, 1.03], s20: [1.1, 1.05]},
  material: {plastic: [.9, .95, 1.2], steel: [1, 1, 1], brass: [1.3, 1.12, .7]},
};
const DESIGN_COST = 500;
const COLOR_HEX = {white: '#f4f6f8', black: '#26292d', gold: '#e3b23c', rose: '#e8a0a8', blue: '#4a90d9'};
const NEIGH = {falafel: {cost: 150}, barber: {cost: 120}};
const FAMILY = ['cousin', 'uncle', 'auntie', 'nephew'];
const RIVALS2 = {fancy: {day: 10, hardDay: 6}, copy: {day: 15, hardDay: 9}};
const EXHIBITS = [
  {id: 'plastic1', kind: 'basic', col: '#cfe3f5', test: () => S.sold >= 10},
  {id: 'brass50', kind: 'chrome', col: '#b5873a', test: () => S.sold >= 100},
  {id: 'copper', kind: 'chrome', col: '#c46a3c', test: () => S.earned >= 10000},
  {id: 'marble', kind: 'basic', col: '#eceae4', test: () => S.stats.contracts >= 5},
  {id: 'palace', kind: 'gold', col: '#ffcf33', test: () => S.stats2.vips >= 3},
  {id: 'space', kind: 'smart', col: '#90a4ae', test: () => S.research.done.length >= 6},
  {id: 'champion', kind: 'gold', col: '#ffd700', test: () => S.trophies.some(x => x.place === 1)},
  {id: 'inspector', kind: 'chrome', col: '#7fb3d5', test: () => S.certs >= 3},
];
const TOWER_N = 4;
const FAIR_EVERY = 15;
const DUEL_DAYS = 7;

// districts — new branch locations with their own 3D scenes
BRANCHES.push({id: 'mall', cost: 12000, rent: 140, demand: 65}, {id: 'airport', cost: 20000, rent: 220, demand: 110});
// weather & inspections now come from the forecast / inspector systems
for(const e of ['rain', 'sand', 'inspection']){ const i = EVENT_LIST.indexOf(e); if(i >= 0) EVENT_LIST.splice(i, 1); }
if(!MODES.includes('duel')) MODES.push('duel');

// ---------- state ----------
function extra2Defaults(){
  return {
    reviews: [], regs: {}, partners: [], design: null, trend: 'white', forecast: null,
    promo: {freeHose: false, loyalty: false, flashUntil: 0, flashOrig: null, flashDay: 0},
    tower: null, towerNext: 5, certs: 0, lastInspect: 0, neigh: {falafel: {lvl: 0, until: 0}, barber: {lvl: 0, until: 0}},
    wev: null, rivals2: {fancy: {open: false, strength: .3, bought: false}, copy: {open: false, strength: .3, bought: false, seen: 0}},
    spyDay: -9, fair: null, trophies: [], museum: [], radio: false, duel: null,
    arcade: {qc: 0, drive: 0},
  };
}
function ensureExtras2(s){
  const d = extra2Defaults();
  for(const k in d) if(s[k] === undefined) s[k] = d[k];
  for(const r of REGULARS) if(!s.regs[r.id]) s.regs[r.id] = {happy: 0, visits: 0, loyal: false};
  if(!s.forecast) s.forecast = [1, 2, 3].map(i => genWx(s.day + i));
  if(s.mode === 'duel' && !s.duel){
    s.duel = {p2money: 300, p1sales: 0, p2sales: 0, price: {basic: 9.5, chrome: 36}, strength: .5, done: false};
    s.rival.open = true; s.rival.strength = .5;
  }
  if(s.mode === 'duel') s.rival.price = Object.assign({}, s.duel.price);
}
function genWx(day){
  const se = seasonOf(day), r = Math.random();
  const p = {winter: [.35, 0], summer: [0, .22], spring: [.12, .03], autumn: [.1, .08], ramadan: [.05, .05]}[se];
  return r < p[0] ? 'rain' : r < p[0] + p[1] ? 'sand' : 'clear';
}
ensureExtras2(S);

// ---------- helpers ----------
const money = (v, kind = 'revenue') => { S.money += v; S.earned += v; S.today[kind] += v; };
const designStats = d => {
  if(!d) return {cost: 1, appeal: 1, brk: 1};
  const n = DESIGN_OPTS.nozzle[d.nozzle], h = DESIGN_OPTS.hose[d.hose], m = DESIGN_OPTS.material[d.material];
  let appeal = n[1] * h[1] * m[1] * (d.color === S.trend ? 1.08 : 1);
  const cp = S.rivals2 && S.rivals2.copy.open && !S.rivals2.copy.bought ? S.rivals2.copy.strength : 0;
  appeal = 1 + (appeal - 1) * (1 - cp * 0.8);
  return {cost: n[0] * h[0] * m[0], appeal, brk: m[2]};
};
const rival2Active = id => S.rivals2[id].open && !S.rivals2[id].bought;
const rival2Cost = id => Math.round(8000 + S.rivals2[id].strength * 15000);
const fairToday = () => S.day >= FAIR_EVERY && S.day % FAIR_EVERY === 0;
const isDuel = () => S.mode === 'duel' && S.duel;

// ---------- modifiers ----------
const _computeMods = computeMods;
computeMods = function(){
  _computeMods();
  const m = MOD;
  // product designer
  if(S.design){
    const ds = designStats(S.design), k = S.design.base;
    m.material[k] *= ds.cost; m.willingK[k] = (m.willingK[k] || 1) * ds.appeal; m.breakRate *= 1 + (ds.brk - 1) * 0.5;
  }
  // promotions
  if(S.promo.freeHose) m.entry *= 1.08;
  if(S.promo.loyalty){ m.entry *= 1.04; m.willing *= 1.03; }
  if(S.promo.flashUntil > absTime()) m.entry *= 1.5;
  // neighbours
  for(const id in NEIGH){ const n = S.neigh[id]; if(n.until >= S.day) m.ped *= 1.12; if(n.lvl >= 3) m.ped *= 1.03; }
  // loyal regulars bring friends
  m.ped *= 1 + 0.03 * Object.values(S.regs).filter(r => r.loyal).length;
  // more rivals
  if(rival2Active('fancy')){ const s = S.rivals2.fancy.strength * 0.35; m.willingK.gold = (m.willingK.gold || 1) * (1 - s); m.willingK.smart = (m.willingK.smart || 1) * (1 - s); }
  if(rival2Active('copy')) m.entry *= 1 - S.rivals2.copy.strength * 0.2;
  for(const id in RIVALS2) if(S.rivals2[id].bought) m.entry *= 1.03;
  // family & sick workers
  const wm = m.workerMult, ma = m.moodAdj;
  m.workerMult = w => w.sick ? 0 : wm(w);
  m.moodAdj = (w, f) => ma(w, f) + (w.fam && w.mood < 50 ? 4 : 0);
  // duel: the rival is player 2
  if(isDuel()){ m.rivalDay = 1; m.rivalGrowth = 0; }
};

// ---------- reviews ----------
function addReview(good, key, who){
  const r = {who: who || pick(REVIEWERS), stars: good ? 4 + (Math.random() < .5 ? 1 : 0) : 1 + (Math.random() < .4 ? 1 : 0), key, day: S.day, viral: Math.random() < 0.05};
  S.reviews.unshift(r); if(S.reviews.length > 30) S.reviews.pop();
  if(r.viral){
    S.rep = clamp(S.rep + (good ? 0.15 : -0.15), 1, 5);
    toast((good ? '📱🔥 ' : '📱💀 ') + t('rv_viral', {w: r.who}), !good);
  }
}

// ---------- plumber partners ----------
function signPartner(id){ if(S.partners.includes(id) || !spend(PARTNERS[id].cost)) return; S.partners.push(id); log(t('log_partner', {n: t('pl_' + id)})); renderAll(); }
function dropPartner(id){ S.partners = S.partners.filter(x => x !== id); renderAll(); }
function partnerJobs(){
  for(const id of S.partners){
    if(Math.random() > PARTNERS[id].rate) continue;
    const k = ['chrome', 'basic', 'gold', 'smart'].find(x => S.store[x] > 0); if(!k) continue;
    const q = Math.min(S.store[k], 1 + Math.floor(Math.random() * 3));
    S.store[k] -= q; S.sold += q;
    const gross = q * S.price[k] + 20, com = gross * COMMISSION;
    money(gross - com, 'installs');
    log(t('log_partner_job', {n: t('pl_' + id), q, p: t('p_' + k), m: fmt(gross - com), c: fmt(com)}));
  }
}

// ---------- product designer ----------
function launchDesign(d){
  if(!d.name || !spend(DESIGN_COST)) return false;
  S.design = Object.assign({}, d);
  log(t('log_design', {n: d.name})); toast('🎨 ' + t('log_design', {n: d.name})); celebrate(2);
  if(rival2Active('copy')) S.rivals2.copy.strength = clamp(S.rivals2.copy.strength + 0.05, 0.1, 0.8);
  renderAll(); return true;
}

// ---------- promotions ----------
function toggleFreeHose(){ S.promo.freeHose = !S.promo.freeHose; renderAll(); }
function buyLoyalty(){ if(S.promo.loyalty || !spend(250)) return; S.promo.loyalty = true; log(t('log_loyalty')); renderAll(); }
function flashSale(){
  if(S.promo.flashDay === S.day || S.promo.flashUntil > absTime() || !isOpen()) return;
  S.promo.flashOrig = Object.assign({}, S.price); S.promo.flashDay = S.day; S.promo.flashUntil = absTime() + 2;
  for(const k of KINDS) S.price[k] = +(S.price[k] * 0.8).toFixed(2);
  toast('⚡ ' + t('log_flash')); log(t('log_flash')); renderAll();
}
function updateFlash(){
  if(S.promo.flashOrig && S.promo.flashUntil <= absTime()){
    for(const k of KINDS) S.price[k] = S.promo.flashOrig[k];
    S.promo.flashOrig = null; log(t('log_flash_end')); renderAll();
  }
}

// ---------- regulars ----------
function spawnRegular(){
  const home = REGULARS.filter(r => !people.some(p => p.regular === r.id));
  if(!home.length) return;
  const r = pick(home);
  people.push(makePed(-1, {regular: r.id, x: DOOR_X + 280, willEnter: true, plumber: false, skin: r.skin, shirt: r.shirt, pants: r.pants, hair: r.hair || '#222222', scarf: r.scarf || null}));
}
function regularVerdict(p, bought){
  const R = REGULARS.find(r => r.id === p.regular), st = S.regs[R.id];
  st.visits++;
  const k = p.carry || p.kind;
  const fair = k && S.price[k] <= S.market[k] * (R.bargain ? 0.97 : 1.06);
  const happy = bought && fair && S.clean >= 50;
  st.happy = clamp(st.happy + (happy ? 1 : -1) + (S.promo.loyalty && happy ? 1 : 0), -5, 10);
  think(p, `rg_${R.id}_${R.grumpy ? 'grumble' + (1 + Math.floor(Math.random() * 3)) : happy ? 'ok' : 'bad'}`, {}, 3);
  if(!st.loyal && st.happy >= 5){ st.loyal = true; money(100); toast('💚 ' + t('log_loyal', {n: t('rg_' + R.id)})); log(t('log_loyal', {n: t('rg_' + R.id)})); }
  if(st.loyal && st.happy <= -2){ st.loyal = false; toast('💔 ' + t('log_unloyal', {n: t('rg_' + R.id)}), true); }
}

// ---------- inspections ----------
function spawnInspector(){
  S.lastInspect = S.day;
  people.push(makePed(1, {inspector: true, x: DOOR_X - 300, willEnter: true, plumber: false, skin: '#e0ac83', shirt: '#455a64', pants: '#263238', hair: '#111111', scarf: null}));
  toast('🕵️ ' + t('insp_coming'));
}
function inspect(p){
  const pass = S.clean >= 60 && S.returns.length <= 6 && (!S.yesterday || S.yesterday.defects <= 10);
  if(pass){ S.certs++; S.rep = clamp(S.rep + 0.1, 1, 5); think(p, 'th_insp_pass', {}, 3); toast('📜 ' + t('log_insp_pass')); log(t('log_insp_pass')); Sound.play('ach'); }
  else { const fine = S.mode === 'hard' ? 400 : 200; S.money -= fine; S.rep = clamp(S.rep - 0.2, 1, 5); think(p, 'th_insp_fail', {}, 3); toast('📋 ' + t('log_insp_fail', {p: fmt(fine)}), true); log(t('log_insp_fail', {p: fmt(fine)})); }
  leaveStore(p);
}

// ---------- neighbours ----------
function jointPromo(id){ const n = S.neigh[id]; if(n.until >= S.day || !spend(NEIGH[id].cost)) return; n.until = S.day + 1; n.lvl++; log(t('log_neigh', {n: t('nb_' + id)})); renderAll(); }

// ---------- family & worker events ----------
function hireFamily(fi){
  const f = S.factories[fi];
  if(!f.owned || f.workers.length >= MAX_WORKERS || !spend(Math.round(hireCost(fi) * 0.5))) return;
  const w = newWorker(); w.fam = pick(FAMILY); w.mood = 85; initWorker(w); f.workers.push(w);
  log(t('log_family', {r: t('fam_' + w.fam), n: WORKER_NAMES[w.n][L()], f: t('f' + (fi + 1))})); renderAll();
}
function findWorker(e){ const f = S.factories[e.fi]; return f && f.workers.find(w => w.n === e.n); }
function giveGift(){
  const e = S.wev; if(!e || e.type !== 'wedding' || !spend(100)) return;
  const w = findWorker(e); if(w) w.mood = clamp(w.mood + 30, 0, 100);
  S.factories[e.fi].workers.forEach(x => x.mood = clamp(x.mood + 8, 0, 100));
  log(t('log_gift', {n: WORKER_NAMES[e.n][L()]})); S.wev = null; renderAll();
}
function skipGift(){ const e = S.wev; if(!e) return; const w = findWorker(e); if(w) w.mood = clamp(w.mood - 20, 0, 100); S.wev = null; renderAll(); }
function rollWorkerEvent(){
  S.factories.forEach(f => f.workers.forEach(w => { w.sick = 0; }));
  if(S.wev && S.wev.type === 'wedding') skipGift();
  S.wev = null;
  if(S.day < 3 || Math.random() > 0.3) return;
  const owned = S.factories.map((f, i) => i).filter(i => S.factories[i].owned && S.factories[i].workers.length);
  if(!owned.length) return;
  const fi = pick(owned), f = S.factories[fi];
  let type = Math.random() < .4 ? 'wedding' : Math.random() < .55 ? 'sick' : 'quit';
  const unhappy = f.workers.filter(w => w.mood < 40 && !w.fam);
  if(type === 'quit' && (!unhappy.length || f.workers.length <= 1)) type = 'sick';
  const w = type === 'quit' ? pick(unhappy) : pick(f.workers);
  const nm = WORKER_NAMES[w.n][L()];
  if(type === 'wedding'){ S.wev = {type, fi, n: w.n, day: S.day}; toast('💍 ' + t('wev_wedding', {n: nm})); }
  if(type === 'sick'){ w.sick = 1; toast('🤒 ' + t('wev_sick', {n: nm, f: t('f' + (fi + 1))})); log(t('wev_sick', {n: nm, f: t('f' + (fi + 1))})); }
  if(type === 'quit'){
    f.workers.splice(f.workers.indexOf(w), 1);
    if(rivalActive()) S.rival.strength = clamp(S.rival.strength + 0.06, 0.1, 0.8);
    toast('🚪 ' + t('wev_quit', {n: nm}), true); log(t('wev_quit', {n: nm}));
  }
}

// ---------- more rivals ----------
function rival2Ad(id){ if(!rival2Active(id) || !spend(400)) return; S.rivals2[id].strength = clamp(S.rivals2[id].strength - 0.12, 0.1, 0.8); log(t('log_counterad')); renderAll(); }
function buyRival2(id){ if(!rival2Active(id) || !spend(rival2Cost(id))) return; S.rivals2[id].bought = true; S.rep = clamp(S.rep + 0.2, 1, 5); toast('🏆 ' + t('log_buy_r2', {n: t('r2_' + id)})); log(t('log_buy_r2', {n: t('r2_' + id)})); celebrate(3); renderAll(); }
function rivals2Daily(){
  for(const id in RIVALS2){
    const r = S.rivals2[id], openDay = S.mode === 'hard' ? RIVALS2[id].hardDay : RIVALS2[id].day;
    if(!r.open && S.day >= openDay && !isDuel()){ r.open = true; toast('🏪 ' + t('log_r2_open', {n: t('r2_' + id)}), true); log(t('log_r2_open', {n: t('r2_' + id)})); }
    if(rival2Active(id)) r.strength = clamp(r.strength + 0.03 - (S.rep - 3) * 0.03, 0.1, 0.8);
  }
  const c = S.rivals2.copy;
  if(rival2Active('copy') && S.research.done.length > c.seen){ c.strength = clamp(c.strength + 0.05, 0.1, 0.8); toast('🐒 ' + t('log_copied'), true); }
  c.seen = S.research.done.length;
}

// ---------- spying ----------
function spy(){
  if(S.day - S.spyDay < 3 || !spend(500)) return;
  S.spyDay = S.day;
  if(Math.random() < 0.55){
    const avail = Object.keys(TECH).filter(techAvailable);
    if(avail.length){
      const id = pick(avail); S.research.done.push(id);
      if(S.research.current && S.research.current.id === id) S.research.current = null;
      toast('🕶️ ' + t('log_spy_tech', {r: t('tech_' + id)})); log(t('log_spy_tech', {r: t('tech_' + id)}));
    } else {
      S.rival.strength = clamp(S.rival.strength - 0.1, 0.1, 0.8);
      for(const id in RIVALS2) S.rivals2[id].strength = clamp(S.rivals2[id].strength - 0.1, 0.1, 0.8);
      toast('🕶️ ' + t('log_spy_plans')); log(t('log_spy_plans'));
    }
  } else {
    S.money -= 500; S.rep = clamp(S.rep - 0.3, 1, 5);
    toast('🚨 ' + t('log_spy_caught'), true); log(t('log_spy_caught'));
  }
  renderAll();
}

// ---------- construction projects ----------
function newTower(){
  const kinds = KINDS.filter(k => S.factories[factoryOf(k)].owned && (k !== 'gold' || goldUnlocked()));
  const kind = pick(kinds.filter(k => k !== 'basic').length ? kinds.filter(k => k !== 'basic') : kinds);
  const n = {basic: 150, chrome: 90, gold: 40, smart: 30}[kind] + Math.floor(Math.random() * 4) * 10;
  S.tower = {name: Math.floor(Math.random() * TOWER_N), kind, n, stage: 'bid', bid: null, start: S.day, due: 0, delivered: 0};
  toast('🏗️ ' + t('log_tower_new', {n: t('tw_' + S.tower.name), q: n, p: t('p_' + kind)}));
  log(t('log_tower_new', {n: t('tw_' + S.tower.name), q: n, p: t('p_' + kind)}));
}
function bidTower(mult){ if(S.tower && S.tower.stage === 'bid'){ S.tower.bid = mult; renderAll(); } }
const towerWinChance = mult => clamp(1.35 - mult + (S.rep - 3) * 0.12, 0.05, 0.95);
function deliverTower(){
  const tw = S.tower; if(!tw || tw.stage !== 'won') return;
  const f = S.factories[factoryOf(tw.kind)], u = Math.min(f.storage[tw.kind] || 0, tw.n - tw.delivered);
  if(u <= 0) return;
  f.storage[tw.kind] -= u; tw.delivered += u;
  const pay = Math.round(u * S.market[tw.kind] * tw.bid);
  money(pay, 'contracts');
  floatText(X(STORE_DOCK), 4, 0, `+${fmt(pay)}`, '#1e9e5e');
  if(tw.delivered >= tw.n){ tw.stage = 'done'; S.rep = clamp(S.rep + 0.2, 1, 5); S.stats.contracts++; toast('🏢 ' + t('log_tower_done', {n: t('tw_' + tw.name)})); celebrate(4); }
  renderAll();
}
function towerDaily(){
  const tw = S.tower;
  if(tw && tw.stage === 'bid' && S.day > tw.start){
    if(tw.bid && Math.random() < towerWinChance(tw.bid)){ tw.stage = 'won'; tw.due = S.day + 5; toast('🏗️ ' + t('log_tower_won', {n: t('tw_' + tw.name)})); log(t('log_tower_won', {n: t('tw_' + tw.name)})); }
    else { tw.stage = 'lost'; log(t('log_tower_lost', {n: t('tw_' + tw.name)})); }
  }
  if(tw && tw.stage === 'won' && S.day > tw.due){ tw.stage = 'failed'; S.rep = clamp(S.rep - 0.3, 1, 5); toast('🏗️ ' + t('log_tower_fail'), true); log(t('log_tower_fail')); }
  if(S.day >= S.towerNext && (!tw || tw.stage !== 'won')){ newTower(); S.towerNext = S.day + 12; }
}
const towerFloors = () => S.tower ? Math.min(14, Math.floor((S.day - S.tower.start + S.hour / 24) * 1.6) + 1) : 0;

// ---------- trade fair ----------
function fairScore(k){
  const base = {basic: 18, chrome: 30, gold: 40, smart: 48}[k];
  const sup = S.supplier[k === 'basic' ? 'plastic' : 'metal'];
  const ds = S.design && S.design.base === k ? (designStats(S.design).appeal - 1) * 120 : 0;
  return Math.round(base + S.research.done.length * 4 + (sup === 'prem' ? 6 : sup === 'cheap' ? -6 : 0) + ds + S.rep * 5 + S.certs * 2 + Math.random() * 20);
}
function enterFair(k){
  if(!fairToday() || (S.fair && S.fair.day === S.day) || !spend(300)) return;
  const me = fairScore(k);
  const others = [0, 1, 2].map(() => Math.round(45 + Math.random() * 35 + S.day * 0.4));
  const place = 1 + others.filter(o => o > me).length;
  S.fair = {day: S.day, kind: k, score: me, others, place};
  if(place <= 3){
    S.trophies.push({day: S.day, place, kind: k});
    const prize = [3000, 1000, 300][place - 1];
    money(prize, 'contracts'); S.rep = clamp(S.rep + [0.3, 0.15, 0.05][place - 1], 1, 5);
    toast(['🥇', '🥈', '🥉'][place - 1] + ' ' + t('log_fair_win', {p: place, m: fmt(prize)})); celebrate(place === 1 ? 6 : 3); Sound.play('ach');
  } else toast('🎪 ' + t('log_fair_lose', {p: place}), true);
  log(t('log_fair', {s: me, p: place}));
  renderAll();
}

// ---------- museum ----------
function checkMuseum(){
  for(const e of EXHIBITS){
    if(!S.museum.includes(e.id) && e.test()){
      S.museum.push(e.id); toast('🏛️ ' + t('log_exhibit', {n: t('ex_' + e.id)})); log(t('log_exhibit', {n: t('ex_' + e.id)}));
    }
  }
}

// ---------- duel (two players, one screen) ----------
function p2Price(k, d){
  if(!isDuel() || S.duel.done) return;
  const st = k === 'basic' ? 0.5 : 1;
  S.duel.price[k] = Math.max(1, +(S.duel.price[k] + d * st).toFixed(2));
  S.rival.price[k] = S.duel.price[k];
  Sound.play('click');
}
function p2Ad(){
  if(!isDuel() || S.duel.done || S.duel.p2money < 150) return;
  S.duel.p2money -= 150; S.duel.strength = clamp(S.duel.strength + 0.06, 0.1, 0.85); S.rival.strength = S.duel.strength;
  toast('📣 ' + t('log_p2_ad'));
}
const _updatePeople = updatePeople;
updatePeople = function(dt){
  const watch = isDuel() ? people.filter(p => p.state === 'toRival' && !p.gone) : [];
  _updatePeople(dt);
  for(const p of watch){
    if(!p.gone || p.p2done) continue;
    p.p2done = true;
    const k = Math.random() < 0.7 ? 'basic' : 'chrome', pr = S.duel.price[k];
    if(pr > S.market[k] * 1.35) continue;
    S.duel.p2sales += pr; S.duel.p2money += pr - materialCost(k);
    floatText(X(RIVAL_DOOR_X), 3.6, -1, `+${fmt(pr)}`, '#c62828');
  }
};
const _buyout = buyoutRival;
buyoutRival = function(){ if(isDuel()) return; _buyout(); };

// ============================================================
//  WRAPS
// ============================================================
const _step2 = step;
step = function(dt){
  _step2(dt);
  updateFlash();
};
const _serve2 = serve;
serve = function(){
  const p = queue[0];
  if(!p || p.state !== 'queue') return false;
  const refund = !!(p.returning && !p.returning.warranty), sale = !p.returning;
  const k = p.carry, qty = p.qty;
  const ok = _serve2();
  if(!ok) return ok;
  if(refund && Math.random() < 0.5) addReview(false, 'rv_leak');
  if(sale){
    if(S.promo.freeHose && qty >= 2 && S.store.hose > 0){ S.store.hose--; think(p, 'th_free_hose', {}, 1.8); }
    if(Math.random() < 0.1) addReview(true, S.price[k] <= S.market[k] ? 'rv_cheap' : S.clean >= 80 ? 'rv_clean' : (k === 'gold' || k === 'smart') ? 'rv_fancy' : pick(['rv_quality', 'rv_fast']));
    if(p.regular) regularVerdict(p, true);
  }
  return ok;
};
const _decide2 = decide;
decide = function(p){
  if(p.inspector) return inspect(p);
  if(p.regular){
    const R = REGULARS.find(r => r.id === p.regular);
    if(knows(R.kind) || S.store[R.kind] > 0) p.kind = R.kind;
  }
  if(S.promo.freeHose && !p.plumber && !p.vip && !p.thief && Math.random() < 0.3) p.qty = 2;
  const lost = S.today.lost;
  _decide2(p);
  if(S.today.lost > lost){
    const key = p.thought && p.thought.key;
    if(Math.random() < 0.1) addReview(false, S.clean < 40 ? 'rv_dirty' : key === 'th_oos' ? 'rv_oos' : 'rv_pricey');
    if(p.regular) regularVerdict(p, false);
  }
};
const _hourly2 = hourly;
hourly = function(){
  _hourly2();
  checkMuseum();
  if(!isOpen()) return;
  partnerJobs();
  if(Math.random() < 0.07) spawnRegular();
  if(S.day >= 3 && S.lastInspect !== S.day && !people.some(p => p.inspector) && Math.random() < 0.035) spawnInspector();
};
const _dailyCosts2 = dailyCosts;
dailyCosts = function(){
  const c = _dailyCosts2();
  S.factories.forEach((f, i) => { if(f.owned) for(const w of f.workers) if(w.fam) c.wages -= workerWage(i) * 0.3; });
  return c;
};
const _endOfDay2 = endOfDay;
endOfDay = function(){
  // weather follows the forecast (85% accurate)
  let wx = S.forecast.shift();
  if(Math.random() < 0.15) wx = genWx(S.day + 1);
  _endOfDay2();
  S.events = S.events.filter(e => e.id !== 'rain' && e.id !== 'sand');
  if(wx !== 'clear'){ S.events.push({id: wx, days: 1}); }
  S.forecast.push(genWx(S.day + 3));
  if((S.day - 1) % 7 === 0) S.trend = pick(DESIGN_OPTS.color.filter(c => c !== S.trend));
  rollWorkerEvent();
  rivals2Daily();
  towerDaily();
  checkMuseum();
  if(S.museum.length){ const tk = 12 * S.museum.length; S.money += tk; S.earned += tk; log(t('log_museum', {p: fmt(tk)})); }
  if(fairToday()) toast('🎪 ' + t('fair_today'));
  if(isDuel()){
    const d = S.duel;
    d.p1sales += S.yesterday.revenue;
    S.rival.price = Object.assign({}, d.price); S.rival.strength = d.strength; S.rival.open = true;
    if(!d.done && S.day > DUEL_DAYS){ d.done = true; if(typeof showDuelResult === 'function') showDuelResult(); }
  }
  renderAll();
};
