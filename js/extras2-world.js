'use strict';
// ============================================================
//  EXTRA 3D 2 — districts (souq, mall, airport), construction tower,
//  neighbour shops, extra rivals, museum, certificates & trophies
// ============================================================
const _initWorld2 = initWorld;
initWorld = function(){ _initWorld2(); initExtras2World(); };

function initExtras2World(){
  const A = W3.api, THREE = A.THREE, scene = A.scene, mat = A.mat, box = A.box;
  const V = W3.VIEWS;
  const lang = () => S.lang;
  const sign = (w, h, pw, ph) => A.label(w, h, pw, ph);
  const setSign = (lb, key, text, bg, fg = '#fff', font = 'bold 44px system-ui') => lb.set(key + lang(), (x, w, h) => A.textFill(x, w, h, text(), font, fg, bg));
  const signs = [];
  const addSign = (parent, pos, rotY, pw, ph, text, bg, fg, font) => {
    const lb = sign(512, Math.round(512 * ph / pw), pw, ph); lb.mesh.position.set(...pos); lb.mesh.rotation.y = rotY || 0; parent.add(lb.mesh);
    signs.push({lb, text, bg, fg, font}); return lb;
  };
  const idlers = [];
  const addPerson = (parent, x, z, rot, look) => {
    const p = {skin: pick(['#f1c9a5', '#e0ac83', '#c68a5e', '#a86b43']), shirt: pick(['#c0392b', '#2e86c1', '#27ae60', '#8e44ad', '#f39c12', '#16a085']), pants: pick(['#2c3e50', '#5d4037', '#1b2631']), hair: '#222222', scarf: Math.random() < .3 ? '#5d3a7a' : null};
    const m = A.makePersonMesh(p); m.position.set(x, look || 0, z); m.rotation.y = rot; parent.add(m);
    idlers.push({m, ph: Math.random() * 6, walk: Math.random() < .5, x0: x, z0: z, r: 1 + Math.random() * 2});
    return m;
  };
  const kiosk = (parent, x, z, rotY) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY || 0; parent.add(g);
    box(3.4, 1.1, 1.4, '#14324f', 0, .55, 0, g);
    box(3.4, .1, 1.6, '#ffffff', 0, 1.15, 0, g);
    for(const dx of [-1.6, 1.6]) box(.1, 2.2, .1, '#14324f', dx, 2.2, -.6, g);
    box(3.6, .6, .2, '#2f7fd8', 0, 3.3, -.6, g);
    for(let i = 0; i < 4; i++){ const s = A.makeShataf(KINDS[i], .9); s.position.set(-1.2 + i * .8, 1.2, .1); s.rotation.y = -0.3; g.add(s); }
    const lb = addSign(g, [0, 3.3, -.48], 0, 3.4, .55, () => t('kiosk_sign'), '#2f7fd8');
    const rent = addSign(g, [0, 1.6, .75], 0, 2.4, .6, () => t('for_rent'), '#c62828');
    return {g, lb, rent};
  };

  // ================= districts =================
  // souq
  const souq = new THREE.Group(); souq.position.set(-100, 0, -6); scene.add(souq);
  box(34, .12, 20, mat('#d7c49e'), 0, .06, 0, souq);
  for(let i = 0; i < 6; i++){
    const x = -14 + i * 5.6;
    box(5.2, 5, 4, mat(['#c9a56b', '#d4b483', '#bf9a5f'][i % 3]), x, 2.5, -7, souq);
    const arch = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 4.1, 16, 1, false, 0, Math.PI), mat('#6b4a2e')); arch.rotation.x = Math.PI / 2; arch.rotation.z = Math.PI / 2; arch.position.set(x, 3.2, -4.95); souq.add(arch);
    const awn = box(4.6, .1, 2.2, mat(['#c62828', '#1565c0', '#2e7d32', '#ef6c00'][i % 4]), x, 3, -3.9, souq); awn.rotation.x = .25;
    for(let k = 0; k < 3; k++) box(.7, .7, .7, mat(['#e0a526', '#8d6e63', '#c0392b'][k]), x - 1.2 + k * 1.2, .35, -3.6, souq);
  }
  const souqK = kiosk(souq, 2, 2, 0);
  for(let i = 0; i < 7; i++) addPerson(souq, -12 + Math.random() * 24, 0 + Math.random() * 6, Math.random() * 6);
  addSign(souq, [0, 6.6, -4.9], 0, 12, 1.4, () => t('br_souq'), '#6b4a2e');
  V.souq = {pos: [-100, 13, 18], target: [-100, 2, -2]};

  // mall
  const mall = new THREE.Group(); mall.position.set(-138, 0, -6); scene.add(mall);
  box(36, .12, 22, mat('#cfd8dc'), 0, .06, 0, mall);
  box(30, 12, 12, mat('#eceff1'), 0, 6, -8, mall);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(26, 9), new THREE.MeshStandardMaterial({color: 0x88c6ee, roughness: .1, metalness: .4, transparent: true, opacity: .75}));
  glass.position.set(0, 5, -1.95); mall.add(glass);
  box(30, .6, 1.2, mat('#90a4ae'), 0, 10.5, -1.6, mall);
  for(let i = 0; i < 5; i++){ const tr = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, 1, 10), mat('#8d6e63')); tr.position.set(-12 + i * 6, .5, 6); mall.add(tr); const pl = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mat('#3f8f3f', {flatShading: true})); pl.position.set(-12 + i * 6, 1.6, 6); mall.add(pl); }
  const mallK = kiosk(mall, 0, 2.5, 0);
  for(let i = 0; i < 8; i++) addPerson(mall, -13 + Math.random() * 26, 1 + Math.random() * 8, Math.random() * 6);
  addSign(mall, [0, 11.6, -1.9], 0, 14, 1.6, () => t('br_mall'), '#14324f');
  V.mall = {pos: [-138, 13, 17], target: [-138, 4.5, -3]};

  // airport
  const air = new THREE.Group(); air.position.set(-190, 0, -6); scene.add(air);
  box(60, .1, 40, mat('#9e9e9e'), 0, .05, 0, air);
  box(40, 7, 10, mat('#e3f2fd'), 0, 3.5, -12, air);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 40, 24, 1, false, 0, Math.PI), mat('#b0bec5')); roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2; roof.position.set(0, 7, -12); roof.scale.set(1, .35, 1); air.add(roof);
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.4, 16, 12), mat('#eceff1')); tower.position.set(24, 8, -14); air.add(tower);
  const cab = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2, 2.4, 12), new THREE.MeshStandardMaterial({color: 0x4fc3f7, metalness: .5, roughness: .1})); cab.position.set(24, 17, -14); air.add(cab);
  const plane = new THREE.Group(); plane.position.set(-6, 2.4, 12); plane.rotation.y = .3; air.add(plane);
  const fus = new THREE.Mesh(new THREE.CapsuleGeometry(1.3, 14, 6, 16), mat('#fafafa')); fus.rotation.z = Math.PI / 2; plane.add(fus);
  box(4, .25, 18, mat('#eceff1'), 0, -.2, 0, plane);
  box(1.6, 3.2, .25, mat('#2f7fd8'), -7.4, 2, 0, plane);
  box(1.4, .2, 6, mat('#eceff1'), -7.3, .4, 0, plane);
  for(let i = 0; i < 12; i++){ const w = new THREE.Mesh(new THREE.CircleGeometry(.25, 10), mat('#263238')); w.position.set(-5 + i * .9, .45, 1.28); plane.add(w); }
  const airK = kiosk(air, 0, -4.5, 0);
  for(let i = 0; i < 9; i++) addPerson(air, -15 + Math.random() * 30, -5 + Math.random() * 6, Math.random() * 6);
  addSign(air, [0, 6, -6.9], 0, 16, 1.6, () => t('br_airport'), '#0d47a1');
  addSign(airK.g, [0, 4.1, -.6], 0, 3, .5, () => t('duty_free'), '#e0a526', '#3a2a00');
  V.airport = {pos: [-190, 16, 22], target: [-190, 3, -4]};
  const districtK = {souq: souqK, mall: mallK, airport: airK};

  // ================= construction tower =================
  const site = new THREE.Group(); site.position.set(58, 0, -20); scene.add(site);
  box(16, .1, 14, mat('#a1887f'), 0, .05, 0, site);
  const floors = [];
  for(let i = 0; i < 14; i++){
    const fl = new THREE.Group(); fl.position.y = i * 1.4; site.add(fl);
    box(9, .25, 8, mat('#bdbdbd'), 0, .12, 0, fl);
    for(const [x, z] of [[-4.3, -3.8], [4.3, -3.8], [-4.3, 3.8], [4.3, 3.8]]) box(.35, 1.4, .35, mat('#9e9e9e'), x, .8, z, fl);
    const win = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.1, 7.8), new THREE.MeshStandardMaterial({color: 0x81d4fa, transparent: true, opacity: .55, emissive: 0xffe082, emissiveIntensity: 0, roughness: .1}));
    win.position.y = .85; win.visible = false; fl.add(win); fl.userData.win = win;
    fl.visible = false; floors.push(fl);
  }
  const crane = new THREE.Group(); crane.position.set(-7, 0, -6); site.add(crane);
  box(.8, 26, .8, mat('#fbc02d'), 0, 13, 0, crane);
  const jib = new THREE.Group(); jib.position.y = 26; crane.add(jib);
  box(18, .6, .6, mat('#fbc02d'), 6, 0, 0, jib);
  box(3, 1.2, 1.2, mat('#616161'), -3, 0, 0, jib);
  const hook = box(.15, 6, .15, mat('#424242'), 12, -3, 0, jib);
  const beam = box(3, .3, .3, mat('#8d6e63'), 12, -6.2, 0, jib);
  const towerSign = addSign(site, [0, 2.2, 7.2], 0, 7, 1.1, () => S.tower ? t('tw_' + S.tower.name) : t('site_empty'), '#fbc02d', '#3a2a00');
  V.tower = {pos: [44, 18, 16], target: [56, 8, -18]};

  // ================= neighbours across the street =================
  const shopFront = (x, col, roofCol) => {
    const g = new THREE.Group(); g.position.set(x, 0, 18.4); g.rotation.y = Math.PI; scene.add(g);
    box(8, 5, 5, mat(col), 0, 2.5, 0, g);
    const awn = box(8.2, .12, 1.8, mat(roofCol), 0, 3.4, 3.1, g); awn.rotation.x = .3;
    const door = box(1.6, 2.6, .1, mat('#5d4037'), 0, 1.3, 2.52, g);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.8), new THREE.MeshStandardMaterial({color: 0xbbe1fa, emissive: 0xffe0a0, emissiveIntensity: 0, roughness: .2}));
    win.position.set(0, 2.2, 2.56); g.add(win);
    return {g, win};
  };
  const falafel = shopFront(30, '#ffe0b2', '#2e7d32');
  addSign(falafel.g, [0, 4.4, 2.56], 0, 7, 1, () => t('nb_falafel_sign'), '#2e7d32');
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.6, .5, .7, 14), mat('#9e9e9e', {metalness: .7})); pot.position.set(2.6, 1.3, 3.4); falafel.g.add(pot);
  box(2.2, 1, 1, '#8d6e63', 2.6, .5, 3.4, falafel.g);
  const barber = shopFront(40, '#e3f2fd', '#c62828');
  addSign(barber.g, [0, 4.4, 2.56], 0, 7, 1, () => t('nb_barber_sign'), '#c62828');
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, 1.6, 12), new THREE.MeshStandardMaterial({map: A.canvasTex(32, 64, (x) => { for(let i = 0; i < 8; i++){ x.fillStyle = ['#c62828', '#fff', '#1565c0', '#fff'][i % 4]; x.fillRect(0, i * 8, 32, 8); } })}));
  pole.position.set(3.4, 2.4, 2.8); barber.g.add(pole);
  const promoBan = [falafel, barber].map(n => { const b = addSign(n.g, [0, 5.6, 2.56], 0, 6, .8, () => t('joint_promo_sign'), '#e0a526', '#3a2a00'); return b; });
  V.street2 = {pos: [18, 9, 2], target: [30, 2, 17]};

  // ================= extra rival shops =================
  const r2shop = (x, col, accent) => { const s = shopFront(x, col, accent); return s; };
  const fancy = r2shop(-58, '#f8bbd0', '#6a1b9a');
  addSign(fancy.g, [0, 4.4, 2.56], 0, 7, 1, () => t('r2_fancy_sign'), '#6a1b9a');
  const copy = r2shop(-48, '#fff59d', '#f57f17');
  addSign(copy.g, [0, 4.4, 2.56], 0, 7, 1, () => t('r2_copy_sign'), '#f57f17');
  const soldBan = [fancy, copy].map(s => addSign(s.g, [0, 1.4, 2.7], 0, 4, .8, () => t('now_yours'), '#1e9e5e'));
  V.rivals2 = {pos: [-53, 9, 2], target: [-53, 2, 17]};

  // ================= museum =================
  const mus = new THREE.Group(); mus.position.set(-18, 0, -21); scene.add(mus);
  box(16, .2, 9, mat('#efebe9'), 0, .1, 0, mus);
  box(16, 4, .3, mat('#d7ccc8'), 0, 2, -4.5, mus);
  box(.3, 4, 9, mat('#d7ccc8'), -8, 2, 0, mus); box(.3, 4, 9, mat('#d7ccc8'), 8, 2, 0, mus);
  for(const x of [-7.5, -2.5, 2.5, 7.5]){ const c = new THREE.Mesh(new THREE.CylinderGeometry(.35, .4, 4.6, 14), mat('#f5f5f5')); c.position.set(x, 2.3, 4.3); mus.add(c); }
  addSign(mus, [0, 5.4, 4.6], 0, 9, 1, () => t('museum_sign'), '#5d4037');
  const pedestals = EXHIBITS.map((e, i) => {
    const x = -6.3 + (i % 4) * 4.2, z = i < 4 ? -2 : 1.6;
    box(1.2, 1, 1.2, mat('#fafafa'), x, .7, z, mus);
    const s = A.makeShataf(e.kind, 1.5);
    const m = new THREE.MeshStandardMaterial({color: e.col, metalness: e.kind === 'basic' ? .1 : .8, roughness: .3});
    let n = 0; s.traverse(o => { if(o.isMesh && n++ < 2) o.material = m; });
    s.position.set(x, 1.25, z); mus.add(s);
    const q = addSign(mus, [x, 1.6, z + .62], 0, 1.2, .5, () => S.museum.includes(e.id) ? '' : '?', '#9e9e9e', '#fff', 'bold 120px system-ui');
    return {s, q, e};
  });
  V.museum = {pos: [-18, 16.5, -11.5], target: [-18, 0, -21.5]};

  // ================= certificates & trophies in the store =================
  const certs = [];
  for(let i = 0; i < 6; i++){
    const fr = new THREE.Group(); fr.position.set(A.SX1 - 1.6 - i * 1.3, 5.75, -11.8); A.store.add(fr);
    box(1.05, .8, .06, '#5d4037', 0, 0, 0, fr);
    const pap = new THREE.Mesh(new THREE.PlaneGeometry(.85, .6), new THREE.MeshStandardMaterial({map: A.canvasTex(128, 96, (x) => { x.fillStyle = '#fffde7'; x.fillRect(0, 0, 128, 96); x.fillStyle = '#1565c0'; x.font = 'bold 18px serif'; x.textAlign = 'center'; x.fillText('CERTIFIED', 64, 34); x.fillStyle = '#c62828'; x.beginPath(); x.arc(64, 64, 14, 0, 7); x.fill(); })}));
    pap.position.z = .04; fr.add(pap); fr.visible = false; certs.push(fr);
  }
  const trophyShelf = box(.5, .08, 3.4, '#6b4a2e', A.SX1 - .45, 3.2, -9.3, A.store);
  const trophies = [];
  for(let i = 0; i < 6; i++){
    const g = new THREE.Group(); g.position.set(A.SX1 - .45, 3.24, -10.6 + i * .52); A.store.add(g);
    const m = new THREE.MeshStandardMaterial({color: 0xffd700, metalness: .9, roughness: .2});
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(.16, .07, .26, 14), m); cup.position.y = .3; g.add(cup);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .14, 8), m); st.position.y = .1; g.add(st);
    const b = new THREE.Mesh(new THREE.BoxGeometry(.2, .05, .2), mat('#3e2723')); b.position.y = .03; g.add(b);
    g.userData.m = m; g.visible = false; trophies.push(g);
  }

  // ================= per-frame =================
  W3.hooks.push((dt, tnow) => {
    for(const s of signs) setSign(s.lb, s.text(), s.text, s.bg, s.fg, s.font);
    for(const d of idlers){ d.ph += dt * (d.walk ? 1 : 0.3); if(d.walk){ d.m.position.x = d.x0 + Math.sin(d.ph * .3) * d.r; d.m.rotation.y = Math.cos(d.ph * .3) > 0 ? Math.PI / 2 : -Math.PI / 2; } A.animatePerson({walking: d.walk, phase: d.ph * 6}, d.m, {}); }
    for(const id in districtK){ const k = districtK[id], own = !!S.branches[id]; k.g.children.forEach(c => { if(c !== k.rent.mesh) c.visible = own; }); k.rent.mesh.visible = !own; }
    plane.position.x = -6 + Math.sin(tnow * .05) * 2;
    // tower
    const nf = towerFloors(), tw = S.tower;
    floors.forEach((f, i) => { f.visible = i < nf; f.userData.win.visible = i < nf - 2 || (tw && (tw.stage === 'done')); f.userData.win.material.emissiveIntensity = A.darkness(S.hour) * .8; });
    crane.visible = !!tw && nf < 14;
    jib.rotation.y = Math.sin(tnow * .2) * 1.2;
    beam.position.y = -6.2 + Math.sin(tnow * .5) * 2; hook.position.y = beam.position.y + 3.2;
    // neighbours & rivals
    const dk = A.darkness(S.hour);
    falafel.win.material.emissiveIntensity = barber.win.material.emissiveIntensity = dk * .8;
    promoBan[0].mesh.visible = S.neigh.falafel.until >= S.day; promoBan[1].mesh.visible = S.neigh.barber.until >= S.day;
    fancy.g.visible = S.rivals2.fancy.open; copy.g.visible = S.rivals2.copy.open;
    soldBan[0].mesh.visible = S.rivals2.fancy.bought; soldBan[1].mesh.visible = S.rivals2.copy.bought;
    // museum
    for(const p of pedestals){ const on = S.museum.includes(p.e.id); p.s.visible = on; p.q.mesh.visible = !on; if(on) p.s.rotation.y = tnow * .6; }
    // certificates & trophies
    certs.forEach((c, i) => c.visible = i < S.certs);
    const tr = S.trophies.slice(-6);
    trophies.forEach((g, i) => { const x = tr[i]; g.visible = !!x; if(x) g.userData.m.color.set(['#ffd700', '#c0c0c0', '#cd7f32'][x.place - 1]); });
    // inspectors & regulars look
    for(const [p, m] of A.personMeshes){
      if(m.userData.x2) continue; m.userData.x2 = true;
      if(p.inspector){
        const cb = new THREE.Mesh(new THREE.BoxGeometry(.3, .4, .03), mat('#8d6e63')); cb.position.set(.3, 1.1, .28); cb.rotation.x = -.5; m.add(cb);
        const pa = new THREE.Mesh(new THREE.PlaneGeometry(.24, .3), mat('#ffffff')); pa.position.set(.3, 1.11, .3); pa.rotation.x = -.5; m.add(pa);
        const tie = new THREE.Mesh(new THREE.BoxGeometry(.08, .4, .02), mat('#c62828')); tie.position.set(0, 1.35, .18); m.add(tie);
      }
      if(p.regular){
        const star = new THREE.Mesh(new THREE.OctahedronGeometry(.13), new THREE.MeshStandardMaterial({color: 0x43a047, emissive: 0x2e7d32, emissiveIntensity: .8}));
        star.position.y = 2.35; m.add(star);
      }
    }
  });
}
