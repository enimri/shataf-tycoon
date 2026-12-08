'use strict';
// ============================================================
//  UI — panels, tabs, toasts, achievements, leaderboard
// ============================================================
const $ = id => document.getElementById(id);
function set(id, html){ const e = typeof id === 'string' ? $(id) : id; if(e && e.innerHTML !== String(html)) e.innerHTML = html; }
const L = () => S.lang === 'ar' ? 1 : 0;
let tab = 'store', pointerDown = false;
document.addEventListener('pointerdown', () => pointerDown = true, true);
document.addEventListener('pointerup', () => setTimeout(() => pointerDown = false, 50), true);

function shatafSVG(kind){
  const c = {basic: ['#f6f7f9', '#8c9aa8'], chrome: ['#d3dce6', '#5f7387'], gold: ['#f2c94c', '#a07a12'], smart: ['#37404a', '#151a20']}[kind] || ['#ddd', '#888'];
  if(kind === 'hose') return `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11" fill="none" stroke="#9aa9b9" stroke-width="4"/><circle cx="20" cy="20" r="6" fill="none" stroke="#b0bec5" stroke-width="3"/></svg>`;
  return `<svg viewBox="0 0 40 40"><path d="M22 30 C22 38,34 38,36 30" fill="none" stroke="#9aa9b9" stroke-width="3" stroke-linecap="round"/>
  <rect x="17" y="16" width="7" height="16" rx="3" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.5"/>
  <path d="M10 8h14a4 4 0 0 1 4 4v1a4 4 0 0 1-4 4h-14a3 3 0 0 1-3-3v-3a3 3 0 0 1 3-3z" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.5"/>
  <circle cx="9" cy="11" r="1" fill="#2f7fd8"/><circle cx="9" cy="14" r="1" fill="#2f7fd8"/>${kind === 'smart' ? '<rect x="14" y="10" width="6" height="3" fill="#00e5ff"/>' : ''}</svg>`;
}
const timeLeft = h => h >= 24 ? t('t_dh', {d: Math.floor(h / 24), h: Math.floor(h % 24)}) : t('t_h', {h: Math.max(0, Math.ceil(h))});
const moodEmoji = m => m >= 80 ? '😀' : m >= 60 ? '🙂' : m >= 40 ? '😐' : m >= 25 ? '😟' : '😠';

// ---------- toasts & log ----------
function toast(msg, bad){
  const box = $('toasts'); if(!box) return;
  const d = document.createElement('div'); d.className = 'toast' + (bad ? ' bad' : ''); d.textContent = msg;
  box.appendChild(d); Sound.play(bad ? 'bad' : 'toast');
  setTimeout(() => d.classList.add('out'), 4200); setTimeout(() => d.remove(), 4800);
}
function uiLog(msg){
  const el = $('log'); if(!el) return;
  const d = document.createElement('div'); d.textContent = `${t('day')} ${S.day} ${clockStr()} — ${msg}`;
  el.prepend(d); while(el.children.length > 80) el.lastChild.remove();
}
function onNewOffer(){ renderTabs(); }
function onGameOver(){ $('overModal').style.display = 'flex'; }

// ---------- achievements ----------
const ACH = [
  {id: 'first', icon: '💵', test: () => S.sold >= 1},
  {id: 's100', icon: '📦', test: () => S.sold >= 100},
  {id: 's1000', icon: '🏭', test: () => S.sold >= 1000},
  {id: 'f2', icon: '🔩', test: () => S.factories[1].owned},
  {id: 'gold', icon: '🥇', test: () => goldUnlocked()},
  {id: 'f3', icon: '🤖', test: () => S.factories[2].owned},
  {id: 'contract', icon: '🤝', test: () => S.stats.contracts >= 1},
  {id: 'contract5', icon: '📑', test: () => S.stats.contracts >= 5},
  {id: 'install', icon: '🔧', test: () => S.stats.installs >= 5},
  {id: 'perfect', icon: '💯', test: () => S.stats.perfect >= 1},
  {id: 'stars5', icon: '⭐', test: () => S.rep >= 4.9},
  {id: 'branch', icon: '🏬', test: () => BRANCHES.some(b => S.branches[b.id])},
  {id: 'allbranches', icon: '🗺️', test: () => BRANCHES.every(b => S.branches[b.id])},
  {id: 'rival', icon: '🏆', test: () => S.rival.bought},
  {id: 'decor', icon: '🪴', test: () => S.decor.length >= 5},
  {id: 'debtfree', icon: '🧾', test: () => S.stats.debtFreeDays >= 30},
  {id: 'goal', icon: '👑', test: () => S.earned >= GOAL},
  {id: 'millionaire', icon: '💎', test: () => S.earned >= 1000000},
];
function checkAchievements(){
  for(const a of ACH){
    if(!S.ach[a.id] && a.test()){
      S.ach[a.id] = S.day;
      toast(`${a.icon} ${t('ach_unlocked')}: ${t('ach_' + a.id)}`);
      Sound.play('ach');
      log(`${a.icon} ${t('ach_unlocked')}: ${t('ach_' + a.id)}`);
    }
  }
}
function board(){ try{ return JSON.parse(localStorage.getItem('shatafBoard')) || []; }catch(e){ return []; } }
function addToBoard(){
  const b = board(); b.push({days: S.day, rep: +S.rep.toFixed(1), date: new Date().toLocaleDateString()});
  b.sort((a, c) => a.days - c.days);
  try{ localStorage.setItem('shatafBoard', JSON.stringify(b.slice(0, 10))); }catch(e){}
}

// ---------- header ----------
function renderHeader(){
  set('money', fmt(S.money)); $('money').classList.toggle('neg', S.money < 0);
  set('clock', `${t('day')} ${S.day} · ${clockStr()}`);
  set('openStat', isOpen() ? `🟢 ${t('open')}` : `🔴 ${t('closed_until', {h: OPEN})}`);
  set('rep', '★'.repeat(Math.round(S.rep)) + '☆'.repeat(5 - Math.round(S.rep)) + ` ${S.rep.toFixed(1)}`);
  const wx = weather();
  const chips = [`<span class="chip">${{clear: '☀️', rain: '🌧️', sand: '🌪️'}[wx]} ${t('wx_' + wx)}</span>`]
    .concat(S.events.filter(e => e.id !== 'rain' && e.id !== 'sand').map(e => `<span class="chip ev">${t('ev_' + e.id + '_icon')} ${t('ev_' + e.id + '_short')} · ${e.days}${t('d_short')}</span>`));
  if(S.loan > 0) chips.push(`<span class="chip bad">🏦 ${t('loan')} ${fmt(S.loan)}</span>`);
  set('chips', chips.join(''));
}
function renderStaticHeader(){
  set('speed', [0, 1, 2, 4].map(s => `<button class="${S.speed === s ? 'on' : ''}" onclick="setSpeed(${s})">${s === 0 ? '⏸' : s + '×'}</button>`).join(''));
  set('toggles', `<button onclick="toggleSound()" title="${t('sound')}">${S.sound ? '🔊' : '🔇'}</button>
    <button onclick="toggleMusic()" title="${t('music')}" class="${S.music ? '' : 'off'}">🎵</button>
    <button onclick="toggleLang()">🌐 ${({en:'English',ar:'العربية',fr:'Français',tr:'Türkçe',de:'Deutsch',ur:'اردو',id:'Bahasa Indonesia',ms:'Bahasa Melayu',bn:'বাংলা'})[S.lang]||'English'}</button>
    <button onclick="askNewGame()">${t('new_game')}</button>`);
  set('camBtns', `<button onclick="W3.camView('all')">🌆 ${t('cam_all')}</button><button onclick="W3.camView('store')">🏪 ${t('cam_store')}</button>
    <button onclick="W3.camView('factory')">🏭 ${t('cam_factory')}</button><button onclick="W3.camView('f3')">🤖 ${t('f3')}</button>
    ${S.rival.open ? `<button onclick="W3.camView('rival')">🏪 ${t(S.rival.bought ? 'cam_outlet' : 'cam_rival')}</button>` : ''}`);
  set('help', t('help3d'));
  document.title = t('title');
  set('titleTxt', t('title_short'));
}

// ---------- tabs ----------
const TABS = ['goals', 'store', 'staff', 'factories', 'supply', 'research', 'logistics', 'deals', 'export', 'city', 'rival', 'bank', 'stocks', 'decor', 'awards'];
const TAB_ICON = {goals: '🎯', staff: '🛡️', supply: '🚛', research: '🔬', export: '🚢', stocks: '📈', store: '🏪', factories: '🏭', logistics: '🚚', deals: '🤝', city: '🗺️', rival: '⚔️', bank: '🏦', decor: '🪴', awards: '🏆'};
function renderTabs(){
  const deals = S.contracts.offers.length + (S.job ? 1 : 0);
  set('tabs', TABS.map(k => `<button class="${tab === k ? 'on' : ''}" onclick="setTab('${k}')">${TAB_ICON[k]} ${t('tab_' + k)}${k === 'deals' && deals ? ` <span class="badge">${deals}</span>` : ''}${k === 'rival' && rivalActive() ? ' <span class="badge red">!</span>' : ''}</button>`).join(''));
}
function setTab(k){ tab = k; if(k !== 'decor'){ W3.cancelPlace(); W3.setRemoving(false); } renderTabs(); renderTab(true); }

function btn(label, onclick, cost, cls = '', extra = ''){
  return `<button class="btn ${cls}" ${cost !== undefined ? `data-cost="${cost}"` : ''} onclick="${onclick}" ${extra}>${label}</button>`;
}
function upCard(id){
  const u = UPGRADES[id], p = u.price();
  return `<div class="card"><div class="row between"><b>${u.icon} ${t('up_' + id)} <span class="muted">${t('lvl')} ${u.lvl()}</span></b>
    ${p === Infinity ? `<span class="tag">${t('maxed')}</span>` : btn(fmt(p), `buyUp('${id}')`, p)}</div><div class="muted">${upDesc(id)}</div></div>`;
}
function upDesc(id){
  switch(id){
    case 'shelves': return t('upd_shelves', {a: storeCap(), b: storeCap() + 15});
    case 'marketing': return t('upd_marketing', {p: Math.round(entryChance() * 100)});
    case 'cashier': return S.cashier ? t('upd_cashier2', {s: serveTime().toFixed(1), w: fmt(cashierWage())}) : t('upd_cashier');
    case 'vansize': return t('upd_vansize', {a: S.van.cap, b: S.van.cap + 8});
    case 'engine': return t('upd_engine', {a: 60 + 30 * S.van.engine, b: 90 + 30 * S.van.engine});
    case 'vancount': return t('upd_vancount', {n: S.van.count});
  }
}
function priceMood(k){
  const r = S.price[k] / (k === 'hose' ? HOSE_MARKET : S.market[k]);
  if(r <= 0.85) return [t('mood_bargain'), '#1e9e5e'];
  if(r <= 1.0) return [t('mood_fair'), '#1e9e5e'];
  if(r <= 1.15) return [t('mood_pricey'), '#e0a526'];
  if(r <= 1.3) return [t('mood_exp'), '#d9534f'];
  return [t('mood_ripoff'), '#d9534f'];
}

function tabStore(){
  const prods = KINDS.map(k => {
    const fi = factoryOf(k), locked = !knows(k) && S.store[k] === 0;
    const [m, c] = priceMood(k);
    const rp = rivalActive() && S.rival.price[k] ? ` · ${t('rival_short')} <b style="color:#c62828">${fmt2(S.rival.price[k])}</b>` : '';
    return `<div class="card prod ${locked ? 'dim' : ''}">${shatafSVG(k)}<div class="grow">
      <b>${t('p_' + k)}</b> <span class="tag">${t('cost')} ${fmt2(materialCost(k))}</span> ${locked ? `<span class="tag">🔒 ${k === 'gold' ? t('needs_gold') : t('needs_factory', {f: t('f' + (fi + 1))})}</span>` : ''}<br>
      <span class="muted">${t('on_shelf')} <b>${S.store[k]}/${storeCap()}</b> · ${t('market')} <b>${fmt2(S.market[k])}</b>${rp}</span>
      <div class="row"><button class="small" onclick="setPrice('${k}',-1)">−</button><span class="price">${fmt2(S.price[k])}</span>
      <button class="small" onclick="setPrice('${k}',1)">+</button><span class="muted" style="color:${c}">${m}</span></div></div></div>`;
  }).join('');
  const [hm, hc] = priceMood('hose');
  const hose = `<div class="card prod">${shatafSVG('hose')}<div class="grow"><b>${t('p_hose')}</b> <span class="tag">${t('wholesale')}</span><br>
    <span class="muted">${t('on_shelf')} <b>${S.store.hose}/${HOSE_CAP}</b> · ${t('hose_desc')}</span>
    <div class="row"><button class="small" onclick="setPrice('hose',-1)">−</button><span class="price">${fmt2(S.price.hose)}</span>
    <button class="small" onclick="setPrice('hose',1)">+</button><span class="muted" style="color:${hc}">${hm}</span>
    ${btn(t('order_hoses'), 'orderHoses();renderTab(true)', 30, 'ghost')}</div></div></div>`;
  return `<div class="cols2"><div>${prods}${hose}</div><div>
    <div class="row" style="margin-bottom:8px">${btn('🤝 ' + t('serve'), 'serve()', undefined, 'green', `id="serveBtn" ${queue[0] && queue[0].state === 'queue' ? '' : 'disabled'}`)}
    <span class="muted">${queue.length ? t('in_line', {n: queue.length}) : t('nobody')}${S.returns.length ? ' · ' + t('returns_pending', {n: S.returns.length}) : ''}</span></div>
    ${upCard('shelves')}${upCard('marketing')}${upCard('cashier')}</div></div>`;
}

function tabFactories(){
  return S.factories.map((f, i) => {
    const d = FACTORY_DEF[i];
    if(!f.owned) return `<div class="card"><div class="prod">${shatafSVG(d.products[0])}<div class="grow"><b>🔒 ${t('f' + (i + 1))}</b><br>
      <span class="muted">${t('makes')} ${d.products.map(p => t('p_' + p)).join(' / ')} · ${t('upkeep')} ${fmt(d.upkeep)}${t('per_day')} · ${t('wage')} ${fmt(d.wage)}${t('per_day')}</span></div>
      ${btn(t('buy_for', {p: fmt(factoryPrice(i))}), `buyFactory(${i})`, factoryPrice(i), 'gold')}</div></div>`;
    const st = factoryStatus(i);
    const workers = f.workers.map((w, wi) => `<div class="worker${w.sup ? ' sup' : ''}" title="${t('productivity')} ${Math.round(productivity(w) * 100)}%">
      <span>${moodEmoji(w.mood)}</span> ${WORKER_NAMES[w.n][L()]}${typeof workerBadge === 'function' ? workerBadge(w, i, wi) : ''}<div class="mbar"><i style="width:${w.mood}%;background:${w.mood < 30 ? '#d9534f' : w.mood < 55 ? '#e0a526' : '#22a06b'}"></i></div></div>`).join('');
    const prodSel = d.products.length > 1 ? `<div class="row">${t('producing')}: ${d.products.map(p => `<button class="small ${f.product === p ? 'sel' : ''}" ${p === 'gold' && f.machine < 2 ? 'disabled title="' + t('needs_gold') + '"' : ''} onclick="setProduct(${i},'${p}');renderTab(true)">${t('p_' + p)}${p === 'gold' && f.machine < 2 ? ' 🔒' : ''}</button>`).join('')}</div>` : '';
    return `<div class="card">
      <div class="row between"><b>🏭 ${t('f' + (i + 1))} <span class="muted">— ${t('p_' + f.product)}</span></b>
        <span class="status" style="color:${st.ok ? '#1e9e5e' : st.code === 'night' ? '#6b7887' : '#d9534f'}">${t('st_' + st.code, {r: (prodRate(f) * DAY_SEC / 24).toFixed(1), d: Math.round(defectRate(f) * 100)})}</span></div>
      <div class="bar"><i style="width:${f.progress * 100}%"></i></div>
      ${prodSel}
      <div class="muted">⚙️ ${t('machines')} ${t('lvl')} ${f.machine} · 📦 ${t('warehouse')} ${Object.entries(f.storage).map(([k, v]) => `${t('ps_' + k)} ${v}`).join(', ')} (${storageTotal(f)}/${FACTORY_CAP}) · 💵 ${t('wage')} ${fmt(workerWage(i))}${t('per_day')} · ${t('mood')} ${moodEmoji(avgMood(f))} ${Math.round(avgMood(f))}%</div>
      <div class="workers">${workers}</div>
      <div class="row">
        ${f.workers.length >= MAX_WORKERS ? `<span class="tag">${t('maxed')}</span>` : btn(`👷 ${t('hire')} ${fmt(hireCost(i))}`, `hire(${i})`, hireCost(i))}
        ${btn(t('let_go'), `fire(${i})`, undefined, 'ghost', f.workers.length <= 1 ? 'disabled' : '')}
        ${btn(`🎉 ${t('bonus')} ${fmt(bonusCost(i))}`, `giveBonus(${i})`, bonusCost(i), 'ghost')}
        ${btn(`📈 ${t('raise')} ${fmt(raiseCost(i))}`, `giveRaise(${i})`, raiseCost(i), 'ghost')}
        ${btn(`⚙️ ${t('machines')} ${fmt(machineCost(i))}`, `upgradeMachine(${i})`, machineCost(i))}
        ${f.nightOwned ? btn(`🌙 ${t('night_shift')}: ${f.nightShift ? t('on') : t('off')}`, `toggleNight(${i})`, undefined, 'ghost') : btn(`🌙 ${t('night_shift')} ${fmt(nightCost(i))}`, `buyNight(${i})`, nightCost(i))}
        ${btn(`✋ ${t('help_line')}`, `produce(${i},0.25)`, undefined, 'green')}
      </div></div>`;
  }).join('') + `<div class="muted">${t('factory_tip')}</div>`;
}

function tabLogistics(){
  const vs = vans.map((v, i) => `<div class="muted">🚚 ${t('van')} ${i + 1}: ${t('vs_' + v.state)} · ${cargoTotal(S.vanCargo[i] || emptyCargo())}/${S.van.cap}</div>`).join('');
  return `<div class="cols2"><div>${vs}<p class="muted">${t('van_tip', {f: fmt(FUEL)})}</p></div><div>${upCard('vansize')}${upCard('engine')}${upCard('vancount')}</div></div>`;
}

function tabDeals(){
  const now = absTime();
  const offers = S.contracts.offers.map(o => `<div class="card"><div class="row between"><b>📄 ${clientName(o.c)}</b><span class="tag">⏳ ${t('offer_expires')} ${timeLeft(o.expires - now)}</span></div>
    <div>${t('contract_line', {n: o.qty, p: t('p_' + o.kind), per: fmt2(o.per), d: o.days})}</div>
    <div class="muted">${t('contract_total', {tot: fmt(o.qty * o.per), b: fmt(o.qty * o.per * .1)})}</div>
    <div class="row">${btn('✅ ' + t('accept'), `acceptContract('${o.id}');renderAll()`, undefined, 'green')}${btn(t('decline'), `declineContract('${o.id}');renderAll()`, undefined, 'ghost')}</div></div>`).join('') || `<p class="muted">${t('no_offers')}</p>`;
  const active = S.contracts.active.map(o => {
    const have = warehouseOf(o.kind);
    return `<div class="card"><div class="row between"><b>🤝 ${clientName(o.c)}</b><span class="tag ${o.due - now < 12 ? 'red' : ''}">⏳ ${timeLeft(o.due - now)}</span></div>
    <div>${t('p_' + o.kind)}: <b>${o.delivered}/${o.qty}</b> · ${fmt2(o.per)} ${t('each')}</div>
    <div class="bar"><i style="width:${o.delivered / o.qty * 100}%;background:#22a06b"></i></div>
    <div class="row"><span class="muted">${t('in_warehouse', {n: have})}</span>${btn('🚛 ' + t('ship', {n: Math.min(have, o.qty - o.delivered)}), `shipContract('${o.id}');renderAll()`, undefined, '', have > 0 ? '' : 'disabled')}</div></div>`;
  }).join('') || `<p class="muted">${t('no_active')}</p>`;
  const j = S.job;
  const job = j ? `<div class="card job"><b>🔧 ${t('job_title', {c: homeName(j.c)})}</b><span class="tag">⏳ ${timeLeft(j.expires - now)}</span>
    <div>${t('job_desc', {p: t('p_' + j.kind), l: fmt(j.labor)})}</div>
    <div class="row">${btn('🔧 ' + t('job_go'), 'startJob();renderAll()', undefined, 'green', S.store[j.kind] > 0 ? '' : 'disabled')}${S.store[j.kind] > 0 ? '' : `<span class="muted">${t('job_need')}</span>`}</div></div>` : `<p class="muted">${t('no_job')}</p>`;
  return `<div class="cols2"><div><h3>${t('offers')}</h3>${offers}<h3>${t('home_jobs')}</h3>${job}</div><div><h3>${t('active_contracts')}</h3>${active}<p class="muted">${t('contract_tip')}</p></div></div>`;
}

function tabCity(){
  const pos = {souq: [120, 70], downtown: [300, 120], newcity: [480, 80], outlet: [80, 190], mall: [210, 40], airport: [530, 205]};
  const pins = BRANCHES.map(b => {
    const [x, y] = pos[b.id], own = S.branches[b.id];
    return `<g><circle cx="${x}" cy="${y}" r="34" fill="${own ? '#2f7fd8' : '#cfd8dc'}" opacity=".35"/><text x="${x}" y="${y - 2}" text-anchor="middle" font-size="22">${own ? '🏬' : '📍'}</text>
      <text x="${x}" y="${y + 24}" text-anchor="middle" font-size="12" font-weight="700" fill="#14324f">${t('br_' + b.id)}</text></g>`;
  }).join('');
  const map = `<svg viewBox="0 0 600 240" class="map"><rect width="600" height="240" rx="12" fill="#e8efe0"/>
    <path d="M0 160 C120 140 200 210 330 180 S520 140 600 170 L600 200 C520 170 420 220 330 210 S120 170 0 190Z" fill="#9ccbe8"/>
    <path d="M40 230 L560 20" stroke="#bdbdbd" stroke-width="10"/><path d="M0 110 L600 120" stroke="#bdbdbd" stroke-width="8"/>
    <g><rect x="250" y="190" width="100" height="28" rx="6" fill="#14324f"/><text x="300" y="209" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">⭐ ${t('main_street')}</text></g>
    ${S.rival.bought ? `<g><text x="${pos.outlet[0]}" y="${pos.outlet[1]}" text-anchor="middle" font-size="22">🏬</text><text x="${pos.outlet[0]}" y="${pos.outlet[1] + 20}" text-anchor="middle" font-size="12" font-weight="700" fill="#14324f">${t('br_outlet')}</text></g>` : ''}
    ${pins}</svg>`;
  const cards = BRANCHES.map(b => `<div class="card"><div class="row between"><b>🏬 ${t('br_' + b.id)}</b>
    ${S.branches[b.id] ? `<span class="tag green">✅ ${t('branch_open')}</span>` : btn(t('open_for', {p: fmt(b.cost)}), `openBranch('${b.id}');renderAll()`, b.cost, 'gold')}</div>
    <div class="muted">${t('branch_desc', {d: b.demand, r: fmt(b.rent)})}</div></div>`).join('');
  const openN = BRANCHES.filter(b => S.branches[b.id]).length + (S.rival.bought ? 1 : 0);
  const demand = BRANCHES.filter(b => S.branches[b.id]).reduce((a, b) => a + b.demand, 0) + (S.rival.bought ? OUTLET.demand : 0);
  return `<div class="cols2"><div>${map}<p class="muted">${t('city_tip')}</p></div><div>
    <div class="card"><div class="row between"><b>🚛 ${t('trucks')}: ${S.trucks}</b>${btn(t('buy_truck', {p: fmt(TRUCK_COST)}), 'buyTruck();renderAll()', TRUCK_COST)}</div>
    <div class="muted">${t('truck_desc', {c: TRUCK_CAP, u: fmt(TRUCK_UPKEEP)})}</div>
    ${openN ? `<div class="muted">${t('branch_capacity', {d: Math.round(demand * S.rep / 3), c: S.trucks * TRUCK_CAP})}</div>` : ''}</div>${cards}</div></div>`;
}

function tabRival(){
  if(!S.rival.open) return `<p class="muted">${t('rival_none')}</p>`;
  if(S.rival.bought) return `<div class="card"><b>🏆 ${t('rival_bought')}</b><p class="muted">${t('rival_bought_d')}</p></div>`;
  const steal = rivalSteal();
  return `<div class="cols2"><div class="card"><b>⚔️ ${t('rival_name')}</b>
    <table><tr><td></td><td><b>${t('you')}</b></td><td><b>${t('them')}</b></td></tr>
    ${['basic', 'chrome'].map(k => `<tr><td>${t('p_' + k)}</td><td>${fmt2(S.price[k])}</td><td style="color:#c62828">${fmt2(S.rival.price[k])}</td></tr>`).join('')}</table>
    <div class="muted" style="margin-top:8px">${t('rival_strength')}: <b>${Math.round(S.rival.strength * 100)}%</b> · ${t('rival_steal')}: <b style="color:#c62828">${Math.round(steal * 100)}%</b></div>
    <div class="bar"><i style="width:${steal / .6 * 100}%;background:#c62828"></i></div>
    <p class="muted">${t('rival_tip')}</p></div>
    <div><div class="card"><div class="row between"><b>📺 ${t('counter_ad')}</b>${btn(fmt(500), 'counterAd();renderAll()', 500)}</div><div class="muted">${t('counter_ad_d')}</div></div>
    <div class="card"><div class="row between"><b>💼 ${t('buyout')}</b>${btn(fmt(buyoutCost()), 'buyoutRival();renderAll()', buyoutCost(), 'gold')}</div><div class="muted">${t('buyout_d')}</div></div>
    <div class="card"><b>📉 ${t('price_war')}</b><div class="muted">${t('price_war_d')}</div>${btn(t('match_prices'), 'matchRival()', undefined, 'ghost')}</div></div></div>`;
}

function tabBank(){
  const c = dailyCosts();
  return `<div class="cols2"><div class="card"><b>🏦 ${t('bank_title')}</b>
    <table><tr><td>${t('loan')}</td><td><b>${fmt(S.loan)}</b></td></tr><tr><td>${t('max_loan')}</td><td>${fmt(maxLoan())}</td></tr>
    <tr><td>${t('interest')}</td><td>${LOAN_RATE * 100}% ${t('per_day')} (${fmt(c.interest)})</td></tr></table>
    <div class="row" style="margin-top:8px">${[500, 1000, 5000].map(a => btn('+' + fmt(a), `borrow(${a});renderAll()`, undefined, '', S.loan + a > maxLoan() ? 'disabled' : '')).join('')}</div>
    <div class="row">${[500, 1000].map(a => btn(t('repay') + ' ' + fmt(a), `repay(${a});renderAll()`, undefined, 'ghost', S.loan > 0 && S.money >= Math.min(a, S.loan) ? '' : 'disabled')).join('')}
      ${btn(t('repay_all'), `repay(${S.loan});renderAll()`, undefined, 'ghost', S.loan > 0 && S.money >= S.loan ? '' : 'disabled')}</div></div>
    <div class="card"><b>📊 ${t('daily_costs')}</b><table>
    <tr><td>${t('wages')}</td><td>${fmt(c.wages)}</td></tr><tr><td>${t('rent_upkeep')}</td><td>${fmt(c.upkeep)}</td></tr><tr><td>${t('interest')}</td><td>${fmt(c.interest)}</td></tr>
    <tr class="total"><td>${t('total')}</td><td>${fmt(c.wages + c.upkeep + c.interest)}</td></tr></table><p class="muted">${t('bank_tip')}</p></div></div>`;
}

function tabDecor(){
  const items = Object.entries(DECOR).map(([k, d]) => `<div class="card decor"><div class="row between"><b>${t('dec_' + k)}</b><span class="tag">+${(d.bonus * 100).toFixed(1)}%</span></div>
    ${btn(t('buy_place', {p: fmt(d.cost)}), `beginPlace('${k}')`, d.cost, '', S.decor.length >= MAX_DECOR ? 'disabled' : '')}</div>`).join('');
  return `<div class="row between" style="margin-bottom:8px"><span class="muted">${t('decor_count', {n: S.decor.length, m: MAX_DECOR, b: (decorBonus() * 100).toFixed(1)})}</span>
    <span>${btn(removingDecor ? '✖ ' + t('stop_removing') : '🗑️ ' + t('remove_mode'), 'toggleRemove()', undefined, removingDecor ? 'red' : 'ghost')}</span></div>
    <div id="placeHint" class="hint">${placingType ? t('place_hint', {d: t('dec_' + placingType)}) : removingDecor ? t('remove_hint') : t('decor_tip')}</div>
    <div class="grid4">${items}</div>`;
}

function tabAwards(){
  const list = ACH.map(a => `<div class="ach ${S.ach[a.id] ? 'got' : ''}"><span class="ai">${S.ach[a.id] ? a.icon : '🔒'}</span><div><b>${t('ach_' + a.id)}</b><br><span class="muted">${t('ach_' + a.id + '_d')}${S.ach[a.id] ? ' · ' + t('day') + ' ' + S.ach[a.id] : ''}</span></div></div>`).join('');
  const b = board();
  const rows = b.length ? b.slice(0, 5).map((e, i) => `<tr><td>${['🥇', '🥈', '🥉', '4.', '5.'][i]} ${t('days_n', {n: e.days})}</td><td>⭐ ${e.rep} · ${e.date}</td></tr>`).join('') : `<tr><td class="muted">${t('board_empty')}</td><td></td></tr>`;
  return `<div class="cols2"><div><div class="muted" style="margin-bottom:6px">${t('ach_count', {n: Object.keys(S.ach).length, m: ACH.length})}</div><div class="achs">${list}</div></div>
    <div class="card"><b>🏆 ${t('leaderboard')}</b><div class="muted">${t('board_desc')}</div><table>${rows}</table>
    <h3>${t('this_game')}</h3><table><tr><td>${t('total_sold')}</td><td>${fmtNum(S.sold)}</td></tr><tr><td>${t('best_day')}</td><td>${fmt(S.stats.bestDay)}</td></tr>
    <tr><td>${t('installs')}</td><td>${S.stats.installs} (${S.stats.perfect} ${t('perfect')})</td></tr><tr><td>${t('contracts_done')}</td><td>${S.stats.contracts}</td></tr>
    <tr><td>${t('refunds')}</td><td>${S.stats.refunds}</td></tr></table></div></div>`;
}

function renderTab(force){
  if(!force && pointerDown) return;
  const fn = {store: tabStore, factories: tabFactories, logistics: tabLogistics, deals: tabDeals, city: tabCity, rival: tabRival, bank: tabBank, decor: tabDecor, awards: tabAwards}[tab] || EXTRA_TABS[tab];
  set('tabBody', fn());
  updateButtons();
}
function updateButtons(){ document.querySelectorAll('[data-cost]').forEach(b => { if(!b.hasAttribute('data-off')) b.disabled = S.money < +b.dataset.cost || b.hasAttribute('data-locked'); }); }

// ---------- side panel ----------
function renderSide(){
  const c = dailyCosts(), td = S.today, y = S.yesterday;
  const income = d => d.revenue + d.branch + d.contracts + d.installs;
  const profit = d => income(d) - d.refunds - d.materials - d.wages - d.upkeep - d.fuel - d.interest;
  const row = (a, b, cls = '') => `<tr class="${cls}"><td>${a}</td><td>${fmt(b)}</td></tr>`;
  set('accounts', `<table>
    <tr><td><b>${t('today')}</b></td><td></td></tr>
    ${row(t('store_sales'), td.revenue)}${td.contracts ? row(t('contract_sales'), td.contracts) : ''}${td.installs ? row(t('installs'), td.installs) : ''}
    ${td.refunds ? row(t('refunds'), -td.refunds) : ''}${row(t('materials'), -td.materials)}${row(t('fuel'), -td.fuel)}
    <tr><td>${t('at_midnight')}</td><td style="color:#d9534f">${fmt(-(c.wages + c.upkeep + c.interest))}</td></tr>
    <tr><td class="muted" colspan="2">${t('today_stats', {s: td.sold, d: td.defects, l: td.lost})}</td></tr>
    ${y ? `<tr><td style="padding-top:8px"><b>${t('yesterday', {d: S.day - 1})}</b></td><td></td></tr>
      ${row(t('income'), income(y))}${row(t('costs'), -(income(y) - profit(y)))}
      <tr class="total"><td>${t('profit')}</td><td style="color:${profit(y) >= 0 ? '#1e9e5e' : '#d9534f'}">${fmt(profit(y))}</td></tr>` : ''}
  </table>`);
  const g = Math.min(1, S.earned / GOAL);
  $('goalBar').style.width = (g * 100) + '%';
  set('goalTxt', t('goal_txt', {e: fmt(S.earned), p: (g * 100).toFixed(1)}));
  if(!S.won && S.earned >= GOAL){ S.won = true; addToBoard(); $('winModal').style.display = 'flex'; set('winText', t('win_text', {d: S.day})); }
}

function renderAll(){
  document.documentElement.lang = S.lang; document.documentElement.dir = (S.lang === 'ar' || S.lang === 'ur') ? 'rtl' : 'ltr';
  renderStaticHeader(); renderHeader(); renderTabs(); renderTab(true); renderSide();
  set('staticText', `<span id="mgTitle"></span>`);
  for(const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
}

// ---------- actions ----------
function setPrice(k, d){ const step = k === 'basic' || k === 'hose' ? 0.5 : k === 'chrome' ? 1 : k === 'gold' ? 2 : 5; S.price[k] = Math.max(0.5, +(S.price[k] + d * step).toFixed(2)); Sound.play('click'); renderTab(true); }
function matchRival(){ for(const k of ['basic', 'chrome']) S.price[k] = Math.max(0.5, +(S.rival.price[k] - 0.01).toFixed(2)); log(t('log_matched')); renderAll(); }
function setSpeed(s){ S.speed = s; renderStaticHeader(); }
function toggleSound(){ S.sound = !S.sound; Sound.init(); Sound.apply(); renderStaticHeader(); }
function toggleMusic(){ S.music = !S.music; Sound.init(); Sound.apply(); renderStaticHeader(); }
function toggleLang(){ S.lang = S.lang === 'ar' ? 'en' : 'ar'; renderAll(); }
function hire(i){ const f = S.factories[i]; if(f.workers.length >= MAX_WORKERS || !spend(hireCost(i))) return; const w = newWorker(); f.workers.push(w); log(t('log_hired', {n: WORKER_NAMES[w.n][L()], f: t('f' + (i + 1))})); renderAll(); }
function fire(i){ const f = S.factories[i]; if(f.workers.length <= 1) return; f.workers.sort((a, b) => b.mood - a.mood); const w = f.workers.pop(); f.workers.forEach(x => x.mood = clamp(x.mood - 5, 0, 100)); log(t('log_fired', {n: WORKER_NAMES[w.n][L()]})); renderAll(); }
function giveBonus(i){ const f = S.factories[i]; if(!spend(bonusCost(i))) return; f.workers.forEach(w => w.mood = clamp(w.mood + 25, 0, 100)); log(t('log_bonus', {f: t('f' + (i + 1))})); renderAll(); }
function giveRaise(i){ const f = S.factories[i]; if(!spend(raiseCost(i))) return; f.wageLvl++; f.workers.forEach(w => w.mood = clamp(w.mood + 15, 0, 100)); log(t('log_raise', {f: t('f' + (i + 1))})); renderAll(); }
function upgradeMachine(i){ if(!spend(machineCost(i))) return; S.factories[i].machine++; log(t('log_machine', {f: t('f' + (i + 1)), l: S.factories[i].machine})); renderAll(); }
function buyNight(i){ if(!spend(nightCost(i))) return; S.factories[i].nightOwned = S.factories[i].nightShift = true; log(t('log_night', {f: t('f' + (i + 1))})); renderAll(); }
function toggleNight(i){ S.factories[i].nightShift = !S.factories[i].nightShift; renderAll(); }
function buyFactory(i){ if(!spend(factoryPrice(i))) return; S.factories[i].owned = true; log(t('log_bought', {f: t('f' + (i + 1))})); toast('🎉 ' + t('log_bought', {f: t('f' + (i + 1))})); W3.camView(i === 2 ? 'f3' : 'factory'); renderAll(); }
function buyUp(id){ const u = UPGRADES[id]; if(!spend(u.price())) return; u.buy(); log(t('log_upgrade', {u: t('up_' + id), l: u.lvl()})); renderAll(); }
let placingType = null, removingDecor = false;
function beginPlace(type){ if(S.money < DECOR[type].cost || S.decor.length >= MAX_DECOR) return; removingDecor = false; W3.setRemoving(false); placingType = type; W3.startPlace(type); W3.camView('store'); renderTab(true); }
function onPlaceDecor(type, x, z, r){
  placingType = null;
  if(!spend(DECOR[type].cost)) return renderTab(true);
  S.decor.push({type, x: +x.toFixed(2), z: +z.toFixed(2), r}); W3.rebuildDecor(); Sound.play('ok'); renderTab(true);
}
function onRemoveDecor(i){ const d = S.decor[i]; if(!d) return; S.decor.splice(i, 1); S.money += Math.round(DECOR[d.type].cost / 2); W3.rebuildDecor(); renderTab(true); }
function toggleRemove(){ removingDecor = !removingDecor; placingType = null; W3.setRemoving(removingDecor); if(removingDecor) W3.camView('store'); renderTab(true); }
function onDecorModeEnd(){ placingType = null; removingDecor = false; renderTab(true); }
function askNewGame(){ openNewGameModal(); }
function newGame(){
  const lang = S.lang, snd = S.sound, mus = S.music;
  S = freshState(lang); S.sound = snd; S.music = mus;
  people = []; queue = []; floats = []; belts = [[], [], []]; smoke = []; vans = []; lastHour = Math.floor(S.hour);
  $('overModal').style.display = 'none'; $('log').innerHTML = '';
  save(); W3.rebuildDecor(); renderAll(); log(t('log_welcome'));
}

// ---------- main loop ----------
let lastFrame = performance.now(), saveT = 0, uiT = 0, slowT = 0;
function frame(now){
  const real = Math.min(0.1, (now - lastFrame) / 1000); lastFrame = now;
  if(!S.over && !paused) for(let k = 0; k < S.speed; k++) step(real);
  W3.frame(real);
  uiT += real; if(uiT > 0.15){ uiT = 0; renderHeader(); updateButtons(); }
  slowT += real; if(slowT > 0.6){ slowT = 0; renderTab(false); renderSide(); renderTabs(); checkAchievements(); Sound.setWeather(weather()); }
  saveT += real; if(saveT > 3){ saveT = 0; save(); }
  requestAnimationFrame(frame);
}
function startGame(){
  syncVans();
  initWorld();
  renderAll();
  log(t('log_welcome'));
  if(S.over) onGameOver();
  $('loading').remove();
  window.__started = true;
  requestAnimationFrame(frame);
}
addEventListener('beforeunload', save);
