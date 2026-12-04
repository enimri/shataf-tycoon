'use strict';
// ============================================================
//  EXTRA SYSTEMS 4 — haggling, shelf layout, repairs, trade-ins,
//  night shop, materials, patents & lawsuits, unions, Eid rush, council,
//  disasters, delivery app, Dubai store, mascot, stats & replay,
//  tutorial, voices, accessibility settings
// ============================================================
const GRADES = {
  eco:   {mat: 0.75, brk: 1.6,  will: 0.95},
  std:   {mat: 1,    brk: 1,    will: 1},
  brass: {mat: 1.35, brk: 0.6,  will: 1.06},
  steel: {mat: 1.6,  brk: 0.35, will: 1.1},
};
const PATENT_COST = {basic: 800, chrome: 1200, gold: 1800, smart: 2200};
const POLICIES = ['tax', 'rentcap', 'parking', 'tourism', 'smallbiz'];
const SLOT_X = [48, 112, 176, 240];               // shelf slots, left (far) → right (near door)
const SLOT_BONUS = [-0.03, 0, 0.04, 0.08];
const DUBAI_COST = 25000, DUBAI_RENT = 150;
const NIGHT_GUARD = 45, MASCOT_WAGE = 40, COURIER_COST = 400, COURIER_WAGE = 20;

function extra4Defaults(){
  return {
    layout: ['basic', 'chrome', 'gold', 'smart'],
    tradeIn: false, scrap: 0, recycler: false,
    night: {on: false, guard: false},
    grade: {basic: 'std', chrome: 'std', gold: 'std', smart: 'std'},
    patents: {}, lawsuit: null,
    union: null, lowDays: [0, 0, 0], breakroom: [false, false, false],
    council: {policy: null, next: 14, cands: null, support: 0},
    dis: {quake: false, flood: 0, blackout: 0, generator: false},
    app: {on: false, rating: 4.2, couriers: 1, orders: [], trips: [], done: 0, late: 0},
    dubai: {open: false, stock: {basic: 0, chrome: 0, gold: 0, smart: 0}, mult: 1.3, sold: 0, today: 0},
    mascot: false, mascotDown: 0,
    hist: [], hourSales: Array(24).fill(0), hl: [], replay: null,
    tut: {step: 0, done: false}, rush: 0, tempCash: 0,
    settings: {big: false, cb: false, voices: false},
    stats4: {haggles: 0, repairs: 0, cases: 0, appDone: 0},
    repairQ: [],
  };
}
function ensureExtras4(s){
  const fresh = s.sold === 0 && s.day === 1;
  const d = extra4Defaults(); for(const k in d) if(s[k] === undefined) s[k] = d[k];
  if(!fresh && s.tut && s.tut.step === 0 && !s.tut.done) s.tut.done = true;
}
ensureExtras4(S);
const earn4 = (v, kind = 'revenue') => { S.money += v; S.earned += v; S.today[kind] += v; };
const hl = (icon, key, vars = {}) => { S.hl.push({h: +S.hour.toFixed(2), icon, key, vars}); if(S.hl.length > 40) S.hl.shift(); };
const nightHours = () => S.hour < OPEN || S.hour >= CLOSE;
const rushOn = () => hasEvent('eid') || S.rush > 0;

// ---------- 2. shelf layout ----------
function applyLayout(){
  S.layout.forEach((k, i) => { SHELF_X[k] = SLOT_X[i]; });
  if(typeof W3 !== 'undefined' && W3.moveShelves) W3.moveShelves();
}
function moveShelf(k, d){
  const i = S.layout.indexOf(k), j = i + d;
  if(j < 0 || j > 3 || !spend(100)) return;
  [S.layout[i], S.layout[j]] = [S.layout[j], S.layout[i]];
  applyLayout(); log(t('log_layout')); if(typeof renderAll === 'function') renderAll();
}
applyLayout();

// ---------- 1. haggling ----------
let haggles = [];
const _decide4 = decide;
decide = function(p){
  const lost = S.today.lost;
  _decide4(p);
  if(p.thief || p.vip || p.returning || S.today.lost === lost || !p.thought || !['th_pricey', 'th_rival'].includes(p.thought.key)) return;
  if(Math.random() > 0.55 || haggles.length >= 3 || S.store[p.kind] <= 0) return;
  S.today.lost--;
  p.haggling = true; p.hx = p.x; p.hy = p.y; p.state = 'haggle'; think(p, 'th_haggle', {}, 12);
  haggles.push({p, kind: p.kind, price: S.price[p.kind], t: 14});
};
function resolveHaggle(i, choice){
  const h = haggles[i]; if(!h) return;
  haggles.splice(i, 1);
  const p = h.p, k = h.kind; p.haggling = false; p.state = 'leaving'; p.thoughtT = 0;
  const chance = {discount: 0.88, hose: S.store.hose > 0 ? 0.68 : 0, firm: 0.33, timeout: 0}[choice];
  if(S.store[k] > 0 && Math.random() < chance){
    let pay = h.price * (choice === 'discount' ? 0.9 : 1);
    if(choice === 'hose') S.store.hose--;
    S.store[k]--; earn4(pay); S.sold++; S.today.sold++; S.stats4.haggles++;
    S.rep = clamp(S.rep + (choice === 'firm' ? 0 : 0.02), 1, 5);
    think(p, 'th_deal', {}, 2); p.emo = 'happy'; floatText(X(p.x), 3.4, Zof(p.y), `+${fmt(pay)}`, '#1e9e5e'); sfx('cash');
    if(typeof recordSale === 'function') recordSale(k, 1, pay);
  } else {
    S.today.lost++; think(p, choice === 'timeout' ? 'th_slow' : 'th_nodeal', {}, 2); p.emo = 'angry';
    S.rep = clamp(S.rep - (choice === 'firm' ? 0.01 : 0.02), 1, 5); sfx('bad');
  }
}

// ---------- 3. repairs ----------
function repairArrive(){
  if(S.repairQ.length >= 3) return;
  const k = pick(availableKinds());
  S.repairQ.push({kind: k, pay: Math.round({basic: 12, chrome: 22, gold: 38, smart: 45}[k] * rnd(0.9, 1.3)), until: absTime() + 5});
  toast('🔧 ' + t('log_repair_in', {p: t('p_' + k)}));
}
function finishRepair(i, ok, auto){
  const r = S.repairQ[i]; if(!r) return;
  S.repairQ.splice(i, 1);
  if(ok){ const pay = auto ? Math.round(r.pay * 0.5) : r.pay; earn4(pay, 'installs'); S.rep = clamp(S.rep + (auto ? 0.01 : 0.04), 1, 5); S.stats4.repairs++; hl('🔧', 'hl_repair', {p: fmt(pay)}); }
  else S.rep = clamp(S.rep - 0.03, 1, 5);
  if(typeof renderAll === 'function') renderAll();
}

// ---------- 4. trade-ins & recycling ----------
function sellScrap(){ if(S.scrap <= 0) return; const v = Math.round(S.scrap * 1.2); earn4(v, 'contracts'); log(t('log_scrap', {n: S.scrap, p: fmt(v)})); S.scrap = 0; renderAll(); }
function buyRecycler(){ if(S.recycler || !spend(2000)) return; S.recycler = true; log(t('log_recycler')); renderAll(); }

// ---------- 5. night shop ----------
function toggleNightShop(){ S.night.on = !S.night.on; renderAll(); }
function toggleNightGuard(){ S.night.guard = !S.night.guard; renderAll(); }

// ---------- 7. materials ----------
function setGrade(k, g){ S.grade[k] = g; renderAll(); }

// ---------- 8. patents & lawsuits ----------
function buyPatent(k){ if(S.patents[k] || !spend(PATENT_COST[k])) return; S.patents[k] = S.day; log(t('log_patent', {p: t('p_' + k)})); renderAll(); }
function fightCase(lawyer, ev){
  const c = S.lawsuit; if(!c || c.done) return;
  const fee = lawyer === 'top' ? 1500 : 300;
  if(!spend(fee)) return;
  let chance = (S.patents[c.kind] ? 0.5 : 0.12) + (lawyer === 'top' ? 0.25 : 0.05) + {receipts: 0.05, drawings: S.patents[c.kind] ? 0.15 : 0.05, witness: Math.random() < .5 ? 0.15 : -0.05}[ev];
  const win = Math.random() < chance;
  c.done = win ? 'won' : 'lost'; c.ev = ev; c.lawyer = lawyer; S.stats4.cases++;
  if(win){ c.award = Math.round(3000 + Math.random() * 3000); earn4(c.award, 'contracts'); S.rivals2.copy.strength = clamp(S.rivals2.copy.strength - 0.2, 0.1, 0.8); S.rep = clamp(S.rep + 0.1, 1, 5); hl('⚖️', 'hl_case_won', {p: fmt(c.award)}); }
  else { S.rep = clamp(S.rep - 0.05, 1, 5); }
  log(t(win ? 'log_case_won' : 'log_case_lost', {p: fmt(c.award || fee)})); renderAll();
}
function dropCase(){ if(!S.lawsuit) return; if(!S.lawsuit.done) S.rivals2.copy.strength = clamp(S.rivals2.copy.strength + 0.05, 0.1, 0.8); S.lawsuit = null; renderAll(); }

// ---------- 9. unions ----------
function unionAnswer(a){
  const u = S.union; if(!u) return;
  const f = S.factories[u.fi];
  if(a === 'raise'){ f.wageLvl++; f.workers.forEach(w => w.mood = clamp(w.mood + 15, 0, 100)); }
  else if(a === 'room'){ if(!spend(1500)) return; S.breakroom[u.fi] = true; f.workers.forEach(w => w.mood = clamp(w.mood + 12, 0, 100)); }
  else { f.strike = 1; f.workers.forEach(w => w.mood = clamp(w.mood - 10, 0, 100)); toast('✊ ' + t('log_strike', {f: t('f' + (u.fi + 1))}), true); }
  log(t('log_union_' + a, {f: t('f' + (u.fi + 1))})); S.union = null; renderAll();
}

// ---------- 10. Eid rush ----------
function hireTempCashier(){ if(S.tempCash >= S.day || !spend(100)) return; S.tempCash = S.day; renderAll(); }

// ---------- 11. council ----------
function newElection(){
  const a = pick(POLICIES); let b = pick(POLICIES); while(b === a) b = pick(POLICIES);
  S.council.cands = [a, b]; S.council.support = 0;
}
function sponsor(i){ if(!S.council.cands || !spend(500)) return; S.council.support = clamp(S.council.support + (i === 0 ? 0.15 : -0.15), -0.45, 0.45); renderAll(); }

// ---------- 12. disasters ----------
function repairQuake(){ if(!S.dis.quake || !spend(1500)) return; S.dis.quake = false; log(t('log_quake_fixed')); renderAll(); }
function buyGenerator(){ if(S.dis.generator || !spend(1200)) return; S.dis.generator = true; renderAll(); }
function rollDisaster(){
  if(S.day < 5 || Math.random() > 0.05) return;
  const id = pick(['quake', 'flood', 'blackout']);
  if(id === 'quake'){ if(S.dis.quake) return; S.dis.quake = true; S.rep = clamp(S.rep - 0.05, 1, 5); }
  if(id === 'flood'){ let lost = 0; for(const k of KINDS){ const n = Math.floor(S.store[k] * 0.3); S.store[k] -= n; lost += n; } S.dis.flood = 1; S.clean = Math.max(0, S.clean - 40); hl('🌊', 'hl_flood', {n: lost}); }
  if(id === 'blackout') S.dis.blackout = 1;
  toast(t('dis_' + id + '_icon') + ' ' + t('log_dis_' + id), true); log(t('log_dis_' + id)); Sound.play('bad');
}

// ---------- 13. delivery app ----------
function toggleApp(){ S.app.on = !S.app.on; renderAll(); }
function hireCourier(){ if(S.app.couriers >= 5 || !spend(COURIER_COST)) return; S.app.couriers++; renderAll(); }
function appOrder(){
  const ks = availableKinds(), k = pick(ks), d = Math.round(rnd(1, 5) * 10) / 10;
  S.app.orders.push({id: Math.random().toString(36).slice(2, 7), kind: k, dist: d, due: absTime() + 1 + d * 0.4, price: +(S.price[k] * 1.1 + 2).toFixed(2)});
}
function updateApp(){
  const a = S.app, now = absTime();
  // finish trips
  for(const tr of a.trips.slice()){
    if(!tr.delivered && now >= tr.arrive){
      tr.delivered = true; earn4(tr.price); S.sold++; S.today.sold++; a.done++; S.stats4.appDone++;
      const late = tr.arrive > tr.due;
      if(late){ a.late++; a.rating = clamp(a.rating - 0.08, 1, 5); } else a.rating = clamp(a.rating + 0.03, 1, 5);
      if(typeof recordSale === 'function') recordSale(tr.kind, 1, tr.price);
    }
    if(now >= tr.back) a.trips.splice(a.trips.indexOf(tr), 1);
  }
  // dispatch
  for(const o of a.orders.slice()){
    if(a.trips.length >= a.couriers) break;
    if(S.store[o.kind] <= 0) continue;
    S.store[o.kind]--; a.orders.splice(a.orders.indexOf(o), 1);
    const ride = o.dist * 0.3 * (weather() === 'rain' ? 1.4 : weather() === 'sand' ? 1.6 : 1);
    a.trips.push({kind: o.kind, price: o.price, due: o.due, start: now, arrive: now + ride, back: now + ride * 2, delivered: false});
  }
  // expire
  for(const o of a.orders.slice()) if(now > o.due + 2){ a.orders.splice(a.orders.indexOf(o), 1); a.rating = clamp(a.rating - 0.15, 1, 5); a.late++; }
}

// ---------- 14. Dubai ----------
function openDubai(){ if(S.dubai.open || !spend(DUBAI_COST)) return; S.dubai.open = true; toast('🏙️ ' + t('log_dubai')); log(t('log_dubai')); celebrate(5); renderAll(); }
function shipDubai(k){
  const f = S.factories[factoryOf(k)], n = Math.min(40, f.storage[k] || 0);
  if(!S.dubai.open || n <= 0 || !spend(150)) return;
  f.storage[k] -= n; S.dubai.stock[k] += n; S.today.fuel += 150; renderAll();
}
function setDubaiMult(d){ S.dubai.mult = clamp(+(S.dubai.mult + d).toFixed(2), 0.8, 2.5); renderAll(); }
function dubaiDaily(){
  const db = S.dubai; if(!db.open) return;
  let rev = 0, sold = 0;
  for(const k of KINDS){
    const base = {basic: 14, chrome: 9, gold: 6, smart: 5}[k] * (S.rep / 3) * (1.3 / db.mult) ** 2.2;
    const n = Math.min(db.stock[k], Math.round(base * rnd(0.7, 1.3)));
    db.stock[k] -= n; sold += n; rev += n * S.market[k] * db.mult;
  }
  rev = Math.round(rev); db.today = rev; db.sold += sold; earn4(rev, 'branch');
}

// ---------- 15. mascot ----------
function toggleMascot(){ if(!S.mascot && !spend(200)) return; S.mascot = !S.mascot; renderAll(); }
const mascotUp = () => S.mascot && S.mascotDown !== S.day;

// ---------- 16. stats ----------
function recordSale(k, n, v){ S.hourSales[Math.floor(S.hour) % 24] += v; }

// ---------- 18. tutorial ----------
const TUT = [
  {id: 'welcome', test: () => false},
  {id: 'speed', sel: '#speed', test: () => S.speed > 0},
  {id: 'store', sel: '#tabs', test: () => typeof tab !== 'undefined' && tab === 'store'},
  {id: 'price', sel: '#tabBody', test: () => KINDS.some(k => S.price[k] !== TUT_P0[k])},
  {id: 'serve', sel: '#world', test: () => S.sold >= 1},
  {id: 'factory', sel: '#tabs', test: () => typeof tab !== 'undefined' && tab === 'factories'},
  {id: 'goals', sel: '#tabs', test: () => typeof tab !== 'undefined' && tab === 'goals'},
  {id: 'done', test: () => false},
];
const TUT_P0 = {...S.price};
function tutNext(){ S.tut.step++; if(S.tut.step >= TUT.length){ S.tut.done = true; } }
function tutSkip(){ S.tut.done = true; }

// ============================================================
//  WRAPS
// ============================================================
const _cm4 = computeMods;
computeMods = function(){
  _cm4();
  const m = MOD;
  for(const k of KINDS){
    const g = GRADES[S.grade[k]] || GRADES.std;
    m.material[k] *= g.mat;
    const slot = S.layout.indexOf(k);
    m.willingK[k] = (m.willingK[k] || 1) * g.will * (1 + (SLOT_BONUS[slot] || 0));
  }
  if(S.recycler && S.scrap >= 10) for(const k of KINDS) m.material[k] *= 0.85;
  if(S.night.on){ m.close = 24; if(nightHours()) m.willing *= 1.15; }
  const pol = S.council.policy;
  if(pol === 'parking') m.entry *= 0.92;
  if(pol === 'tourism') m.ped *= 1.15;
  if(pol === 'smallbiz') for(const k of KINDS) m.material[k] *= 0.9;
  if(rushOn()){ m.ped *= 1.8; m.willing *= 1.05; }
  if(S.dis.quake) m.entry *= 0.7;
  if(S.dis.blackout && !S.dis.generator) m.speed *= 0.05; else if(S.dis.blackout) m.speed *= 0.8;
  if(mascotUp()) m.entry *= 1.06;
  const ma = m.moodAdj; m.moodAdj = (w, f) => ma(w, f) + (S.breakroom[S.factories.indexOf(f)] ? 3 : 0);
};

const _serve4 = serve;
serve = function(){
  const p = queue[0];
  const k = p && p.carry, ret = p && p.returning;
  const br = MOD.breakRate;
  if(k && !ret) MOD.breakRate = br * (GRADES[S.grade[k]] || GRADES.std).brk;
  const m0 = S.money;
  const ok = _serve4();
  MOD.breakRate = br;
  if(ok && k && !ret){
    const v = S.money - m0; recordSale(k, p.qty, v);
    if(S.tradeIn && Math.random() < 0.25){ S.money -= 2; S.today.revenue -= 2; S.scrap++; think(p, 'th_tradein', {}, 1.6); }
    if(!S.hl.some(x => x.key === 'hl_first')) hl('💵', 'hl_first', {p: fmt(v)});
    const best = S.hl.filter(x => x.key === 'hl_big').reduce((a, x) => Math.max(a, x.v || 0), 0);
    if(v >= 60 && v > best){ S.hl = S.hl.filter(x => x.key !== 'hl_big'); hl('💰', 'hl_big', {p: fmt(v)}); S.hl[S.hl.length - 1].v = v; }
  }
  return ok;
};

const _dailyCosts4 = dailyCosts;
dailyCosts = function(){
  const c = _dailyCosts4();
  if(S.council.policy === 'rentcap') c.upkeep = Math.round(c.upkeep * 0.8);
  if(S.council.policy === 'tax') c.upkeep += Math.round(Math.max(0, S.today.revenue) * 0.05);
  if(S.night.on){ c.wages += 30; if(S.night.guard) c.wages += NIGHT_GUARD; }
  if(S.mascot) c.wages += MASCOT_WAGE;
  if(S.dubai.open) c.upkeep += DUBAI_RENT;
  if(S.app.on) c.wages += S.app.couriers * COURIER_WAGE;
  return c;
};

const _updatePeople4 = updatePeople;
updatePeople = function(dt){
  // night shop: let night customers in before 8:00
  if(S.night.on && S.hour < OPEN) for(const p of people){
    if(p.state === 'street' && p.nightEnter && Math.abs(p.x - DOOR_X) < 3 && insideCount() < MAX_INSIDE){ p.state = 'entering'; p.x = DOOR_X; S.today.customers++; p.nightEnter = false; }
  }
  _updatePeople4(dt);
  for(const p of people) if(p.haggling){ p.x = p.hx; p.y = p.hy; p.walking = false; p.face = 1; }
};

const _spawnPed4 = spawnPedestrian;
spawnPedestrian = function(){
  const n = people.length;
  _spawnPed4();
  const p = people[n]; if(!p) return;
  if(S.night.on && S.hour < OPEN && Math.random() < entryChance() * 0.8) p.nightEnter = true;
  if(rushOn() && isOpen() && !p.willEnter && insideCount() < MAX_INSIDE && Math.random() < 0.25) p.willEnter = true;
};

const _hourly4 = hourly;
hourly = function(){
  _hourly4();
  const open = isOpen() || (S.night.on && S.hour < OPEN);
  if(open && S.night.on && nightHours() && !S.night.guard && S.day >= 2 && Math.random() < 0.1) spawnSpecial('thief');
  if(isOpen() && S.day >= 2 && Math.random() < 0.15) repairArrive();
  if(S.app.on && open && Math.random() < 0.5 * S.app.rating / 5) appOrder();
  if(S.app.on && open && rushOn() && Math.random() < 0.4) appOrder();
  S.repairQ = S.repairQ.filter(r => { if(absTime() > r.until){ S.rep = clamp(S.rep - 0.02, 1, 5); return false; } return true; });
  if(mascotUp() && (hasEvent('heatwave') || season() === 'summer') && S.hour >= 12 && S.hour < 16 && Math.random() < 0.15){ S.mascotDown = S.day; toast('🥵 ' + t('log_mascot_faint'), true); hl('🥵', 'hl_mascot'); }
};

let tempT = 0;
const _step4 = step;
step = function(dt){
  _step4(dt);
  if(paused) return;
  // haggle timers (real seconds)
  for(let i = haggles.length - 1; i >= 0; i--){ const h = haggles[i]; if(h.p.gone){ haggles.splice(i, 1); continue; } h.t -= dt; if(h.t <= 0) resolveHaggle(i, 'timeout'); }
  // Eid rush: temp cashier serves too
  if(S.tempCash === S.day && queue[0] && queue[0].state === 'queue'){ tempT += dt; if(tempT >= 2.2){ tempT = 0; serve(); } }
  if(S.app.on || S.app.trips.length) updateApp();
  if(!S.tut.done){ const st = TUT[S.tut.step]; if(st && st.test()) tutNext(); }
};

const _log4 = log;
log = function(msg){
  _log4(msg);
  if(/🦹|thief|لص|caught|مسك/i.test(msg)) hl('🦹', 'hl_raw', {m: msg});
  else if(/🌟|VIP/.test(msg)) hl('🌟', 'hl_raw', {m: msg});
};

const _endOfDay4 = endOfDay;
endOfDay = function(){
  // stats & replay snapshot (before the day resets)
  dubaiDaily();
  const y = S.today;
  const income = y.revenue + y.branch + y.contracts + y.installs;
  const costs = dailyCosts();
  S.replay = {day: S.day, hl: S.hl.slice(), revenue: income, sold: y.sold, lost: y.lost, hours: S.hourSales.slice()};
  S.hl = []; S.hourSales = Array(24).fill(0);
  _endOfDay4();
  const p = income - y.refunds - y.materials - costs.wages - costs.upkeep - y.fuel - costs.interest;
  S.hist.push({d: S.day - 1, inc: Math.round(income), profit: Math.round(p), sold: y.sold, lost: y.lost, rep: +S.rep.toFixed(2)});
  if(S.hist.length > 30) S.hist.shift();
  // scrap → recycler
  if(S.recycler && S.scrap >= 10) S.scrap -= 10;
  // unions
  S.factories.forEach((f, i) => {
    if(!f.owned || !f.workers.length) return;
    S.lowDays[i] = avgMood(f) < 45 ? S.lowDays[i] + 1 : 0;
    if(!S.union && S.lowDays[i] >= 3){ S.union = {fi: i, demand: pick(['raise', 'room'])}; S.lowDays[i] = 0; toast('✊ ' + t('log_union', {f: t('f' + (i + 1))}), true); log(t('log_union', {f: t('f' + (i + 1))})); }
  });
  // Eid al-Adha rush every 24 days
  if(S.rush > 0) S.rush--;
  if(S.day % 24 === 0){ S.rush = 2; toast('🐑 ' + t('log_rush')); log(t('log_rush')); celebrate(4); }
  // council
  if(!S.council.cands && S.day >= S.council.next - 3) newElection();
  if(S.day >= S.council.next && S.council.cands){
    const win = Math.random() < 0.5 + S.council.support ? 0 : 1;
    S.council.policy = S.council.cands[win]; S.council.cands = null; S.council.next = S.day + 14;
    toast('🗳️ ' + t('log_election', {p: t('pol_' + S.council.policy)})); log(t('log_election', {p: t('pol_' + S.council.policy)}));
  }
  // lawsuits: CopyCat copies a product
  if(!S.lawsuit && rival2Active('copy') && Math.random() < 0.1){
    const k = pick(availableKinds()); S.lawsuit = {kind: k, day: S.day, done: null};
    toast('🐒 ' + t('log_copied_k', {p: t('p_' + k)}), true); log(t('log_copied_k', {p: t('p_' + k)}));
  }
  // disasters
  if(S.dis.flood) S.dis.flood = 0;
  if(S.dis.blackout) S.dis.blackout = 0;
  rollDisaster();
};
