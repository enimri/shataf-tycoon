'use strict';
// ============================================================
//  EXTRA 3D 5 — hammam, giant TV screen, public restrooms, drones,
//  robot store, rocket launch pad, family car & villa, counterfeit stall,
//  water tanker, player outfits & van paint
// ============================================================
const _initWorld5 = initWorld;
initWorld = function(){ _initWorld5(); initExtras5World(); };

function initExtras5World(){
  const A = W3.api, THREE = A.THREE, scene = A.scene, mat = A.mat, box = A.box, store = A.store;
  const signs = [];
  const addSign = (parent, pos, pw, ph, text, bg, fg = '#fff', rotY = 0) => {
    const lb = A.label(512, Math.round(512 * ph / pw), pw, ph); lb.mesh.position.set(...pos); lb.mesh.rotation.y = rotY; parent.add(lb.mesh);
    signs.push({lb, text, bg, fg}); return lb;
  };
  const glow = (c, i = 1) => new THREE.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: i});
  const cyl = (rt, rb, h, m, x, y, z, parent, seg = 14) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof m === 'string' ? mat(m) : m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };

  // ================= 5. hammam =================
  const ham = new THREE.Group(); ham.position.set(8, 0, 19.5); ham.rotation.y = Math.PI; scene.add(ham);
  box(10, 5, 7, mat('#f3e5c9'), 0, 2.5, 0, ham);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(2.8, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#e0e0e0')); hd.position.y = 5; ham.add(hd);
  for(const dx of [-3.6, 3.6]){ const sd = new THREE.Mesh(new THREE.SphereGeometry(1.2, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#e0e0e0')); sd.position.set(dx, 5, 0); ham.add(sd); }
  const arch = box(2.2, 3, .2, mat('#6d4c41'), 0, 1.5, 3.55, ham);
  addSign(ham, [0, 4.1, 3.62], 6, .8, () => '♨️ ' + t('hammam_sign'), '#00695c');
  const steamGeo = new THREE.BufferGeometry(), stN = 50, stP = new Float32Array(stN * 3);
  steamGeo.setAttribute('position', new THREE.BufferAttribute(stP, 3));
  const steam = new THREE.Points(steamGeo, new THREE.PointsMaterial({color: 0xffffff, size: .6, transparent: true, opacity: .5, depthWrite: false})); ham.add(steam);
  const hamLot = addSign(scene, [8, 2.4, 16.2], 4, 1, () => t('hammam_soon'), '#8d6e63');

  // ================= 12. giant TV screen =================
  const tv = new THREE.Group(); tv.position.set(-38, 0, -16); scene.add(tv);
  cyl(.35, .45, 10, '#455a64', 0, 5, 0, tv);
  box(12.6, 7.4, .5, mat('#212121'), 0, 13.5, 0, tv);
  const scr = A.label(1024, 600, 12, 7); scr.mesh.position.set(0, 13.5, .27); tv.add(scr.mesh);
  let tvT = 0, tvI = 0;
  const tvSlides = () => {
    const out = S.news.slice(0, 5).map(n => ({kind: 'news', text: t(n.key, n.vars), day: n.day}));
    out.push({kind: 'ad', text: t('tv_ad_' + (tvI % 3)), day: 0});
    if(S.trend) out.push({kind: 'trend', text: t('tv_trend', {c: t('col_' + S.trend)}), day: 0});
    return out;
  };

  // ================= 13. public restrooms =================
  const rooms = RESTROOM_X.map(x => {
    const g = new THREE.Group(); g.position.set(x, .2, 14.4); g.rotation.y = Math.PI; scene.add(g);
    box(2.4, 2.6, 2, mat('#b0bec5'), 0, 1.3, 0, g); box(2.6, .2, 2.2, mat('#37474f'), 0, 2.7, 0, g);
    box(.9, 1.9, .05, mat('#546e7a'), -.5, .95, 1.02, g); box(.9, 1.9, .05, mat('#546e7a'), .6, .95, 1.02, g);
    addSign(g, [0, 2.25, 1.05], 1.6, .4, () => '🚻 WC', '#1565c0');
    g.visible = false; return g;
  });

  // ================= 14. drones =================
  const drones = [];
  for(let i = 0; i < 5; i++){
    const d = new THREE.Group();
    box(.7, .2, .7, mat('#eceff1'), 0, 0, 0, d); box(.3, .25, .3, mat('#ff7043'), 0, -.3, 0, d);
    const props = [];
    for(const [px, pz] of [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]){ box(.06, .06, .5, mat('#37474f'), px / 2, 0, pz / 2, d).rotation.y = Math.atan2(px, pz); const pr = box(.6, .02, .08, mat('#90a4ae'), px, .14, pz, d); props.push(pr); }
    const led = new THREE.Mesh(new THREE.SphereGeometry(.07, 6, 6), glow('#76ff03', 2)); led.position.set(0, -.1, .36); d.add(led);
    d.userData.props = props; d.visible = false; scene.add(d); drones.push(d);
  }

  // ================= 15. robot store =================
  const robot = new THREE.Group(); robot.position.set(X(342) - .4, .2, -7.7); store.add(robot);
  cyl(.42, .5, 1.1, mat('#eceff1', {metalness: .5, roughness: .3}), 0, .75, 0, robot);
  const rhead = new THREE.Group(); rhead.position.y = 1.65; robot.add(rhead);
  box(.75, .55, .55, mat('#eceff1', {metalness: .5, roughness: .3}), 0, 0, 0, rhead);
  const face = box(.6, .32, .04, glow('#00e5ff', .9), 0, 0, .29, rhead);
  for(const ex of [-.15, .15]){ const e = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({color: 0x01579b})); e.position.set(ex, .03, .32); rhead.add(e); }
  const rarm = new THREE.Group(); rarm.position.set(.5, 1.1, 0); robot.add(rarm); box(.12, .6, .12, '#b0bec5', 0, -.3, 0, rarm);
  const ant = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), glow('#ff1744', 1.5)); ant.position.y = .45; rhead.add(ant);
  const kiosks = new THREE.Group(); store.add(kiosks);
  for(let i = 0; i < 2; i++){ const k = new THREE.Group(); k.position.set(A.SX1 - 4.2 - i * 1.4, .2, -2.2); kiosks.add(k); box(.8, 1.3, .6, mat('#263238'), 0, .65, 0, k); const s = box(.6, .45, .05, glow('#4fc3f7', .7), 0, 1.15, .31, k); s.rotation.x = -.3; }

  // ================= 17. rocket =================
  const pad = new THREE.Group(); pad.position.set(78, 0, -28); scene.add(pad);
  box(14, .6, 14, mat('#9e9e9e'), 0, .3, 0, pad);
  const towerM = mat('#d84315');
  for(const [tx, tz] of [[4, -1], [5.4, -1], [4, 1], [5.4, 1]]) box(.25, 22, .25, towerM, tx, 11, tz, pad);
  for(let y = 2; y < 22; y += 2.5) box(1.65, .15, 2.25, towerM, 4.7, y, 0, pad);
  const rocket = new THREE.Group(); pad.add(rocket);
  const rStages = [
    cyl(1.1, 1.1, 8, mat('#fafafa'), 0, 4.6, 0, rocket, 20),
    cyl(1.1, 1.1, 6, mat('#eceff1'), 0, 11.6, 0, rocket, 20),
    (() => { const n = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.2, 20), mat('#c62828')); n.position.y = 16.2; rocket.add(n); return n; })(),
  ];
  for(let i = 0; i < 4; i++){ const fin = box(.15, 2, 1.4, mat('#c62828'), Math.cos(i * Math.PI / 2) * 1.2, 1.6, Math.sin(i * Math.PI / 2) * 1.2, rocket); fin.rotation.y = -i * Math.PI / 2; }
  const logo = A.label(256, 64, 1.8, .45, (x, w, h) => A.textFill(x, w, h, 'SHATAF-1', 'bold 40px system-ui', '#14324f')); logo.mesh.position.set(0, 9, 1.12); rocket.add(logo.mesh);
  const flameGeo = new THREE.BufferGeometry(), flN = 120, flP = new Float32Array(flN * 3);
  flameGeo.setAttribute('position', new THREE.BufferAttribute(flP, 3));
  const flame = new THREE.Points(flameGeo, new THREE.PointsMaterial({color: 0xffa000, size: .7, transparent: true, opacity: .85, depthWrite: false})); pad.add(flame);
  const plaque = addSign(pad, [0, 1.6, 7.1], 6, .8, () => S.space.launched ? '🚀 ' + t('space_plaque') : '🛰️ ' + t('space_prog'), '#14324f');
  W3.VIEWS.rocket = {pos: [62, 16, 14], target: [78, 11, -28]};
  W3.VIEWS.hammam = {pos: [8, 9, 6], target: [8, 3, 18]};
  W3.VIEWS.tv = {pos: [-30, 12, 8], target: [-38, 12, -16]};

  // ================= 10. car & villa =================
  const car = new THREE.Group(); car.position.set(-33, .2, 4); scene.add(car);
  box(3.6, .7, 1.7, mat('#b71c1c', {metalness: .5, roughness: .3}), 0, .65, 0, car); box(2, .6, 1.5, mat('#263238', {roughness: .1}), -.2, 1.25, 0, car);
  for(const [wx, wz] of [[-1.1, .85], [1.1, .85], [-1.1, -.85], [1.1, -.85]]){ const w = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .25, 12), mat('#111')); w.rotation.x = Math.PI / 2; w.position.set(wx, .33, wz); car.add(w); }
  const villa = new THREE.Group(); villa.position.set(-76, 0, 21); villa.rotation.y = Math.PI; scene.add(villa);
  box(9, 4, 7, mat('#fff3e0'), 0, 2, 0, villa); box(9.6, .4, 7.6, mat('#a1887f'), 0, 4.2, 0, villa);
  box(5, 3, 5, mat('#fff3e0'), -1, 5.9, -.5, villa); box(1.4, 2.4, .1, mat('#5d4037'), 0, 1.2, 3.55, villa);
  for(const wx of [-3, 3]) box(1.4, 1.2, .1, glow('#ffe082', .2), wx, 2.3, 3.55, villa);
  addSign(villa, [0, 3.4, 3.62], 3.4, .5, () => '🏠 ' + t('your_home'), '#6d4c41');
  const kidsG = [];
  for(let i = 0; i < 3; i++){ const k = A.makePersonMesh({skin: '#e0ac83', shirt: ['#ff7043', '#ab47bc', '#26a69a'][i], pants: '#37474f', hair: '#3b2416'}, {}); k.scale.setScalar(.6); k.position.set(-2 + i * 2, .2, 5); villa.add(k); kidsG.push(k); }
  const flowers = box(9, .3, 1, mat('#66bb6a'), 0, .15, 4.4, villa);

  // ================= 7. counterfeit stall =================
  const stall = new THREE.Group(); stall.position.set(-95, .2, 3.6); scene.add(stall);
  box(2.6, 1, 1.2, mat('#795548'), 0, .5, 0, stall); box(3, .1, 1.8, mat('#9c27b0'), 0, 2.4, 0, stall);
  for(const sx of [-1.3, 1.3]) box(.08, 2.4, .08, '#5d4037', sx, 1.2, .8, stall);
  for(let i = 0; i < 4; i++){ const s = A.makeShataf('gold', .8); s.position.set(-.9 + i * .6, 1.15, 0); stall.add(s); }
  const shady = A.makePersonMesh({skin: '#c68a5e', shirt: '#212121', pants: '#212121', hair: '#111'}, {}); shady.position.set(0, 0, -1); stall.add(shady);
  box(.4, .08, .05, mat('#000'), 0, 1.92, .2, shady);
  addSign(stall, [0, 2.75, .2], 2.6, .45, () => '"ORIGINAL" SHATAF', '#000', '#ffeb3b');

  // ================= 8. water tanker (drought) =================
  const tank = new THREE.Group(); tank.position.set(-41, .2, 4.4); scene.add(tank);
  const tk = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 4, 16), mat('#90caf9')); tk.rotation.z = Math.PI / 2; tk.position.set(-.5, 1.55, 0); tank.add(tk);
  box(1.4, 1.5, 1.8, mat('#1565c0'), 2.1, 1.05, 0, tank);
  for(const wx of [-1.8, .6, 2.1]) for(const wz of [.85, -.85]){ const w = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .25, 12), mat('#111')); w.rotation.x = Math.PI / 2; w.position.set(wx, .35, wz); tank.add(w); }
  addSign(tank, [-.5, 1.55, .93], 3, .5, () => '💧 ' + t('water_ration'), '#0277bd');
  const queueW = [];
  for(let i = 0; i < 4; i++){ const p = A.makePersonMesh({skin: '#e0ac83', shirt: '#8d6e63', pants: '#455a64', hair: '#222'}, {}); p.position.set(-3.2 - i * .9, 0, -.6); p.rotation.y = Math.PI / 2; tank.add(p); const j = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .4, 8), mat('#42a5f5')); j.position.set(.25, .5, .1); p.add(j); queueW.push(p); }

  // ================= 11. looks =================
  const look = new THREE.Group(), outfitG = {}, hatG = {};
  const og = id => { const g = new THREE.Group(); look.add(g); outfitG[id] = g; return g; };
  box(.72, .75, .5, mat('#263238'), 0, 1.25, 0, og('suit')); box(.12, .4, .02, mat('#c62828'), 0, 1.35, .26, outfitG.suit);
  cyl(.38, .44, 1.45, '#fafafa', 0, .95, 0, og('thobe'));
  box(.74, .8, .5, mat('#fafafa'), 0, 1.2, 0, og('chef')); cyl(.2, .24, .4, '#fafafa', 0, 2.3, 0, outfitG.chef);
  box(.74, .78, .52, mat('#ffd54f', {metalness: .35, roughness: .35, emissive: '#6b4f00'}), 0, 1.24, 0, og('gold'));
  const hg = id => { const g = new THREE.Group(); look.add(g); hatG[id] = g; return g; };
  cyl(.25, .27, .15, '#1565c0', 0, 2.12, 0, hg('cap')); box(.3, .04, .25, mat('#1565c0'), 0, 2.06, .2, hatG.cap);
  cyl(.17, .22, .3, '#b71c1c', 0, 2.2, 0, hg('tarboush'));
  cyl(.24, .24, .18, mat('#ffd54f', {metalness: .35, roughness: .35, emissive: '#6b4f00'}), 0, 2.15, 0, hg('crown'));
  const crownG = hatG.crown; for(let i = 0; i < 5; i++){ const sp = new THREE.Mesh(new THREE.ConeGeometry(.06, .16, 6), mat('#ffd54f', {metalness: .35, roughness: .35, emissive: '#6b4f00'})); sp.position.set(Math.cos(i * 1.2566) * .2, 2.31, Math.sin(i * 1.2566) * .2); crownG.add(sp); }
  let lookOn = null;
  const vanMat = {red: mat('#c62828'), green: mat('#2e7d32'), gold: mat('#ffd54f', {metalness: .35, roughness: .35, emissive: '#6b4f00'})};
  const vanOrig = new Map();

  // ================= per-frame =================
  W3.hooks.push((dt, tnow) => {
    const lang = S.lang;
    for(const s of signs) s.lb.set(s.text() + lang + s.bg, (x, w, h) => A.textFill(x, w, h, s.text(), 'bold 36px system-ui', s.fg, s.bg));
    const dk = A.darkness(S.hour);
    // hammam
    ham.visible = S.hammam.built; hamLot.mesh.visible = !S.hammam.built;
    if(ham.visible){ for(let i = 0; i < stN; i++){ const l = (tnow * .25 + i / stN) % 1; stP[i * 3] = Math.sin(i * 3.7) * 2 + Math.sin(tnow + i) * .3 * l; stP[i * 3 + 1] = 6 + l * 6; stP[i * 3 + 2] = Math.cos(i * 2.3) * 1.5; } steamGeo.attributes.position.needsUpdate = true; }
    // TV
    tvT -= dt;
    if(tvT <= 0){
      tvT = 6; const sl = tvSlides(); const s = sl[tvI % sl.length]; tvI++;
      scr.set('tv' + tvI + lang, (x, w, h) => {
        const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, s.kind === 'ad' ? '#2f7fd8' : s.kind === 'trend' ? '#ad1457' : '#14324f'); g.addColorStop(1, '#0b1d30');
        x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.fillStyle = s.kind === 'news' ? '#c62828' : '#ffd54f'; x.fillRect(0, h - 110, w, 110);
        x.fillStyle = '#fff'; x.font = 'bold 54px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText(s.kind === 'news' ? '📺 SHATAF NEWS · أخبار' : s.kind === 'trend' ? '🔥 TREND' : '🚿 SHATAF', w / 2, 80);
        x.font = 'bold 46px system-ui';
        const words = s.text.split(' '); const lines = []; let cur = '';
        for(const wd of words){ if(x.measureText(cur + ' ' + wd).width > w - 80){ lines.push(cur); cur = wd; } else cur = cur ? cur + ' ' + wd : wd; }
        lines.push(cur); lines.slice(0, 4).forEach((ln, i) => x.fillText(ln, w / 2, 220 + i * 62));
        x.fillStyle = s.kind === 'news' ? '#fff' : '#14324f'; x.font = 'bold 40px system-ui';
        x.fillText(s.kind === 'news' ? `${t('day')} ${s.day} · LIVE 🔴` : 'shataf.tycoon', w / 2, h - 55);
      });
    }
    // restrooms
    rooms.forEach((r, i) => r.visible = i < S.restrooms.length);
    // drones
    const now = absTime(), trips = S.app.trips;
    let di = 0;
    drones.forEach(d => d.visible = false);
    for(const tr of trips){
      if(!tr.drone || di >= drones.length) continue;
      const d = drones[di++], out = now < tr.arrive;
      const f = out ? (now - tr.start) / Math.max(.01, tr.arrive - tr.start) : (now - tr.arrive) / Math.max(.01, tr.back - tr.arrive);
      const x0 = X(DOOR_X), x1 = 62, x = out ? x0 + (x1 - x0) * clamp(f * 1.4, 0, 1) : x1 - (x1 - x0) * clamp((f - .3) * 1.5, 0, 1);
      d.position.set(x, 10 + Math.sin(tnow * 2 + di) * .3, -2 + di * 1.2); d.visible = x < x1 - .5;
      d.userData.props.forEach(p => p.rotation.y = tnow * 40);
    }
    // robot
    robot.visible = kiosks.visible = S.robot;
    if(robot.visible){ rhead.rotation.y = Math.sin(tnow * .8) * .5; rarm.rotation.z = queue.length ? Math.sin(tnow * 6) * .6 : .1; face.material.emissiveIntensity = .7 + Math.sin(tnow * 3) * .2; }
    // rocket
    const sp = S.space;
    pad.visible = sp.stage >= 1 || sp.launched;
    rStages[0].visible = sp.stage >= 1; rStages[1].visible = sp.stage >= 2; rStages[2].visible = sp.stage >= 3;
    rocket.visible = !(sp.launched && sp.launchT === 0);
    if(sp.launched && sp.launchT > 0){
      const lt = Math.max(0, sp.launchT - 3);
      rocket.position.y = lt * lt * 1.6; rocket.position.x = Math.sin(lt) * .05 * (sp.launchT < 3 ? 1 : 0);
      if(sp.launchT < 3) rocket.position.x = Math.sin(tnow * 60) * .05;
      flame.visible = true;
      for(let i = 0; i < flN; i++){ const l = (tnow * 2 + i / flN) % 1; flP[i * 3] = Math.sin(i * 7.3) * l * (1.2 + lt * .2); flP[i * 3 + 1] = rocket.position.y - l * (3 + lt * 1.5); flP[i * 3 + 2] = Math.cos(i * 4.1) * l * (1.2 + lt * .2); }
      flameGeo.attributes.position.needsUpdate = true;
    } else { flame.visible = false; rocket.position.set(0, 0, 0); }
    // life
    car.visible = S.life.car; villa.visible = S.life.house;
    kidsG.forEach((k, i) => { k.visible = i < S.life.kids.length; if(k.visible){ k.position.x = -2 + i * 2 + Math.sin(tnow * 1.5 + i) * .8; A.animatePerson({walking: true, phase: tnow * 8 + i}, k, {}); } });
    // counterfeit & drought
    stall.visible = !!S.fake;
    tank.visible = S.drought > 0;
    // looks
    if(typeof Walk !== 'undefined' && Walk.mesh && !lookOn){ lookOn = Walk.mesh; lookOn.add(look); }
    for(const id in outfitG) outfitG[id].visible = S.look.outfit === id;
    for(const id in hatG) hatG[id].visible = S.look.hat === id;
    (W3.vanMeshes || []).forEach(vm => {
      const body = vm.g.children[0], cab = vm.g.children[2];
      if(!vanOrig.has(vm)) vanOrig.set(vm, [body.material, cab.material]);
      const m = vanMat[S.look.paint];
      body.material = m || vanOrig.get(vm)[0]; cab.material = S.look.paint === 'std' ? vanOrig.get(vm)[1] : (S.look.paint === 'gold' ? mat('#14324f') : mat('#fafafa'));
    });
  });
}
