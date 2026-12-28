'use strict';
// ============================================================
//  EXTRA 3D — seasons, night market & fireworks, staff, dirt, VIP limo,
//  walk-around mode and photo mode
// ============================================================
const Walk = {active: false};
const Photo = {active: false, hideBubbles: false};

const _initWorld = initWorld;
initWorld = function(){ _initWorld(); initExtrasWorld(); };

function initExtrasWorld(){
  const A = W3.api, THREE = A.THREE, scene = A.scene, mat = A.mat, box = A.box;
  const leafMat = mat('#3f8f3f', {flatShading: true}), groundMat = mat('#8fa06a');
  const SEASON_COL = {spring: ['#4caf50', '#8fae6a'], summer: ['#5d8f2f', '#a9a66c'], autumn: ['#d2691e', '#9b8e5a'], winter: ['#8aa39a', '#cdd3d6'], ramadan: ['#3f8f3f', '#8fa06a']};
  let lastSeason = null;

  // ---------- night market ----------
  const market = new THREE.Group(); scene.add(market);
  const stallCols = ['#c62828', '#1565c0', '#2e7d32', '#6a1b9a', '#ef6c00', '#00838f'];
  for(let i = 0; i < 7; i++){
    const x = -34 + i * 9;
    box(3, 1, 1.4, '#8d6e63', x, .7, 14.2, market);
    for(const dx of [-1.4, 1.4]) box(.1, 2.6, .1, '#5d4037', x + dx, 1.5, 13.6, market);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.1, 4), mat(stallCols[i % 6]));
    roof.position.set(x, 3.2, 14.1); roof.rotation.y = Math.PI / 4; roof.castShadow = true; market.add(roof);
    for(let k = 0; k < 5; k++){
      const s = A.makeShataf(['basic', 'chrome', 'gold'][k % 3], .8); s.position.set(x - 1.1 + k * .55, 1.22, 14.0); market.add(s);
    }
  }
  const bulbs = [];
  for(let i = 0; i < 60; i++){
    const b = new THREE.Mesh(new THREE.SphereGeometry(.09, 6, 4), new THREE.MeshStandardMaterial({color: 0xffe082, emissive: [0xffe082, 0xff8a65, 0x80deea][i % 3], emissiveIntensity: 2}));
    const x = -36 + i * 1.05; b.position.set(x, 3.9 - Math.abs(Math.sin(i * .5)) * .5, 13.4); market.add(b); bulbs.push(b);
  }
  const marketLight = new THREE.PointLight(0xffc27a, 0, 40, 1); marketLight.position.set(-6, 5, 14); market.add(marketLight);

  // ---------- fireworks ----------
  const bursts = [];
  const fwGeo = n => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); return g; };
  function burst(){
    const n = 90, g = fwGeo(n), pos = g.attributes.position.array, vel = [];
    const cx = -30 + Math.random() * 70, cy = 16 + Math.random() * 10, cz = -14 - Math.random() * 10;
    for(let i = 0; i < n; i++){
      pos.set([cx, cy, cz], i * 3);
      const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), sp = 7 + Math.random() * 5;
      vel.push([Math.sin(ph) * Math.cos(th) * sp, Math.cos(ph) * sp, Math.sin(ph) * Math.sin(th) * sp]);
    }
    const col = new THREE.Color().setHSL(Math.random(), 1, .55);
    const pts = new THREE.Points(g, new THREE.PointsMaterial({color: col, size: 1.3, transparent: true, opacity: 1, fog: false, depthWrite: false}));
    scene.add(pts); bursts.push({pts, vel, life: 0});
    Sound.play('pop');
  }
  let fwTimer = 0;

  // ---------- staff, cameras, dirt, limo ----------
  const guard = A.makePersonMesh({skin: '#a86b43', shirt: '#1a237e', pants: '#1a237e', hair: '#111111'}, {});
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, .12, 12), mat('#0d1442')); cap.position.y = 2.05; guard.add(cap);
  const badge = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, .02), mat('#ffd54f', {metalness: .8})); badge.position.set(.15, 1.45, .17); guard.add(badge);
  guard.position.set(X(DOOR_X) - 1.4, .22, -1.1); guard.rotation.y = 0.4; A.store.add(guard);
  const cleaner = A.makePersonMesh({skin: '#e0ac83', shirt: '#4db6ac', pants: '#37474f', hair: '#5a3a22', scarf: '#00796b'}, {apron: true, apronColor: '#b2dfdb'});
  const mopG = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.6, 6), mat('#8d6e63')); stick.rotation.z = .5; stick.position.set(.55, .9, .3); mopG.add(stick);
  const head = new THREE.Mesh(new THREE.BoxGeometry(.5, .08, .2), mat('#e0e0e0')); head.position.set(.95, .12, .3); mopG.add(head);
  cleaner.add(mopG); A.store.add(cleaner);
  const camsG = new THREE.Group(); A.store.add(camsG);
  for(const [x, z] of [[A.SX0 + .6, -11.4], [A.SX1 - .6, -11.4], [A.SX1 - .6, -.8]]){
    const d = new THREE.Mesh(new THREE.SphereGeometry(.25, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#212121', {roughness: .2}));
    d.position.set(x, 6.2, z); d.rotation.x = Math.PI; camsG.add(d);
    const led = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 4), new THREE.MeshStandardMaterial({color: 0xff1744, emissive: 0xff1744, emissiveIntensity: 2})); led.position.set(x, 6.0, z + .2); camsG.add(led);
  }
  const dirtTex = A.canvasTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(70,50,30,.9)'); g.addColorStop(1, 'rgba(70,50,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const dirt = [];
  for(let i = 0; i < 18; i++){
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: dirtTex, transparent: true, opacity: 0, depthWrite: false}));
    m.rotation.x = -Math.PI / 2; const s = .8 + Math.random() * 1.6; m.scale.set(s, s, 1);
    m.position.set(A.SX0 + 1 + Math.random() * (A.SX1 - A.SX0 - 2), .245, -1 - Math.random() * 5.5);
    m.userData.th = i / 18; A.store.add(m); dirt.push(m);
  }
  const limo = new THREE.Group(); scene.add(limo);
  box(6.5, 1, 1.9, mat('#111111', {metalness: .6, roughness: .25}), 0, .8, 0, limo);
  box(4.2, .8, 1.8, mat('#1c1c1c', {metalness: .6, roughness: .25}), -.3, 1.6, 0, limo);
  box(4, .55, 1.82, mat('#263238', {metalness: .3, roughness: .1}), -.3, 1.65, 0, limo);
  for(const [wx, wz] of [[-2.3, .9], [-2.3, -.9], [2.3, .9], [2.3, -.9]]){ const w = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .3, 14), mat('#0a0a0a')); w.rotation.x = Math.PI / 2; w.position.set(wx, .4, wz); limo.add(w); }
  const flag = new THREE.Mesh(new THREE.BoxGeometry(.02, .3, .4), mat('#e0a526')); flag.position.set(3.1, 1.5, .8); limo.add(flag);
  limo.position.set(X(DOOR_X) + 4, 0, 7.6); limo.rotation.y = Math.PI;

  // ---------- player (walk mode) ----------
  const player = A.makePersonMesh({skin: '#e0ac83', shirt: '#14324f', pants: '#2c3e50', hair: '#1b1b1b'}, {apron: true, apronColor: '#2f7fd8'});
  const crown = new THREE.Mesh(new THREE.ConeGeometry(.12, .3, 4), new THREE.MeshStandardMaterial({color: 0xffd54f, emissive: 0xffb300, emissiveIntensity: .6}));
  crown.position.y = 2.6; crown.rotation.x = Math.PI; player.add(crown);
  player.visible = false; scene.add(player); Walk.mesh = player;
  const P = {x: X(DOOR_X), z: 3, yaw: Math.PI, phase: 0, walking: false};
  const keys = {}; Walk.P = P;
  const doorX = X(DOOR_X), cx = X(342);
  function walkable(x, z){
    if(x > -60 && x < 50 && z > 0.5 && z < 5.4) return true;                       // sidewalk
    if(Math.abs(x - doorX) < 0.75 && z > -0.7 && z <= 0.6) return true;            // doorway
    if(x > A.SX0 + 0.4 && x < A.SX1 - 0.4 && z > -11.4 && z < -0.4){                 // inside store
      if(Math.abs(x - cx) < 2.4 && z < -5.6 && z > -7.2) return false;              // counter
      if(x < X(272) && z < -6.3) return false;                                      // shelves
      return true;
    }
    return false;
  }
  const nearCounter = () => Math.hypot(P.x - cx, P.z - (-5.2)) < 2.6;
  const inStore = () => P.z < -0.4;
  Walk.start = () => {
    if(Photo.active) Photo.toggle();
    Walk.active = W3.walking = true; A.controls.enabled = false; player.visible = true;
    P.x = doorX; P.z = 3; P.yaw = Math.PI;
    document.body.classList.add('walking'); renderWalkHud();
  };
  Walk.stop = () => {
    Walk.active = W3.walking = false; A.controls.enabled = true; player.visible = false;
    document.body.classList.remove('walking');
    W3.camView('store');
  };
  Walk.key = (k, down) => { keys[k] = down; };
  Walk.interact = () => {
    if(!Walk.active) return;
    if(nearCounter()) { if(serve()) Sound.play('cash'); }
    else if(inStore() && !spotless()){ mop(8); mopLabel(); }
  };
  // mopping shows how clean the shop is now: one label at a time, in front of you so first person sees it too
  const spotless = () => Math.round(S.clean) >= 100;
  let mopped = null;
  function mopLabel(){
    clearMop();
    mopped = {x: P.x + Math.sin(P.yaw) * 2, y: 2, z: P.z + Math.cos(P.yaw) * 2, text: `🧼 ${t('cleanliness')} ${Math.round(S.clean)}%`, color: '#fff', t: 0};
    floats.push(mopped);
  }
  function clearMop(){ if(mopped) floats = floats.filter(f => f !== mopped); mopped = null; }
  addEventListener('keydown', e => {
    if(!Walk.active) return;
    if(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'].includes(e.code)){ keys[e.code] = true; e.preventDefault(); }
    if(e.code === 'KeyE'){ Walk.interact(); e.preventDefault(); }
    if(e.code === 'Escape') Walk.stop();
  });
  addEventListener('keyup', e => { keys[e.code] = false; });
  let drag = null;
  A.renderer.domElement.addEventListener('pointerdown', e => { if(Walk.active) drag = e.clientX; });
  addEventListener('pointerup', () => drag = null);
  addEventListener('pointermove', e => { if(Walk.active && drag !== null){ P.yaw -= (e.clientX - drag) * 0.006; drag = e.clientX; } });

  // ---------- photo mode ----------
  Photo.toggle = () => {
    Photo.active = !Photo.active;
    document.body.classList.toggle('photo', Photo.active);
    setTimeout(() => dispatchEvent(new Event('resize')), 30);
  };
  Photo.capture = () => {
    A.renderer.render(A.scene, A.camera);
    const url = A.renderer.domElement.toDataURL('image/png');
    const a = document.createElement('a'); a.href = url; a.download = `shataf-day${S.day}-${Date.now()}.png`; a.click();
    const fl = document.getElementById('flash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go');
    Sound.play('click');
  };

  // ---------- per-frame ----------
  const tmp = new THREE.Vector3();
  W3.hooks.push((dt, tnow) => {
    const h = S.hour, dk = A.darkness(h), se = season();
    // seasons
    if(se !== lastSeason){ lastSeason = se; leafMat.color.set(SEASON_COL[se][0]); groundMat.color.set(SEASON_COL[se][1]); }
    // night market
    const festive = hasEvent('eid') || MOD.ramadan;
    market.visible = festive && (h >= 18 || h < 1);
    if(market.visible){ marketLight.intensity = 3; bulbs.forEach((b, i) => b.material.emissiveIntensity = 1.2 + Math.sin(tnow * 4 + i) * .8); }
    // fireworks
    fwTimer -= dt;
    const fwOn = performance.now() < fireworksUntil || (hasEvent('eid') && (h >= 20 || h < 0.5));
    if(fwOn && fwTimer <= 0){ burst(); fwTimer = .35 + Math.random() * .6; }
    for(const b of [...bursts]){
      b.life += dt;
      const pos = b.pts.geometry.attributes.position.array;
      for(let i = 0; i < b.vel.length; i++){ const v = b.vel[i]; v[1] -= 6 * dt; v[0] *= .985; v[2] *= .985; pos[i * 3] += v[0] * dt; pos[i * 3 + 1] += v[1] * dt; pos[i * 3 + 2] += v[2] * dt; }
      b.pts.geometry.attributes.position.needsUpdate = true;
      b.pts.material.opacity = Math.max(0, 1 - b.life / 1.8);
      if(b.life > 1.8){ scene.remove(b.pts); b.pts.geometry.dispose(); bursts.splice(bursts.indexOf(b), 1); }
    }
    // staff & security
    guard.visible = !!S.staff.guard;
    if(guard.visible) A.animatePerson({walking: false, phase: tnow * 2}, guard, {});
    cleaner.visible = !!S.staff.cleaner;
    if(cleaner.visible){
      const tt = tnow * .25;
      const nx = A.SX0 + 2 + (Math.sin(tt) * .5 + .5) * (A.SX1 - A.SX0 - 6), nz = -2 - (Math.sin(tt * 2.3) * .5 + .5) * 3;
      const dx = nx - cleaner.position.x, dz = nz - cleaner.position.z;
      if(Math.abs(dx) + Math.abs(dz) > .001) cleaner.rotation.y = Math.atan2(dx, dz);
      cleaner.position.set(nx, .22, nz);
      mopG.rotation.y = Math.sin(tnow * 5) * .4;
      A.animatePerson({walking: true, phase: tnow * 5}, cleaner, {});
    }
    camsG.visible = !!S.staff.cameras;
    const dirtLvl = 1 - S.clean / 100;
    for(const d of dirt) d.material.opacity = clamp((dirtLvl - d.userData.th * .9) * 2.2, 0, .85);
    limo.visible = vipPresent();
    // VIP & thief looks
    for(const [p, m] of A.personMeshes){
      if(m.userData.extraDone) continue;
      m.userData.extraDone = true;
      if(p.vip){
        const agal = new THREE.Mesh(new THREE.TorusGeometry(.22, .035, 6, 16), mat('#111111')); agal.rotation.x = Math.PI / 2; agal.position.y = 2.06; m.add(agal);
        const cord = new THREE.Mesh(new THREE.BoxGeometry(.05, .5, .05), mat('#e0a526')); cord.position.set(-.15, 1.4, .17); m.add(cord);
      }
      if(p.thief){
        const hood = new THREE.Mesh(new THREE.SphereGeometry(.28, 12, 8, Math.PI / 2 + .9, Math.PI * 2 - 1.8), mat('#1b1f23', {side: THREE.DoubleSide})); hood.position.y = 1.92; m.add(hood);
        const mask = new THREE.Mesh(new THREE.BoxGeometry(.3, .08, .05), mat('#000000')); mask.position.set(0, 1.92, .2); m.add(mask);
      }
    }
    // labels fade with game time, so while the game is paused this one fades by itself
    if(mopped){ if(!S.speed) mopped.t += dt; if(mopped.t >= 1.6 || !floats.includes(mopped)) clearMop(); }
    // walk mode
    if(Walk.active){
      let f = 0, s = 0;
      if(keys.KeyW || keys.ArrowUp || keys.up) f += 1;
      if(keys.KeyS || keys.ArrowDown || keys.down) f -= 1;
      if(keys.KeyA || keys.left) s -= 1;
      if(keys.KeyD || keys.right) s += 1;
      if(keys.ArrowLeft) P.yaw += 2.2 * dt;
      if(keys.ArrowRight) P.yaw -= 2.2 * dt;
      const sp = (keys.ShiftLeft || keys.ShiftRight ? 9 : 5) * dt;
      const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), rx = -fz, rz = fx;
      let mx = (fx * f + rx * s) * sp, mz = (fz * f + rz * s) * sp;
      P.walking = f !== 0 || s !== 0;
      if(P.walking){
        if(walkable(P.x + mx, P.z + mz)){ P.x += mx; P.z += mz; }
        else if(walkable(P.x + mx, P.z)) P.x += mx;
        else if(walkable(P.x, P.z + mz)) P.z += mz;
        P.phase += dt * 10;
      }
      player.position.set(P.x, .22, P.z);
      player.rotation.y = P.yaw;
      A.animatePerson({walking: P.walking, phase: P.phase}, player, {});
      tmp.set(P.x - Math.sin(P.yaw) * 4.2, 3.1, P.z - Math.cos(P.yaw) * 4.2);
      A.camera.position.lerp(tmp, Math.min(1, dt * 8));
      A.camera.lookAt(P.x + Math.sin(P.yaw) * 2, 1.6, P.z + Math.cos(P.yaw) * 2);
      const hint = nearCounter() ? t('walk_e_serve') : inStore() && !spotless() ? t('walk_e_mop') : t('walk_hint');
      const hEl = document.getElementById('walkHint'); if(hEl && hEl.textContent !== hint) hEl.textContent = hint;
    }
    // photo: hide bubbles
    A.overlay.style.display = Photo.active && Photo.hideBubbles ? 'none' : '';
  });
}
function renderWalkHud(){
  const hud = document.getElementById('walkHud'); if(!hud) return;
  hud.innerHTML = `<div id="walkHint"></div>
    <div class="dpad">
      <button data-k="up">▲</button><button data-k="left">◀</button><button data-k="down">▼</button><button data-k="right">▶</button>
    </div>
    <button class="ebtn" onclick="Walk.interact()">E</button>
    <button class="exitw" onclick="Walk.stop()">✖ ${t('walk_exit')}</button>`;
  hud.querySelectorAll('[data-k]').forEach(b => {
    const k = b.dataset.k;
    const on = e => { e.preventDefault(); Walk.key(k, true); }, off = e => { e.preventDefault(); Walk.key(k, false); };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
  });
}
