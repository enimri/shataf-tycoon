// ============================================================
//  ROUND 9 · SYSTEMS
//  • game version, "What's new" popup after an update
//  • desktop app: tells you when a newer version is out
//  • save slots show the store name, when you saved and a picture
//  • gamepad support (Steam Deck / Xbox / PlayStation pads)
// ============================================================
const GAME_VERSION = '1.2.0';
(function(){
  Object.assign(STR, {
    wn_title: ['🆕 What\'s new in {v}', '🆕 الجديد في {v}'], wn_ok: ['Let\'s play', 'يلا نلعب'],
    wn_1: ['🎨 Style your sign and awning: colours, lettering and a logo (Decor tab)', '🎨 زيّن اللوحة والمظلة: ألوان وخط وشعار (تبويب الديكور)'],
    wn_2: ['🏪 Store front upgrades: neon, a window display, a founding plaque — and an upstairs showroom', '🏪 تحسينات الواجهة: نيون، فترينة، لوحة تأسيس — وصالة عرض بالطابق الثاني'],
    wn_3: ['📌 Neighbourhood requests: your regulars ask for orders with a deadline (Deals tab)', '📌 طلبات الحارة: زباينك الدايمين بيطلبوا طلبيات بموعد (تبويب الصفقات)'],
    wn_4: ['🎯 Specialist courses: choose what your workers learn (Staff tab)', '🎯 دورات تخصص: اختار شو يتعلموا عمّالك (تبويب الموظفين)'],
    wn_5: ['❄️ Winter: snow days, burst-pipe emergencies and New Year lights', '❄️ الشتا: أيام تلج، طوارئ مواسير مفقوعة، وأضواء رأس السنة'],
    wn_6: ['🧪 Sandbox tools: set the time, weather and season, call a crowd', '🧪 أدوات الوضع الحر: غيّر الوقت والطقس والفصل، وجيب زحمة'],
    wn_7: ['🎮 Gamepad support and 🌐 French, Turkish and German', '🎮 دعم يد التحكم و🌐 الفرنسية والتركية والألمانية'],
    up_new: ['🆕 Version {v} is out!', '🆕 نزلت النسخة {v}!'], up_get: ['Download', 'نزّلها'], up_later: ['Later', 'بعدين'],
    sl_name: ['Store', 'المحل'], sl_saved: ['Saved {d}', 'محفوظ {d}'],
    gp_on: ['🎮 Controller connected — left stick moves the pointer, A clicks', '🎮 انوصلت يد التحكم — العصا اليسار بتحرك المؤشر، A للضغط'],
    gp_off: ['🎮 Controller disconnected', '🎮 انفصلت يد التحكم'],
    gp_help: ['🎮 Controller', '🎮 يد التحكم'],
    gp_help_d: ['Left stick: pointer · A: click · B: back · X: serve · Y: walk/action · Right stick: turn camera (scrolls panels) · LT/RT: zoom · LB/RB: menus · D-pad ◀▶: speed · Start: pause · View: camera', 'العصا اليسار: المؤشر · A: ضغط · B: رجوع · X: خدمة زبون · Y: مشي/تفاعل · العصا اليمين: تدوير الكاميرا (وتمرير القوائم) · LT/RT: تقريب · LB/RB: القوائم · الأسهم ◀▶: السرعة · Start: إيقاف · View: الكاميرا'],
  });

  // ---------- version label on the title screen ----------
  const foot = () => { const f = document.querySelector('.tsFoot'); if(f && f.firstChild && f.firstChild.nodeType === 3 && !f.firstChild.nodeValue.includes(GAME_VERSION)) f.firstChild.nodeValue = 'v' + GAME_VERSION + ' · 3D · '; };
  foot(); setTimeout(foot, 500);

  const busy = () => document.body.classList.contains('titleUp') || [...document.querySelectorAll('.modal')].some(m => m.style.display === 'flex');
  const whenFree = fn => { const go = () => busy() ? setTimeout(go, 1000) : fn(); setTimeout(go, 1200); };

  // ---------- What's new ----------
  const SEEN = 'shatafSeenVer';
  window.openWhatsNew = () => {
    let m = document.getElementById('wnModal');
    if(!m){ m = document.createElement('div'); m.id = 'wnModal'; m.className = 'modal'; m.innerHTML = '<div class="mbox"></div>'; document.body.appendChild(m); m.addEventListener('click', e => { if(e.target === m) closeWhatsNew(); }); }
    m.querySelector('.mbox').innerHTML = `<h2>${t('wn_title', {v: GAME_VERSION})}</h2>
      <ul class="wnList">${(window.WN_ITEMS || [1, 2, 3, 4, 5, 6, 7].map(i => 'wn_' + i)).map(k => `<li>${t(k)}</li>`).join('')}</ul>
      <div class="row center"><button class="btn green" onclick="closeWhatsNew()">${t('wn_ok')}</button></div>`;
    m.style.display = 'flex'; paused = true;
  };
  window.closeWhatsNew = () => { const m = document.getElementById('wnModal'); if(m) m.style.display = 'none'; paused = false; try{ localStorage.setItem(SEEN, GAME_VERSION); }catch(e){} };

  // ---------- update notice (desktop app only) ----------
  const isDesktop = location.protocol === 'file:' || /Electron/.test(navigator.userAgent);
  const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for(let i = 0; i < 3; i++){ if((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
  async function checkUpdate(){
    try{
      const r = await fetch('https://api.github.com/repos/enimri/shataf-tycoon/releases/latest', {headers: {Accept: 'application/vnd.github+json'}});
      if(!r.ok) return;
      const j = await r.json(), v = String(j.tag_name || '').replace(/^v/, '');
      if(!v || !newer(v, GAME_VERSION) || localStorage.getItem('shatafSkipVer') === v) return;
      const b = document.createElement('div'); b.id = 'updBar';
      b.innerHTML = `<span>${t('up_new', {v})}</span><button class="btn gold">${t('up_get')}</button><button class="btn ghost">${t('up_later')}</button>`;
      b.children[1].onclick = () => { window.open(j.html_url || 'https://github.com/enimri/shataf-tycoon/releases/latest'); b.remove(); };
      b.children[2].onclick = () => { try{ localStorage.setItem('shatafSkipVer', v); }catch(e){} b.remove(); };
      document.body.appendChild(b);
    }catch(e){ /* offline: nothing to say */ }
  }

  // ---------- save slots: name, time, picture ----------
  const META = i => 'shatafSlotMeta' + i;
  function snapshot(){
    try{
      const A = W3.api; A.renderer.render(A.scene, A.camera);
      const src = A.renderer.domElement, c = document.createElement('canvas'); c.width = 192; c.height = 108;
      const sw = src.width, sh = src.height, r = Math.max(192 / sw, 108 / sh), w = sw * r, h = sh * r;
      c.getContext('2d').drawImage(src, (192 - w) / 2, (108 - h) / 2, w, h);
      return c.toDataURL('image/jpeg', .6);
    }catch(e){ return ''; }
  }
  const _saveSlot = saveSlot;
  saveSlot = function(i){
    try{ localStorage.setItem(META(i), JSON.stringify({name: S.storeName || '', at: Date.now(), pic: snapshot()})); }catch(e){}
    return _saveSlot.apply(this, arguments);
  };
  const _delSlot = delSlot;
  delSlot = function(i){ _delSlot.apply(this, arguments); if(!localStorage.getItem('shatafSlot' + i)) localStorage.removeItem(META(i)); openSaves(); };
  const when = ms => { try{ return new Date(ms).toLocaleString(S.lang === 'ar' ? 'ar' : S.lang || 'en', {dateStyle: 'medium', timeStyle: 'short'}); }catch(e){ return new Date(ms).toLocaleString(); } };
  const _openSaves = openSaves;
  openSaves = function(){
    _openSaves.apply(this, arguments);
    const cards = document.querySelectorAll('#savesBody > .card');
    [1, 2, 3].forEach((i, n) => {
      const c = cards[n]; if(!c) return;
      let meta = null; try{ meta = JSON.parse(localStorage.getItem(META(i))); }catch(e){}
      if(!meta || !localStorage.getItem('shatafSlot' + i)) return;
      c.classList.add('slotCard');
      const name = String(meta.name || '').replace(/[<>&"]/g, '');
      c.insertAdjacentHTML('afterbegin', `${meta.pic ? `<img class="slotPic" src="${meta.pic}" alt="">` : ''}
        <div class="slotMeta">${name ? `<b>🏪 ${name}</b>` : ''}<small class="muted">${t('sl_saved', {d: when(meta.at)})}</small></div>`);
    });
  };

  // ---------- gamepad ----------
  const pad = {on: false, x: innerWidth / 2, y: innerHeight / 2, prev: [], hub: 0, aDown: false, last: 0};
  const cur = document.createElement('div'); cur.id = 'padCursor'; document.body.appendChild(cur);
  const dz = v => Math.abs(v) < .18 ? 0 : (v - Math.sign(v) * .18) / .82;
  function fire(type, el, x, y, extra){
    const o = Object.assign({bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, buttons: type === 'pointerup' || type === 'mouseup' || type === 'click' ? 0 : 1, pointerId: 1, pointerType: 'mouse', isPrimary: true, view: window}, extra || {});
    el.dispatchEvent(type.startsWith('pointer') ? new PointerEvent(type, o) : new MouseEvent(type, o));
  }
  function key(code, k){
    const o = {code, key: k || code, bubbles: true, cancelable: true};
    document.dispatchEvent(new KeyboardEvent('keydown', o));
    setTimeout(() => document.dispatchEvent(new KeyboardEvent('keyup', o)), 60);
  }
  const target = () => document.elementFromPoint(pad.x, pad.y) || document.body;
  const scrollable = el => { for(let e = el; e && e !== document.body; e = e.parentElement){ const s = getComputedStyle(e); if(/(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 2) return e; } return null; };
  function hubKey(n){ let keys = {}; try{ keys = JSON.parse(localStorage.getItem('shatafKeys')) || {}; }catch(e){} const code = keys['hub' + n] || 'Digit' + n; key(code, code.replace('Digit', '')); }
  function orbit(dx, dy, zoom){
    const A = W3.api; if(!A || !A.controls.enabled) return;
    const c = A.camera, tg = A.controls.target, off = c.position.clone().sub(tg);
    const sph = new A.THREE.Spherical().setFromVector3(off);
    sph.theta -= dx; sph.phi = Math.min(1.45, Math.max(.15, sph.phi - dy));
    sph.radius = Math.min(A.controls.maxDistance || 120, Math.max(A.controls.minDistance || 4, sph.radius * (1 + zoom)));
    off.setFromSpherical(sph); c.position.copy(tg).add(off); c.lookAt(tg); A.controls.update();
  }
  const press = (gp, i) => !!(gp.buttons[i] && gp.buttons[i].pressed);
  function poll(now){
    requestAnimationFrame(poll);
    const gps = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
    const gp = gps[0]; if(!gp) return;
    const dt = Math.min(.05, (now - (pad.last || now)) / 1000); pad.last = now;
    const was = pad.prev, down = i => press(gp, i) && !was[i], up = i => !press(gp, i) && was[i];
    const lx = dz(gp.axes[0] || 0), ly = dz(gp.axes[1] || 0), rx = dz(gp.axes[2] || 0), ry = dz(gp.axes[3] || 0);
    const lt = gp.buttons[6] ? gp.buttons[6].value : 0, rt = gp.buttons[7] ? gp.buttons[7].value : 0;
    const any = lx || ly || rx || ry || lt > .1 || rt > .1 || gp.buttons.some(b => b.pressed);
    if(any && !pad.on){ pad.on = true; document.body.classList.add('padMode'); }
    const walking = typeof Walk !== 'undefined' && Walk.active;
    if(walking){
      // walk mode: left stick walks, right stick turns, A / X = action
      const st = [ly < -.3, ly > .3, lx < -.3, lx > .3], was2 = pad.walk || [];
      ['up', 'down', 'left', 'right'].forEach((k, i) => { if(st[i] !== !!was2[i]) Walk.key(k, st[i]); });
      pad.walk = st;
      if(typeof Walk.P === 'object') Walk.P.yaw -= rx * 2.4 * dt;
      if(down(0) || down(2) || down(3)) Walk.interact();
      if(down(1) || down(9)) Walk.stop();
    } else {
      // pointer
      const sp = 1100 * dt;
      if(lx || ly){
        pad.x = Math.max(0, Math.min(innerWidth - 1, pad.x + Math.sign(lx) * lx * lx * sp));
        pad.y = Math.max(0, Math.min(innerHeight - 1, pad.y + Math.sign(ly) * ly * ly * sp));
        const el = target();
        fire('pointermove', el, pad.x, pad.y, {buttons: pad.aDown ? 1 : 0}); fire('mousemove', el, pad.x, pad.y, {buttons: pad.aDown ? 1 : 0});
      }
      cur.style.transform = `translate(${pad.x}px,${pad.y}px)`;
      // A: press / release where the pointer is (dragging works in arrange mode)
      if(down(0)){ pad.aDown = true; const el = target(); fire('pointerdown', el, pad.x, pad.y); fire('mousedown', el, pad.x, pad.y); cur.classList.add('down'); }
      if(up(0)){ pad.aDown = false; const el = target(); fire('pointerup', el, pad.x, pad.y); fire('mouseup', el, pad.x, pad.y); fire('click', el, pad.x, pad.y); if(el.focus && /INPUT|SELECT|TEXTAREA/.test(el.tagName)) el.focus(); cur.classList.remove('down'); }
      // right stick: scroll the panel under the pointer, otherwise turn the camera
      if(rx || ry){
        const sc = scrollable(target());
        if(sc && Math.abs(ry) > Math.abs(rx)) sc.scrollTop += ry * 900 * dt;
        else orbit(rx * 2.2 * dt, ry * 1.4 * dt, 0);
      }
      if(lt > .1 || rt > .1) orbit(0, 0, (lt - rt) * 1.6 * dt);
      if(down(1)) key('Escape');
      if(down(2) && typeof serve === 'function' && !paused){ if(serve()) try{ Sound.play('cash'); }catch(e){} }
      if(down(3) && typeof Walk !== 'undefined' && Walk.start && !document.body.classList.contains('titleUp')) Walk.start();
      if(down(9)){ const pm = document.getElementById('pauseModal'); if(pm && pm.style.display === 'flex' && window.closePause) closePause(); else if(window.openPause && !document.body.classList.contains('titleUp')) openPause(); }
      if(down(8) && W3.camView){ const v = ['store', 'all', 'factory', 'rival']; pad.view = ((pad.view || 0) + 1) % v.length; W3.camView(v[pad.view]); }
      if(down(4) || down(5)){ pad.hub = ((pad.hub + (down(5) ? 1 : -1)) % 6 + 6) % 6; hubKey(pad.hub + 1); }
      if(down(12) || down(13)){ if(!(window.padSnap && padSnap(down(13) ? 1 : -1, pad))){ const sc = scrollable(target()); if(sc) sc.scrollTop += down(13) ? 160 : -160; } cur.style.transform = `translate(${pad.x}px,${pad.y}px)`; }
      if(down(14) || down(15)){ const sp2 = [1, 2, 4], i = Math.max(0, sp2.indexOf(S.speed)); setSpeed(sp2[Math.max(0, Math.min(2, i + (down(15) ? 1 : -1)))]); }
    }
    pad.prev = gp.buttons.map(b => b.pressed);
  }
  addEventListener('gamepadconnected', () => { toast(t('gp_on')); });
  addEventListener('gamepaddisconnected', () => { toast(t('gp_off')); pad.on = false; document.body.classList.remove('padMode'); });
  addEventListener('mousemove', e => { if(pad.on && e.isTrusted){ pad.on = false; document.body.classList.remove('padMode'); pad.x = e.clientX; pad.y = e.clientY; } });
  requestAnimationFrame(poll);

  // ---------- controller help in Settings ----------
  if(typeof openSettings === 'function'){
    const _os = openSettings;
    openSettings = function(){
      _os.apply(this, arguments);
      const box = document.querySelector('#setModal > div'); if(!box) return;
      box.querySelector('.gpRow')?.remove();
      const row = document.createElement('div'); row.className = 'card gpRow';
      row.innerHTML = `<b>${t('gp_help')}</b><div class="muted">${t('gp_help_d')}</div><div class="row"><button class="btn ghost" onclick="openWhatsNew()">${t('wn_title', {v: GAME_VERSION})}</button></div>`;
      const ct = box.querySelector('.ctRow'); ct ? ct.after(row) : box.appendChild(row);
    };
  }

  // ---------- start-up ----------
  const _start = startGame;
  startGame = function(){
    _start.apply(this, arguments);
    let seen = null; try{ seen = localStorage.getItem(SEEN); }catch(e){}
    if(seen !== GAME_VERSION){
      if(!seen && (typeof HAD_SAVE === 'undefined' || !HAD_SAVE)){ try{ localStorage.setItem(SEEN, GAME_VERSION); }catch(e){} }
      else whenFree(openWhatsNew);
    }
    if(isDesktop) setTimeout(checkUpdate, 4000);
  };
})();
