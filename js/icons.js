// ============================================================
//  ICONS — hand-made SVG icons for the game's chrome
//  Swaps the emoji in the HUD, dock, camera buttons and menus for one
//  consistent icon set. Panel content keeps its emoji. Purely visual.
// ============================================================
(function(){
  const svg = (body, vb = '0 0 24 24') => `<svg class="ic" viewBox="${vb}" aria-hidden="true">${body}</svg>`;
  const ICONS = {
    coin: svg('<circle cx="12" cy="12" r="10" fill="#e39a0b"/><circle cx="12" cy="11" r="9" fill="#ffc83d"/><circle cx="12" cy="11" r="6.3" fill="none" stroke="#e39a0b" stroke-width="1.4"/><path d="M12 7.3v7.4M14 8.6h-2.8a1.4 1.4 0 0 0 0 2.8h1.6a1.4 1.4 0 0 1 0 2.8H10" fill="none" stroke="#a86a00" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="8.5" cy="6.8" rx="2.2" ry="1.1" fill="#fff6c9" opacity=".8" transform="rotate(-30 8.5 6.8)"/>'),
    calendar: svg('<rect x="3" y="4.5" width="18" height="16.5" rx="3" fill="#e8eef7"/><path d="M3 7.5a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3V10H3z" fill="#e5484d"/><rect x="7" y="2.5" width="2" height="4.5" rx="1" fill="#5b6b82"/><rect x="15" y="2.5" width="2" height="4.5" rx="1" fill="#5b6b82"/><g fill="#5b6b82"><rect x="6.5" y="12.5" width="3" height="2.5" rx=".6"/><rect x="10.5" y="12.5" width="3" height="2.5" rx=".6"/><rect x="14.5" y="12.5" width="3" height="2.5" rx=".6"/><rect x="6.5" y="16.2" width="3" height="2.5" rx=".6"/><rect x="10.5" y="16.2" width="3" height="2.5" rx=".6"/></g>'),
    star: svg('<path d="M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="#ffc83d" stroke="#e39a0b" stroke-width="1.2" stroke-linejoin="round"/><path d="M9.4 8.8l1.4-.2" stroke="#fff6c9" stroke-width="1.4" stroke-linecap="round"/>'),
    pause: svg('<rect x="6" y="4.5" width="4" height="15" rx="1.4" fill="currentColor"/><rect x="14" y="4.5" width="4" height="15" rx="1.4" fill="currentColor"/>'),
    phone: svg('<rect x="6" y="2" width="12" height="20" rx="3" fill="#2a3550"/><rect x="7.5" y="4.5" width="9" height="13.5" rx="1.2" fill="#4fc3f7"/><path d="M8.5 7h5M8.5 9.5h7M8.5 12h4" stroke="#e1f5fe" stroke-width="1.2" stroke-linecap="round"/><circle cx="12" cy="20" r="1" fill="#8da2c9"/>'),
    gear: svg('<path d="M10.3 2h3.4l.6 2.6 1.9.8 2.3-1.4 2.4 2.4-1.4 2.3.8 1.9 2.6.6v3.4l-2.6.6-.8 1.9 1.4 2.3-2.4 2.4-2.3-1.4-1.9.8-.6 2.6h-3.4l-.6-2.6-1.9-.8-2.3 1.4-2.4-2.4 1.4-2.3-.8-1.9L2 13.7v-3.4l2.6-.6.8-1.9L4 5.5 6.4 3.1l2.3 1.4 1.9-.8z" fill="#b8c4d6"/><circle cx="12" cy="12" r="3.6" fill="#5b6b82"/><circle cx="12" cy="12" r="1.6" fill="#e8eef7"/>'),
    save: svg('<path d="M4 5a2 2 0 0 1 2-2h10.5L20 6.5V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="#3d7be0"/><rect x="7.5" y="3" width="8" height="5.5" rx=".8" fill="#e8eef7"/><rect x="12.6" y="4" width="1.8" height="3.4" rx=".5" fill="#3d7be0"/><rect x="7" y="12" width="10" height="7" rx="1" fill="#e8eef7"/><path d="M9 14.5h6M9 16.8h4" stroke="#9fb3c8" stroke-width="1.1" stroke-linecap="round"/>'),
    gift: svg('<rect x="3.5" y="9" width="17" height="12" rx="2" fill="#e5484d"/><rect x="2.5" y="6.5" width="19" height="4.5" rx="1.5" fill="#ff6b6f"/><rect x="10.6" y="6.5" width="2.8" height="14.5" fill="#ffc83d"/><path d="M12 6.5C9.5 2.5 6 3.5 7 5.6c.6 1.2 3 .9 5 .9zM12 6.5c2.5-4 6-3 5-.9-.6 1.2-3 .9-5 .9z" fill="#ffc83d" stroke="#e39a0b" stroke-width=".8"/>'),
    radio: svg('<rect x="2.5" y="7" width="19" height="13" rx="3" fill="#ff9f43"/><path d="M6 7l11-4.5" stroke="#5b6b82" stroke-width="1.4" stroke-linecap="round"/><circle cx="8.5" cy="13.5" r="3.5" fill="#2a3550"/><circle cx="8.5" cy="13.5" r="1.4" fill="#ff9f43"/><rect x="14" y="10.5" width="5" height="2" rx=".8" fill="#fff3e0"/><rect x="14" y="14.5" width="5" height="2" rx=".8" fill="#fff3e0"/>'),
    soundOn: svg('<path d="M3.5 9.5h3.5L12 5v14l-5-4.5H3.5z" fill="#e8eef7"/><path d="M15 9a4 4 0 0 1 0 6M17.6 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="#4fc3f7" stroke-width="2" stroke-linecap="round"/>'),
    soundOff: svg('<path d="M3.5 9.5h3.5L12 5v14l-5-4.5H3.5z" fill="#9fb3c8"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5" stroke="#ff6b6f" stroke-width="2.2" stroke-linecap="round"/>'),
    music: svg('<path d="M9 17.5V5.5l11-2.5v12" fill="none" stroke="#b388ff" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="6.5" cy="17.8" rx="3.2" ry="2.6" fill="#b388ff"/><ellipse cx="17.5" cy="15.3" rx="3.2" ry="2.6" fill="#b388ff"/>'),
    menu: svg('<rect x="4" y="5" width="16" height="2.8" rx="1.4" fill="currentColor"/><rect x="4" y="10.6" width="16" height="2.8" rx="1.4" fill="currentColor"/><rect x="4" y="16.2" width="16" height="2.8" rx="1.4" fill="currentColor"/>'),
    shop: svg('<rect x="3.5" y="10" width="17" height="11" rx="1" fill="#e8eef7"/><rect x="6" y="13" width="5" height="8" fill="#5b6b82"/><rect x="13" y="13" width="5" height="4.5" rx=".6" fill="#4fc3f7"/><path d="M2.5 10.5L4.5 4h15l2 6.5z" fill="#3d7be0"/><path d="M5.6 4l-1.3 6.5M9.5 4L8.8 10.5M14.5 4l.7 6.5M18.4 4l1.3 6.5" stroke="#fff" stroke-width="1.6"/><path d="M2.5 10.5a2.4 2.4 0 0 0 4.8 0 2.4 2.4 0 0 0 4.7 0 2.4 2.4 0 0 0 4.7 0 2.4 2.4 0 0 0 4.8 0" fill="#3d7be0"/>'),
    factory: svg('<path d="M2.5 21V11l5 3V11l5 3V11l5 3V4h3.5v17z" fill="#c8553d"/><rect x="17.5" y="2.5" width="3.5" height="2" fill="#8f3a29"/><g fill="#ffd27a"><rect x="5" y="16" width="2.5" height="2.2"/><rect x="10" y="16" width="2.5" height="2.2"/><rect x="15" y="16" width="2.5" height="2.2"/></g><circle cx="15.5" cy="2.6" r="1.6" fill="#c5cbd6"/><circle cx="13" cy="1.6" r="1.1" fill="#dfe3ea"/>'),
    robot: svg('<path d="M2.5 21V11l5 3V11l5 3V4h7v17z" fill="#5b6b82"/><circle cx="16" cy="9" r="2.8" fill="#4fc3f7"/><circle cx="16" cy="9" r="1.1" fill="#e1f5fe"/><path d="M14.5 2.5l1.5 1.5 1.5-1.5" stroke="#ffc83d" stroke-width="1.4" fill="none" stroke-linecap="round"/><g fill="#ffd27a"><rect x="5" y="16" width="2.5" height="2.2"/><rect x="10" y="16" width="2.5" height="2.2"/><rect x="14.8" y="15" width="2.6" height="3.2"/></g>'),
    trade: svg('<rect x="2.5" y="7" width="19" height="13" rx="2.5" fill="#a5673f"/><path d="M8.5 7V5.2A1.7 1.7 0 0 1 10.2 3.5h3.6a1.7 1.7 0 0 1 1.7 1.7V7" fill="none" stroke="#6d4127" stroke-width="1.8"/><rect x="2.5" y="11" width="19" height="2" fill="#6d4127"/><rect x="10" y="10" width="4" height="4" rx=".8" fill="#ffc83d"/>'),
    city: svg('<rect x="2.5" y="9" width="6.5" height="12" fill="#e2b48f"/><rect x="8" y="3" width="7.5" height="18" fill="#9fcac0"/><rect x="14.5" y="7" width="7" height="14" fill="#d89f78"/><g fill="#fff6c9"><rect x="4" y="11" width="1.5" height="1.5"/><rect x="6" y="11" width="1.5" height="1.5"/><rect x="4" y="14" width="1.5" height="1.5"/><rect x="6" y="14" width="1.5" height="1.5"/><rect x="9.8" y="5.5" width="1.6" height="1.6"/><rect x="12.2" y="5.5" width="1.6" height="1.6"/><rect x="9.8" y="8.5" width="1.6" height="1.6"/><rect x="12.2" y="8.5" width="1.6" height="1.6"/><rect x="9.8" y="11.5" width="1.6" height="1.6"/><rect x="12.2" y="11.5" width="1.6" height="1.6"/><rect x="16.2" y="9.5" width="1.5" height="1.5"/><rect x="18.5" y="9.5" width="1.5" height="1.5"/><rect x="16.2" y="12.5" width="1.5" height="1.5"/><rect x="18.5" y="12.5" width="1.5" height="1.5"/></g><rect x="1.5" y="20.5" width="21" height="1.5" rx=".7" fill="#5b6b82"/>'),
    money: svg('<path d="M12 6.5c-5 0-8 4.5-8 9 0 3.5 2.6 5.5 8 5.5s8-2 8-5.5c0-4.5-3-9-8-9z" fill="#43a047"/><path d="M9 6.5L7.5 3h9L15 6.5z" fill="#2e7d32"/><rect x="8.5" y="5.6" width="7" height="2" rx="1" fill="#ffc83d"/><path d="M12 10.5v7M14 11.8h-2.8a1.4 1.4 0 0 0 0 2.8h1.6a1.4 1.4 0 0 1 0 2.8H10" fill="none" stroke="#e8f5e9" stroke-width="1.5" stroke-linecap="round"/>'),
    trophy: svg('<path d="M7 3h10v6.5a5 5 0 0 1-10 0z" fill="#ffc83d"/><path d="M7 5H3.5v1.5A3.5 3.5 0 0 0 7 10M17 5h3.5v1.5A3.5 3.5 0 0 1 17 10" fill="none" stroke="#e39a0b" stroke-width="1.8"/><rect x="10.8" y="14" width="2.4" height="3.5" fill="#e39a0b"/><rect x="7" y="17.5" width="10" height="3.5" rx="1" fill="#a86a00"/><path d="M9.3 5v3.5" stroke="#fff6c9" stroke-width="1.5" stroke-linecap="round"/>'),
    ledger: svg('<path d="M5 3.5h12.5a2 2 0 0 1 2 2V20a1 1 0 0 1-1 1H6.5A2.5 2.5 0 0 1 4 18.5V4.5a1 1 0 0 1 1-1z" fill="#ffc83d"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16h13v5H6.5A2.5 2.5 0 0 1 4 18.5z" fill="#fff6c9"/><rect x="4" y="3.5" width="3" height="12.5" fill="#e39a0b"/><path d="M10 8h6.5M10 11h4.5" stroke="#a86a00" stroke-width="1.4" stroke-linecap="round"/>'),
    walk: svg('<circle cx="13.5" cy="4" r="2.3" fill="#ffc83d"/><path d="M13 7.5l-3 4.5 2.5 2.2-1.5 6.3M13 7.5l2.5 4 3 .5M10 12l-3.5.5M12.5 14.2l3.5 1.8 1 5" fill="none" stroke="#e8eef7" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>'),
    camera: svg('<path d="M3 8a2 2 0 0 1 2-2h2.5L9 3.5h6L16.5 6H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#5b6b82"/><circle cx="12" cy="13" r="4.6" fill="#2a3550"/><circle cx="12" cy="13" r="3" fill="#4fc3f7"/><circle cx="10.9" cy="11.9" r="1" fill="#e1f5fe"/><rect x="16.8" y="8" width="2.2" height="1.4" rx=".5" fill="#ffc83d"/>'),
    rival: svg('<rect x="3.5" y="10" width="17" height="11" rx="1" fill="#e8eef7"/><rect x="6" y="13" width="5" height="8" fill="#5b6b82"/><rect x="13" y="13" width="5" height="4.5" rx=".6" fill="#ff8a80"/><path d="M2.5 10.5L4.5 4h15l2 6.5z" fill="#e5484d"/><path d="M5.6 4l-1.3 6.5M9.5 4L8.8 10.5M14.5 4l.7 6.5M18.4 4l1.3 6.5" stroke="#fff" stroke-width="1.6"/><path d="M2.5 10.5a2.4 2.4 0 0 0 4.8 0 2.4 2.4 0 0 0 4.7 0 2.4 2.4 0 0 0 4.7 0 2.4 2.4 0 0 0 4.8 0" fill="#e5484d"/>'),
    port: svg('<path d="M3 14h18l-2.5 5.5h-13z" fill="#3d7be0"/><rect x="6" y="9" width="12" height="5" rx="1" fill="#e8eef7"/><rect x="9" y="5.5" width="3" height="3.5" fill="#e5484d"/><g fill="#4fc3f7"><circle cx="8.5" cy="11.5" r=".9"/><circle cx="11.5" cy="11.5" r=".9"/><circle cx="14.5" cy="11.5" r=".9"/></g><path d="M2 21c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 4-1" fill="none" stroke="#4fc3f7" stroke-width="1.4"/>'),
    shataf: svg('<path d="M5 20c0-6 2-9 6-10" fill="none" stroke="#e8eef7" stroke-width="2.4" stroke-linecap="round"/><path d="M10 8.5l7-5 3.2 3.2-5 7z" fill="#ffc83d" stroke="#e39a0b" stroke-width="1"/><g fill="#4fc3f7"><circle cx="19" cy="13.5" r="1.1"/><circle cx="21" cy="11" r=".9"/><circle cx="16.5" cy="15.5" r=".9"/></g>'),
  };
  window.GAME_ICONS = ICONS;

  // emoji → icon, for the HUD, dock, camera buttons and menus
  const MAP = {
    '💰': 'coin', '📅': 'calendar', '⭐': 'star', '⏸': 'pause', '📱': 'phone', '📞': 'phone', '⚙': 'gear', '💾': 'save', '🎁': 'gift',
    '📻': 'radio', '🔊': 'soundOn', '🔇': 'soundOff', '🎵': 'music', '☰': 'menu', '🏪': 'shop', '🏭': 'factory', '🤖': 'robot',
    '🤝': 'trade', '🌆': 'city', '🏆': 'trophy', '📒': 'ledger', '🚶': 'walk', '📸': 'camera', '🛳': 'port', '🚿': 'shataf',
  };
  const SRC = '(' + Object.keys(MAP).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\uFE0F?';
  const RE = new RegExp(SRC, 'gu'), HAS = new RegExp(SRC, 'u');

  function iconize(root){
    if(!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode: n =>
      n.parentElement && !n.parentElement.closest('svg, .noIcon, #alerts, #tabBody, #toasts, input, textarea') && HAS.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP});
    const nodes = []; while(walker.nextNode()) nodes.push(walker.currentNode);
    for(const n of nodes){
      RE.lastIndex = 0;
      const span = document.createElement('span'); span.className = 'icw';
      span.innerHTML = n.nodeValue.replace(/[&<>]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'})[c]).replace(RE, (m, e) => ICONS[MAP[e]] || m);
      n.replaceWith(...span.childNodes);
    }
  }

  // money on the hub: the 💰 hub gets the money bag, not the coin
  const fixHub = () => { const m = document.querySelector('#hubs [data-hub="money"] .ti'); if(m && !m.dataset.ic){ m.dataset.ic = 1; m.innerHTML = ICONS.money; } };

  const targets = () => [document.querySelector('header'), document.getElementById('camBtns'), document.getElementById('dock'),
    document.getElementById('pauseBody'), document.getElementById('tsMenu'), document.getElementById('spTitle')];
  let busy = false;
  const run = () => { if(busy) return; busy = true; try{ fixHub(); targets().forEach(iconize); } finally{ busy = false; } };
  const mo = new MutationObserver(run);
  const watch = () => targets().forEach(el => { if(el && !el.dataset.icw){ el.dataset.icw = 1; mo.observe(el, {childList: true, subtree: true, characterData: true}); } });
  watch(); run();
  // panels created later (pause menu) get watched too
  setInterval(() => { watch(); }, 1500);
})();
