// 音：走るたびに和音がひとつ進み、一歩ごとにその和音を上っていく。反応がそのまま曲になる
(function () {
  'use strict';
  // 和音 [低音, 和音の音6つ]。章ごとに曲が変わる（元素調律の六つの調べから）
  const SONG = {
    title: [[36, [67, 71, 72, 74, 76, 79]], [40, [66, 68, 71, 75, 76, 78]]],
    a: [[36, [67, 71, 72, 74, 76, 79]], [44, [67, 68, 70, 72, 75, 79]], [40, [66, 68, 71, 75, 76, 78]], [36, [67, 71, 72, 74, 76, 79]], [45, [67, 69, 71, 72, 76, 79]], [41, [67, 69, 72, 76, 77, 79]], [38, [65, 69, 72, 74, 76, 77]], [43, [67, 69, 72, 74, 77, 79]]],
    b: [[38, [65, 69, 72, 74, 76, 77]], [38, [67, 69, 71, 74, 79, 81]], [46, [65, 69, 70, 72, 74, 77]], [36, [67, 69, 72, 74, 77, 79]], [43, [67, 69, 70, 74, 77, 79]], [45, [64, 67, 69, 72, 76, 79]], [46, [65, 69, 70, 72, 74, 77]], [36, [67, 70, 72, 74, 77, 79]]],
    c: [[40, [66, 67, 71, 74, 76, 78]], [40, [67, 71, 72, 74, 76, 79]], [40, [64, 66, 69, 74, 76, 78]], [40, [66, 67, 71, 74, 76, 78]], [36, [67, 71, 72, 74, 76, 79]], [38, [66, 69, 71, 74, 76, 78]], [43, [66, 67, 69, 71, 74, 78]], [47, [66, 69, 71, 73, 76, 78]]],
    d: [[36, [67, 70, 72, 74, 75, 79]], [39, [66, 70, 73, 75, 77, 78]], [42, [66, 68, 69, 73, 76, 78]], [45, [67, 69, 71, 72, 76, 79]], [44, [67, 68, 72, 74, 75, 79]], [47, [66, 70, 71, 75, 77, 78]], [38, [66, 68, 69, 73, 74, 78]], [41, [65, 69, 71, 72, 76, 77]]]
  };
  const hz = m => 440 * 2 ** ((m - 69) / 12), VO = [[2, 1.5, .9, 0], [3.5, .9, 1.5, 0], [1, .5, 1.2, 12], [1.41, 1.8, .8, -12]]; // 元素：倍音の比・明るさ・長さ・高さ
  let ac, o, on = true, song = SONG.title, at = 0, ch = song[0], pad = null;
  function build(c) {
    const master = c.createGain(); master.gain.value = .5; const sh = c.createWaveShaper(), n = 1025, v = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1) * 2 - 1) * 1.6, a = Math.abs(x); v[i] = Math.sign(x) * (a < .7 ? a : .7 + .29 * Math.tanh((a - .7) / .29)); } sh.curve = v;  // 大きく重なっても割れないよう、出口で丸める
    const pre = c.createGain(); pre.gain.value = 1 / 1.6; master.connect(pre); pre.connect(sh); sh.connect(c.destination);
    const N = c.sampleRate * 2.8 | 0, ir = c.createBuffer(2, N, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < N; i++) { const t = i / N; y += ((Math.random() * 2 - 1) - y) * (.55 - .45 * t); d[i] = y * (1 - t) ** 3 * Math.min(1, i / 300); } }
    const cv = c.createConvolver(); cv.buffer = ir; const wg = c.createGain(); wg.gain.value = .55; cv.connect(wg); wg.connect(master); return { c, master, cv };
  }
  function env(o, t, v, a, len) { const g = o.c.createGain(); g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(0, t + a + .002, len / 4); g.connect(o.master); g.connect(o.cv); return g; }
  function tone(o, t, f, v, len, ratio, idx, a) {
    const c = o.c, g = env(o, t, v, a || .008, len), q = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(); q.frequency.value = f; m.frequency.value = f * ratio;
    mg.gain.setValueAtTime(f * idx, t); mg.gain.setTargetAtTime(f * idx * .08, t, len / 9); m.connect(mg); mg.connect(q.frequency); q.connect(g); q.start(t); m.start(t); q.stop(t + len * 2.4); m.stop(t + len * 2.4);
  }
  function breath(o, t, v, len, f, f2) {
    const c = o.c, n = c.sampleRate * len | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const k = i / n; d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * Math.min(1, k * 6) / 2) * (1 - k) ** 2; }
    const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; q.type = 'bandpass'; q.Q.value = .8; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(f2 || f * .35, t + len); g.gain.value = v; s.connect(q); q.connect(g); g.connect(o.master); g.connect(o.cv); s.start(t);
  }
  const deg = (h, k) => h[1][k % 6] + 12 * Math.floor(k / 6);
  function note(o, t, h, e, k, kind) {
    const m = deg(h, k), [r, i, l, tr] = VO[e]; tone(o, t, hz(m + tr + (tr < 0 ? 12 : 0)), .2, l, r, i);
    if (kind === 'anni') { tone(o, t, hz(h[0] + 12), .17, 1.4, 1, .6); breath(o, t, .3, .5, 1800 + 120 * k); } else tone(o, t, hz(m + 12), .07, l, 2, .4);
  }
  function bed(o, t, h, v) {                   // 静かに流れ続ける和音
    const c = o.c, g = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 1.6); g.gain.setTargetAtTime(v * .35, t + 6, 5); f.connect(g); g.connect(o.master); g.connect(o.cv);
    const os = [h[0], h[0] + 12, h[1][0] - 12, h[1][2] - 12, h[1][4] - 12].map((m, i) => { const q = c.createOscillator(); q.type = i < 2 ? 'sine' : 'triangle'; q.frequency.value = hz(m) * (1 + (i - 2) * .0009); const z = c.createGain(); z.gain.value = i < 2 ? .9 : .5; q.connect(z); z.connect(f); q.start(t); return q; });
    return { off(t) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .9); os.forEach(q => q.stop(t + 7)); } };
  }
  const up = () => { if (!on) return false; if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ac = new A(); o = build(ac); } if (ac.state !== 'running') ac.resume().catch(() => {}); return true; };
  const now = () => ac.currentTime + .012, flow = () => { if (pad) pad.off(now()); pad = bed(o, now(), ch, .05); };
  window.KS = {
    get on() { return on; }, set(v) { on = v; if (ac) (v ? ac.resume() : ac.suspend()).catch(() => {}); }, wake() { up(); },
    song(n) { song = SONG[n] || SONG.a; at = 0; ch = song[0]; if (ac && on) flow(); },
    run() { at = (at + 1) % song.length; ch = song[at]; if (up()) flow(); },
    step(e, k, kind) { if (up()) note(o, now(), ch, e, k, kind); }, touch(e, k) { if (up()) tone(o, now(), hz(deg(song[(at + 1) % song.length], k) + 12), .035, .35, 2, .3); },
    light() { if (up()) [0, 2, 4, 5].forEach((k, i) => tone(o, now() + i * .035, hz(deg(ch, k) + 24), .07, 1.6, 2, .5)); }, dark() { if (up()) { tone(o, now(), hz(ch[0]), .28, 1.6, 1.5, 1.2, .03); breath(o, now(), .25, .7, 300, 1500); } },
    pure() { if (up()) tone(o, now(), hz(deg(ch, 4) + 12), .1, 2, 1, .05, .02); }, put() { if (up()) { tone(o, now(), hz(deg(ch, 1)), .12, .6, 3, .3); tone(o, now() + .05, hz(deg(ch, 3)), .1, .9, 3, .3); } },
    bite() { if (up()) { tone(o, now(), hz(33), .3, .9, 1.03, 2.2); breath(o, now(), .35, .5, 420); } }, flip() { if (up()) { breath(o, now(), .28, .8, 500, 2400);[5, 3, 1].forEach((k, i) => tone(o, now() + i * .07, hz(deg(ch, k)), .08, .8, 3.5, .6)); } },
    gong() { if (up()) { tone(o, now(), hz(28), .34, 3, 1.41, 1.6, .02); tone(o, now(), hz(ch[0] + 7), .08, 2.6, 2.76, .8, .02); } }, shatter() { if (up()) for (let i = 0; i < 9; i++) tone(o, now() + i * .045, hz(deg(ch, (i * 5) % 12) + 12), .05, .9, 3.5, .8); },
    win() { if (up()) ch[1].forEach((m, i) => tone(o, now() + .05 + i * .09, hz(m + (i > 3 ? 12 : 0)), .11, 2.4, 2, .5)); }, pick(e) { if (up()) [0, 2, 4].forEach((k, i) => tone(o, now() + i * .08, hz(deg(ch, k) + (e === 2 ? 12 : 0)), .11, 1.6, VO[e][0], .6)); }, lose() { if (up())[4, 2, 1, 0].forEach((k, i) => tone(o, now() + i * .22, hz(deg(ch, k) - 12), .14, 2.2, 1, .4)); },
    _t: { build, note, bed, tone, breath, hz, SONG, deg }
  };
})();
