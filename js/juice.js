// ============================================================
//  JUICE — feedback that makes actions feel good
//  • money counter rolls to its new value and flashes green / red
//  • coins fly from a sale at the counter into the money counter
//  • buying something bursts sparkles from the button
//  • soft click on menu / dock buttons
// ============================================================
(function(){
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- rolling money counter ----------
  const real = document.getElementById('money');
  const fx = document.createElement('b'); fx.id = 'moneyFx';
  real.after(fx); real.classList.add('moneyReal');
  const stat = real.closest('.stat');
  let shown = null, lastMoney = null, lastT = performance.now(), flashT = 0;
  function tickMoney(now){
    const dt = Math.min(.1, (now - lastT) / 1000); lastT = now;
    if(typeof S !== 'undefined' && S && typeof S.money === 'number' && isFinite(S.money)){
      const m = S.money;
      if(shown === null || reduced) shown = m;
      else { const d = m - shown; shown = Math.abs(d) < .5 ? m : shown + d * Math.min(1, dt * 7); }
      const txt = typeof fmt === 'function' ? fmt(Math.round(shown)) : Math.round(shown);
      if(fx.textContent !== txt) fx.textContent = txt;
      if(lastMoney !== null && Math.abs(m - lastMoney) >= 1 && now - flashT > 250){
        flashT = now;
        stat.classList.remove('gain', 'loss'); void stat.offsetWidth;
        stat.classList.add(m > lastMoney ? 'gain' : 'loss');
      }
      lastMoney = m;
    }
    requestAnimationFrame(tickMoney);
  }
  requestAnimationFrame(tickMoney);

  // ---------- coins flying into the money counter ----------
  let live = 0;
  const coinSvg = () => (window.GAME_ICONS && GAME_ICONS.coin) || '🪙';
  function flyCoins(x, y, n){
    if(reduced || body.classList.contains('photo') || body.classList.contains('titleUp')) return;
    const to = fx.getBoundingClientRect(); if(!to.width) return;
    const tx = to.left + to.width / 2, ty = to.top + to.height / 2;
    for(let i = 0; i < n && live < 30; i++){
      live++;
      const c = document.createElement('div'); c.className = 'flyCoin'; c.innerHTML = coinSvg();
      body.appendChild(c);
      const sx = x + (Math.random() - .5) * 30, sy = y + (Math.random() - .5) * 20;
      const mx = (sx + tx) / 2 + (Math.random() - .5) * 160, my = Math.min(sy, ty) - 60 - Math.random() * 80;
      const pts = []; for(let k = 0; k <= 12; k++){ const u = k / 12, a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, d = u * u;
        pts.push({transform: `translate(${a * sx + b * mx + d * tx}px, ${a * sy + b * my + d * ty}px) scale(${1.15 - .5 * u}) rotate(${u * 540}deg)`, opacity: u > .92 ? 0 : 1}); }
      const anim = c.animate(pts, {duration: 650 + i * 90 + Math.random() * 120, easing: 'cubic-bezier(.45,0,.55,1)', delay: i * 55, fill: 'both'});
      anim.onfinish = () => { c.remove(); live--; stat.classList.remove('bump'); void stat.offsetWidth; stat.classList.add('bump'); };
    }
  }
  window.flyCoins = flyCoins;

  const _serveJ = serve;
  serve = function(){
    const p = queue[0], before = S.sold;
    const ok = _serveJ.apply(this, arguments);
    try{
      if(ok && p && S.sold > before && W3.api){
        const s = W3.api.toScreen(X(p.x), 3, Zof(p.y)), r = W3.api.world.getBoundingClientRect();
        if(s.vis) flyCoins(r.left + s.x, r.top + s.y, Math.min(6, 2 + (S.sold - before)));
      }
    }catch(e){}
    return ok;
  };

  // ---------- purchases burst ----------
  function burst(x, y){
    if(reduced) return;
    const cols = ['#ffc83d', '#ff9f1a', '#4fc3f7', '#7ee081', '#fff'];
    for(let i = 0; i < 12; i++){
      const d = document.createElement('i'); d.className = 'spark'; d.style.background = cols[i % cols.length];
      d.style.left = x + 'px'; d.style.top = y + 'px'; body.appendChild(d);
      const a = i / 12 * Math.PI * 2 + Math.random() * .4, r = 34 + Math.random() * 30;
      d.animate([{transform: 'translate(-50%,-50%) scale(1)', opacity: 1},
                 {transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r}px)) scale(.2)`, opacity: 0}],
                {duration: 520 + Math.random() * 200, easing: 'cubic-bezier(.2,.8,.3,1)'}).onfinish = () => d.remove();
    }
  }
  window.burst = burst;
  // a button with a price that actually took the money → sparkle + chime
  document.addEventListener('click', e => {
    const b = e.target.closest('button[data-cost]'); if(!b || b.disabled) return;
    const before = S.money, x = e.clientX, y = e.clientY;
    setTimeout(() => { if(S.money < before - .01){ burst(x, y); b.classList.remove('bought'); void b.offsetWidth; b.classList.add('bought'); try{ Sound.play('ok'); }catch(err){} } }, 0);
  }, true);

  // ---------- soft click on chrome buttons ----------
  document.addEventListener('click', e => {
    if(e.target.closest('#hubs button, #ledgerBtn, #sidePanel #tabs button, .tsBtn, #menuBtn, #camBtns button, .spClose')) try{ Sound.play('click'); }catch(err){}
  }, true);
})();
