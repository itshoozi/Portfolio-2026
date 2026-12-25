/* Shared helpers for the Teach Kids games: top bar, start/finish panels,
   sounds made with Web Audio (no files to download), confetti, best scores. */
(function(){
  const KG = {};
  const $ = (s, r = document) => r.querySelector(s);
  const store = {
    get(k, d){ try{ const v = localStorage.getItem('kg:' + k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } },
    set(k, v){ try{ localStorage.setItem('kg:' + k, JSON.stringify(v)); }catch(e){} }
  };
  KG.store = store;
  KG.rand = (a, b) => a + Math.random() * (b - a);
  KG.randInt = (a, b) => Math.floor(KG.rand(a, b + 1));
  KG.pick = arr => arr[Math.floor(Math.random() * arr.length)];
  KG.shuffle = arr => { const a = arr.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  KG.isTouch = matchMedia('(pointer:coarse)').matches;

  /* ---------- dark mode ----------
     Follows the device's own setting until the kid picks one with the moon button. */
  const darkMQ = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => { const t = store.get('theme', 'auto'); return t === 'dark' || (t === 'auto' && darkMQ.matches); };
  function applyTheme(){
    const d = isDark(); document.documentElement.classList.toggle('kg-dark', d);
    const m = document.querySelector('meta[name="theme-color"]') || document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'theme-color' }));
    m.content = d ? '#181c3c' : '#ffffff';
    const b = document.getElementById('kg-theme'); if(b) b.innerHTML = d ? ICON_SUN : ICON_MOON;
    window.dispatchEvent(new CustomEvent('kg-theme', { detail: { dark: d } }));
  }
  const ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>';
  const ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  KG.dark = isDark;
  // Games that paint on a canvas pick colors with this: KG.col(light, dark).
  KG.col = (light, dark) => isDark() ? dark : light;
  KG.setTheme = t => { store.set('theme', t); applyTheme(); };
  darkMQ.addEventListener && darkMQ.addEventListener('change', () => { if(store.get('theme', 'auto') === 'auto') applyTheme(); });
  applyTheme();

  /* ---------- sound ---------- */
  let ctx = null;
  // Sound has three settings: music and sounds, sounds only, or quiet.
  let soundMode = store.get('sound', store.get('muted', false) ? 'off' : 'all');
  let muted = soundMode === 'off';
  // iPhones mute web sounds when the ring switch is on silent. Marking the sound as
  // "playback" (like a video) lets the game be heard; the speaker button still mutes it.
  function playback(){ try{ if(navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; }catch(e){} }
  function ac(){
    if(!ctx){ const C = window.AudioContext || window.webkitAudioContext; if(!C) return null; playback(); ctx = new C(); }
    if(ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {});
    return ctx;
  }
  // Older iPhones have no audioSession: a silent looping clip moves sound off the ring switch.
  const SILENT = 'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
  let silentEl = null, woke = false;
  const oldIOS = () => !navigator.audioSession && /iP(hone|ad|od)/.test(navigator.userAgent) || (!navigator.audioSession && navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function wake(c){
    playback();
    // One silent sample inside the tap tells iOS that sound is allowed from now on.
    try{ const b = c.createBuffer(1, 1, 22050), src = c.createBufferSource(); src.buffer = b; src.connect(c.destination); src.start(0); }catch(e){}
    if(oldIOS() && !silentEl){ try{ silentEl = new Audio(SILENT); silentEl.loop = true; silentEl.setAttribute('playsinline', ''); silentEl.play().catch(() => {}); }catch(e){} }
    woke = true;
  }
  // Runs on every tap and key press: cheap once sound is running, and it brings the
  // sound back if the phone paused it (a call, the lock screen, another app).
  function unlockAudio(){
    if(muted && woke) return;
    const c = ac(); if(!c) return;
    if(!woke || c.state !== 'running') wake(c);
    if(c.state !== 'running') c.resume().then(() => musicStart()).catch(() => {});
    musicStart();
  }
  function tone(freq, dur, type = 'sine', vol = .18, when = 0, slideTo){
    const c = ac(); if(!c || muted) return;
    const t = c.currentTime + when;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + .012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02);
  }
  /* ---------- background music ----------
     A soft loop built from the same tones as the sound effects: C, A minor, F and G
     chords, a low bass, gentle plucks and a little music-box tune now and then.
     It plays quietly under the effects and pauses when the page is hidden. */
  const music = { on: false, gain: null, timer: 0, next: 0, step: 0, bar: 0 };
  const CHORDS = [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]];
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  const EIGHTH = 60 / 92 / 2;
  function mNote(freq, t, dur, type, vol){
    const c = ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(music.gain); o.start(t); o.stop(t + dur + .05);
  }
  let tune = [];
  function newTune(){ let i = 2; tune = Array.from({ length: 8 }, (_, k) => { i = Math.max(0, Math.min(PENTA.length - 1, i + KG.pick([-2, -1, -1, 1, 1, 2]))); return k % 2 && Math.random() < .45 ? 0 : PENTA[i]; }); }
  function schedule(){
    const c = ctx; if(!c || !music.on) return;
    while(music.next < c.currentTime + .35){
      const t = music.next, st = music.step % 8, ch = CHORDS[music.bar % 4];
      if(st === 0 || st === 4) mNote(ch[0] / 2, t, EIGHTH * 3.6, 'sine', .07);
      const pat = [0, 1, 2, 1, 0, 2, 1, 2];
      mNote(ch[pat[st]] * 2, t, EIGHTH * 1.6, 'triangle', st % 2 ? .016 : .024);
      if(music.bar % 8 >= 4 && tune[st]) mNote(tune[st], t + .01, EIGHTH * 1.8, 'sine', .022);
      music.next += EIGHTH; music.step++;
      if(music.step % 8 === 0){ music.bar++; if(music.bar % 8 === 4) newTune(); }
    }
  }
  function musicStart(){
    const c = ac(); if(!c || music.on || soundMode !== 'all' || document.hidden) return;
    music.on = true;
    if(!music.gain){ music.gain = c.createGain(); music.gain.connect(c.destination); }
    music.gain.gain.cancelScheduledValues(c.currentTime);
    music.gain.gain.setValueAtTime(0.0001, c.currentTime); music.gain.gain.exponentialRampToValueAtTime(1.7, c.currentTime + 2.5);
    music.next = c.currentTime + .1; newTune();
    clearInterval(music.timer); music.timer = setInterval(schedule, 100); schedule();
  }
  function musicStop(){
    if(!music.on) return; music.on = false; clearInterval(music.timer);
    const c = ctx; if(c && music.gain){ music.gain.gain.cancelScheduledValues(c.currentTime); music.gain.gain.setValueAtTime(music.gain.gain.value || .5, c.currentTime); music.gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + .4); }
  }
  document.addEventListener('visibilitychange', () => {
    if(document.hidden){ musicStop(); if(silentEl) silentEl.pause(); }
    else { if(silentEl) silentEl.play().catch(() => {}); if(ctx && ctx.state !== 'closed') musicStart(); }
  });
  KG.music = on => on ? musicStart() : musicStop();

  const SFX = {
    pop(){ tone(520, .12, 'triangle', .2, 0, 1100); },
    good(){ tone(660, .1, 'sine', .16); tone(880, .14, 'sine', .14, .07); },
    bad(){ tone(200, .22, 'sawtooth', .07, 0, 120); },
    tick(){ tone(1200, .04, 'square', .04); },
    drop(){ tone(330, .1, 'triangle', .16); tone(495, .12, 'triangle', .14, .06); },
    win(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, 'triangle', .16, i * .11)); },
    lose(){ [392, 330, 262].forEach((f, i) => tone(f, .28, 'triangle', .14, i * .16)); }
  };
  KG.sfx = name => { if(SFX[name]) SFX[name](); };
  KG.tone = tone;

  /* ---------- bar ---------- */
  const ICON = {
    back: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M10 12L6 8l4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14"/></svg>',
    off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>',
    restart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.8L3 8"/><path d="M3 3v5h5"/></svg>',
    full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 00-2 2v3M21 8V5a2 2 0 00-2-2h-3M3 16v3a2 2 0 002 2h3M16 21h3a2 2 0 002-2v-3"/></svg>'
  };
  function soundIcon(){ return soundMode === 'off' ? ICON.off : ICON.on + (soundMode === 'all' ? '<i class="kg-note">♪</i>' : ''); }
  KG.mount = function(opts){
    const bar = document.createElement('header');
    bar.className = 'kg-bar';
    const stats = (opts.stats || []).map(s => `<div class="kg-chip"><b id="kg-${s.id}">${s.value ?? 0}</b><span>${s.label}</span></div>`).join('');
    bar.innerHTML = `
      <a class="kg-back" aria-label="Back to Teach Kids" href="../teach-kids-code.html#back=${(location.pathname.split('/').pop() || '').replace(/[^\w.-]/g, '')}">${ICON.back}<span class="kg-back-t">Teach Kids</span></a>
      <div class="kg-title">${opts.title}</div>
      <div class="kg-spacer"></div>
      <div class="kg-stats">${stats}</div>
      <button class="kg-me" id="kg-me" aria-label="My progress"></button>
      <button class="kg-btn" id="kg-theme" aria-label="Dark or light">${isDark() ? ICON_SUN : ICON_MOON}</button>
      <button class="kg-btn" id="kg-sound" aria-label="Music and sound">${soundIcon()}</button>
      <button class="kg-btn" id="kg-restart" aria-label="Start over">${ICON.restart}</button>
      ${document.documentElement.requestFullscreen ? `<button class="kg-btn" id="kg-full" aria-label="Full screen">${ICON.full}</button>` : ''}`;
    document.body.prepend(bar);
    $('#kg-theme').onclick = () => { KG.setTheme(isDark() ? 'light' : 'dark'); KG.sfx('tick'); KG.toast(isDark() ? '🌙 Dark mode' : '☀️ Light mode'); };
    $('#kg-sound').onclick = () => {
      soundMode = { all: 'fx', fx: 'off', off: 'all' }[soundMode] || 'all';
      muted = soundMode === 'off'; store.set('sound', soundMode); store.set('muted', muted);
      $('#kg-sound').innerHTML = soundIcon();
      unlockAudio(); if(soundMode === 'all') musicStart(); else musicStop();
      if(!muted) KG.sfx('tick');
      KG.toast({ all: '🎵 Music and sounds on', fx: '🔈 Sounds on, music off', off: '🔇 All quiet' }[soundMode]);
    };
    $('#kg-restart').onclick = () => opts.onRestart && opts.onRestart();
    $('#kg-me').onclick = () => showMe(opts);
    if(opts.game){ gameId = opts.game; P.visit(gameId); }
    drawMe();
    const fb = $('#kg-full');
    if(fb) fb.onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); };
    // Unlock audio on the first touch or key press (browsers block sound before that).
    // iPhones only allow sound from touchend and click, not pointerdown, so listen for all of them.
    ['pointerdown', 'touchend', 'click', 'keydown'].forEach(e => addEventListener(e, unlockAudio, { capture: true, passive: true }));
    breakWatch(opts);
  };

  /* ---------- break reminder ----------
     Counts active play across all the games on this device. After 30 minutes it
     suggests a break, then again every 15 minutes if they keep playing. A gap of
     20 minutes or more away from the games starts a fresh count. */
  const BREAK_AT = 30 * 60e3, BREAK_AGAIN = 15 * 60e3, BREAK_GAP = 20 * 60e3;
  function breakWatch(opts){
    let lastInput = Date.now(), lastTick = Date.now();
    const mark = () => { lastInput = Date.now(); };
    ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel'].forEach(e => addEventListener(e, mark, { passive: true }));
    const read = () => store.get('play', { t: 0, at: 0, next: BREAK_AT });
    let p = read();
    if(Date.now() - p.at > BREAK_GAP){ p = { t: 0, at: Date.now(), next: BREAK_AT }; store.set('play', p); }
    setInterval(() => {
      const now = Date.now(), dt = Math.min(now - lastTick, 15e3); lastTick = now;
      if(document.hidden || now - lastInput > 60e3) return;
      p = read();
      if(now - p.at > BREAK_GAP) p = { t: 0, at: now, next: BREAK_AT };
      p.t += dt; p.at = now; store.set('play', p);
      if(p.t >= p.next && !KG.panelOpen()) askBreak(opts, p);
    }, 5e3);
  }
  function askBreak(opts, p){
    p.next = p.t + BREAK_AGAIN; store.set('play', p);
    if(opts.onPause) opts.onPause();
    const paused = KG.panelOpen() ? current : null; // the game's own pause panel, if it showed one
    const resume = () => { if(paused) KG.panel(paused); else if(opts.onResume) opts.onResume(); };
    const mins = Math.round(p.t / 60e3);
    KG.sfx('good');
    KG.panel({ emoji: '🧃', title: 'Time for a break?', wait: 1200,
      text: `You've been playing for ${mins} minutes. Great job! Your eyes and hands like a rest too.`,
      how: ['Stand up and stretch high', 'Get a drink of water', 'Look at something far away'],
      best: 'Your stars and coins are saved on this device.',
      buttons: [
        { label: 'Take a break', onClick: () => {
          store.set('play', { t: 0, at: Date.now(), next: BREAK_AT });
          KG.panel({ emoji: '😴', title: 'See you soon!', wait: 600, text: 'Everything is saved. Come back any time and pick up where you left off.',
            buttons: [{ label: 'Back to Teach Kids', onClick: () => { location.href = $('.kg-back') ? $('.kg-back').href : '../teach-kids-code.html'; } },
              { label: 'Keep playing', alt: true, onClick: resume }] });
        } },
        { label: 'Keep playing', alt: true, onClick: resume }
      ] });
  }
  KG.stat = (id, v) => { const el = document.getElementById('kg-' + id); if(el) el.textContent = v; };

  /* ---------- panels ---------- */
  let overlay, current = null;
  KG.panel = function(p){
    const stage = $('#stage');
    if(!overlay){ overlay = document.createElement('div'); overlay.className = 'kg-overlay'; stage.appendChild(overlay); }
    const how = p.how ? `<ul class="kg-how">${p.how.map(h => `<li>${h}</li>`).join('')}</ul>` : '';
    current = p; const shownAt = performance.now(), wait = p.wait ?? 700;
    overlay.innerHTML = `<div class="kg-panel${p.cls ? ' ' + p.cls : ''}" role="dialog" aria-modal="true">
      ${p.emoji ? `<div class="kg-emoji">${p.emoji}</div>` : ''}
      <h2>${p.title}</h2>${p.text ? `<p>${p.text}</p>` : ''}${how}${p.html || ''}
      <div class="kg-choices">${(p.buttons || []).map((b, i) => `<button class="kg-go${b.alt ? ' alt' : ''}" data-i="${i}">${b.label}</button>`).join('')}</div>
      ${p.best ? `<div class="kg-best">${p.best}</div>` : ''}</div>`;
    // Ignore presses in the first moment, so a kid still tapping keys can't hit a button that just appeared.
    overlay.querySelectorAll('.kg-go').forEach(btn => btn.onclick = e => { e.stopPropagation(); if(performance.now() - shownAt < wait) return; const b = p.buttons[+btn.dataset.i]; KG.hidePanel(); ac(); b.onClick && b.onClick(); });
    requestAnimationFrame(() => overlay.classList.add('on'));
    const first = overlay.querySelector('.kg-go'); if(first) setTimeout(() => first.focus({ preventScroll: true }), Math.max(50, wait));
  };
  KG.hidePanel = () => { if(overlay){ overlay.classList.remove('on'); if(overlay.contains(document.activeElement)) document.activeElement.blur(); } };
  KG.panelOpen = () => !!(overlay && overlay.classList.contains('on'));

  /* ---------- feedback ---------- */
  KG.float = function(x, y, text, color){
    const el = document.createElement('div'); el.className = 'kg-float'; el.textContent = text;
    el.style.left = x + 'px'; el.style.top = y + 'px'; if(color) el.style.color = color;
    $('#stage').appendChild(el); setTimeout(() => el.remove(), 850);
  };
  let toastT;
  KG.toast = function(text){
    let t = $('.kg-toast'); if(!t){ t = document.createElement('div'); t.className = 'kg-toast'; $('#stage').appendChild(t); }
    t.textContent = text; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1600);
  };
  KG.confetti = function(n = 120){
    if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const stage = $('#stage'); const cv = document.createElement('canvas');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:30';
    stage.appendChild(cv); const w = cv.width = stage.clientWidth, h = cv.height = stage.clientHeight; const g = cv.getContext('2d');
    const cols = ['#0071e3', '#34c759', '#ff9500', '#ff2d55', '#af52de', '#ffcc00'];
    const ps = Array.from({ length: n }, () => ({ x: w / 2 + KG.rand(-60, 60), y: h * .35, vx: KG.rand(-7, 7), vy: KG.rand(-12, -4), r: KG.rand(4, 8), c: KG.pick(cols), a: KG.rand(0, 6), s: KG.rand(-.2, .2) }));
    let f = 0;
    (function step(){
      g.clearRect(0, 0, w, h);
      ps.forEach(p => { p.vy += .32; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.s; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); g.restore(); });
      if(++f < 140) requestAnimationFrame(step); else cv.remove();
    })();
  };
  KG.best = function(key, score, higherIsBetter = true){
    const prev = store.get('best:' + key, null);
    const better = prev === null || (higherIsBetter ? score > prev : score < prev);
    if(better) store.set('best:' + key, score);
    return { prev, best: better ? score : prev, isNew: better && prev !== null };
  };
  KG.getBest = key => store.get('best:' + key, null);

  /* ---------- shared progress, saved on this device ----------
     Every game reads and writes one record in localStorage, so XP, stars,
     badges and the daily streak carry over between all the games. */
  const GAMES = {
    'easy-typing':      { name: 'Easy Typing', emoji: '⌨️', stars: 141 },
    'mouse-clicking':   { name: 'Mouse Clicking', emoji: '🖱️', stars: 99 },
    'drag-and-drop':    { name: 'Dragging and Dropping', emoji: '✋', stars: 108 },
    'sand':             { name: 'Sand Drawing', emoji: '🏖️', stars: 153 },
    'obstacle-avoider': { name: 'Obstacle Avoider', emoji: '🚙', stars: 96 },
    'mouse-maze':       { name: 'Mouse Maze', emoji: '🐭', stars: 105 },
    'bubble-popper':    { name: 'Bubble Popper', emoji: '🫧', stars: 165 },
    'keyboard-jab':     { name: 'Keyboard Jab', emoji: '💥', stars: 171 },
    'dragon-drop':      { name: 'Dragon Drop', emoji: '🐲', stars: 105 },
    'train-tracks':     { name: 'Train Tracks', emoji: '🚂', stars: 120 },
    'picture-puzzles':  { name: 'Picture Puzzles', emoji: '🧩', stars: 108 },
    'typing-race':      { name: 'Typing Race',     emoji: '🏎️', stars: 120 },
    'letter-road':      { name: 'Letter Road',     emoji: '🛣️', stars: 105 },
    'mouse-practice':   { name: 'Mouse Practice',  emoji: '🕹️', stars: 114 },
    'toddler-mouse': { name: 'Toddler Mouse',   emoji: '🧸', stars: 45 },
    'robot-path':    { name: 'Robot Path',      emoji: '🤖', stars: 120 },
    'shortcut-ninja': { name: 'Shortcut Ninja', emoji: '🥷', stars: 108 },
    'folder-sorter': { name: 'Folder Sorter',   emoji: '🗂️', stars: 135 },
    'scroll-diver':  { name: 'Scroll Diver',    emoji: '🤿', stars: 99 },
    'bug-hunt':      { name: 'Bug Hunt',        emoji: '🐞', stars: 126 }
  };
  const RANKS = [
    ['Rookie', '🐣'], ['Explorer', '🧭'], ['Clicker', '🖱️'], ['Key Finder', '🔑'], ['Builder', '🧱'], ['Maker', '🛠️'],
    ['Coder', '💻'], ['Hacker', '🕹️'], ['Engineer', '⚙️'], ['Inventor', '💡'], ['Wizard', '🧙'], ['Legend', '🏆']
  ];
  const BADGES = [
    { id: 'first-game',  emoji: '🎮', name: 'First game',      how: 'Play any game' },
    { id: 'all-games',   emoji: '🌈', name: 'Tried them all',  how: 'Play every game' },
    { id: 'streak-3',    emoji: '🔥', name: '3 day streak',    how: 'Play 3 days in a row' },
    { id: 'streak-7',    emoji: '📅', name: 'Week streak',     how: 'Play 7 days in a row' },
    { id: 'stars-25',    emoji: '⭐', name: 'Star collector',  how: 'Earn 25 stars' },
    { id: 'stars-60',    emoji: '🌟', name: 'Superstar',       how: 'Earn 60 stars' },
    { id: 'stars-120',   emoji: '💫', name: 'Star hunter',     how: 'Earn 120 stars' },
    { id: 'stars-200',   emoji: '🌠', name: 'Star champion',   how: 'Earn 200 stars' },
    { id: 'streak-14',   emoji: '🗓️', name: 'Two week streak', how: 'Play 14 days in a row' },
    { id: 'quests-1',    emoji: '✅', name: 'Quest done',      how: 'Finish a daily quest' },
    { id: 'quests-20',   emoji: '🗺️', name: 'Quest hero',      how: 'Finish 20 daily quests' },
    { id: 'shop-1',      emoji: '🛍️', name: 'First buy',       how: 'Buy something in the shop' },
    { id: 'rank-5',      emoji: '🧱', name: 'Builder',         how: 'Reach level 5' },
    { id: 'rank-10',     emoji: '🚀', name: 'Rocket',          how: 'Reach level 10' },
    { id: 'typing-done', emoji: '⌨️', name: 'Typist',          how: 'Finish all 46 Easy Typing lessons' },
    { id: 'combo-25',    emoji: '⚡', name: 'On fire',          how: 'Get a 25 key combo in Easy Typing' },
    { id: 'click-done',  emoji: '🎯', name: 'Sharp shooter',   how: 'Finish all 33 Mouse Clicking levels' },
    { id: 'drag-done',   emoji: '✋', name: 'Sorter',           how: 'Finish all 36 drag levels' },
    { id: 'dragon-done', emoji: '🐲', name: 'Dragon friend',    how: 'Finish all 35 Dragon Drop levels' },
    { id: 'maze-done',   emoji: '🧀', name: 'Maze master',     how: 'Beat all 35 mazes' },
    { id: 'sand-art',    emoji: '🏖️', name: 'Sand artist',     how: 'Pour sand and shake it' },
    { id: 'sand-boss',   emoji: '⏳', name: 'Sand master',      how: 'Finish all 48 Sand Drawing levels' },
    { id: 'drive-200',   emoji: '🚙', name: 'Road trip',        how: 'Score 200 in the endless drive' },
    { id: 'bubble-hard', emoji: '🫧', name: 'Bubble pro',       how: 'Score 60 on Hard in Bubble Popper' },
    { id: 'bubble-boss', emoji: '🐳', name: 'Bubble champion',  how: 'Finish all 52 Bubble Popper levels' },
    { id: 'jab-win',     emoji: '💥', name: 'Laser hero',       how: 'Clear all 5 waves in Keyboard Jab' },
    { id: 'jab-missions', emoji: '⌨️', name: 'Keyboard hero',  how: 'Finish all 56 Keyboard Jab missions' },
    { id: 'train-done',  emoji: '🚂', name: 'Engineer',         how: 'Finish all 40 Train Tracks levels' },
    { id: 'puzzle-done', emoji: '🧩', name: 'Puzzle master',    how: 'Finish all 36 Picture Puzzles' },
    { id: 'race-done',   emoji: '🏆', name: 'Grand prix',       how: 'Finish all 40 Typing Races in the top 3' },
    { id: 'road-done',   emoji: '🛣️', name: 'Road master',      how: 'Drive all 35 Letter Road levels' },
    { id: 'practice-done', emoji: '🕹️', name: 'Mouse master',   how: 'Finish all 38 Mouse Practice levels' },
    { id: 'toddler-stickers', emoji: '📒', name: 'Sticker book', how: 'Collect all 30 Toddler Mouse stickers' },
    { id: 'robot-done',  emoji: '🤖', name: 'Robot coder',      how: 'Program all 40 Robot Path robots' },
    { id: 'ninja-done',  emoji: '🥷', name: 'Shortcut ninja',   how: 'Finish all 36 Shortcut Ninja levels' },
    { id: 'folder-done', emoji: '🗂️', name: 'Tidy desk',        how: 'Finish all 45 Folder Sorter levels' },
    { id: 'diver-done',  emoji: '🤿', name: 'Deep sea explorer', how: 'Finish all 33 Scroll Diver dives' },
    { id: 'bug-done',    emoji: '🐞', name: 'Master debugger',  how: 'Finish all 42 Bug Hunt levels' },
    { id: 'stars-400', emoji: '🏵️', name: 'Star legend', how: 'Earn 400 stars' },
    { id: 'stars-800', emoji: '🌌', name: 'Star galaxy', how: 'Earn 800 stars' },
    { id: 'typing-keys', emoji: '🔑', name: 'Key master', how: 'Make all 26 letters strong in Easy Typing' },
    { id: 'typing-stamps', emoji: '💌', name: 'Pen pal', how: 'Collect 10 stamps in Easy Typing' },
    { id: 'click-daily', emoji: '🏮', name: 'Daily clicker', how: "Play Today's mix on 7 days in Mouse Clicking" },
    { id: 'drag-daily', emoji: '🎁', name: 'Daily sorter', how: 'Finish 5 daily mixes in Dragging and Dropping' },
    { id: 'sand-shelf', emoji: '🍾', name: 'Bottle collector', how: 'Make 7 sand bottles' },
    { id: 'avoider-done', emoji: '🎡', name: 'World driver', how: 'Finish all 30 trips in Obstacle Avoider' },
    { id: 'maze-cheese', emoji: '🐁', name: 'Cheese collector', how: 'Find all 12 cheeses in Mouse Maze' },
    { id: 'jab-gold', emoji: '🥇', name: 'Golden keyboard', how: 'Turn all 26 letters gold in Keyboard Jab' },
    { id: 'jab-friends', emoji: '🐼', name: 'Good friend', how: "Make 7 friends in Keyboard Jab's daily mix" },
    { id: 'dragon-babies', emoji: '🥚', name: 'Dragon family', how: 'Hatch all 14 baby dragons' },
    { id: 'train-builder', emoji: '🛠️', name: 'Railway builder', how: 'Do all 6 ideas in My railway' },
    { id: 'puzzle-wall', emoji: '🖼️', name: 'Picture wall', how: 'Collect all 36 pictures' },
    { id: 'puzzle-daily', emoji: '🌞', name: 'Daily puzzler', how: 'Finish 7 daily puzzles' },
    { id: 'road-album', emoji: '📖', name: 'Road album', how: 'Spell all 93 album words in Letter Road' },
    { id: 'practice-daily', emoji: '🎀', name: "Pip's helper", how: 'Do the daily jobs on 7 days in Mouse Practice' },
    { id: 'toddler-book', emoji: '📚', name: 'Full sticker book', how: 'Collect all 60 Toddler Mouse stickers' },
    { id: 'toddler-done', emoji: '🧸', name: 'Toddler star', how: 'Play all 15 Toddler Mouse activities' },
    { id: 'diver-album', emoji: '📒', name: 'Sea album', how: 'Photograph all 24 sea animals' },
    { id: 'bug-jar', emoji: '🫙', name: 'Bug collector', how: 'Catch all 9 kinds of bug in Bug Hunt' },
    { id: 'bug-gold', emoji: '🐛', name: 'Golden bug', how: "Fix all of today's bugs on 7 days" }
  ];
  const today = () => new Date().toLocaleDateString('en-CA');
  const dayGap = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
  const P = {
    load(){
      const d = store.get('profile', null);
      if(!d || d.v !== 1) return { v: 1, xp: 0, coins: 0, name: '', games: {}, badges: {}, streak: { day: '', n: 0 } };
      if(d.coins === undefined) d.coins = Math.ceil(d.xp / 4); // players from before coins existed get coins for the XP they already earned
      return d;
    },
    save(d){ store.set('profile', d); },
    // XP needed to reach each level: 0, 100, 250, 450, 700, ...
    need(l){ return 50 * (l - 1) * (l + 2) / 2 | 0; },
    level(xp){ let l = 1; while(xp >= P.need(l + 1)) l++; return l; },
    rank(l){ const r = RANKS[Math.min(l, RANKS.length) - 1]; return { title: l > RANKS.length ? `${r[0]} ${l - RANKS.length + 1}` : r[0], emoji: r[1] }; },
    totalStars(d){ return Object.values(d.games).reduce((t, g) => t + Object.values(g.stars || {}).reduce((a, b) => a + b, 0), 0); },
    visit(id){
      const d = P.load(), t = today();
      const g = d.games[id] = d.games[id] || { plays: 0, stars: {} };
      g.plays++; g.last = t;
      let gift = 0;
      if(d.streak.day !== t){
        d.streak.n = d.streak.day && dayGap(d.streak.day, t) === 1 ? d.streak.n + 1 : 1; d.streak.day = t;
        // A small gift on the first game each day, bigger for a longer streak.
        gift = 10 + 5 * Math.min(d.streak.n, 7); d.coins = (d.coins || 0) + gift;
      }
      const q = P.quests(d); if(!q.played.includes(id)) q.played.push(id);
      P.save(d); P.check(); KG.track('games', 0);
      if(gift) setTimeout(() => { banner(`🎁 Daily gift: +${gift} coins${d.streak.n > 1 ? ` · ${d.streak.n} day streak 🔥` : ''}`); KG.sfx('good'); }, 900);
    },
    check(){
      const d = P.load(), got = [];
      const want = id => { if(!d.badges[id]){ d.badges[id] = today(); got.push(id); } };
      if(Object.keys(d.games).length >= 1) want('first-game');
      if(Object.keys(GAMES).every(id => d.games[id])) want('all-games');
      if(d.streak.n >= 3) want('streak-3');
      if(d.streak.n >= 7) want('streak-7');
      if(d.streak.n >= 14) want('streak-14');
      const st = P.totalStars(d); [25, 60, 120, 200, 400, 800].forEach(n => { if(st >= n) want('stars-' + n); });
      if((d.questsDone || 0) >= 1) want('quests-1');
      if((d.questsDone || 0) >= 20) want('quests-20');
      if((d.owned || []).length) want('shop-1');
      if(P.level(d.xp) >= 5) want('rank-5');
      if(P.level(d.xp) >= 10) want('rank-10');
      if(got.length){ P.save(d); got.forEach((id, i) => setTimeout(() => badgeToast(id), 400 + i * 1900)); }
    }
  };

  /* ---------- daily quests, coins and the shop ---------- */
  const QUESTS = [
    { id: 'stars',   ev: 'stars',   n: 3,   text: 'Earn 3 new stars' },
    { id: 'xp',      ev: 'xp',      n: 150, text: 'Earn 150 XP' },
    { id: 'games',   ev: 'games',   n: 3,   text: 'Play 3 different games' },
    { id: 'letters', ev: 'letters', n: 120, text: 'Type 120 right letters', game: 'easy-typing' },
    { id: 'clicks',  ev: 'clicks',  n: 40,  text: 'Click 40 circles', game: 'mouse-clicking' },
    { id: 'drags',   ev: 'drags',   n: 25,  text: 'Put away 25 things', game: 'drag-and-drop' },
    { id: 'feeds',   ev: 'feeds',   n: 25,  text: 'Feed the dragon 25 times', game: 'dragon-drop' },
    { id: 'mazes',   ev: 'mazes',   n: 3,   text: 'Finish 3 mazes', game: 'mouse-maze' },
    { id: 'pops',    ev: 'pops',    n: 60,  text: 'Pop 60 bubbles', game: 'bubble-popper' },
    { id: 'drive',   ev: 'drive',   n: 300, text: 'Drive 300 points', game: 'obstacle-avoider' },
    { id: 'zaps',    ev: 'zaps',    n: 60,  text: 'Zap 60 letter blocks', game: 'keyboard-jab' },
    { id: 'sand',    ev: 'sand',    n: 2,   text: 'Make 2 sand pictures', game: 'sand' },
    { id: 'tracks',  ev: 'tracks',  n: 3,   text: 'Build 3 train tracks', game: 'train-tracks' },
    { id: 'pieces',  ev: 'pieces',  n: 40,  text: 'Place 40 puzzle pieces', game: 'picture-puzzles' },
    { id: 'races',   ev: 'races',   n: 3,   text: 'Finish 3 typing races', game: 'typing-race' },
    { id: 'dodges',  ev: 'dodges',  n: 40,  text: 'Dodge 40 things on Letter Road', game: 'letter-road' },
    { id: 'moves',   ev: 'moves',   n: 30,  text: 'Do 30 mouse moves', game: 'mouse-practice' },
    { id: 'scenes',  ev: 'scenes',  n: 3,   text: 'Finish 3 toddler games', game: 'toddler-mouse' },
    { id: 'programs', ev: 'programs', n: 3, text: 'Program 3 robots', game: 'robot-path' },
    { id: 'shortcuts', ev: 'shortcuts', n: 25, text: 'Use 25 shortcuts', game: 'shortcut-ninja' },
    { id: 'files', ev: 'files', n: 30, text: 'Sort 30 files into folders', game: 'folder-sorter' },
    { id: 'pearls', ev: 'pearls', n: 40, text: 'Collect 40 pearls', game: 'scroll-diver' },
    { id: 'bugs', ev: 'bugs', n: 4, text: 'Fix 4 bugs', game: 'bug-hunt' }
  ];
  const QUEST_XP = 40, QUEST_COINS = 25, ALL_QUESTS_COINS = 60;
  // Today's 3 quests: one "anything" quest and two game quests, picked the same way all day.
  P.quests = function(d){
    const t = today();
    if(!d.quests || d.quests.day !== t){
      let seed = [...t].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) >>> 0;
      const rnd = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296;
      const any = QUESTS.filter(q => !q.game), games = QUESTS.filter(q => q.game);
      const pick = arr => arr.splice(Math.floor(rnd() * arr.length), 1)[0].id;
      d.quests = { day: t, list: [pick(any), pick(games), pick(games)], prog: {}, done: [], played: [], bonus: false };
    }
    return d.quests;
  };
  KG.track = function(ev, n = 1){
    const d = P.load(), q = P.quests(d);
    let changed = false, finished = [];
    q.list.forEach(id => {
      const Q = QUESTS.find(x => x.id === id); if(!Q || Q.ev !== ev || q.done.includes(id)) return;
      q.prog[id] = ev === 'games' ? q.played.length : (q.prog[id] || 0) + n; changed = true;
      if(q.prog[id] >= Q.n){ q.done.push(id); finished.push(Q); }
    });
    if(!changed) return;
    P.save(d);
    finished.forEach((Q, i) => setTimeout(() => {
      banner(`✅ Quest done: ${Q.text}! +${QUEST_COINS} 🪙`); KG.sfx('win');
      const dd = P.load(); dd.coins = (dd.coins || 0) + QUEST_COINS; dd.questsDone = (dd.questsDone || 0) + 1; P.save(dd); KG.xp(QUEST_XP, 'quest'); P.check();
      const qq = P.quests(dd);
      if(qq.done.length >= qq.list.length && !qq.bonus){ qq.bonus = true; dd.coins += ALL_QUESTS_COINS; P.save(dd); setTimeout(() => { banner(`🏆 All 3 quests done today! +${ALL_QUESTS_COINS} 🪙`); KG.confetti(90); }, 2800); }
    }, 300 + i * 2900));
  };
  KG.questsHTML = function(){
    const d = P.load(), q = P.quests(d); P.save(d);
    return `<div class="kg-quests"><div class="kg-q-h">Today's quests</div>${q.list.map(id => {
      const Q = QUESTS.find(x => x.id === id), v = Math.min(Q.n, q.prog[id] || (id === 'games' ? q.played.length : 0)), ok = q.done.includes(id);
      const g = Q.game ? GAMES[Q.game] : null;
      return `<div class="kg-q${ok ? ' ok' : ''}"><span class="kg-q-e">${ok ? '✅' : g ? g.emoji : '🎯'}</span><span class="kg-q-t">${Q.text}<i><b style="width:${v / Q.n * 100}%"></b></i></span><span class="kg-q-n">${v}/${Q.n}</span></div>`;
    }).join('')}</div>`;
  };

  // Things to buy with coins. Each game reads the one picked for its slot.
  const SHOP = [
    { slot: 'car', id: 'blue',   name: 'Blue car',   icon: '🔵', price: 0,   value: '#0a7cff' },
    { slot: 'car', id: 'red',    name: 'Red car',    icon: '🔴', price: 60,  value: '#ff3b30' },
    { slot: 'car', id: 'green',  name: 'Green car',  icon: '🟢', price: 60,  value: '#28b44c' },
    { slot: 'car', id: 'purple', name: 'Purple car', icon: '🟣', price: 90,  value: '#9b51e0' },
    { slot: 'car', id: 'orange', name: 'Orange car', icon: '🟠', price: 90,  value: '#ff8a00' },
    { slot: 'car', id: 'gold',   name: 'Gold car',   icon: '🏆', price: 300, value: '#e0a800' },
    { slot: 'dragon', id: 'dragon', name: 'Dragon',      icon: '🐲', price: 0 },
    { slot: 'dragon', id: 'dino',   name: 'Dino',        icon: '🦖', price: 120 },
    { slot: 'dragon', id: 'long',   name: 'Long neck',   icon: '🦕', price: 120 },
    { slot: 'dragon', id: 'turtle', name: 'Turtle',      icon: '🐢', price: 150 },
    { slot: 'dragon', id: 'monster', name: 'Fuzzy friend', icon: '👾', price: 220 },
    { slot: 'runner', id: 'mouse',   name: 'Mouse',   icon: '🐭', price: 0,   goal: '🧀' },
    { slot: 'runner', id: 'hamster', name: 'Hamster', icon: '🐹', price: 80,  goal: '🌻' },
    { slot: 'runner', id: 'bunny',   name: 'Bunny',   icon: '🐰', price: 100, goal: '🥕' },
    { slot: 'runner', id: 'cat',     name: 'Cat',     icon: '🐱', price: 120, goal: '🐟' },
    { slot: 'runner', id: 'dog',     name: 'Dog',     icon: '🐶', price: 150, goal: '🦴' },
    { slot: 'balloon', id: 'balloon', name: 'Balloons',   icon: '🎈', price: 0 },
    { slot: 'balloon', id: 'kite',    name: 'Kites',      icon: '🪁', price: 70 },
    { slot: 'balloon', id: 'fly',     name: 'Butterflies', icon: '🦋', price: 90 },
    { slot: 'balloon', id: 'rocket',  name: 'Rockets',    icon: '🚀', price: 140 },
    { slot: 'balloon', id: 'ufo',     name: 'Flying saucers', icon: '🛸', price: 200 },
    { slot: 'avatar', id: 'rank',  name: 'My rank',  icon: '🏅', price: 0 },
    { slot: 'avatar', id: 'fox',   name: 'Fox',      icon: '🦊', price: 100 },
    { slot: 'avatar', id: 'robot', name: 'Robot',    icon: '🤖', price: 150 },
    { slot: 'avatar', id: 'unicorn', name: 'Unicorn', icon: '🦄', price: 200 },
    { slot: 'avatar', id: 'alien', name: 'Alien',    icon: '👽', price: 250 },
    { slot: 'avatar', id: 'crown', name: 'Crown',    icon: '👑', price: 500 }
  ];
  const SLOTS = { avatar: 'My picture', car: 'Car color (Obstacle Avoider)', dragon: 'Dragon Drop friend', runner: 'Maze runner (Mouse Maze)', balloon: 'Typing balloons (Easy Typing)' };
  KG.SHOP = SHOP; KG.SLOTS = SLOTS;
  KG.coins = () => P.load().coins || 0;
  KG.owns = id => { const it = SHOP.find(x => x.id === id); return !!it && (it.price === 0 || (P.load().owned || []).includes(id)); };
  KG.equipped = slot => { const d = P.load(), id = (d.equip || {})[slot]; return SHOP.find(x => x.slot === slot && x.id === id && KG.owns(id)) || SHOP.find(x => x.slot === slot && x.price === 0); };
  KG.buy = function(id){
    const it = SHOP.find(x => x.id === id), d = P.load(); if(!it) return false;
    if(!KG.owns(id)){ if((d.coins || 0) < it.price) return false; d.coins -= it.price; d.owned = [...(d.owned || []), id]; }
    d.equip = Object.assign(d.equip || {}, { [it.slot]: id }); P.save(d); P.check(); drawMe(true); return true;
  };

  /* ---------- level map: numbered tiles with stars and locks ---------- */
  const lvKey = () => 'lv:' + gameId;
  // A level that already has stars never blocks the next one, so kids who finished a game
  // before it grew can go straight on to its new levels.
  KG.unlocked = () => { let i = store.get(lvKey(), 0); while(KG.getStars('L' + i)) i++; return i; };
  // Random numbers that come out the same for the same text: KG.seeded(KG.today()) gives
  // everyone the same daily challenge.
  KG.today = () => today();
  KG.seeded = function(text){
    let s = [...String(text)].reduce((a, ch) => Math.imul(a ^ ch.charCodeAt(0), 16777619) >>> 0, 2166136261);
    return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  };
  KG.unlock = i => { if(i > KG.unlocked()) store.set(lvKey(), i); };
  KG.levelMap = function(o){
    const open = Math.min(KG.unlocked(), o.levels.length - 1);
    const groups = o.groups || [{ name: '', from: 0, to: o.levels.length }];
    const tiles = groups.map(g => `${g.name ? `<div class="kg-map-h">${g.name}</div>` : ''}<div class="kg-map">${o.levels.slice(g.from, g.to).map((L, k) => {
      const i = g.from + k, st = KG.getStars('L' + i), lock = i > open;
      return `<button class="kg-tile${lock ? ' lock' : ''}${i === open ? ' now' : ''}" data-lv="${i}" title="${L.name}" aria-label="Level ${i + 1}: ${L.name}${lock ? ', locked' : ''}">
        <b>${lock ? '🔒' : i + 1}</b><span>${lock ? '' : '★'.repeat(st) + '<em>' + '★'.repeat(3 - st) + '</em>'}</span></button>`;
    }).join('')}</div>`).join('');
    const total = o.levels.reduce((t, _, i) => t + KG.getStars('L' + i), 0);
    KG.panel({ emoji: o.emoji, title: o.title || 'Pick a level', cls: 'kg-map-panel', wait: 300,
      text: `${total} of ${o.levels.length * 3} stars. Tap a level to play it.`, html: `<div class="kg-map-wrap">${tiles}</div>`, buttons: o.buttons || [] });
    document.querySelectorAll('.kg-tile').forEach(t => t.onclick = e => {
      e.stopPropagation(); const i = +t.dataset.lv;
      if(i > open){ KG.toast(`Finish level ${i} first`); KG.sfx('bad'); return; }
      KG.hidePanel(); o.onPick(i);
    });
    const now = document.querySelector('.kg-tile.now'); if(now) now.scrollIntoView({ block: 'center' });
  };

  let gameId = null;
  KG.GAMES = GAMES; KG.BADGES = BADGES; KG.progress = P;

  // Add XP for the current game. Shows a "+XP" bubble, and a level-up banner when it happens.
  KG.xp = function(n, why){
    n = Math.max(0, Math.round(n)); if(!n) return;
    const d = P.load(), before = P.level(d.xp), c = Math.ceil(n / 4); d.xp += n; d.coins = (d.coins || 0) + c; P.save(d);
    const after = P.level(d.xp);
    drawMe(true); pill(`+${n} XP · +${c} 🪙${why ? ' · ' + why : ''}`);
    KG.track('xp', n);
    if(after > before){ const r = P.rank(after); setTimeout(() => { banner(`${r.emoji} Level ${after}! You're a ${r.title}`); KG.sfx('win'); KG.confetti(70); }, 600); }
    P.check();
  };
  // Save stars (1-3) for one level of the current game. New stars give 15 XP each.
  KG.stars = function(key, n){
    if(!gameId) return 0;
    const d = P.load(), g = d.games[gameId] = d.games[gameId] || { plays: 0, stars: {} };
    const had = g.stars[key] || 0;
    if(n > had){ g.stars[key] = n; P.save(d); KG.xp((n - had) * 15, `${n - had} new star${n - had > 1 ? 's' : ''}`); KG.track('stars', n - had); }
    return had;
  };
  KG.getStars = (key, id = gameId) => ((P.load().games[id] || {}).stars || {})[key] || 0;
  KG.badge = function(id){
    const d = P.load(); if(d.badges[id] || !BADGES.find(b => b.id === id)) return false;
    d.badges[id] = today(); P.save(d); setTimeout(() => badgeToast(id), 900); P.check(); return true;
  };

  function badgeToast(id){
    const b = BADGES.find(x => x.id === id); if(!b) return;
    banner(`${b.emoji} New badge: ${b.name}!`); KG.sfx('good'); drawMe(true);
  }
  function banner(text){
    const stage = $('#stage'); if(!stage) return;
    const el = document.createElement('div'); el.className = 'kg-banner'; el.textContent = text;
    stage.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
    setTimeout(() => { el.classList.remove('on'); setTimeout(() => el.remove(), 400); }, 2600);
  }
  function pill(text){
    const me = $('#kg-me'); if(!me) return;
    const el = document.createElement('div'); el.className = 'kg-pill'; el.textContent = text;
    const live = document.querySelectorAll('.kg-pill').length;
    const r = me.getBoundingClientRect(); el.style.top = (r.bottom + 6 + live * 30) + 'px'; el.style.right = Math.max(8, innerWidth - r.right) + 'px';
    document.body.appendChild(el); setTimeout(() => el.remove(), 1500);
  }
  function avatar(r){ const a = KG.equipped('avatar'); return a && a.id !== 'rank' ? a.icon : r.emoji; }
  function drawMe(bump){
    const me = $('#kg-me'); if(!me) return;
    const d = P.load(), l = P.level(d.xp), r = P.rank(l), av = avatar(r);
    const pct = Math.round((d.xp - P.need(l)) / (P.need(l + 1) - P.need(l)) * 100);
    me.innerHTML = `<span class="kg-me-e">${av}</span><span class="kg-me-t"><b>Lv ${l}</b><i style="--p:${pct}%"></i></span><span class="kg-me-s">⭐ ${P.totalStars(d)}</span><span class="kg-me-s">🪙 ${d.coins || 0}</span>`;
    me.setAttribute('aria-label', `My progress: level ${l}, ${P.totalStars(d)} stars`);
    if(bump){ me.classList.remove('bump'); void me.offsetWidth; me.classList.add('bump'); }
  }
  addEventListener('storage', e => { if(e.key === 'kg:profile') drawMe(); });

  KG.progressHTML = function(){
    const d = P.load(), l = P.level(d.xp), r = P.rank(l);
    const lo = P.need(l), hi = P.need(l + 1), pct = Math.round((d.xp - lo) / (hi - lo) * 100);
    const got = BADGES.filter(b => d.badges[b.id]);
    return `<div class="kg-me-card">
      <div class="kg-me-big">${avatar(r)}</div>
      <div class="kg-me-rank">Level ${l} · ${r.title}</div>
      <div class="kg-xpbar"><i style="width:${pct}%"></i></div>
      <div class="kg-me-sub">${d.xp - lo} / ${hi - lo} XP to level ${l + 1}</div>
      <div class="kg-me-row"><div><b>⭐ ${P.totalStars(d)}</b><span>Stars</span></div><div><b>🔥 ${d.streak.n || 0}</b><span>Day streak</span></div><div><b>🪙 ${d.coins || 0}</b><span>Coins</span></div></div>
      ${KG.questsHTML()}
      ${got.length ? `<div class="kg-me-badges">${got.map(b => `<span title="${b.name}">${b.emoji}</span>`).join('')}</div>` : '<div class="kg-me-sub">Finish levels to earn stars and badges.</div>'}
    </div>`;
  };
  function showMe(opts){
    const back = KG.panelOpen() ? current : null;
    if(!back && opts.onPause) opts.onPause();
    const resume = KG.panelOpen() && !back ? current : back; // the game's own pause panel, if it showed one
    KG.panel({ title: 'My progress', html: KG.progressHTML(), cls: 'kg-me-panel', wait: 300, buttons: [
      { label: 'Keep playing', onClick: () => { if(resume) KG.panel(resume); else if(opts.onResume) opts.onResume(); } },
      { label: 'Shop and badges', alt: true, onClick: () => { location.href = 'progress.html'; } }
    ] });
  }

  window.KG = KG;
})();
