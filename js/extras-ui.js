'use strict';
// ============================================================
//  EXTRA UI — new tabs, new-game menu, campaign story, photo/walk buttons,
//  seeded cities, sandbox rules, header chips
// ============================================================
const RIVAL_VARIANTS = [
  ['Rival Shataf Co.', 'شركة الشطافات المنافسة', 'RIVAL SHATAF CO.', 'شركة الشطافات المنافسة'],
  ['Splash Brothers', 'الإخوة رشّاش', 'SPLASH BROTHERS', 'الإخوة رشّاش'],
  ['Aqua King Sprayers', 'ملك الماء للشطافات', 'AQUA KING', 'ملك الماء'],
  ['Al-Nafoura Trading', 'تجارة النافورة', 'AL-NAFOURA', 'النافورة'],
];
const _t = t;
t = function(key, vars){
  if((key === 'rival_name' || key === 'rival_sign') && S.rival && S.rival.nameIdx){
    const v = RIVAL_VARIANTS[S.rival.nameIdx % RIVAL_VARIANTS.length];
    return key === 'rival_name' ? v[L()] : v[2 + L()];
  }
  return _t(key, vars);
};

// ---------- sandbox: no achievements / leaderboard ----------
const _checkAch = checkAchievements;
checkAchievements = function(){ if(S.mode !== 'sandbox') _checkAch(); };
const _addToBoard = addToBoard;
addToBoard = function(){ if(S.mode !== 'sandbox') _addToBoard(); };

// ---------- modifiers every frame ----------
const _frame = frame;
frame = function(now){ computeMods(); _frame(now); };

// ---------- seeded city ----------
const _startGame = startGame;
startGame = function(){
  const rnd = Math.random; Math.random = mulberry32(S.seed);
  try { syncVans(); initWorld(); } finally { Math.random = rnd; }
  const iw = initWorld; initWorld = () => {};          // already built
  _startGame(); initWorld = iw;
  setupExtrasUI();
  if(!HAD_SAVE) openNewGameModal(true);
};

// ---------- header extras ----------
const _renderHeader = renderHeader;
renderHeader = function(){
  _renderHeader();
  const se = season();
  const cl = Math.round(S.clean);
  const chips = [`<span class="chip">${t('season_' + se + '_icon')} ${t('season_' + se)}</span>`,
    `<span class="chip ${cl < 40 ? 'bad' : ''}">🧼 ${cl}%</span>`];
  if(S.mode !== 'classic') chips.push(`<span class="chip ev">${t('mode_' + S.mode + '_icon')} ${t('mode_' + S.mode)}</span>`);
  if(S.character !== 'none') chips.push(`<span class="chip">${CHARACTERS[S.character].icon}</span>`);
  set('chips2', chips.join(''));
};
const _renderStatic = renderStaticHeader;
renderStaticHeader = function(){
  _renderStatic();
  const cb = $('camBtns');
  if(cb && !cb.querySelector('.xbtn')) cb.insertAdjacentHTML('beforeend',
    `<button class="xbtn" onclick="POV.start()">👀 ${t('pov')}</button><button class="xbtn" onclick="Walk.start()">🚶 ${t('walk_mode')}</button><button class="xbtn" onclick="Photo.toggle()">📸 ${t('photo_mode')}</button>`);
};

// ---------- helpers ----------
const bar = (v, col = '#2f7fd8') => `<div class="bar"><i style="width:${clamp(v, 0, 1) * 100}%;background:${col}"></i></div>`;
const card = (head, body) => `<div class="card">${head ? `<b>${head}</b>` : ''}${body}</div>`;
const pct = v => Math.round(v * 100) + '%';

// ============================================================
//  TABS
// ============================================================
const EXTRA_TABS = {
  goals(){
    const c = S.dc, prog = challengeProgress();
    const dcBody = `<div class="muted">${t('dc_' + c.id, {n: c.n, p: t('p_' + c.kind)})}</div>
      ${c.id === 'nolost' ? '' : `<div class="muted">${Math.min(prog, c.n)} / ${c.n}</div>`}${bar(prog / c.n, c.failed ? '#c62828' : '#1e9e5e')}
      <div class="row between"><span class="tag">${t('reward')} ${fmt(c.reward)} + ⭐</span>
      <b>${c.done ? '✅ ' + t('done') : c.failed ? '❌ ' + t('failed') : '⏳ ' + t('until_midnight')}</b></div>`;
    let camp = '';
    if(S.mode === 'campaign'){
      const ch = S.campaign.ch;
      const list = CHAPTERS.map((x, i) => `<div class="chap ${i < ch ? 'got' : i === ch ? 'cur' : ''}">${i < ch ? '✅' : i === ch ? '▶️' : '🔒'} <b>${t('chapter')} ${i + 1}: ${t(x.id + '_title')}</b>
        ${i === ch ? `<div class="muted">${t(x.id + '_goal')}${x.reward ? ' · ' + t('reward') + ' ' + fmt(x.reward) : ''}</div>` : ''}</div>`).join('');
      camp = card('📖 ' + t('campaign'), `${list}${ch < CHAPTERS.length ? btn(t('reread_story'), `showStory(${ch})`, undefined, 'ghost') : `<p><b>🏆 ${t('campaign_done')}</b></p>`}`);
    }
    const ci = CHARACTERS[S.character];
    const me = card(`${ci.icon} ${t('char_' + S.character)}`, `<div class="muted">${t('char_' + S.character + '_d')}</div>
      <table><tr><td>${t('mode')}</td><td><b>${t('mode_' + S.mode)}</b></td></tr><tr><td>${t('city_seed')}</td><td><b>#${S.seed}</b></td></tr>
      <tr><td>${t('season')}</td><td><b>${t('season_' + season() + '_icon')} ${t('season_' + season())}</b> · ${t('season_' + season() + '_d')}</td></tr></table>`);
    const tools = card('🎮 ' + t('play_modes'), `<div class="muted">${t('walk_d')}</div>
      <div class="row">${btn('👀 ' + t('pov'), 'POV.start()', undefined, 'green')}${btn('🚶 ' + t('walk_mode'), 'Walk.start()', undefined, 'green')}${btn('📸 ' + t('photo_mode'), 'Photo.toggle()', undefined, 'ghost')}</div>`);
    return `<div class="cols2"><div>${card('🎯 ' + t('daily_challenge'), dcBody)}${camp}</div><div>${me}${tools}</div></div>`;
  },

  staff(){
    const st = (k, icon) => {
      const s = STAFF[k];
      return card(`${icon} ${t('staff_' + k)} ${S.staff[k] ? '<span class="tag">' + t('hired') + '</span>' : ''}`,
        `<div class="muted">${t('staff_' + k + '_d')} · ${t('wage')} ${fmt(s.wage)}/${t('d_short')}</div>
        ${S.staff[k] ? btn(t('let_go'), `fireStaff('${k}')`, undefined, 'ghost') : btn(t('hire_for', {p: fmt(s.hire)}), `hireStaff('${k}')`, s.hire, 'green')}`);
    };
    const cl = S.clean;
    const clean = card(`🧼 ${t('cleanliness')} ${Math.round(cl)}%`, `${bar(cl / 100, cl < 40 ? '#c62828' : cl < 70 ? '#e0a526' : '#1e9e5e')}
      <div class="muted">${t('clean_d')}</div>${btn('🧽 ' + t('mop_floor'), 'mop(20);renderTab(true)', undefined, 'ghost')}`);
    const cams = card(`📹 ${t('cameras')} ${S.staff.cameras ? '<span class="tag">' + t('installed') + '</span>' : ''}`,
      `<div class="muted">${t('cameras_d')}</div>${S.staff.cameras ? '' : btn(fmt(CAMERAS_COST), 'buyCameras()', CAMERAS_COST)}
      <div class="muted">${t('theft_stats', {s: S.stats2.stolen, c: S.stats2.caught})}</div>`);
    const war = card(`🛡️ ${t('warranty')}`, `<div class="muted">${t('warranty_d')}</div>
      ${btn(S.warranty ? '✅ ' + t('warranty_on') : t('warranty_off'), 'toggleWarranty()', undefined, S.warranty ? 'green' : 'ghost')}`);
    const workers = S.factories.map((f, fi) => f.owned ? `<div class="card"><b>🏭 ${t('f' + (fi + 1))}</b>${f.workers.map((w, wi) => { initWorker(w);
      return `<div class="row between wrow"><span>${moodEmoji(w.mood)} ${WORKER_NAMES[w.n][L()]}${workerBadge(w, fi, wi)}</span>
        <span class="muted">${w.trait !== 'none' ? t('trait_' + w.trait) + ' · ' : ''}XP ${w.xp}/${w.lvl * 3}</span></div>`; }).join('')}</div>` : '').join('');
    return `<div class="cols2"><div>${st('guard', '💂')}${st('cleaner', '🧹')}${cams}${clean}${war}</div>
      <div><div class="hint">${t('skills_tip')}</div>${workers}</div></div>`;
  },

  supply(){
    const row = kind => `<div class="card"><b>${kind === 'plastic' ? '🧴 ' + t('sup_plastic') : '🔩 ' + t('sup_metal')}</b>
      <div class="row">${Object.entries(SUPPLIERS).map(([lv, s]) => `<button class="btn ${S.supplier[kind] === lv ? 'green' : 'ghost'}" onclick="setSupplier('${kind}','${lv}')">
        ${t('sup_' + lv)}<br><small>${t('price')} ×${s.price} · ${t('defects')} ×${s.defect}</small></button>`).join('')}</div></div>`;
    const locked = S.supplier.lockUntil >= S.day;
    const costs = KINDS.map(k => `<tr><td>${t('p_' + k)}</td><td>${fmt2(materialCost(k))}</td></tr>`).join('');
    return `<div class="cols2"><div>${row('plastic')}${row('metal')}</div><div>
      ${card('📝 ' + t('price_lock'), `<div class="muted">${t('price_lock_d')}</div>${locked ? `<span class="tag">🔒 ${t('locked_until', {d: S.supplier.lockUntil})}</span>` : btn(fmt(200), 'lockPrices()', 200)}`)}
      ${card('💲 ' + t('material_now'), `<table>${costs}</table><div class="muted">${t('supply_tip')}</div>`)}</div></div>`;
  },

  research(){
    const cur = S.research.current;
    const items = Object.entries(TECH).map(([id, tc]) => {
      const done = S.research.done.includes(id), avail = techAvailable(id), running = cur && cur.id === id;
      return `<div class="card tech ${done ? 'got' : avail ? '' : 'dim'}"><div class="row between"><b>${t('tech_' + id + '_icon')} ${t('tech_' + id)}</b>
        ${done ? '<span class="tag">✅</span>' : running ? `<span class="tag">⏳ ${timeLeft(cur.left)}</span>` : avail ? btn(fmt(tc.cost), `startResearch('${id}')`, tc.cost, '', cur ? 'disabled data-off' : '') : `<span class="tag">🔒 ${t('tech_' + tc.req)}</span>`}</div>
        <div class="muted">${t('tech_' + id + '_d')} · ${timeLeft(tc.hours)}</div>${running ? bar(1 - cur.left / tc.hours, '#7e57c2') : ''}</div>`;
    }).join('');
    return `<div class="hint">${t('research_tip')}</div><div class="grid2">${items}</div>`;
  },

  export(){
    const owned = KINDS.filter(k => S.factories[factoryOf(k)].owned);
    const head = `<tr><td></td>${owned.map(k => `<td><b>${t('p_' + k)}</b></td>`).join('')}<td></td></tr>`;
    const home = `<tr><td>🏠 ${t('home_market')}</td>${owned.map(k => `<td>${fmt2(S.market[k])}</td>`).join('')}<td></td></tr>`;
    const rows = Object.entries(DESTS).map(([d, de]) => `<tr><td>${t('dest_' + d + '_icon')} <b>${t('dest_' + d)}</b><br><small class="muted">${de.days} ${t('days')} · ${t('ship')} ${fmt(shipCost(d))}</small></td>
      ${owned.map(k => { const p = exportPrice(d, k), st = S.factories[factoryOf(k)].storage[k] || 0, better = p > S.market[k];
        return `<td><span style="color:${better ? '#1e9e5e' : '#c62828'}">${fmt2(p)}</span><br>${btn('🚢 ' + Math.min(CONTAINER, st), `sendContainer('${d}','${k}')`, shipCost(d), 'small', st < 10 ? 'disabled data-off' : '')}</td>`; }).join('')}<td></td></tr>`).join('');
    const stock = owned.map(k => `${t('p_' + k)}: <b>${S.factories[factoryOf(k)].storage[k] || 0}</b>`).join(' · ');
    const ships = S.exports.ships.length ? S.exports.ships.map(s => `<div class="row between"><span>🚢 ${s.n}× ${t('p_' + s.kind)} → ${t('dest_' + s.dest)}${s.delay ? ' ⚠️' : ''}</span>
      <span class="muted">${fmt(s.pay)} · ${timeLeft(s.arrive - absTime())}</span></div>`).join('') : `<div class="muted">${t('no_ships')}</div>`;
    return `<div class="hint">${t('export_tip', {n: CONTAINER})}</div><div class="muted">${t('factory_stock')}: ${stock}</div>
      <div class="card"><table class="exp">${head}${home}${rows}</table></div>${card('⚓ ' + t('ships_at_sea'), ships)}`;
  },

  stocks(){
    const v = valuation();
    if(!S.stock.public){
      return `<div class="cols2">${card('🔔 ' + t('ipo'), `<div class="muted">${t('ipo_d')}</div>
        <table><tr><td>${t('valuation')}</td><td><b>${fmt(v)}</b></td></tr><tr><td>${t('share_price')}</td><td>${fmt2(v / SHARES)}</td></tr></table>
        ${S.earned >= 20000 ? btn('🔔 ' + t('go_public'), 'ipo()', undefined, 'gold') : `<span class="tag">🔒 ${t('ipo_req', {p: fmt(20000)})}</span>`}`)}
        ${card('📚 ' + t('how_stocks'), `<div class="muted">${t('stocks_tip')}</div>`)}</div>`;
    }
    const h = S.stock.history, mn = Math.min(...h), mx = Math.max(...h), rng = mx - mn || 1;
    const pts = h.map((p, i) => `${(i / Math.max(1, h.length - 1)) * 300},${90 - (p - mn) / rng * 80}`).join(' ');
    const up = h.length < 2 || h[h.length - 1] >= h[h.length - 2];
    const chart = `<svg viewBox="-5 0 310 100" class="spark"><polyline points="${pts}" fill="none" stroke="${up ? '#1e9e5e' : '#c62828'}" stroke-width="3" stroke-linejoin="round"/></svg>`;
    const own = 1 - S.stock.sold / SHARES;
    return `<div class="cols2"><div>${card(`📈 ${t('share_price')}: <span style="color:${up ? '#1e9e5e' : '#c62828'}">${fmt2(sharePrice())} ${up ? '▲' : '▼'}</span>`, chart +
      `<table><tr><td>${t('valuation')}</td><td>${fmt(v)}</td></tr><tr><td>${t('you_own')}</td><td><b>${pct(own)}</b></td></tr>
      <tr><td>${t('dividends_paid')}</td><td>${fmt(S.stats2.dividends)}</td></tr></table>`)}</div>
      <div>${card('💼 ' + t('trade_shares'), `<div class="muted">${t('trade_d', {n: BLOCK})}</div>
        <div class="row">${btn(t('sell_block', {n: BLOCK, p: fmt(sharePrice() * BLOCK * .97)}), 'sellShares()', undefined, 'gold', S.stock.sold + BLOCK > MAX_SOLD ? 'disabled' : '')}
        ${btn(t('buy_block', {n: BLOCK, p: fmt(sharePrice() * BLOCK * 1.03)}), 'buyShares()', Math.round(sharePrice() * BLOCK * 1.03), 'ghost', S.stock.sold < BLOCK ? 'disabled data-off' : '')}</div>
        <div class="muted">${t('control_tip')}</div>`)}</div></div>`;
  },
};

// ============================================================
//  NEW GAME / STORY / PHOTO / WALK UI
// ============================================================
let ngChoice = {mode: 'campaign', character: 'none', seed: Math.floor(Math.random() * 999999)};
function openNewGameModal(first){
  ngChoice.seed = Math.floor(Math.random() * 999999);
  renderNewGame(first);
  $('newModal').style.display = 'flex';
  paused = true;
}
function renderNewGame(first){
  const modes = MODES.map(m => `<button class="opt ${ngChoice.mode === m ? 'on' : ''}" onclick="ngChoice.mode='${m}';renderNewGame(${!!first})">
    <span class="big">${t('mode_' + m + '_icon')}</span><b>${t('mode_' + m)}</b><small>${t('mode_' + m + '_d')}</small></button>`).join('');
  const chars = Object.keys(CHARACTERS).map(c => `<button class="opt ${ngChoice.character === c ? 'on' : ''}" onclick="ngChoice.character='${c}';renderNewGame(${!!first})">
    <span class="big">${CHARACTERS[c].icon}</span><b>${t('char_' + c)}</b><small>${t('char_' + c + '_d')}</small></button>`).join('');
  set('newBody', `<h2>🚿 ${first ? t('welcome_title') : t('new_game')}</h2>
    <h3>${t('choose_mode')}</h3><div class="opts">${modes}</div>
    <h3>${t('choose_char')}</h3><div class="opts">${chars}</div>
    <h3>${t('city_seed')}</h3><div class="row center"><input id="seedIn" type="number" value="${ngChoice.seed}" onchange="ngChoice.seed=+this.value||1">
      <button class="btn ghost" onclick="ngChoice.seed=Math.floor(Math.random()*999999);renderNewGame(${!!first})">🎲 ${t('random')}</button></div>
    <div class="row center" style="margin-top:14px">${first ? '' : `<button class="btn ghost" onclick="closeNewGame()">${t('cancel')}</button>`}
      <button class="btn green" onclick="startNew()">▶ ${t('start')}</button>
      <button class="btn ghost" onclick="toggleLang(() => renderNewGame(${!!first}))">🌐 ${({en:'English',ar:'العربية',fr:'Français',tr:'Türkçe',de:'Deutsch',ur:'اردو',id:'Bahasa Indonesia',ms:'Bahasa Melayu',bn:'বাংলা'})[S.lang]||'English'}</button></div>`);
}
function closeNewGame(){ $('newModal').style.display = 'none'; paused = false; }
function startNew(){
  const lang = S.lang, snd = S.sound, mus = S.music;
  const s = freshState(lang); s.sound = snd; s.music = mus;
  const r = mulberry32(ngChoice.seed);
  s.mode = ngChoice.mode; s.character = ngChoice.character; s.seed = ngChoice.seed;
  for(const k of KINDS){ s.market[k] = +(s.market[k] * (0.9 + r() * 0.2)).toFixed(2); s.price[k] = s.market[k]; }
  if(s.mode === 'hard') s.money = 150;
  if(s.mode === 'sandbox') s.money = 9999999;
  ensureExtras(s);
  s.dc = newChallenge(s);
  S = s; save();
  try { localStorage.setItem('shatafTycoon3', JSON.stringify(s)); } catch(e){}
  removeEventListener('beforeunload', save);
  location.reload();
}

function showStory(i){
  const ch = CHAPTERS[i]; if(!ch) return;
  set('storyBody', `<div class="muted">${t('chapter')} ${i + 1} / ${CHAPTERS.length}</div><h2>📖 ${t(ch.id + '_title')}</h2>
    <p class="story">${t(ch.id + '_story')}</p><div class="hint">🎯 ${t(ch.id + '_goal')}${ch.reward ? ' · ' + t('reward') + ' ' + fmt(ch.reward) : ''}</div>
    <button class="btn green" onclick="closeStory()">${t('lets_go')}</button>`);
  $('storyModal').style.display = 'flex'; paused = true;
}
function closeStory(){ $('storyModal').style.display = 'none'; paused = false; }

function setupExtrasUI(){
  $('photoBar').innerHTML = `<button onclick="Photo.capture()">📸 ${t('take_photo')}</button>
    <button onclick="Photo.hideBubbles=!Photo.hideBubbles;this.classList.toggle('off')">💬 ${t('bubbles')}</button>
    <button onclick="W3.camView('all')">🌆</button><button onclick="W3.camView('store')">🏪</button><button onclick="W3.camView('factory')">🏭</button>
    <button onclick="Photo.toggle()">✖ ${t('exit')}</button>`;
  addEventListener('keydown', e => {
    if(e.target.tagName === 'INPUT') return;
    if(e.code === 'Escape' && Photo.active) Photo.toggle();
  });
  renderStaticHeader();
}
