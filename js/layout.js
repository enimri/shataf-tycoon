// ============================================================
//  Full-screen game layout
//  The 3D world fills the screen. The HUD floats on top, the tabs become a
//  bottom dock, tab content opens in a slide-in side panel, and the accounts
//  & log live in a drawer. This file only moves existing elements around.
// ============================================================
(function(){
  const el = id => document.getElementById(id);
  const body = document.body, root = document.documentElement;
  body.classList.add('fs');
  Object.assign(STR, {
    hub_shop: ['Shop', 'المحل'], hub_make: ['Factory', 'المصنع'], hub_trade: ['Business', 'الأعمال'],
    hub_city: ['City', 'المدينة'], hub_money: ['Money', 'المال'], hub_progress: ['Progress', 'التقدّم'],
    hub_new: ['NEW', 'جديد'], hub_unlocked: ['New unlocked: {x}', 'انفتح جديد: {x}'],
  });

  // ---------- event chips -> left alerts column ----------
  const alerts = document.createElement('div'); alerts.id = 'alerts';
  ['chips', 'chips2', 'chips3', 'chips4', 'chips5', 'chips6', 'chips7'].forEach(id => { const c = el(id); if(c) alerts.appendChild(c); });
  body.appendChild(alerts);

  // ---------- hubs -> bottom dock ----------
  // 25+ tabs are grouped into a handful of hubs. The dock shows the hubs; the
  // tabs of the open hub appear as a strip at the top of the side panel.
  const HUBS = [
    {id: 'shop', icon: '🏪', tabs: ['duel', 'store', 'counter', 'staff', 'decor']},
    {id: 'make', icon: '🏭', tabs: ['factories', 'supply', 'research', 'design', 'logistics']},
    {id: 'trade', icon: '🤝', tabs: ['deals', 'export', 'rival']},
    {id: 'city', icon: '🌆', tabs: ['city', 'events', 'social', 'projects', 'museum', 'arcade']},
    {id: 'money', icon: '💰', tabs: ['bank', 'stocks', 'empire', 'ventures']},
    {id: 'progress', icon: '🏆', tabs: ['goals', 'stats', 'awards']},
  ];
  const hubOf = k => (HUBS.find(h => h.tabs.includes(k)) || HUBS[HUBS.length - 1]).id; // unknown tabs land in Progress
  const hubTabs = h => TABS.filter(k => hubOf(k) === h);
  const lastTab = {};

  const dock = document.createElement('nav'); dock.id = 'dock';
  const hubBox = document.createElement('div'); hubBox.id = 'hubs'; dock.appendChild(hubBox);
  const sep = document.createElement('i'); sep.className = 'dockSep'; dock.appendChild(sep);
  const ledBtn = document.createElement('button'); ledBtn.id = 'ledgerBtn'; ledBtn.innerHTML = '<span class="ti">📒</span>';
  dock.appendChild(ledBtn);
  body.appendChild(dock);
  const tip = document.createElement('div'); tip.id = 'dockTip'; body.appendChild(tip);

  // ---------- tab content -> side panel ----------
  const side = document.createElement('aside'); side.id = 'sidePanel'; side.className = 'panel';
  side.innerHTML = '<div class="spHead"><h2 id="spTitle"></h2><button class="spClose" type="button">✕</button></div>';
  side.appendChild(el('tabs'));
  side.appendChild(el('tabBody'));
  body.appendChild(side);

  // ---------- accounts & log -> drawer ----------
  const ledger = el('accounts').closest('section'); ledger.id = 'ledger';
  const lClose = document.createElement('button'); lClose.className = 'spClose'; lClose.type = 'button'; lClose.textContent = '✕';
  ledger.insertBefore(lClose, ledger.firstChild);
  body.appendChild(ledger);

  // ---------- open / close ----------
  const isOpen = () => body.classList.contains('panelOpen');
  const openPanel = () => { body.classList.add('panelOpen'); body.classList.remove('ledgerOpen'); updTitle(); };
  const closePanel = () => body.classList.remove('panelOpen');
  const toggleLedger = () => { body.classList.toggle('ledgerOpen'); if(body.classList.contains('ledgerOpen') && innerWidth <= 700) closePanel(); };
  side.querySelector('.spClose').onclick = closePanel;
  lClose.onclick = () => body.classList.remove('ledgerOpen');
  ledBtn.onclick = toggleLedger;

  const _setTabL = setTab;
  setTab = function(k){
    unlockTab(k); markSeen(k);
    _setTabL(k);
    lastTab[hubOf(k)] = k;
    openPanel(); renderHubs();
    el('tabBody').scrollTop = 0; requestAnimationFrame(() => { el('tabBody').scrollTop = 0; });
  };
  function openHub(h){
    if(isOpen() && hubOf(tab) === h){ closePanel(); renderHubs(); return; }
    const vis = hubTabs(h).filter(isUnlocked); if(!vis.length) return;
    setTab(vis.includes(lastTab[h]) ? lastTab[h] : vis.includes(tab) ? tab : vis[0]);
  }
  window.openHub = openHub;

  addEventListener('keydown', e => {
    // which hub does this key open? (rebindable in Settings → Controls)
    const dg = window.hubKeyIndex ? hubKeyIndex(e) : (e.code && e.code.match(/^Digit(\d)$/) ? +e.code.slice(5) - 1 : -1);
    if(dg >= 0 && !body.classList.contains('titleUp') && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){
      if([...document.querySelectorAll('.modal')].some(m => m.style.display === 'flex')) return;
      e.stopImmediatePropagation();
      const h = HUBS.filter(x => hubTabs(x.id).some(isUnlocked))[dg]; if(h) openHub(h.id);
      return;
    }
    if(e.key !== 'Escape') return;
    if(document.querySelector('.modal[style*="flex"]')) return; // let open popups handle Esc first
    if(isOpen()){ closePanel(); renderHubs(); e.stopImmediatePropagation(); }
    else if(body.classList.contains('ledgerOpen')){ body.classList.remove('ledgerOpen'); e.stopImmediatePropagation(); }
  }, true); // capture: runs before the game's own Esc handler closes popups

  // ---------- tab buttons: tag with their tab id, split icon / label ----------
  // set() only skips a redraw when the HTML is unchanged, but dressing the buttons
  // changes it, so the strip was rebuilt every frame and clicks got lost between
  // press and release. Remember what was last asked for and skip repeats.
  const lastAsked = new Map();
  const _setL = set;
  set = function(id, html){
    if(id === 'tabs' || id === 'camBtns'){
      const s = String(html), e = el(id);
      if(e && lastAsked.get(id) === s && e.childElementCount) return;
      lastAsked.set(id, s);
    }
    return _setL.apply(this, arguments);
  };
  function updTitle(){
    const h = HUBS.find(x => x.id === hubOf(tab));
    el('spTitle').textContent = h.icon + ' ' + t('hub_' + h.id);
  }
  function dressTabs(){ dress(el('tabs')); dress(el('camBtns'));
    const lab = t('accounts').replace(/^[^\p{L}]+/u, '');
    if(ledBtn.dataset.label !== lab){ ledBtn.dataset.label = lab; ledBtn.innerHTML = `<span class="ti">📒</span><span class="hl">${lab}</span>`; }
    filterStrip(); renderHubs();
  }
  function dress(box){
    if(!box) return;
    for(const b of box.querySelectorAll('button:not([data-fx])')){
      const m = (b.getAttribute('onclick') || '').match(/setTab\('(\w+)'\)/); if(m) b.dataset.tab = m[1];
      const n = b.firstChild;
      if(n && n.nodeType === 3){
        const s = n.textContent.trim(), i = s.indexOf(' ');
        const icon = document.createElement('span'); icon.className = 'ti'; icon.textContent = i > 0 ? s.slice(0, i) : s;
        const lab = document.createElement('span'); lab.className = 'tl'; lab.textContent = i > 0 ? s.slice(i + 1) : '';
        b.replaceChild(lab, n); b.insertBefore(icon, lab);
        b.dataset.label = lab.textContent; b.setAttribute('aria-label', lab.textContent);
      }
      b.dataset.fx = 1;
    }
  }
  // only the open hub's unlocked tabs show in the panel strip
  function filterStrip(){
    const h = hubOf(tab); let shown = 0;
    for(const b of el('tabs').querySelectorAll('button')){
      const k = b.dataset.tab, show = k && hubOf(k) === h && isUnlocked(k);
      b.style.display = show ? '' : 'none'; if(show) shown++;
      b.classList.toggle('isNew', !!k && isUnlocked(k) && !isSeen(k));
    }
    el('tabs').classList.toggle('single', shown < 2);
  }
  // badge for a tab = the game's own badge on its button (deal count, rival "!")
  const tabBadge = k => { const b = el('tabs').querySelector(`button[data-tab="${k}"] .badge`); if(!b) return 0; const n = parseInt(b.textContent, 10); return isNaN(n) ? 1 : n; };
  let hubSig = '';
  function renderHubs(){
    if(typeof S === 'undefined' || !S) return;
    const cur = isOpen() ? hubOf(tab) : null;
    const list = HUBS.map(h => {
      const ks = hubTabs(h.id).filter(isUnlocked);
      return {h, ks, n: ks.reduce((a, k) => a + tabBadge(k), 0), fresh: ks.some(k => !isSeen(k))};
    }).filter(x => x.ks.length);
    const sig = list.map(x => x.h.id + x.n + x.fresh).join() + cur + S.lang;
    if(sig === hubSig) return; hubSig = sig;
    hubBox.innerHTML = list.map(({h, n, fresh}, i) => `<button class="hub${cur === h.id ? ' on' : ''}" data-hub="${h.id}" data-label="${t('hub_' + h.id)} (${i + 1})" aria-label="${t('hub_' + h.id)}" onclick="openHub('${h.id}')"><span class="ti">${h.icon}</span><span class="hl">${t('hub_' + h.id)}</span>${n ? `<span class="badge">${n}</span>` : fresh ? `<span class="badge new">${t('hub_new')}</span>` : ''}</button>`).join('');
    if(isOpen()) updTitle();
  }
  new MutationObserver(dressTabs).observe(el('tabs'), {childList: true});
  if(el('camBtns')) new MutationObserver(dressTabs).observe(el('camBtns'), {childList: true});

  // ---------- progressive unlocks ----------
  // Side systems stay hidden until the player has grown into them. Sandbox shows everything.
  const UNLOCK = {
    supply: () => S.day >= 2 || S.earned >= 300, research: () => S.day >= 2 || S.earned >= 300,
    deals: () => S.day >= 2, bank: () => S.day >= 2 || S.money < 100,
    counter: () => S.day >= 3, decor: () => S.day >= 3, logistics: () => S.day >= 3, stats: () => S.day >= 3, awards: () => S.day >= 3,
    city: () => S.day >= 4, social: () => S.day >= 4, design: () => S.day >= 4, arcade: () => S.day >= 4,
    export: () => S.day >= 6 || S.earned >= 2000, rival: () => S.day >= 6 || (typeof rivalActive === 'function' && rivalActive()),
    stocks: () => S.day >= 10 || S.earned >= 8000, projects: () => S.day >= 10 || S.earned >= 8000,
    museum: () => S.day >= 10 || S.earned >= 8000, events: () => S.day >= 10 || S.earned >= 8000,
    empire: () => S.day >= 15 || S.earned >= 20000, ventures: () => S.day >= 15 || S.earned >= 20000,
  };
  const isUnlocked = k => !S.unlocked || S.mode === 'sandbox' || !UNLOCK[k] || !!S.unlocked[k];
  window.tabUnlocked = k => TABS.includes(k) && isUnlocked(k);
  const isSeen = k => !S.seenTabs || !!S.seenTabs[k];
  function unlockTab(k){ if(S.unlocked && !S.unlocked[k]){ S.unlocked[k] = true; } }
  function markSeen(k){ if(S.seenTabs && !S.seenTabs[k]){ S.seenTabs[k] = true; hubSig = ''; } }
  let unlockS = null;
  function checkUnlocks(){
    if(typeof S === 'undefined' || !S) return;
    if(!S.unlocked || unlockS !== S){
      // new game or an older save: unlock what the player has already reached, quietly
      if(!S.unlocked){ S.unlocked = {}; S.seenTabs = {}; for(const k in UNLOCK) if(UNLOCK[k]()) S.unlocked[k] = S.seenTabs[k] = true; for(const k of TABS) if(!UNLOCK[k]) S.seenTabs[k] = true; }
      unlockS = S; hubSig = ''; filterStrip(); renderHubs(); return;
    }
    const fresh = [];
    for(const k in UNLOCK) if(!S.unlocked[k] && UNLOCK[k]()){ S.unlocked[k] = true; if(TABS.includes(k)) fresh.push(k); }
    if(fresh.length){
      hubSig = ''; filterStrip();
      // one toast per batch, e.g. "New unlocked: 🛍️ Counter, 🪴 Decor"
      if(S.mode !== 'sandbox') toast('🔓 ' + t('hub_unlocked', {x: fresh.map(k => (TAB_ICON[k] || '') + ' ' + t('tab_' + k)).join(S.lang === 'ar' ? '، ' : ', ')}));
      if(typeof sfx === 'function') try{ sfx('ach'); }catch(e){}
    }
    renderHubs();
  }
  setInterval(checkUnlocks, 1000);
  checkUnlocks();
  dressTabs();

  // one shared tooltip: above dock buttons, below the camera buttons
  const showTip = e => {
    const b = e.target.closest('button'); if(!b || !b.dataset.label){ tip.classList.remove('on'); return; }
    const r = b.getBoundingClientRect(), below = !b.closest('#dock');
    tip.textContent = b.dataset.label; tip.classList.add('on');
    tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, r.left + r.width / 2 - tip.offsetWidth / 2)) + 'px';
    tip.style.top = (below ? r.bottom + 8 : r.top - tip.offsetHeight - 10) + 'px';
  };
  for(const box of [dock, el('camBtns')]) if(box){ box.addEventListener('mouseover', showTip); box.addEventListener('mouseleave', () => tip.classList.remove('on')); box.addEventListener('click', () => tip.classList.remove('on')); }
  // mouse wheel scrolls the tab strip sideways when it overflows
  el('tabs').addEventListener('wheel', e => { if(Math.abs(e.deltaY) > Math.abs(e.deltaX)){ el('tabs').scrollLeft += e.deltaY * (root.dir === 'rtl' ? -1 : 1); e.preventDefault(); } }, {passive: false});

  if(typeof TUT !== 'undefined') TUT.forEach(st => { if(st.sel === '#tabs') st.sel = '#dock'; });

  // ---------- keep CSS in step with the real HUD / dock sizes ----------
  const header = document.querySelector('header');
  const sync = () => {
    root.style.setProperty('--hudH', header.offsetHeight + 'px');
    root.style.setProperty('--dockH', dock.offsetHeight + 'px');
  };
  new ResizeObserver(sync).observe(header);
  new ResizeObserver(sync).observe(dock);
  sync();
})();
