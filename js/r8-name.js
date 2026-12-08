// ============================================================
//  NAME YOUR STORE
//  • pick a name for your shop; it goes up on the big sign
//  • asked once at the start of a new game, renamed any time
//    from the Decor tab or by clicking the sign
// ============================================================
(function(){
  Object.assign(STR, {
    nm_title: ['🏪 Name your store', '🏪 سمّي محلك'],
    nm_d: ['This goes up on the big sign above your door.', 'هالاسم رح ينحط على اللوحة الكبيرة فوق الباب.'],
    nm_ph: ['e.g. Abu Ali Shatafs', 'مثلاً شطافات أبو علي'],
    nm_save: ['Put it up', 'علّقها'], nm_skip: ['Later', 'بعدين'],
    nm_btn: ['✏️ Rename store', '✏️ غيّر اسم المحل'], nm_now: ['Your store: {n}', 'محلك: {n}'],
    nm_done: ['🏪 New sign: {n}', '🏪 لوحة جديدة: {n}'],
  });
  const MAX = 24;
  const DEFAULT_SIGN = 'SHATAF STORE  ·  شطافة';
  const clean = s => String(s || '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, MAX);
  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  window.storeName = () => (S && S.storeName) || '';

  // ---------- the popup ----------
  function modal(){
    let m = document.getElementById('nameModal');
    if(!m){
      m = document.createElement('div'); m.id = 'nameModal'; m.className = 'modal'; m.innerHTML = '<div class="mbox"></div>';
      document.body.appendChild(m);
      m.addEventListener('click', e => { if(e.target === m) closeName(); });
    }
    return m;
  }
  let wasPaused = false;
  window.openNameStore = () => {
    const m = modal();
    m.querySelector('.mbox').innerHTML = `<h2>${t('nm_title')}</h2><div class="muted">${t('nm_d')}</div>
      <input id="nameInput" class="nmInput" maxlength="${MAX}" autocomplete="off" spellcheck="false" placeholder="${esc(t('nm_ph'))}" value="${esc(storeName())}">
      <div class="nmPreview" id="namePreview"></div>
      <div class="row center"><button class="btn ghost" onclick="closeName()">${t('nm_skip')}</button><button class="btn green" onclick="saveName()">${t('nm_save')}</button></div>`;
    const inp = m.querySelector('#nameInput'), pv = m.querySelector('#namePreview');
    const preview = () => { pv.textContent = clean(inp.value) || DEFAULT_SIGN; };
    inp.addEventListener('input', preview); preview();
    // typing must not trigger the game's hotkeys
    inp.addEventListener('keydown', e => {
      e.stopPropagation();
      if(e.key === 'Enter'){ e.preventDefault(); saveName(); }
      if(e.key === 'Escape'){ e.preventDefault(); closeName(); }
    });
    wasPaused = paused; paused = true;
    m.style.display = 'flex';
    setTimeout(() => { inp.focus(); inp.select(); }, 30);
  };
  window.closeName = () => {
    const m = document.getElementById('nameModal'); if(m) m.style.display = 'none';
    paused = wasPaused;
  };
  window.saveName = () => {
    const inp = document.getElementById('nameInput'); if(!inp) return;
    const n = clean(inp.value);
    S.storeName = n; S.nameAsked = true;
    closeName(); save();
    if(n){ toast(t('nm_done', {n: esc(n)})); try{ Sound.play('cash'); }catch(e){} }
  };

  // ---------- the sign ----------
  function drawSign(){
    const sign = W3.storeSign; if(!sign) return;
    const name = storeName();
    const st = window.SIGN_STYLE ? SIGN_STYLE() : {bg: '#14324f', fg: '#ffffff', font: 'system-ui', logo: '', key: ''};
    sign.set('name|' + name + '|' + st.key, (x, w, h) => {
      x.fillStyle = st.bg; x.fillRect(0, 0, w, h);
      let text = name ? name.toUpperCase() : DEFAULT_SIGN;
      if(st.logo) text = st.logo + '  ' + text + '  ' + st.logo;
      let size = 62;
      x.font = `bold ${size}px ${st.font}`;
      while(size > 30 && x.measureText(text).width > w - 60){ size -= 2; x.font = `bold ${size}px ${st.font}`; }
      x.fillStyle = st.fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 2);
    });
  }

  // ---------- Decor tab card ----------
  const _tabDecor = tabDecor;
  tabDecor = function(){
    const html = _tabDecor.apply(this, arguments);
    const n = storeName();
    return `<div class="card nmCard"><div class="row between"><b>${n ? t('nm_now', {n: esc(n)}) : t('nm_title')}</b>
      <button class="btn gold" onclick="openNameStore()">${t('nm_btn')}</button></div></div>` + html;
  };

  // ---------- click the sign to rename it ----------
  function setupClick(){
    const A = W3.api, sign = W3.storeSign; if(!A || !sign) return;
    const ray = new A.THREE.Raycaster(), v = new A.THREE.Vector2();
    let down = null;
    A.renderer.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
    A.renderer.domElement.addEventListener('pointerup', e => {
      if(!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
      const b = document.body.classList;
      if(['photo', 'walking', 'driving', 'replaying', 'arranging', 'titleUp'].some(c => b.contains(c))) return;
      if(W3.isPlacing && W3.isPlacing()) return;
      const r = A.renderer.domElement.getBoundingClientRect();
      v.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
      ray.setFromCamera(v, A.camera);
      if(ray.intersectObject(sign.mesh, false).length) openNameStore();
    });
  }

  function setup(){
    W3.hooks.push(drawSign); drawSign();
    setupClick();
    // a brand-new game asks once, after the title and the first popups are gone
    if(!S.nameAsked && !S.storeName && S.day === 1 && S.hour < 9 && !S.scen){
      const ask = () => {
        if(S.nameAsked) return;
        const busy = document.body.classList.contains('titleUp') || [...document.querySelectorAll('.modal')].some(m => m.style.display === 'flex');
        if(busy) return setTimeout(ask, 1000);
        S.nameAsked = true; openNameStore();
      };
      setTimeout(ask, 1500);
    }
  }
  const _start = startGame;
  startGame = function(){ _start.apply(this, arguments); try{ setup(); }catch(e){ console.warn('store name', e); } };
})();
