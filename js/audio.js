'use strict';
// ============================================================
//  SOUND — everything is synthesized with WebAudio (no files)
// ============================================================
const Sound = (() => {
  let ctx = null, master, sfxGain, musicGain, ambGain, rainGain, nextNote = 0, step = 0, timer = null, phrase = [];
  // Hijaz scale on D (D Eb F# G A Bb C D)
  // music styles: the store's sound system can play different genres
  const STYLES = {
    oud:    {scale: [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 523.25, 587.33, 622.25, 739.99], eighth: .3, rhythm: ['D', 'T', '', 'T', 'D', '', 'T', ''], inst: 'pluck'},
    jazz:   {scale: [261.63, 293.66, 311.13, 349.23, 392.0, 440.0, 466.16, 523.25, 587.33, 622.25], eighth: .34, rhythm: ['D', '', 'H', 'S', 'D', '', 'H', 'S'], inst: 'keys', swing: .12},
    pop:    {scale: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0], eighth: .24, rhythm: ['D', 'H', 'T', 'H', 'D', 'H', 'T', 'H'], inst: 'synth'},
    lounge: {scale: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99], eighth: .42, rhythm: ['D', '', '', 'H', '', '', 'H', ''], inst: 'pad'},
  };
  let ST = STYLES.oud, SCALE = ST.scale, EIGHTH = ST.eighth, RHYTHM = ST.rhythm;
  function useStyle(){ const k = typeof S !== 'undefined' && S.musicStyle && STYLES[S.musicStyle] ? S.musicStyle : 'oud'; if(ST !== STYLES[k]){ ST = STYLES[k]; SCALE = ST.scale; EIGHTH = ST.eighth; RHYTHM = ST.rhythm; } }

  function noiseBuffer(sec){
    const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0);
    for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function init(){
    if(ctx) return;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){ return; }
    master = ctx.createGain(); master.gain.value = .8; master.connect(ctx.destination);
    sfxGain = ctx.createGain(); sfxGain.connect(master);
    musicGain = ctx.createGain(); musicGain.connect(master);
    ambGain = ctx.createGain(); ambGain.connect(master);
    rainGain = ctx.createGain(); rainGain.gain.value = 0; rainGain.connect(master);
    // street ambience: low rumble + rain hiss
    const nb = noiseBuffer(4);
    const a = ctx.createBufferSource(); a.buffer = nb; a.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 400;
    a.connect(lp); lp.connect(ambGain); a.start();
    const r = ctx.createBufferSource(); r.buffer = nb; r.loop = true;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500;
    r.connect(hp); hp.connect(rainGain); r.start();
    apply();
    timer = setInterval(schedule, 80);
  }
  function apply(){
    if(!ctx) return;
    const on = typeof S !== 'undefined' ? S : {sound: true, music: true};
    sfxGain.gain.value = on.sound ? 1 : 0;
    ambGain.gain.value = on.sound ? .035 : 0;
    musicGain.gain.value = on.music ? .16 : 0;
  }
  function tone(freq, t0, dur, type = 'sine', vol = .3, dest = sfxGain){
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .008); g.gain.exponentialRampToValueAtTime(.0008, t0 + dur);
    o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + dur + .05);
  }
  function noise(t0, dur, vol, freq, q = 1, dest = sfxGain){
    const s = ctx.createBufferSource(); s.buffer = noiseBuffer(Math.max(.1, dur + .05));
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0008, t0 + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t0); s.stop(t0 + dur + .05);
  }
  function playNote(freq, t0, dur, vol){
    if(ST.inst === 'keys'){ tone(freq, t0, dur * 1.2, 'triangle', vol * .5, musicGain); tone(freq * 2, t0, dur * .5, 'sine', vol * .15, musicGain); return; }
    if(ST.inst === 'synth'){ tone(freq, t0, dur * .6, 'square', vol * .18, musicGain); tone(freq * 1.005, t0, dur * .6, 'sawtooth', vol * .12, musicGain); return; }
    if(ST.inst === 'pad'){ tone(freq, t0, dur * 2.5, 'sine', vol * .45, musicGain); tone(freq * 1.5, t0, dur * 2, 'sine', vol * .12, musicGain); return; }
    pluck(freq, t0, dur, vol);
  }
  function pluck(freq, t0, dur, vol){
    // oud-like: bright attack, fast decay, a little detune
    tone(freq, t0, dur, 'sawtooth', vol * .35, musicGain);
    tone(freq * 1.003, t0, dur * .8, 'triangle', vol * .6, musicGain);
    tone(freq * 2, t0, dur * .3, 'sine', vol * .2, musicGain);
  }
  function newPhrase(){
    let i = Math.floor(Math.random() * 5);
    phrase = [];
    for(let n = 0; n < 16; n++){
      if(Math.random() < .25){ phrase.push(null); continue; }
      i = Math.max(0, Math.min(SCALE.length - 1, i + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
      phrase.push(i);
    }
    phrase[15] = 0;
  }
  function schedule(){
    if(!ctx) return;
    if(nextNote < ctx.currentTime) nextNote = ctx.currentTime + .05;
    while(nextNote < ctx.currentTime + .25){
      useStyle();
      const isPaused = typeof S !== 'undefined' && S.speed === 0;
      if(!isPaused){
        const beat = RHYTHM[step % 8];
        if(beat === 'D'){ tone(85, nextNote, .3, 'sine', .5, musicGain); noise(nextNote, .05, .15, 200, 1, musicGain); }
        if(beat === 'T') noise(nextNote, .06, .25, 3500, 2, musicGain);
        if(beat === 'H') noise(nextNote, .03, .12, 8000, 1, musicGain);
        if(beat === 'S') noise(nextNote, .12, .18, 1800, .8, musicGain);
        if(step % 16 === 0) newPhrase();
        const ni = phrase[step % 16];
        if(ni !== null && ni !== undefined) playNote(SCALE[ni], nextNote + (ST.swing && step % 2 ? ST.swing : 0), .5, .35);
        if(step % 32 === 0) tone(SCALE[0] / 2, nextNote, 2.4, 'triangle', .12, musicGain);
      }
      step++; nextNote += EIGHTH;
    }
  }
  function play(name){
    if(!ctx || (typeof S !== 'undefined' && !S.sound)) return;
    const t = ctx.currentTime;
    switch(name){
      case 'cash': noise(t, .06, .25, 5000, 1); tone(1318, t, .15, 'triangle', .2); tone(1760, t + .07, .4, 'triangle', .2); break;
      case 'refund': tone(420, t, .2, 'square', .07); tone(300, t + .15, .35, 'square', .07); break;
      case 'clank': noise(t, .1, .12, 900, 4); tone(140, t, .12, 'square', .04); break;
      case 'toast': tone(880, t, .15, 'sine', .15); tone(1175, t + .1, .25, 'sine', .15); break;
      case 'bad': tone(330, t, .25, 'sawtooth', .08); tone(262, t + .18, .35, 'sawtooth', .08); break;
      case 'ach': [523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * .09, .5, 'triangle', .18)); break;
      case 'ok': tone(660, t, .1, 'sine', .2); tone(990, t + .08, .25, 'sine', .2); break;
      case 'leak': noise(t, .9, .3, 2500, .6); break;
      case 'click': tone(1200, t, .03, 'square', .04); break;
      case 'pop': noise(t, .25, .18, 1800, 2); tone(220 + Math.random() * 200, t, .2, 'sine', .05); break;
    }
  }
  function setWeather(w){ if(!ctx) return; rainGain.gain.value = (typeof S === 'undefined' || S.sound) && w === 'rain' ? .08 : (w === 'sand' && S.sound ? .04 : 0); }
  document.addEventListener('pointerdown', init, {once: true});
  document.addEventListener('keydown', init, {once: true});
  return {play, apply, setWeather, init, raw: () => ctx ? {ctx, master, ambGain, sfxGain, noiseBuffer} : null};
})();
