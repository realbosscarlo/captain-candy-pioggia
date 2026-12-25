/* Pioggia di Caramelle – disegno, input, menù. La logica sta in core.js */
(function () {
  const CC = window.CC, A = CC.art, $ = (id) => document.getElementById(id);
  const save = CC.save, TAU = Math.PI * 2;
  const audio = () => CC.audio || { play() {}, unlock() {}, startMusic() {}, stopMusic() {}, applySettings() {}, suspend() {}, resume() {} };

  // ------------------------------------------------------------ testi
  const STR = {
    it: { title: 'Pioggia di Caramelle', play: 'GIOCA', best: 'Record', hint: 'Trascina il dito per muovere il Capitano!',
      lgCandy: 'Prendile!', lgRock: 'Evita i sassi!', lgPower: 'Potenziamenti',
      rotate: 'Gira il telefono in verticale', pause: 'Pausa', resume: 'Riprendi', restart: 'Ricomincia', menu: 'Menù',
      over: 'Barile chiuso!', retry: 'Ancora!', record: 'NUOVO RECORD!', caught: 'Prese', wave: 'Ondata {n}',
      sound: 'Effetti', music: 'Musica', on: 'SÌ', off: 'NO',
      p_magnet: 'Calamita!', p_wide: 'Barile gigante!', p_slow: 'Rallenta!', p_shield: 'Scudo!', p_heart: '+1 vita!', shieldBreak: 'Scudo rotto!', combo: 'x{n}!' },
    en: { title: 'Candy Rain', play: 'PLAY', best: 'Best', hint: 'Drag your finger to move the Captain!',
      lgCandy: 'Catch them!', lgRock: 'Dodge the rocks!', lgPower: 'Power-ups',
      rotate: 'Turn your phone upright', pause: 'Paused', resume: 'Resume', restart: 'Restart', menu: 'Menu',
      over: 'Barrel shut!', retry: 'Again!', record: 'NEW RECORD!', caught: 'Caught', wave: 'Wave {n}',
      sound: 'Sound FX', music: 'Music', on: 'ON', off: 'OFF',
      p_magnet: 'Magnet!', p_wide: 'Giant barrel!', p_slow: 'Slow-mo!', p_shield: 'Shield!', p_heart: '+1 life!', shieldBreak: 'Shield broken!', combo: 'x{n}!' },
  };
  let lang = save.data.lang || ((navigator.language || 'it').toLowerCase().startsWith('it') ? 'it' : 'en');
  const t = (k, v) => { let s = STR[lang][k] || STR.it[k] || k; if (v) for (const x in v) s = s.replace('{' + x + '}', v[x]); return s; };
  function applyTexts() {
    document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
    document.documentElement.lang = lang;
    $('b-pause').setAttribute('aria-label', t('pause'));
    $('b-sound').textContent = '🔊 ' + t('sound') + ': ' + (save.data.sound ? t('on') : t('off'));
    $('b-music').textContent = '🎵 ' + t('music') + ': ' + (save.data.music ? t('on') : t('off'));
    $('b-lang').textContent = lang === 'it' ? '🇮🇹 IT' : '🇬🇧 EN';
    $('best').textContent = fmt(save.data.best);
  }
  const fmt = (n) => Math.round(n).toLocaleString(lang === 'it' ? 'it-IT' : 'en-GB');
  const POW_ICO = { magnet: '🧲', wide: '🛢️', slow: '⏳', shield: '🛡️', heart: '❤️' };

  // ------------------------------------------------------------ canvas
  const cv = $('cv'), ctx = cv.getContext('2d');
  let cssW = 0, cssH = 0, dpr = 1, S = 40, OX = 0, bg = null;
  const view = { H: 16 };
  function resize() {
    cssW = window.innerWidth; cssH = window.innerHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr);
    S = Math.min(cssW / 9, cssH / 13.5);
    OX = (cssW - 9 * S) / 2;
    view.H = cssH / S;
    if (game) game.setH(view.H);
    bg = renderBg();
  }

  function renderBg() {
    const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
    const g = c.getContext('2d'), w = c.width, h = c.height, horizon = h * 0.6;
    let gr = g.createLinearGradient(0, 0, 0, horizon);
    gr.addColorStop(0, '#2a6fb0'); gr.addColorStop(0.7, '#86c9ef'); gr.addColorStop(1, '#ffe1a6');
    g.fillStyle = gr; g.fillRect(0, 0, w, horizon);
    // sole
    const sx = w * 0.78, sy = horizon * 0.3, sr = Math.min(w, h) * 0.09;
    const sg = g.createRadialGradient(sx, sy, sr * 0.3, sx, sy, sr * 3); sg.addColorStop(0, 'rgba(255,240,170,.9)'); sg.addColorStop(1, 'rgba(255,240,170,0)');
    g.fillStyle = sg; g.fillRect(0, 0, w, horizon);
    g.fillStyle = '#fff6c9'; g.beginPath(); g.arc(sx, sy, sr, 0, TAU); g.fill();
    // mare
    gr = g.createLinearGradient(0, horizon, 0, h); gr.addColorStop(0, '#2f8fc4'); gr.addColorStop(1, '#155a8a');
    g.fillStyle = gr; g.fillRect(0, horizon, w, h - horizon);
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2 * dpr;
    for (let i = 0; i < 14; i++) { const y = horizon + 8 * dpr + i * i * 2.2 * dpr, x = ((i * 137) % 100) / 100 * w; g.beginPath(); g.moveTo(x - 30 * dpr, y); g.quadraticCurveTo(x, y - 4 * dpr, x + 30 * dpr, y); g.stroke(); }
    // nave pirata lontana
    const k = Math.min(w, h) / 400, nx = w * 0.2, ny = horizon - 2 * k;
    g.fillStyle = '#3b2412'; g.beginPath(); g.moveTo(nx - 40 * k, ny - 14 * k); g.lineTo(nx + 40 * k, ny - 14 * k); g.lineTo(nx + 30 * k, ny); g.lineTo(nx - 30 * k, ny); g.fill();
    g.fillRect(nx - 2 * k, ny - 70 * k, 4 * k, 56 * k);
    g.fillStyle = '#f3ead2'; g.beginPath(); g.moveTo(nx - 28 * k, ny - 62 * k); g.quadraticCurveTo(nx, ny - 54 * k, nx + 28 * k, ny - 62 * k); g.lineTo(nx + 24 * k, ny - 24 * k); g.quadraticCurveTo(nx, ny - 18 * k, nx - 24 * k, ny - 24 * k); g.fill();
    g.fillStyle = '#c8102e'; g.fillRect(nx, ny - 82 * k, 18 * k, 10 * k);
    // molo di legno
    const dockY = h - 0.95 * S * dpr;
    gr = g.createLinearGradient(0, dockY, 0, h); gr.addColorStop(0, '#a8692f'); gr.addColorStop(1, '#5b3414');
    g.fillStyle = gr; g.fillRect(0, dockY, w, h - dockY);
    g.strokeStyle = 'rgba(40,20,5,.5)'; g.lineWidth = 2 * dpr;
    for (let x = 0; x < w; x += S * dpr * 1.3) { g.beginPath(); g.moveTo(x, dockY); g.lineTo(x, h); g.stroke(); }
    g.fillStyle = '#3b2412'; g.fillRect(0, dockY - 3 * dpr, w, 5 * dpr);
    return c;
  }

  // ------------------------------------------------------------ stato
  let game = null, mode = 'title', paused = false, overT = 0, shake = 0, hintT = 0, time = 0;
  let parts = [], texts = [], clouds = [];
  for (let i = 0; i < 5; i++) clouds.push({ x: Math.random() * 11 - 1, y: 1 + Math.random() * 5, s: 0.7 + Math.random() * 0.8, v: 0.15 + Math.random() * 0.2 });

  function startGame() {
    closeModal();
    game = CC.Catch.create({ H: view.H });
    parts = []; texts = []; overT = 0; shake = 0; paused = false;
    mode = 'play';
    $('s-title').classList.add('hidden'); $('hud').classList.remove('hidden'); $('fxbar').classList.remove('hidden');
    hintT = save.data.plays < 3 ? 3.5 : 0;
    $('hint').classList.toggle('hidden', hintT <= 0);
    save.data.plays++; save.store();
    updateHud(true);
    audio().startMusic();
  }
  function toMenu() {
    closeModal(); mode = 'title'; game = null; paused = false;
    $('s-title').classList.remove('hidden'); $('hud').classList.add('hidden'); $('fxbar').classList.add('hidden'); $('hint').classList.add('hidden');
    applyTexts();
  }

  // ------------------------------------------------------------ HUD
  let hudCache = '';
  function updateHud(force) {
    if (!game) return;
    const key = game.lives + '|' + game.shield + '|' + game.score + '|' + game.mult;
    if (key !== hudCache || force) {
      hudCache = key;
      $('lives').innerHTML = '❤️'.repeat(Math.max(0, game.lives)) + '<span class="shield">' + '🛡️'.repeat(game.shield) + '</span>';
      $('score').textContent = fmt(game.score);
      $('mult').textContent = game.mult > 1 ? '×' + game.mult : '';
    }
    const fx = game.fx, D = CC.Catch.CFG.durations;
    let h = '';
    for (const k of ['magnet', 'wide', 'slow']) if (fx[k] > 0) h += '<div class="fx">' + POW_ICO[k] + '<i><b style="width:' + Math.round(100 * fx[k] / D[k]) + '%"></b></i></div>';
    $('fxbar').innerHTML = h;
  }
  function banner(txt) {
    const b = $('banner'); b.textContent = txt; b.classList.remove('hidden');
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    clearTimeout(banner.tm); banner.tm = setTimeout(() => b.classList.add('hidden'), 1600);
  }

  // ------------------------------------------------------------ eventi di gioco -> effetti
  function burst(x, y, cols, n, sp) {
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (0.5 + Math.random()) * sp; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.6, life: 0.6 + Math.random() * 0.4, t: 0, col: cols[i % cols.length], r: 0.06 + Math.random() * 0.08 }); }
  }
  function floatText(x, y, txt, col, big) { texts.push({ x, y, txt, col, big, t: 0 }); }
  const CANDY_COLS = ['#ff4f9a', '#ffb000', '#1e90ff', '#2fbf71', '#9b5de5'];
  function handleEvents() {
    for (const e of game.drain()) {
      const my = game.mouthY();
      switch (e.type) {
        case 'catch':
          audio().play('pop');
          burst(e.x, my, e.kind === 'gold' ? ['#ffe08a', '#fff', '#e8b64a'] : [CANDY_COLS[e.seed % 5], '#fff'], e.kind === 'gold' ? 16 : 8, 3);
          floatText(e.x, my - 0.6, '+' + e.pts, e.kind === 'gold' ? '#ffe08a' : '#fff', e.kind === 'gold');
          bump = 1;
          break;
        case 'mult': audio().play('star', Math.min(2, e.mult - 2)); floatText(game.px, my - 1.4, t('combo', { n: e.mult }), '#ffe08a', true);
          $('mult').classList.remove('pop'); void $('mult').offsetWidth; $('mult').classList.add('pop'); break;
        case 'hurt':
          audio().play('stoneBreak'); shake = 0.35; burst(e.x, my, ['#8d7a63', '#5b4b3a', '#bbb'], 14, 4);
          if (navigator.vibrate) try { navigator.vibrate(120); } catch (x) {}
          break;
        case 'shieldBreak': audio().play('sugarBreak'); burst(e.x, my, ['#7fd3ff', '#fff'], 14, 4); floatText(game.px, my - 1, t('shieldBreak'), '#7fd3ff', true); break;
        case 'power': audio().play('whistle'); audio().play('anchor'); burst(e.x, my, ['#ffe08a', '#7fd3ff', '#fff'], 18, 4); floatText(game.px, my - 1.2, t('p_' + e.power), '#ffe08a', true); break;
        case 'miss': audio().play('thud', 0.4); burst(e.x, game.H - 0.9, ['#fff'], 4, 1.5); break;
        case 'wave': audio().play('win'); banner(t('wave', { n: e.wave })); break;
        case 'over': audio().play('lose'); audio().stopMusic(); overT = 1.2; break;
      }
    }
  }
  let bump = 0;

  function gameOver() {
    const sc = game.score, rec = sc > save.data.best;
    if (rec) { save.data.best = sc; save.store(); }
    openModal(t('over'),
      '<div class="num">' + fmt(sc) + '</div>' + (rec ? '<div class="rec">🏆 ' + t('record') + '</div>' : '<div>' + t('best') + ': <b>' + fmt(save.data.best) + '</b></div>') +
      '<div class="stats"><span>🍬 ' + t('caught') + ': ' + game.caught + '</span><span>🌊 ' + t('wave', { n: game.wave }) + '</span></div>',
      [[t('menu'), toMenu], [t('retry'), startGame, true]]);
    if (rec) setTimeout(() => audio().play('win'), 300);
  }

  // ------------------------------------------------------------ modale
  function openModal(title, body, btns) {
    $('m-title').textContent = title; $('m-body').innerHTML = body;
    const row = $('m-btns'); row.innerHTML = '';
    for (const [label, fn, main] of btns) { const b = document.createElement('button'); b.textContent = label; if (main) b.className = 'main'; b.onclick = () => { audio().play('click'); fn(); }; row.appendChild(b); }
    $('modal').classList.remove('hidden');
    const last = row.lastChild; if (last) last.focus({ preventScroll: true });
  }
  function closeModal() { $('modal').classList.add('hidden'); }
  function pause() {
    if (mode !== 'play' || paused || !game || game.over) return;
    paused = true; drag = null; audio().stopMusic();
    openModal(t('pause'), '', [[t('menu'), toMenu], [t('restart'), startGame], [t('resume'), resume, true]]);
  }
  function resume() { closeModal(); paused = false; last = performance.now(); audio().startMusic(); }

  // ------------------------------------------------------------ input
  let drag = null;
  const toWorldX = (cx) => (cx - OX) / S;
  cv.addEventListener('pointerdown', (e) => {
    audio().unlock();
    if (mode !== 'play' || paused || !game || game.over || drag) return;
    drag = { id: e.pointerId, off: game.px - toWorldX(e.clientX) };
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    e.preventDefault();
  });
  cv.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id || !game) return;
    game.moveTo(toWorldX(e.clientX) + drag.off);
    if (hintT > 0) { hintT = 0; $('hint').classList.add('hidden'); }
  });
  const endDrag = (e) => { if (drag && e.pointerId === drag.id) drag = null; };
  cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
  const keys = {};
  window.addEventListener('keydown', (e) => {
    audio().unlock();
    keys[e.key] = true;
    if ((e.key === 'Escape' || e.key === 'p') && mode === 'play') { paused ? resume() : pause(); }
  });
  window.addEventListener('keyup', (e) => { keys[e.key] = false; });
  ['pointerup', 'touchend'].forEach((ev) => document.addEventListener(ev, () => audio().unlock(), { passive: true }));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { pause(); audio().suspend(); } else audio().resume();
  });
  const portraitMQ = window.matchMedia('(orientation: landscape) and (pointer: coarse) and (max-height: 600px)');
  (portraitMQ.addEventListener ? portraitMQ.addEventListener.bind(portraitMQ, 'change') : portraitMQ.addListener.bind(portraitMQ))(() => { if (portraitMQ.matches) pause(); });
  window.addEventListener('resize', resize);

  $('b-play').onclick = () => { audio().unlock(); audio().play('click'); startGame(); };
  $('b-pause').onclick = () => { audio().play('click'); pause(); };
  $('b-sound').onclick = () => { save.data.sound = !save.data.sound; save.store(); audio().unlock(); audio().applySettings(); audio().play('click'); applyTexts(); };
  $('b-music').onclick = () => { save.data.music = !save.data.music; save.store(); audio().unlock(); audio().applySettings(); if (mode !== 'play') audio().stopMusic(); applyTexts(); };
  $('b-lang').onclick = () => { lang = lang === 'it' ? 'en' : 'it'; save.data.lang = lang; save.store(); audio().play('click'); applyTexts(); };

  // ------------------------------------------------------------ disegno
  function drawRock(it) {
    ctx.rotate(it.rot);
    const r = it.r; ctx.beginPath();
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, k = 0.82 + ((it.seed * (i + 3)) % 17) / 17 * 0.3; ctx.lineTo(Math.cos(a) * r * k, Math.sin(a) * r * k); }
    ctx.closePath();
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r * 1.1); g.addColorStop(0, '#a99a86'); g.addColorStop(1, '#4e4134');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = r * 0.1; ctx.strokeStyle = '#2b221a'; ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.arc(r * 0.25, r * 0.15, r * 0.18, 0, TAU); ctx.arc(-r * 0.3, r * 0.35, r * 0.1, 0, TAU); ctx.fill();
    // faccina arrabbiata: si capisce subito che è "cattivo"
    ctx.rotate(-it.rot);
    ctx.strokeStyle = '#1a120a'; ctx.lineWidth = r * 0.1; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-r * 0.45, -r * 0.32); ctx.lineTo(-r * 0.12, -r * 0.18); ctx.moveTo(r * 0.45, -r * 0.32); ctx.lineTo(r * 0.12, -r * 0.18); ctx.stroke();
    ctx.fillStyle = '#1a120a'; ctx.beginPath(); ctx.arc(-r * 0.25, -r * 0.05, r * 0.08, 0, TAU); ctx.arc(r * 0.25, -r * 0.05, r * 0.08, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(0, r * 0.38, r * 0.2, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  }
  function drawPower(it) {
    const r = it.r, pulse = 1 + Math.sin(time * 6) * 0.06;
    ctx.scale(pulse, pulse);
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.6, 'rgba(140,215,255,.55)'); g.addColorStop(1, 'rgba(60,150,230,.75)');
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 0.05; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.font = (r * 1.1) + 'px system-ui, "Segoe UI Emoji", "Apple Color Emoji"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(POW_ICO[it.power], 0, r * 0.06);
    A.star4(ctx, r * 0.75, -r * 0.7, 0.12 + 0.08 * Math.sin(time * 8), '#fff');
  }
  function drawCaptain() {
    const g = game, px = g.px, my = g.mouthY(), mh = g.mouthHalf();
    const tilt = Math.max(-0.22, Math.min(0.22, (g.pvx || 0) * 0.018));
    const hurt = g.hurtT > 0, walk = Math.sin(time * 14) * Math.min(1, Math.abs(g.pvx || 0) / 4);
    const bw = mh * 2.1, bh = 0.95, headY = my + bh + 0.42, bodyTop = headY + 0.38, feet = g.H - 0.62;
    ctx.save(); ctx.translate(px, 0);
    // ombra
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, feet + 0.05, 0.6, 0.12, 0, 0, TAU); ctx.fill();
    // gambe
    ctx.strokeStyle = '#2b1a0e'; ctx.lineWidth = 0.16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.18, bodyTop + 0.4); ctx.lineTo(-0.22 + walk * 0.12, feet); ctx.moveTo(0.18, bodyTop + 0.4); ctx.lineTo(0.22 - walk * 0.12, feet); ctx.stroke();
    ctx.fillStyle = '#1a1208'; ctx.beginPath(); ctx.ellipse(-0.26 + walk * 0.12, feet, 0.16, 0.08, 0, 0, TAU); ctx.ellipse(0.26 - walk * 0.12, feet, 0.16, 0.08, 0, 0, TAU); ctx.fill();
    // giacca rossa
    ctx.fillStyle = hurt && Math.sin(time * 40) > 0 ? '#fff' : '#c8102e';
    ctx.beginPath(); ctx.moveTo(-0.42, bodyTop); ctx.lineTo(0.42, bodyTop); ctx.lineTo(0.36, bodyTop + 0.55); ctx.lineTo(-0.36, bodyTop + 0.55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8b64a'; ctx.fillRect(-0.05, bodyTop, 0.1, 0.55); ctx.fillRect(-0.38, bodyTop + 0.36, 0.76, 0.07);
    // braccia alzate che reggono il barile
    ctx.save(); ctx.translate(0, my + bh * 0.5); ctx.rotate(tilt); const ax = bw * 0.47; ctx.restore();
    ctx.strokeStyle = '#c8102e'; ctx.lineWidth = 0.17;
    ctx.beginPath(); ctx.moveTo(-0.38, bodyTop + 0.08); ctx.quadraticCurveTo(-ax - 0.2, bodyTop - 0.2, -ax * Math.cos(tilt), my + bh * 0.62 - ax * Math.sin(tilt));
    ctx.moveTo(0.38, bodyTop + 0.08); ctx.quadraticCurveTo(ax + 0.2, bodyTop - 0.2, ax * Math.cos(tilt), my + bh * 0.62 + ax * Math.sin(tilt)); ctx.stroke();
    // testa (dal gioco del cannone)
    ctx.save(); ctx.translate(0, headY); ctx.rotate(tilt * 0.5);
    A.drawCaptain(ctx, 'candy', 0.48, { t: time });
    if (hurt) for (let i = 0; i < 3; i++) { const a = time * 6 + i * TAU / 3; A.star4(ctx, Math.cos(a) * 0.55, -0.75 + Math.sin(a) * 0.15, 0.13, '#ffe08a'); }
    ctx.restore();
    // barile aperto
    ctx.translate(0, my + bh / 2); ctx.rotate(tilt);
    const s = 1 + bump * 0.08; ctx.scale(s, 2 - s);
    drawOpenBarrel(bw, bh);
    if (g.shield > 0) { ctx.strokeStyle = 'rgba(127,211,255,' + (0.5 + 0.3 * Math.sin(time * 5)) + ')'; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.ellipse(0, -0.1, bw * 0.62, bh * 0.95, 0, Math.PI, TAU); ctx.stroke(); }
    if (g.fx.magnet > 0) { ctx.strokeStyle = 'rgba(255,90,90,' + (0.35 + 0.25 * Math.sin(time * 9)) + ')'; ctx.lineWidth = 0.05; for (let k = 1; k <= 3; k++) { const rr = ((time * 1.5 + k / 3) % 1) * 2.5; ctx.beginPath(); ctx.arc(0, -bh / 2, rr, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); } }
    ctx.restore();
  }
  function drawOpenBarrel(w, h) {
    const hw = w / 2, hh = h / 2;
    const g = ctx.createLinearGradient(-hw, 0, hw, 0); g.addColorStop(0, '#6b3a16'); g.addColorStop(0.45, '#b8732f'); g.addColorStop(1, '#6b3a16');
    ctx.beginPath(); ctx.moveTo(-hw * 0.95, -hh); ctx.quadraticCurveTo(-hw * 1.1, 0, -hw * 0.82, hh); ctx.lineTo(hw * 0.82, hh); ctx.quadraticCurveTo(hw * 1.1, 0, hw * 0.95, -hh); ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 0.05; ctx.strokeStyle = '#2c1606'; ctx.stroke();
    ctx.strokeStyle = 'rgba(40,20,5,.45)'; ctx.lineWidth = 0.025;
    for (const k of [-0.3, -0.1, 0.1, 0.3]) { ctx.beginPath(); ctx.moveTo(k * w, -hh); ctx.quadraticCurveTo(k * w * 1.2, 0, k * w * 0.9, hh); ctx.stroke(); }
    ctx.fillStyle = '#3d3d3d'; ctx.fillRect(-hw * 1.0, hh * 0.45, w, 0.09); ctx.fillRect(-hw * 1.02, -hh * 0.45, w * 1.02, 0.09);
    // bocca: interno scuro + mucchio di caramelle che cresce
    ctx.beginPath(); ctx.ellipse(0, -hh, hw * 0.95, 0.16, 0, 0, TAU); ctx.fillStyle = '#2c1606'; ctx.fill();
    const fill = Math.min(1, (game.caught % 40) / 40 + 0.15);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, -hh, hw * 0.88, 0.12, 0, 0, TAU); ctx.clip();
    for (let i = 0; i < 9; i++) { const x = -hw * 0.75 + i * hw * 0.19; ctx.fillStyle = CANDY_COLS[i % 5]; ctx.beginPath(); ctx.arc(x, -hh + 0.12 - fill * 0.1 - (i % 2) * 0.03, 0.09, 0, TAU); ctx.fill(); }
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, -hh, hw * 0.95, 0.16, 0, 0, TAU); ctx.lineWidth = 0.07; ctx.strokeStyle = '#4a2a0e'; ctx.stroke();
    // logo C
    ctx.beginPath(); ctx.arc(0, 0.04, 0.2, 0, TAU); ctx.fillStyle = '#f4e3c1'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#2c1606'; ctx.stroke();
    ctx.fillStyle = '#c8102e'; ctx.font = 'bold 0.26px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('C', 0, 0.06);
  }

  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (bg) ctx.drawImage(bg, 0, 0); else { ctx.fillStyle = '#2a6fb0'; ctx.fillRect(0, 0, cv.width, cv.height); }
    let sx = 0, sy = 0;
    if (shake > 0) { sx = (Math.random() - 0.5) * shake * 0.6; sy = (Math.random() - 0.5) * shake * 0.6; }
    ctx.setTransform(S * dpr, 0, 0, S * dpr, (OX + sx * S) * dpr, sy * S * dpr);
    // nuvole
    for (const c of clouds) {
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath();
      ctx.arc(c.x, c.y, 0.5 * c.s, 0, TAU); ctx.arc(c.x + 0.5 * c.s, c.y - 0.2 * c.s, 0.6 * c.s, 0, TAU); ctx.arc(c.x + 1.1 * c.s, c.y, 0.45 * c.s, 0, TAU); ctx.fill();
    }
    if (!game) return;
    if (game.fx.slow > 0) { ctx.fillStyle = 'rgba(120,170,255,.12)'; ctx.fillRect(-OX / S, 0, cssW / S, game.H); }
    // oggetti che cadono
    for (const it of game.items) {
      if (it.dead) continue;
      ctx.save(); ctx.translate(it.x, it.y);
      if (it.kind === 'rock') drawRock(it);
      else if (it.kind === 'power') drawPower(it);
      else {
        if (it.kind === 'gold') { const gl = ctx.createRadialGradient(0, 0, 0, 0, 0, it.r * 2.2); gl.addColorStop(0, 'rgba(255,224,138,.8)'); gl.addColorStop(1, 'rgba(255,224,138,0)'); ctx.fillStyle = gl; ctx.fillRect(-it.r * 2.2, -it.r * 2.2, it.r * 4.4, it.r * 4.4); }
        ctx.rotate(it.rot);
        if (it.kind === 'gold') { ctx.scale(1.15, 1.15); A.drawCandy(ctx, it.r, 1, time * 3); }
        else A.drawCandy(ctx, it.r, it.seed, time);
      }
      ctx.restore();
    }
    drawCaptain();
    // particelle
    for (const p of parts) { ctx.globalAlpha = Math.max(0, 1 - p.t / p.life); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const x of texts) {
      const a = Math.max(0, 1 - x.t / 1.0), sc = x.big ? 0.6 : 0.42;
      ctx.globalAlpha = a; ctx.font = '900 ' + sc + 'px "Trebuchet MS", system-ui'; ctx.lineWidth = 0.08; ctx.strokeStyle = '#2b1a0e';
      ctx.strokeText(x.txt, x.x, x.y - x.t * 1.2); ctx.fillStyle = x.col; ctx.fillText(x.txt, x.x, x.y - x.t * 1.2);
    }
    ctx.globalAlpha = 1;
  }

  // ------------------------------------------------------------ ciclo
  let last = performance.now(), acc = 0;
  const DT = 1 / 60;
  function update(dt) {
    time += dt;
    for (const c of clouds) { c.x += c.v * dt; if (c.x > 10.5) { c.x = -2.5; c.y = 1 + Math.random() * 5; } }
    if (!game || mode !== 'play' || paused) return;
    if (hintT > 0) { hintT -= dt; if (hintT <= 0) $('hint').classList.add('hidden'); }
    if (game.over) {
      overT -= dt;
      if (overT <= 0 && mode === 'play') { mode = 'over'; gameOver(); }
    } else {
      const kd = (keys.ArrowLeft || keys.a ? -1 : 0) + (keys.ArrowRight || keys.d ? 1 : 0);
      if (kd) game.moveTo(game.tx + kd * 9 * dt);
      game.step(dt);
    }
    handleEvents();
    bump = Math.max(0, bump - dt * 6); shake = Math.max(0, shake - dt);
    for (const p of parts) { p.t += dt; p.vy += 9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    for (const x of texts) x.t += dt;
    if (parts.length) parts = parts.filter((p) => p.t < p.life);
    if (texts.length) texts = texts.filter((x) => x.t < 1);
    updateHud();
  }
  function frame(now) {
    let el = Math.min(0.1, (now - last) / 1000); last = now;
    if (!paused) { acc += el; let n = 0; while (acc >= DT && n < 4) { update(DT); acc -= DT; n++; } if (n === 4) acc = 0; }
    if (mode === 'title') { const p = $('portrait'); A.portrait(p, 'candy', time); }
    render();
    requestAnimationFrame(frame);
  }

  resize(); applyTexts();
  requestAnimationFrame(frame);
  // per i test
  CC.catchUI = { get game() { return game; }, startGame, toMenu, pause, resume, update, get mode() { return mode; }, get paused() { return paused; } };
})();
