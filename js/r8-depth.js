// ============================================================
//  ROUND 8 · DEEPER SYSTEMS
//  • Designer 2.0: valve + finish parts, a catalogue of past models you
//    can relaunch for half price, and your model on show in the store
//  • Abu Karim has a personality: price wars, poaching your workers,
//    fake reviews — and you can answer back
//  • Branches have their own crowds (bargain hunters, office workers,
//    families, tourists…), a focus product and an optional manager
// ============================================================
(function(){
  Object.assign(STR, {
    d_valve: ['Valve', 'الصمام'], vl_basic: ['Basic', 'عادي'], vl_ceramic: ['Ceramic (drip-free)', 'سيراميك (بدون تنقيط)'], vl_thermo: ['Thermostatic', 'حراري'],
    d_finish: ['Finish', 'التشطيب'], fn_gloss: ['Gloss', 'لامع'], fn_matte: ['Matte', 'مطفي'], fn_brushed: ['Brushed', 'مصقول'],
    d_lib: ['📚 Your catalogue', '📚 كتالوجك'], d_lib_d: ['Every model you launched. Bring one back for half price.', 'كل موديل أطلقته. رجّع واحد بنص السعر.'],
    d_relaunch: ['Relaunch {p}', 'أعد الإطلاق {p}'], d_live: ['On sale', 'معروض'], d_empty: ['Launch your first model to start the catalogue.', 'أطلق أول موديل عشان يبلّش الكتالوج.'],
    // rival
    rv_title: ['🧔 Abu Karim', '🧔 أبو كريم'], rv_mood: ['Attitude', 'المزاج'],
    rv_m0: ['Relaxed', 'رايق'], rv_m1: ['Annoyed', 'منزعج'], rv_m2: ['Furious', 'معصّب'],
    rv_q0: ['"There\'s room on this street for two shops… for now."', '"الشارع بيساع محلين… هلأ."'],
    rv_q1: ['"Your little shop is stealing my customers, habibi."', '"محلك الصغير عم يسرق زبايني يا حبيبي."'],
    rv_q2: ['"I will bury your shataf business!"', '"رح أدفن شغل الشطافات تبعك!"'],
    rv_war: ['💥 Price war! Abu Karim cut his prices 20% for {d} days.', '💥 حرب أسعار! أبو كريم نزّل أسعاره 20% لمدة {d} أيام.'],
    rv_poach: ['🕵️ Abu Karim is trying to hire {n} from {f}!', '🕵️ أبو كريم بيحاول يوظّف {n} من {f}!'],
    rv_fake: ['📝 Fake 1-star reviews about your shop are spreading.', '📝 تقييمات نجمة وحدة مزيفة عن محلك عم تنتشر.'],
    rv_a_war: ['Match with a sale', 'ردّ بتخفيضات'], rv_a_war_d: ['Promote for 3 days: the war hurts you half as much', 'عروض لـ3 أيام: الحرب بتضرّك النص'],
    rv_a_poach: ['Retention bonus', 'مكافأة بقاء'], rv_a_poach_d: ['Pay {n} to stay (+mood)', 'ادفع لـ{n} ليبقى (+مزاج)'],
    rv_a_fake: ['Hire a lawyer', 'وظّف محامي'], rv_a_fake_d: ['Get the reviews removed', 'شيل التقييمات'],
    rv_lost: ['😢 {n} left to work for Abu Karim.', '😢 {n} راح يشتغل عند أبو كريم.'], rv_kept: ['🤝 {n} stays with you.', '🤝 {n} باقي معك.'],
    rv_fake_hit: ['The fake reviews hurt your rating.', 'التقييمات المزيفة أضرّت تقييمك.'], rv_fake_gone: ['⚖️ The fake reviews were taken down.', '⚖️ انشالت التقييمات المزيفة.'],
    rv_none: ['Abu Karim is quiet… for now.', 'أبو كريم ساكت… هلأ.'], rv_days: ['{d} days left', 'باقي {d} أيام'],
    // branches
    bc_title: ['🏬 Branch crowds', '🏬 زباين الفروع'], bc_d: ['Each neighbourhood shops differently. Pick a focus product and hire a manager.', 'كل حي بيتسوق بطريقة. اختار منتج تركيز ووظّف مدير.'],
    bc_none: ['Open a branch in the City tab to see its crowd.', 'افتح فرع من تبويب المدينة عشان تشوف زباينه.'],
    cr_bargain: ['Bargain hunters', 'صيّادين العروض'], cr_office: ['Office workers', 'موظفين'], cr_family: ['Families', 'عائلات'], cr_shopper: ['Mall shoppers', 'متسوقين'], cr_tourist: ['Tourists', 'سيّاح'],
    bc_focus: ['Focus', 'تركيز'], bc_mgr: ['Manager', 'مدير'], bc_hire: ['Hire {p}/day', 'وظّف {p}/يوم'], bc_fire: ['Let go', 'استغنِ'],
    bc_mgr_d: ['+20% sales there', '+20% مبيعات هناك'], bc_sens: ['Price-sensitive', 'حسّاسين للسعر'], bc_rich: ['Big spenders', 'بيصرفوا كثير'],
  });

  // ================= designer 2.0 =================
  const VALVE = {basic: [1, 1, 1], ceramic: [1.12, 1.04, .8], thermo: [1.3, 1.1, .9]};     // cost, appeal, breaks
  const FINISH = {gloss: [1, 1], matte: [1.03, 1.03], brushed: [1.08, 1.06]};               // cost, appeal
  const _mods = computeMods;
  computeMods = function(){
    _mods.apply(this, arguments);
    const d = S.design; if(!d) return;
    const v = VALVE[d.valve] || VALVE.basic, f = FINISH[d.finish] || FINISH.gloss, k = d.base, m = MOD;
    m.material[k] *= v[0] * f[0]; m.willingK[k] = (m.willingK[k] || 1) * v[1] * f[1]; m.breakRate *= 1 + (v[2] - 1) * .5;
  };
  const _launch = launchDesign;
  launchDesign = function(d){
    const ok = _launch.apply(this, arguments);
    if(ok){ S.designLib = S.designLib || []; const c = Object.assign({}, d); S.designLib = [c, ...S.designLib.filter(x => x.name !== c.name)].slice(0, 6); }
    return ok;
  };
  window.relaunchDesign = i => {
    const d = (S.designLib || [])[i]; if(!d || !spend(Math.round(DESIGN_COST / 2))) return;
    S.design = Object.assign({}, d); toast('🎨 ' + t('log_design', {n: d.name})); renderAll();
  };
  if(EXTRA_TABS.design){
    const _design = EXTRA_TABS.design;
    EXTRA_TABS.design = function(){
      if(typeof draft !== 'undefined'){ draft.valve = draft.valve || 'basic'; draft.finish = draft.finish || 'gloss'; }
      let html = _design.apply(this, arguments);
      const d = draft;
      const opt = (key, list, lab) => `<div class="row">${list.map(v => `<button class="btn ${d[key] === v ? 'green' : 'ghost'}" onclick="draft.${key}='${v}';renderTab(true)">${lab(v)}</button>`).join('')}</div>`;
      const v = VALVE[d.valve], f = FINISH[d.finish];
      const extra = `<h3>${t('d_valve')}</h3>${opt('valve', Object.keys(VALVE), x => t('vl_' + x))}<h3>${t('d_finish')}</h3>${opt('finish', Object.keys(FINISH), x => t('fn_' + x))}
        <div class="muted">🧩 ${t('appeal')} ×${(v[1] * f[1]).toFixed(2)} · ${t('unit_cost')} ×${(v[0] * f[0]).toFixed(2)}</div>`;
      html = html.replace('</div>\n      <div><div class="card center-c">', extra + '</div>\n      <div><div class="card center-c">');
      const lib = S.designLib || [];
      const libC = `<div class="card"><b>${t('d_lib')}</b><div class="muted">${t('d_lib_d')}</div>${lib.length ? lib.map((x, i) => {
        const live = S.design && S.design.name === x.name;
        return `<div class="row between libRow"><span><span class="sw" style="background:${COLOR_HEX[x.color] || '#ccc'}"></span><b>${x.name}</b> <small class="muted">${t('p_' + x.base)} · ${t('nz_' + x.nozzle)} · ${t('vl_' + (x.valve || 'basic'))}</small></span>
          ${live ? `<span class="tag green">${t('d_live')}</span>` : btn(t('d_relaunch', {p: fmt(Math.round(DESIGN_COST / 2))}), `relaunchDesign(${i})`, Math.round(DESIGN_COST / 2), 'ghost')}</div>`;
      }).join('') : `<div class="muted">${t('d_empty')}</div>`}</div>`;
      return html.replace(/<\/div><\/div>$/, libC + '</div></div>');
    };
  }

  // ================= Abu Karim's personality =================
  const ens = () => { S.rv8 = S.rv8 || {anger: 0, war: 0, warSaved: null, promo: 0, poach: null, fake: null, cool: 2}; return S.rv8; };
  const _eod = endOfDay;
  endOfDay = function(){
    const r = typeof S !== 'undefined' && S ? ens() : null;
    _eod.apply(this, arguments);
    if(!r || !rivalActive()) return;
    // how angry is he? depends on how much you're winning
    const winning = S.rival.strength < .3 || S.price.basic < S.rival.price.basic;
    r.anger = clamp(r.anger + (winning ? .12 : -.05) + (S.rep >= 4 ? .05 : 0), 0, 1);
    // price war ticking down
    if(r.war > 0){ r.war--; if(!r.war && r.warSaved){ S.rival.price = Object.assign({}, r.warSaved); r.warSaved = null; } }
    if(r.promo > 0) r.promo--;
    // a poach offer expires: the worker leaves
    if(r.poach){
      const f = S.factories[r.poach.fi], w = f && f.workers[r.poach.k];
      if(w && w.n === r.poach.n){ f.workers.splice(r.poach.k, 1); toast(t('rv_lost', {n: WORKER_NAMES[w.n][L()]}), true); log(t('rv_lost', {n: WORKER_NAMES[w.n][L()]})); }
      r.poach = null;
    }
    // fake reviews unanswered: rating drops
    if(r.fake){ r.fake.days--; if(r.fake.days <= 0){ S.rep = clamp(S.rep - .25, 1, 5); log('📝 ' + t('rv_fake_hit')); r.fake = null; } }
    // a new move
    if(r.cool > 0){ r.cool--; return; }
    if(Math.random() > .25 + r.anger * .4) return;
    const moves = [];
    if(!r.war) moves.push('war');
    if(!r.poach){ const cands = []; S.factories.forEach((f, fi) => f.owned && f.workers.forEach((w, k) => { if(w.mood < 60 && f.workers.length > 1) cands.push({fi, k, n: w.n}); })); if(cands.length) moves.push(['poach', cands]); }
    if(!r.fake && S.rep >= 3) moves.push('fake');
    if(!moves.length) return;
    const mv = moves[Math.floor(Math.random() * moves.length)];
    r.cool = 2 + Math.floor(Math.random() * 3);
    if(mv === 'war'){
      r.war = 3; r.warSaved = Object.assign({}, S.rival.price);
      for(const k in S.rival.price) S.rival.price[k] = +(S.rival.price[k] * (r.promo ? .9 : .8)).toFixed(2);
      toast(t('rv_war', {d: 3}), true); msg('rival', 'rv_war', {d: 3});
    } else if(mv === 'fake'){
      r.fake = {days: 2}; toast(t('rv_fake'), true); msg('rival', 'rv_fake');
    } else {
      const c = mv[1][Math.floor(Math.random() * mv[1].length)];
      r.poach = c; const nm = WORKER_NAMES[c.n][L()];
      toast(t('rv_poach', {n: nm, f: t('f' + (c.fi + 1))}), true); msg('rival', 'rv_poach', {n: nm, f: t('f' + (c.fi + 1))});
    }
  };
  window.rvAnswer = kind => {
    const r = ens();
    if(kind === 'war' && r.war && !r.promo && spend(300)){
      r.promo = 3; if(r.warSaved) for(const k in S.rival.price) S.rival.price[k] = +(r.warSaved[k] * .9).toFixed(2);
    } else if(kind === 'poach' && r.poach && spend(150)){
      const w = S.factories[r.poach.fi].workers[r.poach.k]; if(w){ w.mood = clamp(w.mood + 30, 0, 100); toast(t('rv_kept', {n: WORKER_NAMES[w.n][L()]})); }
      r.poach = null;
    } else if(kind === 'fake' && r.fake && spend(400)){
      r.fake = null; toast(t('rv_fake_gone')); r.anger = clamp(r.anger - .1, 0, 1);
    }
    renderAll();
  };
  const _tabRival = tabRival;
  tabRival = function(){
    const html = _tabRival.apply(this, arguments);
    if(!S.rival.open || S.rival.bought) return html;
    const r = ens(), lv = r.anger > .66 ? 2 : r.anger > .33 ? 1 : 0;
    const act = (k, on, title, d, cost) => on ? `<div class="rvAct"><div><b>${title}</b><div class="muted">${d}</div></div>${btn(fmt(cost), `rvAnswer('${k}')`, cost, 'gold')}</div>` : '';
    const pw = r.poach && S.factories[r.poach.fi].workers[r.poach.k];
    const threats = [
      r.war ? `<div class="rvThreat">${t('rv_war', {d: r.war})}${r.promo ? ' · ✅' : ''}</div>` + act('war', !r.promo, t('rv_a_war'), t('rv_a_war_d'), 300) : '',
      pw ? `<div class="rvThreat">${t('rv_poach', {n: WORKER_NAMES[pw.n][L()], f: t('f' + (r.poach.fi + 1))})}</div>` + act('poach', true, t('rv_a_poach'), t('rv_a_poach_d', {n: WORKER_NAMES[pw.n][L()]}), 150) : '',
      r.fake ? `<div class="rvThreat">${t('rv_fake')} · ${t('rv_days', {d: r.fake.days})}</div>` + act('fake', true, t('rv_a_fake'), t('rv_a_fake_d'), 400) : '',
    ].join('');
    const card = `<div class="card rvCard"><div class="row between"><b>${t('rv_title')}</b><span class="tag ${lv === 2 ? 'red' : lv === 1 ? 'gold' : 'green'}">${t('rv_m' + lv)}</span></div>
      <div class="rvQuote">${t('rv_q' + lv)}</div><div class="muted">${t('rv_mood')}</div><div class="bar"><i style="width:${Math.round(r.anger * 100)}%;background:${lv === 2 ? '#c62828' : lv === 1 ? '#e0a526' : '#1e9e5e'}"></i></div>
      ${threats || `<div class="muted" style="margin-top:6px">${t('rv_none')}</div>`}</div>`;
    return card + html;
  };

  // ================= branch crowds =================
  const CROWD = {
    souq:     {c: 'bargain', icon: '🧺', mix: {basic: .78, chrome: .17, gold: .03, smart: .02}, sens: 1.4},
    downtown: {c: 'office',  icon: '💼', mix: {basic: .45, chrome: .4, gold: .08, smart: .07}, sens: 1},
    newcity:  {c: 'family',  icon: '👨‍👩‍👧', mix: {basic: .5, chrome: .32, gold: .12, smart: .06}, sens: 1.1},
    mall:     {c: 'shopper', icon: '🛍️', mix: {basic: .35, chrome: .35, gold: .2, smart: .1}, sens: .9},
    airport:  {c: 'tourist', icon: '✈️', mix: {basic: .2, chrome: .3, gold: .3, smart: .2}, sens: .6},
  };
  const MGR_WAGE = 40;
  const br = () => { S.br8 = S.br8 || {focus: {}, mgr: {}}; return S.br8; };
  branchSales = function(){
    const own = BRANCHES.filter(b => S.branches[b.id]);
    const open = [...own, ...(S.rival.bought ? [OUTLET] : [])];
    if(!open.length) return 0;
    const g = (S.rep / 3) * (hasEvent('eid') ? 1.5 : 1) * (weather() === 'clear' ? 1 : 0.7);
    const B = br();
    const wants = open.map(b => b.demand * g * (B.mgr[b.id] ? 1.2 : 1));
    const total = wants.reduce((a, x) => a + x, 0), cap = S.trucks * TRUCK_CAP, scale = total > cap ? cap / total : 1;
    let revenue = 0, sold = 0;
    open.forEach((b, i) => {
      const cr = CROWD[b.id] || {mix: {basic: .6, chrome: .25, gold: .1, smart: .05}, sens: 1};
      const units = Math.floor(wants[i] * scale);
      const mix = Object.assign({}, cr.mix), fk = B.focus[b.id];
      if(fk && mix[fk] !== undefined){ mix[fk] *= 1.6; const s = Object.values(mix).reduce((a, x) => a + x, 0); for(const k in mix) mix[k] /= s; }
      for(const k of KINDS){
        const f = S.factories[factoryOf(k)];
        // same curve as before (0.6 at market price), steeper for bargain hunters, flatter for tourists
        const pf = clamp(.6 - (S.price[k] / S.market[k] - 1) * cr.sens, .15, 1);
        const n = Math.min(Math.floor(units * mix[k] * pf), f.storage[k] || 0);
        if(n > 0){ f.storage[k] -= n; revenue += n * S.price[k]; sold += n; }
      }
    });
    S.money += revenue; S.earned += revenue; S.today.branch += revenue; S.sold += sold;
    if(open.length && !S.trucks) log(t('log_no_trucks'));
    else if(revenue) log(t('log_branch_sales', {n: sold, r: fmt(revenue)}));
    // managers' wages
    const mg = own.filter(b => B.mgr[b.id]).length;
    if(mg){ S.money -= mg * MGR_WAGE; if(S.today.wages !== undefined) S.today.wages += mg * MGR_WAGE; }
    return revenue;
  };
  window.brFocus = (id, k) => { const B = br(); B.focus[id] = B.focus[id] === k ? null : k; renderAll(); };
  window.brMgr = id => { const B = br(); B.mgr[id] = !B.mgr[id]; renderAll(); };
  const _tabCity = tabCity;
  tabCity = function(){
    const html = _tabCity.apply(this, arguments);
    const own = BRANCHES.filter(b => S.branches[b.id]), B = br();
    const made = KINDS.filter(k => S.factories[factoryOf(k)].owned);
    const rows = own.map(b => {
      const cr = CROWD[b.id]; if(!cr) return '';
      return `<div class="bcRow"><div class="row between"><b>${cr.icon} ${t('br_' + b.id)}</b><small class="muted">${t('cr_' + cr.c)} · ${cr.sens > 1 ? t('bc_sens') : cr.sens < .8 ? t('bc_rich') : ''}</small></div>
        <div class="row"><small class="muted">${t('bc_focus')}:</small>${made.map(k => `<button class="btn small2 ${B.focus[b.id] === k ? 'green' : 'ghost'}" onclick="brFocus('${b.id}','${k}')">${t('ps_' + k)}</button>`).join('')}</div>
        <div class="row between"><small class="muted">👔 ${t('bc_mgr')} · ${t('bc_mgr_d')}</small><button class="btn small2 ${B.mgr[b.id] ? 'ghost' : 'gold'}" onclick="brMgr('${b.id}')">${B.mgr[b.id] ? t('bc_fire') : t('bc_hire', {p: fmt(MGR_WAGE)})}</button></div></div>`;
    }).join('');
    return `<div class="card bcCard"><b>${t('bc_title')}</b><div class="muted">${t('bc_d')}</div>${rows || `<div class="muted">${t('bc_none')}</div>`}</div>` + html;
  };

  // ================= your model on show in the store =================
  function showcase(){
    const A = W3.api, T = A.THREE;
    const g = new T.Group(); g.position.set(A.SX1 - 2.2, 0, -1.9); A.store.add(g);
    A.box(1.1, .9, 1.1, '#eceff1', 0, .65, 0, g);
    const glass = new T.Mesh(new T.BoxGeometry(1, 1.1, 1), new T.MeshStandardMaterial({color: 0xe3f2fd, transparent: true, opacity: .18, roughness: .05}));
    glass.position.y = 1.65; g.add(glass);
    const tag = A.label(384, 96, 1.4, .35); tag.mesh.position.set(0, .7, .56); g.add(tag.mesh);
    const spot = new T.PointLight(0xffffff, 0, 3, 2); spot.position.set(0, 2.6, .3); g.add(spot);
    let model = null, key = '';
    W3.hooks.push((dt, tnow) => {
      const d = S.design;
      g.visible = !!d;
      if(!d) return;
      const k = d.base + d.color + d.name;
      if(k !== key){
        key = k; if(model) g.remove(model);
        model = W3.makeShataf ? W3.makeShataf(d.base, 1.5) : new T.Group();
        const col = new T.Color(COLOR_HEX[d.color] || '#ffffff');
        model.traverse(o => { if(o.isMesh && o.material && o.material.color){ const hsl = {}; o.material.color.getHSL(hsl); if(hsl.l > .55){ o.material = o.material.clone(); o.material.color.copy(col); } } });
        model.position.y = 1.2; g.add(model);
        tag.set(k + S.lang, (x, w, hh) => A.textFill(x, w, hh, '✨ ' + d.name, 'bold 44px system-ui', '#3a2200', '#ffc83d'));
      }
      model.rotation.y = tnow * .8;
      spot.intensity = .8 + A.darkness(S.hour) * 1.5;
    });
  }
  const _start = startGame;
  startGame = function(){ _start.apply(this, arguments); try{ showcase(); }catch(e){ console.warn('showcase', e); } };
})();
