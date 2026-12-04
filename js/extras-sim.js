'use strict';
// ============================================================
//  EXTRA SYSTEMS — campaign, challenges, characters, research, suppliers, export,
//  stock market, warranty, VIPs, thieves, cleanliness, worker skills, seasons,
//  game modes and city seeds. Hooks into sim.js by wrapping its functions.
// ============================================================
const HAD_SAVE = (() => { try { return !!localStorage.getItem('shatafTycoon3'); } catch(e){ return false; } })();
function mulberry32(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- data ----------
const CHARACTERS = {
  none: {icon: '🙂'},
  abu:  {icon: '🧔'},   // factory tycoon: factories -20%, machines -15%
  umm:  {icon: '🧕'},   // people person: happier, faster workers
  eng:  {icon: '👷'},   // engineer: fewer defects, faster research
  hajj: {icon: '🧓'},   // salesman: better reputation & customers pay more
};
const MODES = ['campaign', 'classic', 'sandbox', 'hard'];
const RIVAL_NAMES = 4;
const TECH = {
  qc:         {cost: 800,  hours: 12, req: null},
  nozzle:     {cost: 1500, hours: 24, req: 'qc'},
  automation: {cost: 1200, hours: 18, req: null},
  heated:     {cost: 3000, hours: 36, req: 'automation'},
  eco:        {cost: 1000, hours: 16, req: null},
  pressure:   {cost: 2000, hours: 24, req: 'eco'},
  routes:     {cost: 900,  hours: 12, req: null},
  brand:      {cost: 1500, hours: 20, req: 'routes'},
};
const SUPPLIERS = {cheap: {price: .75, defect: 1.5, brk: 1.2}, std: {price: 1, defect: 1, brk: 1}, prem: {price: 1.25, defect: .5, brk: .75}};
const DESTS = {
  dubai:    {days: 2, mult: {basic: 1.1, chrome: 1.4, gold: 1.8, smart: 1.6}},
  cairo:    {days: 3, mult: {basic: 1.5, chrome: 1.25, gold: 1.0, smart: 0.9}},
  istanbul: {days: 4, mult: {basic: 1.3, chrome: 1.5, gold: 1.3, smart: 1.2}},
  london:   {days: 6, mult: {basic: 1.6, chrome: 1.6, gold: 1.5, smart: 2.0}},
};
const CONTAINER = 100;
const STAFF = {guard: {hire: 300, wage: 35}, cleaner: {hire: 150, wage: 25}};
const CAMERAS_COST = 500;
const SHARES = 1000, MAX_SOLD = 490, BLOCK = 100;
const CHAPTERS = [
  {id: 'c1', reward: 300,  test: () => S.sold >= 30},
  {id: 'c2', reward: 500,  test: () => S.factories[1].owned},
  {id: 'c3', reward: 800,  test: () => S.rep >= 4},
  {id: 'c4', reward: 1500, test: () => S.stats.contracts >= 3},
  {id: 'c5', reward: 2000, test: () => S.rival.bought || (S.rival.open && S.rival.strength <= 0.12)},
  {id: 'c6', reward: 3000, test: () => BRANCHES.filter(b => S.branches[b.id]).length >= 2},
  {id: 'c7', reward: 5000, test: () => S.factories[2].owned && S.research.done.length >= 3},
  {id: 'c8', reward: 0,    test: () => S.earned >= GOAL},
];
const CHALLENGES = ['sell', 'revenue', 'manual', 'nolost', 'install', 'ship', 'vip'];

// ---------- state ----------
function extraDefaults(){
  return {
    mode: 'classic', character: 'none', seed: Math.floor(Math.random() * 999999),
    campaign: {ch: 0, seen: -1}, dc: null,
    research: {done: [], current: null},
    supplier: {plastic: 'std', metal: 'std', lockUntil: 0},
    exports: {ships: [], drift: null},
    stock: {public: false, sold: 0, history: [], price: 0},
    warranty: false, staff: {guard: 0, cleaner: 0, cameras: false}, clean: 100,
    daily: {soldBy: {}, manual: 0, installs: 0, ships: 0, vip: 0},
    stats2: {stolen: 0, caught: 0, vips: 0, exported: 0, dividends: 0},
  };
}
function ensureExtras(s){
  const d = extraDefaults();
  for(const k in d) if(s[k] === undefined) s[k] = d[k];
  if(s.rival.nameIdx === undefined) s.rival.nameIdx = Math.floor(mulberry32(s.seed)() * RIVAL_NAMES);
  if(!s.exports.drift) s.exports.drift = newDrift();
  if(!s.dc) s.dc = newChallenge(s);
}
function initWorker(w){ if(w.lvl === undefined){ w.lvl = 1; w.xp = 0; w.trait = pick(['fast', 'careful', 'tough', 'none', 'none']); w.sup = false; } }
function newDrift(){ const o = {}; for(const d in DESTS){ o[d] = {}; for(const k of KINDS) o[d][k] = +(0.85 + Math.random() * 0.3).toFixed(2); } return o; }
ensureExtras(S);

// ---------- seasons ----------
function seasonOf(day){
  const m = day % 40;
  if(m >= 31 && m <= 35) return 'ramadan';
  return ['spring', 'summer', 'autumn', 'winter'][Math.floor((day - 1) / 10) % 4];
}
const season = () => seasonOf(S.day);

// ---------- modifiers (recomputed every frame) ----------
function computeMods(){
  const m = MOD_DEFAULTS(), ch = S.character, R = S.research.done;
  if(ch === 'abu'){ m.factoryCost = .8; m.machine = .85; }
  if(ch === 'umm'){ m.prod *= 1.1; }
  if(ch === 'eng'){ m.defect *= .6; }
  if(ch === 'hajj'){ m.willing *= 1.1; m.entry *= 1.05; }
  if(R.includes('qc')) m.defect *= .7;
  if(R.includes('nozzle')) m.breakRate *= .6;
  if(R.includes('automation')) m.speed *= 1.2;
  if(R.includes('heated')){ m.willingK.smart = 1.15; m.willingK.gold = 1.15; }
  if(R.includes('eco')){ m.willing *= 1.08; m.entry *= 1.03; }
  if(R.includes('pressure')) m.willingK.chrome = (m.willingK.chrome || 1) * 1.12;
  if(R.includes('routes')){ m.vanSpeed *= 1.25; m.fuel *= .5; }
  if(R.includes('brand')) m.entry *= 1.08;
  const sp = SUPPLIERS[S.supplier.plastic], sm = SUPPLIERS[S.supplier.metal];
  m.material.basic *= sp.price; for(const k of ['chrome', 'gold', 'smart']) m.material[k] *= sm.price;
  m.breakRate *= (sp.brk + sm.brk) / 2;
  m.locked = S.supplier.lockUntil >= S.day;
  m.entry *= S.clean < 40 ? .7 : S.clean < 70 ? .9 : 1.05;
  const se = season();
  m.ped *= {spring: 1.1, summer: 1.2, autumn: 1, winter: .85, ramadan: 1}[se];
  if(se === 'ramadan'){ m.ramadan = true; m.close = 24; }
  if(S.mode === 'hard'){ m.bankrupt = -200; m.loanMult = .5; m.eventChance = .55; m.rivalGrowth = .05; m.rivalDay = 2; }
  if(S.mode === 'sandbox') m.bankrupt = -1e12;
  // worker skills & supervisors
  S.factories.forEach((f, fi) => {
    const sup = f.workers.some(w => w.sup);
    f.workers.forEach(w => { initWorker(w); w._sup = sup; });
  });
  m.workerMult = w => (1 + (w.lvl - 1) * 0.05) * (w.trait === 'fast' ? 1.15 : 1) * (w._sup ? 1.1 : 1) * (w.sup ? 1.1 : 1);
  m.defectF = f => {
    const careful = f.workers.filter(w => w.trait === 'careful').length / Math.max(1, f.workers.length);
    const sup = factoryOf(f.product) === 0 ? sp : sm;
    return (1 - 0.3 * careful) * sup.defect;
  };
  m.moodAdj = (w, f) => (ch === 'umm' ? 2 : 0) + (w.trait === 'tough' ? 2 : 0) + (f.workers.some(x => x.sup) ? 2 : 0);
  MOD = m;
}
computeMods();

// ---------- research ----------
const techAvailable = id => !S.research.done.includes(id) && (!TECH[id].req || S.research.done.includes(TECH[id].req));
function startResearch(id){
  if(S.research.current || !techAvailable(id) || !spend(TECH[id].cost)) return;
  S.research.current = {id, left: TECH[id].hours};
  log(t('log_research_start', {r: t('tech_' + id)}));
  renderAll();
}
function updateResearch(dt){
  const c = S.research.current; if(!c) return;
  c.left -= dt * 24 / DAY_SEC * (S.character === 'eng' ? 1.5 : 1);
  if(c.left <= 0){
    S.research.done.push(c.id); S.research.current = null;
    toast('🔬 ' + t('log_research_done', {r: t('tech_' + c.id)})); log(t('log_research_done', {r: t('tech_' + c.id)}));
    celebrate(2);
    renderAll();
  }
}

// ---------- suppliers ----------
function setSupplier(kind, level){ S.supplier[kind] = level; renderAll(); }
function lockPrices(){ if(S.supplier.lockUntil >= S.day || !spend(200)) return; S.supplier.lockUntil = S.day + 6; log(t('log_locked')); renderAll(); }

// ---------- export ----------
function exportPrice(dest, k){ return S.market[k] * DESTS[dest].mult[k] * S.exports.drift[dest][k]; }
function shipCost(dest){ return 150 + DESTS[dest].days * 30; }
function sendContainer(dest, k){
  const f = S.factories[factoryOf(k)], n = Math.min(CONTAINER, f.storage[k] || 0);
  if(n < 10 || !spend(shipCost(dest))) return;
  f.storage[k] -= n;
  const delay = Math.random() < 0.08 ? 1 : 0;
  S.exports.ships.push({dest, kind: k, n, pay: Math.round(n * exportPrice(dest, k)), arrive: absTime() + (DESTS[dest].days + delay) * 24, delay});
  S.today.fuel += shipCost(dest);
  log(t('log_ship_out', {n, p: t('p_' + k), d: t('dest_' + dest)}));
  renderAll();
}
function updateShips(){
  const now = absTime();
  for(const s of [...S.exports.ships]){
    if(s.arrive <= now){
      S.money += s.pay; S.earned += s.pay; S.today.contracts += s.pay; S.stats2.exported += s.n;
      S.exports.ships = S.exports.ships.filter(x => x !== s);
      toast('🚢 ' + t('log_ship_in', {d: t('dest_' + s.dest), p: fmt(s.pay)})); log(t('log_ship_in', {d: t('dest_' + s.dest), p: fmt(s.pay)}));
      Sound.play('cash');
    }
  }
}

// ---------- stock market ----------
function valuation(){
  const assets = S.factories.reduce((a, f, i) => a + (f.owned ? FACTORY_DEF[i].buyCost * .6 : 0), 0) + BRANCHES.reduce((a, b) => a + (S.branches[b.id] ? b.cost * .5 : 0), 0);
  const recent = S.stock.history.length ? 0 : 0;
  const y = S.yesterday ? dayProfit(S.yesterday) : 0;
  return Math.max(5000, (assets + S.earned * 0.25 + Math.max(0, y) * 40 + S.money * 0.5) * Math.sqrt(S.rep / 3)) + recent;
}
function dayProfit(d){ return d.revenue + d.branch + d.contracts + d.installs - d.refunds - d.materials - d.wages - d.upkeep - d.fuel - d.interest; }
const sharePrice = () => S.stock.price || +(valuation() / SHARES).toFixed(2);
function ipo(){ if(S.stock.public || S.earned < 20000) return; S.stock.public = true; S.stock.price = +(valuation() / SHARES).toFixed(2); S.stock.history = [S.stock.price]; log(t('log_ipo')); toast('🔔 ' + t('log_ipo')); celebrate(3); renderAll(); }
function sellShares(){ if(!S.stock.public || S.stock.sold + BLOCK > MAX_SOLD) return; const cash = Math.round(sharePrice() * BLOCK * .97); S.stock.sold += BLOCK; S.money += cash; log(t('log_sold_shares', {n: BLOCK, p: fmt(cash)})); renderAll(); }
function buyShares(){ if(S.stock.sold < BLOCK) return; const c = Math.round(sharePrice() * BLOCK * 1.03); if(!spend(c)) return; S.stock.sold -= BLOCK; log(t('log_bought_shares', {n: BLOCK, p: fmt(c)})); renderAll(); }
function stockDaily(){
  if(!S.stock.public) return;
  const target = valuation() / SHARES;
  const p = Math.max(1, S.stock.price * 0.6 + target * 0.4) * (1 + (Math.random() - .5) * .1);
  S.stock.price = +p.toFixed(2);
  S.stock.history.push(S.stock.price); if(S.stock.history.length > 30) S.stock.history.shift();
  if(S.stock.sold && S.yesterday){
    const pr = dayProfit(S.yesterday);
    if(pr > 0){ const div = Math.round(pr * 0.5 * S.stock.sold / SHARES); S.money -= div; S.stats2.dividends += div; if(div) log(t('log_dividend', {p: fmt(div)})); }
  }
}

// ---------- staff ----------
function hireStaff(k){ if(S.staff[k] || !spend(STAFF[k].hire)) return; S.staff[k] = 1; log(t('log_staff_' + k)); renderAll(); }
function fireStaff(k){ S.staff[k] = 0; renderAll(); }
function buyCameras(){ if(S.staff.cameras || !spend(CAMERAS_COST)) return; S.staff.cameras = true; log(t('log_cameras')); renderAll(); }
function mop(amount = 20){ S.clean = Math.min(100, S.clean + amount); Sound.play('click'); }
function toggleWarranty(){ S.warranty = !S.warranty; renderAll(); }

// ---------- worker skills ----------
function promote(fi, wi){
  const f = S.factories[fi], w = f.workers[wi];
  if(!w || f.workers.some(x => x.sup) || !spend(200)) return;
  w.sup = true; w.mood = Math.min(100, w.mood + 20);
  log(t('log_promoted', {n: WORKER_NAMES[w.n][L()], f: t('f' + (fi + 1))})); renderAll();
}
function workerBadge(w, fi, wi){
  initWorker(w);
  const trait = w.trait !== 'none' ? ` <span title="${t('trait_' + w.trait + '_d')}">${{fast: '⚡', careful: '🎯', tough: '💪'}[w.trait]}</span>` : '';
  const sup = w.sup ? ' 👔' : (S.factories[fi].workers.some(x => x.sup) ? '' : ` <a class="promote" onclick="promote(${fi},${wi})" title="${t('promote_d')}">⬆</a>`);
  return ` <span class="lvl">L${w.lvl}</span>${trait}${sup}`;
}
function workersDaily(){
  S.factories.forEach((f, i) => {
    if(!f.owned || f.strike) return;
    for(const w of f.workers){
      initWorker(w);
      w.xp += 1 + (f.machine >= 3 ? 1 : 0);
      if(w.lvl < 5 && w.xp >= w.lvl * 3){ w.xp = 0; w.lvl++; log(t('log_levelup', {n: WORKER_NAMES[w.n][L()], l: w.lvl})); }
    }
  });
}

// ---------- daily challenge ----------
function newChallenge(s = S){
  const id = pick(CHALLENGES.filter(c => c !== 'vip' || s.rep >= 3.5));
  const kinds = KINDS.filter(k => s.factories[factoryOf(k)].owned && (k !== 'gold' || (s.factories[1].owned && s.factories[1].machine >= 2)));
  const kind = pick(kinds.length ? kinds : ['basic']);
  const n = {sell: {basic: 25, chrome: 8, gold: 3, smart: 2}[kind], revenue: Math.max(150, Math.round(((s.yesterday && s.yesterday.revenue) || 150) * 1.2 / 10) * 10),
    manual: 10, nolost: 1, install: 1, ship: 1, vip: 1}[id];
  return {id, kind, n, done: false, failed: false, reward: 100 + s.day * 10};
}
function challengeProgress(){
  const c = S.dc, d = S.daily;
  switch(c.id){
    case 'sell': return d.soldBy[c.kind] || 0;
    case 'revenue': return Math.round(S.today.revenue);
    case 'manual': return d.manual;
    case 'nolost': return S.hour >= 14 && S.today.lost === 0 ? 1 : 0;
    case 'install': return d.installs;
    case 'ship': return d.ships;
    case 'vip': return d.vip;
  }
  return 0;
}
function updateChallenge(){
  const c = S.dc; if(!c || c.done || c.failed) return;
  if(c.id === 'nolost' && S.today.lost > 0 && S.hour < 14){ c.failed = true; toast('🎯 ' + t('dc_failed'), true); return; }
  if(challengeProgress() >= c.n){
    c.done = true; S.money += c.reward; S.rep = clamp(S.rep + 0.1, 1, 5);
    toast('🎯 ' + t('dc_done', {p: fmt(c.reward)})); log(t('dc_done', {p: fmt(c.reward)})); Sound.play('ach');
  }
}

// ---------- campaign ----------
function updateCampaign(){
  if(S.mode !== 'campaign') return;
  const c = S.campaign;
  if(c.ch >= CHAPTERS.length) return;
  if(c.seen < c.ch){ c.seen = c.ch; if(typeof showStory === 'function') showStory(c.ch); }
  const ch = CHAPTERS[c.ch];
  if(ch.test()){
    S.money += ch.reward;
    toast('📖 ' + t('ch_complete', {c: t(ch.id + '_title'), p: fmt(ch.reward)}));
    log(t('ch_complete', {c: t(ch.id + '_title'), p: fmt(ch.reward)}));
    celebrate(4); Sound.play('ach');
    c.ch++;
  }
}

// ---------- VIPs & thieves ----------
function vipPresent(){ return people.some(p => p.vip && !p.gone); }
function spawnSpecial(kind){
  const extra = kind === 'vip'
    ? {vip: true, x: DOOR_X + 320, willEnter: true, shirt: '#f5f5f5', pants: '#f5f5f5', scarf: '#ffffff', plumber: false, speed: 30}
    : {thief: true, x: Math.random() < .5 ? DOOR_X + 300 : DOOR_X - 300, willEnter: true, shirt: '#263238', pants: '#212121', scarf: null, hair: '#111111', plumber: false};
  const p = makePed(extra.x > DOOR_X ? -1 : 1, extra);
  people.push(p);
  if(kind === 'vip'){ toast('🌟 ' + t('vip_arrives')); Sound.play('toast'); }
}
function vipDecide(p){
  if(S.clean < 60 || decorBonus() < 0.04){ think(p, 'th_vip_nope', {}, 3); S.rep = clamp(S.rep - 0.05, 1, 5); log(t('log_vip_nope')); return leaveStore(p); }
  const k = ['gold', 'smart', 'chrome', 'basic'].find(x => S.store[x] > 0);
  if(!k){ think(p, 'th_oos'); return leaveStore(p); }
  p.kind = k; p.qty = Math.min(S.store[k], 20 + Math.floor(Math.random() * 31));
  S.store[k] -= p.qty; p.carry = k; p.patience = 45; p.maxPatience = 45;
  think(p, 'th_vip_buy', {n: p.qty}, 2.5);
  queue.push(p); p.state = 'toQueue';
}
function thiefDecide(p){
  const k = KINDS.filter(x => S.store[x] > 0).sort((a, b) => PRODUCTS[b].market - PRODUCTS[a].market)[0];
  if(!k){ return leaveStore(p); }
  const n = Math.min(S.store[k], 1 + Math.floor(Math.random() * 3));
  S.store[k] -= n; p.carry = k; p.qty = n; p.speed *= 2.2; p.stole = true;
  leaveStore(p);
}
function resolveThieves(){
  for(const p of people){
    if(!p.thief || !p.stole || p.resolved || p.state !== 'street') continue;
    p.resolved = true;
    if(S.staff.guard){
      S.store[p.carry] = Math.min(storeCap(), S.store[p.carry] + p.qty);
      think(p, 'th_caught', {}, 2.5); S.stats2.caught++; S.rep = clamp(S.rep + 0.05, 1, 5);
      floatText(X(p.x), 3.4, Zof(p.y), t('caught'), '#1e9e5e'); log(t('log_caught'));
      p.carry = null;
    } else {
      S.stats2.stolen += p.qty;
      floatText(X(p.x), 3.4, Zof(p.y), t('stolen', {n: p.qty}), '#d9534f'); log(t('log_stolen', {n: p.qty, p: t('p_' + p.carry)}));
      toast('🦹 ' + t('log_stolen', {n: p.qty, p: t('p_' + p.carry)}), true);
    }
  }
}

// ---------- fireworks trigger (world draws them) ----------
let fireworksUntil = 0;
function celebrate(sec){ fireworksUntil = Math.max(fireworksUntil, performance.now() + sec * 1000); }

// ============================================================
//  WRAP sim.js FUNCTIONS
// ============================================================
let inStep = false;
const _step = step;
step = function(dt){
  inStep = true;
  const custBefore = S.today.customers;
  _step(dt);
  inStep = false;
  const newCust = S.today.customers - custBefore;
  // cleanliness
  const dirtMul = weather() === 'rain' ? 2 : weather() === 'sand' ? 2.5 : 1;
  S.clean = clamp(S.clean - newCust * 0.6 * dirtMul - dt * 24 / DAY_SEC * (isOpen() ? 0.4 : 0.05) + (S.staff.cleaner ? dt * 24 / DAY_SEC * 6 : 0), 0, 100);
  updateResearch(dt); updateShips(); updateChallenge(); updateCampaign(); resolveThieves();
};

const _serve = serve;
serve = function(){
  const p = queue[0];
  if(!p || p.state !== 'queue') return false;
  const manual = !inStep;
  if(p.returning && p.returning.warranty){
    const c = materialCost(p.returning.kind);
    S.money -= c; S.today.materials += c;
    think(p, 'th_warranty', {}, 1.8); S.rep = clamp(S.rep + 0.02, 1, 5);
    floatText(X(p.x), 3.4, Zof(p.y), `🔧 -${fmt(c)}`, '#e0a526');
    p.carry = null; p.returning = null; leaveStore(p); serveT = 0; Sound.play('ok');
    return true;
  }
  const isSale = !p.returning, k = p.carry, qty = p.qty, rBefore = S.returns.length;
  const ok = _serve();
  if(!ok || !isSale) return ok;
  if(manual) S.daily.manual++;
  S.daily.soldBy[k] = (S.daily.soldBy[k] || 0) + qty;
  if(p.vip){
    const extra = Math.round(S.price[k] * qty * 0.3);
    S.money += extra; S.earned += extra; S.today.revenue += extra; S.daily.vip++; S.stats2.vips++;
    floatText(X(p.x), 4.2, Zof(p.y), `🌟 +${fmt(extra)}`, '#e0a526');
  }
  if(S.warranty && Math.random() < 0.4){
    const w = Math.round(S.price[k] * qty * 0.15 * 100) / 100;
    S.money += w; S.earned += w; S.today.revenue += w;
    for(let i = rBefore; i < S.returns.length; i++) S.returns[i].warranty = true;
  }
  return ok;
};

const _decide = decide;
decide = function(p){
  if(p.vip) return vipDecide(p);
  if(p.thief) return thiefDecide(p);
  return _decide(p);
};

const _hourly = hourly;
hourly = function(){
  _hourly();
  if(!isOpen()) return;
  if(!vipPresent() && S.rep >= 3.5 && S.day >= 3 && Math.random() < 0.08) spawnSpecial('vip');
  if(S.day >= 3 && Math.random() < 0.07 * (S.staff.cameras ? .4 : 1) * (S.mode === 'hard' ? 1.6 : 1)) spawnSpecial('thief');
};

const _pedRate = pedRate;
pedRate = function(h){
  const r = _pedRate(h);
  if(MOD.ramadan) return h >= 19 ? r * 2.5 + 0.6 : h < 6 ? r : r * 0.6;
  return r;
};

const _dailyCosts = dailyCosts;
dailyCosts = function(){
  const c = _dailyCosts();
  if(S.staff.guard) c.wages += STAFF.guard.wage;
  if(S.staff.cleaner) c.wages += STAFF.cleaner.wage;
  S.factories.forEach((f, i) => { if(f.owned) for(const w of f.workers) if(w.sup) c.wages += workerWage(i) * 0.5; });
  return c;
};

const _endOfDay = endOfDay;
endOfDay = function(){
  const wasRamadan = season() === 'ramadan';
  _endOfDay();
  workersDaily();
  stockDaily();
  S.exports.drift = newDrift();
  // season-driven weather & Eid after Ramadan
  if(wasRamadan && season() !== 'ramadan' && !hasEvent('eid')){ S.events.push({id: 'eid', days: 3}); toast('🌙 ' + t('ev_eid')); celebrate(6); }
  if(season() === 'ramadan' && !wasRamadan) toast('🌙 ' + t('ramadan_start'));
  S.daily = {soldBy: {}, manual: 0, installs: 0, ships: 0, vip: 0};
  S.dc = newChallenge();
  if(S.mode === 'sandbox' && S.money < 1e6) S.money = 9999999;
  renderAll();
};

const _shipContract = shipContract;
shipContract = function(id){ const before = S.today.contracts; _shipContract(id); if(S.today.contracts > before) S.daily.ships++; };
const _startJob = startJob;
startJob = function(){
  const j = S.job; if(!j || S.store[j.kind] < 1) return;
  const before = S.today.installs;
  _startJob();
  const iv = setInterval(() => { if(!paused){ clearInterval(iv); if(S.today.installs > before) S.daily.installs++; } }, 300);
};
