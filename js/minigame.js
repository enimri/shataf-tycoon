'use strict';
// ============================================================
//  INSTALL-AT-HOME MINI-GAME
//  Four steps. A marker sweeps across a gauge — stop it in the green zone.
// ============================================================
const MiniGame = (() => {
  const ZONES = [.26, .2, .15, .11];
  const SPEEDS = [1.0, 1.25, 1.5, 1.8];
  let cv, ctx, job, done, stepI, marker, dir, results, anim, spray, raf, finished;

  function el(id){ return document.getElementById(id); }
  function start(j, cb){
    job = j; done = cb; stepI = 0; marker = 0; dir = 1; results = []; spray = 0; finished = false;
    zoneAt = Math.random() * (1 - ZONES[0]);
    cv = el('mgCanvas'); ctx = cv.getContext('2d');
    el('mgTitle').textContent = t('mg_title', {c: homeName(j.c)});
    el('mgResult').style.display = 'none';
    el('mgActions').style.display = 'flex';
    el('mgModal').style.display = 'flex';
    updateText();
    cancelAnimationFrame(raf);
    let last = performance.now();
    const loop = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if(!finished && stepI < 4){
        marker += dir * SPEEDS[stepI] * dt;
        if(marker > 1){ marker = 1; dir = -1; } if(marker < 0){ marker = 0; dir = 1; }
      }
      if(spray > 0) spray -= dt;
      draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }
  let zoneAt = .4;
  function updateText(){
    el('mgStep').textContent = stepI < 4 ? `${t('mg_step')} ${stepI + 1}/4 — ${t('mg_s' + (stepI + 1))}` : '';
    el('mgScore').textContent = results.map(r => r ? '✅' : '💦').join(' ');
  }
  function press(){
    if(finished || stepI >= 4) return;
    const ok = marker >= zoneAt && marker <= zoneAt + ZONES[stepI];
    results.push(ok);
    if(ok) Sound.play('ok'); else { Sound.play('leak'); spray = 1.2; }
    stepI++;
    if(stepI < 4) zoneAt = Math.random() * (1 - ZONES[stepI]);
    updateText();
    if(stepI >= 4) setTimeout(finish, 900);
  }
  function finish(){
    finished = true;
    const score = results.filter(Boolean).length;
    el('mgActions').style.display = 'none';
    el('mgResult').style.display = 'block';
    const pay = Math.round(S.price[job.kind] + job.labor * score / 4 + (score === 4 ? job.labor * 0.25 : 0));
    el('mgResultText').innerHTML = `<b>${t(score === 4 ? 'mg_perfect' : score >= 2 ? 'mg_good' : 'mg_bad')}</b><br>${t('mg_paid', {p: fmt(pay), s: score})}`;
  }
  function collect(){
    cancelAnimationFrame(raf);
    el('mgModal').style.display = 'none';
    const score = results.filter(Boolean).length;
    if(done) done(score);
  }

  // ---------- drawing ----------
  function rr(x, y, w, h, r){ ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function draw(){
    const W = cv.width, H = cv.height;
    // wall tiles
    ctx.fillStyle = '#e3eef5'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#c3d3de'; ctx.lineWidth = 1;
    for(let x = 0; x < W; x += 40){ ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 290); ctx.stroke(); }
    for(let y = 0; y < 290; y += 40){ ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // floor
    ctx.fillStyle = '#b9a78f'; ctx.fillRect(0, 290, W, H - 290);
    // toilet
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#b0bec5'; ctx.lineWidth = 2;
    rr(250, 150, 100, 70, 10); ctx.fill(); ctx.stroke();                 // tank
    rr(240, 215, 130, 30, 12); ctx.fill(); ctx.stroke();                 // seat
    ctx.beginPath(); ctx.moveTo(255, 245); ctx.lineTo(355, 245); ctx.lineTo(335, 290); ctx.lineTo(275, 290); ctx.closePath(); ctx.fill(); ctx.stroke();
    // pipe from wall
    ctx.fillStyle = '#90a4ae'; ctx.fillRect(400, 120, 14, 110); ctx.fillRect(400, 120, 60, 14);
    // step 1: valve
    const valveClosed = results.length >= 1;
    ctx.save(); ctx.translate(407, 175); ctx.rotate(valveClosed ? Math.PI / 2 : 0);
    ctx.fillStyle = '#d32f2f'; rr(-22, -5, 44, 10, 4); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#607d8b'; ctx.beginPath(); ctx.arc(407, 175, 7, 0, Math.PI * 2); ctx.fill();
    // step 2: T-valve
    if(results.length >= 2){ ctx.fillStyle = '#b0bec5'; rr(396, 210, 22, 30, 4); ctx.fill(); ctx.fillStyle = '#78909c'; rr(380, 220, 20, 10, 3); ctx.fill(); }
    // step 3: hose + shataf
    const kindColor = {basic: '#f5f5f5', chrome: '#cfd8dc', gold: '#e8b923', smart: '#37474f'}[job ? job.kind : 'basic'];
    if(results.length >= 3){
      ctx.strokeStyle = '#9aa9b9'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(382, 225); ctx.bezierCurveTo(360, 280, 450, 300, 455, results.length >= 4 ? 140 : 250); ctx.stroke();
    }
    // step 4: holder
    if(results.length >= 4){
      ctx.fillStyle = '#78909c'; rr(445, 118, 24, 12, 3); ctx.fill();
      drawShataf(457, 140, kindColor);
    } else if(results.length >= 3) drawShataf(455, 255, kindColor);
    // spray when leaking
    if(spray > 0){
      ctx.fillStyle = 'rgba(66,165,245,.7)';
      for(let i = 0; i < 40; i++){ const a = -Math.PI / 2 + (Math.random() - .5) * 1.6, r = Math.random() * 90 * (1.2 - spray / 1.2 + .3); ctx.beginPath(); ctx.arc(407 + Math.cos(a) * r, 200 + Math.sin(a) * r + r * r / 140, 3, 0, Math.PI * 2); ctx.fill(); }
    }
    // gauge
    if(!finished && stepI < 4){
      const gx = 40, gy = 330, gw = W - 80, gh = 26;
      ctx.fillStyle = '#263238'; rr(gx - 4, gy - 4, gw + 8, gh + 8, 8); ctx.fill();
      ctx.fillStyle = '#ef5350'; ctx.fillRect(gx, gy, gw, gh);
      ctx.fillStyle = '#ffca28'; ctx.fillRect(gx + (zoneAt - .05) * gw, gy, (ZONES[stepI] + .1) * gw, gh);
      ctx.fillStyle = '#66bb6a'; ctx.fillRect(gx + zoneAt * gw, gy, ZONES[stepI] * gw, gh);
      ctx.fillStyle = '#fff'; ctx.fillRect(gx + marker * gw - 3, gy - 8, 6, gh + 16);
    }
  }
  function drawShataf(x, y, color){
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = color; ctx.strokeStyle = '#607d8b'; ctx.lineWidth = 2;
    rr(-7, 0, 14, 40, 6); ctx.fill(); ctx.stroke();
    rr(-30, -14, 40, 18, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2f7fd8'; ctx.beginPath(); ctx.arc(-24, -5, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  document.addEventListener('keydown', e => { if(e.code === 'Space' && el('mgModal').style.display === 'flex'){ e.preventDefault(); press(); } });
  return {start, press, collect};
})();
