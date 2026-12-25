/* Pioggia di Caramelle – logica di gioco pura (nessun DOM): testabile in Node.
   Unità: il campo è largo W=9, y verso il BASSO, il bordo del barile è a y = mouthY(). */
(function (root) {
  const CC = (root.CC = root.CC || {});

  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  const W = 9;
  const CFG = {
    lives: 3, maxLives: 5,
    mouth: 0.75,          // metà larghezza bocca del barile
    wideMul: 1.7,
    follow: 28,           // reattività del capitano verso il dito
    powerEvery: [11, 16], // secondi tra un potenziamento e l'altro
    durations: { magnet: 7, wide: 8, slow: 5 },
    pts: { candy: 10, gold: 50 },
    comboStep: 8, maxMult: 5,
  };
  const POWERS = ['magnet', 'wide', 'slow', 'shield', 'heart'];

  function create(o) {
    o = o || {};
    const R = rng(o.seed == null ? (Math.random() * 2 ** 32) : o.seed);
    const g = {
      W, H: o.H || 16, t: 0, score: 0, caught: 0, missed: 0, rocksHit: 0, combo: 0, mult: 1,
      lives: CFG.lives, over: false, items: [], events: [], nextId: 1,
      px: W / 2, tx: W / 2, hurtT: 0, shield: 0,
      fx: { magnet: 0, wide: 0, slow: 0 },
      spawnT: 0.8, powerT: 8, wave: 1, lastSpawn: null,
    };
    g.groundY = () => g.H - 0.6;
    g.mouthY = () => g.H - 3.1;
    g.mouthHalf = () => CFG.mouth * (g.fx.wide > 0 ? CFG.wideMul : 1);
    g.setH = (h) => { g.H = Math.max(10, h); };
    g.moveTo = (x) => { const m = g.mouthHalf() * 0.9; g.tx = Math.min(W - m, Math.max(m, x)); };

    function emit(type, data) { g.events.push(Object.assign({ type }, data)); }

    // ---- difficoltà in funzione del tempo ----
    g.difficulty = () => {
      const t = g.t;
      return {
        interval: Math.max(0.34, 1.05 - t * 0.0085),
        speed: Math.min(9.5, 3.4 + t * 0.05),
        rock: Math.min(0.38, 0.1 + t * 0.0035),
        gold: 0.06,
        zigzag: t > 40 ? Math.min(0.35, (t - 40) * 0.006) : 0,
        bigRock: t > 60 ? Math.min(0.4, (t - 60) * 0.006) : 0,
      };
    };

    function spawn(kind, extra) {
      const d = g.difficulty();
      const r = kind === 'rock' ? (R() < d.bigRock ? 0.55 : 0.38) : kind === 'power' ? 0.42 : 0.32;
      let x = r + 0.2 + R() * (W - 2 * r - 0.4);
      // equità: un sasso non nasce sopra la caramella appena uscita
      const L = g.lastSpawn;
      if (kind === 'rock' && L && L.kind !== 'rock' && Math.abs(x - L.x) < 1.6 && g.t - L.t < 0.6) {
        x = L.x < W / 2 ? Math.min(W - r - 0.2, L.x + 1.6 + R() * 2) : Math.max(r + 0.2, L.x - 1.6 - R() * 2);
      }
      const it = Object.assign({
        id: g.nextId++, kind, x, y: -r - 0.2, r, vy: d.speed * (0.85 + R() * 0.3), vx: 0,
        rot: R() * 6.28, spin: (R() - 0.5) * 4, seed: (R() * 1000) | 0,
        zig: kind !== 'power' && R() < d.zigzag ? 1.2 + R() * 1.2 : 0, phase: R() * 6.28, x0: x,
      }, extra || {});
      if (kind === 'rock') it.vy *= 1.08;
      if (kind === 'power') it.vy = Math.min(it.vy, 4.2);
      g.items.push(it);
      g.lastSpawn = { kind, x, t: g.t };
      return it;
    }
    g.spawn = spawn;

    function pickKind() {
      const d = g.difficulty(), u = R();
      if (u < d.rock) return 'rock';
      if (u < d.rock + d.gold) return 'gold';
      return 'candy';
    }

    function catchItem(it) {
      it.dead = true;
      if (it.kind === 'rock') {
        if (g.shield > 0) { g.shield--; emit('shieldBreak', { x: it.x }); return; }
        g.lives--; g.rocksHit++; g.combo = 0; g.mult = 1; g.hurtT = 0.6;
        emit('hurt', { x: it.x, lives: g.lives });
        if (g.lives <= 0) { g.over = true; emit('over', { score: g.score }); }
        return;
      }
      if (it.kind === 'power') {
        const p = it.power;
        if (p === 'shield') g.shield = Math.min(2, g.shield + 1);
        else if (p === 'heart') g.lives = Math.min(CFG.maxLives, g.lives + 1);
        else g.fx[p] = CFG.durations[p];
        emit('power', { x: it.x, power: p });
        return;
      }
      g.caught++; g.combo++;
      const newMult = Math.min(CFG.maxMult, 1 + Math.floor(g.combo / CFG.comboStep));
      if (newMult > g.mult) emit('mult', { mult: newMult });
      g.mult = newMult;
      const pts = CFG.pts[it.kind] * g.mult;
      g.score += pts;
      emit('catch', { x: it.x, kind: it.kind, pts, seed: it.seed });
    }

    g.step = function (dt) {
      if (g.over) return;
      g.t += dt;
      for (const k in g.fx) g.fx[k] = Math.max(0, g.fx[k] - dt);
      g.hurtT = Math.max(0, g.hurtT - dt);
      const w = Math.floor(g.t / 30) + 1;
      if (w > g.wave) { g.wave = w; emit('wave', { wave: w }); }

      // capitano
      const prevX = g.px;
      g.px += (g.tx - g.px) * Math.min(1, CFG.follow * dt);
      g.pvx = (g.px - prevX) / dt;

      // spawn
      g.spawnT -= dt;
      if (g.spawnT <= 0) { spawn(pickKind()); g.spawnT += g.difficulty().interval * (0.75 + R() * 0.5); }
      g.powerT -= dt;
      if (g.powerT <= 0) {
        let pool = POWERS.filter((p) => !(p === 'heart' && g.lives >= CFG.maxLives) && !(p === 'shield' && g.shield >= 2));
        if (g.lives === 1 && R() < 0.5) pool = ['heart'];
        spawn('power', { power: pool[(R() * pool.length) | 0] });
        g.powerT = CFG.powerEvery[0] + R() * (CFG.powerEvery[1] - CFG.powerEvery[0]);
      }

      // oggetti
      const slow = g.fx.slow > 0 ? 0.5 : 1, my = g.mouthY(), mh = g.mouthHalf();
      for (const it of g.items) {
        if (it.dead) continue;
        const py = it.y;
        it.y += it.vy * slow * dt;
        it.rot += it.spin * slow * dt;
        if (it.zig) { it.phase += 2.2 * slow * dt; it.x = Math.min(W - it.r, Math.max(it.r, it.x0 + Math.sin(it.phase) * it.zig)); }
        if (g.fx.magnet > 0 && it.kind !== 'rock' && it.y < my && it.y > my - 9) {
          const dx = g.px - it.x, pull = Math.sign(dx) * Math.min(Math.abs(dx), 7 * dt);
          it.x += pull; it.x0 += pull;
        }
        // attraversa la bocca del barile?
        if (py <= my && it.y >= my) {
          const tol = it.kind === 'rock' ? -it.r * 0.35 : it.r * 0.4; // i sassi devono entrare "davvero"
          if (Math.abs(it.x - g.px) <= mh + tol) { catchItem(it); continue; }
        }
        if (it.y - it.r > g.H) {
          it.dead = true;
          if (it.kind === 'candy' || it.kind === 'gold') { g.missed++; if (g.combo > 0) emit('comboLost', {}); g.combo = 0; g.mult = 1; emit('miss', { x: it.x }); }
        }
      }
      if (g.items.length > 40 || g.items.some((i) => i.dead)) g.items = g.items.filter((i) => !i.dead);
    };

    g.drain = () => { const e = g.events; g.events = []; return e; };
    return g;
  }

  CC.Catch = { create, W, CFG, POWERS };
})(typeof window !== 'undefined' ? window : globalThis);
