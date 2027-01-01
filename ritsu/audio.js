/* 律合わせ：音。座の力（1〜9）がそのまま音の高さになる。向かい合う座が同じ力なら、同じ音が重なって澄む。
   戦いのあいだは、四つの座の力を順に鳴らした「調べ」が静かに流れる。盤が変われば、旋律も変わる。
   混沌は「うなり」（わずかにずれた二つの音の揺れ）。乱れが減るほど揺れは遅くなり、ぴったり0で消える。調律師が耳で追うのと同じ音 */
const RS = (() => {
  let ac = null, out = null, level = 2, drone = null, key = 0, song = null;
  const SC = [0, 0, 3, 5, 7, 10, 12, 15, 17, 19];                 // 力1〜9 → ニ短調の五音
  const hz = m => 440 * Math.pow(2, (m - 69 + key) / 12);        // key：国ごとの調
  const BASE = [74, 62, 74, 50];                                   // 火 水 風 土 の居場所
  function build(c) {
    const master = c.createGain(); master.gain.value = .8;
    const cp = c.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 5; cp.attack.value = .004; cp.release.value = .22;
    const len = c.sampleRate * 2.6 | 0, ir = c.createBuffer(2, len, c.sampleRate);
    let seed = 7; const rnd = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647 * 2 - 1; };
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < len; i++) { const t = i / len; lp += (rnd() - lp) * (.55 - .45 * t); d[i] = lp * Math.pow(1 - t, 2.6) * Math.min(1, i / 300); } }
    const cv = c.createConvolver(); cv.buffer = ir; const wet = c.createGain(); wet.gain.value = .55;
    const dry = c.createGain(); dry.connect(cp); dry.connect(cv); cv.connect(wet); wet.connect(cp); cp.connect(master); master.connect(c.destination);
    return { c, in: dry, master };
  }
  const env = (c, g, t, a, v, d) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(0, t + a, d / 4); };
  function osc(o, t, type, f, v, a, d, f2, glide) { const c = o.c, x = c.createOscillator(), g = c.createGain(); x.type = type; x.frequency.setValueAtTime(f, t); if (f2) x.frequency.exponentialRampToValueAtTime(f2, t + (glide || d)); env(c, g, t, a, v, d); x.connect(g); g.connect(o.in); x.start(t); x.stop(t + a + d * 1.6 + .1); return g; }
  function noise(o, t, v, a, d, f, q, f2) { const c = o.c, n = c.sampleRate * (a + d * 1.6 + .1) | 0, b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; fl.type = 'bandpass'; fl.Q.value = q || 1; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + a + d); env(c, g, t, a, v, d); s.connect(fl); fl.connect(g); g.connect(o.in); s.start(t); }
  // 元素の声
  function voice(o, t, e, n, v = 1) {
    const f = hz(BASE[e] + SC[Math.max(1, Math.min(9, n))]), c = o.c;
    if (e === 0) { const x = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(), g = c.createGain(); x.frequency.value = f; m.frequency.value = f * 3.01; mg.gain.setValueAtTime(f * 1.5, t); mg.gain.setTargetAtTime(0, t, .10); m.connect(mg); mg.connect(x.frequency); env(c, g, t, .004, .12 * v, 1.5); x.connect(g); g.connect(o.in); x.start(t); m.start(t); x.stop(t + 2.6); m.stop(t + 2.6); }
    else if (e === 1) { osc(o, t, 'sine', f * 1.5, .20 * v, .006, 1.3, f, .07); osc(o, t + .02, 'sine', f * 2, .05 * v, .01, .7); }
    else if (e === 2) { osc(o, t, 'triangle', f, .085 * v, .05, 1.1); noise(o, t, .07 * v, .05, .5, f * 2, 9); }
    else { osc(o, t, 'sine', f, .26 * v, .004, 1.0); osc(o, t, 'sine', f * 2.76, .09 * v, .003, .22); osc(o, t, 'triangle', f * 2, .05 * v, .004, .5); }
  }
  const pluck = (o, t, m, v) => { const f = hz(m); osc(o, t, 'triangle', f, v, .003, .9); osc(o, t, 'sine', f * 2, v * .45, .003, .5); osc(o, t, 'sine', f * 3.01, v * .22, .002, .2); };
  const pad = (o, t, ms, v, d) => ms.forEach((m, i) => { const c = o.c; for (const k of [-3, 4]) { const x = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter(); x.type = 'sawtooth'; x.frequency.value = hz(m); x.detune.value = k + i; fl.type = 'lowpass'; fl.frequency.value = 620 + i * 90; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 1.1); g.gain.setTargetAtTime(0, t + d * .5, d * .22); x.connect(fl); fl.connect(g); g.connect(o.in); x.start(t); x.stop(t + d * 1.9); } });
  const PAD = [[38, 57, 62, 65], [34, 58, 62, 65], [41, 57, 60, 65], [36, 55, 60, 64], [43, 58, 62, 67], [38, 57, 60, 65], [34, 53, 58, 62], [45, 55, 60, 64]];
  let step = 0;
  const S = {
    corner(o, t, c, v = 1) { pluck(o, t, [69, 74, 77, 81][c], .15 * v); },
    rush(o, t, P) { noise(o, t, .40, .20, .22, 380, 1.2, 2600); },
    clash(o, t, P) { const k = Math.min(1, P / 40); osc(o, t, 'sine', 120, .42 + .15 * k, .003, .5, 38, .28); noise(o, t, .20 + .12 * k, .003, .30 + .3 * k, 1900, .7, 320); for (let i = 0; i < 3 + k * 6; i++) pluck(o, t + .05 + i * .045, 86 + [0, 3, 5, 7, 10, 12, 15, 17, 19][i], .035); },
    tune(o, t) { [50, 57, 62, 66, 69, 74, 78, 81, 86].forEach((m, i) => pluck(o, t + i * .065, m, .13)); pad(o, t + .1, [38, 50, 57, 62, 66, 69], .020, 5); osc(o, t + .62, 'sine', hz(90), .05, .02, 2.6); },
    calm(o, t) { [50, 57, 60, 65].forEach((m, i) => pluck(o, t + i * .07, m, .12)); },
    hurt(o, t) { osc(o, t, 'sawtooth', 92, .13, .004, .5, 44, .4); osc(o, t, 'sine', 70, .36, .003, .4, 36, .3); noise(o, t, .14, .003, .22, 300, .8); },
    guard(o, t) { osc(o, t, 'sine', 210, .26, .003, .18, 130, .12); noise(o, t, .12, .002, .08, 1300, 2); },
    lunge(o, t) { noise(o, t, .55, .16, .16, 140, 1.1, 620); },
    dark(o, t) { osc(o, t, 'sine', 180, .30, .05, 1.0, 46, .8); noise(o, t, .12, .25, .5, 900, 2, 120); },
    veil(o, t) { [74, 81, 86].forEach((m, i) => osc(o, t + i * .09, 'sine', hz(m), .07, .05, 1.4)); },
    heal(o, t) { [62, 69, 74].forEach((m, i) => osc(o, t + i * .07, 'sine', hz(m) * 1.3, .09, .01, .8, hz(m), .06)); },
    draw(o, t) { noise(o, t, .24, .004, .05, 3600, 1.4, 1800); },
    tick(o, t) { noise(o, t, .30, .002, .03, 2400, 2); },
    clink(o, t) { [88, 95, 103].forEach((m, i) => osc(o, t + i * .012, 'sine', hz(m) * 1.02, .07, .002, .5 - i * .1)); noise(o, t, .16, .002, .07, 2600, 3); osc(o, t, 'sine', 170, .2, .002, .16, 120, .1); },
    ebb(o, t) { noise(o, t, .34, .30, .5, 1500, .9, 260); osc(o, t, 'sine', hz(62), .08, .05, .8, hz(55), .6); },
    calmChord(o, t) { pad(o, t, [38, 50, 57, 62, 66, 69], .020, 9); [62, 66, 69, 74, 78].forEach((m, i) => pluck(o, t + .2 + i * .22, m, .07)); },
    join(o, t) { noise(o, t, .12, .002, .04, 1700, 2); [57, 64, 69, 74].forEach((m, i) => pluck(o, t + .05 + i * .06, m, .12)); },
    page(o, t) { pad(o, t, PAD[step++ % PAD.length], .018, 7); pluck(o, t + .15, [74, 77, 81, 69, 72][step % 5], .07); },
    turn(o, t) { pad(o, t, PAD[step++ % PAD.length], .013, 6); },
    win(o, t) { [50, 57, 62, 66, 69, 74, 78, 81, 86, 90].forEach((m, i) => pluck(o, t + i * .09, m, .12)); pad(o, t, [38, 50, 57, 62, 66], .024, 8); },
    lose(o, t) { [62, 58, 53, 50].forEach((m, i) => osc(o, t + i * .28, 'triangle', hz(m), .13, .01, 1.2)); },
  };
  const now = () => ac.currentTime + .015;
  // 調べ：火・風・水・土と順に、つぎに向かい合う二つを重ねて。同じ力なら、同じ音が重なる
  const STEP = .48, TUNE = [[0], [2], [1], [3], [0, 1], [], [2, 3], []];
  function songTick() {
    if (!ac || !song || level < 2 || document.hidden) { if (song) song.t = 0; return; } const t = ac.currentTime; if (!song.t) song.t = t + .2;
    while (song.t < t + .25) { const p = song.f(), q = TUNE[song.n++ % 8]; if (p) for (const e of q) if (p[e] > 0) voice(out, song.t, e, p[e], q.length > 1 ? .22 : .30); song.t += STEP; }
  }
  const api = {
    get level() { return level; }, set level(v) { level = v; if (out) out.master.gain.setTargetAtTime(v ? .8 : 0, ac.currentTime, .05); },
    key(k) { key = k; }, loop(f) { if (song) clearInterval(song.id); song = f ? { f, n: 0, t: 0, id: setInterval(songTick, 90) } : null; },
    wake() { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { ac = new A(); out = build(ac); if (!level) out.master.gain.value = 0; } catch (e) { ac = null; } } if (ac && ac.state === 'suspended') ac.resume().catch(() => { }); },
    seat(e, n, d = 0) { if (ac && level) voice(out, now() + d, e, n); },
    // 混沌のうなり：left が小さいほど、揺れが遅い
    hum(left) {
      if (!ac) return; const t = ac.currentTime;
      if (left == null) { if (drone) { const d = drone; drone = null; d.g.gain.setTargetAtTime(0, t, .5); setTimeout(() => d.x.forEach(x => x.stop()), 3000); } return; }
      if (!drone) { const g = ac.createGain(), fl = ac.createBiquadFilter(); g.gain.value = 0; fl.type = 'lowpass'; fl.frequency.value = 480; const kf = Math.pow(2, key / 12), x = [55, 110, 110, 220, 220].map((f, i) => { const x = ac.createOscillator(), y = ac.createGain(); x.type = i ? 'triangle' : 'sine'; x.frequency.value = f * kf; y.gain.value = [.5, .34, .34, .10, .10][i]; x.connect(y); y.connect(fl); x.start(); return x; }); fl.connect(g); g.connect(out.in); drone = { g, x, kf }; }
      const b = left <= 0 ? 0 : .7 + Math.min(9, left * .17); drone.x[2].frequency.setTargetAtTime(110 * drone.kf + b, t, .18); drone.x[4].frequency.setTargetAtTime(220 * drone.kf + b * 2, t, .18); drone.g.gain.setTargetAtTime(left <= 0 ? .012 : .050, t, .6);
    },
    _test: { build, voice, S, hz },
  };
  for (const k in S) api[k] = (...a) => { if (ac && level) S[k](out, now(), ...a); };
  return api;
})();
