// ============================================================
//  THE PHONE IN YOUR HAND (first-person view)
//  In POV the bars and labels on the screen go away and live on the phone instead:
//  money, time, shelves, and a notification for everything that needs you.
//  Lowered, it shows the time, your cash and the newest notifications. Q or a tap raises it.
//  It is the game's own phone (js/extras5-ui.js) with one more app, 🔔 Home.
// ============================================================
const PovPhone = {};
(function(){
  Object.assign(STR, {
    app_home: ['Home', 'الرئيسية'], ph_alerts: ['Notifications', 'الإشعارات'], ph_none: ['All good. Nothing needs you right now.', 'كله تمام، ما في شي محتاجك هلأ.'], ph_recent: ['Earlier', 'قبل شوي'], ph_shelves: ['On the shelves', 'على الرفوف'],
  });
  const TR = {
    fr: ['Accueil', 'Notifications', 'Tout va bien. Rien ne vous attend.', 'Plus tôt', 'En rayon'], tr: ['Ana ekran', 'Bildirimler', 'Her şey yolunda. Şu an seni bekleyen bir şey yok.', 'Daha önce', 'Raflarda'],
    de: ['Start', 'Mitteilungen', 'Alles gut. Gerade braucht dich nichts.', 'Früher', 'Im Regal'], ur: ['ہوم', 'اطلاعات', 'سب ٹھیک ہے۔ ابھی کسی چیز کو آپ کی ضرورت نہیں۔', 'پہلے', 'شیلف پر'],
    id: ['Beranda', 'Notifikasi', 'Semua beres. Tidak ada yang membutuhkanmu sekarang.', 'Sebelumnya', 'Di rak'], ms: ['Utama', 'Pemberitahuan', 'Semua baik. Tiada apa yang memerlukan anda sekarang.', 'Tadi', 'Di rak'],
    bn: ['হোম', 'নোটিফিকেশন', 'সব ঠিক আছে। এখন কিছুই আপনার অপেক্ষায় নেই।', 'আগের', 'তাকে আছে'],
  };
  for(const l in TR) if(window.LANG_DICT && LANG_DICT[l]) ['app_home', 'ph_alerts', 'ph_none', 'ph_recent', 'ph_shelves'].forEach((k, i) => { LANG_DICT[l][k] = TR[l][i]; });

  const safe = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const phone = () => document.getElementById('phone'), isUp = PovPhone.isUp = () => !!(phone() && phone().classList.contains('open'));
  const recent = []; let fresh = 0, peek, wasUp = false, tick = 0, acts = [];

  // every message the game pops up is kept, so the phone can show it later
  const _toast = toast;
  toast = function(msg, bad){
    _toast.apply(this, arguments);
    recent.unshift({msg: String(msg), bad: !!bad, day: S.day, at: clockStr()}); if(recent.length > 20) recent.pop();
    if(POV.on){ fresh = performance.now(); tick = 0; if(peek){ peek.classList.remove('buzz'); void peek.offsetWidth; peek.classList.add('buzz'); } }
  };

  // ---------- what needs you ----------
  function alerts(){
    const list = [];
    if(S.call && !S.call.done) list.push({html: `📞 ${t('app_call')}`, act: () => togglePhone('call')});
    if(S.unread) list.push({html: `💬 ${t('app_msgs')} (${S.unread})`, act: () => togglePhone('msgs')});
    // the yellow and red labels: grandpa's story, events, loans, strikes of bad luck…
    document.querySelectorAll('#alerts .chip.ev, #alerts .chip.bad').forEach(c => list.push({html: c.innerHTML, bad: c.classList.contains('bad'), act: c.onclick ? () => { lower(); c.click(); } : null}));
    S.factories.forEach((f, i) => {
      if(!f.owned) return; const st = factoryStatus(i);
      if(['strike', 'power', 'full', 'cash'].includes(st.code)) list.push({html: `🏭 <b>${t('f' + (i + 1))}</b><br>${t('st_' + st.code)}`, bad: true, act: () => { lower(); if(Walk.active) Walk.stop(); if(window.openBuildingTab) openBuildingTab('factories', ['factory', 'f2', 'f3'][i], i); }});
    });
    const empty = [...new Set(S.factories.filter(f => f.owned).map(f => f.product))].filter(k => S.store[k] <= 0);
    if(empty.length && isOpen()) list.push({html: `📦 <b>${t('ia_oos')}</b><br>${empty.map(k => t('ps_' + k)).join(', ')}`, bad: true});
    return list;
  }
  PovPhone.alerts = alerts;
  PovPhone.act = i => { const a = acts[i]; if(a && a.act) a.act(); };

  // ---------- the Home app ----------
  PovPhone.home = () => {
    acts = alerts();
    const pills = [...document.querySelectorAll('#alerts .chip:not(.ev):not(.bad)')].map(c => `<span>${c.innerHTML}</span>`).join('');
    const kinds = Object.keys(S.store).filter(k => k !== 'hose' && (S.store[k] > 0 || S.factories.some(f => f.owned && f.product === k)));
    const shelf = kinds.map(k => `<div class="row between"><span>${t('ps_' + k)}</span><b class="${S.store[k] ? '' : 'phBad'}">${S.store[k]}/${storeCap()}</b></div>`).join('');
    return `<div class="phHero"><div class="phCash ${S.money < 0 ? 'phBad' : ''}">${fmt(S.money)}</div><div>${t('day')} ${S.day} · ${clockStr()} · ${isOpen() ? '🟢 ' + t('open') : '🔴 ' + t('closed_until', {h: OPEN})}</div><div>⭐ ${S.rep.toFixed(1)} / 5</div></div>
      <div class="phH">🔔 ${t('ph_alerts')}${acts.length ? ` <i>${acts.length}</i>` : ''}</div>
      ${acts.length ? acts.map((a, i) => a.act ? `<button class="phN ${a.bad ? 'bad' : ''}" onclick="PovPhone.act(${i})"><span>${a.html}</span><em>›</em></button>` : `<div class="phN ${a.bad ? 'bad' : ''}"><span>${a.html}</span></div>`).join('') : `<div class="phN ok"><span>✅ ${t('ph_none')}</span></div>`}
      ${pills ? `<div class="phPills">${pills}</div>` : ''}
      ${shelf ? `<div class="phH">🏪 ${t('ph_shelves')}</div><div class="phN col">${shelf}</div>` : ''}
      <div class="phSpeed">${[0, 1, 2, 4].map(s => `<button class="${S.speed === s ? 'on' : ''}" aria-label="${s ? s + '×' : t('ka_pause')}" onclick="setSpeed(${s});renderPhone()">${s ? s + '×' : '⏸'}</button>`).join('')}<button aria-label="${t('settings')}" onclick="PovPhone.lower();openSettings()">⚙️</button></div>
      ${recent.length ? `<div class="phH">🕘 ${t('ph_recent')}</div>` + recent.slice(0, 10).map(r => `<div class="phN old ${r.bad ? 'bad' : ''}"><span>${safe(r.msg)}<small>${t('day')} ${r.day} · ${r.at}</small></span></div>`).join('') : ''}`;
  };

  // ---------- raising and lowering ----------
  const lower = PovPhone.lower = () => { if(isUp()) togglePhone(); };
  PovPhone.toggle = () => { if(isUp()) lower(); else { try{ Sound.play('click'); }catch(e){} togglePhone('home'); } };

  // a right hand: palm and sleeve behind the phone, fingertips and thumb in front of it
  const SKIN = '#e0ac83', DARK = '#c48f68';
  const back = `<svg class="phHand" viewBox="0 0 300 520" aria-hidden="true"><path d="M205 640 L190 470 Q180 380 240 330 L322 300 Q350 330 338 400 L372 640Z" fill="${SKIN}"/><path d="M190 700 L192 575 L372 555 L400 700Z" fill="#14324f"/></svg>`;
  const front = `<svg class="phHand" viewBox="0 0 300 520" aria-hidden="true">${[250, 300, 350, 398].map((y, i) => `<rect x="-24" y="${y}" width="${38 - i * 2}" height="42" rx="19" fill="${SKIN}" stroke="${DARK}" stroke-width="1.5"/>`).join('')}<path d="M340 420 Q352 330 312 262 Q298 240 286 252 Q276 264 286 290 Q302 340 292 430Z" fill="${SKIN}" stroke="${DARK}" stroke-width="1.5"/></svg>`;

  function build(){
    peek = document.createElement('button'); peek.id = 'povPeek'; peek.type = 'button'; peek.onclick = () => PovPhone.toggle();
    peek.innerHTML = `${back}<div class="pkCase"><div class="pkScreen"></div></div>${front}`; document.body.appendChild(peek);
    const b = document.createElement('div'), f = document.createElement('div'); b.id = 'povHandB'; f.id = 'povHandF'; b.innerHTML = back; f.innerHTML = front; document.body.append(b, f);
    addEventListener('keydown', e => {
      if(!POV.on || e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
      if(e.code === 'KeyQ'){ const up = isUp(); PovPhone.toggle(); if(up) POV.look(); e.preventDefault(); }
    });
    // Esc puts the phone away first; the next Esc leaves POV
    addEventListener('keydown', e => { if(POV.on && isUp() && e.code === 'Escape'){ lower(); e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    const calm = matchMedia('(prefers-reduced-motion:reduce)');
    W3.hooks.push(() => {
      const up = POV.on && isUp(); if(up !== wasUp){ wasUp = up; document.body.classList.toggle('povPhoneUp', up); }
      if(!POV.on || up) return;
      if(!calm.matches){ const P = Walk.P, tr = P.walking ? `translate(${(Math.cos(P.phase) * 4).toFixed(1)}px,${(Math.abs(Math.sin(P.phase)) * 6).toFixed(1)}px)` : ''; if(peek._tr !== tr) peek.style.transform = peek._tr = tr; }
      const now = performance.now(); if(now - tick < 400) return; tick = now;
      const list = alerts(), top = [];
      if(recent.length && now - fresh < 6000) top.push(`<div class="pkN ${recent[0].bad ? 'bad' : 'new'}">${safe(recent[0].msg)}</div>`);
      for(const a of list) if(top.length < 3) top.push(`<div class="pkN ${a.bad ? 'bad' : ''}">${a.html}</div>`);
      const html = `<div class="pkT"><b>${clockStr()}</b><span>${t('day')} ${S.day}</span></div><div class="pkM ${S.money < 0 ? 'phBad' : ''}">${fmt(S.money)}</div>${top.join('')}${list.length ? `<i class="pkB">${list.length}</i>` : ''}`;
      const sc = peek.querySelector('.pkScreen'); if(sc._h !== html){ sc._h = html; sc.innerHTML = html; }
      const name = `${t('phone')} (Q)`; if(peek.title !== name){ peek.title = name; peek.setAttribute('aria-label', name); }
    });
  }
  const _start = startGame;
  startGame = function(){ _start.apply(this, arguments); try{ build(); }catch(e){ console.warn('povphone', e); } };
})();
