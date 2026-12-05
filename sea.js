/* deep sea under the nebula: starts just below "SIGNAL NOISE 88Hz" and runs to the bottom.
   dark water, fine drifting specks, glowing cyan line-drawn fish, x-ray jellyfish,
   and a slow school of pale sharks far down in the black. */
(() => {
  const abyss = document.getElementById('abyss'), nebula = document.getElementById('nebula');
  if (!abyss || !nebula) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas'); cv.className = 'sea'; cv.setAttribute('aria-hidden', 'true');
  abyss.prepend(cv);
  const g = cv.getContext('2d');
  const CY = '#46f0dc', CY2 = '#7ff7ff', GOLD = '#f2d36b';
  let W = 0, H = 0, TOP = 0, dpr = 1, seeded = 0, CH = 0, off = 0;
  const vis = (y, m) => y > off - m && y < off + CH + m;
  let rnd = Math.random;
  const R = (a, b) => a + rnd() * (b - a);
  let specks = [], sparks = [], fish = [], jellies = [], sharks = [], bubbles = [], nextBubble = 0;
  // one small bubble somewhere, rising a little way before it fades
  const oneBubble = () => { const y = Y(R(.12, .98)); return { x: R(0, W), y, v: R(.25, .55), r: R(1.5, 4), w: R(0, 6), top: y - R(120, 380), age: 0 }; };
  // a glassy bubble: faint body, bright rim, a small highlight up and to the left
  function bubble(b, a){
    const { x, y, r } = b;
    g.save(); g.globalAlpha = a;
    g.fillStyle = 'rgba(130,225,250,.08)'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(170,240,255,.6)'; g.lineWidth = r > 4 ? 1.2 : .9; g.stroke();
    if (r > 2.2){ g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = Math.max(1, r * .18); g.beginPath(); g.arc(x, y, r * .62, Math.PI * 1.08, Math.PI * 1.42); g.stroke(); }
    g.restore();
  }

  function size(){
    TOP = Math.round(nebula.offsetHeight * .14);                 // reach up into the nebula, below SIGNAL NOISE
    W = abyss.clientWidth; H = abyss.offsetHeight + TOP;
    dpr = Math.min(1.5, devicePixelRatio || 1);
    CH = Math.min(H, innerHeight + 40);
    cv.style.height = CH + 'px';
    cv.width = Math.round(W * dpr); cv.height = Math.round(CH * dpr);
    follow();
    if (seeded !== W) populate();
  }
  // keep the screen-sized canvas over the part of the sea that is in view
  function follow(){
    const seaTop = abyss.getBoundingClientRect().top - TOP;
    off = Math.max(0, Math.min(H - CH, -seaTop - 20));
    cv.style.transform = `translateY(${off - TOP}px)`;
    g.setTransform(dpr, 0, 0, dpr, 0, -off * dpr);
  }
  // y in 0..1 of the whole sea; 0 = where space ends
  const Y = f => f * H;
  function populate(){
    seeded = W; let s = 4242; rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    specks = Array.from({ length: Math.round(W * H / 2600) }, () => ({ x: R(0, W), y: R(0, H), v: R(.04, .22), z: rnd(), w: R(0, 6) }));
    sparks = Array.from({ length: Math.max(12, Math.round(W / 70)) }, () => ({ x: R(0, W), y: Y(R(.15, .95)), r: R(4, 9), c: rnd() < .25 ? GOLD : (rnd() < .5 ? CY2 : '#ffffff'), t: R(0, 6) }));
    bubbles = Array.from({ length: 10 }, () => ({ ...oneBubble(), age: 99 }));
    const dir = () => rnd() < .5 ? 1 : -1;
    fish = [
      // long slender ones (needlefish / sardines), in loose groups
      ...Array.from({ length: 18 }, () => ({ k: 'slim', len: R(52, 88), y: Y(R(.14, .96)) })),
      ...Array.from({ length: 16 }, () => ({ k: 'small', len: R(26, 40), y: Y(R(.14, .96)) })),
      // big spotted one with scales
      ...Array.from({ length: 4 }, () => ({ k: 'big', len: R(120, 160), y: Y(R(.2, .9)) })),
      // a striped oarfish winding through
      { k: 'oar', len: R(240, 310), y: Y(R(.3, .5)) },
      { k: 'oar', len: R(240, 310), y: Y(R(.65, .9)) },
    ].map((f, i, all) => ({ ...f, y: f.k === 'oar' ? f.y : Y(.14 + .82 * (((i * 7) % all.length) + rnd()) / all.length), x: R(-100, W + 100), v: (f.k === 'big' || f.k === 'oar' ? R(.12, .22) : R(.2, .5)) * dir(), ph: R(0, 6), bob: R(0, 6) }));
    jellies = Array.from({ length: 10 }, (_, i) => ({ x: R(.08, .92) * W, y: Y(R(.25, .95)), r: [46, 30, 22, 36, 18, 40, 26, 20, 32, 16][i] * (W < 600 ? .7 : 1), ph: R(0, 6), v: R(.05, .14) }));
    sharks = Array.from({ length: 16 }, () => ({ a: R(0, Math.PI * 2), rr: R(.15, 1), sz: R(.45, 1), sp: R(.00012, .00025) * (rnd() < .85 ? 1 : -1), ph: R(0, 6) }))
      .sort((a, b) => a.sz - b.sz);
  }

  /* ---- drawing helpers ---- */
  function backdrop(){
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, 'rgba(2,10,24,0)');
    bg.addColorStop(.04, 'rgba(2,12,28,.2)');
    bg.addColorStop(.08, 'rgba(3,15,34,.48)');
    bg.addColorStop(.12, 'rgba(4,18,40,.78)');
    bg.addColorStop(.16, '#04142c');
    bg.addColorStop(.3, '#04152e');
    bg.addColorStop(.42, '#031024');
    bg.addColorStop(.5, '#020a18');
    bg.addColorStop(.57, '#01050d');
    bg.addColorStop(.63, '#000205');
    bg.addColorStop(.67, '#000');
    bg.addColorStop(1, '#000');
    g.fillStyle = bg; g.fillRect(0, off, W, CH);
    // a faint cold haze in the middle of the water, nothing coming from above
    const hz = g.createRadialGradient(W * .5, Y(.3), 0, W * .5, Y(.3), Math.max(W, H) * .3);
    hz.addColorStop(0, 'rgba(20,70,110,.16)'); hz.addColorStop(1, 'rgba(20,70,110,0)');
    g.fillStyle = hz; g.fillRect(0, off, W, CH);
  }
  // a fish drawn as a glowing outline; local x runs tail(-L/2) -> nose(+L/2)
  function lineFish(f, t){
    const L = f.len, dir = f.v < 0 ? -1 : 1;
    const hw = { slim: .09, small: .16, big: .27, oar: .05 }[f.k] * L;
    const wave = { slim: .06, small: .08, big: .03, oar: .1 }[f.k] * L, k = f.k === 'oar' ? 3 : 1.4;
    const y0 = f.y + Math.sin(t / 2200 + f.bob) * 10;
    const sway = x => Math.sin(k * Math.PI * (x / L) * 2 - t / (f.k === 'big' ? 700 : 380) + f.ph) * wave * Math.pow((L / 2 - x) / L, 1.3);
    const half = x => { const u = (x + L / 2) / L; return hw * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.04)), f.k === 'oar' ? .4 : .75); };
    const P = (x, y) => [f.x + dir * x, y0 + y];
    const N = f.k === 'oar' ? 40 : 18, top = [], bot = [];
    for (let i = 0; i <= N; i++){ const x = -L / 2 + L * i / N, c = sway(x), h = half(x); top.push(P(x, c - h)); bot.push(P(x, c + h)); }
    g.save();
    const A = f.k === 'oar' ? .75 : .9;
    g.beginPath(); top.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); for (let i = bot.length - 1; i >= 0; i--) g.lineTo(...bot[i]);
    g.strokeStyle = CY; g.globalAlpha = A * .16; g.lineWidth = 6; g.stroke();
    g.globalAlpha = A; g.lineWidth = f.k === 'small' ? 1.2 : 1.5; g.stroke();
    // tail fin
    const tx = -L / 2, tc = sway(tx), tf = f.k === 'oar' ? hw * 2.5 : Math.min(hw * 1.9, L * .17);
    const [ax, ay] = P(tx, tc), [b1x, b1y] = P(tx - tf * .9, tc - tf), [b2x, b2y] = P(tx - tf * .9, tc + tf), [mx, my] = P(tx - tf * .45, tc);
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(b1x, b1y); g.lineTo(mx, my); g.lineTo(b2x, b2y); g.closePath(); g.stroke();
    g.lineWidth = 1;
    // fin rays on the tail
    for (let j = 1; j < 4; j++){ const [px, py] = P(tx - tf * .2 * j, tc - tf * .25 * j), [qx, qy] = P(tx - tf * .2 * j, tc + tf * .25 * j); g.beginPath(); g.moveTo(ax, ay); g.lineTo(px, py); g.moveTo(ax, ay); g.lineTo(qx, qy); g.stroke(); }
    // dorsal and belly fins
    const fin = (x0, len, side) => { const c = sway(x0), h = half(x0) * side; const [sx, sy] = P(x0, c + h), [ex, ey] = P(x0 - len, sway(x0 - len) + half(x0 - len) * side), [px, py] = P(x0 - len * .8, c + h + side * len * .5);
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(px, py); g.lineTo(ex, ey); g.stroke(); };
    if (f.k !== 'oar'){ fin(L * .05, L * .16, -1); fin(-L * .12, L * .12, 1); }
    // eye: a little "c"
    const [ex, ey] = P(L * .36, sway(L * .36) - hw * .2); g.beginPath(); g.arc(ex, ey, Math.max(1.6, hw * .18), dir > 0 ? -.4 : Math.PI - 2.4, dir > 0 ? 2.4 : Math.PI + .4); g.stroke();
    // body marks
    if (f.k === 'slim' || f.k === 'oar'){            // dotted lateral line / stripes
      for (let i = 3; i < N - 2; i += f.k === 'oar' ? 1 : 2){ const x = -L / 2 + L * i / N, [px, py] = P(x, sway(x));
        if (f.k === 'oar'){ const h = half(x) * .8, [a1, b1] = P(x, sway(x) - h), [a2, b2] = P(x, sway(x) + h); g.beginPath(); g.moveTo(a1, b1); g.lineTo(a2, b2); g.stroke(); }
        else { g.fillStyle = CY2; g.fillRect(px - 1, py - 1, 2, 2); } }
    }
    if (f.k === 'big'){                               // scales
      g.globalAlpha = .55;
      for (let x = -L * .3; x < L * .3; x += L * .07) for (let yy = -1; yy <= 1; yy += .5){ const h = half(x) * .7 * yy, c = sway(x); const [sx, sy] = P(x, c + h);
        g.beginPath(); g.arc(sx, sy, L * .022, dir > 0 ? Math.PI * .5 : -Math.PI * .5, dir > 0 ? Math.PI * 1.5 : Math.PI * .5); g.stroke(); }
    }
    g.restore();
  }
  // x-ray jellyfish: glowing rim, see-through body, four loops inside, trailing threads
  function jelly(j, t){
    const p = Math.sin(t / 900 + j.ph), rx = j.r * (1 + p * .06), ry = j.r * .78 * (1 - p * .06);
    const x = j.x + Math.sin(t / 4000 + j.ph) * 14, y = j.y;
    g.save(); g.globalCompositeOperation = 'lighter';
    const body = g.createRadialGradient(x, y, rx * .1, x, y, rx);
    body.addColorStop(0, 'rgba(40,170,230,.04)'); body.addColorStop(.75, 'rgba(50,190,250,.1)'); body.addColorStop(1, 'rgba(90,220,255,.32)');
    g.fillStyle = body; g.beginPath(); g.ellipse(x, y, rx, ry, 0, Math.PI, 0); g.quadraticCurveTo(x, y + ry * .35, x - rx, y); g.fill();
    g.strokeStyle = 'rgba(110,225,255,.55)'; g.lineWidth = 1.2; g.shadowColor = '#4fd8ff'; g.shadowBlur = 10; g.stroke();
    // fine frills along the rim
    g.shadowBlur = 0; g.strokeStyle = 'rgba(110,225,255,.22)'; g.lineWidth = 1;
    for (let a = Math.PI; a <= Math.PI * 2; a += .12){ const cx = x + Math.cos(a) * rx, cy = y + Math.sin(a) * ry; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 4, cy + Math.sin(a) * 4); g.stroke(); }
    // the four loops
    g.strokeStyle = 'rgba(120,235,255,.5)'; g.lineWidth = 1.4; g.shadowColor = '#4fd8ff'; g.shadowBlur = 6;
    for (let q = 0; q < 4; q++){ const a = q * Math.PI / 2 + .6 + p * .05; g.beginPath(); g.ellipse(x + Math.cos(a) * rx * .22, y - ry * .38 + Math.sin(a) * ry * .18, rx * .13, ry * .1, a, 0, Math.PI * 2); g.stroke(); }
    // threads
    g.shadowBlur = 0; g.strokeStyle = 'rgba(110,225,255,.16)'; g.lineWidth = 1;
    for (let k = -3; k <= 3; k++){ g.beginPath(); let px = x + k * rx * .22, py = y + ry * .05; g.moveTo(px, py);
      for (let s = 1; s <= 10; s++){ py += j.r * .22; px += Math.sin(t / 700 + s * .7 + k + j.ph) * 2.2; g.lineTo(px, py); } g.stroke(); }
    g.restore();
  }
  // pale sharks seen from below, circling slowly in the black
  function shark(s, t){
    const cx = W * .5, cy = Y(.86), rx = Math.min(W * .42, 520) * s.rr, ry = Y(.07) * s.rr + 20;
    const a = s.a + t * s.sp, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    const heading = Math.atan2(Math.cos(a) * ry * Math.sign(s.sp), -Math.sin(a) * rx * Math.sign(s.sp));
    const L = (W < 600 ? 80 : 135) * s.sz, sw = Math.sin(t / 500 + s.ph) * .12;
    g.save(); g.translate(x, y); g.rotate(heading);
    const al = .07 + s.sz * .22;
    const grd = g.createLinearGradient(-L / 2, 0, L / 2, 0);
    grd.addColorStop(0, `rgba(150,180,195,${al * .4})`); grd.addColorStop(.6, `rgba(190,215,225,${al})`); grd.addColorStop(1, `rgba(170,200,212,${al * .8})`);
    g.fillStyle = grd; g.beginPath();
    // seen from below: long slender body, swept-back pectoral fins, a forked tail
    g.moveTo(L * .5, 0);
    g.quadraticCurveTo(L * .44, -L * .07, L * .25, -L * .075);
    g.quadraticCurveTo(L * .12, -L * .08, L * .08, -L * .07);
    g.quadraticCurveTo(-L * .02, -L * .2, -L * .12, -L * .27);          // left fin, swept back
    g.quadraticCurveTo(-L * .06, -L * .12, -L * .04, -L * .06);
    g.quadraticCurveTo(-L * .25, -L * .045, -L * .42, -L * .02 + sw * L * .08);
    g.lineTo(-L * .58, -L * .13 + sw * L * .25);                         // upper tail lobe
    g.lineTo(-L * .5, sw * L * .1);
    g.lineTo(-L * .55, L * .08 + sw * L * .25);                          // lower tail lobe
    g.lineTo(-L * .42, L * .02 + sw * L * .08);
    g.quadraticCurveTo(-L * .25, L * .045, -L * .04, L * .06);
    g.quadraticCurveTo(-L * .06, L * .12, -L * .12, L * .27);            // right fin
    g.quadraticCurveTo(-L * .02, L * .2, L * .08, L * .07);
    g.quadraticCurveTo(L * .12, L * .08, L * .25, L * .075);
    g.quadraticCurveTo(L * .44, L * .07, L * .5, 0);
    g.fill(); g.restore();
  }
  function sparkle(s, t){
    const k = .55 + .45 * Math.sin(t / 1100 + s.t), r = s.r * k;
    g.save(); g.globalAlpha = .35 + .5 * k; g.fillStyle = s.c; g.shadowColor = s.c; g.shadowBlur = 8;
    g.beginPath(); g.moveTo(s.x, s.y - r * 1.6); g.quadraticCurveTo(s.x, s.y, s.x + r, s.y); g.quadraticCurveTo(s.x, s.y, s.x, s.y + r * 1.6);
    g.quadraticCurveTo(s.x, s.y, s.x - r, s.y); g.quadraticCurveTo(s.x, s.y, s.x, s.y - r * 1.6); g.fill(); g.restore();
  }

  function frame(t){
    if (!W) return;
    follow(); g.clearRect(0, off, W, CH);
    backdrop();
    if (vis(Y(.86), Y(.1) + 120)) sharks.forEach(s => shark(s, t));
    // fine specks drifting down
    for (const m of specks){
      m.y += still ? 0 : m.v; if (m.y > H) m.y = Y(.03);
      if (!vis(m.y, 2)) continue;
      m.x += still ? 0 : Math.sin(t / 1800 + m.w) * .1;
      const fade = Math.min(1, m.y / Y(.12));
      g.fillStyle = m.z > .92 ? `rgba(120,240,230,${.55 * fade})` : `rgba(190,215,225,${(.08 + .28 * m.z) * fade})`;
      g.fillRect(m.x, m.y, m.z > .8 ? 2 : 1, m.z > .8 ? 2 : 1);
    }
    if (!still && t > nextBubble){                     // now and then, one or two small bubbles somewhere
      bubbles.push(oneBubble()); if (rnd() < .3) { const b = oneBubble(), a = bubbles[bubbles.length - 1]; bubbles.push({ ...b, x: a.x + R(-6, 6), y: a.y + R(10, 20), top: a.top + 10 }); }
      nextBubble = t + R(500, 1400);
    }
    for (let i = bubbles.length - 1; i >= 0; i--){
      const b = bubbles[i];
      if (!still){ b.y -= b.v; b.x += Math.sin(t / 500 + b.w) * .25; b.age++; }
      if (b.y < b.top){ bubbles.splice(i, 1); continue; }
      if (!vis(b.y, 10)) continue;
      const a = Math.min(1, (b.y - b.top) / 70, b.age / 40);
      bubble(b, a * .8);
    }
    jellies.forEach(j => { if (!still){ j.y -= j.v; if (j.y < Y(.18)) j.y = Y(.98); } if (vis(j.y, j.r * 3.5)) jelly(j, t); });
    fish.forEach(f => { if (!still){ f.x += f.v; const m = f.len + 60; if (f.x > W + m) f.x = -m; if (f.x < -m) f.x = W + m; } if (vis(f.y, f.len * .4 + 20)) lineFish(f, t); });
    sparks.forEach(s => { if (vis(s.y, 20)) sparkle(s, t); });
  }
  let on = false, raf = 0;
  const run = t => { frame(t); if (on && !still) raf = requestAnimationFrame(run); };
  new IntersectionObserver(es => { const v = es.some(e => e.isIntersecting);
    if (v && !on){ on = true; raf = requestAnimationFrame(run); } else if (!v){ on = false; cancelAnimationFrame(raf); } }, { rootMargin: '300px' }).observe(abyss);
  addEventListener('resize', () => { size(); frame(performance.now()); });
  addEventListener('scroll', () => { if (still || !on) frame(performance.now()); }, { passive: true });
  addEventListener('load', () => { size(); frame(performance.now()); });
  new ResizeObserver(() => size()).observe(abyss);
  size(); frame(0);
})();
