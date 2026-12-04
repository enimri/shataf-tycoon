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

  // ---------- event chips -> left alerts column ----------
  const alerts = document.createElement('div'); alerts.id = 'alerts';
  ['chips', 'chips2', 'chips3', 'chips4', 'chips5', 'chips6', 'chips7'].forEach(id => { const c = el(id); if(c) alerts.appendChild(c); });
  body.appendChild(alerts);

  // ---------- tabs -> bottom dock ----------
  const dock = document.createElement('nav'); dock.id = 'dock';
  dock.appendChild(el('tabs'));
  const sep = document.createElement('i'); sep.className = 'dockSep'; dock.appendChild(sep);
  const ledBtn = document.createElement('button'); ledBtn.id = 'ledgerBtn'; ledBtn.innerHTML = '<span class="ti">📒</span>';
  dock.appendChild(ledBtn);
  body.appendChild(dock);
  const tip = document.createElement('div'); tip.id = 'dockTip'; body.appendChild(tip);

  // ---------- tab content -> side panel ----------
  const side = document.createElement('aside'); side.id = 'sidePanel'; side.className = 'panel';
  side.innerHTML = '<div class="spHead"><h2 id="spTitle"></h2><button class="spClose" type="button">✕</button></div>';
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
    // clicking the open tab's dock button (or pressing its number key) again closes the panel
    const ev = window.event;
    const fromUser = ev && (ev.type === 'keydown' || (ev.type === 'click' && ev.target.closest && ev.target.closest('#dock')));
    if(fromUser && k === tab && isOpen()){ closePanel(); return; }
    _setTabL(k);
    openPanel();
    el('tabBody').scrollTop = 0; requestAnimationFrame(() => { el('tabBody').scrollTop = 0; });
  };

  addEventListener('keydown', e => {
    if(e.key !== 'Escape') return;
    if(document.querySelector('.modal[style*="flex"]')) return; // let open popups handle Esc first
    if(isOpen()) closePanel(); else body.classList.remove('ledgerOpen');
  }, true); // capture: runs before the game's own Esc handler closes popups

  // ---------- dock buttons: icon only, label in a tooltip ----------
  function updTitle(){ dress(el('tabs'));
    const on = el('tabs').querySelector('button.on');
    el('spTitle').textContent = on ? (on.querySelector('.ti') ? on.querySelector('.ti').textContent + ' ' : '') + (on.dataset.label || '') : '';
  }
  function dressTabs(){ dress(el('tabs')); dress(el('camBtns'));
    ledBtn.dataset.label = typeof t === 'function' ? t('accounts').replace(/^[^\p{L}]+/u, '') : 'Accounts';
    if(isOpen()) updTitle();
  }
  function dress(box){
    if(!box) return;
    for(const b of box.querySelectorAll('button:not([data-fx])')){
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
  new MutationObserver(dressTabs).observe(el('tabs'), {childList: true});
  if(el('camBtns')) new MutationObserver(dressTabs).observe(el('camBtns'), {childList: true});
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
  // mouse wheel scrolls the dock sideways when it overflows
  el('tabs').addEventListener('wheel', e => { if(Math.abs(e.deltaY) > Math.abs(e.deltaX)){ el('tabs').scrollLeft += e.deltaY * (root.dir === 'rtl' ? -1 : 1); e.preventDefault(); } }, {passive: false});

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
