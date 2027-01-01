/* 律合わせ：盤の絵。四つの座と混沌の札を WebGL で描き続け、火花や波は上の画布に描く。WebGL が使えなければ、書き出した絵に替わる */
const BD = (() => {
  const stage = document.getElementById('stage'), cg = document.getElementById('gl'), cf = document.getElementById('fx'), cx = cf.getContext('2d');
  const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const POS = [[1, 0], [1, 2], [0, 1], [2, 1]], CPOS = [[0, 0], [2, 0], [0, 2], [2, 2]];
  const m = { cw: 107, ch: 150, gap: 9, x: 0, y: 0, pad: 40, show: false };
  const mk = (K, x, y) => ({ K, L: 0, E: 0, A: .3, V: 0, F: 0, cx: x, cy: y, dx: 0, dy: 0, s: 1, r: 0, a: 1, el: null, moved: false });
  const cards = { 0: mk(0, 1, 0), 1: mk(1, 1, 2), 2: mk(2, 0, 1), 3: mk(3, 2, 1), x: mk(5, 1, 1) };
  let g = null, P = null, U = {}, ok = false, dpr = 1, slow = 0, q = 1;
  try {
    g = cg.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (g) {
      const H = '#version 300 es\n#define LIVE\nprecision highp float;\n', sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
      P = g.createProgram();
      g.attachShader(P, sh(g.VERTEX_SHADER, H + 'in vec2 a;uniform vec4 B;uniform vec2 W;uniform float G;out vec2 vu;void main(){vu=a*vec2(1.,1.4);vec2 p=a*B.zw;float c=cos(G),s=sin(G);p=vec2(c*p.x-s*p.y,s*p.x+c*p.y);vec2 q=(B.xy+p)/W*2.-1.;gl_Position=vec4(q.x,-q.y,0,1);vu.y=-vu.y;}'));
      g.attachShader(P, sh(g.FRAGMENT_SHADER, H + CARD_FS)); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(P));
      g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
      const loc = g.getAttribLocation(P, 'a'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
      for (const n of ['B', 'W', 'G', 'K', 'L', 'T', 'E', 'A', 'V', 'F', 'Px']) U[n] = g.getUniformLocation(P, n);
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); ok = true;
      cg.addEventListener('webglcontextlost', e => { e.preventDefault(); ok = false; stage.classList.add('nogl'); paintFlat(); });
    }
  } catch (e) { ok = false; }
  if (!ok) stage.classList.add('nogl');
  const flat = c => c.K === 5 ? `url(art/x${c.E}.jpg)` : `url(art/e${c.K}${Math.round(Math.max(0, Math.min(9, c.L)))}.jpg)`;
  function paintFlat() { if (ok) return; for (const k in cards) { const c = cards[k]; if (c.el) c.el.style.backgroundImage = flat(c); } }
  // 盤の置き場所（board 要素の大きさと位置に合わせる）
  function fit(board) {
    const r = board.getBoundingClientRect(), s = stage.getBoundingClientRect(), cs = getComputedStyle(board);
    m.cw = parseFloat(cs.getPropertyValue('--cw')); m.ch = parseFloat(cs.getPropertyValue('--ch')); m.gap = parseFloat(cs.getPropertyValue('--gap')); m.pad = Math.round(m.ch * .32); m.x = r.left - s.left; m.y = r.top - s.top;
    const w = r.width + m.pad * 2, h = r.height + m.pad * 2; dpr = Math.min(2, window.devicePixelRatio || 1) * q;
    cg.style.cssText = `left:${m.x - m.pad}px;top:${m.y - m.pad}px;width:${w}px;height:${h}px`;
    const W = Math.round(w * dpr), HH = Math.round(h * dpr); if (cg.width !== W || cg.height !== HH) { cg.width = W; cg.height = HH; }
    m.w = w; m.h = h; m.show = true; paintFlat();
  }
  const cell = (x, y) => [m.x + (m.cw + m.gap) * x + m.cw / 2, m.y + (m.ch + m.gap) * y + m.ch / 2];      // 札の中心（舞台の座標）
  const at = k => cell(cards[k].cx, cards[k].cy), corner = c => cell(...CPOS[c]);
  function fxFit() { const s = stage.getBoundingClientRect(), d = Math.min(1.5, window.devicePixelRatio || 1); cf.width = s.width * d; cf.height = s.height * d; cx.setTransform(d, 0, 0, d, 0, 0); }
  // 動き
  const tw = new Set(), E = { out: t => 1 - Math.pow(1 - t, 3), in: t => t * t * t, io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, lin: t => t, back: t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) };
  const tween = (ms, f, e = 'out') => new Promise(r => tw.add({ t0: 0, ms: CALM ? 1 : ms, f, e: E[e], r }));
  const to = (k, o, ms, e) => { const c = typeof k === 'object' ? k : cards[k], a = {}; for (const n in o) a[n] = c[n]; return tween(ms, t => { for (const n in o) c[n] = a[n] + (o[n] - a[n]) * t; if ('L' in o && !ok) paintFlat(); }, e); };
  // 火花と波
  let ps = [];
  const COL = ['255,150,50', '90,170,255', '205,255,242', '240,200,125', '255,255,255'];
  function burst(x, y, n, col, v = 260, o = {}) { if (CALM) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = v * (.25 + Math.random()); ps.push({ k: 0, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: (o.life || .7) * (.6 + Math.random() * .7), c: COL[Array.isArray(col) ? col[i % col.length] : col], w: 1 + Math.random() * 2.4, g: o.g || 0 }); } }
  function ringFx(x, y, r, col = 4, life = .9, w = 3) { ps.push({ k: 1, x, y, r, t: 0, life: CALM ? .05 : life, c: COL[col], w }); }
  function beam(x0, y0, x1, y1, col, life = .38) { ps.push({ k: 2, x: x0, y: y0, x1, y1, t: 0, life: CALM ? .05 : life, c: COL[col], w: 3 }); }
  let trail = []; const trailTo = (x, y) => { trail.push([x, y, performance.now()]); if (trail.length > 30) trail.shift(); };
  function fxDraw(dt, now) {
    if (!ps.length && !trail.length) { if (fxDraw.on) { cx.clearRect(0, 0, 9999, 9999); fxDraw.on = false; } return; }
    fxDraw.on = true; cx.clearRect(0, 0, 9999, 9999); cx.lineCap = 'round'; cx.globalCompositeOperation = 'lighter';
    for (const p of ps) { p.t += dt; const k = p.t / p.life; if (k >= 1) continue; const al = 1 - k;
      if (p.k === 0) { const d = Math.exp(-p.t * 2.6); p.vy += p.g * dt; p.x += p.vx * dt * d; p.y += p.vy * dt * d; cx.strokeStyle = `rgba(${p.c},${al})`; cx.lineWidth = p.w * (1 - k * .5); cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * .035 * d, p.y - p.vy * .035 * d); cx.stroke(); }
      else if (p.k === 1) { const e = 1 - Math.pow(1 - k, 3); cx.strokeStyle = `rgba(${p.c},${al * .9})`; cx.lineWidth = p.w * (1 - k) + .5; cx.beginPath(); cx.arc(p.x, p.y, p.r * e + 1, 0, 6.2832); cx.stroke(); }
      else { const e = Math.min(1, k * 2), b = Math.max(0, k * 2 - 1); const X = t => p.x + (p.x1 - p.x) * t, Y = t => p.y + (p.y1 - p.y) * t; for (const w of [9, 3]) { cx.strokeStyle = `rgba(${p.c},${w > 5 ? .28 : .95})`; cx.lineWidth = w; cx.beginPath(); cx.moveTo(X(b), Y(b)); cx.lineTo(X(e), Y(e)); cx.stroke(); } } }
    ps = ps.filter(p => p.t < p.life);
    trail = trail.filter(p => now - p[2] < 190);
    for (let i = 1; i < trail.length; i++) { const k = i / trail.length; cx.strokeStyle = `rgba(255,255,255,${k * .85})`; cx.lineWidth = 2 + k * 11; cx.beginPath(); cx.moveTo(trail[i - 1][0], trail[i - 1][1]); cx.lineTo(trail[i][0], trail[i][1]); cx.stroke(); }
    cx.globalCompositeOperation = 'source-over';
  }
  let seen = true; new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(stage);
  let last = 0, odd = 0, cost = 0, cnt = 0;
  function loop(now) {
    requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); const raw = now - last; last = now; if (!seen) return;
    const busy = tw.size > 0;
    for (const t of [...tw]) { if (!t.t0) t.t0 = now; const k = Math.min(1, (now - t.t0) / t.ms); t.f(t.e(k)); if (k >= 1) { tw.delete(t); t.r(); } }
    fxDraw(dt, now);
    if (!m.show) { if (cg.style.display !== 'none') cg.style.display = 'none'; return; }
    if (cg.style.display === 'none') cg.style.display = '';
    for (const k in cards) { const c = cards[k], mv = c.dx || c.dy || c.s !== 1 || c.r; if (c.el && (mv || c.moved)) { c.el.style.transform = mv ? `translate(${c.dx}px,${c.dy}px) scale(${c.s}) rotate(${c.r}rad)` : ''; c.moved = !!mv; } }
    if (!ok) return; odd ^= 1; if (!busy && !ps.length && odd) return;
    // 重い端末では、描く細かさを下げる
    if (raw < 200) { cost += raw; if (++cnt === 90) { if (cost / cnt > 27 && q > .5) { q *= .75; const b = document.querySelector('.bw .board'); if (b) fit(b); } cost = cnt = 0; } }
    g.viewport(0, 0, cg.width, cg.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform2f(U.W, cg.width, cg.height); g.uniform1f(U.T, CALM ? 4 : (now / 1000) % 900);
    for (const k of ['x', 0, 1, 2, 3]) { const c = cards[k]; if (c.a <= 0 || c.s <= 0) continue; const X = m.pad + (m.cw + m.gap) * c.cx + m.cw / 2 + c.dx, Y = m.pad + (m.ch + m.gap) * c.cy + m.ch / 2 + c.dy; g.uniform4f(U.B, X * dpr, Y * dpr, m.cw / 2 * c.s * dpr, m.ch / 2 * c.s * dpr); g.uniform1f(U.G, c.r); g.uniform1f(U.Px, 2 / (m.cw * c.s * dpr)); g.uniform1f(U.K, c.K); g.uniform1f(U.L, c.L); g.uniform1f(U.E, c.E); g.uniform1f(U.A, c.A); g.uniform1f(U.V, c.V); g.uniform1f(U.F, c.F); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
  }
  requestAnimationFrame(loop);
  return { POS, CPOS, CALM, m, cards, fit, fxFit, at, corner, tween, to, burst, ring: ringFx, beam, trailTo, hide() { m.show = false; }, paintFlat, get ok() { return ok; } };
})();
