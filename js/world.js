'use strict';
// ============================================================
//  3D WORLD — draws the simulation with Three.js
// ============================================================
const W3 = {hooks: [], walking: false, labelMats: []};

function initWorld(){
  const THREE = window.THREE; Rig.init(THREE);
  const world = document.getElementById('world');
  const renderer = new THREE.WebGLRenderer({antialias: true});
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  world.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xcfe9fa, 80, 190);
  const camera = new THREE.PerspectiveCamera(45, 2, 0.5, 500);
  camera.position.set(-5, 30, 52);
  const controls = new window.OrbitControls(camera, renderer.domElement);
  controls.target.set(-5, 1.5, -4);
  controls.enableDamping = true;
  controls.maxPolarAngle = 1.45;
  controls.minDistance = 6; controls.maxDistance = 120;
  function resize(){ const w = world.clientWidth, h = world.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();

  // ---------- lights ----------
  const hemi = new THREE.HemisphereLight(0xdcefff, 0x8a7d6a, 1.1); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff3dd, 2.4);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {left: -65, right: 65, top: 40, bottom: -40, near: 1, far: 250});
  sun.shadow.bias = -0.0005;
  scene.add(sun, sun.target); sun.target.position.set(-5, 0, -4);
  const moon = new THREE.DirectionalLight(0x8fa8ff, 0); moon.position.set(-20, 40, 30); scene.add(moon);

  // ---------- helpers ----------
  const matCache = {};
  // What each colour is made of. Everything reflects the sky (js/render3d.js), so steel, wood and paint need their own finish.
  const steel = {metalness: .55, roughness: .42}, wood = {roughness: .58}, enamel = {roughness: .38};
  const FINISH = {
    '#37474f': steel, '#263238': steel, '#455a64': steel, '#607d8b': steel, '#90a4ae': steel, '#b0bec5': steel,
    '#7a5232': wood, '#a5754f': wood, '#6b4a2e': wood, '#8a6a4a': wood, '#8d6e63': wood, '#5d4037': wood, '#4e342e': wood,
    '#14324f': {metalness: .25, roughness: .4}, '#fafafa': enamel, '#f5f5f5': enamel, '#cfd8dc': {roughness: .5}, '#212121': {roughness: .95},
  };
  const mat = (color, o = {}) => matCache[color + JSON.stringify(o)] ||= new THREE.MeshStandardMaterial({color, roughness: .8, ...FINISH[color], ...o});
  const CLOTH = {roughness: .95, metalness: 0}, SKIN = {roughness: .55, metalness: 0};
  function box(w, h, d, material, x, y, z, parent){
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof material === 'string' ? mat(material) : material);
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    (parent || scene).add(m); return m;
  }
  function canvasTex(w, h, draw){
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  // how white a sign is overall (0-1): white boards get dimmed at night so the glow doesn't wash out their text
  const tiny = document.createElement('canvas').getContext('2d', {willReadFrequently: true}); tiny.canvas.width = 16; tiny.canvas.height = 8; tiny.imageSmoothingQuality = 'high';
  function whiteness(c){
    tiny.clearRect(0, 0, 16, 8); tiny.drawImage(c, 0, 0, 16, 8);
    const d = tiny.getImageData(0, 0, 16, 8).data; let s = 0;
    for(let i = 0; i < d.length; i += 4) s += (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) * d[i + 3];
    return s / (255 * 255 * 128);
  }
  function label(w, h, pw, ph, draw){
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({map: tex, transparent: true, toneMapped: false}));
    W3.labelMats.push(mesh.material);
    const api = {mesh, key: null, set(key, fn){ if(key === api.key) return; api.key = key; x.clearRect(0, 0, w, h); (fn || draw)(x, w, h, key); tex.needsUpdate = true; mesh.material.userData.white = whiteness(c); }};
    if(draw) api.set('init', draw);
    return api;
  }
  const textFill = (x, w, h, text, font, color, bg) => {
    if(bg){ x.fillStyle = bg; x.fillRect(0, 0, w, h); }
    x.fillStyle = color; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 2);
  };
  const repeatTex = (base, rx, ry) => { const t = base.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.needsUpdate = true; return t; };
  // Surface relief: draw a height picture (white = high) and get a matching normal map and roughness map.
  function relief(w, h, strength, rough, draw){
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', {willReadFrequently: true}); draw(x, w, h);
    const src = x.getImageData(0, 0, w, h).data, H = (i, j) => src[(((j + h) % h) * w + (i + w) % w) * 4] / 255;
    const plain = (fill) => {
      const k = document.createElement('canvas'); k.width = w; k.height = h; const kx = k.getContext('2d'), im = kx.createImageData(w, h);
      for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const o = (j * w + i) * 4; fill(im.data, o, i, j); im.data[o + 3] = 255; }
      kx.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(k); t.anisotropy = 4; return t;
    };
    return {
      normal: plain((d, o, i, j) => {
        const nx = (H(i - 1, j) - H(i + 1, j)) * strength, ny = (H(i, j + 1) - H(i, j - 1)) * strength, l = Math.hypot(nx, ny, 1);
        d[o] = (nx / l * .5 + .5) * 255; d[o + 1] = (ny / l * .5 + .5) * 255; d[o + 2] = (1 / l * .5 + .5) * 255;
      }),
      rough: plain((d, o, i, j) => { d[o] = 0; d[o + 1] = 255 * (rough[0] + (rough[1] - rough[0]) * H(i, j)); d[o + 2] = 0; }),
    };
  }
  const surface = (base, rel, rx, ry, o = {}) => new THREE.MeshStandardMaterial({
    ...(base ? {map: repeatTex(base, rx, ry)} : {}), normalMap: repeatTex(rel.normal, rx, ry), roughnessMap: repeatTex(rel.rough, rx, ry), roughness: 1, ...o});
  const grain = (x, w, h, n, a) => { for(let i = 0; i < n; i++){ x.fillStyle = Math.random() < .5 ? `rgba(0,0,0,${Math.random() * a})` : `rgba(255,255,255,${Math.random() * a})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } };
  const REL = {
    brick: relief(128, 128, 1.6, [1, .78], (x, w, h) => {
      x.fillStyle = '#555'; x.fillRect(0, 0, w, h);
      for(let r = 0; r < 8; r++) for(let c = 0; c < 6; c++){ const g = 185 + Math.random() * 40 | 0; x.fillStyle = `rgb(${g},${g},${g})`; x.fillRect(c * 26 - (r % 2 ? 13 : 0) + 1, r * 16 + 1, 24, 14); }
      grain(x, w, h, 900, .18);
    }),
    panel: relief(128, 128, 2, [.7, .42], (x, w, h) => { x.fillStyle = '#ddd'; x.fillRect(0, 0, w, h); for(let i = 0; i < w; i += 32){ x.fillStyle = '#666'; x.fillRect(i, 0, 3, h); x.fillStyle = '#fff'; x.fillRect(i + 5, 0, 5, h); } }),
    tile: relief(128, 128, 1.4, [.8, .16], (x, w, h) => { x.fillStyle = '#eee'; x.fillRect(0, 0, w, h); x.fillStyle = '#777'; for(const k of [0, 64]){ x.fillRect(k, 0, 2, h); x.fillRect(0, k, w, 2); } }),
    pave: relief(128, 128, 1.5, [1, .8], (x, w, h) => { x.fillStyle = '#ccc'; x.fillRect(0, 0, w, h); grain(x, w, h, 1600, .22); x.fillStyle = '#444'; x.fillRect(0, 0, 3, h); x.fillRect(0, 0, w, 3); }),
    asphalt: relief(128, 128, .8, [.95, .75], (x, w, h) => { x.fillStyle = '#888'; x.fillRect(0, 0, w, h); grain(x, w, h, 6000, .5); }),
    weave: relief(64, 64, 1.5, [1, .92], (x, w, h) => { for(let j = 0; j < h; j += 4) for(let i = 0; i < w; i += 4){ x.fillStyle = (i + j) % 8 ? '#999' : '#ddd'; x.fillRect(i, j, 4, 4); } }),
  };
  const brickBase = canvasTex(128, 128, (x) => {
    x.fillStyle = '#9c4a35'; x.fillRect(0, 0, 128, 128);
    for(let r = 0; r < 8; r++) for(let c = 0; c < 6; c++){
      const off = r % 2 ? 13 : 0;
      x.fillStyle = `hsl(${10 + Math.random() * 8},${45 + Math.random() * 10}%,${36 + Math.random() * 10}%)`;
      x.fillRect(c * 26 - off + 1, r * 16 + 1, 24, 14);
    }
  });
  const panelBase = canvasTex(128, 128, (x) => {
    x.fillStyle = '#5f7486'; x.fillRect(0, 0, 128, 128);
    x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 2; for(let i = 0; i < 128; i += 32){ x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 128); x.stroke(); }
    x.fillStyle = 'rgba(255,255,255,.06)'; for(let i = 0; i < 128; i += 32) x.fillRect(i + 2, 0, 6, 128);
  });
  const tileBase = canvasTex(128, 128, (x) => {
    x.fillStyle = '#eadfca'; x.fillRect(0, 0, 128, 128);
    x.fillStyle = '#d9cbb0'; x.fillRect(0, 0, 64, 64); x.fillRect(64, 64, 64, 64);
    x.strokeStyle = 'rgba(0,0,0,.12)'; x.strokeRect(0, 0, 128, 128); x.strokeRect(0, 0, 64, 64); x.strokeRect(64, 64, 64, 64);
  });
  const paveBase = canvasTex(128, 128, (x) => {
    x.fillStyle = '#c9c7c0'; x.fillRect(0, 0, 128, 128);
    x.strokeStyle = 'rgba(0,0,0,.15)'; x.lineWidth = 2; x.strokeRect(0, 0, 128, 128);
    for(let i = 0; i < 400; i++){ x.fillStyle = `rgba(0,0,0,${Math.random() * .05})`; x.fillRect(Math.random() * 128, Math.random() * 128, 2, 2); }
  });
  const beltBase = canvasTex(64, 64, (x) => { x.fillStyle = '#263238'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#37474f'; for(let i = 0; i < 64; i += 16) x.fillRect(i, 0, 6, 64); });
  const carpetTex = canvasTex(128, 192, (x) => {
    x.fillStyle = '#8e1b1b'; x.fillRect(0, 0, 128, 192);
    x.strokeStyle = '#e0a526'; x.lineWidth = 6; x.strokeRect(8, 8, 112, 176);
    x.fillStyle = '#1f3a6b'; x.beginPath(); x.moveTo(64, 30); x.lineTo(104, 96); x.lineTo(64, 162); x.lineTo(24, 96); x.fill();
    x.fillStyle = '#e0a526'; x.beginPath(); x.arc(64, 96, 14, 0, Math.PI * 2); x.fill();
  });

  // ---------- shataf models ----------
  const SH = {
    handle: Rig.block(THREE, .14, .38, .14, {ys: [-1, -.9, .2, 1], shape: p => { const k = p[1] < 0 ? 1 : .82; p[0] *= k; p[2] *= k; p[0] -= p[1] > .5 ? .25 : 0; }}),
    head: Rig.block(THREE, .44, .14, .16, {xs: [-1, -.88, .6, 1], shape: p => { if(p[0] > .5){ p[1] *= .8; p[2] *= .8; } }}),
    nozzle: new THREE.BoxGeometry(.04, .1, .12), hose: new THREE.TorusGeometry(.13, .025, 6, 14, Math.PI), screen: new THREE.BoxGeometry(.12, .06, .02)};
  const SHM = {
    basic: new THREE.MeshStandardMaterial({color: 0xf6f7f9, roughness: .22}),
    chrome: new THREE.MeshStandardMaterial({color: 0xe3e9ef, roughness: .1, metalness: 1}),
    gold: new THREE.MeshStandardMaterial({color: 0xf2bf3a, roughness: .16, metalness: 1}),
    smart: new THREE.MeshStandardMaterial({color: 0x2b2f36, roughness: .18, metalness: .6}),
    hose: new THREE.MeshStandardMaterial({color: 0xb8c3ce, roughness: .28, metalness: .85}),
    nozzle: new THREE.MeshStandardMaterial({color: 0x2f7fd8, roughness: .5}),
    led: new THREE.MeshStandardMaterial({color: 0x00e5ff, emissive: 0x00e5ff, emissiveIntensity: 1.5}),
  };
  function makeShataf(kind, s = 1){
    const g = new THREE.Group(), m = SHM[kind];
    const h = new THREE.Mesh(SH.handle, m); h.position.y = .18; g.add(h);
    const hd = new THREE.Mesh(SH.head, m); hd.position.set(-.12, .4, 0); g.add(hd);
    const nz = new THREE.Mesh(SH.nozzle, SHM.nozzle); nz.position.set(-.33, .4, 0); g.add(nz);
    const hs = new THREE.Mesh(SH.hose, SHM.hose); hs.position.set(.13, .02, 0); hs.rotation.z = Math.PI; g.add(hs);
    if(kind === 'smart'){ const sc = new THREE.Mesh(SH.screen, SHM.led); sc.position.set(-.05, .4, .08); g.add(sc); }
    g.scale.setScalar(s);
    g.traverse(o => { if(o.isMesh) o.castShadow = true; });
    return g;
  }

  // ---------- people ----------
  const PG = {
    thigh: Rig.block(THREE, .22, .48, .25, {ys: [-1, -.7, .8, 1], levels: 1, shape: p => { if(p[1] < 0){ p[0] *= .84; p[2] *= .84; } }}),
    shin: Rig.block(THREE, .185, .46, .21, {ys: [-1, -.8, .7, 1], levels: 1, shape: p => { if(p[1] < 0){ p[0] *= .82; p[2] *= .82; } }}),
    shoe: Rig.block(THREE, .2, .12, .34, {ys: [-1, -.7, 1], zs: [-1, -.2, 1], levels: 1, shape: p => { if(p[2] > 0 && p[1] > 0) p[1] = .2; }}),
    torso: Rig.block(THREE, .58, .82, .34, {xs: [-1, 0, 1], ys: [-1, -.85, -.1, .8, 1], levels: 1, shape: p => { const k = p[1] > .9 ? .62 : p[1] > .5 ? 1 : p[1] > -.5 ? .84 : .86; p[0] *= k; p[2] *= p[1] > .9 ? .7 : 1; }}),
    upperArm: Rig.block(THREE, .17, .4, .18, {ys: [-1, -.7, .7, 1], levels: 1}), foreArm: Rig.block(THREE, .14, .38, .145, {ys: [-1, -.7, .7, 1], levels: 1}), hand: new THREE.SphereGeometry(.08, 8, 6),
    head: new THREE.SphereGeometry(.22, 16, 12), hair: new THREE.SphereGeometry(.235, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    scarf: new THREE.SphereGeometry(.27, 16, 12, Math.PI / 2 + 0.8, Math.PI * 2 - 1.6), drape: new THREE.CylinderGeometry(.22, .36, .38, 16),
    hat: new THREE.SphereGeometry(.26, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), brim: new THREE.CylinderGeometry(.34, .34, .03, 16),
    eye: new THREE.SphereGeometry(.03, 6, 6), vest: Rig.block(THREE, .62, .54, .385, {xs: [-1, 0, 1], ys: [-1, -.8, .7, 1], levels: 1, shape: p => { p[0] *= p[1] > .9 ? .8 : p[1] > 0 ? 1 : .86; }}), bib: Rig.block(THREE, .42, .44, .385, {xs: [-1, -.7, .7, 1], ys: [-1, -.8, .8, 1], levels: 1}),
    plane: new THREE.PlaneGeometry(1, 1), canopy: new THREE.ConeGeometry(.75, .35, 10, 1, true), stick: new THREE.CylinderGeometry(.02, .02, .9, 6),
    sign: new THREE.BoxGeometry(.6, .4, .03),
  };
  Wear.setup(THREE, mat, PG);
  function makePersonMesh(p, o = {}){
    const g = new THREE.Group(), parts = {torso: [], upper: [], fore: [], thigh: [], shin: [], hand: [], shoe: [], hair: [], bib: []};
    const pants = p.plumber ? '#1f4f9a' : o.worker ? '#37474f' : p.pants;
    const shirt = p.plumber ? '#2a62b8' : o.worker ? '#546e7a' : p.shirt;
    const legs = [], arms = [], limbs = {legs: [], arms: []};
    const body = new THREE.Group(); g.add(body);     // bobs with each step while g stays where the game put it
    for(const sx of [-.13, .13]){
      const hip = new THREE.Group(), knee = new THREE.Group(), ankle = new THREE.Group(); hip.position.set(sx, .87, 0); knee.position.y = -.4; ankle.position.y = -.4;
      const th = new THREE.Mesh(PG.thigh, mat(pants, CLOTH)); th.position.y = -.2; hip.add(th, knee); parts.thigh.push(th);
      const sh = new THREE.Mesh(PG.shin, mat(pants, CLOTH)); sh.position.y = -.2; knee.add(sh, ankle); parts.shin.push(sh);
      const s = new THREE.Mesh(PG.shoe, mat('#222222')); s.position.set(0, -.01, .05); ankle.add(s); parts.shoe.push(s);
      body.add(hip); legs.push(hip); limbs.legs.push({root: hip, joint: knee, end: ankle, l1: .4, l2: .4, pole: new THREE.Vector3(0, 0, 1)});
    }
    const tor = new THREE.Mesh(PG.torso, mat(shirt, CLOTH)); tor.position.y = 1.24; body.add(tor); parts.torso.push(tor);
    if(o.worker){ const v = new THREE.Mesh(PG.vest, mat('#ff8f00')); v.position.y = 1.32; body.add(v); }
    if(p.plumber){ const b = new THREE.Mesh(PG.bib, mat('#163f7a')); b.position.set(0, 1.1, .01); body.add(b); parts.bib.push(b); }
    if(o.apron){ const b = new THREE.Mesh(PG.bib, mat(o.apronColor || '#e74c3c')); b.position.set(0, 1.1, .01); body.add(b); }
    for(const sx of [-.34, .34]){
      const shoulder = new THREE.Group(), elbow = new THREE.Group(); shoulder.position.set(sx, 1.55, 0); elbow.position.y = -.34;
      const a = new THREE.Mesh(PG.upperArm, mat(shirt, CLOTH)); a.position.y = -.16; shoulder.add(a, elbow); parts.upper.push(a);
      const f = new THREE.Mesh(PG.foreArm, mat(shirt, CLOTH)); f.position.y = -.16; elbow.add(f); parts.fore.push(f);
      const hd = new THREE.Mesh(PG.hand, mat(p.skin, SKIN)); hd.position.y = -.36; elbow.add(hd); parts.hand.push(hd);
      body.add(shoulder); arms.push(shoulder); limbs.arms.push({root: shoulder, joint: elbow, l1: .34, l2: .36, pole: new THREE.Vector3(Math.sign(sx) * .35, -.25, -1).normalize()});
    }
    const head = new THREE.Mesh(PG.head, mat(p.skin, SKIN)); head.position.y = 1.88; body.add(head);
    for(const ex of [-.08, .08]){ const e = new THREE.Mesh(PG.eye, mat('#111111')); e.position.set(ex, 1.91, .2); body.add(e); }
    if(o.worker){
      const h = new THREE.Mesh(PG.hat, mat('#fdd835', enamel)); h.position.y = 1.93; body.add(h);
      const b = new THREE.Mesh(PG.brim, mat('#fdd835', enamel)); b.position.y = 1.94; body.add(b);
    } else if(p.plumber){
      const h = new THREE.Mesh(PG.hat, mat('#1f4f9a')); h.position.y = 1.93; body.add(h);
      const b = new THREE.Mesh(new THREE.BoxGeometry(.3, .03, .22), mat('#1f4f9a')); b.position.set(0, 1.95, .26); body.add(b);
    } else if(p.scarf){
      const sc = new THREE.Mesh(PG.scarf, mat(p.scarf, {...CLOTH, side: THREE.DoubleSide})); sc.position.y = 1.9; body.add(sc);
      const dr = new THREE.Mesh(PG.drape, mat(p.scarf, CLOTH)); dr.position.y = 1.62; body.add(dr);
    } else {
      const h = new THREE.Mesh(PG.hair, mat(p.hair || '#222222')); h.position.y = 1.9; h.rotation.x = -0.25; body.add(h); parts.hair.push(h);
    }
    const carry = new THREE.Group(); carry.position.set(.3, 1.0, .25); body.add(carry);
    const bar = new THREE.Group(); bar.position.y = 2.45; bar.visible = false;
    const bg = new THREE.Mesh(PG.plane, new THREE.MeshBasicMaterial({color: 0x222222, transparent: true, opacity: .5})); bg.scale.set(.8, .1, 1); bar.add(bg);
    const fill = new THREE.Mesh(PG.plane, new THREE.MeshBasicMaterial({color: 0x43a047})); fill.scale.set(.8, .1, 1); fill.position.z = .01; bar.add(fill);
    g.add(bar);
    const umb = new THREE.Group(); umb.position.set(.25, 0, 0); umb.visible = false;
    const can = new THREE.Mesh(PG.canopy, mat(p.shirt || '#333333', {side: THREE.DoubleSide})); can.position.y = 2.5; umb.add(can);
    const st = new THREE.Mesh(PG.stick, mat('#333333')); st.position.y = 2.0; umb.add(st);
    g.add(umb);
    const sign = new THREE.Mesh(PG.sign, mat('#fff8e1')); sign.position.set(0, 2.6, .1); sign.visible = false; g.add(sign);
    g.traverse(m => { if(m.isMesh) m.castShadow = true; });
    g.userData = {legs, arms, limbs, body, carry, carryKind: null, bar, fill, umb, sign};
    Wear.register(g, p, o, Object.assign(parts, {shirt, pants}));
    return g;
  }
  function poseFace(p){
    if(p.look === 'in') return Math.PI;
    if(p.look === 'out') return 0;
    return (p.face || 1) > 0 ? Math.PI / 2 : -Math.PI / 2;
  }
  function animatePerson(p, mesh, o = {}){
    const u = mesh.userData;
    const {legs, arms} = u.limbs, ph = p.phase || 0;
    // customers ease between standing and walking; everyone else switches at once
    const w = u.walk = p.state ? (u.walk || 0) + ((p.walking ? 1 : 0) - (u.walk || 0)) * .2 : p.walking ? 1 : 0;
    // step length matched to walking speed, so planted feet stay put on the ground
    const stride = w * (p.speed ? Math.min(.46, p.speed / 20 * Math.PI / 18) : .36), drop = stride * .2;
    u.body.position.y = w > .01 ? -drop + Math.abs(Math.cos(ph)) * stride * .1 : Math.sin(ph * .25) * .006;
    for(let i = 0; i < 2; i++){
      const a = (((ph / (Math.PI * 2) + i * .5) % 1) + 1) % 1;
      let z, y = 0;
      if(a < .5) z = stride * (1 - a * 4);                                         // on the ground, sliding back under the body
      else { const k = (a - .5) * 2; z = stride * (2 * k * k * (3 - 2 * k) - 1); y = Math.sin(k * Math.PI) * .17 * w; }   // swinging forward
      Rig.reach(legs[i], 0, -.8 + y - u.body.position.y, z);
      const s = i ? 1 : -1, swing = -z / .36;
      if(o.protest) Rig.reach(arms[i], -s * .2, .66 + Math.sin(ph) * .05, .14);      // both hands hold the sign up
      else if(o.working){ const r = ph + i * Math.PI; Rig.reach(arms[i], -s * (.1 + .08 * Math.cos(r)), -.32 + Math.max(0, Math.sin(r)) * .14, .5 + .08 * Math.cos(r)); }
      else if(i && p.carry) Rig.reach(arms[i], -.04, -.47, .3);                      // right hand under the box it carries
      else Rig.reach(arms[i], s * .05, -.67 + Math.abs(swing) * .07 * w, swing * .3 * w + .04);
    }
    u.sign.visible = !!o.protest;
    if(u.carryKind !== (p.carry || null)){
      u.carry.clear(); u.carryKind = p.carry || null;
      if(p.carry) u.carry.add(makeShataf(p.carry, 0.9));
    }
  }

  // ---------- ground & street ----------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), mat('#8fa06a'));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const sidewalkMat = surface(paveBase, REL.pave, 60, 3);
  const roadMat = surface(null, REL.asphalt, 62, 3.3, {color: '#3f444a'});
  W3.streetMats = [roadMat, sidewalkMat];
  const STREET_C = -6, STREET_L = 124;
  box(STREET_L, .2, 6, sidewalkMat, STREET_C, .1, 2.5);
  box(STREET_L, .3, .3, '#8e8c86', STREET_C, .15, 5.6);
  box(STREET_L, .04, 6.6, roadMat, STREET_C, .02, 9.05);
  for(let x = STREET_C - STREET_L / 2 + 1; x < STREET_C + STREET_L / 2; x += 3.2) box(1.6, .02, .14, '#e8d36a', x, .05, 9.05);
  box(STREET_L, .2, 3, sidewalkMat, STREET_C, .1, 13.85);
  box(STREET_L, .3, .3, '#8e8c86', STREET_C, .15, 12.35);

  const cityWins = [], winPos = [], winUv = [], winIdx = [];
  for(let i = 0; i < 34; i++){
    const w = 4 + Math.random() * 6, h = 6 + Math.random() * 24, x = -80 + i * 5.2 + Math.random() * 2;
    const b = box(w, h, 6, ['#9fb3c4', '#aebfcd', '#8fa5b8', '#b8c4ce'][i % 4], x, h / 2, -34 - Math.random() * 16);
    b.castShadow = false;
    // window panes of every tower go into one mesh
    const n = winPos.length / 3, hw = w * .4, hh = h * .425, z = b.position.z + 3.01, rx = Math.round(w), ry = Math.round(h / 1.5);
    winPos.push(x - hw, h / 2 - hh, z, x + hw, h / 2 - hh, z, x + hw, h / 2 + hh, z, x - hw, h / 2 + hh, z);
    const u0 = i * 11;     // whole tiles, so every tower lights different windows
    winUv.push(u0, 0, u0 + rx, 0, u0 + rx, ry, u0, ry); winIdx.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(winPos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(winUv, 2));
    g.setIndex(winIdx); g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({
      map: repeatTex(canvasTex(32, 32, (c) => { c.clearRect(0, 0, 32, 32); c.fillStyle = '#d6e6f2'; c.fillRect(6, 6, 20, 20); }), 1, 1),
      transparent: true, emissive: 0xffe8a0, emissiveIntensity: 0, roughness: .15, metalness: .3});
    // emission: each window glows on its own, some warm, some cool, and people switch lights on and off
    m.onBeforeCompile = sh => {
      sh.uniforms.winT = W3.winT = {value: 0};
      sh.fragmentShader = 'uniform float winT;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `
        vec2 cell = floor(vMapUv); float hs = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453), on = step(.38, fract(hs * 7.3 + floor(winT + hs) * .37));
        totalEmissiveRadiance *= on * mix(.5, 1.45, fract(hs * 31.7)) * mix(vec3(1., .82, .55), vec3(.75, .9, 1.15), step(.8, fract(hs * 13.1)));`);
    };
    scene.add(new THREE.Mesh(g, m)); cityWins.push(m);
  }
  function tree(x, z, s = 1){
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, 3, 8), mat('#6d4c41')); trunk.position.y = 1.5; g.add(trunk);
    for(const [dx, dy, dz, r] of [[0, 3.8, 0, 1.6], [.9, 3.2, .3, 1.1], [-.8, 3.3, -.2, 1.2], [0, 4.6, 0, 1.1]]){
      const l = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat('#3f8f3f', {flatShading: true})); l.position.set(dx, dy, dz); g.add(l);
    }
    g.traverse(m => { if(m.isMesh){ m.castShadow = true; m.receiveShadow = true; } });
    scene.add(g);
  }
  function palm(x, z){
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.18, .28, 6, 8), mat('#8d6e4a')); trunk.position.y = 3; g.add(trunk);
    for(let i = 0; i < 7; i++){
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(2.6, .05, .5), mat('#3a7d3a')); leaf.position.set(Math.cos(i) * 1.1, 6, Math.sin(i) * 1.1);
      leaf.rotation.y = -i; leaf.rotation.z = -.35; g.add(leaf);
    }
    g.traverse(m => { if(m.isMesh) m.castShadow = true; });
    scene.add(g);
  }
  tree(X(511), -1.5); tree(-39.5, -2, 1.1); palm(X(1180), -1.5); palm(46, -2);
  for(let x = -60; x <= 48; x += 12) (x % 24 === 0 ? palm : (a, b) => tree(a, b, .7))(x + 3, 15.4);

  const lampLights = [];
  function lamp(x, z){
    box(.18, 5.4, .18, '#37474f', x, 2.7, z);
    box(1.2, .12, .12, '#37474f', x - .5, 5.4, z);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(.5, .15, .3), new THREE.MeshStandardMaterial({color: 0xfff59d, emissive: 0xffe082, emissiveIntensity: 0}));
    bulb.position.set(x - 1, 5.3, z); scene.add(bulb);
    const l = new THREE.PointLight(0xffe0a0, 0, 14, 1.2); l.position.set(x - 1, 5, z); scene.add(l);
    lampLights.push({l, bulb});
  }
  for(const x of [X(470), X(595), 29.5, -31, -41.5]) lamp(x, 1.0);

  // sky bits
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({length: 900}, (_, i) => i % 3 === 1 ? 40 + Math.random() * 80 : (i % 3 === 0 ? (Math.random() - .5) * 360 : -70 - Math.random() * 60)), 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({color: 0xffffff, size: .6, transparent: true, opacity: 0, fog: false}));
  scene.add(stars);
  const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(4, 16, 12), new THREE.MeshBasicMaterial({color: 0xffe082, fog: false}));
  const moonDisc = new THREE.Mesh(new THREE.SphereGeometry(2.5, 16, 12), new THREE.MeshBasicMaterial({color: 0xeceff1, fog: false}));
  scene.add(sunDisc, moonDisc);

  // weather particles
  const RAIN_N = 2200;
  const rainPos = new Float32Array(RAIN_N * 6);
  for(let i = 0; i < RAIN_N; i++){ const x = rnd(-70, 55), y = rnd(0, 30), z = rnd(-16, 24); rainPos.set([x, y, z, x + .05, y - .7, z], i * 6); }
  const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({color: 0xaec6dc, transparent: true, opacity: .55}));
  rain.visible = false; scene.add(rain);
  const SAND_N = 2500;
  const sandPos = new Float32Array(SAND_N * 3);
  for(let i = 0; i < SAND_N; i++) sandPos.set([rnd(-70, 55), rnd(0, 18), rnd(-16, 24)], i * 3);
  const sandY = Float32Array.from({length: SAND_N}, (_, i) => sandPos[i * 3 + 1]), rainFloor = new Float32Array(RAIN_N); let rainRoofs = -1;
  const sandGeo = new THREE.BufferGeometry(); sandGeo.setAttribute('position', new THREE.BufferAttribute(sandPos, 3));
  const sand = new THREE.Points(sandGeo, new THREE.PointsMaterial({color: 0xd9a35b, size: .18, transparent: true, opacity: .8}));
  sand.visible = false; scene.add(sand);

  // ---------- STORE ----------
  const SX0 = X(18), SX1 = X(442), SW = SX1 - SX0, SC = (SX0 + SX1) / 2;
  const store = new THREE.Group(); scene.add(store);
  const storeFloor = box(SW, .06, 12, surface(tileBase, REL.tile, SW / 2, 6), SC, .2, -6, store);
  box(SW, 6.6, .3, '#f3e6cf', SC, 3.3, -12, store);
  box(.3, 6.6, 12, '#e8d6b6', SX0, 3.3, -6, store);
  box(.3, 6.6, 12, '#e8d6b6', SX1, 3.3, -6, store);
  box(SW + .4, .4, .5, '#14324f', SC, 6.8, -12, store);
  box(.5, .4, 12, '#14324f', SX0, 6.8, -6, store);
  box(.5, .4, 12, '#14324f', SX1, 6.8, -6, store);
  const glass = new THREE.MeshStandardMaterial({color: 0xbfe3ff, transparent: true, opacity: .18, roughness: .03, metalness: 0, depthWrite: false});
  const doorL = X(DOOR_X) - .85;
  box(doorL - SX0, 5, .06, glass, (SX0 + doorL) / 2, 2.7, 0, store).castShadow = false;
  for(let x = SX0; x <= doorL + .01; x += (doorL - SX0) / 5) box(.15, 5, .15, '#14324f', x, 2.7, 0, store);
  box(doorL - SX0, .15, .15, '#14324f', (SX0 + doorL) / 2, .28, 0, store);
  box(.15, 5, .15, '#14324f', SX1, 2.7, 0, store);
  box(SW + .4, 1.6, .4, '#14324f', SC, 6, 0, store);
  const storeSign = label(1024, 96, SW - .6, 1.3, (x, w, h) => textFill(x, w, h, 'SHATAF STORE  ·  شطافة', 'bold 62px system-ui', '#fff', '#14324f'));
  storeSign.mesh.position.set(SC, 6, .21); store.add(storeSign.mesh);
  const openSign = label(160, 48, 1.4, .45);
  openSign.mesh.position.set(X(DOOR_X), 4.6, .1); store.add(openSign.mesh);
  for(let i = 0; i < 10; i++) box(SW / 10, .08, 1.4, i % 2 ? '#ffffff' : '#2f7fd8', SX0 + SW / 20 + i * SW / 10, 5.05, .75, store).rotation.x = .25;
  // Eid lanterns
  const lanterns = new THREE.Group(); store.add(lanterns);
  for(let i = 0; i < 14; i++){
    const lx = SX0 + .7 + i * (SW - 1.4) / 13;
    const ln = new THREE.Mesh(new THREE.CylinderGeometry(.12, .16, .35, 6), new THREE.MeshStandardMaterial({color: [0xffc107, 0xe53935, 0x43a047][i % 3], emissive: [0xffc107, 0xe53935, 0x43a047][i % 3], emissiveIntensity: 1}));
    ln.position.set(lx, 4.55 - Math.sin(i / 13 * Math.PI) * .4, 1.5); lanterns.add(ln);
  }
  const cres = new THREE.Mesh(new THREE.TorusGeometry(.6, .12, 8, 20, Math.PI * 1.4), new THREE.MeshStandardMaterial({color: 0xffd54f, emissive: 0xffd54f, emissiveIntensity: 1}));
  cres.position.set(SC, 8.1, .2); cres.rotation.z = .6; lanterns.add(cres);

  // shelves (one per product)
  const shelfItems = {}, priceTags = {}, soldOut = {};
  function shelf(cx, kind){
    box(3, 4.2, .15, '#7a5232', cx, 2.3, -7.7, store);
    box(.12, 4.2, 1.1, '#7a5232', cx - 1.5, 2.3, -7.2, store);
    box(.12, 4.2, 1.1, '#7a5232', cx + 1.5, 2.3, -7.2, store);
    const boards = [.55, 1.65, 2.75, 3.85];
    for(const y of boards) box(3, .1, 1.1, '#a5754f', cx, y + .2, -7.2, store);
    shelfItems[kind] = [];
    for(let b = 0; b < 3; b++) for(let c = 0; c < 5; c++){
      const s = makeShataf(kind, .85); s.position.set(cx - 1.15 + c * .58, boards[b] + .27, -7.1); s.rotation.y = -0.4;
      s.visible = false; store.add(s); shelfItems[kind].push(s);
    }
    const tag = label(256, 64, 2.7, .65); tag.mesh.position.set(cx, 4.75, -7.1); store.add(tag.mesh); priceTags[kind] = tag;
    const so = label(256, 64, 2.6, .65); so.mesh.position.set(cx, 1.7, -6.6); store.add(so.mesh); soldOut[kind] = so;
  }
  for(const k of KINDS) shelf(X(SHELF_X[k]), k);
  // hose rack on back wall
  box(3, 2.2, .1, '#c7b299', X(380), 3.4, -11.8, store);
  const hoseCoils = [];
  for(let i = 0; i < 10; i++){
    const c = new THREE.Mesh(new THREE.TorusGeometry(.22, .05, 6, 16), SHM.hose);
    c.position.set(X(380) - 1.1 + (i % 5) * .55, 4.0 - Math.floor(i / 5) * .8, -11.65); c.visible = false; store.add(c); hoseCoils.push(c);
  }
  const hoseTag = label(256, 48, 2.2, .4); hoseTag.mesh.position.set(X(380), 4.7, -11.7); store.add(hoseTag.mesh);
  // counter
  const counter = box(4.2, 1.2, 1.2, '#6b4a2e', X(342), .8, -6.4, store);
  box(4.4, .1, 1.4, '#8a6a4a', X(342), 1.45, -6.4, store);
  box(.8, .5, .6, '#37474f', X(342) + 1.1, 1.75, -6.5, store);
  box(.6, .3, .05, new THREE.MeshStandardMaterial({color: 0x80cbc4, emissive: 0x2a6f68}), X(342) + 1.1, 1.85, -6.18, store);
  const staffP = {skin: '#e0ac83', shirt: '#14324f', pants: '#2c3e50', hair: '#1b1b1b', phase: 0};
  let staffMesh = null, staffKey = null;
  function refreshStaff(){
    const key = S.cashier ? 'cashier' : 'owner';
    if(key === staffKey) return; staffKey = key;
    if(staffMesh) store.remove(staffMesh);
    staffMesh = makePersonMesh({...staffP, shirt: S.cashier ? '#c0392b' : '#14324f'}, {apron: !!S.cashier});
    staffMesh.position.set(X(342) - .4, .22, -7.8); store.add(staffMesh);
  }
  const serveSign = label(256, 48, 2.4, .45); serveSign.mesh.position.set(X(342), 1.0, -5.78); store.add(serveSign.mesh);
  for(const x of [SC - 6, SC, SC + 6]) box(2, .1, .5, new THREE.MeshStandardMaterial({color: 0xfff8e1, emissive: 0xfff3c4, emissiveIntensity: 1.6}), x, 6.3, -6, store);
  const storeLight = new THREE.PointLight(0xfff1d0, 1, 26, 1); storeLight.position.set(SC, 5.8, -5); store.add(storeLight);
  const billboard = new THREE.Group(); store.add(billboard);
  box(.25, 3, .25, '#5d4037', SC - 5, 8.3, -9, billboard);
  box(.25, 3, .25, '#5d4037', SC + 5, 8.3, -9, billboard);
  const bbLabel = label(1024, 200, 13, 2.5); bbLabel.mesh.position.set(SC, 10.5, -8.85); billboard.add(bbLabel.mesh);
  box(13.3, 2.8, .2, '#e0a526', SC, 10.5, -9.0, billboard);

  // ---------- decorations ----------
  function makeDecor(type){
    const g = new THREE.Group();
    if(type === 'plant'){
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(.35, .25, .6, 12), mat('#a1572e')); pot.position.y = .3; g.add(pot);
      for(const [x, y, z, r] of [[0, 1.1, 0, .5], [.25, .8, .1, .35], [-.2, .9, -.1, .35]]){ const l = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat('#2e7d32', {flatShading: true})); l.position.set(x, y, z); g.add(l); }
    } else if(type === 'poster'){
      box(.08, 1.6, .08, '#37474f', 0, .8, 0, g);
      const pl = label(256, 320, 1.2, 1.5, (x, w, h) => { x.fillStyle = '#2f7fd8'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 54px system-ui'; x.textAlign = 'center'; x.fillText('شطافة', w / 2, 110); x.font = 'bold 34px system-ui'; x.fillText('SALE!', w / 2, 180); x.fillText('⭐⭐⭐', w / 2, 250); });
      pl.mesh.position.set(0, 2.2, .05); g.add(pl.mesh);
    } else if(type === 'bench'){
      box(2, .12, .6, '#8d6e63', 0, .55, 0, g); box(2, .6, .1, '#8d6e63', 0, .9, -.28, g);
      for(const x of [-.85, .85]) box(.1, .5, .5, '#37474f', x, .27, 0, g);
    } else if(type === 'lamp'){
      box(.1, 2.6, .1, '#37474f', 0, 1.3, 0, g); box(.5, .05, .5, '#37474f', 0, .03, 0, g);
      const sh = new THREE.Mesh(new THREE.ConeGeometry(.4, .5, 12, 1, true), new THREE.MeshStandardMaterial({color: 0xfff3c4, emissive: 0xffe0a0, emissiveIntensity: .9, side: THREE.DoubleSide}));
      sh.position.y = 2.7; g.add(sh);
    } else if(type === 'carpet'){
      const c = new THREE.Mesh(new THREE.BoxGeometry(2.4, .03, 3.4), surface(carpetTex, REL.weave, 1, 1)); c.position.y = .02; c.receiveShadow = true; g.add(c);
    } else if(type === 'ac'){
      box(.8, 2, .5, '#f5f5f5', 0, 1, 0, g);
      for(let i = 0; i < 5; i++) box(.6, .04, .02, '#90a4ae', 0, 1.5 - i * .12, .26, g);
      box(.15, .08, .02, new THREE.MeshStandardMaterial({color: 0x00e676, emissive: 0x00e676}), .2, 1.85, .26, g);
    } else if(type === 'fountain'){
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.1, .5, 20), mat('#cfd8dc')); base.position.y = .25; g.add(base);
      const water = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .05, 20), new THREE.MeshStandardMaterial({color: 0x4fc3f7, roughness: .05, metalness: .2, transparent: true, opacity: .85})); water.position.y = .48; g.add(water);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(.12, .15, 1.2, 10), mat('#cfd8dc')); col.position.y = 1; g.add(col);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.45, .2, .2, 16), mat('#cfd8dc')); bowl.position.y = 1.6; g.add(bowl);
      const jet = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), new THREE.MeshStandardMaterial({color: 0x81d4fa, transparent: true, opacity: .7})); jet.position.y = 1.85; g.add(jet);
      g.userData.jet = jet;
    }
    g.traverse(m => { if(m.isMesh){ m.castShadow = true; m.receiveShadow = true; } });
    g.userData.type = type;
    return g;
  }
  let decorMeshes = [];
  function rebuildDecor(){
    for(const m of decorMeshes) store.remove(m);
    decorMeshes = S.decor.map((d, i) => { const m = makeDecor(d.type); m.position.set(d.x, .23, d.z); m.rotation.y = d.r || 0; m.userData.index = i; store.add(m); return m; });
  }
  let placing = null, removing = false;
  W3.startPlace = type => { cancelPlace(); placing = {type, mesh: makeDecor(type)}; placing.mesh.visible = false; store.add(placing.mesh); };
  function cancelPlace(){ if(placing){ store.remove(placing.mesh); placing = null; } }
  W3.cancelPlace = cancelPlace;
  W3.setRemoving = v => { removing = v; cancelPlace(); };
  W3.rebuildDecor = rebuildDecor;
  W3.isPlacing = () => !!placing;

  // ---------- RIVAL STORE ----------
  const RX0 = X(RIVAL_X0), RX1 = X(RIVAL_X1), RW = RX1 - RX0, RC = (RX0 + RX1) / 2;
  const rivalG = new THREE.Group(); scene.add(rivalG);
  const rivalWall = mat('#e8b4a0');
  box(RW, .06, 10, mat('#d7ccc8'), RC, .2, -5, rivalG);
  box(RW, 6, .3, rivalWall, RC, 3, -10, rivalG);
  box(.3, 6, 10, rivalWall, RX0, 3, -5, rivalG);
  box(.3, 6, 10, rivalWall, RX1, 3, -5, rivalG);
  const rDoor = X(RIVAL_DOOR_X);
  box(rDoor - .9 - RX0, 4.6, .06, glass, (RX0 + rDoor - .9) / 2, 2.5, 0, rivalG).castShadow = false;
  box(RX1 - rDoor - .9, 4.6, .06, glass, (RX1 + rDoor + .9) / 2, 2.5, 0, rivalG).castShadow = false;
  const rivalBand = box(RW + .4, 1.4, .4, '#c62828', RC, 5.5, 0, rivalG);
  const rivalSign = label(1024, 96, RW - .4, 1.15);
  rivalSign.mesh.position.set(RC, 5.5, .21); rivalG.add(rivalSign.mesh);
  for(const cx of [RC - 3, RC + 1]){
    box(3, 3.6, .15, '#5d4037', cx, 2, -8.5, rivalG);
    for(const y of [.6, 1.6, 2.6]){ box(3, .1, 1, '#8d6e63', cx, y, -8, rivalG); for(let c = 0; c < 4; c++){ const s = makeShataf(cx < RC ? 'basic' : 'chrome', .8); s.position.set(cx - 1.1 + c * .7, y + .07, -7.9); rivalG.add(s); } }
  }
  const rivalStaff = makePersonMesh({skin: '#c68a5e', shirt: '#c62828', pants: '#333333', hair: '#111111'}, {apron: true, apronColor: '#ffeb3b'});
  rivalStaff.position.set(RC + 3.5, .22, -6); rivalG.add(rivalStaff);
  box(3, 1.1, 1, '#4e342e', RC + 3.5, .75, -4.8, rivalG);
  const rivalPriceTag = label(512, 96, 5, .9); rivalPriceTag.mesh.position.set(RC, 7, .1); rivalG.add(rivalPriceTag.mesh);
  const rivalLight = new THREE.PointLight(0xfff1d0, 1, 20, 1); rivalLight.position.set(RC, 5, -4); rivalG.add(rivalLight);

  // ---------- FACTORIES ----------
  const FW = FACTORY_W / 20;
  const factoryViews = [];
  function sawtoothWall(w){
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, 9.5);
    for(let tt = 5; tt > 0; tt--){ const x0 = (tt - 1) * w / 5; s.lineTo(x0, 7); if(tt > 1) s.lineTo(x0, 9.5); }
    s.lineTo(0, 0);
    return new THREE.ExtrudeGeometry(s, {depth: .4, bevelEnabled: false});
  }
  function buildFactory(i){
    const f = S.factories[i], g = new THREE.Group(); g.position.set(X(FACTORY_X[i]), 0, 0); scene.add(g);
    const base = i === 2 ? panelBase : brickBase, rel = i === 2 ? REL.panel : REL.brick, metal = i === 2 ? {metalness: .45} : {};
    const wallM = surface(base, rel, 3, 2, metal);
    const wallLong = surface(base, rel, .25, .25, metal);
    wallM.userData.avg = wallLong.userData.avg = i === 2 ? [.11, .17, .24] : [.3, .07, .04];   // what a reflection sees
    const grey = mat('#8a8f94');
    const walls = [];
    box(FW, .06, 12, mat('#9e9e9e', {roughness: .9}), FW / 2, .2, -6, g);
    const back = new THREE.Mesh(sawtoothWall(FW), wallLong); back.position.set(0, 0, -12.4); back.castShadow = back.receiveShadow = true; g.add(back); walls.push([back, wallLong]);
    walls.push([box(.4, 7, 12, wallM, 0, 3.5, -6, g), wallM]);
    walls.push([box(.4, 7, 12, wallM, FW, 3.5, -6, g), wallM]);
    walls.push([box(FW, .9, .3, wallM, FW / 2, .45, 0, g), wallM]);
    walls.push([box(FW + .4, 1.5, .4, wallM, FW / 2, 6.3, 0, g), wallM]);
    box(FW, 4.6, .06, glass, FW / 2, 3.2, 0, g).castShadow = false;
    for(let x = 0; x <= FW + .01; x += FW / 4) box(.15, 4.6, .15, '#263238', x, 3.2, 0, g);
    const sign = label(512, 64, 6.5, .8); sign.mesh.position.set(FW / 2, 6.3, .21); g.add(sign.mesh);
    const ch = new THREE.Mesh(new THREE.CylinderGeometry(.45, .6, 12, 12), mat(i === 2 ? '#90a4ae' : '#8d4a3a')); ch.position.set(FW - 1.8, 6, -11); ch.castShadow = true; g.add(ch);
    box(1.3, .3, 1.3, '#5d3a30', FW - 1.8, 12.1, -11, g);

    const inside = new THREE.Group(); g.add(inside);
    box(2.3, 2.6, 1.8, '#455a64', 2.1, 1.5, -5, inside);
    box(1.9, .7, 1.5, '#607d8b', 2.1, 3.1, -5, inside);
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, 1, 10), mat('#b0bec5', {metalness: 1, roughness: .2}));
    piston.position.set(2.1, 2, -4); inside.add(piston);
    const light = new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), new THREE.MeshStandardMaterial({color: 0x76ff03, emissive: 0x76ff03, emissiveIntensity: 1}));
    light.position.set(1.3, 2.4, -4.08); inside.add(light);
    const beltLen = 6.6;
    const beltMat = new THREE.MeshStandardMaterial({map: repeatTex(beltBase, beltLen, 1), roughness: .8});
    box(beltLen, .2, 1, beltMat, 6.6, 1.2, -5, inside);
    box(beltLen, .5, .9, '#37474f', 6.6, .85, -5, inside);
    for(const lx of [3.6, 9.6]) box(.15, .7, .8, '#263238', lx, .5, -5, inside);
    box(2.8, .15, 2, '#8d6e63', 11.6, .3, -5, inside);
    const crates = [];
    for(let n = 0; n < 12; n++){
      const col = n % 3, row = Math.floor(n / 3) % 2, layer = Math.floor(n / 6);
      const c = box(.78, .78, .78, mat('#d7b98e'), 10.8 + col * .8, .78 + layer * .8, -5.42 + row * .84, inside);
      c.visible = false; crates.push(c);
    }
    const stock = label(256, 64, 2, .5); stock.mesh.position.set(11.6, 3.2, -5); inside.add(stock.mesh);
    const lvl = label(128, 48, 1.4, .5); lvl.mesh.position.set(2.1, 2.3, -4.09); inside.add(lvl.mesh);
    const workers = [];
    for(let k = 0; k < MAX_WORKERS; k++){
      const wp = {skin: ['#f1c9a5', '#e0ac83', '#c68a5e', '#a86b43', '#7a4a2c', '#f5d6bb'][(k + i) % 6], hair: '#222', phase: k};
      const m = makePersonMesh(wp, {worker: true});
      m.visible = false; g.add(m); workers.push({p: wp, m});
    }
    const pl = new THREE.PointLight(0xfff1d0, 1, 22, 1); pl.position.set(FW / 2, 6, -5); inside.add(pl);
    const locked = new THREE.Group(); g.add(locked);
    box(FW - .6, 4.4, .1, '#5f6368', FW / 2, 3.2, -.05, locked);
    for(const r of [.35, -.35]) box(FW, .4, .15, '#a1887f', FW / 2, 3.2, .1, locked).rotation.z = r;
    const sale = label(512, 160, 4, 1.25); sale.mesh.position.set(FW / 2, 3.4, .22); locked.add(sale.mesh);
    factoryViews.push({g, inside, locked, walls, grey, piston, light, beltMat, crates, stock, lvl, workers, pl, sign, sale});
  }
  for(let i = 0; i < FACTORY_DEF.length; i++) buildFactory(i);

  // ---------- VANS ----------
  const vanMeshes = []; W3.vanMeshes = vanMeshes;
  const paint = c => new THREE.MeshPhysicalMaterial({color: c, roughness: .45, metalness: .1, clearcoat: 1, clearcoatRoughness: .06});
  const vanWhite = paint('#fafafa'), vanBlue = paint('#2f7fd8'), vanGlass = new THREE.MeshStandardMaterial({color: 0x24384a, roughness: .04, metalness: .5});
  // these mirror the sky more strongly than the rest (js/render3d.js)
  W3.shinyMats = [[SHM.basic, .7], [SHM.chrome, 1.7], [SHM.gold, 1.9], [SHM.smart, 1.2], [SHM.hose, 1.4], [glass, 1.1], [vanGlass, 1.2], [vanWhite, .7], [vanBlue, .8]];
  const rim = (k = .9) => ({xs: [-1, -k, k, 1], ys: [-1, -k, k, 1], zs: [-1, -k, k, 1], levels: 2});
  const vanBox = Rig.block(THREE, 3.4, 2, 1.7, rim(.93)), vanCab = Rig.block(THREE, 1.3, 1.5, 1.7, {...rim(.86), shape: p => { if(p[0] > .5 && p[1] > .5) p[0] -= .34; }});
  const rounded = (geo, m, x, y, z, g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  function makeVan(){
    const g = new THREE.Group(); scene.add(g);
    rounded(vanBox, vanWhite, -.5, 1.55, 0, g);
    box(3.42, .25, 1.72, vanBlue, -.5, 1.0, 0, g);
    rounded(vanCab, vanBlue, 1.85, 1.3, 0, g);
    box(.05, .62, 1.4, vanGlass, 2.375, 1.62, 0, g).rotation.z = .2;
    const headM = new THREE.MeshStandardMaterial({color: 0xffeb3b, emissive: 0xffeb3b, emissiveIntensity: .3});
    box(.05, .2, .3, headM, 2.52, .9, .55, g); box(.05, .2, .3, headM, 2.52, .9, -.55, g);
    const wheels = [];
    for(const [wx, wz] of [[-1.4, .85], [-1.4, -.85], [1.7, .85], [1.7, -.85]]){
      const w = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .3, 16), mat('#212121')); w.rotation.x = Math.PI / 2; w.position.set(wx, .42, wz); w.castShadow = true; g.add(w);
      const hub = new THREE.Mesh(new THREE.BoxGeometry(.5, .12, .32), mat('#9e9e9e', {metalness: .9, roughness: .3})); hub.position.copy(w.position); g.add(hub); wheels.push(hub);
    }
    for(const side of [1, -1]){
      const tl = label(512, 128, 3.2, .8, (x, w, h) => textFill(x, w, h, 'SHATAF CO. شطافة', 'bold 58px system-ui', '#14324f'));
      tl.mesh.position.set(-.5, 1.75, side * .86); if(side < 0) tl.mesh.rotation.y = Math.PI; g.add(tl.mesh);
    }
    const hl = new THREE.SpotLight(0xfff0cc, 0, 18, .5, .9, 1); hl.position.set(2.6, 1, 0); hl.target.position.set(8, 0, 0); g.add(hl, hl.target);
    const cargo = label(256, 64, 1.6, .4); scene.add(cargo.mesh);
    return {g, wheels, hl, headM, cargo};
  }

  // ---------- smoke pool ----------
  const smokeGeo = new THREE.SphereGeometry(1, 10, 8);
  const SMOKE_N = 90, smokeA = new THREE.InstancedBufferAttribute(new Float32Array(SMOKE_N), 1), smokeM4 = new THREE.Matrix4();
  smokeGeo.setAttribute('puff', smokeA);
  const smokeMat = new THREE.MeshStandardMaterial({color: 0x8a8a8a, roughness: 1, transparent: true, depthWrite: false});
  smokeMat.onBeforeCompile = sh => {   // each puff fades on its own
    sh.vertexShader = 'attribute float puff; varying float vPuff;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPuff = puff;');
    sh.fragmentShader = 'varying float vPuff;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.a *= vPuff;');
  };
  const smokeMesh = new THREE.InstancedMesh(smokeGeo, smokeMat, SMOKE_N);
  smokeMesh.frustumCulled = false; smokeMesh.count = 0; smokeMesh.raycast = () => {}; scene.add(smokeMesh);

  // ---------- sky colors ----------
  const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mixA = (A, B, t) => A.map((v, i) => v + (B[i] - v) * t);
  const SKY = [[0, '#0b1630', '#1b2a4a'], [5, '#16264a', '#3a3f6a'], [6.5, '#5a7fb8', '#f3a26b'], [8, '#79bdf0', '#cfe9fa'], [17, '#79bdf0', '#cfe9fa'], [19, '#4b6aa8', '#f08a5d'], [20.5, '#1d2550', '#4a3f6a'], [24, '#0b1630', '#1b2a4a']];
  function skyColors(h){
    for(let i = 0; i < SKY.length - 1; i++){
      const [h0, t0, b0] = SKY[i], [h1, t1, b1] = SKY[i + 1];
      if(h >= h0 && h <= h1){ const tt = (h - h0) / (h1 - h0); return [mixA(hex(t0), hex(t1), tt), mixA(hex(b0), hex(b1), tt)]; }
    }
    return [hex('#0b1630'), hex('#1b2a4a')];
  }
  const darkness = h => (h < 5 || h > 21) ? 1 : h < 7 ? (7 - h) / 2 : h > 19 ? (h - 19) / 2 : 0;
  const bgColor = new THREE.Color();

  // ---------- overlay ----------
  const overlay = document.getElementById('overlay');
  const tmpV = new THREE.Vector3();
  function toScreen(x, y, z){
    tmpV.set(x, y, z).project(camera);
    return {x: (tmpV.x + 1) / 2 * world.clientWidth, y: (1 - tmpV.y) / 2 * world.clientHeight, vis: tmpV.z < 1};
  }
  const personMeshes = new Map(), beltMeshes = new Map(), floatEls = new Map(), bubbleEls = new Map();

  // ---------- per-frame sync ----------
  let lastT = performance.now();
  function sync(){
    const now = performance.now(), dtR = Math.min(.1, (now - lastT) / 1000); lastT = now;
    const tnow = now / 1000, lang = S.lang;
    const h = S.hour, dk = darkness(h), day = 1 - dk, wx = weather();
    let [top, bot] = skyColors(h);
    if(wx === 'rain'){ top = mixA(top, [110, 120, 130], .6 * day); bot = mixA(bot, [140, 150, 160], .6 * day); }
    if(wx === 'sand'){ top = mixA(top, [200, 150, 90], .75); bot = mixA(bot, [220, 170, 110], .8); }
    bgColor.setRGB(...top.map((v, i) => (v * .6 + bot[i] * .4) / 255), THREE.SRGBColorSpace);
    scene.background = bgColor; scene.fog.color.setRGB(...bot.map(v => v / 255), THREE.SRGBColorSpace);
    scene.fog.near = wx === 'sand' ? 8 : wx === 'rain' ? 40 : 80; scene.fog.far = wx === 'sand' ? 70 : wx === 'rain' ? 140 : 190;
    if(h > 5.5 && h < 20.5){
      const a = (h - 5.5) / 15 * Math.PI;
      sun.position.set(-5 - 70 * Math.cos(a), 10 + 60 * Math.sin(a), 35);
      sunDisc.position.set(-170 * Math.cos(a), 5 + 105 * Math.pow(Math.sin(a), 1.7), -140); sunDisc.visible = wx === 'clear';
    } else sunDisc.visible = false;
    const mt = ((h + 24 - 20.5) % 24) / 9;
    moonDisc.visible = !(h > 5.5 && h < 20.5) && wx === 'clear';
    moonDisc.position.set(-170 * Math.cos(mt * Math.PI), 10 + 90 * Math.sin(mt * Math.PI), -140);
    const wxDim = wx === 'clear' ? 1 : wx === 'rain' ? .4 : .5;
    sun.intensity = 2.6 * clamp(day * 1.2, 0, 1) * wxDim;
    moon.intensity = 0.5 * dk;
    hemi.intensity = 0.35 + 0.85 * day * (wx === 'clear' ? 1 : .8);
    stars.material.opacity = wx === 'clear' ? clamp(dk * 1.2 - 0.2, 0, 1) : 0;
    for(const m of cityWins) m.emissiveIntensity = dk * 0.9;
    if(W3.winT) W3.winT.value = tnow * .02;
    for(const {l, bulb} of lampLights){ l.intensity = Math.max(dk, wx === 'clear' ? 0 : .5) * 2.2; bulb.material.emissiveIntensity = l.intensity * .7; }
    storeLight.intensity = 0.4 + 1.6 * dk;
    // weather particles
    rain.visible = wx === 'rain'; sand.visible = wx === 'sand';
    if(wx !== 'clear') Roofs.update(W3.api, tnow);
    if(rain.visible && rainRoofs !== Roofs.version){ rainRoofs = Roofs.version; for(let i = 0; i < RAIN_N; i++) rainFloor[i] = Roofs.at(rainPos[i * 6], rainPos[i * 6 + 2]); }
    Wear.update();
    if(rain.visible){
      const a = rainGeo.attributes.position.array;
      for(let i = 0; i < RAIN_N; i++){ const o = i * 6; let y = a[o + 1] - 28 * dtR; const f = rainFloor[i]; if(y - .7 < f) y = 30 - Math.random() * 2; a[o + 1] = y; a[o + 4] = y - .7; }
      rainGeo.attributes.position.needsUpdate = true;
    }
    if(sand.visible){
      const a = sandGeo.attributes.position.array;
      for(let i = 0; i < SAND_N; i++){ const o = i * 3; a[o] += (8 + (i % 7)) * dtR; sandY[i] += Math.sin(tnow * 2 + i) * .02; if(a[o] > 55) a[o] -= 125; a[o + 1] = sandY[i] < Roofs.at(a[o], a[o + 2]) ? -20 : sandY[i]; }
      sandGeo.attributes.position.needsUpdate = true;
    }

    // store
    refreshStaff();
    animatePerson({walking: false, phase: tnow * 8}, staffMesh, {working: !!(queue[0] && queue[0].state === 'queue')});
    for(const k of KINDS){
      const n = Math.min(S.store[k], 15);
      shelfItems[k].forEach((s, i) => s.visible = i < n);
      priceTags[k].set(`${S.price[k]}|${lang}`, (x, w, hh) => { x.fillStyle = '#fffde7'; x.fillRect(0, 0, w, hh); x.strokeStyle = '#14324f'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, hh - 4); textFill(x, w, hh, `${t('ps_' + k)} ${fmt2(S.price[k])}`, 'bold 32px system-ui', '#14324f'); });
      soldOut[k].mesh.visible = S.store[k] === 0 && knows(k);
      soldOut[k].set(lang, (x, w, hh) => textFill(x, w, hh, t('sold_out'), 'bold 38px system-ui', '#fff', 'rgba(198,40,40,.9)'));
    }
    hoseCoils.forEach((c, i) => c.visible = i < Math.ceil(S.store.hose / 5));
    hoseTag.set(`${S.price.hose}|${S.store.hose > 0}|${lang}`, (x, w, hh) => textFill(x, w, hh, `${t('p_hose')} ${fmt2(S.price.hose)}`, 'bold 28px system-ui', '#14324f', '#fffde7'));
    const opn = isOpen() || (S.night && S.night.on && S.hour < OPEN);
    openSign.set((opn ? 'o' : 'c') + lang, (x, w, hh) => textFill(x, w, hh, opn ? t('sign_open') : t('sign_closed'), 'bold 28px system-ui', '#fff', opn ? '#2e7d32' : '#c62828'));
    serveSign.set((S.cashier ? 'c' : 'o') + lang, (x, w, hh) => textFill(x, w, hh, S.cashier ? t('sign_cashier') : t('sign_click'), 'bold 28px system-ui', '#fff'));
    billboard.visible = S.marketing > 0;
    bbLabel.set('m' + Math.min(3, S.marketing) + lang, (x, w, hh) => textFill(x, w, hh, t('billboard' + Math.min(3, Math.max(1, S.marketing))), 'bold 72px system-ui', '#c62828', '#fff8e1'));
    lanterns.visible = hasEvent('eid') || MOD.ramadan;
    // decor
    if(decorMeshes.length !== S.decor.length) rebuildDecor();
    for(const m of decorMeshes) if(m.userData.jet) m.userData.jet.position.y = 1.85 + Math.sin(tnow * 6) * .06;

    // rival
    rivalG.visible = S.rival.open;
    if(S.rival.open){
      const b = S.rival.bought;
      rivalBand.material = mat(b ? '#14324f' : '#c62828');
      rivalSign.set((b ? 'b' : 'r') + lang, (x, w, hh) => textFill(x, w, hh, b ? t('outlet_sign') : t('rival_sign'), 'bold 56px system-ui', '#fff', b ? '#14324f' : '#c62828'));
      rivalPriceTag.mesh.visible = !b;
      rivalPriceTag.set(`${S.rival.price.basic}|${S.rival.price.chrome}|${lang}`, (x, w, hh) => {
        // dark board, bright text: a pale board turns into a white blur in the night glow
        const txt = `${t('rival_deal')} ${t('ps_basic')} ${fmt2(S.rival.price.basic)} · ${t('ps_chrome')} ${fmt2(S.rival.price.chrome)}`;
        let fs = 38; x.font = `bold ${fs}px system-ui`;
        while(fs > 20 && x.measureText(txt).width > w - 24){ fs -= 2; x.font = `bold ${fs}px system-ui`; }
        x.fillStyle = '#3a0b0b'; x.fillRect(0, 0, w, hh); x.strokeStyle = '#ffeb3b'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, hh - 4);
        textFill(x, w, hh, txt, x.font, '#ffeb3b');
      });
      rivalLight.intensity = 0.3 + 1.4 * dk;
      animatePerson({walking: false, phase: tnow * 5}, rivalStaff, {});
    }

    // factories
    S.factories.forEach((f, i) => {
      const v = factoryViews[i], st = factoryStatus(i), d = FACTORY_DEF[i];
      v.inside.visible = f.owned; v.locked.visible = !f.owned;
      for(const [m, b] of v.walls) m.material = f.owned ? b : v.grey;
      v.sign.set(`${f.product}|${lang}`, (x, w, hh) => textFill(x, w, hh, `${t('f' + (i + 1)).toUpperCase()} · ${t('ps_' + f.product).toUpperCase()}`, 'bold 32px system-ui', '#fff', '#263238'));
      v.sale.set('s' + lang + factoryPrice(i), (x, w, hh) => { x.fillStyle = '#fff8e1'; x.fillRect(0, 0, w, hh); x.strokeStyle = '#c62828'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, hh - 10); x.fillStyle = '#c62828'; x.textAlign = 'center'; x.font = 'bold 60px system-ui'; x.fillText(t('for_sale'), w / 2, 72); x.font = 'bold 44px system-ui'; x.fillText(fmt(factoryPrice(i)), w / 2, 130); });
      if(!f.owned){ v.workers.forEach(w => w.m.visible = false); return; }
      const run = st.ok;
      v.piston.position.y = 2.2 - (run ? Math.abs(Math.sin(tnow * 4)) * .5 : 0);
      const lc = run ? 0x76ff03 : st.code === 'night' ? 0x444444 : 0xff1744;
      v.light.material.color.setHex(lc); v.light.material.emissive.setHex(lc);
      if(run) v.beltMat.map.offset.x -= 0.02;
      const tot = storageTotal(f);
      const crateColor = {basic: '#d7b98e', chrome: '#b0bec5', gold: '#e8c35a', smart: '#546e7a'}[f.product];
      v.crates.forEach((c, n) => { c.visible = n < Math.ceil(tot / 5); c.material = mat(crateColor); });
      v.stock.set(`${tot}`, (x, w, hh) => textFill(x, w, hh, `📦 ${tot}/${FACTORY_CAP}`, 'bold 34px system-ui', '#fff', 'rgba(38,50,56,.85)'));
      v.lvl.set(`${f.machine}`, (x, w, hh) => textFill(x, w, hh, 'LVL ' + f.machine, 'bold 30px system-ui', '#fff'));
      const lightsOn = st.code !== 'night' && st.code !== 'power';
      v.pl.intensity = lightsOn ? 0.4 + 1.6 * dk : 0.1;
      const n = Math.min(f.workers.length, MAX_WORKERS);
      const strike = !!f.strike;
      v.workers.forEach((w, k) => {
        w.m.visible = k < n && st.code !== 'night';
        if(!w.m.visible) return;
        if(strike){ w.m.position.set(1 + k * (FW - 2) / Math.max(1, n - 1), .22, 1.8); w.m.rotation.y = 0; }
        else {
          const cnt = Math.min(n, 6);
          if(k >= 6){ w.m.position.set(11 + (k - 6) * .9, .22, -7.4); }
          else w.m.position.set(cnt === 1 ? 6.6 : 4 + k * (5.4 / (cnt - 1)), .22, -6.3);
          w.m.rotation.y = 0;
        }
        animatePerson({walking: false, phase: tnow * 6 + k}, w.m, {working: run && !strike, protest: strike});
      });
    });
    // belt items
    const aliveBelt = new Set();
    belts.forEach((b, i) => b.forEach(it => {
      aliveBelt.add(it);
      let m = beltMeshes.get(it);
      if(!m){ m = makeShataf(it.kind, 1.1); scene.add(m); beltMeshes.set(it, m); }
      m.position.set(X(it.x), 1.32, -5);
    }));
    for(const [it, m] of beltMeshes) if(!aliveBelt.has(it)){ scene.remove(m); beltMeshes.delete(it); }

    // smoke
    const puffs = smokeMesh.count = Math.min(smoke.length, SMOKE_N);
    for(let i = 0; i < puffs; i++){ const p = smoke[i]; smokeMesh.setMatrixAt(i, smokeM4.makeScale(p.r, p.r, p.r).setPosition(p.x, p.y, p.z)); smokeA.array[i] = p.a; }
    if(puffs) smokeMesh.instanceMatrix.needsUpdate = smokeA.needsUpdate = true;

    // vans
    while(vanMeshes.length < vans.length) vanMeshes.push(makeVan());
    vans.forEach((v, i) => {
      const vm = vanMeshes[i];
      const lane = v.dir > 0 ? 10.4 : 7.6, ease = vm.g.userData.turned ? 1 - Math.exp(-5 * dtR) : 1;
      vm.g.position.set(X(v.x), 0, vm.g.position.z + (lane - vm.g.position.z) * ease);
      Rig.turn(THREE, vm.g, v.dir > 0 ? 0 : Math.PI, ease);
      if(v.state === 'drive') for(const w of vm.wheels) w.rotation.y += 0.25;
      vm.hl.intensity = Math.max(dk, wx === 'clear' ? 0 : .6) * 8;
      vm.headM.emissiveIntensity = 0.3 + dk * 1.1;
      const c = cargoTotal(S.vanCargo[i] || emptyCargo());
      vm.cargo.mesh.visible = c > 0;
      vm.cargo.mesh.position.set(X(v.x), 3.2, vm.g.position.z);
      vm.cargo.mesh.quaternion.copy(camera.quaternion);
      vm.cargo.set(`${c}/${S.van.cap}`, (x, w, hh) => textFill(x, w, hh, `📦 ${c}/${S.van.cap}`, 'bold 34px system-ui', '#fff', 'rgba(20,50,79,.85)'));
    });

    // people
    const alive = new Set(people);
    for(const [p, m] of personMeshes) if(!alive.has(p)){ scene.remove(m); personMeshes.delete(p); const b = bubbleEls.get(p); if(b){ b.remove(); bubbleEls.delete(p); } }
    for(const p of people){
      let m = personMeshes.get(p);
      if(!m){ m = makePersonMesh(p); scene.add(m); personMeshes.set(p, m); }
      m.position.set(X(p.x), .22, Zof(p.y));
      Rig.turn(THREE, m, poseFace(p), 1 - Math.exp(-9 * dtR));
      animatePerson(p, m);
      const u = m.userData;
      u.umb.visible = wx === 'rain' && p.state === 'street' && p.umbrella;
      u.bar.visible = p.state === 'queue';
      if(u.bar.visible){
        const r = clamp(p.patience / p.maxPatience, 0, 1);
        u.fill.scale.x = .8 * r; u.fill.position.x = -.4 * (1 - r);
        u.fill.material.color.setHex(r < .3 ? 0xe53935 : r < .6 ? 0xfb8c00 : 0x43a047);
        u.bar.quaternion.copy(m.quaternion).invert().multiply(camera.quaternion);
      }
      let b = bubbleEls.get(p);
      if(p.thought && p.thoughtT > 0){
        if(!b){ b = document.createElement('div'); b.className = 'bubble'; overlay.appendChild(b); bubbleEls.set(p, b); }
        const txt = t(p.thought.key, p.thought.vars);
        if(b.textContent !== txt) b.textContent = txt;
        const s = toScreen(m.position.x, 2.9, m.position.z);
        b.style.display = s.vis ? 'block' : 'none';
        b.style.opacity = Math.min(1, p.thoughtT * 2);
        b.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -100%)`;
      } else if(b){ b.remove(); bubbleEls.delete(p); }
    }
    // floats
    const aliveF = new Set(floats);
    for(const [f, el] of floatEls) if(!aliveF.has(f)){ el.remove(); floatEls.delete(f); }
    for(const fl of floats){
      let el = floatEls.get(fl);
      if(!el){ el = document.createElement('div'); el.className = 'float'; el.textContent = fl.text; el.style.color = fl.color; overlay.appendChild(el); floatEls.set(fl, el); }
      const s = toScreen(fl.x, fl.y, fl.z);
      el.style.display = s.vis ? 'block' : 'none';
      el.style.opacity = 1 - fl.t / 1.6;
      el.style.transform = `translate(${s.x}px, ${s.y - fl.t * 40}px) translate(-50%, -100%)`;
    }
    for(const fn of W3.hooks) fn(dtR, tnow);
  }

  // ---------- camera ----------
  const VIEWS = {
    all: {pos: [-5, 32, 58], target: [-5, 1.5, -4]},
    store: {pos: [-18, 15, 11], target: [-18, 1, -6]},
    factory: {pos: [9, 15, 13], target: [9, 1, -6]},
    f3: {pos: [37, 14, 12], target: [37, 1, -6]},
    rival: {pos: [-48, 13, 11], target: [-48.5, 1, -5]},
  };
  let camAnim = null;
  W3.VIEWS = VIEWS;
  W3.camView = name => { const v = VIEWS[name]; camAnim = {t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...v.pos), t1: new THREE.Vector3(...v.target)}; };

  // ---------- pointer ----------
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  let downAt = null;
  function setMouse(e){ const r = renderer.domElement.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(mouse, camera); }
  function floorPoint(){
    const hit = ray.intersectObject(storeFloor)[0];
    if(!hit) return null;
    return {x: clamp(hit.point.x, SX0 + 1, SX1 - 1.2), z: clamp(hit.point.z, -11.2, -1.2)};
  }
  renderer.domElement.addEventListener('pointermove', e => {
    if(!placing) return;
    setMouse(e); const p = floorPoint();
    placing.mesh.visible = !!p;
    if(p) placing.mesh.position.set(p.x, .23, p.z);
  });
  addEventListener('keydown', e => {
    if(e.key === 'Escape'){ cancelPlace(); removing = false; if(typeof onDecorModeEnd === 'function') onDecorModeEnd(); }
    if(placing && (e.key === 'r' || e.key === 'R')) placing.mesh.rotation.y += Math.PI / 4;
  });
  renderer.domElement.addEventListener('pointerdown', e => downAt = [e.clientX, e.clientY]);
  renderer.domElement.addEventListener('pointerup', e => {
    if(!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
    setMouse(e);
    if(placing){
      const p = floorPoint(); if(!p) return;
      if(typeof onPlaceDecor === 'function') onPlaceDecor(placing.type, p.x, p.z, placing.mesh.rotation.y);
      cancelPlace(); return;
    }
    if(removing){
      const hit = ray.intersectObjects(decorMeshes, true)[0];
      if(hit){ let o = hit.object; while(o && o.userData.index === undefined) o = o.parent; if(o && typeof onRemoveDecor === 'function') onRemoveDecor(o.userData.index); }
      return;
    }
    const targets = [counter, staffMesh, ...queue.map(p => personMeshes.get(p)).filter(Boolean)];
    if(ray.intersectObjects(targets, true).length) serve();
  });

  // ---------- render loop hook ----------
  W3.frame = real => {
    if(W3.walking) camAnim = null;
    if(camAnim){
      camAnim.t = Math.min(1, camAnim.t + real * 1.2);
      const e = camAnim.t < .5 ? 2 * camAnim.t * camAnim.t : 1 - Math.pow(-2 * camAnim.t + 2, 2) / 2;
      camera.position.lerpVectors(camAnim.p0, camAnim.p1, e);
      controls.target.lerpVectors(camAnim.t0, camAnim.t1, e);
      if(camAnim.t >= 1) camAnim = null;
    }
    if(!W3.walking) controls.update();
    sync();
    renderer.render(scene, camera);
  };
  W3.makeShataf = makeShataf; W3.storeSign = storeSign;
  W3.api = {THREE, scene, camera, controls, renderer, world, makePersonMesh, animatePerson, poseFace, makeShataf, box, mat, label, textFill, canvasTex,
    store, storeFloor, toScreen, overlay, personMeshes, SX0, SX1, counter, sun, hemi, darkness, ground};
  rebuildDecor();
}
