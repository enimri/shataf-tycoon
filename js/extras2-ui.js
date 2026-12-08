'use strict';
// ============================================================
//  EXTRA UI 2 — social, designer, arcade, projects, museum, duel tabs;
//  promotions, forecast, family, rivals; mini-games; radio
// ============================================================
TABS.splice(TABS.indexOf('city') + 1, 0, 'social', 'design', 'arcade', 'projects', 'museum');
if(S.mode === 'duel') TABS.unshift('duel');
Object.assign(TAB_ICON, {social: '💬', design: '🎨', arcade: '🕹️', projects: '🏗️', museum: '🏛️', duel: '🆚'});

// duel: player 2 owns the rival store
const _t2 = t;
t = function(key, vars){
  if(isDuel() && (key === 'rival_name' || key === 'rival_sign')) return _t2(key === 'rival_name' ? 'p2_name' : 'p2_sign', vars);
  return _t2(key, vars);
};

// don't redraw a tab while the player types in it
const _renderTab2 = renderTab;
renderTab = function(force){
  const a = document.activeElement;
  if(!force && a && a.tagName === 'INPUT' && a.closest('#tabBody')) return;
  _renderTab2(force);
};

// firing a relative upsets the family
const _fire = fire;
fire = function(i){
  const f = S.factories[i], before = f.workers.slice();
  _fire(i);
  const gone = before.find(w => !f.workers.includes(w));
  if(gone && gone.fam){
    S.rep = clamp(S.rep - 0.15, 1, 5);
    S.factories.forEach(ff => ff.workers.forEach(w => w.mood = clamp(w.mood - 15, 0, 100)));
    toast('👪 ' + t('log_family_angry', {r: t('fam_' + gone.fam)}), true); log(t('log_family_angry', {r: t('fam_' + gone.fam)}));
  }
};
const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
const viewBtn = v => btn('👁️ ' + t('view'), `W3.camView('${v}')`, undefined, 'ghost small2');
const wxIcon = w => ({clear: '☀️', rain: '🌧️', sand: '🌪️'})[w];

// ---------- header: forecast chip & radio button ----------
const _renderHeader2 = renderHeader;
renderHeader = function(){
  _renderHeader2();
  set('chips3', `<span class="chip" title="${t('forecast')}">📡 ${S.forecast.map(wxIcon).join(' ')}</span>${S.promo.flashUntil > absTime() ? `<span class="chip ev">⚡ ${t('flash_sale')}</span>` : ''}${isDuel() ? `<span class="chip bad">🆚 P2 ${fmt(S.duel.p2sales)}</span>` : ''}`);
};
const _renderStatic2 = renderStaticHeader;
renderStaticHeader = function(){
  _renderStatic2();
  const tg = $('toggles');
  if(tg && !tg.querySelector('.radioBtn')) tg.insertAdjacentHTML('afterbegin', `<button class="radioBtn ${S.radio ? '' : 'off'}" onclick="toggleRadio()" title="${t('radio')}">📻</button>`);
};

// ---------- wrapped existing tabs ----------
const _tabStore = tabStore;
tabStore = function(){
  const fl = S.promo.flashUntil > absTime(), usedToday = S.promo.flashDay === S.day;
  return _tabStore() + `<h3>🏷️ ${t('promotions')}</h3><div class="grid2">
    <div class="card"><b>🎁 ${t('promo_hose')}</b><div class="muted">${t('promo_hose_d')}</div>${btn(S.promo.freeHose ? '✅ ' + t('on') : t('off'), 'toggleFreeHose()', undefined, S.promo.freeHose ? 'green' : 'ghost')}</div>
    <div class="card"><b>⚡ ${t('flash_sale')}</b><div class="muted">${t('flash_d')}</div>${fl ? `<span class="tag green">⏳ ${t('flash_on')}</span>` : btn(usedToday ? t('used_today') : t('start_flash'), 'flashSale()', undefined, 'gold', usedToday || !isOpen() ? 'disabled' : '')}</div>
    <div class="card"><b>💳 ${t('loyalty')}</b><div class="muted">${t('loyalty_d')}</div>${S.promo.loyalty ? `<span class="tag green">✅ ${t('active')}</span>` : btn(fmt(250), 'buyLoyalty()', 250)}</div></div>`;
};
const _tabRival = tabRival;
tabRival = function(){
  const r2 = Object.keys(RIVALS2).map(id => {
    const r = S.rivals2[id], openDay = S.mode === 'hard' ? RIVALS2[id].hardDay : RIVALS2[id].day;
    if(!r.open) return `<div class="card dim"><b>🔒 ${t('r2_' + id)}</b><div class="muted">${t('r2_' + id + '_d')} · ${t('opens_day', {d: openDay})}</div></div>`;
    if(r.bought) return `<div class="card"><b>🏆 ${t('r2_' + id)}</b> <span class="tag green">${t('now_yours')}</span><div class="muted">${t('r2_bought_d')}</div></div>`;
    return `<div class="card"><div class="row between"><b>${id === 'fancy' ? '💅' : '🐒'} ${t('r2_' + id)}</b><span class="tag red">${Math.round(r.strength * 100)}%</span></div>
      <div class="muted">${t('r2_' + id + '_d')}</div>${bar(r.strength / .8, '#c62828')}
      <div class="row">${btn('📺 ' + fmt(400), `rival2Ad('${id}')`, 400)}${btn('💼 ' + fmt(rival2Cost(id)), `buyRival2('${id}')`, rival2Cost(id), 'gold')}</div></div>`;
  }).join('');
  const cd = 3 - (S.day - S.spyDay);
  const spyC = `<div class="card"><b>🕶️ ${t('spying')}</b><div class="muted">${t('spy_d')}</div>${cd > 0 ? `<span class="tag">⏳ ${t('spy_wait', {d: cd})}</span>` : btn(t('send_spy', {p: fmt(500)}), 'spy()', 500, 'red')}</div>`;
  return _tabRival() + `<h3>⚔️ ${t('other_rivals')}</h3><div class="grid2">${r2}${spyC}</div>${btn('👁️ ' + t('view'), "W3.camView('rivals2')", undefined, 'ghost')}`;
};
const _tabCity = tabCity;
tabCity = function(){
  return _tabCity() + `<h3>🧭 ${t('visit_districts')}</h3><div class="row">${['souq', 'mall', 'airport'].map(d => btn(`${{souq: '🕌', mall: '🛍️', airport: '✈️'}[d]} ${t('br_' + d)}`, `W3.camView('${d}')`, undefined, 'ghost')).join('')}
    ${btn('🥙 ' + t('neighbours'), "W3.camView('street2')", undefined, 'ghost')}</div>`;
};
const _xGoals = EXTRA_TABS.goals;
EXTRA_TABS.goals = function(){
  const fc = S.forecast.map((w, i) => `<div class="fc"><small>${t('day')} ${S.day + i + 1}</small><span>${wxIcon(w)}</span><small>${t('wx_' + w)}</small></div>`).join('');
  return `<div class="card"><b>📡 ${t('forecast')}</b> <span class="muted">${t('forecast_d')}</span><div class="row fcs">${fc}</div></div>` + _xGoals();
};
const _xStaff = EXTRA_TABS.staff;
EXTRA_TABS.staff = function(){
  const e = S.wev;
  const ev = e && e.type === 'wedding' ? `<div class="card job"><b>💍 ${t('wev_wedding', {n: WORKER_NAMES[e.n][L()]})}</b><div class="row">${btn('🎁 ' + t('give_gift', {p: fmt(100)}), 'giveGift()', 100, 'green')}${btn(t('ignore'), 'skipGift()', undefined, 'ghost')}</div></div>` : '';
  const fam = S.factories.map((f, i) => f.owned ? btn(`👪 ${t('f' + (i + 1))} · ${fmt(Math.round(hireCost(i) * 0.5))}`, `hireFamily(${i})`, Math.round(hireCost(i) * 0.5), 'ghost', f.workers.length >= MAX_WORKERS ? 'disabled data-off' : '') : '').join('');
  return ev + `<div class="card"><b>👪 ${t('family')}</b><div class="muted">${t('family_d')}</div><div class="row">${fam}</div></div>` + _xStaff();
};
const _wb = workerBadge;
workerBadge = function(w, fi, wi){ return _wb(w, fi, wi) + (w.fam ? ` <span title="${t('fam_' + w.fam)}">👪</span>` : '') + (w.sick ? ' 🤒' : ''); };

// ---------- new tabs ----------
Object.assign(EXTRA_TABS, {
  social(){
    const avg = S.reviews.length ? S.reviews.reduce((a, r) => a + r.stars, 0) / S.reviews.length : 0;
    const feed = S.reviews.length ? S.reviews.slice(0, 12).map(r => `<div class="review ${r.stars >= 4 ? 'good' : 'bad'}"><div class="row between"><b>${r.who}</b><span>${stars(r.stars)}${r.viral ? ' 🔥' : ''}</span></div>
      <div>${t(r.key)}</div><small class="muted">${t('day')} ${r.day}</small></div>`).join('') : `<div class="muted">${t('no_reviews')}</div>`;
    const regs = REGULARS.map(r => { const st = S.regs[r.id]; return `<div class="row between wrow"><span>${st.loyal ? '💚' : '🙂'} <b>${t('rg_' + r.id)}</b> <small class="muted">${t('rg_' + r.id + '_d')}</small></span>
      <span class="muted">${'❤'.repeat(clamp(st.happy, 0, 5))}${'♡'.repeat(5 - clamp(st.happy, 0, 5))} · ${st.visits}×</span></div>`; }).join('');
    const pl = Object.entries(PARTNERS).map(([id, p]) => `<div class="row between wrow"><span>🔧 <b>${t('pl_' + id)}</b> <small class="muted">${t('pl_jobs', {n: Math.round(p.rate * 13 * 10) / 10})}</small></span>
      ${S.partners.includes(id) ? btn(t('end_deal'), `dropPartner('${id}')`, undefined, 'ghost') : btn(t('sign_for', {p: fmt(p.cost)}), `signPartner('${id}')`, p.cost, 'green')}</div>`).join('');
    const nb = Object.keys(NEIGH).map(id => { const n = S.neigh[id]; return `<div class="row between wrow"><span>${id === 'falafel' ? '🥙' : '💈'} <b>${t('nb_' + id)}</b> <small class="muted">${t('friendship')} ${n.lvl}${n.lvl >= 3 ? ' ⭐' : ''}</small></span>
      ${n.until >= S.day ? `<span class="tag green">${t('promo_running')}</span>` : btn(t('joint_promo', {p: fmt(NEIGH[id].cost)}), `jointPromo('${id}')`, NEIGH[id].cost)}</div>`; }).join('');
    return `<div class="cols2"><div><div class="card"><div class="row between"><b>📱 ${t('reviews')}</b><span>${avg ? stars(Math.round(avg)) + ' ' + avg.toFixed(1) : ''}</span></div><div class="feed">${feed}</div></div></div>
      <div><div class="card"><b>👥 ${t('regulars')}</b><div class="muted">${t('regulars_d')}</div>${regs}</div>
      <div class="card"><b>🔧 ${t('partners')}</b><div class="muted">${t('partners_d', {c: COMMISSION * 100})}</div>${pl}</div>
      <div class="card"><div class="row between"><b>🤝 ${t('neighbours')}</b>${viewBtn('street2')}</div><div class="muted">${t('neighbours_d')}</div>${nb}</div>
      <div class="card"><b>📻 ${t('radio')}</b><div class="muted">${t('radio_d')}</div>${btn(S.radio ? '✅ ' + t('on') : t('off'), 'toggleRadio()', undefined, S.radio ? 'green' : 'ghost')}</div></div></div>`;
  },

  design(){
    const d = draft, st = designStats(d), owned = KINDS.filter(k => S.factories[factoryOf(k)].owned && (k !== 'gold' || goldUnlocked()));
    if(!owned.includes(d.base)) d.base = owned[0];
    const opt = (key, list, labelFn) => `<div class="row">${list.map(v => `<button class="btn ${d[key] === v ? 'green' : 'ghost'}" onclick="draft.${key}='${v}';renderTab(true)">${labelFn(v)}</button>`).join('')}</div>`;
    const curCost = S.design && S.design.base === d.base ? designStats(S.design).cost : 1;
    const unit = materialCost(d.base) / curCost * st.cost;
    return `<div class="cols2"><div class="card"><b>🎨 ${t('designer')}</b><div class="muted">${t('designer_d')}</div>
      <h3>${t('d_name')}</h3><input id="dName" class="tin" maxlength="24" value="${(d.name || '').replace(/"/g, '')}" oninput="draft.name=this.value" placeholder="${t('d_name_ph')}">
      <h3>${t('d_base')}</h3>${opt('base', owned, v => t('p_' + v))}
      <h3>${t('d_color')} <small class="muted">${t('trend_now', {c: t('col_' + S.trend)})}</small></h3>${opt('color', DESIGN_OPTS.color, v => `<span class="sw" style="background:${COLOR_HEX[v]}"></span>${t('col_' + v)}${v === S.trend ? ' 🔥' : ''}`)}
      <h3>${t('d_nozzle')}</h3>${opt('nozzle', Object.keys(DESIGN_OPTS.nozzle), v => t('nz_' + v))}
      <h3>${t('d_hose')}</h3>${opt('hose', Object.keys(DESIGN_OPTS.hose), v => t('hs_' + v))}
      <h3>${t('d_material')}</h3>${opt('material', Object.keys(DESIGN_OPTS.material), v => t('mt_' + v))}</div>
      <div><div class="card center-c">${designSVG(d)}<h2 style="margin:4px 0">${d.name || '…'}</h2>
      <table><tr><td>${t('unit_cost')}</td><td><b>${fmt2(unit)}</b></td></tr><tr><td>${t('appeal')}</td><td><b style="color:#1e9e5e">+${Math.round((st.appeal - 1) * 100)}%</b></td></tr>
      <tr><td>${t('durability')}</td><td><b>${st.brk < 1 ? '💪 ' + t('strong') : st.brk > 1 ? '⚠️ ' + t('fragile') : t('normal')}</b></td></tr></table>
      ${btn('🚀 ' + t('launch', {p: fmt(DESIGN_COST)}), 'launchDesign(draft)', DESIGN_COST, 'gold', d.name ? '' : 'disabled data-off')}
      ${S.design ? `<p class="muted">${t('current_design', {n: S.design.name, p: t('p_' + S.design.base)})}</p>` : ''}</div>
      ${rival2Active('copy') ? `<div class="hint">🐒 ${t('copy_warn')}</div>` : ''}</div></div>`;
  },

  arcade(){
    const card = (id, icon, cd) => `<div class="card"><b>${icon} ${t('ar_' + id)}</b><div class="muted">${t('ar_' + id + '_d')}</div>
      ${S.arcade[id] === S.day ? `<span class="tag">✅ ${t('played_today')}</span>` : btn('▶ ' + t('play'), `Arcade.open('${id}')`, undefined, 'green')}</div>`;
    return `<div class="grid2">${card('qc', '🔍')}${card('drive', '🚚')}</div>`;
  },

  projects(){
    const tw = S.tower;
    let twc = `<div class="muted">${t('tower_none', {d: S.towerNext})}</div>`;
    if(tw){
      const nm = t('tw_' + tw.name), head = `<b>🏢 ${nm}</b> <span class="muted">${tw.n}× ${t('p_' + tw.kind)}</span>`;
      if(tw.stage === 'bid') twc = `${head}<div class="muted">${t('tower_bid_d')}</div><div class="row">${[0.9, 1, 1.1, 1.2, 1.35].map(m => `<button class="btn ${tw.bid === m ? 'green' : 'ghost'}" onclick="bidTower(${m})">${fmt2(S.market[tw.kind] * m)}<br><small>${Math.round(towerWinChance(m) * 100)}%</small></button>`).join('')}</div>
        <div class="muted">${tw.bid ? t('tower_bid_set', {p: fmt(S.market[tw.kind] * tw.bid * tw.n)}) : t('tower_no_bid')}</div>`;
      if(tw.stage === 'won'){ const st = S.factories[factoryOf(tw.kind)].storage[tw.kind] || 0;
        twc = `${head}<div class="muted">${t('tower_won_d', {d: tw.due})}</div>${bar(tw.delivered / tw.n, '#1e9e5e')}<div class="row between"><span>${tw.delivered} / ${tw.n}</span>${btn(t('deliver_n', {n: Math.min(st, tw.n - tw.delivered)}), 'deliverTower()', undefined, 'green', st ? '' : 'disabled')}</div>`; }
      if(tw.stage === 'lost') twc = `${head}<div class="muted">❌ ${t('tower_lost_d', {d: S.towerNext})}</div>`;
      if(tw.stage === 'failed') twc = `${head}<div class="muted">⚠️ ${t('log_tower_fail')}</div>`;
      if(tw.stage === 'done') twc = `${head}<div class="muted">✅ ${t('log_tower_done', {n: nm})}</div>`;
    }
    const nextFair = fairToday() ? S.day : Math.ceil((S.day + 1) / FAIR_EVERY) * FAIR_EVERY;
    const entered = S.fair && S.fair.day === S.day;
    const fairC = fairToday() && !entered
      ? `<div class="hint">🎪 ${t('fair_today')}</div><div class="row">${KINDS.filter(k => S.factories[factoryOf(k)].owned && (k !== 'gold' || goldUnlocked())).map(k => btn(t('enter_with', {p: t('p_' + k)}), `enterFair('${k}')`, 300, 'gold')).join('')}</div><div class="muted">${t('fair_cost')}</div>`
      : entered ? `<div>${S.fair.place <= 3 ? ['🥇', '🥈', '🥉'][S.fair.place - 1] : '🎪'} ${t('fair_result', {p: S.fair.place, s: S.fair.score})}</div>` : `<div class="muted">${t('fair_next', {d: nextFair})}</div>`;
    const tro = S.trophies.length ? S.trophies.map(x => `${['🥇', '🥈', '🥉'][x.place - 1]} ${t('day')} ${x.day}`).join(' · ') : t('no_trophies');
    return `<div class="cols2"><div><div class="card"><div class="row between"><b>🏗️ ${t('construction')}</b>${viewBtn('tower')}</div>${twc}</div>
      <div class="card"><b>🕵️ ${t('inspections')}</b><div class="muted">${t('insp_d')}</div><div>📜 ${t('certs_n', {n: S.certs})}</div></div></div>
      <div><div class="card"><b>🎪 ${t('trade_fair')}</b><div class="muted">${t('fair_d')}</div>${fairC}</div>
      <div class="card"><b>🏆 ${t('trophies')}</b><div class="muted">${tro}</div></div></div></div>`;
  },

  museum(){
    const items = EXHIBITS.map(e => { const on = S.museum.includes(e.id);
      return `<div class="card ${on ? 'got' : 'dim'}"><b>${on ? '🏺' : '🔒'} ${on ? t('ex_' + e.id) : '???'}</b><div class="muted">${on ? t('ex_' + e.id + '_s') : t('ex_' + e.id + '_d')}</div></div>`; }).join('');
    return `<div class="row between"><span class="muted">${t('museum_d', {n: S.museum.length, m: EXHIBITS.length, p: fmt(12 * S.museum.length)})}</span>${viewBtn('museum')}</div><div class="grid2" style="margin-top:8px">${items}</div>`;
  },

  duel(){
    if(!isDuel()) return '';
    const d = S.duel, p1 = d.p1sales + S.today.revenue;
    const pb = k => `<div class="row"><span style="min-width:110px">${t('p_' + k)}</span><button class="small" onclick="p2Price('${k}',-1)">−</button><span class="price">${fmt2(d.price[k])}</span><button class="small" onclick="p2Price('${k}',1)">+</button><span class="muted">${t('market')} ${fmt2(S.market[k])}</span></div>`;
    return `<div class="cols2"><div class="card"><b>🆚 ${t('duel_title')}</b><div class="muted">${t('duel_d', {d: DUEL_DAYS})}</div>
      <table><tr><td>🔵 ${t('p1_name')}</td><td><b>${fmt(p1)}</b></td></tr><tr><td>🔴 ${t('p2_name')}</td><td><b>${fmt(d.p2sales)}</b></td></tr>
      <tr><td>${t('day')}</td><td>${Math.min(S.day, DUEL_DAYS)} / ${DUEL_DAYS}</td></tr></table>${bar(p1 / Math.max(1, p1 + d.p2sales), '#2f7fd8')}
      ${d.done ? `<p><b>${p1 >= d.p2sales ? '🔵 ' + t('p1_wins') : '🔴 ' + t('p2_wins')}</b></p>` : ''}</div>
      <div class="card"><b>🔴 ${t('p2_controls')}</b><div class="muted">${t('p2_keys')}</div>${pb('basic')}${pb('chrome')}
      <div class="row">${btn('📣 ' + t('p2_ad', {p: fmt(150)}), 'p2Ad()', undefined, 'red', d.p2money < 150 ? 'disabled' : '')}<span class="muted">${t('p2_cash')}: <b>${fmt(d.p2money)}</b> · ${t('p2_strength')} ${Math.round(d.strength * 100)}%</span></div>
      ${btn('👁️ ' + t('view'), "W3.camView('rival')", undefined, 'ghost')}</div></div>`;
  },
});
let draft = S.design ? Object.assign({}, S.design) : {name: '', base: 'basic', color: 'white', nozzle: 'std', hose: 's12', material: 'steel'};
function designSVG(d){
  const c = COLOR_HEX[d.color], s = d.material === 'brass' ? '#8d6e2a' : '#5f7387';
  const noz = {std: 2, rain: 4, jet: 1, massage: 6}[d.nozzle], hose = {s12: 30, s15: 38, s20: 48}[d.hose];
  let holes = ''; for(let i = 0; i < noz; i++) holes += `<circle cx="${18 + (i % 2) * 6}" cy="${20 + Math.floor(i / 2) * 6}" r="1.6" fill="#2f7fd8"/>`;
  return `<svg viewBox="0 0 120 110" class="dsvg"><path d="M60 62 C60 ${62 + hose},104 ${62 + hose},108 60" fill="none" stroke="#9aa9b9" stroke-width="5" stroke-linecap="round"/>
    <rect x="50" y="34" width="16" height="36" rx="6" fill="${c}" stroke="${s}" stroke-width="2.5"/>
    <path d="M18 12h38a8 8 0 0 1 8 8v4a8 8 0 0 1-8 8h-38a6 6 0 0 1-6-6v-8a6 6 0 0 1 6-6z" fill="${c}" stroke="${s}" stroke-width="2.5"/>${holes}</svg>`;
}

// ============================================================
//  MINI-GAMES (QC inspection, rush delivery)
// ============================================================
const Arcade = {
  kind: null, raf: 0, keys: {},
  open(kind){
    if(S.arcade[kind] === S.day) return;
    this.kind = kind; paused = true;
    $('arcModal').style.display = 'flex';
    $('arcTitle').textContent = t('ar_' + kind);
    $('arcHelp').textContent = t('ar_' + kind + '_help');
    $('arcResult').style.display = 'none'; $('arcCanvas').style.display = 'block';
    const st = this.st = {t: 0, len: kind === 'qc' ? 30 : 40, items: [], spawn: 0, caught: 0, wrong: 0, missed: 0, lane: 1, laneX: 1, cars: [], dist: 0, speed: 260, crashes: 0, inv: 0, flash: null, over: false};
    let last = performance.now();
    const loop = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; if(!st.over){ this.update(dt); this.draw(); this.raf = requestAnimationFrame(loop); } };
    cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(loop);
  },
  update(dt){
    const st = this.st; st.t += dt;
    if(st.flash){ st.flash.t -= dt; if(st.flash.t <= 0) st.flash = null; }
    if(this.kind === 'qc'){
      st.spawn -= dt;
      if(st.spawn <= 0){ st.spawn = Math.max(.35, .8 - st.t * .015); st.items.push({x: -40, y: 160 + Math.random() * 120, def: Math.random() < .3, k: pick(['basic', 'chrome', 'gold']), wob: Math.random() * 6}); }
      const sp = 140 + st.t * 6;
      for(const it of st.items){ it.x += sp * dt; if(it.x > 680 && !it.done){ it.done = true; if(it.def) st.missed++; } }
      st.items = st.items.filter(it => it.x < 700 && !it.gone);
    } else {
      st.speed = Math.min(620, st.speed + dt * 9);
      st.dist += st.speed * dt / 10;
      st.laneX += (st.lane - st.laneX) * Math.min(1, dt * 12);
      if(st.inv > 0) st.inv -= dt;
      st.spawn -= dt;
      if(st.spawn <= 0){ st.spawn = Math.max(.42, 1.1 - st.t * .015); st.cars.push({lane: Math.floor(Math.random() * 3), y: -60, col: pick(['#c62828', '#1565c0', '#2e7d32', '#6a1b9a', '#ef6c00', '#fafafa']), v: .3 + Math.random() * .3}); }
      for(const c of st.cars){ c.y += st.speed * (1 - c.v) * dt; if(st.inv <= 0 && Math.abs(c.lane - st.laneX) < .55 && c.y > 270 && c.y < 350){ st.crashes++; st.inv = 1.2; st.speed = Math.max(200, st.speed * .55); Sound.play('bad'); st.flash = {t: .3, col: 'rgba(198,40,40,.35)'}; } }
      st.cars = st.cars.filter(c => c.y < 440);
    }
    if(st.t >= st.len) this.finish();
  },
  draw(){
    const st = this.st, cv = $('arcCanvas'), x = cv.getContext('2d'), W = cv.width, H = cv.height;
    x.clearRect(0, 0, W, H);
    if(this.kind === 'qc'){
      x.fillStyle = '#eceff1'; x.fillRect(0, 0, W, H);
      x.fillStyle = '#37474f'; x.fillRect(0, 140, W, 160);
      x.strokeStyle = '#546e7a'; x.lineWidth = 2; for(let i = -1; i < 18; i++){ const bx = ((i * 40 + st.t * (140 + st.t * 6)) % 720) - 40; x.beginPath(); x.moveTo(bx, 140); x.lineTo(bx, 300); x.stroke(); }
      for(const it of st.items){
        const col = {basic: '#f6f7f9', chrome: '#cfd8dc', gold: '#f2c94c'}[it.k];
        x.save(); x.translate(it.x, it.y); x.rotate(Math.sin(it.wob) * .1);
        x.fillStyle = col; x.strokeStyle = '#5f7387'; x.lineWidth = 2;
        x.beginPath(); x.roundRect(-28, -14, 44, 16, 6); x.fill(); x.stroke();
        x.beginPath(); x.roundRect(4, 0, 14, 30, 5); x.fill(); x.stroke();
        if(it.def){ x.strokeStyle = '#c62828'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(-18, -12); x.lineTo(-10, -4); x.lineTo(-14, 0); x.stroke();
          x.fillStyle = '#4fc3f7'; x.beginPath(); x.arc(-24, 8 + (st.t * 30 % 10), 3, 0, 7); x.fill(); }
        x.restore();
      }
      x.fillStyle = '#14324f'; x.font = 'bold 20px system-ui';
      x.fillText(`✅ ${st.caught}   ❌ ${st.wrong}   💧 ${st.missed}`, 16, 34);
      x.textAlign = 'right'; x.fillText(`⏱ ${Math.ceil(st.len - st.t)}`, W - 16, 34); x.textAlign = 'left';
    } else {
      x.fillStyle = '#7cb342'; x.fillRect(0, 0, W, H);
      x.fillStyle = '#455a64'; x.fillRect(170, 0, 300, H);
      x.strokeStyle = '#fdd835'; x.lineWidth = 4; x.setLineDash([24, 22]); x.lineDashOffset = -st.dist * 10 % 46;
      for(const lx of [270, 370]){ x.beginPath(); x.moveTo(lx, 0); x.lineTo(lx, H); x.stroke(); }
      x.setLineDash([]);
      const lx = l => 220 + l * 100;
      for(const c of st.cars){ x.fillStyle = c.col; x.beginPath(); x.roundRect(lx(c.lane) - 22, c.y - 36, 44, 72, 8); x.fill(); x.fillStyle = '#263238'; x.fillRect(lx(c.lane) - 16, c.y + 6, 32, 14); }
      if(!(st.inv > 0 && Math.floor(st.t * 10) % 2)){
        const vx = lx(st.laneX);
        x.fillStyle = '#fafafa'; x.beginPath(); x.roundRect(vx - 26, 280, 52, 84, 8); x.fill();
        x.fillStyle = '#2f7fd8'; x.fillRect(vx - 26, 320, 52, 10); x.fillStyle = '#263238'; x.fillRect(vx - 20, 286, 40, 16);
      }
      x.fillStyle = '#fff'; x.font = 'bold 20px system-ui';
      x.fillText(`📦 ${Math.round(st.dist)} m   💥 ${st.crashes}`, 16, 34);
      x.textAlign = 'right'; x.fillText(`⏱ ${Math.ceil(st.len - st.t)}`, W - 16, 34); x.textAlign = 'left';
    }
    if(st.flash){ x.fillStyle = st.flash.col; x.fillRect(0, 0, W, H); }
  },
  click(e){
    if(this.kind !== 'qc' || !this.st || this.st.over) return;
    const cv = $('arcCanvas'), r = cv.getBoundingClientRect();
    const mx = (e.clientX - r.left) * cv.width / r.width, my = (e.clientY - r.top) * cv.height / r.height;
    const it = this.st.items.find(i => !i.gone && Math.abs(i.x - 4 - mx) < 34 && Math.abs(i.y + 4 - my) < 30);
    if(!it){ return; }
    it.gone = true;
    if(it.def){ this.st.caught++; Sound.play('ok'); this.st.flash = {t: .15, col: 'rgba(30,158,94,.25)'}; }
    else { this.st.wrong++; Sound.play('bad'); this.st.flash = {t: .2, col: 'rgba(198,40,40,.25)'}; }
  },
  steer(d){ if(this.kind === 'drive' && this.st && !this.st.over) this.st.lane = clamp(this.st.lane + d, 0, 2); },
  finish(){
    const st = this.st; st.over = true; S.arcade[this.kind] = S.day;
    let msg;
    if(this.kind === 'qc'){
      const fixed = Math.min(st.caught, S.returns.length);
      S.returns.splice(0, fixed);
      const cash = Math.max(0, st.caught * 8 - st.wrong * 5);
      S.money += cash; S.rep = clamp(S.rep + st.caught * 0.01 - st.missed * 0.02, 1, 5);
      msg = t('ar_qc_result', {c: st.caught, w: st.wrong, m: st.missed, f: fixed, p: fmt(cash)});
    } else {
      const target = 1500, frac = clamp(st.dist / target, 0, 1.3);
      const cash = Math.round((40 + S.day * 8) * frac * Math.max(0.2, 1 - st.crashes * 0.2));
      S.money += cash; S.earned += cash; S.today.contracts += cash;
      if(!st.crashes) S.rep = clamp(S.rep + 0.05, 1, 5);
      msg = t('ar_drive_result', {d: Math.round(st.dist), c: st.crashes, p: fmt(cash)});
    }
    log(msg); Sound.play('cash');
    $('arcCanvas').style.display = 'none'; $('arcResult').style.display = 'block'; $('arcResultText').textContent = msg;
  },
  close(){ cancelAnimationFrame(this.raf); if(this.st && !this.st.over) this.finish(); $('arcModal').style.display = 'none'; paused = false; this.kind = null; renderAll(); },
};

// ============================================================
//  RADIO
// ============================================================
let radioCtx = null, radioT = 20;
function toggleRadio(){ S.radio = !S.radio; if(S.radio){ radioT = 1; } else { try{ speechSynthesis.cancel(); }catch(e){} $('radioTicker').classList.remove('on'); } renderStaticHeader(); const b = document.querySelector('.radioBtn'); if(b) b.classList.toggle('off', !S.radio); renderTab(true); }
function jingle(){
  if(!S.sound) return;
  try{
    radioCtx = radioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const n = radioCtx.currentTime;
    [523, 659, 784, 1046, 784].forEach((f, i) => { const o = radioCtx.createOscillator(), g = radioCtx.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, n + i * .12); g.gain.exponentialRampToValueAtTime(.12, n + i * .12 + .02); g.gain.exponentialRampToValueAtTime(.0001, n + i * .12 + .25); o.connect(g).connect(radioCtx.destination); o.start(n + i * .12); o.stop(n + i * .12 + .3); });
  }catch(e){}
}
function radioMessage(){
  const msgs = [() => t('rd_weather', {w: t('wx_' + S.forecast[0])}), () => t('rd_ad', {s: S.design ? S.design.name : t('p_chrome')}), () => t('rd_call', {n: t('rg_' + pick(REGULARS).id)}), () => t('rd_season', {s: t('season_' + season())})];
  if(rivalActive()) msgs.push(() => t('rd_rival', {n: t('rival_name'), p: fmt2(S.rival.price.basic)}));
  for(const e of S.events) msgs.push(() => t('ev_' + e.id));
  if(S.tower) msgs.push(() => t('rd_tower', {n: t('tw_' + S.tower.name)}));
  msgs.push(() => t('rd_fair', {d: fairToday() ? 0 : Math.ceil((S.day + 1) / FAIR_EVERY) * FAIR_EVERY - S.day}));
  if(S.reviews[0]) msgs.push(() => t('rd_review', {w: S.reviews[0].who, r: t(S.reviews[0].key)}));
  return pick(msgs)();
}
setInterval(() => {
  if(!S.radio || document.hidden) return;
  radioT -= 1; if(radioT > 0) return;
  radioT = 28;
  const msg = radioMessage(), el = $('radioTicker');
  el.innerHTML = `<span>📻 ${msg}</span>`; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  jingle();
  if(S.sound && window.speechSynthesis){
    try{ speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(msg.replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, '')); u.lang = ({ar:'ar-SA',fr:'fr-FR',tr:'tr-TR',de:'de-DE',ur:'ur-PK',id:'id-ID',ms:'ms-MY',bn:'bn-BD'})[S.lang] || 'en-US'; u.rate = 1.05; u.volume = .8; setTimeout(() => speechSynthesis.speak(u), 700); }catch(e){}
  }
}, 1000);

// ============================================================
//  DUEL keys & result
// ============================================================
addEventListener('keydown', e => {
  if(e.target.tagName === 'INPUT') return;
  if(Arcade.kind){
    if(['ArrowLeft', 'KeyA'].includes(e.code)){ Arcade.steer(-1); e.preventDefault(); }
    if(['ArrowRight', 'KeyD'].includes(e.code)){ Arcade.steer(1); e.preventDefault(); }
    if(e.code === 'Escape') Arcade.close();
    return;
  }
  if(!isDuel() || Walk.active) return;
  const map = {KeyI: ['basic', 1], KeyK: ['basic', -1], KeyO: ['chrome', 1], KeyL: ['chrome', -1]};
  if(map[e.code]){ p2Price(...map[e.code]); renderTab(true); }
  if(e.code === 'KeyP'){ p2Ad(); renderTab(true); }
});
function showDuelResult(){
  const d = S.duel, p1 = d.p1sales, w = p1 >= d.p2sales;
  set('storyBody', `<h2>🆚 ${t('duel_over')}</h2><p style="font-size:44px;margin:6px">${w ? '🔵' : '🔴'}🏆</p><h2>${w ? t('p1_wins') : t('p2_wins')}</h2>
    <table style="max-width:320px;margin:0 auto"><tr><td>🔵 ${t('p1_name')}</td><td><b>${fmt(p1)}</b></td></tr><tr><td>🔴 ${t('p2_name')}</td><td><b>${fmt(d.p2sales)}</b></td></tr></table>
    <div class="row center" style="margin-top:12px"><button class="btn ghost" onclick="closeStory()">${t('keep_playing')}</button><button class="btn green" onclick="closeStory();askNewGame()">${t('rematch')}</button></div>`);
  $('storyModal').style.display = 'flex'; paused = true; celebrate(6);
}

// ---------- setup ----------
const _setupX = setupExtrasUI;
setupExtrasUI = function(){
  _setupX();
  $('arcCanvas').addEventListener('pointerdown', e => {
    if(Arcade.kind === 'qc') Arcade.click(e);
    else if(Arcade.kind === 'drive'){ const r = e.currentTarget.getBoundingClientRect(); Arcade.steer(e.clientX - r.left < r.width / 2 ? -1 : 1); }
  });
  if(isDuel() && S.day === 1 && S.hour < 8) toast('🆚 ' + t('duel_start'));
};
