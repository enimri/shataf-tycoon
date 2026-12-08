'use strict';
// ============================================================
//  EXTRA UI 4 — haggle box, layout editor, repairs mini-game, trade-ins,
//  night shop, materials, patents & court, unions, Eid rush, council,
//  disasters, delivery app, Dubai, mascot, stats tab & replay,
//  tutorial, voices, settings & keyboard shortcuts
// ============================================================
TABS.splice(TABS.indexOf('awards'), 0, 'stats');
TAB_ICON.stats = '📊';
const gradeIcon = {eco: '♻️', std: '⚙️', brass: '🟡', steel: '🔩'};

// ---------- header: chips & buttons ----------
const _renderHeader4 = renderHeader;
renderHeader = function(){
  _renderHeader4();
  const x = `${rushOn() ? `<span class="chip ev">🐑 ${t('eid_rush')}</span>` : ''}${S.dis.quake ? `<span class="chip bad">🏚️ ${t('dis_quake')}</span>` : ''}${S.dis.blackout ? `<span class="chip bad">🔌 ${t('dis_blackout')}</span>` : ''}${S.app.on ? `<span class="chip">🛵 ${S.app.rating.toFixed(1)}★</span>` : ''}${S.council.policy ? `<span class="chip">🏛️ ${t('pol_' + S.council.policy)}</span>` : ''}`;
  set('chips5', x);
  if(S.night.on && S.hour < OPEN) set('openStat', `🌙 ${t('night_open')}`);
};
const _renderStatic4 = renderStaticHeader;
renderStaticHeader = function(){
  _renderStatic4();
  const tg = $('toggles');
  if(tg && !tg.querySelector('.setBtn')) tg.insertAdjacentHTML('afterbegin', `<button class="setBtn" onclick="openSettings()" title="${t('settings')}">⚙️</button>`);
};

// ---------- 1. haggle box ----------
function renderHaggles(){
  const el = $('haggleBox'); if(!el) return;
  if(!haggles.length){ if(el.innerHTML) el.innerHTML = ''; return; }
  el.innerHTML = haggles.map((h, i) => `<div class="hag"><b>🗣️ ${t('haggle_q', {p: t('p_' + h.kind), x: fmt2(h.price)})}</b> <small>⏳${Math.ceil(h.t)}s</small>
    <div class="row"><button class="btn green small2" onclick="resolveHaggle(${i},'discount')">-10% (${fmt2(h.price * .9)})</button><button class="btn ghost small2" onclick="resolveHaggle(${i},'hose')" ${S.store.hose > 0 ? '' : 'disabled'}>🎁 ${t('free_hose')}</button><button class="btn red small2" onclick="resolveHaggle(${i},'firm')">✋ ${t('firm_no')}</button></div></div>`).join('');
}
setInterval(() => { renderHaggles(); tutTick(); }, 250);

// ---------- Store tab additions ----------
const _tabStore4 = tabStore;
tabStore = function(){
  const now = absTime();
  const rep = S.repairQ.map((r, i) => `<div class="row between wrow"><span>🔧 <b>${t('p_' + r.kind)}</b> <small class="muted">${fmt(r.pay)} · ⏳ ${timeLeft(r.until - now)}</small></span>
    <span>${btn('🛠️ ' + t('fix_it'), `Repair.open(${i})`, undefined, 'green small2')}${btn(t('quick_fix', {p: fmt(r.pay * .5)}), `finishRepair(${i},true,true)`, undefined, 'ghost small2')}</span></div>`).join('') || `<div class="muted">${t('no_repairs')}</div>`;
  const lay = S.layout.map((k, i) => `<div class="slot"><b>${t('p_' + k)}</b><small>${SLOT_BONUS[i] > 0 ? '+' : ''}${Math.round(SLOT_BONUS[i] * 100)}%</small>
    <div>${btn('◀', `moveShelf('${k}',-1)`, 100, 'ghost small2', i ? '' : 'disabled data-off')}${btn('▶', `moveShelf('${k}',1)`, 100, 'ghost small2', i < 3 ? '' : 'disabled data-off')}</div></div>`).join('') + `<div class="slot door">🚪 ${t('door')}</div>`;
  const quake = S.dis.quake ? `<div class="card job"><b>🏚️ ${t('dis_quake')}</b><div class="muted">${t('quake_d')}</div>${btn(t('repair_for', {p: fmt(1500)}), 'repairQuake()', 1500, 'red')}</div>` : '';
  const rush = rushOn() ? `<div class="card job"><b>🐑 ${t('eid_rush')}</b><div class="muted">${t('rush_d')}</div>${S.tempCash === S.day ? `<span class="tag green">✅ ${t('temp_hired')}</span>` : btn(t('temp_cashier', {p: fmt(100)}), 'hireTempCashier()', 100, 'gold')}</div>` : '';
  return quake + rush + _tabStore4() + `<div class="cols2"><div>
    ${card('🔧 ' + t('repairs'), `<div class="muted">${t('repairs_d')}</div>${rep}`)}
    ${card('🗄️ ' + t('layout'), `<div class="muted">${t('layout_d', {p: fmt(100)})}</div><div class="slots">${lay}</div>${btn('👁️ ' + t('view'), "W3.camView('store')", undefined, 'ghost small2')}`)}</div><div>
    ${card('♻️ ' + t('tradein'), `<div class="muted">${t('tradein_d')}</div>${btn(S.tradeIn ? '✅ ' + t('on') : t('off'), 'S.tradeIn=!S.tradeIn;renderAll()', undefined, S.tradeIn ? 'green' : 'ghost')}
      <div class="row between"><span>🧱 ${t('scrap')}: <b>${S.scrap}</b></span>${btn(t('sell_scrap', {p: fmt(S.scrap * 1.2)}), 'sellScrap()', undefined, 'ghost small2', S.scrap ? '' : 'disabled')}</div>
      ${S.recycler ? `<span class="tag green">♻️ ${t('recycler_on')}</span>` : btn(t('buy_recycler', {p: fmt(2000)}), 'buyRecycler()', 2000)}`)}
    ${card('🌙 ' + t('night_shop'), `<div class="muted">${t('night_d', {w: fmt(30), g: fmt(NIGHT_GUARD)})}</div><div class="row">${btn(S.night.on ? '✅ ' + t('on') : t('off'), 'toggleNightShop()', undefined, S.night.on ? 'green' : 'ghost')}
      ${S.night.on ? btn((S.night.guard ? '✅ ' : '') + '💂 ' + t('night_guard'), 'toggleNightGuard()', undefined, S.night.guard ? 'green' : 'ghost') : ''}</div>`)}
    ${card('🚿 ' + t('mascot'), `<div class="muted">${t('mascot_d', {w: fmt(MASCOT_WAGE)})}</div>${S.mascot ? `${S.mascotDown === S.day ? `<span class="tag red">🥵 ${t('mascot_down')}</span>` : `<span class="tag green">💃 ${t('dancing')}</span>`} ${btn(t('let_go'), 'toggleMascot()', undefined, 'ghost small2')}` : btn(t('hire_for', {p: fmt(200)}), 'toggleMascot()', 200, 'green')}`)}
    </div></div>`;
};

// ---------- Factories tab: materials & generator ----------
const _tabFactories4 = tabFactories;
tabFactories = function(){
  const rows = availableKinds().map(k => `<div class="row between wrow"><b>${t('p_' + k)}</b><span>${Object.keys(GRADES).map(g => `<button class="btn small2 ${S.grade[k] === g ? 'green' : 'ghost'}" onclick="setGrade('${k}','${g}')" title="${t('gr_' + g + '_d')}">${gradeIcon[g]} ${t('gr_' + g)}</button>`).join('')}</span></div>`).join('');
  const gl = Object.entries(GRADES).map(([g, v]) => `<tr><td>${gradeIcon[g]} ${t('gr_' + g)}</td><td>${t('cost')} ×${v.mat}</td><td>${t('breaks')} ×${v.brk}</td><td>${t('appeal')} ×${v.will}</td></tr>`).join('');
  const gen = `<div class="card"><b>🔌 ${t('generator')}</b><div class="muted">${t('generator_d')}</div>${S.dis.generator ? `<span class="tag green">✅ ${t('installed')}</span>` : btn(fmt(1200), 'buyGenerator()', 1200)}${S.dis.blackout ? `<div class="tag red">🔌 ${t('dis_blackout')}</div>` : ''}</div>`;
  return _tabFactories4() + `<div class="cols2"><div>${card('🧪 ' + t('materials'), `<div class="muted">${t('materials_d')}</div>${rows}<table class="small">${gl}</table>`)}</div><div>${gen}</div></div>`;
};

// ---------- Staff: unions ----------
const _xStaff4 = EXTRA_TABS.staff;
EXTRA_TABS.staff = function(){
  const u = S.union;
  const un = u ? `<div class="card job"><b>✊ ${t('union_title', {f: t('f' + (u.fi + 1))})}</b><div class="muted">${t('union_d_' + u.demand)}</div>
    <div class="row">${btn('💵 ' + t('union_raise'), "unionAnswer('raise')", undefined, 'green')}${btn('🛋️ ' + t('union_room', {p: fmt(1500)}), "unionAnswer('room')", 1500, 'gold')}${btn('🚫 ' + t('union_refuse'), "unionAnswer('refuse')", undefined, 'red')}</div></div>` : '';
  const rooms = S.factories.map((f, i) => S.breakroom[i] ? `<span class="tag">🛋️ ${t('f' + (i + 1))}</span>` : '').join(' ');
  return un + _xStaff4() + (rooms ? card('🛋️ ' + t('breakrooms'), rooms) : '');
};

// ---------- Rival: patents & court ----------
const _tabRival4 = tabRival;
tabRival = function(){
  const pats = availableKinds().map(k => `<div class="row between wrow"><span>📜 <b>${t('p_' + k)}</b></span>${S.patents[k] ? `<span class="tag green">✅ ${t('patented')}</span>` : btn(fmt(PATENT_COST[k]), `buyPatent('${k}')`, PATENT_COST[k], 'ghost small2')}</div>`).join('');
  const c = S.lawsuit;
  const law = c ? `<div class="card job"><b>⚖️ ${t('case_title', {p: t('p_' + c.kind)})}</b><div class="muted">${S.patents[c.kind] ? t('case_patent') : t('case_nopatent')}</div>
    ${c.done ? `<div class="tag ${c.done === 'won' ? 'green' : 'red'}">${t('case_' + c.done)}</div> ${btn(t('close'), 'dropCase()', undefined, 'ghost small2')}` : `<div class="row">${btn('⚖️ ' + t('go_court'), 'openCourt()', undefined, 'gold')}${btn(t('ignore'), 'dropCase()', undefined, 'ghost')}</div>`}</div>` : '';
  return law + _tabRival4() + card('📜 ' + t('patents'), `<div class="muted">${t('patents_d')}</div>${pats}`);
};
let court = {lawyer: 'cheap', ev: 'receipts'};
function openCourt(){
  const c = S.lawsuit; if(!c) return;
  const opt = (key, v, label, sub) => `<button class="opt ${court[key] === v ? 'on' : ''}" onclick="court.${key}='${v}';openCourt()"><b>${label}</b><small>${sub}</small></button>`;
  set('storyBody', `<h2>⚖️ ${t('courtroom')}</h2><p class="story">${t('court_intro', {p: t('p_' + c.kind)})}</p>
    <h3>${t('pick_lawyer')}</h3><div class="opts">${opt('lawyer', 'cheap', '👨‍💼 ' + t('lawyer_cheap'), fmt(300))}${opt('lawyer', 'top', '👩‍⚖️ ' + t('lawyer_top'), fmt(1500))}</div>
    <h3>${t('pick_evidence')}</h3><div class="opts">${['receipts', 'drawings', 'witness'].map(e => opt('ev', e, t('ev_' + e), t('ev_' + e + '_d'))).join('')}</div>
    <div class="row center">${btn('🔨 ' + t('start_trial'), 'trial()', court.lawyer === 'top' ? 1500 : 300, 'gold')}<button class="btn ghost" onclick="closeStory()">${t('close')}</button></div>`);
  $('storyModal').style.display = 'flex'; paused = true; updateButtons();
}
function trial(){
  fightCase(court.lawyer, court.ev);
  const c = S.lawsuit; if(!c || !c.done) return;
  set('storyBody', `<h2>⚖️ ${t('verdict')}</h2><p style="font-size:46px;margin:6px">${c.done === 'won' ? '🏆' : '😞'}</p><h2>${t('case_' + c.done)}</h2>
    <p class="story">${c.done === 'won' ? t('verdict_won', {p: fmt(c.award)}) : t('verdict_lost')}</p><button class="btn green" onclick="closeStory()">${t('ok')}</button>`);
  Sound.play(c.done === 'won' ? 'ach' : 'bad'); if(c.done === 'won') celebrate(3);
}

// ---------- City tab: council, app, Dubai ----------
const _tabCity4 = tabCity;
tabCity = function(){
  const cn = S.council;
  const council = card('🏛️ ' + t('council'), `<div class="muted">${t('council_d')}</div>
    <div>${t('current_policy')}: <b>${cn.policy ? t('pol_' + cn.policy) : t('none')}</b>${cn.policy ? ` <small class="muted">${t('pol_' + cn.policy + '_d')}</small>` : ''}</div>
    ${cn.cands ? `<div class="muted">🗳️ ${t('election_on', {d: cn.next})}</div><div class="row">${cn.cands.map((p, i) => `<div class="card cand"><b>${i ? '🔴' : '🔵'} ${t('pol_' + p)}</b><small class="muted">${t('pol_' + p + '_d')}</small>
      <div>${t('odds')}: <b>${Math.round((i ? 0.5 - cn.support : 0.5 + cn.support) * 100)}%</b></div>${btn(t('sponsor', {p: fmt(500)}), `sponsor(${i})`, 500, 'ghost small2')}</div>`).join('')}</div>` : `<div class="muted">${t('next_election', {d: cn.next})}</div>`}`);
  const a = S.app, now = absTime();
  const ords = a.orders.map(o => `<div class="row between"><span>📦 ${t('p_' + o.kind)} · ${o.dist} km</span><span class="tag ${o.due < now ? 'red' : ''}">⏳ ${timeLeft(o.due - now)}</span></div>`).join('');
  const app = card(`🛵 ${t('delivery_app')}`, `<div class="muted">${t('app_d', {w: fmt(COURIER_WAGE)})}</div><div class="row">${btn(a.on ? '✅ ' + t('on') : t('off'), 'toggleApp()', undefined, a.on ? 'green' : 'ghost')}
    ${btn(t('hire_courier', {n: a.couriers, p: fmt(COURIER_COST)}), 'hireCourier()', COURIER_COST, 'ghost', a.couriers >= 5 ? 'disabled data-off' : '')}</div>
    <div>⭐ <b>${a.rating.toFixed(1)}</b> · ✅ ${a.done} · ⏰ ${t('late')} ${a.late} · 🛵 ${a.trips.length}/${a.couriers}</div>${ords}`);
  const db = S.dubai;
  const dubai = card('🏙️ ' + t('dubai'), db.open ? `<div class="muted">${t('dubai_d2')}</div>
    <table>${KINDS.filter(k => S.factories[factoryOf(k)].owned).map(k => `<tr><td>${t('p_' + k)}</td><td>📦 ${db.stock[k]}</td><td>${fmt2(S.market[k] * db.mult)}</td><td>${btn('✈️ +' + Math.min(40, S.factories[factoryOf(k)].storage[k] || 0), `shipDubai('${k}')`, 150, 'ghost small2', (S.factories[factoryOf(k)].storage[k] || 0) ? '' : 'disabled data-off')}</td></tr>`).join('')}</table>
    <div class="row">${t('price_level')}: ${btn('−', 'setDubaiMult(-0.1)', undefined, 'ghost small2')}<b>×${db.mult.toFixed(1)}</b>${btn('+', 'setDubaiMult(0.1)', undefined, 'ghost small2')}</div>
    <div class="muted">${t('dubai_yday', {p: fmt(db.today), n: db.sold})}</div>${btn('👁️ ' + t('view'), "W3.camView('dubai')", undefined, 'ghost small2')}`
    : `<div class="muted">${t('dubai_d', {r: fmt(DUBAI_RENT)})}</div>${btn(t('open_for', {p: fmt(DUBAI_COST)}), 'openDubai()', DUBAI_COST, 'gold')} ${btn('👁️ ' + t('view'), "W3.camView('dubai')", undefined, 'ghost small2')}`);
  return _tabCity4() + `<div class="cols2"><div>${dubai}${app}</div><div>${council}</div></div>`;
};

// ---------- 16/17. Stats tab & replay ----------
function lineChart(data, key, color, h = 120){
  if(data.length < 2) return `<div class="muted">${t('need_days')}</div>`;
  const vals = data.map(d => d[key]), mn = Math.min(0, ...vals), mx = Math.max(1, ...vals), W = 560;
  const px = i => 30 + i * (W - 40) / (data.length - 1), py = v => 10 + (h - 30) * (1 - (v - mn) / (mx - mn));
  const pts = vals.map((v, i) => `${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 ${W} ${h}" class="chart"><line x1="30" x2="${W - 10}" y1="${py(0)}" y2="${py(0)}" stroke="#ccd6e0"/>
    <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5"/>${vals.map((v, i) => `<circle cx="${px(i)}" cy="${py(v)}" r="3" fill="${color}"><title>${t('day')} ${data[i].d}: ${key === 'rep' ? v : fmt(v)}</title></circle>`).join('')}
    <text x="2" y="${py(mx) + 4}" font-size="10" fill="#6b7887">${key === 'rep' ? mx : fmt(mx)}</text><text x="2" y="${py(mn) + 4}" font-size="10" fill="#6b7887">${key === 'rep' ? mn : fmt(mn)}</text>
    <text x="30" y="${h - 2}" font-size="10" fill="#6b7887">${t('day')} ${data[0].d}</text><text x="${W - 10}" y="${h - 2}" font-size="10" text-anchor="end" fill="#6b7887">${t('day')} ${data[data.length - 1].d}</text></svg>`;
}
function barChart(vals, color, h = 110){
  const mx = Math.max(1, ...vals), W = 560, bw = (W - 40) / vals.length;
  return `<svg viewBox="0 0 ${W} ${h}" class="chart">${vals.map((v, i) => `<rect x="${30 + i * bw + 1}" y="${h - 16 - (h - 26) * v / mx}" width="${bw - 2}" height="${(h - 26) * v / mx}" fill="${color}" rx="2"><title>${i}:00 · ${fmt(v)}</title></rect>`).join('')}
    ${[0, 6, 12, 18].map(i => `<text x="${30 + i * bw}" y="${h - 3}" font-size="10" fill="#6b7887">${i}:00</text>`).join('')}</svg>`;
}
EXTRA_TABS.stats = function(){
  const h = S.hist.slice(-30), r = S.replay;
  const tot = h.reduce((a, d) => ({inc: a.inc + d.inc, profit: a.profit + d.profit, sold: a.sold + d.sold, lost: a.lost + d.lost}), {inc: 0, profit: 0, sold: 0, lost: 0});
  const best = h.reduce((a, d) => d.profit > (a ? a.profit : -Infinity) ? d : a, null);
  const kinds = KINDS.map(k => `<tr><td>${t('p_' + k)}</td><td>📦 ${S.store[k]}</td><td>${fmt2(S.price[k])}</td><td>${t('gr_' + S.grade[k])}</td></tr>`).join('');
  return `<div class="cols2"><div>
    ${card('💵 ' + t('chart_income'), lineChart(h, 'inc', '#2f7fd8'))}
    ${card('📈 ' + t('chart_profit'), lineChart(h, 'profit', '#1e9e5e'))}
    ${card('⭐ ' + t('chart_rep'), lineChart(h, 'rep', '#e0a526'))}</div><div>
    ${card('🕐 ' + t('chart_hours'), barChart(S.hourSales.map((v, i) => v + (r && r.hours ? r.hours[i] * 0 : 0)), '#7e57c2') + `<div class="muted">${t('chart_hours_d')}</div>`)}
    ${card('📋 ' + t('summary_30'), `<table><tr><td>${t('income')}</td><td><b>${fmt(tot.inc)}</b></td></tr><tr><td>${t('profit')}</td><td><b>${fmt(tot.profit)}</b></td></tr>
      <tr><td>${t('total_sold')}</td><td>${tot.sold}</td></tr><tr><td>${t('lost_customers')}</td><td>${tot.lost}</td></tr>${best ? `<tr><td>${t('best_day')}</td><td>${t('day')} ${best.d} · ${fmt(best.profit)}</td></tr>` : ''}</table><table>${kinds}</table>`)}
    ${card('🎬 ' + t('replay'), r ? `<div class="muted">${t('replay_d', {d: r.day, n: r.hl.length})}</div>${btn('▶️ ' + t('watch_replay'), 'Replay.start()', undefined, 'green')}` : `<div class="muted">${t('replay_none')}</div>`)}
  </div></div>`;
};
function renderReplayHud(){
  const el = $('replayHud'); if(!el) return;
  el.innerHTML = `<div id="rpClock"></div><div id="rpCards"></div><div id="rpTitle">🎬 ${t('replay_title', {d: S.replay.day})}</div><button class="exitw" onclick="Replay.stop()">⏭ ${t('skip')}</button>`;
}
function updateReplayHud(h){
  const r = S.replay; if(!r) return;
  set('rpClock', `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 6) * 10).padStart(2, '0')}`);
  const shown = r.hl.filter(x => x.h <= h).slice(-4);
  const html = shown.map(x => `<div class="rpc">${x.icon} <small>${String(Math.floor(x.h)).padStart(2, '0')}:${String(Math.floor((x.h % 1) * 60)).padStart(2, '0')}</small> ${x.key === 'hl_raw' ? x.vars.m : t(x.key, x.vars)}</div>`).join('')
    + (h > 22.5 ? `<div class="rpc end">💵 ${fmt(r.revenue)} · 📦 ${r.sold} · 😞 ${r.lost}</div>` : '');
  set('rpCards', html);
}

// ---------- 3. repair mini-game ----------
const Repair = {
  open(i){
    const r = S.repairQ[i]; if(!r) return;
    Arcade.st = null; Arcade.kind = 'repair'; paused = true;
    $('arcModal').style.display = 'flex'; $('arcTitle').textContent = '🔧 ' + t('repair_game');
    $('arcHelp').textContent = t('repair_help'); $('arcResult').style.display = 'none'; $('arcCanvas').style.display = 'block';
    const joints = [[180, 90], [260, 150], [330, 200], [420, 230], [500, 260]];
    this.g = {i, r, joints, leak: Math.floor(Math.random() * joints.length), tight: 0, time: 12, wrong: 0, over: false, drips: [], fx: null};
    let last = performance.now();
    const loop = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; if(this.g && !this.g.over){ this.update(dt); this.draw(); Arcade.raf = requestAnimationFrame(loop); } };
    cancelAnimationFrame(Arcade.raf); Arcade.raf = requestAnimationFrame(loop);
  },
  update(dt){
    const g = this.g; g.time -= dt;
    if(Math.random() < dt * 8 * (1 - g.tight / 3)){ const [x, y] = g.joints[g.leak]; g.drips.push({x: x + Math.random() * 8 - 4, y: y + 8, v: 40}); }
    g.drips.forEach(d => { d.v += 400 * dt; d.y += d.v * dt; }); g.drips = g.drips.filter(d => d.y < 380);
    if(g.fx){ g.fx.t -= dt; if(g.fx.t <= 0) g.fx = null; }
    if(g.time <= 0) this.end(false);
  },
  draw(){
    const g = this.g, c = $('arcCanvas'), x = c.getContext('2d');
    x.fillStyle = '#e3f2fd'; x.fillRect(0, 0, 640, 380);
    x.strokeStyle = '#cfe0ee'; x.lineWidth = 1; for(let i = 0; i < 640; i += 40) for(let j = 0; j < 380; j += 40) x.strokeRect(i, j, 40, 40);
    x.strokeStyle = '#78909c'; x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.moveTo(80, 60); g.joints.forEach(([a, b]) => x.lineTo(a, b)); x.lineTo(590, 300); x.stroke();
    x.fillStyle = '#cfd8dc'; x.fillRect(560, 280, 60, 40); x.fillStyle = '#90a4ae'; x.fillRect(50, 40, 50, 40);
    g.joints.forEach(([a, b], k) => { x.fillStyle = k === g.leak && g.tight >= 3 ? '#43a047' : '#ffb300'; x.beginPath(); x.arc(a, b, 16, 0, 7); x.fill(); x.strokeStyle = '#5d4037'; x.lineWidth = 3; x.stroke(); });
    x.fillStyle = '#1e88e5'; g.drips.forEach(d => { x.beginPath(); x.ellipse(d.x, d.y, 3, 5, 0, 0, 7); x.fill(); });
    if(g.fx){ x.font = '34px serif'; x.fillText(g.fx.s, g.fx.x - 16, g.fx.y - 20); }
    x.fillStyle = '#14324f'; x.font = 'bold 20px system-ui'; x.fillText(`⏱ ${Math.max(0, g.time).toFixed(1)}s   🔧 ${g.tight}/3   ❌ ${g.wrong}`, 16, 365);
  },
  click(e){
    const g = this.g; if(!g || g.over) return;
    const c = $('arcCanvas'), b = c.getBoundingClientRect(), mx = (e.clientX - b.left) * 640 / b.width, my = (e.clientY - b.top) * 380 / b.height;
    const k = g.joints.findIndex(([a, bb]) => Math.hypot(a - mx, bb - my) < 26); if(k < 0) return;
    if(k === g.leak){ g.tight++; g.fx = {s: '🔧', x: mx, y: my, t: .3}; Sound.play('clank'); if(g.tight >= 3) this.end(true); }
    else { g.wrong++; g.time -= 2; g.fx = {s: '❌', x: mx, y: my, t: .4}; Sound.play('bad'); }
  },
  end(ok){
    const g = this.g; g.over = true; this.draw();
    const idx = S.repairQ.indexOf(g.r); finishRepair(idx, ok, false);
    const msg = ok ? t('repair_ok', {p: fmt(g.r.pay)}) : t('repair_fail');
    log('🔧 ' + msg); Sound.play(ok ? 'cash' : 'bad');
    $('arcCanvas').style.display = 'none'; $('arcResult').style.display = 'block'; $('arcResultText').textContent = msg;
    this.g = null;
  },
};

// ---------- 18. tutorial ----------
function tutTick(){
  const el = $('tutBox'); if(!el) return;
  document.querySelectorAll('.tut-hl').forEach(e => e.classList.remove('tut-hl'));
  if(S.tut.done || S.over){ el.style.display = 'none'; return; }
  const st = TUT[S.tut.step]; if(!st){ el.style.display = 'none'; return; }
  if(st.sel){ const tg = document.querySelector(st.sel); if(tg) tg.classList.add('tut-hl'); }
  const html = `<div class="muted">🎓 ${t('tutorial')} ${S.tut.step + 1}/${TUT.length}</div><b>${t('tut_' + st.id)}</b><div class="muted">${t('tut_' + st.id + '_d')}</div>
    <div class="row">${st.id === 'welcome' || st.id === 'done' ? `<button class="btn green small2" onclick="tutNext()">${st.id === 'done' ? t('ok') : t('next')}</button>` : ''}${st.id !== 'done' ? `<button class="btn ghost small2" onclick="tutSkip()">${t('skip_tut')}</button>` : ''}</div>`;
  if(el.dataset.k !== S.tut.step + S.lang){ el.innerHTML = html; el.dataset.k = S.tut.step + S.lang; }
  el.style.display = 'block';
}
function restartTutorial(){ S.tut = {step: 0, done: false}; closeSettings(); }

// ---------- 19. voices ----------
const VOICE_KEYS = {th_thanks: 'vo_thanks', th_pricey: 'vo_pricey', th_ripoff: 'vo_ripoff', th_slow: 'vo_slow', th_haggle: 'vo_haggle', th_deal: 'vo_deal', th_oos: 'vo_oos', th_hose: 'vo_thanks', th_plumber: 'vo_thanks', th_rival: 'vo_pricey'};
let voiceT = 0;
const _think4 = think;
think = function(p, key, vars, time){
  _think4(p, key, vars, time);
  if(!S.settings.voices || !VOICE_KEYS[key] || !('speechSynthesis' in window) || paused) return;
  const now = performance.now(); if(now < voiceT) return; voiceT = now + 3500;
  try{
    const u = new SpeechSynthesisUtterance(t(VOICE_KEYS[key]));
    u.lang = ({ar:'ar-SA',fr:'fr-FR',tr:'tr-TR',de:'de-DE',ur:'ur-PK',id:'id-ID',ms:'ms-MY',bn:'bn-BD'})[S.lang] || 'en-US';
    const seed = (p.shirt || '').charCodeAt(2) || 5;
    u.pitch = 0.7 + (seed % 7) / 7 * 0.8; u.rate = 1.05; u.volume = 0.8;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }catch(e){}
};

// ---------- 20. settings & shortcuts ----------
function applySettings(){ document.body.classList.toggle('big', !!S.settings.big); document.body.classList.toggle('cb', !!S.settings.cb); }
function toggleSetting(k){ S.settings[k] = !S.settings[k]; applySettings(); openSettings(); }
function openSettings(){
  const row = (k, icon) => `<div class="row between wrow"><span>${icon} <b>${t('set_' + k)}</b> <small class="muted">${t('set_' + k + '_d')}</small></span>${btn(S.settings[k] ? '✅ ' + t('on') : t('off'), `toggleSetting('${k}')`, undefined, S.settings[k] ? 'green' : 'ghost')}</div>`;
  const keys = [['1–9, 0', t('key_tabs')], ['Space', t('key_pause')], ['Esc', t('key_close')], ['R', t('replay')], ['?', t('settings')]];
  set('setBody', `<h2>⚙️ ${t('settings')}</h2>${row('big', '🔠')}${row('cb', '🎨')}${row('voices', '🗣️')}
    <h3>⌨️ ${t('shortcuts')}</h3><table>${keys.map(([k, d]) => `<tr><td><kbd>${k}</kbd></td><td>${d}</td></tr>`).join('')}</table>
    <div class="row center">${btn('🎓 ' + t('restart_tut'), 'restartTutorial()', undefined, 'ghost')}<button class="btn green" onclick="closeSettings()">${t('close')}</button></div>`);
  $('setModal').style.display = 'flex'; paused = true;
}
function closeSettings(){ $('setModal').style.display = 'none'; paused = false; }
let speedBeforePause = 1;
addEventListener('keydown', e => {
  const a = document.activeElement;
  if(a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')) return;
  if(Drive.active || (typeof Walk !== 'undefined' && Walk.active) || Arcade.kind || e.ctrlKey || e.metaKey || e.altKey) return;
  if(e.code === 'Escape'){
    if(Replay.active) return Replay.stop();
    const open = [...document.querySelectorAll('.modal')].filter(m => m.style.display === 'flex' && !['newModal', 'overModal'].includes(m.id));
    if(open.length){ open.forEach(m => m.style.display = 'none'); paused = false; e.preventDefault(); }
    return;
  }
  if([...document.querySelectorAll('.modal')].some(m => m.style.display === 'flex')) return;
  if(e.code === 'Space'){ e.preventDefault(); if(S.speed){ speedBeforePause = S.speed; setSpeed(0); } else setSpeed(speedBeforePause || 1); return; }
  const m = e.code.match(/^Digit(\d)$/);
  if(m){ const i = m[1] === '0' ? 9 : +m[1] - 1; if(TABS[i]) setTab(TABS[i]); return; }
  if(e.key === '?'){ openSettings(); return; }
  if(e.code === 'KeyR' && S.replay){ Replay.start(); return; }
});

// ---------- setup ----------
const _setupX4 = setupExtrasUI;
setupExtrasUI = function(){
  _setupX4();
  const w = $('world');
  if(!$('haggleBox')) w.insertAdjacentHTML('beforeend', '<div id="haggleBox"></div><div id="replayHud"></div>');
  if(!$('tutBox')) document.body.insertAdjacentHTML('beforeend', '<div id="tutBox"></div>');
  $('arcCanvas').addEventListener('pointerdown', e => { if(Arcade.kind === 'repair') Repair.click(e); });
  applySettings();
};
