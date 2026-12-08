'use strict';
// ============================================================
//  SIMULATION — game rules and state (no 3D code here)
//  Street coordinates: x along the street, y = depth (258 store floor, 284 sidewalk)
// ============================================================
const DAY_SEC = 180;
const OPEN = 8, CLOSE = 21, WORK_START = 6, WORK_END = 22;
const FLOOR_Y = 258, SIDEWALK_Y = 284, DOOR_X = 426, STORE_DOCK = 380;
const FACTORY_X = [620, 910, 1200], FACTORY_W = 270, FACTORY_CAP = 60;
const RIVAL_X0 = -480, RIVAL_X1 = -260, RIVAL_DOOR_X = -300;
const PED_MIN = -600, PED_MAX = 1560;
const GOAL = 100000, RENT = 35, FUEL = 3, BANKRUPT = -500, MAX_WORKERS = 8, MAX_INSIDE = 10, HOSE_CAP = 50;
const X = x => (x - 600) / 20;
const Zof = y => -4 + (y - 258) * (7 / 26);

const PRODUCTS = {
  basic:  {material: 2.5, market: 10,  defect: .10, rate: .20,  breakRate: .06},
  chrome: {material: 11,  market: 38,  defect: .12, rate: .10,  breakRate: .015},
  gold:   {material: 30,  market: 95,  defect: .15, rate: .05,  breakRate: .01},
  smart:  {material: 60,  market: 220, defect: .12, rate: .035, breakRate: .02},
};
const KINDS = Object.keys(PRODUCTS);
const HOSE_COST = 1.5, HOSE_MARKET = 4;
const FACTORY_DEF = [
  {key: 'f1', products: ['basic'],          buyCost: 0,    wage: 20, upkeep: 15},
  {key: 'f2', products: ['chrome', 'gold'], buyCost: 1500, wage: 30, upkeep: 40},
  {key: 'f3', products: ['smart'],          buyCost: 6000, wage: 45, upkeep: 80},
];
const WORKER_NAMES = [['Ahmad','أحمد'],['Omar','عمر'],['Khaled','خالد'],['Yousef','يوسف'],['Ali','علي'],['Hasan','حسن'],['Samir','سمير'],['Layla','ليلى'],
  ['Mariam','مريم'],['Huda','هدى'],['Rania','رانيا'],['Tariq','طارق'],['Nour','نور'],['Bilal','بلال'],['Salma','سلمى'],['Faisal','فيصل'],['Zaid','زيد'],['Dana','دانة']];
const CLIENTS = [['Grand Hotel','الفندق الكبير'],['Al-Noor Mosque','مسجد النور'],['Sunrise Apartments','شقق الشروق'],['City Hospital','مستشفى المدينة'],
  ['Palm Mall','مول النخيل'],['University Dorms','سكن الجامعة'],['Airport Lounge','صالة المطار'],['Royal Villas','الفلل الملكية']];
const HOME_CLIENTS = [['Abu Ahmad','أبو أحمد'],['Umm Khaled','أم خالد'],['Mr. Saleh','السيد صالح'],['The Haddad family','عائلة حداد'],['Dr. Rami','الدكتور رامي'],['Umm Yousef','أم يوسف']];
const BRANCHES = [
  {id: 'souq',     cost: 4000,  rent: 60,  demand: 25},
  {id: 'downtown', cost: 9000,  rent: 120, demand: 50},
  {id: 'newcity',  cost: 15000, rent: 160, demand: 80},
];
const OUTLET = {id: 'outlet', rent: 0, demand: 30};
const TRUCK_COST = 2500, TRUCK_UPKEEP = 25, TRUCK_CAP = 40;
const DECOR = {
  plant: {cost: 80, bonus: .010}, poster: {cost: 50, bonus: .008}, bench: {cost: 100, bonus: .012}, lamp: {cost: 120, bonus: .015},
  carpet: {cost: 150, bonus: .020}, ac: {cost: 300, bonus: .030}, fountain: {cost: 600, bonus: .050},
};
const MAX_DECOR = 14;
const EVENT_LIST = ['plastic', 'brass', 'heatwave', 'viral', 'eid', 'power', 'inspection', 'rain', 'sand'];
const EVENT_DAYS = {plastic: 2, brass: 2, heatwave: 1, viral: 2, eid: 3, power: 1, inspection: 0, rain: 1, sand: 1};
const LOAN_RATE = 0.02;

// Modifiers that the extra systems (research, characters, suppliers, seasons, modes) adjust every frame
const MOD_DEFAULTS = () => ({prod: 1, speed: 1, defect: 1, machine: 1, factoryCost: 1, willing: 1, willingK: {}, entry: 1, breakRate: 1, vanSpeed: 1, fuel: 1,
  material: {basic: 1, chrome: 1, gold: 1, smart: 1}, locked: false, close: CLOSE, bankrupt: BANKRUPT, loanMult: 1, eventChance: 0.38, rivalGrowth: 0.03, rivalDay: 4,
  ped: 1, ramadan: false, workerMult: null, defectF: null, moodAdj: null});
let MOD = MOD_DEFAULTS();
const factoryPrice = i => Math.round(FACTORY_DEF[i].buyCost * MOD.factoryCost);

const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Money in each language's own number style (1.234 $ in German, 1 234 $ in French…). English and Arabic keep $1,234.
const MONEY_LOCALES = {fr: 'fr-FR', tr: 'tr-TR', de: 'de-DE', ur: 'ur-PK', id: 'id-ID', ms: 'ms-MY', bn: 'bn-BD'};
const _moneyFmt = {};
const moneyFormatter = d => {
  const lang = typeof S !== 'undefined' && S && S.lang, loc = MONEY_LOCALES[lang];
  if(!loc) return null;
  const k = lang + d;
  if(!_moneyFmt[k]){
    try{ _moneyFmt[k] = new Intl.NumberFormat(loc + '-u-nu-latn', {style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol', minimumFractionDigits: d, maximumFractionDigits: d}); }
    catch(e){ _moneyFmt[k] = new Intl.NumberFormat(loc, {style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d}); }
  }
  return _moneyFmt[k];
};
const fmt = n => { const f = moneyFormatter(0); return f ? f.format(Math.round(n)) : (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US'); };
const fmt2 = n => { const f = moneyFormatter(2); return f ? f.format(n) : '$' + n.toFixed(2); };
const fmtNum = n => Math.round(n).toLocaleString((MONEY_LOCALES[typeof S !== 'undefined' && S && S.lang] || 'en-US') + '-u-nu-latn');
const emptyCargo = () => ({basic: 0, chrome: 0, gold: 0, smart: 0});
const blankDay = () => ({revenue: 0, branch: 0, contracts: 0, installs: 0, refunds: 0, materials: 0, wages: 0, upkeep: 0, fuel: 0, interest: 0,
  sold: 0, defects: 0, lost: 0, customers: 0});
const newWorker = () => ({n: Math.floor(Math.random() * WORKER_NAMES.length), mood: 65 + Math.floor(Math.random() * 20)});

function freshState(lang){
  return {
    v: 3, lang: lang || 'en', money: 300, day: 1, hour: 7, rep: 3, speed: 1,
    market: {basic: 10, chrome: 38, gold: 95, smart: 220},
    price: {basic: 10, chrome: 38, gold: 95, smart: 220, hose: 4},
    store: {basic: 6, chrome: 0, gold: 0, smart: 0, hose: 0}, shelves: 1, marketing: 0, cashier: 0,
    factories: FACTORY_DEF.map((d, i) => ({owned: i === 0, workers: [newWorker(), newWorker()], wageLvl: 0, machine: 1,
      nightShift: false, nightOwned: false, product: d.products[0], storage: Object.fromEntries(d.products.map(p => [p, 0])), progress: 0, strike: 0})),
    van: {cap: 12, engine: 1, count: 1}, vanCargo: [emptyCargo()],
    loan: 0, contracts: {offers: [], active: []}, job: null, events: [], returns: [],
    rival: {open: false, bought: false, strength: .3, price: {basic: 9.2, chrome: 35}},
    branches: {}, trucks: 0, decor: [],
    ach: {}, stats: {installs: 0, perfect: 0, contracts: 0, refunds: 0, bestDay: 0, debtFreeDays: 0},
    today: blankDay(), yesterday: null, earned: 0, sold: 0, won: false, over: false, sound: true, music: true,
  };
}
function load(){ try{ const s = JSON.parse(localStorage.getItem('shatafTycoon3')); return s && s.v === 3 ? s : null; }catch(e){ return null; } }
function save(){ try{ localStorage.setItem('shatafTycoon3', JSON.stringify(S)); }catch(e){} }
let S = load() || freshState();

// runtime-only state
let people = [], queue = [], floats = [], smoke = [], belts = [[], [], []], vans = [];
let serveT = 0, lastHour = Math.floor(S.hour), paused = false;

// ------------------------------------------------------------
//  derived values
// ------------------------------------------------------------
const absTime = () => S.day * 24 + S.hour;
const hasEvent = id => S.events.some(e => e.id === id);
const weather = () => hasEvent('rain') ? 'rain' : hasEvent('sand') ? 'sand' : 'clear';
const storeCap = () => 15 + (S.shelves - 1) * 15;
const isOpen = () => S.hour >= OPEN && S.hour < MOD.close;
const powerCut = () => hasEvent('power') && S.hour >= 10 && S.hour < 15;
const storageTotal = f => Object.values(f.storage).reduce((a, b) => a + b, 0);
const factoryOf = k => FACTORY_DEF.findIndex(d => d.products.includes(k));
const productivity = w => (0.6 + w.mood / 100 * 0.6) * MOD.prod * (MOD.workerMult ? MOD.workerMult(w) : 1);
const prodRate = f => PRODUCTS[f.product].rate * f.workers.reduce((a, w) => a + productivity(w), 0) * (1 + 0.5 * (f.machine - 1)) * MOD.speed;
const defectRate = f => PRODUCTS[f.product].defect / (1 + 0.7 * (f.machine - 1)) * MOD.defect * (MOD.defectF ? MOD.defectF(f) : 1);
const workerWage = i => FACTORY_DEF[i].wage * (1 + 0.1 * S.factories[i].wageLvl) * (S.factories[i].nightShift ? 1.6 : 1);
const avgMood = f => f.workers.reduce((a, w) => a + w.mood, 0) / Math.max(1, f.workers.length);
const serveTime = () => 2.4 * Math.pow(0.8, S.cashier - 1);
const cashierWage = () => S.cashier ? 30 + 10 * (S.cashier - 1) : 0;
const vanSpeed = () => (60 + 30 * S.van.engine) * (weather() === 'sand' ? 0.6 : 1) * MOD.vanSpeed;
const decorBonus = () => Math.min(0.15, S.decor.reduce((a, d) => a + DECOR[d.type].bonus, 0));
const rivalActive = () => S.rival.open && !S.rival.bought;
const goldUnlocked = () => S.factories[1].owned && S.factories[1].machine >= 2;
function rivalSteal(){
  if(!rivalActive()) return 0;
  const ratio = (S.price.basic / S.rival.price.basic + S.price.chrome / S.rival.price.chrome) / 2;
  return clamp(S.rival.strength * (ratio - 0.6), 0, 0.6);
}
function entryChance(){
  let c = 0.08 + S.rep * 0.06 + S.marketing * 0.06 + decorBonus();
  if(hasEvent('viral')) c += 0.15;
  if(hasEvent('eid')) c += 0.1;
  return clamp(c, 0, 0.92) * (1 - rivalSteal()) * MOD.entry;
}
function pedMult(){
  let m = 1.6;
  if(hasEvent('heatwave')) m *= 1.3;
  if(hasEvent('eid')) m *= 1.4;
  if(weather() === 'rain') m *= 0.6;
  if(weather() === 'sand') m *= 0.3;
  return m * MOD.ped;
}
function pedRate(h){
  if(h < 6 || h >= 22) return 0.12;
  if(h < 8) return 0.45;
  if(h < 12) return 0.7;
  if(h < 14) return 1.0;
  if(h < 17) return 0.75;
  if(h < 20) return 1.1;
  return 0.5;
}
function materialCost(k){
  let m = PRODUCTS[k].material;
  if(k === 'basic' && hasEvent('plastic') && !MOD.locked) m *= 2;
  if((k === 'chrome' || k === 'gold') && hasEvent('brass') && !MOD.locked) m *= 1.5;
  return m * MOD.material[k];
}
const knows = k => {
  const fi = factoryOf(k);
  if(S.store[k] > 0) return true;
  if(k === 'gold') return goldUnlocked();
  return S.factories[fi].owned;
};
const availableKinds = () => KINDS.filter(k => S.factories[factoryOf(k)].owned && (k !== 'gold' || goldUnlocked()));
function dailyCosts(){
  let wages = cashierWage(), upkeep = RENT + S.trucks * TRUCK_UPKEEP;
  S.factories.forEach((f, i) => { if(f.owned){ wages += f.workers.length * workerWage(i); upkeep += FACTORY_DEF[i].upkeep; } });
  for(const b of BRANCHES) if(S.branches[b.id]) upkeep += b.rent;
  return {wages, upkeep, interest: S.loan * LOAN_RATE};
}
const maxLoan = () => Math.min(50000, Math.round((3000 + S.earned * 0.1) * MOD.loanMult / 500) * 500);

// ------------------------------------------------------------
//  costs
// ------------------------------------------------------------
const cost = (base, lvl, g) => Math.round(base * Math.pow(g, lvl));
const hireCost    = i => cost([40, 90, 160][i], S.factories[i].workers.length - 2, 1.25);
const machineCost = i => cost([220, 700, 1800][i], S.factories[i].machine - 1, 1.8) * MOD.machine;
const nightCost   = i => [250, 600, 1200][i];
const bonusCost   = i => 20 * S.factories[i].workers.length;
const raiseCost   = i => 50 * S.factories[i].workers.length;
const UPGRADES = {
  shelves:   {group: 'store', icon: '🗄️', lvl: () => S.shelves,   price: () => cost(120, S.shelves - 1, 1.6),   buy: () => S.shelves++},
  marketing: {group: 'store', icon: '📣', lvl: () => S.marketing, price: () => cost(150, S.marketing, 1.7),    buy: () => S.marketing++},
  cashier:   {group: 'store', icon: '🧑‍💼', lvl: () => S.cashier,   price: () => S.cashier ? cost(150, S.cashier - 1, 1.6) : 100, buy: () => S.cashier++},
  vansize:   {group: 'van',   icon: '📦', lvl: () => S.van.cap,    price: () => cost(150, (S.van.cap - 12) / 8, 1.6), buy: () => S.van.cap += 8},
  engine:    {group: 'van',   icon: '🔧', lvl: () => S.van.engine, price: () => cost(120, S.van.engine - 1, 1.7),    buy: () => S.van.engine++},
  vancount:  {group: 'van',   icon: '🚚', lvl: () => S.van.count,  price: () => S.van.count >= 3 ? Infinity : cost(800, S.van.count - 1, 2), buy: () => { S.van.count++; S.vanCargo.push(emptyCargo()); }},
};

// ------------------------------------------------------------
//  log / fx
// ------------------------------------------------------------
function log(msg){ if(typeof uiLog === 'function') uiLog(msg); }
function floatText(x, y, z, text, color){ floats.push({x, y, z, text, color, t: 0}); }
function think(p, key, vars, time = 2.2){ p.thought = {key, vars}; p.thoughtT = time; }
function sfx(name){ if(typeof Sound !== 'undefined') Sound.play(name); }
function clockStr(){ const h = Math.floor(S.hour), m = Math.floor((S.hour - h) * 6) * 10; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; }

// ------------------------------------------------------------
//  people
// ------------------------------------------------------------
function makePed(dir, extra = {}){
  const plumber = Math.random() < (hasEvent('eid') ? 0.18 : 0.1);
  return Object.assign({
    x: dir > 0 ? PED_MIN : PED_MAX, y: SIDEWALK_Y + Math.random() * 10 - 4, dir, face: dir,
    speed: (32 + Math.random() * 22) * (weather() === 'rain' ? 1.3 : 1), phase: Math.random() * 6,
    skin: pick(['#f1c9a5','#e0ac83','#c68a5e','#a86b43','#7a4a2c','#f5d6bb']),
    shirt: pick(['#c0392b','#2e86c1','#27ae60','#8e44ad','#f39c12','#34495e','#16a085','#d35400','#7f8c8d','#ecf0f1']),
    pants: pick(['#2c3e50','#34495e','#5d4037','#1b2631','#566573','#7b5e3b']),
    hair: pick(['#1b1b1b','#3b2416','#5a3a22','#8d6e63','#bdbdbd']),
    scarf: !plumber && Math.random() < 0.3 ? pick(['#5d3a7a','#1f5f8b','#7a2d3a','#2d6a4f','#c2185b','#37474f']) : null,
    plumber, state: 'street', willEnter: false, willRival: false, kind: null, qty: 1, patience: 0,
    thought: null, thoughtT: 0, carry: null, timer: 0, tx: 0, umbrella: Math.random() < 0.8,
  }, extra);
}
const insideCount = () => people.filter(q => q.state !== 'street').length;
function spawnPedestrian(){
  if(people.length > 70) return;
  const p = makePed(Math.random() < .5 ? 1 : -1);
  if(isOpen() && insideCount() < MAX_INSIDE && Math.random() < entryChance() * (p.plumber ? 1.6 : 1)) p.willEnter = true;
  else if(rivalActive() && S.hour >= OPEN && S.hour < CLOSE && Math.random() < rivalSteal() * 0.7) p.willRival = true;
  people.push(p);
}
function spawnReturns(){
  if(!isOpen() || !S.returns.length || insideCount() >= MAX_INSIDE) return;
  const now = absTime();
  const i = S.returns.findIndex(r => r.due <= now);
  if(i < 0) return;
  const r = S.returns.splice(i, 1)[0];
  const p = makePed(-1, {x: DOOR_X + 260, willEnter: true, returning: r, plumber: false});
  people.push(p);
}
function moveToward(p, tx, dt){
  const d = tx - p.x, st = p.speed * dt;
  if(Math.abs(d) <= st){ p.x = tx; return true; }
  p.x += Math.sign(d) * st; p.face = Math.sign(d); p.walking = true; p.look = null;
  return false;
}
const SHELF_X = {basic: 48, chrome: 112, gold: 176, smart: 240};
function chooseKind(p){
  const w = {basic: 0.6, chrome: knows('chrome') ? 0.28 : 0, gold: knows('gold') ? 0.12 : 0, smart: knows('smart') ? 0.08 : 0};
  if(p.plumber){ w.chrome *= 1.6; w.smart *= 1.5; }
  const tot = Object.values(w).reduce((a, b) => a + b, 0);
  let r = Math.random() * tot;
  for(const k of KINDS){ r -= w[k]; if(r <= 0) return k; }
  return 'basic';
}
function decide(p){
  let k = p.kind;
  if(S.store[k] <= 0){
    const idx = KINDS.indexOf(k);
    const alt = idx > 0 ? KINDS[idx - 1] : null;
    if(alt && S.store[alt] > 0 && Math.random() < 0.4){ p.kind = k = alt; think(p, 'th_settle', {}, 1.5); }
    else { think(p, 'th_oos'); S.rep = clamp(S.rep - 0.06, 1, 5); S.today.lost++; return leaveStore(p); }
  }
  let willing = S.market[k] * (0.8 + Math.random() * 0.5) * (p.plumber ? 0.95 : 1) * MOD.willing * (MOD.willingK[k] || 1);
  if(rivalActive() && S.rival.price[k] && Math.random() < 0.5) willing = Math.min(willing, S.rival.price[k] * 1.08);
  if(S.price[k] > willing){
    const ripoff = S.price[k] > S.market[k] * 1.3;
    think(p, ripoff ? 'th_ripoff' : (rivalActive() && S.price[k] > S.rival.price[k] ? 'th_rival' : 'th_pricey'));
    S.rep = clamp(S.rep - (ripoff ? 0.05 : 0.01), 1, 5); S.today.lost++;
    return leaveStore(p);
  }
  p.qty = Math.min(p.qty, S.store[k]);
  S.store[k] -= p.qty;
  p.carry = k; p.patience = 22 + Math.random() * 10; p.maxPatience = p.patience;
  queue.push(p); p.state = 'toQueue';
}
function leaveStore(p){ const i = queue.indexOf(p); if(i >= 0) queue.splice(i, 1); p.state = 'leaving'; }
const queueSlotX = i => 292 - i * 22;

function serve(){
  const p = queue[0];
  if(!p || p.state !== 'queue') return false;
  if(p.returning){
    const r = p.returning;
    S.money -= r.price; S.today.refunds += r.price; S.stats.refunds++;
    S.rep = clamp(S.rep - 0.03, 1, 5);
    floatText(X(p.x), 3.4, Zof(p.y), `-${fmt(r.price)}`, '#d9534f');
    think(p, 'th_refunded', {}, 1.6);
    p.carry = null; p.returning = null; sfx('refund');
  } else {
    const k = p.carry;
    let total = S.price[k] * p.qty;
    // hose add-on
    let hose = false;
    if(S.store.hose > 0 && Math.random() < 0.35 * clamp(1.6 - S.price.hose / HOSE_MARKET, 0, 1)){
      S.store.hose--; total += S.price.hose; hose = true;
    }
    S.money += total; S.earned += total; S.sold += p.qty;
    S.today.revenue += total; S.today.sold += p.qty;
    S.rep = clamp(S.rep + (S.price[k] <= S.market[k] ? 0.03 : 0.01) * (p.plumber ? 1.5 : 1) + (k !== 'basic' ? 0.01 : 0), 1, 5);
    floatText(X(p.x), 3.4, Zof(p.y), `+${fmt(total)}`, '#1e9e5e');
    think(p, p.plumber ? 'th_plumber' : (hose ? 'th_hose' : 'th_thanks'), {n: p.qty}, 1.6);
    // will it break later?
    const f = S.factories[factoryOf(k)];
    const br = PRODUCTS[k].breakRate / (1 + 0.3 * (f.machine - 1)) * MOD.breakRate;
    for(let q = 0; q < p.qty; q++) if(Math.random() < br) S.returns.push({kind: k, price: S.price[k], due: absTime() + rnd(12, 48)});
    sfx('cash');
  }
  p.paid = true;
  leaveStore(p);
  serveT = 0;
  return true;
}

function updatePeople(dt){
  for(const p of people){
    p.walking = false; p.phase += dt * 9;
    if(p.thoughtT > 0) p.thoughtT -= dt;
    switch(p.state){
      case 'street':
        p.x += p.dir * p.speed * dt; p.walking = true; p.face = p.dir; p.look = null;
        if(p.willEnter && Math.abs(p.x - DOOR_X) < 3){
          if(isOpen()){ p.state = 'entering'; p.x = DOOR_X; S.today.customers++; if(p.returning) think(p, 'th_broken', {}, 3); }
          p.willEnter = false;
        }
        if(p.willRival && Math.abs(p.x - RIVAL_DOOR_X) < 3){ p.state = 'toRival'; p.x = RIVAL_DOOR_X; p.willRival = false; }
        break;
      case 'toRival':
        p.y -= 30 * dt; p.walking = true; p.look = 'in';
        if(p.y <= 266) p.gone = true;
        break;
      case 'entering':
        p.y -= 30 * dt; p.walking = true; p.look = 'in';
        if(p.y <= FLOOR_Y){
          p.y = FLOOR_Y;
          if(p.returning){
            p.carry = p.returning.kind; p.patience = 25; p.maxPatience = 25;
            queue.push(p); p.state = 'toQueue';
          } else {
            p.kind = chooseKind(p);
            p.qty = p.plumber ? 3 + Math.floor(Math.random() * 4) : 1;
            p.tx = SHELF_X[p.kind] + Math.random() * 30 - 15;
            p.state = 'toShelf';
          }
        }
        break;
      case 'toShelf':
        if(moveToward(p, p.tx, dt)){ p.state = 'browse'; p.timer = 1.2 + Math.random() * 1.5; p.look = 'in'; }
        break;
      case 'browse':
        p.timer -= dt; if(p.timer <= 0) decide(p);
        break;
      case 'toQueue': case 'queue': {
        const i = queue.indexOf(p);
        if(moveToward(p, queueSlotX(i), dt)){ p.state = 'queue'; p.face = 1; }
        if(p.state === 'queue'){
          p.patience -= dt;
          if(p.patience <= 0){
            if(p.returning){ S.rep = clamp(S.rep - 0.25, 1, 5); think(p, 'th_review'); log(t('log_badreview')); }
            else { S.store[p.carry] += p.qty; think(p, 'th_slow'); S.rep = clamp(S.rep - 0.1, 1, 5); log(t('log_gaveup')); }
            p.carry = null; S.today.lost++;
            leaveStore(p);
          }
        }
        break;
      }
      case 'leaving':
        if(moveToward(p, DOOR_X, dt)) p.state = 'exiting';
        break;
      case 'exiting':
        p.y += 30 * dt; p.walking = true; p.look = 'out';
        if(p.y >= SIDEWALK_Y){ p.y = SIDEWALK_Y; p.state = 'street'; p.dir = Math.random() < .5 ? 1 : -1; }
        break;
    }
  }
  people = people.filter(p => {
    const keep = !p.gone && (p.state !== 'street' || (p.x >= PED_MIN - 10 && p.x <= PED_MAX + 10));
    if(!keep) p.gone = true;
    return keep;
  });
}

// ------------------------------------------------------------
//  factories
// ------------------------------------------------------------
function factoryStatus(i){
  const f = S.factories[i];
  if(!f.owned) return {ok: false, code: 'sale'};
  if(f.strike) return {ok: false, code: 'strike'};
  if(powerCut()) return {ok: false, code: 'power'};
  if(!(f.nightShift || (S.hour >= WORK_START && S.hour < WORK_END))) return {ok: false, code: 'night'};
  if(storageTotal(f) >= FACTORY_CAP) return {ok: false, code: 'full'};
  if(S.money < materialCost(f.product)) return {ok: false, code: 'cash'};
  return {ok: true, code: 'ok'};
}
function produce(i, amount){
  const f = S.factories[i];
  if(!factoryStatus(i).ok) return;
  f.progress += amount;
  while(f.progress >= 1){
    if(!factoryStatus(i).ok){ f.progress = 0.99; return; }
    f.progress -= 1;
    const m = materialCost(f.product);
    S.money -= m; S.today.materials += m;
    if(Math.random() < defectRate(f)){
      S.today.defects++;
      floatText(X(FACTORY_X[i] + 80), 3.6, -4.5, t('defect'), '#d9534f');
    } else {
      f.storage[f.product]++;
      belts[i].push({x: FACTORY_X[i] + 66, kind: f.product});
      if(Math.random() < 0.3) sfx('clank');
    }
  }
}
function updateFactories(dt){
  S.factories.forEach((f, i) => {
    if(factoryStatus(i).ok){
      produce(i, prodRate(f) * dt);
      if(Math.random() < dt * 3) smoke.push({x: X(FACTORY_X[i]) + FACTORY_W / 20 - 1.8, y: 12.2, z: -11, r: .5, a: .55});
    }
    for(const it of belts[i]) it.x += 40 * dt;
    belts[i] = belts[i].filter(it => { const keep = it.x < FACTORY_X[i] + FACTORY_W - 72; if(!keep) it.gone = true; return keep; });
  });
  for(const s of smoke){ s.y += 1.4 * dt; s.x += (weather() === 'sand' ? 2 : 0.5) * dt; s.r += 0.5 * dt; s.a -= 0.1 * dt; }
  smoke = smoke.filter(s => s.a > 0);
}

// ------------------------------------------------------------
//  vans
// ------------------------------------------------------------
const dockX = i => FACTORY_X[i] + 130;
const idleX = i => dockX(0) - i * 95;
function syncVans(){
  while(S.vanCargo.length < S.van.count) S.vanCargo.push(emptyCargo());
  while(vans.length < S.van.count){ const i = vans.length; vans.push({i, x: idleX(i), dir: -1, state: 'idle', targetX: 0, timer: 0, then: null, idleFor: Math.random() * 4}); }
}
const cargoTotal = c => KINDS.reduce((a, k) => a + c[k], 0);
function need(k){ return storeCap() - S.store[k] - S.vanCargo.reduce((a, c) => a + c[k], 0); }
function vanDrive(v, x, then){ v.state = 'drive'; v.targetX = x; v.then = then; }
function vanWait(v, t, then){ v.state = 'wait'; v.timer = t; v.then = then; }
function planTrip(v){
  const cargo = S.vanCargo[v.i];
  let room = S.van.cap - cargoTotal(cargo), total = 0, totalNeed = 0;
  const plan = [];
  for(let fi = S.factories.length - 1; fi >= 0; fi--){
    const f = S.factories[fi]; if(!f.owned) continue;
    for(const k in f.storage){
      const n = Math.max(0, Math.min(f.storage[k], need(k), room));
      totalNeed += Math.max(0, need(k));
      if(n > 0){ plan.push([fi, k, n]); room -= n; total += n; }
    }
  }
  const worth = total >= Math.min(S.van.cap * 0.5, totalNeed) || (total > 0 && v.idleFor > 8);
  if(!worth || total <= 0) return;
  // reserve the goods right away so other vans don't plan for them
  for(const [fi, k, n] of plan){ S.factories[fi].storage[k] -= n; cargo[k] += n; }
  v.idleFor = 0;
  S.money -= FUEL * MOD.fuel; S.today.fuel += FUEL * MOD.fuel;
  const stops = [...new Set(plan.map(p => p[0]))].sort((a, b) => b - a);
  const toStore = () => vanDrive(v, STORE_DOCK + v.i * 10, () => vanWait(v, 1.6, () => {
    let n = 0;
    for(const k of KINDS){ const add = Math.min(cargo[k], storeCap() - S.store[k]); S.store[k] += add; n += cargo[k]; cargo[k] = 0; }
    floatText(X(STORE_DOCK), 3.5, 8, t('delivered', {n}), '#14324f');
    vanDrive(v, idleX(v.i), () => { v.state = 'idle'; });
  }));
  const next = idx => idx >= stops.length ? toStore() : vanDrive(v, dockX(stops[idx]), () => vanWait(v, 1.4, () => next(idx + 1)));
  next(0);
}
function updateVans(dt){
  syncVans();
  for(const v of vans){
    if(v.state === 'idle'){ v.idleFor += dt; if(Math.random() < dt * 2) planTrip(v); }
    else if(v.state === 'drive'){
      const d = v.targetX - v.x, st = vanSpeed() * dt;
      v.dir = Math.sign(d) || v.dir;
      if(Math.abs(d) <= st){ v.x = v.targetX; const fn = v.then; v.then = null; v.state = 'busy'; fn(); }
      else v.x += Math.sign(d) * st;
    } else if(v.state === 'wait'){
      v.timer -= dt;
      if(v.timer <= 0){ const fn = v.then; v.then = null; v.state = 'busy'; fn(); }
    }
  }
}

// ------------------------------------------------------------
//  contracts & installation jobs
// ------------------------------------------------------------
function genOffer(){
  const kinds = availableKinds();
  const k = pick(kinds);
  const ranges = {basic: [30, 120], chrome: [15, 60], gold: [5, 20], smart: [4, 12]};
  const qty = Math.max(5, Math.round(rnd(...ranges[k]) / 5) * 5);
  return {id: Math.random().toString(36).slice(2), c: Math.floor(Math.random() * CLIENTS.length), kind: k, qty,
    per: +(S.market[k] * rnd(1.15, 1.35)).toFixed(2), days: 2 + Math.floor(Math.random() * 4), expires: absTime() + 24};
}
function acceptContract(id){
  const i = S.contracts.offers.findIndex(o => o.id === id); if(i < 0) return;
  const o = S.contracts.offers.splice(i, 1)[0];
  o.due = absTime() + o.days * 24; o.delivered = 0;
  S.contracts.active.push(o);
  log(t('log_contract_acc', {c: clientName(o.c), n: o.qty, p: t('p_' + o.kind)}));
}
function declineContract(id){ S.contracts.offers = S.contracts.offers.filter(o => o.id !== id); }
const warehouseOf = k => S.factories[factoryOf(k)].storage[k] || 0;
function shipContract(id){
  const o = S.contracts.active.find(c => c.id === id); if(!o) return;
  const f = S.factories[factoryOf(o.kind)];
  const n = Math.min(o.qty - o.delivered, f.storage[o.kind] || 0);
  if(n <= 0) return;
  f.storage[o.kind] -= n; o.delivered += n;
  const pay = n * o.per;
  S.money += pay - 5; S.earned += pay; S.today.contracts += pay; S.today.fuel += 5;
  floatText(X(dockX(factoryOf(o.kind))), 4, 6, `+${fmt(pay)}`, '#1e9e5e');
  sfx('cash');
  if(o.delivered >= o.qty){
    const bonus = Math.round(o.qty * o.per * 0.1);
    S.money += bonus; S.earned += bonus; S.today.contracts += bonus;
    S.rep = clamp(S.rep + 0.2, 1, 5); S.stats.contracts++;
    S.contracts.active = S.contracts.active.filter(c => c !== o);
    log(t('log_contract_done', {c: clientName(o.c), b: fmt(bonus)}));
    toast('🤝 ' + t('log_contract_done', {c: clientName(o.c), b: fmt(bonus)}));
  }
}
function updateContracts(){
  const now = absTime();
  S.contracts.offers = S.contracts.offers.filter(o => o.expires > now);
  for(const o of [...S.contracts.active]){
    if(now > o.due){
      const pen = Math.round((o.qty - o.delivered) * o.per * 0.25);
      S.money -= pen; S.rep = clamp(S.rep - 0.3, 1, 5);
      S.contracts.active = S.contracts.active.filter(c => c !== o);
      log(t('log_contract_fail', {c: clientName(o.c), p: fmt(pen)}));
      toast('⚠️ ' + t('log_contract_fail', {c: clientName(o.c), p: fmt(pen)}), true);
    }
  }
  if(S.job && S.job.expires < now) S.job = null;
}
const clientName = c => CLIENTS[c][S.lang === 'ar' ? 1 : 0];
const homeName = c => HOME_CLIENTS[c][S.lang === 'ar' ? 1 : 0];
function hourly(){
  const h = Math.floor(S.hour);
  if(S.day >= 2 && h >= 8 && h <= 18 && S.contracts.offers.length < 3 && Math.random() < 0.14){
    S.contracts.offers.push(genOffer());
    log(t('log_new_offer'));
    if(typeof onNewOffer === 'function') onNewOffer();
  }
  if(!S.job && isOpen() && S.day >= 2 && Math.random() < 0.12){
    const kinds = KINDS.filter(k => S.store[k] > 0);
    if(kinds.length){
      const k = pick(kinds);
      S.job = {c: Math.floor(Math.random() * HOME_CLIENTS.length), kind: k, labor: {basic: 20, chrome: 30, gold: 50, smart: 80}[k], expires: absTime() + 3};
      log(t('log_new_job', {c: homeName(S.job.c)}));
      if(typeof onNewOffer === 'function') onNewOffer();
    }
  }
}
function startJob(){
  const j = S.job; if(!j || S.store[j.kind] < 1) return;
  S.store[j.kind]--;
  S.job = null;
  paused = true;
  MiniGame.start(j, score => {
    paused = false;
    const pay = Math.round(S.price[j.kind] + j.labor * score / 4 + (score === 4 ? j.labor * 0.25 : 0));
    S.money += pay; S.earned += pay; S.today.installs += pay; S.stats.installs++;
    if(score === 4){ S.stats.perfect++; S.rep = clamp(S.rep + 0.15, 1, 5); }
    if(score <= 1) S.rep = clamp(S.rep - 0.1, 1, 5);
    log(t('log_job_done', {c: homeName(j.c), p: fmt(pay), s: score}));
    sfx('cash');
  });
}

// ------------------------------------------------------------
//  finance, branches, rival, decor
// ------------------------------------------------------------
function spend(c){ if(S.money < c) return false; S.money -= c; return true; }
function borrow(a){ if(S.loan + a > maxLoan()) return; S.loan += a; S.money += a; log(t('log_borrow', {a: fmt(a)})); sfx('cash'); }
function repay(a){ a = Math.min(a, S.loan, Math.max(0, S.money)); if(a <= 0) return; S.loan -= a; S.money -= a; log(t('log_repay', {a: fmt(a)})); }
function openBranch(id){ const b = BRANCHES.find(x => x.id === id); if(S.branches[id] || !spend(b.cost)) return; S.branches[id] = true; log(t('log_branch', {b: t('br_' + id)})); toast('🏬 ' + t('log_branch', {b: t('br_' + id)})); }
function buyTruck(){ if(!spend(TRUCK_COST)) return; S.trucks++; log(t('log_truck')); }
function branchSales(){
  const open = [...BRANCHES.filter(b => S.branches[b.id]), ...(S.rival.bought ? [OUTLET] : [])];
  if(!open.length) return 0;
  let demand = open.reduce((a, b) => a + b.demand, 0) * (S.rep / 3) * (hasEvent('eid') ? 1.5 : 1) * (weather() === 'clear' ? 1 : 0.7);
  let units = Math.floor(Math.min(demand, S.trucks * TRUCK_CAP));
  const mix = {basic: .6, chrome: .25, gold: .1, smart: .05};
  let revenue = 0, sold = 0;
  for(const k of KINDS){
    const f = S.factories[factoryOf(k)];
    const pf = clamp(1.6 - S.price[k] / S.market[k], 0.2, 1);
    const n = Math.min(Math.floor(units * mix[k] * pf), f.storage[k] || 0);
    if(n > 0){ f.storage[k] -= n; revenue += n * S.price[k]; sold += n; }
  }
  S.money += revenue; S.earned += revenue; S.today.branch += revenue; S.sold += sold;
  if(open.length && !S.trucks) log(t('log_no_trucks'));
  else if(revenue) log(t('log_branch_sales', {n: sold, r: fmt(revenue)}));
  return revenue;
}
const buyoutCost = () => Math.round(15000 + S.rival.strength * 20000);
function counterAd(){ if(!rivalActive() || !spend(500)) return; S.rival.strength = clamp(S.rival.strength - 0.12, 0.1, 0.8); log(t('log_counterad')); }
function buyoutRival(){ if(!rivalActive() || !spend(buyoutCost())) return; S.rival.bought = true; S.rep = clamp(S.rep + 0.3, 1, 5); log(t('log_buyout')); toast('🏆 ' + t('log_buyout')); }
function orderHoses(){ if(S.store.hose >= HOSE_CAP || !spend(30)) return; S.store.hose = Math.min(HOSE_CAP, S.store.hose + 20); S.today.materials += 30; }
function setProduct(i, k){ const f = S.factories[i]; if(k === 'gold' && f.machine < 2) return; f.product = k; f.progress = 0; }

// ------------------------------------------------------------
//  daily cycle & events
// ------------------------------------------------------------
function rollEvent(){
  if(S.day < 2 || Math.random() > MOD.eventChance) return;
  const options = EVENT_LIST.filter(e => !hasEvent(e) && !(e === 'sand' && hasEvent('rain')) && !(e === 'rain' && hasEvent('sand')));
  const id = pick(options);
  if(id === 'inspection'){
    const bad = S.yesterday && S.yesterday.defects > 8;
    if(bad){ S.money -= 150; S.rep = clamp(S.rep - 0.2, 1, 5); toast('🕵️ ' + t('ev_inspection_fail'), true); log(t('ev_inspection_fail')); }
    else { S.rep = clamp(S.rep + 0.1, 1, 5); toast('🕵️ ' + t('ev_inspection_pass')); log(t('ev_inspection_pass')); }
    return;
  }
  if(id === 'viral') S.rep = clamp(S.rep + 0.4, 1, 5);
  S.events.push({id, days: EVENT_DAYS[id]});
  toast(t('ev_' + id + '_icon') + ' ' + t('ev_' + id), ['plastic', 'brass', 'power', 'sand'].includes(id));
  log(t('ev_' + id));
}
function endOfDay(){
  const c = dailyCosts();
  S.money -= c.wages + c.upkeep + c.interest;
  S.today.wages = c.wages; S.today.upkeep = c.upkeep; S.today.interest = c.interest;
  branchSales();
  // workers' mood & strikes
  S.factories.forEach((f, i) => {
    if(!f.owned) return;
    if(f.strike){ f.strike = 0; f.workers.forEach(w => w.mood = clamp(w.mood + 20, 0, 100)); log(t('log_strike_end', {f: t('f' + (i + 1))})); return; }
    f.workers.forEach(w => w.mood = clamp(w.mood - 4 - (f.nightShift ? 6 : 0) + 2 * f.wageLvl + (MOD.moodAdj ? MOD.moodAdj(w, f) : 0) + (Math.random() * 4 - 2), 0, 100));
    if(avgMood(f) < 25){ f.strike = 1; toast('✊ ' + t('log_strike', {f: t('f' + (i + 1))}), true); log(t('log_strike', {f: t('f' + (i + 1))})); }
  });
  S.yesterday = S.today;
  const y = S.today;
  const profit = y.revenue + y.branch + y.contracts + y.installs - y.refunds - y.materials - y.wages - y.upkeep - y.fuel - y.interest;
  S.stats.bestDay = Math.max(S.stats.bestDay, profit);
  S.stats.debtFreeDays = S.money >= 0 && S.loan === 0 ? S.stats.debtFreeDays + 1 : 0;
  log(t('log_day_closed', {d: S.day, s: fmt(y.revenue + y.branch + y.contracts + y.installs), p: fmt(profit)}));
  S.today = blankDay();
  S.day++;
  for(const k of KINDS){
    const base = PRODUCTS[k].market;
    S.market[k] = +clamp(S.market[k] * (1 + (Math.random() - 0.5) * 0.12), base * 0.8, base * 1.25).toFixed(2);
  }
  // rival
  if(!S.rival.open && S.day >= MOD.rivalDay){ S.rival.open = true; toast('🏪 ' + t('log_rival_open'), true); log(t('log_rival_open')); }
  if(rivalActive()){
    S.rival.strength = clamp(S.rival.strength + MOD.rivalGrowth - (S.rep - 3) * 0.04, 0.1, 0.8);
    for(const k of ['basic', 'chrome']) S.rival.price[k] = +(S.market[k] * rnd(0.85, 0.95)).toFixed(2);
  }
  // events
  S.events.forEach(e => e.days--);
  S.events = S.events.filter(e => e.days > 0);
  rollEvent();
  if(S.money < MOD.bankrupt){ S.over = true; if(typeof onGameOver === 'function') onGameOver(); }
  else if(S.money < 0) log(t('log_debt'));
  if(typeof renderAll === 'function') renderAll();
}

// ------------------------------------------------------------
//  main step
// ------------------------------------------------------------
function step(dt){
  S.hour += dt * 24 / DAY_SEC;
  if(S.hour >= 24){ S.hour -= 24; endOfDay(); }
  const hr = Math.floor(S.hour);
  if(hr !== lastHour){ lastHour = hr; hourly(); }
  if(Math.random() < pedRate(S.hour) * pedMult() * dt) spawnPedestrian();
  spawnReturns();
  updatePeople(dt);
  updateFactories(dt);
  updateVans(dt);
  updateContracts();
  if(S.cashier && queue[0] && queue[0].state === 'queue'){ serveT += dt; if(serveT >= serveTime()) serve(); }
  for(const f of floats) f.t += dt;
  floats = floats.filter(f => { const keep = f.t < 1.6; if(!keep) f.gone = true; return keep; });
}
