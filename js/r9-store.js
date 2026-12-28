// ============================================================
//  ROUND 9 · STORE IDENTITY
//  • sign style: colours, font, a logo, awning colour
//  • store front upgrades: neon outline, window display,
//    founding plaque, and an upstairs showroom (the bigger store)
// ============================================================
(function(){
  Object.assign(STR, {
    ss_title: ['🎨 Sign & awning', '🎨 اللوحة والمظلة'], ss_d: ['Make the front of your shop yours.', 'خلّي واجهة محلك على ذوقك.'],
    ss_colour: ['Sign colour', 'لون اللوحة'], ss_font: ['Lettering', 'الخط'], ss_logo: ['Logo', 'الشعار'], ss_awning: ['Awning', 'المظلة'],
    ss_apply: ['Repaint — {p}', 'إعادة دهان — {p}'], ss_done: ['🎨 Fresh paint on the shop front!', '🎨 دهان جديد لواجهة المحل!'],
    ss_none: ['None', 'بدون'], ss_same: ['That\'s what it looks like already.', 'هيك هي أصلاً.'],
    sf_title: ['🏪 Store front', '🏪 واجهة المحل'],
    sf_neon: ['Neon outline', 'إطار نيون'], sf_neon_d: ['Glows around your sign after dark. +2% walk-ins at night.', 'بيضوي حوالين اللوحة بالليل. +2% زباين بالليل.'],
    sf_display: ['Window display', 'فترينة العرض'], sf_display_d: ['A spot-lit gold shataf turning in the window. +3% walk-ins.', 'شطافة ذهبية بتلف بالفترينة تحت الضو. +3% زباين.'],
    sf_plaque: ['Founding plaque', 'لوحة التأسيس'], sf_plaque_d: ['"Est. Day 1" by the door. People trust an old shop. +0.1★ once.', '"تأسس باليوم 1" جنب الباب. الناس بتثق بالمحل القديم. +0.1★ مرة وحدة.'],
    sf_up: ['Upstairs showroom', 'صالة عرض فوق'], sf_up_d: ['Build a second floor for the fancy models. +6% walk-ins, Gold and Smart shatafs sell 10% easier.', 'ابنِ طابق ثاني للموديلات الفخمة. +6% زباين، والذهبية والذكية بتنباع أسهل 10%.'],
    sf_built: ['Built', 'مبني'], sf_buy: ['Build — {p}', 'ابنِ — {p}'], sf_got: ['🏗️ {x} is ready!', '🏗️ {x} جاهز!'],
    sf_est: ['EST. DAY 1', 'تأسس اليوم 1'], sf_showroom: ['SHOWROOM', 'صالة العرض'],
  });

  const BG = {navy: ['#14324f', '#ffffff'], red: ['#b71c1c', '#ffffff'], green: ['#1b5e20', '#ffd54f'], black: ['#111418', '#ffc83d'],
    purple: ['#4a148c', '#ffffff'], teal: ['#00695c', '#ffffff'], cream: ['#fff3e0', '#14324f'], pink: ['#ad1457', '#ffffff']};
  const FONTS = {sans: 'system-ui, sans-serif', serif: 'Georgia, "Times New Roman", serif', block: 'Impact, "Arial Black", sans-serif',
    script: '"Segoe Script", "Brush Script MT", cursive', mono: '"Courier New", monospace'};
  const LOGOS = ['', '🚿', '💧', '👑', '⭐', '🔧', '🌴', '🦅'];
  const AWN = {blue: '#2f7fd8', red: '#d32f2f', green: '#388e3c', orange: '#f57c00', purple: '#7b1fa2', black: '#263238'};
  const REPAINT = 200;
  const FRONT = {neon: 600, display: 900, plaque: 150, upstairs: 12000};

  const style = () => Object.assign({bg: 'navy', font: 'sans', logo: '', awning: 'blue'}, (S && S.signStyle) || {});
  // used by the store-name sign (r8-name.js)
  window.SIGN_STYLE = () => { const s = style(); const c = BG[s.bg] || BG.navy; return {bg: c[0], fg: c[1], font: FONTS[s.font] || FONTS.sans, logo: s.logo || '', key: JSON.stringify(s)}; };

  // ---------- Decor tab cards ----------
  let draft = null;
  const swatch = (k, col, on, fn) => `<button class="ssSw ${on ? 'on' : ''}" style="background:${col}" onclick="${fn}('${k}')" title="${k}"></button>`;
  function styleCard(){
    if(!draft) draft = style();
    const changed = JSON.stringify(draft) !== JSON.stringify(style());
    const prev = BG[draft.bg] || BG.navy, name = (window.storeName && storeName()) || 'SHATAF STORE';
    return `<div class="card ssCard"><b>${t('ss_title')}</b><div class="muted">${t('ss_d')}</div>
      <div class="ssPrev" style="background:${prev[0]};color:${prev[1]};font-family:${FONTS[draft.font]}">${draft.logo ? draft.logo + ' ' : ''}${name.toUpperCase().replace(/[<>&]/g, '')}${draft.logo ? ' ' + draft.logo : ''}</div>
      <div class="ssAwnPrev">${Array.from({length: 10}, (_, i) => `<i style="background:${i % 2 ? '#fff' : AWN[draft.awning]}"></i>`).join('')}</div>
      <div class="ssRow"><span>${t('ss_colour')}</span><div>${Object.keys(BG).map(k => swatch(k, `linear-gradient(135deg,${BG[k][0]} 60%,${BG[k][1]} 60%)`, draft.bg === k, 'ssBg')).join('')}</div></div>
      <div class="ssRow"><span>${t('ss_font')}</span><div>${Object.keys(FONTS).map(k => `<button class="ssFont ${draft.font === k ? 'on' : ''}" style="font-family:${FONTS[k]}" onclick="ssFont('${k}')">Aa</button>`).join('')}</div></div>
      <div class="ssRow"><span>${t('ss_logo')}</span><div>${LOGOS.map(l => `<button class="ssFont ${draft.logo === l ? 'on' : ''}" onclick="ssLogo('${l}')">${l || '✖'}</button>`).join('')}</div></div>
      <div class="ssRow"><span>${t('ss_awning')}</span><div>${Object.keys(AWN).map(k => swatch(k, AWN[k], draft.awning === k, 'ssAwn')).join('')}</div></div>
      <div class="row center">${btn(t('ss_apply', {p: fmt(cost())}), 'ssApply()', cost(), 'gold', changed ? '' : 'disabled')}</div></div>`;
  }
  const cost = () => S.mode === 'sandbox' ? 0 : REPAINT;
  const redraw = () => { if(typeof renderAll === 'function') renderAll(); };
  window.ssBg = k => { draft.bg = k; redraw(); };
  window.ssFont = k => { draft.font = k; redraw(); };
  window.ssLogo = k => { draft.logo = k; redraw(); };
  window.ssAwn = k => { draft.awning = k; redraw(); };
  window.ssApply = () => {
    if(JSON.stringify(draft) === JSON.stringify(style())) return toast(t('ss_same'));
    if(cost() && !spend(cost())) return;
    S.signStyle = Object.assign({}, draft);
    toast(t('ss_done')); try{ Sound.play('cash'); }catch(e){}
    applyLook(); redraw();
  };

  function frontCard(){
    const f = S.front || {};
    const row = k => `<div class="sfRow"><div class="grow"><b>${t('sf_' + (k === 'upstairs' ? 'up' : k))}</b><div class="muted">${t('sf_' + (k === 'upstairs' ? 'up' : k) + '_d')}</div></div>
      ${f[k] ? `<span class="tag">✔ ${t('sf_built')}</span>` : btn(t('sf_buy', {p: fmt(FRONT[k])}), `buyFront('${k}')`, FRONT[k], k === 'upstairs' ? 'gold' : 'green')}</div>`;
    return `<div class="card sfCard"><b>${t('sf_title')}</b>${['neon', 'display', 'plaque', 'upstairs'].map(row).join('')}</div>`;
  }
  window.buyFront = k => {
    S.front = S.front || {};
    if(S.front[k] || !spend(FRONT[k])) return;
    S.front[k] = true;
    if(k === 'plaque') S.rep = clamp(S.rep + .1, 1, 5);
    toast(t('sf_got', {x: t('sf_' + (k === 'upstairs' ? 'up' : k))})); try{ Sound.play('cash'); celebrate(k === 'upstairs' ? 6 : 2); }catch(e){}
    applyLook(); redraw();
  };

  const _tabDecor = tabDecor;
  tabDecor = function(){
    const html = _tabDecor.apply(this, arguments);
    return frontCard() + styleCard() + html;
  };

  // ---------- effects on customers ----------
  const _cm = computeMods;
  computeMods = function(){
    _cm.apply(this, arguments);
    const f = S.front; if(!f) return;
    const m = MOD;
    if(f.display) m.entry *= 1.03;
    if(f.neon && (S.hour >= 18 || S.hour < 6)) m.entry *= 1.02;
    if(f.upstairs){ m.entry *= 1.06; m.willingK.gold = (m.willingK.gold || 1) * 1.1; m.willingK.smart = (m.willingK.smart || 1) * 1.1; }
  };

  // ---------- 3D ----------
  let A, band = null, awnings = [], neon = null, display = null, plaque = null, upstairs = null, upWin = [];
  function findParts(){
    const SW = A.SX1 - A.SX0;
    A.store.children.forEach(o => {
      if(!o.isMesh || o.geometry.type !== 'BoxGeometry') return;
      const p = o.geometry.parameters;
      if(Math.abs(p.width - (SW + .4)) < .01 && Math.abs(p.height - 1.6) < .01 && Math.abs(o.position.y - 6) < .01 && Math.abs(o.position.z) < .01) band = o;
      if(Math.abs(o.position.y - 5.05) < .01 && Math.abs(p.depth - 1.4) < .01 && o.material.color.getHexString() === '2f7fd8') awnings.push(o);
    });
    if(band) band.material = band.material.clone();
    if(awnings.length){ const m = awnings[0].material.clone(); awnings.forEach(a => a.material = m); }
  }
  function build(){
    const {THREE, box, store, label, textFill} = A;
    const SX0 = A.SX0, SX1 = A.SX1, SW = SX1 - SX0, SC = (SX0 + SX1) / 2;
    // neon: four glowing tubes around the sign
    neon = new THREE.Group(); store.add(neon);
    const nm = new THREE.MeshStandardMaterial({color: 0xff4fa3, emissive: 0xff4fa3, emissiveIntensity: .3});
    neon.userData.mat = nm;
    const tube = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .08), nm); m.position.set(x, y, .26); neon.add(m); };
    tube(SW - .4, .07, SC, 6.72); tube(SW - .4, .07, SC, 5.28); tube(.07, 1.5, SC - (SW - .4) / 2, 6); tube(.07, 1.5, SC + (SW - .4) / 2, 6);
    // window display: podium, a turning gold shataf, a soft glow disc
    const doorL = X(DOOR_X) - .85, wx = (SX0 + doorL) / 2;
    display = new THREE.Group(); display.position.set(wx, .2, -1); store.add(display);
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(.55, .65, .9, 20), new THREE.MeshStandardMaterial({color: 0x1b2a4a, roughness: .4})); pod.position.y = .45; display.add(pod);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.6, .04, 8, 32), new THREE.MeshStandardMaterial({color: 0xffc83d, emissive: 0xffc83d, emissiveIntensity: .6})); ring.rotation.x = Math.PI / 2; ring.position.y = .91; display.add(ring);
    const star = W3.makeShataf('gold', 1.5); star.position.y = 1.25; display.add(star); display.userData.star = star;
    const lamp = new THREE.PointLight(0xffe2a0, 0, 4.5, 1.6); lamp.position.set(0, 2.6, .6); display.add(lamp); display.userData.lamp = lamp;
    const halo = new THREE.Mesh(new THREE.CircleGeometry(.9, 24), new THREE.MeshBasicMaterial({color: 0xfff1b0, transparent: true, opacity: .18, depthWrite: false})); halo.position.set(0, 1.4, -.5); display.add(halo); display.userData.halo = halo;
    // plaque by the door
    plaque = label(256, 128, .9, .45, (x, w, h) => { x.fillStyle = '#b08d57'; x.fillRect(0, 0, w, h); x.strokeStyle = '#5d4037'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8); textFill(x, w, h, t('sf_est'), 'bold 34px Georgia, serif', '#3e2723'); });
    plaque.mesh.position.set(X(DOOR_X) + 1.3, 2.4, .2); store.add(plaque.mesh);
    // upstairs showroom: a second floor on top of the shop
    upstairs = new THREE.Group(); store.add(upstairs);
    box(SW + .2, 4.2, 12, '#efe2c8', SC, 9.1, -6, upstairs);
    box(SW + .5, .35, 12.3, '#14324f', SC, 11.3, -6, upstairs);
    const wm = new THREE.MeshStandardMaterial({color: 0x9fd0f5, roughness: .1, emissive: 0xffd89a, emissiveIntensity: 0});
    upstairs.userData.winMat = wm;
    const n = 6, ww = (SW - 2) / n;
    const fm = new THREE.MeshStandardMaterial({color: 0x14324f, roughness: .6});
    for(let i = 0; i < n; i++){
      const cx = SX0 + 1 + ww * (i + .5);
      const fr = new THREE.Mesh(new THREE.BoxGeometry(ww - .3, 2.4, .1), fm); fr.position.set(cx, 9.1, .02); upstairs.add(fr);
      const w = new THREE.Mesh(new THREE.BoxGeometry(ww - .55, 2.15, .1), wm); w.position.set(cx, 9.1, .07); upstairs.add(w); upWin.push(w);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(.08, 2.15, .12), fm); bar.position.set(cx, 9.1, .1); upstairs.add(bar);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(ww - .2, .12, .3), fm); sill.position.set(cx, 7.92, .15); upstairs.add(sill);
    }
    const sr = label(512, 80, 4.5, .7, (x, w, h) => textFill(x, w, h, t('sf_showroom'), 'bold 46px system-ui', '#fff', '#14324f')); sr.mesh.position.set(SC, 10.75, .1); upstairs.add(sr.mesh);
    upstairs.userData.sign = sr;
  }
  let lastLang = '';
  function applyLook(){
    if(!A) return;
    const s = style(), f = S.front || {};
    const c = BG[s.bg] || BG.navy;
    if(band) band.material.color.set(c[0]);
    if(awnings.length) awnings[0].material.color.set(AWN[s.awning] || AWN.blue);
    const nm = neon.userData.mat; nm.color.set(c[1] === '#ffffff' ? 0xff4fa3 : c[1]); nm.emissive.copy(nm.color);
    neon.visible = !!f.neon; display.visible = !!f.display; plaque.mesh.visible = !!f.plaque; upstairs.visible = !!f.upstairs;
  }
  function tick(dt, tnow){
    const dk = A.darkness(S.hour);
    if(neon.visible) neon.userData.mat.emissiveIntensity = .25 + 1.2 * dk * (.92 + .08 * Math.sin(tnow * 9));
    if(display.visible){ display.userData.star.rotation.y = tnow * .8; display.userData.lamp.intensity = 1.2 + 1.8 * dk; display.userData.halo.material.opacity = .1 + .06 * dk; }
    if(upstairs.visible) upstairs.userData.winMat.emissiveIntensity = .9 * dk;
    if(S.lang !== lastLang){ lastLang = S.lang;
      plaque.set('p' + S.lang, (x, w, h) => { x.fillStyle = '#b08d57'; x.fillRect(0, 0, w, h); x.strokeStyle = '#5d4037'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8); A.textFill(x, w, h, t('sf_est'), 'bold 34px Georgia, serif', '#3e2723'); });
      upstairs.userData.sign.set('s' + S.lang, (x, w, h) => A.textFill(x, w, h, t('sf_showroom'), 'bold 46px system-ui', '#fff', '#14324f'));
    }
  }
  function setup(){
    A = W3.api; if(!A) return;
    findParts(); build(); applyLook();
    W3.hooks.push(tick);
  }
  const _start = startGame;
  startGame = function(){ _start.apply(this, arguments); try{ setup(); }catch(e){ console.warn('store look', e); } };
})();
