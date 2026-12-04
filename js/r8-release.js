// ============================================================
//  ROUND 8 · RELEASE POLISH
//  • Settings → Controls & display: fullscreen, rebindable keys,
//    save to / load from a file (for backups and desktop builds)
//  • sound pass: street ambience that follows the crowd, cash-register
//    variety, a warmer, softer mix late at night
//  • photo mode extras: filters, golden hour / night, cinematic camera
//    moves and letterbox bars for trailers and store-page shots
// ============================================================
(function(){
  Object.assign(STR, {
    ct_title: ['🎮 Controls & display', '🎮 التحكم والشاشة'], ct_full: ['Fullscreen', 'ملء الشاشة'],
    ct_keys: ['Keys — click one, then press a new key', 'الأزرار — اضغط واحد وبعدين اضغط زر جديد'], ct_press: ['Press a key…', 'اضغط زر…'],
    ct_reset: ['Reset keys', 'رجّع الأزرار'], ct_hub: ['Open menu {n}', 'افتح القائمة {n}'],
    ka_pause: ['Pause / resume', 'إيقاف / متابعة'], ka_photo: ['Photo mode', 'وضع التصوير'], ka_arrange: ['Arrange store', 'رتّب المحل'],
    ka_full: ['Fullscreen', 'ملء الشاشة'], ka_s1: ['Speed 1×', 'سرعة 1×'], ka_s2: ['Speed 2×', 'سرعة 2×'], ka_s4: ['Speed 4×', 'سرعة 4×'],
    sv_file: ['💾 Save file', '💾 ملف الحفظ'], sv_export: ['Download save', 'نزّل الحفظ'], sv_import: ['Load from file', 'حمّل من ملف'],
    sv_file_d: ['Keep a backup of your game, or move it to another computer.', 'خلّي نسخة احتياطية من لعبتك، أو انقلها لكمبيوتر ثاني.'],
    sv_bad: ['That file isn\'t a Shataf Tycoon save.', 'هالملف مش حفظ لشطاف تايكون.'],
    ph_filter: ['Filter', 'فلتر'], ph_none: ['Normal', 'عادي'], ph_warm: ['Warm', 'دافئ'], ph_noir: ['Noir', 'أبيض وأسود'], ph_vivid: ['Vivid', 'زاهي'], ph_dream: ['Dream', 'حالم'],
    ph_golden: ['Golden hour', 'الساعة الذهبية'], ph_night: ['Night', 'ليل'], ph_cine: ['Cinematic', 'سينمائي'], ph_bars: ['Letterbox', 'إطار سينما'],
  });

  // ================= key bindings =================
  const KEYS_KEY = 'shatafKeys';
  const DEFAULT = {hub1: 'Digit1', hub2: 'Digit2', hub3: 'Digit3', hub4: 'Digit4', hub5: 'Digit5', hub6: 'Digit6',
    pause: 'Space', photo: 'KeyP', arrange: 'KeyM', full: 'KeyF', s1: 'BracketLeft', s2: 'BracketRight', s4: 'Backslash'};
  let keys = Object.assign({}, DEFAULT);
  try{ Object.assign(keys, JSON.parse(localStorage.getItem(KEYS_KEY)) || {}); }catch(e){}
  const saveKeys = () => { try{ localStorage.setItem(KEYS_KEY, JSON.stringify(keys)); }catch(e){} };
  const label = code => !code ? '—' : code.replace(/^Key/, '').replace(/^Digit/, '').replace('Space', '␣ Space').replace('BracketLeft', '[').replace('BracketRight', ']').replace('Backslash', '\\');
  window.keyIs = (e, act) => e.code === keys[act];
  window.hubKeyIndex = e => { for(let i = 1; i <= 6; i++) if(e.code === keys['hub' + i]) return i - 1; return -1; };
  let waiting = null;
  window.rebind = act => { waiting = act; openSettings(); };
  window.resetKeys = () => { keys = Object.assign({}, DEFAULT); saveKeys(); openSettings(); };
  addEventListener('keydown', e => {
    if(waiting){
      e.preventDefault(); e.stopImmediatePropagation();
      if(e.code !== 'Escape'){ for(const k in keys) if(keys[k] === e.code) keys[k] = ''; keys[waiting] = e.code; saveKeys(); }
      waiting = null; openSettings(); return;
    }
  }, true);
  // actions that aren't already wired elsewhere
  addEventListener('keydown', e => {
    if(waiting || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
    if(document.body.classList.contains('titleUp')) return;
    if(typeof isDuel === 'function' && isDuel() && /^Key[IKOLP]$/.test(e.code)) return;   // player two's keys
    if(keyIs(e, 'full')){ toggleFull(); e.preventDefault(); }
    else if(keyIs(e, 'photo') && typeof Photo !== 'undefined' && !document.body.classList.contains('walking')){ Photo.toggle(); e.preventDefault(); }
    else if(keyIs(e, 's1')) setSpeed(1); else if(keyIs(e, 's2')) setSpeed(2); else if(keyIs(e, 's4')) setSpeed(4);
    else if(keyIs(e, 'pause') && e.code !== 'Space'){ setSpeed(S.speed ? 0 : 1); e.preventDefault(); }
  });
  window.toggleFull = () => { try{ document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); }catch(e){} };
  document.addEventListener('fullscreenchange', () => { if(document.getElementById('setModal')?.style.display === 'flex') openSettings(); });

  // ================= save file =================
  window.exportSaveFile = () => {
    try{ save(); }catch(e){}
    const blob = new Blob([JSON.stringify(S)], {type: 'application/json'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `shataf-tycoon-day${S.day}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  window.importSaveFile = () => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = () => {
      const f = inp.files[0]; if(!f) return;
      f.text().then(txt => {
        let s = null; try{ s = JSON.parse(txt); }catch(e){}
        if(!s || s.v !== 3 || typeof s.money !== 'number'){ toast(t('sv_bad'), true); return; }
        try{ localStorage.setItem('shatafTycoon3', JSON.stringify(s)); sessionStorage.setItem('shatafSkipTitle', '1'); }catch(e){}
        removeEventListener('beforeunload', save); location.reload();
      });
    };
    inp.click();
  };

  // ================= settings card =================
  const _openSettings = openSettings;
  openSettings = function(){
    _openSettings.apply(this, arguments);
    const box = document.querySelector('#setModal > div'); if(!box) return;
    box.querySelector('.ctRow')?.remove();
    const acts = ['hub1', 'hub2', 'hub3', 'hub4', 'hub5', 'hub6', 'pause', 's1', 's2', 's4', 'photo', 'arrange', 'full'];
    const row = document.createElement('div'); row.className = 'card ctRow';
    row.innerHTML = `<b>${t('ct_title')}</b>
      <div class="row between"><span>⛶ ${t('ct_full')}</span><button class="btn ${document.fullscreenElement ? 'green' : 'ghost'} small2" onclick="toggleFull()">${t(document.fullscreenElement ? 'on' : 'off')}</button></div>
      <div class="muted">${t('ct_keys')}</div>
      <div class="keyGrid">${acts.map(a => `<span>${a.startsWith('hub') ? t('ct_hub', {n: a.slice(3)}) : t('ka_' + a)}</span><button class="keyCap ${waiting === a ? 'wait' : ''}" onclick="rebind('${a}')">${waiting === a ? t('ct_press') : label(keys[a])}</button>`).join('')}</div>
      <div class="row"><button class="btn ghost small2" onclick="resetKeys()">${t('ct_reset')}</button></div>
      <b style="margin-top:8px;display:block">${t('sv_file')}</b><div class="muted">${t('sv_file_d')}</div>
      <div class="row"><button class="btn gold small2" onclick="exportSaveFile()">⬇ ${t('sv_export')}</button><button class="btn ghost small2" onclick="importSaveFile()">⬆ ${t('sv_import')}</button></div>`;
    const anchor = box.querySelector('.gfxRow') || box.querySelector('.shareRow') || box.lastElementChild;
    box.insertBefore(row, anchor);
  };

  // ================= sound pass =================
  let bed = null;
  function soundSetup(){
    const r = Sound.raw && Sound.raw(); if(!r || bed) return;
    const {ctx, master} = r;
    // warm low-pass on the whole mix; closes a little late at night
    const warm = ctx.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 18000; warm.Q.value = .3;
    master.disconnect(); master.connect(warm); warm.connect(ctx.destination);
    // street bed: soft filtered noise, louder with more people about
    const src = ctx.createBufferSource(); src.buffer = r.noiseBuffer(4); src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
    const g = ctx.createGain(); g.gain.value = 0;
    src.connect(lp); lp.connect(g); g.connect(master); src.start();
    bed = {ctx, warm, g, lp};
  }
  setInterval(() => {
    if(!bed){ soundSetup(); if(!bed) return; }
    const {ctx, warm, g, lp} = bed, now = ctx.currentTime, h = S.hour;
    const crowd = typeof people !== 'undefined' ? people.length : 0;
    const on = S.sound && !paused && !document.body.classList.contains('titleUp') && (!S.settings || S.settings.city !== false);
    const late = h >= 23 || h < 5;
    g.gain.setTargetAtTime(on ? Math.min(.05, .008 + crowd * .0007) * (late ? .5 : 1) : 0, now, .8);
    lp.frequency.setTargetAtTime(300 + Math.min(500, crowd * 9), now, 1);
    warm.frequency.setTargetAtTime(late ? 3200 : h >= 20 ? 7000 : 18000, now, 2);
  }, 1000);
  // cash register variety
  const _play = Sound.play;
  Sound.play = function(name){
    if(name !== 'cash') return _play.apply(this, arguments);
    const r = Sound.raw && Sound.raw(); if(!r || !S.sound) return;
    const {ctx, sfxGain} = r, t0 = ctx.currentTime, v = Math.floor(Math.random() * 3);
    const tone = (f, at, d, type, vol) => { const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = type; o.frequency.value = f; gg.gain.setValueAtTime(vol, at); gg.gain.exponentialRampToValueAtTime(.0001, at + d); o.connect(gg); gg.connect(sfxGain); o.start(at); o.stop(at + d + .02); };
    const clink = (at, f) => { const s = ctx.createBufferSource(); s.buffer = r.noiseBuffer(.08); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 8; const gg = ctx.createGain(); gg.gain.value = .2; s.connect(bp); bp.connect(gg); gg.connect(sfxGain); s.start(at); };
    if(v === 0) return _play.apply(this, arguments);
    if(v === 1){ clink(t0, 5200); clink(t0 + .06, 6100); clink(t0 + .13, 4700); tone(1568, t0 + .05, .35, 'triangle', .14); }
    else { clink(t0, 3000); tone(1046, t0, .12, 'triangle', .14); tone(1318, t0 + .1, .12, 'triangle', .14); tone(2093, t0 + .2, .45, 'sine', .12); }
  };

  // ================= photo mode extras =================
  const FILTERS = {none: '', warm: 'sepia(.25) saturate(1.25) contrast(1.05) brightness(1.03)', noir: 'grayscale(1) contrast(1.25)', vivid: 'saturate(1.6) contrast(1.1)', dream: 'saturate(1.2) brightness(1.08) blur(.6px) hue-rotate(-8deg)'};
  let filter = 'none', cine = null, bars = false;
  const PATHS = [
    t2 => ({pos: [-18 + Math.sin(t2 * .2) * 22, 15 + Math.sin(t2 * .13) * 3, 20 + Math.cos(t2 * .2) * 5], target: [-18, 2, -5]}),        // orbit the store
    t2 => ({pos: [-40 + ((t2 * 3.5) % 90), 6, 16], target: [-36 + ((t2 * 3.5) % 90), 2, -4]}),                                     // fly down the street
    t2 => { const k = (t2 % 14) / 14; return {pos: [9, 14 - 8 * k, 16 - 10 * k], target: [9, 1.5, -6]}; },                       // push into factory one
  ];
  function applyFilter(){ const c = W3.api && W3.api.renderer.domElement; if(c) c.style.filter = document.body.classList.contains('photo') ? FILTERS[filter] : ''; }
  window.phFilter = f => { filter = f; applyFilter(); renderBar(); };
  window.phHour = h => { S.hour = h; };
  window.phCine = () => { cine = cine === null ? 0 : cine + 1 >= PATHS.length ? null : cine + 1; cineT = 0; renderBar(); };
  window.phBars = () => { bars = !bars; document.body.classList.toggle('letterbox', bars); renderBar(); };
  let cineT = 0;
  function renderBar(){
    const pb = document.getElementById('photoBar'); if(!pb) return;
    let x = pb.querySelector('.phExtra'); if(!x){ x = document.createElement('div'); x.className = 'phExtra'; pb.prepend(x); }
    x.innerHTML = `<select onchange="phFilter(this.value)" title="${t('ph_filter')}">${Object.keys(FILTERS).map(f => `<option value="${f}" ${f === filter ? 'selected' : ''}>🎞️ ${t('ph_' + f)}</option>`).join('')}</select>
      <button onclick="phHour(18.3)">🌅 ${t('ph_golden')}</button><button onclick="phHour(21.5)">🌙 ${t('ph_night')}</button>
      <button class="${cine !== null ? 'on' : ''}" onclick="phCine()">🎬 ${t('ph_cine')}${cine !== null ? ' ' + (cine + 1) + '/' + PATHS.length : ''}</button>
      <button class="${bars ? 'on' : ''}" onclick="phBars()">▭ ${t('ph_bars')}</button>`;
  }
  // capture with the filter baked in
  function wrapPhoto(){
    if(typeof Photo === 'undefined' || Photo._r8) return; Photo._r8 = true;
    const _toggle = Photo.toggle;
    Photo.toggle = function(){ _toggle.apply(this, arguments); if(!Photo.active){ cine = null; bars = false; document.body.classList.remove('letterbox'); } applyFilter(); renderBar(); };
    const _cap = Photo.capture;
    Photo.capture = function(){
      if(filter === 'none' && !bars) return _cap.apply(this, arguments);
      const A = W3.api; A.renderer.render(A.scene, A.camera);
      const src = A.renderer.domElement, c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
      const x = c.getContext('2d'); x.filter = FILTERS[filter] || 'none'; x.drawImage(src, 0, 0); x.filter = 'none';
      if(bars){ const bh = Math.round(c.height * .11); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, bh); x.fillRect(0, c.height - bh, c.width, bh); }
      const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = `shataf-day${S.day}-${Date.now()}.png`; a.click();
      const fl = document.getElementById('flash'); if(fl){ fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go'); }
      try{ _play.call(Sound, 'click'); }catch(e){}
    };
  }
  const _start = startGame;
  startGame = function(){
    _start.apply(this, arguments);
    wrapPhoto();
    W3.hooks.push(dt => {
      if(cine === null || !document.body.classList.contains('photo')) return;
      cineT += dt; const v = PATHS[cine](cineT), A = W3.api;
      A.camera.position.lerp(new A.THREE.Vector3(...v.pos), Math.min(1, dt * 2));
      A.controls.target.lerp(new A.THREE.Vector3(...v.target), Math.min(1, dt * 2));
    });
  };
})();
