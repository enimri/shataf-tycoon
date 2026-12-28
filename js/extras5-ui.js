'use strict';
// ============================================================
//  EXTRA UI 5 — Ventures tab, renovation designer, phone (messages,
//  news, calls, bank, gallery, life, style), recall card, city sounds
// ============================================================
TABS.splice(TABS.indexOf('city'), 0, 'ventures');
TAB_ICON.ventures = '🏢';
const GALLERY = [];
let phoneApp = 'msgs';

// ---------- header ----------
const _renderStatic5 = renderStaticHeader;
renderStaticHeader = function(){
  _renderStatic5();
  const tg = $('toggles');
  if(tg && !tg.querySelector('.phoneBtn')) tg.insertAdjacentHTML('afterbegin', `<button class="phoneBtn" onclick="togglePhone()" title="${t('phone')}">📱<span class="pbadge"></span></button>`);
};
const _renderHeader5 = renderHeader;
renderHeader = function(){
  _renderHeader5();
  const b = document.querySelector('.phoneBtn .pbadge');
  if(b){ const n = S.unread + (S.call && !S.call.done ? 1 : 0); b.textContent = n ? n : ''; b.style.display = n ? 'inline-block' : 'none'; }
  const pb = document.querySelector('.phoneBtn'); if(pb) pb.classList.toggle('ring', !!(S.call && !S.call.done));
  set('chips6', `${S.ipo.listed ? `<span class="chip">📈 ${fmt2(sharePx())}</span>` : ''}${S.drought ? `<span class="chip bad">🏜️ ${t('drought')}</span>` : ''}${S.fake ? `<span class="chip bad">🕶️ ${t('fakes')}</span>` : ''}${S.trend ? `<span class="chip">🔥 ${t('col_' + S.trend)}</span>` : ''}`);
  if($('phone') && $('phone').classList.contains('open') && phoneApp === 'call') renderPhone();
};

// ---------- Ventures tab ----------
EXTRA_TABS.ventures = function(){
  const ip = S.ipo;
  const ipoC = card('🔔 ' + t('ipo5'), ip.listed ? `<table><tr><td>${t('share_price')}</td><td><b>${fmt2(sharePx())}</b></td></tr><tr><td>${t('quarter_profit')}</td><td>${fmt(ip.qProfit)} / ${fmt(ip.target)}</td></tr><tr><td>${t('next_meeting')}</td><td>${t('day')} ${ip.qStart + 10}</td></tr></table>
      ${bar(ip.qProfit / Math.max(1, ip.target), ip.qProfit >= ip.target ? '#1e9e5e' : '#e0a526')}
      ${ip.meeting ? `<div class="card job"><b>😠 ${t('sh_angry')}</b><div class="muted">${t('sh_angry_d', {p: fmt(ip.meeting.profit), t: fmt(ip.meeting.target)})}</div>
        <div class="row">${btn('✂️ ' + t('sh_cut'), "meetingAnswer('cut')", undefined, 'ghost')}${btn('📣 ' + t('sh_expand', {p: fmt(3000)}), "meetingAnswer('expand')", 3000, 'gold')}${btn('🙉 ' + t('sh_ignore'), "meetingAnswer('ignore')", undefined, 'red')}</div></div>` : ''}
      ${ip.history.slice(-4).map(h => `<div class="row between"><small>${t('day')} ${h.day}</small><small>${fmt(h.profit)} / ${fmt(h.target)} ${h.hit ? '✅' : '❌'}</small></div>`).join('')}`
    : `<div class="muted">${t('ipo5_d')}</div>${canIPO() ? btn('🔔 ' + t('go_public'), 'goPublic()', undefined, 'gold') : `<span class="tag">🔒 ${t('ipo_lock', {p: fmt(20000)})}</span>`}`);
  const h = S.hammam;
  const hamC = card('♨️ ' + t('hammam'), h.built ? `<div class="row">${t('ticket')}: ${btn('−', 'setHammamPrice(-1)', undefined, 'ghost small2')}<b>${fmt(h.price)}</b>${btn('+', 'setHammamPrice(1)', undefined, 'ghost small2')}</div>
      <div class="muted">${t('hammam_y', {v: h.visitors, p: fmt(h.today)})} · ${t('hammam_tot', {n: h.total})}</div>${btn('👁️ ' + t('view'), "W3.camView('hammam')", undefined, 'ghost small2')}`
    : `<div class="muted">${t('hammam_d')}</div>${btn(t('build_for', {p: fmt(12000)}), 'buildHammam()', 12000, 'gold')}`);
  const a = S.academy;
  const acC = card('🎓 ' + t('academy'), a.built ? `<div>${t('grads')}: <b>${a.grads}</b> · ${t('students')}: ${a.students.length}/4 <small class="muted">(+${fmt(a.grads * 12)}/${t('d_short')})</small></div>
      ${a.students.map(d => `<span class="tag">🧑‍🎓 ${t('grad_day', {d})}</span>`).join(' ')}<div>${btn(t('enroll', {p: fmt(200)}), 'enroll()', 200, 'green', a.students.length >= 4 ? 'disabled data-off' : '')}</div>`
    : `<div class="muted">${t('academy_d')}</div>${btn(t('build_for', {p: fmt(5000)}), 'buildAcademy()', 5000)}`);
  const rrC = card(`🚻 ${t('restrooms')} (${S.restrooms.length}/${RESTROOM_X.length})`, `<div class="muted">${t('restrooms_d')}</div>${S.restrooms.length < RESTROOM_X.length ? btn(t('build_for', {p: fmt(1500)}), 'buildRestroom()', 1500) : `<span class="tag green">✅</span>`}`);
  const techC = card('🤖 ' + t('tech'), `<div class="row between wrow"><span>🚁 <b>${t('drones')}</b> <small class="muted">${t('drones_d')}</small></span>${S.drones ? `<span class="tag ${dronesFly() ? 'green' : 'red'}">${dronesFly() ? t('flying') : t('grounded')}</span>` : btn(fmt(3000), 'buyDrones()', 3000)}</div>
    <div class="row between wrow"><span>🤖 <b>${t('robot_store')}</b> <small class="muted">${t('robot_d')}</small></span>${S.robot ? `<span class="tag green">✅</span>` : btn(fmt(20000), 'buyRobot()', 20000, 'gold')}</div>`);
  const sp = S.space, st = SPACE[sp.stage];
  const spC = card('🚀 ' + t('space'), `<div class="muted">${t('space_d', {p: fmt(60000)})}</div><div class="spsteps">${[0, 1, 2, 3].map(i => `<span class="tag ${i < sp.stage || sp.launched ? 'green' : i === sp.stage ? 'gold' : ''}">${['🧪', '🔒', '👨‍🚀', '🚀'][i]} ${t('sp_' + i)}</span>`).join('')}</div>
    ${sp.launched ? `<b>${sp.launchT > 0 ? '🔥 ' + t('launching') : '🌕 ' + t('launched')}</b>` : sp.busy > S.day ? `<span class="tag">⏳ ${t('sp_busy', {d: sp.busy})}</span>` : btn((sp.stage === 3 ? '🚀 ' + t('launch5') : '▶️ ' + t('sp_' + sp.stage)) + ' ' + fmt(st.cost), 'spaceNext();' + (sp.stage === 3 ? "W3.camView('rocket')" : ''), st.cost, sp.stage === 3 ? 'red' : 'green')}
    ${btn('👁️ ' + t('view'), "W3.camView('rocket')", undefined, 'ghost small2')}`);
  const lfC = card('💧 ' + t('lowflow'), `<div class="muted">${t('lowflow_d')}</div>${S.drought ? `<div class="tag red">🏜️ ${t('drought_on', {d: S.drought})}</div>` : ''}${availableKinds().map(k => `<div class="row between wrow"><span>${t('p_' + k)}</span>${S.lowflow[k] ? `<span class="tag green">💧 ${t('lowflow_on')}</span>` : btn(t('retool', {p: fmt(300)}), `retool('${k}')`, 300, 'ghost small2')}</div>`).join('')}`);
  const f = S.fake;
  const fkC = f ? `<div class="card job"><b>🕶️ ${t('fake_title')}</b><div class="muted">${t('fake_d')}</div><div>${t('fk_clue_' + f.stage, {p: t('fp_' + (f.path[f.stage] || 'souq'))})}</div>
      <div class="row">${f.stage < 3 ? FAKE_PLACES.map(p => btn(`🔎 ${t('fp_' + p)}`, `investigate('${p}')`, 50, 'ghost small2', f.tried === S.day ? 'disabled data-off' : '')).join('') : ''}${btn('🚓 ' + t('call_police'), 'callPolice()', undefined, f.stage >= 3 ? 'green' : 'red')}</div>
      <div class="muted">${t('fk_progress', {n: f.stage})}${f.tried === S.day ? ' · ' + t('fk_tomorrow') : ''}</div></div>` : '';
  const w = S.weekly;
  const wkC = card('🏆 ' + t('weekly'), `<div><b>${t('wk_' + w.type)}</b> <small class="muted">${w.key}</small></div><div class="big2">${fmtNum(weekLive())}</div><div class="muted">${t('wk_d')}</div>
    <div class="trophies">${w.best.length ? w.best.map((b, i) => `<div class="trophy ${i === 0 ? 'gold' : i < 3 ? 'silver' : ''}"><span>${i === 0 ? '🏆' : i < 3 ? '🥈' : '🏅'}</span><small>${b.key}</small><b>${fmtNum(b.val)}</b><small>${t('wk_' + b.type)}</small></div>`).join('') : `<span class="muted">${t('wk_none')}</span>`}</div>`);
  return fkC + `<div class="cols2"><div>${ipoC}${hamC}${acC}${spC}</div><div>${wkC}${techC}${lfC}${rrC}</div></div>`;
};

// ---------- Store: recall card ----------
const _tabStore5 = tabStore;
tabStore = function(){
  const r = S.recall;
  const rc = r ? `<div class="card job"><b>⚠️ ${t('recall_title', {p: t('p_' + r.kind)})}</b><div class="muted">${t('recall_d', {n: r.n})}</div>
    <div class="row">${btn('📢 ' + t('recall_do', {p: fmt(r.n * S.market[r.kind] * 1.2)}), 'doRecall()', undefined, 'green')}${btn('🤫 ' + t('recall_hide'), 'hideRecall()', undefined, 'red')}</div></div>` : '';
  return rc + _tabStore5();
};

// ---------- Deals: renovations ----------
const _tabDeals5 = tabDeals;
tabDeals = function(){
  const rn = S.renoOffers.map(o => `<div class="row between wrow"><span>🛁 <b>${clientName(o.c)}</b> <small class="muted">${t('rs_' + o.style)} · ${t('budget')} ${fmt(o.budget)} · ${t('pays')} ${fmt(o.pay)} · ⏳ ${t('until_day', {d: o.until})}</small></span>${btn('✏️ ' + t('design_it'), `openReno('${o.id}')`, undefined, 'green small2')}</div>`).join('') || `<div class="muted">${t('no_reno')}</div>`;
  return card('🛁 ' + t('renovations'), `<div class="muted">${t('reno_d')}</div>${rn}`) + _tabDeals5();
};
let reno = null;
function openReno(id){
  const o = S.renoOffers.find(x => x.id === id); if(!o) return;
  reno = {o, grid: Array(20).fill(null), tiles: 'modern', sel: 'toilet'};
  paused = true; $('storyModal').style.display = 'flex'; drawReno();
}
function drawReno(){
  const r = reno, o = r.o, sc = scoreReno(o, r.grid, r.tiles);
  const tileBg = {modern: '#eceff1', classic: '#f3e5c9', luxury: '#fff8e1'}[r.tiles];
  set('storyBody', `<h2>🛁 ${t('reno_title', {c: clientName(o.c)})}</h2><div class="muted">${t('reno_wants', {s: t('rs_' + o.style), b: fmt(o.budget)})}</div>
    <div class="reno"><div class="rgrid" style="background:${tileBg}">${r.grid.map((k, i) => `<button class="rcell ${r.tiles}" onclick="renoCell(${i})">${k ? RENO_ITEMS[k].icon : ''}</button>`).join('')}</div>
    <div class="rside"><div class="rpal">${Object.entries(RENO_ITEMS).map(([k, v]) => `<button class="btn small2 ${r.sel === k ? 'green' : 'ghost'}" onclick="reno.sel='${k}';drawReno()">${v.icon} ${t('ri_' + k)} ${v.cost ? fmt(v.cost) : ''}</button>`).join('')}
      <button class="btn small2 ${r.sel === null ? 'red' : 'ghost'}" onclick="reno.sel=null;drawReno()">🧽 ${t('erase')}</button></div>
      <div class="row">${Object.keys(RENO_STYLES).map(s => `<button class="btn small2 ${r.tiles === s ? 'gold' : 'ghost'}" onclick="reno.tiles='${s}';drawReno()">${t('rs_' + s)} ${RENO_STYLES[s] ? '+' + fmt(RENO_STYLES[s]) : ''}</button>`).join('')}</div>
      <table><tr><td>${t('cost')}</td><td><b style="color:${sc.cost > o.budget ? '#c62828' : 'inherit'}">${fmt(sc.cost)}</b> / ${fmt(o.budget)}</td></tr><tr><td>${t('score')}</td><td><b>${sc.score}</b>/100</td></tr></table>
      <div class="muted">${sc.notes.map(n => '• ' + t(n)).join('<br>')}</div></div></div>
    <div class="row center">${btn('✅ ' + t('hand_over'), 'finishReno()', undefined, 'green')}<button class="btn ghost" onclick="reno=null;closeStory()">${t('close')}</button></div>`);
}
function renoCell(i){ reno.grid[i] = reno.sel; Sound.play('click'); drawReno(); }
function finishReno(){
  const r = submitReno(reno.o.id, reno.grid, reno.tiles); if(!r) return;
  if(r.err){ toast('🚿 ' + t(r.err), true); return; }
  set('storyBody', `<h2>${r.score >= 80 ? '🤩' : r.score >= 50 ? '🙂' : '😕'} ${t('reno_done')}</h2><p style="font-size:40px;margin:4px">${'★'.repeat(Math.round(r.score / 20))}${'☆'.repeat(5 - Math.round(r.score / 20))}</p>
    <p class="story">${t('reno_result', {s: r.score, p: fmt(r.pay), c: fmt(r.cost)})}</p><button class="btn green" onclick="closeStory()">${t('ok')}</button>`);
  Sound.play(r.score >= 50 ? 'cash' : 'bad'); if(r.score >= 80) celebrate(2); reno = null;
}

// ---------- 9. phone ----------
function togglePhone(app){
  const p = $('phone'); if(!p) return;
  if(app){ phoneApp = app; p.classList.add('open'); }
  else p.classList.toggle('open');
  if(p.classList.contains('open') && phoneApp === 'msgs') S.unread = 0;
  renderPhone();
}
function onPhoneRing(){ Sound.play('toast'); setTimeout(() => Sound.play('toast'), 350); togglePhone('call'); }
function renderPhone(){
  const p = $('phone'); if(!p || !p.classList.contains('open')) return;
  const apps = [['home', '🔔'], ['msgs', '💬'], ['news', '📰'], ['call', '📞'], ['bank', '🏦'], ['gallery', '🖼️'], ['life', '🏠'], ['style', '👕']];
  const who = m => (typeof SENDERS6 !== 'undefined' && SENDERS6[m.from]) ? SENDERS6[m.from] + ' ' + t('from_' + m.from) : !(m.from in BOSSES) && !['family', 'board', 'academy'].includes(m.from) ? '✉️' : m.from === 'family' ? '👪 ' + t('family') : m.from === 'board' ? '🏛️ ' + t('board') : m.from === 'academy' ? '🎓 ' + t('academy') : `${BOSSES[m.from].icon} ${bossName(m.from)}`;
  let body = '';
  if(phoneApp === 'home') body = PovPhone.home();
  if(phoneApp === 'msgs') body = S.msgs.length ? S.msgs.map((m, i) => `<div class="pmsg ${m.from in BOSSES ? 'boss' : ''}"><b>${who(m)}</b><small> · ${t('day')} ${m.day}</small><div>${t(m.key, m.vars)}</div>${m.action === 'report' ? `<button class="btn small2 green" onclick="reportFake(${i});renderPhone()">🚩 ${t('report')} ${fmt(100)}</button>` : m.action === 'done' ? `<small class="muted">✅ ${t('reported')}</small>` : ''}</div>`).join('') : `<div class="muted">${t('no_msgs')}</div>`;
  if(phoneApp === 'news') body = S.news.length ? S.news.map(n => `<div class="pnews"><small>${t('day')} ${n.day}</small><div>${t(n.key, n.vars)}</div></div>`).join('') : `<div class="muted">${t('no_news')}</div>`;
  if(phoneApp === 'call'){
    const c = S.call;
    if(!c) body = `<div class="muted">📵 ${t('no_call')}</div><div class="muted">${t('calls_stat', {a: S.calls.ok, b: S.calls.bad})}</div>`;
    else body = `<div class="pcall"><div class="cav">${{angry: '😡', confused: '🤔', funny: '😂', prank: '🤫', bulk: '🏨', wrong: '🍕'}[c.id]}</div><b>${t('call_' + c.id + '_who')}</b><div class="pbub">${t('call_' + c.id + '_q')}</div>
      ${c.done ? `<div class="pbub me">${t('call_' + c.id + '_' + c.done)}</div><div class="tag ${c.good ? 'green' : 'red'}">${c.good ? t('call_good') : t('call_bad')}</div><button class="btn red small2" onclick="hangUp();renderPhone()">📵 ${t('hang_up')}</button>`
        : ['a', 'b', 'c'].map(o => `<button class="btn ghost small2 preply" onclick="answerCall('${o}');renderPhone()">${t('call_' + c.id + '_' + o)}</button>`).join('')}</div>`;
  }
  if(phoneApp === 'bank') body = `<table><tr><td>💰 ${t('cash')}</td><td><b>${fmt(S.money)}</b></td></tr><tr><td>🏦 ${t('loan')}</td><td>${fmt(S.loan)}</td></tr>${S.bank ? `<tr><td>📊 ${t('credit_score')}</td><td>${S.bank.credit}</td></tr><tr><td>🪙 ${t('gold_inv')}</td><td>${S.bank.gold} g</td></tr>` : ''}${S.ipo.listed ? `<tr><td>📈 ${t('share_price')}</td><td>${fmt2(sharePx())}</td></tr>` : ''}</table><button class="btn small2 green" onclick="setTab('bank');togglePhone()">🏦 ${t('open_bank')}</button>`;
  if(phoneApp === 'gallery') body = GALLERY.length ? `<div class="pgal">${GALLERY.map(u => `<img src="${u}">`).join('')}</div>` : `<div class="muted">${t('no_photos')}</div><button class="btn small2 ghost" onclick="togglePhone();Photo.toggle()">📸 ${t('photo_mode')}</button>`;
  if(phoneApp === 'life'){
    const lf = S.life, row = (k, icon, cost, extra = '') => `<div class="row between wrow"><span>${icon} <b>${t('lf_' + k)}</b><br><small class="muted">${t('lf_' + k + '_d')}</small></span>${lf[k] ? '<span class="tag green">✅</span>' : btn(fmt(cost), `buyLife('${k}');renderPhone()`, cost, 'green small2', extra)}</div>`;
    body = row('house', '🏠', 8000) + row('car', '🚗', 3000) + row('married', '💍', 5000, lf.house ? '' : 'disabled data-off')
      + `<div><b>👶 ${t('kids')}</b> ${lf.kids.length ? lf.kids.map(k => (HEIR_NAMES[k.n] || HEIR_NAMES[0])[L()]).join(', ') : `<small class="muted">${t(lf.married ? 'no_kids_yet' : 'kids_need_marry')}</small>`}</div><small class="muted">${t('kids_heirs')}</small>
      ${lf.house ? `<button class="btn small2 ghost" onclick="W3.camView('villa');togglePhone()">👁️ ${t('view')}</button>` : ''}`;
  }
  if(phoneApp === 'style'){
    const n = achCount(), grp = (k, list, icons) => `<div><b>${t('st_' + k)}</b></div><div class="row">${Object.entries(list).map(([v, need]) => `<button class="btn small2 ${S.look[k] === v ? 'green' : 'ghost'}" ${n < need ? 'disabled' : ''} onclick="setLook('${k}','${v}');renderPhone()">${icons[v]} ${t('lk_' + v)}${n < need ? ` 🔒${need}` : ''}</button>`).join('')}</div>`;
    body = `<div class="muted">${t('style_d', {n})}</div>` + grp('outfit', OUTFITS, {classic: '👔', suit: '🤵', thobe: '🥻', chef: '👨‍🍳', gold: '✨'}) + grp('hat', HATS, {none: '🙂', cap: '🧢', tarboush: '🎩', crown: '👑'}) + grp('paint', PAINTS, {std: '🚐', red: '🔥', green: '🌿', gold: '💛'})
      + `<button class="btn small2 ghost" onclick="togglePhone();Walk.start()">🚶 ${t('walk_mode')}</button>`;
  }
  const html = `<div class="ptop"><span>${clockStr()}</span><span>📶 🔋</span></div><div class="ptitle">${apps.find(a => a[0] === phoneApp)[1]} ${t('app_' + phoneApp)}<button class="pclose" onclick="togglePhone()">✕</button></div>
    <div class="pbody">${body}</div><div class="papps">${apps.map(([k, ic]) => `<button class="${phoneApp === k ? 'on' : ''}" onclick="phoneApp='${k}';${k === 'msgs' ? 'S.unread=0;' : ''}renderPhone()">${ic}${k === 'msgs' && S.unread ? '<i></i>' : ''}${k === 'call' && S.call && !S.call.done ? '<i></i>' : ''}</button>`).join('')}</div>`;
  if(p.dataset.h !== html){
    const old = p.querySelector('.pbody'), top = old && p.dataset.app === phoneApp ? old.scrollTop : 0;     // stay where you were reading
    p.innerHTML = html; p.dataset.h = html; p.dataset.app = phoneApp; if(top) p.querySelector('.pbody').scrollTop = top;
  }
}
setInterval(() => { if($('phone') && $('phone').classList.contains('open') && phoneApp !== 'call') renderPhone(); }, 1000);

// ---------- 16. city sounds ----------
let citySndT = 0;
setInterval(() => {
  const r = Sound.raw && Sound.raw(); if(!r || !S.sound || S.settings.city === false || paused || !S.speed) return;
  const {ctx, sfxGain} = r, h = S.hour, now = ctx.currentTime, wx = weather();
  const tone = (f, t0, dur, type = 'sine', vol = .03, f2) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); if(f2) o.frequency.linearRampToValueAtTime(f2, t0 + dur); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .02); g.gain.exponentialRampToValueAtTime(.0005, t0 + dur); o.connect(g); g.connect(sfxGain); o.start(t0); o.stop(t0 + dur + .05); };
  const roll = Math.random();
  if(h >= 7 && h < 22 && roll < .12){ const f = 380 + Math.random() * 120; tone(f, now, .35, 'square', .012); if(Math.random() < .5) tone(f, now + .45, .25, 'square', .012); }                  // car horn
  else if(h >= 9 && h < 20 && roll < .18){ const b = 220 + Math.random() * 60; [0, .25, .5].forEach((d, i) => tone(b * [1, 1.25, 1.12][i], now + d, .3, 'sawtooth', .006, b * [1.05, 1.2, 1][i])); }   // street vendor call
  else if(h >= 15 && h < 19 && roll < .26){ for(let i = 0; i < 3; i++) tone(900 + Math.random() * 500, now + i * .12, .12, 'triangle', .008, 1200 + Math.random() * 400); }               // kids playing
  else if(h >= 5 && h < 8 && roll < .35){ for(let i = 0; i < 4; i++) tone(2400 + Math.random() * 1200, now + i * .09, .07, 'sine', .01, 3000 + Math.random() * 800); }                     // birds
  else if((h >= 21 || h < 5) && roll < .4){ for(let i = 0; i < 5; i++) tone(4200, now + i * .06, .03, 'square', .003); }                                                                   // crickets
  if(wx === 'sand' && Math.random() < .3){ const s = ctx.createBufferSource(); s.buffer = r.noiseBuffer(1.6); const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 500 + Math.random() * 400; f.Q.value = 2; const g = ctx.createGain(); g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(.05, now + .7); g.gain.linearRampToValueAtTime(0, now + 1.5); s.connect(f); f.connect(g); g.connect(sfxGain); s.start(now); }
}, 1400);
const _openSettings5 = openSettings;
openSettings = function(){
  if(S.settings.city === undefined) S.settings.city = true;
  _openSettings5();
  const b = $('setBody'), h3 = b && b.querySelector('h3');
  if(h3 && !b.querySelector('.cityRow')) h3.insertAdjacentHTML('beforebegin', `<div class="row between wrow cityRow"><span>🏙️ <b>${t('set_city')}</b> <small class="muted">${t('set_city_d')}</small></span>${btn(S.settings.city ? '✅ ' + t('on') : t('off'), "toggleSetting('city')", undefined, S.settings.city ? 'green' : 'ghost')}</div>`);
};

// ---------- setup ----------
const _setupX5 = setupExtrasUI;
setupExtrasUI = function(){
  _setupX5();
  if(!$('phone')) document.body.insertAdjacentHTML('beforeend', '<div id="phone"></div>');
  if(typeof Photo !== 'undefined' && Photo.capture && !Photo._g){
    const cap = Photo.capture; Photo._g = true;
    Photo.capture = () => { cap(); try{ const A = W3.api; A.renderer.render(A.scene, A.camera); GALLERY.unshift(A.renderer.domElement.toDataURL('image/jpeg', .6)); if(GALLERY.length > 8) GALLERY.pop(); }catch(e){} };
  }
  W3.VIEWS.villa = {pos: [-64, 8, 2], target: [-76, 2.5, 19]};
};
