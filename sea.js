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
  // while they chase (or swim off) the sharks are drawn here, over the whole screen, so they can follow you up out of the sea and into space
  const sky = document.createElement('canvas'); sky.setAttribute('aria-hidden', 'true');
  sky.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:4';
  document.body.appendChild(sky); const sg = sky.getContext('2d');
  const chasing = () => mode === 'follow' || mode === 'leave';
  const CY = '#46f0dc', CY2 = '#7ff7ff', GOLD = '#f2d36b';
  let W = 0, H = 0, TOP = 0, dpr = 1, seeded = 0, CH = 0, off = 0;
  const vis = (y, m) => y > off - m && y < off + CH + m;
  let rnd = Math.random;
  const R = (a, b) => a + rnd() * (b - a);
  let specks = [], sparks = [], fish = [], jellies = [], sharks = [], bubbles = [], nextBubble = 0;
  // one small bubble somewhere, rising a little way before it fades
  let deepTurn = false;
  // shark school: 'roam' (free in the deep) -> 'follow' (after a click, chase the pointer) -> 'leave' (dizzy, swim off) -> 'gone' -> back to 'roam'
  let mode = 'roam', backAt = 0, travel = [], followSince = 0, line = null;
  let ptr = null;                                   // pointer, in client coords
  const DEEP = () => ({ x0: W * .04, x1: W * .96, y0: Y(.69), y1: Y(.985) });
  const turn = (s, want, rate) => { let d = want - s.h; d = Math.atan2(Math.sin(d), Math.cos(d)); s.h += Math.max(-rate, Math.min(rate, d)); };
  const seaPt = (cx, cy) => { const r = abyss.getBoundingClientRect(); return { x: cx - r.left, y: cy - r.top + TOP }; };
  function moveSharks(t){
    const b = DEEP(), k = W < 600 ? .7 : 1;
    let tgt = null;
    if (mode === 'follow' && ptr){ const p = seaPt(ptr.x, ptr.y); tgt = { x: Math.max(0, Math.min(W, p.x)), y: p.y }; }
    let allOut = true;
    for (const s of sharks){
      const L = (W < 600 ? 80 : 135) * s.sz;
      let v = s.sp * k;
      if (mode === 'roam'){
        s.h += Math.sin(t / 2600 + s.ph) * .006 + (rnd() - .5) * .03;
        const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
        if (s.x < b.x0 || s.x > b.x1 || s.y < b.y0 || s.y > b.y1) turn(s, Math.atan2(cy - s.y + (s.oy * 60), cx - s.x + s.ox * W * .3), .035);
      } else if (mode === 'follow' && tgt){
        const tx = tgt.x + s.ox * 110, ty = tgt.y + s.oy * 70, d = Math.hypot(tx - s.x, ty - s.y);
        turn(s, Math.atan2(ty - s.y, tx - s.x), .13);
        v = Math.max(1.2, Math.min(12, d * .06)) * k;
      } else if (mode === 'leave'){
        turn(s, s.x < W / 2 ? Math.PI + s.oy * .3 : s.oy * .3, .06);
        s.lv = Math.min(6, (s.lv || 1.5) + .06); v = s.lv * k;
      }
      if (mode !== 'gone'){ s.x += Math.cos(s.h) * v; s.y += Math.sin(s.h) * v; }
      s.out = s.x < -L || s.x > W + L;
      if (!s.out) allOut = false;
    }
    if (mode === 'leave' && allOut){ mode = 'gone'; backAt = t + 14000; }
    if (mode === 'gone' && t > backAt){                       // they come back in from the sides, calmer
      for (const s of sharks){ const left = rnd() < .5; s.x = left ? -120 - R(0, 200) : W + 120 + R(0, 200); s.y = Y(R(.72, .96)); s.h = left ? R(-.3, .3) : Math.PI + R(-.3, .3); s.lv = 0; }
      mode = 'roam';
    }
  }
  function dizzy(t){
    const ss = sharks.filter(s => !s.out), n = ss.length || 1;
    const cx = ss.reduce((a, s) => a + s.x, 0) / n, cy = ss.reduce((a, s) => a + s.y, 0) / n;
    line = { x: Math.max(80, Math.min(W - 80, cx)), y: cy - 60, t0: t };
    mode = 'leave'; ptr = null; travel = [];
  }
  // just words that surface and fade, no box around them
  function monologue(t, c, dy){
    if (!line || !c) return;
    const g = c;
    const k = Math.max(0, (t - line.t0) / 1000), a = k < .5 ? k / .5 : k < 2.6 ? 1 : Math.max(0, 1 - (k - 2.6) / 1.1);
    if (k > 3.8){ line = null; return; }
    g.save(); g.globalAlpha = a * .9; g.fillStyle = '#dbeef2'; g.font = '15px "Gowun Batang", serif'; g.textAlign = 'center';
    g.fillText('어지러워, 우리끼리 놀래', line.x, line.y - k * 6); g.restore();
  }
  const oneBubble = () => { deepTurn = !deepTurn; const y = deepTurn ? Y(R(.68, .99)) : Y(R(.12, .64)); return { x: R(0, W), y, v: R(.25, .55), r: R(1.5, 4), w: R(0, 6), top: y - R(120, 380), age: 0 }; };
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
    placePoem();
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
    fish = makeFish();
    jellies = Array.from({ length: 10 }, (_, i) => ({ i, said: 0, x: R(.08, .92) * W, y: Y(R(.25, .95)), r: [46, 30, 22, 36, 18, 40, 26, 20, 32, 16][i] * (W < 600 ? .7 : 1), ph: R(0, 6), v: R(.05, .14) }));
    sharks = Array.from({ length: 16 }, () => ({ x: R(.08, .92) * W, y: Y(R(.7, .97)), h: R(0, Math.PI * 2), sp: R(.35, .75), sz: R(.45, 1), ph: R(0, 6),
      ox: R(-1, 1), oy: R(-1, 1), out: false }))
      .sort((a, b) => a.sz - b.sz);
    mode = 'roam';
  }

  function makeFish(){
    const dir = () => rnd() < .5 ? 1 : -1;
    return [
      // long slender ones (needlefish / sardines), in loose groups
      ...Array.from({ length: 18 }, () => ({ k: 'slim', len: R(52, 88), y: Y(R(.14, .96)) })),
      ...Array.from({ length: 16 }, () => ({ k: 'small', len: R(26, 40), y: Y(R(.14, .96)) })),
      // big spotted one with scales
      ...Array.from({ length: 4 }, () => ({ k: 'big', len: R(120, 160), y: Y(R(.2, .9)) })),
      // a striped oarfish winding through
      { k: 'oar', len: R(240, 310), y: Y(R(.3, .5)) },
      { k: 'oar', len: R(240, 310), y: Y(R(.65, .9)) },
    ].map((f, i, all) => ({ ...f, y: f.k === 'oar' ? f.y : Y(.14 + .82 * (((i * 7) % all.length) + rnd()) / all.length), x: R(-100, W + 100), v: (f.k === 'big' || f.k === 'oar' ? R(.12, .22) : R(.2, .5)) * dir(), ph: R(0, 6), bob: R(0, 6) }));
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
    const A = (f.k === 'oar' ? .75 : .9) * (f.fade == null ? 1 : f.fade);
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
      g.globalAlpha = .55 * (f.fade == null ? 1 : f.fade);
      for (let x = -L * .3; x < L * .3; x += L * .07) for (let yy = -1; yy <= 1; yy += .5){ const h = half(x) * .7 * yy, c = sway(x); const [sx, sy] = P(x, c + h);
        g.beginPath(); g.arc(sx, sy, L * .022, dir > 0 ? Math.PI * .5 : -Math.PI * .5, dir > 0 ? Math.PI * 1.5 : Math.PI * .5); g.stroke(); }
    }
    g.restore();
  }
  // x-ray jellyfish: glowing rim, see-through body, four loops inside, trailing threads
  // what each jellyfish says when pressed ('' or null: it says nothing); the admin can rewrite them in EDIT
  const JELLY_SAYS = [
    '방명록으로 우주를 꾸밀 수 있어', '너만의 메모를 찾아봐', '일기는 비밀 일기로도 쓸 수 있어', null,
    '경고 표지판은 두 번 눌러 봐', null, '버킷리스트 하늘에 별을 남겨 줘', '상어는 건드리지 않는 게 좋아', null, '나는 그냥 떠다니는 중이야'];
  const jellyX = (j, t) => j.x + Math.sin(t / 4000 + j.ph) * 14;
  // a pressed jellyfish's words surface above it and follow it up, then fade
  // the words' typeface is fetched ahead, so the first line never shows in a stand-in font
  if (document.fonts && document.fonts.load){ document.fonts.load('16px "Gowun Batang"', '해파리'); document.fonts.load('15px "Gowun Batang"', '해파리'); }
  function jellyTalk(j, t){
    if (!j.said) return;
    const k = Math.max(0, (t - j.said) / 1000); if (k > 3.6){ j.said = 0; return; }
    const a = k < .4 ? k / .4 : k < 2.5 ? 1 : Math.max(0, 1 - (k - 2.5) / 1.1);
    g.save(); g.globalAlpha = a * .92; g.fillStyle = '#dbeef2'; g.font = `${W < 600 ? 14 : 16}px "Gowun Batang", serif`; g.textAlign = 'center';
    g.shadowColor = 'rgba(79,216,255,.55)'; g.shadowBlur = 10;
    const x = Math.max(90, Math.min(W - 90, jellyX(j, t)));
    g.fillText(JELLY_SAYS[j.i], x, j.y - j.r * .9 - 16 - k * 5); g.restore();
  }
  function jelly(j, t){
    const p = Math.sin(t / 900 + j.ph), rx = j.r * (1 + p * .06), ry = j.r * .78 * (1 - p * .06);
    const x = j.x + Math.sin(t / 4000 + j.ph) * 14, y = j.y;
    g.save(); g.globalCompositeOperation = 'lighter';
    const body = g.createRadialGradient(x, y, rx * .1, x, y, rx);
    body.addColorStop(0, 'rgba(40,170,230,.04)'); body.addColorStop(.75, 'rgba(50,190,250,.1)'); body.addColorStop(1, 'rgba(90,220,255,.32)');
    g.fillStyle = body; g.beginPath(); g.ellipse(x, y, rx, ry, 0, Math.PI, 0); g.quadraticCurveTo(x, y + ry * .35, x - rx, y); g.fill();
    g.strokeStyle = 'rgba(79,216,255,.12)'; g.lineWidth = 7; g.stroke(); g.strokeStyle = 'rgba(110,225,255,.55)'; g.lineWidth = 1.2; g.stroke();
    // fine frills along the rim
    g.strokeStyle = 'rgba(110,225,255,.22)'; g.lineWidth = 1; g.beginPath();
    for (let a = Math.PI; a <= Math.PI * 2; a += .12){ const cx = x + Math.cos(a) * rx, cy = y + Math.sin(a) * ry; g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 4, cy + Math.sin(a) * 4); } g.stroke();
    // the four loops
    g.beginPath();
    for (let q = 0; q < 4; q++){ const a = q * Math.PI / 2 + .6 + p * .05, ex = x + Math.cos(a) * rx * .22, ey = y - ry * .38 + Math.sin(a) * ry * .18;
      g.moveTo(ex + Math.cos(a) * rx * .13, ey + Math.sin(a) * rx * .13); g.ellipse(ex, ey, rx * .13, ry * .1, a, 0, Math.PI * 2); }
    g.strokeStyle = 'rgba(79,216,255,.14)'; g.lineWidth = 5; g.stroke(); g.strokeStyle = 'rgba(120,235,255,.5)'; g.lineWidth = 1.4; g.stroke();
    // threads
    g.strokeStyle = 'rgba(110,225,255,.16)'; g.lineWidth = 1;
    for (let k = -3; k <= 3; k++){ g.beginPath(); let px = x + k * rx * .22, py = y + ry * .05; g.moveTo(px, py);
      for (let s = 1; s <= 10; s++){ py += j.r * .22; px += Math.sin(t / 700 + s * .7 + k + j.ph) * 2.2; g.lineTo(px, py); } g.stroke(); }
    g.restore();
  }
  // pale sharks seen from below, roaming the black
  function shark(s, t, c = g){
    const L = (W < 600 ? 80 : 135) * s.sz, sw = Math.sin(t / (mode === 'follow' || mode === 'leave' ? 260 : 500) + s.ph) * .12;
    c.save(); c.translate(s.x, s.y); c.rotate(s.h);
    const al = .07 + s.sz * .22;
    const grd = c.createLinearGradient(-L / 2, 0, L / 2, 0);
    grd.addColorStop(0, `rgba(150,180,195,${al * .4})`); grd.addColorStop(.6, `rgba(190,215,225,${al})`); grd.addColorStop(1, `rgba(170,200,212,${al * .8})`);
    c.fillStyle = grd; c.beginPath();
    // seen from below: long slender body, swept-back pectoral fins, a forked tail
    c.moveTo(L * .5, 0);
    c.quadraticCurveTo(L * .44, -L * .07, L * .25, -L * .075);
    c.quadraticCurveTo(L * .12, -L * .08, L * .08, -L * .07);
    c.quadraticCurveTo(-L * .02, -L * .2, -L * .12, -L * .27);          // left fin, swept back
    c.quadraticCurveTo(-L * .06, -L * .12, -L * .04, -L * .06);
    c.quadraticCurveTo(-L * .25, -L * .045, -L * .42, -L * .02 + sw * L * .08);
    c.lineTo(-L * .58, -L * .13 + sw * L * .25);                         // upper tail lobe
    c.lineTo(-L * .5, sw * L * .1);
    c.lineTo(-L * .55, L * .08 + sw * L * .25);                          // lower tail lobe
    c.lineTo(-L * .42, L * .02 + sw * L * .08);
    c.quadraticCurveTo(-L * .25, L * .045, -L * .04, L * .06);
    c.quadraticCurveTo(-L * .06, L * .12, -L * .12, L * .27);            // right fin
    c.quadraticCurveTo(-L * .02, L * .2, L * .08, L * .07);
    c.quadraticCurveTo(L * .12, L * .08, L * .25, L * .075);
    c.quadraticCurveTo(L * .44, L * .07, L * .5, 0);
    c.fill(); c.restore();
  }
  function sparkle(s, t){
    const k = .55 + .45 * Math.sin(t / 1100 + s.t), r = s.r * k;
    g.save(); g.fillStyle = s.c;
    g.globalAlpha = (.35 + .5 * k) * .18; g.beginPath(); g.arc(s.x, s.y, r * 1.5, 0, 7); g.fill();     // soft halo
    g.globalAlpha = .35 + .5 * k; g.beginPath(); g.moveTo(s.x, s.y - r * 1.6); g.quadraticCurveTo(s.x, s.y, s.x + r, s.y); g.quadraticCurveTo(s.x, s.y, s.x, s.y + r * 1.6);
    g.quadraticCurveTo(s.x, s.y, s.x - r, s.y); g.quadraticCurveTo(s.x, s.y, s.x, s.y - r * 1.6); g.fill(); g.restore();
  }

  let skyOn = false;
  function drawChase(t){
    const want = chasing();
    if (!want && !skyOn) return;
    const vw = innerWidth, vh = innerHeight, d = Math.min(1.5, devicePixelRatio || 1);
    if (sky.width !== Math.round(vw * d) || sky.height !== Math.round(vh * d)){ sky.width = Math.round(vw * d); sky.height = Math.round(vh * d); }
    sg.setTransform(d, 0, 0, d, 0, 0); sg.clearRect(0, 0, vw, vh); skyOn = want;
    if (!want) return;
    const r = abyss.getBoundingClientRect(); sg.translate(r.left, r.top - TOP);       // sea coords -> screen
    const y0 = TOP - r.top - 150, y1 = y0 + vh + 300;
    sharks.forEach(s => { if (!s.out && s.y > y0 && s.y < y1) shark(s, t, sg); });
    monologue(t, sg, r.top - TOP);
  }
  function frame(t){
    if (!W) return;
    follow(); g.clearRect(0, off, W, CH);
    backdrop();
    if (!still) moveSharks(t);
    if (!chasing()) sharks.forEach(s => { if (!s.out && vis(s.y, 100)) shark(s, t); });
    drawChase(t);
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
    jellies.forEach(j => { if (!still){ j.y -= j.v; if (j.y < Y(.18)){ j.y = Y(.98); j.said = 0; } } if (vis(j.y, j.r * 3.5)){ jelly(j, t); jellyTalk(j, t); } });
    for (let i = fish.length - 1; i >= 0; i--){
      const f = fish[i];
      if (f.pop != null){ f.fade = 1 - (t - f.pop) / 450; if (f.fade <= 0){ fish.splice(i, 1); if (!fish.length) allPopped(); continue; } }
      else if (!still){ const k = 1 + (f.rush || 0); f.x += f.v * k; if (f.rush){ f.rush *= .985; if (f.rush < .05) f.rush = 0; }
        const m = f.len + 60 + (f.rush ? W * .3 : 0); if (f.x > W + m) f.x = -m; if (f.x < -m) f.x = W + m; }
      if (vis(f.y, f.len * .4 + 20)) lineFish(f, t);
    }
    sparks.forEach(s => { if (vis(s.y, 20)) sparkle(s, t); });
    monologue(t);
  }
  const fishY = (f, t) => f.y + Math.sin(t / 2200 + f.bob) * 10;
  const fishHalf = f => ({ slim: .09, small: .16, big: .27, oar: .05 }[f.k] * f.len);
  function hitFish(p, t){
    let best = null, bd = 1e9;
    for (const f of fish){ if (f.pop != null) continue;
      const dx = Math.abs(p.x - f.x), dy = Math.abs(p.y - fishY(f, t));
      if (dx < f.len * .5 + 10 && dy < Math.max(14, fishHalf(f) + 10)){ const d = dx + dy; if (d < bd){ bd = d; best = f; } } }
    return best;
  }
  // only the jellyfish that have something to say answer a press
  function hitJelly(p, t, any){
    return jellies.find(j => (any || JELLY_SAYS[j.i]) && Math.abs(p.x - jellyX(j, t)) < j.r + 8 && p.y > j.y - j.r * .8 - 8 && p.y < j.y + j.r * 1.2) || null;
  }
  // for EDIT on the main page: which jellyfish is under a point, and what it says
  window.__seaJelly = {
    at(cx, cy){ const r = abyss.getBoundingClientRect(); if (cy < r.top - TOP || cy > r.bottom) return null; const j = hitJelly(seaPt(cx, cy), performance.now(), true); return j ? j.i : null; },
    get: i => JELLY_SAYS[i] || '',
    set(i, v){ if (i >= 0 && i < JELLY_SAYS.length) JELLY_SAYS[i] = v || null; },
    say(i){ const j = jellies.find(x => x.i === i); if (j && JELLY_SAYS[i]){ j.said = performance.now(); kick(); } }
  };
  function hitShark(p){
    if (mode !== 'roam') return null;
    return sharks.find(s => !s.out && Math.hypot(p.x - s.x, p.y - s.y) < (W < 600 ? 80 : 135) * s.sz * .4 + 10) || null;
  }
  function popFish(f, t){
    f.pop = t;
    const y0 = fishY(f, t), hw = fishHalf(f), n = 9 + Math.round(Math.min(8, f.len / 30));
    for (let i = 0; i < n; i++){
      const y = y0 + R(-hw, hw);
      bubbles.push({ x: f.x + R(-.45, .45) * f.len, y, v: R(.7, 1.6), r: R(1.5, 4.5), w: R(0, 6), top: y - R(70, 190), age: -Math.round(R(0, 22)) });
    }
  }
  // the poem sits in the middle of the shallows (unless the admin moved it in EDIT)
  function placePoem(){
    const p = document.getElementById('poem'); if (!p || p.classList.contains('placed') || !H) return;
    const mid = Y(.3) - TOP, top = Math.max(0, mid - p.offsetHeight / 2);
    p.style.top = (top / abyss.offsetHeight * 100).toFixed(2) + '%';
  }
  function allPopped(){ const p = document.getElementById('poem'); if (p){ placePoem(); lineUp(p); p.classList.add('show'); } }
  // the poem, line by line: each line can be clicked away into bubbles
  function lineUp(p){
    p.querySelectorAll('.pl').forEach(e => e.remove());
    (p.dataset.t || '').split('\n').forEach(t => { const e = document.createElement('span'); e.className = 'pl' + (t.trim() ? '' : ' gap'); e.textContent = t.trim() ? t : ' '; p.appendChild(e); });
    p.classList.add('lined');
  }
  function popLine(e){
    e.classList.add('gone');
    const r = e.getBoundingClientRect(), t = performance.now(), n = Math.max(6, Math.min(26, Math.round(r.width / 16)));
    for (let i = 0; i < n; i++){
      const q = seaPt(r.left + Math.random() * r.width, r.top + Math.random() * r.height);
      bubbles.push({ x: q.x, y: q.y, v: R(.6, 1.4), r: R(1.5, 4), w: R(0, 6), top: q.y - R(60, 170), age: -Math.round(R(0, 18)) });
    }
    const p = e.parentElement;
    if (![...p.querySelectorAll('.pl:not(.gap):not(.gone)')].length){
      // every line is gone: the poem sinks away and the fish swim back in from the sides
      setTimeout(() => {
        p.classList.remove('show');
        setTimeout(() => { if (!p.classList.contains('show')){ p.querySelectorAll('.pl').forEach(x => x.remove()); p.classList.remove('lined'); } }, 1200);
        // just off the edges, rushing in, slowing to their own pace once they are in
        fish = makeFish().map(f => ({ ...f, x: f.v > 0 ? -f.len * .6 - R(0, W * .25) : W + f.len * .6 + R(0, W * .25), rush: 7 }));
      }, 300);
    }
  }
  const poemEl = document.getElementById('poem');
  if (poemEl) poemEl.addEventListener('click', e => {
    if (document.body.classList.contains('editing')) return;
    const l = e.target.closest('.pl'); if (!l || l.classList.contains('gap') || l.classList.contains('gone')) return;
    e.stopPropagation(); popLine(l);
  });
  const busy = () => document.body.classList.contains('editing');
  // easter egg: click the coordinates in the shallows and rewrite them; the fish all go, and the poem is written
  const coord = document.getElementById('seaCoord');
  if (coord) coord.addEventListener('click', e => {
    if (busy() || coord.isContentEditable) return;
    e.preventDefault(); e.stopPropagation();
    const before = coord.dataset.t || '';
    coord.textContent = before; coord.contentEditable = 'true'; coord.focus();
    const sel = getSelection(), rg = document.createRange(); rg.selectNodeContents(coord); sel.removeAllRanges(); sel.addRange(rg);
    const done = keep => {
      coord.removeEventListener('blur', onBlur); coord.removeEventListener('keydown', onKey);
      const now = keep ? coord.textContent.replace(/\s+/g, ' ').trim() : '';
      coord.contentEditable = 'false'; coord.textContent = '';
      if (now) coord.dataset.t = now;
      if (now && now !== before){ const t = performance.now(); if (fish.length) fish.forEach(f => f.pop == null && popFish(f, t)); else allPopped(); }
    };
    const onBlur = () => done(true);
    const onKey = ev => { if (ev.key === 'Enter'){ ev.preventDefault(); coord.blur(); } if (ev.key === 'Escape'){ ev.preventDefault(); coord.textContent = before; coord.blur(); } };
    coord.addEventListener('blur', onBlur); coord.addEventListener('keydown', onKey);
  });
  // clicks on a fish or a shark belong to the sea (they don't start the ink on the background)
  document.addEventListener('pointerdown', e => {
    if (busy() || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (e.target.closest && e.target.closest('button,a,input,textarea,label,.veil,.ads,nav,#seaCoord,.pl')) return;
    const r = abyss.getBoundingClientRect(); if (e.clientY < r.top - TOP || e.clientY > r.bottom) return;
    const p = seaPt(e.clientX, e.clientY), t = performance.now();
    const f = hitFish(p, t);
    if (f){ e.stopPropagation(); e.preventDefault(); popFish(f, t); return; }
    const j = hitJelly(p, t);
    if (j){ e.stopPropagation(); e.preventDefault(); j.said = t; kick(); return; }
    const s = hitShark(p);
    if (s){ e.stopPropagation(); e.preventDefault(); mode = 'follow'; followSince = t; travel = []; ptr = { x: e.clientX, y: e.clientY }; kick(); }
  }, true);
  let hov = false;
  addEventListener('pointermove', e => {
    const t = performance.now();
    if (mode === 'follow'){
      if (ptr){ travel.push({ t, d: Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y) }); }
      ptr = { x: e.clientX, y: e.clientY };
      travel = travel.filter(m => t - m.t < 1000);
      const moved = travel.reduce((a, m) => a + m.d, 0);
      if (t - followSince > 800 && moved > (W < 600 ? 1800 : 2600)) dizzy(t);
    }
    if (e.pointerType !== 'mouse' || busy()) return;
    const r = abyss.getBoundingClientRect(), inSea = e.clientY > r.top - TOP && e.clientY < r.bottom;
    const p = seaPt(e.clientX, e.clientY), over = inSea && !!(hitFish(p, t) || hitJelly(p, t) || hitShark(p));
    if (over !== hov){ hov = over; document.documentElement.classList.toggle('sea-hover', over); }
  }, { passive: true });
  // scrolling the page moves the pointer over the sea too
  addEventListener('scroll', () => { if (mode === 'follow' && ptr) travel.push({ t: performance.now(), d: 0 }); }, { passive: true });
  const st = document.createElement('style'); st.textContent = 'html.sea-hover body{cursor:pointer}'; document.head.appendChild(st);

  let on = false, raf = 0;
  let seen = false, loop = false;
  const run = t => { const h = document.documentElement.classList; if (!h.contains('paged') && !h.contains('veiled')) frame(t);
    on = seen || chasing() || skyOn; if (on && !still) raf = requestAnimationFrame(run); else loop = false; };
  const kick = () => { if (!loop && !still){ loop = true; on = true; raf = requestAnimationFrame(run); } };
  new IntersectionObserver(es => { seen = es.some(e => e.isIntersecting); if (seen) kick(); }, { rootMargin: '300px' }).observe(abyss);
  addEventListener('resize', () => { size(); frame(performance.now()); });
  addEventListener('scroll', () => { if (still || !on) frame(performance.now()); }, { passive: true });
  addEventListener('load', () => { size(); frame(performance.now()); });
  new ResizeObserver(() => size()).observe(abyss);
  size(); frame(0);
})();
