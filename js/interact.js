// ============================================================
//  INTERACT — play in the world, not just in menus
//  • hover a building: gold outline + name; click: camera flies there and
//    its panel opens (store, factories, rival, museum, port, metro …)
//  • click a worker or a passer-by: a small info card follows them
//  • warning markers float above buildings that need you (out of stock,
//    strike, power cut, full warehouse, no cash) — click to fix
// ============================================================
(function(){
  Object.assign(STR, {
    ia_click: ['Click to manage', 'اضغط للإدارة'], ia_customer: ['Customer', 'زبون'], ia_wants: ['Wants {n}× {p}', 'بدّه {n}× {p}'],
    ia_patience: ['Patience', 'الصبر'], ia_inline: ['Waiting in line', 'واقف بالدور'], ia_walking: ['Walking by', 'ماشي بالشارع'],
    ia_shopping: ['Shopping', 'عم يتسوّق'], ia_leaving: ['Leaving', 'طالع'], ia_worker: ['Worker', 'عامل'], ia_level: ['Level {l}', 'مستوى {l}'],
    ia_manage: ['Manage factory', 'إدارة المصنع'], ia_oos: ['Out of stock', 'خلص المخزون'], ia_plumber: ['Plumber', 'سبّاك'],
    ia_tourist: ['Tourist', 'سائح'], ia_fan: ['Football fan', 'مشجّع كورة'], ia_store: ['Your store', 'محلّك'], ia_strike_short: ['Strike!', 'إضراب!'],
  });

  // camera views → the tab that manages that place
  const VIEW_TAB = {rival: 'rival', rivals2: 'rival', museum: 'museum', port: 'events', metro: 'events', hammam: 'ventures', rocket: 'ventures',
    tv: 'ventures', villa: 'ventures', dubai: 'export', souq: 'city', mall: 'city', airport: 'city', tower: 'city', street2: 'city'};

  function setup(){
    const A = W3.api, T = A.THREE, scene = A.scene, dom = A.renderer.domElement, body = document.body;
    const FW = FACTORY_W / 20;
    const factoryX = i => X(FACTORY_X[i]);
    if(!W3.VIEWS.f2) W3.VIEWS.f2 = {pos: [factoryX(1) + FW / 2, 15, 13], target: [factoryX(1) + FW / 2, 1, -6]};

    // when the side panel is open on a wide screen, slide the picture over so
    // what you clicked sits in the middle of the part you can still see
    let shift = 0;
    W3.hooks.push(() => {
      const cam = A.camera, sp = document.getElementById('sidePanel');
      const open = sp && body.classList.contains('panelOpen');
      if(!open && shift === 0) return;
      const w = dom.clientWidth, h = dom.clientHeight;
      let want = 0;
      if(open && innerWidth > 700 && !blocked()){
        const pw = Math.min(sp.offsetWidth + 16, w * .5);
        want = (document.dir === 'rtl' || document.documentElement.dir === 'rtl' ? -1 : 1) * pw / 2;
      }
      if(want === shift && (shift === 0 || (cam.view && cam.view.fullWidth === w && cam.view.fullHeight === h))) return;
      shift += (want - shift) * .12; if(Math.abs(want - shift) < .5) shift = want;
      if(shift === 0) cam.clearViewOffset();
      else cam.setViewOffset(w, h, shift, 0, w, h);
    });

    let removing = false;
    if(W3.setRemoving){ const _sr = W3.setRemoving; W3.setRemoving = v => { removing = !!v; return _sr(v); }; }
    const blocked = () => (W3.isPlacing && W3.isPlacing()) || removing || W3.walking ||
      ['photo', 'driving', 'walking', 'replaying', 'titleUp', 'arranging'].some(c => body.classList.contains(c));

    // ---------- picking ----------
    const ray = new T.Raycaster(), mouse = new T.Vector2(), bb = new T.Box3(), v3 = new T.Vector3();
    const topLevel = o => { while(o.parent && o.parent !== scene) o = o.parent; return o; };
    const visibleChain = o => { for(; o; o = o.parent) if(!o.visible) return false; return true; };
    // makePersonMesh() gives every person legs and arms to animate
    const isPerson = g => !!(g.isGroup && g.userData.legs && g.userData.arms);
    const boxOf = g => { if(!g.userData._bb){ g.userData._bb = new T.Box3().setFromObject(g); } return g.userData._bb; };
    const personToCustomer = new Map();

    function pick(e){
      const r = dom.getBoundingClientRect();
      mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
      ray.setFromCamera(mouse, A.camera);
      const hits = ray.intersectObjects(scene.children, true);
      // see through glass: a person just behind a shop window or factory front wins
      let first = null;
      for(const h of hits){
        const o = h.object;
        if(!o.isMesh || o.material && (o.material.isShaderMaterial || o.material.side === T.BackSide) || !visibleChain(o)) continue;
        const m = Array.isArray(o.material) ? o.material[0] : o.material;
        const glass = m && m.transparent && m.opacity < .75;
        if(!first) first = o;
        for(let p = o; p && p !== scene; p = p.parent) if(isPerson(p)) return classify(o, h);
        if(!glass) break;     // something solid: stop looking
      }
      return first ? classify(first) : null;
    }
    function classify(o, h){
      // the counter and people in the queue keep their old job: click to serve
      for(let p = o; p; p = p.parent) if(p === A.counter) return null;
      let person = null; for(let p = o; p && p !== scene; p = p.parent) if(isPerson(p)){ person = p; break; }
      const top = topLevel(o);
      if(person){
        personToCustomer.clear(); for(const [p, m] of A.personMeshes) personToCustomer.set(m, p);
        const c = personToCustomer.get(person);
        if(c){ if(typeof queue !== 'undefined' && queue.includes(c)) return null; return {kind: 'customer', obj: person, c}; }
        if(top === A.store) return null;   // the cashier: clicking them serves, as before
        const fi = factoryAt(boxOf(top));
        if(fi >= 0 && person.parent === top){
          const ws = top.children.filter(ch => ch.visible && isPerson(ch)).sort((a, b) => a.position.x - b.position.x);
          const k = ws.indexOf(person), w = S.factories[fi].workers[k];
          if(w) return {kind: 'worker', obj: person, fi, k, w};
        }
      }
      if(top === A.store) return building('store', 'store', top);
      if(!top.isGroup) return null;
      const box = boxOf(top); box.getSize(v3); if(v3.x > 60 || v3.z > 60) return null;
      const fi = factoryAt(box); if(fi >= 0) return building('f' + fi, 'factories', top, fi);
      const c = box.getCenter(new T.Vector3());
      let best = null, bd = 1e9;
      for(const [key, tab] of Object.entries(VIEW_TAB)){
        const vw = W3.VIEWS[key]; if(!vw) continue;
        const d = Math.hypot(vw.target[0] - c.x, vw.target[2] - c.z);
        if(d < bd){ bd = d; best = key; }
      }
      if(best && bd < Math.max(9, v3.x * .7)) return building(best, VIEW_TAB[best], top);
      return null;
    }
    function factoryAt(box){
      const cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2;
      for(let i = 0; i < 3; i++) if(cx > factoryX(i) - .5 && cx < factoryX(i) + FW + .5 && cz < 1 && cz > -14) return i;
      return -1;
    }
    function building(key, tab, top, fi){
      const ok = tabUnlocked(tab);
      const name = key === 'store' ? '🏪 ' + t('ia_store') : fi !== undefined ? '🏭 ' + t('f' + (fi + 1)) : (TAB_ICON[tab] || '') + ' ' + t('tab_' + tab);
      return {kind: 'building', key, tab, top, fi, ok, name};
    }

    // ---------- hover: outline + tooltip ----------
    const edges = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1, 1, 1)),
      new T.LineBasicMaterial({color: 0xffc83d, transparent: true, opacity: .9, depthTest: false, toneMapped: false}));
    edges.renderOrder = 999; edges.visible = false; scene.add(edges);
    const tip = document.createElement('div'); tip.id = 'worldTip'; body.appendChild(tip);
    let hover = null, lastMove = 0, lastEvt = null;
    function outline(obj, moving){
      if(!obj){ edges.visible = false; return; }
      const b = moving ? new T.Box3().setFromObject(obj) : boxOf(obj);
      b.getSize(v3); edges.scale.set(v3.x + .3, v3.y + .3, v3.z + .3);
      b.getCenter(edges.position); edges.visible = true;
    }
    function updateHover(e){
      const hit = blocked() ? null : pick(e);
      const usable = hit && (hit.kind !== 'building' || hit.ok);
      hover = usable ? hit : null;
      dom.style.cursor = hover ? 'pointer' : '';
      if(!hover){ edges.visible = false; tip.classList.remove('on'); return; }
      outline(hover.obj || hover.top, !!hover.obj);
      tip.innerHTML = hover.kind === 'building' ? `<b>${hover.name}</b><small>${t('ia_click')}</small>`
        : hover.kind === 'worker' ? `<b>🧑‍🔧 ${WORKER_NAMES[hover.w.n][L()]}</b><small>${t('ia_worker')} · ${t('ia_level', {l: hover.w.lvl || 1})}</small>`
        : `<b>${window.custTitle ? custTitle(hover.c) : '🧍 ' + t('ia_customer')}</b>`;
      tip.style.left = (e.clientX + 16) + 'px'; tip.style.top = (e.clientY + 14) + 'px'; tip.classList.add('on');
    }
    dom.addEventListener('pointermove', e => {
      if(e.pointerType === 'touch') return;
      lastEvt = e; const now = performance.now();
      if(now - lastMove < 70) return; lastMove = now; updateHover(e);
    });
    dom.addEventListener('pointerleave', () => { lastEvt = null; hover = null; edges.visible = false; tip.classList.remove('on'); dom.style.cursor = ''; });
    // keep the hover honest when the mouse rests but the camera or people move
    W3.hooks.push(() => { if(lastEvt && performance.now() - lastMove > 140){ lastMove = performance.now(); updateHover(lastEvt); } });
    W3.hooks.push(() => { if(edges.visible) edges.material.opacity = .78 + .22 * Math.sin(performance.now() / 160); });

    // ---------- click ----------
    let downAt = null;
    dom.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
    dom.addEventListener('pointerup', e => {
      if(!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6 || e.button !== 0 || blocked()) return;
      const hit = pick(e); if(!hit) { closeCard(); return; }
      if(hit.kind === 'building'){ if(hit.ok) openBuilding(hit); return; }
      openCard(hit);
      try{ Sound.play('click'); }catch(err){}
    });

    function openBuilding(hit){
      closeCard();
      const view = hit.key === 'store' ? 'store' : hit.fi !== undefined ? ['factory', 'f2', 'f3'][hit.fi] : hit.key;
      if(W3.VIEWS[view] && W3.camView) W3.camView(view);
      setTab(hit.tab);
      if(hit.fi !== undefined) requestAnimationFrame(() => {
        const cards = [...document.querySelectorAll('#tabBody .card')].filter(c => /🏭|🔒/.test(c.querySelector('b, h3, h4')?.textContent || c.textContent.slice(0, 40)));
        const c = cards[hit.fi]; if(c){ c.scrollIntoView({block: 'start', behavior: 'smooth'}); c.classList.remove('flashCard'); void c.offsetWidth; c.classList.add('flashCard'); }
      });
      try{ Sound.play('click'); }catch(err){}
    }
    window.openBuildingTab = (tab, view, fi) => openBuilding({tab, key: view, fi, ok: true});

    // ---------- info card that follows a person ----------
    const card = document.createElement('div'); card.id = 'personCard'; body.appendChild(card);
    let cardFor = null;
    function closeCard(){ cardFor = null; card.classList.remove('on'); }
    window.closePersonCard = closeCard;
    function bar(v, col){ return `<div class="pcBar"><i style="width:${Math.max(0, Math.min(100, v))}%;background:${col}"></i></div>`; }
    function cardHtml(h){
      if(h.kind === 'worker'){
        const w = S.factories[h.fi].workers[h.k] || h.w, mood = Math.round(w.mood);
        return `<div class="pcHead"><b>🧑‍🔧 ${WORKER_NAMES[w.n][L()]}</b><button onclick="closePersonCard()">✕</button></div>
          <div class="pcSub">${t('f' + (h.fi + 1))} · ${t('ia_level', {l: w.lvl || 1})}${w.trait ? ' · ' + t('trait_' + w.trait) : ''}${S.factories[h.fi].strike ? ' · ✊ ' + t('ia_strike_short') : ''}</div>
          <div class="pcRow"><span>${mood >= 70 ? '😄' : mood >= 40 ? '😐' : '😠'} ${t('mood')}</span><b>${mood}%</b></div>${bar(mood, mood >= 70 ? '#7ee081' : mood >= 40 ? '#ffc83d' : '#ff6b6f')}
          <button class="btn small2" onclick="closePersonCard();openBuildingTab('factories','${['factory', 'f2', 'f3'][h.fi]}',${h.fi})">🏭 ${t('ia_manage')}</button>`;
      }
      const c = h.c, st = c.state === 'street' ? 'ia_walking' : c.state === 'leaving' ? 'ia_leaving' : c.state === 'queue' || c.state === 'toQueue' ? 'ia_inline' : 'ia_shopping';
      const tags = [c.plumber && '🔧 ' + t('ia_plumber'), c.tourist && '📷 ' + t('ia_tourist'), c.fan && '⚽ ' + t('ia_fan')].filter(Boolean);
      const want = c.carry || c.kind;
      const pat = c.maxPatience ? Math.round(c.patience / c.maxPatience * 100) : null;
      return `<div class="pcHead"><b>${window.custTitle ? custTitle(c) : '🧍 ' + t('ia_customer')}</b><button onclick="closePersonCard()">✕</button></div>
        <div class="pcSub">${t(st)}${tags.length ? ' · ' + tags.join(' · ') : ''}</div>${window.custExtra ? custExtra(c) : ''}
        ${want && c.state !== 'street' ? `<div class="pcRow"><span>🛒 ${t('ia_wants', {n: c.qty || 1, p: t('ps_' + want)})}</span></div>` : ''}
        ${pat !== null && c.state !== 'street' && c.state !== 'leaving' ? `<div class="pcRow"><span>⏳ ${t('ia_patience')}</span><b>${pat}%</b></div>${bar(pat, pat > 50 ? '#7ee081' : pat > 25 ? '#ffc83d' : '#ff6b6f')}` : ''}
        ${c.thought ? `<div class="pcThought">💭 ${typeof c.thought === 'string' ? (STR[c.thought] ? t(c.thought) : c.thought) : ''}</div>` : ''}`;
    }
    let cardTick = 0;
    function openCard(h){ cardFor = h; card.innerHTML = cardHtml(h); card.classList.add('on'); placeCard(); }
    function placeCard(){
      if(!cardFor) return;
      const o = cardFor.obj;
      if(!o.parent || !visibleChain(o)){ closeCard(); return; }
      o.getWorldPosition(v3);
      const s = A.toScreen(v3.x, v3.y + 2.6, v3.z), r = A.world.getBoundingClientRect();
      if(!s.vis){ card.style.visibility = 'hidden'; return; }
      card.style.visibility = '';
      card.style.left = (r.left + s.x) + 'px'; card.style.top = (r.top + s.y) + 'px';
    }
    W3.hooks.push(() => {
      if(!cardFor) return;
      placeCard();
      if(++cardTick % 20 === 0 && cardFor) card.innerHTML = cardHtml(cardFor);
    });

    // ---------- warning markers above buildings ----------
    const marks = document.createElement('div'); marks.id = 'worldMarks'; A.world.appendChild(marks);
    const markEls = {};
    function mark(id, x, y, z, html, onclick){
      let m = markEls[id];
      if(!m){ m = markEls[id] = document.createElement('button'); m.className = 'wMark'; m.type = 'button'; m.style.display = 'none'; marks.appendChild(m); }
      if(m.dataset.h !== html){ m.dataset.h = html; m.innerHTML = html; }
      m.onclick = onclick; m._p = [x, y, z];
      m._seen = true;
    }
    // follow the camera every frame (cheap); re-check what needs a marker 4× a second
    let lastCheck = 0, lastPos = '';
    W3.hooks.push(() => {
      const ks = Object.keys(markEls); if(!ks.length) return;
      const c = A.camera.position, sig = c.x.toFixed(2) + c.y.toFixed(2) + c.z.toFixed(2) + A.camera.view?.offsetX + ks.length;
      if(sig === lastPos) return; lastPos = sig;
      for(const k of ks){
        const m = markEls[k], s = A.toScreen(...m._p), tr = `translate(${s.x | 0}px, ${s.y | 0}px) translate(-50%, -100%)`;
        const d = s.vis ? '' : 'none';
        if(m.style.display !== d) m.style.display = d;
        if(m._tr !== tr){ m._tr = tr; m.style.transform = tr; }
      }
    });
    W3.hooks.push(() => {
      const now = performance.now(); if(now - lastCheck < 250) return; lastCheck = now; lastPos = '';
      for(const k in markEls) markEls[k]._seen = false;
      if(!blocked() || body.classList.contains('walking')){
        // store: something you make is out of stock on the shelf
        const made = [...new Set(S.factories.filter(f => f.owned).map(f => f.product))];
        const empty = made.filter(k => S.store[k] <= 0);
        if(empty.length && typeof isOpen === 'function' && isOpen())
          mark('store', (A.SX0 + A.SX1) / 2, 8.4, -1, `<span class="wmI">📦</span><span>${t('ia_oos')}: ${empty.map(k => t('ps_' + k)).join(', ')}</span>`,
            () => openBuilding({key: 'store', tab: 'store', ok: true}));
        // factories with a problem you can fix
        S.factories.forEach((f, i) => {
          if(!f.owned) return;
          const st = factoryStatus(i);
          if(!['strike', 'power', 'full', 'cash'].includes(st.code)) return;
          mark('f' + i, factoryX(i) + FW / 2, 9.5, -6, `<span>${t('st_' + st.code)}</span>`,
            () => openBuilding({key: 'f' + i, tab: 'factories', fi: i, ok: true}));
        });
      }
      for(const k in markEls) if(!markEls[k]._seen){ markEls[k].remove(); delete markEls[k]; }
    });
  }

  const _startIA = startGame;
  startGame = function(){ _startIA.apply(this, arguments); try{ setup(); }catch(e){ console.warn('interact', e); } };
})();
