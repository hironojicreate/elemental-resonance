// 鏡渡りのきまり。画面に触れない計算だけ（node でも動く）
(function (root) {
  'use strict';
  const VIS = 4, COLS = 4, MAX = 6, BATTLES = 12, HP = 50, HEAL = 8, REST = 8;   // 渡れるのは手前の4段まで。持てる札は6枚まで
  const TIER = [0, 6, 15, 30];                 // 力がここに届くと、雫・輝石・光核・真理
  const tier = p => p >= TIER[3] ? 4 : p >= TIER[2] ? 3 : p >= TIER[1] ? 2 : 1;
  const opp = e => e ^ 1;                      // 0火 1水 2風 3土
  const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const clone = o => JSON.parse(JSON.stringify(o));

  // ---- 渡る。path = [{c,y}]（y は手前から0）。歩けない一歩があれば ok=false と、その理由
  // 札の印 mk：'L' 光（踏むと、まず力が二倍）／'D' 闇（踏むと、まず反対の元素になる）／pure 無垢（だれでも通れる）
  function trace(S, i, path) {
    const a = S.hand[i], steps = []; let p = a.p, e = a.e, ended = false, ok = true, why = '';
    for (let k = 0; k < path.length; k++) {
      const { c, y } = path[k], x = S.cols[c] && S.cols[c][y];
      if (ended) { ok = false; why = 'end'; break; }
      if (!x || y >= VIS) { ok = false; why = 'none'; break; }
      if (k === 0 ? y !== 0 : Math.abs(path[k - 1].c - c) + Math.abs(path[k - 1].y - y) !== 1) { ok = false; why = k ? 'far' : 'front'; break; }
      if (path.slice(0, k).some(q => q.c === c && q.y === y)) { ok = false; why = 'twice'; break; }
      const P = x.mk === 'L' ? p * 2 : p, E = x.mk === 'D' ? opp(e) : e, s = { c, y, e: E, light: x.mk === 'L', dark: x.mk === 'D', left: 0 };
      if (x.pure) { s.kind = 'pass'; s.q = 0; s.p = P; }
      else if (x.e === E) { if (x.q > P) { ok = false; why = 'big'; break; } s.kind = 'merge'; s.q = x.q; s.p = P + x.q; }
      else if (x.e === opp(E)) { const m = Math.min(P, x.q); s.kind = 'anni'; s.q = m; s.p = P - m; s.left = x.q - m; if (s.p <= 0) ended = true; }
      else { ok = false; why = 'deaf'; break; }
      p = s.p; e = E; steps.push(s);
    }
    return { ok, why, steps, p, e, ended };
  }
  function walk(S, i, path) {                  // 実際に渡る
    const t = trace(S, i, path); if (!t.ok || !path.length) return null;
    const a = S.hand[i], gone = new Set(); a.p = t.p; a.used = true;
    for (const s of t.steps) { const x = S.cols[s.c][s.y]; if (s.left > 0) { x.q = s.left; delete x.mk; } else gone.add(x.id); }
    S.cols = S.cols.map(c => c.filter(x => !gone.has(x.id)));
    return t;
  }
  const canPlace = (S, k, c, y) => { const x = S.cols[c] && S.cols[c][y]; return !!x && y < VIS && S.sp.includes(k) && !x.mk && !x.pure && !(k === 'muku' && x.core); };
  function place(S, k, c, y) {                 // 光・闇・無垢を、場の札に重ねる（一戦に一度ずつ）
    if (!canPlace(S, k, c, y)) return false; const x = S.cols[c][y];
    if (k === 'hikari') x.mk = 'L'; else if (k === 'yami') x.mk = 'D'; else { x.pure = true; x.q = 0; }
    S.sp = S.sp.filter(z => z !== k); return true;
  }
  const bite = S => S.cols.reduce((t, c) => t + (c[0] ? c[0].q : 0), 0);
  const clear = S => S.boss === 'core' ? !S.cols.some(c => c.some(x => x.core)) : S.cols.every(c => !c.length);
  function endRound(S) {
    const d = bite(S); S.hp = Math.max(0, S.hp - d); S.round++;
    for (const a of S.hand) { a.used = false; a.p = Math.max(a.p, a.b); }
    if (S.boss === 'flip') for (const c of S.cols) for (const x of c) x.e = opp(x.e);   // 裏返しの鏡：残った札がすべて反対の元素に
    return d;
  }
  function options(S, i) { if (S.hand[i].used || S.hand[i].p <= 0) return []; const o = []; for (let c = 0; c < COLS; c++) if (trace(S, i, [{ c, y: 0 }]).ok) o.push(c); return o; }
  const stuck = S => S.hand.every((a, i) => !options(S, i).length);
  const gain = a => a.p >= 2 * a.b ? 2 : a.p > a.b ? 1 : 0;

  // ---- 陣を敷く
  const BOSS = { 3: 'core', 7: 'flip', 11: 'mirror' }, FORM = ['chiri', 'katayori', 'shima', 'hashira', 'tate'];
  const deepMul = d => 1 + .08 * (d - 1);
  function deal(S) {
    const b = S.battle, r = rng(S.seed * 131 + b * 7919 + 17), dp = deepMul(S.deep), ri = n => Math.floor(r() * n); let id = 1;
    S.boss = BOSS[b] || ''; const m = (2 + .8 * b) * (S.boss ? 1.35 : 1) * dp;
    const form = S.boss ? 0 : b < 3 ? b : ri(5), ax = ri(2); S.form = S.boss || FORM[form];
    let v = S.shadows.map(x => ({ e: x.e, q: x.q, sh: 1 }));
    if (S.boss === 'mirror') v = v.concat(S.hand.map(a => ({ e: opp(a.e), q: a.b, sh: 2 })));
    if (S.boss === 'core' && v.length > 6) v.length = 6;
    const tot = Math.max(S.boss === 'core' ? 16 : 16 + Math.round(.9 * b), v.length);
    while (v.length < tot) v.push({ e: form === 1 && r() < .72 ? ax * 2 + ri(2) : ri(4), q: Math.max(1, Math.round(m * (.45 + 1.1 * r()))) });
    for (let i = v.length - 1; i > 0; i--) { const j = ri(i + 1);[v[i], v[j]] = [v[j], v[i]]; }
    let g = v;
    if (form === 2 || form === 3) { const a = [v.filter(x => x.e < 2), v.filter(x => x.e > 1)]; g = v.map((_, k) => { let z = ((form === 2 ? k >> 2 : k % 4) + ax) % 2; if (!a[z].length) z ^= 1; return a[z].pop(); }); }
    if (form === 4) g = v.sort((x, y) => y.q - x.q);
    if (S.boss === 'core') g[13 + ri(2)] = { e: ri(4), q: Math.round(23 * dp), core: 1 };
    S.cols = [[], [], [], []]; g.forEach((x, k) => S.cols[k % 4].push(Object.assign({ id: id++ }, x)));
    for (const a of S.hand) { a.p = a.b; a.used = false; } S.round = 1; S.sp = S.own.slice(); return S;
  }
  function fresh(seed, deep) { return { v: 1, seed, deep: deep || 1, battle: 0, hp: HP, round: 1, boss: '', form: '', cols: [[], [], [], []], shadows: [], own: [], sp: [], hand: [0, 1, 2, 3].map(e => ({ e, p: 3, b: 3, used: false })), st: { rounds: 0, moves: 0, best: 0, redo: 0, max: 3 } }; }

  // ---- 勝ったあと
  function grow(S) { const g = S.hand.map(gain); S.hand.forEach((a, i) => { a.b += g[i]; a.p = a.b; a.used = false; }); S.hp = Math.min(HP, S.hp + HEAL); return g; }
  function offers(S) { const r = rng(S.seed * 977 + S.battle * 331 + 5), el = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1));[el[i], el[j]] = [el[j], el[i]]; } return [.6, 1, 1.5].map((m, i) => ({ e: el[i], q: Math.max(2, Math.round(m * (3 + .5 * S.battle))) })); }
  function take(S, o, onto) {                  // onto：重ねる相手の番号（-1 なら新しい一枚）
    if (onto >= 0) { const a = S.hand[onto]; if (!a || a.e !== o.e) return false; a.b += o.q; a.p = a.b; } else { if (S.hand.length >= MAX) return false; S.hand.push({ e: o.e, p: o.q, b: o.q, used: false }); }
    S.shadows.push({ e: opp(o.e), q: o.q }); return true;
  }
  const rest = S => { S.hp = Math.min(HP, S.hp + REST); };
  const again = (hp, fail) => Math.min(HP, fail ? hp + 10 : Math.max(hp, HP / 2)); // 負けた戦いの始めの器。はじめは半分まで、続けて負けたら 10 ずつ増やす

  // ---- 試験と試算のための打ち手：ひと手番の打ち方を、いくつもの道を比べて選ぶ
  function allPaths(S, i, cap = 3000) {
    const out = []; let n = 0;
    (function go(path) { if (n++ > cap) return; const t = path.length ? trace(S, i, path) : null; if (t) { if (!t.ok) return; out.push(path.slice()); if (t.ended) return; }
      const L = path[path.length - 1], nx = L ? [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => ({ c: L.c + d[0], y: L.y + d[1] })) : [0, 1, 2, 3].map(c => ({ c, y: 0 }));
      for (const q of nx) if (q.c >= 0 && q.c < 4 && q.y >= 0) { path.push(q); go(path); path.pop(); } })([]);
    return out;
  }
  function score(S) {
    let r = 0, n = 0, v = -bite(S), core = null; S.cols.forEach(c => c.forEach((x, y) => { r += x.q; n++; if (x.core) core = { q: x.q, y }; }));
    if (clear(S)) v = 6; else if (core) v -= core.q * 1.1 + r * .12 + n * .25 + core.y * 1.2; else v -= r * .55 + n * .6;
    for (const a of S.hand) if (a.p > a.b) v += 1.2 + (a.p >= 2 * a.b ? 1 : 0) + .04 * Math.min(a.p - a.b, 20); return v + S.sp.length * .8;
  }
  function plan(S, width = 5, keep = 5) {      // 手の並び [{i,path}|{k,c,y}]
    let B = [{ S: clone(S), v: score(S), m: [] }], best = B[0];
    for (let d = 0; d < S.hand.length; d++) {
      const C = [], seen = new Set(), add = (n, T, pre) => T.hand.forEach((a, i) => { if (a.used || a.p <= 0) return; let P = allPaths(T, i, pre ? 400 : 3000); if (pre) P = P.filter(p => p.some(q => q.c === pre.c && q.y === pre.y)); P.map(p => { const U = clone(T); walk(U, i, p); return { S: U, v: score(U), m: [...n.m, ...(pre ? [pre] : []), { i, path: p }] }; }).sort((x, y) => y.v - x.v).slice(0, keep).forEach(z => { const k = JSON.stringify([z.S.cols, z.S.hand, z.S.sp]); if (!seen.has(k)) { seen.add(k); C.push(z); } }); });
      for (const n of B) { add(n, n.S); if (d === 0 && n.S.sp.length) for (const k of n.S.sp) for (let c = 0; c < 4; c++) for (let y = 0; y < 3; y++) if (canPlace(n.S, k, c, y)) { const T = clone(n.S); place(T, k, c, y); add(n, T, { k, c, y }); } }
      if (!C.length) break; C.sort((x, y) => y.v - x.v); B = C.slice(0, width); if (B[0].v > best.v) best = B[0]; if (clear(best.S)) break;
    }
    return best.m;
  }
  root.KG = { VIS, COLS, MAX, BATTLES, HP, HEAL, REST, TIER, tier, opp, rng, clone, trace, walk, canPlace, place, bite, clear, endRound, options, stuck, gain, deal, fresh, grow, offers, take, rest, again, allPaths, plan, deepMul };
})(typeof window === 'undefined' ? module.exports : window);
