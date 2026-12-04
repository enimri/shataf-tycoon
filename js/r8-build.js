// ============================================================
//  ROUND 8 · ARRANGE MODE — drag-and-drop shop layout
//  • "Arrange store" (Decor tab, or press M): pick up decorations and
//    shelves with the mouse / finger and drop them somewhere else
//  • decorations move for free; R or the ⟳ button turns the one you hold
//  • shelves snap into the four shelf slots; the slot near the door sells
//    more (impulse buys), swapping two shelves costs the usual $100
// ============================================================
(function(){
  Object.assign(STR, {
    ar_btn: ['✋ Arrange store', '✋ رتّب المحل'],
    ar_d: ['Drag decorations and shelves around the shop. Shelves near the door sell more.', 'اسحب الديكور والرفوف داخل المحل. الرفوف قرب الباب بتبيع أكثر.'],
    ar_hint: ['Drag a decoration or shelf · R to turn · Esc or Done to finish', 'اسحب ديكور أو رف · R للتدوير · Esc أو تم للإنهاء'],
    ar_done: ['✔ Done', '✔ تم'], ar_turn: ['⟳ Turn', '⟳ دوّر'],
    ar_swap: ['Swap shelves ({p})', 'بدّل الرفوف ({p})'],
    ar_slot: ['Slot bonus {b}', 'ميزة المكان {b}'],
    log_arranged: ['🪴 Store rearranged', '🪴 تم ترتيب المحل'],
  });
  const SWAP_COST = 100;
  let on = false;

  function setup(){
    const A = W3.api, T = A.THREE, dom = A.renderer.domElement, store = A.store, body = document.body;
    const ray = new T.Raycaster(), mouse = new T.Vector2(), v3 = new T.Vector3();
    const bar = document.createElement('div'); bar.id = 'arrangeBar';
    bar.innerHTML = `<span id="arHint"></span><button class="btn ghost small2" id="arTurn"></button><button class="btn green small2" id="arDone"></button>`;
    document.body.appendChild(bar);
    const tip = document.createElement('div'); tip.id = 'arTip'; document.body.appendChild(tip);

    function setMouse(e){ const r = dom.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(mouse, A.camera); ray.camera = A.camera; }
    function floorPoint(){
      const h = ray.intersectObject(A.storeFloor)[0]; if(!h) return null;
      const p = store.worldToLocal(h.point.clone());
      return {x: clamp(p.x, A.SX0 + 1, A.SX1 - 1.2), z: clamp(p.z, -11.2, -1.2)};
    }
    // which thing did we grab?
    const decorOf = o => { for(; o && o !== store; o = o.parent) if(o.parent === store && o.userData.index !== undefined && o.userData.type) return o; return null; };
    const shelfNear = x => KINDS.find(k => Math.abs(X(SHELF_X[k]) - x) <= 1.6);
    function shelfOf(o){
      for(; o && o.parent !== store; o = o.parent){ if(!o.parent) return null; }
      if(!o) return null;
      if(o.position.z > -6.5 || o.position.z < -7.85 || o.position.y >= 5.2) return null;
      return shelfNear(o.position.x) || null;
    }
    const shelfParts = k => { const cx = X(SHELF_X[k]); return store.children.filter(o => Math.abs(o.position.x - cx) <= 1.6 && o.position.z <= -6.5 && o.position.z >= -7.85 && o.position.y < 5.2); };
    const slotX = i => X(SLOT_X[i]);
    const nearestSlot = x => { let b = 0; for(let i = 1; i < SLOT_X.length; i++) if(Math.abs(slotX(i) - x) < Math.abs(slotX(b) - x)) b = i; return b; };

    // a steep look down into the shop, over the sign
    const mid = (A.SX0 + A.SX1) / 2;
    W3.VIEWS.arrange = {pos: [mid, 24, 3], target: [mid, 0, -6.5]};
    let drag = null;   // {kind:'decor', mesh, i} | {kind:'shelf', k, parts, x0s, from, gx}
    function enter(){
      if(on) return; on = true;
      if(W3.cancelPlace) W3.cancelPlace(); if(W3.setRemoving) W3.setRemoving(false);
      body.classList.add('arranging'); W3.camView(W3.VIEWS.arrange ? 'arrange' : 'store');
      $('arHint').textContent = t('ar_hint'); $('arTurn').textContent = t('ar_turn'); $('arDone').textContent = t('ar_done');
      if(typeof closePersonCard === 'function') closePersonCard();
      if(typeof renderTab === 'function') renderTab(true);
    }
    function exit(){
      if(!on) return; drop(true); on = false; body.classList.remove('arranging'); tip.classList.remove('on'); dom.style.cursor = '';
      A.controls.enabled = true; if(typeof renderTab === 'function') renderTab(true);
    }
    window.arrangeStore = () => on ? exit() : enter();
    window.arranging = () => on;
    $('arDone').onclick = exit;
    $('arTurn').onclick = () => turn();
    function turn(){
      if(drag && drag.kind === 'decor'){ drag.mesh.rotation.y += Math.PI / 4; return; }
      if(hoverDecor){ const d = S.decor[hoverDecor.userData.index]; if(d){ d.r = (d.r || 0) + Math.PI / 4; W3.rebuildDecor(); } }
    }

    let hoverDecor = null;
    const visible = o => { for(; o; o = o.parent) if(!o.visible) return false; return true; };
    const grabbable = () => ray.intersectObjects(store.children, true).find(h => h.object.isMesh && visible(h.object) && (decorOf(h.object) || shelfOf(h.object)));
    function grab(e){
      setMouse(e);
      // signs and lights hang in front of things: take the first decoration or shelf along the ray
      const hit = grabbable();
      if(!hit) return false;
      const dm = decorOf(hit.object);
      if(dm){ drag = {kind: 'decor', mesh: dm, i: dm.userData.index, r0: dm.rotation.y, p0: dm.position.clone()}; return true; }
      const k = shelfOf(hit.object);
      if(k){ const parts = shelfParts(k); drag = {kind: 'shelf', k, parts, x0s: parts.map(o => o.position.x), from: S.layout.indexOf(k), cx: X(SHELF_X[k]), gx: floorPoint()?.x ?? X(SHELF_X[k])}; return true; }
      return false;
    }
    function move(e){
      setMouse(e); const p = floorPoint();
      if(!drag){
        // hover feedback
        const hit = grabbable();
        hoverDecor = hit ? decorOf(hit.object) : null;
        const sk = hit && !hoverDecor ? shelfOf(hit.object) : null;
        dom.style.cursor = hoverDecor || sk ? 'grab' : '';
        if(sk){ const i = S.layout.indexOf(sk); showTip(e, `<b>${t('p_' + sk)}</b><small>${t('ar_slot', {b: (SLOT_BONUS[i] > 0 ? '+' : '') + Math.round(SLOT_BONUS[i] * 100) + '%'})}</small>`); }
        else if(hoverDecor) showTip(e, `<b>${t('dec_' + hoverDecor.userData.type)}</b>`);
        else tip.classList.remove('on');
        return;
      }
      dom.style.cursor = 'grabbing';
      if(!p) return;
      if(drag.kind === 'decor') drag.mesh.position.set(p.x, .23 + .25, p.z);   // lifted while held
      else {
        const dx = clamp(p.x, slotX(0) - .5, slotX(3) + .5) - drag.cx;
        drag.parts.forEach((o, j) => { o.position.x = drag.x0s[j] + dx; o.position.y = o.position.y; });
        const to = nearestSlot(drag.cx + dx);
        showTip(e, to !== drag.from ? `<b>${t('ar_swap', {p: fmt(SWAP_COST)})}</b><small>${t('ar_slot', {b: (SLOT_BONUS[to] > 0 ? '+' : '') + Math.round(SLOT_BONUS[to] * 100) + '%'})}</small>` : `<b>${t('p_' + drag.k)}</b>`);
      }
    }
    function drop(cancel){
      if(!drag) return;
      const d = drag; drag = null; tip.classList.remove('on');
      if(d.kind === 'decor'){
        const item = S.decor[d.i];
        if(cancel || !item){ d.mesh.position.copy(d.p0); d.mesh.rotation.y = d.r0; return; }
        item.x = +d.mesh.position.x.toFixed(2); item.z = +d.mesh.position.z.toFixed(2); item.r = d.mesh.rotation.y;
        W3.rebuildDecor(); window._arrangedPing && _arrangedPing(); try{ Sound.play('ok'); }catch(err){}
        return;
      }
      // shelf: put the meshes back, then let the game move them properly
      const cur = d.parts.length ? d.parts[0].position.x - d.x0s[0] + d.cx : d.cx;
      d.parts.forEach((o, j) => { o.position.x = d.x0s[j]; });
      if(cancel) return;
      const to = nearestSlot(cur);
      if(to === d.from) return;
      if(!spend(SWAP_COST)){ toast('💸 ' + t('sv_no_money'), true); return; }
      [S.layout[d.from], S.layout[to]] = [S.layout[to], S.layout[d.from]];
      applyLayout(); log(t('log_arranged')); try{ Sound.play('ok'); }catch(err){}
      if(typeof renderAll === 'function') renderAll();
    }
    function showTip(e, html){ tip.innerHTML = html; tip.style.left = (e.clientX + 16) + 'px'; tip.style.top = (e.clientY + 14) + 'px'; tip.classList.add('on'); }

    // capture phase so the world's own click-to-serve never sees these
    dom.addEventListener('pointerdown', e => {
      if(!on || e.button !== 0) return;
      if(grab(e)){ A.controls.enabled = false; e.stopImmediatePropagation(); dom.setPointerCapture?.(e.pointerId); move(e); }
    }, true);
    dom.addEventListener('pointermove', e => { if(on) move(e); }, true);
    const up = e => { if(!on) return; if(drag){ e.stopImmediatePropagation(); drop(false); } A.controls.enabled = true; };
    dom.addEventListener('pointerup', up, true);
    dom.addEventListener('pointercancel', () => { if(on){ drop(true); A.controls.enabled = true; } }, true);
    addEventListener('keydown', e => {
      if(typeof titleUp !== 'undefined' && titleUp) return;
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '');
      if(typing) return;
      if(on && (e.key === 'r' || e.key === 'R')){ turn(); e.stopImmediatePropagation(); }
      else if(on && e.key === 'Escape'){ exit(); e.stopImmediatePropagation(); e.preventDefault(); }
      else if((window.keyIs ? keyIs(e, 'arrange') : (e.key === 'm' || e.key === 'M')) && !e.ctrlKey && !e.metaKey && !(W3.isPlacing && W3.isPlacing())) window.arrangeStore();
    }, true);
  }

  // button in the Decor tab
  const _tabDecor = tabDecor;
  tabDecor = function(){
    const html = _tabDecor.apply(this, arguments);
    return `<div class="card arCard"><div class="row between"><b>${t('ar_btn')}</b><button class="btn ${on ? 'green' : 'gold'}" onclick="arrangeStore()">${on ? t('ar_done') : t('ar_btn')}</button></div><div class="muted">${t('ar_d')}</div></div>` + html;
  };

  const _start = startGame;
  startGame = function(){ _start.apply(this, arguments); try{ setup(); }catch(e){ console.warn('arrange', e); } };
})();
