/* The little crew that builds the three hackathon trophies.
   PAWCrew.workshop(box): the building site at the bottom of /put-ai-to-work. Progress follows the real clock:
   third place first, then second, then first, all finished on 30 January 2027 at noon (Paris). After that the
   crew is out eating and drops by to admire the result. ?now=2027-01-12T10:00 shows any other moment.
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
  const built = () => clamp(Math.floor((now() - T0) / (T1 - T0) * N * 3), 1, N * 3), isDone = () => now() >= T1;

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
  function body(g, w, t) {
    const k = w.k, moving = w.pose === 'walk', cl = w.pose === 'climb', s = Math.sin(w.step), bob = moving ? Math.abs(Math.cos(w.step)) * 1.6 : Math.sin(t * 2.4 + w.id) * .5, hop = w.hop > 0 ? Math.sin(w.hop * Math.PI) * 13 : 0, leg = 6;
    g.save(); g.translate(w.x, w.y - hop); if (!hop && !w.y0) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, .6, k.w, 2, 0, 0, TAU); g.fill(); }
    g.scale(w.face * 1.16, 1.16); g.rotate(w.lean || 0); g.lineCap = 'round'; g.strokeStyle = k.c; g.lineWidth = 3.6;
    for (const d of [-1, 1]) { const f = cl ? 0 : moving ? d * s * 5 : 0, up = cl ? Math.max(0, d * s) * 5 : moving ? Math.max(0, d * Math.cos(w.step)) * 3 : 0; g.beginPath(); g.moveTo(d * k.w * .42, -leg - 2); g.lineTo(d * k.w * .42 + f, -1.8 - up); g.stroke(); }
    g.translate(0, -leg - bob); const H = k.h, W = k.w, up = w.up ? -2.6 : 0;
    // the arm behind, the body, a lighter belly
    const arm = (x, y, a, b) => { g.strokeStyle = k.c; g.lineWidth = 3.2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + a) / 2 + 2, (y + b) / 2 + 3, a, b); g.stroke(); };
    if (w.load) arm(-W * .8, -H * .45, -8, -H - 9); else if (cl) arm(-W * .7, -H * .5, 5, -H * .7 - s * 6); else arm(-W * .85, -H * .45, -W - 3 + (moving ? s * 3 : 0), -H * .18);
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
    if (w.load) { arm(W * .8, -H * .45, 8, -H - 9); block(g, 0, -H - (k.eyes === 'stalks' ? 21 : 19), w.load, 22, 10); }
    else { const wave = w.wave ? Math.sin(t * 13) * 4 : 0, hx = w.wave ? W + 5 + wave : W + 4 + (cl ? 0 : moving ? -s * 3 : 0), hy = w.wave ? -H - 3 : cl ? -H * .75 + s * 6 : -H * .32 - (w.busy ? 3 : 0); arm(W * .8, -H * .42, hx, hy); if (w.tool && !w.wave) { g.save(); g.translate(hx, hy); item(g, w.tool, t, w.busy); g.restore(); } }
    g.restore();
    if (w.say) { g.fillStyle = '#fff'; const y = w.y - H * 1.16 - 36 - hop; g.beginPath(); g.roundRect(w.x - 8, y - 9, 16, 16, 6); g.moveTo(w.x - 3, y + 6); g.lineTo(w.x, y + 11); g.lineTo(w.x + 3, y + 6); g.fill(); g.fillStyle = w.say === '♥' ? RED : INK; g.font = '700 11px "Google Sans", Figtree, sans-serif'; g.textAlign = 'center'; g.fillText(w.say, w.x, y + 3); }
  }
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
  function workshop(box) {
    const cv = box.querySelector('canvas'), cap = box.querySelector('[data-crew-text]'), btn = box.querySelector('button'), G = () => S.H - 16;
    const S = stage(cv, r => Math.min(r.height / 262, r.width / 474)), g = S.g;
    let done = isDone(), goal = done ? N * 3 : built(), seen = done ? goal : Math.max(Math.min(goal, 2), goal - 4), pile = 0, fly = null, ladder = null;
    const site = (p) => ({ p, x: S.W / 2 + { 2: -1, 1: 0, 3: 1 }[p] * Math.min(236, (S.W - 162) / 2), s: p === 1 ? (S.W > 640 ? 1.18 : .98) : S.W > 640 ? .96 : .84 });
    const at = (n) => { const i = Math.min(2, Math.floor(n / N)), c = CELLS[n >= N * 3 ? N - 1 : n - i * N], z = site(ORDER[i]); return { ...z, r: c[0], cx: z.x + ((c[1] + .5) * CW - TW / 2) * z.s, cy: G() - (c[0] + .5) * RH * z.s, h: c[0] * RH * z.s }; };
    const spot = () => at(Math.min(seen, N * 3 - 1)), ready = () => ORDER.slice(0, Math.floor(seen / N)), deck = () => { const h = spot().h; return h < 26 ? 0 : h - 12; }, off = () => Math.random() < .5 ? -34 : S.W + 34;

    function* carrier(w, first) {
      if (first) { w.x = S.W * first; w.y = G(); w.load = HUE[spot().p]; } else { w.x = off(); w.y = G(); yield* S.rest(w, rnd(1.5, 5)); }
      for (;;) {
        w.y = G(); w.y0 = 0; w.load = HUE[spot().p];
        // now and then somebody trips and has to pick the block up again
        if (Math.random() < .3) { const half = w.x + (spot().x - w.x) * rnd(.35, .6); yield* S.go(w, half); w.lean = .5; w.hop = .6; const c = w.load; w.load = ''; w.drop = { x: w.x + w.face * 20, c }; S.puff(w.x + w.face * 20, G(), '#777', 7); yield* S.rest(w, .35); w.lean = 0; w.say = '?'; yield* S.rest(w, .9); w.say = ''; yield* S.go(w, w.drop.x); w.drop = null; w.load = c; yield* S.rest(w, .25); }
        const foot = () => spot().x - 74 * spot().s; yield* S.go(w, foot);
        while (ladder && ladder !== w) { w.up = true; yield* S.rest(w, .3); } w.up = false; ladder = w; yield* S.go(w, foot); w.face = 1;
        if (seen < goal) { const h = spot().h; yield* S.climb(w, G() - Math.max(0, h - 16)); w.face = 1; yield* S.rest(w, .35); const to = spot(); fly = { c: w.load, x: w.x, y: w.y - 40, to, u: 0 }; w.load = ''; while (fly.u < 1) { fly.u = Math.min(1, fly.u + S.dt * 1.9); yield; } fly = null; seen++; S.puff(to.cx, to.cy, HUE[to.p], 9); yield* S.jump(w); yield* S.climb(w, G()); }
        else { w.load = ''; pile = pile >= 5 ? 1 : pile + 1; S.puff(w.x - 16, G(), '#777', 5); yield* S.rest(w, .4); }   // today's blocks are all in: this one is for later
        w.y0 = 0; ladder = null; if (Math.random() < .4) { w.say = '!'; yield* S.rest(w, .6); w.say = ''; }
        w.v = rnd(.9, 1.5); yield* S.go(w, off(), 60); yield* S.rest(w, rnd(1, 5)); if (isDone()) return yield* guest(w, 3);
      }
    }
    function* builder(w) {
      w.tool = 'hammer'; w.x = spot().x + 20; w.y = G() - deck(); let level = deck();
      for (;;) {
        if (isDone()) { w.y = G(); w.y0 = 0; yield* S.go(w, off()); return yield* guest(w, 8); }
        const z = spot(); if (Math.abs(z.x - w.x) > 100) { yield* S.climb(w, G()); w.y0 = 0; level = 0; yield* S.go(w, z.x + 30); }
        if (deck() !== level) { level = deck(); yield* S.climb(w, G() - level); } w.y0 = level ? 1 : 0;
        yield* S.go(w, z.x + rnd(-38, 62) * z.s, 34); w.face = Math.random() < .5 ? 1 : -1; w.busy = true;
        for (let n = rnd(3, 7) | 0; n--;) { yield* S.rest(w, .57); S.puff(w.x + w.face * 22, w.y - 14, YEL, 4, 50); } w.busy = false; yield* S.rest(w, rnd(.4, 1.4));
      }
    }
    function* boss(w) {
      w.tool = 'board'; w.x = spot().x + 104 * spot().s; w.y = G();
      for (;;) {
        w.face = Math.sign(spot().x - w.x) || 1; w.up = true; yield* S.rest(w, rnd(1.5, 3)); w.say = pick(['!', '?', '!']); w.wave = true; yield* S.rest(w, 1); w.wave = false; w.say = ''; w.up = false;
        const r = ready(); if (r.length && Math.random() < .5) { yield* S.go(w, site(pick(r)).x + 66); w.face = -1; yield* S.love(w); }
        if (Math.random() < .25) { yield* S.go(w, off(), 58); yield* S.rest(w, rnd(2, 6)); } if (isDone()) { yield* S.go(w, off()); return yield* guest(w, 5); }
        yield* S.go(w, () => spot().x + 98 * spot().s);
      }
    }
    function* helper(w) {
      w.y = G(); w.x = S.W * .2;
      for (;;) {
        const r = ready(); w.tool = r.length && Math.random() < .6 ? 'brush' : pick(['wrench', 'saw', 'wrench']);
        if (w.tool === 'brush') { const z = site(pick(r)); yield* S.go(w, z.x + pick([-1, 1]) * 48 * z.s); w.face = Math.sign(z.x - w.x); w.busy = true; for (let n = 4; n--;) { yield* S.rest(w, .7); S.puff(w.x + w.face * 18, w.y - 20, '#fff', 2, 40); } w.busy = false; yield* S.love(w); }
        else { yield* S.go(w, spot().x + rnd(-120, -96) * spot().s, 52); w.face = 1; w.up = true; yield* S.rest(w, 1); w.up = false; yield* S.jump(w); }
        yield* S.go(w, off(), 62); if (isDone()) return yield* guest(w, 10); yield* S.rest(w, rnd(1.5, 5));
      }
    }
    // the work is done: they are out eating, and drop by to look at it
    function* guest(w, after) {
      w.load = ''; w.busy = false; w.x = off(); w.y = G(); yield* S.rest(w, after);
      for (;;) { w.tool = Math.random() < .75 ? 'pizza' : ''; const z = site(pick([1, 1, 2, 3])), d = w.x < z.x ? -1 : 1; yield* S.go(w, z.x + d * rnd(58, 92) * z.s); w.face = -d; yield* S.love(w); if (Math.random() < .5) { w.wave = true; yield* S.rest(w, 1.2); w.wave = false; } yield* S.go(w, off(), 50); w.x = off(); yield* S.rest(w, rnd(7, 20)); }
    }

    S.draw = () => {
      const y = G(), z = spot(); g.fillStyle = '#343434'; g.fillRect(0, y, S.W, 2);
      ORDER.forEach((p, i) => { const q = site(p), n = clamp(seen - i * N, 0, N); g.save(); g.translate(q.x, y); g.scale(q.s, q.s);
        if (n < N) { g.globalAlpha = .75; cup(g, p, true); g.globalAlpha = 1; g.beginPath(); for (let c = 0; c < n; c++) g.rect(CELLS[c][1] * CW - TW / 2 - .3, -(CELLS[c][0] + 1) * RH - .3, CW + .6, RH + .6); g.clip(); }
        if (n) cup(g, p);
        if (n && n < N) { g.strokeStyle = 'rgba(28,28,28,.35)'; g.lineWidth = .8; g.beginPath(); for (let c = 0; c < n; c++) g.rect(CELLS[c][1] * CW - TW / 2, -(CELLS[c][0] + 1) * RH, CW, RH); g.stroke(); }
        g.restore();
        if (n === N) { const u = (S.t * .5 + i * .8) % 3; if (u < .5 && !still.matches) { const r = Math.sin(u * TAU) * 7, X = q.x - 34 * q.s, Y = y - 138 * q.s; g.fillStyle = '#fff'; g.beginPath(); for (let a = 0; a < 8; a++) { const R = a % 2 ? r * .28 : r; g.lineTo(X + Math.cos(a * TAU / 8) * R, Y + Math.sin(a * TAU / 8) * R); } g.fill(); } } });
      if (!done) {
        const d = deck(), L = z.x - 74 * z.s, a = z.x - 88 * z.s, b = z.x + 88 * z.s; g.lineCap = 'round';
        if (d) { g.strokeStyle = '#6b6b6b'; g.lineWidth = 2.4; g.beginPath(); for (const x of [a, b]) { g.moveTo(x, y); g.lineTo(x, y - d - 30); } g.stroke(); g.strokeStyle = '#a77b4b'; g.lineWidth = 4; g.beginPath(); g.moveTo(a - 5, y - d + 2); g.lineTo(b + 5, y - d + 2); g.stroke(); }
        const up = Math.max(30, z.h + 14); g.strokeStyle = '#d9a860'; g.lineWidth = 2.4; g.beginPath(); for (const x of [-7, 7]) { g.moveTo(L + x, y); g.lineTo(L + x, y - up); } for (let h = 7; h < up; h += 9) { g.moveTo(L - 7, y - h); g.lineTo(L + 7, y - h); } g.stroke();
        for (let i = 0; i < pile; i++) block(g, L - 24 - (i % 3) * 23 + (i > 2 ? -11 : 0), y - 5 - (i > 2 ? 10.5 : 0), HUE[z.p], 22, 10);
      }
      for (const w of S.crew) if (w.drop) block(g, w.drop.x, y - 5, w.drop.c, 22, 10);
      [...S.crew].sort((a, b) => a.y - b.y).forEach(w => body(g, w, S.t));
      if (fly) { const u = fly.u; block(g, fly.x + (fly.to.cx - fly.x) * u, fly.y + (fly.to.cy - fly.y) * u - Math.sin(u * Math.PI) * 22, fly.c, 22 + (CW * fly.to.s - 22) * u, 10 + (RH * fly.to.s - 10) * u); }
      S.dots();
    };
    const say = () => { const fr = document.documentElement.lang === 'fr', i = Math.min(2, Math.floor(goal / N)), pc = Math.floor((goal - i * N) / N * 100), nm = fr ? ['troisième place', 'deuxième place', 'première place'][i] : ['third place', 'second place', 'first place'][i];
      const s = done ? (fr ? '<b>Les trophées sont prêts.</b> L\'équipe est partie manger, mais elle repasse les admirer.' : '<b>The trophies are ready.</b> The crew is out eating, but they keep coming back to admire them.') : fr ? `<b>L'équipe construit vos trophées.</b> En ce moment : ${nm}, ${pc} %. Fin des travaux le 30 janvier à midi.` : `<b>The crew is building your trophies.</b> Right now: ${nm}, ${pc}%. They finish on 30 January at noon.`;
      if (cap.innerHTML !== s) { cap.innerHTML = s; cv.setAttribute('aria-label', cap.textContent); } btn.textContent = paused ? (fr ? 'Relancer' : 'Play') : 'Pause'; };
    let paused = still.matches, near = false; const sync = () => S.run(!paused && near && !document.hidden);
    S.size();
    if (done) { S.add(1, {}, w => guest(w, 1)); S.add(0, {}, w => guest(w, 2.2)); S.add(2, {}, w => guest(w, 9)); S.add(3, {}, w => guest(w, 14)); S.add(4, {}, w => guest(w, 20)); }
    else { S.add(3, {}, boss); S.add(1, {}, builder); S.add(0, {}, w => carrier(w, .1)); S.add(2, {}, w => carrier(w, S.W > 640 ? .97 : 0)); S.add(4, {}, helper); }
    if (still.matches) { let n = done ? 260 : 60; while (n--) S.tick(.05); }
    say(); S.paint(); addEventListener('resize', () => { S.size(); for (const w of S.crew) if (!w.y0) w.y = G(); S.paint(); });
    new IntersectionObserver(e => { near = e[0].isIntersecting; sync(); }, { rootMargin: '80px' }).observe(cv); document.addEventListener('visibilitychange', sync);
    new MutationObserver(say).observe(document.documentElement, { attributeFilter: ['lang'] }); btn.addEventListener('click', () => { paused = !paused; say(); sync(); });
    setInterval(() => { if (isDone() && !done) { done = true; goal = seen = N * 3; fly = null; pile = 0; } else if (!done) goal = Math.max(goal, built()); say(); }, 20000);
    // say hello and they wave back
    cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / S.k, y = (e.clientY - r.top) / S.k; for (const w of S.crew) if (Math.abs(w.x - x) < 20 && y < w.y + 8 && y > w.y - 52) { w.hop = 1; w.wave = true; w.say = '♥'; setTimeout(() => { w.wave = false; w.say = ''; }, 1300); } });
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
