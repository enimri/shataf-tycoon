// ============================================================
//  CINEMA — how light behaves
//  • Rayleigh sky: sunlight scattered by air (blue), haze (glare) and ozone,
//    so noon is blue and sunset is orange because of the physics
//  • ray tracing: reflections on wet streets, floors, glass, paint and metal
//    follow real rays through a tree (BVH) of everything standing in the city
//  • volumetric light: sunbeams cut by shadows, halos round lamps, headlight cones
//  • motion blur when the camera moves
//  • everything is drawn in HDR and finished with ACES tone mapping (js/look.js)
//  Each part has a switch in Settings.
// ============================================================
(function(){
  Object.assign(STR, {
    cin_rt: ['Ray-traced reflections', 'انعكاسات بتتبع الأشعة'], cin_rt_d: ['Streets, floors, glass and metal mirror the city.', 'الشوارع والأرضيات والزجاج والمعدن بتعكس المدينة.'],
    cin_vol: ['Light beams', 'أشعة الضوء'], cin_vol_d: ['Sunbeams, lamp halos and headlight cones.', 'أشعة الشمس وهالات المصابيح وضوء السيارات.'],
    cin_blur: ['Motion blur', 'ضبابية الحركة'], cin_blur_d: ['A soft smear when the camera moves fast.', 'ضبابية خفيفة لما تتحرك الكاميرا بسرعة.'],
  });
  const LOCAL = {
    fr: ['Reflets en ray tracing', 'Les rues, sols, vitres et métaux reflètent la ville.', 'Rayons de lumière', 'Rayons du soleil, halos des lampadaires et faisceaux des phares.', 'Flou de mouvement', 'Un léger flou quand la caméra bouge vite.'],
    tr: ['Işın izlemeli yansımalar', 'Sokaklar, zeminler, cam ve metal şehri yansıtır.', 'Işık huzmeleri', 'Güneş ışınları, lamba haleleri ve far ışıkları.', 'Hareket bulanıklığı', 'Kamera hızlı hareket edince hafif bulanıklık.'],
    de: ['Raytracing-Spiegelungen', 'Straßen, Böden, Glas und Metall spiegeln die Stadt.', 'Lichtstrahlen', 'Sonnenstrahlen, Lichthöfe um Lampen und Scheinwerferkegel.', 'Bewegungsunschärfe', 'Leichte Unschärfe bei schnellen Kamerabewegungen.'],
    ur: ['رے ٹریسنگ عکس', 'سڑکیں، فرش، شیشہ اور دھات شہر کا عکس دکھاتے ہیں۔', 'روشنی کی کرنیں', 'سورج کی کرنیں، لیمپ کے ہالے اور گاڑیوں کی روشنی۔', 'حرکت کا دھندلا پن', 'کیمرا تیزی سے ہلے تو ہلکا سا دھندلا پن۔'],
    id: ['Pantulan ray tracing', 'Jalan, lantai, kaca, dan logam memantulkan kota.', 'Berkas cahaya', 'Sinar matahari, lingkar cahaya lampu, dan sorot lampu mobil.', 'Buram gerakan', 'Sedikit buram saat kamera bergerak cepat.'],
    ms: ['Pantulan surihan sinar', 'Jalan, lantai, kaca dan logam memantulkan bandar.', 'Jalur cahaya', 'Pancaran matahari, halo lampu dan suluhan lampu kereta.', 'Kabur gerakan', 'Sedikit kabur apabila kamera bergerak pantas.'],
    bn: ['রে-ট্রেসড প্রতিফলন', 'রাস্তা, মেঝে, কাচ আর ধাতুতে শহরের প্রতিফলন দেখা যায়।', 'আলোর রশ্মি', 'সূর্যের রশ্মি, বাতির আভা আর গাড়ির হেডলাইটের আলো।', 'মোশন ব্লার', 'ক্যামেরা দ্রুত নড়লে হালকা ঝাপসা ভাব।'],
  };
  for(const l in LOCAL) if(window.LANG_DICT && LANG_DICT[l]) ['cin_rt', 'cin_rt_d', 'cin_vol', 'cin_vol_d', 'cin_blur', 'cin_blur_d'].forEach((k, i) => { LANG_DICT[l][k] = LOCAL[l][i]; });

  const KEY = 'shatafCinema', small = matchMedia('(max-width:700px), (pointer:coarse)').matches, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fx = Object.assign({rt: !small, vol: !small, blur: !small && !still}, (() => { try{ return JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){ return {}; } })());
  const live = {...fx};     // what is running now; a slow device may switch parts off for this session only

  const C = W3.cinema = {
    fx, live, active: () => live.vol || live.blur,
    // called when the game runs slowly: give up the dearest effect first
    stepDown(){ for(const k of ['rt', 'vol', 'blur']) if(live[k]){ live[k] = false; return k; } return null; },
  };
  window.setCinema = (k, on) => {
    fx[k] = live[k] = on; try{ localStorage.setItem(KEY, JSON.stringify(fx)); }catch(e){}
    if(on && W3.wakeGlow) W3.wakeGlow();
    const m = document.getElementById('setModal'); if(m && m.style.display === 'flex') openSettings();
  };

  // ================= Rayleigh sky =================
  const RE = 6360, RA = 6420, BR = [5.8e-3, 13.5e-3, 33.1e-3], BO = [1.04e-3, 3e-3, .14e-3], BM = 5e-3, HR = 8, HM = 1.2, POWER = 17;
  const ozone = h => Math.max(0, 1 - Math.abs(h - 25) / 15);
  // colour of the sky in direction (x, y, z) with the sun at s: march through the air, adding light scattered towards us
  function scatter(x, y, z, s, out){
    y = Math.max(y, .035); const l0 = Math.hypot(x, y, z); x /= l0; y /= l0; z /= l0;
    const oy = RE + .2, b = oy * y, T = -b + Math.sqrt(b * b - oy * oy + RA * RA), N = 12;
    let dR = 0, dM = 0, dO = 0, prev = 0; const r = [0, 0, 0], m = [0, 0, 0];
    for(let i = 0; i < N; i++){
      const t1 = T * ((i + 1) / N) ** 2, dt = t1 - prev, t = prev + dt / 2; prev = t1;
      const px = x * t, py = oy + y * t, pz = z * t, R = Math.hypot(px, py, pz), h = R - RE, hr = Math.exp(-h / HR) * dt, hm = Math.exp(-h / HM) * dt;
      dR += hr; dM += hm; dO += ozone(h) * dt;
      const bb = px * s.x + py * s.y + pz * s.z, L = -bb + Math.sqrt(bb * bb - R * R + RA * RA); let lR = 0, lM = 0, lO = 0;
      for(let j = 0; j < 4; j++){ const u = L * (j + .5) / 4, H = Math.max(0, Math.hypot(px + s.x * u, py + s.y * u, pz + s.z * u) - RE); lR += Math.exp(-H / HR) * L / 4; lM += Math.exp(-H / HM) * L / 4; lO += ozone(H) * L / 4; }
      for(let k = 0; k < 3; k++){ const a = Math.exp(-(BR[k] * (dR + lR) + BM * 1.1 * (dM + lM) + BO[k] * (dO + lO))); r[k] += a * hr; m[k] += a * hm; }
    }
    const mu = x * s.x + y * s.y + z * s.z, g = .76, pR = 3 / (16 * Math.PI) * (1 + mu * mu), pM = 3 / (8 * Math.PI) * ((1 - g * g) * (1 + mu * mu)) / ((2 + g * g) * Math.pow(1 + g * g - 2 * g * mu, 1.5));
    for(let k = 0; k < 3; k++) out[k] = POWER * (r[k] * BR[k] * pR + m[k] * BM * pM);
    return out;
  }
  const SKY_VERT = `
    uniform vec3 sunDir; varying vec3 vDir; varying vec3 vR; varying vec3 vM;
    const float RE = ${RE}., RA = ${RA}.;
    const vec3 BR = vec3(${BR}), BO = vec3(${BO});
    float ozone(float h){ return max(0., 1. - abs(h - 25.) / 15.); }
    void main(){
      vDir = position; vec3 d = normalize(vec3(position.x, max(position.y, .035), position.z)), o = vec3(0., RE + .2, 0.);
      float b = o.y * d.y, T = -b + sqrt(b * b - o.y * o.y + RA * RA), prev = 0., dR = 0., dM = 0., dO = 0.; vR = vec3(0.); vM = vec3(0.);
      for(int i = 0; i < 12; i++){
        float k = float(i + 1) / 12., t1 = T * k * k, dt = t1 - prev, t = prev + dt * .5; prev = t1;
        vec3 p = o + d * t; float R = length(p), h = R - RE, hr = exp(-h / ${HR}.) * dt, hm = exp(-h / ${HM}) * dt;
        dR += hr; dM += hm; dO += ozone(h) * dt;
        float bb = dot(p, sunDir), L = -bb + sqrt(bb * bb - R * R + RA * RA), lR = 0., lM = 0., lO = 0.;
        for(int j = 0; j < 4; j++){ float H = max(0., length(p + sunDir * L * (float(j) + .5) / 4.) - RE); lR += exp(-H / ${HR}.) * L / 4.; lM += exp(-H / ${HM}) * L / 4.; lO += ozone(H) * L / 4.; }
        vec3 a = exp(-(BR * (dR + lR) + ${BM * 1.1} * (dM + lM) + BO * (dO + lO)));
        vR += a * hr; vM += a * hm;
      }
      vR *= BR; vM *= ${BM};
      gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + position * 420., 1.);
    }`;
  const SKY_FRAG = `
    #include <common>
    uniform vec3 sunDir, top, mid; uniform float air; varying vec3 vDir; varying vec3 vR; varying vec3 vM;
    void main(){
      vec3 d = normalize(vDir); float mu = dot(d, sunDir), g = .76;
      float pR = 3. / (16. * PI) * (1. + mu * mu), pM = 3. / (8. * PI) * ((1. - g * g) * (1. + mu * mu)) / ((2. + g * g) * pow(1. + g * g - 2. * g * mu, 1.5));
      vec3 c = mix(mix(mid, top, pow(smoothstep(0., .6, d.y), .8)), ${POWER}. * (vR * pR + vM * pM), air);
      c *= mix(.8, 1., smoothstep(-.1, .02, d.y));
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  function setupSky(A){
    const T = A.THREE, scene = A.scene, sun = new T.Vector3(0, 1, 0), tmp = [0, 0, 0], hz = [0, 0, 0], deep = new T.Color(0x2f6fd6);
    const geo = new T.SphereGeometry(1, 64, 48), p = geo.attributes.position, v = new T.Vector3();
    // more rings near the horizon, where the colour changes fastest
    for(let i = 0; i < p.count; i++){ const y = p.getY(i), ny = Math.sign(y) * Math.pow(Math.abs(y), 1.8), r = Math.hypot(p.getX(i), p.getZ(i)) || 1, k = Math.sqrt(1 - ny * ny) / r; v.set(p.getX(i) * k, ny, p.getZ(i) * k); p.setXYZ(i, v.x, v.y, v.z); }
    const u = {sunDir: {value: sun}, top: {value: new T.Color()}, mid: {value: new T.Color()}, air: {value: 0}};
    const dome = new T.Mesh(geo, new T.ShaderMaterial({side: T.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: u, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG}));
    dome.renderOrder = -10; dome.frustumCulled = false; dome.raycast = () => {}; scene.add(dome);
    let key = '';
    W3.hooks.push(() => {
      const h = S.hour, a = (Math.max(5.5, Math.min(20.5, h)) - 5.5) / 15 * Math.PI, wx = weather();
      sun.set(-170 * Math.cos(a), 5 + 105 * Math.pow(Math.sin(a), 1.7), -140).normalize();        // where the sun disc hangs
      const daylight = Math.max(0, Math.min(1, (h - 4.8) / 1.2, (21 - h) / 1.2));
      u.air.value = daylight * (wx === 'clear' ? 1 : wx === 'rain' ? .12 : 0);
      u.mid.value.copy(scene.fog.color); u.top.value.copy(scene.background).lerp(deep, .35 * daylight * (wx === 'clear' ? 1 : .3));
      // distant buildings fade into the same air
      const k = h.toFixed(1); if(k !== key){ key = k; const n = [0, 0, 0]; for(const [x, z] of [[0, -1], [-.8, -.6], [.8, -.6]]){ scatter(x, .06, z, sun, tmp); for(let i = 0; i < 3; i++) n[i] += tmp[i] / 3; } for(let i = 0; i < 3; i++) hz[i] = Math.min(1, n[i] * .85);
        // sunlight itself reddens on its long way through the air
        const low = Math.pow(1 - Math.sin(a), 2.2); A.sun.color.setRGB(1, .76 - .36 * low, .48 - .36 * low, T.LinearSRGBColorSpace); }
      const f = scene.fog.color, w = u.air.value * .85; f.setRGB(f.r + (hz[0] - f.r) * w, f.g + (hz[1] - f.g) * w, f.b + (hz[2] - f.b) * w, T.LinearSRGBColorSpace);
    });
    // for the reflection picture (js/render3d.js)
    C.sky = (x, y, z, out) => {
      const w = u.air.value, s = Math.min(1, Math.max(0, y) / .6), g = Math.pow(s * s * (3 - 2 * s), .8), m = u.mid.value, t = u.top.value;
      if(w > 0) scatter(x, y, z, sun, out); else out[0] = out[1] = out[2] = 0;
      out[0] = out[0] * w + (m.r + (t.r - m.r) * g) * (1 - w); out[1] = out[1] * w + (m.g + (t.g - m.g) * g) * (1 - w); out[2] = out[2] * w + (m.b + (t.b - m.b) * g) * (1 - w);
      return out;
    };
  }

  // ================= lamps: shared by the beams and the ray tracer =================
  const LAMPS = 10, CONES = 3;
  function setupLamps(A){
    const T = A.THREE; let points = [], spots = [], next = 0; const v = new T.Vector3(), q = new T.Vector3();
    const L = C.lamps = {pos: Array.from({length: LAMPS}, () => new T.Vector4()), col: Array.from({length: LAMPS}, () => new T.Vector3()), n: {value: 0},
      cPos: Array.from({length: CONES}, () => new T.Vector3()), cDir: Array.from({length: CONES}, () => new T.Vector3()), cCol: Array.from({length: CONES}, () => new T.Vector3()), cn: {value: 0}};
    const shown = o => { for(; o; o = o.parent) if(!o.visible) return false; return true; };
    W3.hooks.push((dt, tnow) => {
      if(tnow > next){ next = tnow + 2; points = []; spots = []; A.scene.traverse(o => { if(o.isPointLight) points.push(o); else if(o.isSpotLight) spots.push(o); }); }
      const c = A.controls.target, near = [];
      for(const o of points) if(o.intensity > .05 && shown(o)){ o.getWorldPosition(v); near.push([v.distanceToSquared(c), o, v.x, v.y, v.z]); }
      near.sort((a, b) => a[0] - b[0]); L.n.value = Math.min(LAMPS, near.length);
      for(let i = 0; i < L.n.value; i++){ const [, o, x, y, z] = near[i]; L.pos[i].set(x, y, z, o.distance || 20); L.col[i].set(o.color.r, o.color.g, o.color.b).multiplyScalar(o.intensity); }
      let k = 0;
      for(const o of spots){ if(k >= CONES || o.intensity < .1 || !shown(o)) continue; o.getWorldPosition(L.cPos[k]); o.target.getWorldPosition(q); L.cDir[k].copy(q).sub(L.cPos[k]).normalize(); L.cCol[k].set(o.color.r, o.color.g, o.color.b).multiplyScalar(o.intensity / 12); k++; }
      L.cn.value = k;
    });
  }

  // ================= ray tracing =================
  const TW = 256, TH = 112, MAX_PRIMS = 2600;
  const RT_PARS = `
    uniform highp sampler2D rtTex; uniform int rtNodes, rtPrims; uniform vec3 rtSunDir, rtSunCol, rtAmb; uniform float rtNight;
    uniform vec4 rtLamp[${LAMPS}]; uniform vec3 rtLampCol[${LAMPS}]; uniform int rtLamps;
    vec4 rtF(int i){ return texelFetch(rtTex, ivec2(i & ${TW - 1}, i >> 8), 0); }
    // nearest thing the ray (ro, rd) meets within tmax; the tree is stored in walking order, so a miss just skips ahead
    float rtTrace(vec3 ro, vec3 rd, float tmax, int steps, out int id, out vec3 nrm){
      vec3 inv = 1. / (rd + vec3(1e-6)); float best = tmax; id = -1; nrm = vec3(0., 1., 0.); int i = 0;
      for(int s = 0; s < steps && i < rtNodes; s++){
        vec4 a = rtF(i * 2), b = rtF(i * 2 + 1);
        vec3 t0 = (a.xyz - ro) * inv, t1 = (b.xyz - ro) * inv, lo = min(t0, t1), hi = max(t0, t1);
        float tn = max(max(lo.x, lo.y), lo.z), tf = min(min(hi.x, hi.y), hi.z);
        if(tf < max(tn, 0.) || tn > best){ i = int(a.w); continue; }
        if(b.w >= 0.){
          int p = rtPrims + int(b.w) * 5; vec4 r0 = rtF(p), r1 = rtF(p + 1), r2 = rtF(p + 2); float type = rtF(p + 3).w;
          vec4 o4 = vec4(ro, 1.); vec3 o = vec3(dot(r0, o4), dot(r1, o4), dot(r2, o4)), d = vec3(dot(r0.xyz, rd), dot(r1.xyz, rd), dot(r2.xyz, rd)), n; float t = -1.;
          if(type > .5 && type < 1.5){ float A = dot(d, d), B = dot(o, d), D = B * B - A * (dot(o, o) - 1.); if(D > 0.){ t = (-B - sqrt(D)) / A; n = o + d * t; } }
          else { vec3 iv = 1. / (d + vec3(1e-7)), x0 = (-1. - o) * iv, x1 = (1. - o) * iv, l = min(x0, x1), h = max(x0, x1); float n0 = max(max(l.x, l.y), l.z), f0 = min(min(h.x, h.y), h.z);
            if(f0 > n0){ t = n0; n = -sign(d) * step(l.yzx, l.xyz) * step(l.zxy, l.xyz); } }
          if(t > .01 && t < best){ best = t; id = p; nrm = normalize(r0.xyz * n.x + r1.xyz * n.y + r2.xyz * n.z); }
        }
        i++;
      }
      return best;
    }
    // light leaving the point a reflected ray hit: a second ray towards the sun decides whether it is in shadow
    vec4 rtReflect(vec3 ro, vec3 rd){
      int id; vec3 n; float t = rtTrace(ro, rd, 90., 220, id, n);
      if(id < 0) return vec4(0.);
      vec3 p = ro + rd * t, col = rtF(id + 3).rgb, sum = rtAmb * (.6 + .4 * n.y); vec4 em = rtF(id + 4); float sun = dot(n, rtSunDir);
      if(sun > 0. && rtSunCol.r > .02){ int s; vec3 sn; rtTrace(p + n * .03, rtSunDir, 60., 90, s, sn); if(s < 0) sum += rtSunCol * sun; }
      for(int i = 0; i < ${LAMPS}; i++){ if(i >= rtLamps) break; vec3 l = rtLamp[i].xyz - p; float d = length(l); sum += rtLampCol[i] * max(0., dot(n, l) / d) * max(0., 1. - d / rtLamp[i].w) / max(1., d) * .32; }
      vec3 c = col * sum + em.rgb;
      if(em.w > .5 && abs(n.y) < .5){ vec2 g = vec2(p.x + p.z, p.y) * vec2(1.1, .66), k = floor(g), f = fract(g); c += rtNight * step(.45, fract(sin(dot(k, vec2(12.99, 78.23))) * 43758.5)) * step(.25, f.x) * step(f.x, .75) * step(.25, f.y) * step(f.y, .75) * vec3(1., .8, .45); }
      return vec4(c, 1. - smoothstep(55., 90., t));
    }`;
  const RT_MAIN = `
    #ifdef USE_ENVMAP
    if(rtNodes > 0){
      #ifdef USE_CLEARCOAT
        float rtRough = material.clearcoatRoughness;
      #else
        float rtRough = material.roughness;
      #endif
      float rtW = 1. - smoothstep(.32, .62, rtRough);
      if(rtW > .02){
        vec3 rtN = inverseTransformDirection(normalize(mix(nonPerturbedNormal, normal, .3)), viewMatrix), rtV = inverseTransformDirection(-geometryViewDir, viewMatrix);
        vec3 rtP = cameraPosition + inverseTransformDirection(-vViewPosition, viewMatrix) * length(vViewPosition);
        vec3 rtD = reflect(rtV, rtN);
        if(dot(rtD, rtN) > 0.){
          vec4 rtH = rtReflect(rtP + rtN * .02, rtD); rtW *= rtH.a;
          radiance = mix(radiance, rtH.rgb, rtW);
          #ifdef USE_CLEARCOAT
            clearcoatRadiance = mix(clearcoatRadiance, rtH.rgb, rtW);
          #endif
        }
      }
    }
    #endif`;
  function setupRays(A){
    const T = A.THREE, data = new Float32Array(TW * TH * 4), tex = new T.DataTexture(data, TW, TH, T.RGBAFormat, T.FloatType);
    const U = {rtTex: {value: tex}, rtNodes: {value: 0}, rtPrims: {value: 0}, rtSunDir: {value: new T.Vector3()}, rtSunCol: {value: new T.Vector3()}, rtAmb: {value: new T.Vector3()}, rtNight: {value: 0},
      rtLamp: {value: C.lamps.pos}, rtLampCol: {value: C.lamps.col}, rtLamps: C.lamps.n};
    const patched = new Set();
    function patch(m, glass){
      if(!m || patched.has(m)) return; patched.add(m);
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, U);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + RT_PARS).replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n' + RT_MAIN);
        // a pane must be able to show its reflection even though it is nearly invisible
        if(glass) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a = clamp(diffuseColor.a + max(max(totalSpecular.r, totalSpecular.g), totalSpecular.b), 0., 1.);\n#include <opaque_fragment>');
      };
      m.customProgramCacheKey = () => 'rt' + (glass ? 'g' : ''); m.needsUpdate = true;
    }
    const targets = () => { for(const m of W3.streetMats || []) patch(m); patch(A.storeFloor.material); for(const [m] of W3.shinyMats || []) patch(m, m.transparent); };

    // ---------- the tree ----------
    const n6 = MAX_PRIMS * 6, bb = new Float32Array(n6), order = new Int32Array(MAX_PRIMS), M = new T.Matrix4(), B = new T.Matrix4(), I = new T.Matrix4();
    let node = 0;
    function build(lo, hi){
      const me = node++, o = me * 8; let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9, a0 = 1e9, b0 = 1e9, c0 = 1e9, a1 = -1e9, b1 = -1e9, c1 = -1e9;
      for(let i = lo; i < hi; i++){
        const k = order[i] * 6, ax = bb[k], ay = bb[k + 1], az = bb[k + 2], bx = bb[k + 3], by = bb[k + 4], bz = bb[k + 5], cx = ax + bx, cy = ay + by, cz = az + bz;
        if(ax < x0) x0 = ax; if(ay < y0) y0 = ay; if(az < z0) z0 = az; if(bx > x1) x1 = bx; if(by > y1) y1 = by; if(bz > z1) z1 = bz;
        if(cx < a0) a0 = cx; if(cx > a1) a1 = cx; if(cy < b0) b0 = cy; if(cy > b1) b1 = cy; if(cz < c0) c0 = cz; if(cz > c1) c1 = cz;
      }
      data[o] = x0; data[o + 1] = y0; data[o + 2] = z0; data[o + 4] = x1; data[o + 5] = y1; data[o + 6] = z1;
      if(hi - lo === 1) data[o + 7] = order[lo];
      else {
        data[o + 7] = -1;
        const ex = a1 - a0, ey = b1 - b0, ez = c1 - c0, ax = ex >= ey && ex >= ez ? 0 : ey >= ez ? 1 : 2, cut = ax === 0 ? (a0 + a1) / 2 : ax === 1 ? (b0 + b1) / 2 : (c0 + c1) / 2;
        let i = lo, j = hi - 1;
        while(i <= j){ const k = order[i] * 6; if(bb[k + ax] + bb[k + ax + 3] < cut) i++; else { const t = order[i]; order[i] = order[j]; order[j] = t; j--; } }
        if(i === lo || i === hi) i = (lo + hi) >> 1;
        build(lo, i); build(i, hi);
      }
      data[o + 3] = node;       // where to go on when this box is missed
    }
    const prim = new Float32Array(MAX_PRIMS * 20); let count = 0;
    function add(o, geo, sc){
      if(count >= MAX_PRIMS) return;
      const m = o.material; if(patched.has(m) && !m.clearcoat && m.metalness < .5) return;    // streets and panes do the mirroring, they are not mirrored
      if(!geo.boundingBox) geo.computeBoundingBox();
      const b = geo.boundingBox, sx = sc ? sc[0] : 1, sy = sc ? sc[1] : 1, sz = sc ? sc[2] : 1;
      const hx = Math.max(.004, (b.max.x - b.min.x) / 2 * sx), hy = Math.max(.004, (b.max.y - b.min.y) / 2 * sy), hz = Math.max(.004, (b.max.z - b.min.z) / 2 * sz);
      M.copy(o.matrixWorld).multiply(B.makeScale(hx, hy, hz).setPosition((b.max.x + b.min.x) / 2 * sx, (b.max.y + b.min.y) / 2 * sy, (b.max.z + b.min.z) / 2 * sz));
      const e = M.elements, ex = Math.abs(e[0]) + Math.abs(e[4]) + Math.abs(e[8]), ey = Math.abs(e[1]) + Math.abs(e[5]) + Math.abs(e[9]), ez = Math.abs(e[2]) + Math.abs(e[6]) + Math.abs(e[10]);
      if(Math.max(ex, ey, ez) < .1 || ex > 45 || ez > 45) return;       // eyes and buttons, and the ground itself
      const k = count * 6, q = count * 20; bb[k] = e[12] - ex; bb[k + 1] = e[13] - ey; bb[k + 2] = e[14] - ez; bb[k + 3] = e[12] + ex; bb[k + 4] = e[13] + ey; bb[k + 5] = e[14] + ez;
      const r = I.copy(M).invert().elements;
      for(let a = 0; a < 3; a++) for(let c = 0; c < 4; c++) prim[q + a * 4 + c] = r[c * 4 + a];
      const col = m.color, em = m.emissive, ei = em ? m.emissiveIntensity : 0, avg = m.map ? .6 : 1;
      if(col){ prim[q + 12] = col.r * avg; prim[q + 13] = col.g * avg; prim[q + 14] = col.b * avg; }
      if(m.map && m.userData.avg){ prim[q + 12] = m.userData.avg[0]; prim[q + 13] = m.userData.avg[1]; prim[q + 14] = m.userData.avg[2]; }
      prim[q + 15] = geo.type === 'SphereGeometry' && geo.parameters.thetaLength > 3 || geo.type === 'IcosahedronGeometry' ? 1 : 0;
      prim[q + 16] = em ? em.r * ei : 0; prim[q + 17] = em ? em.g * ei : 0; prim[q + 18] = em ? em.b * ei : 0; prim[q + 19] = ey > 2.9 && e[14] < -30 ? 1 : 0;
      order[count] = count; count++;
    }
    let last = 0;
    C.rays = {count: () => count, nodes: () => node};
    W3.hooks.push(() => {
      if(!live.rt || !W3.instancing || !W3.instancing.on){ U.rtNodes.value = 0; return; }
      if(!patched.size) targets();
      const now = performance.now(), dk = A.darkness(S.hour);
      U.rtSunDir.value.copy(A.sun.position).sub(A.sun.target.position).normalize();
      const si = A.sun.intensity / Math.PI; U.rtSunCol.value.set(A.sun.color.r * si, A.sun.color.g * si, A.sun.color.b * si); U.rtNight.value = dk;
      const f = A.scene.fog.color; U.rtAmb.value.set(f.r, f.g, f.b).multiplyScalar(.4).addScalar(.03);
      if(now - last < 45) return;       // about 20 times a second is plenty
      last = now; count = 0; node = 0;
      W3.instancing.each(add);
      if(!count){ U.rtNodes.value = 0; return; }
      build(0, count);
      const at = node * 2; data.set(prim.subarray(0, count * 20), at * 4);
      U.rtNodes.value = node; U.rtPrims.value = at; tex.needsUpdate = true;
    });
  }

  // ================= HDR scene pass: volumetric light and motion blur =================
  const QUAD = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }';
  const VOL_FRAG = `
    #include <packing>
    uniform highp sampler2D tDepth; uniform sampler2D tShadow; uniform mat4 invVP, shadowM; uniform vec3 eye, sunDir, sunCol; uniform float hasShadow, haze;
    uniform vec4 lamp[${LAMPS}]; uniform vec3 lampCol[${LAMPS}]; uniform int lamps; uniform vec3 cPos[${CONES}], cDir[${CONES}], cCol[${CONES}]; uniform int cones; varying vec2 vUv;
    float noise(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
    void main(){
      vec4 h = invVP * vec4(vUv * 2. - 1., texture2D(tDepth, vUv).r * 2. - 1., 1.); vec3 ray = h.xyz / h.w - eye; float len = min(length(ray), 170.); vec3 rd = normalize(ray), sum = vec3(0.); float jit = noise(gl_FragCoord.xy);
      // sunbeams: walk along the view ray near the ground and ask the shadow map whether each spot sees the sun
      if(hasShadow > .5 && sunCol.r > .01){
        float y0 = (14. - eye.y) / rd.y, y1 = -eye.y / rd.y, a = eye.y > 14. ? (rd.y < 0. ? y0 : 1e9) : 0., b = min(len, rd.y < 0. ? y1 : eye.y < 14. ? y0 : 1e9);
        if(b > a){
          float st = (b - a) / 24., mu = dot(rd, sunDir), g = .55, ph = (1. - g * g) / pow(1. + g * g - 2. * g * mu, 1.5) * .3 + .7, lit = 0.;
          for(int i = 0; i < 24; i++){
            vec3 p = eye + rd * (a + st * (float(i) + jit)); vec4 s = shadowM * vec4(p, 1.); vec3 c = s.xyz / s.w;
            float v = 1.; if(c.x > 0. && c.x < 1. && c.y > 0. && c.y < 1. && c.z < 1.) v = step(c.z - .001, unpackRGBAToDepth(texture2D(tShadow, c.xy)));
            lit += v * exp(-max(p.y, 0.) * .14) * st;
          }
          sum += sunCol * lit * ph * haze;
        }
      }
      // lamp halos: the light a point lamp scatters along a ray has an exact answer
      for(int i = 0; i < ${LAMPS}; i++){ if(i >= lamps) break;
        vec3 q = eye - lamp[i].xyz; float b = dot(rd, q), s = 1. / sqrt(max(.04, dot(q, q) - b * b)); sum += lampCol[i] * s * (atan((len + b) * s) - atan(b * s)) * haze * .55; }
      // headlight cones
      for(int i = 0; i < ${CONES}; i++){ if(i >= cones) break;
        vec3 q = eye - cPos[i]; float R = 11., b = dot(rd, q), D = b * b - dot(q, q) + R * R; if(D <= 0.) continue; float s = sqrt(D), a = max(0., -b - s), e = min(len, -b + s); if(e <= a) continue;
        float st = (e - a) / 14.; for(int j = 0; j < 14; j++){ vec3 v = eye + rd * (a + st * (float(j) + jit)) - cPos[i]; float d = length(v), c = dot(v / d, cDir[i]); sum += cCol[i] * smoothstep(.88, .97, c) / (1. + d * d * .12) * (1. - d / R) * st * haze * 9.; } }
      gl_FragColor = vec4(sum, 1.);
    }`;
  const MIX_FRAG = `
    uniform sampler2D tColor, tVol; uniform highp sampler2D tDepth; uniform mat4 invVP, prevVP; uniform float blur, vol; uniform vec2 px; varying vec2 vUv;
    void main(){
      vec3 c = texture2D(tColor, vUv).rgb;
      if(blur > 0.){
        // where was this spot on the screen one frame ago?
        vec4 h = invVP * vec4(vUv * 2. - 1., texture2D(tDepth, vUv).r * 2. - 1., 1.), o = prevVP * vec4(h.xyz / h.w, 1.);
        vec2 v = o.w > 0. ? (vUv - (o.xy / o.w * .5 + .5)) * blur : vec2(0.); float l = length(v); if(l > .03) v *= .03 / l;
        if(l > .0008){ float n = 1.; for(int i = 1; i < 9; i++){ vec2 p = vUv - v * (float(i) / 8. - .5); if(p.x >= 0. && p.y >= 0. && p.x <= 1. && p.y <= 1.){ c += min(texture2D(tColor, p).rgb, vec3(8.)); n++; } } c /= n; }
      }
      if(vol > 0.) c += (texture2D(tVol, vUv).rgb * 2. + texture2D(tVol, vUv + vec2(px.x, px.y)).rgb + texture2D(tVol, vUv + vec2(-px.x, px.y)).rgb + texture2D(tVol, vUv + vec2(px.x, -px.y)).rgb + texture2D(tVol, vUv - px).rgb) / 6. * vol;
      gl_FragColor = vec4(c, 1.);
    }`;
  C.makeScenePass = (A, Pass, FullScreenQuad) => {
    const T = A.THREE, invVP = new T.Matrix4(), VP = new T.Matrix4(), prevVP = new T.Matrix4(), L = C.lamps; let fresh = true, lastT = 0;
    const depth = new T.DepthTexture(4, 4, T.UnsignedIntType);
    const sceneRT = new T.WebGLRenderTarget(4, 4, {type: T.HalfFloatType, samples: 4, depthTexture: depth}), volRT = new T.WebGLRenderTarget(2, 2, {type: T.HalfFloatType, depthBuffer: false});
    const mk = (fragmentShader, uniforms) => new FullScreenQuad(new T.ShaderMaterial({vertexShader: QUAD, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false}));
    const vq = mk(VOL_FRAG, {tDepth: {value: depth}, tShadow: {value: null}, invVP: {value: invVP}, shadowM: {value: A.sun.shadow.matrix}, eye: {value: A.camera.position}, sunDir: {value: new T.Vector3()}, sunCol: {value: new T.Vector3()}, hasShadow: {value: 0}, haze: {value: 0},
      lamp: {value: L.pos}, lampCol: {value: L.col}, lamps: L.n, cPos: {value: L.cPos}, cDir: {value: L.cDir}, cCol: {value: L.cCol}, cones: L.cn});
    const mq = mk(MIX_FRAG, {tColor: {value: sceneRT.texture}, tVol: {value: volRT.texture}, tDepth: {value: depth}, invVP: {value: invVP}, prevVP: {value: prevVP}, blur: {value: 0}, vol: {value: 0}, px: {value: new T.Vector2()}});
    class ScenePass extends Pass {
      constructor(){ super(); this.needsSwap = false; }
      setSize(w, h){ sceneRT.setSize(w, h); volRT.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1)); mq.material.uniforms.px.value.set(1 / w, 1 / h); fresh = true; }
      render(R, write, read){
        R.setRenderTarget(sceneRT); R.clear(); R.render(A.scene, A.camera);
        VP.multiplyMatrices(A.camera.projectionMatrix, A.camera.matrixWorldInverse); invVP.copy(VP).invert();
        const u = vq.material.uniforms, m = mq.material.uniforms, sm = A.sun.shadow.map, now = performance.now(), dt = now - lastT; lastT = now;
        m.vol.value = live.vol ? 1 : 0;
        if(live.vol){
          const wx = weather(), i = A.sun.intensity * .3, low = 1 - Math.min(1, Math.abs(S.hour - 13) / 7);     // beams are strongest when the sun is low
          u.tShadow.value = sm ? sm.texture : null; u.hasShadow.value = sm ? 1 : 0; u.haze.value = wx === 'clear' ? .0045 : wx === 'rain' ? .008 : .012;
          u.sunDir.value.copy(A.sun.position).sub(A.sun.target.position).normalize(); u.sunCol.value.set(A.sun.color.r, A.sun.color.g, A.sun.color.b).multiplyScalar(i * (1.1 - .85 * low));
          R.setRenderTarget(volRT); vq.render(R);
        }
        // a 1/60 s frame gets half a frame of blur, however fast the game is running
        m.blur.value = live.blur && !fresh && dt < 120 ? .5 * Math.min(2, 16.7 / Math.max(4, dt)) : 0;
        R.setRenderTarget(read); mq.render(R);
        prevVP.copy(VP); fresh = false;
      }
    }
    return new ScenePass();
  };

  // ================= settings =================
  const _open = openSettings;
  openSettings = function(){
    _open.apply(this, arguments);
    const box = document.querySelector('#setModal > div'); if(!box || box.querySelector('.cinRow')) return;
    const row = document.createElement('div'); row.className = 'card cinRow';
    row.innerHTML = ['rt', 'vol', 'blur'].map((k, i) => `${i ? '<hr style="opacity:.15">' : ''}<div class="row between"><b>${{rt: '🪞', vol: '🔦', blur: '💨'}[k]} ${t('cin_' + k)}</b><button class="btn ${fx[k] ? 'green' : 'ghost'} small2" aria-label="${t('cin_' + k)}" onclick="setCinema('${k}',${!fx[k]})">${t(fx[k] ? 'on' : 'off')}</button></div><div class="muted">${t('cin_' + k + '_d')}</div>`).join('');
    const g = box.querySelector('.gfxRow'); if(g) g.after(row); else box.insertBefore(row, box.lastElementChild);
  };

  const _start = startGame;
  startGame = function(){
    _start.apply(this, arguments);
    const A = W3.api;
    for(const f of [setupSky, setupLamps, setupRays]) try{ f(A); }catch(e){ console.warn('cinema', e); }
  };
})();
