// Door Runner: Spider-Man climbs a lit-up wall. Slide to the one open door in each row (it shows a real work still).
// Streaks raise the multiplier, a chai on an open door slows time, a locked door costs a life.
const W = 360, H = 600, LANES = [60, 180, 300], DW = 96, DH = 132, PY = 490, TIME = 40;
const DOORS = [['Edits', '/media/vid/edit1.jpg'], ['AI films', '/media/vid/promo.jpg'], ['Posters', '/media/img/poster-tarang.webp']];
const RANKS = [[0, 'Clapper kid'], [10, 'Fresh editor'], [30, 'Cut master'], [60, 'Director'], [100, 'Oscar winner']];
const imgs = DOORS.map(([, src]) => Object.assign(new Image(), { src }));
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a), hsh = (i, j) => ((i * 374761393 + j * 668265263) ^ (i * j + 7)) >>> 0;

export function openGame() {
  if (document.getElementById('game')) return;
  const root = document.createElement('div');
  root.id = 'game'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Door Runner game');
  root.innerHTML = '<button class="gx" aria-label="Close game">×</button><button class="gm" aria-label="Toggle sound"></button><div class="gbox"><canvas width="720" height="1200"></canvas><div class="gcard"></div></div>';
  document.body.append(root);
  const cv = root.querySelector('canvas'), card = root.querySelector('.gcard'), mb = root.querySelector('.gm'), x = cv.getContext('2d'); x.scale(2, 2);
  const best = () => +localStorage.getItem('doorBest') || 0;
  let raf = 0, lane = 1, px = LANES[1], lean = 0, last = performance.now(), ac = null, mute = localStorage.getItem('doorMute') === '1', st = fresh();
  mb.textContent = mute ? '♪̸' : '♪';
  function fresh() { return { playing: false, t: 0, score: 0, lives: 3, streak: 0, rows: [], next: .3, flash: 0, fc: '242,107,29', shake: 0, slow: 0, hurt: 0, bg: 0, parts: [], texts: [], trail: [] }; }

  const beep = (f, d = .12, type = 'sine', v = .07, slide = 0) => {
    if (mute || !ac) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, n);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), n + d); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g).connect(ac.destination); o.start(); o.stop(n + d);
  };
  const burst = (bx, by, cols, n = 26) => { for (let i = 0; i < n; i++) st.parts.push({ x: bx, y: by, vx: rnd(-150, 150), vy: rnd(-280, -40), l: 1, c: cols[i % cols.length], r: rnd(2, 4.5) }); };
  const say = (txt, tx, ty, c = '#f2eee6', size = 30) => st.texts.push({ txt, x: tx, y: ty, c, size, l: 1 });
  const show = (html) => { card.innerHTML = html; card.hidden = false; };
  const intro = () => show(`<h3>Door <i>Runner</i></h3><p>Spidey is climbing. One door is open in every row.<br>Tap, drag or use ← → to reach it.<br>Chain clears for combos. Grab the ☕ to slow time.</p><button class="btn" data-a="go">Start climbing</button>`);

  function start() {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) { ac = null; }
    st = fresh(); st.playing = true; card.hidden = true; beep(330, .12, 'triangle'); setTimeout(() => beep(495, .16, 'triangle'), 110);
  }
  function end(why) {
    st.playing = false; const s = st.score, b = Math.max(best(), s), rank = RANKS.filter((r) => s >= r[0]).pop()[1]; localStorage.setItem('doorBest', b);
    beep(why === 'Time!' ? 660 : 200, .5, 'triangle', .09, why === 'Time!' ? 330 : -120);
    show(`<h3>${why}</h3><p class="gs">${s}</p><p class="rank">${rank}</p><p>best ${b}</p><div><button class="btn" data-a="go">Play again</button><a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/919947045212?text=Hi%20Ashique%2C%20I%20played%20Door%20Runner%20and%20reached%20${encodeURIComponent(rank)}">Hire me</a></div>`);
  }
  const close = () => { cancelAnimationFrame(raf); removeEventListener('keydown', key); root.remove(); };
  const key = (e) => { if (e.key === 'Escape') close(); else if (/^(ArrowLeft|a)$/i.test(e.key)) lane = Math.max(0, lane - 1); else if (/^(ArrowRight|d)$/i.test(e.key)) lane = Math.min(2, lane + 1); };
  const aim = (e) => { const r = cv.getBoundingClientRect(); lane = Math.max(0, Math.min(2, Math.floor((e.clientX - r.left) / r.width * 3))); };
  addEventListener('keydown', key);
  root.querySelector('.gx').addEventListener('click', close);
  mb.addEventListener('click', () => { mute = !mute; localStorage.setItem('doorMute', mute ? '1' : '0'); mb.textContent = mute ? '♪̸' : '♪'; });
  root.addEventListener('pointerdown', (e) => { if (e.target === root) close(); });
  cv.addEventListener('pointerdown', aim); cv.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'mouse') aim(e); });
  card.addEventListener('click', (e) => { if (e.target.closest('[data-a="go"]')) start(); });
  intro(); raf = requestAnimationFrame(loop);

  function loop(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; update(dt); draw(); raf = requestAnimationFrame(loop);
  }

  function update(dt) {
    const s = st, slow = s.slow > 0 ? .55 : 1, speed = s.playing ? (170 + s.t * 6) * slow : 110;
    s.bg += dt * speed;
    if (s.playing) { s.t += dt; s.slow = Math.max(0, s.slow - dt); }
    if ((s.next -= dt * slow) <= 0) { s.rows.push({ y: -DH, open: Math.floor(Math.random() * 3), done: false, chai: s.playing && Math.random() < .16 }); s.next = s.playing ? Math.max(.7, 1.3 - s.t * .015) : 1.1; }
    const prev = px; px += (LANES[lane] - px) * Math.min(1, dt * 14); lean += (Math.max(-.4, Math.min(.4, (px - prev) / Math.max(dt, .001) * .0016)) - lean) * .25;
    if (Math.abs(px - prev) > .6) s.trail.push({ x: px, l: 1 }); s.trail.forEach((p) => { p.l -= dt * 5; }); s.trail = s.trail.filter((p) => p.l > 0);
    s.rows.forEach((r) => {
      r.y += speed * dt;
      if (!s.playing || r.done || r.y + DH / 2 <= PY) return;
      r.done = true;
      if (lane === r.open) {
        const m = 1 + Math.floor(++s.streak / 4); s.score += m; burst(LANES[r.open], PY - 30, ['#f26b1d', '#ff8a4c', '#f2eee6']); say('+' + m, LANES[r.open], PY - 70, '#ff8a4c', 34);
        beep(500 + Math.min(s.streak, 14) * 38, .13, 'triangle'); if (s.streak % 4 === 0) { say('COMBO x' + m, W / 2, 210, '#f2eee6', 46); beep(900, .22, 'square', .05); }
        if (r.chai) { s.slow = 3; say('CHAI TIME!', W / 2, 260, '#ff8a4c', 40); beep(1100, .3, 'sine', .06); }
      } else {
        s.lives--; s.streak = 0; s.hurt = .45; s.flash = .4; s.fc = '214,45,32'; s.shake = reduce ? 0 : .35; burst(px, PY, ['#d62d20', '#555'], 18); say('LOCKED!', W / 2, 250, '#ff5a4a', 44);
        beep(150, .3, 'sawtooth', .09, -90); navigator.vibrate?.(50);
      }
    });
    s.rows = s.rows.filter((r) => r.y < H + 20);
    s.parts.forEach((p) => { p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt * 1.4; }); s.parts = s.parts.filter((p) => p.l > 0);
    s.texts.forEach((t) => { t.y -= 38 * dt; t.l -= dt * 1.1; }); s.texts = s.texts.filter((t) => t.l > 0);
    s.flash = Math.max(0, s.flash - dt); s.shake = Math.max(0, s.shake - dt); s.hurt = Math.max(0, s.hurt - dt);
    if (s.playing) { if (s.lives <= 0) end('Out of lives'); else if (s.t >= TIME) end('Time!'); }
  }

  function draw() {
    const s = st; x.save(); x.clearRect(0, 0, W, H);
    if (s.shake) x.translate(rnd(-5, 5), rnd(-5, 5));
    const bgG = x.createLinearGradient(0, 0, 0, H); bgG.addColorStop(0, '#2a1608'); bgG.addColorStop(.5, '#16100c'); bgG.addColorStop(1, '#0c0908'); x.fillStyle = bgG; x.fillRect(-10, -10, W + 20, H + 20);
    // far and near window layers scroll at different speeds (parallax)
    for (const [cw, chh, k, ww, wh, col] of [[36, 48, .3, 10, 14, 'rgba(242,107,29,.28)'], [72, 96, .7, 28, 40, 'rgba(255,190,110,.11)']]) {
      const off = s.bg * k, base = Math.floor(off / chh); x.fillStyle = col;
      for (let j = -1; j <= H / chh + 1; j++) for (let i = 0; i <= W / cw; i++) { if (hsh(i, j - base) % 5 === 0) x.fillRect(i * cw + 8, j * chh + (off % chh) + 8, ww, wh); }
    }
    x.strokeStyle = 'rgba(255,255,255,.035)'; for (let j = -1; j < 8; j++) { const ly = j * 96 + (s.bg * .7) % 96; x.beginPath(); x.moveTo(0, ly); x.lineTo(W, ly); x.stroke(); }
    const sun = x.createRadialGradient(W / 2, -30, 10, W / 2, -30, 420); sun.addColorStop(0, 'rgba(242,107,29,.42)'); sun.addColorStop(1, 'rgba(242,107,29,0)'); x.fillStyle = sun; x.fillRect(0, 0, W, H);
    if (s.playing) { x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 1.5; for (let k = 0; k < 9; k++) { const lx = (k * 41 + 17) % W, ly = (s.bg * 3 + k * 97) % H; x.beginPath(); x.moveTo(lx, ly); x.lineTo(lx, ly + 36); x.stroke(); } }
    s.rows.forEach((r) => LANES.forEach((cx, i) => door(cx, r.y, i, i === r.open, r.chai && i === r.open)));
    spidey(px, PY + Math.sin(performance.now() / 260) * (s.playing ? 0 : 5));
    s.parts.forEach((p) => { x.globalAlpha = Math.max(0, p.l); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); }); x.globalAlpha = 1;
    s.texts.forEach((t) => { x.globalAlpha = Math.min(1, t.l * 1.6); x.fillStyle = t.c; x.font = `900 ${t.size}px "Big Shoulders Display",sans-serif`; x.textAlign = 'center'; x.shadowColor = '#000'; x.shadowBlur = 8; x.fillText(t.txt, t.x, t.y); }); x.globalAlpha = 1; x.shadowBlur = 0;
    if (s.slow > 0) { x.fillStyle = 'rgba(120,170,255,.08)'; x.fillRect(0, 0, W, H); }
    const vg = x.createRadialGradient(W / 2, H / 2, 160, W / 2, H / 2, 440); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
    if (s.flash) { x.fillStyle = `rgba(${s.fc},${s.flash * .4})`; x.fillRect(0, 0, W, H); }
    if (s.playing) hud();
    x.restore();
  }

  function hud() {
    const s = st, m = 1 + Math.floor(s.streak / 4); x.shadowColor = '#000'; x.shadowBlur = 6; x.textAlign = 'left'; x.fillStyle = '#f2eee6'; x.font = '900 34px "Big Shoulders Display",sans-serif'; x.fillText(s.score, 16, 40);
    if (m > 1) { x.fillStyle = '#f26b1d'; x.font = '900 20px "Big Shoulders Display",sans-serif'; x.fillText('x' + m, 16 + x.measureText(s.score).width + 6, 40); }
    x.textAlign = 'right'; x.font = '24px sans-serif'; x.fillStyle = 'rgba(255,255,255,.18)'; x.fillText('♥♥♥', W - 16, 38); x.fillStyle = '#f26b1d'; x.fillText('♥'.repeat(Math.max(0, s.lives)), W - 16, 38); x.shadowBlur = 0;
    x.fillStyle = 'rgba(255,255,255,.14)'; x.fillRect(16, 52, W - 32, 5); const tg = x.createLinearGradient(16, 0, W - 16, 0); tg.addColorStop(0, '#ff8a4c'); tg.addColorStop(1, '#f26b1d'); x.fillStyle = tg; x.fillRect(16, 52, (W - 32) * Math.min(1, s.t / TIME), 5);
    if (s.slow > 0) { x.textAlign = 'center'; x.font = '24px sans-serif'; x.fillText('☕', W / 2, 90); x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(W / 2 - 30, 98, 60, 4); x.fillStyle = '#ff8a4c'; x.fillRect(W / 2 - 30, 98, 60 * s.slow / 3, 4); }
  }

  function door(cx, y, i, open, chai) {
    const l = cx - DW / 2; x.save();
    if (open) { x.shadowColor = '#f26b1d'; x.shadowBlur = 26; }
    const g = x.createLinearGradient(0, y, 0, y + DH); g.addColorStop(0, open ? '#34343c' : '#26262b'); g.addColorStop(1, open ? '#1f1f24' : '#141417'); x.fillStyle = g; x.beginPath(); x.roundRect(l, y, DW, DH, 9); x.fill(); x.shadowBlur = 0;
    x.lineWidth = open ? 3 : 1.5; x.strokeStyle = open ? '#f26b1d' : 'rgba(255,255,255,.14)'; x.stroke();
    if (open) {
      x.save(); x.beginPath(); x.roundRect(l + 8, y + 26, DW - 16, DH - 50, 6); x.clip(); const im = imgs[i];
      if (im.complete && im.naturalWidth) { const k = Math.max((DW - 16) / im.naturalWidth, (DH - 50) / im.naturalHeight); x.drawImage(im, cx - im.naturalWidth * k / 2, y + 26 + (DH - 50) / 2 - im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); } else { x.fillStyle = '#f26b1d'; x.fillRect(l, y, DW, DH); }
      const sh = x.createLinearGradient(l, y + 26, l + DW, y + DH); sh.addColorStop(0, 'rgba(255,255,255,.22)'); sh.addColorStop(.35, 'rgba(255,255,255,0)'); x.fillStyle = sh; x.fillRect(l, y, DW, DH); x.restore();
    } else {   // closed: red tint and a padlock
      x.fillStyle = 'rgba(214,45,32,.10)'; x.beginPath(); x.roundRect(l, y, DW, DH, 9); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 3; x.beginPath(); x.arc(cx, y + DH * .52, 9, Math.PI, 0); x.stroke(); x.fillStyle = 'rgba(255,255,255,.28)'; x.beginPath(); x.roundRect(cx - 13, y + DH * .52, 26, 20, 4); x.fill();
    }
    x.fillStyle = open ? '#f2eee6' : 'rgba(255,255,255,.4)'; x.font = '800 15px "Big Shoulders Display",sans-serif'; x.textAlign = 'center'; x.fillText(DOORS[i][0].toUpperCase(), cx, y + 18);
    if (chai) { x.fillStyle = '#161616'; x.beginPath(); x.arc(l + DW - 6, y + 4, 15, 0, 7); x.fill(); x.strokeStyle = '#ff8a4c'; x.lineWidth = 2; x.stroke(); x.font = '17px sans-serif'; x.fillStyle = '#fff'; x.fillText('☕', l + DW - 6, y + 10); }
    x.restore();
  }

  function spidey(cx, cy) {
    const s = st, t = performance.now() / 1000, w = s.playing ? Math.sin(t * 16) : Math.sin(t * 4) * .3, hurt = s.hurt > 0;
    x.save(); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(cx + lean * 40, -10); x.quadraticCurveTo(cx + lean * 90, cy / 2, cx, cy - 22); x.stroke();
    s.trail.forEach((p) => { x.globalAlpha = p.l * .22; x.fillStyle = '#d62d20'; x.beginPath(); x.arc(p.x, cy, 18, 0, 7); x.fill(); }); x.globalAlpha = 1;
    const aura = x.createRadialGradient(cx, cy + 10, 4, cx, cy + 10, 60); aura.addColorStop(0, 'rgba(242,107,29,.35)'); aura.addColorStop(1, 'rgba(242,107,29,0)'); x.fillStyle = aura; x.fillRect(cx - 60, cy - 50, 120, 120);
    x.translate(cx, cy); x.rotate(lean); x.lineCap = 'round'; x.lineWidth = 7; x.strokeStyle = '#d62d20';
    [-1, 1].forEach((d, n) => { const p = n ? w : -w; x.beginPath(); x.moveTo(d * 12, 16); x.lineTo(d * 24, 4 + p * 6); x.stroke(); x.beginPath(); x.moveTo(d * 8, 38); x.lineTo(d * 15, 54 - p * 6); x.stroke(); });
    x.fillStyle = '#1f4fa3'; x.beginPath(); x.roundRect(-14, 10, 28, 32, 9); x.fill(); x.fillStyle = '#d62d20'; x.beginPath(); x.arc(0, 0, 20, 0, 7); x.fill();
    x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 1; for (let a = -1; a <= 1; a++) { x.beginPath(); x.moveTo(0, -20); x.quadraticCurveTo(a * 18, 0, a * 12, 19); x.stroke(); } x.beginPath(); x.moveTo(-19, 0); x.quadraticCurveTo(0, 6, 19, 0); x.stroke();
    x.fillStyle = '#fff'; x.strokeStyle = '#111'; x.lineWidth = 2; const k = hurt ? 1.35 : 1;
    [-1, 1].forEach((d) => { x.beginPath(); x.ellipse(d * 8, -2, 7 * k, (hurt ? 6.5 : 4.5), d * -.45, 0, 7); x.fill(); x.stroke(); });
    x.restore();
  }
}
