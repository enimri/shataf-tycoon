// ============================================================
//  ROUND 9 · PLAY
//  • neighbourhood requests board: regulars ask for an order by a day
//  • specialist courses: pick the trait a worker learns
//  • winter: snow days, burst-pipe emergencies, New Year lights
//  • sandbox tools: time, weather, season, crowds
// ============================================================
(function(){
  Object.assign(STR, {
    rq_title: ['📌 Neighbourhood requests', '📌 طلبات الحارة'],
    rq_d: ['Your regulars pin orders here. Have the stock on your shelves by the day and hand it over for a good price and a better name.', 'زباينك الدايمين بيعلقوا طلبياتهم هون. خلّي البضاعة على الرفوف قبل الموعد وسلّمها بسعر منيح وسمعة أحسن.'],
    rq_line: ['{n} × {p} by day {d}', '{n} × {p} قبل اليوم {d}'], rq_pay: ['Pays {p} · +★', 'بيدفع {p} · +★'],
    rq_give: ['Hand over', 'سلّم'], rq_need: ['Need {n} on the shelf', 'لازم {n} على الرف'], rq_none: ['No requests yet — they come in as your regulars get to know you.', 'ما في طلبات لسا — بتجي لما يتعرفوا عليك زباينك.'],
    rq_new: ['📌 {w} pinned a request: {n} × {p}', '📌 {w} علّق طلب: {n} × {p}'],
    rq_done: ['📌 {w} is delighted! +{p}', '📌 {w} مبسوط كتير! +{p}'], rq_late: ['📌 {w}\'s request ran out — they went elsewhere.', '📌 طلب {w} انتهى — راح لمحل ثاني.'],
    rq_msg_ok: ['Got it, thank you! You\'re the only shop I trust. 🙏', 'وصلت، يسلموا! انتو المحل الوحيد اللي بثق فيه. 🙏'],
    rq_msg_late: ['I waited, but I had to buy it somewhere else…', 'استنيت، بس اضطريت اشتري من محل ثاني…'],
    co_title: ['🎯 Specialist courses', '🎯 دورات تخصص'],
    co_d: ['{p}: the worker is away 3 days and comes back with the speciality you pick (and a level up).', '{p}: العامل بغيب 3 أيام وبرجع بالتخصص اللي اخترته (ومستوى أعلى).'],
    co_away: ['on a course', 'بدورة'], co_has: ['already', 'عنده'],
    co_log: ['{n} started a {x} course.', '{n} بلّش دورة {x}.'], co_done: ['🎯 {n} is now {x}!', '🎯 {n} صار {x}!'],
    wi_snow: ['❄️ Snow! Fewer shoppers, but pipes are freezing all over town.', '❄️ تلج! زباين أقل، بس المواسير عم تتجمد بكل البلد.'],
    wi_burst: ['🥶 Burst pipe at {c}\'s house! Emergency job — double pay.', '🥶 ماسورة مفقوعة عند {c}! شغلة طارئة — أجر مضاعف.'],
    wi_newyear: ['🎆 Happy New Year from the whole street!', '🎆 كل عام وانتو بخير من كل الحارة!'],
    sb_title: ['🧪 Sandbox tools', '🧪 أدوات الوضع الحر'], sb_time: ['Time', 'الوقت'], sb_freeze: ['Freeze time', 'وقّف الوقت'],
    sb_weather: ['Weather', 'الطقس'], sb_clear: ['Clear', 'صحو'], sb_rain: ['Rain', 'مطر'], sb_sand: ['Sandstorm', 'عاصفة رملية'], sb_snow: ['Snow', 'تلج'],
    sb_season: ['Season', 'الفصل'], sb_auto: ['Auto', 'تلقائي'], sb_crowd: ['Call a crowd', 'جيب زحمة'], sb_rep: ['5★ reputation', 'سمعة 5★'],
    sb_btn: ['🧪 Tools', '🧪 أدوات'],
  });
  const nm = r => r.name[L()];
  const known = () => KINDS.filter(k => S.factories[factoryOf(k)].owned);

  // ================= requests board =================
  const rq = () => (S.req = S.req || {list: [], next: 0, done: 0});
  function newRequest(){
    const R = window.REGULARS; if(!R) return;
    const busy = new Set(rq().list.map(x => x.who));
    const free = R.filter(r => !busy.has(r.id)); if(!free.length) return;
    const r = pick(free), ks = known(), k = r.k && ks.includes(r.k) && Math.random() < .6 ? r.k : pick(ks);
    const n = {basic: 3 + Math.floor(Math.random() * 6), chrome: 2 + Math.floor(Math.random() * 4), gold: 1 + Math.floor(Math.random() * 3), smart: 1 + Math.floor(Math.random() * 2)}[k];
    const pay = Math.round(S.market[k] * n * (1.25 + Math.random() * .2));
    rq().list.push({id: ++rq().next, who: r.id, k, n, due: S.day + 2 + Math.floor(Math.random() * 3), pay});
    toast(t('rq_new', {w: r.icon + ' ' + nm(r), n, p: t('ps_' + k)}));
  }
  window.giveRequest = id => {
    const list = rq().list, i = list.findIndex(x => x.id === id); if(i < 0) return;
    const q = list[i]; if(S.store[q.k] < q.n) return;
    S.store[q.k] -= q.n; S.money += q.pay; S.earned += q.pay; S.sold += q.n; S.rep = clamp(S.rep + .08, 1, 5);
    list.splice(i, 1); rq().done++;
    const r = window.REGULARS.find(x => x.id === q.who);
    toast(t('rq_done', {w: r ? r.icon + ' ' + nm(r) : '', p: fmt(q.pay)})); try{ Sound.play('cash'); }catch(e){}
    if(typeof msg === 'function' && r) try{ msg('reg', 'rq_msg_ok', {}); }catch(e){}
    if(typeof renderAll === 'function') renderAll();
  };
  function requestsCard(){
    const list = rq().list;
    const rows = list.map(q => {
      const r = (window.REGULARS || []).find(x => x.id === q.who) || {icon: '🙂', name: ['?', '?']};
      const ok = S.store[q.k] >= q.n, left = q.due - S.day;
      return `<div class="rqRow ${left <= 0 ? 'urgent' : ''}"><div class="rqWho">${r.icon}</div><div class="grow"><b>${nm(r)}</b>
        <div>${t('rq_line', {n: q.n, p: t('ps_' + q.k), d: q.due})}</div><small class="muted">${t('rq_pay', {p: fmt(q.pay)})}</small></div>
        ${ok ? btn(t('rq_give'), `giveRequest(${q.id})`, undefined, 'green') : `<small class="muted">${t('rq_need', {n: q.n})}</small>`}</div>`;
    }).join('');
    return `<div class="card rqCard"><b>${t('rq_title')}</b><div class="muted">${t('rq_d')}</div>${rows || `<div class="muted rqEmpty">${t('rq_none')}</div>`}</div>`;
  }
  const _tabDeals = tabDeals;
  tabDeals = function(){ return requestsCard() + _tabDeals.apply(this, arguments); };

  // ================= specialist courses =================
  const COURSE = 400, TRAITS = ['fast', 'careful', 'tough'], TICON = {fast: '⚡', careful: '🎯', tough: '💪'};
  window.startCourse = (fi, wi, tr) => {
    const w = S.factories[fi].workers[wi]; if(!w || w.training || !TRAITS.includes(tr) || !spend(COURSE)) return;
    w.training = 3; w.course = tr;
    log(t('co_log', {n: WORKER_NAMES[w.n][L()], x: t('trait_' + tr)}));
    if(typeof renderAll === 'function') renderAll();
  };
  const _staff = EXTRA_TABS.staff;
  EXTRA_TABS.staff = function(){
    const rows = S.factories.map((f, fi) => f.owned ? f.workers.map((w, wi) => {
      const name = WORKER_NAMES[w.n][L()];
      const has = w.trait && w.trait !== 'none' ? `<small class="muted">${t('co_has')} ${TICON[w.trait] || ''} ${t('trait_' + w.trait)}</small>` : '';
      return `<div class="row between coRow"><span>${name} <small class="muted">· ${t('f' + (fi + 1))}</small> ${has}</span>
        ${w.training ? `<span class="tag">🎓 ${w.course ? t('co_away') : t('in_training', {d: w.training})}</span>` :
          `<span>${TRAITS.filter(x => x !== w.trait).map(x => btn(TICON[x] + ' ' + t('trait_' + x), `startCourse(${fi},${wi},'${x}')`, COURSE, 'ghost small2')).join('')}</span>`}</div>`;
    }).join('') : '').join('');
    return _staff.apply(this, arguments) + card(t('co_title'), `<div class="muted">${t('co_d', {p: fmt(COURSE)})}</div>${rows}`);
  };

  // ================= day end: requests, courses, snow =================
  const _eod = endOfDay;
  endOfDay = function(){
    _eod.apply(this, arguments);
    // courses: once training is over, the worker gets the speciality
    S.factories.forEach(f => f.workers.forEach(w => {
      if(w.course && !w.training){ w.trait = w.course; toast(t('co_done', {n: WORKER_NAMES[w.n][L()], x: TICON[w.course] + ' ' + t('trait_' + w.course)})); delete w.course; }
    }));
    // requests: late ones leave, new ones arrive
    const late = rq().list.filter(q => S.day > q.due);
    late.forEach(q => { const r = window.REGULARS && REGULARS.find(x => x.id === q.who); toast(t('rq_late', {w: r ? nm(r) : ''}), true); S.rep = clamp(S.rep - .05, 1, 5); try{ msg('reg', 'rq_msg_late', {}); }catch(e){} });
    rq().list = rq().list.filter(q => S.day <= q.due);
    // winter: a rainy winter day may turn to snow
    S.snow = season() === 'winter' && weather() === 'rain' && Math.random() < .55;
    if(S.snow) toast(t('wi_snow'));
    // New Year: the first day of winter after the autumn
    if(season() === 'winter' && seasonOf(S.day - 1) !== 'winter' && S.mode !== 'duel'){ toast(t('wi_newyear')); try{ celebrate(8); }catch(e){} }
  };

  // ================= hourly: new requests, burst pipes =================
  let lastHour = -1;
  function hourly(){
    const h = Math.floor(S.hour); if(h === lastHour) return; lastHour = h;
    if(paused || typeof isOpen !== 'function' || !isOpen()) return;
    if(S.day >= 3 && rq().list.length < 3 && Math.random() < .07) newRequest();
    if(season() === 'winter' && !S.job && Math.random() < (S.snow ? .2 : .07)){
      const ks = KINDS.filter(k => S.store[k] > 0);
      if(ks.length){
        const k = pick(ks);
        S.job = {c: Math.floor(Math.random() * HOME_CLIENTS.length), kind: k, labor: {basic: 20, chrome: 30, gold: 50, smart: 80}[k] * 2, expires: absTime() + 2, burst: true};
        toast(t('wi_burst', {c: homeName(S.job.c)}));
        if(typeof onNewOffer === 'function') onNewOffer();
      }
    }
  }

  // snow keeps people at home
  const _cm = computeMods;
  computeMods = function(){ _cm.apply(this, arguments); if(S.snow && weather() === 'rain') MOD.ped *= .7; };

  // ================= sandbox tools =================
  const _seasonOf = seasonOf;
  seasonOf = function(day){ return S && S.mode === 'sandbox' && S.sbSeason && day === S.day ? S.sbSeason : _seasonOf.apply(this, arguments); };
  function setWeather(w){
    S.events = S.events.filter(e => e.id !== 'rain' && e.id !== 'sand');
    if(w === 'rain' || w === 'snow') S.events.push({id: 'rain', days: 2});
    if(w === 'sand') S.events.push({id: 'sand', days: 2});
    S.snow = w === 'snow';
  }
  window.sbSet = (k, v) => {
    if(S.mode !== 'sandbox') return;
    if(k === 'hour') S.hour = +v;
    if(k === 'freeze') S.sbFreeze = !S.sbFreeze;
    if(k === 'weather') setWeather(v);
    if(k === 'season') S.sbSeason = v || null;
    if(k === 'crowd') for(let i = 0; i < 14; i++) try{ spawnPedestrian(); }catch(e){}
    if(k === 'rep') S.rep = 5;
    openSandbox();
  };
  window.openSandbox = () => {
    let m = document.getElementById('sbModal');
    if(!m){ m = document.createElement('div'); m.id = 'sbModal'; m.className = 'modal'; m.innerHTML = '<div class="mbox"></div>'; document.body.appendChild(m); m.addEventListener('click', e => { if(e.target === m) m.style.display = 'none'; }); }
    const w = S.snow && weather() === 'rain' ? 'snow' : weather(), se = S.sbSeason || '';
    const pickRow = (key, opts, cur) => opts.map(([v, label]) => `<button class="btn ${cur === v ? 'gold' : 'ghost'} small2" onclick="sbSet('${key}','${v}')">${label}</button>`).join('');
    m.querySelector('.mbox').innerHTML = `<h2>${t('sb_title')}</h2>
      <div class="sbRow"><span>${t('sb_time')} <b id="sbHour">${String(Math.floor(S.hour)).padStart(2, '0')}:00</b></span>
        <input type="range" min="0" max="23.5" step=".5" value="${S.hour}" oninput="S.hour=+this.value;S._sbHour=S.hour;document.getElementById('sbHour').textContent=String(Math.floor(this.value)).padStart(2,'0')+':00'">
        <button class="btn ${S.sbFreeze ? 'gold' : 'ghost'} small2" onclick="sbSet('freeze')">⏸ ${t('sb_freeze')}</button></div>
      <div class="sbRow"><span>${t('sb_weather')}</span><div>${pickRow('weather', [['clear', '☀️ ' + t('sb_clear')], ['rain', '🌧️ ' + t('sb_rain')], ['snow', '❄️ ' + t('sb_snow')], ['sand', '🌪️ ' + t('sb_sand')]], w)}</div></div>
      <div class="sbRow"><span>${t('sb_season')}</span><div>${pickRow('season', [['', t('sb_auto')], ['spring', t('season_spring')], ['summer', t('season_summer')], ['autumn', t('season_autumn')], ['winter', t('season_winter')], ['ramadan', t('season_ramadan')]], se)}</div></div>
      <div class="row center"><button class="btn green" onclick="sbSet('crowd')">👥 ${t('sb_crowd')}</button><button class="btn ghost" onclick="sbSet('rep')">⭐ ${t('sb_rep')}</button>
        <button class="btn ghost" onclick="document.getElementById('sbModal').style.display='none'">${t('close')}</button></div>`;
    m.style.display = 'flex';
  };
  let sbChip = null;
  function sandboxTick(){
    if(S.mode !== 'sandbox'){ if(sbChip) sbChip.style.display = 'none'; return; }
    if(!sbChip){ sbChip = document.createElement('div'); sbChip.className = 'chip sbChip'; sbChip.onclick = () => openSandbox(); (document.getElementById('alerts') || document.body).prepend(sbChip); }
    sbChip.style.display = ''; const txt = t('sb_btn'); if(sbChip.textContent !== txt) sbChip.textContent = txt;
    if(S.sbFreeze){ if(S._sbHour === undefined) S._sbHour = S.hour; S.hour = S._sbHour; } else delete S._sbHour;
  }
  // moving the slider while frozen should stick
  const _sbSet = window.sbSet;
  window.sbSet = (k, v) => { delete S._sbHour; _sbSet(k, v); };

  // ================= 3D: snow and New Year lights =================
  let A, snow = null, rainMesh = null, lights = null, bulbs = [];
  function build3d(){
    A = W3.api; const {THREE, scene} = A;
    A.scene.traverse(o => { if(o.isLineSegments && o.material && o.material.color && o.material.color.getHex() === 0xaec6dc) rainMesh = o; });
    const N = 3000, pos = new Float32Array(N * 3), spd = new Float32Array(N);
    for(let i = 0; i < N; i++){ pos.set([-70 + Math.random() * 125, Math.random() * 26, -16 + Math.random() * 40], i * 3); spd[i] = .8 + Math.random() * .9; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    snow = new THREE.Points(g, new THREE.PointsMaterial({color: 0xffffff, size: .16, transparent: true, opacity: .9, depthWrite: false}));
    snow.userData.spd = spd; snow.visible = false; scene.add(snow);
    // New Year lights: strings of bulbs along the sidewalk, sagging between poles
    lights = new THREE.Group(); scene.add(lights);
    const cols = [0xff5252, 0xffd740, 0x69f0ae, 0x40c4ff, 0xe040fb];
    const geo = new THREE.SphereGeometry(.11, 8, 6);
    const mats = cols.map(c => new THREE.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: .4}));
    lights.userData.mats = mats;
    for(let x = -62; x < 50; x += 6){
      for(let i = 0; i <= 12; i++){
        const f = i / 12, bx = x + f * 6, by = 5.6 - Math.sin(f * Math.PI) * .7;
        const b = new THREE.Mesh(geo, mats[(i + x + 65) % mats.length]); b.position.set(bx, by, 5.5); lights.add(b);
      }
    }
    lights.visible = false;
    W3.hooks.push(tick3d);
  }
  function tick3d(dt, tnow){
    const winter = season() === 'winter';
    lights.visible = winter;
    if(winter){ const dk = A.darkness(S.hour); lights.userData.mats.forEach((m, i) => m.emissiveIntensity = .3 + .8 * dk * (.6 + .4 * Math.sin(tnow * 3 + i * 1.3))); }
    const snowing = !!S.snow && weather() === 'rain';
    snow.visible = snowing;
    if(snowing){
      if(rainMesh) rainMesh.visible = false;
      const p = snow.geometry.attributes.position.array, sp = snow.userData.spd;
      for(let i = 0; i < sp.length; i++){
        p[i * 3 + 1] -= sp[i] * dt * 2.2; p[i * 3] += Math.sin(tnow + i) * dt * .3;
        if(p[i * 3 + 1] < Roofs.at(p[i * 3], p[i * 3 + 2])) p[i * 3 + 1] = 26;
      }
      snow.geometry.attributes.position.needsUpdate = true;
    }
    hourly(); sandboxTick();
  }
  const _start = startGame;
  startGame = function(){ _start.apply(this, arguments); try{ build3d(); }catch(e){ console.warn('r9 play', e); } };
})();
