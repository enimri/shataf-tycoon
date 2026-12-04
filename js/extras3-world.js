'use strict';
// ============================================================
//  EXTRA 3D 3 — drive-a-delivery mode, store expansion, weather details,
//  living city (bus, traffic lights, mosque, wedding convoys), themes,
//  milestone buildings, emotion faces, the shop cat
// ============================================================
const Drive = {active: false};
const _initWorld3 = initWorld;
initWorld = function(){ _initWorld3(); initExtras3World(); };

function initExtras3World(){
  const A = W3.api, THREE = A.THREE, scene = A.scene, mat = A.mat, box = A.box, store = A.store;
  const SC = (A.SX0 + A.SX1) / 2, SW = A.SX1 - A.SX0;
  const signs = [];
  const addSign = (parent, pos, pw, ph, text, bg, fg = '#fff', rotY = 0) => {
    const lb = A.label(512, Math.round(512 * ph / pw), pw, ph); lb.mesh.position.set(...pos); lb.mesh.rotation.y = rotY; parent.add(lb.mesh);
    signs.push({lb, text, bg, fg}); return lb;
  };
  const vehicle = (body, cab, len = 4.4) => {
    const g = new THREE.Group();
    box(len, 1.6, 1.9, mat(body), 0, 1.25, 0, g);
    box(1.2, 1.2, 1.85, mat(cab), -len / 2 + .3, 1.05, 0, g);
    const glass = box(.05, .6, 1.6, mat('#263238', {roughness: .1, metalness: .4}), -len / 2 - .31, 1.4, 0, g);
    for(const [wx, wz] of [[-len / 2 + .7, .95], [-len / 2 + .7, -.95], [len / 2 - .7, .95], [len / 2 - .7, -.95]]){
      const w = new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, .3, 14), mat('#111111')); w.rotation.x = Math.PI / 2; w.position.set(wx, .38, wz); g.add(w);
    }
    return g;
  };

  // ================= road extension to the districts =================
  box(150, .04, 6.6, mat('#3f444a', {roughness: .95}), -143, .02, 9.05);
  for(let x = -217; x < -68; x += 3.2) box(1.6, .02, .14, '#e8d36a', x, .05, 9.05);

  // ================= 9. drive mode =================
  const pvan = vehicle('#ffffff', '#2f7fd8', 4.6);
  box(3, .3, 1.95, mat('#2f7fd8'), .6, 1.6, 0, pvan);
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(.5, 1, 4), new THREE.MeshStandardMaterial({color: 0xffd54f, emissive: 0xffb300, emissiveIntensity: .8}));
  arrow.rotation.x = Math.PI; arrow.position.y = 3.6; pvan.add(arrow);
  pvan.visible = false; scene.add(pvan);
  const traffic = [];
  for(let i = 0; i < 9; i++){
    const c = vehicle(pick(['#c62828', '#1565c0', '#2e7d32', '#6a1b9a', '#ef6c00', '#9e9e9e', '#fafafa']), '#37474f', 3.6);
    c.visible = false; scene.add(c); traffic.push({g: c, lane: 0, x: 0, v: 0});
  }
  const flag = new THREE.Group(); scene.add(flag); flag.visible = false;
  const fp = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 4, 8), mat('#eeeeee')); fp.position.y = 2; flag.add(fp);
  const ff = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .9), new THREE.MeshStandardMaterial({color: 0x43a047, side: THREE.DoubleSide, emissive: 0x2e7d32, emissiveIntensity: .5})); ff.position.set(.7, 3.5, 0); flag.add(ff);
  const LANES = [7.6, 10.4];
  const D = {x: 0, lane: 0, z: 7.6, v: 0, t: 0, stops: [], si: 0, crashes: 0, inv: 0};
  const dkeys = {}; Drive.D = D;
  Drive.start = () => {
    if(Drive.active || S.driveDay === S.day) return;
    if(typeof Walk !== 'undefined' && Walk.active) Walk.stop();
    Drive.active = W3.walking = true; A.controls.enabled = false;
    D.stops = [{x: X(STORE_DOCK), id: 'store'}, {x: -98, id: 'souq'}];
    if(S.branches.mall) D.stops.push({x: -136, id: 'mall'});
    if(S.branches.airport) D.stops.push({x: -188, id: 'airport'});
    Object.assign(D, {x: 40, lane: 0, z: LANES[0], v: 0, t: 0, si: 0, crashes: 0, inv: 0, done: []});
    traffic.forEach((c, i) => { c.lane = i % 2; c.x = 30 - i * 24 - Math.random() * 10; c.v = 6 + Math.random() * 5; c.g.visible = true; c.g.rotation.y = c.lane ? 0 : Math.PI; });
    pvan.visible = true; flag.visible = true; pvan.rotation.y = 0;
    document.body.classList.add('driving'); renderDriveHud();
  };
  Drive.stop = (finished) => {
    if(!Drive.active) return;
    Drive.active = W3.walking = false; A.controls.enabled = true; pvan.visible = false; flag.visible = false;
    traffic.forEach(c => c.g.visible = false);
    document.body.classList.remove('driving');
    const bonus = finished ? Math.max(0, Math.round((60 + S.day * 6) * D.done.length / D.stops.length - D.crashes * 25 - Math.max(0, D.t - 45) * 3)) : 0;
    if(D.done.length){ const n = driveDeliver(bonus); toast('🚚 ' + t('log_drive', {n, p: fmt(bonus)})); }
    W3.camView('store');
  };
  Drive.key = (k, v) => { dkeys[k] = v; };
  addEventListener('keydown', e => {
    if(!Drive.active) return;
    if(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)){ dkeys[e.code] = true; e.preventDefault(); }
    if(e.code === 'Escape') Drive.stop(D.done.length > 0);
  });
  addEventListener('keyup', e => { dkeys[e.code] = false; });
  const camT = new THREE.Vector3();

  // ================= 10. store expansion =================
  const floor2 = new THREE.Group(); store.add(floor2);
  box(SW, 3.6, 11.6, mat('#e8d6b6'), SC, 8.9, -6, floor2);
  const f2win = new THREE.Mesh(new THREE.PlaneGeometry(SW - 2, 2), new THREE.MeshStandardMaterial({color: 0x9ad0f5, roughness: .1, emissive: 0xffe0a0, emissiveIntensity: 0}));
  f2win.position.set(SC, 9, -.18); floor2.add(f2win);
  box(SW + .4, .4, 12, '#14324f', SC, 10.9, -6, floor2);
  addSign(floor2, [SC, 7.6, -.15], 6, .7, () => t('exp_floor2_sign'), '#14324f');
  const showroom = new THREE.Group(); showroom.position.set(A.SX1 - 2.2, .23, -10.3); store.add(showroom);
  const tile = A.canvasTex(64, 64, x => { x.fillStyle = '#e3f2fd'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#90caf9'; x.lineWidth = 2; x.strokeRect(0, 0, 32, 32); x.strokeRect(32, 32, 32, 32); x.strokeRect(32, 0, 32, 32); x.strokeRect(0, 32, 32, 32); });
  const tm = new THREE.MeshStandardMaterial({map: tile});
  box(3, 2.2, .1, tm, 0, 1.1, -1.1, showroom); box(.1, 2.2, 2.2, tm, -1.5, 1.1, 0, showroom);
  box(3, .05, 2.2, tm, 0, .03, 0, showroom);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.35, .28, .45, 16), mat('#fafafa')); bowl.position.set(0, .25, -.6); showroom.add(bowl);
  box(.6, .6, .22, '#fafafa', 0, .7, -.95, showroom);
  const demo = A.makeShataf('gold', 1.2); demo.position.set(.7, .9, -1); showroom.add(demo);
  addSign(showroom, [0, 2.45, -1.05], 2.6, .45, () => t('exp_showroom_sign'), '#e0a526', '#3a2a00');
  const cafe = new THREE.Group(); cafe.position.set(A.SX0 + 2.5, .23, -1.6); store.add(cafe);
  for(let i = 0; i < 2; i++){
    const tb = new THREE.Group(); tb.position.x = i * 2.6; cafe.add(tb);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .06, 16), mat('#8d6e63')); top.position.y = .8; tb.add(top);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .8, 8), mat('#424242')); leg.position.y = .4; tb.add(leg);
    for(const dx of [-.7, .7]){ const st = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .45, 12), mat('#c62828')); st.position.set(dx, .25, 0); tb.add(st); }
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(.07, .05, .12, 10), mat('#ffffff')); cup.position.set(.1, .89, 0); tb.add(cup);
  }
  addSign(cafe, [1.3, 2.2, .2], 2.4, .5, () => t('exp_cafe_sign'), '#6d4c41');

  // ================= 11. weather details =================
  const puddles = [], piles = [];
  for(let i = 0; i < 14; i++){
    const p = new THREE.Mesh(new THREE.CircleGeometry(.6 + Math.random() * .9, 18), new THREE.MeshStandardMaterial({color: 0x5c7a99, roughness: .05, metalness: .3, transparent: true, opacity: 0}));
    p.rotation.x = -Math.PI / 2; p.scale.set(1.6, 1, 1); p.position.set(-58 + Math.random() * 100, .215, 1 + Math.random() * 4); scene.add(p); puddles.push(p);
    const s = new THREE.Mesh(new THREE.ConeGeometry(.5 + Math.random() * .6, .4, 12), mat('#d9b77a')); s.position.set(-58 + Math.random() * 100, .2, 1 + Math.random() * 4); s.scale.y = 0; scene.add(s); piles.push(s);
  }
  const heatGeo = new THREE.BufferGeometry(), heatN = 120, heatPos = new Float32Array(heatN * 3);
  for(let i = 0; i < heatN; i++){ heatPos[i * 3] = -60 + Math.random() * 110; heatPos[i * 3 + 1] = Math.random() * 3; heatPos[i * 3 + 2] = 6 + Math.random() * 6; }
  heatGeo.setAttribute('position', new THREE.BufferAttribute(heatPos, 3));
  const heat = new THREE.Points(heatGeo, new THREE.PointsMaterial({color: 0xffffff, size: .25, transparent: true, opacity: .25, depthWrite: false})); scene.add(heat);

  // ================= 12. living city =================
  // traffic lights
  const lights = [];
  for(const [x, z] of [[-1.5, 5.6], [-1.5, 12.5]]){
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    box(.18, 4, .18, '#37474f', 0, 2, 0, g); box(.5, 1.4, .4, '#212121', 0, 4.4, 0, g);
    const ls = ['#c62828', '#fbc02d', '#2e7d32'].map((c, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 8), new THREE.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: 0})); m.position.set(0, 4.85 - i * .42, z < 9 ? .21 : -.21); g.add(m); return m; });
    lights.push(ls);
  }
  for(let i = 0; i < 6; i++) box(.5, .02, 5.6, '#f5f5f5', -3.6 + i * .9, .05, 9.05);
  // bus & stop
  const stopX = X(DOOR_X + 110);
  const shelter = new THREE.Group(); shelter.position.set(stopX, .2, 4.8); scene.add(shelter);
  box(3, .1, 1.2, '#1565c0', 0, 2.6, 0, shelter); box(.1, 2.6, .1, '#90a4ae', -1.4, 1.3, -.5, shelter); box(.1, 2.6, .1, '#90a4ae', 1.4, 1.3, -.5, shelter);
  box(2.6, .1, .5, '#8d6e63', 0, .55, -.3, shelter);
  addSign(shelter, [0, 2.95, .62], 1.6, .4, () => '🚌 BUS', '#1565c0');
  const bus = vehicle('#fbc02d', '#fbc02d', 9);
  box(8.4, .5, 1.95, mat('#263238', {roughness: .1}), .3, 1.75, 0, bus);
  bus.position.set(70, 0, 7.6); bus.rotation.y = 0; scene.add(bus);
  const B = {x: 70, state: 'wait', t: 30};
  // mosque in the background
  const mosque = new THREE.Group(); mosque.position.set(-66, 0, -24); scene.add(mosque);
  box(10, 6, 10, mat('#f5f0e6'), 0, 3, 0, mosque);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3.6, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#4db6ac', {metalness: .3})); dome.position.y = 6; mosque.add(dome);
  const minaret = new THREE.Mesh(new THREE.CylinderGeometry(.6, .8, 16, 12), mat('#f5f0e6')); minaret.position.set(6.5, 8, 3); mosque.add(minaret);
  const mtop = new THREE.Mesh(new THREE.ConeGeometry(.9, 2, 12), mat('#4db6ac')); mtop.position.set(6.5, 17, 3); mosque.add(mtop);
  const mlight = new THREE.Mesh(new THREE.SphereGeometry(.5, 10, 8), new THREE.MeshStandardMaterial({color: 0xfff59d, emissive: 0xfff59d, emissiveIntensity: 0})); mlight.position.set(6.5, 14.5, 3); mosque.add(mlight);
  // wedding convoy
  const convoy = [];
  for(let i = 0; i < 4; i++){
    const c = vehicle('#fafafa', '#fafafa', 3.8);
    const rib = new THREE.Mesh(new THREE.TorusGeometry(.35, .08, 6, 12), mat('#ec407a')); rib.position.set(-1.2, 2.1, 0); rib.rotation.y = Math.PI / 2; c.add(rib);
    for(let k = 0; k < 3; k++){ const b = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), mat(['#ec407a', '#fff176', '#81d4fa'][k])); b.position.set(1.4, 2.6 + k * .1, -.5 + k * .5); c.add(b); }
    c.visible = false; scene.add(c); convoy.push(c);
  }
  const CV = {on: false, x: 0, nextDay: S.day + 1};
  // shop cat
  const cat = new THREE.Group(); store.add(cat);
  const cb = new THREE.Mesh(new THREE.CapsuleGeometry(.14, .35, 4, 8), mat('#ff9800')); cb.rotation.z = Math.PI / 2; cb.position.y = .38; cat.add(cb);
  const ch = new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), mat('#ff9800')); ch.position.set(.3, .5, 0); cat.add(ch);
  for(const dz of [-.07, .07]){ const ear = new THREE.Mesh(new THREE.ConeGeometry(.05, .1, 4), mat('#e65100')); ear.position.set(.32, .63, dz); cat.add(ear); }
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(.025, .02, .4, 6), mat('#ff9800')); tail.position.set(-.33, .5, 0); tail.rotation.z = .8; cat.add(tail);

  // ================= 18. seasonal themes =================
  const themes = {};
  const tg = id => { const g = new THREE.Group(); store.add(g); themes[id] = g; return g; };
  const winter = tg('winter');
  for(let i = 0; i < 9; i++){ const s = new THREE.Mesh(new THREE.OctahedronGeometry(.28), new THREE.MeshStandardMaterial({color: 0xe3f2fd, emissive: 0x90caf9, emissiveIntensity: .6})); s.position.set(A.SX0 + 1.5 + i * 2.4, 5.3 - (i % 2) * .4, .35); winter.add(s); }
  const spring = tg('spring');
  for(let i = 0; i < 6; i++){ const pot = new THREE.Mesh(new THREE.CylinderGeometry(.3, .22, .5, 10), mat('#a1887f')); pot.position.set(A.SX0 + 1 + i * 1.3, .45, .9); spring.add(pot); for(let k = 0; k < 3; k++){ const fl = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), mat(['#ec407a', '#ffeb3b', '#ab47bc'][k])); fl.position.set(A.SX0 + 1 + i * 1.3 + (k - 1) * .13, .85, .9); spring.add(fl); } }
  const summer = tg('summer');
  const umb = new THREE.Mesh(new THREE.ConeGeometry(1.6, .7, 12), mat('#ff7043')); umb.position.set(A.SX1 + 1.6, 2.7, 1.6); summer.add(umb);
  box(.08, 2.5, .08, '#eeeeee', A.SX1 + 1.6, 1.4, 1.6, summer);
  const ramadan = tg('ramadan');
  for(let i = 0; i < 7; i++){ const l = new THREE.Mesh(new THREE.CylinderGeometry(.16, .22, .5, 6), new THREE.MeshStandardMaterial({color: 0xffca28, emissive: 0xffa000, emissiveIntensity: 1})); l.position.set(A.SX0 + 2 + i * 3, 5.6, .5); ramadan.add(l); }
  const national = tg('national');
  for(let i = 0; i < 8; i++){
    const g = new THREE.Group(); g.position.set(A.SX0 + 1 + i * 2.8, 6.9, .4); national.add(g);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(.9, .55), new THREE.MeshStandardMaterial({side: THREE.DoubleSide, map: A.canvasTex(36, 24, x => { ['#000', '#fff', '#2e7d32'].forEach((c, k) => { x.fillStyle = c; x.fillRect(0, k * 8, 36, 8); }); x.fillStyle = '#c62828'; x.beginPath(); x.moveTo(0, 0); x.lineTo(14, 12); x.lineTo(0, 24); x.fill(); })}));
    fl.position.y = .3; g.add(fl);
  }

  // ================= 2. milestone buildings =================
  const tier2 = new THREE.Group(); store.add(tier2);
  const neon = addSign(tier2, [SC, 7.9, .1], 7, .8, () => '★ ' + t('tier_' + Math.max(2, S.tier)) + ' ★', '#311b92', '#ff80ab');
  const tier3 = new THREE.Group(); store.add(tier3);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(1.2, 20, 14), new THREE.MeshStandardMaterial({map: A.canvasTex(128, 64, x => { x.fillStyle = '#1565c0'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#43a047'; for(let i = 0; i < 14; i++){ x.beginPath(); x.ellipse(Math.random() * 128, 10 + Math.random() * 44, 6 + Math.random() * 12, 4 + Math.random() * 8, 0, 0, 7); x.fill(); } }), metalness: .3}));
  globe.position.set(SC, 9.6, -6); tier3.add(globe);
  const tier4 = new THREE.Group(); store.add(tier4);
  const gdome = new THREE.Mesh(new THREE.SphereGeometry(2, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({color: 0xffd54f, metalness: .9, roughness: .2})); gdome.position.set(SC - 6, 7, -6); tier4.add(gdome);

  // ================= 15. celebrity poster =================
  const poster = addSign(store, [A.SX0 + 2.5, 3.5, .14], 2.6, 1.6, () => S.celeb ? `🌟 ${t('celeb_' + S.celeb.id)}\n` : '', '#e0a526', '#3a2a00');

  // ================= 14. emotion faces =================
  const emoTex = {};
  const emoMat = e => emoTex[e] ||= new THREE.SpriteMaterial({map: A.canvasTex(64, 64, x => { x.font = '52px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, 32, 36); }), depthWrite: false});
  const EMO = {happy: '😀', angry: '😠', neutral: '😐'};

  // ================= per-frame =================
  let lightT = 0;
  W3.hooks.push((dt, tnow) => {
    const lang = S.lang;
    for(const s of signs) s.lb.set(s.text() + lang + (s.bg || ''), (x, w, h) => A.textFill(x, w, h, s.text().trim(), 'bold 40px system-ui', s.fg, s.bg));
    const dk = A.darkness(S.hour);
    // expansion
    floor2.visible = S.exp.floor2; f2win.material.emissiveIntensity = dk * .8;
    showroom.visible = S.exp.showroom; cafe.visible = S.exp.cafe;
    // weather
    const wx = weather();
    for(const p of puddles) p.material.opacity += ((wx === 'rain' ? .75 : 0) - p.material.opacity) * Math.min(1, dt * .4);
    for(const s of piles){ s.scale.y += ((wx === 'sand' ? 1 : 0) - s.scale.y) * Math.min(1, dt * .3); s.visible = s.scale.y > .02; }
    heat.visible = season() === 'summer' && S.hour >= 12.5 && S.hour < 16.5 && wx === 'clear';
    if(heat.visible){ const a = heatGeo.attributes.position.array; for(let i = 0; i < heatN; i++){ a[i * 3 + 1] += dt * (.6 + (i % 5) * .1); a[i * 3] += Math.sin(tnow * 3 + i) * dt * .3; if(a[i * 3 + 1] > 3) a[i * 3 + 1] = 0; } heatGeo.attributes.position.needsUpdate = true; }
    // traffic lights
    lightT += dt; const ph = Math.floor(lightT / 4) % 3;
    lights.forEach(ls => ls.forEach((m, i) => m.material.emissiveIntensity = i === [2, 1, 0][ph] ? 2 : 0));
    // bus
    if(!Drive.active){
      if(B.state === 'wait'){ B.t -= dt * S.speed; bus.visible = false; if(B.t <= 0 && S.hour >= 6 && S.hour < 23){ B.state = 'in'; B.x = 70; bus.visible = true; } }
      else if(B.state === 'in'){ B.x -= dt * 9 * Math.max(1, S.speed); if(B.x <= stopX + 3){ B.x = stopX + 3; B.state = 'stop'; B.t = 3; busArrive(); } }
      else if(B.state === 'stop'){ B.t -= dt * Math.max(1, S.speed); if(B.t <= 0) B.state = 'out'; }
      else if(B.state === 'out'){ B.x -= dt * 10 * Math.max(1, S.speed); if(B.x < -75){ B.state = 'wait'; B.t = 25 + Math.random() * 20; } }
      bus.position.x = B.x;
    } else bus.visible = false;
    // mosque light at prayer time
    mlight.material.emissiveIntensity = prayerNow() ? 2 + Math.sin(tnow * 3) : dk * .6;
    // wedding convoy
    if(!CV.on && S.day >= CV.nextDay && S.hour >= 18 && S.hour < 21 && wx === 'clear' && !Drive.active){ CV.on = true; CV.x = 75; CV.nextDay = S.day + 2 + Math.floor(Math.random() * 2); toast('💒 ' + t('wedding_convoy')); }
    if(CV.on){
      CV.x -= dt * 12; convoy.forEach((c, i) => { c.visible = true; c.position.set(CV.x + i * 5.5, 0, 7.6); c.position.y = Math.abs(Math.sin(tnow * 8 + i)) * .05; });
      if(Math.random() < dt * .8) Sound.play('pop');
      if(CV.x < -100){ CV.on = false; convoy.forEach(c => c.visible = false); }
    }
    // cat
    cat.visible = !!S.cat;
    if(cat.visible){ const ct = tnow * .18; cat.position.set(A.SX0 + 3 + (Math.sin(ct) * .5 + .5) * (SW - 8), .22, -1.3 - (Math.sin(ct * 1.7) * .5 + .5) * .8); cat.rotation.y = Math.cos(ct) > 0 ? 0 : Math.PI; tail.rotation.x = Math.sin(tnow * 4) * .4; }
    // themes
    for(const id in themes) themes[id].visible = S.theme === id;
    // milestones
    tier2.visible = S.tier >= 2; tier2.position.y = S.exp.floor2 ? 3.4 : 0; tier3.visible = S.tier >= 3; tier4.visible = S.tier >= 4; tier3.position.y = S.exp.floor2 ? 2.8 : 0; tier4.position.y = S.exp.floor2 ? 4.1 : 0;
    globe.rotation.y = tnow * .3;
    poster.mesh.visible = !!(S.celeb && S.celeb.good && S.celeb.until >= S.day);
    // emotion faces
    for(const [p, m] of A.personMeshes){
      let sp = m.userData.emo;
      const e = p.state !== 'street' || p.thoughtT > 0 ? p.emo : null;
      if(!e){ if(sp) sp.visible = false; continue; }
      if(!sp){ sp = new THREE.Sprite(emoMat(EMO[e])); sp.scale.set(.55, .55, 1); sp.position.y = 2.75; m.add(sp); m.userData.emo = sp; }
      sp.material = emoMat(EMO[e]); sp.visible = true;
    }
    // drive mode
    if(Drive.active){
      D.t += dt; if(D.inv > 0) D.inv -= dt;
      const acc = (dkeys.KeyW || dkeys.ArrowUp || dkeys.up ? 1 : 0) - (dkeys.KeyS || dkeys.ArrowDown || dkeys.down ? 1 : 0);
      D.v = clamp(D.v + acc * 14 * dt - D.v * .6 * dt, -4, 22);
      if(dkeys.KeyA || dkeys.ArrowLeft || dkeys.left){ D.lane = 1; } if(dkeys.KeyD || dkeys.ArrowRight || dkeys.right){ D.lane = 0; }
      D.z += (LANES[D.lane] - D.z) * Math.min(1, dt * 5);
      D.x = clamp(D.x - D.v * dt, -214, 48); if(D.t > 90){ Drive.stop(D.done.length > 0); return; }
      for(const c of traffic){
        c.x += (c.lane ? 1 : -1) * c.v * dt;
        if(c.x < D.x - 70) c.x = D.x + 40 + Math.random() * 30; if(c.x > D.x + 70) c.x = D.x - 40 - Math.random() * 30;
        c.g.position.set(c.x, 0, LANES[c.lane]);
        if(D.inv <= 0 && Math.abs(c.x - D.x) < 4 && Math.abs(LANES[c.lane] - D.z) < 1.4){ D.crashes++; D.inv = 1.5; D.v = Math.min(D.v, 2); c.x += c.lane ? 12 : -18; Sound.play('bad'); }
      }
      pvan.position.set(D.x, 0, D.z); pvan.visible = !(D.inv > 0 && Math.floor(tnow * 10) % 2);
      const stop = D.stops[D.si];
      if(stop){
        flag.position.set(stop.x, 0, 5.2);
        if(Math.abs(D.x - stop.x) < 3 && Math.abs(D.v) < 7){ D.done.push(stop.id); D.si++; Sound.play('cash'); toast('📦 ✔ ' + t('stop_' + stop.id)); }
      } else { Drive.stop(true); }
      camT.set(D.x + 9, 6, D.z + 7);
      A.camera.position.lerp(camT, Math.min(1, dt * 4)); A.camera.lookAt(D.x - 6, 1, D.z);
      const el = document.getElementById('driveInfo');
      if(el) el.textContent = `📦 ${D.done.length}/${D.stops.length} · ${stop ? t('next_stop', {s: t('stop_' + stop.id)}) + ' ' + Math.round(Math.abs(D.x - stop.x)) + 'm' + (Math.abs(D.x - stop.x) < 15 ? ' 🛑' : '') : ''} · 💥 ${D.crashes} · ⏱ ${Math.round(D.t)}s`;
    }
  });
}
function renderDriveHud(){
  const hud = document.getElementById('driveHud'); if(!hud) return;
  hud.innerHTML = `<div id="driveInfo"></div><div class="dpad">
    <button data-k="up">▲</button><button data-k="left">◀</button><button data-k="down">▼</button><button data-k="right">▶</button></div>
    <button class="exitw" onclick="Drive.stop(true)">✖ ${t('walk_exit')}</button><div id="driveHelp">${t('drive_help')}</div>`;
  hud.querySelectorAll('[data-k]').forEach(b => {
    const k = b.dataset.k;
    b.addEventListener('pointerdown', e => { e.preventDefault(); Drive.key(k, true); });
    for(const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, e => { e.preventDefault(); Drive.key(k, false); });
  });
}
