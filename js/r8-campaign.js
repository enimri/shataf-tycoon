// ============================================================
//  ROUND 8 · SCENARIOS & ACHIEVEMENTS
//  • 8 scenarios, each with a goal, a day limit and 1–3 stars;
//    finishing one unlocks the next. Started from the title screen.
//  • Steam-style achievements: slide-in popup, hidden ones, % complete
// ============================================================
(function(){
  Object.assign(STR, {
    sc_btn: ['🏁 Scenarios', '🏁 التحديات'], sc_title: ['Scenarios', 'التحديات'],
    sc_d: ['Short challenges with a goal and a deadline. Earn up to 3 stars — finish one to unlock the next.', 'تحديات قصيرة إلها هدف وموعد. اجمع لحد 3 نجوم — خلّص وحدة عشان تفتح اللي بعدها.'],
    sc_locked: ['Finish the one before to unlock', 'خلّص اللي قبلها عشان تنفتح'], sc_play: ['Play', 'العب'], sc_replay: ['Play again', 'العب مرة ثانية'],
    sc_days: ['{n} days', '{n} يوم'], sc_stars_rule: ['⭐ finish · ⭐⭐ by day {a} · ⭐⭐⭐ by day {b}', '⭐ خلّص · ⭐⭐ قبل يوم {a} · ⭐⭐⭐ قبل يوم {b}'],
    sc_chip: ['{g} · day {d}/{m}', '{g} · يوم {d}/{m}'],
    sc_win: ['Scenario complete!', 'خلّصت التحدي!'], sc_fail: ['Out of time', 'خلص الوقت'],
    sc_win_d: ['You did it on day {d}.', 'عملتها بيوم {d}.'], sc_fail_d: ['The deadline passed. Try a different plan!', 'فات الموعد. جرّب خطة ثانية!'],
    sc_keep: ['Keep playing', 'كمّل لعب'], sc_menu: ['Scenarios', 'التحديات'], sc_retry: ['Try again', 'حاول مرة ثانية'],
    sc_confirm: ['Start this scenario? Your current game stays in its save slot only if you saved it.', 'تبلّش هالتحدي؟ لعبتك الحالية بتضل بس إذا حفظتها.'],
    g_earned: ['Earn {n}', 'اكسب {n}'], g_sold: ['Sell {n} shatafs', 'بيع {n} شطافة'], g_rep: ['Reach {n}★ rating', 'وصّل تقييم {n}★'],
    g_f2: ['Open Factory Two and earn {n}', 'افتح المصنع الثاني واكسب {n}'], g_rival: ['Buy out the rival shop', 'اشتري محل المنافس'],
    g_branches: ['Own {n} branches', 'امتلك {n} فروع'],
    s_opening: ['Grand Opening', 'الافتتاح الكبير'], s_opening_d: ['A tiny shop and $300. Prove the idea works.', 'محل صغير و300$. أثبت إن الفكرة ناجحة.'],
    s_rush: ['Eid Rush', 'زحمة العيد'], s_rush_d: ['The whole city is shopping. Keep the queue moving!', 'كل البلد بتتسوق. خلّي الدور يمشي!'],
    s_broke: ['Bad Reputation', 'سمعة سيئة'], s_broke_d: ['You inherited a shop nobody trusts. Win them back.', 'ورثت محل ما حدا بيثق فيه. رجّع ثقتهم.'],
    s_grow: ['Second Factory', 'المصنع الثاني'], s_grow_d: ['Demand for chrome is booming. Expand fast.', 'الطلب على الكروم نار. توسّع بسرعة.'],
    s_war: ['Price War', 'حرب الأسعار'], s_war_d: ['Abu Karim is undercutting you. Take his shop.', 'أبو كريم بيكسر أسعارك. خُذ محله.'],
    s_lux: ['Luxury Line', 'خط الفخامة'], s_lux_d: ['Rich customers want gold. Build a premium brand.', 'الزباين الأغنياء بدهم ذهب. ابنِ ماركة فخمة.'],
    s_chain: ['Shataf Chain', 'سلسلة الشطافات'], s_chain_d: ['Open shops across the city.', 'افتح محلات بكل البلد.'],
    s_tycoon: ['True Tycoon', 'التايكون الحقيقي'], s_tycoon_d: ['The ultimate test: a six-figure empire.', 'الاختبار الأكبر: إمبراطورية بستة أرقام.'],
    // achievements
    ach_pct: ['{p}% complete', 'مكتمل {p}%'], ach_hidden: ['Hidden achievement', 'إنجاز مخفي'], ach_hidden_d: ['Keep playing to discover it', 'كمّل لعب عشان تكتشفه'],
    ach_pop: ['Achievement unlocked', 'إنجاز جديد'],
    ach_arranger: ['Interior Designer', 'مصمم ديكور'], ach_arranger_d: ['Rearrange your store with Arrange mode', 'رتّب محلك بوضع الترتيب'],
    ach_scen1: ['Challenger', 'المتحدّي'], ach_scen1_d: ['Complete a scenario', 'خلّص تحدي'],
    ach_scen3: ['Perfectionist', 'الكامل'], ach_scen3_d: ['Get 3 stars on a scenario', 'اجمع 3 نجوم بتحدي'],
    ach_night: ['Night Owl', 'بومة الليل'], ach_night_d: ['Be awake at 3 am with money in the bank', 'كن صاحي الساعة 3 الفجر والمصاري معك'],
    ach_broke: ['Rock Bottom', 'القاع'], ach_broke_d: ['Drop below $0 and survive', 'انزل تحت الصفر وعيش'],
    ach_hoarder: ['Hoarder', 'المخزّن'], ach_hoarder_d: ['Fill every decoration spot', 'عبّي كل أماكن الديكور'],
    ach_friend: ['Familiar Face', 'وجه مألوف'], ach_friend_d: ['A regular customer becomes your friend', 'زبون دائم صار صاحبك'],
  });

  // ---------------- scenarios ----------------
  const SCEN = [
    {id: 'opening', icon: '🏪', days: 7,  stars: [6, 5], goal: {k: 'earned', n: 3000},   setup: s => { s.money = 300; }},
    {id: 'rush',    icon: '🌙', days: 5,  stars: [4, 3], goal: {k: 'sold', n: 150},      setup: s => { s.money = 1500; s.rush = 5; s.events.push({id: 'eid', days: 5}); }},
    {id: 'broke',   icon: '😬', days: 10, stars: [8, 6], goal: {k: 'rep', n: 4},         setup: s => { s.money = 400; s.rep = 1.8; }},
    {id: 'grow',    icon: '🏭', days: 12, stars: [10, 8], goal: {k: 'f2', n: 6000},      setup: s => { s.money = 1200; s.day = 3; }},
    {id: 'war',     icon: '⚔️', days: 25, stars: [20, 15], goal: {k: 'rival'},           setup: s => { s.money = 2500; s.day = 6; s.rival.open = true; s.rival.strength = .55; }},
    {id: 'lux',     icon: '💛', days: 20, stars: [16, 12], goal: {k: 'earned', n: 25000}, setup: s => { s.money = 3000; s.day = 4; s.factories[1].owned = true; }},
    {id: 'chain',   icon: '🏬', days: 30, stars: [24, 18], goal: {k: 'branches', n: 2},   setup: s => { s.money = 4000; s.day = 5; }},
    {id: 'tycoon',  icon: '👑', days: 45, stars: [38, 30], goal: {k: 'earned', n: 100000}, setup: s => { s.money = 500; }},
  ];
  const KEY = 'shatafScen';
  const best = () => { try{ return JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){ return {}; } };
  const saveBest = (id, n) => { const b = best(); if((b[id] || 0) < n){ b[id] = n; try{ localStorage.setItem(KEY, JSON.stringify(b)); }catch(e){} } };
  const unlocked = i => i === 0 || (best()[SCEN[i - 1].id] || 0) > 0;
  const goalMet = g => g.k === 'earned' ? S.earned >= g.n : g.k === 'sold' ? S.sold >= g.n : g.k === 'rep' ? S.rep >= g.n
    : g.k === 'f2' ? S.factories[1].owned && S.earned >= g.n : g.k === 'rival' ? S.rival.bought : g.k === 'branches' ? BRANCHES.filter(b => S.branches[b.id]).length >= g.n : false;
  const goalProgress = g => g.k === 'earned' || g.k === 'f2' ? `${fmt(S.earned)}/${fmt(g.n)}` : g.k === 'sold' ? `${S.sold}/${g.n}` : g.k === 'rep' ? `${S.rep.toFixed(1)}/${g.n}★`
    : g.k === 'branches' ? `${BRANCHES.filter(b => S.branches[b.id]).length}/${g.n}` : g.k === 'rival' ? (S.rival.bought ? '✔' : '…') : '';
  const goalText = g => t('g_' + g.k, {n: g.k === 'earned' || g.k === 'f2' ? fmt(g.n) : g.n});
  const starStr = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  window.SCENARIOS = SCEN; window.scenBest = best;

  function modal(id){
    let m = document.getElementById(id);
    if(!m){ m = document.createElement('div'); m.id = id; m.className = 'modal'; m.innerHTML = '<div class="mbox"></div>'; document.body.appendChild(m); m.addEventListener('click', e => { if(e.target === m) m.style.display = 'none'; }); }
    return m;
  }
  window.openScenarios = () => {
    const m = modal('scenModal'), b = best();
    const cards = SCEN.map((s, i) => {
      const ok = unlocked(i), st = b[s.id] || 0;
      return `<div class="scCard ${ok ? '' : 'locked'}"><div class="scIcon">${ok ? s.icon : '🔒'}</div>
        <div class="grow"><b>${i + 1}. ${t('s_' + s.id)}</b> <span class="scStars">${starStr(st)}</span><div class="muted">${t('s_' + s.id + '_d')}</div>
        <div class="scGoal">🎯 ${goalText(s.goal)} · ⏳ ${t('sc_days', {n: s.days})}</div><small class="muted">${t('sc_stars_rule', {a: s.stars[0], b: s.stars[1]})}</small></div>
        ${ok ? `<button class="btn ${st ? 'ghost' : 'green'}" onclick="startScenario('${s.id}')">${t(st ? 'sc_replay' : 'sc_play')}</button>` : `<small class="muted">${t('sc_locked')}</small>`}</div>`;
    }).join('');
    m.querySelector('.mbox').innerHTML = `<h2>🏁 ${t('sc_title')}</h2><div class="muted">${t('sc_d')}</div><div class="scList">${cards}</div>
      <div class="row center"><button class="btn ghost" onclick="document.getElementById('scenModal').style.display='none'">${t('close')}</button></div>`;
    m.style.display = 'flex';
  };
  window.startScenario = id => {
    const sc = SCEN.find(s => s.id === id); if(!sc) return;
    const inGame = !document.body.classList.contains('titleUp') && S.day > 1;
    if(inGame && !confirm(t('sc_confirm'))) return;
    const lang = S.lang, snd = S.sound, mus = S.music;
    const s = freshState(lang); s.sound = snd; s.music = mus; s.mode = 'classic';
    ensureExtras(s);
    sc.setup(s);
    s.scen = {id, done: false, start: s.day};
    S = s;
    try{ localStorage.setItem('shatafTycoon3', JSON.stringify(s)); sessionStorage.setItem('shatafSkipTitle', '1'); }catch(e){}
    removeEventListener('beforeunload', save);
    location.reload();
  };

  // HUD chip + win / lose check
  let chip = null;
  function scenTick(){
    if(typeof S === 'undefined' || !S || !S.scen) { if(chip) chip.style.display = 'none'; return; }
    const sc = SCEN.find(s => s.id === S.scen.id); if(!sc) return;
    const dayN = S.day - S.scen.start + 1;
    if(!chip){ chip = document.createElement('div'); chip.className = 'chip scChip'; chip.onclick = () => openScenarios(); (document.getElementById('alerts') || document.body).prepend(chip); }
    chip.style.display = '';
    const txt = `${sc.icon} ${goalText(sc.goal)} · ${goalProgress(sc.goal)} · ${t('sc_chip', {g: '', d: Math.min(dayN, sc.days), m: sc.days}).replace(/^ · /, '')}`;
    if(chip.textContent !== txt) chip.textContent = txt;
    if(S.scen.done) return;
    if(goalMet(sc.goal)){
      const stars = dayN <= sc.stars[1] ? 3 : dayN <= sc.stars[0] ? 2 : 1;
      S.scen.done = true; S.scen.stars = stars; saveBest(sc.id, stars); showResult(sc, stars, dayN);
    } else if(dayN > sc.days){
      S.scen.done = true; S.scen.stars = 0; showResult(sc, 0, dayN);
    }
  }
  function showResult(sc, stars, dayN){
    const m = modal('scenResult'), win = stars > 0;
    m.querySelector('.mbox').innerHTML = `<div class="scResult ${win ? 'win' : 'lose'}"><div class="scBig">${win ? sc.icon : '⌛'}</div>
      <h2>${t(win ? 'sc_win' : 'sc_fail')}</h2><div class="scResStars">${[0, 1, 2].map(i => `<span class="${i < stars ? 'on' : ''}" style="animation-delay:${.25 + i * .3}s">★</span>`).join('')}</div>
      <div class="muted">${t('s_' + sc.id)} · ${win ? t('sc_win_d', {d: dayN}) : t('sc_fail_d')}</div>
      <div class="row center">${win ? `<button class="btn green" onclick="document.getElementById('scenResult').style.display='none';paused=false">${t('sc_keep')}</button>` : `<button class="btn gold" onclick="startScenario('${sc.id}')">${t('sc_retry')}</button>`}
      <button class="btn ghost" onclick="document.getElementById('scenResult').style.display='none';openScenarios()">${t('sc_menu')}</button></div></div>`;
    m.style.display = 'flex'; paused = true;
    try{ Sound.play(win ? 'ach' : 'refund'); if(win && typeof celebrate === 'function') celebrate(stars * 2); }catch(e){}
    if(typeof checkAchievements === 'function') checkAchievements();
  }
  setInterval(() => { try{ scenTick(); }catch(e){} }, 500);

  // title-screen button
  const addTitleBtn = () => {
    const menu = document.getElementById('tsMenu'); if(!menu || menu.querySelector('.scBtn')) return;
    const nb = [...menu.querySelectorAll('.tsBtn')].find(b => /titleNew/.test(b.getAttribute('onclick') || ''));
    if(!nb) return;
    const b = document.createElement('button'); b.className = 'tsBtn scBtn'; b.innerHTML = `<b>${t('sc_btn')}</b>`; b.onclick = openScenarios;
    if(nb.disabled) b.disabled = true;
    nb.after(b);
  };
  const tsm = document.getElementById('tsMenu');
  if(tsm){ new MutationObserver(addTitleBtn).observe(tsm, {childList: true}); addTitleBtn(); }
  // pause menu button too
  const _openPause = typeof openPause === 'function' ? openPause : null;
  if(_openPause) openPause = function(){ _openPause.apply(this, arguments); const pb = document.getElementById('pauseBody') || document.querySelector('#pauseModal .mbox, #pauseModal > div'); if(pb && !pb.querySelector('.scBtn')){ const b = document.createElement('button'); b.className = 'tsBtn scBtn'; b.innerHTML = `<b>${t('sc_btn')}</b>`; b.onclick = () => { closePause(); openScenarios(); }; const last = pb.querySelector('.tsBtn:last-of-type'); (last ? last.before(b) : pb.appendChild(b)); } };

  // ---------------- achievements ----------------
  let arranged = false;
  const _applyLayout = applyLayout; applyLayout = function(){ if(S.ach && document.body.classList.contains('arranging')) arranged = true; return _applyLayout.apply(this, arguments); };
  const _rebuild = () => { arranged = true; };
  ACH.push(
    {id: 'arranger', icon: '✋', test: () => arranged},
    {id: 'scen1', icon: '🏁', test: () => Object.values(best()).some(v => v > 0)},
    {id: 'scen3', icon: '🌟', test: () => Object.values(best()).some(v => v >= 3)},
    {id: 'night', icon: '🦉', hidden: true, test: () => S.hour >= 3 && S.hour < 3.5 && S.money > 0},
    {id: 'broke', icon: '🕳️', hidden: true, test: () => { if(S.money < 0) S._wentNeg = true; return S._wentNeg && S.money > 1000; }},
    {id: 'hoarder', icon: '🧺', hidden: true, test: () => S.decor.length >= MAX_DECOR},
    {id: 'friend', icon: '🤝', test: () => !!(S.regulars && Object.values(S.regulars).some(r => r.lvl >= 3))},
  );
  window._arrangedPing = _rebuild;

  // Steam-style popup
  const popQ = []; let popOn = false;
  function achPop(a){
    popQ.push(a); if(popOn) return; next();
    function next(){
      const x = popQ.shift(); if(!x){ popOn = false; return; } popOn = true;
      const el = document.createElement('div'); el.className = 'achPop';
      el.innerHTML = `<div class="apIcon">${x.icon}</div><div><small>${t('ach_pop')}</small><b>${t('ach_' + x.id)}</b><span>${t('ach_' + x.id + '_d')}</span></div>`;
      document.body.appendChild(el);
      setTimeout(() => el.classList.add('out'), 4200);
      setTimeout(() => { el.remove(); next(); }, 4700);
    }
  }
  window.achPop = achPop;
  checkAchievements = function(){
    if(typeof S === 'undefined' || !S || !S.ach) return;
    for(const a of ACH){
      let ok = false; try{ ok = !S.ach[a.id] && a.test(); }catch(e){}
      if(ok){
        S.ach[a.id] = S.day;
        achPop(a); try{ Sound.play('ach'); }catch(e){}
        log(`${a.icon} ${t('ach_unlocked')}: ${t('ach_' + a.id)}`);
      }
    }
  };
  // Awards tab: progress, grid, hidden ones
  const _tabAwards = tabAwards;
  tabAwards = function(){
    const html = _tabAwards.apply(this, arguments);
    const got = ACH.filter(a => S.ach[a.id]).length, pct = Math.round(got / ACH.length * 100);
    const grid = ACH.map(a => {
      const has = S.ach[a.id], hid = a.hidden && !has;
      return `<div class="achTile ${has ? 'got' : ''}" title="${hid ? t('ach_hidden_d') : t('ach_' + a.id + '_d')}"><span class="ai">${has ? a.icon : hid ? '❔' : a.icon}</span>
        <b>${hid ? t('ach_hidden') : t('ach_' + a.id)}</b><small>${hid ? t('ach_hidden_d') : t('ach_' + a.id + '_d')}${has ? ' · ' + t('day') + ' ' + has : ''}</small></div>`;
    }).join('');
    const head = `<div class="achHead"><b>🏆 ${got}/${ACH.length}</b><div class="achBar"><i style="width:${pct}%"></i></div><span>${t('ach_pct', {p: pct})}</span></div>`;
    // swap the old list for the grid, keep the leaderboard column
    return html.replace(/<div class="muted" style="margin-bottom:6px">[\s\S]*?<\/div><div class="achs">[\s\S]*?<\/div><\/div>\s*<div class="card">/, `${head}<div class="achGrid">${grid}</div></div><div class="card">`);
  };
})();
