'use strict';
// ============================================================
//  EXTRA UI 3 — Empire tab (dynasty, milestones, expansion, franchises,
//  celebrities, music, themes, drive), story events, bank/deals/supply/
//  export/staff additions, 30 achievements, daily gift, save slots
// ============================================================
TABS.splice(TABS.indexOf('city'), 0, 'empire');
TAB_ICON.empire = '👑';

// stats the sim layer can't see (functions defined in earlier files)
const _spy3 = spy;
spy = function(){ const d = S.spyDay; _spy3(); if(S.spyDay !== d) S.stats3.spy++; };
const _gift3 = giveGift;
giveGift = function(){ const w = S.wev; _gift3(); if(w && S.wev !== w) S.stats3.gifts++; };
const _fair3 = enterFair;
enterFair = function(k){ const had = S.fair && S.fair.day === S.day; _fair3(k); if(!had && S.fair && S.fair.day === S.day) S.stats3.fairs++; };

const heirName = () => S.dyn.name === null ? t('you_founder') : HEIR_NAMES[S.dyn.name][L()];
const nextTier = () => TIERS[S.tier - 1];

// ---------- header ----------
const _renderHeader3 = renderHeader;
renderHeader = function(){
  _renderHeader3();
  const extra = `${S.tier > 1 ? `<span class="chip">🌍 ${t('tier_' + S.tier)}</span>` : ''}${S.dyn.gen > 1 ? `<span class="chip">👑 ${t('gen_n', {n: S.dyn.gen})}</span>` : ''}${prayerNow() ? `<span class="chip ev">🕌 ${t('prayer_time')}</span>` : ''}${S.canalUntil >= S.day ? `<span class="chip bad">🚢 ${t('canal_blocked')}</span>` : ''}`;
  set('chips4', extra);
  maybeShowStoryEvent();
};
const _renderStatic3 = renderStaticHeader;
renderStaticHeader = function(){
  _renderStatic3();
  const tg = $('toggles');
  if(tg && !tg.querySelector('.saveBtn')) tg.insertAdjacentHTML('afterbegin', `<button class="saveBtn" onclick="openSaves()" title="${t('saves')}">💾</button><button class="giftBtn" onclick="openDaily(true)" title="${t('daily_gift')}">🎁</button>`);
};

// ---------- 3. story events ----------
function maybeShowStoryEvent(){
  if(!S.sev || paused || $('storyModal').style.display === 'flex' || Drive.active || (typeof Walk !== 'undefined' && Walk.active)) return;
  const id = S.sev;
  set('storyBody', `<div class="muted">📰 ${t('story_event')}</div><h2>${t('sev_' + id + '_title')}</h2><p class="story">${t('sev_' + id + '_text')}</p>
    <div class="opts"><button class="opt" onclick="pickStory('a')">🅰️ ${t('sev_' + id + '_a')}</button><button class="opt" onclick="pickStory('b')">🅱️ ${t('sev_' + id + '_b')}</button></div>`);
  $('storyModal').style.display = 'flex'; paused = true; Sound.play('toast');
}
function pickStory(o){
  const res = chooseStory(o); if(!res) return closeStory();
  const good = !['sv_tv_bad', 'sv_pipe_mess', 'sv_no_money', 'sv_no_stock', 'sv_journal_brag_bad'].includes(res);
  set('storyBody', `<h2>${good ? '✅' : '😬'} ${t('sev_' + S.sevDone[S.sevDone.length - 1] + '_title')}</h2><p class="story">${t(res)}</p>
    <button class="btn green" onclick="closeStory()">${t('ok')}</button>`);
  Sound.play(good ? 'ok' : 'bad');
}

// ---------- Empire tab ----------
EXTRA_TABS.empire = function(){
  const d = S.dyn, nt = nextTier();
  const hist = d.history.length ? `<table>${d.history.map(h => `<tr><td>👑 ${t('gen_n', {n: h.gen})} · ${h.name === null ? t('you_founder') : HEIR_NAMES[h.name][L()]}</td><td>${t('days_n', {n: h.days})} · ${fmt(h.money)} · ⭐${h.rep}</td></tr>`).join('')}</table>` : '';
  const dyn = card(`👑 ${t('dynasty')} · ${t('gen_n', {n: d.gen})}`, `<div><b>${heirName()}</b>${d.heir ? ` · <span class="tag">${t('heir_' + d.heir)}</span> <span class="muted">${t('heir_' + d.heir + '_d')}</span>` : ''}</div>
    <div class="muted">${t('dynasty_d')}</div>${hist}
    ${canRetire() ? btn('👴 ' + t('retire'), 'retire()', undefined, 'gold') : `<span class="tag">⏳ ${t('retire_in', {d: 20 - (S.day - d.start)})}</span>`}`);
  const tier = card(`🌍 ${t('milestones')} · ${t('tier_' + S.tier)}`, nt ? `<div class="muted">${t('tier_next', {t: t('tier_' + (S.tier + 1)), p: fmt(nt)})}</div>${bar(S.earned / nt, '#7e57c2')}<div class="muted">${fmt(S.earned)} / ${fmt(nt)} · ${t('tier_perk')}</div>` : `<b>🏆 ${t('tier_max')}</b>`);
  const exp = Object.keys(EXP).map(id => `<div class="row between wrow"><span>${{floor2: '🏢', showroom: '🛁', cafe: '☕'}[id]} <b>${t('exp_' + id)}</b> <small class="muted">${t('exp_' + id + '_d')}</small></span>
    ${S.exp[id] ? `<span class="tag green">✅</span>` : btn(fmt(EXP[id]), `buyExpansion('${id}')`, EXP[id], 'gold')}</div>`).join('');
  const fr = S.fr.map((f, i) => `<div class="row between wrow"><span>🏪 <b>${t('city_' + f.c)}</b> <small class="muted">${t('quality')} ${Math.round(f.q * 100)}% · ${fmt(f.roy)}/${t('d_short')}</small></span>${btn(t('revoke'), `revokeFranchise(${i})`, undefined, 'ghost small2')}</div>`).join('');
  const frC = card(`🏪 ${t('franchises')} (${S.fr.length}/6)`, `<div class="muted">${t('franchise_d')}</div>${fr}
    ${canFranchise() ? btn(t('sell_franchise', {p: fmt(3000)}), 'sellFranchise()', undefined, 'green', S.fr.length >= 6 ? 'disabled' : '') : `<span class="tag">🔒 ${t('franchise_lock')}</span>`}`);
  const c = S.celeb, cOn = c && c.until >= S.day;
  const cel = card(`🌟 ${t('celebrities')}`, `<div class="muted">${t('celeb_d')}</div>${cOn ? `<div class="tag ${c.good ? 'green' : 'red'}">${c.good ? '🌟' : '📰'} ${t('celeb_' + c.id)} · ${t('until_day', {d: c.until})}</div>` : ''}
    <div class="row">${Object.entries(CELEBS).map(([id, p]) => btn(`${{singer: '🎤', footballer: '⚽', chef: '👨‍🍳'}[id]} ${t('celeb_' + id)} ${fmt(p)}`, `hireCeleb('${id}')`, p, 'ghost', cOn ? 'disabled data-off' : '')).join('')}</div>`);
  const mus = card(`🎶 ${t('music_styles')}`, `<div class="muted">${t('music_d')}</div><div class="row">${Object.entries(MUSIC).map(([id, p]) => {
    const own = S.musicOwned.includes(id);
    return btn(`${t('mus_' + id)}${own ? '' : ' ' + fmt(p)}<br><small>${t('mus_' + id + '_d')}</small>`, `setMusic('${id}')`, own ? undefined : p, S.musicStyle === id ? 'green' : 'ghost');
  }).join('')}</div>`);
  const sea = season(), th = card(`🎨 ${t('themes')}`, `<div class="muted">${t('themes_d', {s: t('season_' + sea)})}</div><div class="row">${Object.entries(THEMES).map(([id, p]) => {
    const own = S.themes.includes(id), match = id === 'national' ? isNationalDay() : id === sea;
    return btn(`${t('theme_' + id)}${match ? ' ✨' : ''}${own ? '' : ' ' + fmt(p)}`, `setTheme('${id}')`, own ? undefined : p, S.theme === id ? 'green' : 'ghost');
  }).join('')}</div>${S.theme ? `<div class="muted">${(S.theme === 'national' ? isNationalDay() : S.theme === sea) ? '✨ ' + t('theme_match') : t('theme_nomatch')}</div>` : ''}`);
  const drive = card(`🚚 ${t('drive_mode')}`, `<div class="muted">${t('drive_d')}</div>${S.driveDay === S.day ? `<span class="tag">✅ ${t('drive_done')}</span>` : btn('🚚 ' + t('drive_start'), 'Drive.start()', undefined, 'green')}`);
  return `<div class="cols2"><div>${dyn}${tier}${card('🏗️ ' + t('expansion'), exp + btn('👁️ ' + t('view'), "W3.camView('store')", undefined, 'ghost small2'))}${drive}</div><div>${frC}${cel}${mus}${th}</div></div>`;
};

// ---------- Goals: drive button ----------
const _xGoals3 = EXTRA_TABS.goals;
EXTRA_TABS.goals = function(){
  return _xGoals3() + `<div class="row" style="margin-top:8px">${S.driveDay === S.day ? '' : btn('🚚 ' + t('drive_start'), 'Drive.start()', undefined, 'green')}${btn('👑 ' + t('tab_empire'), "setTab('empire')", undefined, 'ghost')}</div>`;
};

// ---------- Store: calm customers ----------
const _tabStore3 = tabStore;
tabStore = function(){
  const n = queue.filter(angryIn).length;
  return `<div class="card ${n ? 'job' : ''}"><div class="row between"><b>😠 ${t('angry_n', {n})}</b>${btn('🙏 ' + t('calm_down'), 'calmCustomers()', undefined, n ? 'gold' : 'ghost', n && S.calmT <= absTime() ? '' : 'disabled')}</div><div class="muted">${t('calm_d')}</div></div>` + _tabStore3();
};

// ---------- Staff: training ----------
const _xStaff3 = EXTRA_TABS.staff;
EXTRA_TABS.staff = function(){
  const rows = S.factories.map((f, fi) => f.owned ? f.workers.map((w, wi) => `<div class="row between wrow"><span>${WORKER_NAMES[w.n][L()]} <small class="muted">${t('lvl')} ${w.lvl}</small></span>
    ${w.training ? `<span class="tag">🎓 ${t('in_training', {d: w.training})}</span>` : w.lvl >= 5 ? `<span class="tag">${t('maxed')}</span>` : btn('🎓 ' + fmt(150), `trainWorker(${fi},${wi})`, 150, 'ghost small2')}</div>`).join('') : '').join('');
  return _xStaff3() + card('🎓 ' + t('training'), `<div class="muted">${t('training_d')}</div>${rows}`);
};
const _wb3 = workerBadge;
workerBadge = function(w, fi, wi){ return _wb3(w, fi, wi) + (w.training ? ' 🎓' : ''); };

// ---------- Supply: warehouse & ageing ----------
const _xSupply3 = EXTRA_TABS.supply;
EXTRA_TABS.supply = function(){
  const ages = KINDS.filter(k => S.store[k] > 0 || S.age[k] > 0).map(k => { const a = S.age[k], dusty = a >= 4;
    return `<div class="row between wrow"><span>${dusty ? '🕸️' : '✨'} <b>${t('p_' + k)}</b> <small class="muted">${t('stock_age', {d: a.toFixed(1)})}${dusty ? ' · ' + t('dusty') : ''}</small></span>${dusty ? btn('📦 ' + t('repackage') + ' ' + fmt(40), `repackage('${k}')`, 40, 'ghost small2') : ''}</div>`; }).join('') || `<div class="muted">${t('no_stock')}</div>`;
  const wh = card(`🏬 ${t('warehouse')} (${S.wh}/5)`, `<div class="muted">${t('warehouse_d', {n: FACTORY_CAP + S.wh * WH_CAP})}</div>
    ${S.wh >= 5 ? `<span class="tag">${t('maxed')}</span>` : btn(t('build_wh', {n: WH_CAP, p: fmt(whCost())}), 'buyWarehouse()', whCost())}`);
  return `<div class="cols2"><div>${wh}</div><div>${card('🕸️ ' + t('stock_ageing'), `<div class="muted">${t('ageing_d')}</div>${ages}`)}</div></div>` + _xSupply3();
};

// ---------- Export: insurance & crises ----------
const _xExport3 = EXTRA_TABS.export;
EXTRA_TABS.export = function(){
  const cr = S.exports.ships.filter(s => s.crisis || s.insured).map(s => `<div class="row between"><span>🚢 ${t('dest_' + s.dest)} ${s.insured ? '🛡️' : ''}</span><span class="tag ${s.crisis ? 'red' : ''}">${s.crisis ? t('crisis_' + s.crisis) : t('insured')}</span></div>`).join('');
  return card(`🛡️ ${t('insurance')}`, `<div class="muted">${t('insurance_d')}</div>${btn(S.insure ? '✅ ' + t('on') : t('off'), 'toggleInsure()', undefined, S.insure ? 'green' : 'ghost')}
    ${S.canalUntil >= S.day ? `<div class="tag red">🚧 ${t('canal_blocked_d', {d: S.canalUntil})}</div>` : ''}${cr}`) + _xExport3();
};

// ---------- Bank: credit, long loans, gold, property ----------
const _tabBank3 = tabBank;
tabBank = function(){
  const b = S.bank, cc = b.credit >= 750 ? '#1e9e5e' : b.credit >= 550 ? '#e0a526' : '#c62828';
  const credit = card(`📊 ${t('credit_score')}: <span style="color:${cc}">${b.credit}</span>`, `${bar((b.credit - 300) / 550, cc)}<div class="muted">${t('credit_d')}</div>`);
  const lt = card(`🏛️ ${t('long_loan')}`, `<div class="muted">${t('long_loan_d', {r: (longRate() * 100).toFixed(2)})}</div><table><tr><td>${t('owed')}</td><td><b>${fmt(b.lt)}</b> / ${fmt(20000)}</td></tr></table>
    ${btn('+' + fmt(5000), 'takeLong()', undefined, '', b.lt + 5000 > 20000 || b.credit < 500 ? 'disabled' : '')}${b.credit < 500 ? `<span class="muted">${t('credit_low')}</span>` : ''}`);
  const gold = card(`🪙 ${t('gold_inv')}`, `<div class="muted">${t('gold_d')}</div><table><tr><td>${t('gold_price')}</td><td><b>${fmt2(b.goldP)}</b>/g</td></tr><tr><td>${t('you_own')}</td><td><b>${b.gold} g</b> = ${fmt(b.gold * b.goldP)}</td></tr></table>
    <div class="row">${[10, 50].map(n => btn(t('buy') + ' ' + n + 'g', `buyGold(${n})`, Math.round(b.goldP * n), 'ghost small2')).join('')}${[10, 50].map(n => btn(t('sell') + ' ' + n + 'g', `sellGold(${n})`, undefined, 'ghost small2', b.gold ? '' : 'disabled')).join('')}</div>`);
  const props = b.props.map((v, i) => `<div class="row between wrow"><span>🏠 ${t('property')} #${i + 1} · <b>${fmt(v)}</b></span>${btn(t('sell') + ' ' + fmt(v * .95), `sellProperty(${i})`, undefined, 'ghost small2')}</div>`).join('');
  const prop = card(`🏠 ${t('properties')}`, `<div class="muted">${t('property_d')}</div>${props}${btn(t('buy') + ' ' + fmt(10000), 'buyProperty()', 10000, 'gold')}`);
  return _tabBank3() + `<div class="cols2"><div>${credit}${lt}</div><div>${gold}${prop}</div></div>`;
};

// ---------- Deals: negotiation ----------
const _tabDeals3 = tabDeals;
tabDeals = function(){
  const n = S.nego;
  let body = `<div class="muted">${t('nego_none')}</div>`;
  if(n){
    const have = S.factories[factoryOf(n.kind)].storage[n.kind] || 0;
    const said = n.done === 'deal' ? `✅ ${t('nego_deal')}` : n.done === 'walked' ? `😤 ${t('nego_walked', {c: clientName(n.c)})}` : n.done === 'you' ? `👋 ${t('nego_you')}` : n.round ? `💬 ${t('nego_say' + Math.min(n.round, 3))}` : `💬 ${t('nego_open', {n: n.qty, p: t('p_' + n.kind)})}`;
    body = `<div class="row between"><b>🧔 ${clientName(n.c)}</b><span class="tag">${t('round')} ${n.round + 1}</span></div>
      <div class="review ${n.done === 'walked' ? 'bad' : 'good'}">${said}</div>
      <table><tr><td>${t('p_' + n.kind)} × ${n.qty}</td><td><b>${fmt2(n.price)}</b> ${t('each')} = <b>${fmt(n.qty * n.price)}</b></td></tr><tr><td>${t('market_price')}</td><td>${fmt2(S.market[n.kind])}</td></tr>
      <tr><td>${t('in_warehouse', {n: have})}</td><td>${have >= n.qty ? '✅' : '❌'}</td></tr></table>
      ${n.done ? `<div class="muted">${t('nego_tomorrow')}</div>` : `<div class="row">${btn('💪 ' + t('nego_push'), 'negoPush()', undefined, 'gold')}${btn('🤝 ' + t('accept'), 'negoAccept()', undefined, 'green', have >= n.qty ? '' : 'disabled')}${btn('👋 ' + t('nego_walk'), 'negoWalk()', undefined, 'ghost')}</div>`}`;
  }
  return card(`🗣️ ${t('negotiation')}`, `<div class="muted">${t('nego_d')}</div>${body}`) + _tabDeals3();
};

// ---------- 16. 30 more achievements ----------
ACH.push(
  {id: 'tier2', icon: '🌍', test: () => S.tier >= 2},
  {id: 'tier3', icon: '🌐', test: () => S.tier >= 3},
  {id: 'tier4', icon: '👑', test: () => S.tier >= 4},
  {id: 'heir', icon: '👴', test: () => S.dyn.gen >= 2},
  {id: 'gen3', icon: '🏰', test: () => S.dyn.gen >= 3},
  {id: 'story3', icon: '📰', test: () => S.sevDone.length >= 3},
  {id: 'storyall', icon: '📚', test: () => S.sevDone.length >= Object.keys(STORY).length},
  {id: 'cat', icon: '🐈', test: () => S.cat},
  {id: 'solar', icon: '☀️', test: () => S.solar},
  {id: 'wh', icon: '🏬', test: () => S.wh >= 1},
  {id: 'wh5', icon: '🏗️', test: () => S.wh >= 5},
  {id: 'insure', icon: '🛡️', test: () => S.insure && S.exports.ships.some(s => s.insured)},
  {id: 'fr1', icon: '🏪', test: () => S.fr.length >= 1},
  {id: 'fr6', icon: '🗺️', test: () => S.fr.length >= 6},
  {id: 'credit', icon: '📊', test: () => S.bank.credit >= 800},
  {id: 'goldbug', icon: '🪙', test: () => S.bank.gold >= 100},
  {id: 'landlord', icon: '🏠', test: () => S.bank.props.length >= 3},
  {id: 'lt', icon: '🏛️', test: () => S.stats3.ltPaid >= 5000},
  {id: 'driver', icon: '🚚', test: () => S.stats3.drives >= 1},
  {id: 'driver10', icon: '🏁', test: () => S.stats3.drives >= 10},
  {id: 'floor2', icon: '🏢', test: () => S.exp.floor2},
  {id: 'allexp', icon: '🏛️', test: () => S.exp.floor2 && S.exp.showroom && S.exp.cafe},
  {id: 'calm', icon: '🙏', test: () => S.stats3.calms >= 10},
  {id: 'celeb', icon: '🌟', test: () => S.stats3.celebGood >= 1},
  {id: 'dj', icon: '🎶', test: () => S.musicOwned.length >= 4},
  {id: 'decorator', icon: '🎨', test: () => S.themes.length >= 3},
  {id: 'spy5', icon: '🕶️', test: () => S.stats3.spy >= 5},
  {id: 'generous', icon: '🎁', test: () => S.stats3.gifts >= 3},
  {id: 'fair3', icon: '🎪', test: () => S.stats3.fairs >= 3},
  {id: 'streak7', icon: '📅', test: () => loginInfo().streak >= 7},
);

// ---------- 19. daily login gift ----------
const GIFTS = [100, 200, 300, 500, 750, 1000, 2500];
const dayKey = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
function loginInfo(){ try{ return JSON.parse(localStorage.getItem('shatafLogin')) || {last: null, streak: 0, claimed: null}; }catch(e){ return {last: null, streak: 0, claimed: null}; } }
function checkLogin(){
  const li = loginInfo(), today = dayKey(new Date()), y = new Date(); y.setDate(y.getDate() - 1);
  if(li.last === today) return li;
  li.streak = li.last === dayKey(y) ? li.streak % 7 + 1 : 1; li.last = today;
  try{ localStorage.setItem('shatafLogin', JSON.stringify(li)); }catch(e){}
  return li;
}
function openDaily(manual){
  const li = checkLogin(), today = li.last, claimed = li.claimed === today;
  if(!manual && claimed) return;
  const cal = GIFTS.map((g, i) => `<div class="gday ${i + 1 < li.streak || (i + 1 === li.streak && claimed) ? 'got' : i + 1 === li.streak ? 'cur' : ''}"><small>${t('day')} ${i + 1}</small><span>${i === 6 ? '💎' : '🎁'}</span><b>${fmt(g)}</b>${i === 6 ? '<small>+⭐</small>' : ''}</div>`).join('');
  set('dailyBody', `<h2>🎁 ${t('daily_gift')}</h2><div class="muted">${t('daily_d', {n: li.streak})}</div><div class="gcal">${cal}</div>
    <div class="row center">${claimed ? `<span class="tag green">✅ ${t('daily_claimed')}</span>` : `<button class="btn gold" onclick="claimDaily()">${t('daily_claim', {p: fmt(GIFTS[li.streak - 1])})}</button>`}<button class="btn ghost" onclick="closeDaily()">${t('close')}</button></div>`);
  $('dailyModal').style.display = 'flex'; paused = true;
}
function claimDaily(){
  const li = checkLogin(); if(li.claimed === li.last) return;
  li.claimed = li.last; try{ localStorage.setItem('shatafLogin', JSON.stringify(li)); }catch(e){}
  S.money += GIFTS[li.streak - 1]; if(li.streak === 7){ S.rep = clamp(S.rep + 0.2, 1, 5); celebrate(4); }
  Sound.play('cash'); log('🎁 ' + t('daily_got', {p: fmt(GIFTS[li.streak - 1])})); openDaily(true); renderAll();
}
function closeDaily(){ $('dailyModal').style.display = 'none'; paused = false; }

// ---------- 20. save slots, export & import ----------
function slotInfo(i){ try{ const s = JSON.parse(localStorage.getItem('shatafSlot' + i)); return s && s.v === 3 ? s : null; }catch(e){ return null; } }
function openSaves(){
  const slots = [1, 2, 3].map(i => { const s = slotInfo(i);
    return `<div class="card"><div class="row between"><b>💾 ${t('slot')} ${i}</b>${s ? `<span class="muted">${t('day')} ${s.day} · ${fmt(s.money)} · ${t('mode_' + (s.mode || 'classic'))}</span>` : `<span class="muted">${t('empty_slot')}</span>`}</div>
      <div class="row">${btn('⬇️ ' + t('save_here'), `saveSlot(${i})`, undefined, 'green')}${s ? btn('▶️ ' + t('load'), `loadSlot(${i})`, undefined, 'gold') + btn('🗑️', `delSlot(${i})`, undefined, 'ghost small2') : ''}</div></div>`; }).join('');
  set('savesBody', `<h2>💾 ${t('saves')}</h2><div class="muted">${t('saves_d')}</div>${slots}
    <div class="card"><b>📁 ${t('save_file')}</b><div class="muted">${t('save_file_d')}</div><div class="row">${btn('📤 ' + t('export_save'), 'exportSave()', undefined, 'ghost')}<label class="btn ghost">📥 ${t('import_save')}<input type="file" accept=".json,application/json" style="display:none" onchange="importSave(this.files[0])"></label></div>
    <div id="saveMsg" class="muted"></div></div><div class="row center"><button class="btn ghost" onclick="closeSaves()">${t('close')}</button></div>`);
  $('savesModal').style.display = 'flex'; paused = true;
}
function closeSaves(){ $('savesModal').style.display = 'none'; paused = false; }
function saveSlot(i){ save(); try{ localStorage.setItem('shatafSlot' + i, localStorage.getItem('shatafTycoon3')); }catch(e){} Sound.play('ok'); openSaves(); }
function delSlot(i){ if(!confirm(t('confirm_delete'))) return; localStorage.removeItem('shatafSlot' + i); openSaves(); }
function useSave(json){
  let s; try{ s = JSON.parse(json); }catch(e){ s = null; }
  if(!s || s.v !== 3 || !Array.isArray(s.factories)){ const m = $('saveMsg'); if(m) m.textContent = '❌ ' + t('bad_save'); return false; }
  removeEventListener('beforeunload', save);
  localStorage.setItem('shatafTycoon3', JSON.stringify(s)); location.reload(); return true;
}
function loadSlot(i){ const s = localStorage.getItem('shatafSlot' + i); if(s && confirm(t('confirm_load'))) useSave(s); }
function exportSave(){
  save();
  const blob = new Blob([localStorage.getItem('shatafTycoon3')], {type: 'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `shataf-tycoon-day${S.day}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function importSave(file){ if(!file) return; const r = new FileReader(); r.onload = () => { if(confirm(t('confirm_load'))) useSave(r.result); }; r.readAsText(file); }

// ---------- setup ----------
const _setupX3 = setupExtrasUI;
setupExtrasUI = function(){
  _setupX3();
  if(!$('driveHud')) $('world').insertAdjacentHTML('beforeend', '<div id="driveHud"></div>');
  setTimeout(() => { if(HAD_SAVE && $('storyModal').style.display !== 'flex' && $('newModal').style.display !== 'flex') openDaily(false); }, 1500);
};
