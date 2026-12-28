// ============================================================
//  POV — walk the shop through your own eyes
//  Sits on top of walk mode (js/extras-world.js), which still moves the player and
//  knows where you may go. This file puts the camera in the player's head.
//  Mouse look on computers, drag on touch screens, right stick on a controller. V swaps
//  between your own eyes and the camera behind you.
// ============================================================
const POV = {on: false, pitch: 0};
(function(){
  Object.assign(STR, {
    pov: ['POV', 'منظور الشخص'],
    pov_hint: ['WASD to move · Mouse to look · E or click to act · Q for your phone · V to switch view', 'WASD للحركة · الماوس للنظر · E أو كبسة للتنفيذ · Q للموبايل · V لتغيير المنظور'],
    pov_click: ['Click to look around · Esc to exit', 'اكبس لتتطلع حواليك · Esc للخروج'],
    pov_touch: ['Drag to look around', 'اسحب لتتطلع حواليك'],
    pov_swap: ['Switch view', 'غيّر المنظور'],
  });
  const TR = {
    fr: ['Vue subjective', 'WASD pour bouger · Souris pour regarder · E ou clic pour agir · Q pour le téléphone · V pour changer de vue', 'Cliquez pour regarder autour · Échap pour quitter', 'Glissez pour regarder autour', 'Changer de vue'],
    tr: ['Birinci şahıs', 'Hareket: WASD · Bakış: fare · İşlem: E veya tık · Telefon: Q · Görünüm: V', 'Etrafa bakmak için tıkla · Çıkmak için Esc', 'Etrafa bakmak için sürükle', 'Görünümü değiştir'],
    de: ['Ich-Perspektive', 'WASD zum Bewegen · Maus zum Umsehen · E oder Klick für Aktion · Q fürs Handy · V wechselt die Ansicht', 'Klicken zum Umsehen · Esc zum Beenden', 'Ziehen zum Umsehen', 'Ansicht wechseln'],
    ur: ['اپنی نظر سے', 'چلنے کے لیے WASD · دیکھنے کے لیے ماؤس · کام کے لیے E یا کلک · فون کے لیے Q · منظر بدلنے کے لیے V', 'اِدھر اُدھر دیکھنے کے لیے کلک کریں · باہر نکلنے کے لیے Esc', 'اِدھر اُدھر دیکھنے کے لیے گھسیٹیں', 'منظر بدلیں'],
    id: ['Sudut pandang orang pertama', 'WASD untuk bergerak · Mouse untuk melihat · E atau klik untuk beraksi · Q untuk ponsel · V untuk ganti tampilan', 'Klik untuk melihat sekeliling · Esc untuk keluar', 'Geser untuk melihat sekeliling', 'Ganti tampilan'],
    ms: ['Pandangan orang pertama', 'WASD untuk bergerak · Tetikus untuk melihat · E atau klik untuk bertindak · Q untuk telefon · V untuk tukar pandangan', 'Klik untuk melihat sekeliling · Esc untuk keluar', 'Seret untuk melihat sekeliling', 'Tukar pandangan'],
    bn: ['নিজের চোখে', 'চলতে WASD · দেখতে মাউস · কাজ করতে E বা ক্লিক · ফোনের জন্য Q · দৃশ্য বদলাতে V', 'চারপাশ দেখতে ক্লিক করুন · বেরোতে Esc', 'চারপাশ দেখতে টেনে নিন', 'দৃশ্য বদলান'],
  };
  for(const l in TR) if(typeof LANG_DICT !== 'undefined' && LANG_DICT[l]) ['pov', 'pov_hint', 'pov_click', 'pov_touch', 'pov_swap'].forEach((k, i) => { LANG_DICT[l][k] = TR[l][i]; });

  const calm = matchMedia('(prefers-reduced-motion:reduce)'), coarse = matchMedia('(pointer:coarse)');
  let A, canvas, keep = null, ceiling, bob = 0, sway = 0, padBtn = false, padUp = false, drag = null, refused = false;
  const locked = () => document.pointerLockElement === canvas;
  const free = () => { if(locked()) document.exitPointerLock(); };
  const lock = () => { if(coarse.matches || locked() || !canvas.requestPointerLock) return; try{ const p = canvas.requestPointerLock(); if(p && p.catch) p.catch(() => {}); }catch(e){ refused = true; } };
  // something on screen needs the mouse: a window, or a customer who wants to haggle
  const needsMouse = () => { const h = document.getElementById('haggleBox'); return PovPhone.isUp() || !!(h && h.offsetHeight > 4) || [...document.querySelectorAll('.modal')].some(m => m.style.display === 'flex'); };
  const look = (dx, dy, k) => { Walk.P.yaw -= dx * k; POV.pitch = Math.max(-1.35, Math.min(1.35, POV.pitch - dy * k)); };

  function apply(on){
    POV.on = on; document.body.classList.toggle('pov', on);
    const c = A.camera;
    if(on && !keep) keep = {fov: c.fov, near: c.near};
    c.fov = on ? 68 : keep ? keep.fov : c.fov; c.near = on ? .07 : keep ? keep.near : c.near; c.updateProjectionMatrix();
    if(!on) keep = null;
    ceiling.visible = on; POV.pitch = 0; if(!on) PovPhone.lower();
    Walk.mesh.children.forEach(o => { if(o.geometry && o.geometry.type === 'ConeGeometry') o.visible = !on; });   // the marker over your head
    if(!on) free();
  }
  POV.start = () => { if(!A || document.body.classList.contains('titleUp')) return; if(!Walk.active) Walk.start(); apply(true); lock(); };
  POV.look = lock;
  POV.swap = () => { if(!Walk.active) return; apply(!POV.on); if(POV.on) lock(); };

  function setup(){
    A = W3.api; canvas = A.renderer.domElement;
    // the shop has no roof so you can look in from above; from inside it gets a ceiling. It faces down, so only you see it
    ceiling = new A.THREE.Mesh(new A.THREE.PlaneGeometry(A.SX1 - A.SX0, 12), new A.THREE.MeshStandardMaterial({color: '#efe6d4', roughness: .95, emissive: '#efe6d4', emissiveIntensity: .32}));
    ceiling.rotation.x = Math.PI / 2; ceiling.position.set((A.SX0 + A.SX1) / 2, 6.62, -6); ceiling.visible = false; A.store.add(ceiling);

    // some browsers refuse to capture the mouse: dragging still works, so say that instead
    document.addEventListener('pointerlockerror', () => { refused = true; }); document.addEventListener('pointerlockchange', () => { if(locked()) refused = false; });
    const stop = Walk.stop;
    Walk.stop = function(){ if(POV.on) apply(false); return stop.apply(this, arguments); };

    let from = null;
    canvas.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY]; });
    canvas.addEventListener('click', e => {
      if(!POV.on || locked() || (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 6)) return;
      if(PovPhone.isUp()) PovPhone.lower();      // tapping past the phone puts it away
      if(!needsMouse()) lock();
    });
    document.addEventListener('mousemove', e => { if(POV.on && locked()) look(Math.max(-150, Math.min(150, e.movementX)), Math.max(-150, Math.min(150, e.movementY)), .0023); });
    // with the mouse captured a click means "do it"; keep it away from the click-on-the-counter code
    for(const type of ['pointerdown', 'pointerup']) addEventListener(type, e => { if(POV.on && locked()){ e.stopPropagation(); if(type === 'pointerdown' && e.button === 0) Walk.interact(); } }, true);
    // dragging: walk mode already turns left and right, this adds up and down
    canvas.addEventListener('pointerdown', e => { if(POV.on) drag = {id: e.pointerId, y: e.clientY}; });
    addEventListener('pointermove', e => { if(POV.on && drag && drag.id === e.pointerId && !locked()){ look(0, e.clientY - drag.y, .006); drag.y = e.clientY; } });
    for(const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { drag = null; });
    addEventListener('keydown', e => { if(e.code === 'KeyV' && !e.repeat && Walk.active && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')){ POV.swap(); e.preventDefault(); } });

    W3.hooks.push(dt => {
      if(!Walk.active) return;
      const P = Walk.P, gp = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null;
      if(gp){
        const b = !!(gp.buttons[11] && gp.buttons[11].pressed); if(b && !padBtn) POV.swap(); padBtn = b;
        const u = !!(gp.buttons[12] && gp.buttons[12].pressed); if(POV.on && u && !padUp) PovPhone.toggle(); padUp = u;
        const ry = gp.axes[3] || 0; if(POV.on && Math.abs(ry) > .18) look(0, ry * dt * 1.8, 1);
      }
      if(!POV.on) return;
      if(locked() && needsMouse()) free();
      // head height, a little in front of the face so you can look down at your own shirt and shoes
      bob += ((P.walking && !calm.matches ? 1 : 0) - bob) * Math.min(1, dt * 8); sway = P.phase;
      const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), side = Math.cos(sway) * .018 * bob, up = Math.abs(Math.sin(sway)) * .035 * bob, cp = Math.cos(POV.pitch);
      const x = P.x + fx * .27 - fz * side, y = 2.1 + up, z = P.z + fz * .27 + fx * side;
      A.camera.position.set(x, y, z);
      A.camera.lookAt(x + fx * cp, y + Math.sin(POV.pitch), z + fz * cp);
      const el = document.getElementById('walkHint');
      if(el && el.textContent === t('walk_hint')){ const s = t(coarse.matches || refused ? 'pov_touch' : locked() ? 'pov_hint' : 'pov_click'); if(el.dataset.pov !== s) el.dataset.pov = s; } else if(el) delete el.dataset.pov;
    });
  }

  const hud = renderWalkHud;
  renderWalkHud = function(){
    hud.apply(this, arguments);
    const el = document.getElementById('walkHud'); if(!el) return;
    el.insertAdjacentHTML('beforeend', `<button class="exitw povSwap" onclick="POV.swap()">👀 ${t('pov_swap')}</button><div id="povDot"></div>`);
  };
  const _start = startGame;
  startGame = function(){ _start.apply(this, arguments); try{ setup(); }catch(e){ console.warn('pov', e); } };
})();
