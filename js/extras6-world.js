'use strict';
// ============================================================
//  EXTRA 3D 6 — harbour & cruise ship, football bunting, metro station,
//  street-art mural, pigeons & falconer, kids' corner, trade-in bin,
//  gift-wrap table, employee-of-the-month portrait, Olympics banner
// ============================================================
const _initWorld6 = initWorld;
initWorld = function(){ _initWorld6(); initExtras6World(); };

function initExtras6World(){
  const A = W3.api, THREE = A.THREE, scene = A.scene, mat = A.mat, box = A.box;
  const signs = [];
  const addSign = (parent, pos, pw, ph, text, bg, fg = '#fff', rotY = 0) => {
    const lb = A.label(512, Math.round(512 * ph / pw), pw, ph); lb.mesh.position.set(...pos); lb.mesh.rotation.y = rotY; parent.add(lb.mesh);
    signs.push({lb, text, bg, fg}); return lb;
  };
  const cyl = (rt, rb, h, m, x, y, z, parent, seg = 14) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof m === 'string' ? mat(m) : m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };
  const storeBox = new THREE.Box3().setFromObject(A.store);
  // the store group's bounding box reaches past the facade (x up to ~1.2), so clamp to the real front wall (-7.7)
  const SX0 = storeBox.min.x, SX1 = Math.min(storeBox.max.x, -7.8), SFRONT = storeBox.max.z;
  const PERCH_Y = 6.8; // top edge of the shop's front sign header

  // ================= 7. harbour & cruise ship =================
  const harbour = new THREE.Group(); scene.add(harbour);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(180, 90), new THREE.MeshStandardMaterial({color: '#2f8fd8', roughness: .25, metalness: .1, transparent: true, opacity: .92}));
  water.rotation.x = -Math.PI / 2; water.position.set(0, .03, 85); harbour.add(water);
  box(70, 1, 5, mat('#8d8d8d'), 0, .5, 41.5, harbour);                           // quay
  for(let i = -6; i <= 6; i++) cyl(.25, .3, .8, '#37474f', i * 5.5, 1.2, 43.6, harbour, 8); // bollards
  const term = new THREE.Group(); term.position.set(-22, 0, 35); harbour.add(term);
  box(14, 4, 6, mat('#eceff1'), 0, 2, 0, term); box(15, .4, 7, mat('#0277bd'), 0, 4.2, 0, term);
  addSign(term, [0, 3.2, -3.05], 8, 1, () => '🛳️ ' + t('port_sign'), '#01579b', '#fff', Math.PI);
  const ship = new THREE.Group(); scene.add(ship);
  box(46, 5, 9, mat('#fafafa'), 0, 2.5, 0, ship);
  box(46.5, 1, 9.4, mat('#0d47a1'), 0, .6, 0, ship);
  box(36, 3, 7.6, mat('#ffffff'), -1, 6.5, 0, ship); box(26, 2.6, 6.6, mat('#f5f5f5'), -3, 9.3, 0, ship);
  for(let r = 0; r < 3; r++) for(let i = 0; i < 16; i++) box(1.2, .6, .05, mat('#263238'), -20 + i * 2.6, 3 + r * 2.9, 4.53, ship);
  cyl(1.4, 1.6, 4, '#c62828', 6, 12.4, 0, ship); cyl(1.45, 1.45, .8, '#212121', 6, 14.7, 0, ship);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(4.5, 8, 4), mat('#fafafa')); bow.rotation.z = -Math.PI / 2; bow.rotation.x = Math.PI / 4; bow.scale.set(1, 1, .9); bow.position.set(27, 2.5, 0); ship.add(bow);
  addSign(ship, [-4, 4.2, 4.58], 12, 1.4, () => 'SHATAF STAR · نجمة الشطاف', '#0d47a1');
  ship.position.set(4, 0, 50);
  const smokeGeo = new THREE.BufferGeometry(), smN = 30, smP = new Float32Array(smN * 3);
  smokeGeo.setAttribute('position', new THREE.BufferAttribute(smP, 3));
  const shipSmoke = new THREE.Points(smokeGeo, new THREE.PointsMaterial({color: 0xcfd8dc, size: .9, transparent: true, opacity: .6, depthWrite: false})); ship.add(shipSmoke);
  W3.VIEWS.port = {pos: [46, 30, 22], target: [-4, 2, 52]};

  // ================= 8. football bunting =================
  const bunt = new THREE.Group(); scene.add(bunt);
  const flagMats = TEAMS.map(tm => mat(TEAM_COL[tm]));
  const buntFlags = [];
  for(const bx of [-50, -22, 6, 34]){
    for(const z of [5.2, 12.9]) cyl(.08, .1, 7, '#455a64', bx, 3.5, z, bunt, 6);
    for(let i = 0; i < 12; i++){
      const f = new THREE.Mesh(new THREE.ConeGeometry(.28, .6, 3), flagMats[i % 4]); f.rotation.x = Math.PI;
      const z = 5.4 + i * 0.64, sag = Math.sin(i / 11 * Math.PI) * .9; f.position.set(bx, 6.6 - sag, z); bunt.add(f); buntFlags.push(f);
    }
  }
  const cupBanner = addSign(scene, [-2, 7.4, 9], 12, 1.4, () => '⚽ ' + t('cup_banner'), '#2e7d32', '#fff', 0);
  cupBanner.mesh.material.side = THREE.DoubleSide;

  // ================= 11. Olympics banner =================
  const olyBanner = addSign(scene, [20, 7.4, 9], 12, 1.4, () => '🥇 ' + t('oly_banner'), '#6a1b9a', '#ffd54f', 0);
  olyBanner.mesh.material.side = THREE.DoubleSide;
  const rings = new THREE.Group(); rings.position.set(20, 9, 9); scene.add(rings);
  ['#1565c0', '#212121', '#c62828', '#fbc02d', '#2e7d32'].forEach((c, i) => { const r = new THREE.Mesh(new THREE.TorusGeometry(.5, .07, 8, 24), mat(c)); r.position.set((i - 2) * 1.1, i % 2 ? -.4 : 0, 0); rings.add(r); });

  // ================= 16. metro station =================
  const metro = new THREE.Group(); metro.position.set(47, 0, 2.6); scene.add(metro);
  const build = new THREE.Group(); metro.add(build);
  for(const [x, z, w, d] of [[0, -1.6, 7, .1], [0, 1.6, 7, .1], [-3.5, 0, .1, 3.2], [3.5, 0, .1, 3.2]]) box(w, 1.4, d, mat('#ff9800'), x, .9, z, build);
  for(let i = 0; i < 4; i++){ const c = new THREE.Mesh(new THREE.ConeGeometry(.22, .6, 10), mat('#ff5722')); c.position.set(-4.2 + i * .1, .5, -1 + i * .7); build.add(c); }
  const crane = new THREE.Group(); crane.position.set(1.5, 0, -.5); build.add(crane);
  box(.4, 12, .4, mat('#fbc02d'), 0, 6, 0, crane); box(9, .35, .35, mat('#fbc02d'), 3, 12, 0, crane);
  addSign(build, [0, 1.4, 1.66], 5, .7, () => '🚧 ' + t('metro_works'), '#e65100');
  const open = new THREE.Group(); metro.add(open);
  box(6, .2, 3.4, mat('#455a64'), 0, 3.2, 0, open);
  for(const x of [-2.8, 2.8]) for(const z of [-1.5, 1.5]) cyl(.1, .1, 3.1, '#90a4ae', x, 1.6, z, open, 6);
  for(let i = 0; i < 5; i++) box(4.6, .15, .5, mat('#9e9e9e'), 0, .1 - i * .01, -1.2 + i * .55, open);
  box(5, .05, 3, mat('#263238'), 0, .06, 0, open);
  cyl(.1, .1, 5, '#37474f', -3.4, 2.5, 1.8, open, 6);
  const mSign = box(1.2, 1.2, .2, new THREE.MeshStandardMaterial({color: '#d32f2f', emissive: '#d32f2f', emissiveIntensity: .4}), -3.4, 5.4, 1.8, open);
  const mLb = addSign(open, [-3.4, 5.4, 1.92], 1, 1, () => 'M', '#d32f2f');
  addSign(open, [0, 3.45, 1.72], 5.8, .6, () => S.metro.sponsor ? '🚇 ' + t('metro_named') : '🚇 ' + t('metro_name'), '#c62828');

  // ================= 17. mural on the store's west wall =================
  const mural = A.label(1024, 460, 10.5, 4.6); mural.mesh.position.set(SX0 - .06, 3.1, (storeBox.min.z + SFRONT) / 2); mural.mesh.rotation.y = -Math.PI / 2; scene.add(mural.mesh);
  const drawMural = (x, w, h) => {
    const st = S.mural.style;
    if(st === 'calligraphy'){
      const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0d47a1'); g.addColorStop(1, '#00897b'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#ffd54f'; x.lineWidth = 10; for(let i = 0; i < 6; i++){ x.beginPath(); x.arc(w / 2, h * 1.2, 160 + i * 70, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
      x.fillStyle = '#fff'; x.font = 'bold 150px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('شطّافة', w / 2, h / 2);
    } else if(st === 'sea'){
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#81d4fa'); g.addColorStop(.55, '#0288d1'); g.addColorStop(1, '#01579b'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#fff59d'; x.beginPath(); x.arc(w * .8, h * .25, 60, 0, 7); x.fill();
      x.strokeStyle = '#e1f5fe'; x.lineWidth = 8; for(let r = 0; r < 4; r++){ x.beginPath(); for(let i = 0; i <= w; i += 20) x.lineTo(i, h * .6 + r * 40 + Math.sin(i / 50 + r) * 14); x.stroke(); }
      x.font = '120px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🐬', w * .3, h * .42); x.fillText('🚿', w * .55, h * .3);
    } else if(st === 'retro'){
      ['#ff7043', '#ffca28', '#66bb6a', '#29b6f6', '#ab47bc'].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, i * h / 5, w, h / 5 + 1); });
      x.fillStyle = '#fff'; x.font = 'bold 110px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 12; x.strokeStyle = '#212121';
      x.strokeText('SHATAF 1987', w / 2, h / 2); x.fillText('SHATAF 1987', w / 2, h / 2);
    } else { x.fillStyle = 'rgba(0,0,0,0)'; x.clearRect(0, 0, w, h); }
    if(S.mural.tag){ x.save(); x.translate(w * .35, h * .6); x.rotate(-.2); x.font = 'bold 120px system-ui'; x.fillStyle = '#e91e63'; x.strokeStyle = '#000'; x.lineWidth = 6; x.strokeText('YO!!', 0, 0); x.fillText('YO!!', 0, 0); x.restore(); }
  };

  // ================= 18. pigeons & falconer =================
  const pigeons = [];
  for(let i = 0; i < 9; i++){
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), mat(i % 3 ? '#90a4ae' : '#cfd8dc')); b.scale.set(1.3, 1, 1); g.add(b);
    const h = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 6), mat('#78909c')); h.position.set(.25, .17, 0); g.add(h);
    const wL = box(.3, .04, .25, mat('#78909c'), 0, .08, .2, g), wR = box(.3, .04, .25, mat('#78909c'), 0, .08, -.2, g);
    g.userData = {wL, wR, home: new THREE.Vector3(SX0 + 1.5 + i * ((SX1 - SX0 - 3) / 8), PERCH_Y + .22, 0), ph: i * 1.7};
    g.position.copy(g.userData.home); g.visible = false; scene.add(g); pigeons.push(g);
  }
  const falconer = A.makePersonMesh({skin: '#c68a5e', shirt: '#f5f5f5', pants: '#f5f5f5', hair: '#222'}, {});
  falconer.position.set(SX0 + 2.5, 0, SFRONT + 1); falconer.visible = false; scene.add(falconer);
  const falcon = new THREE.Group(); scene.add(falcon);
  const fb = new THREE.Mesh(new THREE.SphereGeometry(.3, 8, 6), mat('#6d4c41')); fb.scale.set(1.5, .9, 1); falcon.add(fb);
  const fwL = box(.5, .05, .9, mat('#5d4037'), 0, .05, .55, falcon), fwR = box(.5, .05, .9, mat('#5d4037'), 0, .05, -.55, falcon);
  falcon.visible = false;

  // ================= 20. kids' corner (west yard) =================
  const kids = new THREE.Group(); kids.position.set(SX0 - 3.2, 0, SFRONT - 6); scene.add(kids);
  box(5, .12, 8, mat('#a5d6a7'), 0, .06, 0, kids);
  for(const [x, z, w, d] of [[0, -4, 5, .08], [0, 4, 5, .08], [-2.5, 0, .08, 8]]) box(w, .8, d, mat('#ffb74d'), x, .45, z, kids);
  const slide = new THREE.Group(); slide.position.set(0, 0, -2); kids.add(slide);
  box(1.2, 2, 1.2, mat('#e53935'), -1, 1, 0, slide);
  const sl = box(.9, .1, 3, mat('#fdd835'), .6, 1, 0, slide); sl.rotation.z = -.55; sl.rotation.y = Math.PI / 2; sl.position.set(.9, 1, 0);
  const pit = cyl(1.3, 1.3, .6, '#1e88e5', 0, .3, 1.8, kids, 20);
  const ballCols = ['#e53935', '#fdd835', '#43a047', '#8e24aa', '#fb8c00'];
  for(let i = 0; i < 26; i++){ const b = new THREE.Mesh(new THREE.SphereGeometry(.17, 6, 5), mat(ballCols[i % 5])); const a = i * 2.4, r = (i % 6) * .18; b.position.set(Math.cos(a) * r, .62 + (i % 3) * .06, 1.8 + Math.sin(a) * r); kids.add(b); }
  addSign(kids, [0, 1.3, 4.06], 3.6, .6, () => '🧸 ' + t('kids_sign'), '#8e24aa');
  const balloons = new THREE.Group(); kids.add(balloons);
  for(let i = 0; i < 6; i++){ const b = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), mat(ballCols[i % 5])); b.scale.y = 1.2; b.position.set(-1.6 + i * .6, 3.2 + (i % 2) * .4, 3.6); balloons.add(b); const s = box(.02, 2.5, .02, mat('#eeeeee'), b.position.x, 1.9 + (i % 2) * .2, 3.6, balloons); }
  const kidMeshes = [0, 1, 2].map(i => { const k = A.makePersonMesh({skin: ['#f1c9a5', '#c68a5e', '#e0ac83'][i], shirt: ballCols[i], pants: '#37474f', hair: '#3b2416'}, {}); k.scale.setScalar(.6); kids.add(k); return k; });

  // ================= 5. trade-in bin & 13. gift-wrap table =================
  const bin = new THREE.Group(); bin.position.set(SX1 + .9, 0, SFRONT + 1.1); scene.add(bin);
  box(1.1, 1.2, .9, mat('#2e7d32'), 0, .6, 0, bin); box(1.2, .12, 1, mat('#1b5e20'), 0, 1.25, 0, bin);
  addSign(bin, [0, .75, .47], 1, .5, () => '♻️ ' + t('tradein_sign'), '#1b5e20');
  const scrapPile = [];
  for(let i = 0; i < 6; i++){ const s = cyl(.06, .06, .5, '#b0bec5', -.3 + (i % 3) * .3, 1.4, -.2 + Math.floor(i / 3) * .3, bin, 6); s.rotation.z = 1.2 + i; scrapPile.push(s); }
  const wrapT = new THREE.Group(); wrapT.position.set(X(342) + 2.2, 0, -9.6); scene.add(wrapT);
  box(1.6, .9, .8, mat('#8d6e63'), 0, .45, 0, wrapT);
  const gifts = ['#e91e63', '#7e57c2', '#ffb300'].map((c, i) => { const g = box(.4, .3, .4, mat(c), -.5 + i * .5, 1.06, 0, wrapT); box(.42, .06, .08, mat('#fff'), -.5 + i * .5, 1.06, 0, wrapT); return g; });

  // ================= 9. employee of the month portrait =================
  const eotm = A.label(256, 320, 1.1, 1.38); eotm.mesh.position.set(SX1 - 1.2, 3.1, .3); scene.add(eotm.mesh);
  const frame = box(1.3, 1.6, .05, mat('#c9a227'), SX1 - 1.2, 3.1, .26, scene);

  // ================= per-frame =================
  let lastMural = '';
  W3.hooks.push((dt, tnow) => {
    const lang = S.lang;
    for(const s of signs) s.lb.set(s.text() + lang + s.bg, (x, w, h) => A.textFill(x, w, h, s.text(), 'bold 36px system-ui', s.fg, s.bg));
    // ship
    const docked = S.ship.docked > 0;
    ship.visible = docked || S.ship.announced;
    if(ship.visible){
      const tz = docked ? 49 : 110;
      ship.position.z += (tz - ship.position.z) * Math.min(1, dt * .3);
      ship.position.y = Math.sin(tnow * .6) * .12;
      for(let i = 0; i < smN; i++){ const l = (tnow * .3 + i / smN) % 1; smP[i * 3] = 6 + Math.sin(i * 2.1) * l * 2; smP[i * 3 + 1] = 15 + l * 8; smP[i * 3 + 2] = Math.cos(i * 1.7) * l * 2; }
      smokeGeo.attributes.position.needsUpdate = true;
    } else ship.position.z = 110;
    // football
    bunt.visible = cupBanner.mesh.visible = S.cup.active;
    if(bunt.visible){
      if(S.cup.team) buntFlags.forEach((f, i) => f.material = i % 2 ? flagMats[TEAMS.indexOf(S.cup.team)] : mat('#ffffff'));
      buntFlags.forEach((f, i) => f.rotation.z = Math.sin(tnow * 3 + i) * .15);
    }
    olyBanner.mesh.visible = rings.visible = S.olym.active;
    // metro
    metro.visible = S.metro.stage > 0;
    build.visible = S.metro.stage === 1; open.visible = S.metro.stage === 2;
    if(build.visible) crane.rotation.y = Math.sin(tnow * .2) * .8;
    // mural
    const mk = (S.mural.style || '') + S.mural.tag;
    mural.mesh.visible = !!S.mural.style;
    if(mk !== lastMural){ lastMural = mk; mural.set(mk, drawMural); }
    // pigeons
    const pg = S.pigeons.on;
    pigeons.forEach((g, i) => {
      g.visible = pg || (g.userData.fly > 0);
      if(!g.visible) return;
      const u = g.userData;
      if(pg){ u.fly = 0; g.position.lerp(u.home, Math.min(1, dt * 2)); g.position.y = u.home.y + Math.abs(Math.sin(tnow * 3 + u.ph)) * .05; g.rotation.y = Math.sin(tnow * .7 + u.ph) * .8; u.wL.rotation.x = u.wR.rotation.x = 0; }
    });
    if(!pg) pigeons.forEach(g => { if(g.visible === false) g.userData.fly = 0; });
    falconer.visible = falcon.visible = S.pigeons.falconer;
    if(falcon.visible){
      const a = tnow * .8; falcon.position.set((SX0 + SX1) / 2 + Math.cos(a) * 9, PERCH_Y + 5 + Math.sin(a * 2) * 1, SFRONT - 6 + Math.sin(a) * 9);
      falcon.rotation.y = -a; fwL.rotation.x = Math.sin(tnow * 8) * .5; fwR.rotation.x = -fwL.rotation.x;
      falconer.rotation.y = -a + Math.PI / 2;
    }
    // kids' corner
    kids.visible = S.kids.built;
    if(kids.visible){
      const party = S.kids.party && S.kids.party.ok;
      balloons.visible = !!party;
      if(party) balloons.children.forEach((b, i) => { if(b.geometry.type === 'SphereGeometry') b.position.y = 3.2 + (i % 2) * .4 + Math.sin(tnow * 1.5 + i) * .15; });
      const n = S.hour >= OPEN && S.hour < CLOSE ? (party ? 3 : 2) : 0;
      kidMeshes.forEach((k, i) => {
        k.visible = i < n; if(!k.visible) return;
        const ph = tnow * .5 + i * 2.1, slideRun = (ph % 3) / 3;
        if(i === 0){ k.position.set(.9 - slideRun * 2.2, 2.1 - slideRun * 1.9, -2); k.rotation.y = Math.PI / 2; }
        else { k.position.set(Math.cos(ph) * .7, .55, 1.8 + Math.sin(ph) * .7); k.rotation.y = -ph; }
        A.animatePerson({walking: i !== 0, phase: tnow * 9 + i}, k, {});
      });
    }
    // trade-in bin & gift-wrap table
    bin.visible = S.trade.on || S.trade.scrap > 0;
    scrapPile.forEach((s, i) => s.visible = i < Math.min(6, Math.ceil(S.trade.scrap / 4)));
    wrapT.visible = S.wrap.on;
    gifts.forEach((g, i) => g.visible = i < Math.min(3, Math.ceil(S.wrap.rolls / 7)));
    // employee portrait
    const w = S.eotm.winner;
    eotm.mesh.visible = frame.visible = !!w;
    if(w) eotm.set('eotm' + w.n + w.day + lang, (x, cw, ch) => {
      x.fillStyle = '#fff8e1'; x.fillRect(0, 0, cw, ch);
      x.font = '150px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🧑‍🔧', cw / 2, 130);
      x.fillStyle = '#c62828'; x.font = 'bold 26px system-ui'; x.fillText('⭐ ' + t('eotm_short') + ' ⭐', cw / 2, 240);
      x.fillStyle = '#14324f'; x.font = 'bold 30px system-ui'; x.fillText(WORKER_NAMES[w.n][L()], cw / 2, 285);
    });
  });
}
