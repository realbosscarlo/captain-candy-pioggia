/* Audio sintetizzato con WebAudio: nessun file da scaricare, funziona offline e in app. */
(function () {
  const CC = (window.CC = window.CC || {});
  let ctx = null, master, sfx, mus, noiseBuf, musicTimer = null, nextNote = 0, step = 0;
  const last = {};

  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    sfx = ctx.createGain(); sfx.gain.value = CC.save.data.sound ? 0.8 : 0; sfx.connect(master);
    mus = ctx.createGain(); mus.gain.value = CC.save.data.music ? 0.22 : 0; mus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function unlock() {
    init();
    // iOS usa anche lo stato "interrupted" (chiamate, Siri): si riprova a ogni tocco finché non suona
    if (ctx && ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
  }
  const now = () => ctx.currentTime;

  function env(g, t, a, peak, dec) {
    peak = Math.max(0.0002, peak || 0); // le rampe esponenziali non accettano 0
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
  }
  function tone(type, f0, f1, t, dur, vol, out) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, 0.005, vol, dur); o.connect(g); g.connect(out || sfx); o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  function noise(t, dur, vol, ftype, f0, f1, q) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = ftype || 'lowpass'; f.frequency.setValueAtTime(f0 || 1000, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = q || 1;
    const g = ctx.createGain(); env(g, t, 0.004, vol, dur);
    s.connect(f); f.connect(g); g.connect(sfx); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);

  const SFX = {
    cannon() { const t = now(); noise(t, 0.6, 0.9, 'lowpass', 1800, 80); tone('sine', 120, 35, t, 0.5, 0.9); tone('triangle', 900, 300, t + 0.02, 0.25, 0.08); },
    wood(v) { const t = now(); noise(t, 0.09, 0.35 * v, 'bandpass', 500 + Math.random() * 300, 0, 2.5); tone('triangle', 190 + Math.random() * 60, 120, t, 0.08, 0.25 * v); },
    woodBreak() { const t = now(); for (let i = 0; i < 3; i++) noise(t + i * 0.03, 0.1, 0.45, 'bandpass', 700 - i * 150, 0, 3); tone('square', 140, 70, t, 0.12, 0.12); },
    sugar(v) { const t = now(); for (let i = 0; i < 4; i++) tone('sine', 1800 + Math.random() * 2200, 0, t + i * 0.025, 0.18, 0.12 * v); },
    sugarBreak() { const t = now(); for (let i = 0; i < 9; i++) tone('sine', 1500 + Math.random() * 3000, 0, t + i * 0.02, 0.3, 0.13); noise(t, 0.15, 0.2, 'highpass', 4000); },
    stone(v) { const t = now(); noise(t, 0.16, 0.45 * v, 'lowpass', 400, 120); tone('sine', 95, 60, t, 0.15, 0.35 * v); },
    stoneBreak() { const t = now(); noise(t, 0.35, 0.7, 'lowpass', 900, 100); tone('sine', 80, 40, t, 0.3, 0.5); },
    pop() { const t = now(); tone('sine', 380, 1400, t, 0.09, 0.5); for (let i = 0; i < 4; i++) tone('triangle', midi(84 + [0, 4, 7, 12][i]), 0, t + 0.05 + i * 0.05, 0.15, 0.12); },
    boom() { const t = now(); noise(t, 1.1, 1, 'lowpass', 2500, 60); tone('sine', 90, 28, t, 0.8, 1); noise(t + 0.05, 0.5, 0.4, 'bandpass', 600, 200, 1); },
    dash() { const t = now(); noise(t, 0.35, 0.6, 'bandpass', 600, 4000, 1.5); tone('sawtooth', 300, 900, t, 0.2, 0.08); },
    split() { const t = now(); [0, 0.06, 0.12].forEach((d, i) => { const o = tone('sine', 300 + i * 120, 700 + i * 150, t + d, 0.22, 0.3); }); },
    fuse() { const t = now(); noise(t, 0.4, 0.3, 'highpass', 3000, 6000); },
    anchor() { const t = now(); [220, 331, 587, 829].forEach((f, i) => tone(i % 2 ? 'square' : 'sine', f, f * 0.97, t, 0.7, i % 2 ? 0.05 : 0.22)); noise(t, 0.4, 0.4, 'bandpass', 2500, 800, 4); },
    thud() { const t = now(); tone('sine', 140, 60, t, 0.12, 0.4); noise(t, 0.06, 0.2, 'lowpass', 600); },
    star(i) { const t = now(); const n = [84, 88, 91][i] || 91; tone('triangle', midi(n), 0, t, 0.5, 0.35); tone('sine', midi(n + 12), 0, t, 0.6, 0.15); },
    click() { const t = now(); tone('square', 900, 600, t, 0.04, 0.08); tone('sine', 300, 0, t, 0.05, 0.15); },
    whistle() { const t = now(); tone('sine', 1200, 2400, t, 0.25, 0.08); },
    win() { const t = now(); const mel = [[74, 0], [78, 0.15], [81, 0.3], [86, 0.45], [81, 0.65], [86, 0.8]];
      mel.forEach(([n, d]) => { tone('square', midi(n), 0, t + d, 0.22, 0.09); tone('triangle', midi(n - 12), 0, t + d, 0.25, 0.2); }); noise(t + 0.8, 0.4, 0.2, 'highpass', 6000); },
    lose() { const t = now(); [[62, 0], [61, 0.35], [60, 0.7], [59, 1.05]].forEach(([n, d], i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 900;
      o.frequency.setValueAtTime(midi(n), t + d); if (i === 3) o.frequency.linearRampToValueAtTime(midi(n) * 0.9, t + d + 0.8);
      env(g, t + d, 0.03, 0.18, i === 3 ? 0.9 : 0.3); o.connect(f); f.connect(g); g.connect(sfx); o.start(t + d); o.stop(t + d + 1.2); }); },
  };

  // ---- musica: shanty originale in Re minore, 6/8 ----
  const MEL = [[74, 2], [69, 1], [74, 2], [77, 1], [76, 2], [72, 1], [69, 3], [74, 2], [77, 1], [81, 2], [79, 1], [77, 1], [76, 1], [74, 1], [76, 3],
    [77, 2], [74, 1], [70, 2], [74, 1], [76, 2], [72, 1], [67, 2], [72, 1], [74, 1], [76, 1], [77, 1], [81, 1], [79, 1], [76, 1], [74, 3], [69, 3]];
  const BASS = [50, 48, 50, 45, 46, 48, 50, 45];
  const seq = []; { let pos = 0; for (const [n, d] of MEL) { seq.push({ pos, n, d }); pos += d; } }
  const LOOP = 48, EIGHTH = 60 / 150 / 2 * 1.5; // ~150 bpm in semiminime puntate

  function accordion(f, t, dur, vol) {
    const g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.setValueAtTime(vol, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    for (const det of [-6, 6]) { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = f; o.detune.value = det; o.connect(lp); o.start(t); o.stop(t + dur + 0.02); }
    lp.connect(g); g.connect(mus);
  }
  function schedule() {
    if (ctx.state !== 'running') return;
    // dopo un blocco del telefono non si recuperano le note perse (eviterebbe una raffica)
    if (nextNote < ctx.currentTime) nextNote = ctx.currentTime + 0.05;
    while (nextNote < ctx.currentTime + 0.15) {
      const s = step % LOOP, bar = Math.floor(s / 6);
      for (const m of seq) if (m.pos === s) accordion(midi(m.n), nextNote, m.d * EIGHTH * 0.95, 0.12);
      if (s % 3 === 0) {
        const root = BASS[bar], f = midi(s % 6 === 0 ? root : root + 7);
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f;
        env(g, nextNote, 0.01, 0.5, EIGHTH * 2.5); o.connect(g); g.connect(mus); o.start(nextNote); o.stop(nextNote + EIGHTH * 3);
        // tamburello
        const ns = ctx.createBufferSource(); ns.buffer = noiseBuf; const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 6000;
        const ng = ctx.createGain(); env(ng, nextNote, 0.002, s % 6 === 0 ? 0.25 : 0.15, 0.08); ns.connect(hp); hp.connect(ng); ng.connect(mus); ns.start(nextNote); ns.stop(nextNote + 0.15);
      }
      if (s % 6 === 0) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(110, nextNote); o.frequency.exponentialRampToValueAtTime(45, nextNote + 0.15); env(g, nextNote, 0.003, 0.6, 0.18); o.connect(g); g.connect(mus); o.start(nextNote); o.stop(nextNote + 0.25); }
      nextNote += EIGHTH; step++;
    }
  }

  CC.audio = {
    unlock,
    play(name, arg) {
      if (!ctx || !CC.save.data.sound) return;
      const t = performance.now();
      if (last[name] && t - last[name] < 45) return; // evita raffiche
      last[name] = t;
      try { SFX[name] && SFX[name](arg == null ? 1 : arg); } catch (e) {}
    },
    startMusic() {
      if (!ctx || musicTimer || !CC.save.data.music) return;
      nextNote = ctx.currentTime + 0.1; step = 0;
      musicTimer = setInterval(schedule, 40);
    },
    stopMusic() { clearInterval(musicTimer); musicTimer = null; },
    applySettings() {
      if (!ctx) return;
      sfx.gain.value = CC.save.data.sound ? 0.8 : 0;
      mus.gain.setTargetAtTime(CC.save.data.music ? 0.22 : 0, ctx.currentTime, 0.05);
      if (CC.save.data.music) this.startMusic(); else this.stopMusic(); // spenta = niente lavoro in background
    },
    suspend() { if (ctx) ctx.suspend(); },
    resume() { if (ctx) ctx.resume(); },
  };
})();
