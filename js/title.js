// ============================================================
//  Title screen & pause menu
//  The title shows over a slowly orbiting 3D city while the game is held
//  paused. Esc (or the ☰ button) opens the pause menu in-game.
// ============================================================
(function(){
  const el = id => document.getElementById(id);
  const body = document.body;

  Object.assign(STR, {
    ts_continue: ['Continue', 'متابعة'], ts_new: ['New game', 'لعبة جديدة'], ts_load: ['Load game', 'تحميل لعبة'],
    ts_settings: ['Settings', 'الإعدادات'], ts_loading: ['Loading the city…', 'جاري تحميل المدينة…'],
    ts_tag: ['Build a bathroom empire, one shataf at a time', 'ابنِ إمبراطورية الحمّامات، شطافة شطافة'],
    ts_day: ['Day {d}', 'اليوم {d}'], ts_over: ['Bankrupt', 'مُفلس'],
    ps_title: ['Paused', 'إيقاف مؤقت'], ps_resume: ['Resume', 'استئناف'], ps_save: ['Save game', 'حفظ اللعبة'],
    ps_saved: ['Game saved', 'تم حفظ اللعبة'], ps_menu: ['Main menu', 'القائمة الرئيسية'], ps_hint: ['Esc to resume', 'Esc للاستئناف'],
    menu: ['Menu', 'القائمة'],
  });

  // ---------- title screen ----------
  const ts = document.createElement('div'); ts.id = 'titleScreen';
  ts.innerHTML = `<div class="tsShade"></div>
    <div class="tsInner">
      <div class="tsLogo">
        <div class="tsBadge">🚿</div>
        <div class="tsWords"><span class="tsW1">SHATAF</span><span class="tsW2">TYCOON</span></div>
        <div class="tsAr">إمبراطورية الشطافات</div>
        <div class="tsTag" id="tsTag"></div>
      </div>
      <div class="tsMenu" id="tsMenu"></div>
    </div>
    <div class="tsFoot">v1.0 · 3D · <span id="tsLangNote"></span></div>`;
  body.appendChild(ts);

  // starting or loading a game reloads the page; that reload goes straight into the game
  const SKIP = 'shatafSkipTitle';
  let skip = false; try{ skip = sessionStorage.getItem(SKIP) === '1'; sessionStorage.removeItem(SKIP); }catch(e){}
  const armSkip = () => { try{ sessionStorage.setItem(SKIP, '1'); }catch(e){} setTimeout(() => { try{ sessionStorage.removeItem(SKIP); }catch(e){} }, 4000); };
  for(const fn of ['startNew', 'useSave', 'loadSaveCode']){
    if(typeof window[fn] !== 'function') continue;
    const orig = window[fn];
    window[fn] = function(){ armSkip(); return orig.apply(this, arguments); };
  }

  let titleUp = !skip, ready = false, pendingDaily = false;
  if(titleUp) body.classList.add('titleUp'); else ts.classList.add('gone');
  const hasSave = typeof HAD_SAVE !== 'undefined' && HAD_SAVE;

  function renderTitle(){
    el('tsTag').textContent = t('ts_tag');
    el('tsLangNote').textContent = ({en:'English',ar:'العربية',fr:'Français',tr:'Türkçe',de:'Deutsch',ur:'اردو',id:'Bahasa Indonesia',ms:'Bahasa Melayu',bn:'বাংলা'})[S.lang]||'English';
    const info = hasSave ? `${t('ts_day', {d: S.day})} · ${fmt(S.money)} · ${S.over ? t('ts_over') : t('mode_' + (S.mode || 'classic'))}` : '';
    const dis = ready ? '' : ' disabled';
    el('tsMenu').innerHTML = (ready ? '' : `<div class="tsLoading"><i></i>${t('ts_loading')}</div>`) +
      (hasSave ? `<button class="tsBtn main" onclick="titleContinue()"${dis}><b>▶ ${t('ts_continue')}</b><small>${info}</small></button>` : '') +
      `<button class="tsBtn${hasSave ? '' : ' main'}" onclick="titleNew()"${dis}><b>✨ ${t('ts_new')}</b></button>
      <div class="tsRow">
        <button class="tsBtn small" onclick="openSaves()"${dis}>💾 ${t('ts_load')}</button>
        <button class="tsBtn small" onclick="openSettings()"${dis}>⚙️ ${t('ts_settings')}</button>
        <button class="tsBtn small" onclick="titleLang()">🌐 ${({en:'English',ar:'العربية',fr:'Français',tr:'Türkçe',de:'Deutsch',ur:'اردو',id:'Bahasa Indonesia',ms:'Bahasa Melayu',bn:'বাংলা'})[S.lang]||'English'}</button>
      </div>`;
  }
  window.renderTitle = renderTitle;
  window.titleLang = () => { if(typeof toggleLang === 'function') toggleLang(renderTitle); else renderTitle(); };
  window.titleContinue = () => { hideTitle(); };
  window.titleNew = () => { openNewGameModal(false); };

  function showTitle(){
    titleUp = true; body.classList.add('titleUp'); ts.classList.remove('gone'); paused = true;
    document.querySelectorAll('.modal').forEach(m => { if(m.style.display === 'flex') m.style.display = 'none'; });
    body.classList.remove('panelOpen', 'ledgerOpen');
    renderTitle();
  }
  function hideTitle(){
    titleUp = false; body.classList.remove('titleUp'); ts.classList.add('gone'); paused = false;
    if(typeof W3 !== 'undefined' && W3.camView) try{ W3.camView('all'); }catch(e){}
    if(typeof Sound !== 'undefined') try{ Sound.init(); Sound.apply(); }catch(e){}
    if(pendingDaily){ pendingDaily = false; setTimeout(() => openDaily(false), 700); }
    if(typeof renderAll === 'function') renderAll();
  }
  window.showTitle = showTitle;

  // keep the game frozen behind the title, whatever closes a popup meanwhile
  setInterval(() => { if(titleUp) paused = true; }, 100);

  // the new-game window opened from the title returns to the title on Cancel
  const _closeNG = closeNewGame;
  closeNewGame = function(){ _closeNG(); if(titleUp) paused = true; };

  // the daily gift pops up after the player is actually in the game
  const _openDaily = openDaily;
  openDaily = function(manual){ if(titleUp && !manual){ pendingDaily = true; return; } return _openDaily(manual); };

  // ---------- startup: the title replaces the first-run new-game window ----------
  const _startT = startGame;
  startGame = function(){
    _startT();
    const nm = el('newModal'); if(nm && nm.style.display === 'flex') nm.style.display = 'none';
    ready = true; renderTitle();
    if(titleUp) paused = true;
    // slow orbit around the street while the title is up
    const A = W3.api; let ang = .6;
    W3.hooks.push(dt => {
      if(!titleUp) return;
      ang += dt * .045;
      A.camera.position.set(-6 + Math.cos(ang) * 46, 17 + Math.sin(ang * .7) * 3, 6 + Math.sin(ang) * 30);
      A.controls.target.set(-8, 3, 0);
    });
  };
  renderTitle();

  // ---------- pause menu ----------
  const pm = document.createElement('div'); pm.className = 'modal'; pm.id = 'pauseModal';
  pm.innerHTML = '<div id="pauseBody"></div>';
  body.appendChild(pm);
  function openPause(){
    if(titleUp) return;
    el('pauseBody').innerHTML = `<h2 class="psTitle">⏸ ${t('ps_title')}</h2>
      <div class="psMenu">
        <button class="tsBtn main" onclick="closePause()"><b>▶ ${t('ps_resume')}</b></button>
        <button class="tsBtn" onclick="pauseSave()"><b>💾 ${t('ps_save')}</b></button>
        <div class="tsRow">
          <button class="tsBtn small" onclick="closePause();openSaves()">📂 ${t('ts_load')}</button>
          <button class="tsBtn small" onclick="closePause();openSettings()">⚙️ ${t('ts_settings')}</button>
        </div>
        <button class="tsBtn quit" onclick="pauseToMenu()"><b>🏠 ${t('ps_menu')}</b></button>
      </div>
      <div class="muted psHint">${t('ps_hint')}</div>`;
    pm.style.display = 'flex'; paused = true;
  }
  window.openPause = openPause;
  window.closePause = () => { pm.style.display = 'none'; paused = false; };
  window.pauseSave = () => { save(); toast('💾 ' + t('ps_saved')); };
  window.pauseToMenu = () => { save(); pm.style.display = 'none'; showTitle(); };

  // Esc in the game with nothing else open → pause menu (layout.js closes panels first)
  addEventListener('keydown', e => {
    if(e.key !== 'Escape' || titleUp) return;
    if([...document.querySelectorAll('.modal')].some(m => m.style.display === 'flex')) return;
    if(body.classList.contains('panelOpen') || body.classList.contains('ledgerOpen')) return;
    if(['photo', 'walking', 'driving', 'replaying'].some(c => body.classList.contains(c))) return;
    e.stopImmediatePropagation(); openPause();
  }, true);

  // ☰ button at the end of the HUD
  const mb = document.createElement('button'); mb.id = 'menuBtn'; mb.type = 'button'; mb.textContent = '☰';
  mb.onclick = openPause;
  const setMbTitle = () => { mb.title = t('menu'); };
  document.querySelector('header').appendChild(mb); setMbTitle();
})();
