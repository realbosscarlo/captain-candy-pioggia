/* Grafica disegnata in codice: capitani, barili, caramelle, materiali, cannone, sfondi.
   Le funzioni "draw*" lavorano in metri con y verso il BASSO, centrate sull'oggetto. */
(function () {
  const CC = (window.CC = window.CC || {});
  const TAU = Math.PI * 2;
  const A = {};

  function circle(ctx, x, y, r, fill, stroke, lw) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function ell(ctx, x, y, rx, ry, rot, fill) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU); ctx.fillStyle = fill; ctx.fill();
  }
  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function eye(ctx, x, y, r, look, blink) {
    if (blink) { ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y + r * 0.6, x + r, y); ctx.lineWidth = r * 0.35; ctx.strokeStyle = '#1a1208'; ctx.stroke(); return; }
    circle(ctx, x, y, r, '#fff', '#1a1208', r * 0.18);
    circle(ctx, x + r * 0.3 * (look || 1), y + r * 0.05, r * 0.5, '#1a1208');
    circle(ctx, x + r * 0.45 * (look || 1), y - r * 0.18, r * 0.16, '#fff');
  }
  function skull(ctx, x, y, s, col) {
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = col; ctx.lineWidth = s * 0.22; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-s, s * 0.9); ctx.lineTo(s, -s * 0.1); ctx.moveTo(s, s * 0.9); ctx.lineTo(-s, -s * 0.1); ctx.stroke();
    circle(ctx, 0, -s * 0.15, s * 0.62, col);
    ctx.fillStyle = col; ctx.fillRect(-s * 0.32, s * 0.25, s * 0.64, s * 0.32);
    circle(ctx, -s * 0.22, -s * 0.18, s * 0.15, '#111'); circle(ctx, s * 0.22, -s * 0.18, s * 0.15, '#111');
    ctx.restore();
  }

  // ------------------------- CAPITANI -------------------------
  A.drawCaptain = function (ctx, id, r, o) {
    o = o || {};
    const t = o.t || 0, blink = (t % 3.2) > 3.05;
    ctx.save();
    ctx.scale(r, r); // da qui unità = raggio
    ({ candy: capCandy, gommo: capGommo, liqui: capLiqui, barba: capBarba })[id](ctx, t, blink, o);
    ctx.restore();
  };

  function shade(ctx, c1, c2) {
    const g = ctx.createRadialGradient(-0.35, -0.4, 0.1, 0, 0, 1.05);
    g.addColorStop(0, c1); g.addColorStop(1, c2); return g;
  }

  function capCandy(ctx, t, blink) {
    // collo della giacca rossa
    ctx.beginPath(); ctx.arc(0, 0, 1, 0.15 * Math.PI, 0.85 * Math.PI); ctx.closePath();
    circle(ctx, 0, 0, 1, shade(ctx, '#ffd9b5', '#e0a377'), '#3b210f', 0.07);
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 0.97, 0, TAU); ctx.clip();
    ctx.fillStyle = '#c8102e'; ctx.fillRect(-1, 0.72, 2, 0.4);
    ctx.fillStyle = '#e8b64a'; ctx.fillRect(-0.12, 0.72, 0.24, 0.4);
    // barba nera riccia
    ctx.fillStyle = '#2a1a10';
    ctx.beginPath(); ctx.moveTo(-0.92, 0.05);
    ctx.quadraticCurveTo(-0.95, 0.75, -0.4, 0.9); ctx.quadraticCurveTo(0, 1.15, 0.4, 0.9);
    ctx.quadraticCurveTo(0.95, 0.75, 0.92, 0.05); ctx.quadraticCurveTo(0.55, 0.45, 0, 0.42);
    ctx.quadraticCurveTo(-0.55, 0.45, -0.92, 0.05); ctx.fill();
    for (let i = -3; i <= 3; i++) circle(ctx, i * 0.22, 0.82 + Math.abs(i) * -0.06, 0.14, '#2a1a10');
    ctx.restore();
    // bocca
    ctx.beginPath(); ctx.arc(0, 0.5, 0.2, 0.1 * Math.PI, 0.9 * Math.PI); ctx.fillStyle = '#7a1f1f'; ctx.fill();
    // baffi
    ctx.fillStyle = '#2a1a10';
    ctx.beginPath(); ctx.moveTo(0, 0.32); ctx.bezierCurveTo(-0.3, 0.12, -0.55, 0.42, -0.62, 0.2); ctx.bezierCurveTo(-0.5, 0.5, -0.15, 0.45, 0, 0.38);
    ctx.bezierCurveTo(0.15, 0.45, 0.5, 0.5, 0.62, 0.2); ctx.bezierCurveTo(0.55, 0.42, 0.3, 0.12, 0, 0.32); ctx.fill();
    // naso
    circle(ctx, 0, 0.18, 0.17, '#f0a77c', '#3b210f', 0.04);
    // occhio e benda
    eye(ctx, -0.36, -0.12, 0.2, 1, blink);
    ctx.strokeStyle = '#111'; ctx.lineWidth = 0.07;
    ctx.beginPath(); ctx.moveTo(-0.95, -0.5); ctx.lineTo(0.95, 0.05); ctx.stroke();
    ell(ctx, 0.38, -0.12, 0.25, 0.21, 0.2, '#111');
    // sopracciglia
    ctx.lineWidth = 0.09; ctx.lineCap = 'round'; ctx.strokeStyle = '#2a1a10';
    ctx.beginPath(); ctx.moveTo(-0.58, -0.4); ctx.lineTo(-0.18, -0.32); ctx.stroke();
    // tricorno nero
    ctx.fillStyle = '#141414';
    ctx.beginPath(); ctx.moveTo(-1.3, -0.45); ctx.quadraticCurveTo(-0.9, -0.62, -0.75, -1.25);
    ctx.quadraticCurveTo(0, -1.05, 0.75, -1.25); ctx.quadraticCurveTo(0.9, -0.62, 1.3, -0.45);
    ctx.quadraticCurveTo(0, -0.62, -1.3, -0.45); ctx.fill();
    ctx.strokeStyle = '#e8b64a'; ctx.lineWidth = 0.08;
    ctx.beginPath(); ctx.moveTo(-1.24, -0.49); ctx.quadraticCurveTo(0, -0.66, 1.24, -0.49); ctx.stroke();
    skull(ctx, 0, -0.9, 0.2, '#f4efe2');
  }

  function capGommo(ctx, t, blink) {
    const wob = Math.sin(t * 6) * 0.03;
    ctx.save(); ctx.scale(1 + wob, 1 - wob);
    circle(ctx, -0.62, -0.72, 0.32, '#38c45a', '#145c26', 0.07);
    circle(ctx, 0.62, -0.72, 0.32, '#38c45a', '#145c26', 0.07);
    circle(ctx, 0, 0, 1, shade(ctx, '#9cf0a8', '#1f9a3c'), '#145c26', 0.08);
    ell(ctx, -0.35, -0.5, 0.22, 0.12, -0.6, 'rgba(255,255,255,0.55)');
    // bandana a righe
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 0.96, 0, TAU); ctx.clip();
    ctx.fillStyle = '#d7263d'; ctx.fillRect(-1, -0.62, 2, 0.32);
    ctx.fillStyle = '#fff'; for (let i = -5; i < 5; i++) ctx.fillRect(i * 0.24, -0.62, 0.1, 0.32);
    ctx.restore();
    ctx.fillStyle = '#d7263d';
    ctx.beginPath(); ctx.moveTo(0.85, -0.5); ctx.lineTo(1.35, -0.75); ctx.lineTo(1.25, -0.35); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0.85, -0.45); ctx.lineTo(1.3, -0.2); ctx.lineTo(1.05, -0.1); ctx.closePath(); ctx.fill();
    eye(ctx, -0.32, -0.05, 0.25, 1, blink); eye(ctx, 0.32, -0.05, 0.25, 1, blink);
    ctx.beginPath(); ctx.arc(0, 0.28, 0.32, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = 0.09; ctx.strokeStyle = '#0d3d18'; ctx.lineCap = 'round'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(-0.08, 0.52, 0.14, 0.1);
    ctx.restore();
  }

  function capLiqui(ctx, t, blink, o) {
    // miccia sul cappello
    const spark = 0.5 + 0.5 * Math.sin(t * 30);
    ctx.strokeStyle = '#8b6b3a'; ctx.lineWidth = 0.1; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0.1, -0.95); ctx.quadraticCurveTo(0.45, -1.35, 0.25, -1.55); ctx.stroke();
    circle(ctx, 0.25, -1.58, 0.12 + spark * 0.1, '#ffcf3f'); circle(ctx, 0.25, -1.58, 0.07, '#fff6c9');
    circle(ctx, 0, 0, 1, shade(ctx, '#5b4a72', '#17101f'), '#07040a', 0.08);
    // spirale di liquirizia
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 0.95, 0, TAU); ctx.clip();
    ctx.strokeStyle = 'rgba(255,92,170,0.35)'; ctx.lineWidth = 0.12; ctx.beginPath();
    for (let a = 0; a < 14; a += 0.15) { const rr = 0.07 * a; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr + 0.1); }
    ctx.stroke(); ctx.restore();
    // bandana viola
    ctx.fillStyle = '#8a2be2';
    ctx.beginPath(); ctx.moveTo(-0.98, -0.25); ctx.quadraticCurveTo(0, -1.45, 0.98, -0.25); ctx.quadraticCurveTo(0, -0.55, -0.98, -0.25); ctx.fill();
    ctx.fillStyle = '#ffd23f'; for (let i = -2; i <= 2; i++) circle(ctx, i * 0.3, -0.62 - (2 - Math.abs(i)) * 0.1, 0.06, '#ffd23f');
    // ciglia e occhi
    eye(ctx, -0.33, -0.02, 0.22, 1, blink); eye(ctx, 0.33, -0.02, 0.22, 1, blink);
    ctx.strokeStyle = '#000'; ctx.lineWidth = 0.06;
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) {
      ctx.beginPath(); ctx.moveTo(sx * (0.2 + k * 0.12), -0.2); ctx.lineTo(sx * (0.15 + k * 0.17), -0.36); ctx.stroke();
    }
    // labbra rosse
    ctx.fillStyle = '#ff2e63';
    ctx.beginPath(); ctx.moveTo(-0.25, 0.42); ctx.quadraticCurveTo(0, 0.3, 0.25, 0.42); ctx.quadraticCurveTo(0, 0.62, -0.25, 0.42); ctx.fill();
    // orecchino
    ctx.strokeStyle = '#ffcf3f'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(-0.95, 0.3, 0.14, 0, TAU); ctx.stroke();
  }

  function capBarba(ctx, t, blink) {
    circle(ctx, 0, 0, 1, shade(ctx, '#ffd9b5', '#dd9c6f'), '#3b210f', 0.06);
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 0.98, 0, TAU); ctx.clip();
    ctx.fillStyle = '#1f4e9c'; ctx.fillRect(-1, 0.6, 2, 0.5);
    ctx.restore();
    // barbone di zucchero
    ctx.fillStyle = '#fbfbff';
    const bumps = [[-0.95, 0.05, 0.3], [-0.85, 0.42, 0.34], [-0.55, 0.78, 0.36], [-0.15, 0.98, 0.38], [0.25, 0.95, 0.38], [0.62, 0.75, 0.35], [0.88, 0.4, 0.33], [0.95, 0.05, 0.3], [0, 0.55, 0.45]];
    for (const [x, y, r] of bumps) circle(ctx, x, y, r, '#fbfbff');
    ctx.strokeStyle = 'rgba(160,190,230,0.6)'; ctx.lineWidth = 0.04;
    for (const [x, y, r] of bumps) { ctx.beginPath(); ctx.arc(x, y, r, 0.2, 1.4); ctx.stroke(); }
    // brillantini di zucchero
    for (let i = 0; i < 6; i++) { const a = i * 1.7 + t * 2; const s = (Math.sin(a * 3) + 1) * 0.03 + 0.02; circle(ctx, Math.cos(a) * 0.55, 0.55 + Math.sin(a) * 0.3, s, '#9fd3ff'); }
    // naso grande
    ell(ctx, 0, 0.1, 0.22, 0.18, 0, '#f09a72');
    eye(ctx, -0.33, -0.18, 0.18, 1, blink); eye(ctx, 0.33, -0.18, 0.18, 1, blink);
    // sopracciglia folte
    ctx.fillStyle = '#fbfbff';
    ell(ctx, -0.36, -0.42, 0.26, 0.1, -0.25, '#fbfbff'); ell(ctx, 0.36, -0.42, 0.26, 0.1, 0.25, '#fbfbff');
    // bicorno blu con àncora
    ctx.fillStyle = '#173a75';
    ctx.beginPath(); ctx.moveTo(-1.35, -0.52); ctx.quadraticCurveTo(-0.6, -1.5, 0, -1.4); ctx.quadraticCurveTo(0.6, -1.5, 1.35, -0.52);
    ctx.quadraticCurveTo(0, -0.78, -1.35, -0.52); ctx.fill();
    ctx.strokeStyle = '#e8b64a'; ctx.lineWidth = 0.08;
    ctx.beginPath(); ctx.moveTo(-1.3, -0.55); ctx.quadraticCurveTo(0, -0.8, 1.3, -0.55); ctx.stroke();
    // àncora
    ctx.strokeStyle = '#e8b64a'; ctx.lineWidth = 0.09; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -1.22); ctx.lineTo(0, -0.82); ctx.moveTo(-0.15, -1.08); ctx.lineTo(0.15, -1.08);
    ctx.moveTo(-0.2, -0.95); ctx.quadraticCurveTo(0, -0.75, 0.2, -0.95); ctx.stroke();
    circle(ctx, 0, -1.28, 0.06, null, '#e8b64a', 0.05);
  }

  // ------------------------- BERSAGLI -------------------------
  const CANDY_COLS = [['#ff4f9a', '#fff'], ['#ffb000', '#fff4c2'], ['#1e90ff', '#fff'], ['#2fbf71', '#eafff2'], ['#9b5de5', '#f7e8ff']];
  A.drawCandy = function (ctx, r, seed, t) {
    const [c1, c2] = CANDY_COLS[seed % CANDY_COLS.length];
    // incarto attorcigliato
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(s * r * 0.8, 0); ctx.lineTo(s * r * 1.55, -r * 0.55); ctx.lineTo(s * r * 1.4, 0); ctx.lineTo(s * r * 1.55, r * 0.55); ctx.closePath();
      ctx.fillStyle = c1; ctx.fill(); ctx.lineWidth = r * 0.08; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
    }
    circle(ctx, 0, 0, r, c2, 'rgba(0,0,0,0.4)', r * 0.08);
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * 0.96, 0, TAU); ctx.clip();
    ctx.fillStyle = c1;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(0, 0);
      const a0 = i * TAU / 4;
      for (let k = 0; k <= 10; k++) { const a = a0 + k * 0.12, rr = r * k / 10; ctx.lineTo(Math.cos(a + k * 0.18) * rr, Math.sin(a + k * 0.18) * rr); }
      ctx.arc(0, 0, r, a0 + 1.2 + 1.8, a0 + 0.6 + 1.8, true); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ell(ctx, -r * 0.35, -r * 0.4, r * 0.3, r * 0.15, -0.6, 'rgba(255,255,255,0.7)');
    // scintilla "rara"
    const tw = (Math.sin(t * 4 + seed) + 1) / 2;
    if (tw > 0.7) star4(ctx, r * 0.55, -r * 0.6, r * 0.35 * tw, '#fff');
  };
  function star4(ctx, x, y, s, col) {
    ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s);
    ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill();
  }
  A.star4 = star4;

  A.drawBarrel = function (ctx, w, h, gold, dmg, t) {
    const hw = w / 2, hh = h / 2;
    const c1 = gold ? '#ffd54a' : '#a5622c', c2 = gold ? '#c58a10' : '#6b3a16';
    const g = ctx.createLinearGradient(-hw, 0, hw, 0);
    g.addColorStop(0, c2); g.addColorStop(0.45, c1); g.addColorStop(1, c2);
    ctx.beginPath(); ctx.moveTo(-hw * 0.82, -hh); ctx.quadraticCurveTo(-hw * 1.12, 0, -hw * 0.82, hh);
    ctx.lineTo(hw * 0.82, hh); ctx.quadraticCurveTo(hw * 1.12, 0, hw * 0.82, -hh); ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 0.05; ctx.strokeStyle = '#2c1606'; ctx.stroke();
    ctx.strokeStyle = 'rgba(40,20,5,0.45)'; ctx.lineWidth = 0.025;
    for (const k of [-0.45, -0.15, 0.15, 0.45]) { ctx.beginPath(); ctx.moveTo(k * w, -hh); ctx.quadraticCurveTo(k * w * 1.25, 0, k * w, hh); ctx.stroke(); }
    ctx.fillStyle = gold ? '#8a5a00' : '#3d3d3d';
    for (const y of [-hh * 0.62, hh * 0.62]) { ctx.fillRect(-hw * 1.02, y - 0.05, w * 1.02, 0.1); }
    // caramelle che spuntano dal coperchio
    const cols = ['#ff4f9a', '#ffd23f', '#3ec1ff', '#59d36b', '#ff7a2f'];
    for (let i = 0; i < 5; i++) circle(ctx, -hw * 0.6 + i * hw * 0.3, -hh - 0.04 - (i % 2) * 0.06, 0.11, cols[i], 'rgba(0,0,0,0.3)', 0.02);
    // etichetta / simbolo
    if (gold) { skull(ctx, 0, 0.02, 0.17, '#5a3a00'); const tw = (Math.sin(t * 5) + 1) / 2; star4(ctx, hw * 0.5, -hh * 0.3, 0.18 * tw + 0.05, '#fff'); }
    else { circle(ctx, 0, 0, 0.2, '#f4e3c1', '#2c1606', 0.03); ctx.fillStyle = '#c8102e'; ctx.font = 'bold 0.26px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('C', 0, 0.02); }
    if (dmg > 0.35) cracks(ctx, w, h, dmg);
  };

  A.drawTNT = function (ctx, w, h, t) {
    const hw = w / 2, hh = h / 2;
    ctx.beginPath(); ctx.moveTo(-hw * 0.85, -hh); ctx.quadraticCurveTo(-hw * 1.1, 0, -hw * 0.85, hh);
    ctx.lineTo(hw * 0.85, hh); ctx.quadraticCurveTo(hw * 1.1, 0, hw * 0.85, -hh); ctx.closePath();
    ctx.fillStyle = '#c62828'; ctx.fill(); ctx.lineWidth = 0.05; ctx.strokeStyle = '#3a0a0a'; ctx.stroke();
    ctx.fillStyle = '#222'; for (const y of [-hh * 0.65, hh * 0.65]) ctx.fillRect(-hw, y - 0.05, w, 0.1);
    skull(ctx, 0, 0.02, 0.18, '#fff');
    ctx.strokeStyle = '#d9c38c'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(0, -hh); ctx.quadraticCurveTo(0.15, -hh - 0.2, 0.05, -hh - 0.3); ctx.stroke();
    if (Math.sin(t * 20) > 0) circle(ctx, 0.05, -hh - 0.32, 0.06, '#ffcf3f');
  };

  function cracks(ctx, w, h, dmg) {
    ctx.strokeStyle = 'rgba(20,10,0,0.75)'; ctx.lineWidth = Math.min(w, h) * 0.07; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-w * 0.3, -h * 0.5); ctx.lineTo(-w * 0.05, -h * 0.1); ctx.lineTo(-w * 0.2, h * 0.15);
    if (dmg > 0.65) { ctx.moveTo(w * 0.5, h * 0.2); ctx.lineTo(w * 0.15, h * 0.05); ctx.lineTo(w * 0.25, -h * 0.25); ctx.moveTo(w * 0.15, h * 0.05); ctx.lineTo(w * 0.05, h * 0.45); }
    ctx.stroke();
  }

  // ------------------------- MATERIALI -------------------------
  A.drawBlock = function (ctx, w, h, mat, dmg) {
    const hw = w / 2, hh = h / 2;
    if (mat === 'wood') {
      const g = ctx.createLinearGradient(0, -hh, 0, hh); g.addColorStop(0, '#d79a5a'); g.addColorStop(1, '#a8682f');
      rrect(ctx, -hw, -hh, w, h, Math.min(w, h) * 0.15); ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 0.035; ctx.strokeStyle = '#5a3210'; ctx.stroke();
      ctx.strokeStyle = 'rgba(90,50,16,0.45)'; ctx.lineWidth = 0.02; ctx.beginPath();
      if (w > h) { for (let k = 1; k < 3; k++) { ctx.moveTo(-hw * 0.9, -hh + (h * k) / 3); ctx.lineTo(hw * 0.9, -hh + (h * k) / 3 + 0.01); } }
      else { for (let k = 1; k < 3; k++) { ctx.moveTo(-hw + (w * k) / 3, -hh * 0.9); ctx.lineTo(-hw + (w * k) / 3 + 0.01, hh * 0.9); } }
      ctx.stroke();
      ctx.fillStyle = '#5a3210';
      if (Math.max(w, h) > 1.2) for (const s of [-1, 1]) { const px = w > h ? s * (hw - 0.15) : 0, py = w > h ? 0 : s * (hh - 0.15); circle(ctx, px, py, 0.035, '#3a2008'); }
    } else if (mat === 'sugar') {
      rrect(ctx, -hw, -hh, w, h, Math.min(w, h) * 0.3); ctx.fillStyle = 'rgba(255,235,245,0.85)'; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.strokeStyle = 'rgba(255,60,120,0.75)'; ctx.lineWidth = 0.09;
      ctx.beginPath(); const L = Math.max(w, h);
      for (let k = -L; k < L; k += 0.3) { ctx.moveTo(k - hh, -hh - 0.1); ctx.lineTo(k + hh + 0.2, hh + 0.1); }
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-hw, -hh, w, Math.min(h, w) * 0.3);
      ctx.restore();
      rrect(ctx, -hw, -hh, w, h, Math.min(w, h) * 0.3); ctx.lineWidth = 0.03; ctx.strokeStyle = '#d14a7c'; ctx.stroke();
    } else if (mat === 'stone') {
      const g = ctx.createLinearGradient(-hw, -hh, hw, hh); g.addColorStop(0, '#b9bcc2'); g.addColorStop(1, '#787d86');
      rrect(ctx, -hw, -hh, w, h, Math.min(w, h) * 0.12); ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 0.035; ctx.strokeStyle = '#3c3f45'; ctx.stroke();
      ctx.fillStyle = 'rgba(60,63,69,0.35)';
      for (let i = 0; i < 5; i++) { const px = ((i * 0.37) % 1 - 0.5) * w * 0.8, py = ((i * 0.61) % 1 - 0.5) * h * 0.8; circle(ctx, px, py, Math.min(w, h) * 0.06, 'rgba(60,63,69,0.35)'); }
    }
    if (dmg > 0.35) cracks(ctx, w, h, dmg);
  };

  A.drawRock = function (ctx, w, h, theme) {
    const hw = w / 2, hh = h / 2, top = A.themes[theme].groundTop;
    const g = ctx.createLinearGradient(0, -hh, 0, hh); g.addColorStop(0, '#8d7a63'); g.addColorStop(1, '#5b4b3a');
    rrect(ctx, -hw, -hh, w, h + 0.05, 0.15); ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let i = 0; i < Math.ceil(w); i++) circle(ctx, -hw + 0.5 + i, -hh + h * 0.55 + (i % 2) * 0.15, 0.16, 'rgba(0,0,0,0.12)');
    rrect(ctx, -hw - 0.05, -hh - 0.05, w + 0.1, 0.25, 0.1); ctx.fillStyle = top; ctx.fill();
  };

  // ------------------------- CANNONE -------------------------
  A.drawCannon = function (ctx, angle, recoil, ready) {
    // ctx in coordinate mondo con y verso il basso, centrato sul perno
    ctx.save(); ctx.rotate(-angle); ctx.translate(-recoil, 0);
    const g = ctx.createLinearGradient(0, -0.42, 0, 0.42); g.addColorStop(0, '#5a5f68'); g.addColorStop(0.4, '#2b2e34'); g.addColorStop(1, '#0f1013');
    ctx.beginPath(); ctx.moveTo(-0.55, -0.42); ctx.lineTo(1.6, -0.3); ctx.lineTo(1.6, 0.3); ctx.lineTo(-0.55, 0.42); ctx.arc(-0.55, 0, 0.42, Math.PI / 2, -Math.PI / 2); ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 0.05; ctx.strokeStyle = '#000'; ctx.stroke();
    ctx.fillStyle = '#e8b64a'; ctx.fillRect(1.45, -0.38, 0.22, 0.76); ctx.fillRect(0.3, -0.37, 0.12, 0.74); ctx.fillRect(-0.4, -0.41, 0.1, 0.82);
    circle(ctx, -0.98, 0, 0.12, '#e8b64a');
    ctx.restore();
    // affusto in legno
    ctx.fillStyle = '#7a4a1e';
    ctx.beginPath(); ctx.moveTo(-0.9, 0.15); ctx.lineTo(0.7, 0.15); ctx.lineTo(0.5, 0.95); ctx.lineTo(-1.05, 0.95); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 0.05; ctx.strokeStyle = '#3d220a'; ctx.stroke();
    circle(ctx, 0, 0, 0.16, '#e8b64a', '#3d220a', 0.04);
    for (const wx of [-0.65, 0.3]) {
      circle(ctx, wx, 1.0, 0.42, '#5a3412', '#2c1606', 0.06);
      ctx.strokeStyle = '#2c1606'; ctx.lineWidth = 0.05;
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(wx + Math.cos(a) * 0.38, 1 + Math.sin(a) * 0.38); ctx.lineTo(wx - Math.cos(a) * 0.38, 1 - Math.sin(a) * 0.38); ctx.stroke(); }
      circle(ctx, wx, 1.0, 0.1, '#e8b64a');
    }
  };

  // ------------------------- SFONDI -------------------------
  A.themes = {
    madrid: { sky: ['#7ec8f0', '#cfeefc'], ground: ['#e7c98f', '#c99a5b'], groundTop: '#8fc75a', far: '#d9b48c', near: '#c4683f' },
    istanbul: { sky: ['#ff9a5c', '#ffd8a0'], ground: ['#e8c58e', '#c18f55'], groundTop: '#d9a25c', far: '#b9708a', near: '#7a3d5c' },
    amsterdam: { sky: ['#8fb3e8', '#f0e6ff'], ground: ['#79b85a', '#4e8a3a'], groundTop: '#5fae4a', far: '#a3b6d6', near: '#6b4a3a' },
    florida: { sky: ['#2b1b5a', '#ff7aa8'], ground: ['#f2d79c', '#d1a865'], groundTop: '#f2d79c', far: '#3a2d6b', near: '#1f6b5c' },
  };

  // disegna lo sfondo su un canvas (pixel schermo). cam = {s, ox, gy} (px/m, offset x, y suolo)
  A.renderBackground = function (cv, theme, cam, W) {
    const ctx = cv.getContext('2d'), w = cv.width, h = cv.height, th = A.themes[theme];
    const sky = ctx.createLinearGradient(0, 0, 0, cam.gy);
    sky.addColorStop(0, th.sky[0]); sky.addColorStop(1, th.sky[1]);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    const s = cam.s, X = (x) => cam.ox + x * s, Y = (y) => cam.gy - y * s;
    const rnd = mulberry(theme.length * 977);
    ctx.save();
    if (theme === 'florida') {
      for (let i = 0; i < 70; i++) circle(ctx, rnd() * w, rnd() * cam.gy * 0.6, rnd() * 1.6 + 0.4, 'rgba(255,255,255,' + (0.4 + rnd() * 0.6) + ')');
      circle(ctx, w * 0.78, cam.gy * 0.22, s * 1.6, '#fff4d6');
      circle(ctx, w * 0.78 + s * 0.5, cam.gy * 0.2, s * 1.4, th.sky[0]);
    } else {
      const sunX = theme === 'istanbul' ? w * 0.5 : w * 0.82, sunY = theme === 'istanbul' ? cam.gy * 0.62 : cam.gy * 0.2;
      const sg = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, s * 4);
      sg.addColorStop(0, 'rgba(255,250,210,1)'); sg.addColorStop(0.3, 'rgba(255,240,170,0.8)'); sg.addColorStop(1, 'rgba(255,240,170,0)');
      ctx.fillStyle = sg; ctx.fillRect(sunX - s * 4, sunY - s * 4, s * 8, s * 8);
      circle(ctx, sunX, sunY, s * 1.1, '#fff6c8');
      for (let i = 0; i < 5; i++) cloud(ctx, rnd() * w, cam.gy * (0.08 + rnd() * 0.3), s * (0.8 + rnd() * 0.8));
    }
    // mare in lontananza
    const seaY = Y(2.2);
    if (theme !== 'amsterdam') {
      ctx.fillStyle = theme === 'florida' ? '#3b3f9a' : theme === 'istanbul' ? '#4d7fb0' : '#3c9bd6';
      ctx.fillRect(0, seaY, w, cam.gy - seaY);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(1, s * 0.05);
      for (let i = 0; i < 18; i++) { const x = rnd() * w, y = seaY + rnd() * (cam.gy - seaY) * 0.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + s * 0.3, y - s * 0.12, x + s * 0.6, y); ctx.stroke(); }
      ship(ctx, X(W * 0.42), seaY + s * 0.1, s * 0.9, theme === 'florida' ? '#1b1336' : '#4a2c17');
    }
    ctx.fillStyle = th.far;
    if (theme === 'madrid') skylineMadrid(ctx, X, Y, s, W, rnd, th);
    if (theme === 'istanbul') skylineIstanbul(ctx, X, Y, s, W, rnd, th);
    if (theme === 'amsterdam') skylineAmsterdam(ctx, X, Y, s, W, rnd, th);
    if (theme === 'florida') skylineFlorida(ctx, X, Y, s, W, rnd, th);
    // terreno
    const gg = ctx.createLinearGradient(0, cam.gy, 0, h);
    gg.addColorStop(0, th.ground[0]); gg.addColorStop(1, th.ground[1]);
    ctx.fillStyle = gg; ctx.fillRect(0, cam.gy, w, h - cam.gy);
    ctx.fillStyle = th.groundTop; ctx.fillRect(0, cam.gy - s * 0.05, w, s * 0.18);
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let i = 0; i < 40; i++) circle(ctx, rnd() * w, cam.gy + s * 0.4 + rnd() * (h - cam.gy), s * (0.05 + rnd() * 0.1), 'rgba(0,0,0,0.08)');
    ctx.restore();
  };

  function mulberry(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function cloud(ctx, x, y, s) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [dx, dy, r] of [[0, 0, 0.7], [0.7, -0.25, 0.8], [1.5, 0, 0.65], [0.8, 0.2, 0.6]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fill(); }
  }
  function ship(ctx, x, y, s, col) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(x - 1.6 * s, y - 0.5 * s); ctx.lineTo(x + 1.6 * s, y - 0.5 * s); ctx.lineTo(x + 1.1 * s, y); ctx.lineTo(x - 1.1 * s, y); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 0.05 * s, y - 2.8 * s, 0.1 * s, 2.3 * s); ctx.fillRect(x + 0.8 * s, y - 2.1 * s, 0.08 * s, 1.6 * s);
    ctx.fillStyle = 'rgba(255,248,230,0.9)';
    ctx.beginPath(); ctx.moveTo(x - 0.9 * s, y - 2.6 * s); ctx.quadraticCurveTo(x - 0.4 * s, y - 1.8 * s, x - 0.9 * s, y - 0.9 * s); ctx.lineTo(x + 0.9 * s, y - 0.9 * s); ctx.quadraticCurveTo(x + 0.4 * s, y - 1.8 * s, x + 0.9 * s, y - 2.6 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#111'; ctx.fillRect(x - 0.05 * s, y - 3.25 * s, 0.6 * s, 0.4 * s);
  }
  function skylineMadrid(ctx, X, Y, s, W, rnd, th) {
    // palazzo reale stilizzato + case con tetti in terracotta
    ctx.fillStyle = th.far;
    for (let x = -2; x < W + 2; x += 2.2 + rnd() * 1.5) {
      const hh = 2 + rnd() * 2.5, ww = 1.6 + rnd() * 1.5;
      ctx.fillRect(X(x), Y(hh), ww * s, hh * s);
      ctx.fillStyle = th.near; ctx.beginPath(); ctx.moveTo(X(x - 0.15), Y(hh)); ctx.lineTo(X(x + ww / 2), Y(hh + 0.8)); ctx.lineTo(X(x + ww + 0.15), Y(hh)); ctx.fill();
      ctx.fillStyle = 'rgba(80,50,30,0.35)';
      for (let k = 0; k < Math.floor(ww / 0.6); k++) ctx.fillRect(X(x + 0.25 + k * 0.6), Y(hh - 0.6), 0.25 * s, 0.45 * s);
      ctx.fillStyle = th.far;
    }
    ctx.fillStyle = '#efe2c6';
    const px = W * 0.62; ctx.fillRect(X(px), Y(4.2), 6 * s, 4.2 * s);
    ctx.beginPath(); ctx.arc(X(px + 3), Y(4.2), 1.2 * s, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(120,90,60,0.4)'; for (let k = 0; k < 9; k++) ctx.fillRect(X(px + 0.3 + k * 0.63), Y(3.4), 0.3 * s, 0.9 * s);
  }
  function skylineIstanbul(ctx, X, Y, s, W, rnd, th) {
    ctx.fillStyle = th.far;
    for (let x = 0; x < W; x += 7) {
      const cx = x + 3 + rnd() * 2;
      ctx.fillRect(X(cx - 2.5), Y(3), 5 * s, 3 * s);
      ctx.beginPath(); ctx.arc(X(cx), Y(3), 2 * s, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.arc(X(cx - 2), Y(3), 0.9 * s, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.arc(X(cx + 2), Y(3), 0.9 * s, Math.PI, 0); ctx.fill();
      for (const m of [-3.4, 3.4]) {
        ctx.fillRect(X(cx + m - 0.15), Y(7.5), 0.3 * s, 7.5 * s);
        ctx.beginPath(); ctx.moveTo(X(cx + m - 0.2), Y(7.5)); ctx.lineTo(X(cx + m), Y(8.6)); ctx.lineTo(X(cx + m + 0.2), Y(7.5)); ctx.fill();
      }
    }
    // lanterne
    for (let i = 0; i < 7; i++) { const lx = X(rnd() * W), ly = Y(6 + rnd() * 3); circle(ctx, lx, ly, s * 0.18, '#ffcf6b'); }
  }
  function skylineAmsterdam(ctx, X, Y, s, W, rnd, th) {
    // canale
    ctx.fillStyle = '#5d8fc7'; ctx.fillRect(0, Y(0.9), X(W + 10), 0.9 * s);
    const cols = ['#a0522d', '#6b3e26', '#c46a3b', '#7d5a50', '#3e5c76'];
    for (let x = -1; x < W + 1; x += 1.3) {
      const hh = 3 + rnd() * 2;
      ctx.fillStyle = cols[Math.floor(rnd() * cols.length)];
      ctx.fillRect(X(x), Y(hh + 0.9), 1.25 * s, hh * s);
      ctx.beginPath(); ctx.moveTo(X(x), Y(hh + 0.9)); ctx.lineTo(X(x + 0.2), Y(hh + 1.4)); ctx.lineTo(X(x + 0.62), Y(hh + 1.9)); ctx.lineTo(X(x + 1.05), Y(hh + 1.4)); ctx.lineTo(X(x + 1.25), Y(hh + 0.9)); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let k = 0; k < 3; k++) { ctx.fillRect(X(x + 0.2), Y(1.5 + hh - k * 1), 0.3 * s, 0.4 * s); ctx.fillRect(X(x + 0.75), Y(1.5 + hh - k * 1), 0.3 * s, 0.4 * s); }
    }
    for (const mx of [W * 0.3, W * 0.75]) {
      ctx.fillStyle = '#4a3b33'; ctx.beginPath(); ctx.moveTo(X(mx - 0.8), Y(0.9)); ctx.lineTo(X(mx - 0.4), Y(6)); ctx.lineTo(X(mx + 0.4), Y(6)); ctx.lineTo(X(mx + 0.8), Y(0.9)); ctx.fill();
      ctx.save(); ctx.translate(X(mx), Y(6)); ctx.rotate(0.5); ctx.fillStyle = '#f4ead5';
      for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-0.18 * s, 0, 0.36 * s, 2.6 * s); }
      ctx.restore(); circle(ctx, X(mx), Y(6), 0.2 * s, '#2a1f1a');
    }
    for (let i = 0; i < 26; i++) { const tx = X(rnd() * W), ty = Y(0.15 + rnd() * 0.35); circle(ctx, tx, ty, 0.12 * s, ['#ff3b5c', '#ffd23f', '#ff7ac4', '#ff8c1a'][i % 4]); }
  }
  function skylineFlorida(ctx, X, Y, s, W, rnd, th) {
    // isola del teschio
    ctx.fillStyle = th.far;
    ctx.beginPath(); ctx.moveTo(X(W * 0.55), Y(2.2)); ctx.quadraticCurveTo(X(W * 0.62), Y(9), X(W * 0.72), Y(8)); ctx.quadraticCurveTo(X(W * 0.82), Y(7), X(W * 0.9), Y(2.2)); ctx.fill();
    circle(ctx, X(W * 0.66), Y(6.3), 0.6 * s, '#120c26'); circle(ctx, X(W * 0.74), Y(6.3), 0.6 * s, '#120c26');
    ctx.fillStyle = '#120c26'; ctx.beginPath(); ctx.moveTo(X(W * 0.7), Y(5.6)); ctx.lineTo(X(W * 0.68), Y(4.9)); ctx.lineTo(X(W * 0.72), Y(4.9)); ctx.fill();
    for (const px of [W * 0.12, W * 0.36, W * 0.95]) palm(ctx, X(px), Y(0), s, '#0f3d36');
  }
  function palm(ctx, x, y, s, col) {
    ctx.strokeStyle = '#3b2a1a'; ctx.lineWidth = 0.3 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 0.8 * s, y - 2.5 * s, x + 0.4 * s, y - 5 * s); ctx.stroke();
    ctx.fillStyle = col;
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k - 2.5) * 0.55;
      ctx.beginPath(); ctx.moveTo(x + 0.4 * s, y - 5 * s);
      ctx.quadraticCurveTo(x + 0.4 * s + Math.cos(a) * 1.6 * s, y - 5 * s + Math.sin(a) * 1.6 * s - 0.8 * s, x + 0.4 * s + Math.cos(a) * 2.6 * s, y - 5 * s + Math.sin(a) * 1.4 * s + 0.6 * s);
      ctx.quadraticCurveTo(x + 0.4 * s + Math.cos(a) * 1.4 * s, y - 5 * s + Math.sin(a) * 1.2 * s, x + 0.4 * s, y - 5 * s); ctx.fill();
    }
  }

  // ritratto in un <canvas> DOM (menù ciurma, popup)
  A.portrait = function (cv, id, t, locked) {
    const ctx = cv.getContext('2d'), w = cv.width, h = cv.height;
    ctx.clearRect(0, 0, w, h);
    ctx.save(); ctx.translate(w / 2, h * 0.56);
    const r = Math.min(w, h) * 0.3;
    if (locked) ctx.filter = 'brightness(0) opacity(0.55)';
    A.drawCaptain(ctx, id, r, { t: t || 0 });
    ctx.restore();
  };

  CC.art = A;
})();
