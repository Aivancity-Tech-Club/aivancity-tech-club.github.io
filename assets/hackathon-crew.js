/* The little crew that builds the three hackathon trophies.
   PAWCrew.workshop(box): the building site at the bottom of /put-ai-to-work. Progress follows the real clock, but
   only during working hours: third place first, then second, then first, all finished on 30 January 2027 at noon
   (Paris). The crew keeps office hours: they arrive one by one, stop for lunch, go home one by one, and the site
   is empty at night. ?now=2027-01-12T12:31 shows any other moment.
   PAWCrew.party(canvas, spots): the same characters celebrating next to the trophies on /hackathon-awards. */
(() => {
  const T0 = Date.parse('2026-12-23T00:00:00+01:00'), T1 = Date.parse('2027-01-30T12:00:00+01:00');
  const asked = new URLSearchParams(location.search).get('now'), shift = asked ? Date.parse(asked + ':00+01:00') - Date.now() : 0, now = () => Date.now() + (shift || 0);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const RED = '#ea4335', BLUE = '#4285f4', YEL = '#fbbc04', GRN = '#34a853', INK = '#1c1c1c', HUE = { 1: YEL, 2: '#ffffff', 3: '#7fadf8' };
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;

  /* ---------- the trophy, cut into blocks ---------- */
  const TW = 172, TH = 162, ROWS = 14, COLS = 4, CW = TW / COLS, RH = TH / ROWS;
  function cup(g, place, plan) {                 // origin: middle of the foot, y goes up as negative numbers
    const c = HUE[place], line = (col, ...p) => { g.strokeStyle = plan ? '#8a8a8a' : col; g.lineWidth = plan ? 1.2 : 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.stroke(); };
    const fill = (path, col) => { if (plan) { g.strokeStyle = '#8a8a8a'; g.lineWidth = 1.2; g.stroke(path); } else { g.fillStyle = col; g.fill(path); } };
    const box = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
    if (plan) g.setLineDash([4, 4]);
    line(RED, -50, -132, -76, -113); line(BLUE, -76, -113, -44, -91); line(GRN, 50, -132, 76, -113); line('#f9ab00', 76, -113, 44, -91);
    fill(box(-9, -70, 18, 44, 0), c); fill(box(-24, -54, 48, 11, 5.5), c); fill(box(-42, -30, 84, 30, 6), c);
    const bowl = new Path2D('M-49-148H49C49-96 28-62 0-62S-49-96-49-148Z'); fill(bowl, c); fill(box(-56, -158, 112, 16, 8), c);
    if (!plan) { g.save(); g.fillStyle = 'rgba(0,0,0,.13)'; g.clip(bowl); g.fillRect(16, -142, 40, 90); g.restore(); g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(9 - 9, -62, 9, 8); g.fill(box(-42, -30, 84, 30, 6)); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill(box(-28, -21, 56, 12, 3)); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill(box(-56, -158, 112, 16, 8)); g.fillStyle = 'rgba(255,255,255,.6)'; g.fill(box(-40, -132, 7, 26, 3.5));
      g.fillStyle = INK; g.font = '700 48px "Google Sans", Figtree, sans-serif'; g.textAlign = 'center'; g.fillText(place, 0, -92); }
    g.setLineDash([]);
  }
  // only the blocks that contain some trophy, from the bottom up, each row starting from the other side
  const CELLS = (() => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d', { willReadFrequently: true }); g.translate(TW / 2, TH); cup(g, 1); const d = g.getImageData(0, 0, TW, TH).data, out = [];
    for (let r = 0; r < ROWS; r++) for (let k = 0; k < COLS; k++) { const q = r % 2 ? COLS - 1 - k : k; let n = 0; for (let y = 1; y < RH; y += 2) for (let x = 1; x < CW; x += 2) if (d[(Math.min(TH - 1, TH - (r + 1) * RH + y | 0) * TW + (q * CW + x | 0)) * 4 + 3] > 99) n++; if (n > 9) out.push([r, q]); }
    return out; })(), N = CELLS.length, ORDER = [3, 2, 1];
  // the trophies only grow while the crew is at work: 9:00-12:30 and 13:30-17:30, Paris time (UTC+1 all winter)
  const DAY = 864e5, PARIS = 36e5, mins = () => ((now() + PARIS) % DAY) / 6e4, today = () => Math.floor((now() + PARIS) / DAY);
  const LUNCH = 750, PACK = 800, BACK = 810, WORK = [[540, 750], [810, 1050]];
  const worked = (t) => { let s = 0; for (let d = Math.floor((T0 + PARIS) / DAY); d * DAY - PARIS < t; d++) for (const [a, b] of WORK) { const A = d * DAY - PARIS + a * 6e4, B = d * DAY - PARIS + b * 6e4; if (t > A) s += Math.min(t, B) - A; } return s; }, TOTAL = worked(T1);
  const built = () => clamp(Math.floor(worked(now()) / TOTAL * N * 3), 1, N * 3), isDone = () => now() >= T1;

  /* ---------- the characters ---------- */
  const KIND = [
    { c: BLUE, w: 10.5, h: 19, hat: YEL, eyes: 'stalks' }, { c: RED, w: 8, h: 26, hat: '#fff', eyes: 'one' },
    { c: GRN, w: 11, h: 17, hat: YEL, eyes: 'three' }, { c: YEL, w: 12, h: 21, hat: '#fff', eyes: 'two' }, { c: '#e8eaed', w: 8.5, h: 18, hat: RED, eyes: 'one' }];
  function item(g, what, t, busy) {
    const box = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    if (what === 'hammer') { g.rotate(busy ? -.5 + 1.3 * Math.max(0, Math.sin(t * 11)) : .3); box(-1.4, -17, 2.8, 18, 1.4, '#b98a56'); box(-6, -21, 12, 6, 1.5, '#c9ccca'); }
    else if (what === 'wrench') { g.rotate(.5); box(-1.8, -20, 3.6, 24, 1.8, '#c9ccca'); g.strokeStyle = '#c9ccca'; g.lineWidth = 3.6; g.beginPath(); g.arc(0, -23, 4.6, -.7, Math.PI + .7); g.stroke(); }
    else if (what === 'brush') { g.rotate(busy ? .5 * Math.sin(t * 8) : .3); box(-1.4, -13, 2.8, 14, 1.4, '#b98a56'); box(-3.6, -20, 7.2, 8, 2, '#fff'); }
    else if (what === 'board') { box(-1, -11, 11, 14, 1.5, '#b98a56'); box(.6, -9, 7.8, 10.5, .8, '#fff'); g.fillStyle = '#999'; g.fillRect(2, -7, 5, 1); g.fillRect(2, -4.4, 4, 1); g.fillRect(2, -1.8, 5, 1); }
    else if (what === 'pizza') { g.fillStyle = '#f2b04b'; g.beginPath(); g.moveTo(-1, 3); g.lineTo(5, -12); g.lineTo(14, -4); g.fill(); g.strokeStyle = '#b9783a'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(5, -12); g.lineTo(14, -4); g.stroke(); g.fillStyle = RED; g.beginPath(); g.arc(6, -6, 1.8, 0, TAU); g.arc(3.4, -1.6, 1.4, 0, TAU); g.fill(); }
    else if (what === 'saw') { g.fillStyle = '#c9ccca'; g.beginPath(); g.moveTo(3, -6); g.lineTo(26, -3); g.lineTo(26, 0); g.lineTo(3, 3); g.fill(); box(-4, -6, 8, 9, 3, '#b98a56'); }
  }
  function body(g, w, t, W0) {
    const k = w.k, moving = w.pose === 'walk', cl = w.pose === 'climb', s = Math.sin(w.step), bob = moving ? Math.abs(Math.cos(w.step)) * 1.6 : Math.sin(t * 2.4 + w.id) * .5, hop = w.hop > 0 ? Math.sin(w.hop * Math.PI) * 13 : 0, leg = 6;
    g.save(); g.translate(w.x, w.y - hop); if (!hop && !w.y0) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, .6, k.w, 2, 0, 0, TAU); g.fill(); }
    g.scale(w.face * 1.16, 1.16); g.rotate(w.lean || 0); g.lineCap = 'round'; g.strokeStyle = k.c; g.lineWidth = 3.6;
    if (w.pose === 'sit') for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * k.w * .42, -leg - 2); g.lineTo(d * k.w * .42 + 7, -leg - 1); g.stroke(); }
    else for (const d of [-1, 1]) { const f = cl ? 0 : moving ? d * s * 5 : 0, up = cl ? Math.max(0, d * s) * 5 : moving ? Math.max(0, d * Math.cos(w.step)) * 3 : 0; g.beginPath(); g.moveTo(d * k.w * .42, -leg - 2); g.lineTo(d * k.w * .42 + f, -1.8 - up); g.stroke(); }
    g.translate(0, -leg - bob); const H = k.h, W = k.w, up = w.up ? -2.6 : 0;
    // the arm behind, the body, a lighter belly
    const arm = (x, y, a, b) => { g.strokeStyle = k.c; g.lineWidth = 3.2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + a) / 2 + 2, (y + b) / 2 + 3, a, b); g.stroke(); };
    if (w.load || w.carry) arm(-W * .8, -H * .45, -8, -H - 9); else if (cl) arm(-W * .7, -H * .5, 5, -H * .7 - s * 6); else arm(-W * .85, -H * .45, -W - 3 + (moving ? s * 3 : 0), -H * .18);
    g.fillStyle = k.c; g.beginPath(); g.moveTo(-W, -4); g.bezierCurveTo(-W * 1.08, -H * 1.12, W * 1.08, -H * 1.12, W, -4); g.quadraticCurveTo(W * .9, 2.4, 0, 2.4); g.quadraticCurveTo(-W * .9, 2.4, -W, -4); g.fill();
    g.fillStyle = 'rgba(0,0,0,.12)'; for (const [x, y, r] of [[-W * .5, -4, 1.7], [-W * .7, -8, 1.2], [-W * .25, -2, 1.1]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    // eyes: they blink, and look up when there is something to admire
    const shut = (t + w.id * 1.7) % 3.9 < .13, eye = (x, y, r) => { if (shut) { g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - r * .7, y); g.lineTo(x + r * .7, y); g.stroke(); return; } g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(x + r * .32, y + up * r / 6, r * .55, 0, TAU); g.fill(); };
    const ey = -H * .62, top = -H * .86;
    if (k.eyes === 'stalks') { g.strokeStyle = k.c; g.lineWidth = 2.6; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 4, top + 3); g.lineTo(d * 7.4, top - 6 + Math.sin(t * 3 + d) * .7); g.stroke(); } eye(-7.4, top - 7, 4.2); eye(7.4, top - 7, 4.2); }
    else {
      if (k.eyes === 'one') eye(2, ey, 5.4); else if (k.eyes === 'two') { eye(-2.6, ey, 3.9); eye(5.6, ey, 3.9); } else { eye(-4.6, ey + 1, 2.8); eye(1.4, ey - 1.6, 3.2); eye(7.2, ey + 1, 2.8); }
      g.strokeStyle = k.c; g.lineWidth = 1.8; const wob = Math.sin(t * 4 + w.id) * 1.6 - (moving ? 2 : 0), ant = k.eyes === 'one' ? [0] : [-6, 6]; for (const x of ant) { g.beginPath(); g.moveTo(x, top); g.quadraticCurveTo(x, top - 7, x + wob + Math.sign(x) * 3, top - 12); g.stroke(); g.fillStyle = k.c === GRN ? YEL : k.c === YEL ? BLUE : GRN; g.beginPath(); g.arc(x + wob + Math.sign(x) * 3, top - 12.6, 2.3, 0, TAU); g.fill(); }
    }
    // a hard hat, and a mouth
    g.fillStyle = k.hat; g.beginPath(); g.arc(0, top + 1.5, W * .56, Math.PI, 0); g.fill(); g.beginPath(); g.roundRect(-W * .7, top + .4, W * 1.62, 2.4, 1.2); g.fill();
    g.strokeStyle = INK; g.lineWidth = 1.3; g.beginPath(); if (w.up || w.hop > 0) { g.fillStyle = INK; g.ellipse(2.4, -H * .3, 2, 2.4, 0, 0, TAU); g.fill(); } else { g.arc(2.6, -H * .36, 2.4, .25, Math.PI - .25); g.stroke(); }
    // the arm in front, and whatever it is holding
    if (w.load || w.carry) { arm(W * .8, -H * .45, 8, -H - 9); const hy = -H - (k.eyes === 'stalks' ? 21 : 19); if (w.load) block(g, 0, hy, w.load, 22, 10); else if (w.carry !== 'table') thing(g, w.carry, 0, hy + 4); }
    else { const wave = w.wave ? Math.sin(t * 13) * 4 : 0, hx = w.wave ? W + 5 + wave : W + 4 + (cl ? 0 : moving ? -s * 3 : 0), hy = w.wave ? -H - 3 : cl ? -H * .75 + s * 6 : -H * .32 - (w.busy ? 3 : 0); arm(W * .8, -H * .42, hx, hy); if (w.tool && !w.wave) { g.save(); g.translate(hx, hy); item(g, w.tool, t, w.busy); g.restore(); } }
    g.restore();
    if (w.say) { g.font = '700 11px "Google Sans", Figtree, sans-serif'; const bw = Math.max(16, g.measureText(w.say).width + 12), bx = W0 ? clamp(w.x, bw / 2 + 2, W0 - bw / 2 - 2) : w.x, y = w.y - H * 1.16 - 36 - hop;
      g.fillStyle = '#fff'; g.beginPath(); g.roundRect(bx - bw / 2, y - 9, bw, 16, 6); g.moveTo(w.x - 3, y + 6); g.lineTo(w.x, y + 11); g.lineTo(w.x + 3, y + 6); g.fill(); g.fillStyle = w.say === '♥' ? RED : INK; g.textAlign = 'center'; g.fillText(w.say, bx, y + 3); }
  }
  function chair(g, x, y, face) {               // y: the floor under it. The back is behind whoever sits on it
    g.strokeStyle = '#a77b4b'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 7, y); g.lineTo(x - 7, y - 9); g.moveTo(x + 7, y); g.lineTo(x + 7, y - 9);
    g.moveTo(x - 8, y - 9); g.lineTo(x + 8, y - 9); g.moveTo(x - 7 * face, y - 9); g.lineTo(x - 8 * face, y - 22); g.stroke(); }
  function table(g, x, y) {                     // y: the floor under its legs. The tablecloth hides the knees
    g.fillStyle = '#8b6440'; g.fillRect(x - 84, y - 20, 3, 20); g.fillRect(x + 81, y - 20, 3, 20); g.fillStyle = '#e8eaed'; g.fillRect(x - 92, y - 21, 184, 11);
    g.fillStyle = 'rgba(234,67,53,.85)'; for (let i = -92; i < 92; i += 12) g.fillRect(x + i, y - 21, 6, 11); g.fillStyle = '#a77b4b'; g.beginPath(); g.roundRect(x - 95, y - 24, 190, 4, 2); g.fill(); }
  function thing(g, what, x, y) {
    if (what === 'chair') chair(g, x, y + 9, 1);
    else if (what === 'box') { g.fillStyle = '#c99a5b'; g.beginPath(); g.roundRect(x - 13, y - 4, 26, 6, 1.5); g.fill(); g.fillStyle = '#e7c28c'; g.fillRect(x - 11, y - 4, 22, 1.6); }
    else if (what === 'cloth') { g.fillStyle = RED; g.beginPath(); g.roundRect(x - 15, y - 4, 30, 7, 3.5); g.fill(); g.fillStyle = '#fff'; for (let i = -10; i < 15; i += 8) g.fillRect(x + i, y - 4, 3, 7); } }
  function block(g, x, y, c, w, h) { g.fillStyle = c; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 2); g.fill(); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(x + w * .14, y - h / 2, w * .28, h); }

  /* ---------- one stage: a canvas, its crew, its loop ---------- */
  function stage(cv, onSize) {
    const g = cv.getContext('2d'), S = { g, t: 0, dt: 0, W: 0, H: 0, k: 1, crew: [], bits: [], draw: null };
    S.size = () => { const r = cv.getBoundingClientRect(); if (!r.width) return; S.k = onSize(r); S.W = r.width / S.k; S.H = r.height / S.k; S.d = Math.min(devicePixelRatio || 1, 2); cv.width = r.width * S.d; cv.height = r.height * S.d; S.paint(); };
    S.add = (kind, o, life) => { const w = { id: S.crew.length, k: KIND[kind], x: 0, y: 0, face: 1, step: 0, pose: '', hop: 0, v: rnd(.9, 1.15), ...o }; w.life = life(w); S.crew.push(w); return w; };
    S.puff = (x, y, c, n, up) => { for (let i = 0; i < n; i++) S.bits.push({ x, y, vx: rnd(-45, 45), vy: -rnd(20, up || 70), c, l: rnd(.3, .6), r: rnd(1, 2.2) }); };
    S.paint = () => { if (!S.W || !S.draw) return; g.setTransform(S.d * S.k, 0, 0, S.d * S.k, 0, 0); g.clearRect(0, 0, S.W, S.H); S.draw(); };
    S.tick = (dt) => { S.dt = dt; S.t += dt; for (const w of S.crew) { if (w.hop > 0) w.hop = Math.max(0, w.hop - dt * 2.1); w.life.next(); } for (const b of S.bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 190 * dt; b.l -= dt; } S.bits = S.bits.filter(b => b.l > 0); };
    S.dots = () => { for (const b of S.bits) { g.globalAlpha = Math.min(1, b.l * 4); g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, b.r, 0, TAU); g.fill(); } g.globalAlpha = 1; };
    let raf = 0, last = 0, on = false; const loop = (n) => { raf = 0; if (!on || !cv.isConnected) return; S.tick(Math.min(.05, (n - last) / 1000 || 0)); last = n; S.paint(); raf = requestAnimationFrame(loop); };
    S.run = (v) => { on = v; if (v && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    // little steps every life is made of
    S.go = function* (w, x, speed = 44) { w.pose = 'walk'; for (;;) { const d = (typeof x === 'function' ? x() : x) - w.x; if (Math.abs(d) < 1.2) break; w.face = Math.sign(d); const s = Math.min(Math.abs(d), speed * w.v * S.dt); w.x += w.face * s; w.step += s * .26; yield; } w.pose = ''; };
    S.climb = function* (w, y) { w.pose = 'climb'; w.y0 = 1; while (Math.abs(y - w.y) > .8) { const s = Math.min(Math.abs(y - w.y), 30 * S.dt); w.y += Math.sign(y - w.y) * s; w.step += s * .5; yield; } w.y = y; w.pose = ''; };
    S.rest = function* (w, s) { for (; s > 0; s -= S.dt) yield; };
    S.jump = function* (w, n = 1) { while (n-- > 0) { w.hop = 1; yield* S.rest(w, .55); } };
    S.love = function* (w) { w.up = true; yield* S.rest(w, rnd(.8, 1.8)); w.say = '♥'; yield* S.jump(w, 2); yield* S.rest(w, .9); w.say = ''; w.up = false; };
    return S;
  }

  /* ---------- the building site ---------- */
  // Their day, Paris time: they arrive one by one from about 8:40, build from 9:00, carry in a table and chairs
  // (or lay a picnic cloth) at 12:30, pack it all away again, build until 17:30, then go home one at a time,
  // saying bye. At night nobody is on screen. Each one has their own character.
  const SAY = {
    //      blue (carrier)   red (builder)        green (carrier, shy)  yellow (the boss)      grey (helper, joker)
    en: { hi: ['Hi hi!', 'Morning.', '...hi.', 'Morning, team!', 'Hello hello!'], bye: ['Bye, all!', 'Bye.', 'Bye...', 'Good work today!', 'See ya!'],
      work: ['Hi! ♥', 'Shh! Busy.', 'Oh! Um... hi.', 'Back to work!', 'Wanna help?'], eat: ['Yum!', 'Now we can chat.', '...♥', 'Back at 13:30!', 'Pizza? Ha!'],
      chat: [['Yum!', '♥'], ['Mmm.', 'Good pace today.'], ['...', '♥'], ['Good pizza.', 'Nice work, team.'], ['Ha!', 'Knock knock!']], back: 'Bye!', wave: 'Hi!', lunch: 'Lunch time!' },
    fr: { hi: ['Coucou !', 'Salut.', '...salut.', "Bonjour l'équipe !", 'Salut salut !'], bye: ['Bye tout le monde !', 'À demain.', 'Bonne soirée...', 'Bon travail !', 'À plus !'],
      work: ['Coucou ! ♥', 'Chut ! Je bosse.', 'Oh ! Euh... salut.', 'Au boulot !', 'Tu viens aider ?'], eat: ['Miam !', 'Là, on peut parler.', '...♥', 'Reprise à 13h30 !', 'Une part ? Ha !'],
      chat: [['Miam !', '♥'], ['Mmm.', 'Bon rythme.'], ['...', '♥'], ['Bonne pizza.', 'Beau travail.'], ['Ha !', 'Toc toc !']], back: 'Salut !', wave: 'Salut !', lunch: 'À table !' } };
  const lg = () => SAY[document.documentElement.lang === 'fr' ? 'fr' : 'en'];
  const ARRIVE = { 3: 520, 1: 526, 0: 532, 4: 537, 2: 544 }, LEAVE = { 2: 1051, 0: 1058, 4: 1067, 1: 1082, 3: 1095 };
  const jit = (kind) => (today() * 3 + kind * 5) % 7 - 3;     // a few minutes earlier or later each day
  const arriveAt = (kind) => ARRIVE[kind] + jit(kind), leaveAt = (kind) => LEAVE[kind] + jit(kind);
  const phase = (kind) => { const m = mins(); return m < arriveAt(kind) || m >= leaveAt(kind) ? 'off' : m >= LUNCH && m < BACK ? 'lunch' : 'work'; };
  const sitePhase = () => [0, 1, 2, 3, 4].every(k => phase(k) === 'off') ? 'night' : phase(3) === 'lunch' ? 'lunch' : 'work';
  const SEAT = [2, 1, 4, 0, 3];                                // where each one sits at lunch, left to right

  function workshop(box) {
    const cv = box.querySelector('canvas'), cap = box.querySelector('[data-crew-text]'), btn = box.querySelector('button'), G = () => S.H - 16;
    const S = stage(cv, r => Math.min(r.height / 262, r.width / 474)), g = S.g;
    let done = isDone(), goal = done ? N * 3 : built(), seen = done || sitePhase() !== 'work' ? goal : Math.max(Math.min(goal, 2), goal - 4), pile = 0, fly = null, ladder = null, L = null;
    const site = (p) => ({ p, x: S.W / 2 + { 2: -1, 1: 0, 3: 1 }[p] * Math.min(236, (S.W - 162) / 2), s: p === 1 ? (S.W > 640 ? 1.18 : .98) : S.W > 640 ? .96 : .84 });
    const at = (n) => { const i = Math.min(2, Math.floor(n / N)), c = CELLS[n >= N * 3 ? N - 1 : n - i * N], z = site(ORDER[i]); return { ...z, r: c[0], cx: z.x + ((c[1] + .5) * CW - TW / 2) * z.s, cy: G() - (c[0] + .5) * RH * z.s, h: c[0] * RH * z.s }; };
    const spot = () => at(Math.min(seen, N * 3 - 1)), ready = () => ORDER.slice(0, Math.floor(seen / N)), deck = () => { const h = spot().h; return h < 26 ? 0 : h - 12; }, off = () => Math.random() < .5 ? -34 : S.W + 34;
    const out = (w) => w.x < 4 || w.x > S.W - 4, mid = () => S.W * rnd(.28, .72);

    /* --- the day around the work --- */
    const others = (w) => S.crew.filter(o => o !== w && !o.hidden);
    const answer = (w, text) => others(w).forEach((o, i) => setTimeout(() => { if (o.hidden || o.pose === 'walk' && out(o)) return; o.wave = true; o.say = text; setTimeout(() => { o.wave = false; if (o.say === text) o.say = ''; }, 1300); }, 450 + i * 300));
    function* tidy(w) { w.busy = false; w.wave = false; w.say = ''; w.load = ''; if (w.y < G() - .5) yield* S.climb(w, G()); w.y = G(); w.y0 = 0; if (ladder === w) ladder = null; }
    function* arrive(w) {
      w.hidden = false; w.fresh = false; w.load = w.carry = w.tool = w.pose = ''; w.y = G(); w.y0 = 0; w.x = off(); w.v = 1;
      yield* S.go(w, mid(), 46); w.face = Math.sign(S.W / 2 - w.x) || 1;
      w.wave = true; w.say = lg().hi[w.kind]; answer(w, lg().wave); yield* S.rest(w, 2); w.wave = false; w.say = '';
    }
    function* leave(w) {
      yield* tidy(w); w.carry = w.tool = w.pose = ''; if (out(w)) yield* S.go(w, mid(), 46);
      w.face = Math.sign(S.W / 2 - w.x) || 1; w.wave = true; w.say = lg().bye[w.kind]; answer(w, lg().back); yield* S.rest(w, 2.2); w.wave = false; w.say = '';
      yield* S.go(w, w.x < S.W / 2 ? -34 : S.W + 34, 50); w.hidden = true;
    }
    function* idle(w) { yield* S.rest(w, rnd(2, 6)); if (Math.random() < .4) yield* S.go(w, clamp(w.x + rnd(-70, 70), 24, S.W - 24), 30); }
    function* day(w) {
      for (;;) {
        const p = phase(w.kind);
        if (p === 'off') {
          if (!w.hidden) { if (Math.abs(mins() - leaveAt(w.kind)) < 10) yield* leave(w); else w.hidden = true; }   // long gone if the page was asleep
          while (phase(w.kind) === 'off') yield* S.rest(w, 2);
          continue;
        }
        if (w.hidden) yield* arrive(w);
        if (p === 'lunch') { yield* lunch(w); while (phase(w.kind) === 'lunch') yield* idle(w); }
        else yield* (isDone() ? admire(w) : w.role(w));
      }
    }

    /* --- lunch: nothing appears by itself, someone carries it in and out --- */
    const lx = () => S.W / 2;
    const lunchToday = () => { if (!L || L.day !== today()) { const set = mins() >= LUNCH + 3; L = { day: today(), kind: today() % 2 ? 'table' : 'cloth', table: set ? 'set' : 'away', cloth: set ? 1 : 0, box: set ? 'set' : 'away', chairs: [1, 1, 1, 1, 1].map(() => set ? 1 : 0), carry: null, set, sitting: 0 }; } return L; };
    function* pair(w, Q, key) { Q[key] = (Q[key] || 0) + 1; while (Q[key] % 2) yield* S.rest(w, .15); }   // wait for the other one
    function* carryTable(w, Q, dir) {
      const lead = w.kind === 1, mate = () => S.crew.find(o => o.kind === (lead ? 4 : 1)); w.v = 1;
      if (dir === 'in') {
        yield* S.go(w, -40, 56); yield* pair(w, Q, 'a');
        w.x = lead ? -30 : -230; w.carry = 'table'; if (lead) { Q.carry = [w, mate()]; Q.table = 'carried'; }
        yield* S.go(w, lx() + (lead ? 100 : -100), 34); w.face = lead ? -1 : 1; yield* pair(w, Q, 'b');
        w.carry = ''; if (lead) { Q.table = 'set'; Q.carry = null; S.puff(lx(), G(), '#777', 8); }
        while (Q.table !== 'set') yield* S.rest(w, .1);
      } else {
        while (Q.box !== 'away' || Q.chairs.some(c => c)) yield* S.rest(w, .3);
        yield* S.go(w, lx() + (lead ? -100 : 100), 44); w.face = lead ? -1 : 1; yield* pair(w, Q, 'c');
        w.carry = 'table'; if (lead) { Q.carry = [w, mate()]; Q.table = 'carried'; } yield* S.rest(w, .4);
        yield* S.go(w, lead ? -260 : -60, 34); yield* pair(w, Q, 'd');
        w.carry = ''; if (lead) { Q.table = 'away'; Q.carry = null; }
      }
    }
    function* carryCloth(w, Q, dir) {
      const x0 = () => lx() - 100;
      if (dir === 'in') {
        yield* S.go(w, off(), 56); yield* S.rest(w, rnd(1, 2)); w.carry = 'cloth'; yield* S.go(w, x0(), 40); w.carry = ''; w.face = 1;
        while (Q.cloth < 1) { Q.cloth = Math.min(1, Q.cloth + S.dt * .45); w.x = x0() + 200 * Q.cloth + 6; w.pose = 'walk'; w.step += S.dt * 9; yield; } w.pose = '';
      } else {
        while (Q.sitting > 0 || Q.box !== 'away') yield* S.rest(w, .3);
        yield* S.go(w, x0() + 206, 40); w.face = -1;
        while (Q.cloth > 0) { Q.cloth = Math.max(0, Q.cloth - S.dt * .45); w.x = x0() + 200 * Q.cloth + 6; w.pose = 'walk'; w.step += S.dt * 9; yield; } w.pose = '';
        w.carry = 'cloth'; yield* S.go(w, off(), 48); w.carry = '';
      }
    }
    function* lunch(w) {
      const Q = lunchToday(), i = SEAT[w.kind], sx = () => lx() + (i - 2) * 34, t = Q.kind === 'table';
      yield* tidy(w); w.tool = w.carry = ''; w.v = 1;
      if (!Q.set) {
        if (w.kind === 3) { w.wave = true; w.say = lg().lunch; yield* S.rest(w, 1.8); w.wave = false; w.say = ''; } else yield* S.rest(w, rnd(1, 2.4));
        if (w.kind === 0) {               // the pizza
          yield* S.go(w, off(), 56); yield* S.rest(w, rnd(2, 4)); w.carry = 'box'; yield* S.go(w, lx() + 17, 40);
          while (t ? Q.table !== 'set' : Q.cloth < 1) yield* S.rest(w, .3);
          w.carry = ''; Q.box = 'set'; yield* S.rest(w, .5);
        }
        if (t) {
          if (w.kind === 1 || w.kind === 4) yield* carryTable(w, Q, 'in');
          yield* S.go(w, off(), 56); yield* S.rest(w, rnd(1, 3)); w.carry = 'chair'; yield* S.go(w, sx() + (i < 2 ? -22 : 22), 40);
          while (Q.table !== 'set') yield* S.rest(w, .3);
          yield* S.go(w, sx(), 30); w.carry = ''; Q.chairs[i] = 1;
        } else if (w.kind === 2) yield* carryCloth(w, Q, 'in');
        else { yield* S.go(w, sx() + (i < 2 ? -130 : 130), 40); while (Q.cloth < 1) yield* S.rest(w, .3); yield* S.go(w, sx(), 30); }
      }
      // sit down and eat
      w.x = sx(); w.face = i > 2 ? -1 : 1; w.pose = 'sit'; w.y = t ? G() - 9 : G() + 4; w.y0 = 1; Q.sitting++;
      while (Q.box !== 'set') yield* S.rest(w, .3);
      yield* S.rest(w, rnd(.3, 1.5)); w.tool = 'pizza';
      while (mins() < PACK) { yield* S.rest(w, rnd(5, 16)); if (Math.random() < .45) { w.say = pick(lg().chat[w.kind]); yield* S.rest(w, 1.8); w.say = ''; } }
      // and put everything away
      w.tool = w.pose = ''; w.y = G(); w.y0 = 0; Q.sitting--; yield* S.rest(w, rnd(.2, 2));
      if (t) { Q.chairs[i] = 0; w.carry = 'chair'; yield* S.go(w, off(), 48); w.carry = ''; yield* S.rest(w, rnd(1, 2)); }
      if (w.kind === 0) { yield* S.go(w, lx() + 17, 50); while (!t && Q.sitting > 0) yield* S.rest(w, .3); Q.box = 'away'; w.carry = 'box'; yield* S.go(w, off(), 48); w.carry = ''; }
      if (t && (w.kind === 1 || w.kind === 4)) yield* carryTable(w, Q, 'out');
      if (!t && w.kind === 2) yield* carryCloth(w, Q, 'out');
      if (out(w)) { yield* S.rest(w, rnd(1, 3)); yield* S.go(w, mid(), 44); }
    }

    /* --- the work --- */
    function* carrier(w) {
      if (w.fresh) { w.fresh = false; if (w.first) { w.x = S.W * w.first; w.y = G(); } else { w.x = off(); w.y = G(); yield* S.rest(w, rnd(1.5, 5)); } }
      else if (!out(w)) yield* S.go(w, off(), 56);
      for (;;) {
        if (phase(w.kind) !== 'work' || isDone()) return;
        w.y = G(); w.y0 = 0; w.load = HUE[spot().p];
        // now and then somebody trips and has to pick the block up again
        if (Math.random() < .3) { const half = w.x + (spot().x - w.x) * rnd(.35, .6); yield* S.go(w, half); w.lean = .5; w.hop = .6; const c = w.load; w.load = ''; w.drop = { x: w.x + w.face * 20, c }; S.puff(w.x + w.face * 20, G(), '#777', 7); yield* S.rest(w, .35); w.lean = 0; w.say = '?'; yield* S.rest(w, .9); w.say = ''; yield* S.go(w, w.drop.x); w.drop = null; w.load = c; yield* S.rest(w, .25); }
        const foot = () => spot().x - 74 * spot().s; yield* S.go(w, foot);
        while (ladder && ladder !== w) { w.up = true; yield* S.rest(w, .3); } w.up = false; ladder = w; yield* S.go(w, foot); w.face = 1;
        if (seen < goal) { const h = spot().h; yield* S.climb(w, G() - Math.max(0, h - 16)); w.face = 1; yield* S.rest(w, .35); const to = spot(); fly = { c: w.load, x: w.x, y: w.y - 40, to, u: 0 }; w.load = ''; while (fly.u < 1) { fly.u = Math.min(1, fly.u + S.dt * 1.9); yield; } fly = null; seen++; S.puff(to.cx, to.cy, HUE[to.p], 9); yield* S.jump(w); yield* S.climb(w, G()); }
        else { w.load = ''; pile = pile >= 5 ? 1 : pile + 1; S.puff(w.x - 16, G(), '#777', 5); yield* S.rest(w, .4); }   // today's blocks are all in: this one is for later
        w.y0 = 0; ladder = null; if (Math.random() < .4) { w.say = '!'; yield* S.rest(w, .6); w.say = ''; }
        w.v = rnd(.9, 1.5); yield* S.go(w, off(), 60); yield* S.rest(w, rnd(1, 5));
      }
    }
    function* builder(w) {
      w.tool = 'hammer'; let level = 0;
      if (w.fresh) { w.fresh = false; w.x = spot().x + 20; level = deck(); w.y = G() - level; w.y0 = level ? 1 : 0; }
      for (;;) {
        if (phase(w.kind) !== 'work' || isDone()) { w.busy = false; return; }
        const z = spot(); if (Math.abs(z.x - w.x) > 100) { yield* S.climb(w, G()); w.y0 = 0; level = 0; yield* S.go(w, z.x + 30); }
        if (deck() !== level) { level = deck(); yield* S.climb(w, G() - level); } w.y0 = level ? 1 : 0;
        yield* S.go(w, z.x + rnd(-38, 62) * z.s, 34); w.face = Math.random() < .5 ? 1 : -1; w.busy = true;
        for (let n = rnd(3, 7) | 0; n--;) { yield* S.rest(w, .57); S.puff(w.x + w.face * 22, w.y - 14, YEL, 4, 50); } w.busy = false; yield* S.rest(w, rnd(.4, 1.4));
      }
    }
    function* boss(w) {
      w.tool = 'board'; if (w.fresh) { w.fresh = false; w.x = spot().x + 104 * spot().s; w.y = G(); }
      for (;;) {
        if (phase(w.kind) !== 'work' || isDone()) return;
        yield* S.go(w, () => spot().x + 98 * spot().s);
        w.face = Math.sign(spot().x - w.x) || 1; w.up = true; yield* S.rest(w, rnd(1.5, 3)); w.say = pick(['!', '?', '!']); w.wave = true; yield* S.rest(w, 1); w.wave = false; w.say = ''; w.up = false;
        const r = ready(); if (r.length && Math.random() < .5) { yield* S.go(w, site(pick(r)).x + 66); w.face = -1; yield* S.love(w); }
        if (Math.random() < .25) { yield* S.go(w, off(), 58); yield* S.rest(w, rnd(2, 6)); }
      }
    }
    function* helper(w) {
      if (w.fresh) { w.fresh = false; w.y = G(); w.x = S.W * .2; }
      for (;;) {
        if (phase(w.kind) !== 'work' || isDone()) { w.tool = ''; return; }
        const r = ready(); w.tool = r.length && Math.random() < .6 ? 'brush' : pick(['wrench', 'saw', 'wrench']);
        if (w.tool === 'brush') { const z = site(pick(r)); yield* S.go(w, z.x + pick([-1, 1]) * 48 * z.s); w.face = Math.sign(z.x - w.x); w.busy = true; for (let n = 4; n--;) { yield* S.rest(w, .7); S.puff(w.x + w.face * 18, w.y - 20, '#fff', 2, 40); } w.busy = false; yield* S.love(w); }
        else { yield* S.go(w, spot().x + rnd(-120, -96) * spot().s, 52); w.face = 1; w.up = true; yield* S.rest(w, 1); w.up = false; yield* S.jump(w); }
        yield* S.go(w, off(), 62); yield* S.rest(w, rnd(1.5, 5));
      }
    }
    // the trophies are finished: during the day they come to admire them and keep them shiny
    function* admire(w) {
      w.load = w.carry = w.tool = ''; w.busy = false; if (w.fresh) { w.fresh = false; w.x = off(); w.y = G(); yield* S.rest(w, w.kind * 3 + 1); }
      while (phase(w.kind) === 'work') {
        const z = site(pick([1, 1, 2, 3])), d = w.x < z.x ? -1 : 1; yield* S.go(w, z.x + d * rnd(58, 92) * z.s); w.face = -d;
        if (Math.random() < .5) { w.tool = 'brush'; w.busy = true; for (let n = 4; n--;) { yield* S.rest(w, .7); S.puff(w.x - d * 18, w.y - 20, '#fff', 2, 40); } w.busy = false; w.tool = ''; }
        yield* S.love(w); yield* S.go(w, off(), 50); yield* S.rest(w, rnd(7, 20));
      }
    }

    S.draw = () => {
      const y = G(), z = spot(), Q = L && L.day === today() ? L : null; g.fillStyle = '#343434'; g.fillRect(0, y, S.W, 2);
      ORDER.forEach((p, i) => { const q = site(p), n = clamp(seen - i * N, 0, N); g.save(); g.translate(q.x, y); g.scale(q.s, q.s);
        if (n < N) { g.globalAlpha = .75; cup(g, p, true); g.globalAlpha = 1; g.beginPath(); for (let c = 0; c < n; c++) g.rect(CELLS[c][1] * CW - TW / 2 - .3, -(CELLS[c][0] + 1) * RH - .3, CW + .6, RH + .6); g.clip(); }
        if (n) cup(g, p);
        if (n && n < N) { g.strokeStyle = 'rgba(28,28,28,.35)'; g.lineWidth = .8; g.beginPath(); for (let c = 0; c < n; c++) g.rect(CELLS[c][1] * CW - TW / 2, -(CELLS[c][0] + 1) * RH, CW, RH); g.stroke(); }
        g.restore();
        if (n === N) { const u = (S.t * .5 + i * .8) % 3; if (u < .5 && !still.matches) { const r = Math.sin(u * TAU) * 7, X = q.x - 34 * q.s, Y = y - 138 * q.s; g.fillStyle = '#fff'; g.beginPath(); for (let a = 0; a < 8; a++) { const R = a % 2 ? r * .28 : r; g.lineTo(X + Math.cos(a * TAU / 8) * R, Y + Math.sin(a * TAU / 8) * R); } g.fill(); } } });
      if (!done) {
        const d = deck(), L0 = z.x - 74 * z.s, a = z.x - 88 * z.s, b = z.x + 88 * z.s; g.lineCap = 'round';
        if (d) { g.strokeStyle = '#6b6b6b'; g.lineWidth = 2.4; g.beginPath(); for (const x of [a, b]) { g.moveTo(x, y); g.lineTo(x, y - d - 30); } g.stroke(); g.strokeStyle = '#a77b4b'; g.lineWidth = 4; g.beginPath(); g.moveTo(a - 5, y - d + 2); g.lineTo(b + 5, y - d + 2); g.stroke(); }
        const up = Math.max(30, z.h + 14); g.strokeStyle = '#d9a860'; g.lineWidth = 2.4; g.beginPath(); for (const x of [-7, 7]) { g.moveTo(L0 + x, y); g.lineTo(L0 + x, y - up); } for (let h = 7; h < up; h += 9) { g.moveTo(L0 - 7, y - h); g.lineTo(L0 + 7, y - h); } g.stroke();
        for (let i = 0; i < pile; i++) block(g, L0 - 24 - (i % 3) * 23 + (i > 2 ? -11 : 0), y - 5 - (i > 2 ? 10.5 : 0), HUE[z.p], 22, 10);
      }
      // lunch, behind the crew: the picnic cloth, the chairs, the pizza on the cloth
      if (Q && Q.kind === 'cloth' && Q.cloth > 0) { const x0 = lx() - 100, wd = 200 * Q.cloth; g.fillStyle = RED; g.fillRect(x0, y - 2, wd, 3); g.fillStyle = '#fff'; for (let i = 0; i < wd - 5; i += 10) g.fillRect(x0 + i, y - 2, 5, 3);
        if (Q.cloth < 1) { g.fillStyle = RED; g.beginPath(); g.arc(x0 + wd, y - 4, 2.5 + 3.5 * (1 - Q.cloth), 0, TAU); g.fill(); } }
      if (Q && Q.kind === 'table') Q.chairs.forEach((c, i) => { if (c) chair(g, lx() + (i - 2) * 34, y, i > 2 ? -1 : 1); });
      if (Q && Q.kind === 'cloth' && Q.box === 'set') thing(g, 'box', lx() + 17, y - 2);
      for (const w of S.crew) if (w.drop) block(g, w.drop.x, y - 5, w.drop.c, 22, 10);
      [...S.crew].filter(w => !w.hidden).sort((a, b) => a.y - b.y).forEach(w => body(g, w, S.t, S.W));
      // in front: the table and the pizza on it
      if (Q && Q.table === 'set') { table(g, lx(), y); if (Q.box === 'set') thing(g, 'box', lx() + 17, y - 26); }
      else if (Q && Q.table === 'carried' && Q.carry) table(g, (Q.carry[0].x + Q.carry[1].x) / 2, y - 22);
      if (fly) { const u = fly.u; block(g, fly.x + (fly.to.cx - fly.x) * u, fly.y + (fly.to.cy - fly.y) * u - Math.sin(u * Math.PI) * 22, fly.c, 22 + (CW * fly.to.s - 22) * u, 10 + (RH * fly.to.s - 10) * u); }
      S.dots();
    };
    /* --- what the crew talks about: the club, the hackathon, music, the sky, the news --- */
    const NAME = ['Pip', 'Bolt', 'Sprout', 'Sunny', 'Gizmo'], COL = [BLUE, RED, GRN, YEL, '#e8eaed'];
    // real news, as reported in the Tech Club's AI roundup; each one stops being said two weeks after its date
    const NEWS = [['2026-12-22', 0, 'I read that Claude Opus 5.6 and Sonnet 5.6 are out, at the same prices as before.', "J'ai lu que Claude Opus 5.6 et Sonnet 5.6 sont sortis, au même prix qu'avant."],
      ['2026-12-22', 3, 'The US House voted 331 to 0 to keep top AI chips out of China. Not one vote against!', "La Chambre américaine a voté 331 contre 0 pour bloquer les meilleures puces IA vers la Chine. Pas une voix contre !"],
      ['2026-12-22', 4, 'Someone had AI agents try 10,643 real job tasks. Other AIs graded them, so... pinch of salt.', "Quelqu'un a fait faire 10 643 vraies tâches de bureau à des agents IA. Notées par d'autres IA, donc... prudence."]];
    let sky = null;
    fetch('https://api.open-meteo.com/v1/forecast?latitude=48.79&longitude=2.36&current=temperature_2m,weather_code&timezone=Europe%2FParis').then(r => r.json()).then(j => { sky = j.current; }).catch(() => {});
    const weather = (fr) => { if (!sky || typeof sky.temperature_2m !== 'number') return null; const c = sky.weather_code, t = Math.round(sky.temperature_2m) + '°C';
      if (c >= 95) return [1, fr ? `De l'orage. ${t}. On continue.` : `Thunder. ${t}. Keep working.`];
      if (c >= 71 && c <= 77 || c === 85 || c === 86) return [0, fr ? `Il neige à Villejuif ! ${t} !` : `It's snowing in Villejuif! ${t}!`];
      if (c >= 51) return [2, fr ? `...il pleut. ${t}. Heureusement que j'ai mon casque.` : `...it's raining. ${t}. Good thing I have my hard hat.`];
      if (c === 45 || c === 48) return [2, fr ? `...il y a tellement de brouillard que je ne vois plus la troisième place.` : `...so foggy I can't even see third place.`];
      if (c >= 1) return [4, fr ? `Ciel gris, ${t}. Parfait pour construire.` : `Grey sky, ${t}. Perfect building weather.`];
      return [0, fr ? `Grand ciel bleu sur Villejuif. ${t}.` : `Clear sky over Villejuif. ${t}.`]; };
    function lines() {
      const fr = document.documentElement.lang === 'fr', ph = sitePhase(), m = mins(), i = Math.min(2, Math.floor(goal / N)), pc = Math.floor((goal - i * N) / N * 100);
      const place = fr ? ['La troisième place', 'La deuxième place', 'La première place'][i] : ['Third place', 'Second place', 'First place'][i], days = Math.ceil((Date.parse('2027-01-30T09:00:00+01:00') - now()) / DAY);
      const L2 = (en, frx) => fr ? frx : en, out = [];
      const add = (k, en, frx) => out.push([k, L2(en, frx)]);
      if (ph === 'lunch') {
        add(4, 'Pizza? Again? ...Yes please.', 'Pizza ? Encore ? ...Oui, merci.'); add(0, 'This pizza is a 10 out of 10.', 'Cette pizza, c\'est 10 sur 10.'); add(3, 'Back to the trophies at 13:30, everyone.', 'Reprise des trophées à 13h30, tout le monde.');
        add(1, 'Mmm. Now we can talk.', 'Mmm. Là, on peut parler.'); add(2, '...can I have the last slice?', '...je peux prendre la dernière part ?'); add(0, 'At the hackathon, lunch is free for everyone too!', 'Au hackathon aussi, le déjeuner est offert à tout le monde !');
        add(4, 'Who brought the speaker? Put something we can all dance to.', 'Qui a ramené l\'enceinte ? Mets un truc sur lequel on peut tous danser.');
        return out;
      }
      if (done) {
        add(3, 'All three trophies, finished on time!', 'Les trois trophées, finis à l\'heure !'); add(0, 'Good luck to every team!', 'Bonne chance à toutes les équipes !'); add(4, 'Best job we ever had.', 'Le meilleur chantier de notre vie.'); add(2, '...I polished first place twice.', '...j\'ai fait briller la première place deux fois.'); add(1, 'Don\'t touch them. Fingerprints.', 'On ne touche pas. Les traces de doigts.');
        return out;
      }
      add(3, `${place} is ${pc}% done. Keep it coming!`, `${place} est à ${pc} %. On continue !`);
      add(3, 'We finish on 30 January at noon. Not a minute later.', 'On finit le 30 janvier à midi. Pas une minute de plus.');
      if (days > 0) add(3, `${days} days until the hackathon. Teams of 3 or 4, remember.`, `Plus que ${days} jours avant le hackathon. Équipes de 3 ou 4, n'oubliez pas.`);
      add(3, 'The judges give 30% for technical execution. So build it properly.', 'Le jury donne 30 % pour l\'exécution technique. Alors on construit proprement.');
      add(1, 'Shh. I\'m counting blocks.', 'Chut. Je compte les blocs.'); add(1, 'I work better in silence. Or with jazz. Quiet jazz.', 'Je travaille mieux en silence. Ou avec du jazz. Du jazz calme.');
      add(1, 'Demos are 3 minutes, then 2 minutes of questions. Practise.', 'Les démos durent 3 minutes, puis 2 minutes de questions. Entraînez-vous.');
      add(0, 'Free Lovable and Google Cloud credits for every team on the 30th!', 'Des crédits Lovable et Google Cloud offerts à chaque équipe le 30 !');
      add(0, 'Fun fact: the April hackathon got through 13 large pizzas.', 'Le savais-tu ? Le hackathon d\'avril a englouti 13 grandes pizzas.');
      add(0, 'Who put on Afrobeats? Keep it on!', 'Qui a mis de l\'afrobeat ? On garde !');
      add(0, 'Tech Club meets every Thursday at 13:00. Bring your check-in code!', 'Le Tech Club se retrouve chaque jeudi à 13h. N\'oublie pas ton code de check-in !');
      add(2, '...I started one of the 29 Google learning paths.', '...j\'ai commencé un des 29 parcours Google.');
      add(2, '...they\'re free until July, if you register.', '...ils sont gratuits jusqu\'en juillet, si tu t\'inscris.');
      add(2, '...I like it when it\'s quiet like this.', '...j\'aime bien quand c\'est calme comme ça.');
      add(4, 'On your own? You find a team at the start. That\'s how I met this lot.', 'Tout seul ? On trouve son équipe au début. C\'est comme ça que je les ai rencontrés.');
      add(4, 'Last April the winning team took home €500. Just saying.', 'En avril, l\'équipe gagnante est repartie avec 500 €. Je dis ça...');
      add(4, 'Who keeps playing lo-fi? We\'re building, not napping!', 'Qui met du lo-fi en boucle ? On construit, on ne fait pas la sieste !');
      if (m < 600) add(3, 'Morning, everyone. Coffee first, then blocks.', 'Bonjour à tous. Le café d\'abord, les blocs ensuite.');
      if (m >= 1005 && m < 1050) add(0, 'Look at the sky! The sun goes down early in January.', 'Regarde le ciel ! Le soleil se couche tôt en janvier.');
      const wx = weather(fr); if (wx) { out.push(wx); out.push(wx); }
      for (const [d, k, en, frx] of NEWS) { const age = (now() - Date.parse(d + 'T12:00:00+01:00')) / DAY; if (age >= 0 && age < 14) add(k, en, frx); }
      return out;
    }
    let talkT = 0, typing = 0, lastWho = -1; const recent = [];
    function talk() {
      clearTimeout(talkT); clearInterval(typing); const fr = document.documentElement.lang === 'fr', ph = sitePhase();
      if (ph === 'night') { const s = done ? (fr ? '<b>Tout est calme.</b> Les trophées sont prêts et l\'équipe est rentrée dormir.' : '<b>All quiet.</b> The trophies are ready and the crew has gone home to sleep.') : fr ? '<b>Tout est calme sur le chantier.</b> L\'équipe est rentrée. Retour à 9h.' : '<b>All quiet on the site.</b> The crew has gone home. They\'re back at 9:00.';
        cap.innerHTML = s; talkT = setTimeout(talk, 60000); return; }
      const here = S.crew.filter(w => !w.hidden).map(w => w.kind), pool = lines().filter(([k, t]) => here.includes(k) && k !== lastWho && !recent.includes(t));
      if (!pool.length && recent.length) { recent.length = 0; lastWho = -1; return talk(); }
      if (!pool.length) { cap.innerHTML = ''; talkT = setTimeout(talk, 4000); return; }
      const [k, text] = pick(pool), w = S.crew.find(o => o.kind === k); lastWho = k; recent.push(text); if (recent.length > 9) recent.shift();
      if (w && !w.say) { w.say = '…'; setTimeout(() => { if (w.say === '…') w.say = ''; }, 2600); }
      const head = `<b style="color:${COL[k]}">${NAME[k]}</b> `; let n = 0; cap.innerHTML = head;
      typing = setInterval(() => { n = Math.min(text.length, n + 2); cap.innerHTML = head + text.slice(0, n).replace(/</g, '&lt;'); if (n >= text.length) clearInterval(typing); }, still.matches ? 0 : 28);
      talkT = setTimeout(talk, 4200 + text.length * 45);
    }
    const say = () => { const fr = document.documentElement.lang === 'fr'; btn.textContent = paused ? (fr ? 'Relancer' : 'Play') : 'Pause'; };
    cv.setAttribute('aria-label', 'The Tech Club crew building the three hackathon trophies');
    let paused = still.matches, near = false; const sync = () => S.run(!paused && near && !document.hidden);
    S.size();
    const ROLE = { 3: boss, 1: builder, 0: carrier, 2: carrier, 4: helper };
    [[3, 0], [1, 0], [0, .1], [2, S.W > 640 ? .97 : 0], [4, 0]].forEach(([kind, first]) => S.add(kind, { kind, role: ROLE[kind], first, fresh: true, hidden: phase(kind) === 'off', x: -40 }, day));
    if (still.matches) { let n = 60; while (n--) S.tick(.05); }
    say(); talk(); S.paint(); addEventListener('resize', () => { S.size(); for (const w of S.crew) if (!w.y0) w.y = G(); S.paint(); });
    new IntersectionObserver(e => { near = e[0].isIntersecting; sync(); }, { rootMargin: '80px' }).observe(cv); document.addEventListener('visibilitychange', sync);
    new MutationObserver(() => { say(); talk(); }).observe(document.documentElement, { attributeFilter: ['lang'] }); btn.addEventListener('click', () => { paused = !paused; say(); sync(); });
    setInterval(() => { if (isDone() && !done) { done = true; goal = seen = N * 3; fly = null; pile = 0; } else if (!done) goal = Math.max(goal, built()); say(); }, 20000);
    // say hello: each answers in their own way
    function poke(w) {
      const eating = w.pose === 'sit', text = (eating ? lg().eat : lg().work)[w.kind]; clearTimeout(w.pt); w.say = text;
      if (w.kind === 1 && !eating) {}                                  // the builder doesn't even look up
      else if (w.kind === 2) w.face = -w.face;                         // the shy one looks away
      else if (w.kind === 4 && !eating) { w.hop = 1; setTimeout(() => { w.hop = 1; }, 560); }
      else { w.wave = true; if (w.kind === 0 && !eating) w.hop = 1; }
      w.pt = setTimeout(() => { w.wave = false; if (w.say === text) w.say = ''; }, 1800);
    }
    cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / S.k, y = (e.clientY - r.top) / S.k; for (const w of S.crew) if (!w.hidden && Math.abs(w.x - x) < 20 && y < w.y + 8 && y > w.y - 52) poke(w); });
    document.fonts?.ready.then(S.paint);
  }

  /* ---------- the photo page: they jump down onto the steps and celebrate ---------- */
  function party(cv, spots) {
    const S = stage(cv, r => r.height / 620); S.draw = () => { S.crew.forEach(w => body(S.g, w, S.t)); S.dots(); }; S.size();
    spots.forEach((p, i) => S.add(i % 5, {}, function* (w) { const X = p.x / S.k, Y = p.y / S.k; w.x = X; w.face = p.face; w.y0 = 1; w.y = still.matches ? Y : -60; w.wave = true;
      if (!still.matches) { yield* S.rest(w, p.after); let v = 0; while (w.y < Y) { v += 1500 * S.dt; w.y = Math.min(Y, w.y + v * S.dt); yield; } S.puff(X, Y, '#bbb', 8); } w.y0 = 0; yield* S.jump(w, 2); w.wave = false;
      for (;;) { yield* S.rest(w, rnd(.5, 2.4)); const d = Math.random(); if (d < .4) yield* S.love(w); else if (d < .7) { w.wave = true; yield* S.jump(w, 2); w.wave = false; } else { w.tool = 'brush'; w.busy = true; yield* S.rest(w, 1.8); w.busy = false; w.tool = ''; } } }));
    if (still.matches) { S.tick(.02); S.paint(); } else S.run(true);
  }
  window.PAWCrew = { workshop, party };
  const box = document.getElementById('crew'); if (box) workshop(box);
})();
