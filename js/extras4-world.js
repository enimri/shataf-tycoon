'use strict';
// ============================================================
//  EXTRA 3D 4 — movable shelves, factory robots & packing, night sign,
//  mascot, delivery bikes, disasters, Eid sheep, election posters,
//  Dubai store, end-of-day replay camera
// ============================================================
const Replay = {active: false};
const _initWorld4 = initWorld;
initWorld = function(){ _initWorld4(); initExtras4World(); };

function initExtras4World(){
  const A = W3.api, THREE = A.THREE, scene = A.scene, mat = A.mat, box = A.box, store = A.store;
  const SC = (A.SX0 + A.SX1) / 2;
  const signs = [];
  const addSign = (parent, pos, pw, ph, text, bg, fg = '#fff', rotY = 0) => {
    const lb = A.label(512, Math.round(512 * ph / pw), pw, ph); lb.mesh.position.set(...pos); lb.mesh.rotation.y = rotY; parent.add(lb.mesh);
    signs.push({lb, text, bg, fg}); return lb;
  };
  const glow = (c, i = 1) => new THREE.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: i});

  // ================= 2. movable shelves =================
  const shelfParts = {}, shelfAt = {};
  for(const k of KINDS){
    const cx = X(SHELF_X[k]); shelfAt[k] = cx;
    shelfParts[k] = store.children.filter(o => Math.abs(o.position.x - cx) <= 1.6 && o.position.z <= -6.5 && o.position.z >= -7.85 && o.position.y < 5.2);
  }
  W3.moveShelves = () => {
    for(const k of KINDS){
      const dx = X(SHELF_X[k]) - shelfAt[k]; if(!dx) continue;
      shelfParts[k].forEach(o => o.position.x += dx); shelfAt[k] += dx;
    }
  };

  // ================= 6. factory robots & packing =================
  const FW = FACTORY_W / 20, robots = [];
  for(let i = 0; i < FACTORY_DEF.length; i++){
    const g = new THREE.Group(); g.position.set(X(FACTORY_X[i]), 0, 0); scene.add(g);
    const arms = [];
    for(let a = 0; a < 3; a++){
      const arm = new THREE.Group(); arm.position.set(4.6 + a * 2.2, .2, -6.9); g.add(arm);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(.45, .55, .5, 14), mat('#ff8f00')); base.position.y = .25; arm.add(base);
      const turn = new THREE.Group(); turn.position.y = .5; arm.add(turn);
      const low = new THREE.Group(); turn.add(low);
      box(.3, 1.6, .3, mat('#ffa726'), 0, .8, 0, low);
      const up = new THREE.Group(); up.position.y = 1.6; low.add(up);
      box(.25, 1.3, .25, mat('#ffb74d'), 0, .65, 0, up);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(.15, .35, 8), mat('#455a64')); tip.position.y = 1.4; tip.rotation.x = Math.PI; up.add(tip);
      arms.push({arm, turn, low, up, tip, ph: a * 1.3});
    }
    const sparkGeo = new THREE.BufferGeometry(), sp = new Float32Array(30 * 3);
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({color: 0xffd54f, size: .14, transparent: true, depthWrite: false})); g.add(sparks);
    // packing station
    const pack = new THREE.Group(); pack.position.set(11.2, 0, -9.4); g.add(pack);
    box(2.6, .9, 1.4, '#8d6e63', 0, .45, 0, pack);
    box(.5, .5, .5, mat('#d7b98e'), -.6, 1.15, 0, pack);
    const pbox = box(.6, .5, .6, mat('#d7b98e'), .4, 1.15, 0, pack);
    const tape = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .1, 10), mat('#c62828')); tape.rotation.x = Math.PI / 2; tape.position.set(.4, 1.5, .3); pack.add(tape);
    robots.push({g, arms, sparks, sparkGeo, pack, pbox, tape});
  }

  // ================= 5. night shop =================
  const nightSign = addSign(store, [A.SX1 - 1.4, 4.4, .25], 1.8, .6, () => '🌙 ' + t('open_24h'), '#1a237e', '#ffeb3b');
  const nguard = A.makePersonMesh({skin: '#c68a5e', shirt: '#0d1b2a', pants: '#0d1b2a', hair: '#111'}, {});
  nguard.position.set(X(DOOR_X) + 1.6, .2, 1.6); nguard.rotation.y = 0; scene.add(nguard);
  const nflash = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .3, 8), glow('#fff59d', 2)); nflash.rotation.x = Math.PI / 2; nflash.position.set(.35, 1.1, .3); nguard.add(nflash);

  // ================= 15. mascot =================
  const mascot = A.makePersonMesh({skin: '#f1c9a5', shirt: '#eceff1', pants: '#eceff1', hair: '#eceff1'}, {});
  const head = A.makeShataf('chrome', 2.6); head.position.set(0, 1.9, 0); mascot.add(head);
  const msign = addSign(mascot, [.7, 1.6, .3], 1.1, .55, () => '🚿 ' + t('mascot_sign'), '#2f7fd8');
  mascot.position.set(X(DOOR_X) - 2.6, .2, 2.4); scene.add(mascot);

  // ================= 12. disasters =================
  const cracks = new THREE.Group(); store.add(cracks);
  const crackMat = new THREE.MeshBasicMaterial({color: 0x212121});
  for(let i = 0; i < 7; i++){ const c = new THREE.Mesh(new THREE.PlaneGeometry(.08, 1.4 + Math.random() * 1.6), crackMat); c.position.set(A.SX0 + 1.5 + i * 3, 2.5 + Math.random() * 2, .2); c.rotation.z = (Math.random() - .5) * 1.4; cracks.add(c); }
  const tape2 = box(SC * 0 + (A.SX1 - A.SX0), .15, .05, mat('#fdd835'), SC, 1.2, .9, cracks);
  const flood = new THREE.Mesh(new THREE.PlaneGeometry(A.SX1 - A.SX0 - .6, 11.4), new THREE.MeshStandardMaterial({color: 0x4f86b5, transparent: true, opacity: .55, roughness: .05, metalness: .3}));
  flood.rotation.x = -Math.PI / 2; flood.position.set(SC, .45, -6); store.add(flood);
  const gen = new THREE.Group(); gen.position.set(X(FACTORY_X[0]) - 1.6, 0, -2); scene.add(gen);
  box(1.4, 1, .9, mat('#2e7d32'), 0, .5, 0, gen); box(.2, .6, .2, '#424242', .4, 1.3, 0, gen);
  const blackIcons = robots.map(r => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: A.canvasTex(64, 64, x => { x.font = '50px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🔌', 32, 36); }), depthWrite: false})); s.scale.set(2, 2, 1); s.position.set(FW / 2, 9.5, -2); r.g.add(s); return s; });

  // ================= 13. delivery bikes =================
  const bikes = [];
  for(let i = 0; i < 5; i++){
    const b = new THREE.Group();
    for(const wx of [-.5, .5]){ const w = new THREE.Mesh(new THREE.TorusGeometry(.28, .08, 6, 14), mat('#111')); w.position.set(wx, .36, 0); b.add(w); }
    box(1.1, .25, .3, mat('#e53935'), 0, .6, 0, b);
    box(.55, .45, .55, mat('#ff7043'), -.45, 1.05, 0, b);
    const rider = A.makePersonMesh({skin: '#c68a5e', shirt: '#e53935', pants: '#263238', hair: '#111'}, {});
    rider.scale.setScalar(.8); rider.position.set(.1, .25, 0); rider.rotation.y = Math.PI / 2; b.add(rider);
    b.visible = false; scene.add(b); bikes.push(b);
  }

  // ================= 10. Eid rush: sheep & banner =================
  const rush = new THREE.Group(); scene.add(rush);
  for(let i = 0; i < 6; i++){
    const sh = new THREE.Group(); sh.position.set(-2 + i * 1.6 + Math.random(), .2, 13.6 + Math.random() * 1.2); rush.add(sh);
    const bd = new THREE.Mesh(new THREE.SphereGeometry(.45, 10, 8), mat('#f5f5f5')); bd.scale.set(1.3, 1, 1); bd.position.y = .7; sh.add(bd);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 6), mat('#3e2723')); hd.position.set(.6, .9, 0); sh.add(hd);
    for(const [lx, lz] of [[-.3, .2], [-.3, -.2], [.3, .2], [.3, -.2]]) box(.08, .4, .08, '#3e2723', lx, .25, lz, sh);
    sh.rotation.y = Math.random() * 6;
  }
  const rushBan = addSign(store, [SC, 7.25, .5], 7, .7, () => '🐑 ' + t('eid_mubarak') + ' 🌙', '#2e7d32', '#ffeb3b');

  // ================= 11. election posters =================
  const posters = [];
  for(let i = 0; i < 2; i++){
    const g = new THREE.Group(); g.position.set(14 + i * 4.2, .2, 13.4); scene.add(g);
    box(.12, 2.6, .12, '#5d4037', -1.3, 1.3, 0, g); box(.12, 2.6, .12, '#5d4037', 1.3, 1.3, 0, g);
    const pl = addSign(g, [0, 2.3, .08], 2.8, 1.6, () => S.council.cands ? `🗳️ ${t('pol_' + S.council.cands[i])}` : '', i ? '#c62828' : '#1565c0');
    posters.push(g);
  }

  // ================= 14. Dubai =================
  const DX = 0, DZ = -175;
  const dubai = new THREE.Group(); dubai.position.set(DX, 0, DZ); scene.add(dubai);
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(140, 70), mat('#e8cf9a', {roughness: 1})); sand.rotation.x = -Math.PI / 2; sand.position.y = .02; dubai.add(sand);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(140, 40), new THREE.MeshStandardMaterial({color: 0x1e88e5, roughness: .15, metalness: .3})); sea.rotation.x = -Math.PI / 2; sea.position.set(0, .05, -50); dubai.add(sea);
  box(90, .06, 6, mat('#424242'), 0, .06, 8, dubai);
  const glassM = new THREE.MeshStandardMaterial({color: 0xb3dcf5, metalness: .15, roughness: .35, emissive: 0x3a6f96, emissiveIntensity: .25});
  for(let i = 0; i < 9; i++){
    const h = 18 + Math.random() * 40, w = 5 + Math.random() * 3;
    const tw = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), glassM); tw.position.set(-44 + i * 10, h / 2, -32 - Math.random() * 12); dubai.add(tw);
  }
  const spire = new THREE.Group(); spire.position.set(34, 0, -40); dubai.add(spire);
  [[7, 30], [5.2, 25], [3.6, 22], [2.2, 18], [1.1, 14]].reduce((y, [w, h]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(w * .8, w, h, 6), glassM); m.position.y = y + h / 2; spire.add(m); return y + h; }, 0);
  const tipD = new THREE.Mesh(new THREE.ConeGeometry(.6, 14, 6), mat('#cfd8dc', {metalness: .8})); tipD.position.y = 116; spire.add(tipD);
  const dstore = new THREE.Group(); dstore.position.set(0, 0, 0); dubai.add(dstore);
  box(16, 6, .4, mat('#fafafa'), 0, 3, -6.8, dstore); box(.4, 6, 9, mat('#fafafa'), -7.8, 3, -2.5, dstore); box(.4, 6, 9, mat('#fafafa'), 7.8, 3, -2.5, dstore); box(16, 2, .4, mat('#fafafa'), 0, 5, 1.9, dstore); box(16, .4, .4, mat('#fafafa'), 0, .2, 1.9, dstore);
  const dglass = box(14, 3.6, .1, new THREE.MeshStandardMaterial({color: 0xcfe8f7, transparent: true, opacity: .35, roughness: .1}), 0, 2.2, 2.05, dstore);
  box(15.6, .2, 8.6, mat('#f5f0e6'), 0, .15, -2.5, dstore);
  box(16.4, .5, 9.4, mat('#c9a227', {metalness: .7, roughness: .3}), 0, 6.2, -2.5, dstore);
  const dsign = addSign(dstore, [0, 4.85, 2.12], 10, 1, () => S.dubai.open ? 'SHATAF DUBAI · شطافة دبي' : t('dubai_rent'), '#c9a227', '#ffffff');
  const dshelf = [];
  for(let i = 0; i < 4; i++){ const s = A.makeShataf(KINDS[i], 1.3); s.position.set(-4.5 + i * 3, 1.3, 1.0); s.rotation.y = -.5; dstore.add(s); dshelf.push(s); }
  for(let i = 0; i < 8; i++){
    const p = new THREE.Group(); p.position.set(-40 + i * 11, 0, 12.5); dubai.add(p);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.18, .28, 6, 8), mat('#8d6e63')); tr.position.y = 3; p.add(tr);
    for(let k = 0; k < 6; k++){ const lf = new THREE.Mesh(new THREE.ConeGeometry(.35, 3, 4), mat('#2e7d32')); lf.position.set(Math.cos(k) * 1.1, 6, Math.sin(k) * 1.1); lf.rotation.set(Math.sin(k) * 1.2, 0, -Math.cos(k) * 1.2); p.add(lf); }
  }
  W3.VIEWS.dubai = {pos: [DX + 6, 14, DZ + 24], target: [DX, 4, DZ - 4]};

  // ================= 17. replay camera =================
  Replay.start = () => {
    if(Replay.active || !S.replay) return;
    Object.assign(Replay, {active: true, t: 0, dur: 16, h0: S.hour, shown: 0});
    paused = true; W3.walking = true; A.controls.enabled = false;
    document.body.classList.add('replaying'); if(typeof renderReplayHud === 'function') renderReplayHud();
  };
  Replay.stop = () => {
    if(!Replay.active) return;
    Replay.active = false; S.hour = Replay.h0; paused = false; W3.walking = false; A.controls.enabled = true;
    document.body.classList.remove('replaying'); W3.camView('store');
  };

  // ================= per-frame =================
  W3.hooks.push((dt, tnow) => {
    const lang = S.lang;
    for(const s of signs) s.lb.set(s.text() + lang + s.bg, (x, w, h) => A.textFill(x, w, h, s.text(), 'bold 38px system-ui', s.fg, s.bg));
    // factories
    robots.forEach((r, i) => {
      const f = S.factories[i], n = f.owned ? Math.min(3, f.machine - 1) : 0;
      const working = f.owned && f.workers.length && !f.strike && S.hour >= WORK_START && S.hour < WORK_END && !(S.dis.blackout && !S.dis.generator);
      r.arms.forEach((a, k) => {
        a.arm.visible = k < n;
        if(a.arm.visible && working){ const ph = tnow * 2 + a.ph; a.turn.rotation.y = Math.sin(ph * .5) * .9; a.low.rotation.z = .5 + Math.sin(ph) * .35; a.up.rotation.z = 1.2 + Math.sin(ph * 1.3) * .4; }
      });
      r.sparks.visible = working && n > 0;
      if(r.sparks.visible){
        const arr = r.sparkGeo.attributes.position.array, a0 = r.arms[Math.floor(tnow) % n];
        const tp = new THREE.Vector3(); a0.tip.getWorldPosition(tp); r.g.worldToLocal(tp);
        for(let q = 0; q < 30; q++){ const life = (tnow * 3 + q / 30) % 1; arr[q * 3] = tp.x + Math.sin(q * 7.1) * life * .8; arr[q * 3 + 1] = tp.y + Math.cos(q * 3.3) * life * .6 - life * life; arr[q * 3 + 2] = tp.z + Math.cos(q * 5.7) * life * .8; }
        r.sparkGeo.attributes.position.needsUpdate = true;
      }
      r.pack.visible = f.owned;
      if(working){ r.pbox.position.x = .4 + Math.sin(tnow * 1.5) * .25; r.tape.rotation.y = tnow * 4; }
      blackIcons[i].visible = f.owned && S.dis.blackout && !S.dis.generator;
    });
    gen.visible = S.dis.generator;
    // night shop
    const night = S.night.on && (S.hour < OPEN || S.hour >= CLOSE);
    nightSign.mesh.visible = S.night.on; nightSign.mesh.material.opacity = night ? 1 : .55;
    nguard.visible = S.night.on && S.night.guard && night;
    if(nguard.visible){ nguard.rotation.y = Math.sin(tnow * .7) * .8; }
    // mascot
    mascot.visible = S.mascot;
    if(mascot.visible){
      if(mascotUp()){ mascot.rotation.set(0, Math.sin(tnow * 3) * .6, Math.sin(tnow * 6) * .12); mascot.position.y = .2 + Math.abs(Math.sin(tnow * 6)) * .25; A.animatePerson({walking: true, phase: tnow * 10}, mascot, {}); }
      else { mascot.rotation.set(0, 0, Math.PI / 2); mascot.position.y = .5; }
    }
    // disasters
    cracks.visible = S.dis.quake;
    flood.visible = !!S.dis.flood; if(flood.visible) flood.position.y = .42 + Math.sin(tnow * 2) * .02;
    // delivery bikes
    const now = absTime(), trips = S.app.trips;
    bikes.forEach((b, i) => {
      const tr = trips[i]; b.visible = !!tr && !tr.drone;
      if(tr && tr.drone) return;
      if(!tr) return;
      const out = now < tr.arrive, f = out ? (now - tr.start) / Math.max(.01, tr.arrive - tr.start) : (now - tr.arrive) / Math.max(.01, tr.back - tr.arrive);
      const x0 = X(DOOR_X) + 1, x1 = 60, x = out ? x0 + (x1 - x0) * clamp(f * 1.6, 0, 1) : x1 - (x1 - x0) * clamp((f - .4) * 1.7, 0, 1);
      b.position.set(x, .2, out ? 9.4 + i * .1 : 8.2 - i * .1); b.rotation.y = out ? Math.PI : 0;
      b.visible = x < x1 - .5;
    });
    // Eid rush
    rush.visible = rushOn(); rushBan.mesh.visible = rushOn();
    if(rush.visible) rush.children.forEach((s, i) => { s.position.y = .2 + Math.abs(Math.sin(tnow * 2 + i)) * .05; });
    // election
    posters.forEach(p => p.visible = !!S.council.cands);
    // Dubai
    dshelf.forEach((s, i) => s.visible = S.dubai.open && S.dubai.stock[KINDS[i]] > 0);
    dglass.material.emissive && (dglass.material.emissiveIntensity = 0);
    // replay
    if(Replay.active){
      Replay.t += dt;
      const f = Math.min(1, Replay.t / Replay.dur);
      S.hour = 6 + 17.5 * f;
      const ang = f * Math.PI * 1.6 - .8;
      A.camera.position.set(-18 + Math.sin(ang) * 28, 14 + Math.sin(f * Math.PI) * 6, -6 + Math.cos(ang) * 28);
      A.camera.lookAt(-18, 2, -6);
      if(typeof updateReplayHud === 'function') updateReplayHud(S.hour);
      if(f >= 1) Replay.stop();
    }
  });
}
