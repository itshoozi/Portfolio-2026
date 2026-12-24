/* Drawn scenery for the Teach Kids games. KG.scene('meadow') puts an illustrated
   place behind a game, with its own day and night colors. Each scene is one SVG
   picture made here in code, so there is nothing extra to download. */
(function(){
  const W = 1600, H = 900;
  let seed = 1;
  const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };
  const D = () => KG.dark();
  const c = (day, night) => D() ? night : day;
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const f1 = v => Math.round(v * 10) / 10;

  /* ---------- pieces ---------- */
  const grad = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, col, a]) => `<stop offset="${o}" stop-color="${col}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`;
  const rect = (x, y, w, h, fill, r = 0, more = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${fill}" ${more}/>`;
  const circ = (x, y, r, fill, more = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill}" ${more}/>`;
  const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
  const line = (d, stroke, w, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  const sky = (a, b, a2, b2) => `<defs>${grad('sky', [[0, c(a, a2)], [1, c(b, b2)]])}</defs>` + rect(0, 0, W, H, 'url(#sky)') + (D() ? stars() : '');
  const stars = () => many(70, () => circ(rnd(0, W), rnd(0, 480), rnd(.8, 2.4), '#fff', `opacity="${f1(rnd(.3, .9))}"`));
  const sun = (x, y, r) => D()
    ? circ(x, y, r * 1.5, '#cfd6ff', 'opacity=".12"') + circ(x, y, r * .8, '#f3f0ff') + circ(x - r * .2, y - r * .15, r * .14, '#d9d6f2') + circ(x + r * .25, y + r * .2, r * .2, '#d9d6f2')
    : circ(x, y, r * 1.9, '#fff3b8', 'opacity=".35"') + circ(x, y, r * 1.4, '#ffe98a', 'opacity=".5"') + circ(x, y, r, '#ffd84d');
  function cloud(x, y, s, o = .95){
    const f = c('#ffffff', '#4a5396'), sh = c('#dbe9f7', '#394180');
    const puff = (dy, col) => `<g fill="${col}" transform="translate(0 ${dy})"><circle cx="0" cy="0" r="34"/><circle cx="42" cy="-20" r="44"/><circle cx="92" cy="-8" r="38"/><circle cx="128" cy="6" r="26"/><rect x="-6" y="0" width="140" height="32" rx="16"/></g>`;
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})" opacity="${c(o, o * .7)}">${puff(8, sh)}${puff(0, f)}</g>`;
  }
  function hillPath(y, amp, n, k){
    let d = `M0 ${H} L0 ${y}`; const step = W / n;
    for(let i = 0; i < n; i++){ const x = i * step, up = (i % 2 ? 1 : -1) * amp * rnd(.6, 1.1); d += ` Q${f1(x + step / 2)} ${f1(y + up + (k || 0))} ${f1(x + step)} ${f1(y + (i % 2 ? 1 : -1) * amp * .12)}`; }
    return d + ` L${W} ${H} Z`;
  }
  const hill = (y, amp, n, day, night, more) => path(hillPath(y, amp, n), c(day, night), more || '');
  const tufts = (n, y0, y1, day, night) => many(n, () => { const x = rnd(0, W), y = rnd(y0, y1), s = rnd(.7, 1.5); return line(`M${f1(x - 7 * s)} ${f1(y)}l${f1(-3 * s)} ${f1(-11 * s)}M${f1(x)} ${f1(y)}l0 ${f1(-15 * s)}M${f1(x + 7 * s)} ${f1(y)}l${f1(3 * s)} ${f1(-11 * s)}`, c(day, night), 3); });
  function tree(x, y, s){
    const a = c('#4fae5a', '#2f6d5c'), b = c('#3b9650', '#255a4e'), hi = c('#7ccb74', '#3f8570');
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})"><ellipse cx="0" cy="2" rx="52" ry="9" fill="#000" opacity=".12"/>${path('M-9 0 L-6 -62 L6 -62 L10 0 Z', c('#9a6b43', '#5b4256'))}${line('M0 -40 L18 -62', c('#9a6b43', '#5b4256'), 6)}
      ${circ(-26, -78, 32, b)}${circ(28, -76, 31, b)}${circ(0, -104, 40, a)}${circ(-22, -84, 26, a)}${circ(24, -86, 24, a)}${circ(-12, -118, 14, hi, 'opacity=".7"')}${circ(14, -98, 8, hi, 'opacity=".6"')}${circ(-28, -92, 8, hi, 'opacity=".6"')}</g>`;
  }
  function pine(x, y, s, day = '#3f8f63', night = '#24574f'){
    const a = c(day, night);
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})">${rect(-6, -20, 12, 22, c('#8a5f3d', '#4e3a50'))}${path('M0 -140 L34 -84 L-34 -84Z M0 -108 L44 -50 L-44 -50Z M0 -72 L54 -14 L-54 -14Z', a)}${path('M0 -140 L-34 -84 L-8 -84Z M0 -108 L-44 -50 L-12 -50Z M0 -72 L-54 -14 L-16 -14Z', '#fff', 'opacity=".12"')}</g>`;
  }
  function flower(x, y, s, col){
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s)})">${line('M0 0 L0 -26', c('#3b9650', '#2f6d5c'), 4)}${many(5, i => circ(Math.cos(i * 1.257) * 8, -34 + Math.sin(i * 1.257) * 8, 6.5, col))}${circ(0, -34, 5.5, '#ffd84d')}</g>`;
  }
  const FL = ['#ff6fa0', '#ffffff', '#b58cff', '#ff9f43', '#ff5e57'];
  const flowers = (n, y0, y1) => many(n, () => flower(rnd(0, W), rnd(y0, y1), rnd(.8, 1.5), FL[Math.floor(rnd(0, 5))]));
  const grain = (o = .1) => `<filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 ${c(.25, .8)} 0 0 0 0 ${c(.2, .8)} 0 0 0 0 ${c(.15, 1)} 0 0 0 .55 -.12"/></filter><rect width="${W}" height="${H}" filter="url(#gr)" opacity="${o}"/>`;
  // Wooden boards. dir 1 = lying across, 0 = standing up.
  function boards(x, y, w, h, n, cols, dir){
    let s = ''; const t = (dir ? h : w) / n;
    for(let i = 0; i < n; i++){
      const col = cols[i % cols.length], bx = dir ? x : x + i * t, by = dir ? y + i * t : y, bw = dir ? w : t, bh = dir ? t : h;
      s += rect(bx, by, bw, bh, col) + rect(bx, by, dir ? bw : 3, dir ? 3 : bh, '#fff', 0, 'opacity=".12"') + rect(dir ? bx : bx + bw - 3, dir ? by + bh - 3 : by, dir ? bw : 3, dir ? 3 : bh, '#000', 0, 'opacity=".16"');
      s += many(5, () => { const L = rnd(80, 320); return dir
        ? line(`M${f1(bx + rnd(0, bw - 60))} ${f1(by + rnd(8, bh - 8))}q${f1(L / 2)} ${f1(rnd(-7, 7))} ${f1(L)} 0`, '#000', 2, 'opacity=".07"')
        : line(`M${f1(bx + rnd(8, bw - 8))} ${f1(by + rnd(0, bh - 60))}q${f1(rnd(-7, 7))} ${f1(L / 2)} 0 ${f1(L)}`, '#000', 2, 'opacity=".07"'); });
      const kx = bx + rnd(.15, .85) * bw, ky = by + rnd(.3, .7) * bh; if(i % 2) s += `<ellipse cx="${f1(kx)}" cy="${f1(ky)}" rx="${dir ? 13 : 6}" ry="${dir ? 6 : 13}" fill="#000" opacity=".1"/>`;
    }
    return s;
  }

  /* ---------- places ---------- */
  const S = {
    meadow(){
      return sky('#8fd3ff', '#e9f8ff', '#141a47', '#3a3f86') + sun(1320, 150, 62) + cloud(180, 150, 1.1) + cloud(700, 90, .8) + cloud(1080, 230, .7, .8)
        + hill(560, 90, 5, '#b6e3c0', '#2b3f6b') + hill(620, 70, 4, '#93d58f', '#28506a') + pine(120, 640, .8) + pine(200, 650, 1) + pine(1430, 640, .9) + pine(1510, 655, 1.15)
        + hill(700, 46, 6, '#74c66b', '#2a5a58') + many(17, i => rect(i * 100 - 10, 668, 15, 74, c('#fff7ea', '#7d86bd'), 5)) + rect(0, 684, W, 11, c('#fff7ea', '#7d86bd')) + rect(0, 714, W, 11, c('#f1e4cf', '#6a72a8'))
        + hill(770, 26, 5, '#5cb85c', '#24504c') + tree(90, 800, 1.35) + tree(1500, 806, 1.5) + tufts(60, 790, 890, '#3f9a48', '#357060') + flowers(26, 810, 895) + grain(.12);
    },
    railway(){
      return sky('#9bdcff', '#f3fbff', '#141a47', '#3b3f86') + sun(240, 140, 56) + cloud(520, 130, 1) + cloud(1180, 110, 1.15)
        + path('M0 620 L170 380 L330 560 L520 320 L760 620Z', c('#a9bfdc', '#343c78')) + path('M170 380 L218 440 L180 430 L140 440Z M520 320 L585 402 L540 388 L505 408 L462 388Z', c('#fff', '#8d97d6'))
        + path('M860 640 L1100 360 L1290 560 L1430 420 L1600 600 L1600 700 L860 700Z', c('#b9cde6', '#39427f')) + path('M1100 360 L1160 424 L1115 412 L1062 432Z', c('#fff', '#8d97d6'))
        + hill(640, 60, 4, '#a6dca0', '#2a4a68') + many(9, i => pine(60 + i * 190, 676 + (i % 3) * 8, .55 + (i % 4) * .1))
        + hill(720, 40, 5, '#7fca75', '#28575a') + line('M-20 748 Q800 690 1620 752', c('#8d7355', '#5a4c6e'), 24, 'stroke-dasharray="1 40"') + line('M-20 742 Q800 684 1620 746 M-20 756 Q800 698 1620 760', c('#6b7280', '#9aa2d6'), 5)
        + hill(810, 22, 5, '#64b95f', '#234f4c') + tree(60, 850, 1.3) + tree(1540, 850, 1.4) + tufts(46, 830, 895, '#469e4b', '#357060') + flowers(18, 846, 896) + grain(.12);
    },
    playroom(){
      const wall = c('#ffe9c9', '#2a2e63'), stripe = c('#ffdfb3', '#30356e');
      return rect(0, 0, W, H, wall) + many(16, i => rect(i * 100, 0, 50, 690, stripe)) + many(26, i => { const x = 50 + (i % 9) * 185 + (i % 2) * 40, y = 70 + Math.floor(i / 9) * 210; return path(`M${x} ${y - 15}l4.500 9.500 10.500 1.200-7.800 7 2.200 10.300-9.400-5.200-9.400 5.200 2.200-10.300-7.800-7 10.500-1.200z`, c('#ffc36b', '#f0d27a'), 'opacity=".55"'); })
        + rect(600, 60, 330, 270, c('#fff', '#5a64ab'), 18) + `<g>${rect(620, 80, 290, 230, c('#a5dcff', '#171d4d'), 8)}${c(cloud(660, 180, .8) + circ(860, 130, 26, '#ffd84d'), circ(850, 135, 26, '#f3f0ff') + many(14, () => circ(rnd(630, 900), rnd(90, 290), 2.2, '#fff')))}</g>` + rect(758, 80, 14, 230, c('#fff', '#5a64ab')) + rect(620, 188, 290, 14, c('#fff', '#5a64ab')) + rect(580, 326, 370, 20, c('#f2d2a4', '#6d76bd'), 8)
        + rect(60, 250, 330, 18, c('#c98f58', '#6b5478'), 6) + many(9, i => rect(78 + i * 30, 250 - [96, 82, 104, 74, 92, 100, 70, 88, 98][i], 26, [96, 82, 104, 74, 92, 100, 70, 88, 98][i], ['#ff6b6b', '#4c9cff', '#ffc93c', '#51cf82', '#b58cff', '#ff9f43', '#30b0c7', '#ff6fa0', '#7bd35a'][i], 4) + rect(82 + i * 30, 190, 18, 5, '#fff', 2, 'opacity=".5"'))
        + rect(1190, 250, 350, 18, c('#c98f58', '#6b5478'), 6) + rect(1220, 178, 72, 72, '#4c9cff', 10) + rect(1300, 190, 60, 60, '#ffc93c', 10) + rect(1252, 122, 58, 58, '#ff6b6b', 10) + circ(1440, 210, 40, '#51cf82') + line('M1402 200 Q1440 176 1478 200', '#fff', 7, 'opacity=".7"')
        + rect(0, 676, W, 26, c('#fff6e6', '#4a5296')) + boards(0, 702, W, 198, 4, [c('#dca56c', '#53436c'), c('#d39a60', '#4b3c64'), c('#e0ab74', '#584872')], 1)
        + `<ellipse cx="800" cy="850" rx="640" ry="92" fill="${c('#7fc8e8', '#3a5a9a')}"/><ellipse cx="800" cy="850" rx="560" ry="74" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="26 22" opacity=".6"/>` + grain(.1);
    },
    balloons(){
      const bal = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})">${path('M0 -120 C70 -120 96 -62 84 -14 C74 26 34 48 22 74 L-22 74 C-34 48 -74 26 -84 -14 C-96 -62 -70 -120 0 -120Z', a)}${path('M0 -120 C30 -120 42 -62 36 -14 C32 26 14 48 10 74 L-10 74 C-14 48 -32 26 -36 -14 C-42 -62 -30 -120 0 -120Z', b)}${path('M-60 -84 C-40 -112 -16 -116 -8 -116 C-40 -100 -62 -60 -64 -20 C-80 -40 -74 -66 -60 -84Z', '#fff', 'opacity=".28"')}${line('M-18 74 L-13 100 M18 74 L13 100', '#8a6a48', 3)}${rect(-18, 98, 36, 26, '#b9834f', 6)}${line('M-18 107 H18 M-18 115 H18', '#8a5a30', 3)}</g>`;
      return sky('#77c5ff', '#fdf3e3', '#131a48', '#514a94') + sun(800, 610, 80) + cloud(90, 170, 1) + cloud(1290, 120, 1.1) + cloud(480, 80, .6, .8) + cloud(980, 260, .6, .7)
        + bal(230, 340, 1.15, '#ff6b6b', '#ffd84d') + bal(1390, 330, 1.35, '#4c9cff', '#ffffff') + bal(1120, 170, .6, '#51cf82', '#ffe98a') + bal(470, 220, .55, '#b58cff', '#ffc4dd')
        + path('M0 660 L200 470 L360 610 L560 440 L820 660 L1040 500 L1240 640 L1420 480 L1600 620 V900 H0Z', c('#a8c4e6', '#343c7a')) + hill(660, 60, 5, '#9ed9a0', '#2a4a68') + hill(740, 40, 6, '#7cc873', '#28575a') + many(16, i => pine(i * 108, 790 + (i % 3) * 12, .5 + (i % 3) * .12)) + grain(.1);
    },
    lake(){
      return sky('#ff9e7a', '#ffe3b0', '#12163f', '#6b4a94') + sun(800, 440, 78) + cloud(170, 150, 1.1, .7) + cloud(1180, 200, 1, .6)
        + path('M0 540 L220 330 L400 480 L640 260 L860 500 L1060 340 L1300 520 L1470 380 L1600 480 V620 H0Z', c('#c77f9a', '#39336f')) + path('M640 260 L710 330 L665 318 L630 338 L585 312Z', c('#fff1e6', '#a79be0')) + path('M0 600 L180 470 L420 590 L700 450 L940 600 L1220 460 L1600 600 V640 H0Z', c('#8d5f8f', '#2b2a62'))
        + `<defs>${grad('lk', [[0, c('#ffc58f', '#574a90')], [1, c('#4f7fb5', '#1a2560')]])}</defs>` + rect(0, 620, W, 280, 'url(#lk)') + many(30, () => { const x = rnd(0, W), y = rnd(640, 890), w = rnd(40, 180); return rect(x, y, w, 4, '#fff', 2, `opacity="${f1(rnd(.1, .4))}"`); })
        + many(20, i => pine(i * 86 - 20, 650 + (i % 4) * 5, .5 + (i % 5) * .12, '#4d4a77', '#1b2050')) + grain(.12);
    },
    arcade(){
      const cab = (x, a, b) => `<g transform="translate(${x} 330)">${path('M0 0 H150 L166 60 V180 L140 200 L172 244 V400 H-14 V60Z', a)}${rect(8, 10, 134, 38, '#fff6c9', 6)}${rect(12, 66, 132, 102, '#10163c', 8)}${rect(26, 84, 22, 22, b, 4)}${rect(62, 118, 40, 12, '#ffd84d', 4)}${circ(116, 98, 10, '#ff6fa0')}${path('M0 210 L150 210 L168 244 L-10 244Z', b)}${circ(40, 226, 9, '#ff3b30')}${circ(104, 227, 8, '#ffd84d')}${circ(128, 227, 8, '#51cf82')}${rect(50, 300, 50, 60, '#000', 6, 'opacity=".25"')}</g>`;
      return `<defs>${grad('aw', [[0, c('#c9c2ff', '#1b1746')], [1, c('#ffd6ec', '#3a2a72')]])}</defs>` + rect(0, 0, W, H, 'url(#aw)') + many(24, i => circ(rnd(0, W), rnd(20, 640), rnd(16, 60), ['#fff', '#ffd84d', '#8fd3ff'][i % 3], 'opacity=".13"'))
        + line('M0 90 Q400 170 800 90 T1600 90', c('#6a5acd', '#8c7bff'), 5) + many(21, i => { const x = i * 80, y = 92 + Math.sin(i / 10 * Math.PI) * 38; return circ(x, y + 14, 12, ['#ff6b6b', '#ffd84d', '#51cf82', '#4c9cff'][i % 4]) + circ(x, y + 14, 22, ['#ff6b6b', '#ffd84d', '#51cf82', '#4c9cff'][i % 4], 'opacity=".25"'); })
        + cab(40, '#7a5cff', '#30d5ff') + cab(240, '#ff5d8f', '#ffc93c') + cab(1180, '#22b8a0', '#ff9f43') + cab(1390, '#3d7bff', '#ff6fa0')
        + rect(0, 730, W, 170, c('#5a4bb0', '#1f1a50')) + many(90, i => { const x = rnd(0, W), y = rnd(742, 892), k = i % 3, col = ['#ff6fa0', '#ffd84d', '#30d5ff'][Math.floor(rnd(0, 3))]; return k === 0 ? circ(x, y, 6, col, 'opacity=".7"') : k === 1 ? line(`M${f1(x)} ${f1(y)}q10 -12 20 0t20 0`, col, 4, 'opacity=".6"') : path(`M${f1(x)} ${f1(y)}l9 14h-18z`, col, 'opacity=".6"'); }) + grain(.1);
    },
    table(){
      const pencil = (x, y, r, col) => `<g transform="translate(${x} ${y}) rotate(${r})">${rect(4, 5, 210, 20, '#000', 6, 'opacity=".18"')}${rect(0, 0, 176, 20, col)}${rect(0, 6, 176, 5, '#fff', 0, 'opacity=".3"')}${path('M176 0 L212 10 L176 20Z', '#f2d3a5')}${path('M200 6.700 L212 10 L200 13.300Z', col)}${rect(-18, 0, 18, 20, '#ffb3c7', 6)}</g>`;
      return boards(0, 0, W, H, 7, [c('#d9a672', '#4a3b63'), c('#cf9a64', '#43355c'), c('#dfae7c', '#50416b'), c('#d29f6a', '#473860')], 1)
        + `<circle cx="1490" cy="110" r="66" fill="none" stroke="#6b3f1d" stroke-width="7" opacity=".16"/><circle cx="1494" cy="114" r="58" fill="none" stroke="#6b3f1d" stroke-width="2" opacity=".16"/>` + pencil(40, 850, -6, '#ff6b6b') + pencil(1330, 846, 7, '#4c9cff') + pencil(330, 868, 3, '#51cf82') + grain(.22);
    },
    planet(){
      const crater = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .32}" fill="#000" opacity=".16"/><ellipse cx="${x}" cy="${y + r * .07}" rx="${r * .86}" ry="${r * .24}" fill="${c('#d97a4e', '#59407f')}"/>`;
      return `<defs>${grad('ps', [[0, c('#40356f', '#0d1033')], [.55, c('#a4557f', '#2c2461')], [1, c('#ffb27a', '#5d3f85')]])}</defs>` + rect(0, 0, W, H, 'url(#ps)') + many(80, () => circ(rnd(0, W), rnd(0, 520), rnd(.8, 2.6), '#fff', `opacity="${f1(rnd(.3, .95))}"`))
        + circ(1290, 180, 84, c('#ffd9a0', '#8f86e0')) + path('M1212 150 Q1290 176 1370 144 L1373 166 Q1290 200 1207 174Z', '#fff', 'opacity=".35"') + `<ellipse cx="1290" cy="182" rx="150" ry="28" fill="none" stroke="${c('#fff1d6', '#c3bbff')}" stroke-width="11" opacity=".8" transform="rotate(-14 1290 182)"/>` + path('M1207 150 A84 84 0 0 1 1373 150 L1366 172 Q1290 196 1212 186Z', c('#ffd9a0', '#8f86e0')) + circ(280, 150, 34, '#bfe3ff', 'opacity=".85"') + circ(270, 142, 8, '#fff', 'opacity=".5"')
        + path('M0 600 L140 480 L260 560 L420 440 L560 590 L760 520 L980 610 L1180 470 L1330 570 L1470 490 L1600 590 V900 H0Z', c('#a8506a', '#3b2d6b')) + hill(650, 40, 5, '#d0694f', '#4a3677')
        + `<g transform="translate(150 650)">${path('M-90 0 A90 90 0 0 1 90 0Z', c('#dff1ff', '#8ea0e8'), 'opacity=".85"')}${line('M-90 0 A90 90 0 0 1 90 0 M0 -90 V0 M-64 -63 Q0 -30 64 -63', '#fff', 4)}${rect(-100, -4, 200, 18, '#8d93b8', 6)}${rect(96, -34, 60, 48, '#c9cfea', 8)}${rect(112, -24, 26, 38, '#5d6594', 5)}</g>`
        + `<g transform="translate(1420 676)">${line('M0 -20 V-84', '#c9cfea', 6)}${path('M-34 -112 Q0 -64 34 -112 Q0 -98 -34 -112Z', '#eef1ff')}${circ(0, -112, 6, '#ff6b6b')}${rect(-52, -24, 104, 26, '#e8ebfa', 8)}${rect(-46, -40, 56, 18, '#4c7dff', 3)}${circ(-34, 8, 15, '#3d4163')}${circ(0, 8, 15, '#3d4163')}${circ(34, 8, 15, '#3d4163')}</g>`
        + hill(740, 26, 6, '#e08a5b', '#5d4488') + crater(360, 800, 90) + crater(1120, 836, 120) + crater(760, 772, 54) + crater(1500, 790, 60) + many(24, () => { const x = rnd(0, W), y = rnd(764, 890), r = rnd(5, 15); return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * .62)}" fill="${c('#b9603f', '#453268')}"/>`; }) + grain(.2);
    },
    forest(){
      const mush = (x, y, s, col) => `<g transform="translate(${x} ${y}) scale(${s})">${path('M-18 0 Q-12 -50 -14 -74 H14 Q12 -50 18 0Z', c('#fff1dc', '#b9aed6'))}${path('M-66 -66 Q-58 -132 0 -134 Q58 -132 66 -66 Q0 -46 -66 -66Z', col)}${circ(-28, -92, 11, '#fff', 'opacity=".9"')}${circ(14, -108, 13, '#fff', 'opacity=".9"')}${circ(38, -78, 8, '#fff', 'opacity=".9"')}</g>`;
      const leaf = (x, y, s, r, col) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${path('M0 0 C-90 -70 -90 -210 0 -320 C90 -210 90 -70 0 0Z', col)}${line('M0 0 V-300 M0 -70 L-44 -116 M0 -70 L44 -116 M0 -140 L-50 -190 M0 -140 L50 -190 M0 -210 L-34 -250 M0 -210 L34 -250', '#fff', 5, 'opacity=".22"')}</g>`;
      const g1 = c('#58b368', '#2d6a5c'), g2 = c('#3f9a57', '#245449'), g3 = c('#7dcb72', '#3b8069');
      return `<defs>${grad('fs', [[0, c('#dff5c9', '#121c3c')], [1, c('#b5e3a4', '#22455a')]])}</defs>` + rect(0, 0, W, H, 'url(#fs)') + many(9, i => rect(90 + i * 178 + rnd(-30, 30), 0, rnd(26, 54), 760, c('#a9d69a', '#1d3a52'), 0, 'opacity=".7"')) + many(5, i => path(`M${200 + i * 300} 0 L${320 + i * 300} 0 L${140 + i * 300} 780 L${-20 + i * 300} 780Z`, '#fff', `opacity="${c(.16, .03)}"`))
        + hill(730, 34, 6, '#84c973', '#28575a') + leaf(40, 900, 1.35, 14, g2) + leaf(-20, 880, 1.6, 34, g1) + leaf(170, 930, 1, -8, g3) + leaf(1570, 900, 1.4, -16, g2) + leaf(1640, 890, 1.6, -36, g1) + leaf(1440, 930, 1, 8, g3) + leaf(-10, -40, 1.1, 150, g1) + leaf(1610, -40, 1.15, -150, g1) + leaf(140, -90, .9, 172, g2) + leaf(1460, -90, .9, -172, g2)
        + hill(830, 20, 7, '#5fae5a', '#22504a') + mush(300, 866, .95, '#ff5e57') + mush(376, 880, .55, '#ff9f43') + mush(1290, 868, .85, '#b58cff') + tufts(50, 846, 896, '#3f8f48', '#357060') + (D() ? many(22, () => { const x = rnd(0, W), y = rnd(150, 800); return circ(x, y, 9, '#ffe98a', 'opacity=".2"') + circ(x, y, 3, '#fff3b0'); }) : '') + grain(.12);
    },
    dojo(){
      const pag = (x, y, s, col) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${col}">${many(4, i => { const w = 150 - i * 26, yy = -i * 74; return `<path d="M${-w - 34} ${yy - 40} Q${-w} ${yy - 48} ${-w + 34} ${yy - 80} H${w - 34} Q${w} ${yy - 48} ${w + 34} ${yy - 40}Z"/><rect x="${-w + 40}" y="${yy - 42}" width="${w * 2 - 80}" height="46"/>`; })}<rect x="-5" y="-392" width="10" height="92"/></g>`;
      const bam = (x, s) => `<g transform="translate(${x} 0)">${many(7, i => rect(0, i * 126, 34 * s, 122, c('#7fbf5f', '#33705c'), 8) + rect(6, i * 126 + 6, 7, 106, '#fff', 4, 'opacity=".25"'))}${many(5, i => path(`M${17 * s} ${120 + i * 150} q70 -46 128 -10 q-66 34 -128 10Z`, c('#5da84c', '#2b6152')))}</g>`;
      return `<defs>${grad('ds', [[0, c('#ffb56b', '#1a1444')], [1, c('#fff0cf', '#7a3f77')]])}</defs>` + rect(0, 0, W, H, 'url(#ds)') + (D() ? stars() : '') + circ(800, 330, 190, c('#ff6a4d', '#ff8f7a'), `opacity="${c(.9, .75)}"`) + cloud(330, 210, .9, .8) + cloud(1050, 170, 1, .8)
        + path('M330 700 L640 410 Q800 330 960 410 L1290 700Z', c('#c58a93', '#42306f')) + path('M640 410 Q800 330 960 410 L1010 456 L930 440 L880 476 L810 440 L740 478 L680 442 L592 456Z', c('#fff', '#b3a6e6')) + hill(690, 30, 6, '#a56f7d', '#33265f') + pag(230, 740, .82, c('#7a4256', '#241b4c')) + pag(1400, 740, .7, c('#7a4256', '#241b4c'))
        + bam(-6, 1.1) + bam(1566, 1.1) + boards(0, 742, W, 158, 3, [c('#b9774a', '#46305c'), c('#ab6b41', '#3e2a54')], 1) + rect(0, 736, W, 12, c('#7d4528', '#251a40')) + many(18, () => { const x = rnd(60, 1540), y = rnd(60, 720); return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="8" ry="5" fill="#ffb7cf" opacity=".85" transform="rotate(${f1(rnd(0, 180))} ${f1(x)} ${f1(y)})"/>`; }) + grain(.14);
    },
    garden(){
      return many(10, i => rect(i * 160, 0, 160, H, i % 2 ? c('#8fd07c', '#27514f') : c('#82c670', '#234a4a'))) + tufts(120, 10, 895, '#5fae58', '#38705f')
        + many(4, k => { const x = k % 2 ? 1500 : 100, y = k < 2 ? 120 : 790; return `<ellipse cx="${x}" cy="${y}" rx="190" ry="130" fill="${c('#9a6b43', '#3f3252')}"/><ellipse cx="${x}" cy="${y - 6}" rx="174" ry="116" fill="${c('#7a5233', '#33284a')}"/>` + many(22, () => { const a = rnd(0, 6.28), r = Math.sqrt(rnd(0, 1)); const fx = x + Math.cos(a) * r * 150, fy = y + Math.sin(a) * r * 92; return circ(fx, fy + 5, 17, c('#3f9a57', '#2d6a5c')) + many(5, i => circ(fx + Math.cos(i * 1.257) * 9, fy + Math.sin(i * 1.257) * 9, 7.500, FL[Math.floor(fx) % 5 < 0 ? 0 : Math.floor(fx) % 5])) + circ(fx, fy, 5.500, '#ffd84d'); }); })
        + many(7, i => `<ellipse cx="${340 + i * 155}" cy="${866 + (i % 2) * 12}" rx="52" ry="22" fill="${c('#d9d4c8', '#5a6296')}"/><ellipse cx="${336 + i * 155}" cy="${861 + (i % 2) * 12}" rx="44" ry="16" fill="${c('#ebe7dc', '#6a72a8')}"/>`) + grain(.16);
    },
    stadium(){
      const cols = ['#ff6b6b', '#4c9cff', '#ffd84d', '#51cf82', '#b58cff', '#ffffff', '#ff9f43'], skin = ['#f6cfa4', '#c98f62', '#8a5a3c', '#ffe0bd'];
      return sky('#6fbcff', '#e4f5ff', '#12163f', '#38357c') + sun(1400, 110, 50) + cloud(200, 100, .9) + cloud(900, 70, .7)
        + path('M0 250 Q800 170 1600 250 V560 H0Z', c('#c3cbe0', '#2f3569')) + many(5, r => many(54, i => { const x = i * 30 + (r % 2) * 15, y = 276 + r * 54 - Math.sin(i / 53 * Math.PI) * 38; return rect(x - 11, y + 8, 22, 26, cols[Math.floor(rnd(0, 7))], 9, `opacity="${c(1, .75)}"`) + circ(x, y, 9.500, skin[Math.floor(rnd(0, 4))]); }))
        + many(9, i => { const x = 40 + i * 190, y = 232 - Math.sin(i / 8 * Math.PI) * 36; return line(`M${x} ${f1(y)} v-86`, '#8d93b8', 6) + path(`M${x} ${f1(y - 86)} q26 -12 48 2 t30 2 v36 q-22 10 -44 -4 t-34 0Z`, cols[i % 5]); })
        + rect(0, 548, W, 46, c('#fff', '#4a5296')) + many(16, i => rect(i * 100, 548, 50, 46, '#ff5e57')) + rect(0, 594, W, 306, c('#7fca75', '#28575a')) + many(8, i => rect(i * 200, 594, 100, 306, '#fff', 0, 'opacity=".08"')) + tufts(50, 610, 895, '#55ab55', '#38705f') + grain(.12);
    },
    pond(){
      const lily = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="70" ry="26" cy="6" fill="#000" opacity=".12"/>${path('M0 0 L66 -14 A70 26 0 1 1 40 -21Z', c('#58b368', '#2f7a66'))}${many(5, i => `<ellipse cx="${-14 + i * 6}" cy="${-14 - (i % 2) * 5}" rx="7" ry="15" fill="${i % 2 ? '#ffc4dd' : '#ff8fb8'}" transform="rotate(${(i - 2) * 26} 0 -6)"/>`)}</g>`;
      const reed = (x, y, h) => line(`M${x} ${y} q-6 ${-h / 2} 4 ${-h}`, c('#4f9f50', '#2d6a5c'), 7) + rect(x - 3, y - h - 34, 14, 46, c('#8a5a30', '#5b4256'), 7);
      return sky('#86d0ff', '#eefaff', '#141a47', '#3a3f86') + sun(1330, 130, 56) + cloud(220, 130, 1) + cloud(840, 90, .8) + hill(380, 50, 5, '#a6dca0', '#2a4a68') + many(14, i => pine(i * 122, 426 + (i % 3) * 8, .55 + (i % 4) * .1)) + tree(1480, 440, 1) + tree(110, 440, 1.1)
        + `<defs>${grad('pd', [[0, c('#8fdcf2', '#2b4f94')], [1, c('#3f9fd0', '#16275e')]])}</defs>` + path('M0 440 Q400 412 800 436 T1600 430 V900 H0Z', c('#74c66b', '#28575a')) + path('M0 470 Q400 440 800 466 T1600 460 V900 H0Z', 'url(#pd)') + many(26, () => line(`M${f1(rnd(0, W))} ${f1(rnd(500, 880))} q24 -9 48 0 t48 0`, '#fff', 4, 'opacity=".32"'))
        + lily(250, 590, .8) + lily(1330, 570, .7) + lily(1180, 840, 1.1) + lily(140, 820, 1.15) + many(7, i => reed(20 + i * 24, 900, 170 + (i * 53) % 90)) + many(7, i => reed(1430 + i * 25, 900, 160 + (i * 61) % 100)) + grain(.1);
    },
    beach(){
      const palm = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s * f} ${s})">${path('M-14 0 Q-6 -150 44 -270 L62 -262 Q22 -150 20 0Z', c('#b98652', '#5d4668'))}${many(8, i => line(`M${-10 + i * 6} ${-26 - i * 30} l26 -5`, '#000', 4, 'opacity=".12"'))}${[[-150, -40], [-130, 40], [140, -50], [150, 44], [-40, -110], [70, -112]].map(([a, b], i) => path(`M52 -266 Q${52 + a * .6} ${-300 + b * .4} ${52 + a} ${-256 + b} Q${52 + a * .5} ${-262 + b * .5} 52 -266Z`, i % 2 ? c('#3f9a57', '#2a6154') : c('#58b368', '#357a66'))).join('')}${circ(44, -256, 11, '#7a4a28')}${circ(66, -254, 11, '#8a5630')}</g>`;
      return sky('#6cc6ff', '#fff2d2', '#131a48', '#6a4f92') + sun(1240, 170, 66) + cloud(230, 160, 1.1) + cloud(760, 90, .8) + `<defs>${grad('sea', [[0, c('#3fb6e6', '#27418c')], [1, c('#9fe3ee', '#4a6cb8')]])}${grad('sn', [[0, c('#ffe9b8', '#6a567e')], [1, c('#f3cf8d', '#4c3f68')]])}</defs>`
        + path('M980 520 q60 -56 130 -20 q50 -36 110 20Z', c('#7cc873', '#2a5a58')) + rect(0, 518, W, 170, 'url(#sea)') + many(22, () => rect(rnd(0, W), rnd(532, 640), rnd(30, 130), 4, '#fff', 2, `opacity="${f1(rnd(.25, .6))}"`)) + `<g transform="translate(420 520)">${path('M-60 0 H60 L40 26 H-42Z', '#e2574c')}${path('M-4 -8 V-104 L56 -8Z', '#fff')}${path('M-12 -8 V-86 L-50 -8Z', '#ffd84d')}</g>`
        + path('M0 672 Q260 640 520 668 T1040 664 T1600 660 V900 H0Z', '#fff', 'opacity=".75"') + path('M0 688 Q260 656 520 684 T1040 680 T1600 676 V900 H0Z', 'url(#sn)') + palm(70, 780, 1.35, 1) + palm(1540, 770, 1.25, -1) + many(130, () => circ(rnd(0, W), rnd(712, 896), rnd(1, 2.6), c('#c99c56', '#8d78a4'), 'opacity=".55"')) + `<g transform="translate(1190 850) rotate(14)">${path('M0 -34 L9 -10 L34 -9 L14 6 L21 30 L0 16 L-21 30 L-14 6 L-34 -9 L-9 -10Z', '#ff8a65')}</g>` + grain(.12);
    },
    sea(){
      const coral = (x, y, s, col) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${col}" stroke-width="20" stroke-linecap="round"><path d="M0 0 V-90 M0 -40 Q-46 -50 -50 -100 M0 -56 Q44 -66 48 -124 M-34 -74 Q-70 -80 -74 -110 M34 -86 Q74 -92 80 -120"/></g>`;
      const weed = (x, h, col) => line(`M${x} 880 q-26 ${-h / 4} 0 ${-h / 2} t0 ${-h / 2}`, col, 16) + line(`M${x + 24} 880 q24 ${-h / 5} 0 ${-h / 2.600} t0 ${-h / 2.600}`, col, 12, 'opacity=".8"');
      const fish = (x, y, s, col) => `<g transform="translate(${x} ${y}) scale(${s})" opacity=".55"><ellipse rx="44" ry="24" fill="${col}"/><path d="M36 0 L72 -22 V22Z" fill="${col}"/><circle cx="-22" cy="-6" r="5" fill="#fff"/><circle cx="-23" cy="-6" r="2.500" fill="#123"/></g>`;
      return `<defs>${grad('se', [[0, c('#a5ecff', '#1b3f7d')], [.5, c('#4fb9ea', '#17296a')], [1, c('#2478c4', '#101642')]])}</defs>` + rect(0, 0, W, H, 'url(#se)') + many(6, i => path(`M${60 + i * 290} 0 L${190 + i * 290} 0 L${40 + i * 270} 900 L${-170 + i * 270} 900Z`, '#fff', `opacity="${c(.12, .05)}"`))
        + path('M0 900 V690 Q140 600 260 700 T520 740 T760 760 T1060 720 T1340 670 T1600 700 V900Z', c('#3d8fcf', '#1a2560')) + fish(330, 250, 1, '#ffb347') + fish(1260, 380, 1.2, '#ff7f9f') + fish(420, 520, .7, '#ffe066') + fish(1420, 180, .7, '#b9f27c')
        + path('M0 830 Q300 780 640 826 T1220 822 T1600 806 V900 H0Z', c('#f3d79b', '#54497e')) + many(80, () => circ(rnd(0, W), rnd(842, 896), rnd(1, 3), '#a97c3f', 'opacity=".4"')) + weed(90, 330, c('#2fa56b', '#22705f')) + weed(220, 230, c('#48bd7c', '#2a7f69')) + weed(1370, 280, c('#2fa56b', '#22705f')) + weed(1520, 370, c('#48bd7c', '#2a7f69')) + coral(330, 850, 1, '#ff7f9f') + coral(1240, 846, .95, '#ff9f43') + coral(480, 870, .6, '#b58cff') + coral(1100, 872, .55, '#ffd84d') + grain(.1);
    },
    skyline(){
      const b = (x, w, h, col, k) => rect(x, 800 - h, w, h, col, 6) + many(Math.floor(h / 46) * Math.floor(w / 34), i => { const n = Math.floor(w / 34), cx = x + 12 + (i % n) * 34, cy = 818 - h + Math.floor(i / n) * 46; return rect(cx, cy, 16, 22, ((i * 7 + k) % 5 < 2) ? c('#ffe28a', '#ffd76a') : c('#ffffff', '#3b437f'), 3, `opacity="${c(.75, .9)}"`); }) + rect(x + w / 2 - 3, 772 - h, 6, 30, col) + circ(x + w / 2, 770 - h, 6, '#ff5e57');
      const f = [c('#b7cdf0', '#2a2f69'), c('#a3bde8', '#252a60')], n = [c('#86a5da', '#363d80'), c('#9a8fdc', '#40397e'), c('#7bb6d9', '#2f4a80')];
      return sky('#79c3ff', '#ffeccd', '#0f1338', '#4a3a86') + sun(1310, 170, 60) + cloud(200, 170, 1) + cloud(820, 110, .9) + many(13, i => b(i * 130 - 20, 104, 230 + (i * 97) % 210, f[i % 2], i)) + many(10, i => b(i * 172 - 40, 128, 120 + (i * 71) % 170, n[i % 3], i + 2)) + many(18, i => tree(i * 96, 814, .55 + (i % 3) * .1)) + rect(0, 800, W, 100, c('#74c66b', '#24504c')) + tufts(50, 814, 896, '#4f9f50', '#357060') + grain(.12);
    }
  };

  const cache = {};
  function build(name){
    const k = name + (D() ? '-n' : '-d'); if(cache[k]) return cache[k];
    seed = 7 + name.length * 131;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMax slice">${S[name]()}</svg>`;
    return cache[k] = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  }
  let el = null, now = '';
  KG.scene = function(name){
    if(!S[name]) return;
    if(!el){ el = document.createElement('div'); el.className = 'kg-scene'; el.setAttribute('aria-hidden', 'true'); document.getElementById('stage').prepend(el); addEventListener('kg-theme', () => KG.scene(now)); }
    now = name; document.body.classList.add('kg-has-scene'); el.dataset.scene = name; el.style.backgroundImage = `url(${build(name)})`;
  };
  KG.sceneNames = Object.keys(S);

  /* ---------- canvas textures ----------
     Each one fills the current clip or shape inside the box x, y, w, h. */
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  KG.tex = {
    hash,
    brick(g, x, y, w, h, u, cols, mortar){
      g.fillStyle = mortar; g.fillRect(x, y, w, h);
      const bh = u * .3, bw = u * .62, r0 = Math.floor(y / bh), r1 = Math.ceil((y + h) / bh);
      for(let r = r0; r <= r1; r++) for(let i = Math.floor(x / bw) - 1; i <= Math.ceil((x + w) / bw); i++){
        const bx = i * bw + (r % 2 ? bw / 2 : 0), by = r * bh;
        g.fillStyle = cols[Math.floor(hash(i, r) * cols.length)]; g.fillRect(bx + 1.2, by + 1.2, bw - 2.4, bh - 2.4);
        g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(bx + 1.2, by + 1.2, bw - 2.4, 2); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(bx + 1.2, by + bh - 3.2, bw - 2.4, 2);
      }
    },
    rock(g, x, y, w, h, u, base, glow){
      g.fillStyle = base; g.fillRect(x, y, w, h);
      const s = u * .5;
      for(let r = Math.floor(y / s) - 1; r <= (y + h) / s; r++) for(let i = Math.floor(x / s) - 1; i <= (x + w) / s; i++){
        const a = hash(i, r), b = hash(r, i + 9), px = (i + a) * s, py = (r + b) * s;
        g.fillStyle = a > .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.16)';
        g.beginPath(); g.moveTo(px, py); g.lineTo(px + s * .6, py + s * .1); g.lineTo(px + s * .7, py + s * .55); g.lineTo(px + s * .1, py + s * .6); g.closePath(); g.fill();
        if(glow && a > .45){ g.strokeStyle = glow; g.lineWidth = Math.max(1.2, u * .035); g.beginPath(); g.moveTo(px, py); g.lineTo(px + s * .3, py + s * (b - .2)); g.lineTo(px + s * .55, py + s * .3); g.lineTo(px + s * .95, py + s * (.2 + b * .5)); g.stroke(); }
      }
    },
    wood(g, x, y, w, h, u, a, b){
      const across = w >= h, n = Math.max(1, Math.round((across ? h : w) / (u * .34)));
      for(let i = 0; i < n; i++){
        const t = (across ? h : w) / n, bx = across ? x : x + i * t, by = across ? y + i * t : y, bw = across ? w : t, bh = across ? t : h;
        g.fillStyle = i % 2 ? b : a; g.fillRect(bx, by, bw, bh);
        g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(bx, by, across ? bw : 2, across ? 2 : bh);
        g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(across ? bx : bx + bw - 2, across ? by + bh - 2 : by, across ? bw : 2, across ? 2 : bh);
        g.strokeStyle = 'rgba(70,35,10,.2)'; g.lineWidth = 1;
        for(let k = 0; k < 3; k++){ const o = (k + .5) / 3 * t, wob = (hash(i, k) - .5) * 4; g.beginPath(); if(across){ g.moveTo(bx + bw * hash(k, i) * .4, by + o); g.quadraticCurveTo(bx + bw * .6, by + o + wob, bx + bw * (.6 + .4 * hash(i, k + 3)), by + o); } else { g.moveTo(bx + o, by + bh * hash(k, i) * .4); g.quadraticCurveTo(bx + o + wob, by + bh * .6, bx + o, by + bh * (.6 + .4 * hash(i, k + 3))); } g.stroke(); }
      }
    }
  };
})();
