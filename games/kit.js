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

  /* ---------- sound ---------- */
  let ctx = null;
  let muted = store.get('muted', false);
  function ac(){
    if(!ctx){ const C = window.AudioContext || window.webkitAudioContext; if(!C) return null; ctx = new C(); }
    if(ctx.state === 'suspended') ctx.resume();
    return ctx;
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
  KG.mount = function(opts){
    const bar = document.createElement('header');
    bar.className = 'kg-bar';
    const stats = (opts.stats || []).map(s => `<div class="kg-chip"><b id="kg-${s.id}">${s.value ?? 0}</b><span>${s.label}</span></div>`).join('');
    bar.innerHTML = `
      <a class="kg-back" aria-label="Back to Teach Kids" href="../teach-kids-code.html#g-section">${ICON.back}<span class="kg-back-t">Teach Kids</span></a>
      <div class="kg-title">${opts.title}</div>
      <div class="kg-spacer"></div>
      <div class="kg-stats">${stats}</div>
      <button class="kg-btn" id="kg-sound" aria-label="Sound on or off">${muted ? ICON.off : ICON.on}</button>
      <button class="kg-btn" id="kg-restart" aria-label="Start over">${ICON.restart}</button>
      ${document.documentElement.requestFullscreen ? `<button class="kg-btn" id="kg-full" aria-label="Full screen">${ICON.full}</button>` : ''}`;
    document.body.prepend(bar);
    $('#kg-sound').onclick = () => { muted = !muted; store.set('muted', muted); $('#kg-sound').innerHTML = muted ? ICON.off : ICON.on; if(!muted) KG.sfx('tick'); };
    $('#kg-restart').onclick = () => opts.onRestart && opts.onRestart();
    const fb = $('#kg-full');
    if(fb) fb.onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); };
    // Unlock audio on the first touch or key press (browsers block sound before that).
    const unlock = () => { ac(); removeEventListener('pointerdown', unlock); removeEventListener('keydown', unlock); };
    addEventListener('pointerdown', unlock); addEventListener('keydown', unlock);
  };
  KG.stat = (id, v) => { const el = document.getElementById('kg-' + id); if(el) el.textContent = v; };

  /* ---------- panels ---------- */
  let overlay;
  KG.panel = function(p){
    const stage = $('#stage');
    if(!overlay){ overlay = document.createElement('div'); overlay.className = 'kg-overlay'; stage.appendChild(overlay); }
    const how = p.how ? `<ul class="kg-how">${p.how.map(h => `<li>${h}</li>`).join('')}</ul>` : '';
    overlay.innerHTML = `<div class="kg-panel" role="dialog" aria-modal="true">
      ${p.emoji ? `<div class="kg-emoji">${p.emoji}</div>` : ''}
      <h2>${p.title}</h2>${p.text ? `<p>${p.text}</p>` : ''}${how}
      <div class="kg-choices">${(p.buttons || []).map((b, i) => `<button class="kg-go${b.alt ? ' alt' : ''}" data-i="${i}">${b.label}</button>`).join('')}</div>
      ${p.best ? `<div class="kg-best">${p.best}</div>` : ''}</div>`;
    overlay.querySelectorAll('.kg-go').forEach(btn => btn.onclick = e => { e.stopPropagation(); const b = p.buttons[+btn.dataset.i]; KG.hidePanel(); ac(); b.onClick && b.onClick(); });
    requestAnimationFrame(() => overlay.classList.add('on'));
    const first = overlay.querySelector('.kg-go'); if(first) setTimeout(() => first.focus({ preventScroll: true }), 50);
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

  window.KG = KG;
})();
