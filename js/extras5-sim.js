'use strict';
// ============================================================
//  EXTRA SYSTEMS 5 — recalls, IPO, renovations, academy, hammam,
//  rival bosses & sabotage, counterfeits, drought, phone (messages/news/
//  calls), personal life, outfits, restrooms, drones, robot store,
//  space programme, fashion trends, weekly events
// ============================================================
const BOSSES = {rival: {icon: '🧔', name: ['Abu Karim', 'أبو كريم']}, fancy: {icon: '💅', name: ['Madame Lulu', 'مدام لولو']}, copy: {icon: '🐒', name: ['Sami the Copier', 'سامي النسّاخ']}};
const RENO_ITEMS = {toilet: {cost: 120, icon: '🚽'}, sink: {cost: 90, icon: '🚰'}, shataf: {cost: 0, icon: '🚿'}, shower: {cost: 150, icon: '🛁'}, mirror: {cost: 40, icon: '🪞'}, plant: {cost: 25, icon: '🪴'}, cabinet: {cost: 70, icon: '🗄️'}};
const RENO_STYLES = {modern: 0, classic: 50, luxury: 150};
const CALLS = {
  angry:    {best: 'b', fx: {a: -0.06, b: 0.05, c: -0.02}},
  confused: {best: 'a', fx: {a: 0.04, b: -0.02, c: 0}},
  funny:    {best: 'c', fx: {a: 0, b: -0.01, c: 0.04}},
  prank:    {best: 'b', fx: {a: -0.01, b: 0.01, c: -0.03}},
  bulk:     {best: 'a', fx: {a: 0.03, b: 0, c: -0.02}},
  wrong:    {best: 'c', fx: {a: -0.01, b: 0, c: 0.02}},
};
const SPACE = [{cost: 3000, days: 3}, {cost: 5000, days: 3}, {cost: 8000, days: 3}, {cost: 10000, days: 0}];
const OUTFITS = {classic: 0, suit: 5, thobe: 10, chef: 15, gold: 25};
const HATS = {none: 0, cap: 3, tarboush: 8, crown: 30};
const PAINTS = {std: 0, red: 6, green: 12, gold: 20};
const WEEK_TYPES = ['sales', 'revenue', 'nolost', 'repairs'];
const RESTROOM_X = [-62, -36, -20, 26, 50];
const FAKE_PLACES = ['souq', 'mall', 'airport', 'port'];

function extra5Defaults(){
  return {
    recall: null, hiddenRecall: null,
    ipo: {listed: false, price: 10, value: 0, qStart: 0, qProfit: 0, target: 0, meeting: null, history: []},
    renoOffers: [], renoDone: 0,
    academy: {built: false, students: [], grads: 0},
    hammam: {built: false, price: 8, today: 0, visitors: 0, total: 0},
    msgs: [], news: [], unread: 0,
    fake: null, drought: 0, lowflow: {basic: false, chrome: false, gold: false, smart: false},
    call: null, calls: {ok: 0, bad: 0},
    life: {house: false, car: false, married: false, kids: []},
    look: {outfit: 'classic', hat: 'none', paint: 'std'},
    restrooms: [], drones: false, robot: false,
    space: {stage: 0, busy: 0, launched: false, launchT: 0},
    weekly: {key: null, type: 'sales', acc: 0, best: []},
    stats5: {recalls: 0, fakes: 0, launches: 0},
  };
}
function ensureExtras5(s){ const d = extra5Defaults(); for(const k in d) if(s[k] === undefined) s[k] = d[k]; }
ensureExtras5(S);
const achCount = () => Object.keys(S.ach || {}).length;
const bossName = id => BOSSES[id].name[L()];

// ---------- 9. phone: messages & news ----------
function msg(from, key, vars = {}, action = null){
  S.msgs.unshift({from, key, vars, day: S.day, h: +S.hour.toFixed(1), action}); if(S.msgs.length > 40) S.msgs.pop();
  S.unread++; if(typeof Sound !== 'undefined') Sound.play('click');
}
function news(key, vars = {}){ S.news.unshift({key, vars, day: S.day}); if(S.news.length > 20) S.news.pop(); }

// ---------- 1. recalls ----------
function doRecall(){
  const r = S.recall; if(!r) return;
  const c = Math.round(r.n * S.market[r.kind] * 1.2); S.money -= c; S.today.refunds += c;
  S.rep = clamp(S.rep + 0.1, 1, 5); S.stats5.recalls++; news('nw_recall_honest', {p: t('p_' + r.kind)});
  log(t('log_recall', {n: r.n, p: t('p_' + r.kind), c: fmt(c)})); S.recall = null; renderAll();
}
function hideRecall(){
  const r = S.recall; if(!r) return;
  S.hiddenRecall = {kind: r.kind, n: r.n, due: S.day + 2 + Math.floor(Math.random() * 6), caught: Math.random() < 0.6};
  S.recall = null; renderAll();
}

// ---------- 2. IPO ----------
const canIPO = () => !S.stock.public && S.earned >= 20000;
// the Stocks-tab listing (ipo() / S.stock) is the one listing; this layer adds quarterly targets + shareholder meetings on top
function startQuarters(){
  const a = avgProfit();
  Object.assign(S.ipo, {listed: true, qStart: S.day, qProfit: 0, target: Math.max(2000, Math.round((Number.isFinite(a) ? a : 200) * 10 * 1.1))});
}
function goPublic(){
  if(!canIPO()) return;
  ipo(); if(!S.stock.public) return;
  startQuarters(); news('nw_ipo'); renderAll();
}
const sharePx = () => S.stock.public ? sharePrice() : 0;
const bumpPx = f => { if(S.stock.public){ S.stock.price = +(S.stock.price * f).toFixed(2); } };
const avgProfit = () => { const h = (S.hist || []).slice(-7).filter(d => Number.isFinite(d.profit)); return h.length ? h.reduce((a, d) => a + d.profit, 0) / h.length : 200; };
function meetingAnswer(a){
  const m = S.ipo.meeting; if(!m) return;
  if(a === 'cut'){ S.factories.forEach(f => { if(f.wageLvl > 0) f.wageLvl--; f.workers.forEach(w => w.mood = clamp(w.mood - 10, 0, 100)); }); bumpPx(1.05); }
  else if(a === 'expand'){ if(!spend(3000)) return; S.rep = clamp(S.rep + 0.1, 1, 5); bumpPx(1.08); }
  else { bumpPx(0.9); S.rep = clamp(S.rep - 0.05, 1, 5); }
  S.ipo.meeting = null; renderAll();
}

// ---------- 3. renovations ----------
function newReno(){
  if(S.renoOffers.length >= 2) return;
  const style = pick(Object.keys(RENO_STYLES)), budget = Math.round((500 + Math.random() * 600 + RENO_STYLES[style] * 2) / 10) * 10;
  S.renoOffers.push({id: Math.random().toString(36).slice(2, 7), c: Math.floor(Math.random() * CLIENTS.length), style, budget, pay: Math.round(budget * 1.6), until: S.day + 3});
}
function scoreReno(o, grid, tiles){
  const items = grid.filter(Boolean), cnt = k => items.filter(x => x === k).length;
  const cost = items.reduce((a, k) => a + RENO_ITEMS[k].cost, 0) + RENO_STYLES[tiles];
  let s = 0; const notes = [];
  for(const k of ['toilet', 'sink', 'shataf']) if(cnt(k)) s += 20; else notes.push('rn_need_' + k);
  const adj = (i, j) => { const ax = i % 5, ay = Math.floor(i / 5), bx = j % 5, by = Math.floor(j / 5); return Math.abs(ax - bx) + Math.abs(ay - by) === 1; };
  const idx = k => grid.map((x, i) => x === k ? i : -1).filter(i => i >= 0);
  if(idx('toilet').some(i => idx('shataf').some(j => adj(i, j)))){ s += 15; } else if(cnt('toilet') && cnt('shataf')) notes.push('rn_far');
  if(idx('sink').some(i => idx('mirror').some(j => adj(i, j)))) s += 5;
  if(tiles === o.style) s += 15; else notes.push('rn_style');
  s += Math.min(10, (cnt('plant') + cnt('cabinet') + cnt('shower')) * 4);
  if(items.length > 9){ s -= 10; notes.push('rn_crowded'); }
  if(cost > o.budget){ s -= Math.ceil((cost - o.budget) / 20); notes.push('rn_budget'); }
  return {score: clamp(s, 0, 100), cost, notes};
}
function submitReno(id, grid, tiles){
  const i = S.renoOffers.findIndex(o => o.id === id); if(i < 0) return null;
  const o = S.renoOffers[i], r = scoreReno(o, grid, tiles);
  if(grid.includes('shataf')){ const k = ['gold', 'smart', 'chrome', 'basic'].find(x => S.store[x] > 0); if(!k){ return {err: 'rn_no_shataf'}; } S.store[k]--; }
  S.renoOffers.splice(i, 1);
  const pay = Math.round(o.pay * r.score / 100);
  S.money += pay - r.cost; S.earned += pay; S.today.installs += pay; S.today.materials += r.cost;
  S.rep = clamp(S.rep + (r.score >= 80 ? 0.12 : r.score >= 50 ? 0.03 : -0.08), 1, 5); S.renoDone++;
  log(t('log_reno', {c: clientName(o.c), s: r.score, p: fmt(pay)}));
  return Object.assign(r, {pay});
}

// ---------- 4. academy ----------
function buildAcademy(){ if(S.academy.built || !spend(5000)) return; S.academy.built = true; log(t('log_academy')); news('nw_academy'); renderAll(); }
function enroll(){ const a = S.academy; if(!a.built || a.students.length >= 4 || !spend(200)) return; a.students.push(S.day + 5); renderAll(); }

// ---------- 5. hammam ----------
function buildHammam(){ if(S.hammam.built || !spend(12000)) return; S.hammam.built = true; toast('♨️ ' + t('log_hammam')); log(t('log_hammam')); news('nw_hammam'); celebrate(3); renderAll(); }
function setHammamPrice(d){ S.hammam.price = clamp(S.hammam.price + d, 3, 25); renderAll(); }
function hammamDaily(){
  const h = S.hammam; if(!h.built) return;
  const se = season(), v = Math.max(0, Math.round(40 * (S.rep / 3) * (se === 'winter' ? 1.4 : se === 'summer' ? 0.7 : 1) * Math.pow(8 / h.price, 1.2) * (S.drought ? 0.6 : 1) * rnd(0.8, 1.2)));
  const water = Math.round(v * 0.5 * (S.drought ? 3 : 1));
  h.visitors = v; h.today = v * h.price - 60 - water; h.total += v;
  S.money += v * h.price - 60 - water; S.earned += v * h.price; S.today.branch += v * h.price; S.today.upkeep += 60 + water;
  const need = Math.floor(v / 25);
  if(need){ const k = KINDS.find(x => S.store[x] >= need); if(k) S.store[k] -= need; else S.rep = clamp(S.rep - 0.03, 1, 5); }
}

// ---------- 6. rival bosses ----------
function bossesDaily(){
  const active = [rivalActive() && 'rival', rival2Active('fancy') && 'fancy', rival2Active('copy') && 'copy'].filter(Boolean);
  if(!active.length) return;
  const b = pick(active);
  if(Math.random() < 0.25) msg(b, 'tt_' + Math.floor(Math.random() * 6));
  if(S.day >= 6 && Math.random() < 0.08){
    const kind = pick(['fake', 'poach', 'leak']);
    if(kind === 'fake'){ S.rep = clamp(S.rep - 0.12, 1, 5); msg(b, 'sb_fake', {}, 'report'); news('nw_fake_reviews'); }
    if(kind === 'poach'){
      const fs = S.factories.filter(f => f.owned && f.workers.length > 1), f = fs.length && pick(fs);
      const w = f && f.workers.find(x => x.mood < 70);
      if(w){ f.workers.splice(f.workers.indexOf(w), 1); msg(b, 'sb_poach', {n: WORKER_NAMES[w.n][L()]}); } else msg(b, 'sb_poach_fail');
    }
    if(kind === 'leak'){ if(S.rival.price) for(const k in S.rival.price) S.rival.price[k] = +(S.rival.price[k] * 0.88).toFixed(2); msg(b, 'sb_leak'); }
  }
}
function reportFake(i){ const m = S.msgs[i]; if(!m || m.action !== 'report' || !spend(100)) return; m.action = 'done'; S.rep = clamp(S.rep + 0.09, 1, 5); renderAll(); }

// ---------- 7. counterfeits ----------
function startFake(){
  const path = []; for(let i = 0; i < 3; i++) path.push(pick(FAKE_PLACES));
  S.fake = {stage: 0, path, tried: -1, days: 0, clues: []};
  toast('🕶️ ' + t('log_fake'), true); log(t('log_fake')); news('nw_fake');
}
function investigate(place){
  const f = S.fake; if(!f || f.stage >= 3 || f.tried === S.day || !spend(50)) return;
  f.tried = S.day;
  if(place === f.path[f.stage]){ f.clues.push(place); f.stage++; toast('🔎 ' + t('fk_found_' + f.stage)); }
  else toast('🔎 ' + t('fk_nothing', {p: t('fp_' + place)}), true);
  renderAll();
}
function callPolice(){
  const f = S.fake; if(!f) return;
  if(f.stage >= 3){ earn5(2000); S.rep = clamp(S.rep + 0.2, 1, 5); S.stats5.fakes++; toast('🚓 ' + t('log_fake_caught')); log(t('log_fake_caught')); news('nw_fake_caught'); celebrate(3); S.fake = null; }
  else { S.rep = clamp(S.rep - 0.05, 1, 5); toast('🚓 ' + t('log_police_early'), true); f.stage = Math.max(0, f.stage - 1); }
  renderAll();
}
const earn5 = (v, kind = 'contracts') => { S.money += v; S.earned += v; S.today[kind] += v; };

// ---------- 8. drought ----------
function retool(k){ if(S.lowflow[k] || !spend(300)) return; S.lowflow[k] = true; log(t('log_lowflow', {p: t('p_' + k)})); renderAll(); }

// ---------- 19. calls ----------
function answerCall(o){
  const c = S.call; if(!c || c.done) return;
  const def = CALLS[c.id], d = def.fx[o];
  S.rep = clamp(S.rep + d, 1, 5); c.done = o; c.good = o === def.best;
  if(c.id === 'bulk' && o === 'a'){ const k = KINDS.find(x => S.store[x] >= 5); if(k){ S.store[k] -= 5; earn5(Math.round(S.price[k] * 5), 'revenue'); S.sold += 5; } }
  S.calls[c.good ? 'ok' : 'bad']++; renderAll();
}
function hangUp(){ S.call = null; renderAll(); }

// ---------- 10. life ----------
function buyLife(k){
  const L5 = S.life, cost = {house: 8000, car: 3000, married: 5000}[k];
  if(L5[k] || (k === 'married' && !L5.house) || !spend(cost)) return;
  L5[k] = true;
  if(k === 'house') S.rep = clamp(S.rep + 0.1, 1, 5);
  if(k === 'married'){ celebrate(6); news('nw_wedding'); msg('family', 'fm_wedding'); }
  log(t('log_life_' + k)); renderAll();
}

// ---------- 11. looks ----------
function setLook(k, v){
  const need = {outfit: OUTFITS, hat: HATS, paint: PAINTS}[k][v];
  if(achCount() < need) return;
  S.look[k] = v; renderAll();
}

// ---------- 13-15. restrooms, drones, robot ----------
function buildRestroom(){ if(S.restrooms.length >= RESTROOM_X.length || !spend(1500)) return; S.restrooms.push(S.day); S.rep = clamp(S.rep + 0.05, 1, 5); news('nw_restroom', {n: S.restrooms.length}); log(t('log_restroom')); renderAll(); }
const dronesFly = () => S.drones && weather() === 'clear';
function buyDrones(){ if(S.drones || !spend(3000)) return; S.drones = true; news('nw_drones'); renderAll(); }
function buyRobot(){ if(S.robot || !spend(20000)) return; S.robot = true; news('nw_robot'); celebrate(3); renderAll(); }

// ---------- 17. space ----------
function spaceNext(){
  const sp = S.space, st = SPACE[sp.stage];
  if(!st || sp.busy > S.day || sp.launched || !spend(st.cost)) return;
  if(sp.stage === 3){ sp.launched = true; sp.launchT = 1; S.stats5.launches++; news('nw_launch'); renderAll(); return; }
  sp.busy = S.day + st.days; sp.stage++; renderAll();
}
function launchDone(){ earn5(60000); S.rep = clamp(S.rep + 0.5, 1, 5); toast('🚀 ' + t('log_launch')); log(t('log_launch')); celebrate(10); renderAll(); }

// ---------- 20. weekly event ----------
function weekKey(d = new Date()){
  const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = x.getUTCDay() || 7;
  x.setUTCDate(x.getUTCDate() + 4 - day); const y0 = new Date(Date.UTC(x.getUTCFullYear(), 0, 1));
  return x.getUTCFullYear() + '-W' + Math.ceil(((x - y0) / 864e5 + 1) / 7);
}
const dayVal = type => ({sales: S.today.sold, revenue: Math.round(S.today.revenue), nolost: S.today.sold - S.today.lost * 3}[type] || 0);
function weekLive(){
  const w = S.weekly;
  return w.type === 'repairs' ? (S.stats4 ? S.stats4.repairs : 0) - (w.rep0 || 0) : w.acc + dayVal(w.type);
}
function checkWeek(){
  const k = weekKey(), w = S.weekly;
  if(w.key === k) return;
  if(w.key){ w.best.push({key: w.key, type: w.type, val: weekLive()}); w.best.sort((a, b) => b.val - a.val); w.best = w.best.slice(0, 12); }
  const n = +k.split('W')[1];
  Object.assign(w, {key: k, type: WEEK_TYPES[n % WEEK_TYPES.length], acc: -dayVal(WEEK_TYPES[n % WEEK_TYPES.length]), rep0: S.stats4 ? S.stats4.repairs : 0});
}
checkWeek();

// ============================================================
//  WRAPS
// ============================================================
const _cm5 = computeMods;
computeMods = function(){
  _cm5();
  const m = MOD;
  if(S.hiddenRecall && S.hiddenRecall.scandal) m.entry *= 0.85;
  if(S.fake) m.entry *= 0.94;
  if(S.drought){ for(const k of KINDS){ m.willingK[k] = (m.willingK[k] || 1) * (S.lowflow[k] ? 1.25 : 0.85); m.material[k] *= 1.1; } }
  if(S.academy.built) m.entry *= 1 + Math.min(0.08, S.academy.grads * 0.005);
  if(S.life.married) m.willing *= 1.02;
  m.entry *= 1 + Math.min(3, S.life.kids.length) * 0.01 + S.restrooms.length * 0.02;
  if(S.trend && S.design && S.design.color === S.trend) m.willingK[S.design.base] = (m.willingK[S.design.base] || 1) * 1.07;
};

const _dailyCosts5 = dailyCosts;
dailyCosts = function(){
  const c = _dailyCosts5();
  if(S.academy.built) c.upkeep += 40;
  if(S.robot) c.upkeep += 50;
  if(S.drones) c.upkeep += 25;
  if(S.life.house) c.upkeep += 20;
  c.upkeep += S.restrooms.length * 10;
  return c;
};

const _driveDeliver5 = driveDeliver;
driveDeliver = function(bonus){ return _driveDeliver5(S.life.car ? Math.round(bonus * 1.25) : bonus); };

const _retire5 = retire;
retire = function(){
  const before = S.dyn.gen;
  _retire5();
  if(S.dyn.gen > before && S.life.kids.length){
    const kid = S.life.kids.shift(); S.dyn.name = kid.n;
    toast('👶➡️👑 ' + t('log_kid_heir', {n: HEIR_NAMES[kid.n][L()]})); log(t('log_kid_heir', {n: HEIR_NAMES[kid.n][L()]}));
  }
};

const _updateApp5 = updateApp;
updateApp = function(){
  const n0 = S.app.trips.length;
  _updateApp5();
  for(const tr of S.app.trips) if(tr.drone === undefined){
    tr.drone = dronesFly();
    if(tr.drone){ const r = (tr.arrive - tr.start) * 0.45; tr.arrive = tr.start + r; tr.back = tr.start + r * 2; }
  }
};

let robotT = 0;
const _step5 = step;
step = function(dt){
  _step5(dt);
  if(paused) return;
  if(S.robot){
    if(queue[0] && queue[0].state === 'queue'){ robotT += dt; if(robotT >= 1.6){ robotT = 0; serve(); } }
    for(const p of queue) if(!p.patBoost && p.maxPatience){ p.patBoost = true; p.patience *= 1.5; p.maxPatience *= 1.5; }
  }
  if(S.space.launched && S.space.launchT > 0){ S.space.launchT += dt; if(S.space.launchT > 14){ S.space.launchT = 0; launchDone(); } }
};

const _hourly5 = hourly;
hourly = function(){
  _hourly5();
  if(isOpen() && !S.call && S.day >= 2 && Math.random() < 0.08){ S.call = {id: pick(Object.keys(CALLS)), done: null}; if(typeof onPhoneRing === 'function') onPhoneRing(); }
  if(S.robot){ for(const k of KINDS){ const f = S.factories[factoryOf(k)]; if(!f.owned) continue; const n = Math.min(8, f.storage[k] || 0, storeCap() - S.store[k]); if(n > 0){ f.storage[k] -= n; S.store[k] += n; } } }
  checkWeek();
};

const _endOfDay5 = endOfDay;
endOfDay = function(){
  hammamDaily();
  const y = S.today;
  const dv = dayVal(S.weekly.type);
  _endOfDay5();
  S.weekly.acc += dv;
  checkWeek();
  // recalls
  if(!S.recall && !S.hiddenRecall && S.day >= 5 && y.sold > 20 && Math.random() < 0.05){
    const k = pick(availableKinds()); S.recall = {kind: k, n: Math.max(3, Math.round(y.sold * 0.15))};
    toast('⚠️ ' + t('log_recall_found', {p: t('p_' + k)}), true);
  }
  const hr = S.hiddenRecall;
  if(hr && S.day >= hr.due){
    if(hr.caught && !hr.scandal){ hr.scandal = true; hr.until = S.day + 5; S.rep = clamp(S.rep - 0.6, 1, 5); S.money -= 2000; toast('📰 ' + t('log_recall_scandal'), true); log(t('log_recall_scandal')); news('nw_recall_scandal'); }
    else if(!hr.caught) S.hiddenRecall = null;
    if(hr.scandal && S.day >= hr.until) S.hiddenRecall = null;
  }
  // IPO quarter
  const ip = S.ipo;
  if(S.stock.public && !ip.listed) startQuarters();
  if(ip.listed && !Number.isFinite(ip.target)) startQuarters();
  if(ip.listed){
    const last = S.hist[S.hist.length - 1]; if(last && Number.isFinite(last.profit)) ip.qProfit += last.profit;
    if(S.day - ip.qStart >= 10){
      const hit = ip.qProfit >= ip.target;
      ip.history.push({day: S.day, profit: Math.round(ip.qProfit), target: ip.target, hit});
      bumpPx(hit ? 1.15 : 0.85);
      if(hit){ S.rep = clamp(S.rep + 0.1, 1, 5); news('nw_quarter_hit'); } else { ip.meeting = {profit: Math.round(ip.qProfit), target: ip.target}; news('nw_quarter_miss'); }
      msg('board', hit ? 'bd_hit' : 'bd_miss', {p: fmt(ip.qProfit), t: fmt(ip.target)});
      ip.target = Math.round(Math.max(ip.target * 1.08, ip.qProfit * 1.05)); ip.qProfit = 0; ip.qStart = S.day;
    }
  }
  // renovations
  S.renoOffers = S.renoOffers.filter(o => o.until >= S.day);
  if(S.day >= 3 && Math.random() < 0.5) newReno();
  // academy
  const a = S.academy;
  if(a.built){
    const done = a.students.filter(d => d <= S.day).length;
    if(done){ a.grads += done; a.students = a.students.filter(d => d > S.day); msg('academy', 'ac_grad', {n: done}); }
    if(a.grads) earn5(a.grads * 12, 'installs');
  }
  // bosses, counterfeit, drought
  bossesDaily();
  if(S.fake){ S.fake.days++; if(S.fake.days > 10){ S.rep = clamp(S.rep - 0.2, 1, 5); log(t('log_fake_gone')); S.fake = null; } }
  else if(S.day >= 8 && Math.random() < 0.04) startFake();
  if(S.drought > 0) S.drought--;
  else if(S.day >= 6 && Math.random() < 0.05){ S.drought = 4; toast('🏜️ ' + t('log_drought'), true); log(t('log_drought')); news('nw_drought'); }
  // kids
  const lf = S.life;
  if(lf.married && lf.kids.length < 3 && Math.random() < 0.08){ const kid = {n: Math.floor(Math.random() * HEIR_NAMES.length), born: S.day}; lf.kids.push(kid); toast('👶 ' + t('log_baby', {n: HEIR_NAMES[kid.n][L()]})); msg('family', 'fm_baby', {n: HEIR_NAMES[kid.n][L()]}); celebrate(3); }
  // daily headline
  if(Math.random() < 0.5) news('nw_gen_' + Math.floor(Math.random() * 6), {d: S.day});
  const yd = S.hist[S.hist.length - 1]; if(yd && yd.profit >= S.stats.bestDay && yd.profit > 300) news('nw_record', {p: fmt(yd.profit)});
};
