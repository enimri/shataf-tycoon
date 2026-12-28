// ============================================================
//  RENDER 3D — reflections and instancing
//  1. A small picture of the current sky, sun and skyline that every
//     PBR material reflects (it follows the time of day and the weather).
//  2. Instancing: right before each draw, matching meshes are grouped and
//     sent to the graphics card in one go. The original meshes stay in the
//     scene, so the rest of the game moves, hides, recolours and clicks them
//     exactly as before; they are only skipped when drawing.
//  Console: W3.instancing.on = false to compare, W3.instancing.stats().
// ============================================================
(function(){
  // ================= reflections =================
  function setupReflections(A){
    const T = A.THREE, W = 256, H = 128, scene = A.scene;
    const data = new Uint16Array(W * H * 4), half = T.DataUtils.toHalfFloat;
    const tex = new T.DataTexture(data, W, H, T.RGBAFormat, T.HalfFloatType);
    tex.mapping = T.EquirectangularReflectionMapping; tex.colorSpace = T.LinearSRGBColorSpace;
    tex.minFilter = tex.magFilter = T.LinearFilter;
    const pmrem = new T.PMREMGenerator(A.renderer);
    let target = null, key = '', last = -1e9;
    // a made-up skyline around the horizon, so chrome has something to mirror
    const roof = Array.from({length: W}, (_, i) => { const b = i >> 3; return .05 + .16 * Math.abs(Math.sin(b * 12.9898) * 43758.5453 % 1); });
    const top = new T.Color(), mid = new T.Color(), wall = new T.Color(), floor = new T.Color(), sunDir = new T.Vector3();
    const wallDay = new T.Color('#c9a27e'), floorDay = new T.Color('#a39a80'), deep = new T.Color(0x2f6fd6);

    function paint(dk, wx){
      const day = 1 - dk;
      mid.copy(scene.fog.color); top.copy(scene.background).lerp(deep, .35 * day);
      wall.copy(wallDay).multiplyScalar(.05 + .6 * day); floor.copy(floorDay).multiplyScalar(.04 + .5 * day);
      sunDir.copy(A.sun.position).sub(A.sun.target.position).normalize();
      const glare = wx === 'clear' ? 5 * day : 0;
      // the sky on a coarse grid; blended below
      const GX = 32, GY = 12, sky = W3.cinema && W3.cinema.sky, grid = new Float32Array(GX * (GY + 1) * 3), px = [0, 0, 0];
      if(sky) for(let j = 0; j <= GY; j++) for(let i = 0; i < GX; i++){ const e = j / GY * Math.PI / 2, z = (i / GX - .5) * Math.PI * 2; sky(Math.cos(z) * Math.cos(e), Math.sin(e), Math.sin(z) * Math.cos(e), px); grid.set(px, (j * GX + i) * 3); }
      for(let j = 0, o = 0; j < H; j++){
        const el = ((j + .5) / H - .5) * Math.PI, y = Math.sin(el), c = Math.cos(el);
        for(let i = 0; i < W; i++, o += 4){
          let r, g, b;
          if(y < 0){ const f = Math.min(1, -y * 6); r = mid.r * .5 * (1 - f) + floor.r * f; g = mid.g * .5 * (1 - f) + floor.g * f; b = mid.b * .5 * (1 - f) + floor.b * f; }
          else if(y < roof[i]){
            const lit = dk > .3 && (i * 7 + j * 13) % 5 === 0 ? 1.6 * dk : 0;
            r = wall.r + lit; g = wall.g + lit * .75; b = wall.b + lit * .4;
          } else {
            const s = Math.min(1, y / .6), f = Math.pow(s * s * (3 - 2 * s), .8);
            if(sky){
              const gx = i / W * GX, gy = el / (Math.PI / 2) * GY, x0 = gx | 0, y0 = Math.min(GY - 1, gy | 0), tx = gx - x0, ty = gy - y0, x1 = (x0 + 1) % GX;
              const at = k => (grid[(y0 * GX + x0) * 3 + k] * (1 - tx) + grid[(y0 * GX + x1) * 3 + k] * tx) * (1 - ty) + (grid[((y0 + 1) * GX + x0) * 3 + k] * (1 - tx) + grid[((y0 + 1) * GX + x1) * 3 + k] * tx) * ty;
              r = at(0) * .75; g = at(1) * .75; b = at(2) * .75;
            } else { r = mid.r + (top.r - mid.r) * f; g = mid.g + (top.g - mid.g) * f; b = mid.b + (top.b - mid.b) * f; }
            if(glare){
              const az = ((i + .5) / W - .5) * Math.PI * 2, d = Math.cos(az) * c * sunDir.x + y * sunDir.y + Math.sin(az) * c * sunDir.z;
              if(d > .8){ const k = glare * Math.pow(d, 60); r += k; g += k * .85; b += k * .6; }
            }
          }
          data[o] = half(r); data[o + 1] = half(g); data[o + 2] = half(b); data[o + 3] = 15360;
        }
      }
      tex.needsUpdate = true;
      target = pmrem.fromEquirectangular(tex, target);
      if(scene.environment !== target.texture){
        scene.environment = target.texture;
        // three.js takes a per-material strength only from the material's own map
        for(const [m, k] of W3.shinyMats || []){ m.envMap = target.texture; m.envMapIntensity = k; m.needsUpdate = true; }
      }
    }

    // the reflected sky now gives most of the soft light, so the old fill light steps back
    let v = 0; const had = A.hemi.intensity;
    Object.defineProperty(A.hemi, 'intensity', {configurable: true, get(){ return v; }, set(x){ v = x * .3; }});
    A.hemi.intensity = had / .62;

    const street = (W3.streetMats || []).map(m => ({m, dry: m.roughness}));
    let wet = 0;
    W3.hooks.push(dt => {
      const wx = weather(), dk = A.darkness(S.hour), now = performance.now();
      const k = `${Math.round(S.hour * 4)}|${wx}`;
      if(k !== key && now - last > 250){ key = k; last = now; paint(dk, wx); }
      scene.environmentIntensity = (wx === 'clear' ? .48 : .42) + .3 * dk;
      // rain leaves the street wet and shiny; it dries slowly
      const goal = wx === 'rain' && !S.snow ? 1 : 0;
      if(wet !== goal){
        wet = goal > wet ? Math.min(1, wet + dt * .4) : Math.max(0, wet - dt * .12);
        for(const s of street) s.m.roughness = s.dry * (1 - .7 * wet);
      }
    });
  }

  // ================= instancing =================
  function setupInstancing(A){
    const T = A.THREE, scene = A.scene, R = A.renderer;
    const HIDDEN = 1 << 30;           // layer for meshes that an instanced batch draws instead
    const root = new T.Group(); root.name = 'instanced'; scene.add(root);
    const buckets = new Map(), geoRecs = new WeakMap(), matRecs = new WeakMap(), items = new WeakMap(), shapes = new Map(), finishes = new Map();
    const api = W3.instancing = {on: true, stats: () => ({batches: root.children.filter(m => m.visible).length, meshes: api.meshes}), meshes: 0,
      // every opaque object drawn last frame: mesh, geometry, stretch (the ray tracer reads this)
      each: fn => { for(const b of buckets.values()) for(let i = 0; i < b.list.length; i++){ const o = b.list[i]; fn(o, b.geo, items.get(o).gr.s); } }};
    let frame = 0, wasOn = false;

    // still clickable: every raycast also looks at the hidden layer
    for(const fn of ['intersectObject', 'intersectObjects']){
      const orig = T.Raycaster.prototype[fn];
      T.Raycaster.prototype[fn] = function(){ this.layers.mask |= HIDDEN; return orig.apply(this, arguments); };
    }

    // ---------- shapes: a 3×1×2 box is a unit box, stretched ----------
    const cyl = (p, rt, rb) => { const m = Math.max(rt, rb), h = p.height, k = [+(rt / m).toFixed(5), +(rb / m).toFixed(5), 1, p.radialSegments, p.heightSegments, p.openEnded, p.thetaStart, p.thetaLength];
      return {args: k, make: () => new T.CylinderGeometry(...k), s: [m, h, m]}; };
    const ball = (Type, p, rest) => ({args: rest, make: () => new Type(1, ...rest), s: [p.radius, p.radius, p.radius]});
    const UNIT = {
      BoxGeometry: p => { const k = [p.widthSegments, p.heightSegments, p.depthSegments]; return {args: k, make: () => new T.BoxGeometry(1, 1, 1, ...k), s: [p.width, p.height, p.depth]}; },
      PlaneGeometry: p => { const k = [p.widthSegments, p.heightSegments]; return {args: k, make: () => new T.PlaneGeometry(1, 1, ...k), s: [p.width, p.height, 1]}; },
      CylinderGeometry: p => cyl(p, p.radiusTop, p.radiusBottom),
      ConeGeometry: p => cyl(p, 0, p.radius),
      SphereGeometry: p => ball(T.SphereGeometry, p, [p.widthSegments, p.heightSegments, p.phiStart, p.phiLength, p.thetaStart, p.thetaLength]),
      IcosahedronGeometry: p => ball(T.IcosahedronGeometry, p, [p.detail]),
      OctahedronGeometry: p => ball(T.OctahedronGeometry, p, [p.detail]),
    };
    // use the unit shape only if it really matches (some geometries are edited after they are made)
    function matches(g, unit, s){
      const a = g.attributes.position, b = unit.attributes.position, ua = g.attributes.uv, ub = unit.attributes.uv;
      if(!a || a.count !== b.count || !ua || g.drawRange.count !== Infinity) return false;
      for(let i = 0; i < a.count; i++){
        for(let k = 0; k < 3; k++) if(Math.abs(a.array[i * 3 + k] - b.array[i * 3 + k] * s[k]) > 1e-3 * Math.max(1, Math.abs(s[k]))) return false;
        if(Math.abs(ua.array[i * 2] - ub.array[i * 2]) > 1e-3 || Math.abs(ua.array[i * 2 + 1] - ub.array[i * 2 + 1]) > 1e-3) return false;
      }
      return true;
    }
    function geoRec(g){
      const pos = g.attributes.position; if(!pos) return null;
      let r = geoRecs.get(g);
      if(r && r.ver === pos.version) return r;
      r = {ver: pos.version, key: 'g' + g.id, geo: g, s: null};
      const f = UNIT[g.type];
      if(f && g.parameters && g.parameters.width !== 0){
        const u = f(g.parameters), k = (g.type === 'ConeGeometry' ? 'CylinderGeometry' : g.type) + u.args.join();
        let unit = shapes.get(k); if(!unit) shapes.set(k, unit = u.make());
        if(matches(g, unit, u.s)){ r.key = k; r.geo = unit; r.s = u.s; }
      }
      geoRecs.set(g, r); return r;
    }

    // ---------- materials: plain ones differ only in colour, which each instance carries ----------
    const MAPS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap', 'aoMap', 'bumpMap', 'envMap', 'lightMap', 'displacementMap'];
    function matRec(m){
      let r = matRecs.get(m);
      if(r && r.stamp === frame) return r;
      const em = m.emissive ? m.emissive.getHex() : 0;
      if(r && r.rough === m.roughness && r.metal === m.metalness && r.em === em && r.tr === m.transparent && r.side === m.side && r.map === m.map && r.vis === m.visible && r.ver === m.version){ r.stamp = frame; return r; }
      r = {stamp: frame, rough: m.roughness, metal: m.metalness, em, tr: m.transparent, side: m.side, map: m.map, vis: m.visible, ver: m.version, ok: false, tint: false, mat: m, key: 'm' + m.id, multi: 0};
      r.ok = !m.transparent && m.visible && !m.isShaderMaterial && !m.alphaTest && !m.wireframe;
      if(r.ok && m.type === 'MeshStandardMaterial' && !em && !m.vertexColors && m.toneMapped && m.fog && m.depthTest && m.depthWrite && m.colorWrite && !m.polygonOffset &&
         !Object.hasOwn(m, 'onBeforeCompile') && !MAPS.some(k => m[k])){
        r.tint = true; r.key = `s${m.roughness}|${m.metalness}|${m.side}|${m.flatShading}|${m.envMapIntensity}`;
        r.mat = finishes.get(r.key);
        if(!r.mat) finishes.set(r.key, r.mat = new T.MeshStandardMaterial({color: 0xffffff, roughness: m.roughness, metalness: m.metalness, side: m.side, flatShading: m.flatShading, envMapIntensity: m.envMapIntensity}));
      }
      matRecs.set(m, r); return r;
    }

    function bucketFor(gr, mr, o){
      const key = `${gr.key}/${mr.key}/${o.castShadow ? 1 : 0}${o.receiveShadow ? 1 : 0}`;
      let b = buckets.get(key);
      if(!b) buckets.set(key, b = {key, geo: gr.geo, mr, cast: o.castShadow, recv: o.receiveShadow, list: [], n: 0, mesh: null, cap: 0, idle: 0});
      b.mr = mr; return b;
    }
    function grow(b, n){
      if(b.mesh){ root.remove(b.mesh); b.mesh.dispose(); }
      b.cap = Math.max(4, Math.ceil(n * 1.5));
      const m = b.mesh = new T.InstancedMesh(b.geo, b.mr.mat, b.cap);
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      if(b.mr.tint) m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(b.cap * 3).fill(1), 3);
      m.castShadow = b.cast; m.receiveShadow = b.recv; m.frustumCulled = false; m.matrixAutoUpdate = false; m.raycast = () => {};
      root.add(m);
    }

    const show = o => { if(o.layers.mask === HIDDEN) o.layers.mask = 1; };
    function collect(o){
      if(!o.visible || o === root) return;
      if(o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh){
        const mk = o.layers.mask;
        if((mk === 1 || mk === HIDDEN) && o.renderOrder === 0 && !Array.isArray(o.material)){
          const mr = matRec(o.material), gr = mr.ok ? geoRec(o.geometry) : null, e = o.matrixWorld.elements;
          // mirrored meshes would turn inside out in a shared batch
          const det = gr ? e[0] * (e[5] * e[10] - e[6] * e[9]) - e[4] * (e[1] * e[10] - e[2] * e[9]) + e[8] * (e[1] * e[6] - e[2] * e[5]) : -1;
          if(det > 0){
            let it = items.get(o);
            if(!it || it.gr !== gr || it.mr !== mr || it.cast !== o.castShadow || it.recv !== o.receiveShadow || !buckets.has(it.b.key))
              items.set(o, it = {gr, mr, cast: o.castShadow, recv: o.receiveShadow, b: bucketFor(gr, mr, o)});
            it.b.list[it.b.n++] = o; it.b.idle = 0;
          } else show(o);
        } else show(o);
      }
      const ch = o.children; for(let i = 0, l = ch.length; i < l; i++) collect(ch[i]);
    }

    const fr = Math.fround;
    function fill(b){
      const m = b.mesh, a = m.instanceMatrix.array, col = b.mr.tint ? m.instanceColor.array : null;
      let moved = false, tinted = false;
      for(let i = 0; i < b.n; i++){
        const o = b.list[i], e = o.matrixWorld.elements, s = items.get(o).gr.s, p = i * 16;
        o.layers.mask = HIDDEN;
        for(let k = 0; k < 16; k++){
          const v = fr(s && k < 12 ? e[k] * s[k >> 2] : e[k]);
          if(a[p + k] !== v){ a[p + k] = v; moved = true; }
        }
        if(col){
          const c = o.material.color, q = i * 3, r = fr(c.r), g = fr(c.g), bl = fr(c.b);
          if(col[q] !== r || col[q + 1] !== g || col[q + 2] !== bl){ col[q] = r; col[q + 1] = g; col[q + 2] = bl; tinted = true; }
        }
      }
      if(moved || m.count < b.n){ m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, b.n * 16); m.instanceMatrix.needsUpdate = true; }
      if(tinted){ m.instanceColor.clearUpdateRanges(); m.instanceColor.addUpdateRange(0, b.n * 3); m.instanceColor.needsUpdate = true; }
      m.count = b.n; m.visible = true;
    }

    function sync(){
      frame++; api.meshes = 0;
      collect(scene);
      for(const b of buckets.values()) if(b.n > 1) b.mr.multi = frame;
      for(const b of buckets.values()){
        // one lone mesh gains nothing, unless its material is batched elsewhere anyway
        if(b.n > 1 || (b.n && !b.mr.tint && b.mr.multi === frame)){
          if(!b.mesh || b.cap < b.n) grow(b, b.n);
          if(b.mesh.material !== b.mr.mat) b.mesh.material = b.mr.mat;
          fill(b); api.meshes += b.n;
        } else {
          for(let i = 0; i < b.n; i++) show(b.list[i]);
          if(b.mesh) b.mesh.visible = false;
          if(!b.n && ++b.idle > 900){ if(b.mesh){ root.remove(b.mesh); b.mesh.dispose(); } buckets.delete(b.key); }
        }
        b.list.length = b.n; b.n = 0;
      }
    }

    const raw = R.render.bind(R);
    R.render = (s, c) => {
      if(s !== scene) return raw(s, c);
      if(!api.on){
        if(wasOn){ wasOn = false; root.visible = false; scene.traverse(show); }
        return raw(s, c);
      }
      wasOn = true; root.visible = true;
      const auto = scene.matrixWorldAutoUpdate;
      if(auto) scene.updateMatrixWorld();
      sync();
      scene.matrixWorldAutoUpdate = false;      // already up to date
      try{ return raw(s, c); } finally{ scene.matrixWorldAutoUpdate = auto; }
    };
  }

  const _start = startGame;
  startGame = function(){
    _start.apply(this, arguments);
    try{ setupReflections(W3.api); }catch(e){ console.warn('reflections', e); }
    try{ setupInstancing(W3.api); }catch(e){ console.warn('instancing', e); }
  };
})();
