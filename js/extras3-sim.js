'use strict';
// ============================================================
//  EXTRA SYSTEMS 3 — dynasty, milestones, story events, warehouse & ageing,
//  shipping crises, franchises, banking, negotiation, store expansion,
//  city life (bus, prayer pauses), training, emotions, celebrities,
//  music styles, seasonal themes
// ============================================================

// ---------- data ----------
const TIERS = [100000, 1000000, 10000000];
const HEIRS = ['thrifty', 'charmer', 'inventor', 'builder'];
const HEIR_NAMES = [['Fadi', 'فادي'], ['Rana', 'رنا'], ['Yazan', 'يزن'], ['Lina', 'لينا'], ['Hamza', 'حمزة'], ['Noor', 'نور'], ['Adam', 'آدم'], ['Jana', 'جنى']];
const STORY = {
  tv:         {a: () => { if(Math.random() < .7){ S.rep = clamp(S.rep + .3, 1, 5); return 'sv_tv_good'; } S.rep = clamp(S.rep - .2, 1, 5); return 'sv_tv_bad'; }, b: () => 'sv_declined'},
  footballer: {a: () => { const k = ['gold', 'smart', 'chrome', 'basic'].find(x => S.store[x] > 0); if(!k) return 'sv_no_stock'; const n = Math.min(5, S.store[k]); S.store[k] -= n; const m = n * S.price[k] * 3; S.money += m; S.earned += m; S.today.revenue += m; return 'sv_foot_sold'; },
               b: () => { const k = KINDS.find(x => S.store[x] > 0); if(k) S.store[k]--; S.rep = clamp(S.rep + .35, 1, 5); return 'sv_foot_free'; }},
  pipe:       {a: () => { if(!spend(300)) { S.clean = 10; return 'sv_pipe_mess'; } return 'sv_pipe_fixed'; }, b: () => { S.clean = 10; return 'sv_pipe_mess'; }},
  cat:        {a: () => { S.cat = true; return 'sv_cat_yes'; }, b: () => 'sv_declined'},
  solar:      {a: () => { if(!spend(2500)) return 'sv_no_money'; S.solar = true; return 'sv_solar_yes'; }, b: () => 'sv_declined'},
  charity:    {a: () => { if(!spend(400)) return 'sv_no_money'; S.rep = clamp(S.rep + .25, 1, 5); return 'sv_charity_yes'; }, b: () => { S.rep = clamp(S.rep - .05, 1, 5); return 'sv_declined'; }},
  journalist: {a: () => { S.rep = clamp(S.rep + .15, 1, 5); return 'sv_journal_honest'; }, b: () => { if(Math.random() < .5){ S.rep = clamp(S.rep + .35, 1, 5); return 'sv_journal_brag_ok'; } S.rep = clamp(S.rep - .25, 1, 5); return 'sv_journal_brag_bad'; }},
  kid:        {a: () => { S.kidHelper = true; return 'sv_kid_yes'; }, b: () => 'sv_declined'},
};
const WH_CAP = 40;
const CANAL_DESTS = ['london', 'istanbul'];
const FR_CITIES = 8;
const CELEBS = {singer: 2500, footballer: 4500, chef: 3500};
const MUSIC = {oud: 0, jazz: 300, pop: 300, lounge: 300};
const THEMES = {spring: 200, summer: 200, winter: 200, ramadan: 200, national: 250};
const PRAYERS = [12.5, 15.5, 18.1];
const isNationalDay = () => S.day % 40 >= 20 && S.day % 40 <= 21;

// ---------- state ----------
function extra3Defaults(){
  return {
    dyn: {gen: 1, heir: null, name: null, start: 1, history: []}, tier: 1,
    sev: null, sevDone: [], cat: false, solar: false, kidHelper: false,
    age: {basic: 0, chrome: 0, gold: 0, smart: 0}, wh: 0, insure: false, canalUntil: 0,
    fr: [], bank: {credit: 650, lt: 0, gold: 0, goldP: 60, props: []},
    nego: null, exp: {floor2: false, showroom: false, cafe: false},
    celeb: null, musicStyle: 'oud', musicOwned: ['oud'], theme: null, themes: [],
    stats3: {spy: 0, gifts: 0, drives: 0, calms: 0, fairs: 0, celebGood: 0, ltPaid: 0},
    calmT: 0, driveDay: 0,
  };
}
function ensureExtras3(s){ const d = extra3Defaults(); for(const k in d) if(s[k] === undefined) s[k] = d[k]; }
ensureExtras3(S);

// ---------- helpers ----------
const earn = (v, kind = 'revenue') => { S.money += v; S.earned += v; if(kind) S.today[kind] += v; };
const longRate = () => 0.012 - (S.bank.credit - 300) / 550 * 0.008;
const whCost = () => 800 * (S.wh + 1);
const prayerNow = () => PRAYERS.some(p => S.hour >= p && S.hour < p + 0.3);
const angryIn = p => p.state === 'queue' && p.maxPatience && p.patience / p.maxPatience < 0.35;

// ---------- modifiers ----------
const _cm3 = computeMods;
computeMods = function(){
  _cm3();
  const m = MOD;
  m.entry *= 1 + 0.05 * (S.tier - 1);
  const h = S.dyn.heir;
  if(h === 'charmer') m.willing *= 1.06;
  if(h === 'inventor') m.defect *= .9;
  if(h === 'builder'){ m.factoryCost *= .85; m.machine *= .9; }
  for(const k of KINDS) if(S.age[k] >= 4) m.willingK[k] = (m.willingK[k] || 1) * 0.9;
  if(S.cat) m.entry *= 1.03;
  if(S.exp.showroom) m.willing *= 1.05;
  if(S.exp.cafe) m.entry *= 1.04;
  const c = S.celeb;
  if(c && c.until >= S.day) m.entry *= c.good ? 1.25 : 0.9;
  const ms = {jazz: () => { m.willingK.gold = (m.willingK.gold || 1) * 1.06; m.willingK.smart = (m.willingK.smart || 1) * 1.06; }, pop: () => { m.entry *= 1.05; }, oud: () => { m.willing *= 1.02; }, lounge: () => {}}[S.musicStyle];
  if(ms) ms();
  if(S.theme){
    const match = S.theme === 'national' ? isNationalDay() : S.theme === season();
    if(match) m.entry *= 1.08; else if(S.theme !== 'national') m.entry *= 0.98;
  }
  if(prayerNow()) m.entry *= 0.2;
};

// ---------- 1. dynasty ----------
const canRetire = () => S.day - S.dyn.start >= 20;
function retire(){
  if(!canRetire()) return;
  const d = S.dyn;
  d.history.push({gen: d.gen, name: d.name, days: S.day - d.start, money: Math.round(S.money), rep: +S.rep.toFixed(1)});
  if(S.money > 0) S.money = Math.round(S.money * 0.8);
  S.rep = (S.rep + 3) / 2;
  d.gen++; d.heir = pick(HEIRS); d.name = Math.floor(Math.random() * HEIR_NAMES.length); d.start = S.day;
  S.factories.forEach(f => f.workers.forEach(w => w.mood = clamp(w.mood + 10, 0, 100)));
  toast('👑 ' + t('log_retire', {n: HEIR_NAMES[d.name][L()], g: d.gen, h: t('heir_' + d.heir)})); log(t('log_retire', {n: HEIR_NAMES[d.name][L()], g: d.gen, h: t('heir_' + d.heir)}));
  celebrate(5); renderAll();
}

// ---------- 2. milestones ----------
function checkTier(){
  const next = TIERS[S.tier - 1];
  if(next && S.earned >= next){
    S.tier++; const bonus = 5000 * S.tier; S.money += bonus;
    toast('🌍 ' + t('log_tier', {t: t('tier_' + S.tier), p: fmt(bonus)})); log(t('log_tier', {t: t('tier_' + S.tier), p: fmt(bonus)}));
    celebrate(8); Sound.play('ach'); renderAll();
  }
}

// ---------- 3. story events ----------
function rollStory(){
  if(S.sev || S.day < 2 || Math.random() > 0.22) return;
  const left = Object.keys(STORY).filter(k => !S.sevDone.includes(k));
  if(!left.length) return;
  S.sev = pick(left);
}
function chooseStory(opt){
  const id = S.sev; if(!id) return null;
  const res = STORY[id][opt]();
  S.sevDone.push(id); S.sev = null;
  log(t('sev_' + id + '_title') + ' — ' + t(res));
  renderAll();
  return res;
}

// ---------- 4. warehouse & ageing ----------
function buyWarehouse(){ if(S.wh >= 5 || !spend(whCost())) return; S.wh++; log(t('log_wh', {n: FACTORY_CAP + S.wh * WH_CAP})); renderAll(); }
const _factoryStatus = factoryStatus;
factoryStatus = function(i){
  const r = _factoryStatus(i);
  if(r.code === 'full' && storageTotal(S.factories[i]) < FACTORY_CAP + S.wh * WH_CAP){
    if(S.money < materialCost(S.factories[i].product)) return {ok: false, code: 'cash'};
    return {ok: true, code: 'ok'};
  }
  return r;
};
function ageStock(sold){
  for(const k of KINDS){
    const on = S.store[k], s = sold[k] || 0;
    S.age[k] = on <= 0 ? 0 : +((S.age[k] + 1) * on / (on + s)).toFixed(2);
  }
}
function repackage(k){ if(S.age[k] < 1 || !spend(40)) return; S.age[k] = 0; log(t('log_repack', {p: t('p_' + k)})); renderAll(); }

// ---------- 5. shipping crises ----------
function toggleInsure(){ S.insure = !S.insure; renderAll(); }
const _sendContainer = sendContainer;
sendContainer = function(dest, k){
  const n0 = S.exports.ships.length;
  _sendContainer(dest, k);
  if(S.exports.ships.length === n0) return;
  const s = S.exports.ships[S.exports.ships.length - 1];
  if(S.insure){ const c = Math.round(s.pay * 0.06); S.money -= c; S.today.fuel += c; s.insured = true; }
  const r = Math.random();
  if(r < 0.12){ s.arrive += 48; s.crisis = 'customs'; }
  else if(r < 0.19){ s.crisis = 'pirates'; }
  if(CANAL_DESTS.includes(dest) && S.canalUntil >= S.day){ s.arrive += 72; s.crisis = s.crisis || 'canal'; }
  renderAll();
};
const _updateShips = updateShips;
updateShips = function(){
  const now = absTime();
  for(const s of S.exports.ships){
    if(s.arrive <= now && s.crisis === 'pirates' && !s.resolved){
      s.resolved = true; s.pay = s.insured ? Math.round(s.pay * 0.9) : 0;
      toast('🏴‍☠️ ' + t(s.insured ? 'log_pirates_ins' : 'log_pirates', {d: t('dest_' + s.dest)}), !s.insured);
    }
  }
  _updateShips();
};

// ---------- 6. franchises ----------
const canFranchise = () => S.tier >= 2 || S.rep >= 4.2;
function sellFranchise(){
  if(!canFranchise() || S.fr.length >= 6) return;
  const used = S.fr.map(f => f.c), free = [...Array(FR_CITIES).keys()].filter(i => !used.includes(i));
  const f = {c: pick(free), q: +(0.3 + Math.random() * 0.7).toFixed(2), roy: Math.round(60 + Math.random() * 140)};
  S.fr.push(f); earn(3000, 'contracts');
  toast('🏪 ' + t('log_franchise', {c: t('city_' + f.c)})); log(t('log_franchise', {c: t('city_' + f.c)})); renderAll();
}
function revokeFranchise(i){ S.fr.splice(i, 1); S.rep = clamp(S.rep - 0.05, 1, 5); renderAll(); }
function franchiseDaily(){
  for(const f of S.fr){
    earn(f.roy, 'branch');
    if(Math.random() < (1 - f.q) * 0.08){ S.rep = clamp(S.rep - 0.2, 1, 5); toast('📰 ' + t('log_fr_scandal', {c: t('city_' + f.c)}), true); log(t('log_fr_scandal', {c: t('city_' + f.c)})); }
  }
}

// ---------- 7. banking ----------
function takeLong(){ if(S.bank.lt + 5000 > 20000 || S.bank.credit < 500) return; S.bank.lt += 5000; S.money += 5000; log(t('log_lt', {p: fmt(5000), r: (longRate() * 100).toFixed(2)})); renderAll(); }
function buyGold(n){ const c = Math.round(S.bank.goldP * n); if(!spend(c)) return; S.bank.gold += n; renderAll(); }
function sellGold(n){ n = Math.min(n, S.bank.gold); if(n <= 0) return; S.bank.gold -= n; S.money += Math.round(S.bank.goldP * n * 0.98); renderAll(); }
function buyProperty(){ if(!spend(10000)) return; S.bank.props.push(10000); log(t('log_prop_buy')); renderAll(); }
function sellProperty(i){ const v = S.bank.props[i]; if(v === undefined) return; S.bank.props.splice(i, 1); S.money += Math.round(v * 0.95); log(t('log_prop_sell', {p: fmt(v * 0.95)})); renderAll(); }
function bankDaily(){
  const b = S.bank;
  b.credit = clamp(b.credit + (S.money >= 0 ? 4 : -20) + (S.loan === 0 ? 2 : S.loan > maxLoan() * 0.8 ? -8 : 0) + (S.stats.debtFreeDays > 5 ? 2 : 0), 300, 850);
  if(b.lt > 0){
    const interest = b.lt * longRate(), principal = Math.min(b.lt, Math.round(b.lt * 0.03) + 50);
    S.money -= interest + principal; S.today.interest += interest; b.lt -= principal; S.stats3.ltPaid += principal;
  }
  const target = 60 * (1 + S.day * 0.002);
  b.goldP = +Math.max(20, b.goldP * (1 + (Math.random() - 0.5) * 0.06) + (target - b.goldP) * 0.05).toFixed(2);
  b.props = b.props.map(v => Math.round(v * 1.005));
  if(b.props.length){ const rent = 30 * b.props.length; earn(rent, 'branch'); }
}

// ---------- 8. negotiation ----------
function newNego(){
  const kinds = KINDS.filter(k => S.factories[factoryOf(k)].owned && (k !== 'gold' || goldUnlocked()));
  const kind = pick(kinds), qty = Math.round((kind === 'basic' ? 40 + Math.random() * 60 : kind === 'chrome' ? 15 + Math.random() * 30 : 5 + Math.random() * 12) / 5) * 5;
  S.nego = {c: Math.floor(Math.random() * CLIENTS.length), kind, qty, price: +(S.market[kind] * (0.9 + Math.random() * 0.2)).toFixed(2), round: 0, done: null};
}
function negoPush(){
  const n = S.nego; if(!n || n.done) return;
  n.round++;
  if(Math.random() < 0.2 + n.round * 0.15){ n.done = 'walked'; log(t('log_nego_walk', {c: clientName(n.c)})); }
  else n.price = +(n.price * 1.08).toFixed(2);
  renderAll();
}
function negoAccept(){
  const n = S.nego; if(!n || n.done) return;
  const f = S.factories[factoryOf(n.kind)];
  if((f.storage[n.kind] || 0) < n.qty){ toast('📦 ' + t('nego_need', {n: n.qty, p: t('p_' + n.kind)}), true); return; }
  f.storage[n.kind] -= n.qty; const pay = Math.round(n.qty * n.price); earn(pay, 'contracts');
  n.done = 'deal'; S.stats.contracts++;
  toast('🤝 ' + t('log_nego_deal', {c: clientName(n.c), p: fmt(pay)})); log(t('log_nego_deal', {c: clientName(n.c), p: fmt(pay)})); renderAll();
}
function negoWalk(){ if(S.nego && !S.nego.done){ S.nego.done = 'you'; renderAll(); } }

// ---------- 9. drive a delivery (3D drive mode calls this) ----------
function driveDeliver(bonus){
  let n = 0;
  for(const k of KINDS){
    const f = S.factories[factoryOf(k)]; if(!f.owned) continue;
    const add = Math.min(f.storage[k] || 0, storeCap() - S.store[k], 30);
    if(add > 0){ f.storage[k] -= add; S.store[k] += add; n += add; }
  }
  if(bonus > 0) earn(bonus, 'contracts');
  S.driveDay = S.day; S.stats3.drives++;
  log(t('log_drive', {n, p: fmt(bonus)}));
  renderAll(); return n;
}

// ---------- 10. store expansion ----------
const EXP = {floor2: 8000, showroom: 3000, cafe: 2000};
function buyExpansion(id){
  if(S.exp[id] || !spend(EXP[id])) return;
  S.exp[id] = true;
  if(id === 'floor2') S.shelves += 2;
  toast('🏗️ ' + t('log_exp', {x: t('exp_' + id)})); log(t('log_exp', {x: t('exp_' + id)})); celebrate(2); renderAll();
}

// ---------- 12. city life ----------
function busArrive(){
  const n = 3 + Math.floor(Math.random() * 5);
  for(let i = 0; i < n; i++){
    const p = makePed(Math.random() < .5 ? 1 : -1, {x: DOOR_X + 90 + Math.random() * 40});
    if(isOpen() && insideCount() < MAX_INSIDE && Math.random() < entryChance()) p.willEnter = true;
    people.push(p);
  }
}

// ---------- 13. training ----------
function trainWorker(fi, wi){
  const w = S.factories[fi].workers[wi];
  if(!w || w.training || w.lvl >= 5 || !spend(150)) return;
  w.training = 2; log(t('log_train', {n: WORKER_NAMES[w.n][L()]})); renderAll();
}

// ---------- 14. emotions & calming ----------
function calmCustomers(){
  if(S.calmT > absTime()) return;
  const angry = queue.filter(angryIn);
  if(!angry.length) return;
  for(const p of queue){ p.patience = Math.min(p.maxPatience || 30, p.patience + 10); }
  for(const p of angry){ think(p, 'th_calmed', {}, 2); p.emo = 'neutral'; }
  S.rep = clamp(S.rep + 0.01 * angry.length, 1, 5); S.stats3.calms++; S.calmT = absTime() + 1;
  Sound.play('ok'); renderAll();
}

// ---------- 15. celebrities ----------
function hireCeleb(id){
  if(S.celeb && S.celeb.until >= S.day) return;
  if(!spend(CELEBS[id])) return;
  const good = Math.random() < 0.7;
  S.celeb = {id, good, until: S.day + (good ? 5 : 3)};
  S.rep = clamp(S.rep + (good ? 0.3 : -0.3), 1, 5);
  if(good){ S.stats3.celebGood++; celebrate(3); }
  toast((good ? '🌟 ' : '📰 ') + t(good ? 'log_celeb_good' : 'log_celeb_bad', {n: t('celeb_' + id)}), !good);
  log(t(good ? 'log_celeb_good' : 'log_celeb_bad', {n: t('celeb_' + id)})); renderAll();
}

// ---------- 17/18. music & themes ----------
function setMusic(id){
  if(!S.musicOwned.includes(id)){ if(!spend(MUSIC[id])) return; S.musicOwned.push(id); }
  S.musicStyle = id; Sound.init(); renderAll();
}
function setTheme(id){
  if(!S.themes.includes(id)){ if(!spend(THEMES[id])) return; S.themes.push(id); }
  S.theme = S.theme === id ? null : id; renderAll();
}

// ============================================================
//  WRAPS
// ============================================================
let prayerWas = false;
const _step3 = step;
step = function(dt){
  _step3(dt);
  checkTier();
  // angry customers make the whole line impatient (a good cashier calms them)
  const angry = queue.filter(angryIn).length;
  if(angry && S.cashier < 2) for(const p of queue) if(p.state === 'queue') p.patience -= dt * 0.35 * angry;
  for(const p of queue) if(angryIn(p)) p.emo = 'angry';
  const pr = prayerNow();
  if(pr && !prayerWas) toast('🕌 ' + t('prayer_time'));
  prayerWas = pr;
  if(S.kidHelper && isOpen()) S.clean = Math.min(100, S.clean + dt * 24 / DAY_SEC * 2);
};
const _serve3 = serve;
serve = function(){
  const p = queue[0];
  const ok = _serve3();
  if(ok && p) p.emo = 'happy';
  return ok;
};
const _decide3 = decide;
decide = function(p){
  if(weather() === 'rain' && !p.vip && !p.thief && !p.inspector && Math.random() < 0.05){
    S.clean = Math.max(0, S.clean - 3); think(p, 'th_slip', {}, 2); p.emo = 'angry';
    if(typeof floatText === 'function') floatText(X(p.x), 3, Zof(p.y), '💦', '#2f7fd8');
  }
  const lost = S.today.lost;
  _decide3(p);
  if(S.today.lost > lost) p.emo = 'angry';
  if(S.exp.cafe && p.state === 'toQueue' && p.patience){ p.patience *= 1.3; p.maxPatience = p.patience; }
};
const _dailyCosts3 = dailyCosts;
dailyCosts = function(){
  const c = _dailyCosts3();
  if(S.dyn.heir === 'thrifty') c.wages *= 0.9;
  if(S.solar) c.upkeep = Math.max(0, c.upkeep - 15);
  if(S.kidHelper) c.wages += 10;
  if(S.exp.cafe) c.upkeep += 15;
  return c;
};
const _updateResearch3 = updateResearch;
updateResearch = function(dt){ _updateResearch3(S.dyn.heir === 'inventor' ? dt * 1.5 : dt); };
const _endOfDay3 = endOfDay;
endOfDay = function(){
  const sold = Object.assign({}, S.daily.soldBy);
  _endOfDay3();
  ageStock(sold);
  franchiseDaily();
  bankDaily();
  // training
  S.factories.forEach(f => f.workers.forEach(w => {
    if(w.training){ w.training--; if(!w.training){ w.lvl = Math.min(5, w.lvl + 1); w.xp = 0; toast('🎓 ' + t('log_trained', {n: WORKER_NAMES[w.n][L()], l: w.lvl})); } }
  }));
  // canal blockage
  if(S.canalUntil < S.day && Math.random() < 0.05){ S.canalUntil = S.day + 2; toast('🚢 ' + t('log_canal'), true); log(t('log_canal')); }
  newNego();
  rollStory();
  if(S.celeb && S.celeb.until < S.day) S.celeb = null;
  renderAll();
};
const _cm3b = computeMods;
computeMods = function(){ _cm3b(); const wm = MOD.workerMult; MOD.workerMult = w => w.training ? 0 : wm(w); };
if(!S.nego) newNego();
