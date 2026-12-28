// ============================================================
//  LOOK — one art style for the 3D city
//  ACES filmic tone mapping, a warmer sun with deeper shadows (the sky is in js/cinema.js),
//  a sand-and-terracotta skyline, and a soft glow on lights at night.
//  Runs once after the world is built; touches only how things are drawn.
// ============================================================
(function(){
  const GFX_KEY = 'shatafGlow';
  const smallScreen = () => matchMedia('(max-width:700px), (pointer:coarse)').matches;
  const glowWanted = () => { const v = localStorage.getItem(GFX_KEY); return v === null ? !smallScreen() : v === '1'; };

  Object.assign(STR, {
    gfx_glow: ['Glow effects', 'تأثيرات التوهج'],
    gfx_glow_d: ['Soft glow on lights and signs. Turn off on slow devices.', 'توهج ناعم على الأضواء واللوحات. أطفئه على الأجهزة البطيئة.'],
  });

  // skyline colours: warm Gulf-city sand, terracotta, cream, sea-glass
  const SKYLINE = ['#e9d6b0', '#d89f78', '#f1e4cc', '#9fcac0', '#e2b48f', '#a9c4e3', '#efcf9a', '#d7c2a8'];
  const OLD_GREYS = ['9fb3c4', 'aebfcd', '8fa5b8', 'b8c4ce'];

  function styleWorld(){
    const A = W3.api, T = A.THREE, R = A.renderer;

    // ---------- tone mapping & light ----------
    R.toneMapping = T.ACESFilmicToneMapping;
    R.toneMappingExposure = 1.25;
    A.sun.color.set('#ffe2b8');
    A.sun.shadow.normalBias = .02;
    A.hemi.color.set('#cfe6ff'); A.hemi.groundColor.set('#6b5a48');
    // the world sets these every frame; scale them so shadows read clearly
    const scaled = (light, k) => {
      let v = light.intensity;
      Object.defineProperty(light, 'intensity', {configurable: true, get(){ return v; }, set(x){ v = x * k; }});
      light.intensity = v;
    };
    scaled(A.hemi, .62);
    scaled(A.sun, 1.2);
    A.ground.material = new T.MeshStandardMaterial({color: '#a3b46a', roughness: 1});

    // ---------- skyline: palette + rooftop trim ----------
    const towers = [];
    A.scene.traverse(o => {
      if(o.isMesh && o.geometry.type === 'BoxGeometry' && o.material && o.material.color && !o.material.map &&
         OLD_GREYS.includes(o.material.color.getHexString()) && o.position.z < -30) towers.push(o);
    });
    towers.forEach((b, i) => {
      const c = SKYLINE[(i * 5) % SKYLINE.length], p = b.geometry.parameters;
      b.material = new T.MeshStandardMaterial({color: c, roughness: .85});
      const trim = new T.Mesh(new T.BoxGeometry(p.width + .4, .6, p.depth + .4), new T.MeshStandardMaterial({color: new T.Color(c).multiplyScalar(.72), roughness: .9}));
      trim.position.set(b.position.x, b.position.y + p.height / 2 + .3, b.position.z);
      A.scene.add(trim);
    });

    // big unlit picture panels (the billboard, posters) are pure white-ish at full
    // brightness; at night the glow turns them into a white blur, so dim them after dark
    const panels = [];
    A.scene.traverse(o => {
      const m = o.material;
      if(o.isMesh && m && m.isMeshBasicMaterial && m.map && m.map.isCanvasTexture && o.geometry.type === 'PlaneGeometry'){
        const p = o.geometry.parameters; if(p.width * p.height >= 12) panels.push(m);
      }
    });
    // drawn through the HDR pipeline, signs need a little emission to stay as white as they were painted
    W3.hooks.push(() => {
      const dk = A.darkness(S.hour), lift = glow && glow.used ? 1.5 - .5 * dk : 1, k = lift * (1 - .38 * dk);
      for(const m of W3.labelMats) m.color.setScalar(lift * (1 - dk * (.05 + .6 * (m.userData.white || 0))));
      panels.forEach(m => m.color.setScalar(k));
    });

    // force every material to pick up the new tone mapping
    A.scene.traverse(o => { if(o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.needsUpdate = true; }); });

    setupGlow(A);
  }

  // ---------- glow (bloom) — loaded only when switched on ----------
  let glow = null, busy = false, glowCapped = false;
  async function setupGlow(A){
    if(glow || busy || !(glowWanted() || (W3.cinema && W3.cinema.active()))) return;
    busy = true;
    const T = A.THREE, R = A.renderer;
    try{
      const [{EffectComposer}, {RenderPass}, {Pass, FullScreenQuad}, {UnrealBloomPass}, {OutputPass}] = await Promise.all(
        ['postprocessing/EffectComposer.js', 'postprocessing/RenderPass.js', 'postprocessing/Pass.js', 'postprocessing/UnrealBloomPass.js', 'postprocessing/OutputPass.js']
          .map(p => import('three/addons/' + p)));
      const size = R.getSize(new T.Vector2());
      const comp = new EffectComposer(R); comp.setPixelRatio(R.getPixelRatio()); comp.setSize(size.x, size.y);
      comp.addPass(W3.cinema ? W3.cinema.makeScenePass(A, Pass, FullScreenQuad) : new RenderPass(A.scene, A.camera));
      const bloom = new UnrealBloomPass(new T.Vector2(size.x, size.y), .5, .5, .9); comp.addPass(bloom);
      // no single light may flood the picture: whatever feeds the glow is capped at the same brightness
      const hp = bloom.materialHighPassFilter;
      hp.fragmentShader = hp.fragmentShader.replace('gl_FragColor = mix( outputColor, texel, alpha );', 'texel.rgb *= min( 1.0, 1.5 / max( v, 0.0001 ) ); gl_FragColor = mix( outputColor, texel, alpha );');
      glowCapped = hp.fragmentShader.includes('1.5 / max');
      // the blur doesn't need full resolution: half size looks the same and costs a quarter
      const bloomSize = bloom.setSize.bind(bloom); bloom.setSize = (w, h) => bloomSize(Math.max(1, w >> 1), Math.max(1, h >> 1));
      comp.addPass(new OutputPass());
      comp.setSize(size.x, size.y);
      // the world calls renderer.render(); route that through the composer
      const raw = R.render.bind(R); let inner = false;
      R.render = (s, c) => {
        // by day the glow is barely visible: without other effects, skip the extra passes. Other scenes (reflections) never use them
        const cin = W3.cinema && W3.cinema.active();
        if(s !== A.scene || inner || !glow || !((glow.on && glow.night) || cin)){ if(s === A.scene && glow && !inner) glow.used = false; return raw(s, c); }
        glow.used = true; bloom.enabled = glow.on && glow.night;
        inner = true; try{ comp.render(); } finally{ inner = false; }
      };
      addEventListener('resize', () => { const v = R.getSize(new T.Vector2()); comp.setPixelRatio(R.getPixelRatio()); comp.setSize(v.x, v.y); });
      // faint by day, stronger at night
      W3.hooks.push(() => { const dk = A.darkness(S.hour); glow.night = dk > .15; bloom.strength = .36 * dk + .1; bloom.threshold = 1 - .15 * dk; });
      if(!glowCapped) console.warn('glow cap not applied');
      glow = {on: glowWanted(), night: false, used: false, comp, bloom};
    }catch(e){ console.warn('glow unavailable', e); }
    busy = false;
  }
  W3.wakeGlow = () => { if(W3.api) setupGlow(W3.api); };
  window.setGlow = on => {
    localStorage.setItem(GFX_KEY, on ? '1' : '0');
    if(glow) glow.on = on; else if(on && W3.api) setupGlow(W3.api);
    if(typeof openSettings === 'function' && document.getElementById('setModal') && document.getElementById('setModal').style.display === 'flex') openSettings();
  };

  // ---------- frame-rate guard ----------
  // if the game keeps running slowly, quietly step quality down: glow off first,
  // then a sharper-but-lighter resolution on high-DPI screens
  function perfGuard(A){
    const R = A.renderer; let acc = 0, frames = 0, slow = 0, step = 0, last = performance.now();
    W3.hooks.push(() => {
      const now = performance.now(), dt = now - last; last = now;
      if(document.hidden || dt > 250 || document.body.classList.contains('titleUp')){ acc = frames = 0; return; }
      acc += dt; frames++;
      if(acc < 2000) return;
      const fps = frames * 1000 / acc; acc = frames = 0;
      slow = fps < 42 ? slow + 1 : 0;
      if(slow < 2) return;           // 4 seconds in a row
      slow = 0;
      const cut = W3.cinema && W3.cinema.stepDown(); if(cut){ console.info('perf: ' + cut + ' off (' + fps.toFixed(0) + ' fps)'); return; }
      if(step === 0 && glow && glow.on){ step = 1; glow.on = false; console.info('perf: glow off (' + fps.toFixed(0) + ' fps)'); return; }
      const pr = R.getPixelRatio();
      if(pr > 1){ step = 2; R.setPixelRatio(Math.max(1, pr - .5)); dispatchEvent(new Event('resize')); console.info('perf: pixel ratio ' + R.getPixelRatio()); }
    });
  }

  // glow switch in Settings
  const _openSettingsLook = openSettings;
  openSettings = function(){
    _openSettingsLook.apply(this, arguments);
    const box = document.querySelector('#setModal > div'); if(!box || box.querySelector('.gfxRow')) return;
    const on = glowWanted();
    const row = document.createElement('div'); row.className = 'card gfxRow';
    row.innerHTML = `<div class="row between"><b>✨ ${t('gfx_glow')}</b><button class="btn ${on ? 'green' : 'ghost'} small2" onclick="setGlow(${!on})">${t(on ? 'on' : 'off')}</button></div><div class="muted">${t('gfx_glow_d')}</div>`;
    const anchor = box.querySelector('.shareRow') || box.lastElementChild;
    box.insertBefore(row, anchor);
  };

  // run after the world exists
  const _startLook = startGame;
  startGame = function(){ _startLook.apply(this, arguments); try{ styleWorld(); perfGuard(W3.api); }catch(e){ console.warn('look', e); } };
})();
