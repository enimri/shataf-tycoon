'use strict';
// ============================================================
//  EXTRA SYSTEMS 6 — accessories & upsell, trade-in & scrap, disaster
//  insurance, cruise-ship tourists & souvenirs, football tournament,
//  employee of the month, grandpa's memories, Shataf Olympics,
//  pre-orders, gift wrapping, bundles, government tenders, metro station,
//  street-art mural, pigeons & falconer, crowdfunding, kids' corner.
//  (install-as-app, save codes and brag cards live in extras6-ui.js)
// ============================================================
const ACCS = {filter: {cost: 1.2, market: 6, icon: '🧽'}, holder: {cost: 2, market: 9, icon: '🪝'}, hook: {cost: .8, market: 4, icon: '🔩'}};
const ACC_KEYS = Object.keys(ACCS);
const UPSELL_COST = [0, 400, 900, 1800];
const INS_PLANS = {basic: {fee: 15, cover: 0.5}, full: {fee: 35, cover: 1}};
const SOUV = {cost: 1.5, market: 7};
const TEAMS = ['falcons', 'camels', 'lions', 'sharks'];
const TEAM_COL = {falcons: '#1565c0', camels: '#c8a165', lions: '#c62828', sharks: '#00897b'};
const MEMORIES = [
  {id: 'first_sale', test: () => S.sold >= 1, gift: 50},
  {id: 'k1', test: () => S.earned >= 1000, gift: 100},
  {id: 'factory2', test: () => S.factories[1] && S.factories[1].owned, gift: 200},
  {id: 'day30', test: () => S.day >= 30, gift: 300},
  {id: 'k25', test: () => S.earned >= 25000, gift: 500},
  {id: 'rep5', test: () => S.rep >= 4.8, gift: 400},
  {id: 'k100', test: () => S.earned >= 100000, gift: 1000},
  {id: 'olympic', test: () => S.olym.medals.gold >= 1, gift: 800},
];
const OLY_EVENTS = ['assembly', 'spray', 'design'];
const TENDER_CLIENTS = ['school', 'hospital', 'ministry', 'airport', 'army'];
const MURALS = {calligraphy: {cost: 900, bonus: .04}, sea: {cost: 1200, bonus: .05}, retro: {cost: 1500, bonus: .06}};
const CROWD_IDEAS = {music: {goal: 4000, make: 1500}, heated: {goal: 6000, make: 2500}, glow: {goal: 3000, make: 1100}};

function extra6Defaults(){
  return {
    acc: {filter: {stock: 0, price: 6}, holder: {stock: 0, price: 9}, hook: {stock: 0, price: 4}},
    upsell: 0, accSold: 0,
    trade: {on: false, disc: 2, scrap: 0, total: 0},
    ins: {plan: null, claims: 0, paid: 0},
    ship: {next: 9, docked: 0, visits: 0, announced: false},
    souv: {stock: 0, price: 7, sold: 0},
    cup: {next: 16, active: false, day: 0, team: null, sponsor: false, fanStock: 0, fanPrice: 15, results: [], wins: 0},
    eotm: {next: 30, cands: null, winner: null, history: []},
    mem: {got: [], pending: []},
    olym: {next: 24, active: false, done: {}, scores: {}, medals: {gold: 0, silver: 0, bronze: 0}, history: []},
    pre: {on: false, list: [], done: 0, failed: 0},
    wrap: {on: false, rolls: 0, price: 3, done: 0},
    bundle: {on: false, kind: 'basic', items: ['filter'], disc: 10, sold: 0},
    tenders: {offer: null, won: [], lost: 0},
    metro: {stage: 0, day: 0, sponsor: false},
    mural: {style: null, tag: false},
    pigeons: {on: false, spikes: false, falconer: false, fed: 0},
    crowd: {idea: null, goal: 0, raised: 0, backers: 0, end: 0, state: null, due: 0, done: []},
    kids: {built: false, party: null, parties: 0},
    stats6: {tradeins: 0, tourists: 0, preorders: 0, wraps: 0, tenders: 0, parties: 0},
  };
}
function ensureExtras6(s){ const d = extra6Defaults(); for(const k in d) if(s[k] === undefined) s[k] = d[k]; }
ensureExtras6(S);

// "Start again" after bankruptcy used to build a bare round-1 state: give it every layer
const _freshState6 = freshState;
freshState = function(lang){
  const s = _freshState6(lang);
  for(const f of [typeof ensureExtras === 'function' && ensureExtras, typeof ensureExtras2 === 'function' && ensureExtras2,
    typeof ensureExtras3 === 'function' && ensureExtras3, typeof ensureExtras4 === 'function' && ensureExtras4,
    typeof ensureExtras5 === 'function' && ensureExtras5, ensureExtras6]) if(f){ try{ f(s); }catch(e){ console.warn(e); } }
  return s;
};

const earn6 = (v, kind = 'revenue') => { S.money += v; S.earned += v; S.today[kind] = (S.today[kind] || 0) + v; };
const shipDocked = () => S.ship.docked > 0;
const cupOn = () => S.cup.active;
const priceFactor = (price, market) => clamp(1.7 - price / market, 0, 1.2);

// ---------- 4. accessories & upsell ----------
function buyAcc(k, n = 20){ const c = Math.round(ACCS[k].cost * n); if(!spend(c)) return; S.acc[k].stock += n; S.today.materials = (S.today.materials || 0) + c; renderAll(); }
function setAccPrice(k, d){ S.acc[k].price = Math.max(1, +(S.acc[k].price + d).toFixed(1)); renderAll(); }
function trainUpsell(){ const l = S.upsell; if(l >= 3 || !spend(UPSELL_COST[l + 1])) return; S.upsell++; log(t('log_upsell', {l: S.upsell})); renderAll(); }
const upsellChance = k => (0.12 + S.upsell * 0.08) * priceFactor(S.acc[k].price, ACCS[k].market) * (S.bundle.on && S.bundle.items.includes(k) ? 2.2 : 1);

// ---------- 5. trade-in ----------
function toggleTrade(){ S.trade.on = !S.trade.on; renderAll(); }
function setTradeDisc(d){ S.trade.disc = clamp(S.trade.disc + d, 1, 6); renderAll(); }
function sellTradeScrap(){ if(S.trade.scrap <= 0) return; const v = Math.round(S.trade.scrap * 1.6); earn6(v, 'contracts'); log(t('log_scrap6', {n: S.trade.scrap, p: fmt(v)})); S.trade.scrap = 0; renderAll(); }

// ---------- 6. insurance ----------
function setInsurance(p){ if(p && !INS_PLANS[p]) return; S.ins.plan = S.ins.plan === p ? null : p; renderAll(); }
function insPayout(amount, what){
  const pl = S.ins.plan && INS_PLANS[S.ins.plan]; if(!pl || amount <= 0) return 0;
  const pay = Math.round(amount * pl.cover); earn6(pay, 'contracts'); S.ins.claims++; S.ins.paid += pay;
  toast('🛡️ ' + t('log_ins_paid', {p: fmt(pay), w: t('dis_' + what)})); log(t('log_ins_paid', {p: fmt(pay), w: t('dis_' + what)}));
  return pay;
}

// ---------- 7. cruise ship & souvenirs ----------
function buySouv(n = 30){ const c = Math.round(SOUV.cost * n); if(!spend(c)) return; S.souv.stock += n; renderAll(); }
function setSouvPrice(d){ S.souv.price = Math.max(1, +(S.souv.price + d).toFixed(1)); renderAll(); }

// ---------- 8. football tournament ----------
function pickTeam(tm){ if(!S.cup.active || S.cup.team) return; S.cup.team = tm; renderAll(); }
function sponsorTeam(){ const c = S.cup; if(!c.active || !c.team || c.sponsor || !spend(600)) return; c.sponsor = true; S.rep = clamp(S.rep + 0.05, 1, 5); log(t('log_sponsor', {t: t('team_' + c.team)})); renderAll(); }
function buyFan(n = 20){ if(!S.cup.active || !S.cup.team) return; const c = n * 5; if(!spend(c)) return; S.cup.fanStock += n; renderAll(); }
function cupRound(){
  const c = S.cup; if(!c.active) return;
  c.day++;
  const stage = ['group', 'group', 'semi', 'final'][c.day - 1] || 'final';
  if(c.team){
    const odds = 0.5 + (c.sponsor ? 0.12 : 0);
    const win = Math.random() < odds;
    c.results.push({stage, win});
    if(!win){ news('nw_cup_out', {t: t('team_' + c.team)}); return endCup(false); }
    if(stage === 'final'){ c.wins++; news('nw_cup_won', {t: t('team_' + c.team)}); celebrate(6); S.rep = clamp(S.rep + (c.sponsor ? 0.25 : 0.1), 1, 5); if(c.sponsor) earn6(1500, 'contracts'); return endCup(true); }
    news('nw_cup_win', {t: t('team_' + c.team), s: t('cup_' + stage)});
  } else if(c.day >= 4) return endCup(false);
}
function endCup(won){
  const c = S.cup; c.active = false; c.next = S.day + 20 + Math.floor(Math.random() * 8);
  if(c.fanStock > 0){ log(t('log_fan_left', {n: c.fanStock})); c.fanStock = 0; }
  toast((won ? '🏆 ' : '⚽ ') + t(won ? 'log_cup_won' : 'log_cup_over'), !won);
  c.team = null; c.sponsor = false; c.results = []; c.day = 0;
}

// ---------- 9. employee of the month ----------
function allWorkers(){ const out = []; S.factories.forEach((f, fi) => f.owned && f.workers.forEach((w, wi) => out.push({w, fi, wi}))); return out; }
function eotmCands(){
  return allWorkers().map(o => ({fi: o.fi, wi: o.wi, n: o.w.n, score: (o.w.lvl || 1) * 10 + o.w.mood / 5 + Math.random() * 8})).sort((a, b) => b.score - a.score).slice(0, 3);
}
function chooseEotm(i){
  const e = S.eotm; if(!e.cands || !e.cands[i]) return;
  if(!spend(100)) return;
  const c = e.cands[i], f = S.factories[c.fi], w = f && f.workers[c.wi];
  if(w){ w.mood = Math.min(100, w.mood + 15); if(w.xp !== undefined){ w.xp += 4; } }
  allWorkers().forEach(o => o.w.mood = Math.min(100, o.w.mood + 6));
  e.winner = {n: c.n, day: S.day}; e.history.unshift(e.winner); e.history = e.history.slice(0, 12); e.cands = null; e.next = S.day + 30;
  toast('🏅 ' + t('log_eotm', {n: WORKER_NAMES[c.n][L()]})); log(t('log_eotm', {n: WORKER_NAMES[c.n][L()]})); renderAll();
}

// ---------- 10. grandpa's memories ----------
function checkMemories(){
  for(const m of MEMORIES) if(!S.mem.got.includes(m.id) && !S.mem.pending.includes(m.id) && m.test()){
    S.mem.pending.push(m.id); msg('grandpa', 'gp_new', {});
    if(typeof onMemory === 'function') onMemory(m.id);
  }
}
function claimMemory(id){
  const i = S.mem.pending.indexOf(id); if(i < 0) return;
  S.mem.pending.splice(i, 1); S.mem.got.push(id);
  const m = MEMORIES.find(x => x.id === id); earn6(m.gift, 'contracts'); S.rep = clamp(S.rep + 0.03, 1, 5);
  log(t('log_memory', {p: fmt(m.gift)})); renderAll();
}

// ---------- 11. Shataf Olympics ----------
const OLY_RIVALS = () => Object.keys(BOSSES);
function olyScore(ev, myScore){
  const o = S.olym; if(!o.active || o.done[ev]) return;
  o.done[ev] = true;
  const rivals = OLY_RIVALS().map(id => ({id, s: Math.round(40 + Math.random() * 50)}));
  const all = [{id: 'me', s: myScore}, ...rivals].sort((a, b) => b.s - a.s);
  const place = all.findIndex(x => x.id === 'me');
  o.scores[ev] = {me: myScore, place, board: all};
  const medal = ['gold', 'silver', 'bronze'][place];
  if(medal){ o.medals[medal]++; earn6([800, 400, 200][place], 'contracts'); S.rep = clamp(S.rep + [0.12, 0.06, 0.03][place], 1, 5); if(place === 0) celebrate(3); }
  log(t('log_oly', {e: t('oly_' + ev), p: place + 1}));
  if(OLY_EVENTS.every(e => o.done[e])) endOlympics();
  renderAll();
  return place;
}
function endOlympics(){
  const o = S.olym; if(!o.active) return;
  o.history.unshift({day: S.day, places: OLY_EVENTS.map(e => o.scores[e] ? o.scores[e].place + 1 : null)}); o.history = o.history.slice(0, 8);
  o.lastScores = o.scores; o.active = false; o.done = {}; o.scores = {}; o.next = S.day + 28;
  news('nw_oly_end');
}
// design score comes from the player's designer product if they made one
const designScore = () => { const d = S.design; if(!d) return 45; let s = 50; if(d.color && S.trend === d.color) s += 25; if(d.name) s += 10; return Math.min(98, s + Math.round(Math.random() * 15)); };

// ---------- 12. pre-orders ----------
function togglePre(){ S.pre.on = !S.pre.on; renderAll(); }
function fulfilPre(){
  const now = S.day;
  for(const o of S.pre.list.slice()){
    if(S.store[o.kind] >= o.n){
      S.store[o.kind] -= o.n; const rest = Math.round(o.price * o.n * 0.7); earn6(rest);
      S.sold += o.n; S.today.sold += o.n; S.pre.done++; S.rep = clamp(S.rep + 0.03, 1, 5);
      S.pre.list.splice(S.pre.list.indexOf(o), 1); log(t('log_pre_done', {p: t('p_' + o.kind), m: fmt(rest)}));
    } else if(now > o.due){
      const back = Math.round(o.price * o.n * 0.3); S.money -= back; S.today.refunds += back; S.pre.failed++;
      S.rep = clamp(S.rep - 0.08, 1, 5); S.pre.list.splice(S.pre.list.indexOf(o), 1); log(t('log_pre_fail', {p: t('p_' + o.kind)}));
    }
  }
}

// ---------- 13. gift wrapping ----------
function toggleWrap(){ S.wrap.on = !S.wrap.on; renderAll(); }
function buyRolls(){ if(!spend(10)) return; S.wrap.rolls += 20; renderAll(); }
function setWrapPrice(d){ S.wrap.price = clamp(S.wrap.price + d, 1, 8); renderAll(); }
const wrapChance = () => (hasEvent('eid') ? 0.4 : S.cup.active ? 0.2 : 0.12) * priceFactor(S.wrap.price, 3.5);

// ---------- 14. bundles ----------
function setBundle(field, v){
  const b = S.bundle;
  if(field === 'kind') b.kind = v;
  if(field === 'item'){ const i = b.items.indexOf(v); if(i >= 0) b.items.splice(i, 1); else b.items.push(v); }
  if(field === 'disc') b.disc = clamp(b.disc + v, 5, 30);
  if(field === 'on') b.on = !b.on;
  renderAll();
}

// ---------- 15. government tenders ----------
function newTender(){
  const ks = availableKinds(), k = pick(ks.length > 1 ? ks.slice(0, 2) : ks);
  const n = Math.round(rnd(30, 90) / 5) * 5;
  S.tenders.offer = {id: Math.random().toString(36).slice(2, 7), client: pick(TENDER_CLIENTS), kind: k, n, ref: +(S.market[k] * 0.9).toFixed(2), until: S.day + 2, bid: null, won: null};
  msg('gov', 'gv_tender', {n, p: t('p_' + k), c: t('tc_' + S.tenders.offer.client)});
}
function placeBid(price){
  const o = S.tenders.offer; if(!o || o.bid) return;
  o.bid = +price.toFixed(2);
  const rivals = [0, 1, 2].map(() => +(o.ref * rnd(0.78, 1.08)).toFixed(2));
  const quality = (S.rep - 3) * 0.04;
  const myEff = o.bid * (1 - quality);
  o.rivals = rivals; o.won = rivals.every(r => myEff < r);
  if(o.won){
    S.tenders.won.push({kind: o.kind, n: o.n, price: o.bid, due: S.day + 5, client: o.client, left: o.n});
    toast('🏛️ ' + t('log_tender_won', {c: t('tc_' + o.client)})); S.stats6.tenders++;
  } else { S.tenders.lost++; toast(t('log_tender_lost', {c: t('tc_' + o.client)}), true); }
  S.tenders.offer = null; renderAll();
}
function deliverTender(i){
  const c = S.tenders.won[i]; if(!c) return;
  const f = S.factories[factoryOf(c.kind)];
  let n = Math.min(c.left, (f.storage[c.kind] || 0)); f.storage[c.kind] -= n;
  const m = Math.min(c.left - n, S.store[c.kind]); S.store[c.kind] -= m; n += m;
  if(n <= 0) return;
  c.left -= n; earn6(Math.round(n * c.price), 'contracts');
  if(c.left <= 0){ S.tenders.won.splice(i, 1); S.rep = clamp(S.rep + 0.1, 1, 5); log(t('log_tender_done', {c: t('tc_' + c.client)})); }
  renderAll();
}

// ---------- 16. metro ----------
function sponsorMetro(){ if(S.metro.stage < 1 || S.metro.sponsor || !spend(2500)) return; S.metro.sponsor = true; news('nw_metro_name'); renderAll(); }

// ---------- 17. mural ----------
function paintMural(st){ if(S.mural.style === st || !spend(MURALS[st].cost)) return; S.mural.style = st; S.mural.tag = false; S.rep = clamp(S.rep + 0.05, 1, 5); log(t('log_mural', {s: t('mu_' + st)})); renderAll(); }
function cleanTag(){ if(!S.mural.tag || !spend(80)) return; S.mural.tag = false; renderAll(); }

// ---------- 18. pigeons ----------
function buySpikes(){ if(S.pigeons.spikes || !spend(150)) return; S.pigeons.spikes = true; if(Math.random() < .7) S.pigeons.on = false; renderAll(); }
function toggleFalconer(){ S.pigeons.falconer = !S.pigeons.falconer; if(S.pigeons.falconer) S.pigeons.on = false; renderAll(); }
function feedPigeons(){ if(!S.pigeons.on || !spend(5)) return; S.pigeons.fed++; S.rep = clamp(S.rep + 0.02, 1, 5); S.clean = Math.max(0, S.clean - 6); renderAll(); }

// ---------- 19. crowdfunding ----------
function startCrowd(idea){
  const c = S.crowd; if(c.state || c.done.includes(idea) || !spend(200)) return;
  Object.assign(c, {idea, goal: CROWD_IDEAS[idea].goal, raised: 0, backers: 0, end: S.day + 7, state: 'running', due: 0});
  news('nw_crowd', {i: t('cf_' + idea)}); renderAll();
}
function crowdDaily(){
  const c = S.crowd; if(c.state !== 'running') { if(c.state === 'funded' && S.day > c.due){ S.rep = clamp(S.rep - 0.4, 1, 5); log(t('log_crowd_angry')); news('nw_crowd_angry'); c.state = null; } return; }
  const nb = Math.round((3 + S.rep * 4 + (S.marketing || 0) * 3) * rnd(0.6, 1.4));
  c.backers += nb; c.raised += nb * Math.round(rnd(15, 35));
  if(S.day >= c.end){
    if(c.raised >= c.goal){ c.state = 'funded'; c.due = S.day + 10; earn6(c.raised, 'contracts'); toast('🎉 ' + t('log_crowd_ok', {p: fmt(c.raised)})); celebrate(3); }
    else { c.state = null; toast(t('log_crowd_fail'), true); log(t('log_crowd_fail')); }
  }
}
function shipCrowd(){
  const c = S.crowd; if(c.state !== 'funded' || !spend(CROWD_IDEAS[c.idea].make)) return;
  c.done.push(c.idea); c.state = null; S.rep = clamp(S.rep + 0.15, 1, 5); news('nw_crowd_ship', {i: t('cf_' + c.idea)}); log(t('log_crowd_ship', {i: t('cf_' + c.idea)})); renderAll();
}

// ---------- 20. kids' corner ----------
function buildKids(){ if(S.kids.built || !spend(2500)) return; S.kids.built = true; news('nw_kids'); renderAll(); }
function acceptParty(){ const p = S.kids.party; if(!p || p.ok) return; p.ok = true; renderAll(); }
function declineParty(){ S.kids.party = null; renderAll(); }

// ============================================================
//  SALES HOOKS
// ============================================================
function afterSale(p, k){
  let extra = 0; const bits = [];
  // accessories (bundle makes them cheaper but more likely)
  const bOn = S.bundle.on && S.bundle.kind === k;
  for(const a of ACC_KEYS){
    const st = S.acc[a]; if(st.stock <= 0) continue;
    if(Math.random() < upsellChance(a) * (bOn && S.bundle.items.includes(a) ? 1.5 : 1)){
      st.stock--; let pr = st.price; if(bOn && S.bundle.items.includes(a)) pr *= (1 - S.bundle.disc / 100);
      extra += pr; S.accSold++; bits.push(ACCS[a].icon);
    }
  }
  if(bOn && bits.length >= S.bundle.items.length) S.bundle.sold++;
  // souvenirs for tourists
  if((p.tourist || (shipDocked() && Math.random() < .35)) && S.souv.stock > 0 && Math.random() < .65 * priceFactor(S.souv.price, SOUV.market)){
    const n = Math.min(S.souv.stock, 1 + Math.floor(Math.random() * 3)); S.souv.stock -= n; S.souv.sold += n; extra += n * S.souv.price; bits.push('🗝️');
  }
  // fan edition shatafs
  if(S.cup.active && S.cup.fanStock > 0 && Math.random() < (p.fan ? .6 : .15)){ S.cup.fanStock--; extra += S.cup.fanPrice; bits.push('⚽'); }
  // gift wrap
  if(S.wrap.on && S.wrap.rolls > 0 && Math.random() < wrapChance()){ S.wrap.rolls--; S.wrap.done++; S.stats6.wraps++; extra += S.wrap.price; bits.push('🎁'); }
  // trade-in: customer hands in an old shataf for a discount
  if(S.trade.on && Math.random() < .22){ extra -= S.trade.disc; S.trade.scrap++; S.trade.total++; S.stats6.tradeins++; bits.push('♻️'); }
  if(extra){ earn6(extra); floatText(X(p.x), 4.2, Zof(p.y), (extra > 0 ? '+' : '') + fmt(extra) + ' ' + bits.join(''), extra > 0 ? '#7e57c2' : '#8d6e63'); }
}

const _serve6 = serve;
serve = function(){
  const p = queue[0], before = S.sold, wasReturn = p && p.returning, k = p && p.carry;
  const ok = _serve6();
  if(ok && p && !wasReturn && S.sold > before) afterSale(p, k);
  return ok;
};

const _decide6 = decide;
decide = function(p){
  const k = p.kind, oos = S.store[k] <= 0, rep0 = S.rep;
  _decide6(p);
  if(oos && p.state === 'leaving' && S.pre.on && S.pre.list.length < 12 && Math.random() < 0.5){
    S.rep = rep0; S.today.lost = Math.max(0, S.today.lost - 1);
    const pr = S.price[k], n = 1;
    S.pre.list.push({kind: k, n, price: pr, due: S.day + 3}); earn6(Math.round(pr * n * 0.3)); S.stats6.preorders++;
    think(p, 'th_preorder', {}, 2);
  }
};

const _rollDisaster6 = rollDisaster;
rollDisaster = function(){
  const st = Object.assign({}, S.store), q = S.dis.quake, fl = S.dis.flood, bo = S.dis.blackout;
  _rollDisaster6();
  if(!q && S.dis.quake) insPayout(1500, 'quake');
  if(S.dis.flood && S.dis.flood !== fl){ let v = 0; for(const k of KINDS) v += Math.max(0, st[k] - S.store[k]) * S.market[k]; insPayout(Math.round(v), 'flood'); }
  if(S.dis.blackout && S.dis.blackout !== bo) insPayout(250, 'blackout');
};

// tourists & fans: dressed differently, and they come in more often
const _makePed6 = makePed;
makePed = function(dir, extra = {}){
  const p = _makePed6(dir, extra);
  if(shipDocked() && Math.random() < .45){ p.tourist = true; p.shirt = pick(['#ffeb3b', '#ff8a65', '#4fc3f7', '#aed581']); p.scarf = null; p.plumber = false; }
  else if(S.cup.active && Math.random() < .35){ p.fan = true; const tm = S.cup.team || pick(TEAMS); p.shirt = TEAM_COL[tm]; }
  return p;
};

// ============================================================
//  WRAPS
// ============================================================
const _cm6 = computeMods;
computeMods = function(){
  _cm6();
  const m = MOD;
  if(S.trade.on) m.entry *= 1.04;
  if(shipDocked()){ m.ped *= 1.5; m.entry *= 1.15; }
  if(S.cup.active){ m.ped *= 1.15; if(S.cup.sponsor) m.entry *= 1.05; }
  if(S.metro.stage === 1) m.ped *= 0.8;
  if(S.metro.stage === 2) m.ped *= S.metro.sponsor ? 1.32 : 1.25;
  if(S.mural.style) m.entry *= 1 + MURALS[S.mural.style].bonus;
  if(S.mural.tag) m.entry *= 0.95;
  if(S.pigeons.on) m.entry *= S.pigeons.fed > 3 ? 0.95 : 0.9;
  if(S.kids.built) m.entry *= 1.03;
  if(S.crowd.done.includes('music')) m.willing *= 1.02;
  if(S.crowd.done.includes('heated')) m.willingK.chrome = (m.willingK.chrome || 1) * 1.04;
  if(S.crowd.done.includes('glow')) m.entry *= 1.02;
  if(S.bundle.on) m.entry *= 1.02;
};

const _dailyCosts6 = dailyCosts;
dailyCosts = function(){
  const c = _dailyCosts6();
  if(INS_PLANS[S.ins.plan]) c.upkeep += INS_PLANS[S.ins.plan].fee;
  if(S.pigeons.falconer) c.upkeep += 40;
  if(S.kids.built) c.upkeep += 10;
  return c;
};

const _step6 = step;
step = function(dt){
  _step6(dt);
  if(paused) return;
  if(S.kids.built) for(const p of queue) if(!p.kidBoost && p.maxPatience){ p.kidBoost = true; p.patience *= 1.3; p.maxPatience *= 1.3; }
};

const _hourly6 = hourly;
hourly = function(){
  _hourly6();
  if(S.pre.list.length) fulfilPre();
  checkMemories();
  if(S.hour >= 9 && S.hour < 10 && S.cup.active) cupRound();
};

const _endOfDay6 = endOfDay;
endOfDay = function(){
  const kidsParty = S.kids.party;
  _endOfDay6();
  // ship
  const sh = S.ship;
  if(sh.docked > 0){ sh.docked--; if(!sh.docked) sh.next = S.day + 8 + Math.floor(Math.random() * 6); }
  else if(S.day >= sh.next - 2 && !sh.announced && S.day >= 6){ sh.announced = true; news('nw_ship_soon'); msg('port', 'pt_ship'); }
  if(!sh.docked && S.day >= sh.next && S.day >= 8){ sh.docked = 1; sh.visits++; sh.announced = false; S.stats6.tourists++; toast('🛳️ ' + t('log_ship')); news('nw_ship'); }
  // football
  if(!S.cup.active && S.day >= S.cup.next){ Object.assign(S.cup, {active: true, day: 0, team: null, sponsor: false, results: []}); toast('⚽ ' + t('log_cup_start')); news('nw_cup_start'); }
  // employee of the month
  if(!S.eotm.cands && S.day >= S.eotm.next && allWorkers().length >= 2){ S.eotm.cands = eotmCands(); msg('hr', 'hr_eotm'); }
  else if(S.eotm.cands && S.day >= S.eotm.next + 3){ S.money += 100; chooseEotm(0); }
  // olympics
  const o = S.olym;
  if(!o.active && S.day >= o.next && S.day >= 10){ o.active = true; o.done = {}; o.scores = {}; o.until = S.day + 2; toast('🥇 ' + t('log_oly_start')); news('nw_oly'); msg('oly', 'ol_invite'); }
  else if(o.active && S.day > o.until){ for(const e of OLY_EVENTS) if(!o.done[e]) olyScore(e, 0); }
  // tenders
  const tn = S.tenders;
  if(tn.offer && S.day > tn.offer.until) tn.offer = null;
  if(!tn.offer && S.day >= 6 && Math.random() < 0.18) newTender();
  for(const c of tn.won.slice()) if(S.day > c.due){ const fine = Math.round(c.left * c.price * 0.2); S.money -= fine; S.rep = clamp(S.rep - 0.15, 1, 5); tn.won.splice(tn.won.indexOf(c), 1); log(t('log_tender_fine', {p: fmt(fine)})); }
  // metro
  const me = S.metro;
  if(me.stage === 0 && S.day >= 14){ me.stage = 1; me.day = S.day; news('nw_metro_build'); toast('🚇 ' + t('log_metro_build')); }
  else if(me.stage === 1 && S.day >= me.day + 8){ me.stage = 2; news('nw_metro_open'); toast('🚇 ' + t('log_metro_open')); celebrate(3); }
  // mural vandals & pigeons
  if(S.mural.style && !S.mural.tag && Math.random() < 0.04){ S.mural.tag = true; toast('🖍️ ' + t('log_tag'), true); }
  const pg = S.pigeons;
  if(pg.falconer) pg.on = false;
  else if(!pg.on && S.day >= 4 && Math.random() < (pg.spikes ? 0.02 : 0.07)){ pg.on = true; pg.fed = 0; toast('🐦 ' + t('log_pigeons'), true); }
  else if(pg.on && Math.random() < 0.15) pg.on = false;
  // crowdfunding
  crowdDaily();
  // kids' corner parties
  if(kidsParty && kidsParty.ok){ earn6(kidsParty.pay, 'contracts'); S.kids.parties++; S.stats6.parties++; S.rep = clamp(S.rep + 0.04, 1, 5); log(t('log_party', {p: fmt(kidsParty.pay)})); }
  S.kids.party = null;
  if(S.kids.built && Math.random() < 0.22){ S.kids.party = {pay: Math.round(rnd(150, 320) / 10) * 10, ok: false, name: Math.floor(Math.random() * HEIR_NAMES.length)}; msg('kids', 'kd_party', {p: fmt(S.kids.party.pay)}); }
  // headlines for the TV / phone
  if(S.trade.total && S.trade.total % 25 === 0) news('nw_trade', {n: S.trade.total});
  checkMemories();
};
