// ============================================================
//  ROUND 8 · A LIVING CITY
//  • regular customers with names who come back, remember your prices
//    and send reviews to your phone
//  • factory workers who fetch boxes, take tea breaks, and cheer
//    when you give them a bonus
//  • city rhythm: sunset call to prayer, Friday crowds after Jumu'ah,
//    an empty street at 3 am, a night café across the road
//  • weather that matters: rain brings plumbers buying for leak repairs,
//    sandstorms bring a yellow haze (and dirty floors)
// ============================================================
(function(){
  Object.assign(STR, {
    from_reg: ['Regular customer', 'زبون دائم'],
    reg_lvl0: ['New face', 'وجه جديد'], reg_lvl1: ['Comes back', 'بيرجع'], reg_lvl2: ['Loyal', 'وفي'], reg_lvl3: ['Friend', 'صاحب'],
    reg_visits: ['Visit #{n} · mood {m}%', 'زيارة رقم {n} · المزاج {m}%'],
    reg_pricier: ['{n}: "You raised your prices!"', '{n}: "غلّيت الأسعار!"'], reg_cheaper: ['{n}: "Cheaper than last time 😊"', '{n}: "أرخص من المرة الماضية 😊"'],
    rv_great: ['⭐⭐⭐⭐⭐ "{n} here — best shataf shop in town. See you next week!"', '⭐⭐⭐⭐⭐ "معك {n} — أحسن محل شطافات بالبلد. بشوفك الأسبوع الجاي!"'],
    rv_ok: ['⭐⭐⭐ "{n}: decent, but I remember when it was cheaper."', '⭐⭐⭐ "{n}: منيح، بس بتذكر لما كان أرخص."'],
    rv_bad: ['⭐ "{n}: prices keep going up and the queue is slow. Disappointed."', '⭐ "{n}: الأسعار بتزيد والدور بطيء. خاب أملي."'],
    rv_friend: ['💛 "{n}: told the whole family about you. You\'re like a brother now!"', '💛 "{n}: حكيت لكل العيلة عنك. صرت متل أخوي!"'],
    cl_maghrib: ['🕌 Sunset — call to prayer', '🕌 المغرب — الأذان'], cl_friday: ['🕌 Friday prayer is over — crowds on the street!', '🕌 خلصت صلاة الجمعة — الشارع زحمة!'],
    cl_rain: ['🌧️ Leaks all over town — plumbers are buying', '🌧️ تسريبات بكل البلد — السباكين عم يشتروا'],
    cl_sand: ['🌪️ Sandstorm! The floor will get dirty fast', '🌪️ عاصفة رملية! الأرض رح تتوسخ بسرعة'],
    cl_cafe: ['Café Layali', 'مقهى ليالي'],
    wk_cheer: ['🎉 The workers cheer!', '🎉 العمال فرحانين!'],
  });
  const REGULARS = [
    {id: 'abuSaleh', icon: '👴', name: ['Abu Saleh', 'أبو صالح'], k: 'basic', look: {skin: '#c68a5e', shirt: '#f5f5f5', pants: '#5d4037', hair: '#bdbdbd'}},
    {id: 'ummAli', icon: '🧕', name: ['Umm Ali', 'أم علي'], k: 'chrome', look: {skin: '#e0ac83', shirt: '#7a2d3a', pants: '#2c3e50', hair: '#1b1b1b', scarf: '#7a2d3a'}},
    {id: 'rami', icon: '🧑‍🔧', name: ['Rami the plumber', 'رامي السبّاك'], k: 'basic', plumber: true, look: {skin: '#a86b43', shirt: '#1f5f8b', pants: '#1b2631', hair: '#1b1b1b'}},
    {id: 'lina', icon: '👩‍💼', name: ['Lina', 'لينا'], k: 'gold', look: {skin: '#f1c9a5', shirt: '#c2185b', pants: '#34495e', hair: '#5a3a22'}},
    {id: 'khaled', icon: '🧔', name: ['Khaled', 'خالد'], k: 'chrome', look: {skin: '#c68a5e', shirt: '#27ae60', pants: '#2c3e50', hair: '#1b1b1b'}},
    {id: 'doctor', icon: '👨‍⚕️', name: ['Dr. Nabil', 'د. نبيل'], k: 'smart', look: {skin: '#f5d6bb', shirt: '#ecf0f1', pants: '#566573', hair: '#8d6e63'}},
    {id: 'sara', icon: '👩', name: ['Sara', 'سارة'], k: 'basic', look: {skin: '#e0ac83', shirt: '#f39c12', pants: '#34495e', hair: '#3b2416'}},
    {id: 'hajj', icon: '🧓', name: ['Hajj Mahmoud', 'الحاج محمود'], k: 'gold', look: {skin: '#a86b43', shirt: '#d7ccc8', pants: '#5d4037', hair: '#ecf0f1'}},
  ];
  const REG = Object.fromEntries(REGULARS.map(r => [r.id, r]));
  window.REGULARS = REGULARS;
  if(typeof SENDERS6 !== 'undefined') SENDERS6.reg = '💬';

  const ensure = () => { if(S && !S.regulars) S.regulars = {}; return S.regulars; };
  const lvlOf = r => r.visits >= 10 && r.mood >= 75 ? 3 : r.visits >= 6 && r.mood >= 55 ? 2 : r.visits >= 3 ? 1 : 0;

  // ---------- regulars: spawn ----------
  const _spawn = spawnPedestrian;
  spawnPedestrian = function(){
    // 3 am: nearly nobody about
    if((S.hour >= 1.5 && S.hour < 5) && Math.random() < .75) return;
    const before = people.length;
    _spawn.apply(this, arguments);
    const p = people.length > before ? people[people.length - 1] : null;
    if(!p) return;
    // rain: plumbers stock up for leak repairs
    if(weather() === 'rain' && !p.plumber && Math.random() < .25){ p.plumber = true; if(isOpen() && insideCount() < MAX_INSIDE && Math.random() < .5) p.willEnter = true; }
    // a regular, if one is free and the shop is open
    if(p.willEnter && !p.returning && S.day >= 2 && Math.random() < .14){
      const busy = new Set(people.map(q => q.reg).filter(Boolean));
      const free = REGULARS.filter(r => !busy.has(r.id) && (!r.k || r.k === 'basic' || S.factories[factoryOf(r.k)].owned));
      if(free.length){
        const r = free[Math.floor(Math.random() * free.length)];
        Object.assign(p, r.look, {reg: r.id, plumber: !!r.plumber});
        if(!r.look.scarf) p.scarf = null;
      }
    }
  };
  // friday after Jumu'ah: extra people; a little crowd sound of the city
  let lastFriday = -1, lastMaghrib = -1, lastWx = '';
  W3.hooks.push(() => {
    if(typeof S === 'undefined' || !S || paused) return;
    const fri = S.day % 7 === 5;
    if(fri && S.hour >= 13 && S.hour < 15.5 && Math.random() < .08) _spawnExtra();
    if(fri && S.hour >= 13 && lastFriday !== S.day){ lastFriday = S.day; toast(t('cl_friday')); }
    if(S.hour >= 18.4 && S.hour < 19 && lastMaghrib !== S.day){ lastMaghrib = S.day; toast(t('cl_maghrib')); adhan(); }
    const wx = weather() + S.day;
    if(wx !== lastWx){ lastWx = wx; if(weather() === 'rain' && isOpen()) toast(t('cl_rain')); if(weather() === 'sand') toast(t('cl_sand'), true); }
  });
  function _spawnExtra(){ try{ spawnPedestrian(); }catch(e){} }

  // gentle, wordless call-to-prayer melody (synth), only with sound on
  let actx = null;
  function adhan(){
    if(!S.sound) return;
    try{
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = [293.7, 311.1, 370, 392, 370, 311.1, 293.7], now = actx.currentTime;
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain(), lfo = actx.createOscillator(), lg = actx.createGain();
        o.type = 'triangle'; o.frequency.value = f; lfo.frequency.value = 5.5; lg.gain.value = 4; lfo.connect(lg); lg.connect(o.frequency);
        const t0 = now + i * .55, d = i === notes.length - 1 ? 1.6 : .6;
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.035, t0 + .08); g.gain.linearRampToValueAtTime(0, t0 + d);
        o.connect(g); g.connect(actx.destination); o.start(t0); lfo.start(t0); o.stop(t0 + d + .05); lfo.stop(t0 + d + .05);
      });
    }catch(e){}
  }

  // ---------- regulars: serve, remember, review ----------
  const _serve = serve;
  serve = function(){
    const p = queue[0];
    const k = p && p.carry, price = k ? S.price[k] : 0;
    const ok = _serve.apply(this, arguments);
    if(ok && p && p.reg && k && !p.returning){
      const regs = ensure(), r = regs[p.reg] || (regs[p.reg] = {visits: 0, mood: 60, lvl: 0, last: {}});
      const def = REG[p.reg], nm = def.name[L()];
      r.visits++;
      const was = r.last[k];
      let d = 4 + (S.clean >= 60 ? 2 : -3) + (price <= S.market[k] ? 3 : -2);
      if(was){ const ch = price / was - 1; if(ch > .1){ d -= 15; floatText(X(p.x), 4.2, Zof(p.y), t('reg_pricier', {n: nm}), '#ff8a65'); } else if(ch < -.05){ d += 8; floatText(X(p.x), 4.2, Zof(p.y), t('reg_cheaper', {n: nm}), '#7ee081'); } }
      r.last[k] = price;
      r.mood = clamp(r.mood + d, 0, 100);
      const lv = lvlOf(r);
      if(lv > r.lvl){ r.lvl = lv; if(lv === 3) msg('reg', 'rv_friend', {n: nm}); }
      else if(Math.random() < .3) msg('reg', r.mood >= 70 ? 'rv_great' : r.mood >= 40 ? 'rv_ok' : 'rv_bad', {n: nm});
      // friends bring a little reputation, unhappy regulars cost a little
      S.rep = clamp(S.rep + (r.mood >= 70 ? .02 : r.mood < 35 ? -.03 : 0), 1, 5);
    }
    return ok;
  };
  window.custTitle = c => c.reg ? `${REG[c.reg].icon} ${REG[c.reg].name[L()]}` : '🧍 ' + t('ia_customer');
  window.custExtra = c => {
    if(!c.reg) return '';
    const r = ensure()[c.reg] || {visits: 0, mood: 60, lvl: 0};
    return `<div class="pcRow"><span>💬 ${t('reg_lvl' + lvlOf(r))}</span><b>${'♥'.repeat(lvlOf(r))}${'♡'.repeat(3 - lvlOf(r))}</b></div><div class="pcSub">${t('reg_visits', {n: r.visits + 1, m: Math.round(r.mood)})}</div>`;
  };

  // ---------- walking workers + city scenery ----------
  function setupWorld(){
    const A = W3.api, T = A.THREE, scene = A.scene;
    const FW = FACTORY_W / 20;
    // find each factory's worker meshes (added in order when the factory was built)
    const groups = FACTORY_X.map(fx => scene.children.find(g => g.isGroup && Math.abs(g.position.x - X(fx)) < .01 && g.children.some(c => c.userData && c.userData.legs)));
    const crew = groups.map(g => g ? g.children.filter(c => c.userData && c.userData.legs && c.userData.arms) : []);
    const boxGeo = new T.BoxGeometry(.5, .4, .4), boxMat = new T.MeshStandardMaterial({color: '#d7b98e', roughness: .9});
    const cupGeo = new T.CylinderGeometry(.07, .06, .14, 8), cupMat = new T.MeshStandardMaterial({color: '#fff3e0'});
    const st = new Map();   // mesh -> errand state
    let cheerUntil = 0;
    const _bonus = giveBonus;
    giveBonus = function(i){ const m0 = S.money; _bonus.apply(this, arguments); if(S.money < m0){ cheerUntil = performance.now() + 2600; cheerF = i; toast(t('wk_cheer')); } };
    let cheerF = -1;

    W3.hooks.push((dt, tnow) => {
      const now = performance.now();
      S.factories.forEach((f, i) => {
        const ws = crew[i]; if(!ws || !f.owned) return;
        const run = factoryStatus(i).ok && !f.strike;
        ws.forEach((m, k) => {
          if(!m.visible){ st.delete(m); return; }
          let s = st.get(m);
          if(!s){ s = {next: now + 8000 + Math.random() * 30000, phase: 0}; st.set(m, s); }
          // cheering after a bonus
          if(cheerF === i && now < cheerUntil){ m.position.y = .22 + Math.abs(Math.sin(now / 140 + k)) * .45; m.rotation.y = Math.sin(now / 300 + k) * .4; return; }
          if(!run){ if(s.go){ s.go = null; dropProps(m, s); } return; }
          if(!s.go && now > s.next){
            const w = f.workers[k] || {mood: 70};
            const tea = Math.random() < (w.mood < 50 ? .55 : .3);
            s.go = tea ? {kind: 'tea', to: [FW / 2 + (Math.random() - .5) * 2, -1.4], stay: 2500 + (100 - w.mood) * 60}
                       : {kind: 'box', to: [10.9 + Math.random() * 1.4, -4.6], stay: 700};
            s.home = [m.position.x, m.position.z]; s.leg = 0; s.t = 0; s.pos = [m.position.x, m.position.z];
          }
          if(!s.go) return;
          // walk out → stay → walk back
          const g = s.go, target = s.leg === 0 ? g.to : s.leg === 2 ? s.home : null;
          if(target){
            const dx = target[0] - s.pos[0], dz = target[1] - s.pos[1], dist = Math.hypot(dx, dz), step = 2.2 * dt;
            if(dist <= step){ s.pos = [target[0], target[1]]; s.leg++; s.t = now; if(s.leg === 1) pickProp(m, s, g.kind); if(s.leg === 3){ dropProps(m, s); s.go = null; s.next = now + 15000 + Math.random() * 35000; } }
            else { s.pos[0] += dx / dist * step; s.pos[1] += dz / dist * step; m.rotation.y = Math.atan2(dx, dz); }
            m.position.set(s.pos[0], .22, s.pos[1]);
            A.animatePerson({walking: true, phase: tnow * 9 + k}, m, {});
          } else {
            m.position.set(s.pos[0], .22, s.pos[1]); m.rotation.y = g.kind === 'tea' ? Math.PI : 0;
            A.animatePerson({walking: false, phase: tnow * 3 + k}, m, {});
            if(now - s.t > g.stay){ s.leg = 2; }
          }
        });
      });
    });
    function pickProp(m, s, kind){
      const p = kind === 'box' ? new T.Mesh(boxGeo, boxMat) : new T.Mesh(cupGeo, cupMat);
      if(kind === 'box') p.position.set(0, 1.05, .35); else p.position.set(.28, 1.15, .2);
      m.add(p); s.prop = p;
    }
    function dropProps(m, s){ if(s.prop){ m.remove(s.prop); s.prop = null; } }

    // ---------- night café across the road ----------
    const cafe = new T.Group();
    const cz = Zof(SIDEWALK_Y) + 9.5, cx = X(DOOR_X) + 3;
    cafe.position.set(cx, 0, cz); scene.add(cafe);
    const kiosk = A.box(3.2, 2.6, 2, '#6d4c41', 0, 1.3, 1.2, cafe);
    A.box(3.6, .14, 2.6, '#c62828', 0, 2.75, .9, cafe);
    const sign = A.label(512, 96, 2.8, .5); sign.mesh.position.set(0, 3.15, .2); sign.mesh.rotation.y = Math.PI; cafe.add(sign.mesh);
    const tables = [];
    for(let i = 0; i < 3; i++){
      const tg = new T.Group(); tg.position.set(-3 + i * 3, 0, -1.4); cafe.add(tg);
      A.box(.9, .06, .9, '#eceff1', 0, .8, 0, tg); A.box(.1, .8, .1, '#90a4ae', 0, .4, 0, tg);
      const guests = [];
      for(const sx of [-.75, .75]){
        A.box(.45, .06, .45, '#8d6e63', sx, .5, 0, tg);
        const p = A.makePersonMesh({skin: ['#c68a5e', '#e0ac83', '#a86b43', '#f1c9a5'][(i + (sx > 0)) % 4], shirt: ['#2e86c1', '#8e44ad', '#16a085', '#d35400', '#34495e', '#c0392b'][(i * 2 + (sx > 0)) % 6], pants: '#2c3e50', hair: '#1b1b1b'}, {});
        p.position.set(sx, .18, 0); p.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2; p.scale.setScalar(.92); tg.add(p); guests.push(p);
      }
      tables.push({tg, guests});
    }
    // string lights
    const bulbs = [], bulbGeo = new T.SphereGeometry(.08, 8, 6);
    const cols = ['#ffd54f', '#ff8a65', '#81d4fa', '#aed581'];
    for(let i = 0; i <= 16; i++){
      const u = i / 16, x = -4.4 + u * 8.8, y = 2.9 - Math.sin(u * Math.PI * 2) ** 2 * .45;
      const b = new T.Mesh(bulbGeo, new T.MeshBasicMaterial({color: cols[i % 4], toneMapped: false})); b.position.set(x, y, -2.4); cafe.add(b); bulbs.push(b);
    }
    for(const x of [-4.4, 4.4]) A.box(.08, 3, .08, '#37474f', x, 1.5, -2.4, cafe);
    const glow = new T.PointLight(0xffc977, 0, 12, 1.4); glow.position.set(0, 2.6, -1.2); cafe.add(glow);
    W3.hooks.push((dt, tnow) => {
      const h = S.hour, open = h >= 17 || h < 2, dk = A.darkness(h), lang = S.lang;
      sign.set('cafe' + lang, (x, w, hh) => A.textFill(x, w, hh, '☕ ' + t('cl_cafe'), 'bold 54px system-ui', '#fff8e1', '#4e342e'));
      tables.forEach((tb, i) => tb.guests.forEach((g, j) => { g.visible = open && (i + j + S.day) % 4 !== 0; if(g.visible) A.animatePerson({walking: false, phase: tnow * 2 + i + j}, g, {}); }));
      bulbs.forEach((b, i) => { b.visible = open; b.material.color.setScalar(1); b.scale.setScalar(1 + .15 * Math.sin(tnow * 3 + i)); });
      glow.intensity = open ? .4 + 1.8 * dk : 0;
    });

    // ---------- sandstorm haze ----------
    const sandCol = new T.Color('#d9b77a');
    let haze = 0;
    W3.hooks.push(dt => {
      const want = weather() === 'sand' ? 1 : 0;
      haze += (want - haze) * Math.min(1, dt * .8);
      if(haze < .01) return;
      A.scene.fog.color.lerp(sandCol, haze * .75);   // the world resets it every frame
    });
  }

  const _start = startGame;
  startGame = function(){ _start.apply(this, arguments); try{ ensure(); setupWorld(); }catch(e){ console.warn('life', e); } };
})();
