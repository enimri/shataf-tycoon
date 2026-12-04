'use strict';
// ============================================================
//  EXTRA UI 6 — Counter tab (accessories, bundle, gift wrap, trade-in,
//  pre-orders, souvenirs, kids' corner, insurance), Events tab (ship,
//  football, olympics, tenders, metro, mural, pigeons, crowdfunding,
//  employee of the month, grandpa's album), Olympics mini-games,
//  install-as-app, save codes, brag card
// ============================================================
TABS.splice(TABS.indexOf('store') + 1, 0, 'counter');
TABS.splice(TABS.indexOf('ventures') + 1, 0, 'events');
TAB_ICON.counter = '🛍️'; TAB_ICON.events = '🎪';
const SENDERS6 = {grandpa: '👴', port: '🛳️', hr: '🏅', oly: '🥇', gov: '🏛️', kids: '🎈'};
const MEM_ART = {first_sale: '🧓🏪💵', k1: '🧓💰🎉', factory2: '🏭🏭🧓', day30: '📅🧓☕', k25: '🚚🧓🌅', rep5: '⭐🧓⭐', k100: '🏆🧓👑', olympic: '🥇🧓🎺'};

// ---------- header chips ----------
const _renderHeader6 = renderHeader;
renderHeader = function(){
  _renderHeader6();
  const c = [];
  if(S.ship.docked) c.push(`<span class="chip ev">🛳️ ${t('chip_ship')}</span>`);
  if(S.cup.active) c.push(`<span class="chip ev">⚽ ${t('chip_cup')}</span>`);
  if(S.olym.active) c.push(`<span class="chip ev">🥇 ${t('chip_oly')}</span>`);
  if(S.metro.stage === 1) c.push(`<span class="chip">🚧 ${t('chip_metro')}</span>`);
  if(S.pigeons.on) c.push(`<span class="chip bad">🐦 ${t('chip_pigeons')}</span>`);
  if(S.mem.pending.length) c.push(`<span class="chip ev" style="cursor:pointer" onclick="openMemory('${S.mem.pending[0]}')">👴 ${t('chip_memory')}</span>`);
  set('chips7', c.join(''));
};

const qtyRow = (label, stock, price, minus, plus, buy, buyLabel, cost) => `<div class="row between wrow"><span>${label} <small class="muted">${t('in_stock_n', {n: stock})}</small></span>
  <span class="row"><button class="small" onclick="${minus}">−</button><b class="price">${fmt2(price)}</b><button class="small" onclick="${plus}">+</button>${btn(buyLabel, buy, cost, 'ghost small2')}</span></div>`;
const toggleBtn = (on, fn) => btn(on ? '✅ ' + t('on') : t('off'), fn, undefined, on ? 'green small2' : 'ghost small2');

// ---------- Counter tab ----------
EXTRA_TABS.counter = function(){
  const accRows = ACC_KEYS.map(k => qtyRow(`${ACCS[k].icon} <b>${t('acc_' + k)}</b>`, S.acc[k].stock, S.acc[k].price, `setAccPrice('${k}',-0.5)`, `setAccPrice('${k}',0.5)`, `buyAcc('${k}')`, `+20 ${fmt(ACCS[k].cost * 20)}`, ACCS[k].cost * 20)).join('');
  const up = S.upsell;
  const accC = card('🧽 ' + t('acc_title'), `<div class="muted">${t('acc_d')}</div>${accRows}
    <div class="row between" style="margin-top:6px"><span>📈 <b>${t('upsell')}</b> <small class="muted">${t('upsell_d', {p: Math.round(upsellChance('filter') / Math.max(.01, priceFactor(S.acc.filter.price, ACCS.filter.market)) * 100)})}</small></span>
    ${up < 3 ? btn(t('train', {l: up + 1}) + ' ' + fmt(UPSELL_COST[up + 1]), 'trainUpsell()', UPSELL_COST[up + 1], 'small2') : '<span class="tag gold">MAX</span>'}</div>${bar(up / 3, '#7e57c2')}
    <div class="muted">${t('acc_sold', {n: S.accSold})}</div>`);
  const b = S.bundle;
  const bunC = card('📦 ' + t('bundle_title'), `<div class="muted">${t('bundle_d')}</div>
    <div class="row">${availableKinds().map(k => `<button class="small ${b.kind === k ? 'sel' : ''}" onclick="setBundle('kind','${k}')">${t('p_' + k)}</button>`).join('')}</div>
    <div class="row">+ ${ACC_KEYS.map(k => `<button class="small ${b.items.includes(k) ? 'sel' : ''}" onclick="setBundle('item','${k}')">${ACCS[k].icon} ${t('acc_' + k)}</button>`).join('')}</div>
    <div class="row between"><span>${t('discount')} <button class="small" onclick="setBundle('disc',-5)">−</button> <b>${b.disc}%</b> <button class="small" onclick="setBundle('disc',5)">+</button></span>${toggleBtn(b.on, "setBundle('on')")}</div>
    <div class="muted">${t('bundle_sold', {n: b.sold})}</div>`);
  const w = S.wrap;
  const wrapC = card('🎁 ' + t('wrap_title'), `<div class="muted">${t('wrap_d')}</div>
    ${qtyRow('🎀 <b>' + t('wrap_price') + '</b>', w.rolls, w.price, 'setWrapPrice(-0.5)', 'setWrapPrice(0.5)', 'buyRolls()', '+20 $10', 10)}
    <div class="row between"><span class="muted">${t('wrap_done', {n: w.done})}${hasEvent('eid') ? ' · 🐑 ' + t('wrap_eid') : ''}</span>${toggleBtn(w.on, 'toggleWrap()')}</div>`);
  const tr = S.trade;
  const tradeC = card('♻️ ' + t('trade_title'), `<div class="muted">${t('tradein_d')}</div>
    <div class="row between"><span>${t('trade_disc')} <button class="small" onclick="setTradeDisc(-1)">−</button> <b>${fmt(tr.disc)}</b> <button class="small" onclick="setTradeDisc(1)">+</button></span>${toggleBtn(tr.on, 'toggleTrade()')}</div>
    <div class="row between"><span>🔩 ${t('scrap_n', {n: tr.scrap})}</span>${btn(t('sell_scrap6', {p: fmt(tr.scrap * 1.6)}), 'sellTradeScrap()', undefined, 'small2', tr.scrap ? '' : 'disabled')}</div>`);
  const pr = S.pre;
  const preC = card('📝 ' + t('pre_title'), `<div class="muted">${t('pre_d')}</div>
    <div class="row between"><span class="muted">${t('pre_stats', {a: pr.done, b: pr.failed})}</span>${toggleBtn(pr.on, 'togglePre()')}</div>
    ${pr.list.map(o => `<div class="row between wrow"><span>${t('p_' + o.kind)} ×${o.n}</span><span class="tag ${S.day >= o.due ? 'red' : ''}">${t('due_day', {d: o.due})}</span></div>`).join('') || `<div class="muted">${t('pre_none')}</div>`}`);
  const so = S.souv;
  const souvC = card('🗝️ ' + t('souv_title'), `<div class="muted">${t('souv_d')}</div>
    ${qtyRow('🗝️ <b>' + t('souv_item') + '</b>', so.stock, so.price, 'setSouvPrice(-0.5)', 'setSouvPrice(0.5)', 'buySouv()', `+30 ${fmt(SOUV.cost * 30)}`, SOUV.cost * 30)}
    <div class="muted">${S.ship.docked ? '🛳️ ' + t('ship_here') : t('ship_next', {d: S.ship.next})} · ${t('souv_sold', {n: so.sold})}</div>`);
  const kd = S.kids;
  const kidsC = card('🧸 ' + t('kids_title'), kd.built ? `<div class="muted">${t('kids_on')}</div>
    ${kd.party ? `<div class="row between wrow"><span>🎈 ${t('party_offer', {n: HEIR_NAMES[kd.party.name % HEIR_NAMES.length][L()], p: fmt(kd.party.pay)})}</span>${kd.party.ok ? `<span class="tag green">✅ ${t('party_tonight')}</span>` : `<span class="row">${btn(t('accept'), 'acceptParty()', undefined, 'green small2')}${btn('✕', 'declineParty()', undefined, 'ghost small2')}</span>`}</div>` : `<div class="muted">${t('party_none')}</div>`}
    <div class="muted">${t('parties_n', {n: kd.parties})}</div>` : `<div class="muted">${t('kids_d')}</div>${btn(t('build') + ' ' + fmt(2500), 'buildKids()', 2500, 'green')}`);
  const ins = S.ins;
  const insC = card('🛡️ ' + t('ins_title'), `<div class="muted">${t('ins_d')}</div>
    <div class="row">${Object.keys(INS_PLANS).map(p => btn(`${ins.plan === p ? '✅ ' : ''}${t('ins_' + p)} · ${fmt(INS_PLANS[p].fee)}/${t('day_short')}`, `setInsurance('${p}')`, undefined, ins.plan === p ? 'green small2' : 'ghost small2')).join('')}</div>
    <div class="muted">${t('ins_stats', {n: ins.claims, p: fmt(ins.paid)})}</div>`);
  return `<div class="cols2"><div>${accC}${bunC}${wrapC}${souvC}</div><div>${tradeC}${preC}${kidsC}${insC}</div></div>`;
};

// ---------- Events tab ----------
EXTRA_TABS.events = function(){
  const sh = S.ship;
  const shipC = card('🛳️ ' + t('ship_title'), `<div class="muted">${t('ship_d')}</div>
    <div class="row between"><b>${sh.docked ? '⚓ ' + t('ship_here') : sh.announced ? '🌊 ' + t('ship_soon') : t('ship_next', {d: sh.next})}</b><span class="row">${btn('👁️ ' + t('view'), "W3.camView('port')", undefined, 'ghost small2')}${btn('🗝️ ' + t('souv_title'), "setTab('counter')", undefined, 'ghost small2')}</span></div>
    <div class="muted">${t('ship_visits', {n: sh.visits})}</div>`);
  const c = S.cup;
  const cupC = card('⚽ ' + t('cup_title'), c.active ? `<div class="muted">${t('cup_on', {d: c.day})}</div>
    ${!c.team ? `<div class="muted">${t('cup_pick')}</div><div class="row">${TEAMS.map(tm => `<button class="small" style="border-bottom-color:${TEAM_COL[tm]}" onclick="pickTeam('${tm}')"><span class="sw" style="background:${TEAM_COL[tm]}"></span>${t('team_' + tm)}</button>`).join('')}</div>`
      : `<div class="row between"><b><span class="sw" style="background:${TEAM_COL[c.team]}"></span>${t('team_' + c.team)}</b>${c.sponsor ? `<span class="tag gold">🤝 ${t('sponsored')}</span>` : btn(t('sponsor_btn') + ' ' + fmt(600), 'sponsorTeam()', 600, 'gold small2')}</div>
      <div class="row">${c.results.map(r => `<span class="tag ${r.win ? 'green' : 'red'}">${r.win ? '✅' : '❌'} ${t('cup_' + r.stage)}</span>`).join('') || `<span class="muted">${t('cup_first')}</span>`}</div>
      <div class="row between"><span>⚽ ${t('fan_stock', {n: c.fanStock})} · ${fmt(c.fanPrice)}</span>${btn('+20 ' + fmt(100), 'buyFan()', 100, 'ghost small2')}</div>`}`
    : `<div class="muted">${t('cup_d')}</div><div class="muted">${t('cup_next', {d: c.next})} · 🏆 ${c.wins}</div>`);
  const o = S.olym, med = o.medals;
  const olyC = card('🥇 ' + t('oly_title'), `<div class="muted">${t('oly_d')}</div>
    ${o.active ? `<div class="row">${OLY_EVENTS.map(e => o.done[e] ? `<span class="tag ${o.scores[e] && o.scores[e].place < 3 ? 'gold' : ''}">${['🥇', '🥈', '🥉', '4️⃣'][o.scores[e] ? o.scores[e].place : 3]} ${t('oly_' + e)}</span>` : btn('▶️ ' + t('oly_' + e), `startOly('${e}')`, undefined, 'green small2')).join('')}</div><div class="muted">${t('oly_until', {d: o.until})}</div>`
      : `<div class="muted">${t('oly_next', {d: o.next})}</div>`}
    <div class="trophies"><div class="trophy gold"><span>🥇</span>${med.gold}</div><div class="trophy silver"><span>🥈</span>${med.silver}</div><div class="trophy"><span>🥉</span>${med.bronze}</div></div>`);
  const tn = S.tenders, of = tn.offer;
  const tenC = card('🏛️ ' + t('tender_title'), `<div class="muted">${t('tender_d')}</div>
    ${of ? `<div class="wrow"><b>${t('tc_' + of.client)}</b>: ${of.n} × ${t('p_' + of.kind)} · ${t('tender_ref', {p: fmt2(of.ref)})} · ${t('due_day', {d: of.until})}</div>
      <div class="row">${[0.8, 0.88, 0.95, 1.05].map(f => btn(t('bid') + ' ' + fmt2(of.ref * f), `placeBid(${(of.ref * f).toFixed(2)})`, undefined, f < 0.9 ? 'small2' : 'ghost small2')).join('')}</div>`
      : `<div class="muted">${t('tender_none')}</div>`}
    ${tn.won.map((w, i) => `<div class="row between wrow"><span>📜 ${t('tc_' + w.client)}: ${w.left}/${w.n} ${t('p_' + w.kind)} · ${fmt2(w.price)} · ${t('due_day', {d: w.due})}</span>${btn(t('deliver'), `deliverTender(${i})`, undefined, 'green small2')}</div>`).join('')}
    <div class="muted">${t('tender_stats', {a: S.stats6.tenders, b: tn.lost})}</div>`);
  const me = S.metro;
  const metroC = card('🚇 ' + t('metro_title'), me.stage === 0 ? `<div class="muted">${t('metro_rumour')}</div>`
    : me.stage === 1 ? `<div class="muted">${t('metro_building', {d: me.day + 8})}</div>${bar((S.day - me.day) / 8, '#ff9800')}${btn('👁️ ' + t('view'), "W3.camView('metro')", undefined, 'ghost small2')}`
    : `<div class="muted">${t('metro_open_d')}</div><div class="row between">${me.sponsor ? `<span class="tag gold">🚇 ${t('metro_named')}</span>` : btn(t('metro_sponsor') + ' ' + fmt(2500), 'sponsorMetro()', 2500, 'gold small2')}${btn('👁️ ' + t('view'), "W3.camView('metro')", undefined, 'ghost small2')}</div>`);
  const mu = S.mural;
  const muralC = card('🎨 ' + t('mural_title'), `<div class="muted">${t('mural_d')}</div>
    <div class="row">${Object.keys(MURALS).map(st => btn(`${mu.style === st ? '✅ ' : ''}${t('mu_' + st)} ${fmt(MURALS[st].cost)}`, `paintMural('${st}')`, MURALS[st].cost, mu.style === st ? 'green small2' : 'ghost small2')).join('')}</div>
    ${mu.tag ? `<div class="row between"><span class="tag red">🖍️ ${t('tag_on')}</span>${btn(t('clean') + ' ' + fmt(80), 'cleanTag()', 80, 'small2')}</div>` : ''}${mu.style ? btn('👁️ ' + t('view'), "W3.camView('mural')", undefined, 'ghost small2') : ''}`);
  const pg = S.pigeons;
  const pigC = card('🐦 ' + t('pig_title'), `<div class="muted">${pg.on ? t('pig_on') : t('pig_off')}</div>
    <div class="row">${pg.spikes ? `<span class="tag green">📍 ${t('spikes')}</span>` : btn(t('spikes') + ' ' + fmt(150), 'buySpikes()', 150, 'ghost small2')}
    ${btn((pg.falconer ? '✅ ' : '') + '🦅 ' + t('falconer') + ' $40/' + t('day_short'), 'toggleFalconer()', undefined, pg.falconer ? 'green small2' : 'ghost small2')}
    ${pg.on ? btn('🍞 ' + t('feed') + ' $5', 'feedPigeons()', 5, 'ghost small2') : ''}</div>`);
  const cf = S.crowd;
  const crowdC = card('💡 ' + t('crowd_title'), `<div class="muted">${t('crowd_d')}</div>
    ${cf.state === 'running' ? `<b>${t('cf_' + cf.idea)}</b><div class="muted">${t('crowd_prog', {r: fmt(cf.raised), g: fmt(cf.goal), n: cf.backers, d: cf.end})}</div>${bar(cf.raised / cf.goal, '#00897b')}`
      : cf.state === 'funded' ? `<b>✅ ${t('cf_' + cf.idea)}</b><div class="muted">${t('crowd_funded', {d: cf.due})}</div>${btn(t('crowd_ship') + ' ' + fmt(CROWD_IDEAS[cf.idea].make), 'shipCrowd()', CROWD_IDEAS[cf.idea].make, 'green')}`
      : `<div class="row">${Object.keys(CROWD_IDEAS).map(id => cf.done.includes(id) ? `<span class="tag green">✅ ${t('cf_' + id)}</span>` : btn(`${t('cf_' + id)} · ${t('goal')} ${fmt(CROWD_IDEAS[id].goal)}`, `startCrowd('${id}')`, 200, 'ghost small2')).join('')}</div><div class="muted">${t('crowd_cost')}</div>`}`);
  const e = S.eotm;
  const eotmC = card('🏅 ' + t('eotm_title'), `${e.cands ? `<div class="muted">${t('eotm_pick')}</div>${e.cands.map((c, i) => `<div class="row between wrow"><span>🧑‍🔧 <b>${WORKER_NAMES[c.n][L()]}</b> <small class="muted">${t('f' + (c.fi + 1))}</small></span>${btn(t('choose') + ' $100', `chooseEotm(${i})`, 100, 'gold small2')}</div>`).join('')}`
    : `<div class="muted">${t('eotm_d', {d: e.next})}</div>`}
    ${e.winner ? `<div class="muted">⭐ ${t('eotm_last', {n: WORKER_NAMES[e.winner.n][L()], d: e.winner.day})}</div>` : ''}`);
  const album = MEMORIES.map(m => S.mem.got.includes(m.id) ? `<button class="trophy gold" style="cursor:pointer;border:none" onclick="openMemory('${m.id}', true)"><span>${MEM_ART[m.id].slice(0, 2)}</span>${t('mem_' + m.id + '_t')}</button>`
    : S.mem.pending.includes(m.id) ? `<button class="trophy" style="cursor:pointer;border:2px solid #ffc83d" onclick="openMemory('${m.id}')"><span>✉️</span>${t('mem_new')}</button>` : `<div class="trophy"><span>🔒</span>?</div>`).join('');
  const memC = card('👴 ' + t('mem_title'), `<div class="muted">${t('mem_d')}</div><div class="trophies">${album}</div>`);
  return `<div class="cols2"><div>${shipC}${cupC}${olyC}${tenC}${eotmC}</div><div>${metroC}${muralC}${pigC}${crowdC}${memC}</div></div>`;
};

// ---------- grandpa's memories ----------
function onMemory(id){ toast('👴 ' + t('mem_toast')); }
function openMemory(id, replay){
  const m = MEMORIES.find(x => x.id === id); if(!m) return;
  paused = true; $('storyModal').style.display = 'flex';
  set('storyBody', `<h2>👴 ${t('mem_' + id + '_t')}</h2>
    <div class="memPhoto"><div>${MEM_ART[id]}</div><small>${t('mem_year', {y: 1987 + MEMORIES.indexOf(m) * 3})}</small></div>
    <p class="story">${t('mem_' + id)}</p>
    <div class="row center">${replay ? '' : `<span class="tag gold">🎁 ${fmt(m.gift)}</span>`}<button class="btn green" onclick="${replay ? '' : `claimMemory('${id}');`}$('storyModal').style.display='none';paused=false;renderAll()">${t(replay ? 'close' : 'thanks_grandpa')}</button></div>`);
}

// ---------- Olympics mini-games ----------
let oly = null; const lastOlyBoard = {};
function startOly(ev){
  if(!S.olym.active || S.olym.done[ev]) return;
  paused = true; $('storyModal').style.display = 'flex';
  oly = {ev, t0: performance.now(), mistakes: 0, step: 0, tries: 0, score: 0, hits: [], timer: null};
  if(ev === 'assembly'){ oly.order = ['hose', 'valve', 'body', 'nozzle', 'seal', 'test']; oly.shuffled = oly.order.slice().sort(() => Math.random() - .5); }
  if(ev === 'design'){ oly.colors = Object.keys(typeof COLOR_HEX !== 'undefined' ? COLOR_HEX : {white: 1, blue: 1, gold: 1}).sort(() => Math.random() - .5).slice(0, 3); if(S.trend && !oly.colors.includes(S.trend)) oly.colors[0] = S.trend; }
  drawOly();
  if(ev === 'spray'){ oly.pos = 0; oly.dir = 1; oly.timer = setInterval(() => { oly.pos += oly.dir * (2.2 + oly.tries * .5); if(oly.pos > 100 || oly.pos < 0){ oly.dir *= -1; oly.pos = clamp(oly.pos, 0, 100); } const m = document.querySelector('.olyMark'); if(m) m.style.left = oly.pos + '%'; }, 16); }
}
function drawOly(){
  const o = oly, ev = o.ev;
  let body = '';
  if(ev === 'assembly') body = `<div class="muted">${t('oly_assembly_help')}</div><div class="olySeq">${o.order.map((p, i) => `<span class="tag ${i < o.step ? 'green' : ''}">${i + 1}. ${t('part_' + p)}</span>`).join('')}</div>
    <div class="opts">${o.shuffled.map(p => `<button class="opt" ${o.order.indexOf(p) < o.step ? 'disabled style="opacity:.35"' : ''} onclick="olyPart('${p}')"><span class="big">${{hose: '〰️', valve: '🔘', body: '🚿', nozzle: '💧', seal: '⭕', test: '✅'}[p]}</span>${t('part_' + p)}</button>`).join('')}</div><div class="muted">❌ ${o.mistakes}</div>`;
  if(ev === 'spray') body = `<div class="muted">${t('oly_spray_help')}</div><div class="olyBar"><i class="olyZone"></i><b class="olyMark"></b></div>
    <div class="row center">${o.hits.map(h => `<span class="tag ${h >= 15 ? 'green' : h >= 8 ? 'gold' : 'red'}">${h}</span>`).join('')}</div><div class="row center"><button class="btn big3" onclick="olySpray()">💦 ${t('spray')} (${5 - o.tries})</button></div>`;
  if(ev === 'design') body = `<div class="muted">${t('oly_design_help')}</div><div class="opts">${o.colors.map(c => `<button class="opt" onclick="olyDesign('${c}')"><span class="big">🚿</span><span class="sw" style="background:${typeof COLOR_HEX !== 'undefined' && COLOR_HEX[c] || '#ccc'};width:30px;height:30px"></span>${t('col_' + c)}</button>`).join('')}</div>${S.trend ? `<div class="muted">🔥 ${t('tv_trend', {c: t('col_' + S.trend)})}</div>` : ''}`;
  set('storyBody', `<h2>🥇 ${t('oly_' + ev)}</h2>${body}`);
}
function olyPart(p){
  const o = oly; if(!o) return;
  if(o.order[o.step] === p){ o.step++; Sound.play('click'); } else { o.mistakes++; Sound.play('bad'); }
  if(o.step >= o.order.length){ const sec = (performance.now() - o.t0) / 1000; return olyFinish(Math.round(clamp(100 - sec * 4 - o.mistakes * 10, 5, 100))); }
  drawOly();
}
function olySpray(){
  const o = oly; if(!o || o.tries >= 5) return;
  const d = Math.abs(o.pos - 50); const pts = Math.max(0, Math.round(20 - d * .8));
  o.hits.push(pts); o.tries++; Sound.play(pts >= 15 ? 'cash' : 'click');
  if(o.tries >= 5){ clearInterval(o.timer); return olyFinish(o.hits.reduce((a, b) => a + b, 0)); }
  drawOly();
}
function olyDesign(c){
  const o = oly; if(!o) return;
  let s = designScore(); if(S.trend === c) s += 20; else s -= 5;
  olyFinish(Math.round(clamp(s, 10, 100)));
}
function olyFinish(score){
  const o = oly; if(o.timer) clearInterval(o.timer);
  const place = olyScore(o.ev, score); oly = null;
  const sc = S.olym.scores[o.ev] || (S.olym.history[0] && S.olym.lastScores && S.olym.lastScores[o.ev]);
  if(sc) lastOlyBoard[o.ev] = sc.board;
  const list = (lastOlyBoard[o.ev] || []);
  set('storyBody', `<h2>${['🥇', '🥈', '🥉', '😅'][place === undefined ? 3 : place] } ${t('oly_' + o.ev)}</h2><p class="story">${t('oly_result', {s: score, p: (place || 0) + 1})}</p>
    ${list.map((r, i) => `<div class="row between wrow"><span>${i + 1}. ${r.id === 'me' ? '🧑 ' + t('you') : BOSSES[r.id].icon + ' ' + bossName(r.id)}</span><b>${r.s}</b></div>`).join('')}
    <div class="row center"><button class="btn green" onclick="$('storyModal').style.display='none';paused=false;renderAll()">${t('ok')}</button></div>`);
}

// ---------- install as app (PWA) ----------
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
if('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
const isInstalled = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
async function installApp(){
  if(installEvt){ installEvt.prompt(); const r = await installEvt.userChoice; installEvt = null; if(r.outcome === 'accepted') toast('📲 ' + t('app_installed')); openSettings(); }
  else toast(t(/iphone|ipad/i.test(navigator.userAgent) ? 'install_ios' : 'install_menu'));
}

// ---------- save code ----------
const b64 = {
  enc: buf => { let s = ''; const a = new Uint8Array(buf); for(let i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.subarray(i, i + 8192)); return btoa(s); },
  dec: str => Uint8Array.from(atob(str), c => c.charCodeAt(0)),
};
async function makeSaveCode(){
  save();
  const json = JSON.stringify(S);
  if(typeof CompressionStream === 'undefined') return 'ST0:' + btoa(unescape(encodeURIComponent(json)));
  const buf = await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
  return 'ST1:' + b64.enc(buf);
}
async function readSaveCode(code){
  code = code.trim().replace(/\s+/g, '');
  let json;
  if(code.startsWith('ST1:')) json = await new Response(new Blob([b64.dec(code.slice(4))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  else if(code.startsWith('ST0:')) json = decodeURIComponent(escape(atob(code.slice(4))));
  else throw new Error('bad code');
  const s = JSON.parse(json); if(!s || s.v !== 3) throw new Error('bad save'); return s;
}
async function openSaveCode(){
  const code = await makeSaveCode();
  paused = true; $('storyModal').style.display = 'flex';
  set('storyBody', `<h2>🔑 ${t('savecode_title')}</h2><p class="muted">${t('savecode_d')}</p>
    <textarea id="scOut" class="tin scode" readonly>${code}</textarea>
    <div class="row center"><button class="btn" onclick="copySaveCode()">📋 ${t('copy')}</button><button class="btn ghost" onclick="downloadSave()">💾 ${t('download_file')}</button></div>
    <h3>${t('load_code')}</h3><textarea id="scIn" class="tin scode" placeholder="ST1:..."></textarea>
    <div class="row center"><label class="btn ghost" style="display:inline-block">📂 ${t('open_file')}<input type="file" accept=".txt,.shataf" style="display:none" onchange="loadSaveFile(this)"></label><button class="btn green" onclick="loadSaveCode()">⬆️ ${t('load')}</button>
    <button class="btn ghost" onclick="$('storyModal').style.display='none';paused=false">${t('close')}</button></div><div id="scMsg" class="muted"></div>`);
}
function copySaveCode(){ const a = $('scOut'); a.select(); (navigator.clipboard ? navigator.clipboard.writeText(a.value) : Promise.reject()).then(() => set('scMsg', '✅ ' + t('copied'))).catch(() => { document.execCommand('copy'); set('scMsg', '✅ ' + t('copied')); }); }
function downloadSave(){ const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([$('scOut').value], {type: 'text/plain'})); a.download = `shataf-day${S.day}.shataf`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
function loadSaveFile(inp){ const f = inp.files[0]; if(!f) return; f.text().then(tx => { $('scIn').value = tx; loadSaveCode(); }); }
async function loadSaveCode(){
  try{
    const s = await readSaveCode($('scIn').value);
    if(!confirm(t('load_confirm', {d: s.day}))) return;
    localStorage.setItem('shatafTycoon3', JSON.stringify(s)); removeEventListener('beforeunload', save); location.reload();
  }catch(e){ set('scMsg', '❌ ' + t('bad_code')); }
}

// ---------- brag card ----------
function bragCanvas(){
  const A = W3.api, cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350;
  const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, '#1b3157'); g.addColorStop(1, '#0a1426'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  try{ A.renderer.render(A.scene, A.camera); const img = A.renderer.domElement; const r = Math.max(1080 / img.width, 560 / img.height);
    x.save(); x.beginPath(); x.roundRect ? x.roundRect(40, 190, 1000, 560, 30) : x.rect(40, 190, 1000, 560); x.clip();
    x.drawImage(img, 540 - img.width * r / 2, 470 - img.height * r / 2, img.width * r, img.height * r); x.restore(); }catch(e){}
  x.strokeStyle = '#ffc83d'; x.lineWidth = 8; x.strokeRect(40, 190, 1000, 560);
  x.textAlign = 'center'; x.fillStyle = '#ffd95e'; x.font = 'bold 78px "Baloo Bhaijaan 2", system-ui'; x.fillText('🚿 ' + t('title_short'), 540, 120);
  x.fillStyle = '#cfe0ff'; x.font = '36px "Baloo Bhaijaan 2", system-ui'; x.fillText(t('brag_sub', {d: S.day}), 540, 170);
  const best = S.hist && S.hist.length ? Math.max(...S.hist.map(h => h.profit || 0)) : 0;
  const stats = [['💰', fmt(S.money), t('cash')], ['🏆', fmt(S.earned), t('brag_earned')], ['⭐', S.rep.toFixed(1) + ' / 5', t('brag_rating')], ['🚿', S.sold.toLocaleString('en-US'), t('brag_sold')],
    ['🏭', S.factories.filter(f => f.owned).length + ' / ' + S.factories.length, t('brag_factories')], ['📈', fmt(best), t('brag_best')]];
  stats.forEach((s, i) => { const cx = 200 + (i % 3) * 340, cy = 860 + Math.floor(i / 3) * 190;
    x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(cx - 155, cy - 70, 310, 165); x.font = '54px system-ui'; x.fillStyle = '#fff'; x.fillText(s[0], cx, cy - 5);
    x.font = 'bold 44px "Baloo Bhaijaan 2", system-ui'; x.fillStyle = '#ffd95e'; x.fillText(s[1], cx, cy + 50); x.font = '28px "Baloo Bhaijaan 2", system-ui'; x.fillStyle = '#93a6c6'; x.fillText(s[2], cx, cy + 85); });
  x.fillStyle = '#93a6c6'; x.font = '30px system-ui'; x.fillText('enimri.github.io/shataf-tycoon', 540, 1300);
  return cv;
}
function openBrag(){
  const cv = bragCanvas(), url = cv.toDataURL('image/png');
  paused = true; $('storyModal').style.display = 'flex';
  set('storyBody', `<h2>📣 ${t('brag_title')}</h2><img src="${url}" class="bragImg" alt="">
    <div class="row center">${navigator.canShare ? `<button class="btn green" onclick="shareBrag()">📤 ${t('share')}</button>` : ''}<a class="btn" download="shataf-tycoon-day${S.day}.png" href="${url}" style="text-decoration:none">💾 ${t('download_file')}</a>
    <button class="btn ghost" onclick="$('storyModal').style.display='none';paused=false">${t('close')}</button></div>`);
}
async function shareBrag(){
  const blob = await new Promise(r => bragCanvas().toBlob(r, 'image/png'));
  const file = new File([blob], 'shataf-tycoon.png', {type: 'image/png'});
  try{ if(navigator.canShare({files: [file]})) await navigator.share({files: [file], title: t('title_short'), text: t('brag_text', {p: fmt(S.earned)}) + ' https://enimri.github.io/shataf-tycoon/'});
  else await navigator.share({title: t('title_short'), text: t('brag_text', {p: fmt(S.earned)}), url: 'https://enimri.github.io/shataf-tycoon/'}); }catch(e){}
}

// ---------- settings: app / save code / brag ----------
const _openSettings6 = openSettings;
openSettings = function(){
  _openSettings6();
  const b = $('setBody'); if(!b || b.querySelector('.shareRow')) return;
  const h2 = b.querySelector('h2');
  h2.insertAdjacentHTML('afterend', `<div class="row center shareRow">
    ${isInstalled() ? `<span class="tag green">📲 ${t('app_installed')}</span>` : `<button class="btn green" onclick="installApp()">📲 ${t('install_app')}</button>`}
    <button class="btn" onclick="openSaveCode()">🔑 ${t('savecode_title')}</button><button class="btn gold" onclick="openBrag()">📣 ${t('brag_title')}</button></div>`);
};

// ---------- setup ----------
const _setupX6 = setupExtrasUI;
setupExtrasUI = function(){
  _setupX6();
  W3.VIEWS.metro = {pos: [56, 9, 14], target: [47, 1.5, 2]};
  W3.VIEWS.mural = {pos: [-42, 6, 6], target: [-29, 3, -6]};
};
