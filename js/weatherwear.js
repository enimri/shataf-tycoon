// ============================================================
//  WEATHER, INDOORS AND OUT
//  1. A roof map of the street: how high the cover is above every spot.
//     The shops are drawn without a roof so you can look in, so anything
//     closed in by walls also counts as covered. Rain, snow and sand stop there.
//  2. What people wear: raincoats, puffer jackets, summer clothes, sand wraps.
// ============================================================
const Roofs = (function(){
  const X0 = -76, Z0 = -32, CELL = .4, NX = 350, NZ = 155, WALL = 3;
  const top = new Float32Array(NX * NZ), seen = new WeakMap(), queue_ = new Int32Array(NX * NZ), open = new Uint8Array(NX * NZ);
  const api = {version: 0, at(x, z){ const i = (x - X0) / CELL | 0, j = (z - Z0) / CELL | 0; return i < 0 || j < 0 || i >= NX || j >= NZ ? 0 : top[j * NX + i]; }};
  let next = 0, bb = null;
  function scan(A){
    if(!bb) bb = new A.THREE.Box3();
    A.scene.updateMatrixWorld(); top.fill(0);
    (function walk(o){
      if(!o.visible || o.isInstancedMesh || o.userData.limbs) return;           // people don't keep the rain off
      if(o.isMesh && o.material && o.material.side !== A.THREE.BackSide && !o.material.isShaderMaterial){
        if(!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
        const e = o.matrixWorld.elements, was = seen.get(o); seen.set(o, [e[12], e[14]]);
        const parked = !was || Math.abs(was[0] - e[12]) + Math.abs(was[1] - e[14]) < .01;     // skip vans, buses and drones on the move
        if(parked && bb.max.y > 1.8 && bb.min.y < 13 && bb.max.x - bb.min.x < 60){
          const h = Math.min(bb.max.y, 14), i0 = Math.max(0, (bb.min.x - X0) / CELL | 0), i1 = Math.min(NX - 1, (bb.max.x - X0) / CELL | 0), j0 = Math.max(0, (bb.min.z - Z0) / CELL | 0), j1 = Math.min(NZ - 1, (bb.max.z - Z0) / CELL | 0);
          for(let j = j0; j <= j1; j++) for(let i = i0; i <= i1; i++){ const k = j * NX + i; if(h > top[k]) top[k] = h; }
        }
      }
      for(const c of o.children) walk(c);
    })(A.scene);
    // pour "outside" in from the edges; whatever it cannot reach past the walls is a room
    open.fill(0); let head = 0, tail = 0;
    const visit = k => { if(!open[k] && top[k] < WALL){ open[k] = 1; queue_[tail++] = k; } };
    for(let i = 0; i < NX; i++){ visit(i); visit((NZ - 1) * NX + i); }
    for(let j = 0; j < NZ; j++){ visit(j * NX); visit(j * NX + NX - 1); }
    while(head < tail){ const k = queue_[head++], i = k % NX, j = k / NX | 0; if(i) visit(k - 1); if(i < NX - 1) visit(k + 1); if(j) visit(k - NX); if(j < NZ - 1) visit(k + NX); }
    for(let j = 0; j < NZ; j++){ let wall = 0; for(let i = 0; i < NX; i++){ const k = j * NX + i; if(open[k]) wall = 0; else if(top[k] >= WALL) wall = Math.min(top[k], 7); else top[k] = Math.max(6.5, wall); } }
    api.version++;
  }
  // called every frame while something is falling; looks again now and then because shops get built
  api.update = (A, now) => { if(now < next) return; next = now + (api.version ? 4 : .5); scan(A); };
  return api;
})();

const Wear = (function(){
  let T, mat, PG, G, list = [], turn = 0, kind = '';
  const COATS = ['#f2c230', '#d94b3d', '#2f7fd8', '#3f9b6c', '#e07b39', '#7b5bb5'], PUFFS = ['#b23a48', '#2b4c7e', '#2f6b4f', '#4a4e57', '#c77b30', '#6b4a7d'], KNITS = ['#e8e3d8', '#c0392b', '#e0a526', '#3b6ea5', '#57826b'];
  const SHELL = {roughness: .32}, PADDED = {roughness: .6}, KNIT = {roughness: 1}, CLOTH = {roughness: .95, metalness: 0}, SKIN = {roughness: .55, metalness: 0}, LENS = {roughness: .08, metalness: .4};
  function setup(THREE, m, pg){
    T = THREE; mat = m; PG = pg;
    G = {
      skirt: new T.CylinderGeometry(.24, .37, .38, 14), cuff: new T.CylinderGeometry(.115, .105, .24, 10), collar: new T.TorusGeometry(.165, .062, 8, 16), tail: Rig.block(T, .12, .4, .06, {levels: 1}),
      mask: new T.SphereGeometry(.238, 14, 6, 0, Math.PI * 2, Math.PI * .56, Math.PI * .34), glasses: Rig.block(T, .36, .075, .1, {xs: [-1, -.8, .8, 1], levels: 1}), goggles: Rig.block(T, .37, .12, .12, {xs: [-1, -.7, .7, 1], levels: 1}), pom: new T.SphereGeometry(.07, 8, 6),
    };
  }
  // what the weather asks for right now
  const wanted = () => { const w = weather(), se = season(); return w === 'rain' ? (S.snow ? 'snow' : 'rain') : w === 'sand' ? 'sand' : hasEvent('heatwave') || se === 'summer' ? 'hot' : se === 'winter' ? 'cold' : 'mild'; };
  function dress(g, k){
    const u = g.userData, {p, parts: q} = u.outfit, r = u.outfit.r, pickOf = a => a[Math.floor(r * 997) % a.length], hatless = !p.scarf && !p.plumber;
    u.outfit.kind = k;
    for(const e of u.outfit.extra) e.parent.remove(e); u.outfit.extra = [];
    const put = (geo, m, x, y, z, parent = u.body) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); u.outfit.extra.push(o); return o; };
    const paint = (names, m) => { for(const n of names) for(const o of q[n]) o.material = m; };
    // start from their own clothes
    paint(['torso', 'upper', 'fore'], mat(q.shirt, CLOTH)); paint(['thigh', 'shin'], mat(q.pants, CLOTH)); paint(['hand'], mat(p.skin, SKIN)); paint(['shoe'], mat('#222222'));
    for(const o of [...q.torso, ...q.upper, ...q.fore]) o.scale.set(1, 1, 1);
    for(const o of [...q.hair, ...q.bib]) o.visible = true;
    const jacket = (m, sx, sz, arm) => { paint(['torso', 'upper', 'fore'], m); q.torso[0].scale.set(sx, 1.03, sz); for(const o of [...q.upper, ...q.fore]) o.scale.set(arm, 1, arm); for(const o of q.bib) o.visible = false; };
    const boots = c => { const m = mat(c, SHELL); paint(['shoe'], m); for(const l of u.limbs.legs) put(G.cuff, m, 0, -.27, 0, l.joint); };
    const beanie = m => { if(!hatless) return; for(const o of q.hair) o.visible = false; put(PG.hat, m, 0, 1.92, 0).scale.set(.95, 1.05, .95); if(r > .4) put(G.pom, m, 0, 2.21, 0); };
    const collar = m => { put(G.collar, m, 0, 1.66, 0).rotation.x = Math.PI / 2; put(G.tail, m, .09, 1.46, .19); };
    const shades = () => put(G.glasses, mat('#15181c', LENS), 0, 1.915, .17);
    if(k === 'rain'){
      const m = mat(pickOf(COATS), SHELL); jacket(m, 1.06, 1.12, 1.12); put(G.skirt, m, 0, .78, .02); boots(pickOf(['#2c3e50', '#c0392b', '#2d6a4f', '#e0a526']));
      if(hatless && !p.umbrella){ for(const o of q.hair) o.visible = false; put(PG.scarf, mat(pickOf(COATS), {...SHELL, side: T.DoubleSide}), 0, 1.9, 0).scale.setScalar(1.02); }
    } else if(k === 'snow' || k === 'cold'){
      const wool = mat(pickOf(KNITS), KNIT); jacket(mat(pickOf(PUFFS), PADDED), k === 'snow' ? 1.14 : 1.07, k === 'snow' ? 1.3 : 1.15, k === 'snow' ? 1.3 : 1.14);
      if(!p.scarf) collar(wool);
      if(k === 'snow'){ beanie(wool); paint(['hand'], mat('#2b2f38', KNIT)); boots('#5a4632'); } else if(r > .6) beanie(wool);
    } else if(k === 'hot'){
      if(!p.scarf){ paint(['fore'], mat(p.skin, SKIN)); if(!p.plumber && r > .35) paint(['shin'], mat(p.skin, SKIN)); }
      if(r < .55) shades();
      if(hatless && r > .7){ const straw = mat('#e6cf9a', KNIT); put(PG.hat, straw, 0, 1.94, 0).scale.set(.92, .9, .92); put(PG.brim, straw, 0, 1.97, 0).scale.set(1.2, 1, 1.2); }
    } else if(k === 'sand'){
      const c = mat(pickOf(['#d8c39a', '#b89b72', '#e9e2d0', '#8c6f52']), CLOTH); put(G.mask, c, 0, 1.885, .005); put(G.goggles, mat('#3a3128', LENS), 0, 1.925, .165);
      if(hatless){ for(const o of q.hair) o.visible = false; put(PG.scarf, mat(pickOf(['#d8c39a', '#b89b72', '#e9e2d0', '#8c6f52']), {...CLOTH, side: T.DoubleSide}), 0, 1.9, 0); put(PG.drape, c, 0, 1.62, 0); }
    }
  }
  return {
    setup,
    // uniforms (guards, the mascot), factory crews and shop staff keep what they wear at work
    register(g, p, o, parts){
      if(o.worker || o.apron || parts.shirt === parts.pants) return;
      g.userData.outfit = {p, parts, extra: [], r: Math.random(), kind: 'mild'}; list.push(g);
      const k = wanted(); if(k !== 'mild') dress(g, k);
    },
    // people change a few at a time, so the street doesn't switch clothes in one blink
    update(){
      kind = wanted();
      for(let i = 0; i < 2 && list.length; i++){
        turn = (turn + 1) % list.length; const g = list[turn];
        if(!g.parent){ list[turn] = list[list.length - 1]; list.pop(); continue; }
        if(g.userData.outfit.kind !== kind) dress(g, kind);
      }
    },
    now: () => ({kind, people: list.length}),
  };
})();
